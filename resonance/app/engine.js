// Pure session logic. No DOM, no timers, no reading of the body.
export const SYSTEMS = {
  nervous:         { organs: ['brain', 'spine'],           bed: 'rain', breath: [4, 0, 6] },
  digestive:       { organs: ['liver', 'digestion'],       bed: 'drum', breath: [4, 0, 4] },
  endocrine:       { organs: ['endocrine', 'metabolic'],   bed: 'wind', breath: [4, 4, 6] },
  circulatory:     { organs: ['heart'],                    bed: 'sea',  breath: [4, 0, 6] },
  musculoskeletal: { organs: ['bones', 'muscles'],         bed: 'drum', breath: [4, 0, 4] },
  immune:          { organs: ['immune'],                   bed: 'rain', breath: [4, 0, 6] },
  urinary:         { organs: ['kidneys'],                  bed: 'sea',  breath: [4, 0, 6] },
  respiratory:     { organs: ['lungs'],                    bed: 'wind', breath: [4, 0, 6] },
  reproductive:    { organs: ['reproductive'],             bed: 'sea',  breath: [4, 4, 6] },
  skin:            { organs: ['skin'],                     bed: 'rain', breath: [4, 0, 4] },
};
export const LAYERS = ['physical', 'etheric', 'astral', 'mental', 'i'];
export const COUNTS = [1, 3, 5];
export const LENGTHS = [5, 10, 20];
export const BEDS = ['rain', 'sea', 'wind', 'drum'];

export const clampIntensity = v => Math.min(9, Math.max(0, Math.round((Number(v) || 0) * 10) / 10));
export const band = v => (v < 4 ? 'still' : v < 7 ? 'present' : 'immersive');
export const pressAgain = v => clampIntensity(Math.floor(v) + 1);
export const tooIntense = v => clampIntensity(v - 2);

export const poolFor = (cards, system, organ) => cards.filter(c => c.s === system && (!organ || c.o === organ));

function shuffle(list, rng) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// A whole-system spread visits every organ of the system before it repeats one.
export function drawSpread(cards, { system, organ = null, count = 1, first = null }, rng = Math.random) {
  const pool = poolFor(cards, system, organ);
  if (!pool.length) throw Error('No cards for this choice');
  const organs = shuffle(organ ? [organ] : SYSTEMS[system].organs, rng);
  const piles = organs.map(o => shuffle(pool.filter(c => c.o === o && c.id !== first), rng));
  const out = first ? pool.filter(c => c.id === first) : [];
  let i = out.length ? (organs.indexOf(out[0].o) + 1) % organs.length : 0;
  while (out.length < Math.min(count, pool.length)) {
    const c = piles[i % piles.length].pop();
    if (c) out.push(c);
    i++;
  }
  return out;
}

// Session = arrive, one stretch per card, settle. Times in seconds.
export function makeTimeline(cardCount, minutes) {
  const total = minutes * 60, edge = Math.min(40, total * 0.1), mid = (total - edge * 2) / cardCount;
  const cues = [{ kind: 'arrive', card: 0, start: 0, end: edge }];
  for (let i = 0; i < cardCount; i++) cues.push({ kind: 'work', card: i, start: edge + mid * i, end: edge + mid * (i + 1) });
  cues.push({ kind: 'settle', card: cardCount - 1, start: total - edge, end: total });
  return { total, cues };
}
export const cueAt = (tl, t) => tl.cues.find(c => t < c.end) || null;

// Within a card the guidance moves: where, how this layer works, the breath.
export function guideAt(cue, t) {
  if (!cue) return null;
  if (cue.kind !== 'work') return cue.kind;
  const p = (t - cue.start) / (cue.end - cue.start);
  return p < 0.34 ? 'place' : p < 0.72 ? 'layer' : 'stay';
}

export function breathAt([inn, hold, out], t) {
  const len = inn + hold + out, x = ((t % len) + len) % len;
  const ease = k => 0.5 - Math.cos(Math.PI * k) / 2;
  if (x < inn) return { phase: 'in', amount: ease(x / inn) };
  if (x < inn + hold) return { phase: 'hold', amount: 1 };
  return { phase: 'out', amount: 1 - ease((x - inn - hold) / out) };
}

