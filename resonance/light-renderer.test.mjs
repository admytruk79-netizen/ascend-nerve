import test from 'node:test';
import assert from 'node:assert/strict';
import {lightProfile,lightStyle,createArtworkTransition} from './light-renderer.mjs';
test('all 108 canonical artwork profiles use bounded slow illumination',()=>{
 const kinds=new Set();
 for(let id=1;id<=108;id++){const p=lightProfile({collection:'canonical',id});kinds.add(p.kind);
 assert.ok(p.seconds>=30);assert.ok(p.amount<=.08);assert.ok([...p.from,...p.to].every(v=>v>=0&&v<=100));
 const s=lightStyle(p,9);assert.ok(+s['--light-peak']<=.08);assert.equal(+lightStyle(p,0)['--light-peak'],0);assert.equal(+lightStyle(p,9,true)['--light-peak'],0);
 assert.ok(+lightStyle(p,3.7)['--light-peak']>+lightStyle(p,3)['--light-peak']);
 }assert.equal(kinds.size,7);assert.equal(lightProfile({collection:'canonical',id:102}).amount,.022);
});
test('decoding retains current frame and rejects stale completion',async()=>{
 const jobs={},events=[];const a=createArtworkTransition({decode:path=>new Promise((r,j)=>jobs[path]=[r,j]),commit:(path,meta)=>events.push([path,meta.phase]),missing:()=>events.push(['missing'])});
 let x=a.show('one',{phase:'prepare'});jobs.one[0]();await x;assert.equal(a.getCurrent(),'one');
 let y=a.show('two',{phase:'focus'}),z=a.show('three',{phase:'return'});assert.equal(a.getCurrent(),'one');jobs.two[0]();await y;assert.equal(a.getCurrent(),'one');
 jobs.three[0]();await z;assert.deepEqual(events,[['one','prepare'],['three','return']]);
 let q=a.show('bad',{});jobs.bad[1](Error());await q;assert.equal(a.getCurrent(),null);assert.equal(events.at(-1)[0],'missing');
});
test('same pending asset keeps latest metadata and cancel prevents late commits',async()=>{
 let resolve,events=[];const a=createArtworkTransition({decode:()=>new Promise(r=>resolve=r),commit:(p,m)=>events.push(m.phase),missing:()=>{}});
 const p=a.show('one',{phase:'focus'});await a.show('one',{phase:'integrate'});resolve();await p;assert.deepEqual(events,['integrate']);
 const q=a.show('two',{});a.cancel();resolve();await q;assert.deepEqual(events,['integrate']);assert.equal(a.getCurrent(),'one');
});
