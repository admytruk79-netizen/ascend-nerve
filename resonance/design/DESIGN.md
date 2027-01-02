# Resonance Cards — complete design direction

Name: **Resonance Cards**. Not “healing”: resonance describes the
mechanism, it does not promise an outcome. Symbolic correspondence
only; no medical effect is claimed anywhere in the interface.

## The hierarchy — system, organs, cards

The deck is not a flat list of 108. It is three levels deep, and the
user can work at any level:

1. **System as a whole** — one press on the diamond, choose one of ten
   bodily systems. A whole-system session draws its cards across all
   organs of that system, so the composition itself represents the
   system, not one part of it.
2. **Organ within the system** — opening a system reveals the organs
   that comprise it, each with its own card count. Choosing an organ
   narrows the deck to that organ's cards.
3. **Individual card** — any single card can be opened, read, and used
   alone.

| System | Motif | Cards | Organs inside |
|---|---|---:|---|
| Nervous | bezkonechnyk, endless line | 23 | brain 14 · spine 9 |
| Digestive | sown field rhombus | 19 | liver 11 · digestion 8 |
| Endocrine | ruzha sun | 13 | endocrine 7 · metabolic 6 |
| Circulatory | kalyna berries | 11 | heart 11 |
| Musculoskeletal | oak leaf | 10 | bones 5 · muscles 5 |
| Immune | protection diamond | 9 | immune 9 |
| Urinary | wave water line | 8 | kidneys 8 |
| Respiratory | mirrored birds | 7 | lungs 7 |
| Reproductive | Petrykivka flower | 5 | reproductive 5 |
| Skin | rushnyk border band | 3 | skin 3 |

Total **108 artworks**, generated as vector SVG (`artworks/001.svg` …
`108.svg`) so they stay sharp on every screen, plus 12 reserved
Master slots (109–120) awaiting approved artwork. Each card carries
its system motif, title, phrase, plain-language system/organ label,
sound bed and breath count in `cards.json`.

Session compositions: **1 card** (single focus), **3 cards** (organ,
support, integration), **5 cards** (whole-system arc). In whole-system
mode the engine must not draw all cards from one organ — it spreads
across organs first, then fills. That is the design answer to “work
with the system as a whole”: the spread is the system.

## Levashov interaction, made legible

- **Press once** — choose system/organ.
- **Press again** — intensity steps up by one.
- **Slider** — fine fractional control, always visible, always synced
  with the press count.
- Long-press or End resets. Stop / too-intense is always on screen.
- The engine never raises intensity by itself. Feedback can only lower
  or hold.
- Haptic confirmation on press (single pulse = chosen, double pulse =
  intensity), because the device idea is tactile.

## Nielsen heuristics — audit of the prototype, and fixes

1. **Visibility of system status.** Prototype: intensity number only.
   Fix: a persistent step line — “Step 1 of 3 · Choose a bodily
   system” — and the chosen system/organ/count always named.
2. **Match with the real world.** “Key”, “Master”, “composition” are
   insider words. Fix: plain labels first (Nervous · brain · 23
   cards), poetic title second. Ukrainian motif names kept, with a
   one-line meaning, never unexplained.
3. **User control and freedom.** Fix: End, Pause, reset intensity,
   disconnect wearable, silence — all one tap, none buried.
4. **Consistency.** One motif per system everywhere: chooser, card,
   session, wearable summary, notifications. Same diamond button.
5. **Error prevention.** No accidental intensity jumps: press-again
   steps by one, slider is fractional, maximum is capped, reduced
   motion honoured from the OS setting.
6. **Recognition over recall.** System chips show counts; organ chips
   show counts; the deck title repeats the current selection. The
   user never has to remember where they are.
7. **Flexibility.** Three depths (system / organ / card), three
   composition sizes, press or slider, sound or silence, wearable or
   none. Expert path and first-time path are the same screen.
8. **Aesthetic and minimalist design.** One motif, one title, one
   phrase per card. Glass surfaces only where a control floats over
   artwork. Nothing decorative competes with the card.
