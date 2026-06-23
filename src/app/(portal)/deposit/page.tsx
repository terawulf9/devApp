'use client';

import { useState } from 'react';
import { useDepositInfo, useDashboard, useRefreshAll } from '@/lib/hooks';
import { api, ApiError } from '@/lib/api';
import { Card, Alert, Spinner, Badge, PageLoader } from '@/components/ui';
import { usdt, shortAddr, dateTimeLabel } from '@/lib/format';
import { useQuery } from '@tanstack/react-query';
import type { Transaction } from '@/lib/types';

export default function DepositPage() {
  const { data: info, isLoading } = useDepositInfo();
  const { data: dash } = useDashboard();
  const refreshAll = useRefreshAll();

  const deposits = useQuery({
    queryKey: ['deposits'],
    queryFn: () => api<{ deposits: Transaction[] }>('/deposits', { auth: 'user' }),
  });

  const [amount, setAmount] = useState('');
  const [txHash, setTxHash] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const sim = info?.chainMode === 'simulation';

  async function submit() {
    setMsg(null);
    const amt = Number(amount);
    if (!amt || amt <= 0) {
      setMsg({ kind: 'error', text: 'Enter a valid amount' });
      return;
    }
    setSubmitting(true);
    try {
      const res = await api<{ confirmed: boolean }>('/deposits', {
        method: 'POST',
        auth: 'user',
        body: { amount: amt, txHash: txHash || undefined },
      });
      setAmount('');
      setTxHash('');
      await refreshAll();
      await deposits.refetch();
      setMsg({
        kind: 'success',
        text: res.confirmed
          ? `Deposit of ${usdt(amt)} USDT credited to your balance.`
          : `Deposit of ${usdt(amt)} USDT recorded and pending admin confirmation.`,
      });
    } catch (e) {
      setMsg({ kind: 'error', text: e instanceof ApiError ? e.message : 'Deposit failed' });
    } finally {
      setSubmitting(false);
    }
  }

  if (isLoading || !info) return <PageLoader />;

  return (
    <div className="space-y-8 animate-fade-up">
      <div>
        <h1 className="heading-font text-3xl font-bold text-white">Deposit USDT</h1>
        <p className="text-slate-400 mt-1">Fund your balance with USDT on {info.network}.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Deposit address card */}
        <Card>
          <h2 className="heading-font text-lg font-bold text-white mb-4">Deposit Address</h2>
          <div className="space-y-3 text-sm">
            <Row label="Network" value={info.network} />
            <Row label="Token" value="USDT (BEP20)" />
            <div>
              <p className="label-text mb-1">Platform Deposit Address</p>
              <p className="font-mono text-xs break-all bg-slate-950 border border-slate-800 rounded-lg p-3 text-slate-300">
                {info.depositAddress}
              </p>
            </div>
            <Row label="Token Contract" value={shortAddr(info.tokenContract)} mono />
          </div>
          <Alert kind="warn">
            Only send <strong>USDT BEP20</strong> on BNB Smart Chain to this address. Sending any other
            asset or network may result in permanent loss.
          </Alert>
        </Card>

        {/* Record deposit */}
        <Card>
          <h2 className="heading-font text-lg font-bold text-white mb-4">
            {sim ? 'Record a Deposit' : 'Submit Deposit for Confirmation'}
          </h2>
          {sim && (
            <div className="mb-4">
              <Alert kind="info">
                Simulation mode: deposits are credited instantly without a real on-chain transfer.
              </Alert>
            </div>
          )}
          <label className="label-text">Amount (USDT)</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="100.00"
            className="input-field heading-font text-xl mt-1 mb-4"
          />
          {!sim && (
            <>
              <label className="label-text">Transaction Hash</label>
              <input
                value={txHash}
                onChange={(e) => setTxHash(e.target.value)}
                placeholder="0x…"
                className="input-field font-mono text-sm mt-1 mb-4"
              />
            </>
          )}
          {msg && (
            <div className="mb-4">
              <Alert kind={msg.kind}>{msg.text}</Alert>
            </div>
          )}
          <button onClick={submit} disabled={submitting} className="btn-primary w-full py-3 justify-center">
            {submitting ? <Spinner /> : sim ? 'Deposit' : 'Submit Deposit'}
          </button>
          <p className="text-xs text-slate-500 mt-3 text-center">
            Current balance: {usdt(dash?.stats.availableBalance)} USDT
          </p>
        </Card>
      </div>

      {/* History */}
      <div>
        <h2 className="heading-font text-xl font-bold text-white mb-4">Deposit History</h2>
        {(deposits.data?.deposits || []).length === 0 ? (
          <Card>
            <p className="text-slate-500 text-sm">No deposits yet.</p>
          </Card>
        ) : (
          <Card className="!p-0 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="text-left text-slate-500 border-b border-slate-800">
                <tr>
                  <th className="px-5 py-3 font-medium">Date</th>
                  <th className="px-5 py-3 font-medium">Amount</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {deposits.data!.deposits.map((d) => (
                  <tr key={d.id} className="border-b border-slate-800/50 last:border-0">
                    <td className="px-5 py-3 text-slate-400">{dateTimeLabel(d.createdAt)}</td>
                    <td className="px-5 py-3 heading-font text-white">{usdt(d.amount)} USDT</td>
                    <td className="px-5 py-3"><Badge status={d.status} /></td>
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

function Row({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-slate-500">{label}</span>
      <span className={`text-slate-200 ${mono ? 'font-mono text-xs' : ''}`}>{value}</span>
    </div>
  );
}
