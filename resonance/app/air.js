// Slow points of light behind the glass: stars at night, warm dust at twilight, pale seeds by day.
const TONE = { night: ['226,234,255', .62], twilight: ['255,206,140', .5], day: ['255,255,255', .75] };
export function createAir(canvas, read) {
  const g = canvas.getContext('2d'), R = Math.random, P = Array.from({ length: 54 }, () => ({ x: R(), y: R(), r: .5 + R() * 1.5, v: .002 + R() * .007, a: R() * 6.3, s: .15 + R() * .35 }));
  // Depth: a few points float close to the eye, so they are large, soft and quick. The rest stay small and sharp.
  P.forEach((p, i) => { if (i % 6 === 0) { p.near = 1; p.r = 7 + R() * 13; p.v *= 2.4; } });
  let last = 0, t = 0;
  function draw(now) {
    requestAnimationFrame(draw); if (now - last < 32) return;
    const dt = Math.min(.1, (now - last) / 1000); last = now; const { theme, calm, lift } = read(); if (calm && t) return; t += dt;
    const d = Math.min(2, devicePixelRatio || 1), W = Math.round(innerWidth * d), H = Math.round(innerHeight * d); if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    g.clearRect(0, 0, W, H); const [rgb, max] = TONE[theme];
    for (const p of P) {
      p.y -= p.v * dt * (1 + 9 * lift); if (p.y < -.02) { p.y = 1.02; p.x = R(); }
      const a = max * (.45 + .55 * Math.sin(p.a + t * p.s * 2)) * (1 + .5 * lift), x = (p.x + .012 * Math.sin(p.a + t * .2)) * W; if (a <= 0) continue;
      const y = p.y * H, r = p.r * d * (1 + .5 * lift), ink = k => `rgba(${rgb},${Math.min(.9, a * k)})`;
      if (p.near) { const s = g.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, ink(.2)); s.addColorStop(.72, ink(.17)); s.addColorStop(1, ink(0)); g.fillStyle = s; } else g.fillStyle = ink(1);
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
  }
  requestAnimationFrame(draw);
}
