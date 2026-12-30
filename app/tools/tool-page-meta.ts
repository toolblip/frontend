import type { Metadata } from 'next';
import type { Tool } from '@/data/tools';
import { isToolIndexable } from '@/lib/indexable-tools';
import { getToolContent } from '@/data/tool-content';
import {
  META_DESCRIPTION_MAX,
  META_DESCRIPTION_MIN,
  clampMetaDescription,
  normalizeWhitespace,
  splitSentences,
} from '@/lib/meta-description';
import { getToolAbsoluteUrl } from '@/lib/tool-path';

const CUSTOM_OG_IMAGES: Record<string, string> = {
  'punycode-encoder': '/og-punycode-encoder.png',
};

/**
 * Document titles for high-volume head terms (DataForSEO 2026-10-08).
 * H1 stays `tool.name`; this only changes `<title>` / OG / Twitter.
 */
const SEO_TITLE_OVERRIDES: Record<string, string> = {
  'word-counter': 'Word Counter - Free Words, Characters & Reading Time',
  'password-generator': 'Password Generator - Free Strong Random Passwords',
  'image-resizer': 'Image Resizer - Free Exact Pixel Resize',
  // Wave 1 head terms (DataForSEO 2026-10-08).
  'json-formatter': 'JSON Formatter - Free Beautify & Minify',
  'case-converter': 'Case Converter - Free camelCase & snake_case',
  'regex-tester': 'Regex Tester - Free JavaScript Pattern Tester',
  'base64-encoder-decoder': 'Base64 Decode & Encode - Free UTF-8 Tool',
  'uuid-generator': 'UUID Generator - Free Random UUID v4',
  'jwt-decoder': 'JWT Decoder - Free Inspect Header & Payload',
  'url-encode': 'URL Decode - Free Percent Decoding & Encoding',
  'reading-time-calculator': 'Reading Time Calculator - Free Words-Per-Minute Estimate',
  'markdown-to-html': 'Markdown to HTML - Free Converter With Preview',
  // Wave 2 head terms (DataForSEO 2026-10-09).
  'qr-code-generator': 'QR Code Generator - Free Custom QR Codes',
  'percentage-calculator': 'Percentage Calculator - Free Percent Math',
  'color-picker': 'Color Picker - Free HEX, RGB & HSL',
  'character-counter': 'Character Counter - Free Count Characters Online',
  'unit-converter': 'Unit Converter - Free Length, Weight & More',
  'image-compressor': 'Image Compressor - Free Compress Images Online',
  'lorem-ipsum-generator': 'Lorem Ipsum Generator - Free Placeholder Text',
  'image-cropper': 'Image Cropper - Free Crop Image Online',
  'unix-timestamp-converter': 'Unix Timestamp Converter - Free Epoch Time Tool',
  'code-diff': 'Code Diff - Free Diff Checker for Code',
  'cron-parser': 'Cron Expression Parser - Free Next Run Times',
  'password-strength-checker': 'Password Strength Checker - Free Local Heuristics',
  // Wave 3 head terms (DataForSEO 2026-10-09).
  'random-number-generator': 'Random Number Generator - Free Integers in a Range',
  'age-calculator': 'Age Calculator - Free Years, Months & Days',
  'tip-calculator': 'Tip Calculator - Free Bill Split & Tip Percent',
  'morse-code-translator': 'Morse Code Translator - Free Encode & Decode',
  'roman-numeral-converter': 'Roman Numeral Converter - Free Number ↔ Roman',
  // Wave 4 head terms (DataForSEO 2026-10-10).
  'bmi-calculator': 'BMI Calculator - Free Metric & Imperial BMI',
  'fraction-calculator': 'Fraction Calculator - Free Add, Subtract, Multiply & Divide',
  'time-zone-converter': 'Time Zone Converter - Free Local Time Across Zones',
  'countdown-timer': 'Countdown Timer - Free Hours, Minutes & Seconds',
  'svg-to-png': 'SVG to PNG Converter - Free, Keeps Transparency',
  // Wave 5 head terms (DataForSEO 2026-10-10).
  'image-background-remover': 'Remove Background - Free AI or Color Key Tool',
  'grammar-checker': 'Grammar Checker - Free Online Grammar & Spell Check',
  'currency-converter': 'Currency Converter - Free Calculator, Sample Rates',
  'meme-maker': 'Meme Generator - Free Top & Bottom Text Maker',
  'text-to-speech': 'Text to Speech - Free Browser Voices, Speed & Pitch',
  // Wave 6 head terms (DataForSEO 2026-10-10, decode/format/converter intent).
  'binary-to-text': 'Binary to Text - Free Decoder & Encoder',
  'discount-calculator': 'Discount Calculator - Free Sale Price & Savings',
  'random-color-generator': 'Random Color Generator - Free HEX, RGB & HSL',
  'xml-formatter': 'XML Formatter - Free Format & Minify',
  'json-validator': 'JSON Validator - Free Syntax Check, Runs Locally',
  'temperature-unit-converter': 'Temperature Converter - Free C, F & Kelvin',
  'favicon-generator': 'Favicon Generator - Free PNG, ICO & SVG',
  'image-aspect-ratio-calculator': 'Aspect Ratio Calculator - Free From Image Size',
  'color-format-converter': 'RGB to Hex - Free Converter & Hex to RGB',
  'sql-formatter': 'SQL Formatter - Free Indent & Uppercase Keywords',
  'contrast-checker': 'Contrast Checker - Free WCAG AA & AAA Test',
  'http-status-checker': 'HTTP Status Code Checker - Free From Your Browser',
  // Keyword batch 1 (Google autocomplete + Ahrefs free Keyword Generator, 2026-11-18).
  'punctuation-fixer': 'Punctuation Fixer - Free Spacing & Quote Cleanup',
  'json-to-markdown-table': 'JSON to Markdown Table Converter - Free Online',
  'xml-sitemap-generator': 'XML Sitemap Generator - Free sitemap.xml Maker',
  // Keyword batch 2 (Google autocomplete + Ahrefs free Keyword Generator, 2026-11-25).
  'color-palette-generator': 'Color Palette Generator - Free, From One Color',
  'remove-duplicate-lines': 'Remove Duplicate Lines Online - Free Line Deduper',
  // Keyword batch 3 (Google autocomplete, 2026-11-30).
  'readability-score': 'Readability Score Calculator - Flesch-Kincaid & SMOG',
  // Keyword batch 4 (Google autocomplete + Ahrefs free Keyword Generator, 2026-12-23).
  'erase-color': 'Remove Color from Image - Free Erase to Transparent',
  // Keyword batch 5 (Google autocomplete + Ahrefs free Keyword Generator, 2026-12-30).
  'json-yaml-converter': 'JSON to YAML Converter - Free, Converts Both Ways',
};

