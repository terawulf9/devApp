'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAccount } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { type ReactNode } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { Logo } from '@/components/Logo';
import { Spinner, Alert } from '@/components/ui';
import { usdt, shortAddr } from '@/lib/format';

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: '◈' },
  { href: '/stake', label: 'Stake', icon: '▣' },
  { href: '/deposit', label: 'Deposit', icon: '↓' },
  { href: '/withdraw', label: 'Withdraw', icon: '↑' },
  { href: '/referrals', label: 'Referrals', icon: '⇲' },
  { href: '/transactions', label: 'Transactions', icon: '≡' },
];

export function PortalShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { isConnected } = useAccount();
  const { authenticated, authenticating, signIn, signOut, user, error } = useAuth();

  // ---- Auth gate ----
  if (!authenticated) {
    return (
      <div className="min-h-screen flex flex-col">
        <nav className="border-b border-slate-800/80 px-6 py-4 flex justify-between items-center">
          <Logo />
          <ConnectButton showBalance={false} />
        </nav>
        <div className="flex-1 flex items-center justify-center px-6">
          <div className="card p-10 max-w-md w-full text-center">
            <div className="h-14 w-14 mx-auto rounded-2xl bg-gradient-to-tr from-blue-600 to-violet-500 flex items-center justify-center text-2xl font-bold mb-6">
              A
            </div>
            <h1 className="heading-font text-2xl font-bold text-white mb-2">Access Your Nexus</h1>
            <p className="text-slate-400 text-sm mb-8">
              {!isConnected
                ? 'Connect your MetaMask or Trust Wallet to continue. Your AURA ID is generated automatically on first connection.'
                : 'Sign a free message to verify wallet ownership and enter your dashboard.'}
            </p>

            {error && (
              <div className="mb-4">
                <Alert kind="error">{error}</Alert>
              </div>
            )}

            {!isConnected ? (
              <div className="flex justify-center">
                <ConnectButton showBalance={false} label="Connect Wallet" />
              </div>
            ) : (
              <button onClick={signIn} disabled={authenticating} className="btn-primary w-full py-3 justify-center">
                {authenticating ? <Spinner /> : 'Sign In With Wallet'}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ---- Authenticated layout ----
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
      {/* Sidebar */}
      <aside className="hidden lg:flex flex-col border-r border-slate-800/80 bg-slate-950/40 p-5 sticky top-0 h-screen">
        <div className="mb-8">
          <Logo />
        </div>
        <nav className="space-y-1 flex-1">
          {NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? 'bg-blue-500/10 text-blue-300 border border-blue-500/20'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                }`}
              >
                <span className="text-base w-5 text-center">{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="card p-4 mt-4">
          <p className="label-text">AURA ID</p>
          <p className="heading-font font-bold text-white">{user?.userId}</p>
          <p className="text-xs text-slate-500 mt-1">{shortAddr(user?.walletAddress)}</p>
          <button onClick={signOut} className="text-xs text-slate-500 hover:text-red-400 mt-3 transition-colors">
            Disconnect
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex flex-col min-w-0">
        <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/70 backdrop-blur-md px-5 py-3 flex items-center justify-between gap-4">
          <div className="lg:hidden">
            <Logo />
          </div>
          <div className="hidden lg:block">
            <p className="label-text">Available Balance</p>
            <p className="heading-font text-lg font-bold text-white">
              {usdt(user?.availableBalance)} <span className="text-sm text-slate-500">USDT</span>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <ConnectButton showBalance={false} accountStatus="address" chainStatus="icon" />
          </div>
        </header>

        {/* Mobile nav */}
        <nav className="lg:hidden flex gap-1 overflow-x-auto border-b border-slate-800/80 px-3 py-2">
          {NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-medium ${
                  active ? 'bg-blue-500/10 text-blue-300' : 'text-slate-400'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <main className="flex-1 p-5 sm:p-8 max-w-6xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
