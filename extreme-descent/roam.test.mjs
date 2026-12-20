import * as T from 'three'
import assert from 'node:assert/strict'
import * as Roam from './roam.js'
import {cars} from './cars.js'
import {Physics} from './physics.js'
const layer=new T.Group()
const w=Roam.world(layer,{quality:'Medium'})
const lite=Roam.world(new T.Group(),{},true)
assert.deepEqual(w.obstacles.map(v=>v.x),lite.obstacles.map(v=>v.x))
let tris=0
layer.traverse(o=>{
 if(!o.isMesh)return
 const {index,attributes}=o.geometry
 for(const v of attributes.position.array)assert(Number.isFinite(v))
 tris+=(index?.count??attributes.position.count)/3*(o.count||1)
})
console.log('Roam geometry',tris,'triangles,',w.obstacles.length,'solids')
assert(w.obstacles.length>24)
for(const o of w.obstacles)assert(w.obstacleBins[Math.floor(-o.z/10)].includes(o))
const d={engine:0,wheels:[0,0,0,0],steering:0,brakes:0}
for(let c=0;c<cars.length;c++){
 const sim=new Physics(w,cars[c])
 for(let i=0;i<Roam.spawns.length;i++){
  Roam.reset(sim,i)
  assert(!Roam.out(sim))
  assert.equal(sim.position.x,Roam.spawns[i].x)
  assert(Roam.area(sim).grip>0)
  const start=sim.position.clone()
  for(let k=0;k<360;k++)sim.step(1/120,{assist:'Beginner',throttle:1,brake:0,steer:0,grip:1},d)
  assert(sim.position.distanceTo(start)>1,cars[c].name+' '+i)
  assert(Number.isFinite(sim.velocity.length()))
  sim.quaternion.setFromAxisAngle(new T.Vector3(0,0,1),Math.PI)
  Roam.reset(sim,i,false)
  assert(new T.Vector3(0,1,0).applyQuaternion(sim.quaternion).y>.95)
  assert(sim.velocity.length()<.001)
  assert(sim.position.y>=w.ground(sim.position.x,-sim.position.z))
 }
}
const p=new Physics(w,cars[32])
Roam.reset(p,4)
let air=0
for(let k=0;k<1400;k++){
 p.step(1/120,{assist:'Assisted',throttle:1,brake:0,steer:0,grip:1},d)
 if(!p.grounded)air++
}
console.log('Free Drive takeoff',air/120,'seconds')
assert(air>24)
console.log('Tested each vehicle on',Roam.spawns.length,'spawns. Upright placement, drive and rollover recovery OK.')
