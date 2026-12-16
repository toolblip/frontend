'use client';

import { useRef, useState } from 'react';
import { useToolHash } from '@/components/tools/useToolHash';
import ToolExampleClearActions from '@/components/tools/ToolExampleClearActions';
import { CASES, convert, type CaseKey } from '@/lib/case-convert';

export default function CaseConverterClient() {
  const [text, setText] = useState('Hello World Example');
  useToolHash({ t: text }, (params) => {
    if (params.has('t')) setText(params.get('t') ?? '');
  });
  const [copyError, setCopyError] = useState('');
  const copyAttempt = useRef(0);
  const [copied, setCopied] = useState<CaseKey | null>(null);

  const copy = async (val: string, key: CaseKey) => {
    if (!val) return;
    const attempt = ++copyAttempt.current;
    setCopyError('');
    setCopied(null);
    try {
      await navigator.clipboard.writeText(val);
      if (attempt !== copyAttempt.current) return;
      setCopied(key);
      setTimeout(() => { if (attempt === copyAttempt.current) setCopied(null); }, 1500);
    } catch {
      if (attempt === copyAttempt.current) setCopyError('Clipboard access failed. Select and copy manually.');
    }
  };

  return (
    <div>
      {copyError && <p role="alert">{copyError}</p>}
      <div className="tb-v2-tool-input-head">
        <span className="tb-v2-tool-label">Input</span>
        <ToolExampleClearActions
          onExample={() => setText('Hello World Example')}
          onClear={() => setText('')}
          canClear={text.length > 0}
        />
      </div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type or paste your text here..."
        className="tb-v2-tool-textarea"
        aria-label="Text input"
      />

      {!text.trim() && (
        <p className="tb-v2-empty">Type or paste text above to see it converted into every case at once.</p>
      )}

      {text.trim() && (
      <>
      <div className="tb-v2-tool-output-head">
        <span className="tb-v2-tool-label">All cases</span>
      </div>
      <div className="tb-v2-tool-output-body" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {CASES.map(({ label, key }) => {
          const val = convert(text, key);
          return (
            <div key={key} className="tb-v2-case-row">
              <span className="tb-v2-case-label">{label}</span>
              <span className="tb-v2-case-val" title={val}>
                {val || ' - '}
              </span>
              <button
                type="button"
                onClick={() => copy(val, key)}
                className={`tb-v2-copy-btn ${copied === key ? 'done' : ''}`}
                disabled={!val}
                aria-label={`Copy ${label}`}
              >
                {copied === key ? 'Copied' : 'Copy'}
              </button>
            </div>
          );
        })}
      </div>
      </>
      )}
    </div>
  );
}
