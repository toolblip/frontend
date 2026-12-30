'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/app/providers/auth-provider';

const CHOICES = [
  ['search', 'Search engine'],
  ['ai', 'AI assistant'],
  ['reddit-hn', 'Reddit or Hacker News'],
  ['social', 'Another social site'],
  ['directory', 'Directory or launch site'],
  ['friend', 'A friend or colleague'],
  ['other', 'Somewhere else'],
] as const;

// One optional question for a new account. The API stops asking once it is answered or closed.
export default function HeardFromPrompt() {
  const { user } = useAuth();
  const pathname = usePathname();
  const [doneFor, setDoneFor] = useState<number | null>(null);

  // Sign-in and passkey setup come first.
  if (!user?.ask_heard_from || user.requires_terms_acceptance || doneFor === user.id) return null;
  if (pathname.startsWith('/auth/') || pathname.startsWith('/setup-passkey')) return null;

  function answer(choice: string) {
    setDoneFor(user!.id);
    // Best effort: an unsaved answer is asked again on the next visit.
    void fetch('/api/auth/heard-from', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ choice }),
    }).catch(() => {});
  }

  return (
    <section
      aria-labelledby="heard-from-title"
      className="fixed right-3 top-20 z-40 w-[min(20rem,calc(100vw-1.5rem))] rounded-xl border p-4 text-sm shadow-2xl"
      style={{ background: 'var(--surface)', borderColor: 'var(--surface-3)', color: 'var(--fg-0)' }}
    >
      <div className="flex items-start justify-between gap-3">
        <h2 id="heard-from-title" className="font-medium">How did you hear about us?</h2>
        <button type="button" onClick={() => answer('skipped')} aria-label="Skip this question" className="px-1 leading-none">
          ✕
        </button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {CHOICES.map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => answer(value)}
            className="rounded-lg border px-3 py-1.5 hover:opacity-80"
            style={{ background: 'var(--surface-2)', borderColor: 'var(--surface-3)' }}
          >
            {label}
          </button>
        ))}
      </div>
    </section>
  );
}
