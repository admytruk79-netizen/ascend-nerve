# Resonance Cards prototype build status
Upgraded index.html (single file, 108 cards embedded presentation data:
id/title/phrase/system/motif/sound/breath/artwork only).
Screens: onboarding about+disclaimer, portal diamond, ten hex systems
with counts, layer stepper, 1/3/5 composition, session glass dock
(intensity slider, WebAudio rain/sea/wind/low-drum demo, Pause, End,
Too intense), session end + journal note in localStorage, full deck
search/filter, settings (EN/UK/RU chrome, Glass/Reduced/Solid,
Auto/Day/Twilight/Night), wearable DEMO connect.
Presentation titles sanitised in UI copy only (Centre/Axis wording);
canonical cards.json unchanged. No organ names in index.html (grep).
Verified: node --check on extracted JS, all $() ids present, local
HTTP 200 for index and artwork, counts 23/19/13/11/10/9/8/7/5/3=108.
Not done: real sound recordings, native wearable adapter, final
elaborate artwork wiring per card, full separate UK/RU localisation
of card text, store build, GitHub push (Alexander approval gate).

## app.html — artwork-asset build (2026-12-28)
Full-document app using actual design artwork: cropped assets in
assets/ (portal diamond, daily-theme heroes, mountain panorama,
ten motif cards, tall system cards) derived from portal-chosen,
daily-themes, website-cues-v2, disclaimer-screen, session-end,
system-only-cards, artwork-final-2, ten-systems-sheet. Screens:
note/disclaimer, portal press-once/press-again, hex systems
(108), layers, 1/3/5, session glass dock + slider + sound demo +
Pause/Too intense/End, end + journal (localStorage), deck
search/filter, settings themes/glass/motion/sound/wearable demo.
Effects: backdrop blur, breathing ring, intensity glow/scale,
parallax drift, theme filters, crossfades, reduced motion.
No organ names presented. Not pushed; Alexander approval gate.
