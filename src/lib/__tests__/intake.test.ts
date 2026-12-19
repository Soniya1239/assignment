import { describe, expect, it } from 'vitest';
import { IntakeLineSchema, IntakeResponseSchema } from '@/lib/intake';

const validLine = {
  name: 'Support Chatbot',
  provider: 'openai',
  modelId: 'openai-gpt-4o',
  requestsPerMonth: 40000,
  avgInputTokens: 2000,
  avgOutputTokens: 500,
  taskType: 'chat',
  qualityRequirement: 'good_enough',
  repeatedPrefixShare: 0.4,
  batchEligibleShare: 0.5,
  inferredFields: ['avgOutputTokens', 'batchEligibleShare'],
};

describe('IntakeLineSchema', () => {
  it('accepts a valid extracted workload line', () => {
    const result = IntakeLineSchema.safeParse(validLine);
    expect(result.success).toBe(true);
  });

  it('rejects a line with an unknown provider', () => {
    const result = IntakeLineSchema.safeParse({ ...validLine, provider: 'meta' });
    expect(result.success).toBe(false);
  });

  it('rejects a line missing required fields', () => {
    const missing: Record<string, unknown> = { ...validLine };
    delete missing.requestsPerMonth;
    const result = IntakeLineSchema.safeParse(missing);
    expect(result.success).toBe(false);
  });

  it('rejects shares outside the 0-1 range', () => {
    const result = IntakeLineSchema.safeParse({ ...validLine, repeatedPrefixShare: 1.5 });
    expect(result.success).toBe(false);
  });

  it('rejects negative token counts', () => {
    const result = IntakeLineSchema.safeParse({ ...validLine, avgInputTokens: -10 });
    expect(result.success).toBe(false);
  });
});

describe('IntakeResponseSchema', () => {
  it('accepts a response with multiple lines', () => {
    const result = IntakeResponseSchema.safeParse({
      lines: [validLine, { ...validLine, name: 'Doc Summarizer', provider: 'anthropic' }],
    });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.lines).toHaveLength(2);
  });

  it('rejects an empty lines array', () => {
    const result = IntakeResponseSchema.safeParse({ lines: [] });
    expect(result.success).toBe(false);
  });

  it('rejects malformed payloads', () => {
    expect(IntakeResponseSchema.safeParse({ lines: 'not-an-array' }).success).toBe(false);
    expect(IntakeResponseSchema.safeParse(null).success).toBe(false);
    expect(IntakeResponseSchema.safeParse({}).success).toBe(false);
  });
});
