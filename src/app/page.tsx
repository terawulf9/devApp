import Link from 'next/link';
import { LandingNav } from '@/components/landing/LandingNav';

const STATS = [
  { label: 'Base Staking', value: '0.25%', tag: 'Daily', tagColor: 'text-blue-400' },
  { label: 'Network Cap', value: '3.0x', tag: 'Max Return', tagColor: 'text-indigo-400' },
  { label: 'Direct Commission', value: '5.0%', tag: 'Instant', tagColor: 'text-emerald-400' },
  { label: 'Withdrawal Fee', value: '0%', tag: 'After 30d', tagColor: 'text-violet-400' },
];

const PACKAGES = [
  { name: 'Starter', amount: '100 USDT', daily: '0.25%', cap: '300%' },
  { name: 'Silver', amount: '500 USDT', daily: '0.25%', cap: '300%' },
  { name: 'Gold', amount: '1,000 USDT', daily: '0.25%', cap: '300%' },
  { name: 'VIP', amount: '5,000+ USDT', daily: '0.25%', cap: '300%' },
  { name: 'Elite VIP', amount: '10,000+ USDT', daily: '0.25%', cap: '300%' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950">
      <LandingNav />

      {/* Hero */}
      <header className="relative overflow-hidden pt-24 pb-20 px-6 border-b border-slate-900">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.08),transparent_45%)]" />
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <span className="inline-flex items-center gap-1.5 py-1 px-3 rounded-full text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20 mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" /> Protocol Live: Build Your Nexus
          </span>
          <h1 className="heading-font text-4xl sm:text-6xl font-bold tracking-tight text-white mb-6 max-w-4xl mx-auto leading-[1.1]">
            Stop Trading the Noise. <br />
            <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-violet-400 bg-clip-text text-transparent">
              Anchor the Network Ecosystem.
            </span>
          </h1>
          <p className="text-base sm:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Deploy USDT directly into the validation stream. Secure the network instantly, extract
            predictable daily returns, and multiply your yield through multi-tier referral mechanics.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4 max-w-md mx-auto">
            <Link
              href="/dashboard"
              className="heading-font bg-white hover:bg-slate-100 text-slate-950 font-bold px-8 py-4 rounded-xl text-center transition-all duration-200 shadow-xl"
            >
              Launch Staking Core
            </Link>
            <a
              href="#packages"
              className="heading-font border border-slate-800 hover:border-slate-700 bg-slate-900/40 text-slate-300 font-semibold px-8 py-4 rounded-xl transition-all duration-200 text-center"
            >
              View Packages
            </a>
          </div>
        </div>
      </header>

      {/* Stat strip */}
      <section className="max-w-7xl mx-auto px-6 -mt-8 relative z-20">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {STATS.map((s) => (
            <div key={s.label} className="card p-6">
              <p className="label-text mb-1">{s.label}</p>
              <p className="heading-font text-2xl sm:text-3xl font-bold text-white">
                {s.value} <span className={`text-sm font-medium ${s.tagColor}`}>{s.tag}</span>
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Validation engine */}
      <section id="forge" className="max-w-7xl mx-auto px-6 py-24">
        <div className="grid lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-8">
            <div>
              <h2 className="heading-font text-3xl font-bold text-white mb-4">The Validation Engine</h2>
              <p className="text-slate-400 leading-relaxed">
                When you deposit USDT into the AURA pool, your capital is deployed to clear network
                congestion and sign transactional blocks — generating predictable daily rewards.
              </p>
            </div>
            <div className="space-y-4">
              <Step n="1" color="blue" title="Linear Minting Mechanics">
                Every block generates 0.25% yield directly to your balance dashboard every 24 hours.
              </Step>
              <Step n="2" color="indigo" title="The 300% Safety Protocol">
                To maintain ecosystem stability, any node caps out at 3x total return. Once reached,
                the node closes cleanly.
              </Step>
            </div>
            <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/10 text-sm text-amber-400/90 leading-relaxed">
              <strong>Ecosystem Rule:</strong> If you stake 100 USDT, your contract stays live until
              it distributes a firm maximum of 300 USDT across all channels before expiration.
            </div>
          </div>

          {/* Packages card */}
          <div id="packages" className="lg:col-span-7 card border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl shadow-glow relative">
            <div className="absolute top-4 right-4 flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full text-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Live Packages
            </div>
            <h3 className="heading-font text-xl font-bold text-white mb-6">Investment Packages</h3>
            <div className="space-y-3">
              {PACKAGES.map((p) => (
                <div
                  key={p.name}
                  className="flex items-center justify-between bg-slate-950 border border-slate-800/60 rounded-2xl px-4 py-3"
                >
                  <div>
                    <p className="heading-font font-semibold text-white">{p.name}</p>
                    <p className="text-xs text-slate-500">{p.amount}</p>
                  </div>
                  <div className="flex items-center gap-6 text-right">
                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Daily</p>
                      <p className="heading-font text-sm font-semibold text-blue-400">{p.daily}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Max</p>
                      <p className="heading-font text-sm font-semibold text-indigo-400">{p.cap}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <Link
              href="/dashboard"
              className="btn-primary w-full mt-6 py-4 text-base justify-center bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600"
            >
              Connect & Start Staking
            </Link>
            <p className="text-center text-xs text-slate-500 mt-3">
              Wallet connect only. Your AURA ID is generated on first connection.
            </p>
          </div>
        </div>
      </section>

      {/* Referral ecosystem */}
      <section className="border-t border-slate-900 bg-slate-950/40 py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl mx-auto text-center mb-16">
            <h2 className="heading-font text-3xl sm:text-4xl font-bold text-white mb-4">
              The Multi-Tiered Referral Ecosystem
            </h2>
            <p className="text-slate-400">
              Network scalability thrives on connectivity. When you loop new nodes into your downline,
              your rewards scale automatically.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            <ReferralCard tier="Direct Tier 1" tierColor="text-blue-400" title="Node Directs" value="0.10%" unit="Daily">
              Earn recurring yield from the level-1 users you introduce to the protocol.
            </ReferralCard>
            <ReferralCard tier="Network Tier 2" tierColor="text-indigo-400" title="Extended Network" value="0.05%" unit="Daily">
              Accumulate downstream yield from secondary level-2 nodes in your network.
            </ReferralCard>
            <ReferralCard
              tier="Instant Bounty"
              tierColor="text-emerald-400"
              title="Direct Commission"
              value="5.00%"
              unit="Instant"
              valueColor="text-emerald-400"
              highlight
            >
              Receive an instant 5% bonus whenever your direct referrals deposit USDT.
            </ReferralCard>
          </div>
        </div>
      </section>

      {/* Withdrawal architecture */}
      <section className="max-w-4xl mx-auto px-6 py-24 text-center">
        <h2 className="heading-font text-3xl font-bold text-white mb-4">
          Withdrawal Architecture
        </h2>
        <p className="text-slate-400 max-w-2xl mx-auto mb-12">
          To ensure healthy liquidity, early unstaking follows a sliding fee that decays to zero with
          maturity. Daily rewards are always withdrawable.
        </p>
        <div className="grid sm:grid-cols-3 gap-4 text-left">
          <FeeCard border="border-red-950/40" color="text-red-400" tier="Immediate Unstake" fee="10.0% Fee">
            For instant, emergency asset reclamation inside the first week.
          </FeeCard>
          <FeeCard border="border-amber-950/40" color="text-amber-400" tier="Within 1 Month" fee="5.0% Fee">
            Standard cool-off buffer for active validators.
          </FeeCard>
          <FeeCard border="border-emerald-950/40" color="text-emerald-400" tier="1 Month +" fee="FREE" optimal>
            Zero withdrawal overhead once lock maturity clears.
          </FeeCard>
        </div>
      </section>

      <footer className="border-t border-slate-900 bg-slate-950 py-8 px-6 text-center text-xs text-slate-600">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>&copy; 2026 AURA Protocol. USDT BEP20 staking on BNB Smart Chain.</p>
          <div className="flex gap-6">
            <Link href="/dashboard" className="hover:text-slate-400 transition-colors">Dashboard</Link>
            <Link href="/admin/login" className="hover:text-slate-400 transition-colors">Admin</Link>
            <a href="#packages" className="hover:text-slate-400 transition-colors">Packages</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Step({
  n,
  color,
  title,
  children,
}: {
  n: string;
  color: 'blue' | 'indigo';
  title: string;
  children: React.ReactNode;
}) {
  const colors = {
    blue: 'bg-blue-500/10 border-blue-500/20 text-blue-400',
    indigo: 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400',
  }[color];
  return (
    <div className="flex items-start gap-4">
      <div className={`h-8 w-8 rounded-lg border flex items-center justify-center font-bold shrink-0 ${colors}`}>
        {n}
      </div>
      <div>
        <h4 className="heading-font text-base font-semibold text-slate-200">{title}</h4>
        <p className="text-sm text-slate-400">{children}</p>
      </div>
    </div>
  );
}

function ReferralCard({
  tier,
  tierColor,
  title,
  value,
  unit,
  valueColor = 'text-white',
  highlight = false,
  children,
}: {
  tier: string;
  tierColor: string;
  title: string;
  value: string;
  unit: string;
  valueColor?: string;
  highlight?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`p-6 rounded-2xl relative overflow-hidden border ${
        highlight
          ? 'bg-gradient-to-b from-slate-900 to-indigo-950/40 border-indigo-900/50 shadow-xl shadow-indigo-950/20'
          : 'bg-slate-900/60 border-slate-800'
      }`}
    >
      <span className={`text-xs font-bold uppercase tracking-widest mb-2 block ${tierColor}`}>{tier}</span>
      <h3 className="heading-font text-xl font-bold text-white mb-2">{title}</h3>
      <p className="text-sm text-slate-400 mb-6">{children}</p>
      <div className="pt-4 border-t border-slate-800 flex justify-between items-baseline">
        <span className="text-xs text-slate-500">Reward:</span>
        <span className={`heading-font text-xl font-bold ${valueColor}`}>
          {value} <span className="text-xs text-slate-400 font-normal">{unit}</span>
        </span>
      </div>
    </div>
  );
}

function FeeCard({
  border,
  color,
  tier,
  fee,
  optimal = false,
  children,
}: {
  border: string;
  color: string;
  tier: string;
  fee: string;
  optimal?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={`bg-slate-900/40 border p-5 rounded-2xl relative overflow-hidden ${border}`}>
      {optimal && (
        <div className="absolute top-0 right-0 bg-emerald-500 text-[9px] font-bold px-2 py-0.5 text-slate-950 rounded-bl-lg uppercase tracking-wider">
          Optimal
        </div>
      )}
      <p className={`text-xs font-bold uppercase tracking-wide mb-1 ${color}`}>{tier}</p>
      <p className="heading-font text-2xl font-bold text-white mb-1">{fee}</p>
      <p className="text-xs text-slate-500">{children}</p>
    </div>
  );
}
