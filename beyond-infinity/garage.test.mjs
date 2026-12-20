import {Group} from 'three'
import {badlands} from './badlands.js'
import {biomes} from './biomes.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {expedition,drive,fill} from './roamLogic.js'
import {vehicles,board} from './motorPool.js'
import {act} from './pairGuide.js'
import {stages} from './pairSteps.js'
for(const role of [0,1])test('walk guided routes and do all tasks as player '+(role+1),()=>{
 const g=expedition();fill(g,3)
 const outside=new Group()
 g.rockTest=badlands(outside,()=>0)
 biomes(outside,()=>0,g)
 Object.assign(g,{duo:true,x:role?10:17,z:21,pending:-1,ready:0,confirmPair:()=>g.confirmed=true})
 for(const [step,label,...targets] of stages.slice(0,-1)){
 const [name,x,z]=targets[role]
 g.colony.step=step;g.way=[x,z,name];g.confirmed=false
 act(g)
 for(let i=0;g.route&&i<2500;i++)drive(g,.02)
 if(!g.confirmed)act(g)
 assert.ok(Math.hypot(g.x-x,g.z-z)<4,label)
 assert.ok(g.confirmed,name)
 }
})
for(const [id] of vehicles)test('co-op boarding and exiting '+id,()=>{
 const g=expedition();fill(g,2);Object.assign(g,{duo:true,x:17,z:21,pending:-1,menu:'garage'})
 assert.ok(board(g,id));assert.ok(g.driving);assert.equal(g.menu,'')
 g.keys=id==='hopper'?{r:true}:{w:true}
 for(let i=0;i<50;i++)drive(g,.02)
 assert.ok(g.speed||g.altitude)
 if(g.altitude){act(g);assert.ok(g.driving);g.keys={f:true};for(let i=0;i<200;i++)drive(g,.02)}
 act(g);assert.ok(!g.driving)
})
