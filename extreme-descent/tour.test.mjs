import * as T from 'three'
import {tours,course,start,jobs,migrate,upgrade,buy} from './tour.js'
import {makeWorld} from './world.js'
import {strict as assert} from 'node:assert'
let count=0
for(let id=0;id<tours.length;id++)for(let leg=0;leg<tours[id][3];leg++){
 const r=course(id,leg,leg%4),w=makeWorld(null,r.map,true,'Low',r)
 assert(r.bends.length>=3,r.name+' bends '+r.bends.length)
 for(let s=0;s<w.length;s+=4){
  const x=w.center(s)
  assert(Number.isFinite(w.ground(x,s)))
  assert(Math.abs(x-w.center(s+1))<2.7)
 }
 count++
}
console.log(count,'route stages sampled')
const cfg={leg:0,bank:500,car:0,mods:{}}
buy(cfg,0,()=>{});assert.equal(cfg.bank,250);assert.equal(upgrade({hp:100},cfg).hp,118)
const removed=new Set(['traffic','rival','truck','police','wreck'])
for(let j=0;j<jobs.length;j++){
 const save={job:j,resume7:{job:j,leg:2}}
 migrate(save)
 assert.equal(save.job,jobs[j]?j:0)
 assert.equal(save.resume7.job,save.job)
 assert.equal(save.resume7.leg,2)
 if(!jobs[j])continue
 for(let id=0;id<tours.length;id++){
  const r=course(id,0),route=makeWorld(null,r.map,true,'Low',r)
  route.gates=[]
  start(null,route,{job:j,roll:14},()=>{})
  assert(!route.actors.some(a=>removed.has(a.kind)))
  assert(!route.obstacles.some(a=>removed.has(a.kind)))
 }

 const c=course(0,0),w=makeWorld(null,c.map,true,'High',c)
 w.gates=[]
 const run=start(null,w,{job:j,roll:42},()=>{})
 const sim={position:new T.Vector3(),velocity:new T.Vector3(),quaternion:new T.Quaternion(),spec:{length:4},grounded:true}
 const drive=(s,t)=>{sim.position.set(w.center(s),w.height(s),-s);return run.step(sim,t,{}, {power:1,grip:1})}
 for(let k=0;k<350;k++)drive(k*8,k*.29)
 if(j===11)sim.velocity.set(0,0,0)
 if(j===11)for(let k=0;k<370;k++)drive(393,k/120)
 if(j===8)assert(run.result(true,101).finished)
 if(j===11){console.log(run.info(393,3));assert(run.result(true,100).finished)}
 run.reset()
 if([5,8].includes(j))assert(drive(5,200))
 if([6,7,9].includes(j)){run.hit(65);assert(drive(5,1))}
 if(j===4){drive(1300,60);assert.match(run.info(1300,60),/Handbrake/)}
}
console.log('10 activity simulations, upgrade, reset and failure checks passed')
