# Silent Resonance renderer

Author direction (19 December 2026): sound is not necessary. Use subtle light radiance or pulsing. No audio adapter is enabled in this prototype. Existing sound metadata and production ASCEND audio remain unchanged.

The 108 canonical visual audits are grouped into seven slow illumination families: rising, orbital, reciprocal, tracing, facets, internal, and landscape. Selected cards have explicit center/axis/strength overrides. This is a curated approximation, not a hand-drawn tracing mask for every artwork. The original WebP is displayed unchanged, at its original aspect ratio. A separate CSS light overlay provides mild highlights; there is no image scaling, warping, flashing, or rapid contrast modulation. The cycles take 34–52 seconds, with bounded peak overlay opacity of 7.2% (some cards only 2.2–3.5%). Intensity changes opacity continuously, never animation speed. Reduced motion and intensity zero remove illumination. Pause freezes the light. Intensity is a presentation preference, not a form of biological exposure.

The renderer decodes an incoming artwork before presenting it and keeps the outgoing frame visible during the dissolve. Only the newest pending request can commit. Missing artwork is marked as unavailable, not replaced with a different symbolic image. User stop and finish invalidate pending requests. Reduced-motion mode skips dissolves.

Tests: `node --test resonance/*.test.mjs` (17 pass). Includes full 108-ID coverage, opacity limits, fractional intensity, stale decode rejection, missing-asset behavior, and interface smoke test. Browser paint, mobile GPU behavior, and individual per-card visual quality have not been verified because Chromium is unavailable in the local environment. No production merge.

Next: visually inspect the light on actual artwork in a browser, adjust focal anchors and strength as needed, approve and import Master Key images, then validate on Android.
