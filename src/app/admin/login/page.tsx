'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, ApiError, setAdminToken } from '@/lib/api';
import { Logo } from '@/components/Logo';
import { Alert, Spinner } from '@/components/ui';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { token } = await api<{ token: string }>('/admin/auth/login', {
        method: 'POST',
        body: { email, password },
      });
      setAdminToken(token);
      router.replace('/admin');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <form onSubmit={submit} className="card p-10 max-w-md w-full">
        <div className="flex justify-center mb-6"><Logo href="/admin" /></div>
        <h1 className="heading-font text-2xl font-bold text-white text-center mb-1">Admin Console</h1>
        <p className="text-slate-400 text-sm text-center mb-8">Sign in to manage the AURA platform.</p>

        {error && <div className="mb-4"><Alert kind="error">{error}</Alert></div>}

        <label className="label-text">Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-field mt-1 mb-4" placeholder="admin@aura.io" required />

        <label className="label-text">Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input-field mt-1 mb-6" placeholder="••••••••" required />

        <button type="submit" disabled={loading} className="btn-primary w-full py-3 justify-center">
          {loading ? <Spinner /> : 'Sign In'}
        </button>
      </form>
    </div>
  );
}
