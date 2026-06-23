'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuth } from '@/components/AuthProvider';
import type {
  DashboardStats,
  Package,
  Paginated,
  ReferralData,
  Stake,
  Transaction,
  User,
} from '@/lib/types';

export function useDashboard() {
  const { authenticated } = useAuth();
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: () => api<{ user: User; stats: DashboardStats }>('/users/me/dashboard', { auth: 'user' }),
    enabled: authenticated,
  });
}

export function usePackages() {
  return useQuery({
    queryKey: ['packages'],
    queryFn: () => api<{ packages: Package[] }>('/packages'),
  });
}

export function useStakes() {
  const { authenticated } = useAuth();
  return useQuery({
    queryKey: ['stakes'],
    queryFn: () => api<{ stakes: Stake[] }>('/stakes', { auth: 'user' }),
    enabled: authenticated,
  });
}

export function useDepositInfo() {
  return useQuery({
    queryKey: ['deposit-info'],
    queryFn: () =>
      api<{ depositAddress: string; tokenContract: string; network: string; chainMode: string }>(
        '/deposits/info'
      ),
  });
}

export function useWithdrawals() {
  const { authenticated } = useAuth();
  return useQuery({
    queryKey: ['withdrawals'],
    queryFn: () => api<{ withdrawals: Transaction[] }>('/withdrawals', { auth: 'user' }),
    enabled: authenticated,
  });
}

export function useTransactions(type?: string, page = 1) {
  const { authenticated } = useAuth();
  return useQuery({
    queryKey: ['transactions', type ?? 'all', page],
    queryFn: () =>
      api<Paginated<Transaction>>(
        `/users/me/transactions?page=${page}&limit=15${type ? `&type=${type}` : ''}`,
        { auth: 'user' }
      ),
    enabled: authenticated,
  });
}

export function useReferrals() {
  const { authenticated } = useAuth();
  return useQuery({
    queryKey: ['referrals'],
    queryFn: () => api<ReferralData>('/referrals', { auth: 'user' }),
    enabled: authenticated,
  });
}

/** Invalidates all balance-affecting queries after a mutation. */
export function useRefreshAll() {
  const qc = useQueryClient();
  const { refresh } = useAuth();
  return async () => {
    await refresh();
    await qc.invalidateQueries();
  };
}
