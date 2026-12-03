import type { ReactNode } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { sessaoAdminValida } from '@/lib/admin-session';

export default async function AdminLayout({ children }: { children: ReactNode }) {
  if (!(await sessaoAdminValida(await cookies()))) redirect('/login');
  return children;
}
