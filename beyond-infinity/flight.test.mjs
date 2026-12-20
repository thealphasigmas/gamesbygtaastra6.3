import test from 'node:test'
import assert from 'node:assert/strict'
import {profile,chapters,frameSeconds} from './flight.js'
test('first frame, out-of-order frames and long pauses',()=>{
 assert.equal(frameSeconds(200,null),0)
 assert.equal(frameSeconds(203,207),0)
 assert.equal(frameSeconds(216,200),.016)
 assert.equal(frameSeconds(5000,0),.27)
})
test('telemetry tolerates early, invalid and late timestamps',()=>{
 for(const p of [-.0001,NaN,undefined,-1])assert.deepEqual(profile(p),profile(0))
 assert.deepEqual(profile(1000),profile(chapters.length))
 for(let n=0;n<=1000;n++)for(const v of Object.values(profile(n/100)))assert.ok(Number.isFinite(v))
})
import {PerspectiveCamera} from 'three'
import {frameView} from './framing.js'
test('camera has finite projection on mobile and desktop',()=>{
 const camera=new PerspectiveCamera(38,1,.01,2000)
 for(const [w,h] of [[390,844],[1363,936],[0,0]]){
 frameView(camera,w,h)
 assert(camera.projectionMatrix.elements.every(Number.isFinite))
 }
})
