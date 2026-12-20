import {safePoint} from './recovery.js'
import {cars} from './cars.js'
import assert from 'node:assert/strict'
const w={length:900,center:s=>s/10,height:s=>-s*.05,ramps:[{s:270,len:28}],loops:[{s:411,R:20}],gates:[{s:580}],obstacles:[{x:10,z:-100,d:3,w:5}]}
for(const spec of cars){
 assert.equal(safePoint(w,spec,NaN),5)
 assert.equal(safePoint(w,spec,990),891)
 assert.equal(safePoint(w,spec,200),200)
 for(const [from,before] of [[100,95],[260,240],[411,390],[585,568]])assert.ok(safePoint(w,spec,from)<before)
}
console.log('Clear recovery placements verified for',cars.length,'vehicles')
