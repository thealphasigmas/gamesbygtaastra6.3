import {build,routes,challenges,weather} from './ghats.js'
import {cars} from './cars.js'
import {Physics} from './physics.js'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
const blank=()=>({engine:0,steering:0,body:0,brakes:0,wheels:[0,0,0,0]})
for(let i=0;i<routes.length;i++){
 const w=build(null,{passID:i},true)
 for(const p of w.points){
  const r=w.locate(p.x,p.z)
  assert(Math.abs(r.s-p.s)<.01,i+' / '+p.s+' matched '+r.s)
  for(const q of [-5,5]){
   const u=w.locate(p.x+p.cs*q,p.z+p.sn*q)
   assert(Math.abs(u.q-q)<.1,i+' '+p.s+' vs '+u.s)
   assert(Math.abs(u.s-p.s)<.5)
  }
 }
 const s=new Physics(w,cars[47])
 for(const b of w.bends){
  w.place(s,b.s+6,false)
  assert(Math.abs(w.locate(s.position.x,s.position.z).q)<.05)
 }
 console.log(w.name,w.length,w.bends.length,'bends tested')
}
for(let i=0;i<challenges.length;i++){
 const cfg={passID:9,job8:i,climate8:'Dynamic',best:{},car:47,bank:0}
 const w=build(null,cfg,true),s=new Physics(w,cars[47]),d=blank(),input={}
 w.place(s,6,true);s.throttle=1;w.setup(input,s)
 assert.equal(input.coast,i===5)
 w.advance(s,d,1,()=>{},true)
 s.position.copy(w.at(w.length-(i===10?10:0)))
 for(let k=0;k<365;k++)if(w.advance(s,d,2+k/120,()=>{},true))break
 assert(w.finished&&!w.reason,challenges[i][0])
 w.result(cfg,s,100);assert(cfg.bank>=36)
 if(i===4){assert(!w.repair(d));assert(w.repair({...d,body:1,engine:1}))}
 if(i===12){s.fuel=.22;s.tyreWear=.4;w.place(s,1200,false);assert(s.fuel===.22&&s.tyreWear===.4)}
 if(i===3){w.place(s,6,true);s.throttle=1;d.body=.05;w.advance(s,d,2,()=>{},true);assert(w.reason)}
}
console.log('End conditions and recovery passed')
const w=build(null,{passID:9},true),d=blank(),p=new Vector3()
for(const id of [47,32,38]){
 let hits=0,offset=0,recovered=false
 const sim=new Physics(w,cars[id],()=>hits++)
 w.place(sim,6,true)
 for(let i=0;i<48000;i++){
  const c=w.locate(sim.position.x,sim.position.z),v=sim.velocity.length(),q=sim.quaternion
  const target=w.at(c.s+10),aim=Math.atan2(target.x-sim.position.x,sim.position.z-target.z)
  p.set(0,0,-1).applyQuaternion(q)
  const a=aim-Math.atan2(p.x,-p.z)
  const desired=10.7
  const input={assist:'Assisted',throttle:Math.min(1,Math.max(0,(desired-v)*.5)),brake:Math.min(1,Math.max(0,(v-desired)*.34)),steer:Math.max(-1,Math.min(1,Math.atan2(Math.sin(a),Math.cos(a))*sim.spec.wheelbase*.69))}
  sim.step(1/120,input,d)
  if(!recovered&&c.s>200){w.place(sim,c.s,false);recovered=true}
  offset=Math.max(offset,Math.abs(c.q))
  const result=w.advance(sim,d,i/120,()=>{},true)
  if(result)break
 }
 console.log(sim.spec.name,w.progress,'max offset',offset,'hits',hits,'rotor',sim.rotor)
 assert(w.finished&&hits===0&&offset<3.9)
}
