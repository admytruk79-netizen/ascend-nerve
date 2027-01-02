// Piano that answers the hand: it rises while the card is held, fades when it is let go, and waits where it stopped.
// Streamed through an <audio> element, so four minutes of music do not sit decoded in the phone's memory.
export function createMusic() {
  let ctx, gain, el, name = '', url = '', want = 0, rest = 0;
  async function load(next) {
    if (next === name) return true;
    name = next; clearTimeout(rest); el?.pause(); if (url) { URL.revokeObjectURL(url); url = ''; }
    if (!name || name === 'none') return true;
    if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); el = new Audio(); el.loop = true; gain = ctx.createGain(); gain.gain.value = 0; ctx.createMediaElementSource(el).connect(gain).connect(ctx.destination); }
    ctx.resume();
    try { const r = await fetch(`audio/${next}.mp3`); if (!r.ok) throw Error(next); const b = await r.blob(); if (name !== next) return false; url = URL.createObjectURL(b); el.onerror = () => { el.onerror = null; el.src = `audio/${next}.mp3`; if (want) el.play().catch(() => {}); }; el.src = url; level(want); return true; } catch { if (name === next) name = ''; return false; }
  }
  function level(v) {
    want = v; if (!ctx || !url) return; clearTimeout(rest);
    gain.gain.setTargetAtTime(v, ctx.currentTime, v ? 1.1 : .9);
    if (v) { ctx.resume(); if (el.paused) el.play().catch(() => {}); } else rest = setTimeout(() => el.pause(), 5000);
  }
  return { load, level, get state() { return { name, want, playing: !!el && !el.paused, at: el?.currentTime || 0 }; } };
}
