'use client';

import Link from 'next/link';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { Logo } from '@/components/Logo';

export function LandingNav() {
  return (
    <nav className="border-b border-slate-800/80 bg-slate-950/70 backdrop-blur-md sticky top-0 z-50 px-6 py-4">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <Logo />
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="hidden sm:inline-flex heading-font text-sm font-semibold text-slate-300 hover:text-white px-4 py-2 transition-colors"
          >
            Launch App
          </Link>
          <ConnectButton
            accountStatus="address"
            chainStatus="icon"
            showBalance={false}
            label="Connect Wallet"
          />
        </div>
      </div>
    </nav>
  );
}
