import test from 'node:test'
import assert from 'node:assert/strict'
import {diver,operate,move,gap,centre} from './caveRoute.js'
test('tube lift, guide, cable trip, recovery and base commissioning',()=>{
 const g=diver()
 for(let i=0;i<9;i++){
  assert.equal(g.stage,i)
  if(gap(g)>2)operate(g)
  for(let n=0;n<500&&g.guide;n++)move(g,.04)
  assert.ok(gap(g)<2)
  operate(g)
  if(i===0)for(let n=0;n<170;n++)move(g,.04)
  if(i===3){
   for(let n=0;n<74;n++)move(g,.04)
   assert.ok(g.jam>0)
   for(let attempt=0;attempt<4&&g.stage===3;attempt++){
    for(let n=0;n<54;n++)move(g,.04)
    operate(g)
    for(let n=0;n<46;n++)move(g,.04)
    g.pull=false
   }
  }
 }
 assert.equal(g.stage,9)
 assert.equal(g.air,100)
})
test('movement boundaries, pausing and rescue',()=>{
 const g=diver(1)
 g.keys.d=true
 for(let n=0;n<500;n++)move(g,.04)
 assert.ok(g.x<=centre(g.d)+3.05)
 g.paused=true;g.air=.005;move(g,.04);assert.equal(g.air,.005)
 g.paused=false;move(g,.04);assert.equal(g.air,100)
})
