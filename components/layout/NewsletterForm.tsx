'use client';
import { useState, type FormEvent } from 'react';
import { ArrowRight, Check } from 'lucide-react';

export default function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'busy' | 'error' | 'done'>('idle');
  const [msg, setMsg] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setMsg('Please enter a valid email address.');
      return setStatus('error');
    }
    setStatus('busy');
    try {
      const res = await fetch('/api/newsletter', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) });
      if (!res.ok) {
        setMsg((await res.json().catch(() => ({}))).error ?? 'Could not subscribe right now. Please try again.');
        return setStatus('error');
      }
      setStatus('done');
      setMsg('Thanks! You are on the list.');
      setEmail('');
    } catch {
      setMsg('Network error. Please try again.');
      setStatus('error');
    }
  };

  return (
    <form onSubmit={submit} noValidate className="w-full">
      <label htmlFor="newsletter-email" className="sr-only">
        Get new flavours first
      </label>
      <div className="flex h-14 items-center rounded-full border border-white/15 bg-white/[0.05] p-1.5 pl-6 transition-colors focus-within:border-white/50">
        <input
          id="newsletter-email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status !== 'idle') setStatus('idle');
          }}
          aria-invalid={status === 'error'}
          aria-describedby="newsletter-msg"
          className="min-w-0 flex-1 bg-transparent text-[15px] text-white placeholder:text-white/35 focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Subscribe"
          disabled={status === 'busy'}
          className="flex h-full shrink-0 items-center gap-2 rounded-full bg-accent px-5 text-sm font-semibold text-on-accent transition-transform hover:scale-[1.03] disabled:opacity-70"
        >
          <span className="hidden sm:inline">{status === 'done' ? 'Subscribed' : status === 'busy' ? 'Joining…' : 'Subscribe'}</span>
          {status === 'done' ? <Check size={16} /> : <ArrowRight size={16} />}
        </button>
      </div>
      <p id="newsletter-msg" role="status" className={`mt-2 min-h-5 text-xs ${status === 'error' ? 'text-[#FFB4AB]' : 'text-white/60'}`}>
        {(status === 'error' || status === 'done') && msg}
      </p>
    </form>
  );
}
