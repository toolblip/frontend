export function getLuminance(r: number, g: number, b: number): number {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    c /= 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

export function getContrastRatio(l1: number, l2: number): number {
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function parseHex(hex: string): [number, number, number] | null {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : null;
}

export function wcagLevel(ratio: number): { level: string; color: string; desc: string } {
  if (ratio >= 7) return { level: 'AAA', color: 'text-red-600 dark:text-red-400', desc: 'Excellent contrast for all text sizes' };
  if (ratio >= 4.5) return { level: 'AA', color: 'text-red-600 dark:text-red-400', desc: 'Good contrast for normal text' };
  if (ratio >= 3) return { level: 'AA Large', color: 'text-yellow-600 dark:text-yellow-400', desc: 'Acceptable for large text (18pt+)' };
  return { level: 'Fail', color: 'text-red-600 dark:text-red-400', desc: 'Insufficient contrast' };
}
