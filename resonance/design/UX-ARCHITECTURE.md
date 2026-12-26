# Resonance Cards — UX walkthrough and architecture

## Walkthrough (first use, under one minute)
1. Portal home: glass diamond, “Press once — choose system”.
   Rows: Explore Systems · Resonance Cards · Settings. No Wind Down.
2. Press diamond or Explore Systems: ten systems with motif and card
   count. Step line: “Step 1 of 3 · Choose a bodily system”.
3. Choose system: organs inside it with counts, plus Whole system.
   Step line names the choice. Back always returns one level.
4. Choose organ: five layer stepper Physical → Etheric → Astral →
   Mental → I. Same motif, rings rise with layer.
5. Choose composition 1 / 3 / 5 cards. Whole-system draws spread
   across organs first.
6. Session: artwork, glass dock, intensity slider, sound bed,
   breath ring, Pause / End / Too intense always visible.
   Press diamond again = intensity +1. Slider = fine control.
7. End: quiet summary, journal note optional, return to portal.
Settings: wearable connect (read-only), transparency Glass/Reduced/
Solid, reduced motion, sound on/off, language EN/UK/RU, about.

## Information architecture
Portal
├─ Explore Systems
│  └─ System (10) → Organ (14) → Layer (5) → Cards (108 + 70 layer)
├─ Resonance Cards (full deck, search, filter by system/organ)
├─ Session (1/3/5 composition, intensity, sound, breath)
└─ Settings (wearable, transparency, motion, sound, language)

## Technical architecture
- Deck data: cards.json (108), organ-layers.json (70), registry.
- Engine: core-v2 planner/timeline/playback, symbolic mapping only,
  intensity presentation only, never auto-increases.
- UI: glassmorphism over artwork, responsive width breakpoints,
  48dp targets, safe areas, dynamic type, reduced motion/transparency.
- Sound: natural beds rain/sea/wind/low drum per system, crossfade,
  background audio, offline packs, silence one tap.
- Wearable: native Health Connect / HealthKit adapter behind the
  existing read-only contract; data never controls intensity or
  selection; watch press-to-start and haptic breath later.
- Storage: on-device first, no account required, exportable journal.
- Safety: no health claims, no organ imagery, no flashing, stop and
  too-intense always reachable, symbolic correspondence labelled.
