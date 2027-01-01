import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { CARDS } from './cards.js'; import { TEXT } from './text.js'; import * as E from './engine.js';
const here = new URL('.', import.meta.url);
test('108 cards, each with artwork and three languages', () => {
  assert.equal(CARDS.length, 108);
  for (const c of CARDS) { assert.ok(E.SYSTEMS[c.s].organs.includes(c.o)); for (const l of ['en', 'uk', 'ru']) assert.ok(c.t[l] && c.p[l], `${c.id} ${l}`); for (const d of ['cards', 'thumbs']) assert.ok(fs.existsSync(new URL(`art/${d}/${String(c.id).padStart(3, '0')}.webp`, here))); }
});
test('spread: right size, no repeats, every organ of a whole system', () => {
  for (const s in E.SYSTEMS) for (const count of E.COUNTS) for (let n = 0; n < 40; n++) {
    const d = E.drawSpread(CARDS, { system: s, count }), pool = E.poolFor(CARDS, s).length;
    assert.equal(d.length, Math.min(count, pool)); assert.equal(new Set(d).size, d.length);
    assert.ok(new Set(d.map(c => c.o)).size === Math.min(E.SYSTEMS[s].organs.length, d.length));
  }
});
test('an organ session stays with that organ; a chosen card comes first', () => {
  for (const c of CARDS) { const d = E.drawSpread(CARDS, { system: c.s, organ: c.o, count: 5, first: c.id }); assert.equal(d[0], c); assert.ok(d.every(x => x.o === c.o)); assert.equal(new Set(d).size, d.length); }
});
test('intensity: steps of one, capped, only eases down on request', () => {
  let v = 0; for (let i = 0; i < 12; i++) v = E.pressAgain(v); assert.equal(v, 9); assert.equal(E.pressAgain(3.4), 4); assert.equal(E.tooIntense(1), 0); assert.equal(E.tooIntense(8), 6);
  assert.deepEqual([0, 3.9, 4, 6.9, 7, 9].map(E.band), ['still', 'still', 'present', 'present', 'immersive', 'immersive']);
});
test('timeline covers the whole length without gaps', () => {
  for (const n of [1, 2, 3, 5]) for (const m of E.LENGTHS) { const t = E.makeTimeline(n, m); assert.equal(t.cues.length, n + 2); t.cues.forEach((c, i) => assert.ok(Math.abs(c.start - (i ? t.cues[i - 1].end : 0)) < 1e-6)); assert.ok(Math.abs(t.cues.at(-1).end - m * 60) < 1e-6); assert.equal(E.cueAt(t, m * 60), null); }
});
test('breath is smooth: no flashing', () => {
  for (const s of Object.values(E.SYSTEMS)) { let p = E.breathAt(s.breath, 0).amount; for (let t = 1 / 30; t < 40; t += 1 / 30) { const a = E.breathAt(s.breath, t).amount; assert.ok(Math.abs(a - p) < 0.04); p = a; } }
});
test('languages have the same parts, and no cure is promised', () => {
  const keys = (o, p = '') => Object.entries(o).flatMap(([k, v]) => v && typeof v === 'object' ? keys(v, p + k + '.') : [p + k]), e = keys(TEXT.en);
  for (const l of ['uk', 'ru']) assert.deepEqual(keys(TEXT[l]), e);
  for (const l in TEXT) { const { intro, ...rest } = TEXT[l]; assert.doesNotMatch(JSON.stringify(rest), /\b(cures?|heals?|treats?)\b|вилік|исцел|вылеч/i); assert.match(intro[2][1], /not medical care|не є медичною|не является медицинской/); }
});
test('wearable contract matches the tested one', () => assert.equal(fs.readFileSync(new URL('wearable.js', here), 'utf8'), fs.readFileSync(new URL('../wearable.mjs', here), 'utf8')));
