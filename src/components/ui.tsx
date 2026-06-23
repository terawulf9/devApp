'use client';

import type { ReactNode } from 'react';

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`card p-6 ${className}`}>{children}</div>;
}

export function StatCard({
  label,
  value,
  sub,
  accent = 'text-white',
}: {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  accent?: string;
}) {
  return (
    <div className="card p-5">
      <p className="label-text mb-1">{label}</p>
      <p className={`heading-font text-2xl font-bold ${accent}`}>{value}</p>
      {sub != null && <p className="text-xs text-slate-500 mt-1">{sub}</p>}
    </div>
  );
}

const BADGE_STYLES: Record<string, string> = {
  active: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  completed: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  cancelled: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
  blocked: 'bg-red-500/10 text-red-400 border-red-500/20',
  pending: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  rejected: 'bg-red-500/10 text-red-400 border-red-500/20',
  confirmed: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
};

export function Badge({ status }: { status: string }) {
  const style = BADGE_STYLES[status] || 'bg-slate-500/10 text-slate-400 border-slate-500/20';
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize ${style}`}
    >
      {status}
    </span>
  );
}

export function Spinner({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg className={`animate-spin ${className}`} viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  );
}

export function PageLoader() {
  return (
    <div className="flex items-center justify-center py-24 text-slate-500">
      <Spinner className="h-8 w-8" />
    </div>
  );
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="card p-12 text-center">
      <p className="heading-font text-lg font-semibold text-slate-300">{title}</p>
      {hint && <p className="text-sm text-slate-500 mt-2">{hint}</p>}
    </div>
  );
}

export function Alert({
  kind = 'info',
  children,
}: {
  kind?: 'info' | 'error' | 'success' | 'warn';
  children: ReactNode;
}) {
  const styles = {
    info: 'bg-blue-500/5 border-blue-500/20 text-blue-300',
    error: 'bg-red-500/5 border-red-500/20 text-red-300',
    success: 'bg-emerald-500/5 border-emerald-500/20 text-emerald-300',
    warn: 'bg-amber-500/5 border-amber-500/20 text-amber-300',
  }[kind];
  return <div className={`rounded-xl border px-4 py-3 text-sm ${styles}`}>{children}</div>;
}
