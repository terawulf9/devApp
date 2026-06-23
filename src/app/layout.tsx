import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/Providers';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
});

const grotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['500', '700'],
  variable: '--font-grotesk',
});

export const metadata: Metadata = {
  title: 'AURA | Sovereign Staking Protocol',
  description:
    'Deploy USDT into the AURA validation stream. Predictable daily returns, multi-tier referral yield, and instant withdrawals on BNB Smart Chain.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${jakarta.variable} ${grotesk.variable}`}>
      <body className="bg-ink text-slate-100 antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
