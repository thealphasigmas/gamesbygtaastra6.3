import assert from 'node:assert/strict'
import * as Lab from './lab.js'
import {Physics} from './physics.js'
import {cars} from './cars.js'
const damage={wheels:[0,0,0,0],engine:0,steering:0,brakes:0}
const input={assist:'Assisted',grip:1}
for(const labTest of ['Frontal','Offset','Side','Rollover']){
 let count=0,maxError=0,nose=0
 for(const spec of cars)for(const launch of [20,100,300])for(const labAngle of [0,30]){
  const w=Lab.world(null,{labTest,labAngle,launch},spec)
  const sim=new Physics(w,spec,(...args)=>Lab.hit(sim,...args))
  Lab.launch(sim)
  for(let j=0;j<620;j++){
   Lab.before(sim,input)
   sim.step(1/120,input,damage)
   if(Lab.done(sim))break
  }
  const c=w.lab.contact
  assert(w.lab.released)
  assert(c,spec.name+' '+labTest+' '+labAngle+' '+launch)
  assert(Number.isFinite(sim.position.length()))
  if(labTest!=='Rollover')maxError=Math.max(maxError,Math.abs(c.speed-launch))
  if(labTest==='Offset'&&c.x<0)nose++
  count++
 }
 assert.equal(nose,0)
 assert(maxError<1)
 console.log(labTest,count,'processed, largest speed error',maxError.toFixed(3),'wrong offset',nose)
}

import * as T from 'three'
import {createCar} from './cars.js'
import {equip,movePanels} from './doors.js'
import {stepHinges,bodyHinges,repairHinges,poseHinges} from './hinges.js'
import {Damage} from './damage.js'

const memory=new Map()
globalThis.localStorage={getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)}
const spec=cars[32],car=equip(createCar(32),spec,32),scene=new T.Scene()
scene.add(car.root)
const camera=new T.PerspectiveCamera(),aim=new T.Vector3(),pos=new T.Vector3()
let results=0
for(const labTest of ['Frontal','Offset','Side','Rollover','Door strike'])for(const launch of [20,120,300]){
 const w=Lab.world(null,{labTest,labAngle:10,launch},spec)
 const dmg=new Damage(scene,car,spec,w)
 const notify=(id,v,point)=>Lab.hit(sim,v,...point.sub(sim.position).applyQuaternion(sim.quaternion.clone().invert()).toArray())
 const sim=new Physics(w,spec,(v,x,y,z,c)=>{
  car.root.position.copy(sim.position);car.root.quaternion.copy(sim.quaternion)
  dmg.hit(v,x,y,z,c.velocity)
  Lab.hit(sim,v,x,y,z)
  bodyHinges(car,sim,dmg.time,v,x,y,z,notify)
 })
 Lab.launch(sim)
 if(labTest==='Door strike')car.targets.fl=1
 movePanels(car,0,car.targets)
 for(let j=0;j<620;j++){
  movePanels(car,1/120)
  Lab.before(sim,input)
  sim.step(1/120,input,dmg)
  stepHinges(car,sim,dmg.time,1/120,notify)
  dmg.update(1/120,sim.velocity.length())
  poseHinges(car,sim,dmg.time)
  if(j%8===0)for(let view=0;view<12;view++){
   pos.copy(sim.position);pos.z-=1;aim.copy(sim.position)
   Lab.camera(w,sim,view,pos,aim,camera)
   assert(Number.isFinite(pos.length()+aim.length()))
   assert(!w.lab.bounds?.containsPoint(pos),labTest+' '+launch+' '+view)
  }
  if(Lab.done(sim))break
 }
 assert(w.lab.released)
 assert(w.lab.contact)
 assert(Number.isFinite(w.lab.contact.speed))
 if(labTest==='Door strike'){
  assert(car.hinges.fl.stress>0)
  if(launch>=120)assert(car.hinges.fl.broken)
 }
 const report=Lab.result(sim,dmg,car)
 console.log(labTest,launch,'speed',w.lab.contact.speed.toFixed(1),'normal',w.lab.contact.normal.toFixed(1),'body',dmg.body.toFixed(2),'FL stress',car.hinges.fl.stress.toFixed(2))
 assert(report.includes('Slow replay')&&report.includes('Front left door')&&!report.includes('NaN'))
 if(results++)assert(report.includes('Compared with'))
 assert.equal(report,Lab.result(sim,dmg,car))
 dmg.seek(0);poseHinges(car,sim,0);assert.equal(dmg.body,0)
 dmg.seek(dmg.time);poseHinges(car,sim,dmg.time)
 dmg.repair();repairHinges(car);Lab.launch(sim)
 assert.equal(dmg.body,0);assert.equal(car.hinges.fl.broken,false)
 assert.equal(w.lab.contact,null);assert.equal(w.lab.released,false)
 assert.equal(-sim.position.z,5)
 dmg.dispose()
}
