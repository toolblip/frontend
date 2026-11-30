import { describe, it, expect } from 'vitest';
import { getFaqs, hasFaqOverride } from '@/lib/faq';
import { getToolBySlug } from '@/data/tools';

// Keyword batch 3 (2026-11-30): FAQs answer the autocomplete questions for these tools.
const EXPECTED: Record<string, RegExp[]> = {
  'readability-score': [/good readability score/i, /grade level/i, /scores disagree/i],
  'json-formatter': [/validator/i, /VS Code or Notepad\+\+/i],
  'url-encode': [/ampersand or a forward slash/i, /left as they are/i],
};

describe('keyword batch 3 FAQs', () => {
  for (const [slug, patterns] of Object.entries(EXPECTED)) {
    it(`${slug} keeps its hand-written FAQ questions and a unique list`, () => {
      expect(hasFaqOverride(slug)).toBe(true);
      const faqs = getFaqs(getToolBySlug(slug)!);
      for (const p of patterns) expect(faqs.some((f) => p.test(f.q))).toBe(true);
      expect(new Set(faqs.map((f) => f.q)).size).toBe(faqs.length);
      for (const f of faqs) expect(f.a.toLowerCase()).not.toContain('no signup');
    });
  }

  it('url-encode FAQ percent-encodings match encodeURIComponent', () => {
    const faq = getFaqs(getToolBySlug('url-encode')!).find((f) => /ampersand/i.test(f.q))!;
    for (const ch of ['&', '/', '?', '=', '#', ':', '@', '+']) {
      expect(faq.a).toContain(encodeURIComponent(ch));
    }
  });
});
