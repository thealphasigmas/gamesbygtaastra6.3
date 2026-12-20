import test from 'node:test'
import assert from 'node:assert/strict'
import {advance,defaults} from './docking.js'
test('orbital autopilot aligns and brakes',()=>{
 let d=defaults();d.auto=true;for(let i=0;i<2400;i++)advance(d,1/60)
 assert.equal(d.outcome,'Docked');assert.ok(d.fuel<100)
})
test('unsafe contact fails and stops time',()=>{
 let d={...defaults(),x:0,y:0,range:.002,speed:.8}
 advance(d,.02);advance(d,.02);assert.equal(d.outcome,'Hard contact');assert.equal(d.time,.02)
})
