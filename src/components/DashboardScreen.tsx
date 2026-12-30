import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, Info } from 'lucide-react';
import {
  DAILY_LIMIT_REMAIN,
  DAILY_LIMIT_TOTAL,
  MONTH_FILTERS,
  SUMMARY_IN_USD,
  SUMMARY_OUT_USD,
  formatTxAmount,
  formatUsd,
  playTickSound,
} from '../constants';
import type { Transaction } from '../types';
import { ConfettiCanvas } from './ConfettiCanvas';
import { HexSettingsIcon, HistoryRefreshIcon } from './Icons';

interface DashboardScreenProps {
  balanceUsd: number;
  animationFromUsd: number | null;
  onAnimationDone: () => void;
  showConfetti: boolean;
  transactions: Transaction[];
  onOpenExchange: () => void;
  onOpenWithdraw: () => void;
  onOpenSettings: () => void;
  onOpenLimitInfo: () => void;
  onOpenRateInfo: () => void;
  onSelectTransaction: (tx: Transaction) => void;
  onRefresh: () => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  balanceUsd,
  animationFromUsd,
  onAnimationDone,
  showConfetti,
  transactions,
  onOpenExchange,
  onOpenWithdraw,
  onOpenSettings,
  onOpenLimitInfo,
  onOpenRateInfo,
  onSelectTransaction,
  onRefresh,
}) => {
  const [displayedBalance, setDisplayedBalance] = useState<number>(
    animationFromUsd === null ? balanceUsd : animationFromUsd
  );
  const [selectedMonth, setSelectedMonth] = useState<string>(MONTH_FILTERS[0]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (animationFromUsd === null || animationFromUsd === balanceUsd) {
      setDisplayedBalance(balanceUsd);
      return;
    }

    const from = animationFromUsd;
    const to = balanceUsd;
    const startTime = performance.now();
    let lastTick = 0;
    let rafId = 0;

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / 2000, 1);
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -8 * progress);
      const base = from + (to - from) * eased;

      if (progress < 0.78) {
        const jitterAmp = Math.max(0.01, Math.abs(to - from) * 0.025 * (1 - progress));
        const jitter = (Math.sin(elapsed * 0.055) * 0.5 + (Math.random() - 0.5) * 0.5) * jitterAmp;
        setDisplayedBalance(Math.max(0, base + jitter));
      } else {
        setDisplayedBalance(base);
      }

      if (now - lastTick > 75 && progress < 0.92) {
        playTickSound();
        lastTick = now;
      }

      if (progress < 1) {
        rafId = requestAnimationFrame(animate);
      } else {
        setDisplayedBalance(to);
        onAnimationDone();
      }
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, [animationFromUsd, balanceUsd, onAnimationDone]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    if (dropdownOpen) {
      document.addEventListener('mousedown', handleOutside);
    }
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [dropdownOpen]);

  const filteredTx =
    selectedMonth === 'All months'
      ? transactions
      : transactions.filter((tx) => tx.monthKey === selectedMonth);

  const handleRefresh = () => {
    setIsRefreshing(true);
    onRefresh();
    window.setTimeout(() => setIsRefreshing(false), 600);
  };

  return (
    <div className="relative flex flex-col min-h-screen sm:min-h-[844px] bg-white">
      <ConfettiCanvas active={showConfetti} durationMs={4800} density={65} />

      <header className="sticky top-0 z-20 flex items-center justify-between h-[52px] px-3 bg-white">
        <button
          type="button"
          onClick={handleRefresh}
          className="w-10 h-10 flex items-center justify-center rounded-full text-[#161823] active:bg-black/5 transition-colors"
          aria-label="Back"
        >
          <ChevronLeft className="w-6 h-6 stroke-[2]" />
        </button>

        <h1 className="text-[17px] font-bold text-[#161823] tracking-[-0.015em] whitespace-nowrap">
          Exchange Coins
        </h1>

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={handleRefresh}
            className="w-9 h-9 flex items-center justify-center rounded-full text-[#161823] active:bg-black/5 transition-colors"
            aria-label="Refresh transaction history"
          >
            <HistoryRefreshIcon
              className={`w-[20px] h-[20px] transition-transform duration-500 ${
                isRefreshing ? '-rotate-[360deg]' : ''
              }`}
            />
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="w-9 h-9 flex items-center justify-center rounded-full text-[#161823] active:bg-black/5 transition-colors"
            aria-label="Balance settings"
          >
            <HexSettingsIcon className="w-[20px] h-[20px]" />
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col">
        <section className="px-4 pt-5 pb-5 text-center">
          <p className="text-[13.5px] text-[#5e6066] font-normal">Available rewards</p>

          <div className="mt-1.5 text-[33px] sm:text-[35px] leading-[1.12] font-extrabold text-[#000000] tracking-[-0.028em] tabular-nums break-words">
            ${formatUsd(displayedBalance, 2)}
          </div>

          <button
            type="button"
            onClick={onOpenRateInfo}
            className="mt-1.5 inline-flex items-center justify-center gap-1 text-[13px] text-[#76767a] hover:text-[#161823] transition-colors"
          >
            <span className="tabular-nums">≈ USD {formatUsd(displayedBalance, 2)}</span>
            <Info className="w-[14px] h-[14px] text-[#8a8b91] stroke-[1.9]" />
          </button>

          <div className="mt-5 flex flex-col gap-3">
            <button
              type="button"
              onClick={onOpenExchange}
              className="w-full h-[46px] rounded-[8px] bg-[#fe2c55] hover:bg-[#ef264e] active:scale-[0.99] text-white text-[16px] font-semibold transition-all cursor-pointer"
            >
              Exchange
            </button>
            <button
              type="button"
              onClick={onOpenWithdraw}
              className="w-full h-[46px] rounded-[8px] bg-[#f1f1f2] hover:bg-[#e7e7ea] active:scale-[0.99] text-[#161823] text-[16px] font-semibold transition-all cursor-pointer"
            >
              Withdraw
            </button>
          </div>

          <div className="mt-5 pt-0.5 text-left">
            <div className="flex items-center justify-between text-[13px] gap-2">
              <span className="text-[#5e6066]">Daily withdrawal limit (Remain/Total)</span>
              <span className="font-bold text-[#161823] tabular-nums whitespace-nowrap">
                ${DAILY_LIMIT_REMAIN}/${DAILY_LIMIT_TOTAL}
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenLimitInfo}
              className="mt-2 inline-flex items-center gap-0.5 text-[13px] font-semibold text-[#fe2c55] hover:opacity-80 transition-opacity cursor-pointer"
            >
              <span>How to increase withdrawal limit?</span>
              <ChevronRight className="w-3.5 h-3.5 stroke-[2.4]" />
            </button>
          </div>
        </section>

        <div className="h-[8px] w-full bg-[#f5f5f6]" />

        <section className="px-4 pt-4 pb-24 flex-1">
          <h2 className="text-[18px] font-bold text-[#161823] tracking-[-0.015em]">Transactions</h2>

          <div className="mt-3 flex items-center justify-between gap-2 pb-3 border-b border-[#f1f1f2]">
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((prev) => !prev)}
                className="inline-flex items-center gap-1 text-[13.5px] font-medium text-[#161823] py-1 cursor-pointer"
              >
                <span>{selectedMonth}</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#161823] transition-transform ${
                    dropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {dropdownOpen && (
                <div className="absolute left-0 top-full mt-1 w-36 rounded-xl bg-white shadow-[0_8px_24px_rgba(0,0,0,0.12)] border border-[#ededf0] py-1 z-30 animate-fade-in">
                  {MONTH_FILTERS.map((month) => (
                    <button
                      key={month}
                      type="button"
                      onClick={() => {
                        setSelectedMonth(month);
                        setDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3.5 py-2 text-[13px] transition-colors cursor-pointer ${
                        selectedMonth === month
                          ? 'text-[#fe2c55] font-semibold bg-[#fff5f7]'
                          : 'text-[#161823] hover:bg-[#f8f8f9]'
                      }`}
                    >
                      {month}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 text-[13px] tabular-nums whitespace-nowrap">
              <span>
                <span className="text-[#76767a]">In: </span>
                <span className="font-semibold text-[#161823]">USD {SUMMARY_IN_USD}</span>
              </span>
              <span>
                <span className="text-[#76767a]">Out: </span>
                <span className="font-semibold text-[#161823]">USD {SUMMARY_OUT_USD}</span>
              </span>
            </div>
          </div>

          <div className="divide-y divide-[#f1f1f2]">
            {filteredTx.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-[14px] text-[#76767a]">No transactions for {selectedMonth}</p>
              </div>
            ) : (
              filteredTx.map((tx) => (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => onSelectTransaction(tx)}
                  className="w-full py-3.5 flex items-start justify-between gap-4 text-left hover:bg-[#fafafa] active:bg-[#f5f5f6] transition-colors cursor-pointer"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] leading-[1.35] font-medium text-[#161823]">
                      {tx.title}
                    </p>
                    <p className="mt-1 text-[12px] text-[#8a8b91] tabular-nums">{tx.timestamp}</p>
                  </div>
                  <div className="shrink-0 text-[14px] font-bold text-[#161823] tabular-nums pt-0.5">
                    {formatTxAmount(tx.amountUsd, tx.direction)}
                  </div>
                </button>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
};
