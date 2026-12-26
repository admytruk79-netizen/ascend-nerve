import test from 'node:test';import assert from 'node:assert/strict';
import {createWearableCore} from './wearable.mjs';
const now=1000000;
test('no device means no permission or health record access',async()=>{const w=createWearableCore();assert.equal(w.snapshot().state,'unavailable');assert.deepEqual((await w.readLatest()).records,[]);assert.equal((await w.connect(['heartRate'])).state,'unavailable')});
test('explicit partial permission, latest permitted sample, HRV methods distinct',async()=>{
 const w=createWearableCore({clock:()=>now,provider:{requestReadPermission:async()=>['heartRate','heartRateVariability'],read:async()=>[
 {metric:'heartRate',value:65,unit:'bpm',timestamp:now-100},{metric:'heartRate',value:72,unit:'bpm',timestamp:now-500},
 {metric:'heartRateVariability',value:40,unit:'ms',method:'SDNN',timestamp:now-100},
 {metric:'heartRateVariability',value:38,unit:'ms',method:'RMSSD',timestamp:now-200},
 {metric:'sleep',value:430,unit:'minutes',timestamp:now-100},{metric:'heartRate',value:-5,unit:'bpm',timestamp:now}]}});
 assert.equal((await w.readLatest()).records.length,0);assert.equal((await w.connect(['heartRate','heartRateVariability','sleep'])).state,'connected');
 const r=await w.readLatest();assert.equal(r.records.length,3);assert.equal(r.records[0].value,65);assert.equal(r.records.some(x=>x.metric==='sleep'),false);assert.equal(w.disconnect().records.length,0);
});
test('denial, provider errors, late requests after disconnect',async()=>{
 let resolve;const w=createWearableCore({provider:{requestReadPermission:()=>new Promise(r=>resolve=r),read:async()=>{throw Error('revoked')}}});
 const p=w.connect(['heartRate']);w.disconnect();resolve(['heartRate']);assert.equal((await p).state,'disconnected');
 const q=w.connect(['heartRate']);resolve([]);assert.equal((await q).state,'denied');
 const x=w.connect(['heartRate']);resolve(['heartRate']);await x;assert.equal((await w.readLatest()).issue,'Read unavailable; check device permissions');
});
