import React, { useEffect, useState } from 'react';
import { Check, Copy, RotateCcw, X } from 'lucide-react';
import {
  COINS_PER_USD,
  DAILY_LIMIT_REMAIN,
  DAILY_LIMIT_TOTAL,
  DEFAULT_BALANCE_USD,
  formatCoins,
  formatUsd,
} from '../constants';
import type { ModalType, Transaction } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface AppModalsProps {
  activeModal: ModalType;
  selectedTx: Transaction | null;
  balanceUsd: number;
  onClose: () => void;
  onUpdateBalance: (newBalance: number) => void;
  onResetAll: () => void;
}

const REFERRAL_CODE = 'EXCHANGE-150-IAN';

export const AppModals: React.FC<AppModalsProps> = ({
  activeModal,
  selectedTx,
  balanceUsd,
  onClose,
  onUpdateBalance,
  onResetAll,
}) => {
  const [balanceInput, setBalanceInput] = useState(balanceUsd.toFixed(2));
  const [withdrawAmount, setWithdrawAmount] = useState('500');
  const [withdrawSubmitted, setWithdrawSubmitted] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    if (activeModal === 'settings') {
      setBalanceInput(balanceUsd.toFixed(2));
    }
    if (activeModal === 'withdraw') {
      setWithdrawSubmitted(false);
    }
  }, [activeModal, balanceUsd]);

  if (!activeModal) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-[430px] bg-white rounded-t-[20px] px-5 pt-4 pb-7 animate-sheet-up shadow-[0_-8px_30px_rgba(0,0,0,0.12)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#f1f1f2]">
          <h3 className="text-[16px] font-bold text-[#161823]">
            {activeModal === 'settings' && 'Settings'}
            {activeModal === 'withdraw' && 'Withdraw Rewards'}
            {activeModal === 'limitInfo' && 'Daily Withdrawal Limit'}
            {activeModal === 'rateInfo' && 'Exchange Rate'}
            {activeModal === 'help' && 'About Exchange Coins'}
            {activeModal === 'invite' && 'Invite & Earn $150'}
            {activeModal === 'policy' && 'Virtual Items Policy'}
            {activeModal === 'txDetail' && 'Transaction Details'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#f1f1f2] flex items-center justify-center text-[#5e6066] hover:bg-[#e5e6e8] cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {activeModal === 'settings' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const parsed = parseFloat(balanceInput.replace(/,/g, ''));
              if (!Number.isNaN(parsed) && parsed >= 0) {
                onUpdateBalance(parsed);
                onClose();
              }
            }}
            className="mt-4 space-y-4"
          >
            <div>
              <label className="block text-[13px] font-medium text-[#5e6066] mb-1.5">
                Available rewards (USD)
              </label>
              <input
                type="text"
                value={balanceInput}
                onChange={(e) => setBalanceInput(e.target.value)}
                className="w-full h-[46px] rounded-[10px] bg-[#f8f8f9] border border-[#e5e6e8] px-3.5 text-[15px] font-semibold text-[#161823] tabular-nums outline-none focus:border-[#161823]/40"
              />
            </div>

            <button
              type="submit"
              className="w-full h-[46px] rounded-[8px] bg-[#fe2c55] text-white text-[15px] font-semibold cursor-pointer hover:bg-[#ef264e] transition-colors"
            >
              Save balance
            </button>

            <button
              type="button"
              onClick={() => {
                onResetAll();
                setBalanceInput(DEFAULT_BALANCE_USD.toFixed(2));
                onClose();
              }}
              className="w-full h-[44px] rounded-[8px] bg-[#f1f1f2] text-[#161823] text-[14px] font-semibold flex items-center justify-center gap-2 cursor-pointer hover:bg-[#e5e6e8] transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset to default (${formatUsd(DEFAULT_BALANCE_USD, 2)})</span>
            </button>

            <div className="pt-2 border-t border-[#f1f1f2]">
              <PWAInstallButton />
            </div>
          </form>
        )}

        {activeModal === 'withdraw' && (
          <div className="mt-4 space-y-4">
            <div className="rounded-[12px] bg-[#f8f8f9] p-3.5 flex items-center justify-between text-[13px]">
              <span className="text-[#5e6066]">Daily remaining limit</span>
              <span className="font-bold text-[#161823] tabular-nums">
                ${DAILY_LIMIT_REMAIN}/${DAILY_LIMIT_TOTAL}
              </span>
            </div>

            <div>
              <label className="block text-[13px] font-medium text-[#5e6066] mb-1.5">
                Withdrawal amount (USD)
              </label>
              <input
                type="number"
                min="1"
                max={DAILY_LIMIT_TOTAL}
                value={withdrawAmount}
                onChange={(e) => {
                  setWithdrawSubmitted(false);
                  setWithdrawAmount(e.target.value);
                }}
                className="w-full h-[46px] rounded-[10px] bg-[#f8f8f9] border border-[#e5e6e8] px-3.5 text-[16px] font-bold text-[#161823] tabular-nums outline-none focus:border-[#161823]/40"
              />
            </div>

            {withdrawSubmitted ? (
              <div className="rounded-[10px] bg-[#edfcf2] text-[#15803d] p-3 text-[13px] font-medium flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" />
                <span>Request submitted for ${formatUsd(Number(withdrawAmount) || 0, 2)}.</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setWithdrawSubmitted(true)}
                className="w-full h-[46px] rounded-[8px] bg-[#fe2c55] text-white text-[15px] font-semibold cursor-pointer hover:bg-[#ef264e] transition-colors"
              >
                Confirm withdrawal
              </button>
            )}
          </div>
        )}

        {activeModal === 'limitInfo' && (
          <div className="mt-4 space-y-3 text-[13.5px] leading-relaxed text-[#5e6066]">
            <p>
              Your current daily withdrawal limit is{' '}
              <strong className="text-[#161823]">$1,000.00</strong>.
            </p>
            <p>
              Complete identity verification, maintain consistent LIVE hosting activity, and link a
              verified payout account to unlock higher daily withdrawal limits.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 w-full h-[44px] rounded-[8px] bg-[#161823] text-white text-[14px] font-semibold cursor-pointer"
            >
              Got it
            </button>
          </div>
        )}

        {activeModal === 'rateInfo' && (
          <div className="mt-4 space-y-3 text-[13.5px] leading-relaxed text-[#5e6066]">
            <div className="rounded-[12px] bg-[#f8f8f9] p-3.5 text-center">
              <p className="text-[12px] text-[#76767a]">Current exchange rate</p>
              <p className="mt-1 text-[20px] font-extrabold text-[#161823] tabular-nums">
                $1.00 = {COINS_PER_USD} Coins
              </p>
            </div>
            <p>
              Available rewards displayed in USD are converted to Coins at the rate shown above
              without extra fees.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 w-full h-[44px] rounded-[8px] bg-[#161823] text-white text-[14px] font-semibold cursor-pointer"
            >
              Close
            </button>
          </div>
        )}

        {activeModal === 'help' && (
          <div className="mt-4 space-y-3 text-[13.5px] leading-relaxed text-[#5e6066]">
            <p>
              Choose a preset Coin package or tap <strong className="text-[#161823]">Custom</strong>{' '}
              to enter any USD amount up to your available balance.
            </p>
            <p>
              Confirmed exchanges update your balance and appear at the top of your transaction
              history right away.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 w-full h-[44px] rounded-[8px] bg-[#161823] text-white text-[14px] font-semibold cursor-pointer"
            >
              Done
            </button>
          </div>
        )}

        {activeModal === 'invite' && (
          <div className="mt-4 space-y-4">
            <p className="text-[13.5px] text-[#5e6066] leading-relaxed">
              Share your referral code with friends. You can earn up to{' '}
              <strong className="text-[#f28500]">$150</strong> in bonus rewards when eligible
              friends join and complete their first exchange.
            </p>
            <div className="flex items-center justify-between rounded-[10px] bg-[#f8f8f9] border border-[#e5e6e8] px-3.5 py-2.5">
              <span className="font-bold text-[14px] text-[#161823] tracking-wide">
                {REFERRAL_CODE}
              </span>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(REFERRAL_CODE);
                  } catch {
                    // Ignore clipboard error
                  }
                  setCopiedCode(true);
                  window.setTimeout(() => setCopiedCode(false), 1800);
                }}
                className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#fe2c55] cursor-pointer"
              >
                {copiedCode ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedCode ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>
        )}

        {activeModal === 'policy' && (
          <div className="mt-4 space-y-3 text-[13px] leading-relaxed text-[#5e6066]">
            <p>
              Coins acquired through balance exchange are final and non-refundable once delivered to
              the selected recipient username.
            </p>
            <p>
              Please double-check the recipient username and exact USD amount before confirming your
              exchange.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 w-full h-[44px] rounded-[8px] bg-[#161823] text-white text-[14px] font-semibold cursor-pointer"
            >
              I understand
            </button>
          </div>
        )}

        {activeModal === 'txDetail' && selectedTx && (
          <div className="mt-4 space-y-3.5 text-[13.5px]">
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#76767a]">Description</span>
              <span className="font-semibold text-[#161823] text-right max-w-[60%]">
                {selectedTx.title}
              </span>
            </div>
            {selectedTx.recipient && (
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#76767a]">Recipient</span>
                <span className="font-bold text-[#161823]">{selectedTx.recipient}</span>
              </div>
            )}
            {selectedTx.coins && (
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#76767a]">Coins</span>
                <span className="font-bold text-[#161823] tabular-nums">
                  {formatCoins(selectedTx.coins)} Coins
                </span>
              </div>
            )}
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#76767a]">Amount</span>
              <span className="font-bold text-[#161823] tabular-nums">
                -{formatUsd(selectedTx.amountUsd, 2)} USD
              </span>
            </div>
            {selectedTx.referenceNumber && (
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#76767a]">Reference</span>
                <span className="font-bold text-[#161823] tabular-nums">
                  {selectedTx.referenceNumber}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#76767a]">Time</span>
              <span className="font-bold text-[#161823] tabular-nums">{selectedTx.timestamp}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 w-full h-[44px] rounded-[8px] bg-[#f1f1f2] text-[#161823] text-[14px] font-semibold cursor-pointer"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
