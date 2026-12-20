import test from 'node:test'
import assert from 'node:assert/strict'
import {expedition} from './roamLogic.js'
import {runs,startRun,stepRun,initRuns,leaveRun} from './activities.js'
for(const [id,name] of runs)test('Activity stages · '+name,()=>{
 const g=expedition()
 initRuns(g)
 startRun(g,id)
 if(id==='cave')return assert.ok(g.caveLab&&g.menu==='flight')
 assert.equal(g.menu,'')
 let photos=0;g.capture=()=>photos++
 for(const p of g.run.list){
  assert.equal(g.run.point,p)
  g.time+=4;g.x=p[0];g.z=p[1];g.altitude=p[3]||0
  g.truck.x=g.x;g.truck.z=g.z
  stepRun(g,true)
  if(g.run?.point===p)stepRun(g,true)
 }
 assert.equal(g.runResult?.result,'Complete')
 assert.ok(g.records[id]>0)
 if(id==='road')assert.equal(g.roads.length,3)
 if(id==='photo')assert.equal(photos,2)
 if(id==='drill')assert.equal(g.analysed,1)
})
test('timer expiry, retry and restore',()=>{
 const g=expedition();initRuns(g);const hour=g.hour
 startRun(g,'black');g.time=101;stepRun(g)
 assert.equal(g.runResult.result,'Time expired')
 assert.equal(g.hour,hour)
 startRun(g,'cargo');leaveRun(g)
 assert.equal(g.hour,hour)
})
test('Race drone holds altitude and renders without a pilot',async()=>{
 const {fleet}=await import('./fleet.js'),{fieldRover}=await import('./fieldRover.js')
 const {drive}=await import('./roamLogic.js')
 const g=expedition(),car=fieldRover(),update=fleet(car,g)
 initRuns(g);startRun(g,'air')
 g.altitude=8
 for(let i=0;i<200;i++)drive(g,.02)
 update(g,.02,()=>0)
 assert.ok(Math.abs(g.altitude-10)<.1)
 assert.ok(car.root.getObjectByName('Inspection drone 0'))
})
