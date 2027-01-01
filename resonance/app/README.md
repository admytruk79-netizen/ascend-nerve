# Resonance Cards, the app

Plain HTML, CSS and JavaScript with no build step. Serve this folder and open it.

- `engine.js` session rules (spread, timeline, breath, intensity). Tests: `node --test engine.test.mjs`
- `text.js` English, Ukrainian and Russian. `cards.js` the 108 cards.
- `sound.js` recorded beds. `stitch.js` the embroidered border, one row per layer.
- `haptics.js` one pulse of the phone. `air.js` the drifting points of light.
- `wearable.js` copy of `../wearable.mjs`. Needs a native provider; none exists yet.
- `../android-app` wraps this folder as an Android app; the GitHub workflow "Resonance Cards Android" builds a test APK.
