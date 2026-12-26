import test from 'node:test';
import assert from 'node:assert/strict';
import {windDownAssets,createWindDownTimeline,windDownAppearance} from './wind-down.mjs';
import {createPlayback} from './playback.mjs';
test('ten distinct reused originals, separate from 108/12 key IDs',()=>{
 assert.equal(windDownAssets.length,10);assert.equal(new Set(windDownAssets.map(a=>a.media.art)).size,10);
 assert.ok(windDownAssets.every((a,i)=>a.id==='wind-down-'+(i+1)&&a.media.art.endsWith('/wd'+(i+1)+'.webp')));
});
test('all ten scenes and silent cues at each original duration',()=>{
 for(const minutes of [10,20,30]){const t=createWindDownTimeline(minutes);assert.equal(t.duration,minutes*60);assert.equal(t.cues.length,10);
 let end=0;for(const c of t.cues){assert.equal(c.start,end);assert.ok(c.end>c.start);assert.equal(c.audio.musicGain,0);assert.equal(c.audio.natureGain,0);assert.equal(c.visual.flash,false);end=c.end;}assert.equal(end,t.duration);
 const p=createPlayback();p.load(t);p.play();p.seek(t.duration-1);assert.equal(p.snapshot().index,9);}
 assert.throws(()=>createWindDownTimeline(4));
});
test('light diminishes continuously and final image fades to black',()=>{
 let p=windDownAppearance(0,600);for(let t=1;t<=600;t++){const x=windDownAppearance(t,600);assert.ok(x.light<=p.light&&x.darkness>=p.darkness);p=x;}
 assert.deepEqual(p,{darkness:1,light:0});
});
