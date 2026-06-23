'use client';

import { useState } from 'react';
import { useReferrals } from '@/lib/hooks';
import { Card, StatCard, PageLoader, Badge, EmptyState } from '@/components/ui';
import { usdt, shortAddr, dateLabel } from '@/lib/format';

export default function ReferralsPage() {
  const { data, isLoading } = useReferrals();
  const [copied, setCopied] = useState(false);

  if (isLoading || !data) return <PageLoader />;

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (typeof window !== 'undefined' ? window.location.origin : '');
  const refLink = `${siteUrl}/?ref=${data.referralCode}`;

  function copy() {
    navigator.clipboard.writeText(refLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="space-y-8 animate-fade-up">
      <div>
        <h1 className="heading-font text-3xl font-bold text-white">Referrals</h1>
        <p className="text-slate-400 mt-1">Earn 5% instantly on direct deposits, plus daily level income.</p>
      </div>

      {/* Referral link */}
      <Card>
        <p className="label-text mb-2">Your Referral Link</p>
        <div className="flex flex-col sm:flex-row gap-3">
          <input readOnly value={refLink} className="input-field font-mono text-sm flex-1" />
          <button onClick={copy} className="btn-primary px-6 justify-center">
            {copied ? 'Copied!' : 'Copy Link'}
          </button>
        </div>
        <p className="text-xs text-slate-500 mt-3">
          Your AURA referral code: <span className="text-blue-400 font-semibold">{data.referralCode}</span>
          {data.sponsorId && <> · Referred by {data.sponsorId}</>}
        </p>
      </Card>

      {/* Earnings */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Direct Referrals (L1)" value={data.counts.level1} accent="text-blue-400" />
        <StatCard label="Network (L2)" value={data.counts.level2} accent="text-indigo-400" />
        <StatCard label="Direct Bonus" value={usdt(data.earnings.directBonus)} sub="5% instant" accent="text-emerald-400" />
        <StatCard label="Level Income" value={usdt(data.earnings.levelIncome)} sub="Daily L1/L2" accent="text-violet-400" />
      </div>

      {/* Reward structure */}
      <div className="grid sm:grid-cols-3 gap-4">
        <RewardInfo title="Direct Deposit Bonus" value="5%" tag="Instant" color="text-emerald-400" />
        <RewardInfo title="Level 1 Daily Income" value="0.10%" tag="Daily" color="text-blue-400" />
        <RewardInfo title="Level 2 Daily Income" value="0.05%" tag="Daily" color="text-indigo-400" />
      </div>

      {/* Direct referrals table */}
      <div>
        <h2 className="heading-font text-xl font-bold text-white mb-4">Direct Referrals</h2>
        {data.directReferrals.length === 0 ? (
          <EmptyState title="No referrals yet" hint="Share your referral link to start earning commissions." />
        ) : (
          <Card className="!p-0 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="text-left text-slate-500 border-b border-slate-800">
                <tr>
                  <th className="px-5 py-3 font-medium">AURA ID</th>
                  <th className="px-5 py-3 font-medium">Wallet</th>
                  <th className="px-5 py-3 font-medium">Deposited</th>
                  <th className="px-5 py-3 font-medium">Staked</th>
                  <th className="px-5 py-3 font-medium">Joined</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.directReferrals.map((r) => (
                  <tr key={r.userId} className="border-b border-slate-800/50 last:border-0">
                    <td className="px-5 py-3 heading-font text-white">{r.userId}</td>
                    <td className="px-5 py-3 font-mono text-xs text-slate-400">{shortAddr(r.walletAddress)}</td>
                    <td className="px-5 py-3 text-slate-300">{usdt(r.totalDeposit)}</td>
                    <td className="px-5 py-3 text-slate-300">{usdt(r.totalStaked)}</td>
                    <td className="px-5 py-3 text-slate-400">{dateLabel(r.joinedAt)}</td>
                    <td className="px-5 py-3"><Badge status={r.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}
      </div>
    </div>
  );
}

function RewardInfo({ title, value, tag, color }: { title: string; value: string; tag: string; color: string }) {
  return (
    <div className="card p-5">
      <p className="text-sm text-slate-400 mb-2">{title}</p>
      <p className={`heading-font text-2xl font-bold ${color}`}>
        {value} <span className="text-xs text-slate-500 font-normal">{tag}</span>
      </p>
    </div>
  );
}
