'use client';

import Link from 'next/link';
import { useDashboard, useStakes } from '@/lib/hooks';
import { StatCard, PageLoader, Badge, EmptyState } from '@/components/ui';
import { usdt } from '@/lib/format';

export default function DashboardPage() {
  const { data, isLoading } = useDashboard();
  const { data: stakeData } = useStakes();

  if (isLoading || !data) return <PageLoader />;
  const { stats } = data;
  const activeStakes = (stakeData?.stakes || []).filter((s) => s.status === 'active');

  return (
    <div className="space-y-8 animate-fade-up">
      <div>
        <h1 className="heading-font text-3xl font-bold text-white">Dashboard</h1>
        <p className="text-slate-400 mt-1">Overview of your AURA staking portfolio.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Available Balance" value={`${usdt(stats.availableBalance)}`} sub="USDT — withdrawable" accent="text-white" />
        <StatCard label="Total Staked" value={usdt(stats.totalStaked)} sub={`${stats.activeStakes} active`} accent="text-blue-400" />
        <StatCard label="Total Rewards" value={usdt(stats.totalRewards)} sub="Staking yield earned" accent="text-emerald-400" />
        <StatCard label="Referral Earnings" value={usdt(stats.totalReferralEarnings)} sub={`${stats.referrals.level1} L1 · ${stats.referrals.level2} L2`} accent="text-violet-400" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Est. Daily Income" value={usdt(stats.estimatedDailyIncome)} sub="From active stakes" accent="text-indigo-400" />
        <StatCard label="Total Deposit" value={usdt(stats.totalDeposit)} accent="text-slate-200" />
        <StatCard label="Total Withdrawn" value={usdt(stats.totalWithdrawn)} accent="text-slate-200" />
        <StatCard label="Completed Stakes" value={stats.completedStakes} accent="text-slate-200" />
      </div>

      {/* Quick actions */}
      <div className="grid sm:grid-cols-3 gap-4">
        <Link href="/deposit" className="card p-5 hover:border-blue-500/40 transition-colors group">
          <p className="heading-font font-semibold text-white group-hover:text-blue-300">Deposit USDT →</p>
          <p className="text-sm text-slate-500 mt-1">Fund your balance via BEP20.</p>
        </Link>
        <Link href="/stake" className="card p-5 hover:border-indigo-500/40 transition-colors group">
          <p className="heading-font font-semibold text-white group-hover:text-indigo-300">Create Stake →</p>
          <p className="text-sm text-slate-500 mt-1">Pick a package and start earning.</p>
        </Link>
        <Link href="/referrals" className="card p-5 hover:border-violet-500/40 transition-colors group">
          <p className="heading-font font-semibold text-white group-hover:text-violet-300">Invite & Earn →</p>
          <p className="text-sm text-slate-500 mt-1">Share your referral link for 5%.</p>
        </Link>
      </div>

      {/* Active stakes */}
      <div>
        <h2 className="heading-font text-xl font-bold text-white mb-4">Active Stakes</h2>
        {activeStakes.length === 0 ? (
          <EmptyState title="No active stakes yet" hint="Deposit USDT and create your first stake to start earning daily rewards." />
        ) : (
          <div className="space-y-3">
            {activeStakes.map((s) => (
              <div key={s.id} className="card p-5">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <span className="heading-font font-bold text-white">{s.packageName}</span>
                    <Badge status={s.status} />
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">Staked</p>
                    <p className="heading-font font-semibold text-white">{usdt(s.stakeAmount)} USDT</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4 text-sm mb-3">
                  <div>
                    <p className="text-xs text-slate-500">Daily Reward</p>
                    <p className="text-blue-400 font-medium">+{usdt(s.dailyReward)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Earned</p>
                    <p className="text-emerald-400 font-medium">{usdt(s.totalEarned)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Max Cap (300%)</p>
                    <p className="text-indigo-400 font-medium">{usdt(s.maxCap)}</p>
                  </div>
                </div>
                <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-500 to-violet-500"
                    style={{ width: `${Math.min(100, s.progressPct)}%` }}
                  />
                </div>
                <p className="text-xs text-slate-500 mt-1">{s.progressPct.toFixed(1)}% of cap reached</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
