# AURA Frontend — Staking Platform UI

Next.js (App Router) frontend for the AURA USDT BEP20 staking platform. It contains **three
surfaces in one deployable app**:

1. **Landing page** (`/`) — the marketing site (converted from the reference design).
2. **Client portal** (`/dashboard`, `/stake`, `/deposit`, `/withdraw`, `/referrals`, `/transactions`)
   — wallet-connect authenticated user area.
3. **Admin console** (`/admin/*`) — email/password authenticated operations console.

Built with **Next.js 14 · TypeScript · Tailwind CSS · wagmi v2 · RainbowKit v2 · TanStack Query**.

---

## Quick start

```bash
cp .env.local.example .env.local   # set NEXT_PUBLIC_API_URL + WalletConnect project id
npm install
npm run dev                        # http://localhost:3000
```

Run the [aura-backend](../aura-backend) alongside it (defaults to `http://localhost:5000`).

### Environment

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_API_URL` | Backend API base, e.g. `http://localhost:5000/api` |
| `NEXT_PUBLIC_WC_PROJECT_ID` | WalletConnect Cloud project id (free at cloud.walletconnect.com) — required by RainbowKit. Injected wallets like MetaMask work without it, but set it for mobile/WalletConnect. |
| `NEXT_PUBLIC_SITE_URL` | Public origin, used to build referral links |

---

## Authentication model

- **Users** authenticate by **wallet signature** (no passwords):
  Connect wallet → app requests a nonce from the backend → wallet signs the message →
  backend verifies & returns a JWT (auto-registering the wallet + AURA ID on first connect).
  The JWT is stored in `localStorage` (`aura_token`). A `?ref=AURА1000xx` query param is captured
  and sent as the sponsor on first registration.
- **Admins** authenticate with email/password at `/admin/login` (token in `aura_admin_token`).

The wallet auth handshake lives in [`src/components/AuthProvider.tsx`](src/components/AuthProvider.tsx);
the API client + token handling in [`src/lib/api.ts`](src/lib/api.ts).

---

## Structure

```
src/
  app/
    page.tsx              Landing page
    (portal)/             Client portal (gated by wallet auth)
      layout.tsx          PortalShell (connect → sign gate + sidebar)
      dashboard|stake|deposit|withdraw|referrals|transactions/
    admin/                Admin console (gated by admin token)
      layout.tsx          AdminShell
      login|users|stakes|deposits|withdrawals|transactions|settings/
  components/
    Providers.tsx         Wagmi + RainbowKit + React Query
    AuthProvider.tsx      Wallet sign-in context
    portal/PortalShell.tsx, admin/AdminShell.tsx
    landing/, ui.tsx, Logo.tsx
  lib/
    wagmi.ts, api.ts, hooks.ts, types.ts, format.ts
```

---

## Deploying to Vercel

1. Push to its own Git repo and import into Vercel (root = this folder).
2. Set the `NEXT_PUBLIC_*` env vars in the Vercel project.
3. Point `NEXT_PUBLIC_API_URL` at the deployed backend, and add this app's domain to the backend's
   `CLIENT_ORIGINS`.

> Both portals ship in this single Next.js app, so one Vercel project serves the landing page,
> client portal and admin console. The backend is a **separate** Vercel project (see `../aura-backend`).

---

## Design

Dark Web3 aesthetic from the reference: `Space Grotesk` (headings) + `Plus Jakarta Sans` (body),
blue→violet gradients, glassy cards. Tokens live in `tailwind.config.ts` and `globals.css`
(`.card`, `.btn-primary`, `.input-field`, etc.).
