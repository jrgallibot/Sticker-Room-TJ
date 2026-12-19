/**
 * Returns true when running inside the installed Android APK (Capacitor),
 * native iOS app, or installed iPhone/iPad Safari / Android Home Screen PWA.
 */
export function isInstalledApp(): boolean {
  if (typeof window === 'undefined') return false;
  const win = window as unknown as {
    Capacitor?: { isNativePlatform?: () => boolean };
    navigator?: Navigator & { standalone?: boolean };
  };

  const isCapacitor = Boolean(win.Capacitor?.isNativePlatform?.());
  const isDisplayStandalone = Boolean(
    window.matchMedia?.('(display-mode: standalone)').matches ||
      window.matchMedia?.('(display-mode: fullscreen)').matches
  );
  const isIosStandalone = Boolean(win.navigator?.standalone === true);
  const isPwaQuery = new URLSearchParams(window.location.search).get('source') === 'pwa';

  return isCapacitor || isDisplayStandalone || isIosStandalone || isPwaQuery;
}
