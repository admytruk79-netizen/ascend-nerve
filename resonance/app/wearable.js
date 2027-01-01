// Read-only, opt-in wearable interface. A native host must supply a provider.
// No health record storage, network transfer, diagnosis, or intensity coupling.
const metrics=Object.freeze(['heartRate','heartRateVariability','sleep']);
const units=Object.freeze({heartRate:'bpm',heartRateVariability:'ms',sleep:'minutes'});
export const wearableMetrics=metrics;
function normalize(record,requested,now){
 if(!record||!requested.includes(record.metric)||!Number.isFinite(record.value)||record.value<0||
 !Number.isFinite(record.timestamp)||record.timestamp<0||record.timestamp>now+60000||
 record.unit!==units[record.metric])return null;
 if(record.metric==='heartRateVariability'&&!['RMSSD','SDNN'].includes(record.method))return null;
 return Object.freeze({metric:record.metric,value:record.value,unit:record.unit,timestamp:record.timestamp,
  ...(record.metric==='heartRateVariability'?{method:record.method}:{})});
}
export function createWearableCore({provider=null,clock=()=>Date.now()}={}){
 const available=!!provider&&typeof provider.requestReadPermission==='function'&&typeof provider.read==='function';
 let epoch=0,granted=[],records=[],state=available?'disconnected':'unavailable',issue=null;
 const snapshot=()=>Object.freeze({state,available,granted:Object.freeze([...granted]),records:Object.freeze([...records]),issue});
 async function connect(requested){
  if(!available)return snapshot();
  if(!Array.isArray(requested)||!requested.length||requested.some(x=>!metrics.includes(x)))throw Error('Choose supported read permissions');
  const scope=[...new Set(requested)],token=++epoch;
  granted=[];records=[];issue=null;state='connecting';
  try{
   const response=await provider.requestReadPermission(scope);
   if(token!==epoch)return snapshot();
   if(!Array.isArray(response))throw Error('Invalid permission response');
   granted=scope.filter(m=>response.includes(m));state=granted.length?'connected':'denied';
  }catch(e){if(token===epoch){state='error';issue='Permission request could not be completed';}}
  return snapshot();
 }
 async function readLatest(){
  if(state!=='connected')return snapshot();
  const token=epoch,scope=[...granted];issue=null;
  try{
   const incoming=await provider.read(scope);
   if(token!==epoch)return snapshot();
   if(!Array.isArray(incoming))throw Error('Invalid record response');
   const now=clock(),latest=new Map();
   for(const item of incoming){const r=normalize(item,scope,now);if(r){const key=r.metric+(r.method||'');if(!latest.has(key)||latest.get(key).timestamp<r.timestamp)latest.set(key,r);}}
   records=[...latest.values()];
  }catch(e){if(token===epoch){records=[];issue='Read unavailable; check device permissions';}}
  return snapshot();
 }
 function disconnect(){epoch++;granted=[];records=[];issue=null;state=available?'disconnected':'unavailable';return snapshot();}
 return Object.freeze({connect,readLatest,disconnect,snapshot});
}
