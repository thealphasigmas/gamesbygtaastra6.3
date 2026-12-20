// Deterministic keyboard, weight-transfer, and suspension regression checks.
// node handling.test.mjs
import assert from 'node:assert/strict'
import * as T from 'three'
import {Physics} from './physics.js'
import {cars} from './cars.js'
import {makeWorld} from './world.js'
const dt=1/120, neutral={assist:'Assisted',throttle:0,steer:0,brake:0}
const stock={wheels:[0,0,0,0],steering:0,engine:0,brakes:0}
const flat={width:50,center:()=>0,height:()=>0,ground:()=>0}
const runs=[]
for(const spec of cars){
 const p=new Physics(flat,spec)
 const prep=()=>{
   p.reset()
   for(let i=0;i<120;i++)p.step(dt,neutral,stock)
 }
 prep()
 p.velocity.z=-100/3.6
 for(let i=0;i<1200&&p.velocity.length()>.2;i++){
   p.step(dt,{...neutral,brake:1},stock)
   if(i===48)assert(p.loads[0]+p.loads[1]>p.balance+.06,spec.name+' transfers load to front')
 }
 assert(p.velocity.length()<=.2)
 const stop=-p.position.z-5
 prep()
 p.velocity.z=-113/3.6
 let peakLoad=0
 for(let i=0;i<270;i++){
   p.step(dt,{...neutral,steer:i<30?1:0},stock)
   peakLoad=Math.max(peakLoad,p.loads[0]+p.loads[2])
 }
 assert(peakLoad>.52,spec.name+' transfers load to outside tyres')
 assert(p.position.x>.1&&p.position.x<5,spec.name+' steering release')
 assert(Math.abs(p.omega.y)<.02&&p.steer===0,spec.name+' yaw settles')
 prep()
 p.position.y=.5;p.grounded=false
 let bump=0,rebound=0,contact=false
 for(let i=0;i<300;i++){
   p.step(dt,neutral,stock)
   if(p.grounded)contact=true
   bump=Math.max(bump,p.suspension[0])
   if(contact&&bump>.02)rebound=Math.min(rebound,p.suspension[0])
 }
 assert(contact&&bump>.02&&bump<=p.setup.travel+1e-6)
 assert(Math.abs(p.position.y)<.02&&Math.abs(p.velocity.y)<.05,spec.name+' ride settles after landing')
 if(spec.gearKmh)runs.push({car:spec.name,'100–0 m':stop.toFixed(1),'0.5m drop, bump mm':Math.round(bump*1000),'rebound mm':Math.round(rebound*1000)})
}
console.table(runs)
// Instantiate the same collision geometry as the game without drawing textures.
const c=new Proxy({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>o[k]??(()=>c)})
globalThis.document={createElement:()=>({getContext:()=>c})}
const w=makeWorld(new T.Group(),1)
const starts=[190,320,460,700,920,1100,1250,1300,1340]
let roll=0,lateral=0,offset=0,tests=0,railTests=0,briefRoll=0
const right=new T.Vector3()
for(const start of starts)for(const side of [-1,1])for(const taps of [12,24,36]){
 const hits=[]
 const p=new Physics(w,cars.find(v=>v.name==='Toyota Fortuner'),(...args)=>hits.push(args))
 p.reset(start)
 p.velocity.set(0,0,-113/3.6).applyQuaternion(p.quaternion)
 for(let i=0;i<40;i++)p.step(dt,neutral,stock)
 p.velocity.setLength(113/3.6)
 for(let i=0;i<taps+240;i++){
   p.step(dt,{...neutral,steer:i<taps?side:0},stock)
   right.set(1,0,0).applyQuaternion(p.quaternion)
   roll=Math.max(roll,Math.abs(Math.asin(right.y))*180/Math.PI)
   if(taps<=24){
     briefRoll=Math.max(briefRoll,Math.abs(Math.asin(right.y))*180/Math.PI)
     lateral=Math.max(lateral,Math.abs(right.dot(p.velocity)))
     offset=Math.max(offset,Math.abs(p.position.x-w.center(-p.position.z)))
   }
   assert(new T.Vector3(0,1,0).applyQuaternion(p.quaternion).y>.72,'No rollover at '+start+' m')
 }
 if(hits.length){
   // Holding against the bend for 300ms can put the car into the rail
   // when coasting for two seconds without a corrective input.
   assert(taps===36&&hits.every(a=>a[4].kind==='guardrail'))
   railTests++
 }
 tests++
}
console.log('Fortuner 113 km/h at key-down on curved stairs.',tests,'runs, no rollovers. Maximum roll',roll.toFixed(2),'deg.',railTests,'guardrail touches on 300ms tests.')
console.log('100/200ms tests only. Peak roll',briefRoll.toFixed(2),'deg, lateral tyre speed',lateral.toFixed(2),'m/s, centreline offset',offset.toFixed(2),'m')
assert(roll<15&&lateral<2&&offset<w.width/2-1)

