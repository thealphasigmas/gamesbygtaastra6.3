import test from 'node:test'
import assert from 'node:assert/strict'
import {position,solve,marsRange} from './orbit.js'
test('Kepler solver and Mars distance across a synodic cycle',()=>{
 for(let day=0;day<800;day+=10){
 let M=day/100,E=solve(M,.25)
 assert.ok(Math.abs(E-.25*Math.sin(E)-M)<1e-9)
 assert.ok(Math.abs(Math.hypot(...position(3,day))-1)<.018)
 assert.ok(marsRange(day)>53&&marsRange(day)<403)
 }
})
