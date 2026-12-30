import React, { useEffect, useState } from 'react';
import { Download, PlusSquare, Share, Smartphone, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isInIframe, setIsInIframe] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(standalone);

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));

    try {
      setIsInIframe(window.self !== window.top);
    } catch {
      setIsInIframe(true);
    }

    const onBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const onAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    window.addEventListener('appinstalled', onAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return {
    isInstallable: !!deferredPrompt,
    isInstalled,
    isIOS,
    isInIframe,
    install,
  };
}

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, isInIframe, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="w-full h-[44px] rounded-[8px] bg-[#161823] hover:bg-[#252736] active:scale-[0.99] text-white text-[14px] font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
      >
        <Download className="w-4 h-4" />
        <span>Install app</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <div className="space-y-2.5">
        <button
          type="button"
          onClick={() => setShowGuide((prev) => !prev)}
          className="w-full h-[44px] rounded-[8px] bg-[#161823] hover:bg-[#252736] text-white text-[14px] font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          <Smartphone className="w-4 h-4" />
          <span>Install on iPhone / iPad</span>
        </button>
        {showGuide && (
          <div className="rounded-[10px] bg-[#f8f8f9] border border-[#e5e6e8] p-3 text-[12.5px] leading-relaxed text-[#5e6066]">
            <p className="flex items-center gap-1.5 font-semibold text-[#161823]">
              <Share className="w-3.5 h-3.5" />
              <span>How to install:</span>
            </p>
            <p className="mt-1">
              1. Open the app URL directly in Safari.
              <br />
              2. Tap <strong>Share</strong> and select <strong>Add to Home Screen</strong>.
            </p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => setShowGuide((prev) => !prev)}
        className="w-full h-[44px] rounded-[8px] bg-[#161823] hover:bg-[#252736] text-white text-[14px] font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
      >
        <Download className="w-4 h-4" />
        <span>Install app</span>
      </button>
      {showGuide && (
        <div className="rounded-[10px] bg-[#f8f8f9] border border-[#e5e6e8] p-3 text-[12.5px] leading-relaxed text-[#5e6066]">
          {isInIframe ? (
            <>
              Open this app in its own browser tab first, then tap{' '}
              <strong>Install app</strong> or <strong>Add to Home screen</strong> from your
              browser menu.
            </>
          ) : (
            <>
              Open your browser menu and select <strong>Install app</strong> or{' '}
              <strong>Add to Home screen</strong> to launch it full screen like a native app.
            </>
          )}
        </div>
      )}
    </div>
  );
};

export const PWAInstallBanner: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, isInIframe, install } = usePWAInstall();
  const [dismissed, setDismissed] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);

  if (isInstalled || dismissed) return null;

  const handlePrimaryClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) setDismissed(true);
      return;
    }
    setShowInstructions(true);
  };

  return (
    <>
      <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-30 w-[calc(100%-24px)] max-w-[406px] rounded-[14px] bg-white/95 backdrop-blur-md border border-[#e8e8ec] shadow-[0_10px_30px_rgba(0,0,0,0.12)] px-3 py-2.5 flex items-center justify-between gap-2.5 animate-sheet-up">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src="/pwa-192x192.png"
            alt="Exchange Coins icon"
            className="w-10 h-10 rounded-[10px] shrink-0 shadow-sm"
          />
          <div className="min-w-0">
            <p className="text-[13.5px] font-bold text-[#161823] leading-tight truncate">
              Exchange Coins
            </p>
            <p className="text-[11.5px] text-[#76767a] leading-tight mt-0.5 truncate">
              Install app on your home screen
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handlePrimaryClick}
            className="h-[34px] px-3.5 rounded-[8px] bg-[#fe2c55] hover:bg-[#ef264e] active:scale-[0.98] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Install</span>
          </button>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            className="w-7 h-7 rounded-full flex items-center justify-center text-[#8a8b91] hover:bg-[#f1f1f2] transition-colors cursor-pointer"
            aria-label="Dismiss install banner"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {showInstructions && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 animate-fade-in"
          onClick={() => setShowInstructions(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Install Exchange Coins app"
        >
          <div
            className="w-full max-w-[430px] bg-white rounded-t-[20px] px-5 pt-4 pb-7 animate-sheet-up shadow-[0_-8px_30px_rgba(0,0,0,0.12)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#f1f1f2]">
              <div className="flex items-center gap-2.5">
                <img
                  src="/pwa-192x192.png"
                  alt="Exchange Coins"
                  className="w-8 h-8 rounded-[8px]"
                />
                <h3 className="text-[16px] font-bold text-[#161823]">Install Exchange Coins</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowInstructions(false)}
                className="w-8 h-8 rounded-full bg-[#f1f1f2] flex items-center justify-center text-[#5e6066] hover:bg-[#e5e6e8] cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-[13.5px] leading-relaxed text-[#5e6066]">
              {isIOS ? (
                <>
                  <p className="text-[#161823] font-semibold">Install on iPhone / iPad (Safari):</p>
                  <div className="rounded-[12px] bg-[#f8f8f9] border border-[#e5e6e8] p-3.5 space-y-2.5">
                    <p className="flex items-center gap-2">
                      <Share className="w-4 h-4 text-[#fe2c55] shrink-0" />
                      <span>
                        1. Tap the <strong>Share</strong> icon in Safari&apos;s toolbar.
                      </span>
                    </p>
                    <p className="flex items-center gap-2">
                      <PlusSquare className="w-4 h-4 text-[#fe2c55] shrink-0" />
                      <span>
                        2. Tap <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.
                      </span>
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <p className="text-[#161823] font-semibold">
                    Install on Android / Desktop (Chrome or Edge):
                  </p>
                  <div className="rounded-[12px] bg-[#f8f8f9] border border-[#e5e6e8] p-3.5 space-y-2">
                    {isInIframe && (
                      <p>
                        1. Open the published app link in your phone or desktop browser (outside the
                        preview frame).
                      </p>
                    )}
                    <p>
                      {isInIframe ? '2.' : '1.'} Open the browser menu (<strong>⋮</strong>) and
                      tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.
                    </p>
                    <p>
                      {isInIframe ? '3.' : '2.'} Launch <strong>Exchange</strong> from your home
                      screen in full-screen standalone mode.
                    </p>
                  </div>
                </>
              )}

              <button
                type="button"
                onClick={() => setShowInstructions(false)}
                className="mt-2 w-full h-[44px] rounded-[8px] bg-[#161823] text-white text-[14px] font-semibold cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
