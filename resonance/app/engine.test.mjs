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
test('every organ has its own pulse, far below the flicker limit', () => {
  const organs = Object.values(E.SYSTEMS).flatMap(s => s.organs); assert.deepEqual(Object.keys(E.PULSE).sort(), [...organs].sort()); assert.equal(new Set(organs.map(o => E.PULSE[o].hz)).size, 14);
  for (const o of organs) for (const l of E.LAYERS) { let peaks = 0, a = 0, b = 0; for (let t = 0; t < 20; t += 1 / 60) { const v = E.pulseAt(o, l, t); assert.ok(v >= 0 && v <= 1); if (b > a && b > v && b > .1) peaks++; a = b; b = v; } assert.ok(peaks / 20 <= 2.1, o + peaks / 20); }
});
test('touch: stronger is longer and firmer, and always ends before the next beat', () => {
  for (const o in E.PULSE) for (const l of E.LAYERS) { let p = 0; for (let i = 0; i <= 9; i++) { const { times, amps } = E.touchPattern(o, l, i), n = times.reduce((a, b) => a + b); assert.equal(times.length, amps.length); assert.ok(n >= p && n < 1000 / E.PULSE[o].hz); assert.ok(amps.every(a => a >= 0 && a <= 255)); p = n; } }
});
test('suggested length: stronger is shorter, and the hold always fits the card', () => {
  for (const s in E.SYSTEMS) for (const o of E.SYSTEMS[s].organs) for (const layer of E.LAYERS) for (const count of E.COUNTS) { let p = 999; for (let i = 0; i <= 9; i++) { const g = E.suggest({ system: s, organ: o, layer, intensity: i, count }); assert.ok(g.hold <= p && g.hold >= 20 && E.LENGTHS.includes(g.minutes)); p = g.hold; for (const m of E.LENGTHS) { const h = E.fitHold(g.hold, count, m); assert.ok(h >= 20 && h <= g.hold); } } }
});
test('five bodies: strongest leads, easing lowers all, guidance visits each one that is on', () => {
  const v = { physical: 2, etheric: 0, astral: 7, mental: 0, i: 3 };
  assert.equal(E.overall(v), 7); assert.equal(E.leadOf(v, 'physical'), 'astral'); assert.equal(E.leadOf(E.noLevels(), 'mental'), 'mental'); assert.deepEqual(E.activeOf(v, 'mental'), ['physical', 'astral', 'i']);
  assert.deepEqual(E.easeAll(v), { physical: 0, etheric: 0, astral: 5, mental: 0, i: 1 }); assert.equal(E.touchLevel(v), 3.5);
  const c = { start: 0, end: 100 }, seen = []; for (let t = 34; t < 72; t++) { const b = E.bodyAt(c, t, E.activeOf(v, 'i')); if (seen.at(-1) !== b) seen.push(b); } assert.deepEqual(seen, ['physical', 'astral', 'i']);
});
test('living light stays in range and is slow', () => { let p = E.drift(0), turns = 0, d = 0; for (let t = .05; t < 120; t += .05) { const v = E.drift(t); assert.ok(v >= 0 && v <= 1 && Math.abs(v - p) < .03); if (Math.sign(v - p) !== d) turns++; d = Math.sign(v - p); p = v; } assert.ok(turns / 2 / 120 < .5); });
test('dial: a finger finds the right circle and amount', () => {
  E.LAYERS.forEach((l, i) => { const r = E.RINGS[i]; assert.deepEqual(E.dialAt(r, 0), { layer: l, value: 2.3 }); assert.deepEqual(E.dialAt(0, r), { layer: l, value: 4.5 }); });
  assert.equal(E.dialAt(0, 0), null); assert.equal(E.dialAt(1, 1), null);
});
test('languages have the same parts, and no cure is promised', () => {
  const keys = (o, p = '') => Object.entries(o).flatMap(([k, v]) => v && typeof v === 'object' ? keys(v, p + k + '.') : [p + k]), e = keys(TEXT.en);
  for (const l of ['uk', 'ru']) assert.deepEqual(keys(TEXT[l]), e);
  for (const l in TEXT) { const { intro, ...rest } = TEXT[l]; assert.doesNotMatch(JSON.stringify(rest), /\b(cures?|heals?|treats?)\b|вилік|исцел|вылеч/i); assert.doesNotMatch(JSON.stringify(TEXT[l]), /healing|цілющ|зцілен|целительн/i); assert.match(intro[2][1], /not medical care|не є медичною|не является медицинской/); assert.match(intro[3][1], /pacemaker|кардіостимулятор|кардиостимулятор/); }
});
test('wearable contract matches the tested one', () => assert.equal(fs.readFileSync(new URL('wearable.js', here), 'utf8'), fs.readFileSync(new URL('../wearable.mjs', here), 'utf8')));

