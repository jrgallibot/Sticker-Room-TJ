import React, { useEffect, useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { useGameStore } from '@/stores/useGameStore';
import { isInstalledApp } from '@/utils/platform';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const MobileInstallBanner: React.FC = () => {
  const store = useGameStore();
  const [dismissed, setDismissed] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [platform, setPlatform] = useState<'ios' | 'android' | 'other'>('other');
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    setIsInstalled(isInstalledApp());

    const ua = navigator.userAgent || '';
    const ios =
      /iPad|iPhone|iPod/.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const android = /Android/i.test(ua);
    setPlatform(ios ? 'ios' : android ? 'android' : 'other');

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    return () => window.removeEventListener('beforeinstallprompt', onPrompt);
  }, []);

  // Only show on Home or Level Map for mobile web visitors who haven't installed yet
  const allowedScreen = store.currentScreen === 'home' || store.currentScreen === 'level-map';
  if (dismissed || isInstalled || !allowedScreen || platform === 'other') {
    return null;
  }

  return (
    <div className="fixed bottom-3 left-3 right-3 z-40 mx-auto max-w-lg rounded-2xl border-[2.5px] border-[#5B425E] bg-[#FFFBF4]/98 p-3 shadow-[0_6px_0_#5B425E]">
      <div className="flex items-center gap-3">
        <img
          src="/icons/icon-192.png"
          alt="TJ Sticktopia"
          className="h-11 w-11 shrink-0 rounded-xl border-2 border-[#5B425E]"
        />
        <div className="min-w-0 flex-1">
          <div className="font-display text-sm font-bold text-[#3B2354]">
            Install TJ Sticktopia (v1.1.0)
          </div>
          {platform === 'ios' ? (
            <p className="flex items-center gap-1 text-[11px] font-bold text-[#7C5B82]">
              Tap <Share className="inline h-3.5 w-3.5 text-[#0284C7]" /> Share →{' '}
              <strong>Add to Home Screen</strong> in Safari!
            </p>
          ) : (
            <p className="text-[11px] font-bold text-[#7C5B82]">
              Play full-screen offline with cozy music!
            </p>
          )}
        </div>

        {platform === 'android' ? (
          deferredPrompt ? (
            <button
              type="button"
              onClick={async () => {
                await deferredPrompt.prompt();
                setDeferredPrompt(null);
              }}
              className="kawaii-btn flex shrink-0 items-center gap-1 bg-[#6EE7B7] px-3 py-1.5 text-xs font-extrabold"
            >
              <Smartphone className="h-3.5 w-3.5" /> Install
            </button>
          ) : (
            <a
              href="/downloads/tj-sticktopia.apk"
              download="TJ-Sticktopia-v1.1.0.apk"
              className="kawaii-btn flex shrink-0 items-center gap-1 bg-[#6EE7B7] px-3 py-1.5 text-xs font-extrabold"
            >
              <Download className="h-3.5 w-3.5" /> APK
            </a>
          )
        ) : (
          <button
            type="button"
            onClick={() => store.setScreen('front-page')}
            className="kawaii-btn shrink-0 bg-[#BAE6FD] px-3 py-1.5 text-xs font-extrabold"
          >
            Guide
          </button>
        )}

        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="rounded-lg p-1 text-[#7C5B82] hover:bg-[#FCE7F3]"
          aria-label="Dismiss install banner"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
