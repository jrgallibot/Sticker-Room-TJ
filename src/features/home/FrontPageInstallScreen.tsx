import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import QRCode from 'qrcode';
import {
  ArrowDown,
  Check,
  Copy,
  Download,
  Home,
  Music,
  Play,
  PlusSquare,
  QrCode,
  Settings2,
  Share,
  ShieldCheck,
  Smartphone,
  Sparkles,
  WifiOff,
} from 'lucide-react';
import { useGameStore } from '@/stores/useGameStore';
import { SticktopiaLogo } from '@/components/SticktopiaLogo';
import { StickerRenderer } from '@/components/StickerRenderer';
import { BUILTIN_STICKERS_BY_ID } from '@/assets/stickers';
import { IsometricRoomBackdrop } from '@/components/IsometricRoomBackdrop';
import { RoomViewport } from '@/components/RoomViewport';
import { surfaceAt, surfaceSkewDeg } from '@/engine/room/roomSpace';
import { ROOM_THEMES_BY_ID } from '@/assets/themes/roomThemes';
import { soundService } from '@/services/soundService';
import type { RoomThemeId } from '@/types';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const APK_RELATIVE_PATH = '/downloads/tj-sticktopia.apk';

const HERO_SHOWCASE_ROOMS: Array<{
  themeId: RoomThemeId;
  label: string;
  emoji: string;
  stickers: Array<{ id: string; x: number; y: number; w: number; anim?: 'bounce' | 'float' | 'sparkle' | 'none' }>;
}> = [
  {
    themeId: 'dream-bedroom',
    label: 'Bedroom',
    emoji: '🛏️',
    stickers: [
      { id: 'fluffy-rug', x: 50, y: 69, w: 20, anim: 'none' },
      { id: 'lavender-armchair', x: 35, y: 58, w: 14, anim: 'none' },
      { id: 'polaroid-photo', x: 31, y: 38, w: 9, anim: 'none' },
      { id: 'potted-monstera', x: 65, y: 60, w: 10, anim: 'none' },
      { id: 'mochi-cat', x: 50, y: 63, w: 12, anim: 'bounce' },
    ],
  },
  {
    themeId: 'candy-world',
    label: 'Candy Café',
    emoji: '🍭',
    stickers: [
      { id: 'fluffy-rug', x: 50, y: 69, w: 19, anim: 'none' },
      { id: 'cozy-desk', x: 37, y: 58, w: 15, anim: 'none' },
      { id: 'pastel-rainbow', x: 31, y: 37, w: 13, anim: 'float' },
      { id: 'berry-cupcake', x: 35, y: 53, w: 8, anim: 'bounce' },
      { id: 'boba-tea', x: 42, y: 54, w: 7, anim: 'none' },
      { id: 'shiba-pup', x: 53, y: 65, w: 12, anim: 'bounce' },
    ],
  },
  {
    themeId: 'underwater-kingdom',
    label: 'Sea Spa',
    emoji: '🐚',
    stickers: [
      { id: 'bubble-bathtub', x: 39, y: 59, w: 16, anim: 'sparkle' },
      { id: 'bath-ducky', x: 39, y: 54, w: 8, anim: 'bounce' },
      { id: 'mini-bookshelf', x: 64, y: 56, w: 11, anim: 'none' },
      { id: 'crystal-gem', x: 66, y: 70, w: 8, anim: 'sparkle' },
      { id: 'star-princess', x: 52, y: 66, w: 11, anim: 'float' },
    ],
  },
  {
    themeId: 'space-adventure',
    label: 'Space',
    emoji: '🚀',
    stickers: [
      { id: 'retro-rocket', x: 66, y: 60, w: 11, anim: 'float' },
      { id: 'pastel-ufo', x: 31, y: 35, w: 12, anim: 'float' },
      { id: 'crescent-moon', x: 45, y: 28, w: 9, anim: 'sparkle' },
      { id: 'beep-robot', x: 51, y: 63, w: 11, anim: 'bounce' },
      { id: 'fusion-space-cat', x: 39, y: 70, w: 11, anim: 'float' },
    ],
  },
];

