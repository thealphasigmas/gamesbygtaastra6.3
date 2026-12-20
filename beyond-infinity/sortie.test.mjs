import test from 'node:test'
import assert from 'node:assert/strict'
import {expedition,fill,drive,interact,prompt} from './roamLogic.js'
test('solo flight from the start pad to landing and dismount',()=>{
 const g=expedition()
 g.vehicle='hopper'
 fill(g,3)
 interact(g)
 assert.ok(g.driving)
 const run=(keys,n)=>{g.keys=keys;while(n--)drive(g,.02)}
 run({r:true},180)
 assert.ok(g.altitude>16)
 interact(g)
 assert.ok(g.driving)
 run({w:true,a:true},65)
 assert.ok(g.speed>1)
 run({' ':true},80)
 run({f:true},550)
 assert.equal(g.altitude,0)
 assert.equal(prompt(g),'Exit helicopter')
 interact(g);assert.ok(!g.driving)
})
