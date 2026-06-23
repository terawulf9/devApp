'use client';

import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api, ApiError } from '@/lib/api';
import { Card, PageLoader, Alert, Spinner } from '@/components/ui';
import type { Settings } from '@/lib/types';

export default function AdminSettingsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: () => api<{ settings: Settings }>('/admin/settings', { auth: 'admin' }),
  });

  const [form, setForm] = useState<Settings | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (data?.settings) setForm(data.settings);
  }, [data]);

  if (isLoading || !form) return <PageLoader />;

  const setPct = (key: keyof Settings) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [key]: Number(e.target.value) / 100 });
  const setNum = (key: keyof Settings) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [key]: Number(e.target.value) });

  async function save() {
    if (!form) return;
    setSaving(true);
    setMsg(null);
    try {
      await api('/admin/settings', {
        method: 'PUT',
        auth: 'admin',
        body: {
          directBonusRate: form.directBonusRate,
          level1DailyRate: form.level1DailyRate,
          level2DailyRate: form.level2DailyRate,
          withdrawalFeeRate: form.withdrawalFeeRate,
          minDeposit: form.minDeposit,
          minWithdrawal: form.minWithdrawal,
          requireActiveStakeForLevelIncome: form.requireActiveStakeForLevelIncome,
          depositAddress: form.depositAddress,
          paused: form.paused,
        },
      });
      setMsg({ kind: 'success', text: 'Settings saved.' });
    } catch (e) {
      setMsg({ kind: 'error', text: e instanceof ApiError ? e.message : 'Save failed' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 animate-fade-up max-w-3xl">
      <h1 className="heading-font text-3xl font-bold text-white">Platform Settings</h1>

      {msg && <Alert kind={msg.kind}>{msg.text}</Alert>}

      <Card className="space-y-5">
        <h2 className="heading-font text-lg font-bold text-white">Referral Rates</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          <Field label="Direct Bonus (%)"><input type="number" step="0.01" value={form.directBonusRate * 100} onChange={setPct('directBonusRate')} className="input-field" /></Field>
          <Field label="Level 1 Daily (%)"><input type="number" step="0.01" value={form.level1DailyRate * 100} onChange={setPct('level1DailyRate')} className="input-field" /></Field>
          <Field label="Level 2 Daily (%)"><input type="number" step="0.01" value={form.level2DailyRate * 100} onChange={setPct('level2DailyRate')} className="input-field" /></Field>
        </div>
        <label className="flex items-center gap-3 text-sm text-slate-300">
          <input type="checkbox" checked={form.requireActiveStakeForLevelIncome} onChange={(e) => setForm({ ...form, requireActiveStakeForLevelIncome: e.target.checked })} className="h-4 w-4 accent-blue-500" />
          Require an active stake to earn level income
        </label>
      </Card>

      <Card className="space-y-5">
        <h2 className="heading-font text-lg font-bold text-white">Limits & Fees</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          <Field label="Min Deposit (USDT)"><input type="number" value={form.minDeposit} onChange={setNum('minDeposit')} className="input-field" /></Field>
          <Field label="Min Withdrawal (USDT)"><input type="number" value={form.minWithdrawal} onChange={setNum('minWithdrawal')} className="input-field" /></Field>
          <Field label="Withdrawal Fee (%)"><input type="number" step="0.01" value={form.withdrawalFeeRate * 100} onChange={setPct('withdrawalFeeRate')} className="input-field" /></Field>
        </div>
      </Card>

      <Card className="space-y-5">
        <h2 className="heading-font text-lg font-bold text-white">Platform</h2>
        <Field label="Deposit Address (BEP20)">
          <input value={form.depositAddress} onChange={(e) => setForm({ ...form, depositAddress: e.target.value })} className="input-field font-mono text-sm" />
        </Field>
        <label className="flex items-center gap-3 text-sm text-slate-300">
          <input type="checkbox" checked={form.paused} onChange={(e) => setForm({ ...form, paused: e.target.checked })} className="h-4 w-4 accent-red-500" />
          Pause new deposits & stakes (kill switch)
        </label>
      </Card>

      <button onClick={save} disabled={saving} className="btn-primary px-8 py-3">
        {saving ? <Spinner /> : 'Save Settings'}
      </button>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="label-text block mb-1">{label}</label>
      {children}
    </div>
  );
}
