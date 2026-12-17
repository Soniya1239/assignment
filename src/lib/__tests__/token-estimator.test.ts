import { describe, expect, it } from 'vitest';
import { estimateTokens, TOKEN_ESTIMATE_NOTE } from '@/lib/token-estimator';

describe('token estimator', () => {
  it('estimates empty text as zero', () => {
    const estimate = estimateTokens('');
    expect(estimate.characters).toBe(0);
    expect(estimate.words).toBe(0);
    expect(estimate.estimatedTokens).toBe(0);
    expect(estimate.wordEstimatedTokens).toBe(0);
  });

  it('uses ceil(characters / 4) as the applied estimate', () => {
    const estimate = estimateTokens('hello world');
    expect(estimate.characters).toBe(11);
    expect(estimate.words).toBe(2);
    expect(estimate.estimatedTokens).toBe(Math.ceil(11 / 4));
    expect(estimate.wordEstimatedTokens).toBe(Math.ceil(2 * 1.33));
  });

  it('counts words on collapsed whitespace and ignores surrounding space', () => {
    const estimate = estimateTokens('  alpha   beta\n\ngamma  ');
    expect(estimate.words).toBe(3);
    expect(estimate.characters).toBe('  alpha   beta\n\ngamma  '.length);
    expect(estimate.estimatedTokens).toBe(Math.ceil(estimate.characters / 4));
  });

  it('treats whitespace-only text as zero words with a character-based token estimate', () => {
    const estimate = estimateTokens('   ');
    expect(estimate.words).toBe(0);
    expect(estimate.wordEstimatedTokens).toBe(0);
    expect(estimate.estimatedTokens).toBe(1);
  });

  it('is deterministic and documents the approximation', () => {
    const first = estimateTokens('System: answer briefly.');
    const second = estimateTokens('System: answer briefly.');
    expect(second).toEqual(first);
    expect(first.note).toBe(TOKEN_ESTIMATE_NOTE);
    expect(first.note).toContain('characters / 4');
    expect(first.note).toContain('1.33');
  });
});
