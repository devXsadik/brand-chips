'use client';
import { useState, type FormEvent } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Lock } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr('');
    const res = await signIn('credentials', { email, password, redirect: false });
    setBusy(false);
    if (!res || res.error) return setErr('Wrong email or password, or too many attempts. Try again in a few minutes.');
    router.replace(callbackUrl);
    router.refresh();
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
    </form>
  );
}
