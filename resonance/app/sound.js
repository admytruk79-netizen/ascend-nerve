// Natural recordings only. Each bed has two takes; changing card fades into the other one.
const FADE = 4;
export function createSound() {
  let ctx, master, bed = null, take = 0, level = 0.5, voice = null; const cache = {};
  async function buffer(name) {
    return cache[name] ||= fetch(`audio/${name}.mp3`).then(r => { if (!r.ok) throw Error(name); return r.arrayBuffer(); }).then(b => ctx.decodeAudioData(b)).catch(e => { delete cache[name]; throw e; });
  }
  function start(buf, me) {
    if (me.dead) return;
    const src = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime;
    src.buffer = buf; src.connect(g).connect(me.out);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + FADE);
    g.gain.setValueAtTime(1, t + buf.duration - FADE); g.gain.linearRampToValueAtTime(0, t + buf.duration);
    src.start(); me.src.push(src); if (me.src.length > 2) me.src.shift();
    me.timer = setTimeout(() => start(buf, me), (buf.duration - FADE) * 1000);
  }
  function drop(v, secs = FADE) {
    if (!v) return; v.dead = true; clearTimeout(v.timer);
    const t = ctx.currentTime; v.out.gain.cancelScheduledValues(t); v.out.gain.setValueAtTime(v.out.gain.value, t); v.out.gain.linearRampToValueAtTime(0, t + secs);
    setTimeout(() => { v.src.forEach(s => { try { s.stop(); } catch {} }); v.out.disconnect(); }, secs * 1000 + 100);
  }
  async function play(name, other = false) {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (!master) { master = ctx.createGain(); master.gain.value = level; master.connect(ctx.destination); }
    ctx.resume();
    if (name === bed && !other && voice) return true;
    take = name === bed ? 1 - take : 0; bed = name;
    drop(voice); voice = null;
    if (!name || name === 'silence') return true;
    const me = voice = { out: ctx.createGain(), src: [], timer: 0, dead: false }; me.out.connect(master);
    try { start(await buffer(`${name}-${take + 1}`), me); return true; } catch { if (voice === me) voice = null; return false; }
  }
  return {
    play, nextTake: () => bed && bed !== 'silence' ? play(bed, true) : Promise.resolve(true),
    volume(v) { level = v; if (master) master.gain.setTargetAtTime(v, ctx.currentTime, 0.4); },
    pause() { ctx?.suspend(); }, resume() { ctx?.resume(); },
    stop() { if (ctx) { ctx.resume(); drop(voice, 2.5); } voice = null; bed = null; },
    get state() { return { bed, take, running: ctx?.state === 'running', playing: !!voice?.src.length }; },
  };
}
