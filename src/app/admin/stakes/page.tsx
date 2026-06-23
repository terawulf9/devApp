'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Card, PageLoader, Badge } from '@/components/ui';
import { usdt, dateLabel } from '@/lib/format';
import type { Paginated, Stake } from '@/lib/types';

const STATUSES = ['', 'active', 'completed', 'cancelled'];

export default function AdminStakesPage() {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-stakes', status, page],
    queryFn: () =>
      api<Paginated<Stake>>(`/admin/stakes?page=${page}&limit=20${status ? `&status=${status}` : ''}`, {
        auth: 'admin',
      }),
  });

  return (
    <div className="space-y-6 animate-fade-up">
      <h1 className="heading-font text-3xl font-bold text-white">Stakes</h1>

      <div className="flex gap-2">
        {STATUSES.map((s) => (
          <button
            key={s || 'all'}
            onClick={() => {
              setStatus(s);
              setPage(1);
            }}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium capitalize transition-colors ${
              status === s ? 'bg-violet-500/10 text-violet-300 border border-violet-500/20' : 'text-slate-400 border border-transparent hover:text-slate-200'
            }`}
          >
            {s || 'All'}
          </button>
        ))}
      </div>

      {isLoading || !data ? (
        <PageLoader />
      ) : (
        <>
          <Card className="!p-0 overflow-x-auto">
            <table className="w-full text-sm min-w-[760px]">
              <thead className="text-left text-slate-500 border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3 font-medium">User</th>
                  <th className="px-4 py-3 font-medium">Package</th>
                  <th className="px-4 py-3 font-medium">Amount</th>
                  <th className="px-4 py-3 font-medium">Earned</th>
                  <th className="px-4 py-3 font-medium">Cap</th>
                  <th className="px-4 py-3 font-medium">Started</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((s) => (
                  <tr key={s.id} className="border-b border-slate-800/50 last:border-0">
                    <td className="px-4 py-3 heading-font text-white">{s.userId}</td>
                    <td className="px-4 py-3 text-slate-300">{s.packageName}</td>
                    <td className="px-4 py-3 text-slate-200">{usdt(s.stakeAmount)}</td>
                    <td className="px-4 py-3 text-emerald-400">{usdt(s.totalEarned)}</td>
                    <td className="px-4 py-3 text-indigo-400">{usdt(s.maxCap)}</td>
                    <td className="px-4 py-3 text-slate-400">{dateLabel(s.startedAt)}</td>
                    <td className="px-4 py-3"><Badge status={s.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          <Pager page={page} pages={data.pagination.pages} total={data.pagination.total} onPage={setPage} />
        </>
      )}
    </div>
  );
}

function Pager({ page, pages, total, onPage }: { page: number; pages: number; total: number; onPage: (p: number) => void }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-slate-500">{total} total</span>
      <div className="flex gap-2">
        <button onClick={() => onPage(Math.max(1, page - 1))} disabled={page <= 1} className="btn-ghost px-4 py-2 text-sm">Prev</button>
        <span className="text-sm text-slate-500 px-2 self-center">{page}/{pages || 1}</span>
        <button onClick={() => onPage(page + 1)} disabled={page >= pages} className="btn-ghost px-4 py-2 text-sm">Next</button>
      </div>
    </div>
  );
}