9. **Help users recognise and recover.** “Artwork unavailable”,
   “Permission not granted”, “Select at least one read permission” —
   plain sentences with the next action, already in the prototype;
   keep that voice everywhere.
10. **Help and documentation.** One short “How Resonance works”
    sheet: press once, press again, slider, what intensity means
    (presentation only), what the wearable does and does not do.

## What is missing — build list

1. **Native wearable adapter** (the contract exists; the bridge does
   not): Health Connect on Android, HealthKit on iOS. Read-only,
   opt-in per metric (heart rate, HRV, sleep), explicit Connect tap,
   records shown with timestamps, never displayed as “live” unless
   the native source truly streams, disconnect clears memory, OS
   revocation explained. Wearable data must never drive intensity or
   card selection — it is context for the user, not a dose control.
   Optional later: watch complication / tile showing current system
   motif and a single press to start/stop, mirroring the wristwatch
   idea; haptic breath pacing on the wrist.
2. **Sound engine.** ASCEND Keys experience says natural sound works:
   rain, sea, wind, low drum — no piano, no violin. One bed per
   system (see cards.json), crossfaded between cards, volume tied to
   intensity only if the user enables it, silence always one tap,
   respect the phone's silent mode, background-audio and lock-screen
   controls, downloadable packs for offline. Recordings must be
   verified/licensed; do not fake missing media.
3. **Artwork import.** The 108 vector artworks here are the complete
   design set; production still needs the original Journey artwork
   paths verified in the ascend-nerve branch and the 12 Master cards
   approved before they become selectable.
4. **Onboarding.** Three screens maximum: what Resonance is, press
   logic, optional wearable. Skippable, replayable from Settings.
5. **Session history and journal**, on-device first, exportable.
6. **Accessibility pass**: screen-reader labels on every card and
   control, dynamic type to 200%, contrast check on gold-on-charcoal,
   reduced motion, reduced transparency alternative to glass.
7. **Localisation** EN / UK / RU, matching ASCEND Keys, with motif
   names checked against Ukrainian usage.
8. **Billing/access tiers** decided before store submission; nothing
   in the interface may imply a health outcome at any tier.

## Responsive and current design parameters

- Layout adapts by width, not by device name: compact (<600dp) single
  column, 2-card grid, bottom navigation; medium (600–839dp) 4-card
  grid, navigation rail; expanded (840dp+) 6-card grid, side panel
  for controls, session artwork and controls side by side. Foldables:
  hinge-aware split in tabletop/book posture.
- Touch targets minimum 48×48dp, 8dp spacing; primary diamond button
  large and thumb-reachable in the lower half on phones.
- Safe areas respected (notch, gesture bar); edge-to-edge artwork
  with controls on glass above it.
- Type scale in relative units; editorial serif for titles, system
  sans for controls; line length capped for phrases.
- Colour: charcoal, antique gold, kalyna red as accent only,
  restrained teal; dark, twilight and daylight tints; never colour
  alone to signal selection (underline + label + pressed state).
- Motion: slow crossfades, one breathing rhythm, no flashing;
  reduced-motion setting removes drift and parallax entirely.
- Performance: vector artwork, lazy-loaded grid, offline-first deck,
  session works with no account and no network.

## Files

- `artworks/` — 108 SVG card artworks.
- `cards.json` — complete deck data: system, organ, motif, sound bed,
  breath, plain label.
- `index.html` — responsive interactive preview: system → organ →
  cards, press logic, intensity slider, natural-sound demo, wearable
  connect flow (demo state; native adapter still to build).

## No organ imagery
Never show literal anatomical organ images. The system is represented
by its Ukrainian motif, the organ by its plain name and card count.
Symbol, not anatomy: calmer, more beautiful, and it makes no medical
claim by implication.

## Glassmorphism and intensity system
Glass only where a control floats over artwork: diamond button,
transport, intensity dock, system/organ chips over the home art.
Frosted backdrop blur, soft edge highlight, layered gradient; never
glass behind body text, and a reduced-transparency solid alternative.

Intensity 0–9 is presentation, in three bands:
- 0–3 Still: artwork contained, faint ambient glow, sound at low
  volume or silence, no motion beyond a slow crossfade.
