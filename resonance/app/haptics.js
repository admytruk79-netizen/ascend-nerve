// One pulse of the phone. The Android app can set the strength; a browser can only set the length.
// iPhone browsers have no vibration at all, so there the light and sound carry the pulse.
const native = () => globalThis.Capacitor?.isNativePlatform?.() && globalThis.Capacitor.nativePromise;
export const canTouch = () => !!native() || ('vibrate' in navigator && matchMedia('(pointer:coarse)').matches);
export function touch({ times, amps }) {
  try { if (native()) globalThis.Capacitor.nativePromise('TouchPulse', 'pulse', { times, amps }).catch(() => navigator.vibrate?.(times)); else navigator.vibrate?.(times); } catch {}
}
export const touchOff = () => { try { navigator.vibrate?.(0); } catch {} };