// The same digital full-lock turn at a low controlled speed should give a
// Nano a much smaller swept path than a stretched saloon. Record lateral
// offset at the first quarter turn. This is a control test, not a measured
// real-world kerb-to-kerb turning diameter.
const asphalt={...flat,roam:true,sector:()=>({grip:1}),surface:()=>({road:true,grip:1})}
const sand={...asphalt,surface:()=>({road:false,grip:.58,resistance:.057})}
const travel=new Map(),heading=new T.Vector3()
for(const spec of cars){
 const p=new Physics(asphalt,spec)
 p.velocity.z=-4
 let reach=0
 for(let i=0;i<900;i++){
   const throttle=Math.max(0,Math.min(1,(4.4-p.velocity.length())*2))
   p.step(dt,{...neutral,throttle,steer:1},stock)
   heading.set(0,0,-1).applyQuaternion(p.quaternion)
   if(heading.z>0){reach=p.position.x;break}
 }
 assert(reach>1&&reach<15,spec.name+' completes quarter turn')
 const r=new Physics(sand,spec)
 r.quaternion.setFromAxisAngle(new T.Vector3(0,1,0),-Math.PI/2)
 for(let i=0;i<600;i++)r.step(dt,{...neutral,throttle:1,assist:'Beginner'},stock)
 assert(r.position.x>2&&Math.abs(r.position.z+5)<1e-3,spec.name+' free driving across world x-axis without lane pull')
 assert(r.roadGrip>=.57&&r.roadGrip<.7)
 travel.set(spec.name,{reach,grip:r.roadGrip})
}
const nano=travel.get('Tata Nano'),limo=travel.get('Stretch Limousine'),buggy=travel.get('4×4 Desert Buggy')
assert(limo.reach>nano.reach*2)
assert(buggy.grip>nano.grip*1.1)
console.log(cars.length,'chassis completed full-lock quarter turns and lateral sand starts. Offset at 90 degrees, Nano',nano.reach.toFixed(2),'m / limousine',limo.reach.toFixed(2),'m')

// Check that a vehicle on each branch receives its own coefficient
// instead of the regular tread value in the centre of each of the three flights.
assert.equal(w.bypasses.length,3)
for(const b of w.bypasses){
 const p=new Physics(w,cars[32]),s=(b.start+b.end)/2
 p.reset(s)
 p.position.x=w.center(s)+6.7*b.side
 p.position.y=w.ground(p.position.x,s)+.01
 p.velocity.set(0,0,-12).applyQuaternion(p.quaternion)
 for(let i=0;i<24;i++)p.step(dt,neutral,stock)
 assert(p.grounded&&Number.isFinite(p.position.y))
 assert(Math.abs(p.roadGrip-b.grip)<.001,b.name+' surface')
 console.log(b.name,'grip',p.roadGrip.toFixed(2))
}
