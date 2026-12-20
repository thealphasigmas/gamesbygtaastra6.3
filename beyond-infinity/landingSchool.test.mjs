import {test} from 'node:test'
import assert from 'node:assert/strict'
import {lessons,schoolFlight,stepSchool,rewind,marker} from './landingSchool.js'
for(const [i,[name]] of lessons.entries())test('training • '+name,()=>{
 for(const level of [0,1]){
 const g=schoolFlight(i,level)
 g.mode='flying';g.auto=level===1;g.keys[' ']=true
 for(let j=0;j<1200&&g.mode==='flying';j++)stepSchool(g,.1)
 assert.equal(g.mode,'landed',JSON.stringify([g.reason,g.fuel,g.x,g.z,g.y,g.vy,g.time]))
 assert.ok(g.score>0&&g.score<=100)
 const end=g.time
 rewind(g)
 assert.equal(g.mode,'paused')
 assert.ok(Math.abs(g.time-Math.max(0,end-(level?5:10)))<.15)
 }
})
test('easy release brakes, expert rewind disabled',()=>{
 const g=schoolFlight();g.mode='flying';g.keys[' ']=true;stepSchool(g,4);g.keys={};stepSchool(g,6)
 assert.ok(Math.abs(g.vy)<.01&&g.y>0);assert.equal(marker(g).color,0x65ffd9)
 const pro=schoolFlight(1,2);pro.mode='flying';stepSchool(pro,1);rewind(pro);assert.equal(pro.mode,'flying')
})
