// Dependency-free integration smoke test for DOM bindings. Not a browser/render test.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
class El {
 constructor(tag='div'){this.tagName=tag;this.children=[];this.listeners={};this.dataset={};this.attributes={};this.value='';this.disabled=false;this.checked=false;this.textContent='';this.style={setProperty:(k,v)=>this[k]=v};this.classList={toggle:(k,v)=>this[k]=v};}
 append(...children){this.children.push(...children)}
 replaceChildren(...children){this.children=children;if(this.tagName==='select')this.value=children.find(c=>c.selected)?.value||children[0]?.value||''}
 setAttribute(k,v){this.attributes[k]=v}
 removeAttribute(k){delete this[k]}
 addEventListener(k,fn){(this.listeners[k]??=[]).push(fn)}
 emit(k,target=this){for(const fn of this.listeners[k]||[])fn({target})}
 querySelectorAll(){return this.children}
}
test('interface initializes and controls the real core and playback modules',async()=>{
 const html=readFileSync(new URL('./index.html',import.meta.url),'utf8'),ids=new Map();
 for(const match of html.matchAll(/<([a-z]+)[^>]*\bid="([^"]+)"[^>]*>/g)){const el=new El(match[1]);const value=match[0].match(/\bvalue="([^"]+)"/);if(value)el.value=value[1];ids.set(match[2],el)}
 const get=id=>ids.get(id);
 get('wind-duration').value='10';get('count').value='3';get('relief').value='holistic';get('mapping').value='both';
 for(const m of ['system','organ','key','whole']){const b=new El('button');b.dataset.mode=m;get('mode-buttons').append(b)}
 const doc=new El('document');
 Object.assign(doc,{getElementById:get,createElement:t=>new El(t),createTextNode:s=>s,querySelectorAll:()=>[...get('mode-buttons').children,get('operation'),get('count'),get('relief'),get('mapping'),...get('cards').children]});
 const previous={document:globalThis.document,Image:globalThis.Image,Option:globalThis.Option,fetch:globalThis.fetch,matchMedia:globalThis.matchMedia,setInterval:globalThis.setInterval};
 try{
  Object.assign(globalThis,{document:doc,Image:class extends El{constructor(){super('img');this.naturalWidth=720;} decode(){return Promise.resolve();}},Option:class extends El{constructor(label,value){super('option');this.textContent=label;this.value=value;}},fetch:async url=>({ok:true,json:async()=>JSON.parse(readFileSync(url,'utf8'))}),matchMedia:()=>({matches:false}),setInterval:()=>0});
  const flush=()=>new Promise(r=>setImmediate(r));
  await import('./resonance-ui.mjs');await flush();
  assert.equal(get('shell').dataset.view,'home');assert.equal(get('workspace').hidden,true);
  get('nav-settings').emit('click');assert.equal(get('shell').dataset.view,'settings');assert.equal(get('wearable-connect').disabled,true);assert.match(get('wearable-status').textContent,/not installed/);
  get('theme').value='twilight';get('theme').emit('change');assert.equal(get('shell').dataset.theme,'twilight');
  get('nav-home').emit('click');get('home-focus').emit('click');assert.equal(get('shell').dataset.view,'compose');assert.equal(get('workspace').hidden,false);
  assert.equal(get('art-title').textContent,'Cosmic Harmony');assert.equal(get('cards').children.length,3);assert.equal(get('masters').children.length,12);
  assert.ok(get('art').src.endsWith('journey/002.webp'));
  get('cards').children[1].emit('click');await flush();assert.equal(get('art-title').textContent,'The Solar Axis');
  get('play').emit('click');await flush();assert.equal(get('phase').textContent,'Prepare');assert.equal(get('shell').dataset.view,'session');assert.equal(get('target').disabled,true);
  get('pause').emit('click');assert.equal(get('play').textContent,'Resume');get('play').emit('click');
  get('progress').value='45';get('progress').emit('input');await flush();assert.equal(get('phase').textContent,'Focus');
  get('level').value='0';get('level').emit('input');assert.equal(get('play').disabled,true);assert.equal(get('target').disabled,false);assert.equal(get('shell').dataset.view,'compose');
  get('level').value='3.7';get('level').emit('input');assert.equal(get('level-value').value,'3.7');assert.equal(get('play').disabled,false);
  get('mode-buttons').emit('click',get('mode-buttons').children[1]);get('target').value='heart';get('target').emit('change');
  get('count').value='5';get('count').emit('change');assert.equal(get('cards').children.length,5);
  get('still').checked=true;get('still').emit('change');assert.equal(get('stage').still,true);
  get('relief').value='calm';get('relief').emit('change');get('play').emit('click');await flush();assert.ok([get('art'),get('art-next')].some(e=>!e.hidden&&e.src.endsWith('assets/calm/01.webp')));get('stop').emit('click');await flush();
  get('nav-home').emit('click');get('home-wind').emit('click');await flush();assert.equal(get('shell').dataset.view,'compose');assert.equal(get('cards').children.length,10);assert.equal(get('collection-heading').textContent,'Wind Down scenes');
  get('wind-duration').value='20';get('wind-duration').emit('change');get('play').emit('click');await flush();assert.equal(get('duration').textContent,'20:00');
  assert.ok([get('art'),get('art-next')].some(e=>!e.hidden&&e.src.endsWith('winddown/wd1.webp')));
  get('progress').value='1199';get('progress').emit('input');await flush();assert.ok([get('art'),get('art-next')].some(e=>!e.hidden&&e.src.endsWith('winddown/wd10.webp')));
  get('stop').emit('click');await flush();assert.equal(get('stage')['--wind-dark'],'0');get('wind-mode').emit('click');await flush();assert.equal(get('cards').children.length,5);
 }finally{Object.assign(globalThis,previous)}
});
