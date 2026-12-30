import React, { useEffect, useState } from 'react';
import { Check, Delete, Info } from 'lucide-react';
import { formatCoins, formatRawInput, formatUsd, usdToCoins } from '../constants';
import { CoinIcon } from './Icons';

const KEYPAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'backspace'] as const;

interface CustomAmountSheetProps {
  open: boolean;
  balanceUsd: number;
  initialAmountRaw?: string;
  onClose: () => void;
  onConfirmExchange: (usdAmount: number) => void;
  onOpenPolicy: () => void;
}

export const CustomAmountSheet: React.FC<CustomAmountSheetProps> = ({
  open,
  balanceUsd,
  initialAmountRaw = '0',
  onClose,
  onConfirmExchange,
  onOpenPolicy,
}) => {
  const [rawAmount, setRawAmount] = useState(initialAmountRaw);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setRawAmount(initialAmountRaw && initialAmountRaw !== '0' ? initialAmountRaw : '0');
      setError('');
    }
  }, [open, initialAmountRaw]);

  if (!open) return null;

  const numericAmount = parseFloat(rawAmount) || 0;
  const coins = usdToCoins(numericAmount);
  const exceedsBalance = numericAmount > balanceUsd;
  const canSubmit = numericAmount > 0 && !exceedsBalance;

  const handleKeyPress = (key: string) => {
    setError('');
    if (key === 'backspace') {
      setRawAmount((prev) => {
        if (prev.length <= 1) return '0';
        const next = prev.slice(0, -1);
        return next === '' ? '0' : next;
      });
      return;
    }

    if (key === '.') {
      setRawAmount((prev) => {
        if (prev.includes('.')) return prev;
        return prev === '' ? '0.' : `${prev}.`;
      });
      return;
    }

    setRawAmount((prev) => {
      if (prev === '0') return key;
      if (prev.includes('.') && (prev.split('.')[1] ?? '').length >= 2) return prev;
      const intLen = prev.split('.')[0].length;
      if (!prev.includes('.') && intLen >= 11) return prev;
      return `${prev}${key}`;
    });
  };

  const handleSelectAll = () => {
    setError('');
    setRawAmount(balanceUsd.toFixed(2));
  };

  const handleConfirm = () => {
    if (numericAmount <= 0) {
      setError('Enter an amount greater than $0.');
      return;
    }
    if (exceedsBalance) {
      setError(`Amount exceeds available balance ($${formatUsd(balanceUsd, 2)}).`);
      return;
    }
    onConfirmExchange(numericAmount);
  };

  const totalDisplay =
    numericAmount === 0
      ? '0'
      : rawAmount.includes('.')
        ? formatRawInput(rawAmount)
        : formatUsd(numericAmount, 0);

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-black/45 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Custom exchange amount"
    >
      <div
        className="w-full max-w-[430px] bg-white rounded-t-[20px] px-4 pt-4 pb-6 animate-sheet-up shadow-[0_-8px_30px_rgba(0,0,0,0.12)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative flex items-center justify-center pb-3">
          <h2 className="text-[17px] font-bold text-[#161823]">Custom</h2>
          <button
            type="button"
            onClick={handleSelectAll}
            className="absolute right-0 text-[15px] font-semibold text-[#fe2c55] hover:opacity-80 px-2 py-1 cursor-pointer"
          >
            All
          </button>
        </div>

        <div
          className={`rounded-[12px] bg-[#f8f8f9] px-4 py-3 border transition-colors ${
            exceedsBalance ? 'border-[#fe2c55]' : 'border-transparent'
          }`}
        >
          <p className="text-[12px] text-[#76767a] font-normal">Number of Coins</p>
          <div className="mt-1 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0 flex-1">
              <CoinIcon className="w-5 h-5 shrink-0" />
              <div className="flex items-center text-[28px] leading-[1.15] font-extrabold text-[#161823] tracking-[-0.02em] tabular-nums truncate">
                <span className="inline-block w-[2px] h-[24px] bg-[#f5a623] rounded-full mr-0.5 animate-caret shrink-0" />
                <span>${formatRawInput(rawAmount)}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleKeyPress('backspace')}
              className="w-9 h-9 flex items-center justify-center rounded-lg text-[#5e6066] hover:bg-black/5 active:scale-95 transition-all shrink-0 cursor-pointer"
              aria-label="Delete digit"
            >
              <Delete className="w-[22px] h-[22px] stroke-[1.8]" />
            </button>
          </div>
          <p className="mt-1.5 text-[12.5px] text-[#76767a] tabular-nums">
            = {formatCoins(coins)} Coins
          </p>
        </div>

        {error && <p className="mt-2 text-[12px] font-medium text-[#fe2c55] px-1">{error}</p>}

        <div className="mt-3.5 grid grid-cols-3 gap-2.5">
          {KEYPAD_KEYS.map((key) =>
            key === 'backspace' ? (
              <button
                key={key}
                type="button"
                onClick={() => handleKeyPress('backspace')}
                className="h-[48px] rounded-[8px] bg-white border border-[#ebebee] shadow-[0_1px_1px_rgba(0,0,0,0.03)] flex items-center justify-center text-[#161823] hover:bg-[#f8f8f9] active:bg-[#efefef] active:scale-[0.98] transition-all cursor-pointer"
                aria-label="Backspace"
              >
                <Delete className="w-[21px] h-[21px] stroke-[1.9]" />
              </button>
            ) : (
              <button
                key={key}
                type="button"
                onClick={() => handleKeyPress(key)}
                className="h-[48px] rounded-[8px] bg-white border border-[#ebebee] shadow-[0_1px_1px_rgba(0,0,0,0.03)] text-[20px] font-semibold text-[#161823] hover:bg-[#f8f8f9] active:bg-[#efefef] active:scale-[0.98] transition-all tabular-nums cursor-pointer"
              >
                {key}
              </button>
            )
          )}
        </div>

        <div className="mt-4 flex items-center justify-between text-[13.5px]">
          <div className="flex items-center gap-1 text-[#5e6066]">
            <span>Total</span>
            <Info className="w-3.5 h-3.5 text-[#8a8b91]" />
          </div>
          <span className="font-bold text-[#161823] tabular-nums">≈ ${totalDisplay}</span>
        </div>

        <div className="mt-2.5 flex items-start gap-2">
          <span className="mt-[2px] w-3.5 h-3.5 rounded-full bg-[#b6b8be] text-white flex items-center justify-center shrink-0">
            <Check className="w-2.5 h-2.5 stroke-[3]" />
          </span>
          <p className="text-[11.5px] leading-[1.4] text-[#76767a]">
            Coins obtained through this exchange are subject to our{' '}
            <button
              type="button"
              onClick={onOpenPolicy}
              className="font-bold text-[#161823] hover:underline cursor-pointer"
            >
              Virtual Items Policy.
            </button>{' '}
            Since you are accepting your Coins, they are non-refundable.
          </p>
        </div>

        <button
          type="button"
          onClick={handleConfirm}
          className={`mt-4 w-full h-[48px] rounded-[8px] text-[16px] font-semibold transition-all cursor-pointer ${
            canSubmit
              ? 'bg-[#fe2c55] hover:bg-[#ef264e] active:scale-[0.99] text-white'
              : 'bg-[#fe2c55]/65 text-white'
          }`}
        >
          Exchange
        </button>
      </div>
    </div>
  );
};
