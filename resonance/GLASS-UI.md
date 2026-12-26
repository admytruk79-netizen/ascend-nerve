# Optical glass UI and wearable core

The isolated prototype now uses Home, composition, immersive session and Settings views. Home reuses original Key 002 as an atmospheric background; the large translucent diamond is a real button. Explore Keys, Wind Down, and the three-item navigation are functional. The active session uses a near-full-screen artwork and fixed glass transport/intensity surfaces. No changes were made to source artwork, production ASCEND screens, billing or audio. Night, twilight and daylight currently tint the shell, not separate landscape photographs. Glassmorphism is a CSS backdrop-filter, layered gradients and soft edge highlight; it is not hardware ray-traced refraction. Reduced motion and keyboard Escape are supported. Original imagery remains contained rather than stretched.

## Wearable integration contract

The core exports `createWearableCore({provider, clock})`. A native host may inject `globalThis.ResonanceWearableProvider` before the UI module loads, with two async read-only methods:

- `requestReadPermission(metrics)`: receives an explicitly chosen subset of heartRate, heartRateVariability, sleep; returns the allowed subset.
- `read(grantedMetrics)`: returns an array of normalized records, with `metric`, numeric `value`, `unit` (bpm/ms/minutes), numeric epoch-ms `timestamp`, and `method` (RMSSD or SDNN) for HRV.

Health Connect / HealthKit native implementations and watch-specific live controls are not included. No wearable data is accessed in the web prototype without a provider. The UI checks availability, requests permission only when the user presses Connect, reads only on explicit request, and clears in-memory records and permission scope on disconnect. Local disconnect is not OS-level permission revocation; that must occur in system settings. Samples are timestamped, never displayed as live unless a future native implementation supports that explicitly. Neither health readings nor permission state is passed to the symbolic selection or intensity engine. No persistence or network upload.

Tests: `node --test resonance/*.test.mjs` (23 passing). Covers permission denial, partial access, unsupported devices, stale consent after disconnect, record normalization, session transitions, navigation and Wind Down. The native device bridge, browser painting and Android testing remain outstanding; local Chromium executable was unavailable. Not merged into production.
