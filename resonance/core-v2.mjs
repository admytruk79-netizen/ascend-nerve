// ASCEND Resonance: pure, auditable session engine. No physiological inference.

const notice='Symbolic contemplation only. Intensity controls presentation, not physiological effects.';
const systemDomains={
 nervous:['brain','spine'],circulatory:['heart'],respiratory:['lungs'],
 digestive:['digestion','liver'],urinary:['kidneys'],endocrine:['endocrine','metabolic'],
 immune:['immune'],musculoskeletal:['muscles','bones'],reproductive:['reproductive'],
 integumentary:['skin']
};
const first24Sounds=[
 'soft sustained strings','gentle flowing water','sparse piano','soft sustained strings',
 'warm sustained strings','quiet ambient tone','gentle flowing water','soft sustained strings',
 'quiet woodland air','soft circular piano motif','quiet ambient tone','optional silence',
 'soft sustained strings','gentle running water','running spring','quiet ambient tone',
 'soft sustained strings','quiet woodland air','sparse piano','soft sustained strings',
 'gentle flowing water','quiet ambient tone','soft sustained strings','soft circular piano motif'
];
const reliefOrders={
 acute:[15,95,85,36,16,108,4,83],
 emotional:[101,97,26,40,92,88,7,17],
 holistic:[107,106,105,8,9,80,75,14],
 calm:['01','02','03','04','05','06','07','08']
};
// Verified slot ordering from main's natural-relief.js; actual audio files not verified.
const naturalIds=[169031,828405,828405,615747,828405,688899,678435,645329,
 828405,510058,856286,856286,575380,856286,575380,578524,
 847257,828405,828405,510058,139337,757868,510058,828405];
const naturalSlots=Object.values(reliefOrders).slice(0,3).flat();
const own=(o,k)=>Object.hasOwn(o,k);
const integer=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
const safePath=p=>typeof p==='string'&&p.startsWith('mobile-app/www/assets/')&&!p.includes('..');
const masterId=n=>'resonance-master-'+n;

