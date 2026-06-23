'use client';

import { useMemo, useState } from 'react';
import { usePackages, useStakes, useDashboard, useRefreshAll } from '@/lib/hooks';
import { api, ApiError } from '@/lib/api';
import { Card, Alert, Spinner, Badge, PageLoader, EmptyState } from '@/components/ui';
import { usdt } from '@/lib/format';
import type { Package } from '@/lib/types';

export default function StakePage() {
  const { data: pkgData, isLoading } = usePackages();
  const { data: stakeData, refetch } = useStakes();
  const { data: dash } = useDashboard();
  const refreshAll = useRefreshAll();

  const [selected, setSelected] = useState<Package | null>(null);
  const [amount, setAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [unstakingId, setUnstakingId] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const balance = dash?.stats.availableBalance ?? 0;
  const packages = pkgData?.packages || [];

  const projectedDaily = useMemo(() => {
    const amt = Number(amount) || 0;
    return selected ? (amt * selected.dailyRatePct) / 100 : 0;
  }, [amount, selected]);

  async function createStake() {
    setMsg(null);
    if (!selected) return setMsg({ kind: 'error', text: 'Select a package first' });
    const amt = Number(amount);
    if (!amt || amt <= 0) return setMsg({ kind: 'error', text: 'Enter a valid amount' });
    if (amt < selected.min) return setMsg({ kind: 'error', text: `Minimum for ${selected.name} is ${selected.min} USDT` });
    if (selected.max && amt > selected.max) return setMsg({ kind: 'error', text: `Maximum for ${selected.name} is ${selected.max} USDT` });
    if (amt > balance) return setMsg({ kind: 'error', text: 'Insufficient balance — deposit more USDT first' });

    setSubmitting(true);
    try {
      await api('/stakes', { method: 'POST', auth: 'user', body: { packageName: selected.name, amount: amt } });
      setAmount('');
      setSelected(null);
      await refreshAll();
      await refetch();
      setMsg({ kind: 'success', text: `Staked ${usdt(amt)} USDT in ${selected.name}. Daily rewards now accruing.` });
    } catch (e) {
      setMsg({ kind: 'error', text: e instanceof ApiError ? e.message : 'Stake failed' });
    } finally {
      setSubmitting(false);
    }
  }

  async function unstake(id: string) {
    if (!confirm('Early unstake returns your principal minus a time-based fee. Continue?')) return;
    setUnstakingId(id);
    try {
      const res = await api<{ refund: number; fee: number }>(`/stakes/${id}/unstake`, { method: 'POST', auth: 'user' });
      await refreshAll();
      await refetch();
      setMsg({ kind: 'success', text: `Unstaked. ${usdt(res.refund)} USDT returned (fee ${usdt(res.fee)} USDT).` });
    } catch (e) {
      setMsg({ kind: 'error', text: e instanceof ApiError ? e.message : 'Unstake failed' });
    } finally {
      setUnstakingId(null);
    }
  }

  if (isLoading) return <PageLoader />;
  const stakes = stakeData?.stakes || [];

  return (
    <div className="space-y-8 animate-fade-up">
      <div>
        <h1 className="heading-font text-3xl font-bold text-white">Staking</h1>
        <p className="text-slate-400 mt-1">
          Available balance: <span className="text-white font-semibold">{usdt(balance)} USDT</span>
        </p>
      </div>

      {msg && <Alert kind={msg.kind}>{msg.text}</Alert>}

      {/* Package selector */}
      <div>
        <h2 className="heading-font text-xl font-bold text-white mb-4">Select a Package</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {packages.map((p) => {
            const active = selected?.name === p.name;
            return (
              <button
                key={p.name}
                onClick={() => {
                  setSelected(p);
                  if (!amount) setAmount(String(p.min));
                }}
                className={`text-left p-5 rounded-2xl border transition-all ${
                  active
                    ? 'bg-blue-500/10 border-blue-500/50 shadow-glow'
                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <p className="heading-font text-lg font-bold text-white">{p.name}</p>
                <p className="text-sm text-slate-500 mb-3">
                  {p.max ? `${usdt(p.min, 0)} – ${usdt(p.max, 0)}` : `${usdt(p.min, 0)}+`} USDT
                </p>
                <div className="flex justify-between text-sm pt-3 border-t border-slate-800">
                  <span className="text-blue-400">{p.dailyRatePct}% daily</span>
                  <span className="text-indigo-400">{p.maxReturnPct}% cap</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Create stake */}
      {selected && (
        <Card>
          <h2 className="heading-font text-lg font-bold text-white mb-4">Stake into {selected.name}</h2>
          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <label className="label-text">Amount (USDT)</label>
              <div className="flex items-center gap-2 mt-1">
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="input-field heading-font text-xl"
                  placeholder={String(selected.min)}
                />
                <button
                  onClick={() => setAmount(String(Math.min(balance, selected.max ?? balance)))}
                  className="btn-ghost px-3 py-2 text-xs"
                >
                  MAX
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 bg-slate-950 p-4 rounded-2xl border border-slate-800/60">
              <Mini label="Daily Reward" value={`+${usdt(projectedDaily)}`} accent="text-blue-400" />
              <Mini label="Max Return (300%)" value={usdt((Number(amount) || 0) * (selected.maxReturnPct / 100))} accent="text-indigo-400" />
            </div>
          </div>
          <button onClick={createStake} disabled={submitting} className="btn-primary w-full mt-6 py-3 justify-center">
            {submitting ? <Spinner /> : `Stake ${amount || 0} USDT`}
          </button>
        </Card>
      )}

      {/* My stakes */}
      <div>
        <h2 className="heading-font text-xl font-bold text-white mb-4">My Stakes</h2>
        {stakes.length === 0 ? (
          <EmptyState title="No stakes yet" hint="Select a package above to create your first stake." />
        ) : (
          <div className="space-y-3">
            {stakes.map((s) => (
              <div key={s.id} className="card p-5">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <span className="heading-font font-bold text-white">{s.packageName}</span>
                    <Badge status={s.status} />
                  </div>
                  <span className="heading-font font-semibold text-white">{usdt(s.stakeAmount)} USDT</span>
                </div>
                <div className="grid grid-cols-3 gap-4 text-sm mb-3">
                  <Mini label="Daily" value={`+${usdt(s.dailyReward)}`} accent="text-blue-400" />
                  <Mini label="Earned" value={usdt(s.totalEarned)} accent="text-emerald-400" />
                  <Mini label="Cap" value={usdt(s.maxCap)} accent="text-indigo-400" />
                </div>
                <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-blue-500 to-violet-500" style={{ width: `${Math.min(100, s.progressPct)}%` }} />
                </div>
                {s.status === 'active' && (
                  <div className="mt-4 flex justify-end">
                    <button
                      onClick={() => unstake(s.id)}
                      disabled={unstakingId === s.id}
                      className="btn-ghost text-xs px-3 py-1.5 hover:border-red-500/40 hover:text-red-300"
                    >
                      {unstakingId === s.id ? <Spinner className="h-4 w-4" /> : 'Early Unstake'}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Mini({ label, value, accent = 'text-white' }: { label: string; value: string; accent?: string }) {
  return (
    <div>
      <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">{label}</p>
      <p className={`heading-font text-sm font-semibold ${accent}`}>{value}</p>
    </div>
  );
}
