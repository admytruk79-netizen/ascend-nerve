// The embroidered border round a session card. One row of pattern per layer: Physical has one, I has five.
const INK = { r: [178, 38, 42], g: [214, 168, 84], c: [240, 228, 200], e: [32, 104, 78], b: [44, 74, 140] };
const PAL = { nervous: 'gbc', digestive: 'ger', endocrine: 'grc', circulatory: 'reg', musculoskeletal: 'egc', immune: 'rcb', urinary: 'bcg', respiratory: 'gcb', reproductive: 'rec', skin: 'rcr' };
export const depth = layer => 1 + layer * 2;
// One colour for a stitch: i along the edge (repeats every 12), d outwards from the card.
function cell(sys, i, d, D) {
  const [a, b, c] = PAL[sys], u = Math.abs((i % 12) - 6), v = d - 1;
  if (d === 0) return i % 2 ? a : null;
  if (d === D - 1) return (i % 4) < 2 ? a : b;
  const k = (() => { switch (sys) {
    case 'urinary': case 'nervous': { const w = Math.round(3 * (1 + Math.sin(i * Math.PI / 6))); return (v + w) % 4; }
    case 'respiratory': case 'musculoskeletal': return (v + (i % 12)) % 4 === 0 ? 0 : (v + 12 - (i % 12)) % 6 === 0 ? 1 : 3;
    case 'skin': return u === 0 || v % 4 === u % 4 ? 0 : (u + v) % 5 === 0 ? 1 : 3;
    default: return (u + v) % 6 === 0 ? 0 : Math.abs(u - v) % 6 === 0 ? 1 : u + v === 3 ? 2 : 3;
  } })();
  return k === 0 ? a : k === 1 ? b : k === 2 ? c : null;
}
function star(x, y, D, [a, b]) {
  const m = (D - 1) / 2, dx = Math.abs(x - m), dy = Math.abs(y - m);
  if (dx + dy < 1) return b; if (dx === dy || dx + dy === m || (dx * dy === 0)) return a; return null;
}
export function drawBorder(canvas, sys, layer, cardW, lit) {
  const s = cardW / 48, D = depth(layer), W = 48 + D * 2, H = 72 + D * 2, dpr = Math.min(3, window.devicePixelRatio || 1);
  canvas.width = W * s * dpr; canvas.height = H * s * dpr; canvas.style.width = W * s + 'px'; canvas.style.height = H * s + 'px';
  const x = canvas.getContext('2d'); x.scale(s * dpr, s * dpr); x.lineCap = 'round';
  for (let cy = 0; cy < H; cy++) for (let cx = 0; cx < W; cx++) {
    const l = cx < D, r = cx >= D + 48, t = cy < D, b = cy >= D + 72; let k = null;
    if (!(l || r || t || b)) continue;
    if ((l || r) && (t || b)) k = star(l ? cx : cx - D - 48, t ? cy : cy - D - 72, D, PAL[sys]);
    else if (t || b) k = cell(sys, cx - D, t ? D - 1 - cy : cy - D - 72, D);
    else k = cell(sys, cy - D, l ? D - 1 - cx : cx - D - 48, D);
    const n = ((cx * 73 + cy * 151) % 17) / 17 - 0.5;
    if (!k) { if (!lit) { x.fillStyle = `rgb(${10 + n * 5},${27 + n * 8},${37 + n * 9})`; x.fillRect(cx, cy, 1.03, 1.03); x.fillStyle = 'rgba(190,200,190,.07)'; x.fillRect(cx + .1, cy + .42, .8, .12); } continue; }
    if (!lit) { x.fillStyle = `rgb(9,24,33)`; x.fillRect(cx, cy, 1.03, 1.03); }
    const m = lit ? 1.25 + n * 0.25 : 0.62 + n * 0.16;
    const col = (q, z = 1) => `rgb(${INK[k].map(v => Math.min(255, v * m * q + (lit ? 26 * z : 0)) | 0)})`;
    for (const [x0, y0, x1, y1, q] of [[.16, .84, .84, .16, .8], [.16, .16, .84, .84, 1.08]]) {
      x.strokeStyle = 'rgba(0,0,0,.45)'; x.lineWidth = .44; line(x, cx + x0, cy + y0 + .07, cx + x1, cy + y1 + .07);
      x.strokeStyle = col(q); x.lineWidth = .34; line(x, cx + x0, cy + y0, cx + x1, cy + y1);
      x.strokeStyle = `rgba(255,255,255,${lit ? .34 : .14})`; x.lineWidth = .08; line(x, cx + x0 + .05, cy + y0 - .07, cx + x1 - .05, cy + y1 - .05);
    }
  }
}
function line(x, a, b, c, d) { x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); }
