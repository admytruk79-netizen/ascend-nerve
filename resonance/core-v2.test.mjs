import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createResonanceCore} from './core-v2.mjs';
const read=n=>JSON.parse(readFileSync(new URL(n,import.meta.url)));
const profiles=read('./key-profiles.json').profiles,registry=read('./registry.json');
const audits=Array.from({length:9},(_,i)=>read('./visual-audit-'+String(i*12+1).padStart(3,'0')+'-'+String(i*12+12).padStart(3,'0')+'.json').profiles).flat();
const engine=createResonanceCore({profiles,registry,audits});
test('complete audited catalog with separate master namespace',()=>{
 assert.equal(engine.catalog.length,108);assert.equal(engine.masterSlots.length,12);
 assert.equal(engine.audit.mappingConflicts.length,35);assert.equal(engine.audit.proposedSoundDirections.length,24);
 assert.ok(engine.catalog.every(c=>c.media.art&&c.media.soundDirection&&c.media.motion));
 assert.equal(engine.audit.approvedMasters,0);assert.throws(()=>engine.plan({mode:'master',masterNumber:109}));
});
test('every organ yields a direct match under combined mapping',()=>{
 for(const target of Object.keys(registry.groups)){const p=engine.plan({target});assert.equal(p.keys.length,3);
 assert.ok([p.keys[0].provisionalMapping.primary,p.keys[0].visualMapping.primary].includes(target));}
});
test('ten systems, explicit key, whole and manual field',()=>{
 for(const target of ['nervous','circulatory','respiratory','digestive','urinary','endocrine','immune','musculoskeletal','reproductive','integumentary'])assert.equal(engine.plan({mode:'system',target}).keys.length,3);
 for(let keyId=1;keyId<=108;keyId++)assert.equal(engine.plan({mode:'key',keyId}).keys[0].id,keyId);
 assert.ok(engine.plan({mode:'whole'}).keys[0].wholeCandidate);
 assert.throws(()=>engine.plan({mode:'field'}));assert.equal(engine.plan({mode:'field',location:{x:.5,y:.5,radius:.1}}).location.x,.5);
});
test('four relief categories and 1/4/8 tier access',()=>{
 for(const relief of ['acute','emotional','holistic','calm'])for(const [tier,n] of [['free',1],['basic',4],['premium',8]])assert.equal(engine.plan({relief,tier}).relief.length,n);
 for(const tier of ['free','basic'])assert.throws(()=>engine.plan({tier,longSequence:true}));
 assert.equal(engine.timeline(engine.plan({tier:'premium',longSequence:true})).duration,480);
});
test('all assigned timeline art and audio retain identities; silent fallback',()=>{
 const t=engine.timeline(engine.plan({relief:'holistic',tier:'premium',count:5}),{reducedMotion:true,music:false,nature:false});
 assert.equal(t.cues[0].start,0);assert.equal(t.cues.at(-1).end,t.duration);
 for(const [i,c] of t.cues.entries()){if(i)assert.ok(Math.abs(c.start-t.cues[i-1].end)<1e-8);
 assert.equal(c.visual.motion,'still');assert.equal(c.audio.natureGain,0);assert.equal(c.audio.musicPath,null);
 assert.ok(c.asset.media.art);}
 const calm=engine.timeline(engine.plan());assert.ok(calm.cues.some(c=>c.asset.assetStatus==='unresolved'));
});
test('approved masters retain namespaced identity, intensity and feedback bounded',()=>{
 const e=createResonanceCore({profiles,audits,registry,masters:[{number:109,title:'Test fixture',approved:true,art:'mobile-app/www/assets/test-fixture.webp'}]});
 const p=e.plan({mode:'master',masterNumber:109});assert.ok(e.timeline(p).cues.some(c=>c.asset.id==='resonance-master-109'));
 assert.equal(e.timeline(e.plan({intensity:0})).cues.length,0);assert.throws(()=>e.plan({intensity:10}));
 assert.deepEqual(e.adapt(p,'too-intense'),{level:1,reducedMotion:true,action:'offer-revised-session'});
 assert.equal(e.adapt(p,'stop').level,0);
});

test('five canonical keys appear in focus; premium sequence shows all eight distinct scenes',()=>{
 const p=engine.plan({count:5});const t=engine.timeline(p);
 assert.deepEqual(t.cues.filter(c=>c.phase==='focus').map(c=>c.asset.id),p.keys.map(c=>c.id));
 const long=engine.timeline(engine.plan({tier:'premium',longSequence:true,relief:'acute'}));
 assert.equal(new Set(long.cues.map(c=>c.asset.id)).size,8);
 assert.ok(long.cues.every(c=>c.end-c.start===60));
});
