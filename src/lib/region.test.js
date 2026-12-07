import { describe, expect, it } from 'vitest';
import {
  MIN_REGION_SIZE,
  applyRegion,
  formatRegion,
  regionContains,
  regionFromDrag,
  regionToParam,
  regionsEqual,
} from './region.js';

// Builds a mask of all 1s, `height` rows of `width` cells.
const ones = (width, height) => new Uint8Array(width * height).fill(1);

// Turns a mask back into rows of strings like "0110" for easy comparison.
const rows = (mask, width) => {
  const out = [];
  for (let i = 0; i < mask.length; i += width) out.push(Array.from(mask.slice(i, i + width)).join(''));
  return out;
};

describe('regionFromDrag', () => {
  it('includes both corner pixels', () => {
    expect(regionFromDrag({ x: 10, y: 20 }, { x: 19, y: 29 }, 100, 100)).toEqual({
      x: 10, y: 20, width: 10, height: 10,
    });
  });

  it('works when dragging up and to the left', () => {
    expect(regionFromDrag({ x: 19, y: 29 }, { x: 10, y: 20 }, 100, 100)).toEqual({
      x: 10, y: 20, width: 10, height: 10,
    });
  });

  it('clamps to the frame', () => {
    expect(regionFromDrag({ x: -50, y: -5 }, { x: 500, y: 40 }, 100, 80)).toEqual({
      x: 0, y: 0, width: 100, height: 41,
    });
  });

  it('rounds fractional pixels', () => {
    expect(regionFromDrag({ x: 1.4, y: 1.6 }, { x: 10.5, y: 9.2 }, 100, 100)).toEqual({
      x: 1, y: 2, width: 11, height: 8,
    });
  });

  it('returns null for a drag smaller than the minimum', () => {
    const small = MIN_REGION_SIZE - 2; // corners this far apart -> MIN - 1 pixels
    expect(regionFromDrag({ x: 5, y: 5 }, { x: 5 + small, y: 50 }, 100, 100)).toBeNull();
    expect(regionFromDrag({ x: 5, y: 5 }, { x: 5, y: 5 }, 100, 100)).toBeNull();
  });
});

describe('regionContains', () => {
  const r = { x: 2, y: 3, width: 3, height: 2 }; // columns 2..4, rows 3..4

  it('includes its corners', () => {
    expect(regionContains(r, 2, 3)).toBe(true);
    expect(regionContains(r, 4, 4)).toBe(true);
  });

  it('excludes pixels just outside', () => {
    expect(regionContains(r, 1, 3)).toBe(false);
    expect(regionContains(r, 5, 3)).toBe(false);
    expect(regionContains(r, 2, 2)).toBe(false);
    expect(regionContains(r, 2, 5)).toBe(false);
  });
});

describe('applyRegion (matches RegionImageBinarizer)', () => {
  it('keeps only cells inside the region', () => {
    const mask = applyRegion(ones(4, 3), 4, 3, { x: 1, y: 0, width: 2, height: 2 });
    expect(rows(mask, 4)).toEqual(['0110', '0110', '0000']);
  });

  it('keeps zeros inside the region as zeros', () => {
    const mask = Uint8Array.from([1, 0, 1, 0, 1, 0]);
    applyRegion(mask, 3, 2, { x: 0, y: 0, width: 3, height: 2 });
    expect(rows(mask, 3)).toEqual(['101', '010']);
  });

  it('uses only the overlap when the region reaches past the edge', () => {
    const mask = applyRegion(ones(4, 3), 4, 3, { x: 2, y: 1, width: 100, height: 100 });
    expect(rows(mask, 4)).toEqual(['0000', '0011', '0011']);
  });

  it('clears everything when the region is outside the frame', () => {
    const mask = applyRegion(ones(4, 3), 4, 3, { x: 50, y: 50, width: 10, height: 10 });
    expect(rows(mask, 4)).toEqual(['0000', '0000', '0000']);
  });

  it('leaves the mask alone for a null region', () => {
    const mask = applyRegion(ones(2, 2), 2, 2, null);
    expect(rows(mask, 2)).toEqual(['11', '11']);
  });
});

describe('formatting', () => {
  const r = { x: 40, y: 60, width: 300, height: 200 };

  it('formats the server parameter as x,y,width,height', () => {
    expect(regionToParam(r)).toBe('40,60,300,200');
  });

  it('formats a readable label', () => {
    expect(formatRegion(r)).toBe('40, 60 · 300 × 200');
  });
});

describe('regionsEqual', () => {
  it('compares by value', () => {
    expect(regionsEqual({ x: 1, y: 2, width: 3, height: 4 }, { x: 1, y: 2, width: 3, height: 4 })).toBe(true);
    expect(regionsEqual({ x: 1, y: 2, width: 3, height: 4 }, { x: 1, y: 2, width: 3, height: 5 })).toBe(false);
  });

  it('treats two missing regions as equal, and one missing as different', () => {
    expect(regionsEqual(null, null)).toBe(true);
    expect(regionsEqual(null, undefined)).toBe(true);
    expect(regionsEqual(null, { x: 0, y: 0, width: 1, height: 1 })).toBe(false);
  });
});
