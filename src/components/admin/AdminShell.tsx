'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { api, clearAdminToken } from '@/lib/api';
import { Logo } from '@/components/Logo';
import { PageLoader } from '@/components/ui';

const NAV = [
  { href: '/admin', label: 'Dashboard' },
  { href: '/admin/users', label: 'Users' },
  { href: '/admin/stakes', label: 'Stakes' },
  { href: '/admin/deposits', label: 'Deposits' },
  { href: '/admin/withdrawals', label: 'Withdrawals' },
  { href: '/admin/transactions', label: 'Transactions' },
  { href: '/admin/settings', label: 'Settings' },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLogin = pathname === '/admin/login';
  const [checking, setChecking] = useState(true);
  const [authed, setAuthed] = useState(false);
  const [email, setEmail] = useState('');

  useEffect(() => {
    if (isLogin) {
      setChecking(false);
      return;
    }
    api<{ admin: { email: string } }>('/admin/me', { auth: 'admin' })
      .then((d) => {
        setAuthed(true);
        setEmail(d.admin.email);
      })
      .catch(() => router.replace('/admin/login'))
      .finally(() => setChecking(false));
  }, [isLogin, pathname, router]);

  if (isLogin) return <>{children}</>;
  if (checking) return <PageLoader />;
  if (!authed) return null;

  function logout() {
    clearAdminToken();
    router.replace('/admin/login');
  }

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="hidden lg:flex flex-col border-r border-slate-800/80 bg-slate-950/40 p-5 sticky top-0 h-screen">
        <div className="mb-2"><Logo href="/admin" /></div>
        <p className="text-xs text-violet-400 font-semibold uppercase tracking-wider mb-6">Admin Console</p>
        <nav className="space-y-1 flex-1">
          {NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`block px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  active ? 'bg-violet-500/10 text-violet-300 border border-violet-500/20' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="card p-4 mt-4">
          <p className="text-xs text-slate-500 truncate">{email}</p>
          <button onClick={logout} className="text-xs text-slate-500 hover:text-red-400 mt-2 transition-colors">Sign out</button>
        </div>
      </aside>

      <div className="flex flex-col min-w-0">
        <header className="lg:hidden sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/70 backdrop-blur px-5 py-3 flex items-center justify-between">
          <Logo href="/admin" />
          <button onClick={logout} className="text-xs text-slate-400">Sign out</button>
        </header>
        <nav className="lg:hidden flex gap-1 overflow-x-auto border-b border-slate-800/80 px-3 py-2">
          {NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <Link key={item.href} href={item.href} className={`whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-medium ${active ? 'bg-violet-500/10 text-violet-300' : 'text-slate-400'}`}>
                {item.label}
              </Link>
            );
          })}
        </nav>
        <main className="flex-1 p-5 sm:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
