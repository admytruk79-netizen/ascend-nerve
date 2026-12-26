// Pure session planner. No diagnosis, treatment or biological dose.
export function createPlanner(registry) {
  const known = new Set(Object.values(registry.groups).flat());
  if (known.size !== 108 || Array.from({length:108},(_,i)=>i+1).some(id=>!known.has(id))) throw Error('Incomplete registry');
  const clamp = n => Number.isFinite(n) ? Math.max(0,Math.min(9,n)) : 0;
  function plan({mode='organ',target='heart',operation='integration',intensity=2,relief='acute',location=null}={}) {
    if (!['organ','system','field','whole'].includes(mode)) throw Error('Invalid mode');
    if (!Object.hasOwn(registry.operations,operation)) throw Error('Unknown operation');
    if (!Object.hasOwn(registry.relief,relief)) throw Error('Unknown relief');
    if (mode !== 'whole' && mode !== 'field' && !Object.hasOwn(registry.groups,target)) throw Error('Unknown target');
    if (mode==='field' && (!location || ![location.x,location.y,location.radius].every(Number.isFinite) || location.x<0 || location.x>1 || location.y<0 || location.y>1 || location.radius<=0 || location.radius>1)) throw Error('Manually selected focus required');
    const base = mode==='whole' ? registry.meditation : mode==='field' ? (Object.hasOwn(registry.groups,target)?registry.groups[target]:[]) : registry.groups[target];
    const op=registry.operations[operation];
    const keys=[...new Set([...base.filter(n=>op.includes(n)),...op,...base])];
    const level=clamp(intensity);
    return {mode,target,operation,location:mode==='field'?{x:location.x,y:location.y,radius:location.radius}:null,level,active:level>0,
      keys:keys.slice(0,mode==='whole'?34:5).map(id=>({collection:'canonical',id})),
      relief:registry.relief[relief].map(id=>({collection:'natural-relief',id})),
      stages:['prepare','focus','integrate','return'],
      presentation:{detail:level/9,transitionMs:2600,flash:false,audioGain:0.35,reducedMotion:true},
      notice:'Symbolic contemplative experience; intensity is not a biological dose.'};
  }
  return Object.freeze({plan});
}
