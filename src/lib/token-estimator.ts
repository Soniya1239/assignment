/**
 * Fast, deterministic token approximation for the workload builder.
 * This is not a provider tokenizer.
 */

export const TOKEN_ESTIMATE_NOTE =
  'Fast approximation: estimated tokens = ceil(characters / 4). A word-based alternative is ceil(words × 1.33). This is not a provider tokenizer.';

export interface TokenEstimate {
  characters: number;
  words: number;
  /** Primary estimate: Math.ceil(characters / 4). */
  estimatedTokens: number;
  /** Comparison estimate: Math.ceil(words * 1.33). */
  wordEstimatedTokens: number;
  note: string;
}

/**
 * Estimate tokens from pasted prompt or response text.
 * Empty input estimates to zero. The value applied to a workload is `estimatedTokens`.
 */
export function estimateTokens(text: string): TokenEstimate {
  const characters = text.length;
  const trimmed = text.trim();
  const words = trimmed.length === 0 ? 0 : trimmed.split(/\s+/).length;

  return {
    characters,
    words,
    estimatedTokens: Math.ceil(characters / 4),
    wordEstimatedTokens: Math.ceil(words * 1.33),
    note: TOKEN_ESTIMATE_NOTE,
  };
}
