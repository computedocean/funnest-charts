import { describe, expect, it } from 'vitest';
import { steadyRange } from './steady-range.js';

describe('steadyRange (리플레이 중 축 범위)', () => {
  it('starts as the data', () => {
    expect(steadyRange(null, 100, 200)).toEqual([100, 200]);
  });

  it('stays while the data fits in it', () => {
    expect(steadyRange([100, 200], 110, 190)).toEqual([100, 200]);
    expect(steadyRange([100, 200], 115, 185)).toEqual([100, 200]);
  });

  it('past one side: that side moves with room to spare, the other stays', () => {
    const [lo, hi] = steadyRange([100, 200], 105, 205);
    expect(lo).toBe(100);
    expect(hi).toBeCloseTo(215);
    // The next bars, a little higher each: nothing moves.
    expect(steadyRange([lo, hi], 105, 212)).toEqual([lo, hi]);
  });

  it('closes in once the data is far smaller than it', () => {
    const [lo, hi] = steadyRange([100, 200], 140, 180);
    expect(lo).toBeCloseTo(136);
    expect(hi).toBeCloseTo(184);
  });

  it('always holds the data, on 0 stays on 0, above 0 stays above it', () => {
    expect(steadyRange([0, 100], 0, 120)).toEqual([0, 132]);
    expect(steadyRange([50, 100], 1, 100)[0]).toBeGreaterThan(0);
    let held: [number, number] | null = null;
    let moved = 0;
    let refits = 0;
    let before = '';
    let p = 1000;
    let seed = 7;
    const bars: number[] = [];
    for (let i = 0; i < 600; i++) {
      seed = (seed * 16807) % 2147483647;
      p += (seed / 2147483647 - 0.5) * 20;
      bars.push(p);
      const view = bars.slice(-80);
      const [min, max] = [Math.min(...view), Math.max(...view)];
      const next = steadyRange(held, min, max);
      if (before && before !== `${min}|${max}`) refits++;
      before = `${min}|${max}`;
      if (max > min) {
        expect(next[0]).toBeLessThanOrEqual(min);
        expect(next[1]).toBeGreaterThanOrEqual(max);
      }
      if (held && (next[0] !== held[0] || next[1] !== held[1])) moved++;
      held = next;
    }
    // A random walk: far fewer moves than fitting anew at every bar.
    expect(moved).toBeLessThan(refits / 3);
  });
});
