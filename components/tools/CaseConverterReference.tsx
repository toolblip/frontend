import { convert, type CaseKey } from '@/lib/case-convert';

const SAMPLE = 'user profile card';

// Display name and common use for each output. The outputs themselves are
// produced by the same convert() the tool uses, so this table cannot drift.
const FORMATS: Array<{ key: CaseKey; name: string; use: string }> = [
  { key: 'upper', name: 'UPPER CASE', use: 'Emphasis and short labels' },
  { key: 'lower', name: 'lower case', use: 'Normalizing text before comparing it' },
  { key: 'title', name: 'Title Case', use: 'Headings and labels (no style guide applied)' },
  { key: 'sentence', name: 'Sentence case', use: 'Sentences; only the first character is capitalized' },
  { key: 'camel', name: 'camelCase', use: 'Variables and functions in JavaScript and Java' },
  { key: 'snake', name: 'snake_case', use: 'Variables and functions in Python, and database column names' },
  { key: 'kebab', name: 'kebab-case', use: 'CSS class names and URL slugs' },
  { key: 'constant', name: 'CONSTANT_CASE', use: 'Constants and environment variable names' },
];

const SPLIT_INPUTS: Array<{ input: string; note: string }> = [
  { input: 'userProfileCard', note: 'Splits where a lowercase letter meets a capital' },
  { input: 'user_profile-card', note: 'Splits on underscores and hyphens' },
  { input: 'user.profile/card', note: 'Splits on dots and slashes' },
  { input: 'user  profile card', note: 'Splits on any run of whitespace' },
  { input: 'XMLHttpRequest', note: 'Known limit: a run of capitals is not split, so check acronyms' },
];

const tableClass = 'w-full text-left text-sm';
const thClass = 'border-b border-gray-200 px-3 py-2 font-semibold text-gray-900 dark:border-gray-800 dark:text-white';
const tdClass = 'border-b border-gray-100 px-3 py-2 text-gray-700 dark:border-gray-800 dark:text-gray-300';
const codeClass = 'font-mono text-xs text-gray-900 dark:text-gray-100';
const h2Class = 'mb-2 text-lg font-semibold text-gray-900 dark:text-white';
const pClass = 'mb-3 text-sm leading-relaxed text-gray-600 dark:text-gray-300';

export default function CaseConverterReference() {
  return (
    <section aria-label="Case converter reference" className="mb-10 space-y-8">
      <div>
        <h2 className={h2Class}>How do I convert camelCase to snake_case?</h2>
        <p className={pClass}>
          Paste the name into the box above and copy the snake_case line. The converter starts a new word wherever a
          lowercase letter is followed by a capital, so <code className={codeClass}>{'userProfileCard'}</code> becomes{' '}
          <code className={codeClass}>{convert('userProfileCard', 'snake')}</code>. To go the other way, paste{' '}
          <code className={codeClass}>{'user_profile_card'}</code> and copy the camelCase line, which gives{' '}
          <code className={codeClass}>{convert('user_profile_card', 'camel')}</code>. Everything runs in your browser.
        </p>
      </div>

      <div>
        <h2 className={h2Class}>What does each case format look like?</h2>
        <p className={pClass}>
          The same input, <code className={codeClass}>{SAMPLE}</code>, in all eight outputs.
        </p>
        <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800">
          <table className={tableClass}>
            <caption className="sr-only">Case Converter output for the input {SAMPLE}</caption>
            <thead>
              <tr>
                <th scope="col" className={thClass}>Format</th>
                <th scope="col" className={thClass}>Output</th>
                <th scope="col" className={thClass}>Common use</th>
              </tr>
            </thead>
            <tbody>
              {FORMATS.map(({ key, name, use }) => (
                <tr key={key}>
                  <th scope="row" className={`${tdClass} font-medium`}>{name}</th>
                  <td className={`${tdClass} ${codeClass}`}>{convert(SAMPLE, key)}</td>
                  <td className={tdClass}>{use}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <h2 className={h2Class}>How does the converter split words?</h2>
        <p className={pClass}>
          The camelCase, snake_case, kebab-case and CONSTANT_CASE outputs first split the input into words. The first
          four outputs (upper, lower, Title and Sentence) change the letters of the text as typed and do not split it.
        </p>
        <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800">
          <table className={tableClass}>
            <caption className="sr-only">How Case Converter splits different inputs, shown as snake_case</caption>
            <thead>
              <tr>
                <th scope="col" className={thClass}>Input</th>
                <th scope="col" className={thClass}>snake_case output</th>
                <th scope="col" className={thClass}>What happens</th>
              </tr>
            </thead>
            <tbody>
              {SPLIT_INPUTS.map(({ input, note }) => (
                <tr key={input}>
                  <th scope="row" className={`${tdClass} ${codeClass} font-normal`}>{input}</th>
                  <td className={`${tdClass} ${codeClass}`}>{convert(input, 'snake')}</td>
                  <td className={tdClass}>{note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
