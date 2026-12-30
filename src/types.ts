export interface CoinPackage {
  id: string;
  coins: number;
  usdPrice: number;
}

export interface Transaction {
  id: string;
  title: string;
  timestamp: string;
  monthKey: string;
  amountUsd: number;
  direction: 'in' | 'out';
  coins?: number;
  recipient?: string;
  referenceNumber?: string;
}

export interface TikTokUser {
  username: string;
  displayName: string;
  followerCount: number;
  followingCount: number;
  verified: boolean;
  avatarUrl: string;
}

export interface ExchangeReceipt {
  recipient: string;
  coinsExchanged: number;
  deductedAmountUsd: number;
  referenceNumber: string;
  timeDisplay: string;
  previousBalance: number;
  newBalance: number;
}

export type ViewType = 'dashboard' | 'exchange' | 'success';

export type ModalType =
  | null
  | 'settings'
  | 'withdraw'
  | 'limitInfo'
  | 'rateInfo'
  | 'help'
  | 'invite'
  | 'policy'
  | 'txDetail';
