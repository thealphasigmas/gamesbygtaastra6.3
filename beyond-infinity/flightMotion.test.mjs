import test from 'node:test'
import assert from 'node:assert/strict'
import {course,rideHeight,flightResolution,follow} from './flightMotion.js'
test('crosses the yaw seam by the shortest arc and damps equally at 30 / 120 Hz',()=>{
 assert.ok(course(3.13,-3.13,8,.03)>3.13)
 const move=n=>Array.from({length:n}).reduce(v=>follow(v,10,5,1/n),0)
 assert.ok(Math.abs(move(30)-move(120))<1e-8)
})
test('Hopper filters terrain vibration and always clears the ground',()=>{
 let base=0,energy=0
 for(let i=0;i<120;i++){
 const ground=i%2?.5:-.5
 base=rideHeight(base,ground,12,1/60)
 energy+=Math.abs(base)
 }
 assert.ok(energy<3)
 assert.ok(rideHeight(-20,30,2,.016)+2>30)
 assert.equal(rideHeight(12,6,0,.016),6)
})
test('flight detail responds to sustained slow frames and recovers gradually',()=>{
 const tick=flightResolution()
 assert.equal(tick(.5),1)
 for(let i=0;i<200;i++)tick(.06)
 assert.equal(tick(.06),.58)
 for(let i=0;i<2200;i++)tick(.016)
 assert.equal(tick(.016),1)
})
import {renderPolicy,renderRatio} from './flightMotion.js'
test('Cinematic and default preserve exact target during prolonged slow frames',()=>{
 const tick=flightResolution()
 for(let i=0;i<420;i++)tick(.1)
 const f=tick(.1)
 for(const ratio of [1,1.5,2.25,2.75]){
  for(const mode of ['Graphics Priority','Balanced','Performance'])
   assert.equal(renderRatio(ratio,renderPolicy('Cinematic',mode),f),ratio)
  assert.equal(renderRatio(ratio,renderPolicy('Ultra'),f),ratio)
  assert.equal(renderRatio(ratio,renderPolicy('High','Balanced'),f),ratio*.9)
  assert.equal(renderRatio(ratio,renderPolicy('High','Performance'),f),ratio*.7)
 }
})
