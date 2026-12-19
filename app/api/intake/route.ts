import { NextRequest, NextResponse } from 'next/server';
import { MODELS } from '@/data/models';
import {
  IntakeResponseSchema,
  MAX_DESCRIPTION_LENGTH,
  type IntakeResponse,
} from '@/lib/intake';

export const runtime = 'nodejs';

const LLM_TIMEOUT_MS = 8000;
const MAX_LINES = 10;

// Per-IP: 10 requests per hour. Global: hard daily cap to bound spend.
const PER_IP_LIMIT_PER_HOUR = 10;
const GLOBAL_DAILY_CAP = 300;

interface RateBucket {
  hourlyTimestamps: number[];
}

const ipBuckets = new Map<string, RateBucket>();
let globalDay = '';
let globalDayCount = 0;

function clientIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0]?.trim() ?? 'unknown';
  return request.headers.get('x-real-ip') ?? 'unknown';
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const today = new Date(now).toISOString().slice(0, 10);
  if (globalDay !== today) {
    globalDay = today;
    globalDayCount = 0;
  }
  if (globalDayCount >= GLOBAL_DAILY_CAP) return true;

  const bucket = ipBuckets.get(ip) ?? { hourlyTimestamps: [] };
  bucket.hourlyTimestamps = bucket.hourlyTimestamps.filter((t) => now - t < 60 * 60 * 1000);
  if (bucket.hourlyTimestamps.length >= PER_IP_LIMIT_PER_HOUR) {
    ipBuckets.set(ip, bucket);
    return true;
  }
  bucket.hourlyTimestamps.push(now);
  ipBuckets.set(ip, bucket);
  globalDayCount += 1;
  return false;
}

function fallback(error: string, status = 200) {
  return NextResponse.json({ ok: false, error, fallback: true }, { status });
}

function buildPrompt(description: string): string {
  const catalog = MODELS.map((m) => `${m.id} (${m.provider}, ${m.tier})`).join(', ');
  return [
    'You convert a plain-English description of an LLM workload into structured JSON.',
    'Return ONLY a JSON object of the form {"lines":[ ... ]} with 1-' + MAX_LINES + ' entries.',
    'Each line must have exactly these fields:',
    '- name: short label for the workload',
    '- provider: one of openai, anthropic, google, mistral, deepseek, groq',
    '- modelId: a model id from this catalog: ' + catalog,
    '- requestsPerMonth: integer estimate of monthly requests',
    '- avgInputTokens: integer estimate of average input tokens per request',
    '- avgOutputTokens: integer estimate of average output tokens per request',
    '- taskType: one of chat, classification, summarisation, code, rag, agentic',
    '- qualityRequirement: one of frontier, good_enough, cheapest',
    '- repeatedPrefixShare: number 0-1, fraction of input that is a repeated/cacheable prefix (0 if unknown)',
    '- batchEligibleShare: number 0-1, fraction of traffic eligible for batch pricing (0 if unknown)',
    '- inferredFields: array of field names you had to guess rather than read directly from the description',
    'If a value is not stated, make a reasonable estimate and list the field in inferredFields.',
    'Description:',
    description,
  ].join('\n');
}

async function callOpenAI(prompt: string): Promise<string> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: 'You output only valid JSON matching the requested schema.' },
        { role: 'user', content: prompt },
      ],
      temperature: 0,
    }),
    signal: AbortSignal.timeout(LLM_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`OpenAI request failed: ${response.status}`);
  const data = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error('OpenAI returned empty content');
  return content;
}

async function callGemini(prompt: string): Promise<string> {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0 },
      }),
      signal: AbortSignal.timeout(LLM_TIMEOUT_MS),
    }
  );
  if (!response.ok) throw new Error(`Gemini request failed: ${response.status}`);
  const data = (await response.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const content = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!content) throw new Error('Gemini returned empty content');
  return content;
}

async function extractWorkload(description: string): Promise<IntakeResponse> {
  const prompt = buildPrompt(description);
  const openaiKey = process.env.OPENAI_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;

  let raw: string;
  if (openaiKey) {
    raw = await callOpenAI(prompt);
  } else if (geminiKey) {
    raw = await callGemini(prompt);
  } else {
    throw new Error('No LLM API key configured');
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('LLM returned invalid JSON');
  }
  return IntakeResponseSchema.parse(parsed);
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fallback('Invalid request body.');
  }

  const description =
    typeof body === 'object' && body !== null && 'description' in body
      ? (body as { description: unknown }).description
      : null;

  if (typeof description !== 'string' || description.trim().length === 0) {
    return fallback('Please describe your workload in plain English.');
  }
  if (description.length > MAX_DESCRIPTION_LENGTH) {
    return fallback(`Description is too long (max ${MAX_DESCRIPTION_LENGTH} characters).`);
  }

  if (!process.env.OPENAI_API_KEY && !process.env.GEMINI_API_KEY) {
    return fallback('AI intake is not configured on this deployment. Use the manual workload form below.');
  }

  if (isRateLimited(clientIp(request))) {
    return fallback('Rate limit reached. Please try again later or use the manual form below.', 429);
  }

  try {
    const result = await extractWorkload(description.trim());
    return NextResponse.json({ ok: true, lines: result.lines });
  } catch {
    return fallback('Could not extract a workload right now. Use the manual form below.');
  }
}
