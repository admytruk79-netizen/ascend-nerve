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
