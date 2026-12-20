import {test} from 'node:test'
import assert from 'node:assert/strict'
import {initialFlight,advance,hoverSetting} from './pilot.js'
for(const challenge of [false,true])test('guided touchdown '+(challenge?'with partial thrust loss':'at nominal mass'),()=>{
 for(const dt of [1/60,.25]){
 let g=initialFlight(challenge);g.mode='flying'
 for(let i=0;i*dt<60;i++)advance(g,dt)
 assert.equal(g.mode,'landed')
 assert.equal(g.fault,challenge)
 assert.ok(g.fuel>0&&g.fuel<(challenge?21:34))
 }
})
test('manual hover, pause and ballistic impact',()=>{
 let g=initialFlight();g.auto=false;g.vy=0;g.mode='flying';g.throttle=hoverSetting(g)
 advance(g,.1);assert.ok(Math.abs(g.vy)<.001)
 g.mode='paused';let saved=g.time;advance(g,10);assert.equal(g.time,saved)
 g.mode='flying';g.fuel=0;advance(g,10);assert.equal(g.mode,'failed')
 assert.ok(g.vy< -6)
})
