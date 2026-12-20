import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,advance} from './rotor.js'
test('guided flight scans all targets and lands inside home zone',()=>{
 const g=fresh()
 g.auto=true
 for(let i=0;i<6000&&!g.finished;i++)advance(g,1/60)
 assert.equal(g.stage,3)
 assert.equal(g.finished,'Survey complete')
 assert.ok(g.landed&&g.energy>0&&Math.hypot(g.x,g.z)<2)
})
test('manual climb, hover, translation and return to assisted flight',()=>{
 const g=fresh()
 const run=n=>{for(let i=0;i<n;i++)advance(g,1/60)}
 g.keys.r=true;run(140);g.keys={};run(110)
 assert.ok(g.alt>2&&Math.abs(g.vy)<.01)
 g.keys.w=true;run(90)
 assert.ok(g.z< -3)
 g.keys={};g.auto=true;run(6000)
 assert.equal(g.finished,'Survey complete')
})
