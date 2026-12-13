import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/auth';
import LoginForm from './LoginForm';

export default async function LoginPage({ searchParams }: { searchParams: { callbackUrl?: string } }) {
  if (await getAdminSession()) redirect('/admin');
  // Only allow same-site relative callback URLs.
  const cb = searchParams.callbackUrl;
  const callbackUrl = cb && cb.startsWith('/') && !cb.startsWith('//') ? cb : '/admin';
  return (
    <main className="grid min-h-screen place-items-center px-4">
      <LoginForm callbackUrl={callbackUrl} />
    </main>
  );
}
