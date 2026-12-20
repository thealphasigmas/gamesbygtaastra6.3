import * as T from 'three'
import assert from 'node:assert/strict'
import {makeWorld} from './world.js'
import {hazards} from './hazards.js'
import {Physics} from './physics.js'
import {cars} from './cars.js'
// Skip drawing textures for the headless simulation.
const c=new Proxy({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>o[k]??(()=>c)})
globalThis.document={createElement:()=>({getContext:()=>c})}
const layer=new T.Group(), w=makeWorld(layer,7)
let t=0
const props=hazards(layer,w,()=>t,()=>{})
const p=new Physics(w,cars[0])
const d={wheels:[0,0,0,0],engine:0,steering:0,brakes:0}
const input={assist:'Assisted',throttle:1,brake:0,steer:0}
assert(w.events.length>=15)
assert.equal(new Set([0,960,1920,2880,3840].map(s=>w.sector(s).name)).size,5)
for(const e of w.events.filter(e=>e.kind==='jump')){
 p.reset(e.s-90);p.velocity.set(0,0,-45).applyQuaternion(p.quaternion)
 let air=0,landed=false
 for(let k=0;k<520;k++){
  p.step(1/120,{...input,grip:w.sector(e.s).grip},d)
  if(!p.grounded)air++
  else if(air>10){landed=true;break}
 }
 console.log(e.name, (air/120).toFixed(2),'seconds airborne')
 assert(landed)
}
const hard=w.gates.flatMap(e=>e.objects).find(o=>o.type==='block');assert(hard);p.reset(-hard.z-25);p.position.x=hard.x;p.velocity.set(0,0,-25).applyQuaternion(p.quaternion)
for(let k=0;k<180;k++){t+=1/120;p.step(1/120,input,d);props.update(t,-p.position.z)}
assert(w.props.some(o=>o.broken))
assert(p.position.z>hard.z)
props.reset();assert(w.props.every(o=>!o.broken))
console.log(w.props.length,'props. Breakaway and concrete checks passed.')