// Each organ has its own pulse for light and touch. These are design choices, not measured body frequencies.
// Kept far below three light changes a second, the limit for photosensitive viewers.
export const PULSE = {
  brain: { hz: .8, rgb: '168,182,255' }, spine: { hz: .7, rgb: '150,210,255' }, liver: { hz: .4, rgb: '170,214,120' }, digestion: { hz: .35, rgb: '244,190,84' },
  endocrine: { hz: .5, rgb: '255,168,120' }, metabolic: { hz: .45, rgb: '250,208,110' }, heart: { hz: 1, beat: 2, rgb: '255,112,98' }, bones: { hz: .3, rgb: '240,226,190' },
  muscles: { hz: .6, rgb: '232,132,92' }, immune: { hz: .55, rgb: '130,220,170' }, kidneys: { hz: .65, rgb: '96,190,214' }, lungs: { hz: .25, rgb: '176,222,244' },
  reproductive: { hz: .42, rgb: '246,150,176' }, skin: { hz: .9, rgb: '255,206,164' },
};
// The layer shapes the pulse: Physical is firm, Etheric flows, Astral ripples, Mental is clear and short, I is broad and steady.
const SHAPE = { physical: 1.8, etheric: 1, astral: 1.2, mental: 2, i: .7 };
export function pulseAt(organ, layer, t) {
  const { hz, beat = 1 } = PULSE[organ], x = ((t * hz) % 1 + 1) % 1;
  let v = .5 - Math.cos(2 * Math.PI * x) / 2;
  if (beat === 2) v = x < .8 ? (.5 - Math.cos(2 * Math.PI * x / .4) / 2) * (x < .4 ? 1 : .7) : 0;
  return v ** SHAPE[layer];
}
// On, off, on ... in milliseconds, and how strong (1 to 255) where the phone can do that.
// The Physical body leads the vibration; the others still give it half their strength.
export const touchLevel = levels => Math.max(levels.physical || 0, overall(levels) / 2);
export function touchPattern(organ, layer, intensity) {
  const k = intensity / 9, ms = Math.round((28 + 90 * k) * { physical: 1, etheric: 1.5, astral: .7, mental: .6, i: 1.9 }[layer]);
  const amp = Math.round((45 + 205 * k) * { physical: 1, etheric: .7, astral: .85, mental: .9, i: .8 }[layer]), two = PULSE[organ].beat === 2 || layer === 'astral';
  return { times: two ? [ms, 110, Math.round(ms * .7)] : [ms], amps: two ? [amp, 0, Math.round(amp * .7)] : [amp] };
}
// Stronger means shorter; deeper layers and slower organs get longer. The person can always choose otherwise.
export function suggest({ system, organ = null, layer, intensity, count }) {
  const hz = PULSE[organ || SYSTEMS[system].organs[0]].hz;
  const hold = Math.round((60 - 4 * intensity + 6 * LAYERS.indexOf(layer) + 16 * (1 - hz)) / 5) * 5, need = (count * hold * 2 + 80) / 60;
  return { hold, minutes: LENGTHS.reduce((a, b) => Math.abs(b - need) < Math.abs(a - need) ? b : a) };
}
export const fitHold = (hold, cardCount, minutes) => { const c = makeTimeline(cardCount, minutes).cues[1]; return Math.min(hold, Math.floor((c.end - c.start) * .85 / 5) * 5); };

// Five bodies, each with its own intensity. The strongest one leads: it shapes the pulse and the suggested time.
export const overall = levels => Math.max(...LAYERS.map(l => levels[l] || 0));
export const leadOf = (levels, chosen) => { const top = overall(levels); return !top || levels[chosen] === top ? chosen : LAYERS.find(l => levels[l] === top); };
export const activeOf = (levels, chosen) => { const a = LAYERS.filter(l => levels[l] > 0); return a.length ? a : [chosen]; };
export const easeAll = levels => Object.fromEntries(LAYERS.map(l => [l, tooIntense(levels[l] || 0)]));
export const noLevels = () => Object.fromEntries(LAYERS.map(l => [l, 0]));
// In the middle stretch of a card the guidance visits every body that is switched on, from Physical outwards.
export function bodyAt(cue, t, bodies) { const p = ((t - cue.start) / (cue.end - cue.start) - .34) / .38; return bodies[Math.min(bodies.length - 1, Math.max(0, Math.floor(p * bodies.length)))]; }
// Where a finger on the dial points: which circle, and how far round it. r is 0 at the centre and 1 at the rim.
export const RINGS = [.44, .56, .68, .8, .92];
export function dialAt(x, y) { const r = Math.hypot(x, y); if (r < .37 || r > 1.02) return null; const i = RINGS.reduce((a, v, k) => Math.abs(v - r) < Math.abs(RINGS[a] - r) ? k : a, 0); return { layer: LAYERS[i], value: clampIntensity(((Math.atan2(x, -y) / (2 * Math.PI) + 1) % 1) * 9) }; }

// Living light: three slow waves that never line up, like sun through leaves. All far slower than one a second.
export const drift = t => .5 + .22 * Math.sin(t * .41) + .17 * Math.sin(t * .97 + 1.3) + .11 * Math.sin(t * 1.73 + 2.1);
