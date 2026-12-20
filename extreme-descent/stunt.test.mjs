import * as T from 'three'
import assert from 'node:assert/strict'
import {makeWorld} from './world.js'
import {Physics} from './physics.js'
import {cars} from './cars.js'
// Skip drawing textures for the headless simulation.
const c=new Proxy({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>o[k]??(()=>c)})
globalThis.document={createElement:()=>({getContext:()=>c})}
const layer=new T.Group(), w=makeWorld(layer,7)
import {stunts,wildLanding} from './stunts.js'
stunts(layer,w)
const d={wheels:[0,0,0,0],engine:0,steering:0,brakes:0}
for(const r of w.ramps){
 const p=new Physics(w,cars[32]);p.reset(r.s-(r.side?44:90));p.position.x=r.x;p.velocity.set(0,0,-32).applyQuaternion(p.quaternion)
 let air=0,peak=0,roll=0,takeoff=null
 for(let k=0;k<850;k++){
 p.step(1/120,{assist:'Assisted',throttle:1,brake:0,steer:0,grip:w.sector(r.s).grip},d)
 if(!p.grounded){air++;takeoff??=-p.position.z}
 else if(air>10)break
 peak=Math.max(peak,p.position.y-w.height(-p.position.z))
 roll=Math.max(roll,Math.abs(p.quaternion.z))
 }
 console.log(r.s,-p.position.z,takeoff,wildLanding(w,p,takeoff,-p.position.z),r.roll,'air',air/120,'height',peak,'roll',roll)
 assert(air>100&&air<400&&peak>4);assert(r.roll?roll>.85:roll<.02)
 assert.equal(w.ground(-8.75,r.s),w.height(r.s))
}
assert.equal(w.ramps.length,15)
assert.equal(w.targets.length,15)
assert(w.targetsHit>=9&&w.stuntScore>2000)
