import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/auth';
import AdminNav from '@/components/admin/AdminNav';

export const dynamic = 'force-dynamic';

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login');
  return (
    <div className="md:flex">
      <AdminNav email={session.user.email} />
      <main className="min-w-0 flex-1 p-4 md:p-8 lg:p-10">{children}</main>
    </div>
  );
}
