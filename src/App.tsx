import { useCallback, useEffect, useState } from 'react';
import {
  DEFAULT_BALANCE_USD,
  DEFAULT_USERNAME,
  INITIAL_TRANSACTIONS,
  STORAGE_BALANCE_KEY,
  STORAGE_TX_KEY,
  formatCoins,
  formatDateParts,
  generateReferenceNumber,
  playSuccessChime,
  usdToCoins,
} from './constants';
import type {
  CoinPackage,
  ExchangeReceipt,
  ModalType,
  TikTokUser,
  Transaction,
  ViewType,
} from './types';
import { AppModals } from './components/AppModals';
import { CustomAmountSheet } from './components/CustomAmountSheet';
import { DashboardScreen } from './components/DashboardScreen';
import { ExchangeScreen } from './components/ExchangeScreen';
import { TikTokLoader } from './components/Icons';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallBanner } from './components/PWAInstallButton';
import { SuccessScreen } from './components/SuccessScreen';

function loadSavedBalance(): number {
  try {
    const saved = localStorage.getItem(STORAGE_BALANCE_KEY);
    if (saved !== null) {
      const parsed = parseFloat(saved);
      if (!Number.isNaN(parsed) && parsed >= 0) return parsed;
    }
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_BALANCE_USD;
}

function loadSavedTransactions(): Transaction[] {
  try {
    const saved = localStorage.getItem(STORAGE_TX_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Ignore storage errors
  }
  return INITIAL_TRANSACTIONS;
}

export default function App() {
  const [view, setView] = useState<ViewType>('dashboard');
  const [balanceUsd, setBalanceUsd] = useState<number>(loadSavedBalance);
  const [transactions, setTransactions] = useState<Transaction[]>(loadSavedTransactions);
  const [username, setUsername] = useState<string>(DEFAULT_USERNAME);
  const [verifiedUser, setVerifiedUser] = useState<TikTokUser | null>(null);
  const [selectedOption, setSelectedOption] = useState<string>('custom');
  const [customSheetOpen, setCustomSheetOpen] = useState<boolean>(false);
  const [customAmountUsd, setCustomAmountUsd] = useState<number | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [receipt, setReceipt] = useState<ExchangeReceipt | null>(null);
  const [animationFromUsd, setAnimationFromUsd] = useState<number | null>(null);
  const [showDashboardConfetti, setShowDashboardConfetti] = useState<boolean>(false);
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BALANCE_KEY, String(balanceUsd));
    } catch {
      // Ignore storage errors
    }
  }, [balanceUsd]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TX_KEY, JSON.stringify(transactions));
    } catch {
      // Ignore storage errors
    }
  }, [transactions]);

  const executeExchange = useCallback(
    (usdAmount: number, explicitCoins?: number) => {
      const targetHandle =
        verifiedUser?.username || username.trim().replace(/^@+/, '') || DEFAULT_USERNAME;
      if (usdAmount <= 0 || usdAmount > balanceUsd) return;

      const coins = explicitCoins ?? usdToCoins(usdAmount);
      const previousBalance = balanceUsd;
      const newBalance = Math.max(0, Number((previousBalance - usdAmount).toFixed(2)));
      const { receiptTime, txTimestamp } = formatDateParts(new Date());
      const referenceNumber = generateReferenceNumber();

      setCustomSheetOpen(false);
      setIsProcessing(true);

      window.setTimeout(() => {
        const nextReceipt: ExchangeReceipt = {
          recipient: `@${targetHandle}`,
          coinsExchanged: coins,
          deductedAmountUsd: usdAmount,
          referenceNumber,
          timeDisplay: receiptTime,
          previousBalance,
          newBalance,
        };

        const nextTx: Transaction = {
          id: `tx-${Date.now()}`,
          title: `LIVE Gifts balance exchanged for ${formatCoins(coins)} Coins`,
          timestamp: txTimestamp,
          monthKey: 'Sep 2026',
          amountUsd: usdAmount,
          direction: 'out',
          coins,
          recipient: `@${targetHandle}`,
          referenceNumber,
        };

        setBalanceUsd(newBalance);
        setTransactions((prev) => [nextTx, ...prev]);
        setReceipt(nextReceipt);
        setCustomAmountUsd(usdAmount);
        setIsProcessing(false);
        setView('success');
        playSuccessChime();
      }, 1150);
    },
    [balanceUsd, username, verifiedUser]
  );

  const handlePackageExchange = (pkg: CoinPackage) => {
    executeExchange(pkg.usdPrice, pkg.coins);
  };

  const handleReturnToDashboard = () => {
    if (receipt) {
      setAnimationFromUsd(receipt.previousBalance);
      setShowDashboardConfetti(true);
      window.setTimeout(() => setShowDashboardConfetti(false), 5000);
    }
    setView('dashboard');
    setCustomAmountUsd(null);
    setSelectedOption('custom');
  };

  const handleAnimationDone = useCallback(() => {
    setAnimationFromUsd(null);
  }, []);

  return (
    <div className="min-h-screen w-full bg-[#f2f2f3] sm:flex sm:justify-center">
      <div className="relative w-full max-w-[430px] min-h-screen bg-white sm:shadow-[0_0_48px_rgba(0,0,0,0.06)] overflow-x-hidden">
        {view === 'dashboard' && (
          <DashboardScreen
            balanceUsd={balanceUsd}
            animationFromUsd={animationFromUsd}
            onAnimationDone={handleAnimationDone}
            showConfetti={showDashboardConfetti}
            transactions={transactions}
            onOpenExchange={() => setView('exchange')}
            onOpenWithdraw={() => setActiveModal('withdraw')}
            onOpenSettings={() => setActiveModal('settings')}
            onOpenLimitInfo={() => setActiveModal('limitInfo')}
            onOpenRateInfo={() => setActiveModal('rateInfo')}
            onSelectTransaction={(tx) => {
              setSelectedTx(tx);
              setActiveModal('txDetail');
            }}
            onRefresh={() => {}}
          />
        )}

        {view === 'exchange' && (
          <ExchangeScreen
            balanceUsd={balanceUsd}
            username={username}
            onUsernameChange={setUsername}
            onVerifiedUserChange={setVerifiedUser}
            selectedOption={selectedOption}
            onSelectOption={setSelectedOption}
            customAmountUsd={customAmountUsd}
            onBack={() => setView('dashboard')}
            onOpenCustomSheet={() => setCustomSheetOpen(true)}
            onExecutePackageExchange={handlePackageExchange}
            onOpenHelp={() => setActiveModal('help')}
            onOpenInvite={() => setActiveModal('invite')}
            onOpenPolicy={() => setActiveModal('policy')}
          />
        )}

        {view === 'success' && receipt && (
          <SuccessScreen receipt={receipt} onGoBack={handleReturnToDashboard} />
        )}

        <CustomAmountSheet
          open={view === 'exchange' && customSheetOpen}
          balanceUsd={balanceUsd}
          initialAmountRaw={customAmountUsd ? String(customAmountUsd) : '0'}
          onClose={() => setCustomSheetOpen(false)}
          onConfirmExchange={(amount) => executeExchange(amount)}
          onOpenPolicy={() => setActiveModal('policy')}
        />

        {isProcessing && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/35 backdrop-blur-[5px] animate-fade-in">
            <TikTokLoader />
          </div>
        )}

        <AppModals
          activeModal={activeModal}
          selectedTx={selectedTx}
          balanceUsd={balanceUsd}
          onClose={() => setActiveModal(null)}
          onUpdateBalance={(val) => {
            setAnimationFromUsd(null);
            setBalanceUsd(val);
          }}
          onResetAll={() => {
            setBalanceUsd(DEFAULT_BALANCE_USD);
            setTransactions(INITIAL_TRANSACTIONS);
            setUsername(DEFAULT_USERNAME);
            setVerifiedUser(null);
            setAnimationFromUsd(null);
            setShowDashboardConfetti(false);
          }}
        />

        {view === 'dashboard' && <PWAInstallBanner />}
        <OfflineIndicator />
      </div>
    </div>
  );
}
