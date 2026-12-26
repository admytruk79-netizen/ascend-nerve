# Wind Down reuse

ASCEND main's existing ten Wind Down images are reused byte-identically in `resonance/assets/winddown/wd1.webp` through `wd10.webp`. The older prototype branch contained only eight original scenes. This is a separate collection, not ten new canonical or Master Keys. No image generation or change to ASCEND's production Wind Down content/billing.

The standalone Resonance prototype offers 10, 20 and 30 minute silent sessions, using ASCEND's original scene order and timing weights. Each of the ten scenes is displayed, with restrained slow illumination, a gentle crossfade and progressive darkening to black in the last 20 seconds. User stop, pause, reduced motion and duration selection are supported. No audio is played.

All 10 copied assets match main's Git blob SHA. Automated checks: `node --test resonance/*.test.mjs` (20 passing, including all durations, darkening and UI controls). Actual browser rendering and device testing remain outstanding. The prototype has not been merged into production.
