import type { CoinPackage, Transaction } from './types';

export const COINS_PER_USD = 82.4;
export const DEFAULT_BALANCE_USD = 1863707278.87;
export const DEFAULT_USERNAME = '__.ian._';
export const DAILY_LIMIT_TOTAL = 1000;
export const DAILY_LIMIT_REMAIN = 1000;
export const MONTH_FILTERS = ['Sep 2026', 'Oct 2026', 'Aug 2026', 'All months'] as const;
export const SUMMARY_IN_USD = 1800;
export const SUMMARY_OUT_USD = 7658;

export const STORAGE_BALANCE_KEY = 'exchange_coins_balance_v1';
export const STORAGE_TX_KEY = 'exchange_coins_transactions_v1';

export const COIN_PACKAGES: CoinPackage[] = [
  { id: 'pkg-250', coins: 250, usdPrice: 3.03 },
  { id: 'pkg-500', coins: 500, usdPrice: 6.07 },
  { id: 'pkg-15000', coins: 15000, usdPrice: 182.04 },
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx-init-1',
    title: 'LIVE Gifts balance exchanged for 41,200,000 Coins',
    timestamp: '10/27/2026 08:06:59',
    monthKey: 'Sep 2026',
    amountUsd: 500000,
    direction: 'out',
    coins: 41200000,
    recipient: '@__.ian._',
    referenceNumber: 'TK7440689611FU1401',
  },
  {
    id: 'tx-init-2',
    title: 'LIVE Gifts balance exchanged for 41,200,000 Coins',
    timestamp: '10/27/2026 08:06:40',
    monthKey: 'Sep 2026',
    amountUsd: 500000,
    direction: 'out',
    coins: 41200000,
    recipient: '@__.ian._',
    referenceNumber: 'TK7440689588FU1392',
  },
  {
    id: 'tx-init-3',
    title: 'LIVE Gifts balance exchanged for 65,920,000 Coins',
    timestamp: '10/27/2026 07:35:56',
    monthKey: 'Sep 2026',
    amountUsd: 800000,
    direction: 'out',
    coins: 65920000,
    recipient: '@__.ian._',
    referenceNumber: 'TK7440671234AB8812',
  },
  {
    id: 'tx-init-4',
    title: 'LIVE Gifts balance exchanged for 741,600 Coins',
    timestamp: '10/27/2026 07:35:47',
    monthKey: 'Sep 2026',
    amountUsd: 9000,
    direction: 'out',
    coins: 741600,
    recipient: '@__.ian._',
    referenceNumber: 'TK7440671190CD4409',
  },
  {
    id: 'tx-init-5',
    title: 'LIVE Gifts balance exchanged for 659,200 Coins',
    timestamp: '10/27/2026 07:35:30',
    monthKey: 'Sep 2026',
    amountUsd: 8000,
    direction: 'out',
    coins: 659200,
    recipient: '@__.ian._',
    referenceNumber: 'TK7440671042EF2105',
  },
];

export function formatUsd(amount: number, decimals = 2): string {
  return amount.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatCoins(amount: number): string {
  return Math.round(amount).toLocaleString('en-US');
}

export function usdToCoins(usd: number): number {
  return Math.round(usd * COINS_PER_USD);
}

export function formatRawInput(raw: string): string {
  if (!raw || raw === '0') return '0';
  const [intPart, decPart] = raw.split('.');
  const formattedInt = intPart ? Number(intPart).toLocaleString('en-US') : '0';
  return raw.includes('.') ? `${formattedInt}.${decPart ?? ''}` : formattedInt;
}

export function formatFollowers(count: number): string {
  const safe = Math.max(0, Math.floor(count || 0));
  if (safe >= 1e9) return `${(safe / 1e9).toFixed(1).replace(/\.0$/, '')}B followers`;
  if (safe >= 1e6) return `${(safe / 1e6).toFixed(1).replace(/\.0$/, '')}M followers`;
  if (safe >= 1e3) return `${(safe / 1e3).toFixed(1).replace(/\.0$/, '')}K followers`;
  return `${safe.toLocaleString('en-US')} ${safe === 1 ? 'follower' : 'followers'}`;
}

export function formatTxAmount(amountUsd: number, direction: 'in' | 'out'): string {
  return `${direction === 'out' ? '-USD' : '+USD'}${amountUsd.toFixed(2)}`;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatDateParts(date = new Date()): {
  receiptTime: string;
  txTimestamp: string;
} {
  const year = date.getFullYear();
  const month = pad2(date.getMonth() + 1);
  const day = pad2(date.getDate());
  const hours = pad2(date.getHours());
  const minutes = pad2(date.getMinutes());
  const seconds = pad2(date.getSeconds());
  return {
    receiptTime: `${year}/${month}/${day} ${hours}:${minutes}:${seconds}`,
    txTimestamp: `${month}/${day}/${year} ${hours}:${minutes}:${seconds}`,
  };
}

export function generateReferenceNumber(): string {
  const digits10 = Array.from({ length: 10 }, () => Math.floor(Math.random() * 10)).join('');
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const twoLetters =
    letters[Math.floor(Math.random() * 26)] + letters[Math.floor(Math.random() * 26)];
  const digits4 = Array.from({ length: 4 }, () => Math.floor(Math.random() * 10)).join('');
  return `TK${digits10}${twoLetters}${digits4}`;
}

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume();
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

export function playTickSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1180 + Math.random() * 240, now);
    gain.gain.setValueAtTime(0.018, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.025);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.03);
  } catch {
    // Ignore audio errors
  }
}

export function playSuccessChime(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.065);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.065);
      gain.gain.exponentialRampToValueAtTime(0.06, now + idx * 0.065 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.065 + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.065);
      osc.stop(now + idx * 0.065 + 0.3);
    });
  } catch {
    // Ignore audio errors
  }
}
