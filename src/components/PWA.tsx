import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, RefreshCw, WifiOff, X } from 'lucide-react';
import { registerSW } from 'virtual:pwa-register';
import { parseJsonSafe } from '../lib/api';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);
    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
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

  return { isInstallable: !!deferredPrompt, isInstalled, isIOS, install };
}

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex items-center gap-2 rounded-md border border-[#426D58] dark:border-[#7EA893] px-3 py-1.5 text-xs font-medium text-[#426D58] dark:text-[#BFD7CA] hover:bg-[#426D58] hover:text-[#FFFCF7] transition-colors whitespace-nowrap shrink-0"
      >
        <Download className="w-3.5 h-3.5" />
        Cài ứng dụng
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#E3DBD0] dark:border-[#2F3D36] px-3 py-1.5 text-xs font-medium text-[#26382E] dark:text-[#F1ECE4] hover:bg-[#F1E8DF] dark:hover:bg-[#222D27] transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          Cài trên iOS
        </button>
        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-sm rounded-lg border border-[#E3DBD0] dark:border-[#2F3D36] bg-[#FFFCF7] dark:bg-[#1E2722] p-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-semibold text-[#26382E] dark:text-[#F1ECE4]">
                  Cài đặt Mama Care 360 trên iPhone/iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Đóng"
                  className="p-1 text-[#786F65] hover:text-[#26382E]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-[#786F65] dark:text-[#B9B2A8] leading-relaxed">
                1. Nhấn nút <strong>Chia sẻ (Share)</strong> trên thanh công cụ Safari.<br />
                2. Chọn <strong>Thêm vào MH chính (Add to Home Screen)</strong>.<br />
                3. Nhấn <strong>Thêm</strong> để mở như ứng dụng riêng.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full rounded-md bg-[#426D58] py-2 text-sm font-medium text-[#FFFCF7] hover:bg-[#355947]"
              >
                Đã hiểu
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const on = () => setIsOnline(true);
    const off = () => setIsOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 left-4 md:bottom-4 z-50 flex items-center gap-2 rounded-md border border-[#C59C83] bg-[#F1E8DF] dark:bg-[#2A2622] px-3 py-2 text-xs font-medium text-[#26382E] dark:text-[#F1ECE4]"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#C59C83]" />
      Ngoại tuyến — Đang hiển thị nội dung đã lưu tạm.
    </div>
  );
};

/** Subtle floating banner prompting the user to refresh when a new build/version is deployed. */
export const UpdatePrompt: React.FC = () => {
  const [hasUpdate, setHasUpdate] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [reloading, setReloading] = useState(false);
  const updateSWRef = useRef<((reloadPage?: boolean) => Promise<void>) | null>(null);
  const registrationRef = useRef<ServiceWorkerRegistration | null>(null);
  const lastCheckRef = useRef(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const currentBuild = typeof __APP_BUILD_ID__ !== 'undefined' ? __APP_BUILD_ID__ : '';

    // 1. Register PWA service worker with manual refresh prompt
    if (import.meta.env.PROD && 'serviceWorker' in navigator) {
      updateSWRef.current = registerSW({
        immediate: true,
        onNeedRefresh() {
          setDismissed(false);
          setHasUpdate(true);
        },
        onRegisteredSW(_swUrl, r) {
          registrationRef.current = r ?? null;
        },
      });
    }

    // 2. Check /version.json directly (catches updates even before SW cycles)
    const checkVersion = async (force = false) => {
      if (!import.meta.env.PROD || !navigator.onLine) return;
      const now = Date.now();
      if (!force && now - lastCheckRef.current < 30_000) return;
      lastCheckRef.current = now;

      try {
        registrationRef.current?.update().catch(() => null);
        const res = await fetch(`/version.json?t=${now}`, { cache: 'no-store' });
        if (!res.ok) return;
        const data = await parseJsonSafe<{ version?: string }>(res);
        if (data?.version && currentBuild && data.version !== currentBuild) {
          setDismissed(false);
          setHasUpdate(true);
        }
      } catch {
        // Ignore offline / transient network errors
      }
    };

    const onCustomCheck = () => {
      checkVersion(true);
    };
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        checkVersion(false);
      }
    };

    window.addEventListener('mc360:check-update', onCustomCheck);
    document.addEventListener('visibilitychange', onVisibility);
    const intervalId = window.setInterval(() => checkVersion(false), 3 * 60_000);

    return () => {
      window.removeEventListener('mc360:check-update', onCustomCheck);
      document.removeEventListener('visibilitychange', onVisibility);
      window.clearInterval(intervalId);
    };
  }, []);

  const handleReload = async () => {
    setReloading(true);
    try {
      if (updateSWRef.current) {
        await updateSWRef.current(true);
        return;
      }
    } catch {
      // Fallback to standard hard reload
    }
    window.location.reload();
  };

  return (
    <AnimatePresence>
      {hasUpdate && !dismissed && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 18 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="fixed bottom-20 md:bottom-5 right-4 z-50 max-w-xs w-[calc(100vw-2rem)] rounded-lg border border-[#426D58]/40 dark:border-[#8FB5A2]/40 bg-[#FFFCF7] dark:bg-[#1C2420] px-4 py-3 flex items-center gap-3 shadow-sm"
        >
          <RefreshCw className={`w-4 h-4 text-[#426D58] dark:text-[#98BBA9] shrink-0 ${reloading ? 'animate-spin' : ''}`} />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-[#26382E] dark:text-[#F1ECE4]">
              Đã có phiên bản cập nhật mới
            </p>
            <p className="text-[11px] text-[#786F65] dark:text-[#B9B2A8]">
              Tải lại để dùng bản mới nhất.
            </p>
          </div>
          <button
            type="button"
            onClick={handleReload}
            disabled={reloading}
            className="px-3 py-1.5 rounded-md bg-[#426D58] text-[#FFFCF7] text-xs font-medium hover:bg-[#355947] transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            {reloading ? 'Đang tải...' : 'Tải lại'}
          </button>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Đóng thông báo cập nhật"
            className="p-1 text-[#786F65] hover:text-[#26382E] dark:hover:text-[#F1ECE4] shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
