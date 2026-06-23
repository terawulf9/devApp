export interface User {
  id: string;
  userId: string;
  walletAddress: string;
  sponsorId: string | null;
  referralCode: string;
  totalDeposit: number;
  totalStaked: number;
  totalRewards: number;
  totalReferralEarnings: number;
  totalWithdrawn: number;
  availableBalance: number;
  status: 'active' | 'blocked';
  createdAt: string;
}

export interface DashboardStats {
  availableBalance: number;
  totalDeposit: number;
  totalStaked: number;
  totalRewards: number;
  totalReferralEarnings: number;
  totalWithdrawn: number;
  activeStakes: number;
  completedStakes: number;
  estimatedDailyIncome: number;
  referrals: { level1: number; level2: number };
}

export interface Stake {
  id: string;
  userId?: string;
  packageName: string;
  stakeAmount: number;
  dailyRate: number;
  dailyReward: number;
  maxCap: number;
  totalEarned: number;
  remainingCap: number;
  progressPct: number;
  status: 'active' | 'completed' | 'cancelled';
  startedAt: string;
  lastAccruedAt: string;
  completedAt: string | null;
}

export interface Transaction {
  id: string;
  userId?: string;
  type: string;
  amount: number;
  fee: number;
  balanceAfter: number | null;
  status: string;
  meta: Record<string, unknown> & {
    txHash?: string | null;
    toAddress?: string | null;
    fromUserId?: string | null;
    level?: number | null;
    packageName?: string | null;
    note?: string | null;
  };
  createdAt: string;
  processedAt: string | null;
}

export interface Package {
  name: string;
  min: number;
  max: number | null;
  dailyRatePct: number;
  maxReturnPct: number;
}

export interface ReferralData {
  referralCode: string;
  sponsorId: string | null;
  counts: { level1: number; level2: number };
  earnings: { directBonus: number; levelIncome: number; total: number };
  directReferrals: Array<{
    userId: string;
    walletAddress: string;
    totalDeposit: number;
    totalStaked: number;
    status: string;
    joinedAt: string;
  }>;
}

export interface Paginated<T> {
  items: T[];
  pagination: { page: number; limit: number; total: number; pages: number };
}

export interface AdminStats {
  users: number;
  blockedUsers: number;
  activeStakes: number;
  pendingDeposits: number;
  pendingWithdrawals: number;
  totals: {
    totalDeposit: number;
    totalStaked: number;
    totalRewards: number;
    totalReferral: number;
    totalWithdrawn: number;
    liabilityBalance: number;
  };
}

export interface Settings {
  directBonusRate: number;
  level1DailyRate: number;
  level2DailyRate: number;
  minDeposit: number;
  minWithdrawal: number;
  withdrawalFeeRate: number;
  requireActiveStakeForLevelIncome: boolean;
  depositAddress: string;
  paused: boolean;
}
