import test from 'node:test';
import assert from 'node:assert/strict';
import {createPlayback} from './playback.mjs';
const cue=(start,end,art)=>({start,end,asset:{media:{art}},visual:{motion:'slow',depth:.2,lightVariation:.1},audio:{natureGain:.2,musicGain:.1}});
const timeline={duration:20,cues:[cue(0,10,'original.webp'),cue(10,20,null)]};
test('playback starts only after play, preserves timing and exposes missing art',()=>{
 let now=0,frames=[],stops=[];const p=createPlayback({clock:()=>now,onFrame:f=>frames.push(f),onStop:s=>stops.push(s)});
 p.load(timeline);assert.equal(frames.length,0);p.play();assert.equal(frames[0].asset.media.art,'original.webp');
 now=10000;p.tick();assert.equal(frames.at(-1).unresolved,true);
 p.pause();now=50000;p.tick();assert.equal(p.snapshot().elapsed,10);
 p.play();now=60000;p.tick();assert.equal(p.snapshot().state,'finished');assert.deepEqual(stops,['paused','finished']);
});
test('mute, reduced motion, seek and explicit stop',()=>{
 let now=0,frames=[],stops=[];const p=createPlayback({clock:()=>now,onFrame:f=>frames.push(f),onStop:s=>stops.push(s)});
 p.load(timeline);p.play();p.setSound(false);p.setReducedMotion(true);
 assert.equal(frames.at(-1).audio.musicGain,0);assert.equal(frames.at(-1).visual.motion,'still');
 p.seek(15);assert.equal(frames.at(-1).offset,5);p.stop();assert.equal(p.snapshot().state,'stopped');assert.equal(stops.at(-1),'stopped');
});
test('rejects incomplete and non-contiguous timelines; inactive stays ready',()=>{
 const p=createPlayback();assert.throws(()=>p.load({duration:20,cues:[cue(0,9,'a'),cue(10,20,'b')]}));
 p.load({duration:0,cues:[]});assert.equal(p.play().state,'ready');
});
