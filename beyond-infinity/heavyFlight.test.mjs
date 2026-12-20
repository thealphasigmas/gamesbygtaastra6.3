import test from 'node:test'
import assert from 'node:assert/strict'
import {fly,vehicle,next,retry,legs} from './heavyFlight.js'
for(const rate of [1,2,4])test('full assisted Mars return at '+rate+'x',()=>{
 const g=vehicle();g.rate=rate;g.reserve=false
 for(let i=0;i<15;i++){
  assert.equal(g.i,i);assert.ok(g.ready)
  next(g)
  for(let frame=0;frame<2200&&!g.ready&&!g.bad;frame++)fly(g,.016)
  assert.equal(g.bad,'',legs[g.i][0]+' '+g.bad)
 }
 assert.equal(g.i,16);assert.equal(g.h,0);assert.ok(g.fuel>0);assert.equal(g.day,259)
})
test('launch interlock and manual failure checkpoint',()=>{
 const g=vehicle();g.power=50;next(g);assert.equal(g.count,0)
 g.power=95;g.assist=false;next(g)
 for(let j=0;j<900;j++)fly(g,.016,{brake:true})
 assert.ok(g.bad);retry(g);assert.equal(g.i,1);assert.equal(g.bad,'');assert.ok(g.assist)
})
test('manual flight with scheduled power, steering and cutoff holds',()=>{
 const g=vehicle();g.assist=false
 for(let i=0;i<15;i++){
  assert.equal(g.i,i)
  const fuel=g.fuel
  fly(g,.02,{gas:true});assert.equal(g.fuel,fuel)
  next(g)
  for(let frame=0;frame<2200&&!g.ready&&!g.bad;frame++){
   const f=g.t/(legs[g.i][1]||1),p=legs[Math.max(0,g.i-1)][5]*(1-f)+legs[g.i][5]*f
   const y=Math.sin(Math.PI*f)*(g.i%2?8:-7)
   fly(g,.016,{up:g.pitch<p,down:g.pitch>p,left:g.yaw>y,right:g.yaw<y})
  }
  assert.equal(g.bad,'');assert.equal(g.assist,false)
 }
 assert.equal(g.i,16)
})

import {approach,needsArm,seatCommand} from './heavyFlight.js'
test('cockpit safety locks and keyboard path from ignition through ocean recovery',()=>{
 const g=vehicle();g.seated=true
 for(let i=0;i<15;i++){
  assert.equal(g.i,i)
  if(needsArm(i)){
   assert.equal(seatCommand(g),false)
   assert.equal(g.i,i);g.armed=true
  }
  assert.equal(seatCommand(g),true)
  assert.equal(g.armed,false)
  for(let n=0;n<2300&&!g.ready&&!g.bad;n++)fly(g,.016)
  assert.equal(g.bad,'')
 }
 assert.equal(g.i,16)
 assert.equal(seatCommand(g),false)
})
test('practice enters coast without losing callsign and can hold',()=>{
 const g=vehicle();g.name='Skylark';approach(g)
 assert.equal(g.i,8);assert.equal(g.name,'Skylark');assert.ok(g.seated&&g.practice)
 const h=g.h;g.paused=true;fly(g,1);assert.equal(g.h,h)
 g.paused=false;fly(g,.016);assert.ok(g.h<h)
})
