// The app opens offline after one visit; artwork and sound fill in behind it.
const V = 'resonance-10', pad = n => String(n).padStart(3, '0');
const SHELL = ['./', 'index.html', 'app.css', 'app.js', 'cards.js', 'text.js', 'engine.js', 'sound.js', 'stitch.js', 'haptics.js', 'air.js', 'music.js', 'marks.js', 'plan.js', 'membership.js', ...['ruzha', 'sun', 'corner', 'corner-day', 'gap-a', 'gap-b'].map(s => `art/${s}.webp`), 'wearable.js', 'manifest.webmanifest',
  ...['latin-wght-normal', 'cyrillic-wght-normal', 'latin-wght-italic', 'cyrillic-wght-italic'].map(f => `fonts/eb-garamond-${f}.woff2`), ...['latin-400', 'cyrillic-400', 'latin-600', 'cyrillic-600'].map(f => `fonts/inter-${f}-normal.woff2`),
  ...['day', 'twilight', 'night'].map(s => `art/view-${s}.webp`), ...['nervous', 'digestive', 'endocrine', 'circulatory', 'musculoskeletal', 'immune', 'urinary', 'respiratory', 'reproductive', 'skin'].map(s => `art/systems/${s}.webp`)];
const REST = [...Array.from({ length: 108 }, (_, i) => `art/thumbs/${pad(i + 1)}.webp`), ...Array.from({ length: 108 }, (_, i) => `art/cards/${pad(i + 1)}.webp`), ...['rain', 'sea', 'wind', 'drum'].flatMap(b => [1, 2].map(n => `audio/${b}-${n}.mp3`)), 'audio/bach.mp3', 'audio/schubert.mp3'];
addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => skipWaiting())); });
addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('resonance-') && n !== V).map(n => caches.delete(n)))).then(() => clients.claim()).then(fill)); });
async function fill() { const c = await caches.open(V); for (const u of REST) if (!await c.match(u)) await c.add(u).catch(() => {}); }
addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(V).then(c => c.put(e.request, copy)); } return r; })));
});
