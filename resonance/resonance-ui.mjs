import {createResonanceCore,createWearableCore} from './core-v2.mjs';
import {createPlayback} from './playback.mjs';
import {lightProfile,lightStyle,createArtworkTransition} from './light-renderer.mjs';
import {windDownAssets,createWindDownTimeline,windDownAppearance} from './wind-down.mjs';
const $=id=>document.getElementById(id);
const json=async name=>{const r=await fetch(new URL(name,import.meta.url));if(!r.ok)throw Error('Could not load '+name);return r.json()};
const title=s=>s.charAt(0).toUpperCase()+s.slice(1);
const artURL=path=>path?new URL('../'+path,import.meta.url).href:null;
const time=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
let engine,registry,mode='system',session,selected,locked=false,activeArt=null,sequence=null,windMode=false;
let view='home';
function setView(next){
 view=next;
 $('shell').dataset.view=next;
 $('home-screen').hidden=next!=='home';
 $('workspace').hidden=!['compose','session'].includes(next);
 $('settings-screen').hidden=next!=='settings';
 $('nav-home').setAttribute('aria-pressed',String(next==='home'));
 $('nav-keys').setAttribute('aria-pressed',String(next==='compose'));
 $('nav-settings').setAttribute('aria-pressed',String(next==='settings'));
 if(next!=='session')globalThis.scrollTo?.(0,0);
}
const wearable=createWearableCore({provider:globalThis.ResonanceWearableProvider||null});
const metricLabels={heartRate:'Heart rate',heartRateVariability:'HRV',sleep:'Sleep duration'};
function showWearable(){
 const s=wearable.snapshot(),connected=s.state==='connected',pending=s.state==='connecting';
 $('wearable-status').textContent=s.issue||({unavailable:'Native wearable adapter not installed',disconnected:'Not connected',connecting:'Waiting for permission',connected:'Connected · read only',denied:'Permission not granted',error:'Connection unavailable'})[s.state];
 $('wearable-connect').disabled=!s.available||connected||pending;
 $('wearable-read').disabled=!connected;$('wearable-disconnect').disabled=!connected&&!pending;
 for(const input of ['wearable-hr','wearable-hrv','wearable-sleep'])$(input).disabled=connected||pending||!s.available;
 $('wearable-records').replaceChildren(...s.records.map(r=>{const el=document.createElement('p');el.textContent=metricLabels[r.metric]+(r.method?' ('+r.method+')':'')+': '+r.value+' '+r.unit+' · '+new Date(r.timestamp).toLocaleString();return el}));
}
$('wearable-connect').addEventListener('click',async()=>{const chosen=[['wearable-hr','heartRate'],['wearable-hrv','heartRateVariability'],['wearable-sleep','sleep']].filter(([id])=>$(id).checked).map(([,m])=>m);if(!chosen.length){$('wearable-status').textContent='Select at least one read permission.';return;}const p=wearable.connect(chosen);showWearable();await p;showWearable()});
$('wearable-read').addEventListener('click',async()=>{await wearable.readLatest();showWearable()});
$('wearable-disconnect').addEventListener('click',()=>{wearable.disconnect();showWearable()});
const systemNames=['nervous','circulatory','respiratory','digestive','urinary','endocrine','immune','musculoskeletal','reproductive','integumentary'];
const focusDefaults={system:'circulatory',organ:'heart',key:'2'};
function options(el,values,selectedValue){el.replaceChildren(...values.map(([value,label])=>{const option=new Option(label,String(value));option.selected=String(value)===String(selectedValue);return option}));}
function renderTargets(){
 const el=$('target');
 const items=mode==='system'?systemNames.map(s=>[s,title(s)+' system']):mode==='organ'?Object.keys(registry.groups).map(s=>[s,title(s)]):mode==='key'?engine.catalog.map(k=>[k.id,String(k.id).padStart(3,'0')+' · '+k.title]):[['whole','Whole composition']];
 options(el,items,focusDefaults[mode]||'whole');el.disabled=locked||mode==='whole';
 for(const b of $('mode-buttons').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
}
let front=$('art'),back=$('art-next'),fade=null;
function settleFade(){if(fade){fade.cancel();fade=null;back.hidden=true;}}
function applyLight(asset){
 const p=lightProfile(asset);
 for(const [key,value] of Object.entries(lightStyle(p,Number($('level').value),$('still').checked)))$('stage').style.setProperty(key,value);
 $('light-direction').textContent='Illumination: '+p.description+'.';
}
function describeArt(asset,phase){
 activeArt=asset;
 $('phase').textContent=title(phase);
 $('key-number').textContent=asset.collection==='canonical'?'Key '+String(asset.id).padStart(3,'0'):asset.collection==='wind-down'?'Scene '+asset.number+' / 10':asset.category?title(asset.category)+' relief':'Master Key';
 $('art-title').textContent=asset.title||title(asset.category||'Relief')+' · '+asset.id;
 $('art-phrase').textContent=asset.phrase||'';
 $('reason').textContent=asset.reasons?.length?'Selection: '+asset.reasons.join(' · ')+(asset.mappingConflict?' · Interpretations differ.':''):'';
 applyLight(asset);
}
const artTransition=createArtworkTransition({
 decode:async path=>{const image=new Image();image.src=path;await image.decode();},
 commit:(path,{asset,phase,duration},{same,previous})=>{
  describeArt(asset,phase);
  $('missing').hidden=true;
  const alt=asset.title||title(asset.category||'Relief')+' artwork';
  if(same){front.alt=alt;return;}
  fade?.cancel();fade=null;
  if(!previous){front.hidden=false;front.src=path;front.alt=alt;front.style.zIndex='2';back.hidden=true;return;}
  const outgoing=front,incoming=back;
  incoming.src=path;incoming.alt=alt;incoming.hidden=false;incoming.style.zIndex='2';
  outgoing.style.zIndex='1';outgoing.alt='';
  front=incoming;back=outgoing;
  if($('still').checked||!incoming.animate||!duration){outgoing.hidden=true;return;}
  const animation=incoming.animate([{opacity:0},{opacity:1}],{duration:Math.min(4000,Math.max(0,duration*1000)),easing:'ease-in-out'});
  fade=animation;animation.onfinish=()=>{if(fade===animation){outgoing.hidden=true;fade=null;}};
 },
 missing:({asset,phase})=>{fade?.cancel();fade=null;describeArt(asset,phase);front.hidden=true;back.hidden=true;$('missing').hidden=false;}
});
function showArt(asset,phase='Preview',duration=1.5){
 return artTransition.show(artURL(asset.media?.art),{asset,phase,duration});
}
function intensity(){
 const level=Number($('level').value),reduced=$('still').checked;
 if(reduced||level===0)settleFade();
 $('level-value').value=level.toFixed(1);$('stage').style.setProperty('--level',String(level/9));if(activeArt)applyLight(activeArt);$('stage').classList.toggle('still',reduced||level===0);
 if(locked&&level===0){player.stop();refresh();render();return;}
 if(!locked){if(!session||session.level!== (level===0?0:Math.max(1,Math.round(level))))render();}else session.level=Math.max(1,Math.round(level));
}
function setLocked(value){
 locked=value;
 for(const el of document.querySelectorAll('#mode-buttons button,#operation,#count,#relief,#mapping,#cards button'))el.disabled=value;
 $('target').disabled=value||windMode||mode==='whole';
 $('wind-mode').disabled=value;$('wind-duration').disabled=value;
 for(const el of document.querySelectorAll('#operation,#count,#relief,#mapping,#mode-buttons button'))el.disabled=value||windMode;
}
function render(){
 if(!engine||locked)return;
 try{
  const val=$('target').value,level=Number($('level').value);
  const rounded=level===0?0:Math.max(1,Math.round(level));
  session=windMode?{kind:'wind-down',keys:windDownAssets,level:rounded,active:rounded>0}:engine.plan({mode,target:val,keyId:Number(val),operation:$('operation').value,count:Number($('count').value),intensity:rounded,relief:$('relief').value,mapping:$('mapping').value});
  $('stage').style.setProperty('--wind-dark','0');$('stage').style.setProperty('--wind-light','1');$('collection-heading').textContent=windMode?'Wind Down scenes':'Selected Keys';
  const previous=session.keys.find(k=>k.id===selected);selected=(previous||session.keys[0]).id;showArt(previous||session.keys[0]);
  $('cards').replaceChildren(...session.keys.map(k=>{
   const b=document.createElement('button');b.className='card-preview';b.setAttribute('aria-pressed',String(k.id===selected));const img=new Image();img.src=artURL(k.media.art);img.alt='';img.loading='lazy';
   const label=document.createElement('span'),role=document.createElement('small');role.textContent=k.role||'Scene '+k.number;label.append(role,document.createTextNode(k.title));b.append(img,label);
   b.addEventListener('click',()=>{selected=k.id;if(windMode){$('stage').style.setProperty('--wind-dark','0');$('stage').style.setProperty('--wind-light','1');}showArt(k);for(const other of $('cards').children)other.setAttribute('aria-pressed',String(other===b))});return b;
  }));
  $('selection-count').textContent=session.keys.length+(windMode?' original scenes':' selected');
  $('play').disabled=!session.active;$('status').textContent=session.active?'':'Intensity is zero. Increase it to begin.';
 }catch(e){session=null;$('status').textContent=e.message;$('play').disabled=true;}
}
const player=createPlayback({onFrame:cue=>{showArt(cue.asset,cue.phase,cue.transitionSeconds);$('stage').classList.toggle('still',$('still').checked||cue.visual.motion==='still');},onStop:reason=>{
 if(reason==='paused'){settleFade();}
 if(reason!=='paused'){settleFade();artTransition.cancel();setLocked(false);$('status').textContent=reason==='finished'?'Session complete.':'Session ended.';$('session-message').textContent=reason==='finished'?'Session complete.':'';if(reason!=='finished'){setView('compose');showArt(session.keys.find(k=>k.id===selected)||session.keys[0]);}}
}});
function refresh(){
 const s=player.snapshot(),isActive=['playing','paused'].includes(s.state),isFinished=s.state==='finished'&&!!sequence,duration=isActive?s.duration:(windMode?Number($('wind-duration').value)*60:240);
 $('stage').classList.toggle('paused',s.state==='paused');$('elapsed').textContent=time(isActive||isFinished?Math.min(s.elapsed,duration):0);$('duration').textContent=time(duration);$('progress').max=duration;$('progress').value=isActive||isFinished?Math.min(s.elapsed,duration):0;
 if(windMode&&sequence?.kind==='wind-down'&&(isActive||isFinished)){const appearance=windDownAppearance(s.elapsed,s.duration);$('stage').style.setProperty('--wind-dark',String(appearance.darkness));$('stage').style.setProperty('--wind-light',String(appearance.light));}
 else{$('stage').style.setProperty('--wind-dark','0');$('stage').style.setProperty('--wind-light','1');}
 $('play').textContent=s.state==='paused'?'Resume':'Begin session';
 $('play').disabled=s.state==='playing'||!session?.active;
 $('pause').disabled=s.state!=='playing';$('stop').disabled=!['playing','paused','finished'].includes(s.state);$('progress').disabled=!['playing','paused'].includes(s.state);
}
$('play').addEventListener('click',()=>{if(!session?.active)return;if(player.snapshot().state!=='paused'){sequence=windMode?createWindDownTimeline(Number($('wind-duration').value)):engine.timeline(session,{reducedMotion:false,music:false,nature:false});player.load(sequence);player.setReducedMotion($('still').checked);setLocked(true);}setView('session');player.play();$('status').textContent='';$('session-message').textContent='';refresh()});
$('pause').addEventListener('click',()=>{player.pause();refresh()});
$('stop').addEventListener('click',()=>{if(player.snapshot().state==='finished'){sequence=null;setView('compose');render();}else player.stop();refresh()});
$('progress').addEventListener('input',()=>{player.seek(Number($('progress').value));refresh()});
function changeMotion(value){$('still').checked=value;$('still-settings').checked=value;player.setReducedMotion(value);intensity();}
$('still').addEventListener('change',()=>changeMotion($('still').checked));$('still-settings').addEventListener('change',()=>changeMotion($('still-settings').checked));
$('level').addEventListener('input',intensity);
for(const id of ['target','operation','count','relief','mapping'])$(id).addEventListener('change',()=>{if(id==='target')focusDefaults[mode]=$(id).value;selected=null;render()});
function chooseWind(on){if(locked)return;windMode=on;sequence=null;selected=null;$('wind-mode').setAttribute('aria-pressed',String(windMode));$('wind-settings').hidden=!windMode;setLocked(false);render();refresh();}
$('wind-mode').addEventListener('click',()=>chooseWind(!windMode));
function openCompose(kind){if(locked||!engine)return;setView('compose');if(kind==='wind'){chooseWind(true);return;}if(windMode)chooseWind(false);if(kind==='key'){mode='key';selected=null;renderTargets();render();}}
$('home-focus').addEventListener('click',()=>openCompose('focus'));
$('home-keys').addEventListener('click',()=>openCompose('key'));
$('home-wind').addEventListener('click',()=>openCompose('wind'));
$('nav-home').addEventListener('click',()=>{if(!locked)setView('home')});
$('compose-home').addEventListener('click',()=>{if(!locked)setView('home')});
$('nav-keys').addEventListener('click',()=>openCompose('key'));
$('nav-settings').addEventListener('click',()=>{if(!locked){setView('settings');showWearable();}});
$('theme').addEventListener('change',()=>{$('shell').dataset.theme=$('theme').value});
document.addEventListener('keydown',event=>{if(event.key!=='Escape')return;if(view==='session'){if(player.snapshot().state==='finished'){sequence=null;setView('compose');render();refresh();}else{player.stop();refresh();}}else if(view!=='home')setView('home');});
$('wind-duration').addEventListener('change',()=>{if(!locked)refresh()});
$('mode-buttons').addEventListener('click',e=>{if(locked||windMode||!e.target.dataset.mode)return;mode=e.target.dataset.mode;selected=null;renderTargets();render()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&player.snapshot().state==='playing'){player.pause();refresh();}});
setInterval(()=>{if(player.snapshot().state==='playing'){player.tick();refresh();}},200);
try{
 const [profiles,reg,...audits]=await Promise.all([json('key-profiles.json'),json('registry.json'),...Array.from({length:9},(_,i)=>json('visual-audit-'+String(i*12+1).padStart(3,'0')+'-'+String(i*12+12).padStart(3,'0')+'.json'))]);
 registry=reg;const calmAssets=Object.fromEntries(Array.from({length:8},(_,i)=>{const id=String(i+1).padStart(2,"0");return [id,"mobile-app/www/assets/calm/"+id+".webp"]}));engine=createResonanceCore({profiles:profiles.profiles,registry,audits:audits.flatMap(a=>a.profiles),calmAssets});
 options($('operation'),Object.keys(registry.operations).map(k=>[k,title(k)]),'integration');
 $('masters').replaceChildren(...engine.masterSlots.map(m=>{const s=document.createElement('span');s.textContent=m.number;s.title='Not approved or imported';return s;}));
 $('still').checked=matchMedia('(prefers-reduced-motion: reduce)').matches;$('still-settings').checked=$('still').checked;renderTargets();intensity();refresh();setView('home');showWearable();
}catch(e){$('art-title').textContent='Unable to load the collection';$('status').textContent=e.message;}

// Phase 1: Levashov press logic and organ layers.
let diamondPresses=0;
document.getElementById('home-focus')?.addEventListener('click',()=>{diamondPresses++;navigator.vibrate?.(diamondPresses===1?30:[30,60,30]);const s=document.getElementById('step-status');if(diamondPresses>1){const level=document.getElementById('level');level.value=Math.min(9,Number(level.value)+1);level.dispatchEvent(new Event('input'));if(s)s.textContent='Intensity '+Number(level.value).toFixed(1)+' · slider gives fine control';}});
document.getElementById('layer-buttons')?.addEventListener('click',e=>{const layer=e.target.dataset?.layer;if(!layer)return;for(const b of e.currentTarget.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===e.target));const s=document.getElementById('step-status');if(s)s.textContent='Layer '+layer+' of 5 · '+e.target.textContent;});
