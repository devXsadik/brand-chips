'use client';
import { useState, type FormEvent } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Lock, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { DEMO_ADMIN } from '@/lib/demo-admin';

export default function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function login(nextEmail: string, nextPassword: string) {
    setBusy(true);
    setErr('');
    const res = await signIn('credentials', { email: nextEmail, password: nextPassword, redirect: false });
    setBusy(false);
    if (!res || res.error) {
      setErr('Wrong email or password, or too many attempts. Try again in a few minutes.');
      return;
    }
    router.replace(callbackUrl);
    router.refresh();
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    await login(email, password);
  }

  async function demoLogin() {
    setEmail(DEMO_ADMIN.email);
    setPassword(DEMO_ADMIN.password);
    await login(DEMO_ADMIN.email, DEMO_ADMIN.password);
  }

  const field = 'mt-1.5 w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 focus:border-white/60 focus:outline-none';
  return (
    <form onSubmit={submit} className="w-full max-w-sm rounded-3xl bg-white/5 p-8">
      <p className="font-display text-3xl tracking-wider">CRUNCHO</p>
      <h1 className="mt-1 text-sm text-white/60">Admin sign in</h1>
      <label className="mt-6 block">
        <span className="text-sm text-white/80">Email</span>
        <input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required className={field} />
      </label>
      <label className="mt-4 block">
        <span className="text-sm text-white/80">Password</span>
        <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required className={field} />
      </label>
      {err && (
        <p role="alert" className="mt-4 text-sm text-[#FFB4AB]">
          {err}
        </p>
      )}
      <Button type="submit" variant="white" className="mt-6 w-full" disabled={busy}>
        <Lock size={15} aria-hidden /> {busy ? 'Signing in…' : 'Sign in'}
      </Button>
      <div className="mt-4 border-t border-white/10 pt-4">
        <Button type="button" variant="glass" className="w-full" disabled={busy} onClick={demoLogin}>
          <Sparkles size={15} aria-hidden /> {busy ? 'Signing in…' : 'Demo login'}
        </Button>
        <p className="mt-3 text-center text-xs leading-relaxed text-white/50">
          {DEMO_ADMIN.email}
          <span className="mx-1.5 text-white/25">·</span>
          {DEMO_ADMIN.password}
        </p>
      </div>
    </form>
  );
}