- 4–6 Present: artwork fills more of the screen, light drift begins,
  sound bed full, breath pacing ring appears, haptic pulse per breath
  if enabled.
- 7–9 Immersive: near-full-screen artwork, stronger illumination,
  motif slowly illuminates along its lines, sound widest, transport
  glass fades to minimal. Never flashing, never strobing, luminance
  change capped; stop and too-intense remain visible at every level.
Press-again steps one level; slider is fractional between levels;
sound volume follows intensity only with explicit user opt-in.

## Organ layers — Steiner and Levashov reading
Each of the 14 organs also has five layer cards (70 total):
Physical (structure), Etheric (life and rhythm), Astral (feeling and
movement), Mental (form and clarity), I (integration and direction) —
Steiner's fourfold human being with the mental/form layer named
separately, compatible with Levashov's layered bodies and with the
Akharata programme's higher bodies. In the interface the layer is a
simple stepper on the organ screen: same organ, same motif, rings
added as the layer rises. Symbolic structure only; no anatomical
image and no medical claim. Files in organ-layers/, data in
organ-layers.json.

## Transparency, from ASCEND Keys experience
Reuse what already works in ASCEND Keys: near-black charcoal, antique
gold, restrained teal, frosted surfaces over artwork, day/twilight/
night tints, editorial serif display with functional sans, existing
circular/diamond geometry. Transparency is layered: artwork 100%,
ambient glow low opacity, glass controls frosted with edge highlight,
text always on solid or near-solid surface. Three transparency
settings: Glass, Reduced, Solid. Tier light signatures may carry over
only if tiers exist; never let transparency reduce contrast below
WCAG AA for text or controls.

## Symbol richness
Symbols must carry the richness of Ukrainian design: layered petals,
berries, leaves, birds, wheat, stepped borders, embroidery texture.
Elaborate at card size, simplified only at icon size so small
renderings stay legible. Rich floral presentation is the standard.

## Portal home
No Wind Down in Resonance Cards. Portal rows: Explore Systems,
Resonance Cards, Settings.

## Legal presentation rule
No organ presentation, no anatomical imagery, no diagnosis, treatment
or outcome language anywhere: store listing, onboarding, cards,
notifications. Symbolic correspondence only, with a plain disclaimer.
Languages ship as separate complete localisations (EN, UK, RU), each
reviewed on its own, never machine-mixed.

## Website design cues carried into the app
Same language as hidden-laws.com: hexagonal pattern tiles designed
for the hex edge to edge (ten systems as hexes), embroidered
Carpathians background blurred behind glass, emerald and dark-blue
scheme with antique gold, daytime/twilight/nighttime themes, glass
cards floating over depth, artwork uncropped, title and enter only
on entry tiles.

## Correction 2026-12-26
No organ names on card containers or in presentation. System and
layer only. Organ correspondence stays internal data, never shown.

## Consistency rule (Alexander, 2026-12-28)
Design images are source of truth. App must use actual artwork
assets and same embroidered language on every screen — mountains,
glass, hex tiles, tall cards, motifs, themes. No CSS imitation,
no plain code screens, no quality drop between design and build.

## Organs are selectable (Alexander, 2027-01-01)
Replaces the 2026-12-26 correction. The user chooses where to work (a
whole system or one organ), which Steiner layer, and how strongly. The
session then works on that place. Organ names are shown. Still no
anatomical images and no promise to diagnose, treat or cure.
Card artwork: the 108 painterly cards supplied on 2027-01-01.

## Press and hold (Alexander, 2027-01-01)
Replaces "long-press resets". The principle taken from the watch: a press
chooses, more presses strengthen, and a press that is kept does the work.
- Keep holding a system: the session begins with the finger already at work.
- In a session, press and hold the card. The border lights stitch by stitch
  until the suggested hold is complete. Lifting the finger keeps the place.
- Hands free does the same without the finger, for a phone laid on the body.
- Light and vibration beat together at the organ's own rate (`PULSE` in
  engine.js, 0.25 to 1 a second). These rates are our design choice. No
  published frequencies for the watch were found. Never near 3 flashes a
  second (photosensitive epilepsy limit).
