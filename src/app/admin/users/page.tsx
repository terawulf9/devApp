'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api, ApiError } from '@/lib/api';
import { Card, PageLoader, Badge, Alert, Spinner } from '@/components/ui';
import { usdt, shortAddr, dateLabel } from '@/lib/format';
import type { Paginated, User } from '@/lib/types';

export default function AdminUsersPage() {
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-users', search, page],
    queryFn: () =>
      api<Paginated<User>>(`/admin/users?page=${page}&limit=20${search ? `&q=${encodeURIComponent(search)}` : ''}`, {
        auth: 'admin',
      }),
  });

  async function toggleBlock(u: User) {
    setBusyId(u.id);
    setMsg(null);
    try {
      await api(`/admin/users/${u.id}`, {
        method: 'PATCH',
        auth: 'admin',
        body: { status: u.status === 'active' ? 'blocked' : 'active' },
      });
      await refetch();
    } catch (e) {
      setMsg({ kind: 'error', text: e instanceof ApiError ? e.message : 'Update failed' });
    } finally {
      setBusyId(null);
    }
  }

  async function adjust(u: User) {
    const input = prompt(`Adjust balance for ${u.userId} (USDT). Use negative to debit:`, '0');
    if (input == null) return;
    const amount = Number(input);
    if (!amount) return;
    setBusyId(u.id);
    setMsg(null);
    try {
      await api(`/admin/users/${u.id}/adjust`, { method: 'POST', auth: 'admin', body: { amount } });
      await refetch();
      setMsg({ kind: 'success', text: `Adjusted ${u.userId} by ${usdt(amount)} USDT.` });
    } catch (e) {
      setMsg({ kind: 'error', text: e instanceof ApiError ? e.message : 'Adjustment failed' });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6 animate-fade-up">
      <h1 className="heading-font text-3xl font-bold text-white">Users</h1>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSearch(q.trim());
          setPage(1);
        }}
        className="flex gap-3"
      >
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search AURA ID, wallet, sponsor…" className="input-field flex-1" />
        <button className="btn-primary px-6">Search</button>
      </form>

      {msg && <Alert kind={msg.kind}>{msg.text}</Alert>}

      {isLoading || !data ? (
        <PageLoader />
      ) : (
        <>
          <Card className="!p-0 overflow-x-auto">
            <table className="w-full text-sm min-w-[860px]">
              <thead className="text-left text-slate-500 border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3 font-medium">AURA ID</th>
                  <th className="px-4 py-3 font-medium">Wallet</th>
                  <th className="px-4 py-3 font-medium">Sponsor</th>
                  <th className="px-4 py-3 font-medium">Balance</th>
                  <th className="px-4 py-3 font-medium">Staked</th>
                  <th className="px-4 py-3 font-medium">Joined</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((u) => (
                  <tr key={u.id} className="border-b border-slate-800/50 last:border-0">
                    <td className="px-4 py-3 heading-font text-white">{u.userId}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-400">{shortAddr(u.walletAddress)}</td>
                    <td className="px-4 py-3 text-slate-400">{u.sponsorId || '—'}</td>
                    <td className="px-4 py-3 text-slate-200">{usdt(u.availableBalance)}</td>
                    <td className="px-4 py-3 text-slate-200">{usdt(u.totalStaked)}</td>
                    <td className="px-4 py-3 text-slate-400">{dateLabel(u.createdAt)}</td>
                    <td className="px-4 py-3"><Badge status={u.status} /></td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => toggleBlock(u)} disabled={busyId === u.id} className="text-xs px-2 py-1 rounded-lg border border-slate-700 hover:border-red-500/40 hover:text-red-300 transition-colors">
                          {busyId === u.id ? '…' : u.status === 'active' ? 'Block' : 'Unblock'}
                        </button>
                        <button onClick={() => adjust(u)} disabled={busyId === u.id} className="text-xs px-2 py-1 rounded-lg border border-slate-700 hover:border-blue-500/40 hover:text-blue-300 transition-colors">
                          Adjust
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-500">{data.pagination.total} users</span>
            <div className="flex gap-2">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1} className="btn-ghost px-4 py-2 text-sm">Prev</button>
              <span className="text-sm text-slate-500 px-2 self-center">{data.pagination.page}/{data.pagination.pages}</span>
              <button onClick={() => setPage((p) => p + 1)} disabled={page >= data.pagination.pages} className="btn-ghost px-4 py-2 text-sm">Next</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
