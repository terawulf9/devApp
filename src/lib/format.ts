export function usdt(n: number | string | null | undefined, dp = 2): string {
  const v = Number(n || 0);
  return v.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp });
}

export function shortAddr(addr?: string | null): string {
  if (!addr) return '';
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}

export function pct(n: number | string | null | undefined, dp = 2): string {
  return `${Number(n || 0).toFixed(dp)}%`;
}

export function dateLabel(d?: string | Date | null): string {
  if (!d) return '—';
  const date = new Date(d);
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

export function dateTimeLabel(d?: string | Date | null): string {
  if (!d) return '—';
  return new Date(d).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const TX_LABELS: Record<string, string> = {
  deposit: 'Deposit',
  withdrawal: 'Withdrawal',
  stake: 'Stake',
  unstake: 'Unstake',
  daily_reward: 'Daily Reward',
  referral_bonus: 'Referral Bonus',
  referral_income: 'Level Income',
  fee: 'Fee',
  adjustment: 'Adjustment',
};

export function txLabel(type: string): string {
  return TX_LABELS[type] || type;
}