function documentTitle(tool: Tool): string {
  const base = SEO_TITLE_OVERRIDES[tool.slug] ?? tool.name;
  return `${base} | Toolblip`;
}

// Factual, template-level padding for short descriptions. Only claims that hold
// for every tool (free, hosted on Toolblip) are used.
const DESCRIPTION_FALLBACK_SUFFIXES: ReadonlyArray<(tool: Tool) => string> = [
  () => 'Free on Toolblip.',
  (tool) => `Free online ${tool.name} on Toolblip.`,
  (tool) => `Also in the free ${tool.category} section of Toolblip.`,
];

/**
 * Meta description for a tool page, kept within 110-155 characters. Short
 * catalog descriptions are extended with sentences from the tool's own content
 * description, then a neutral factual suffix. Long ones are clamped.
 */
export function buildToolDescription(tool: Tool): string {
  const base = normalizeWhitespace(tool.description);
  if (base.length >= META_DESCRIPTION_MIN) return clampMetaDescription(base);

  let text = base;
  const baseKey = base.toLowerCase();
  const extras = splitSentences(getToolContent(tool.slug)?.description ?? '').filter(
    (sentence) => !baseKey.includes(sentence.toLowerCase()) && !sentence.toLowerCase().includes(baseKey),
  );
  for (const sentence of extras) {
    if (text.length >= META_DESCRIPTION_MIN) break;
    const next = `${text} ${sentence}`.trim();
    if (next.length > META_DESCRIPTION_MAX) continue;
    text = next;
  }
  // Greedy: append the first suffix that still fits under the max.
  while (text.length < META_DESCRIPTION_MIN) {
    const fit = DESCRIPTION_FALLBACK_SUFFIXES
      .map((suffix) => suffix(tool))
      .filter((sentence) => !text.includes(sentence)) // never repeat a suffix
      .map((sentence) => `${text} ${sentence}`)
      .find((next) => next.length <= META_DESCRIPTION_MAX);
    if (!fit) break;
    text = fit;
  }
  return text;
}

export function buildToolMetadata(tool: Tool): Metadata {
  const url = getToolAbsoluteUrl(tool);
  const ogImage = `https://toolblip.com${CUSTOM_OG_IMAGES[tool.slug] ?? '/og-preview.png'}`;
  const indexable = isToolIndexable(tool.slug);
  const description = buildToolDescription(tool);
  const title = documentTitle(tool);

  return {
    title,
    description,
    keywords: tool.tags,
    alternates: {
      canonical: url,
    },
    robots: indexable
      ? { index: true, follow: true }
      : { index: false, follow: true },
    openGraph: {
      title,
      description,
      url,
      siteName: 'Toolblip',
      type: 'website',
      images: [{ url: ogImage, width: 1200, height: 630, alt: tool.name }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [{ url: ogImage, alt: tool.name }],
    },
  };
}
