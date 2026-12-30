import React, { useCallback, useEffect, useState } from 'react';
import {
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  CircleHelp,
  LoaderCircle,
  User,
  X,
} from 'lucide-react';
import {
  COIN_PACKAGES,
  formatCoins,
  formatFollowers,
  formatUsd,
  usdToCoins,
} from '../constants';
import type { CoinPackage, TikTokUser } from '../types';
import { CoinIcon, CustomCoinIcon, InviteCoinsIcon } from './Icons';

interface ExchangeScreenProps {
  balanceUsd: number;
  username: string;
  onUsernameChange: (val: string) => void;
  onVerifiedUserChange: (user: TikTokUser | null) => void;
  selectedOption: string;
  onSelectOption: (id: string) => void;
  customAmountUsd: number | null;
  onBack: () => void;
  onOpenCustomSheet: () => void;
  onExecutePackageExchange: (pkg: CoinPackage) => void;
  onOpenHelp: () => void;
  onOpenInvite: () => void;
  onOpenPolicy: () => void;
}

type LookupStatus = 'idle' | 'loading' | 'found' | 'not_found' | 'error';

export const ExchangeScreen: React.FC<ExchangeScreenProps> = ({
  balanceUsd,
  username,
  onUsernameChange,
  onVerifiedUserChange,
  selectedOption,
  onSelectOption,
  customAmountUsd,
  onBack,
  onOpenCustomSheet,
  onExecutePackageExchange,
  onOpenHelp,
  onOpenInvite,
  onOpenPolicy,
}) => {
  const [status, setStatus] = useState<LookupStatus>('idle');
  const [profile, setProfile] = useState<TikTokUser | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const availableCoins = usdToCoins(balanceUsd);
  const cleanHandle = username.trim().replace(/^@+/, '');

  const apiBase = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

  const lookupUser = useCallback(
    async (handle: string, signal: AbortSignal) => {
      setStatus('loading');
      setErrorMsg('');
      setAvatarFailed(false);

      try {
        const res = await fetch(
          `${apiBase}/api/tiktok-user?username=${encodeURIComponent(handle)}`,
          { signal }
        );
        const data = await res.json();
        if (signal.aborted) return;

        if (res.ok && data.found && data.user) {
          const resolvedAvatar =
            data.user.avatarUrl && data.user.avatarUrl.startsWith('/') && apiBase
              ? `${apiBase}${data.user.avatarUrl}`
              : data.user.avatarUrl;
          const resolvedUser: TikTokUser = {
            ...data.user,
            avatarUrl: resolvedAvatar,
          };
          setProfile(resolvedUser);
          setStatus('found');
          onVerifiedUserChange(resolvedUser);
          return;
        }

        if (res.status === 404 || res.status === 400) {
          setProfile(null);
          setErrorMsg(data.error || 'User not found on TikTok.');
          setStatus('not_found');
          onVerifiedUserChange(null);
          return;
        }

        setProfile(null);
        setErrorMsg(data.error || 'Could not reach TikTok.');
        setStatus('error');
        onVerifiedUserChange(null);
      } catch (err) {
        if (signal.aborted || (err instanceof Error && err.name === 'AbortError')) return;
        setProfile(null);
        setErrorMsg('Connection error. Tap to retry.');
        setStatus('error');
        onVerifiedUserChange(null);
      }
    },
    [onVerifiedUserChange]
  );

  useEffect(() => {
    if (!cleanHandle) {
      setStatus('idle');
      setProfile(null);
      setErrorMsg('');
      onVerifiedUserChange(null);
      return;
    }

    const controller = new AbortController();
    setStatus('loading');
    const timer = window.setTimeout(() => {
      lookupUser(cleanHandle, controller.signal);
    }, 450);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [cleanHandle, retryCount, lookupUser, onVerifiedUserChange]);

  const initials = (profile?.displayName || profile?.username || '')
    .trim()
    .slice(0, 2)
    .toUpperCase();
  const isVerifiedReady = status === 'found' && !!profile;

  return (
    <div className="flex flex-col min-h-screen sm:min-h-[844px] bg-white">
      <header className="sticky top-0 z-20 flex items-center justify-between h-[52px] px-3 bg-white">
        <button
          type="button"
          onClick={onBack}
          className="w-10 h-10 flex items-center justify-center rounded-full text-[#161823] active:bg-black/5 transition-colors cursor-pointer"
          aria-label="Go back"
        >
          <ChevronLeft className="w-6 h-6 stroke-[2]" />
        </button>

        <h1 className="text-[17px] font-bold text-[#161823] tracking-[-0.015em] whitespace-nowrap">
          Exchange Coins
        </h1>

        <button
          type="button"
          onClick={onOpenHelp}
          className="w-10 h-10 flex items-center justify-center rounded-full text-[#161823] active:bg-black/5 transition-colors cursor-pointer"
          aria-label="Help"
        >
          <CircleHelp className="w-[21px] h-[21px] stroke-[1.9]" />
        </button>
      </header>

      <main className="flex-1 flex flex-col">
        <section className="px-4 pt-4 pb-4">
          <div className="text-[29px] leading-[1.14] font-extrabold text-[#000000] tracking-[-0.025em] tabular-nums">
            ${formatUsd(balanceUsd, 2)}
          </div>
          <div className="mt-1.5 flex items-center flex-wrap gap-1.5 text-[12.5px]">
            <span className="text-[#76767a] tabular-nums">≈ ${formatUsd(balanceUsd, 2)}</span>
            <CoinIcon className="w-[15px] h-[15px] shrink-0" />
            <span className="font-semibold text-[#161823] tabular-nums">
              {formatCoins(availableCoins)} Coins
            </span>
          </div>
          <p className="mt-1.5 text-[12.5px] text-[#76767a]">
            Available balance to exchange for Coins
          </p>
        </section>

        <div className="h-[8px] w-full bg-[#f5f5f6]" />

        <section className="px-4 pt-4 pb-3">
          <label
            htmlFor="tiktok-username-input"
            className="block text-[14px] font-bold text-[#161823]"
          >
            TikTok username
          </label>

          <div className="mt-2.5 flex items-center h-[46px] px-3.5 rounded-[10px] bg-[#f8f8f9] border border-[#e5e6e8] focus-within:border-[#161823]/40 transition-colors">
            <span className="text-[15px] font-semibold text-[#161823] mr-2 select-none">@</span>
            <input
              id="tiktok-username-input"
              type="text"
              value={username}
              onChange={(e) => onUsernameChange(e.target.value.replace(/^@+/, ''))}
              placeholder="Enter TikTok username"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              className="flex-1 bg-transparent text-[15px] font-medium text-[#161823] placeholder:text-[#a1a3a9] outline-none min-w-0"
            />
            {username && (
              <button
                type="button"
                onClick={() => onUsernameChange('')}
                className="w-5 h-5 rounded-full bg-[#c9cbd0] hover:bg-[#a9acb3] text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                aria-label="Clear username"
              >
                <X className="w-3 h-3 stroke-[2.8]" />
              </button>
            )}
          </div>

          <div className="mt-3 min-h-[64px] flex items-center">
            {status === 'idle' && (
              <p className="text-[13px] text-[#8a8b91]">
                Enter a real TikTok username to load their profile
              </p>
            )}

            {status === 'loading' && (
              <div className="flex items-center gap-2 py-2 text-[13px] text-[#76767a]">
                <LoaderCircle className="w-4 h-4 animate-spin text-[#8a8b91]" />
                <span>Searching user on TikTok...</span>
              </div>
            )}

            {status === 'found' && profile && (
              <div className="w-full rounded-[12px] bg-[#f8f8f9] border border-[#ebebee] px-3 py-2.5 flex items-center justify-between gap-3 animate-fade-in">
                <div className="flex items-center gap-3 min-w-0">
                  {profile.avatarUrl && !avatarFailed ? (
                    <img
                      src={profile.avatarUrl}
                      alt={profile.displayName}
                      referrerPolicy="no-referrer"
                      onError={() => setAvatarFailed(true)}
                      className="w-11 h-11 rounded-full object-cover shrink-0 border border-black/10 bg-[#e5e6e8]"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-full bg-[#161823] text-white flex items-center justify-center text-[14px] font-bold shrink-0">
                      {initials || '@'}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-1 min-w-0">
                      <p className="text-[15px] font-bold text-[#161823] truncate leading-tight">
                        {profile.displayName}
                      </p>
                      {profile.verified && (
                        <BadgeCheck
                          className="w-4 h-4 text-[#20d5ec] shrink-0"
                          aria-label="Verified account"
                        />
                      )}
                    </div>
                    <p className="text-[12.5px] text-[#76767a] truncate mt-0.5">
                      @{profile.username}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 text-[12px] font-semibold text-[#161823] bg-white border border-[#e5e6e8] rounded-[6px] px-2 py-1 shrink-0 whitespace-nowrap tabular-nums">
                  <User className="w-3.5 h-3.5 text-[#5e6066]" />
                  <span>{formatFollowers(profile.followerCount)}</span>
                </div>
              </div>
            )}

            {status === 'not_found' && (
              <div className="w-full rounded-[12px] bg-[#fff5f7] border border-[#ffd6de] px-3 py-2.5 flex items-center gap-2 text-[13px] text-[#c81e42] animate-fade-in">
                <CircleAlert className="w-4 h-4 shrink-0" />
                <span>{errorMsg || 'User not found on TikTok.'}</span>
              </div>
            )}

            {status === 'error' && (
              <button
                type="button"
                onClick={() => setRetryCount((c) => c + 1)}
                className="w-full rounded-[12px] bg-[#f8f8f9] border border-[#e5e6e8] px-3 py-2.5 flex items-center justify-between gap-2 text-[13px] text-[#5e6066] hover:bg-[#f1f1f2] transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2 min-w-0 truncate">
                  <CircleAlert className="w-4 h-4 text-[#fe2c55] shrink-0" />
                  <span className="truncate">{errorMsg || 'Could not reach TikTok.'}</span>
                </span>
                <span className="text-[#fe2c55] font-semibold shrink-0">Retry</span>
              </button>
            )}
          </div>
        </section>

        <section className="px-4 py-2">
          <button
            type="button"
            onClick={onOpenInvite}
            className="w-full rounded-[12px] bg-white border border-[#f0f0f2] px-3 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-[#fafafa] active:scale-[0.995] transition-all cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <InviteCoinsIcon className="w-10 h-10 shrink-0" />
              <div className="min-w-0">
                <p className="text-[13.5px] font-bold text-[#161823] leading-snug">
                  Invite &amp; get up to <span className="text-[#f28500]">$150</span> per friend
                </p>
                <p className="text-[12px] text-[#76767a] mt-0.5">
                  More friends, more cash back!
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#a1a3a9] shrink-0" />
          </button>
        </section>

        <section className="px-4 pt-3 pb-4">
          <h2 className="text-[14px] font-bold text-[#161823]">Exchange earnings for Coins</h2>

          <div className="mt-3 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                onSelectOption('custom');
                if (isVerifiedReady) {
                  onOpenCustomSheet();
                }
              }}
              className={`min-h-[82px] rounded-[12px] p-3.5 text-left transition-all flex flex-col justify-between cursor-pointer ${
                selectedOption === 'custom'
                  ? 'border-[1.5px] border-[#fe2c55] bg-[#fffafb]'
                  : 'border border-[#e6e7ea] bg-white hover:border-[#c9cbd0]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 w-full">
                <span className="text-[16px] font-bold text-[#161823]">Custom</span>
                <CustomCoinIcon className="w-[22px] h-[22px] shrink-0" />
              </div>
              <span className="text-[12px] text-[#76767a] mt-1.5 tabular-nums truncate">
                {customAmountUsd && customAmountUsd > 0
                  ? `$${formatUsd(customAmountUsd, customAmountUsd % 1 === 0 ? 0 : 2)}`
                  : 'Enter any amount'}
              </span>
            </button>

            {COIN_PACKAGES.map((pkg) => {
              const selected = selectedOption === pkg.id;
              return (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => onSelectOption(pkg.id)}
                  className={`min-h-[82px] rounded-[12px] p-3.5 text-left transition-all flex flex-col justify-between cursor-pointer ${
                    selected
                      ? 'border-[1.5px] border-[#fe2c55] bg-[#fffafb]'
                      : 'border border-[#e6e7ea] bg-white hover:border-[#c9cbd0]'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <CoinIcon className="w-[18px] h-[18px] shrink-0" />
                    <span className="text-[17px] font-bold text-[#161823] tabular-nums">
                      {formatCoins(pkg.coins)}
                    </span>
                  </div>
                  <span className="text-[12.5px] text-[#76767a] mt-1.5 tabular-nums">
                    ${formatUsd(pkg.usdPrice, 2)}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <div className="mt-auto px-4 pt-4 pb-6">
          <p className="text-[11.5px] leading-[1.45] text-[#76767a]">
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

          <button
            type="button"
            onClick={() => {
              if (!isVerifiedReady) return;
              if (selectedOption === 'custom') {
                onOpenCustomSheet();
                return;
              }
              const pkg = COIN_PACKAGES.find((p) => p.id === selectedOption);
              if (pkg) onExecutePackageExchange(pkg);
            }}
            disabled={!isVerifiedReady}
            className={`mt-4 w-full h-[48px] rounded-[8px] text-[16px] font-semibold transition-all ${
              isVerifiedReady
                ? 'bg-[#fe2c55] hover:bg-[#ef264e] active:scale-[0.99] text-white cursor-pointer'
                : 'bg-[#fe2c55]/50 text-white cursor-not-allowed'
            }`}
          >
            Exchange
          </button>
        </div>
      </main>
    </div>
  );
};