test('free version: limits hold, the first session is a gift, members are left alone', async () => {
  const { FREE, fitFree, bodyOpen, usesTaste } = await import('./plan.js');
  const p = () => ({ system: 'digestive', organ: 'liver', layer: 'i', levels: { physical: 2, etheric: 3, astral: 4, mental: 5, i: 9 }, count: 5, minutes: 20, first: 1, sub: 'compose' });
  assert.deepEqual(fitFree(p(), true, true), p());
  const f = fitFree(p(), false, true); assert.equal(f.system, null); assert.equal(f.organ, null); assert.equal(f.count, 1); assert.equal(f.minutes, 5); assert.equal(f.layer, 'physical'); assert.deepEqual(f.levels, { physical: 2, etheric: 3, astral: 0, mental: 0, i: 0 });
  assert.equal(fitFree({ ...p(), system: 'circulatory' }, false, false).levels.i, 9);
  assert.ok(bodyOpen(false, false, 'i') && !bodyOpen(false, true, 'i') && bodyOpen(true, true, 'i'));
  const u = o => usesTaste({ member: false, tasted: true, done: false, spent: 10, ...o }); assert.ok(!u({}) && u({ done: true }) && u({ spent: 60 }) && !u({ done: true, tasted: false }) && !u({ done: true, member: true }));
  for (const s of FREE.systems) assert.ok(E.SYSTEMS[s]);
});

const phase = (price, billingPeriod, paymentMode = 'PayAsYouGo') => ({ price: '$' + price, priceMicros: price * 1e6, billingPeriod, paymentMode, billingCycles: paymentMode === 'FreeTrial' ? 1 : 0 });
test('membership plans: prices and trials come from Google Play, unknown offers are skipped', async () => {
  const { plansFrom } = await import('./membership.js'), m = { pricingPhases: [phase(5, 'P1M')] }, y = { pricingPhases: [phase(40, 'P1Y')] }, t = { pricingPhases: [phase(0, 'P1W', 'FreeTrial'), phase(40, 'P1Y')] };
  assert.deepEqual(plansFrom([y, m, t]).map(p => [p.key, p.price, p.trial]), [['month', '$5', 0], ['year', '$40', 7]]);
  assert.deepEqual(plansFrom([{ pricingPhases: [phase(1, 'P1M'), phase(5, 'P1M')] }, { pricingPhases: [phase(5, 'P3M')] }, {}, null]), []); assert.deepEqual(plansFrom(), []);
});
function fakePlay({ has = false, order = () => undefined, restore = () => undefined } = {}) {
  const h = {}, when = { productUpdated: f => (h.p = f, when), approved: f => (h.a = f, when), verified: f => (h.v = f, when) }, s = { has, finished: 0 };
  s.pay = () => { s.has = true; h.a({ verify: () => h.v({ finish: () => s.finished++ }) }); };
  s.cdv = { Platform: { GOOGLE_PLAY: 'g' }, ProductType: { PAID_SUBSCRIPTION: 'sub' }, ErrorCode: { PAYMENT_CANCELLED: 7 }, store: { register() {}, when: () => when, error() {}, initialize: async () => [], owned: () => s.has, restorePurchases: async () => restore(s), get: () => ({ offers: [{ pricingPhases: [phase(5, 'P1M')], order: async () => order(s) }] }) } };
  return s;
}
test('membership: buying, cancelling, waiting, losing it, and staying a member offline', async () => {
  const { createMembership } = await import('./membership.js'); let kept = false; const mk = (f, load = () => kept) => createMembership({ get: () => f.cdv, load, save: v => kept = v });
  let f = fakePlay({ order: s => s.pay() }), m = mk(f); await m.start(); assert.equal(m.owned, false); assert.equal(await m.buy('month'), 'member'); assert.ok(m.owned && kept && f.finished === 1);
  f = fakePlay({ restore: () => ({ isError: true, code: 1, message: 'offline' }) }); m = mk(f); await m.start(); assert.equal(m.owned, true, 'offline keeps membership');
  f = fakePlay(); m = mk(f); await m.start(); assert.equal(m.owned, false, 'an ended membership closes'); assert.equal(kept, false);
  f = fakePlay({ order: () => ({ isError: true, code: 7 }) }); m = mk(f); await m.start(); assert.equal(await m.buy('month'), 'cancelled');
  f = fakePlay({ order: () => ({ isError: true, code: 3 }) }); m = mk(f); await m.start(); await assert.rejects(m.buy('month')); await assert.rejects(m.buy('year'));
  f = fakePlay(); m = mk(f); await m.start(); assert.equal(await m.buy('month'), 'waiting'); f.pay(); assert.equal(m.owned, true);
  m = createMembership({ get: () => undefined }); assert.equal(await m.start(), false); assert.equal(m.available, false); await assert.rejects(m.restore());
});
