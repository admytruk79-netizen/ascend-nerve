// Original ASCEND Wind Down sequence, reused without modifying source artwork.
// The timing weights follow the ten-scene main-branch WIND_DOWN_SET.
const weights=[1,1,1.6,1.6,1,2.2,2.6,3.6,2.4,2.8];
export const windDownAssets=Object.freeze(weights.map((weight,i)=>Object.freeze({
 collection:'wind-down',id:'wind-down-'+(i+1),number:i+1,title:'Wind Down · '+(i+1),weight,
 media:Object.freeze({art:'resonance/assets/winddown/wd'+(i+1)+'.webp',motion:'gentle diminishing ambient illumination'})
})));
export function createWindDownTimeline(minutes=10){
 if(![10,20,30].includes(minutes))throw Error('Select 10, 20 or 30 minutes');
 const duration=minutes*60,sum=weights.reduce((a,b)=>a+b),cues=[];let start=0;
 for(const [i,asset] of windDownAssets.entries()){
  const end=i===windDownAssets.length-1?duration:start+duration*weights[i]/sum;
  cues.push({phase:'wind down',start,end,asset,transitionSeconds:Math.min(4,(end-start)/4),visual:{motion:'slow ambient illumination',flash:false},audio:{nature:false,music:false,natureGain:0,musicGain:0}});start=end;
 }
 return {kind:'wind-down',duration,cues};
}
// Global gentle darkening; last 20 seconds blend fully to black.
export function windDownAppearance(elapsed,duration){
 const t=Math.max(0,Math.min(duration,elapsed));
 if(!Number.isFinite(t)||!Number.isFinite(duration)||duration<=0)return {darkness:0,light:1};
 const base=.15+.35*t/duration, fade=Math.max(0,(t-(duration-20))/20);
 return {darkness:Math.min(1,base+(1-base)*fade),light:Math.max(0,1-t/duration)};
}