- The layer shapes the beat and how far the light reaches. Intensity sets
  brightness, and the length and strength of the vibration.
- Suggested time: stronger is shorter; deeper layers and slower organs longer.
- Intensity goes down with the minus key, the slider or Too intense.
Look: the glass diamonds, clear scenes, drifting shards, gold running line
and passing light follow ASCEND Keys.

## The dial of five bodies (Alexander, 2027-01-02)
Time sits in the middle. Five circles round it, Physical innermost, I
outermost, each filled to its own intensity. This replaces choosing one
layer with one intensity. Each body moves one thing in the session:
Physical vibration, Etheric breath, Astral colour, Mental brightness, I
the reach of the light. The strongest body shapes the pulse and the
suggested time; guidance visits every body that is on. Too intense eases
all five. Ring colours are embroidery thread colours, always with names.

## Something tangible: music and living light (Alexander, 2027-01-02)
Light and music do not do the work; they answer the hand. Piano rises while
the card is held and waits where it stopped. Warm light drifts slowly and
gathers as the border fills; a completed hold ends in one slow golden
swell. Never a flash. Less movement or Pulsing light off keeps it steady.

## Read me first is a gate (Alexander, 2027-01-02)
No screen opens until the person has ticked that they read it and pressed
Yes, I agree. It replaces the skippable introduction. Language comes first,
so nobody agrees to a text they cannot read. The date stays on the device.

## The ten numbers (Alexander, 2027-01-02)
Every system carries a number, as on the calculator watch in Levashov's The
Mirror of My Soul, vol. 1, ch. 17: a digit chooses, the same digit again
strengthens, zero switches everything off. This must be stated in the app:
on the read-me page, beside the numbers, and in Settings with the source.

## The house style (Alexander's boards, 2027-01-02)
One landscape stands behind every screen, and moving between screens moves
along it. Emerald and navy glass, antique gold hairlines, notched plates,
serif names, small gold capitals for steps, a line with one small diamond.
The embroidery is Alexander's own: star or sun in the middle of the home
screen, flowers from the corners, half medallions in the gaps of the
honeycomb. It never sits behind text. No anatomy drawings. The heading of
step one is "З чим ти хочеш працювати?".

## A well-being modality (Alexander, 2027-01-02)
The app calls itself a well-being modality. The word healing is not used for it, in any
language. Ukrainian and Russian say "метод для доброго самопочуття" and "метод для хорошего
самочувствия", because "модальність" and
"модальность" belong to logic and music and would not be understood.

## Free and membership (Alexander, 2027-01-02)
Free is small: three systems, one card, five minutes. The five bodies are not
free, except in the first session, which is a gift with all five. After it,
Physical and Etheric stay free (our choice of two: vibration and breath).
Membership is offered once, after the first finished session, never straight
after the agreement. Safety and accessibility are never behind it, and the
offer never says that paying makes the practice stronger.

## Paying through Google Play (Alexander, 2027-01-02)
One subscription, `resonance_membership`, monthly or yearly. The price lives
in Play Console and nowhere in the code. The page states the price, that it
renews, and how to cancel, and "Not now" stays as easy to find as buying.
An offline phone keeps its membership; only a clear answer from Google Play
ends it, and never in the middle of a session.

## Sans serif and depth of field (Alexander, 2027-01-02)
Titles are in Commissioner, a sans serif whose Ukrainian letters are easy to tell
apart: Jost was tried first and "Кола" read as "Копа". This replaces the editorial serif named earlier in this file. Inter
stays for reading.

Three distances, as through a lens: the landscape far away, embroidery and glass
in the middle, the page in focus. At home the view is sharp. On other screens it
softens, most of all in a session. An open window puts the page behind it out of
focus. The softness is baked into small pictures rather than calculated on the phone.
A few large soft points of light float close to the eye. Text, icons, the
card and anything to press are never blurred.

Buttons are smooth capsules and plates have plain rounded corners. The notched
corners and the diamond-shaped plus and minus are gone: Alexander did not like
them. "Hold 1:00" became "1:00 each card", because nobody could tell what to hold.
