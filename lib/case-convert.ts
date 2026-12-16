export const CASES = [
  { label: 'UPPER', key: 'upper' },
  { label: 'lower', key: 'lower' },
  { label: 'Title', key: 'title' },
  { label: 'Sentence', key: 'sentence' },
  { label: 'camelCase', key: 'camel' },
  { label: 'snake_case', key: 'snake' },
  { label: 'kebab-case', key: 'kebab' },
  { label: 'CONSTANT', key: 'constant' },
] as const;

export type CaseKey = typeof CASES[number]['key'];

export function tokenize(text: string): string[] {
  if (!text.trim()) return [];
  return text
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .split(/[\s_\-./]+/)
    .filter(Boolean);
}

export function convert(text: string, key: CaseKey): string {
  if (!text) return '';
  switch (key) {
    case 'upper':
      return text.toUpperCase();
    case 'lower':
      return text.toLowerCase();
    case 'title':
      return text.replace(/\w\S*/g, (t) => t.charAt(0).toUpperCase() + t.slice(1).toLowerCase());
    case 'sentence':
      return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
    case 'camel': {
      const words = tokenize(text);
      if (words.length === 0) return '';
      return (
        words[0].toLowerCase() +
        words.slice(1).map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join('')
      );
    }
    case 'snake':
      return tokenize(text).map((w) => w.toLowerCase()).join('_');
    case 'kebab':
      return tokenize(text).map((w) => w.toLowerCase()).join('-');
    case 'constant':
      return tokenize(text).map((w) => w.toUpperCase()).join('_');
  }
}
