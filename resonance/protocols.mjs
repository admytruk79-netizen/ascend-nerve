// Symbolic protocol selection; no diagnostic or therapeutic inference.
export function createProtocolSelector(profiles,registry){
 const byId=new Map(profiles.map(p=>[p.id,p]));
 if(profiles.length!==108||byId.size!==108||Array.from({length:108},(_,i)=>i+1).some(id=>!byId.has(id))) throw Error('Invalid canonical registry');
 const pick=(ids)=>[...new Set(ids)].map(id=>byId.get(id)).filter(Boolean);
 function select({target='heart',mode='organ',operation='integration',count=3,keyId,secondaryTarget,relief='acute',intensity=3}={}){
 if(![1,3,5].includes(count)) throw Error('Unsupported protocol length');
 if(!['key','organ','system','field','whole'].includes(mode)) throw Error('Unknown mode');
 if(!Object.hasOwn(registry.operations,operation)||!Object.hasOwn(registry.relief,relief)) throw Error('Unknown operation or relief');
 if(!Number.isFinite(intensity)||intensity<0||intensity>9) throw Error('Invalid intensity');
 if(secondaryTarget!==undefined&&!Object.hasOwn(registry.groups,secondaryTarget)) throw Error('Unknown secondary target');
 let pool;
 if(mode==='key'){if(!byId.has(keyId))throw Error('Unknown key');const p=byId.get(keyId);pool=pick([keyId,...p.complementaryKeys,...registry.groups[p.primaryDomain]]);}
 else if(mode==='whole')pool=pick(registry.meditation);
 else if(mode==='field')pool=pick([...registry.operations[operation],...(registry.groups[target]||[]),...registry.meditation]);
 else {const direct=mode==='system'?profiles.filter(p=>p.system===target||p.primaryDomain===target).map(p=>p.id):registry.groups[target];if(!direct?.length)throw Error('Unknown target');const matches=direct.filter(id=>registry.operations[operation].includes(id));const anchor=matches[0]??direct[0];const secondary=secondaryTarget?registry.groups[secondaryTarget]:[];pool=pick([anchor,...secondary.slice(0,count>1?1:0),...matches,...byId.get(anchor).complementaryKeys,...direct,...secondary,...registry.operations[operation]]);}
 if(pool.length<count)pool=pick([...pool.map(p=>p.id),...registry.operations[operation],...registry.meditation]);
 const roles=count===1?['focus']:count===3?['focus','development','integration']:['focus','development','contrast','continuity','integration'];
 return {mode,target,operation,intensity,active:intensity>0,keys:pool.slice(0,count).map((p,i)=>({collection:'canonical',id:p.id,title:p.title,role:roles[i]})),relief:registry.relief[relief].map(id=>({collection:'natural-relief',id})),notice:'Symbolic associations and sensory intensity only; not medical treatment.'};
 }
 return Object.freeze({select});
}
