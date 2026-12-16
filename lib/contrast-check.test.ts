import { describe, expect, it } from 'vitest';
import { getContrastRatio, getLuminance, parseHex, wcagLevel } from './contrast-check';

function ratioOf(fg: string, bg: string): number {
  const f = parseHex(fg)!;
  const b = parseHex(bg)!;
  return getContrastRatio(getLuminance(...f), getLuminance(...b));
}

describe('contrast-check', () => {
  it('measures known pairs', () => {
    expect(ratioOf('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(ratioOf('#767676', '#ffffff').toFixed(2)).toBe('4.54');
    expect(ratioOf('#777777', '#ffffff').toFixed(2)).toBe('4.48');
    expect(ratioOf('#999999', '#ffffff').toFixed(2)).toBe('2.85');
    expect(ratioOf('#ffffff', '#000000')).toBeCloseTo(21, 5);
  });

  it('labels each band at the WCAG thresholds', () => {
    expect(wcagLevel(7).level).toBe('AAA');
    expect(wcagLevel(6.999).level).toBe('AA');
    expect(wcagLevel(4.5).level).toBe('AA');
    expect(wcagLevel(4.499).level).toBe('AA Large');
    expect(wcagLevel(3).level).toBe('AA Large');
    expect(wcagLevel(2.999).level).toBe('Fail');
  });

  it('decides the level on the unrounded ratio', () => {
    const justUnder = 4.498;
    expect(justUnder.toFixed(2)).toBe('4.50');
    expect(wcagLevel(justUnder).level).toBe('AA Large');
  });

  it('accepts only 6-digit HEX', () => {
    expect(parseHex('#767676')).toEqual([118, 118, 118]);
    expect(parseHex('767676')).toEqual([118, 118, 118]);
    expect(parseHex('#777')).toBeNull();
    expect(parseHex('not a color')).toBeNull();
  });
});
