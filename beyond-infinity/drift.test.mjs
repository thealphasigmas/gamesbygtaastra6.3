import test from 'node:test'
import assert from 'node:assert/strict'
import {suit,begin,objective,anchor,tick,grab} from './drift.js'
const run=(g,n)=>{for(let i=0;i<n*100;i++)tick(g,.01)}
test('inertial coasting, brake, pause and tether',()=>{
 let g=suit();begin(g,0);g.keys={w:true};run(g,1);g.keys={};const v=g.v.clone();run(g,1);assert.ok(g.v.equals(v))
 g.keys={' ':true};run(g,1);assert.ok(g.v.length()<.001)
 g.keys={e:true};run(g,20);assert.ok(g.p.distanceTo(anchor)<=18.00001)
 g.menu=true;const p=g.p.clone();run(g,1);assert.ok(p.equals(g.p))
})
for(const mode of [1,2])test('guided rendezvous '+mode,()=>{
 let g=suit();begin(g,mode);grab(g);assert.equal(g.step,0)
 for(let j=0;j<(mode===1?3:2);j++){
 g.assist=true;run(g,14);assert.ok(objective(g).relative<.46);grab(g)
 }
 assert.equal(g.result,mode===1?'Power restored':'Telemetry recovered')
})
import {expedition,drive,fill,interact,cruise} from './roamLogic.js'
test('cruise holds speed and brake overrides it for every model',()=>{
 for(const vehicle of ['rally','buggy','rescue','truck','rover']){
 const g=expedition();g.vehicle=vehicle;fill(g,2);interact(g);cruise(g)
 for(let n=0;n<100;n++)drive(g,.02)
 assert.equal(g.truck.drive,4);g.keys={' ':true}
 for(let n=0;n<30;n++)drive(g,.02)
 assert.equal(g.truck.drive,0);assert.equal(g.cruise,0)
 }
})
