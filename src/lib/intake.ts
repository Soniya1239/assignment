/**
 * Zod schemas for the Plain-English Workload Intake feature.
 * Validates structured output produced by the /api/intake LLM route
 * before it is converted into workload lines.
 */

import { z } from 'zod';

const PROVIDERS = ['openai', 'anthropic', 'google', 'mistral', 'deepseek', 'groq'] as const;
const TASK_TYPES = ['chat', 'classification', 'summarisation', 'code', 'rag', 'agentic'] as const;
const QUALITY_REQUIREMENTS = ['frontier', 'good_enough', 'cheapest'] as const;

/**
 * A single extracted workload line. Mirrors WorkloadLineData minus the `id`,
 * which the client generates when the line is added to the builder.
 * `inferredFields` lists field names the model had to guess rather than
 * read directly from the user's description — used for preview badges.
 */
export const IntakeLineSchema = z.object({
  name: z.string().min(1),
  provider: z.enum(PROVIDERS),
  modelId: z.string().min(1),
  requestsPerMonth: z.number().min(0),
  avgInputTokens: z.number().min(0),
  avgOutputTokens: z.number().min(0),
  taskType: z.enum(TASK_TYPES),
  qualityRequirement: z.enum(QUALITY_REQUIREMENTS),
  repeatedPrefixShare: z.number().min(0).max(1),
  batchEligibleShare: z.number().min(0).max(1),
  inferredFields: z.array(z.string()).optional(),
});

export type IntakeLine = z.infer<typeof IntakeLineSchema>;

/**
 * Expected shape of the JSON payload returned by the intake LLM call.
 */
export const IntakeResponseSchema = z.object({
  lines: z.array(IntakeLineSchema).min(1).max(10),
});

export type IntakeResponse = z.infer<typeof IntakeResponseSchema>;

export const MAX_DESCRIPTION_LENGTH = 1500;