export function createResonanceCore({profiles,audits,registry,masters=[],calmAssets={}}){
 if(!Array.isArray(profiles)||!Array.isArray(audits)||profiles.length!==108||audits.length!==108) throw Error('108 canonical profiles and audits required');
 const pmap=new Map(profiles.map(p=>[p.id,p])), amap=new Map(audits.map(a=>[a.id,a]));
 const catalog=Array.from({length:108},(_,i)=>{
  const id=i+1,p=pmap.get(id),a=amap.get(id);
  if(!p||!a||!safePath(a.source)||!a.motion||!a.observedForm)throw Error('Missing audit for '+id);
  return {collection:'canonical',id,title:p.title,phrase:p.phrase,
    provisionalMapping:{primary:p.primaryDomain,secondary:p.secondaryDomains,system:p.system,gesture:p.gesture},
    visualMapping:{primary:a.proposedPrimary,secondary:a.proposedSecondary,gesture:a.gesture},
    mappingConflict:p.primaryDomain!==a.proposedPrimary,
    operations:p.operations||[],complementaryKeys:p.complementaryKeys||[],
    wholeCandidate:!!a.wholeOrganismCandidate||a.proposedPrimary==='whole',
    optionalSkip:!!a.optionalSkip,
    media:{art:a.source,form:a.observedForm,palette:a.palette,motion:a.motion,
      soundDirection:a.soundDirection||first24Sounds[i],
      soundStatus:a.soundDirection?'audited direction':'new proposed direction',
      audio:null,renderer:a.renderer||'painterly-light-tracing'}
   };
 });
 const masterMap=new Map();
 for(const m of masters){
  if(!integer(m.number,109,120)||masterMap.has(m.number))throw Error('Invalid master slot');
  if(m.approved&&(!safePath(m.art)||typeof m.title!=='string'||!m.title.trim()))throw Error('Approved master requires named imported artwork');
  masterMap.set(m.number,{collection:'resonance-master',id:masterId(m.number),number:m.number,
    title:m.title||null,approved:m.approved===true,media:m.approved?{art:m.art,motion:'slow illumination',soundDirection:'optional silence',audio:null}:null});
 }
 const masterSlots=Array.from({length:12},(_,i)=>masterMap.get(i+109)||
  {collection:'resonance-master',id:masterId(i+109),number:i+109,title:null,approved:false,media:null});
 function reliefCards(category,tier){
  const order=reliefOrders[category],max={free:1,basic:4,premium:8}[tier];
  return order.slice(0,max).map(id=>{
   const slot=naturalSlots.indexOf(id);
   const art=category==='calm'?calmAssets[id]: 'mobile-app/www/assets/relief-natural/'+String(slot+1).padStart(2,'0')+'.webp';
   return {collection:category==='calm'?'calm':'natural-relief',id,category,media:{
    art:safePath(art)?art:null,audio:slot>=0?'full-'+naturalIds[slot]:null,
    music:'mobile-app/www/assets/relief-classical/'+category+'.ogg',
    motion:'slow scene-specific movement'},assetStatus:safePath(art)?'source mapping; file verification required':'unresolved'};
  });
 }
 function plan({mode='organ',target='heart',keyId,masterNumber,secondaryTarget,operation='integration',
  intensity=3,count=3,relief='calm',tier='free',location=null,mapping='both',avoid=[],longSequence=false}={}){
  if(!['key','organ','system','whole','field','master'].includes(mode))throw Error('Invalid mode');
  if(!['both','provisional','visual'].includes(mapping)||!own(registry.operations,operation)||!own(reliefOrders,relief)||!['free','basic','premium'].includes(tier))throw Error('Invalid selection');
  if(!integer(intensity,0,9)||![1,3,5].includes(count))throw Error('Invalid intensity or count');
  if(longSequence&&tier!=='premium')throw Error('Long sequences require Premium');
  if(!Array.isArray(avoid)||avoid.some(id=>!integer(id,1,108)))throw Error('Invalid exclusions');
  if(mode==='organ'&&!own(registry.groups,target))throw Error('Unknown organ focus');
  if(mode==='system'&&!own(systemDomains,target))throw Error('Unknown system');
  if(mode==='key'&&!pmap.has(keyId))throw Error('Unknown key');
  if(secondaryTarget&&!own(registry.groups,secondaryTarget))throw Error('Unknown secondary target');
  if(mode==='field'&&(!location||![location.x,location.y,location.radius].every(Number.isFinite)||location.x<0||location.x>1||location.y<0||location.y>1||location.radius<=0||location.radius>1))throw Error('Manual field focus required');
  if(mode==='master'&&!masterSlots.some(m=>m.number===masterNumber&&m.approved))throw Error('Master artwork not approved/imported');
  const domains=mode==='system'?systemDomains[target]:mode==='organ'?[target]:[];
  const isCandidate=c=>{
   const a=domains.includes(c.provisionalMapping.primary),v=domains.includes(c.visualMapping.primary);
   return mapping==='provisional'?a:mapping==='visual'?v:a||v;
  };
  const operationIds=registry.operations[operation];
  const anchor=mode==='key'?catalog.find(c=>c.id===keyId):null;
  const scored=c=>{
   let score=0; const reasons=[];
   function add(ok,n,r){if(ok){score+=n;reasons.push(r);}}
   add(mode==='key'&&c.id===keyId,1000,'selected key');
   add(mode==='key'&&anchor.complementaryKeys.includes(c.id),30,'complementary key');
   add(mapping!=='visual'&&domains.includes(c.provisionalMapping.primary),30,'earlier provisional association');
   add(mapping!=='provisional'&&domains.includes(c.visualMapping.primary),32,'artwork interpretation');
   add(mapping!=='provisional'&&domains.includes(c.visualMapping.secondary),8,'secondary artwork association');
   add(secondaryTarget&&(c.provisionalMapping.primary===secondaryTarget||c.visualMapping.primary===secondaryTarget),12,'secondary focus');
   add(operationIds.includes(c.id),15,'operation association');
   add(mode==='whole'&&c.wholeCandidate,50,'whole-composition candidate');
   add(mode==='whole'&&registry.meditation.includes(c.id),10,'meditation pool');
   if(c.optionalSkip)score-=2;
   return {...c,score,reasons};
  };
  let ranked=catalog.filter(c=>!avoid.includes(c.id)||c.id===keyId).map(scored).sort((a,b)=>b.score-a.score||a.id-b.id);
  if((mode==='organ'||mode==='system')&&!ranked.some(isCandidate))throw Error('No matching cards under selected mapping');
  if(mode==='organ'||mode==='system'){const first=ranked.find(isCandidate);ranked=[first,...ranked.filter(c=>c.id!==first.id)];}
  let keys=ranked.slice(0,count);
  if(mode==='master')keys=[masterSlots.find(m=>m.number===masterNumber),...keys.slice(0,count-1)];
  if(keys.length!==count)throw Error('Insufficient eligible keys');
  const roles=count===1?['focus']:count===3?['focus','development','integration']:['focus','development','contrast','continuity','integration'];
  return {mode,target,operation,location:mode==='field'?{x:location.x,y:location.y,radius:location.radius}:null,
   level:intensity,active:intensity>0,tier,longSequence,mapping,keys:keys.map((k,i)=>({...k,role:roles[i]})),relief:reliefCards(relief,tier),
   reliefCategory:relief,notice};
 }
 function timeline(session,{duration=session.longSequence?480:240,reducedMotion=false,music=true,nature=true}={}){
  if(!session.active)return {duration:0,cues:[],notice};
  if(!Number.isFinite(duration)||duration<240||duration>1800)throw Error('Duration must be 4–30 minutes');
  if(session.longSequence&&(session.tier!=='premium'||session.relief.length!==8))throw Error('Eight scenes require Premium');
  const cues=[];
  function phase(name,pool,start,end){
   if(!pool.length)throw Error('Empty phase');
   pool.forEach((asset,i)=>{
    const a=start+(end-start)*i/pool.length,b=start+(end-start)*(i+1)/pool.length;
    cues.push({phase:name,start:a,end:b,asset,transitionSeconds:Math.min(4,(b-a)/4),
     visual:{depth:reducedMotion?0:session.level/9*.45,lightVariation:reducedMotion?0:session.level/9*.12,
      motion:reducedMotion?'still':asset.media?.motion||'still',flash:false},
     audio:{nature:!!nature,music:!!music,natureId:nature?asset.media?.audio||null:null,
      musicPath:music?'mobile-app/www/assets/relief-classical/'+session.reliefCategory+'.ogg':null,
      natureGain:nature&&asset.media?.audio?0.22:0,musicGain:music?.16:0,fadeSeconds:5}});
   });
  }
  if(session.longSequence)phase('relief',session.relief,0,duration);
  else {
   phase('prepare',[session.relief[0]],0,duration*.15);
   phase('focus',session.keys,duration*.15,duration*.7);
   phase('integrate',[session.keys.at(-1)],duration*.7,duration*.9);
   phase('return',[session.relief.at(-1)],duration*.9,duration);
  }
  return {duration,cues,notice,kind:session.longSequence?'relief-sequence':'key-session'};
 }
 function adapt(session,feedback){
  if(!['comfortable','too-intense','prefer-still','stop'].includes(feedback))throw Error('Unknown explicit feedback');
  if(feedback==='stop')return {level:0,reducedMotion:true,action:'stop'};
  if(feedback==='too-intense')return {level:Math.max(0,session.level-2),reducedMotion:true,action:'offer-revised-session'};
  if(feedback==='prefer-still')return {level:session.level,reducedMotion:true,action:'offer-revised-session'};
  return {level:session.level,action:'keep-current'};
 }
 return Object.freeze({catalog,masterSlots,plan,timeline,adapt,
  audit:{canonicalCount:catalog.length,mappingConflicts:catalog.filter(c=>c.mappingConflict).map(c=>c.id),
   proposedSoundDirections:catalog.filter(c=>c.media.soundStatus==='new proposed direction').map(c=>c.id),
   approvedMasters:masterSlots.filter(m=>m.approved).length},notice});
}

// Optional wearable module; independent of session selection and visual intensity.
export {createWearableCore,wearableMetrics} from "./wearable.mjs";
