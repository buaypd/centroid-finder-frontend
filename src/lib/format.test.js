import { describe, expect, it } from 'vitest';
import { progressPercent } from './format.js';

describe('progressPercent', () => {
  it('rounds a whole or fractional percent', () => {
    expect(progressPercent(0)).toBe(0);
    expect(progressPercent(42)).toBe(42);
    expect(progressPercent(42.6)).toBe(43);
  });

  it('keeps the value between 0 and 100', () => {
    expect(progressPercent(-5)).toBe(0);
    expect(progressPercent(250)).toBe(100);
  });

  it('returns null when the server has not reported progress', () => {
    expect(progressPercent(null)).toBeNull();
    expect(progressPercent(undefined)).toBeNull();
    expect(progressPercent('50')).toBeNull();
    expect(progressPercent(NaN)).toBeNull();
  });
});
