// Deterministic playback controller; inject a monotonic clock and media adapter.
// It never auto-starts sound, silently substitutes art, or changes user intensity.
export function createPlayback({clock=()=>performance.now(),onFrame=()=>{},onStop=()=>{}}={}){
 let timeline=null,state='idle',elapsed=0,started=0,index=-1,muted=false,still=false;
 const time=()=>state==='playing'?Math.min(timeline.duration,elapsed+Math.max(0,(clock()-started)/1000)):elapsed;
 function snapshot(){return {state,elapsed:time(),duration:timeline?.duration||0,muted,still,index};}
 function frame(force=false){
  if(!timeline||!['playing','paused'].includes(state))return snapshot();
  const t=time();
  if(t>=timeline.duration){elapsed=timeline.duration;state='finished';index=-1;onStop('finished');return snapshot();}
  const next=timeline.cues.findIndex(c=>t>=c.start&&t<c.end);
  if(next<0)throw Error('Timeline contains a gap');
  if(next!==index||force){
   index=next;const c=timeline.cues[next];
   onFrame({...c,visual:still?{...c.visual,motion:'still',depth:0,lightVariation:0}:c.visual,
    audio:muted?{...c.audio,natureGain:0,musicGain:0}:c.audio,
    elapsed:t,offset:t-c.start,paused:state==='paused',unresolved:!c.asset.media?.art});
  }
  return snapshot();
 }
 function load(next){
  if(!next||!Number.isFinite(next.duration)||next.duration<0||!Array.isArray(next.cues))throw Error('Invalid timeline');
  if(next.duration===0&&next.cues.length!==0)throw Error('Inactive timeline contains cues');
  let boundary=0;
  for(const c of next.cues){if(!Number.isFinite(c.start)||!Number.isFinite(c.end)||Math.abs(c.start-boundary)>1e-8||c.end<=c.start||!c.asset)throw Error('Invalid cue');boundary=c.end;}
  if(Math.abs(boundary-next.duration)>1e-8)throw Error('Incomplete timeline');
  if(['playing','paused'].includes(state))onStop('replaced');
  timeline=next;state='ready';elapsed=0;index=-1;
  return snapshot();
 }
 function play(){
  if(!timeline?.duration||!['ready','paused'].includes(state))return snapshot();
  started=clock();state='playing';return frame(true);
 }
 function pause(){if(state==='playing'){elapsed=time();state='paused';onStop('paused');}return snapshot();}
 function stop(){if(['playing','paused','ready'].includes(state)){elapsed=0;index=-1;state='stopped';onStop('stopped');}return snapshot();}
 function seek(seconds){if(!timeline||!Number.isFinite(seconds)||!['playing','paused'].includes(state))return snapshot();elapsed=Math.max(0,Math.min(timeline.duration,seconds));started=clock();index=-1;return frame(true);}
 function setSound(enabled){muted=!enabled;return frame(true);}
 function setReducedMotion(enabled){still=!!enabled;return frame(true);}
 return Object.freeze({load,play,pause,stop,seek,setSound,setReducedMotion,tick:frame,snapshot});
}
