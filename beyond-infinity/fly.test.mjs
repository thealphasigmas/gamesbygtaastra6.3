import test from 'node:test'
import assert from 'node:assert/strict'
import {advance,resetFlight,destinations} from './fly.js'
test('automatic surveys scan and stop across all worlds, including slow frames',()=>{
 for(let i=0;i<destinations.length;i++)for(const dt of [.016,.18]){
 let g=resetFlight(i)
 for(let j=0;j<40/dt&&g.step<3;j++){
 advance(g,dt)
 assert.ok(g.alt>=5.999&&Number.isFinite(g.alt))
 }
 assert.equal(g.step,3);assert.equal(g.speed,0)
 }
})
test('pilot stays within bounded terrain at full throttle',()=>{
 let g=resetFlight(5)
 g.auto=false;g.keys={w:true,q:true}
 for(let j=0;j<600;j++)advance(g,.05)
 assert.ok(g.edge);assert.ok(Math.hypot(g.x,g.z)<=430)
 assert.ok(g.alt>=5.999)
})
