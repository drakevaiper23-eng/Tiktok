import React from 'react';
import { Check, CircleCheck } from 'lucide-react';
import { formatCoins, formatUsd } from '../constants';
import type { ExchangeReceipt } from '../types';
import { ConfettiCanvas } from './ConfettiCanvas';
import { CoinIcon, TikTokCircleIcon } from './Icons';

interface SuccessScreenProps {
  receipt: ExchangeReceipt;
  onGoBack: () => void;
}

export const SuccessScreen: React.FC<SuccessScreenProps> = ({ receipt, onGoBack }) => (
  <div className="relative flex flex-col min-h-screen sm:min-h-[844px] bg-white overflow-hidden">
    <ConfettiCanvas active durationMs={5200} density={88} />

    <header className="relative z-20 flex items-center justify-end h-[48px] px-4">
      <div className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#24c65f]">
        <CircleCheck className="w-3.5 h-3.5 stroke-[2.4]" />
        <span>Success</span>
      </div>
    </header>

    <main className="relative z-20 flex-1 flex flex-col px-5 pt-10 pb-6">
      <div className="flex flex-col items-center text-center">
        <div className="w-[74px] h-[74px] rounded-full bg-[#24c65f] flex items-center justify-center shadow-[0_8px_20px_rgba(36,198,95,0.28)] animate-check-pop">
          <Check className="w-10 h-10 text-white stroke-[3.4]" />
        </div>
        <h1 className="mt-5 text-[22px] font-extrabold text-[#161823] tracking-[-0.02em]">
          Exchange Completed!
        </h1>
        <p className="mt-2 flex items-center justify-center flex-wrap gap-1.5 text-[14px] text-[#5e6066]">
          <span>You exchanged for</span>
          <CoinIcon className="w-4 h-4 shrink-0" />
          <span className="font-bold text-[#161823] tabular-nums">
            {formatCoins(receipt.coinsExchanged)} Coins
          </span>
        </p>
      </div>

      <div className="mt-9 space-y-4 text-[13.5px]">
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#76767a]">Recipient</span>
          <span className="font-bold text-[#161823] truncate">{receipt.recipient}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#76767a]">Coins Exchanged</span>
          <span className="font-bold text-[#161823] tabular-nums">
            {formatCoins(receipt.coinsExchanged)} Coins
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#76767a]">Deducted Amount</span>
          <span className="font-bold text-[#161823] tabular-nums">
            ${formatUsd(receipt.deductedAmountUsd, 2)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#76767a] shrink-0">Reference Number</span>
          <span className="font-bold text-[#161823] tabular-nums tracking-[0.01em] truncate">
            {receipt.referenceNumber}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#76767a]">Time</span>
          <span className="font-bold text-[#161823] tabular-nums">{receipt.timeDisplay}</span>
        </div>
      </div>

      <div className="mt-auto pt-8">
        <div className="rounded-[12px] bg-[#f8f8f9] border border-[#ededf0] p-3.5 flex items-center gap-3">
          <TikTokCircleIcon className="w-[38px] h-[38px] shrink-0" />
          <div className="min-w-0">
            <p className="text-[14.5px] font-bold text-[#161823] leading-snug">
              Start gifter level
            </p>
            <p className="text-[12px] leading-[1.38] text-[#76767a] mt-0.5">
              Send your first Gift to begin your gifter journey and unlock more rewards as you level
              up
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onGoBack}
          className="mt-5 w-full h-[48px] rounded-[10px] bg-[#24c65f] hover:bg-[#1fb656] active:scale-[0.99] text-white text-[16px] font-semibold transition-all cursor-pointer"
        >
          Go back
        </button>
      </div>
    </main>
  </div>
);
