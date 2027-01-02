import { CARDS } from './cards.js';
import { TEXT, LANGS } from './text.js';
import { SYSTEMS, LAYERS, COUNTS, LENGTHS, BEDS, clampIntensity, band, pressAgain, poolFor, drawSpread, makeTimeline, cueAt, guideAt, breathAt, PULSE, pulseAt, drift, touchPattern, suggest, fitHold, overall, leadOf, activeOf, easeAll, noLevels, bodyAt, dialAt, RINGS, touchLevel } from './engine.js';
import { canTouch, touch, touchOff } from './haptics.js';
import { createMusic } from './music.js';
import { mark, star, line, halo, HOW } from './marks.js';
import { createAir } from './air.js';
import { createSound } from './sound.js';
import { drawBorder, depth } from './stitch.js';
import { TESTING, FREE, allows, bodyOpen, usesTaste, fitFree } from './plan.js';
import { createMembership } from './membership.js';
import { createWearableCore, wearableMetrics } from './wearable.js';

const $ = s => document.querySelector(s), main = $('#main'), root = document.documentElement, sheet = $('#sheet');
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('rc-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('rc-' + k, JSON.stringify(v)); return true; } catch { return false; } } };
const guess = { uk: 'uk', ru: 'ru' }[(navigator.language || '').slice(0, 2)] || 'en';
const set = { lang: guess, theme: 'auto', glass: 'glass', volume: 0.5, follow: false, motion: false, touch: true, pulse: true, music: 'bach', member: false, agreed: null, ...store.get('settings', {}) };
if (!TEXT[set.lang]) set.lang = 'en';
const pick = { system: null, organ: null, layer: 'physical', levels: noLevels(), count: 3, minutes: null, get intensity() { return overall(this.levels); }, sub: 'where', first: null };
let screen = '', T = TEXT[set.lang], ses = null, deckQ = '', deckS = null, wear = null, draft = null;
const sound = createSound(), music = createMusic(), wearable = createWearableCore({ provider: globalThis.ResonanceWearableProvider || null });
const play = createMembership({ load: () => store.get('member', false), save: v => store.set('member', v), changed: memberChanged });
// The test switch works only in test builds. In the store version Google Play alone decides.
const member = () => play.owned || TESTING && set.member === true, taste = () => store.get('taste', false), body = l => bodyOpen(member(), taste(), l), may = (kind, v) => allows(member(), kind, v);
const calm = () => set.motion || matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const art = (id, d = 'cards') => `art/${d}/${String(id).padStart(3, '0')}.webp`;
const say = s => { $('#live').textContent = ''; setTimeout(() => $('#live').textContent = s, 30); };
const buzz = p => { try { navigator.vibrate?.(p); } catch {} };
const num = v => set.lang === 'en' ? String(v) : String(v).replace('.', ',');
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const level = v => `${num(v)} · ${T.bands[band(v)]}`;
const cur = () => screen === 'session' ? ses : pick;
const sugg = (o, count) => suggest({ system: o.system, organ: o.organ, layer: leadOf(o.levels, o.layer), intensity: overall(o.levels), count });
const bodies = o => { const v = o.levels || { [o.layer]: o.intensity }, on = LAYERS.filter(l => v[l] > 0); return on.length ? on.map(l => `${T.lay[l][0]} ${num(v[l])}`).join(', ') : T.lay[o.layer][0] + ' 0'; };
// Ten systems, ten numbers, like the digits on the watch. Zero belongs to none of them: it switches everything off.
const numOf = s => Object.keys(SYSTEMS).indexOf(s) + 1;
const place = (s, o) => o ? T.org[o][0] : T.sys[s][0];
const I = { pause: 'M9 5v14M15 5v14', play: 'M8 5l11 7-11 7z', back: 'M15 5l-7 7 7 7', fwd: 'M9 5l7 7-7 7', portal: 'M12 3l8 9-8 9-8-9z', systems: 'M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9z', deck: 'M8 4h11v14H8zM5 7v14h11', journal: 'M6 4h12v16H6zM9 9h6M9 13h6', settings: 'M4 7h10M18 7h2M4 17h2M10 17h10M14 5v4M8 15v4', sound: 'M5 10v4h3l4 4V6L8 10zM16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11', mute: 'M5 10v4h3l4 4V6L8 10zM16 10l5 5M21 10l-5 5', del: 'M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13' };
const svg = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`;
const icon = (n, act, label, cls = '') => `<button class="icon ${cls}" data-a="${act}" aria-label="${esc(label)}">${svg(n)}</button>`;

function look() {
  const h = new Date().getHours(), th = set.theme === 'auto' ? (h >= 7 && h < 17 ? 'day' : h >= 17 && h < 21 ? 'twilight' : 'night') : set.theme;
  root.dataset.theme = th; root.dataset.glass = set.glass; root.lang = set.lang; root.classList.toggle('calm', calm());
  const sc = $('#scene').style; sc.backgroundImage = `url(art/view-${th}.webp)`; sc.setProperty('--soft-view', `url(art/view-${th}-soft.webp)`); root.style.setProperty('--pan', { intro: .5, portal: .5, systems: .28, deck: .72, journal: .9, settings: .1, session: .36, end: .6 }[screen] ?? .5); document.title = T.name;
  $('meta[name=theme-color]').content = { day: '#efe3c8', twilight: '#16130f', night: '#0a1822' }[th];
}
const keep = () => store.set('settings', set);
// The bar stays and one drop of glass flows between its buttons.
function nav() {
  const n = $('#nav'); n.className = 'glass';
  if (n.dataset.lang !== set.lang) { n.dataset.lang = set.lang; n.innerHTML = '<i class="drop"></i>' + ['portal', 'systems', 'deck', 'journal', 'settings'].map(k => `<button data-go="${k}">${svg(k)}<span>${T.nav[k]}</span></button>`).join(''); }
  n.querySelectorAll('button').forEach(b => b.dataset.go === screen ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')); flow();
}
function flow() { const b = $('#nav [aria-current]'), d = $('.drop'); if (b && d && b.offsetWidth) Object.assign(d.style, { left: b.offsetLeft + 'px', top: b.offsetTop + 'px', width: b.offsetWidth + 'px', height: b.offsetHeight + 'px' }); }
addEventListener('resize', flow); document.fonts?.ready.then(flow);
// Light on the glass: finger, tilt and scroll move it. Nothing runs while all three are still.
let gx = 28, gy = 12, lit = 0;
function shine(x, y) { if (calm() || set.glass === 'solid' || Math.abs(x - gx) + Math.abs(y - gy) < 3) return; gx = x; gy = y; if (!lit) lit = requestAnimationFrame(() => { lit = 0; root.style.setProperty('--gx', gx.toFixed(0) + '%'); root.style.setProperty('--gy', gy.toFixed(0) + '%'); }); }
addEventListener('pointermove', e => shine(e.clientX / innerWidth * 100, e.clientY / innerHeight * 100), { passive: true });
addEventListener('scroll', () => shine(28 + 44 * ((scrollY / 700) % 1), gy), { passive: true });
addEventListener('deviceorientation', e => { if (e.gamma != null) shine(Math.max(0, Math.min(100, 50 + e.gamma * 1.4)), Math.max(0, Math.min(100, (e.beta - 10) * 1.1))); });
addEventListener('pointerdown', e => { if (calm() || screen === 'session' || !e.target.closest?.('button,label')) return; const w = document.createElement('i'); w.className = 'wave'; w.style.left = e.clientX + 'px'; w.style.top = e.clientY + 'px'; w.onanimationend = () => w.remove(); (sheet.open ? sheet : document.body).append(w); }, { passive: true });
// Raise TERMS when the read-me or the disclaimer changes in meaning. Everyone is then asked to agree again.
const TERMS = 2, agreed = () => set.agreed?.v === TERMS;
const readme = () => T.intro.map(([h, p], i) => `<h2>${h}</h2>${i > 1 && i < 4 ? `<ul>${p.split('. ').map(x => `<li>${x.replace(/\.$/, '')}.</li>`).join('')}</ul>` : `<p>${p}</p>`}`).join('');
function go(name, push = true) {
  if (!agreed()) { name = 'intro'; push = false; }
  if (screen === 'session' && name !== 'session' && name !== 'end') closeSession();
  const way = ['portal', 'systems', 'deck', 'journal', 'settings'], a = way.indexOf(screen), b = way.indexOf(name); main.style.setProperty('--from', a < 0 || b < 0 || a === b ? '0px' : b > a ? '34px' : '-34px');
  screen = name; document.body.dataset.screen = name; if (sheet.open) sheet.close();
  if (push) history.pushState({ s: name, sub: pick.sub }, '', '');
  render(); if (!calm()) { main.classList.remove('arrive'); void main.offsetWidth; main.classList.add('arrive'); } scrollTo(0, 0); main.focus({ preventScroll: true });
}
addEventListener('popstate', e => { const s = e.state?.s || 'portal'; pick.sub = e.state?.sub || 'where'; go(['session', 'end', 'intro'].includes(s) ? 'portal' : s, false); });
const render = () => { if (screen === 'systems') fitFree(pick, member(), taste()); look(); nav(); main.innerHTML = VIEW[screen](); AFTER[screen]?.(); setK(); };
const setK = () => { const o = cur() || pick; root.style.setProperty('--k', overall(o.levels) / 9); LAYERS.forEach((l, i) => root.style.setProperty('--l' + (i + 1), (o.levels[l] / 9).toFixed(3))); };

/* The dial: time in the middle, one circle for each body, filled as far as its intensity. Physical is innermost, I is outermost. */
function dial(big, mid) {
  const o = cur(), c = 2 * Math.PI;
  return `<svg class="dial ${big ? 'big' : ''}" viewBox="-100 -100 200 200" role="img" aria-label="${bodies(o)}"><circle class="face" r="37"/>${LAYERS.map((l, i) => { const r = RINGS[i] * 100; return `<g class="ring r${i + 1} ${l === o.layer ? 'sel' : ''} ${body(l) ? '' : 'shut'}" data-ring="${l}"><circle class="track" r="${r}"/><circle class="arc" r="${r}" pathLength="100" transform="rotate(-90)"/><circle class="knob" r="6.4"/></g>`; }).join('')}<text class="tm" y="${big ? 2 : 6}">${mid}</text>${big ? '<text class="tm2" y="17"></text>' : ''}</svg>`;
}
// Brings every dial, row and number on screen in line with the levels.
function paint() {
  const o = cur(), v = o.levels[o.layer];
  document.querySelectorAll('[data-ring]').forEach(g => { const l = g.dataset.ring, x = o.levels[l], a = x / 9 * 2 * Math.PI, r = RINGS[LAYERS.indexOf(l)] * 100, k = g.querySelector('.knob'); g.classList.toggle('sel', l === o.layer); g.classList.toggle('zero', !x); g.querySelector('.arc').style.strokeDasharray = `${x / .09} 100`; k.setAttribute('cx', Math.sin(a) * r); k.setAttribute('cy', -Math.cos(a) * r); });
  document.querySelectorAll('.dial').forEach(d => d.setAttribute('aria-label', bodies(o)));
  document.querySelectorAll('.layer').forEach(b => { const l = b.dataset.l; b.setAttribute('aria-pressed', l === o.layer); if (!b.matches('.locked')) b.querySelector('em').textContent = num(o.levels[l]); });
  document.querySelectorAll('.lname').forEach(n => n.textContent = T.lay[o.layer][0]); document.querySelectorAll('.lvl').forEach(n => n.textContent = n.matches('.short') ? num(v) : level(v));
  const s = $('#slider'); if (s) { s.value = v; s.style.setProperty('--v', v / .09); s.setAttribute('aria-valuetext', `${T.lay[o.layer][0]}, ${level(v)}`); }
  setK();
}
const intensityRow = () => { const v = cur().levels[cur().layer]; return `<div class="int"><div class="lab"><span class="lname">${T.lay[cur().layer][0]}</span><b id="lvl" class="lvl">${level(v)}</b></div><div class="slide"><button class="plus" data-a="minus" aria-label="${T.weaker}">−</button><input id="slider" type="range" min="0" max="9" step="0.1" value="${v}" style="--v:${v / .09}" aria-label="${T.intensity}" aria-valuetext="${level(v)}"><button class="plus" data-a="plus" aria-label="${T.stronger}">+</button></div></div>`; };
const rows = () => `<div class="layers">${LAYERS.map((l, i) => `<button class="layer r${i + 1} ${body(l) ? '' : 'locked'}" data-l="${l}" data-a="${body(l) ? 'lay:' + l : 'member'}" ${!body(l) && screen === 'session' ? 'disabled' : ''} aria-pressed="${cur().layer === l}"><svg class="mini" viewBox="-22 -22 44 44" aria-hidden="true">${[1, 2, 3, 4, 5].map(n => `<circle r="${3.9 * n}" class="${n === i + 1 ? 'on' : ''}"/>`).join('')}</svg><span><b>${T.lay[l][0]}</b><small>${T.lay[l][1]} · ${T.moves[l]}</small></span><em>${body(l) ? num(cur().levels[l]) : gem()}</em></button>`).join('')}</div>`;
const gem = () => `<i class="lock"></i><span class="sr">${T.member.locked}</span>`;
const chip = (on, act, label, extra = '', open = true) => `<button class="chip ${open ? '' : 'locked'}" data-a="${open ? act : 'member'}" aria-pressed="${on}" ${open ? extra : screen === 'session' ? 'disabled' : ''}>${label}${open ? '' : gem()}</button>`;

const trace = (d, box) => `<svg class="trace" viewBox="${box}" aria-hidden="true"><path d="${d}"/><path class="run" pathLength="100" d="${d}"/></svg>`;
const ARROW = '<svg class="arrow" viewBox="0 0 30 12" aria-hidden="true"><path d="M1 6H28M23 1.500L28 6L23 10.500"/></svg>';
const HEX = trace('M50 1.2L99 29.4V86L50 114.3 1 86V29.4z', '0 0 100 115.47');

const VIEW = {
  intro() {
    const R = T.readme;
    return `<section class="intro"><div class="chips" role="group" aria-label="${T.set.lang}">${Object.entries(LANGS).map(([k, l]) => chip(set.lang === k, 'set:lang:' + k, l)).join('')}</div>
    <div class="glass plate readme"><i class="sprig r"></i><p class="eyebrow">${R.title}</p><h1>${R.note}</h1>${line}<p class="lead">${R.lead}</p><div class="how">${T.how.map(([a, b], k) => `<div>${HOW[k]}<b>${a}</b><i>${b}</i></div>`).join('')}</div>${readme()}
    <label class="tick"><input type="checkbox" id="read"><span>${R.tick}</span></label><p class="hint" id="need" role="alert"></p>
    <div class="acts"><button class="btn" data-a="agree">${R.yes}${ARROW}</button><button class="btn quiet" data-a="decline">${R.no}</button></div></div></section>`;
  },
  portal() {
    const last = store.get('journal', [])[0];
    return `<section class="portal"><i class="sprig l"></i><i class="sprig r"></i><p class="brand">${star()}<span>Hidden Laws</span></p>
    <button class="orb" data-go="systems" id="gem" aria-label="${T.rows.systems[0]}">${halo}<i class="pane"></i></button>
    <div class="tt"><h1>${T.name}</h1><p class="tag">${T.tagline}</p>${line}</div>
    <div class="enter"><button class="btn go" data-go="systems"><span>${T.rows.systems[0]}</span>${ARROW}</button>${last && SYSTEMS[last.system] && may('systems', last.system) ? `<button class="text" data-a="last">${T.last}: ${place(last.system, last.organ)} ${ARROW}</button>` : `<p class="sub">${T.rows.systems[1]}</p>`}</div>
    <p class="foot">${T.foot}</p></section>`;
  },
  systems() {
    const keys = Object.keys(SYSTEMS), pos = [[0, 0], [1, 0], [2, 0], [.5, 1], [1.5, 1], [0, 2], [1, 2], [2, 2], [.5, 3], [1.5, 3]], s = pick.system;
    return `<section class="work ${s ? 'has' : ''}" data-sub="${s ? pick.sub : 'where'}"><div class="where"><header class="head"><div><p class="step">${T.step[0]}</p><h1>${T.pick}</h1>${line}</div></header>
    <div class="hive ${s ? 'has' : ''}">${[1, 3].map(y => `<i class="weave l" style="--y:${y}"></i><i class="weave r" style="--y:${y}"></i>`).join('')}${keys.map((k, i) => `<button class="hex ${may('systems', k) ? '' : 'locked'}" data-hex="${k}" style="--x:${pos[i][0]};--y:${pos[i][1]}" aria-pressed="${s === k}" aria-label="${i + 1}. ${T.sys[k][0]}. ${T.sys[k][1]}. ${T.cards(poolFor(CARDS, k).length)}${s === k ? '. ' + T.intensity + ' ' + level(pick.intensity) : ''}${may('systems', k) ? '' : '. ' + T.member.locked}"><i class="pane"><img src="art/systems/${k}.webp" alt=""></i>${HEX}${mark(k)}<b class="n" aria-hidden="true">${i + 1}</b><span>${T.sys[k][0]}</span><em>${num(pick.intensity)}</em>${may('systems', k) ? '' : '<i class="lock"></i>'}</button>`).join('')}</div>
    <div class="zero"><button data-a="zero" aria-label="0. ${T.zero}">0</button><p>${T.keys[0]}<br>${T.keys[1]}</p></div></div>
    ${s ? `<div class="tray glass plate"><div><b>${numOf(s)} · ${T.sys[s][0]}</b><span>${T.lay[pick.layer][0]} ${level(pick.levels[pick.layer])}</span></div><button class="btn" data-a="cont">${T.cont}${ARROW}</button></div>` : ''}
    <div class="compose">${s ? compose() : ''}</div></section>`;
  },
  session() {
    return `<section class="sess" id="sess"><div class="wash" id="wash"></div><div class="aura"></div><div class="warm"></div><header class="top"><b id="where"></b><span></span>${icon(ses.bed === 'silence' ? 'mute' : 'sound', 'sound', T.sound)}</header>
    <div class="stage" id="stage"><div class="body" id="hold" role="button" tabindex="0" aria-label="${T.holdCard}"><canvas id="dim"></canvas><canvas id="lit"></canvas><div class="art" id="art"></div></div>${ses.cards.length > 1 ? icon('back', 'prev', T.prev, 'turn l') + icon('fwd', 'next', T.nextCard, 'turn r') : ''}</div>
    <div class="words"><h1 id="ttl"></h1><p class="ph" id="phr"></p><p class="guide" id="guide"></p><p class="cue" id="cue" aria-hidden="true"></p></div>
    <div class="dock glass plate"><div class="ctl"><button class="dialbtn" data-a="dial" aria-label="${T.openDial}">${dial(false, '')}</button><div><button class="body-pick" data-a="nextBody"><span class="lname"></span>${svg('fwd')}</button><div class="step3"><button class="plus" data-a="minus" aria-label="${T.weaker}">−</button><b class="lvl short"></b><button class="plus" data-a="plus" aria-label="${T.stronger}">+</button></div></div></div><div class="keys">${icon(ses.paused ? 'play' : 'pause', 'pause', T.pause)}<button class="btn quiet" data-a="free" aria-pressed="${ses.free}">${T.free}</button><button class="btn quiet" data-a="too">${T.too}</button><button class="btn" data-a="end" aria-label="0. ${T.end}"><span aria-hidden="true">0 · </span>${T.end}</button></div></div></section>`;
  },
  end() {
    return `<section class="narrow"><header class="head"><div><p class="step">${place(draft.system, draft.organ)} · ${T.minutesShort(draft.minutes)} · ${bodies(draft)}${draft.held >= 5 ? ' · ' + T.heldFor(clock(draft.held)) : ''}</p><h1>${draft.done ? T.endTitle : T.endEarly}</h1></div></header>
    <div class="card glass"><div class="sum">${draft.cards.map(id => `<img src="${art(id, 'thumbs')}" alt="${esc(card(id).t[set.lang])}">`).join('')}</div>
    <label for="note"><b>${T.note}</b></label><textarea id="note"></textarea><p class="hint">${T.noteHint}</p><div class="acts" style="margin-top:18px"><button class="btn" data-a="save">${T.save}</button><button class="btn quiet" data-a="repeat">${T.again2}</button></div></div></section>`;
  },
  deck() {
    return `<header class="head"><div><p class="step" id="count"></p><h1>${T.rows.deck[0]}</h1></div></header><div class="find"><input id="q" type="search" placeholder="${T.search}" aria-label="${T.search}" value="${esc(deckQ)}">
    <div class="chips">${chip(!deckS, 'sys:', T.all)}${Object.keys(SYSTEMS).map(k => chip(deckS === k, 'sys:' + k, T.sys[k][0])).join('')}</div></div><div class="deck" id="grid"></div>`;
  },
  journal() {
    const j = store.get('journal', []);
    return `<section class="narrow"><header class="head"><h1>${T.rows.journal[0]}</h1></header>${j.length ? j.map((e, i) => `<article class="card glass entry"><img src="${art(e.cards[0], 'thumbs')}" alt=""><div><b>${place(e.system, e.organ)}</b><div class="hint">${new Date(e.at).toLocaleDateString(set.lang, { day: 'numeric', month: 'long', year: 'numeric' })}<br>${T.minutesShort(e.minutes)} · ${bodies(e)}${e.held >= 5 ? ' · ' + T.heldFor(clock(e.held)) : ''}</div>${e.note ? `<p>${esc(e.note)}</p>` : ''}</div>${icon('del', 'del:' + i, T.del)}</article>`).join('') + `<p style="margin-top:20px"><button class="btn quiet" data-a="${member() ? 'export' : 'member'}">${T.exportJ}${member() ? '' : gem()}</button></p>` : `<div class="card glass"><p>${T.journalEmpty}</p><p style="margin-top:16px"><button class="btn" data-go="systems">${T.beginSession}</button></p></div>`}</section>`;
  },
  settings() {
    const S = T.set, group = (title, key, opts, open = () => true) => `<div class="card glass opt"><h2>${title}</h2><div class="chips">${Object.entries(opts).map(([v, l]) => chip(set[key] === v, `set:${key}:${v}`, l, '', open(v))).join('')}</div></div>`;
    const tog = (key, l) => `<button class="toggle" role="switch" aria-checked="${set[key]}" data-a="tog:${key}"><span>${l}</span><i aria-hidden="true"></i></button>`;
    const w = wear || wearable.snapshot();
    return `<section class="narrow"><header class="head"><h1>${T.nav.settings}</h1></header><div class="card glass opt"><h2>${T.member.title}</h2><p class="hint">${member() ? T.member.on : T.member.off}</p><div class="chips">${chip(false, 'member', T.member.see)}</div>${TESTING ? tog('member', T.member.test) : ''}</div>${group(S.lang, 'lang', LANGS)}${group(S.theme, 'theme', S.themes)}${group(S.glass, 'glass', S.glasses)}${group(T.music, 'music', T.tunes, v => may('tunes', v))}
    <div class="card glass" style="padding:14px 0 8px"><div style="padding:0 20px"><label for="vol">${S.volume}</label><input id="vol" type="range" min="0" max="1" step="0.05" value="${set.volume}" style="width:100%;--v:${set.volume * 100}"></div>${tog('follow', S.follow)}${tog('touch', S.touch)}${canTouch() ? '' : `<p class="hint" style="padding:0 20px 10px">${S.noTouch}</p>`}${tog('pulse', S.pulse)}${tog('motion', S.motion)}</div>
    <div class="card glass opt"><h2>${S.wear}</h2>${!w.available ? `<p class="hint">${S.wearNone}</p>` : w.state === 'connected' ? `${w.records.length ? w.records.map(r => `<p>${S.wearMetrics[r.metric]}: <b>${num(r.value)} ${r.unit}</b> <span class="hint">${new Date(r.timestamp).toLocaleString(set.lang)}</span></p>`).join('') : `<p>${w.issue ? S.wearError : S.wearEmpty}</p>`}<div class="chips">${chip(false, 'wear:read', S.wearRead)}${chip(false, 'wear:off', S.wearOff)}</div>` : `${w.state === 'denied' ? `<p>${S.wearDenied}</p>` : w.state === 'error' ? `<p>${S.wearError}</p>` : ''}<div class="chips">${chip(false, 'wear:on', S.wearConnect)}</div>`}</div>
    <div class="card glass opt"><p>${T.intro[2][1]}</p><p class="hint">${T.readme.when(new Date(set.agreed.at).toLocaleDateString(set.lang))}</p><div class="chips">${chip(false, 'readme', S.replay)}</div><h2>${T.watch[0]}</h2><p class="hint">${T.watch[1]}</p><h2>${S.credits}</h2><p class="hint">${T.credits}</p></div></section>`;
  },
};
const card = id => CARDS[id - 1];
// What the app suggests for this choice. It follows the choices until the person sets a length.
function sugLine() {
  const count = Math.min(pick.count, poolFor(CARDS, pick.system, pick.organ).length), g = sugg(pick, count), m = pick.minutes || g.minutes, h = clock(fitHold(g.hold, count, m)), o = pick.organ || SYSTEMS[pick.system].organs[0];
  return `${member() && pick.minutes && pick.minutes !== g.minutes ? `${T.chosen(h)}. <button class="link" data-a="min:">${T.useSug}: ${T.minutes(g.minutes)}</button>` : member() ? T.suggested(m, h) : T.chosen(h)}<br><span>${T.pulse(num(PULSE[o].hz))}</span>`;
}
function compose() {
  const s = pick.system, orgs = SYSTEMS[s].organs, pool = poolFor(CARDS, s, pick.organ).length, count = Math.min(pick.count, pool), sug = sugg(pick, count), mins = pick.minutes || sug.minutes;
  const grp = (t, inner) => `<fieldset><legend>${t}</legend>${inner}</fieldset>`;
  return `<div class="backrow head" style="margin:0">${icon('back', 'where', T.back)}<h1>${numOf(s)} · ${T.sys[s][0]}</h1></div>
  ${grp(T.step[0], `<div class="chips">${orgs.length > 1 ? chip(!pick.organ, 'org:', T.whole) : ''}${orgs.map(o => chip(pick.organ === o || orgs.length === 1, 'org:' + o, T.org[o][0], '', member() || orgs.length === 1)).join('')}</div>`)}
  ${grp(T.step[1], `<div class="bodies"><div class="dialwrap"><img src="art/systems/${s}.webp" alt="">${dial(true, '')}</div>${rows()}</div><p class="hint">${T.dialHint}${member() ? '' : ' <b>' + (taste() ? T.member.two : T.member.first) + '</b>'}</p>`)}
  <div class="card glass">${intensityRow()}</div>
  ${grp(T.step[2], `<div class="pair"><div class="chips">${COUNTS.map(n => chip(count === n || (count < n && n === pick.count), 'cnt:' + n, T.cards(n), n > pool && n !== COUNTS.find(c => c >= pool) ? 'disabled' : '', may('counts', n))).join('')}</div><div class="chips">${LENGTHS.map(n => chip(mins === n, 'min:' + n, T.minutes(n), '', may('lengths', n))).join('')}</div></div>${pick.count > pool ? `<p class="hint" style="margin-top:8px">${T.fewer(pool)}</p>` : ''}`)}
  <p class="hint sug" id="sug">${sugLine()}</p><button class="btn" data-a="begin">${T.beginSession}${ARROW}</button>`;
}
function grid() {
  const q = deckQ.trim().toLocaleLowerCase(), l = CARDS.filter(c => (!deckS || c.s === deckS) && (!q || (c.t[set.lang] + ' ' + c.p[set.lang] + ' ' + T.org[c.o][0] + ' ' + T.sys[c.s][0]).toLocaleLowerCase().includes(q)));
  $('#count').textContent = T.found(l.length);
  $('#grid').innerHTML = l.map(c => `<button class="dc ${may('systems', c.s) ? '' : 'locked'}" ${may('systems', c.s) ? `data-card="${c.id}"` : 'data-a="member"'}><img src="${art(c.id, 'thumbs')}" alt="" loading="lazy" width="320" height="480"><b>${c.t[set.lang]}</b><small>${T.org[c.o][0]}${may('systems', c.s) ? '' : gem()}</small></button>`).join('') || `<p style="grid-column:1/-1">${T.none}</p>`;
}
const AFTER = {
  deck: grid,
  systems() { main.querySelectorAll('.hex').forEach(h => hold(h, () => hexPress(h.dataset.hex), () => hexKeep(h.dataset.hex))); if (pick.system) { paint(); plan(); } },
  session: mountSession,
};
// A short press chooses or strengthens. A press that is kept begins the session, with the finger already at work.
function hold(el, tap, long) {
  let t = 0, fired = false; const off = () => { clearTimeout(t); el.classList.remove('keep'); };
  el.addEventListener('pointerdown', e => { if (e.button) return; fired = false; el.classList.add('keep'); t = setTimeout(() => { fired = true; long(); }, 900); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(n => el.addEventListener(n, off));
  el.addEventListener('contextmenu', e => e.preventDefault());
  el.addEventListener('click', () => { if (fired) fired = false; else tap(); });
}
function hexKeep(k) { if (!may('systems', k)) return DO.member(); if (pick.system !== k) Object.assign(pick, { system: k, organ: null, first: null }); holding = true; begin(); }
function hexPress(k) {
  if (!may('systems', k)) return DO.member();
  if (pick.system === k) { pick.levels = { ...pick.levels, [pick.layer]: pressAgain(pick.levels[pick.layer]) }; buzz([20, 40, 20]); }
  else { Object.assign(pick, { system: k, organ: null, first: null }); buzz(30); }
  render(); main.querySelector(`[data-hex=${k}]`)?.focus({ preventScroll: true }); say(`${T.sys[k][0]}. ${T.lay[pick.layer][0]} ${level(pick.levels[pick.layer])}`);
}
// Time in the middle of the set-up dial, and the line that explains the suggestion.
function plan() {
  if (screen !== 'systems' || !$('#sug')) return;
  const count = Math.min(pick.count, poolFor(CARDS, pick.system, pick.organ).length), g = sugg(pick, count), m = pick.minutes || g.minutes;
  $('#sug').innerHTML = sugLine(); main.querySelectorAll('.chip[data-a^="min:"]').forEach(c => c.setAttribute('aria-pressed', c.dataset.a === 'min:' + m));
  main.querySelector('.dial .tm').textContent = m + ':00'; main.querySelector('.dial .tm2').textContent = T.holdShort(clock(fitHold(g.hold, count, m)));
}
function setLevels(levels) {
  const o = cur(), n = outermost(); o.levels = levels;
  if (screen === 'session') { ses.tasted ||= LAYERS.some(l => levels[l] > 0 && !FREE.bodies.includes(l)); ses.want = fitHold(sugg(ses, ses.cards.length).hold, ses.cards.length, ses.tl.total / 60); $('#sess').className = 'sess ' + band(overall(levels)) + (calm() ? ' still' : '') + (ses.on ? ' on' : ''); volume(); if (n !== outermost()) fit(); }
  const em = main.querySelector('.hex[aria-pressed=true] em'); if (em) em.textContent = num(overall(levels));
  paint(); plan();
}
const setIntensity = v => { const o = cur(); setLevels({ ...o.levels, [o.layer]: clampIntensity(v) }); };
const outermost = () => { const o = cur(), a = activeOf(o.levels, o.layer); return LAYERS.indexOf(a.at(-1)) + 1; };
// Draw round a circle with a finger to set that body.
let ring = null;
document.addEventListener('pointerdown', e => { const d = e.target.closest?.('.dial.big'); if (!d) return; const h = spot(d, e); if (!h || !body(h.layer)) return; ring = { d, layer: h.layer }; d.setPointerCapture(e.pointerId); cur().layer = h.layer; paint(); ring.from = [e.clientX, e.clientY]; });
document.addEventListener('pointermove', e => { if (!ring) return; if (ring.from && Math.hypot(e.clientX - ring.from[0], e.clientY - ring.from[1]) < 6) return; ring.from = null; turn(e); });
document.addEventListener('pointerup', e => { if (ring?.from) turn(e); ring = null; }); document.addEventListener('pointercancel', () => ring = null);
function spot(d, e) { const b = d.getBoundingClientRect(); return dialAt((e.clientX - b.left) / b.width * 2 - 1, (e.clientY - b.top) / b.height * 2 - 1); }
function turn(e) {
  const b = ring.d.getBoundingClientRect(), x = e.clientX - b.left - b.width / 2, y = e.clientY - b.top - b.height / 2, old = cur().levels[ring.layer];
  let v = ((Math.atan2(x, -y) / (2 * Math.PI) + 1) % 1) * 9; if (!ring.from && Math.abs(v - old) > 5) v = old > 4.5 ? 9 : 0; // no jump across the top
  v = clampIntensity(v); if (Math.floor(v) !== Math.floor(old)) buzz(12); setIntensity(v);
}
const volume = () => sound.volume(set.volume * (set.follow ? 0.3 + 0.7 * overall(ses.levels) / 9 : 1) * (touching() ? 1 : .7));
// The music grows a little as the border fills.
const tune = () => music.level(touching() ? +(set.volume * (.5 + .5 * Math.min(1, ses.held[Math.max(0, ses.at)] / ses.want))).toFixed(2) : 0);

/* session */
let raf = 0, lock = null, holding = false;
const touching = () => !!ses && !ses.paused && (holding || ses.free);
function begin() {
  fitFree(pick, member(), taste()); if (!pick.system) return;
  const cards = drawSpread(CARDS, pick), sug = sugg(pick, cards.length), minutes = pick.minutes || sug.minutes;
  ses = { system: pick.system, organ: pick.organ, layer: pick.layer, levels: { ...pick.levels }, cards, tl: makeTimeline(cards.length, minutes), want: fitHold(sug.hold, cards.length, minutes), held: cards.map(() => 0), free: false, h: 0, pt: 0, on: false, t: 0, spent: 0, last: performance.now(), paused: false, bed: [store.get('bed-' + pick.system, '')].find(b => b && (member() || b === 'silence')) || SYSTEMS[pick.system].bed, at: -1, key: '', phase: '' };
  go('session'); volume(); sound.play(ses.bed); music.load(may('tunes', set.music) ? set.music : FREE.tunes[0]);
  navigator.wakeLock?.request('screen').then(l => { if (ses) lock = l; else l.release(); }).catch(() => {});
}
function mountSession() {
  cancelAnimationFrame(raf); ses.at = -1; ses.key = ses.phase = ''; grip(); fit(); room.disconnect(); room.observe($('#stage')); setLevels(ses.levels); ses.last = performance.now(); frame(ses.last);
}
function fit() {
  if (!ses || !$('#stage')) return;
  const b = $('#stage').getBoundingClientRect(), n = outermost(), D = depth(n), w = Math.floor(Math.min((b.width - 12) / (48 + D * 2), (b.height - 6) / (72 + D * 2)) * 48);
  Object.assign($('#art').style, { width: w + 'px', height: w * 1.5 + 'px' }); 
  drawBorder($('#dim'), ses.system, n, w, false); drawBorder($('#lit'), ses.system, n, w, true);
}
// The words under the card change length, so the card is measured against what is left.
const room = new ResizeObserver(() => { if (screen === 'session') fit(); });
function showCard(i) {
  if (ses.at === i) return; const first = ses.at < 0; ses.at = i; ses.pt = 0; const c = ses.cards[i], box = $('#art'), im = new Image();
  im.src = art(c.id); im.alt = c.t[set.lang]; im.decode().catch(() => {}).then(() => { if (!im.isConnected) return; box.querySelectorAll('img').forEach(x => x !== im && (x.classList.remove('on'), setTimeout(() => x.remove(), 2600))); im.classList.add('on'); });
  box.append(im); $('#wash').style.backgroundImage = `url(${art(c.id, 'thumbs')})`;
  $('#sess').style.setProperty('--tint', PULSE[ses.organ || c.o].rgb); $('#ttl').textContent = c.t[set.lang]; $('#phr').textContent = c.p[set.lang];
  $('#where').textContent = `${place(ses.system, ses.organ)}${ses.cards.length > 1 ? ` · ${i + 1}/${ses.cards.length}` : ''}`;
  if (!first) sound.nextTake(); say(`${c.t[set.lang]}. ${c.p[set.lang]}`);
}
function frame(now) {
  if (screen !== 'session' || !ses) return;
  const dt = Math.min(1.5, Math.max(0, (now - ses.last) / 1000)); ses.last = now;
  const on = touching(), i0 = Math.max(0, ses.at), was = ses.held[i0], here = cueAt(ses.tl, ses.t);
  if (on !== ses.on) { ses.on = on; $('#sess').classList.toggle('on', on); if (on) ses.pt = 0; else touchOff(); volume(); tune(); }
  if (!ses.paused) { ses.spent += dt; if (!(holding && was < ses.want && here?.kind === 'work' && ses.t + dt >= here.end)) ses.t += dt; }
  const cue = cueAt(ses.tl, ses.t); if (!cue) return finish(true);
  showCard(cue.card);
  const g = guideAt(cue, ses.t), body = g === 'layer' ? bodyAt(cue, ses.t, activeOf(ses.levels, ses.layer)) : '', key = g + cue.card + body; if (key !== ses.key) { ses.key = key; const o = ses.organ || ses.cards[cue.card].o; $('#guide').textContent = g === 'place' ? T.org[o][1] : g === 'layer' ? T.lay[body][2] : T[g]; }
  const o = ses.organ || ses.cards[cue.card].o, i = cue.card, b = breathAt(SYSTEMS[ses.system].breath, ses.t), st = $('#sess').style;
  if (on) { ses.held[i] += dt; if (ses.held[i] >= ses.want && ses.held[i] - dt < ses.want) { buzz([30, 70, 30, 70, 60]); say(T.holdDone); bloom(); } if (Math.floor(ses.held[i] / 4) !== Math.floor((ses.held[i] - dt) / 4)) tune(); }
  if (!ses.paused) { const n = Math.floor(ses.pt * PULSE[o].hz); ses.pt += dt; if (on && (ses.pt === dt || Math.floor(ses.pt * PULSE[o].hz) > n)) beat(o); }
  const full = ses.held[i] >= ses.want, cueText = full && on ? T.holdDone : on ? `${T.breath[b.phase]} · ${clock(Math.ceil(ses.want - ses.held[i]))}` : full ? T.breath[b.phase] : T.holdCue(clock(Math.ceil(ses.want - ses.held[i])));
  if (cueText !== ses.phase) $('#cue').textContent = ses.phase = cueText;
  ses.h += ((on ? 1 : 0) - ses.h) * Math.min(1, dt * 3.2);
  st.setProperty('--b', calm() ? .5 : b.amount.toFixed(3)); st.setProperty('--sew', Math.min(1, ses.held[i] / ses.want).toFixed(4));
  st.setProperty('--h', ses.h.toFixed(3)); st.setProperty('--w', calm() || !set.pulse ? .5 : drift(now / 1000).toFixed(3)); st.setProperty('--p', calm() || !set.pulse ? .6 : pulseAt(o, leadOf(ses.levels, ses.layer), ses.pt).toFixed(3));
  const lt = clock(Math.max(0, Math.ceil(ses.tl.total - ses.t))); if (lt !== ses.lt) { ses.lt = lt; document.querySelectorAll('.tm').forEach(x => x.textContent = lt); }
  raf = requestAnimationFrame(frame);
}
// One beat: the phone, and a diamond of light that travels out from the card.
function beat(o) {
  if (set.touch) touch(touchPattern(o, leadOf(ses.levels, ses.layer), touchLevel(ses.levels)));
  if (calm() || !set.pulse) return;
  const r = document.createElement('i'); r.className = 'ripple'; r.onanimationend = () => r.remove(); $('#stage').prepend(r);
}
// When a hold is complete, one slow golden swell. About six seconds, never a flash.
function bloom() { if (calm() || !set.pulse) return; const b = document.createElement('i'); b.className = 'bloom'; b.onanimationend = () => b.remove(); $('#sess').prepend(b); }
function grip() {
  const st = $('#stage'), hd = $('#hold');
  st.addEventListener('pointerdown', e => { if (e.button || e.target.closest('.turn')) return; holding = true; });
  st.addEventListener('contextmenu', e => e.preventDefault());
  hd.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); holding = true; } });
  hd.addEventListener('keyup', letGo);
}
const letGo = () => { holding = false; };
['pointerup', 'pointercancel', 'blur'].forEach(n => addEventListener(n, letGo));
function jump(d) { const n = ses.cards.length, i = (ses.at + d + n) % n; ses.t = ses.tl.cues.find(c => c.kind === 'work' && c.card === i).start; }
function pause(on = !ses.paused) { ses.paused = on; on ? sound.pause() : sound.resume(); const b = main.querySelector('[data-a=pause]'); b.innerHTML = svg(on ? 'play' : 'pause'); b.setAttribute('aria-label', on ? T.resume : T.pause); }
function closeSession() { cancelAnimationFrame(raf); holding = false; touchOff(); music.level(0); sound.stop(); lock?.release().catch(() => {}); lock = null; ses = null; }
function finish(done) {
  draft = { at: Date.now(), system: ses.system, organ: ses.organ, layer: ses.layer, levels: ses.levels, minutes: Math.max(1, Math.round(ses.spent / 60)), held: Math.round(ses.held.reduce((a, b) => a + b)), cards: ses.cards.map(c => c.id), done };
  if (usesTaste({ member: member(), tasted: ses.tasted, done, spent: ses.spent })) store.set('taste', true);
  closeSession(); pick.levels = noLevels(); buzz(50); go('end');
}
document.addEventListener('visibilitychange', () => { if (document.hidden) letGo(); if (!document.hidden && screen === 'session') navigator.wakeLock?.request('screen').then(l => lock = l).catch(() => {}); });

/* sheets */
function openSheet(html) { sheet.innerHTML = html; if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; }
sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });
function cardSheet(id) {
  const c = card(id);
  openSheet(`<div class="one"><img src="${art(id)}" alt="" width="600" height="900"><div><h2>${c.t[set.lang]}</h2><p class="ph">${c.p[set.lang]}</p><p class="meta">${T.org[c.o][0]} · ${T.sys[c.s][1]}</p><div class="acts"><button class="btn" data-a="work:${id}">${T.work}</button><button class="btn quiet" data-a="close">${T.close}</button></div></div></div>`);
}
async function exportJournal() {
  const txt = store.get('journal', []).map(e => `${new Date(e.at).toLocaleString(set.lang)}\n${place(e.system, e.organ)} · ${T.minutesShort(e.minutes)} · ${bodies(e)}\n${e.cards.map(i => card(i).t[set.lang]).join(', ')}${e.note ? '\n' + e.note : ''}`).join('\n\n');
  const f = new File([txt], 'resonance-journal.txt', { type: 'text/plain' });
  try { if (navigator.canShare?.({ files: [f] })) return await navigator.share({ files: [f] }); } catch (e) { if (e.name === 'AbortError') return; }
  if (globalThis.Capacitor || self !== top) { await navigator.clipboard.writeText(txt); return openSheet(`<div class="card"><p>${T.exported}</p><p style="margin-top:16px"><button class="btn" data-a="close">${T.close}</button></p></div>`); }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
const saveEntry = () => { draft.note = $('#note').value.trim(); store.set('journal', [draft, ...store.get('journal', [])]); };
// What can be bought, told plainly: the price, when it renews, and how to stop it.
function offers() {
  const M = T.member, shut = l => `<button class="btn ${member() || !play.plans.length ? '' : 'quiet'}" data-a="close">${l}</button>`;
  if (member()) return `<p><b>${M.on}</b></p>${play.owned ? `<button class="btn quiet" data-a="manage">${M.manage}</button>` : ''}${shut(T.close)}`;
  const note = '<p class="hint" id="paynote" role="status"></p>', again = play.available ? `<button class="link" data-a="restore">${M.restore}</button>` : '';
  if (!play.plans.length) return `<p><b>${M.soon}</b></p>${note}${shut(M.later)}${again}`;
  return `<div class="buys">${play.plans.map(p => `<button class="btn" data-a="buy:${p.key}"><span>${p.trial ? M.trial(p.trial, p.price, p.key) : M.per[p.key](esc(p.price))}</span></button>`).join('')}</div><p class="hint">${M.terms}</p>${note}${shut(M.later)}${again}`;
}
// Google Play answered. Never redraw under someone who is in a session.
function memberChanged() {
  if (!agreed() || !screen) return;
  if (sheet.open && $('#sheet .member')) DO.member();
  if (play.owned && !pick.opened) { pick.opened = true; if (pick.count === 1) Object.assign(pick, { count: 3, minutes: null }); }
  if (['systems', 'deck', 'journal', 'settings'].includes(screen) && !document.activeElement?.matches('input,textarea')) { const y = scrollY; render(); scrollTo(0, y); }
}
const DO = {
  member() {
    const M = T.member, list = a => `<ul>${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
    openSheet(`<div class="card member"><p class="eyebrow">${M.title}</p><h1>${M.head}</h1>${line}<p class="lead">${M.lead}</p><div class="plans"><div><h2>${M.free}</h2>${list(M.frees)}</div><div class="full"><h2>${M.full}</h2>${list(M.fulls)}</div></div><p class="hint">${M.same}</p>${offers()}</div>`);
  },
  buy(k) {
    const M = T.member, say2 = t => { const m = $('#paynote'); if (m) m.textContent = t; }, lock = on => sheet.querySelectorAll('[data-a^=buy],[data-a=restore]').forEach(b => b.disabled = on);
    say2(M.opening); lock(true); play.buy(k).then(r => say2(r === 'waiting' && !play.owned ? M.wait : ''), () => say2(M.fail)).finally(() => lock(false));
  },
  restore() { const M = T.member, m = $('#paynote'); m.textContent = M.checking; play.restore().then(v => { if (!v && m.isConnected) m.textContent = M.nothing; }, () => { if (m.isConnected) m.textContent = M.fail; }); },
  manage() { play.manage(); },
  agree() { if (!$('#read').checked) { $('#need').textContent = T.readme.need; return $('#read').focus(); } set.agreed = { v: TERMS, at: Date.now() }; keep(); go('portal'); },
  decline() { $('#read').checked = false; $('#need').textContent = T.readme.declined; },
  zero() { Object.assign(pick, { system: null, organ: null, first: null, levels: noLevels(), sub: 'where' }); buzz(50); render(); say(T.zeroDone); main.querySelector('[data-a=zero]')?.focus({ preventScroll: true }); },
  readme() { openSheet(`<div class="readme"><h1>${T.readme.title}</h1>${readme()}<button class="btn" data-a="close">${T.close}</button></div>`); }, cont() { pick.sub = 'compose'; go('systems'); }, where() { pick.sub = 'where'; go('systems'); },
  org(v) { pick.organ = SYSTEMS[pick.system].organs.length > 1 ? v || null : null; pick.first = null; redo('org:' + v); }, lay(v) { const o = cur(); if (o.layer === v) { setIntensity(pressAgain(o.levels[v])); buzz([20, 40, 20]); } else { o.layer = v; paint(); plan(); buzz(20); } },
  nextBody() { const on = LAYERS.filter(body); ses.layer = on[(on.indexOf(ses.layer) + 1) % on.length]; paint(); buzz(20); say(`${T.lay[ses.layer][0]} ${level(ses.levels[ses.layer])}`); },
  dial() { openSheet(`<div class="card dialsheet"><div class="dialwrap">${dial(true, ses.lt)}</div>${rows()}${intensityRow()}<button class="btn" data-a="close">${T.close}</button></div>`); paint(); }, cnt(v) { pick.count = +v; redo('cnt:' + v); }, min(v) { pick.minutes = +v || null; redo('min:' + (v || sugg(pick, pick.count).minutes)); },
  begin, plus() { setIntensity(pressAgain(cur().levels[cur().layer])); buzz([20, 40, 20]); },
  minus() { const o = cur(); setIntensity(Math.ceil(o.levels[o.layer]) - 1); buzz(20); }, free() { ses.free = !ses.free; main.querySelector('[data-a=free]').setAttribute('aria-pressed', ses.free); },
  too() { setLevels(easeAll(ses.levels)); buzz(20); }, end() { finish(false); }, pause() { pause(); }, prev() { jump(-1); }, next() { jump(1); },
  sound() { openSheet(`<div class="card"><h2 style="margin-bottom:14px;font-size:1.6rem">${T.sound}</h2><div class="chips">${[...BEDS, 'silence'].map(b => chip(ses.bed === b, 'bed:' + b, T.beds[b], '', member() || b === 'silence' || b === SYSTEMS[ses.system].bed)).join('')}</div><h2 style="margin:22px 0 14px;font-size:1.6rem">${T.music}</h2><div class="chips">${Object.entries(T.tunes).map(([k, l]) => chip((may('tunes', set.music) ? set.music : FREE.tunes[0]) === k, 'tune:' + k, l, '', may('tunes', k))).join('')}</div></div>`); },
  tune(v) { set.music = v; keep(); music.load(v); sheet.close(); },
  bed(v) { ses.bed = v; store.set('bed-' + ses.system, v); if (!ses.paused) sound.play(v); else { sound.play(v).then(() => ses?.paused && sound.pause()); } main.querySelector('[data-a=sound]').innerHTML = svg(v === 'silence' ? 'mute' : 'sound'); sheet.close(); },
  last() { const e = store.get('journal', [])[0]; Object.assign(pick, { system: e.system, organ: e.organ || null, first: null, layer: e.layer || 'physical', levels: { ...noLevels(), ...(e.levels || { [e.layer]: e.intensity }) }, sub: 'compose' }); go('systems'); },
  // Membership shows itself once, after the first finished session. Never before, and never during one.
  save() { const first = draft.done && !member() && !store.get('offered', false); saveEntry(); go('journal'); if (first) { store.set('offered', true); DO.member(); } }, repeat() { saveEntry(); Object.assign(pick, { system: draft.system, organ: draft.organ, layer: draft.layer, levels: { ...draft.levels }, sub: 'compose' }); go('systems'); },
  sys(v) { deckS = v || null; main.querySelectorAll('.find .chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.a === 'sys:' + v)); grid(); }, close() { sheet.close(); },
  work(id) { const c = card(+id); Object.assign(pick, { system: c.s, organ: SYSTEMS[c.s].organs.length > 1 ? c.o : null, first: c.id, count: 1, sub: 'compose' }); go('systems'); },
  del(i) { openSheet(`<div class="card"><p>${T.delAsk}</p><div class="acts" style="margin-top:16px"><button class="btn" data-a="delYes:${i}">${T.del}</button><button class="btn quiet" data-a="close">${T.cancel}</button></div></div>`); },
  delYes(i) { const j = store.get('journal', []); j.splice(+i, 1); store.set('journal', j); sheet.close(); render(); }, export: exportJournal,
  set(k, v) { set[k] = v; T = TEXT[set.lang]; keep(); redo(`set:${k}:${v}`); }, tog(k) { set[k] = !set[k]; if (k === 'member') { if (set.member) Object.assign(pick, { count: 3, minutes: null }); else { store.set('taste', false); store.set('offered', false); } } keep(); redo('tog:' + k); },
  async wear(v) { wear = v === 'on' ? await wearable.connect([...wearableMetrics]) : v === 'off' ? wearable.disconnect() : await wearable.readLatest(); if (v === 'on' && wear.state === 'connected') wear = await wearable.readLatest(); if (screen === 'settings') render(); },
};
function redo(a) { const y = scrollY; render(); scrollTo(0, y); main.querySelector(`[data-a="${a}"]`)?.focus({ preventScroll: true }); }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-go],[data-a],[data-card]'); if (!b) return;
  if (b.dataset.go) { if (b.dataset.go === 'systems') pick.sub = 'where'; if (!b.matches('.dia') || calm()) return go(b.dataset.go); b.classList.add('keep', 'quick'); buzz(30); return void setTimeout(() => go(b.dataset.go), 320); }
  if (b.dataset.card) return cardSheet(+b.dataset.card);
  const [n, ...a] = b.dataset.a.split(':'); DO[n](...a);
});
document.addEventListener('input', e => {
  if (e.target.id === 'read') $('#need').textContent = '';
  if (e.target.id === 'slider') setIntensity(e.target.value);
  if (e.target.id === 'q') { deckQ = e.target.value; grid(); }
  if (e.target.id === 'vol') { set.volume = +e.target.value; e.target.style.setProperty('--v', set.volume * 100); keep(); }
});
// The number keys of a keyboard work like the watch: 1 to 9 choose and strengthen, 0 switches off.
addEventListener('keydown', e => {
  if (sheet.open || !/^[0-9]$/.test(e.key) || e.ctrlKey || e.metaKey || e.altKey || e.repeat || /^(INPUT|TEXTAREA)$/.test(e.target.tagName) && e.target.type !== 'range') return;
  if (e.key === '0') { if (screen === 'session') DO.end(); else if (screen === 'systems') DO.zero(); } else if (screen === 'systems') hexPress(Object.keys(SYSTEMS)[e.key - 1]);
});
addEventListener('keydown', e => { if (screen === 'session' && !sheet.open && e.target.tagName !== 'INPUT' && e.target.tagName !== 'BUTTON') { if (e.key === ' ') { e.preventDefault(); pause(); } if (e.key === 'ArrowRight') jump(1); if (e.key === 'ArrowLeft') jump(-1); } });
createAir($('#air'), () => ({ theme: screen === 'session' ? 'night' : root.dataset.theme, calm: calm(), lift: ses ? ses.h : 0 }));
history.replaceState({ s: 'portal' }, ''); go('portal', false);
// Inside the Android app Google Play becomes available once the phone side is ready.
if (globalThis.Capacitor) { document.addEventListener('deviceready', () => play.start()); setTimeout(() => play.start(), 1500); document.addEventListener('resume', () => play.refresh()); }
if ('serviceWorker' in navigator && location.protocol === 'https:' && !globalThis.Capacitor) navigator.serviceWorker.register('sw.js').catch(() => {});
