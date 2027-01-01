import { CARDS } from './cards.js';
import { TEXT, LANGS } from './text.js';
import { SYSTEMS, LAYERS, COUNTS, LENGTHS, BEDS, clampIntensity, band, pressAgain, tooIntense, poolFor, drawSpread, makeTimeline, cueAt, guideAt, breathAt } from './engine.js';
import { createSound } from './sound.js';
import { drawBorder, depth } from './stitch.js';
import { createWearableCore, wearableMetrics } from './wearable.js';

const $ = s => document.querySelector(s), main = $('#main'), root = document.documentElement, sheet = $('#sheet');
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('rc-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('rc-' + k, JSON.stringify(v)); return true; } catch { return false; } } };
const guess = { uk: 'uk', ru: 'ru' }[(navigator.language || '').slice(0, 2)] || 'en';
const set = { lang: guess, theme: 'auto', glass: 'glass', volume: 0.5, follow: false, motion: false, haptic: false, seen: false, ...store.get('settings', {}) };
if (!TEXT[set.lang]) set.lang = 'en';
const pick = { system: null, organ: null, layer: 'physical', count: 3, minutes: 10, intensity: 0, sub: 'where', first: null };
let screen = '', T = TEXT[set.lang], ses = null, deckQ = '', deckS = null, introAt = 0, wear = null, draft = null;
const sound = createSound(), wearable = createWearableCore({ provider: globalThis.ResonanceWearableProvider || null });
const calm = () => set.motion || matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const art = (id, d = 'cards') => `art/${d}/${String(id).padStart(3, '0')}.webp`;
const say = s => { $('#live').textContent = ''; setTimeout(() => $('#live').textContent = s, 30); };
const buzz = p => { try { navigator.vibrate?.(p); } catch {} };
const num = v => set.lang === 'en' ? String(v) : String(v).replace('.', ',');
const level = v => `${num(v)} · ${T.bands[band(v)]}`;
const place = (s, o) => o ? T.org[o][0] : T.sys[s][0];
const I = { back: 'M15 5l-7 7 7 7', fwd: 'M9 5l7 7-7 7', portal: 'M12 3l8 9-8 9-8-9z', systems: 'M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9z', deck: 'M8 4h11v14H8zM5 7v14h11', journal: 'M6 4h12v16H6zM9 9h6M9 13h6', settings: 'M4 7h10M18 7h2M4 17h2M10 17h10M14 5v4M8 15v4', sound: 'M5 10v4h3l4 4V6L8 10zM16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11', mute: 'M5 10v4h3l4 4V6L8 10zM16 10l5 5M21 10l-5 5', del: 'M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13' };
const svg = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`;
const icon = (n, act, label, cls = '') => `<button class="icon ${cls}" data-a="${act}" aria-label="${esc(label)}">${svg(n)}</button>`;

function look() {
  const h = new Date().getHours(), th = set.theme === 'auto' ? (h >= 7 && h < 17 ? 'day' : h >= 17 && h < 21 ? 'twilight' : 'night') : set.theme;
  root.dataset.theme = th; root.dataset.glass = set.glass; root.lang = set.lang; root.classList.toggle('calm', calm());
  $('#scene').style.backgroundImage = `url(art/scene-${th}.webp)`; document.title = T.name;
  $('meta[name=theme-color]').content = { day: '#efe3c8', twilight: '#16130f', night: '#0a1822' }[th];
}
const keep = () => store.set('settings', set);
function nav() {
  $('#nav').className = 'glass';
  $('#nav').innerHTML = ['portal', 'systems', 'deck', 'journal', 'settings'].map(n => `<button data-go="${n}" ${screen === n ? 'aria-current="page"' : ''}>${svg(n)}<span>${T.nav[n]}</span></button>`).join('');
}
function go(name, push = true) {
  if (screen === 'session' && name !== 'session' && name !== 'end') closeSession();
  screen = name; document.body.dataset.screen = name; if (sheet.open) sheet.close();
  if (push) history.pushState({ s: name, sub: pick.sub }, '', '');
  render(); scrollTo(0, 0); main.focus({ preventScroll: true });
}
addEventListener('popstate', e => { const s = e.state?.s || 'portal'; pick.sub = e.state?.sub || 'where'; go(['session', 'end', 'intro'].includes(s) ? 'portal' : s, false); });
const render = () => { look(); nav(); main.innerHTML = VIEW[screen](); AFTER[screen]?.(); setK(); };
const setK = () => { const v = screen === 'session' ? ses.intensity : pick.intensity; root.style.setProperty('--k', v / 9); };

const intensityRow = v => `<div class="int"><div class="lab"><span>${T.intensity}</span><b id="lvl">${level(v)}</b></div><div class="slide"><button class="plus" data-a="plus" aria-label="${T.stronger}">+</button><input id="slider" type="range" min="0" max="9" step="0.1" value="${v}" style="--v:${v / .09}" aria-label="${T.intensity}" aria-valuetext="${level(v)}"></div></div>`;
const rings = n => `<svg class="rings" viewBox="0 0 44 44" aria-hidden="true">${[1, 2, 3, 4, 5].map(i => { const r = 3.9 * i; return `<path class="${i <= n ? 'on' : ''}" d="M22 ${22 - r}L${22 + r} 22 22 ${22 + r} ${22 - r} 22z"/>`; }).join('')}</svg>`;
const chip = (on, act, label, extra = '') => `<button class="chip" data-a="${act}" aria-pressed="${on}" ${extra}>${label}</button>`;

const VIEW = {
  intro() {
    const [h, p] = T.intro[introAt], last = introAt === 2;
    return `<section class="intro"><div class="glass"><h1>${h}</h1><p>${p}</p><div class="dots" aria-hidden="true">${[0, 1, 2].map(i => `<i class="${i === introAt ? 'on' : ''}"></i>`).join('')}</div>
    <div class="acts">${last ? '<span></span>' : `<button class="btn quiet" data-a="skip">${T.skip}</button>`}<button class="btn" data-a="introNext">${last ? T.start : T.next}</button></div></div></section>`;
  },
  portal() {
    const row = (n, img) => `<button class="row glass" data-go="${n}"><img src="${art(img, 'thumbs')}" alt=""><span><b>${T.rows[n][0]}</b><span>${T.rows[n][1]}</span></span>${svg('fwd')}</button>`;
    return `<section class="portal"><div class="tt"><h1>${T.name}</h1><p class="tag">${T.tagline}</p></div>
    <div class="hero"><button class="gem" id="gem" aria-label="${T.press}"><i></i></button><p class="gemnote">${T.press}</p></div>
    <div class="rows">${row('systems', 41)}${row('deck', 35)}${row('journal', 83)}</div></section>`;
  },
  systems() {
    const keys = Object.keys(SYSTEMS), pos = [[0, 0], [1, 0], [2, 0], [.5, 1], [1.5, 1], [0, 2], [1, 2], [2, 2], [.5, 3], [1.5, 3]], s = pick.system;
    return `<section class="work ${s ? 'has' : ''}" data-sub="${s ? pick.sub : 'where'}"><div class="where"><header class="head"><div><p class="step">${T.step[0]}</p><h1>${T.pick}</h1></div></header>
    <div class="hive ${s ? 'has' : ''}">${keys.map((k, i) => `<button class="hex" data-hex="${k}" style="--x:${pos[i][0]};--y:${pos[i][1]}" aria-pressed="${s === k}" aria-label="${T.sys[k][0]}. ${T.sys[k][1]}. ${T.cards(poolFor(CARDS, k).length)}${s === k ? '. ' + T.intensity + ' ' + level(pick.intensity) : ''}"><img src="art/systems/${k}.webp" alt=""><span>${T.sys[k][0]}</span><em>${num(pick.intensity)}</em></button>`).join('')}</div>
    <p class="foot">${s ? T.again + '. ' + T.resetHint + '.' : T.foot}</p></div>
    ${s ? `<div class="tray glass"><div><b>${T.sys[s][0]}</b><span>${T.intensity} ${level(pick.intensity)}</span></div><button class="btn" data-a="cont">${T.cont}</button></div>` : ''}
    <div class="compose">${s ? compose() : ''}</div></section>`;
  },
  session() {
    return `<section class="sess" id="sess"><div class="wash" id="wash"></div><header class="top"><b id="where"></b><time id="left"></time></header>
    <div class="stage" id="stage"><div class="body"><canvas id="dim"></canvas><canvas id="lit"></canvas><div class="art" id="art"></div></div>${ses.cards.length > 1 ? icon('back', 'prev', T.prev, 'turn l') + icon('fwd', 'next', T.nextCard, 'turn r') : ''}</div>
    <div class="words"><h1 id="ttl"></h1><p class="ph" id="phr"></p><p class="guide" id="guide"></p><p class="cue" id="cue" aria-hidden="true"></p></div>
    <div class="dock glass">${intensityRow(ses.intensity)}<div class="keys">${icon(ses.bed === 'silence' ? 'mute' : 'sound', 'sound', T.sound)}<button class="btn quiet" data-a="pause" id="pause">${T.pause}</button><button class="btn quiet" data-a="too">${T.too}</button><button class="btn" data-a="end">${T.end}</button></div></div></section>`;
  },
  end() {
    return `<section class="narrow"><header class="head"><div><p class="step">${place(draft.system, draft.organ)} · ${T.lay[draft.layer][0]} · ${T.minutesShort(draft.minutes)} · ${level(draft.intensity)}</p><h1>${draft.done ? T.endTitle : T.endEarly}</h1></div></header>
    <div class="card glass"><div class="sum">${draft.cards.map(id => `<img src="${art(id, 'thumbs')}" alt="${esc(card(id).t[set.lang])}">`).join('')}</div>
    <label for="note"><b>${T.note}</b></label><textarea id="note"></textarea><p class="hint">${T.noteHint}</p><div class="acts" style="margin-top:18px"><button class="btn" data-a="save">${T.save}</button><button class="btn quiet" data-a="repeat">${T.again2}</button></div></div></section>`;
  },
  deck() {
    return `<header class="head"><div><p class="step" id="count"></p><h1>${T.rows.deck[0]}</h1></div></header><div class="find"><input id="q" type="search" placeholder="${T.search}" aria-label="${T.search}" value="${esc(deckQ)}">
    <div class="chips">${chip(!deckS, 'sys:', T.all)}${Object.keys(SYSTEMS).map(k => chip(deckS === k, 'sys:' + k, T.sys[k][0])).join('')}</div></div><div class="deck" id="grid"></div>`;
  },
  journal() {
    const j = store.get('journal', []);
    return `<section class="narrow"><header class="head"><h1>${T.rows.journal[0]}</h1></header>${j.length ? j.map((e, i) => `<article class="card glass entry"><img src="${art(e.cards[0], 'thumbs')}" alt=""><div><b>${place(e.system, e.organ)}</b><div class="hint">${new Date(e.at).toLocaleDateString(set.lang, { day: 'numeric', month: 'long', year: 'numeric' })}<br>${T.lay[e.layer][0]} · ${T.minutesShort(e.minutes)} · ${level(e.intensity)}</div>${e.note ? `<p>${esc(e.note)}</p>` : ''}</div>${icon('del', 'del:' + i, T.del)}</article>`).join('') + `<p style="margin-top:20px"><button class="btn quiet" data-a="export">${T.exportJ}</button></p>` : `<div class="card glass"><p>${T.journalEmpty}</p><p style="margin-top:16px"><button class="btn" data-go="systems">${T.beginSession}</button></p></div>`}</section>`;
  },
  settings() {
    const S = T.set, group = (title, key, opts) => `<div class="card glass opt"><h2>${title}</h2><div class="chips">${Object.entries(opts).map(([v, l]) => chip(set[key] === v, `set:${key}:${v}`, l)).join('')}</div></div>`;
    const tog = (key, l) => `<button class="toggle" role="switch" aria-checked="${set[key]}" data-a="tog:${key}"><span>${l}</span><i aria-hidden="true"></i></button>`;
    const w = wear || wearable.snapshot();
    return `<section class="narrow"><header class="head"><h1>${T.nav.settings}</h1></header>${group(S.lang, 'lang', LANGS)}${group(S.theme, 'theme', S.themes)}${group(S.glass, 'glass', S.glasses)}
    <div class="card glass" style="padding:14px 0 8px"><div style="padding:0 20px"><label for="vol">${S.volume}</label><input id="vol" type="range" min="0" max="1" step="0.05" value="${set.volume}" style="width:100%;--v:${set.volume * 100}"></div>${tog('follow', S.follow)}${tog('haptic', S.haptic)}${tog('motion', S.motion)}</div>
    <div class="card glass opt"><h2>${S.wear}</h2>${!w.available ? `<p class="hint">${S.wearNone}</p>` : w.state === 'connected' ? `${w.records.length ? w.records.map(r => `<p>${S.wearMetrics[r.metric]}: <b>${num(r.value)} ${r.unit}</b> <span class="hint">${new Date(r.timestamp).toLocaleString(set.lang)}</span></p>`).join('') : `<p>${w.issue ? S.wearError : S.wearEmpty}</p>`}<div class="chips">${chip(false, 'wear:read', S.wearRead)}${chip(false, 'wear:off', S.wearOff)}</div>` : `${w.state === 'denied' ? `<p>${S.wearDenied}</p>` : w.state === 'error' ? `<p>${S.wearError}</p>` : ''}<div class="chips">${chip(false, 'wear:on', S.wearConnect)}</div>`}</div>
    <div class="card glass opt"><p>${T.intro[2][1]}</p><div class="chips">${chip(false, 'replay', S.replay)}</div><h2>${S.credits}</h2><p class="hint">${T.credits}</p></div></section>`;
  },
};
const card = id => CARDS[id - 1];
function compose() {
  const s = pick.system, orgs = SYSTEMS[s].organs, pool = poolFor(CARDS, s, pick.organ).length, count = Math.min(pick.count, pool);
  const grp = (t, inner) => `<fieldset><legend>${t}</legend>${inner}</fieldset>`;
  return `<div class="backrow head" style="margin:0">${icon('back', 'where', T.back)}<h1>${T.sys[s][0]}</h1></div>
  <div class="banner"><img src="art/systems/${s}.webp" alt=""><div><h2>${place(s, pick.organ)}</h2><p>${T.sys[s][1]}</p></div></div>
  ${grp(T.step[0], `<div class="chips">${orgs.length > 1 ? chip(!pick.organ, 'org:', T.whole) : ''}${orgs.map(o => chip(pick.organ === o || orgs.length === 1, 'org:' + o, T.org[o][0])).join('')}</div>`)}
  ${grp(T.step[1], `<div class="layers">${LAYERS.map((l, i) => `<button class="layer" data-a="lay:${l}" aria-pressed="${pick.layer === l}">${rings(i + 1)}<span><b>${T.lay[l][0]}</b><small>${T.lay[l][1]}</small></span></button>`).join('')}</div>`)}
  ${grp(T.step[2], `<div class="pair"><div class="chips">${COUNTS.map(n => chip(count === n || (count < n && n === pick.count), 'cnt:' + n, T.cards(n), n > pool && n !== COUNTS.find(c => c >= pool) ? 'disabled' : '')).join('')}</div><div class="chips">${LENGTHS.map(n => chip(pick.minutes === n, 'min:' + n, T.minutes(n))).join('')}</div></div>${pick.count > pool ? `<p class="hint" style="margin-top:8px">${T.fewer(pool)}</p>` : ''}`)}
  <div class="card glass">${intensityRow(pick.intensity)}</div><button class="btn" data-a="begin">${T.beginSession}</button>`;
}
function grid() {
  const q = deckQ.trim().toLocaleLowerCase(), l = CARDS.filter(c => (!deckS || c.s === deckS) && (!q || (c.t[set.lang] + ' ' + c.p[set.lang] + ' ' + T.org[c.o][0] + ' ' + T.sys[c.s][0]).toLocaleLowerCase().includes(q)));
  $('#count').textContent = T.found(l.length);
  $('#grid').innerHTML = l.map(c => `<button class="dc" data-card="${c.id}"><img src="${art(c.id, 'thumbs')}" alt="" loading="lazy" width="320" height="480"><b>${c.t[set.lang]}</b><small>${T.org[c.o][0]}</small></button>`).join('') || `<p style="grid-column:1/-1">${T.none}</p>`;
}
const AFTER = {
  deck: grid,
  portal() { hold($('#gem'), () => gemPress(), resetPick); },
  systems() { main.querySelectorAll('.hex').forEach(h => hold(h, () => hexPress(h.dataset.hex), resetPick)); },
  session: mountSession,
};
// Short press acts, a press held for 0.7 s returns to zero.
function hold(el, tap, long) {
  let t = 0, fired = false; const off = () => clearTimeout(t);
  el.addEventListener('pointerdown', () => { fired = false; t = setTimeout(() => { fired = true; long(); }, 700); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(n => el.addEventListener(n, off));
  el.addEventListener('contextmenu', e => e.preventDefault());
  el.addEventListener('click', () => { if (fired) fired = false; else tap(); });
}
function resetPick() { pick.intensity = 0; buzz(60); render(); say(T.intensity + ' ' + level(0)); }
function gemPress() { pick.sub = 'where'; buzz(30); go('systems'); }
function hexPress(k) {
  if (pick.system === k) { pick.intensity = pressAgain(pick.intensity); buzz([20, 40, 20]); }
  else { Object.assign(pick, { system: k, organ: null, first: null }); buzz(30); }
  render(); main.querySelector(`[data-hex=${k}]`)?.focus({ preventScroll: true }); say(`${T.sys[k][0]}. ${T.intensity} ${level(pick.intensity)}`);
}
function setIntensity(v) {
  v = clampIntensity(v); if (screen === 'session') { ses.intensity = v; $('#sess').className = 'sess ' + band(v) + (calm() ? ' still' : ''); volume(); } else pick.intensity = v;
  const s = $('#slider'); if (s) { s.value = v; s.style.setProperty('--v', v / .09); s.setAttribute('aria-valuetext', level(v)); $('#lvl').textContent = level(v); }
  const em = main.querySelector('.hex[aria-pressed=true] em'); if (em) em.textContent = num(v);
  setK();
}
const volume = () => sound.volume(set.follow ? set.volume * (0.3 + 0.7 * ses.intensity / 9) : set.volume);

/* session */
let raf = 0, lock = null;
function begin() {
  const cards = drawSpread(CARDS, pick);
  ses = { system: pick.system, organ: pick.organ, layer: pick.layer, intensity: pick.intensity, cards, tl: makeTimeline(cards.length, pick.minutes), t: 0, spent: 0, last: performance.now(), paused: false, bed: store.get('bed-' + pick.system, SYSTEMS[pick.system].bed), at: -1, key: '', phase: '', sew: 0 };
  go('session'); volume(); sound.play(ses.bed);
  navigator.wakeLock?.request('screen').then(l => { if (ses) lock = l; else l.release(); }).catch(() => {});
}
function mountSession() {
  cancelAnimationFrame(raf); ses.at = -1; ses.key = ses.phase = ''; fit(); room.disconnect(); room.observe($('#stage')); setIntensity(ses.intensity); ses.last = performance.now(); frame(ses.last);
}
function fit() {
  if (!ses || !$('#stage')) return;
  const b = $('#stage').getBoundingClientRect(), D = depth(LAYERS.indexOf(ses.layer) + 1), w = Math.floor(Math.min((b.width - 12) / (48 + D * 2), (b.height - 6) / (72 + D * 2)) * 48);
  Object.assign($('#art').style, { width: w + 'px', height: w * 1.5 + 'px' }); const n = LAYERS.indexOf(ses.layer) + 1;
  drawBorder($('#dim'), ses.system, n, w, false); drawBorder($('#lit'), ses.system, n, w, true);
}
// The words under the card change length, so the card is measured against what is left.
const room = new ResizeObserver(() => { if (screen === 'session') fit(); });
function showCard(i) {
  if (ses.at === i) return; const first = ses.at < 0; ses.at = i; ses.sew = 0; const c = ses.cards[i], box = $('#art'), im = new Image();
  im.src = art(c.id); im.alt = c.t[set.lang]; im.decode().catch(() => {}).then(() => { if (!im.isConnected) return; box.querySelectorAll('img').forEach(x => x !== im && (x.classList.remove('on'), setTimeout(() => x.remove(), 2600))); im.classList.add('on'); });
  box.append(im); $('#wash').style.backgroundImage = `url(${art(c.id, 'thumbs')})`;
  $('#ttl').textContent = c.t[set.lang]; $('#phr').textContent = c.p[set.lang];
  $('#where').textContent = `${place(ses.system, ses.organ)} · ${T.lay[ses.layer][0]}${ses.cards.length > 1 ? ' · ' + T.cardOf(i + 1, ses.cards.length) : ''}`;
  if (!first) sound.nextTake(); say(`${c.t[set.lang]}. ${c.p[set.lang]}`);
}
function frame(now) {
  if (screen !== 'session' || !ses) return;
  const dt = Math.min(1.5, Math.max(0, (now - ses.last) / 1000)); ses.last = now; if (!ses.paused) { ses.t += dt; ses.spent += dt; }
  const cue = cueAt(ses.tl, ses.t); if (!cue) return finish(true);
  showCard(cue.card);
  const g = guideAt(cue, ses.t); if (g + cue.card !== ses.key) { ses.key = g + cue.card; const o = ses.organ || ses.cards[cue.card].o; $('#guide').textContent = g === 'place' ? T.org[o][1] : g === 'layer' ? T.lay[ses.layer][2] : T[g]; }
  const b = breathAt(SYSTEMS[ses.system].breath, ses.t), st = $('#sess').style;
  if (b.phase !== ses.phase) { ses.phase = b.phase; $('#cue').textContent = T.breath[b.phase]; if (set.haptic && !ses.paused && ses.intensity >= 4 && b.phase !== 'hold') buzz(b.phase === 'in' ? 40 : 20); }
  ses.sew = Math.min(1, ses.sew + (ses.paused ? 0 : dt / 14));
  st.setProperty('--b', calm() ? .5 : b.amount.toFixed(3)); st.setProperty('--sew', calm() ? 1 : ses.sew.toFixed(4));
  const left = Math.max(0, Math.ceil(ses.tl.total - ses.t)), lt = T.left(`${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`); if ($('#left').textContent !== lt) $('#left').textContent = lt;
  raf = requestAnimationFrame(frame);
}
function jump(d) { const n = ses.cards.length, i = (ses.at + d + n) % n; ses.t = ses.tl.cues.find(c => c.kind === 'work' && c.card === i).start; }
function pause(on = !ses.paused) { ses.paused = on; on ? sound.pause() : sound.resume(); $('#pause').textContent = on ? T.resume : T.pause; }
function closeSession() { cancelAnimationFrame(raf); sound.stop(); lock?.release().catch(() => {}); lock = null; ses = null; }
function finish(done) {
  draft = { at: Date.now(), system: ses.system, organ: ses.organ, layer: ses.layer, intensity: ses.intensity, minutes: Math.max(1, Math.round(ses.spent / 60)), cards: ses.cards.map(c => c.id), done };
  closeSession(); pick.intensity = 0; buzz(50); go('end');
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && screen === 'session') navigator.wakeLock?.request('screen').then(l => lock = l).catch(() => {}); });

/* sheets */
function openSheet(html) { sheet.innerHTML = html; sheet.showModal(); sheet.scrollTop = 0; }
sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });
function cardSheet(id) {
  const c = card(id);
  openSheet(`<div class="one"><img src="${art(id)}" alt="" width="600" height="900"><div><h2>${c.t[set.lang]}</h2><p class="ph">${c.p[set.lang]}</p><p class="meta">${T.org[c.o][0]} · ${T.sys[c.s][1]}</p><div class="acts"><button class="btn" data-a="work:${id}">${T.work}</button><button class="btn quiet" data-a="close">${T.close}</button></div></div></div>`);
}
async function exportJournal() {
  const txt = store.get('journal', []).map(e => `${new Date(e.at).toLocaleString(set.lang)}\n${place(e.system, e.organ)} · ${T.lay[e.layer][0]} · ${T.minutesShort(e.minutes)} · ${T.intensity} ${level(e.intensity)}\n${e.cards.map(i => card(i).t[set.lang]).join(', ')}${e.note ? '\n' + e.note : ''}`).join('\n\n');
  const f = new File([txt], 'resonance-journal.txt', { type: 'text/plain' });
  try { if (navigator.canShare?.({ files: [f] })) return await navigator.share({ files: [f] }); } catch (e) { if (e.name === 'AbortError') return; }
  if (globalThis.Capacitor || self !== top) { await navigator.clipboard.writeText(txt); return openSheet(`<div class="card"><p>${T.exported}</p><p style="margin-top:16px"><button class="btn" data-a="close">${T.close}</button></p></div>`); }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
const saveEntry = () => { draft.note = $('#note').value.trim(); store.set('journal', [draft, ...store.get('journal', [])]); };
const DO = {
  skip() { set.seen = true; keep(); go('portal'); }, introNext() { if (introAt < 2) { introAt++; render(); main.focus(); } else DO.skip(); },
  replay() { introAt = 0; go('intro'); }, cont() { pick.sub = 'compose'; go('systems'); }, where() { pick.sub = 'where'; go('systems'); },
  org(v) { pick.organ = SYSTEMS[pick.system].organs.length > 1 ? v || null : null; pick.first = null; redo('org:' + v); }, lay(v) { pick.layer = v; redo('lay:' + v); }, cnt(v) { pick.count = +v; redo('cnt:' + v); }, min(v) { pick.minutes = +v; redo('min:' + v); },
  begin, plus() { setIntensity(pressAgain(screen === 'session' ? ses.intensity : pick.intensity)); buzz([20, 40, 20]); },
  too() { setIntensity(tooIntense(ses.intensity)); buzz(20); }, end() { finish(false); }, pause() { pause(); }, prev() { jump(-1); }, next() { jump(1); },
  sound() { openSheet(`<div class="card"><h2 style="margin-bottom:14px;font-size:1.6rem">${T.sound}</h2><div class="chips">${[...BEDS, 'silence'].map(b => chip(ses.bed === b, 'bed:' + b, T.beds[b])).join('')}</div></div>`); },
  bed(v) { ses.bed = v; store.set('bed-' + ses.system, v); if (!ses.paused) sound.play(v); else { sound.play(v).then(() => ses?.paused && sound.pause()); } main.querySelector('[data-a=sound]').innerHTML = svg(v === 'silence' ? 'mute' : 'sound'); sheet.close(); },
  save() { saveEntry(); go('journal'); }, repeat() { saveEntry(); Object.assign(pick, { system: draft.system, organ: draft.organ, layer: draft.layer, sub: 'compose' }); go('systems'); },
  sys(v) { deckS = v || null; main.querySelectorAll('.find .chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.a === 'sys:' + v)); grid(); }, close() { sheet.close(); },
  work(id) { const c = card(+id); Object.assign(pick, { system: c.s, organ: SYSTEMS[c.s].organs.length > 1 ? c.o : null, first: c.id, count: 1, sub: 'compose' }); go('systems'); },
  del(i) { openSheet(`<div class="card"><p>${T.delAsk}</p><div class="acts" style="margin-top:16px"><button class="btn" data-a="delYes:${i}">${T.del}</button><button class="btn quiet" data-a="close">${T.cancel}</button></div></div>`); },
  delYes(i) { const j = store.get('journal', []); j.splice(+i, 1); store.set('journal', j); sheet.close(); render(); }, export: exportJournal,
  set(k, v) { set[k] = v; T = TEXT[set.lang]; keep(); redo(`set:${k}:${v}`); }, tog(k) { set[k] = !set[k]; keep(); redo('tog:' + k); },
  async wear(v) { wear = v === 'on' ? await wearable.connect([...wearableMetrics]) : v === 'off' ? wearable.disconnect() : await wearable.readLatest(); if (v === 'on' && wear.state === 'connected') wear = await wearable.readLatest(); if (screen === 'settings') render(); },
};
function redo(a) { const y = scrollY; render(); scrollTo(0, y); main.querySelector(`[data-a="${a}"]`)?.focus({ preventScroll: true }); }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-go],[data-a],[data-card]'); if (!b) return;
  if (b.dataset.go) { if (b.dataset.go === 'systems') pick.sub = 'where'; return go(b.dataset.go); }
  if (b.dataset.card) return cardSheet(+b.dataset.card);
  const [n, ...a] = b.dataset.a.split(':'); DO[n](...a);
});
document.addEventListener('input', e => {
  if (e.target.id === 'slider') setIntensity(e.target.value);
  if (e.target.id === 'q') { deckQ = e.target.value; grid(); }
  if (e.target.id === 'vol') { set.volume = +e.target.value; e.target.style.setProperty('--v', set.volume * 100); keep(); }
});
addEventListener('keydown', e => { if (screen === 'session' && !sheet.open && e.target.tagName !== 'INPUT' && e.target.tagName !== 'BUTTON') { if (e.key === ' ') { e.preventDefault(); pause(); } if (e.key === 'ArrowRight') jump(1); if (e.key === 'ArrowLeft') jump(-1); } });
history.replaceState({ s: 'portal' }, ''); go(set.seen ? 'portal' : 'intro', false);
if ('serviceWorker' in navigator && location.protocol === 'https:' && !globalThis.Capacitor) navigator.serviceWorker.register('sw.js').catch(() => {});
