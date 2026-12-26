// Deterministic audiovisual timeline; no therapeutic dose or automatic diagnosis.
export function compileTimeline(plan,{duration=480,music=true,nature=true,reducedMotion=false,automation='assisted'}={}) {
 if(!plan?.active) return {duration:0,cues:[]};
 if(!['manual','assisted','automatic','practitioner'].includes(automation)) throw Error('Unknown automation mode');
 if(!Number.isFinite(duration)||duration<240||duration>1800) throw Error('Duration must be 4–30 minutes');
 const level=Math.max(0,Math.min(9,plan.level))/9;
 const phases=[['prepare',0,.15],['focus',.15,.65],['integrate',.65,.9],['return',.9,1]];
 const assets=(plan.keys||[]).filter(k=>Number.isInteger(k.id));
 const relief=plan.relief||[];
 if(!assets.length) throw Error('No canonical artwork');
 const cues=phases.flatMap(([phase,a,b])=>{
 const pool=phase==='prepare'||phase==='return' ? (relief.length?relief:assets) : phase==='focus'?assets:[...assets,...relief];
 const count=Math.max(1,Math.min(pool.length,Math.floor(duration*(b-a)/35)));
 return Array.from({length:count},(_,i)=>{
 const start=duration*(a+(b-a)*i/count), end=duration*(a+(b-a)*(i+1)/count);
 return {phase,start,end,asset:pool[i],transitionSeconds:Math.min(4,(end-start)/4),visual:{depth:reducedMotion?0:level*.45,lightVariation:level*.12,motion:reducedMotion?'still':'slow-organic',flash:false},audio:{nature,music,natureGain:nature?.22:0,musicGain:music?.16:0,fadeSeconds:5}};
 });
 });
 return {duration,automation,cues,notice:'Intensity changes presentation only; no measured organ or field effect.'};
}
export function cueAt(timeline,elapsed) {
 if(!Number.isFinite(elapsed)||elapsed<0||elapsed>=timeline.duration) return null;
 return timeline.cues.find(c=>elapsed>=c.start&&elapsed<c.end)||null;
}
