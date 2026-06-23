'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api, ApiError } from '@/lib/api';
import { Card, PageLoader, Badge, Alert, Spinner } from '@/components/ui';
import { usdt, dateTimeLabel, shortAddr } from '@/lib/format';
import type { Transaction } from '@/lib/types';

export default function AdminWithdrawalsPage() {
  const [status, setStatus] = useState('pending');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-withdrawals', status],
    queryFn: () => api<{ items: Transaction[] }>(`/admin/withdrawals?status=${status}`, { auth: 'admin' }),
  });

  async function act(id: string, action: 'approve' | 'reject') {
    let txHash: string | undefined;
    if (action === 'approve') {
      const input = prompt('Optional payout transaction hash:', '');
      if (input === null) return;
      txHash = input || undefined;
    }
    setBusyId(id);
    setMsg(null);
    try {
      await api(`/admin/withdrawals/${id}/${action}`, {
        method: 'POST',
        auth: 'admin',
        body: action === 'approve' ? { txHash } : undefined,
      });
      await refetch();
      setMsg({ kind: 'success', text: `Withdrawal ${action === 'approve' ? 'approved' : 'rejected (funds refunded)'}.` });
    } catch (e) {
      setMsg({ kind: 'error', text: e instanceof ApiError ? e.message : 'Action failed' });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6 animate-fade-up">
      <h1 className="heading-font text-3xl font-bold text-white">Withdrawals</h1>

      <div className="flex gap-2">
        {['pending', 'completed', 'rejected'].map((s) => (
          <button
            key={s}
            onClick={() => setStatus(s)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium capitalize transition-colors ${
              status === s ? 'bg-violet-500/10 text-violet-300 border border-violet-500/20' : 'text-slate-400 border border-transparent hover:text-slate-200'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {msg && <Alert kind={msg.kind}>{msg.text}</Alert>}

      {isLoading || !data ? (
        <PageLoader />
      ) : data.items.length === 0 ? (
        <Card><p className="text-slate-500 text-sm">No {status} withdrawals.</p></Card>
      ) : (
        <Card className="!p-0 overflow-x-auto">
          <table className="w-full text-sm min-w-[820px]">
            <thead className="text-left text-slate-500 border-b border-slate-800">
              <tr>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">User</th>
                <th className="px-4 py-3 font-medium">Amount</th>
                <th className="px-4 py-3 font-medium">Fee</th>
                <th className="px-4 py-3 font-medium">Destination</th>
                <th className="px-4 py-3 font-medium">Status</th>
                {status === 'pending' && <th className="px-4 py-3 font-medium">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {data.items.map((w) => (
                <tr key={w.id} className="border-b border-slate-800/50 last:border-0">
                  <td className="px-4 py-3 text-slate-400 whitespace-nowrap">{dateTimeLabel(w.createdAt)}</td>
                  <td className="px-4 py-3 heading-font text-white">{w.userId}</td>
                  <td className="px-4 py-3 text-red-400 font-semibold">{usdt(Math.abs(w.amount))}</td>
                  <td className="px-4 py-3 text-slate-400">{usdt(w.fee)}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-400">{shortAddr(w.meta?.toAddress)}</td>
                  <td className="px-4 py-3"><Badge status={w.status} /></td>
                  {status === 'pending' && (
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => act(w.id, 'approve')} disabled={busyId === w.id} className="text-xs px-3 py-1 rounded-lg border border-emerald-700/50 text-emerald-300 hover:bg-emerald-500/10 transition-colors">
                          {busyId === w.id ? <Spinner className="h-3 w-3" /> : 'Approve & Paid'}
                        </button>
                        <button onClick={() => act(w.id, 'reject')} disabled={busyId === w.id} className="text-xs px-3 py-1 rounded-lg border border-red-700/50 text-red-300 hover:bg-red-500/10 transition-colors">
                          Reject
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
