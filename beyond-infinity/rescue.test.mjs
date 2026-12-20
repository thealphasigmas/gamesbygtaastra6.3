import {test} from 'node:test'
import assert from 'node:assert/strict'
import {fresh,tick,control} from './rescueLogic.js'
for(const space of [false,true])for(const hard of [false,true])test('complete '+(space?'Nightfall':'Sol 47')+' hard='+hard,()=>{
 const g=fresh(space,hard)
 for(const step of g.steps){
 control(g,'g')
 for(let j=0;j<900&&!g.ready&&!g.outcome;j++)tick(g,.025)
 assert.ok(g.ready,JSON.stringify(g))
 control(g,'e')
 if(g.tuning){control(g,'e');assert.equal(g.work,0);g.dial=step[6];control(g,'e')}
 for(let i=0;i<72;i++)tick(g,.025)
 }
 assert.ok(g.won,JSON.stringify(g))
})
test('drift, braking, pause and failure',()=>{
 let g=fresh(true);g.keys.w=true;for(let j=0;j<60;j++)tick(g,.02)
 g.keys={};let v=g.vz;tick(g,.02);assert.equal(v,g.vz)
 g.keys[' ']=true;tick(g,.02);assert.ok(g.vz>v)
 control(g,'p');let z=g.z;tick(g,.02);assert.equal(z,g.z)
 control(g,'p');g.o2=.001;tick(g,.02);assert.ok(g.outcome)
})
test('tuning locks onto equipment at the edge of reach',()=>{
 const g=fresh(true)
 Object.assign(g,{i:1,x:-7.73,y:5,z:-10,vx:.86,started:true})
 tick(g,.001)
 assert.ok(g.ready)
 control(g,'e')
 for(let i=0;i<100;i++)tick(g,.02)
 assert.ok(g.ready&&g.tuning)
 g.dial=72
 control(g,'e')
 assert.ok(g.work>0)
})
test('habitat drill keeps the astronaut inside, pauses and permits a reserve failure',async()=>{
 const {enterHabitat}=await import('./rescueLogic.js')
 const g=fresh(false)
 enterHabitat(g)
 assert.equal(g.view,1)
 g.keys.d=g.keys.s=true
 for(let j=0;j<250;j++)tick(g,.02)
 assert.equal(g.x,1.42)
 assert.equal(g.z,5.91)
 control(g,'p');const n=g.reserve;tick(g,.02);assert.equal(g.reserve,n)
 control(g,'p');g.reserve=.001;tick(g,.02);assert.equal(g.outcome,'Cabin reserve depleted')
})
test('hard re-entry allows a limited deployment window after heating',async()=>{
 const {boardCapsule}=await import('./rescueLogic.js')
 const g=fresh(true,true);boardCapsule(g)
 g.i=7
 for(let j=0;j<350;j++)tick(g,.02)
 assert.ok(g.heat>1500&&!g.ready)
 control(g,'e');assert.equal(g.work,0)
 for(let j=0;j<390;j++)tick(g,.02)
 assert.ok(g.ready&&g.altitude===8700)
 for(let j=0;j<400;j++)tick(g,.02)
 assert.equal(g.outcome,'Missed parachute window')
})
