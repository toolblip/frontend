// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import CaseConverterReference from './CaseConverterReference';

describe('CaseConverterReference', () => {
  const html = renderToStaticMarkup(createElement(CaseConverterReference));

  it('renders question headings and two real tables in server HTML', () => {
    expect(html).toContain('<h2');
    expect(html).toContain('How do I convert camelCase to snake_case?');
    expect(html).toContain('What does each case format look like?');
    expect(html).toContain('How does the converter split words?');
    expect(html.match(/<table/g)).toHaveLength(2);
    expect(html.match(/<caption/g)).toHaveLength(2);
    expect(html).toContain('<th scope="col"');
    expect(html).toContain('<th scope="row"');
  });

  it('shows outputs produced by the real converter', () => {
    expect(html).toContain('user_profile_card');
    expect(html).toContain('userProfileCard');
    expect(html).toContain('USER_PROFILE_CARD');
    expect(html).toContain('xmlhttp_request');
  });

  it('makes no claims the tool does not back up', () => {
    expect(html).not.toMatch(/PascalCase/i);
    expect(html).not.toMatch(/no tracking|no data collection/i);
  });
});
