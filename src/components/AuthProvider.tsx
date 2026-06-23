'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useAccount, useSignMessage, useDisconnect } from 'wagmi';
import { api, setToken, clearToken, TOKEN_KEY } from '@/lib/api';
import type { User } from '@/lib/types';

interface AuthContextValue {
  user: User | null;
  token: string | null;
  authenticated: boolean;
  authenticating: boolean;
  error: string | null;
  /** Runs the nonce → sign → verify handshake for the connected wallet. */
  signIn: () => Promise<void>;
  signOut: () => void;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const SPONSOR_KEY = 'aura_sponsor';

export function AuthProvider({ children }: { children: ReactNode }) {
  const { address, isConnected } = useAccount();
  const { signMessageAsync } = useSignMessage();
  const { disconnect } = useDisconnect();

  const [user, setUser] = useState<User | null>(null);
  const [token, setTok] = useState<string | null>(null);
  const [authenticating, setAuthenticating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Capture ?ref=AURA... referral code into localStorage on first load.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const ref = new URLSearchParams(window.location.search).get('ref');
    if (ref) localStorage.setItem(SPONSOR_KEY, ref.trim().toUpperCase());
  }, []);

  // Restore an existing session token.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const existing = localStorage.getItem(TOKEN_KEY);
    if (existing) {
      setTok(existing);
      api<{ user: User }>('/auth/me', { auth: 'user' })
        .then((d) => setUser(d.user))
        .catch(() => {
          clearToken();
          setTok(null);
        });
    }
  }, []);

  const signOut = useCallback(() => {
    clearToken();
    setTok(null);
    setUser(null);
    setError(null);
    disconnect();
  }, [disconnect]);

  // If the connected wallet changes away from the authenticated user, sign out.
  useEffect(() => {
    if (user && address && address.toLowerCase() !== user.walletAddress.toLowerCase()) {
      signOut();
    }
  }, [address, user, signOut]);

  const signIn = useCallback(async () => {
    if (!address) {
      setError('Connect a wallet first');
      return;
    }
    setAuthenticating(true);
    setError(null);
    try {
      const { message } = await api<{ message: string }>(
        `/auth/nonce?address=${address}`
      );
      const signature = await signMessageAsync({ message });
      const sponsorId =
        typeof window !== 'undefined' ? localStorage.getItem(SPONSOR_KEY) : null;
      const { token: jwt, user: u } = await api<{ token: string; user: User }>(
        '/auth/verify',
        { method: 'POST', body: { address, signature, sponsorId } }
      );
      setToken(jwt);
      setTok(jwt);
      setUser(u);
    } catch (e: any) {
      setError(e?.message || 'Authentication failed');
    } finally {
      setAuthenticating(false);
    }
  }, [address, signMessageAsync]);

  const refresh = useCallback(async () => {
    if (!token) return;
    try {
      const d = await api<{ user: User }>('/auth/me', { auth: 'user' });
      setUser(d.user);
    } catch {
      /* ignore */
    }
  }, [token]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      authenticated: !!token && !!user,
      authenticating,
      error,
      signIn,
      signOut,
      refresh,
    }),
    [user, token, authenticating, error, signIn, signOut, refresh]
  );

  // expose connection state implicitly via wagmi hooks where needed
  void isConnected;

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
