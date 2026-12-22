import assert from 'node:assert/strict'
import {cars,createCar} from './cars.js'
import {Physics} from './physics.js'
import {equip,movePanels} from './doors.js'
import {stepHinges,poseHinges,repairHinges,relocateHinges,bodyHinges} from './hinges.js'
import * as Lab from './lab.js'
function run(c,s,id,speed,x,y=0,height=2,reverse=false){
 repairHinges(c)
 const w={height:s=>0,ground:()=>0,center:()=>0,width:10,obstacles:[{x,y,w:.32,h:height,z:-10,d:.22,kind:'concrete'}]}
 const sim=new Physics(w,s)
 const hits=[]
 sim.reset(reverse?15:5)
 sim.velocity.z=reverse?speed:-speed
 for(const k in c.open)c.open[k]=c.targets[k]=+(id===k)
 movePanels(c,0,c.open)
 for(let k=0;k<120*10/speed;k++){
  movePanels(c,1/120)
  sim.position.addScaledVector(sim.velocity,1/120)
  stepHinges(c,sim,k/120,1/120,(...args)=>hits.push(args))
  poseHinges(c,sim,(k+1)/120)
 }
 return {sim,hits}
}
let direct=0
for(let i=0;i<cars.length;i++){
 const s=cars[i],c=equip(createCar(i),s,i)
 if(i>=38)assert.deepEqual(Object.keys(c.hinges).sort(),[45,46].includes(i)?['boot','fl','fr','hood']:['boot','fl','fr','hood','rl','rr'])
 for(const h of Object.values(c.hinges)){
  assert(h.probes.length>=5)
  assert(h.reach>0&&Number.isFinite(h.reach))
  h.pivot.traverse(o=>{if(o.geometry)assert(o.geometry.attributes.position.array.every(Number.isFinite))})
 }
 // Isolate panel sweeps from chassis contacts. Strike each fully opened
 // leaf with a narrow fixture through its tip, including coach doors and
 // the side-swing, drop-down and upward-opening tailgates.
 for(const [id,h] of Object.entries(c.hinges)){
  repairHinges(c)
  for(const k in c.open)c.targets[k]=+(k===id)
  movePanels(c,0,c.targets)
  const tip=h.probes.reduce((a,b)=>a.lengthSq()>b.lengthSq()?a:b).clone().applyQuaternion(h.pivot.quaternion).add(h.base)
  const strike=run(c,s,id,35,tip.x,tip.y-.11,.24,id==='boot')
  assert(h.broken&&strike.hits[0]?.[0]===id,s.name+' '+id)
  direct++
 }
 repairHinges(c)
 for(const k in c.targets)c.targets[k]=0
 // A discontinuous relocation must never sweep the moving panel through a gate.
 const w={height:()=>0,ground:()=>0,center:()=>0,width:15,obstacles:[{x:-s.width/2-.51,y:0,w:.32,h:2,z:-20,d:.22,kind:'concrete'}]}
 const parked=new Physics(w,s)
 c.targets.fl=1;movePanels(c,0,c.targets)
 stepHinges(c,parked,0,1/120)
 parked.reset(35);relocateHinges(c)
 assert(!c.hinges.fl.prev)
 stepHinges(c,parked,1/120,1/120)
 assert.equal(c.hinges.fl.stress,0)
 assert.equal(c.open.fl,1)
 const {hits,sim}=run(c,s,'fl',25,-s.width/2-.51)

 assert(c.hinges.fl.broken)
 assert.deepEqual(hits.map(a=>a[0]),['fl'])
 assert(sim.omega.y>0)
 poseHinges(c,sim,0)
 assert.equal(c.hinges.fl.broken,false)
 poseHinges(c,sim,.4)
 assert(c.hinges.fl.broken)
 sim.reset(55);relocateHinges(c);poseHinges(c,sim,.4)
 assert(c.hinges.fl.broken&&c.hinges.fl.stress===1)
 repairHinges(c)
 assert.equal(c.hinges.fl.broken,false)
 assert(c.hinges.fl.pivot.position.equals(c.hinges.fl.base))
 strike(c,s,20,'Door strike',false)
 strike(c,s,90,'Door strike',false)
}
const s=cars[32],c=equip(createCar(32),s,32)
for(const id of ['fl','fr','rl','rr','boot','hood']){
 const h=c.hinges[id]
 const x=id.length===2?(id.endsWith('l')?-1:1)*(id[0]==='f'?1.55:1.31):0
 const {hits,sim}=run(c,s,id,35,x,id.length===2?0:s.height+.1,2,id==='boot')
 console.log(id,'strike',hits.map(a=>[a[0],a[1],a[3]]))
 assert(h.broken)
 assert(h.pivot.position.length()>0)
}
const {hits}=run(c,s,'fl',6,-1.55)
console.log('moderate',hits.map(a=>[a[0],a[1],a[3]]),c.hinges.fl.stress,c.hinges.fl.bend)
assert(c.hinges.fl.stress>0&&!c.hinges.fl.broken&&c.hinges.fl.bend!==0)
const miss=run(c,s,'fl',22,1.55)
assert(!miss.hits.length)
function strike(car,spec,launch,labTest='Door strike',print=true){
 repairHinges(car)
 const w=Lab.world(null,{labTest,launch},spec)
 const d={wheels:[0,0,0,0],engine:0,steering:0,brakes:0}
 const input={assist:'Assisted',grip:1}
 let t=0
 const sim=new Physics(w,spec,(v,x,y,z)=>{
  Lab.hit(sim,v,x,y,z)
  bodyHinges(car,sim,t,v,x,y,z)
 })
 Lab.launch(sim)
 for(const k in car.open)car.open[k]=car.targets[k]=+(k==='fl'&&labTest==='Door strike')
 for(let i=0;i<640;i++){
  movePanels(car,1/120)
  Lab.before(sim,input)
  sim.step(1/120,input,d)
  stepHinges(car,sim,t,1/120,(id,v,pt)=>{
   const p=pt.clone().sub(sim.position).applyQuaternion(sim.quaternion.clone().invert())
   Lab.hit(sim,v,p.x,p.y,p.z)
  })
  t+=1/120
  poseHinges(car,sim,t)
  if(Lab.done(sim))break
 }
 if(print)console.log('Lab',spec.name,labTest,launch,w.lab.contact?.speed,Object.values(car.hinges).map(h=>h.id+' '+Math.round(h.stress*100)).join(' / '))
 assert(w.lab.contact)
 if(labTest==='Door strike'){
  assert(car.hinges.fl.stress>0,spec.name+' missing strike at '+launch)
  assert.equal(car.hinges.fl.broken,launch>=90,spec.name+' strike at '+launch)
  assert.equal(car.hinges.fr.stress,0)
 }
}
for(const launch of [20,90,300])strike(c,s,launch)
for(const labTest of ['Frontal','Offset','Side','Rollover'])strike(c,s,130,labTest)
console.log(direct,'direct panel strikes verified.')
console.log('All',cars.length,'cars passed FL contact, release, replay, recovery and repair. All six Fortuner hinges passed direct strike.')
