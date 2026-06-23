'use client';

import { useState } from 'react';
import { useAccount } from 'wagmi';
import { useDashboard, useWithdrawals, useRefreshAll } from '@/lib/hooks';
import { api, ApiError } from '@/lib/api';
import { Card, Alert, Spinner, Badge, PageLoader } from '@/components/ui';
import { usdt, shortAddr, dateTimeLabel } from '@/lib/format';

export default function WithdrawPage() {
  const { address } = useAccount();
  const { data: dash, isLoading } = useDashboard();
  const { data: wdData, refetch } = useWithdrawals();
  const refreshAll = useRefreshAll();

  const [amount, setAmount] = useState('');
  const [toAddress, setToAddress] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const balance = dash?.stats.availableBalance ?? 0;

  async function submit() {
    setMsg(null);
    const amt = Number(amount);
    if (!amt || amt <= 0) return setMsg({ kind: 'error', text: 'Enter a valid amount' });
    if (amt > balance) return setMsg({ kind: 'error', text: 'Amount exceeds available balance' });
    setSubmitting(true);
    try {
      const res = await api<{ completed: boolean; net: number }>('/withdrawals', {
        method: 'POST',
        auth: 'user',
        body: { amount: amt, toAddress: toAddress || undefined },
      });
      setAmount('');
      setToAddress('');
      await refreshAll();
      await refetch();
      setMsg({
        kind: 'success',
        text: res.completed
          ? `Withdrawal of ${usdt(res.net)} USDT sent to your wallet.`
          : `Withdrawal request submitted and is pending approval. ${usdt(res.net)} USDT will be sent on approval.`,
      });
    } catch (e) {
      setMsg({ kind: 'error', text: e instanceof ApiError ? e.message : 'Withdrawal failed' });
    } finally {
      setSubmitting(false);
    }
  }

  if (isLoading) return <PageLoader />;
  const withdrawals = wdData?.withdrawals || [];

  return (
    <div className="space-y-8 animate-fade-up">
      <div>
        <h1 className="heading-font text-3xl font-bold text-white">Withdraw USDT</h1>
        <p className="text-slate-400 mt-1">Withdraw your available balance to a BEP20 wallet.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <div className="flex justify-between items-baseline mb-4">
            <h2 className="heading-font text-lg font-bold text-white">Request Withdrawal</h2>
            <span className="text-sm text-slate-400">Available: <span className="text-white font-semibold">{usdt(balance)}</span></span>
          </div>

          <label className="label-text">Amount (USDT)</label>
          <div className="flex items-center gap-2 mt-1 mb-4">
            <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" className="input-field heading-font text-xl" />
            <button onClick={() => setAmount(String(balance))} className="btn-ghost px-3 py-2 text-xs">MAX</button>
          </div>

          <label className="label-text">Destination Address</label>
          <input
            value={toAddress}
            onChange={(e) => setToAddress(e.target.value)}
            placeholder={address || '0x… (defaults to connected wallet)'}
            className="input-field font-mono text-sm mt-1 mb-4"
          />

          {msg && <div className="mb-4"><Alert kind={msg.kind}>{msg.text}</Alert></div>}

          <button onClick={submit} disabled={submitting} className="btn-primary w-full py-3 justify-center">
            {submitting ? <Spinner /> : 'Request Withdrawal'}
          </button>
        </Card>

        <Card>
          <h2 className="heading-font text-lg font-bold text-white mb-4">How Withdrawals Work</h2>
          <ul className="space-y-3 text-sm text-slate-400">
            <li>• Funds are held immediately when you request, preventing double-spend.</li>
            <li>• In manual/queue mode, an admin approves and pays out to your wallet.</li>
            <li>• Defaults to your connected wallet if no address is provided.</li>
            <li>• Withdrawal fees (if any) are deducted from the requested amount.</li>
          </ul>
        </Card>
      </div>

      <div>
        <h2 className="heading-font text-xl font-bold text-white mb-4">Withdrawal History</h2>
        {withdrawals.length === 0 ? (
          <Card><p className="text-slate-500 text-sm">No withdrawals yet.</p></Card>
        ) : (
          <Card className="!p-0 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="text-left text-slate-500 border-b border-slate-800">
                <tr>
                  <th className="px-5 py-3 font-medium">Date</th>
                  <th className="px-5 py-3 font-medium">Amount</th>
                  <th className="px-5 py-3 font-medium">To</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {withdrawals.map((w) => (
                  <tr key={w.id} className="border-b border-slate-800/50 last:border-0">
                    <td className="px-5 py-3 text-slate-400">{dateTimeLabel(w.createdAt)}</td>
                    <td className="px-5 py-3 heading-font text-white">{usdt(Math.abs(w.amount))} USDT</td>
                    <td className="px-5 py-3 font-mono text-xs text-slate-400">{shortAddr(w.meta?.toAddress)}</td>
                    <td className="px-5 py-3"><Badge status={w.status} /></td>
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
