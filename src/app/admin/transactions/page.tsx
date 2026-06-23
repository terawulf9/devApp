'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Card, PageLoader, Badge } from '@/components/ui';
import { usdt, dateTimeLabel, txLabel } from '@/lib/format';
import type { Paginated, Transaction } from '@/lib/types';

const TYPES = ['', 'deposit', 'withdrawal', 'stake', 'daily_reward', 'referral_bonus', 'referral_income', 'adjustment'];

export default function AdminTransactionsPage() {
  const [type, setType] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-tx', type, page],
    queryFn: () =>
      api<Paginated<Transaction>>(`/admin/transactions?page=${page}&limit=25${type ? `&type=${type}` : ''}`, {
        auth: 'admin',
      }),
  });

  return (
    <div className="space-y-6 animate-fade-up">
      <h1 className="heading-font text-3xl font-bold text-white">Transactions</h1>

      <div className="flex flex-wrap gap-2">
        {TYPES.map((t) => (
          <button
            key={t || 'all'}
            onClick={() => {
              setType(t);
              setPage(1);
            }}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              type === t ? 'bg-violet-500/10 text-violet-300 border border-violet-500/20' : 'text-slate-400 border border-transparent hover:text-slate-200'
            }`}
          >
            {t ? txLabel(t) : 'All'}
          </button>
        ))}
      </div>

      {isLoading || !data ? (
        <PageLoader />
      ) : (
        <>
          <Card className="!p-0 overflow-x-auto">
            <table className="w-full text-sm min-w-[720px]">
              <thead className="text-left text-slate-500 border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">User</th>
                  <th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 font-medium">Amount</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Note</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((t) => (
                  <tr key={t.id} className="border-b border-slate-800/50 last:border-0">
                    <td className="px-4 py-3 text-slate-400 whitespace-nowrap">{dateTimeLabel(t.createdAt)}</td>
                    <td className="px-4 py-3 heading-font text-white">{t.userId}</td>
                    <td className="px-4 py-3 text-slate-300">{txLabel(t.type)}</td>
                    <td className={`px-4 py-3 heading-font font-semibold ${t.amount >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {t.amount >= 0 ? '+' : ''}{usdt(t.amount)}
                    </td>
                    <td className="px-4 py-3"><Badge status={t.status} /></td>
                    <td className="px-4 py-3 text-slate-500 text-xs max-w-[220px] truncate">{t.meta?.note || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-500">{data.pagination.total} total</span>
            <div className="flex gap-2">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1} className="btn-ghost px-4 py-2 text-sm">Prev</button>
              <span className="text-sm text-slate-500 px-2 self-center">{data.pagination.page}/{data.pagination.pages || 1}</span>
              <button onClick={() => setPage((p) => p + 1)} disabled={page >= data.pagination.pages} className="btn-ghost px-4 py-2 text-sm">Next</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
