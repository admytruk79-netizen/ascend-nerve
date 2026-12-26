# Visual prototype

Serve the repository root over HTTP (for example, `python3 -m http.server 8765`), then open `http://localhost:8765/resonance/`. Opening the HTML directly from a file URL will not load the JSON modules.

The standalone interface uses the existing 108 Journey WebP paths and existing Natural Relief/Calm paths. It does not modify mobile-app production code or billing. It previews one/three/five cards, system/organ/individual Key/whole composition, symbolic mapping basis, a fractional visual-intensity slider, and a four-minute playback timeline. The 12 additional Master slots are visible but unavailable. Sound is intentionally not connected until recordings and playback are verified. The light effect is a slow, subtle CSS overlay, not a per-card bespoke animation. The core still uses discrete levels internally; the visual slider applies a fractional presentation value.

All eight Calm assets were verified on the resonance-prototype branch at assets/calm/01.webp through 08.webp. The initial three canonical WebP files (002, 010, 024) and Holistic 17.webp were retrieved and their formats confirmed. Other paths are from the existing audit/base app and are not independently decoded in this run.

Verification: `node --test resonance/*.test.mjs` (14 tests, including DOM-binding smoke test). The local Chromium executable was unavailable, so no genuine browser rendering or Android-device test has been performed. The source must be visually reviewed before production integration.
