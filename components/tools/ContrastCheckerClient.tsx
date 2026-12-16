'use client';

import { useState } from 'react';
import ToolExampleClearActions from '@/components/tools/ToolExampleClearActions';
import { getContrastRatio, getLuminance, parseHex, wcagLevel } from '@/lib/contrast-check';

const DEFAULT_FG = '#000000';
const DEFAULT_BG = '#ffffff';
const EXAMPLE_FG = '#1a73e8';
const EXAMPLE_BG = '#ffffff';

export default function ContrastCheckerClient({ title = 'Contrast Checker' }: { title?: string }) {
  const [fg, setFg] = useState(DEFAULT_FG);
  const [bg, setBg] = useState(DEFAULT_BG);

  const fgRgb = parseHex(fg);
  const bgRgb = parseHex(bg);

  const ratio =
    fgRgb && bgRgb ? getContrastRatio(getLuminance(...fgRgb), getLuminance(...bgRgb)) : null;

  const result = ratio !== null ? wcagLevel(ratio) : null;
  const canClear = fg.toLowerCase() !== DEFAULT_FG || bg.toLowerCase() !== DEFAULT_BG;

  return (
    <div className="tb-v2-tool-card">
      <div className="tb-v2-tool-input-head" style={{ borderBottom: '1px solid var(--line)' }}>
        <span className="tb-v2-tool-label">{title}</span>
        <ToolExampleClearActions
          onExample={() => {
            setFg(EXAMPLE_FG);
            setBg(EXAMPLE_BG);
          }}
          onClear={() => {
            setFg(DEFAULT_FG);
            setBg(DEFAULT_BG);
          }}
          canClear={canClear}
        />
      </div>
      <div className="tb-v2-section" style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: '16px 20px' }}>
        <div className="tb-v2-grid-2">
          {[
            { label: 'Foreground (text)', value: fg, onChange: setFg, example: '#000000' },
            { label: 'Background', value: bg, onChange: setBg, example: '#ffffff' },
          ].map(({ label, value, onChange, example }) => (
            <div key={label}>
              <label className="tb-v2-tool-label" style={{ marginBottom: 6 }}>
                {label}
              </label>
              <div className="tb-v2-mode-tabs">
                <input
                  type="color"
                  value={/^#[a-f\d]{6}$/i.test(value) ? value : example}
                  onChange={(e) => onChange(e.target.value)}
                  className="w-10 h-10 rounded cursor-pointer border-0"
                />
                <input
                  value={value}
                  onChange={(e) => onChange(e.target.value)}
                  placeholder={example}
                  className="tb-v2-select"
                />
              </div>
            </div>
          ))}
        </div>

        {ratio !== null && result && (
          <>
            <div
              className="w-full rounded-xl border border-gray-200 dark:border-gray-700 p-8 flex flex-col items-center justify-center gap-2"
              style={{ backgroundColor: bg }}
            >
              <span className="text-2xl font-bold" style={{ color: fg }}>
                Sample Text
              </span>
              <span className="text-base" style={{ color: fg }}>
                The quick brown fox jumps over the lazy dog.
              </span>
            </div>
            <div className="tb-v2-grid-2">
              <div className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-4 text-center">
                <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Contrast Ratio</div>
                <div className="text-3xl font-bold text-gray-900 dark:text-white">{ratio.toFixed(2)}:1</div>
              </div>
              <div className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-4 text-center">
                <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">WCAG Level</div>
                <div className={`text-3xl font-bold ${result.color}`}>{result.level}</div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">{result.desc}</div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
