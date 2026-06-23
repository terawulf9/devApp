'use client';

import { useState } from 'react';
import { useTransactions } from '@/lib/hooks';
import { Card, PageLoader, Badge, EmptyState } from '@/components/ui';
import { usdt, dateTimeLabel, txLabel } from '@/lib/format';

const FILTERS = [
  { value: '', label: 'All' },
  { value: 'deposit', label: 'Deposits' },
  { value: 'withdrawal', label: 'Withdrawals' },
  { value: 'stake', label: 'Stakes' },
  { value: 'daily_reward', label: 'Rewards' },
  { value: 'referral_bonus', label: 'Ref. Bonus' },
  { value: 'referral_income', label: 'Level Income' },
];

export default function TransactionsPage() {
  const [type, setType] = useState('');
  const [page, setPage] = useState(1);
  const { data, isLoading } = useTransactions(type || undefined, page);

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="heading-font text-3xl font-bold text-white">Transactions</h1>
        <p className="text-slate-400 mt-1">Your complete ledger of deposits, stakes, rewards and withdrawals.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => {
              setType(f.value);
              setPage(1);
            }}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              type === f.value ? 'bg-blue-500/10 text-blue-300 border border-blue-500/20' : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <PageLoader />
      ) : !data || data.items.length === 0 ? (
        <EmptyState title="No transactions" hint="Activity will appear here as you deposit, stake and earn." />
      ) : (
        <>
          <Card className="!p-0 overflow-x-auto">
            <table className="w-full text-sm min-w-[640px]">
              <thead className="text-left text-slate-500 border-b border-slate-800">
                <tr>
                  <th className="px-5 py-3 font-medium">Date</th>
                  <th className="px-5 py-3 font-medium">Type</th>
                  <th className="px-5 py-3 font-medium">Amount</th>
                  <th className="px-5 py-3 font-medium">Balance After</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Note</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((t) => (
                  <tr key={t.id} className="border-b border-slate-800/50 last:border-0">
                    <td className="px-5 py-3 text-slate-400 whitespace-nowrap">{dateTimeLabel(t.createdAt)}</td>
                    <td className="px-5 py-3 text-slate-200">{txLabel(t.type)}</td>
                    <td className={`px-5 py-3 heading-font font-semibold ${t.amount >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {t.amount >= 0 ? '+' : ''}{usdt(t.amount)}
                    </td>
                    <td className="px-5 py-3 text-slate-400">{t.balanceAfter == null ? '—' : usdt(t.balanceAfter)}</td>
                    <td className="px-5 py-3"><Badge status={t.status} /></td>
                    <td className="px-5 py-3 text-slate-500 text-xs max-w-[200px] truncate">{t.meta?.note || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          {data.pagination.pages > 1 && (
            <div className="flex items-center justify-between">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1} className="btn-ghost px-4 py-2 text-sm">
                Previous
              </button>
              <span className="text-sm text-slate-500">Page {data.pagination.page} of {data.pagination.pages}</span>
              <button onClick={() => setPage((p) => p + 1)} disabled={page >= data.pagination.pages} className="btn-ghost px-4 py-2 text-sm">
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
