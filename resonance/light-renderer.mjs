// Slow illumination, not moving geometry or therapeutic radiation.
// Artistic motion classes are curated from each canonical visual audit (001–108).
const groups={
 rise:[1,5,14,20,27,30,32,41,59,70,78,87,93,97,100,105,106],
 orbit:[2,3,6,7,10,23,29,34,40,49,54,61,75,88,98],
 reciprocal:[8,11,13,17,18,21,24,31,50,64,66,76,96,101],
 trace:[9,15,19,25,28,35,37,38,39,42,45,47,48,52,60,62,63,67,71,77,82,90,94,95,99,103,104],
 facet:[4,12,16,22,26,33,46,81,84,89,91,108],
 inner:[36,43,44,69,85,92,102],
 landscape:[51,53,55,56,57,58,65,68,72,73,74,79,80,83,86,107]
};
const byId=new Map(Object.entries(groups).flatMap(([kind,ids])=>ids.map(id=>[id,kind])));
if(byId.size!==108||Object.values(groups).flat().length!==108)throw Error('Motion catalog must cover each canonical Key exactly once');
const specs={
 rise:{from:[50,86],to:[50,19],radius:42,seconds:34,amount:.072},
 orbit:{from:[30,42],to:[68,58],radius:38,seconds:36,amount:.066},
 reciprocal:{from:[25,44],to:[75,56],radius:38,seconds:40,amount:.060},
 trace:{from:[27,75],to:[71,26],radius:38,seconds:36,amount:.063},
 facet:{from:[42,64],to:[58,32],radius:33,seconds:42,amount:.056},
 inner:{from:[50,50],to:[50,50],radius:32,seconds:46,amount:.042},
 landscape:{from:[18,27],to:[82,40],radius:66,seconds:48,amount:.055}
};
const overrides={
 2:{from:[29,42],to:[71,58]},3:{from:[50,50],to:[50,50],radius:48},
 6:{from:[32,28],to:[68,72]},8:{from:[50,28],to:[50,74]},
 10:{from:[34,25],to:[66,75]},11:{from:[24,35],to:[76,65]},
 17:{from:[50,20],to:[50,80]},24:{from:[50,50],to:[50,50],radius:64},
 28:{from:[50,50],to:[50,50],radius:54},36:{from:[50,52],to:[50,52]},
 43:{amount:.025},44:{amount:.025},59:{from:[47,82],to:[53,18]},
 65:{from:[40,65],to:[60,30]},73:{amount:.035},79:{amount:.035},82:{amount:.035},
 92:{from:[50,50],to:[50,50],radius:48},95:{amount:.035},96:{from:[50,24],to:[50,76]},
 102:{amount:.022,seconds:52},108:{from:[50,50],to:[50,50],radius:55}
};
export function lightProfile(asset){
 const kind=asset?.collection==='canonical'?byId.get(asset.id):'landscape';
 const k=kind||'inner',spec={...specs[k],...(asset?.collection==='canonical'?overrides[asset.id]:{})};
 return {kind:k,...spec,description:asset?.media?.motion||'slow ambient illumination'};
}
export function lightStyle(profile,intensity,reduced=false){
 const factor=reduced?0:Math.max(0,Math.min(9,Number.isFinite(intensity)?intensity:0))/9;
 const [x1,y1]=profile.from,[x2,y2]=profile.to;
 return {'--light-x1':x1+'%','--light-y1':y1+'%','--light-x2':x2+'%','--light-y2':y2+'%',
  '--light-dx1':(x1-50)+'%','--light-dy1':(y1-50)+'%','--light-dx2':(x2-50)+'%','--light-dy2':(y2-50)+'%', '--light-radius':profile.radius+'%','--light-period':profile.seconds+'s','--light-peak':(factor*profile.amount).toFixed(5),
  '--light-min':(factor*profile.amount*.42).toFixed(5)};
}
// The current visual remains on-screen while a new asset decodes. Only the
// newest request may commit, including when rapidly scrubbing the timeline.
export function createArtworkTransition({decode,commit,missing}){
 let epoch=0,current=null,pending=null;
 async function show(path,meta={}){
  if(path===pending?.path){pending.meta=meta;return;}
  const token=++epoch;pending=null;
  if(!path){current=null;missing(meta);return;}
  if(path===current){commit(path,meta,{same:true});return;}
  const request={path,meta};pending=request;
  try{await decode(path);}catch(error){if(token===epoch){pending=null;current=null;missing(request.meta,error);}return;}
  if(token!==epoch)return;
  pending=null;const previous=current;current=path;commit(path,request.meta,{same:false,previous});
 }
 return Object.freeze({show,cancel(){epoch++;pending=null;},getCurrent:()=>current});
}
