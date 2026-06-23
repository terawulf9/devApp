'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { api, ApiError } from '@/lib/api';
import { StatCard, Card, PageLoader, Spinner, Alert } from '@/components/ui';
import { usdt } from '@/lib/format';
import type { AdminStats } from '@/lib/types';

export default function AdminDashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => api<AdminStats>('/admin/stats', { auth: 'admin' }),
  });

  const [running, setRunning] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  async function runAccrual() {
    setRunning(true);
    setMsg(null);
    try {
      const res = await api<{ summary: { processedStakes: number; rewardPaid: number } }>(
        '/admin/run-accrual',
        { method: 'POST', auth: 'admin' }
      );
      setMsg({
        kind: 'success',
        text: `Accrual complete: ${res.summary.processedStakes} stakes processed, ${usdt(res.summary.rewardPaid)} USDT in rewards paid.`,
      });
    } catch (e) {
      setMsg({ kind: 'error', text: e instanceof ApiError ? e.message : 'Accrual failed' });
    } finally {
      setRunning(false);
    }
  }

  if (isLoading || !data) return <PageLoader />;

  return (
    <div className="space-y-8 animate-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="heading-font text-3xl font-bold text-white">Platform Overview</h1>
          <p className="text-slate-400 mt-1">Key metrics across the AURA staking platform.</p>
        </div>
        <button onClick={runAccrual} disabled={running} className="btn-primary px-5 py-2.5">
          {running ? <Spinner /> : 'Run Daily Accrual'}
        </button>
      </div>

      {msg && <Alert kind={msg.kind}>{msg.text}</Alert>}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Users" value={data.users} sub={`${data.blockedUsers} blocked`} accent="text-white" />
        <StatCard label="Active Stakes" value={data.activeStakes} accent="text-blue-400" />
        <Link href="/admin/deposits"><StatCard label="Pending Deposits" value={data.pendingDeposits} accent="text-amber-400" /></Link>
        <Link href="/admin/withdrawals"><StatCard label="Pending Withdrawals" value={data.pendingWithdrawals} accent="text-amber-400" /></Link>
      </div>

      <div>
        <h2 className="heading-font text-xl font-bold text-white mb-4">Financials (USDT)</h2>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard label="Total Deposits" value={usdt(data.totals.totalDeposit)} accent="text-emerald-400" />
          <StatCard label="Total Staked" value={usdt(data.totals.totalStaked)} accent="text-blue-400" />
          <StatCard label="Rewards Paid" value={usdt(data.totals.totalRewards)} accent="text-indigo-400" />
          <StatCard label="Referral Paid" value={usdt(data.totals.totalReferral)} accent="text-violet-400" />
          <StatCard label="Total Withdrawn" value={usdt(data.totals.totalWithdrawn)} accent="text-slate-200" />
          <StatCard label="Outstanding Balance (Liability)" value={usdt(data.totals.liabilityBalance)} sub="Sum of user available balances" accent="text-amber-400" />
        </div>
      </div>

      <Card>
        <p className="text-sm text-slate-400">
          Quick links:{' '}
          <Link href="/admin/users" className="text-blue-400 hover:underline">Users</Link> ·{' '}
          <Link href="/admin/stakes" className="text-blue-400 hover:underline">Stakes</Link> ·{' '}
          <Link href="/admin/settings" className="text-blue-400 hover:underline">Settings</Link>
        </p>
      </Card>
    </div>
  );
}