export const FrontPageInstallScreen: React.FC = () => {
  const store = useGameStore();
  const downloadSectionRef = useRef<HTMLElement | null>(null);

  const [showcaseIdx, setShowcaseIdx] = useState(0);
  const [qrMode, setQrMode] = useState<'play' | 'apk'>('play');
  const [showUrlEditor, setShowUrlEditor] = useState(false);
  const [baseUrl, setBaseUrl] = useState<string>(() => {
    if (typeof window === 'undefined') return 'https://tj-sticktopia.app';
    const { protocol, hostname, port, origin } = window.location;
    // Automatically swap localhost -> real Wi-Fi LAN IP so phones & iPads can actually scan the QR!
    const lanIp = typeof __DETECTED_LAN_IP__ !== 'undefined' ? __DETECTED_LAN_IP__ : '';
    if ((hostname === 'localhost' || hostname === '127.0.0.1') && lanIp) {
      return `${protocol}//${lanIp}${port ? `:${port}` : ''}`;
    }
    return origin;
  });
  const [swReady, setSwReady] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [apkAvailable, setApkAvailable] = useState<boolean>(true);
  const [apkSizeMb, setApkSizeMb] = useState<string | null>(null);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [iosInstalled, setIosInstalled] = useState(false);

  const isIOS = useMemo(() => {
    if (typeof navigator === 'undefined') return false;
    return (
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    );
  }, []);

  const isLocalhost = useMemo(() => /localhost|127\.0\.0\.1/.test(baseUrl), [baseUrl]);
  const isHttps = useMemo(() => baseUrl.startsWith('https://'), [baseUrl]);

  const targetQrUrl = useMemo(() => {
    const cleanBase = baseUrl.replace(/\/+$/, '');
    return qrMode === 'apk' ? `${cleanBase}${APK_RELATIVE_PATH}` : cleanBase;
  }, [baseUrl, qrMode]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const standalone =
      window.matchMedia?.('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIosInstalled(Boolean(standalone));

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready
        .then((reg) => {
          if (reg.active) setSwReady(true);
        })
        .catch(() => {});
    }

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  useEffect(() => {
    fetch(APK_RELATIVE_PATH, { method: 'HEAD' })
      .then((res) => {
        const contentType = res.headers.get('content-type') || '';
        const len = res.headers.get('content-length');
        if (res.ok && !contentType.includes('text/html')) {
          setApkAvailable(true);
          if (len) setApkSizeMb((Number(len) / (1024 * 1024)).toFixed(1));
        } else {
          setApkAvailable(false);
        }
      })
      .catch(() => setApkAvailable(false));
  }, []);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(targetQrUrl, {
      width: 300,
      margin: 2,
      color: { dark: '#3B2354', light: '#FFFFFF' },
      errorCorrectionLevel: 'M',
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [targetQrUrl]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(targetQrUrl);
      setCopied(true);
      soundService.playClick();
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setShowUrlEditor(true);
    }
  };

  const handleDownloadQrPng = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = qrMode === 'apk' ? 'tj-sticktopia-apk-qr.png' : 'tj-sticktopia-play-qr.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    soundService.playSparkle();
  };

  const handleInstallPwa = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      store.showToast('TJ Sticktopia installed to your device!', 'magic');
    }
    setDeferredPrompt(null);
  };

  const handlePlayNow = () => {
    soundService.unlockAndStartMusic();
    soundService.playClick();
    if (store.activeSessionId) {
      store.setScreen('home');
    } else {
      store.setScreen('player-login');
    }
  };

  const scrollToDownload = () => {
    soundService.playClick();
    downloadSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const activeShowcase = HERO_SHOWCASE_ROOMS[showcaseIdx];
  const showcaseTheme = ROOM_THEMES_BY_ID[activeShowcase.themeId];
  const livingAllowed = !store.settings.reducedMotion;

  return (
    <div className="relative flex min-h-[100dvh] flex-col overflow-x-hidden bg-sticktopia-pattern">
      {/* Soft Pastel Ambient Blobs */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[#C4B5FD]/30 blur-3xl" />
        <div className="absolute -right-24 top-20 h-96 w-96 rounded-full bg-[#F9A8D4]/30 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-[#FEF08A]/25 blur-3xl" />
      </div>

      {/* FLOATING GLASSY KAWAII HEADER */}
      <header className="sticky top-0 z-30 border-b-[2.5px] border-[#5B425E]/90 bg-[#FFFBF4]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
          <SticktopiaLogo />

          <nav className="hidden items-center gap-1.5 md:flex">
            <button
              type="button"
              onClick={() => store.setScreen('level-map')}
              className="rounded-full px-3.5 py-1.5 text-xs font-extrabold text-[#5B425E] transition hover:bg-[#EDE9FE] hover:text-[#3B2354]"
            >
              🗺️ Endless Levels
            </button>
            <button
              type="button"
              onClick={scrollToDownload}
              className="rounded-full px-3.5 py-1.5 text-xs font-extrabold text-[#5B425E] transition hover:bg-[#FCE7F3] hover:text-[#3B2354]"
            >
              📱 QR & Download
            </button>
            <button
              type="button"
              onClick={() => store.setScreen('home')}
              className="rounded-full px-3.5 py-1.5 text-xs font-extrabold text-[#5B425E] transition hover:bg-[#FEF9C3] hover:text-[#3B2354]"
            >
              🎨 Creative Studio
            </button>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const next = !store.settings.musicEnabled;
                store.updateSettings({ musicEnabled: next });
                if (next) soundService.unlockAndStartMusic();
              }}
              className={`kawaii-btn flex h-10 w-10 items-center justify-center ${
                store.settings.musicEnabled ? 'bg-[#FBCFE8] text-[#3B2354]' : 'bg-white text-gray-400'
              }`}
              title={store.settings.musicEnabled ? 'Mute Cozy Music' : 'Play Cozy Music'}
              aria-label="Toggle Music"
            >
              <Music className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => store.setScreen('home')}
              className="kawaii-btn hidden h-10 items-center gap-1.5 bg-white px-3.5 text-xs font-extrabold text-[#3B2354] sm:flex"
            >
              <Home className="h-4 w-4" /> Menu
            </button>

            <button
              type="button"
              onClick={handlePlayNow}
              className="kawaii-btn flex h-10 items-center gap-1.5 bg-gradient-to-r from-[#FEF08A] to-[#FDE047] px-4 text-xs font-extrabold text-[#3B2354] sm:text-sm"
            >
              <Play className="h-4 w-4 fill-[#3B2354]" /> Play Now
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-6 sm:px-6 sm:py-8">
        {/* 1. SHOWSTOPPING HERO SECTION */}
        <section className="relative overflow-hidden rounded-[2rem] border-[3px] border-[#5B425E] bg-gradient-to-br from-[#FFFFFF] via-[#FAF5FF] to-[#FDF2F8] p-6 shadow-[0_10px_0_rgba(91,66,94,0.16),0_20px_40px_rgba(159,122,234,0.16)] sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[1.08fr_1fr]">
            {/* Left Copy & CTAs */}
            <div className="flex flex-col items-start gap-4">
              <div className="inline-flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#5B425E] bg-[#FEF08A] px-3.5 py-1 text-xs font-extrabold text-[#3B2354] shadow-[0_2px_0_#5B425E]">
                  <Sparkles className="h-3.5 w-3.5" /> v1.1.0 • Endless Cozy Levels
                </span>
                <span className="rounded-full border-2 border-[#C4B5FD] bg-white px-3 py-1 text-xs font-extrabold text-[#7C5B82]">
                  Ages 6+ • Free & Offline
                </span>
              </div>

              <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-[#3B2354] sm:text-5xl lg:text-[3.4rem]">
                Peel it. Place it.
                <br />
                <span className="bg-gradient-to-r from-[#9F7AEA] via-[#EC4899] to-[#F59E0B] bg-clip-text text-transparent">
                  Bring it to life!
                </span>
              </h1>

              <p className="max-w-lg text-base font-bold leading-relaxed text-[#5B425E]/90 sm:text-lg">
                Decorate dreamy isometric rooms from simple to hard, guess where each adorable
                living sticker belongs, draw your own stickers, and fuse rare surprises!
              </p>

              {/* Primary Action Buttons */}
              <div className="mt-1 flex w-full flex-wrap items-center gap-3">
                <motion.button
                  whileHover={livingAllowed ? { scale: 1.03 } : undefined}
                  whileTap={livingAllowed ? { scale: 0.97 } : undefined}
                  type="button"
                  onClick={handlePlayNow}
                  className="kawaii-btn flex items-center justify-center gap-2.5 bg-gradient-to-r from-[#6EE7B7] via-[#7DD3FC] to-[#C4B5FD] px-7 py-4 font-display text-xl font-bold text-[#3B2354]"
                >
                  <Play className="h-6 w-6 fill-[#3B2354]" />
                  Play Level {store.highestUnlockedLevel}
                </motion.button>

                <button
                  type="button"
                  onClick={scrollToDownload}
                  className="kawaii-btn flex items-center gap-2 bg-white px-5 py-4 font-display text-base font-bold text-[#3B2354]"
                >
                  <QrCode className="h-5 w-5 text-[#9F7AEA]" />
                  Get Android / iOS
                  <ArrowDown className="h-4 w-4 text-[#7C5B82]" />
                </button>
              </div>

              {/* Clean Feature Trust Pills */}
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs font-extrabold text-[#5B425E]">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#EDE9FE] px-3 py-1">
                  <Music className="h-3.5 w-3.5 text-[#9F7AEA]" /> Cozy Music
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-3 py-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#059669]" /> Kid-Safe • No Ads
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#E0F2FE] px-3 py-1">
                  <WifiOff className="h-3.5 w-3.5 text-[#0284C7]" /> Offline Ready
                </span>
              </div>
            </div>

            {/* Right Interactive Live Isometric Room Showcase */}
            <div className="relative flex flex-col items-center gap-3">
              <div className="group relative w-full">
              <RoomViewport
                onClick={handlePlayNow}
                className="w-full cursor-pointer rounded-[1.75rem] border-[3px] border-[#5B425E] bg-white shadow-[0_10px_0_rgba(91,66,94,0.18)] transition hover:scale-[1.01]"
              >
                <IsometricRoomBackdrop
                  themeId={activeShowcase.themeId}
                  customization={showcaseTheme.defaults}
                />
                {activeShowcase.stickers.map((item) => {
                  const def = BUILTIN_STICKERS_BY_ID[item.id];
                  if (!def) return null;
                  const roomX = (item.x / 100) * 1000;
                  const roomY = (item.y / 100) * 700;
                  const skew = surfaceSkewDeg(surfaceAt(roomX, roomY));
                  return (
                    <div
                      key={item.id}
                      style={{
                        left: `${item.x}%`,
                        top: `${item.y}%`,
                        width: `${item.w}%`,
                        transform: `translate(-50%, -50%) skewY(${skew}deg)`,
                      }}
                      className="pointer-events-none absolute"
                    >
                      <StickerRenderer
                        sticker={def}
                        animation={item.anim ?? 'none'}
                        livingEnabled={livingAllowed}
                      />
                    </div>
                  );
                })}
              </RoomViewport>
                <div className="pointer-events-none absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full border-2 border-[#5B425E] bg-[#FEF08A] px-3.5 py-1 text-xs font-extrabold text-[#3B2354] shadow-sm transition group-hover:scale-105">
                  <Play className="h-3.5 w-3.5 fill-[#3B2354]" /> Tap to Play
                </div>
              </div>

              {/* Cute Floating Mascot Sticker Badge on bottom-left corner */}
              <div className="pointer-events-none absolute -bottom-3 -left-3 hidden h-20 w-20 sm:block">
                <StickerRenderer
                  sticker={BUILTIN_STICKERS_BY_ID['mochi-cat']}
                  animation="bounce"
                  livingEnabled={livingAllowed}
                />
              </div>

              {/* Interactive World Preview Pills */}
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                {HERO_SHOWCASE_ROOMS.map((rm, idx) => (
                  <button
                    key={rm.themeId}
                    type="button"
                    onClick={() => {
                      setShowcaseIdx(idx);
                      soundService.playClick();
                    }}
                    className={`rounded-full border-2 px-3 py-1 text-xs font-extrabold transition ${
                      idx === showcaseIdx
                        ? 'border-[#5B425E] bg-[#FEF08A] text-[#3B2354] shadow-[0_2px_0_#5B425E]'
                        : 'border-[#E9D5FF] bg-white text-[#7C5B82] hover:border-[#5B425E]'
                    }`}
                  >
                    {rm.emoji} {rm.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 2. PLAYFUL 3-STEP HOW TO PLAY STRIP */}
        <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            {
              step: '1',
              title: 'Peel a Cute Sticker',
              desc: 'Pick adorable pets, pastel beds, plants, cupcakes & magic decor right from the bottom tray.',
              stickerId: 'lavender-armchair',
              bg: 'from-[#EDE9FE] to-[#FFFFFF]',
              badgeBg: 'bg-[#C4B5FD]',
            },
            {
              step: '2',
              title: 'Guess & Snap to Place',
              desc: 'Find the cozy spot where each item belongs — hear a crystal chime & watch it come to life!',
              stickerId: 'marshmallow-bunny',
              bg: 'from-[#FCE7F3] to-[#FFFFFF]',
              badgeBg: 'bg-[#F9A8D4]',
            },
            {
              step: '3',
              title: 'Level Up Endlessly',
              desc: 'Progress from Easy to Master & ∞ Endless worlds, draw custom stickers, and fuse rare pets!',
              stickerId: 'fusion-rainbow-cloud',
              bg: 'from-[#FEF9C3] to-[#FFFFFF]',
              badgeBg: 'bg-[#FDE047]',
            },
          ].map((card) => (
            <div
              key={card.step}
              className={`kawaii-card flex items-center gap-4 bg-gradient-to-br ${card.bg} p-4 sm:p-5`}
            >
              <div className="relative h-16 w-16 shrink-0">
                <StickerRenderer
                  sticker={BUILTIN_STICKERS_BY_ID[card.stickerId]}
                  animation="float"
                  livingEnabled={livingAllowed}
                />
                <span
                  className={`absolute -left-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#5B425E] ${card.badgeBg} font-display text-xs font-bold text-[#3B2354]`}
                >
                  {card.step}
                </span>
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-[#3B2354]">{card.title}</h2>
                <p className="mt-0.5 text-xs font-bold leading-relaxed text-[#7C5B82]">
                  {card.desc}
                </p>
              </div>
            </div>
          ))}
        </section>

        {/* 3. PREMIUM QR CODE & MOBILE DOWNLOAD HUB (ANDROID APK + iOS SAFARI) */}
        <section
          ref={downloadSectionRef}
          className="scroll-mt-20 rounded-[2rem] border-[3px] border-[#5B425E] bg-white/95 p-5 shadow-[0_10px_0_rgba(91,66,94,0.15)] sm:p-8"
        >
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="inline-block rounded-full border-2 border-[#5B425E] bg-[#DCFCE7] px-3 py-0.5 text-xs font-extrabold text-[#065F46]">
                📱 Play Everywhere
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold text-[#3B2354]">
                Scan QR Code or Download App
              </h2>
              <p className="text-sm font-bold text-[#7C5B82]">
                Point your phone camera at the QR code to play instantly on iPhone, iPad, or Android!
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowUrlEditor((v) => !v)}
              className="flex items-center gap-1.5 rounded-full border-2 border-[#E9D5FF] bg-[#FAF5FF] px-3.5 py-1.5 text-xs font-extrabold text-[#5B425E] transition hover:border-[#5B425E]"
            >
              <Settings2 className="h-3.5 w-3.5" />
              {showUrlEditor ? 'Hide QR URL' : 'Edit Wi-Fi / Custom URL'}
            </button>
          </div>

          <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-[0.95fr_1.25fr]">
            {/* LEFT: POLISHED QR CODE SHOWCASE CARD */}
            <div className="flex flex-col items-center justify-between gap-4 rounded-3xl border-[2.5px] border-[#5B425E] bg-gradient-to-b from-[#FAF5FF] via-[#FFFBF4] to-[#FDF2F8] p-5 text-center">
              {/* Segmented Toggle */}
              <div className="flex w-full rounded-2xl border-2 border-[#5B425E] bg-white p-1 shadow-inner">
                <button
                  type="button"
                  onClick={() => {
                    setQrMode('play');
                    soundService.playClick();
                  }}
                  className={`flex-1 rounded-xl py-2 text-xs font-extrabold transition ${
                    qrMode === 'play'
                      ? 'bg-[#FEF08A] text-[#3B2354] shadow-sm'
                      : 'text-[#7C5B82] hover:text-[#3B2354]'
                  }`}
                >
                  📱 iOS & Android Link
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setQrMode('apk');
                    soundService.playClick();
                  }}
                  className={`flex-1 rounded-xl py-2 text-xs font-extrabold transition ${
                    qrMode === 'apk'
                      ? 'bg-[#6EE7B7] text-[#3B2354] shadow-sm'
                      : 'text-[#7C5B82] hover:text-[#3B2354]'
                  }`}
                >
                  🤖 Android APK
                </button>
              </div>

              {/* QR Code Display Frame */}
              <div className="relative flex flex-col items-center rounded-[1.75rem] border-[3px] border-[#5B425E] bg-white p-4 shadow-[0_6px_0_rgba(91,66,94,0.14)]">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt={`QR Code for ${targetQrUrl}`}
                    className="h-52 w-52 rounded-xl sm:h-56 sm:w-56"
                  />
                ) : (
                  <div className="flex h-52 w-52 items-center justify-center text-sm font-bold text-[#7C5B82]">
                    Generating QR...
                  </div>
                )}
                <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#EDE9FE] px-3 py-1 text-[11px] font-extrabold text-[#3B2354]">
                  <img src="/icons/icon-192.png" alt="" className="h-4 w-4 rounded-sm" />
                  {qrMode === 'apk' ? 'Scan with Android → Download APK' : 'Scan with Camera → Open Game'}
                </div>
              </div>

              {/* Optional Collapsible URL Customizer (clean by default!) */}
              {(showUrlEditor || isLocalhost || !isHttps) && (
                <div className="w-full rounded-2xl border-2 border-[#E9D5FF] bg-white p-3 text-left">
                  {showUrlEditor && (
                    <div className="mb-1.5">
                      <label className="mb-1 block text-[10px] font-extrabold uppercase text-[#7C5B82]">
                        QR Host URL (paste your HTTPS deploy link for offline iPad install!)
                      </label>
                      <input
                        value={baseUrl}
                        onChange={(e) => setBaseUrl(e.target.value)}
                        className="w-full rounded-xl border-2 border-[#C4B5FD] bg-[#FFFBF4] px-3 py-1.5 text-xs font-bold text-[#3B2354]"
                      />
                    </div>
                  )}
                  {!isHttps && (
                    <p className="text-[11px] font-bold text-[#713F12]">
                      🍎 <strong>iPad Offline Note:</strong> Apple iOS Safari requires{' '}
                      <strong>HTTPS</strong> to run offline after you stop <code>npm run dev</code>.
                      Drag the built <code>dist/</code> folder onto{' '}
                      <strong>Netlify Drop</strong> (free HTTPS) and scan that QR — then it plays
                      100% offline on iPad forever!
                    </p>
                  )}
                </div>
              )}

              {/* Clean Action Row */}
              <div className="flex w-full gap-2">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="kawaii-btn flex flex-1 items-center justify-center gap-1.5 bg-white py-2.5 text-xs font-extrabold text-[#3B2354]"
                >
                  {copied ? <Check className="h-4 w-4 text-[#10B981]" /> : <Copy className="h-4 w-4" />}
                  {copied ? 'Link Copied!' : 'Copy Link'}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadQrPng}
                  className="kawaii-btn flex flex-1 items-center justify-center gap-1.5 bg-[#EDE9FE] py-2.5 text-xs font-extrabold text-[#3B2354]"
                >
                  <Download className="h-4 w-4" /> Save QR PNG
                </button>
              </div>
            </div>

            {/* RIGHT: ANDROID APK + iOS SAFARI CARDS */}
            <div className="flex flex-col justify-between gap-4">
              {/* ANDROID APK CARD */}
              <div className="flex flex-col gap-3.5 rounded-3xl border-[2.5px] border-[#5B425E] bg-gradient-to-br from-[#ECFDF5] via-white to-[#F0FDF4] p-5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#5B425E] bg-[#6EE7B7] text-2xl shadow-[0_3px_0_#5B425E]">
                      🤖
                    </div>
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#3B2354]">
                        Android App (APK v1.1.0)
                      </h3>
                      <p className="text-xs font-bold text-[#5B425E]/80">
                        Direct Native APK • Cozy Music • Works 100% Offline
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full border-2 border-[#5B425E] bg-[#BBF7D0] px-3 py-0.5 text-[11px] font-extrabold text-[#065F46]">
                    {apkAvailable ? `Ready ${apkSizeMb ? `• ${apkSizeMb} MB` : ''}` : 'APK Ready'}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-bold text-[#3B2354]">
                  <div className="rounded-xl border border-[#BBF7D0] bg-white/90 p-2">
                    <div className="font-display text-sm font-bold text-[#059669]">1. Download</div>
                    Tap APK button or scan QR
                  </div>
                  <div className="rounded-xl border border-[#BBF7D0] bg-white/90 p-2">
                    <div className="font-display text-sm font-bold text-[#059669]">2. Open File</div>
                    Tap <code>TJ-Sticktopia</code> APK
                  </div>
                  <div className="rounded-xl border border-[#BBF7D0] bg-white/90 p-2">
                    <div className="font-display text-sm font-bold text-[#059669]">3. Install</div>
                    Allow & launch full-screen!
                  </div>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <a
                    href={APK_RELATIVE_PATH}
                    download="TJ-Sticktopia-v1.1.0.apk"
                    onClick={(e) => {
                      if (!apkAvailable) {
                        e.preventDefault();
                        store.showToast('Run "npm run apk:build" to generate APK', 'info');
                      } else {
                        soundService.playSparkle();
                      }
                    }}
                    className="kawaii-btn flex flex-1 items-center justify-center gap-2 bg-[#6EE7B7] px-5 py-3 font-display text-base font-bold text-[#3B2354]"
                  >
                    <Download className="h-5 w-5" />
                    Download Android APK {apkSizeMb ? `(${apkSizeMb} MB)` : ''}
                  </a>
                  {deferredPrompt && (
                    <button
                      type="button"
                      onClick={handleInstallPwa}
                      className="kawaii-btn flex items-center gap-1.5 bg-[#FEF08A] px-4 py-3 text-xs font-extrabold text-[#3B2354]"
                    >
                      <Smartphone className="h-4 w-4" /> Instant Web App
                    </button>
                  )}
                </div>
              </div>

              {/* iOS SAFARI INSTALL CARD */}
              <div
                className={`flex flex-col gap-3.5 rounded-3xl border-[2.5px] border-[#5B425E] bg-gradient-to-br from-[#F0F9FF] via-white to-[#FDF2F8] p-5 ${
                  isIOS ? 'ring-4 ring-[#F9A8D4]/70' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#5B425E] bg-[#BAE6FD] text-2xl shadow-[0_3px_0_#5B425E]">
                      🍎
                    </div>
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#3B2354]">
                        iPhone & iPad (iOS Safari)
                      </h3>
                      <p className="text-xs font-bold text-[#5B425E]/80">
                        Add straight to Home Screen — Apple Pencil & Offline Ready!
                      </p>
                    </div>
                  </div>
                  {swReady ? (
                    <span className="rounded-full border-2 border-[#5B425E] bg-[#BBF7D0] px-3 py-0.5 text-[11px] font-extrabold text-[#065F46]">
                      ✓ {iosInstalled ? 'Installed & Offline Ready' : 'Offline Ready'}
                    </span>
                  ) : iosInstalled ? (
                    <span className="rounded-full border-2 border-[#5B425E] bg-[#BBF7D0] px-3 py-0.5 text-[11px] font-extrabold text-[#065F46]">
                      ✓ Installed
                    </span>
                  ) : null}
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  <div className="flex flex-col items-center rounded-2xl border-2 border-[#E0F2FE] bg-white p-3 text-center">
                    <span className="mb-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#5B425E] bg-[#E0F2FE] font-display text-sm font-bold">
                      1
                    </span>
                    <div className="text-xs font-extrabold text-[#3B2354]">Open in Safari</div>
                    <p className="mt-0.5 text-[11px] font-semibold text-[#7C5B82]">
                      Scan QR with iPhone Camera to launch Safari.
                    </p>
                  </div>

                  <div className="flex flex-col items-center rounded-2xl border-2 border-[#FCE7F3] bg-white p-3 text-center">
                    <span className="mb-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#5B425E] bg-[#FCE7F3]">
                      <Share className="h-4 w-4 text-[#0284C7]" />
                    </span>
                    <div className="text-xs font-extrabold text-[#3B2354]">Tap Share</div>
                    <p className="mt-0.5 text-[11px] font-semibold text-[#7C5B82]">
                      Tap the Share icon at the bottom or top bar.
                    </p>
                  </div>

                  <div className="flex flex-col items-center rounded-2xl border-2 border-[#EDE9FE] bg-white p-3 text-center">
                    <span className="mb-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#5B425E] bg-[#EDE9FE]">
                      <PlusSquare className="h-4 w-4 text-[#9F7AEA]" />
                    </span>
                    <div className="text-xs font-extrabold text-[#3B2354]">Add to Home</div>
                    <p className="mt-0.5 text-[11px] font-semibold text-[#7C5B82]">
                      Tap <strong>Add to Home Screen</strong> → open the icon once while online for{' '}
                      <strong>100% offline play</strong>!
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* COZY KID-SAFE FOOTER */}
      <footer className="border-t-2 border-[#E9D5FF] bg-[#FFFBF4]/90 px-4 py-4 text-center text-xs font-bold text-[#7C5B82]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
          <span>✨ TJ Sticktopia v1.1.0 — Build. Stick. Play.</span>
          <span>🛡️ Safe for Ages 6+ • No Ads • No Public Chat • Private Offline Storage</span>
        </div>
      </footer>
    </div>
  );
};
