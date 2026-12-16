import { getContrastRatio, getLuminance, parseHex, wcagLevel } from '@/lib/contrast-check';

const WCAG_ROWS: Array<{ level: string; ratio: string; applies: string; tool: string }> = [
  { level: 'AA', ratio: '4.5:1', applies: 'Normal text', tool: 'AA' },
  { level: 'AA', ratio: '3:1', applies: 'Large text', tool: 'AA Large' },
  { level: 'AAA', ratio: '7:1', applies: 'Normal text', tool: 'AAA' },
  { level: 'AAA', ratio: '4.5:1', applies: 'Large text', tool: 'AA (there is no separate AAA Large label)' },
  { level: 'Below AA', ratio: 'Under 3:1', applies: 'Fails every text level', tool: 'Fail' },
];

// Ratios and labels are computed with the same functions the tool uses.
const PAIRS: Array<{ fg: string; bg: string; note: string }> = [
  { fg: '#000000', bg: '#ffffff', note: 'Black on white, the maximum ratio' },
  { fg: '#595959', bg: '#ffffff', note: 'Just over the 7:1 AAA line' },
  { fg: '#767676', bg: '#ffffff', note: 'The lightest gray on white that still passes AA' },
  { fg: '#1a73e8', bg: '#ffffff', note: 'The tool’s own example pair' },
  { fg: '#777777', bg: '#ffffff', note: 'One step lighter: just under 4.5:1' },
  { fg: '#888888', bg: '#ffffff', note: 'Large text only' },
  { fg: '#999999', bg: '#ffffff', note: 'Too light for any text level' },
];

function measure(fg: string, bg: string) {
  const f = parseHex(fg);
  const b = parseHex(bg);
  if (!f || !b) throw new Error(`Invalid reference pair ${fg} on ${bg}`);
  const ratio = getContrastRatio(getLuminance(...f), getLuminance(...b));
  return { ratio: `${ratio.toFixed(2)}:1`, level: wcagLevel(ratio).level };
}

const tableClass = 'w-full text-left text-sm';
const thClass = 'border-b border-gray-200 px-3 py-2 font-semibold text-gray-900 dark:border-gray-800 dark:text-white';
const tdClass = 'border-b border-gray-100 px-3 py-2 text-gray-700 dark:border-gray-800 dark:text-gray-300';
const codeClass = 'font-mono text-xs text-gray-900 dark:text-gray-100';
const h2Class = 'mb-2 text-lg font-semibold text-gray-900 dark:text-white';
const pClass = 'mb-3 text-sm leading-relaxed text-gray-600 dark:text-gray-300';
const linkClass = 'underline underline-offset-2';

export default function ContrastCheckerReference() {
  return (
    <section aria-label="Contrast checker reference" className="mb-10 space-y-8">
      <div>
        <h2 className={h2Class}>What contrast ratio does WCAG require?</h2>
        <p className={pClass}>
          WCAG sets minimum contrast ratios between text and its background. Text counts as large at 18 point (about
          24 px) or bigger, or at 14 point (about 18.66 px) or bigger when bold. The right-hand column shows the label
          this tool gives a ratio in that band.
        </p>
        <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800">
          <table className={tableClass}>
            <caption className="sr-only">WCAG text contrast thresholds and the label Contrast Checker shows</caption>
            <thead>
              <tr>
                <th scope="col" className={thClass}>WCAG level</th>
                <th scope="col" className={thClass}>Minimum ratio</th>
                <th scope="col" className={thClass}>Applies to</th>
                <th scope="col" className={thClass}>Label in this tool</th>
              </tr>
            </thead>
            <tbody>
              {WCAG_ROWS.map(({ level, ratio, applies, tool }) => (
                <tr key={`${level}-${applies}`}>
                  <th scope="row" className={`${tdClass} font-medium`}>{level}</th>
                  <td className={`${tdClass} ${codeClass}`}>{ratio}</td>
                  <td className={tdClass}>{applies}</td>
                  <td className={tdClass}>{tool}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <h2 className={h2Class}>Is the contrast rule different in WCAG 2.2?</h2>
        <p className={pClass}>
          No. The text contrast thresholds above are the same in WCAG 2.1 and 2.2: success criterion 1.4.3 for AA (
          <a className={linkClass} href="https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html">Contrast (Minimum)</a>
          ) and 1.4.6 for AAA (
          <a className={linkClass} href="https://www.w3.org/WAI/WCAG22/Understanding/contrast-enhanced.html">Contrast (Enhanced)</a>
          ). Criterion 1.4.11 asks for at least 3:1 on user interface components and graphical objects (
          <a className={linkClass} href="https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html">Non-text Contrast</a>
          ). This tool compares one text color with one background, so it does not test those.
        </p>
      </div>

      <div>
        <h2 className={h2Class}>What do common color pairs score?</h2>
        <p className={pClass}>Seven foreground colors on a white background, measured the way the tool measures them.</p>
        <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800">
          <table className={tableClass}>
            <caption className="sr-only">Contrast ratio and Contrast Checker label for seven color pairs</caption>
            <thead>
              <tr>
                <th scope="col" className={thClass}>Text on white</th>
                <th scope="col" className={thClass}>Sample</th>
                <th scope="col" className={thClass}>Ratio</th>
                <th scope="col" className={thClass}>Label</th>
                <th scope="col" className={thClass}>Note</th>
              </tr>
            </thead>
            <tbody>
              {PAIRS.map(({ fg, bg, note }) => {
                const { ratio, level } = measure(fg, bg);
                return (
                  <tr key={fg}>
                    <th scope="row" className={`${tdClass} ${codeClass} font-normal`}>{fg}</th>
                    <td className={tdClass}>
                      <span aria-hidden="true" className="rounded px-2 py-0.5 text-sm font-semibold" style={{ color: fg, backgroundColor: bg, border: '1px solid #e5e7eb' }}>
                        Aa
                      </span>
                    </td>
                    <td className={`${tdClass} ${codeClass}`}>{ratio}</td>
                    <td className={tdClass}>{level}</td>
                    <td className={tdClass}>{note}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <h2 className={h2Class}>How does the contrast checker calculate the ratio?</h2>
        <p className={pClass}>
          It converts each 6-digit HEX color to WCAG relative luminance and divides the lighter value plus 0.05 by the
          darker value plus 0.05. The ratio is shown to two decimals, but the level is decided on the unrounded value, so
          a pair just under a threshold is not rounded up into the next level. Enter colors as 6-digit HEX values such as{' '}
          <code className={codeClass}>#767676</code>; the tool hides the result when a value is not valid, and it does not
          take transparency into account or suggest a replacement color.
        </p>
      </div>
    </section>
  );
}
