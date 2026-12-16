// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ContrastCheckerReference from './ContrastCheckerReference';

describe('ContrastCheckerReference', () => {
  const html = renderToStaticMarkup(createElement(ContrastCheckerReference));
  const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

  it('renders question headings and two real tables in server HTML', () => {
    expect(html.match(/<h2/g)).toHaveLength(4);
    expect(text).toContain('What contrast ratio does WCAG require?');
    expect(text).toContain('Is the contrast rule different in WCAG 2.2?');
    expect(text).toContain('What do common color pairs score?');
    expect(text).toContain('How does the contrast checker calculate the ratio?');
    expect(html.match(/<table/g)).toHaveLength(2);
    expect(html.match(/<caption/g)).toHaveLength(2);
    expect(html).toContain('<th scope="col"');
    expect(html).toContain('<th scope="row"');
  });

  it('shows ratios and labels produced by the real calculation', () => {
    for (const expected of ['21.00:1', '7.00:1', '4.54:1', '4.51:1', '4.48:1', '3.54:1', '2.85:1']) {
      expect(text).toContain(expected);
    }
    expect(text).toMatch(/#777777.*4\.48:1.*AA Large/);
    expect(text).toMatch(/#767676.*4\.54:1.*AA\b/);
    expect(text).toMatch(/#999999.*2\.85:1.*Fail/);
  });

  it('links W3C sources and makes no unsupported claims', () => {
    expect(html).toContain('https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html');
    expect(html).toContain('https://www.w3.org/WAI/WCAG22/Understanding/contrast-enhanced.html');
    expect(html).toContain('https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html');
    expect(text).not.toMatch(/APCA|AAA Large badge|no tracking|no data collection/i);
  });
});
