import * as T from 'three'
import assert from 'node:assert/strict'
import {Race,layout} from './race.js'
import {makeWorld} from './world.js'
import {hazards} from './hazards.js'
import {Physics} from './physics.js'
import {cars,createCar} from './cars.js'
import {equip} from './doors.js'
const db=new Map()
globalThis.localStorage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)}
const cfg={map:3,car:32,mode:9,density:'Light',weather:'Clear',assist:'Assisted'}
const layer=new T.Group(),w=makeWorld(layer,cfg.map,true),spec=cars[32],car=equip(createCar(32,spec.color),spec,32)
const seed=layout(cfg)
let time=0
hazards(layer,w,()=>time,()=>{},cfg.map,seed,cfg.density)
const damage={wheels:[0,0,0,0],engine:0,steering:0,brakes:0}
const p=new Physics(w,spec)
const race=new Race(w,layer,car,cfg,5,seed)
let clean=0
// Drive a complete lap using only acceleration, steering and braking.
// Steer toward the road centre between lane choices.
const clamp=x=>Math.max(-1,Math.min(1,x))
for(let j=0;j<120*240&&-p.position.z<w.length;j++){
 const s=-p.position.z,x=p.position.x,speed=p.velocity.length(),ahead=Math.max(10,speed*.98)
 const S=s+ahead
 let offset=0
 for(const e of w.gates){
  const dist=Math.abs(e.s-S)
  if(dist<100)offset=(e.alt?Math.sign(e.gap)*4.5:e.gap)*Math.min(1,(100-dist)/70)
  if(!e.done&&s>e.s+5){
   e.done=true
   if([e,e.alt].some(g=>g&&Math.abs(x-w.center(s)-g.gap)<g.radius-spec.width/2+.15)&&!e.objects.some(o=>o.broken))clean++
  }
 }
 const target=w.center(S)+offset
 const h=Math.atan2(p.velocity.x,-p.velocity.z)
 const steering=clamp((Math.atan((target-x)/ahead)-(speed<2?0:h))*7)
 p.step(1/120,{assist:cfg.assist,grip:w.grip,steer:steering,brake:Math.max(0,clamp((speed-23)*.45)),throttle:speed<21?1:0},damage)
 time+=1/120
 race.tick(p,time,()=>{})
}
console.log('Konkan Ghat',(-p.position.z).toFixed(1),'m',time.toFixed(2),'s',race.splits.length,'splits',clean,'clean passes of',w.gates.length)
assert(-p.position.z>=w.length&&race.splits.length===race.targets.length&&clean>0)
assert(race.finish(time,clean,1).includes('Personal best'))
const retry=new Race(w,layer,car,cfg,5,seed)
assert.equal(retry.pb.clean,clean)
retry.draw(4,true,true)
assert(w.ghost&&retry.mesh.geometry.attributes.position.count>1000)
assert(Number.isFinite(w.ghost.length()))
retry.draw(4,true,false)
assert(!w.ghost)
assert(!retry.finish(time+5,0,0).includes('Personal best'))
console.log('PB retained, ghost rendered and hidden.')
