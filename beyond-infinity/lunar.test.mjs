import test from 'node:test'
import assert from 'node:assert/strict'
import {newSuit,target,interact,stepSuit,floorSampler} from './lunar.js'
import {PlaneGeometry} from 'three'

test('lunar waypoints can all be reached walking from the initial pose',()=>{
 const g=newSuit();let stamps=0
 interact(g,'e');assert.equal(g.step,0)
 for(let i=0;i<3;i++){
  interact(g,'f');g.keys.w=true
  for(let j=0;j<700&&!target(g).ready;j++)stepSuit(g,1/30,()=>stamps++)
  g.keys.w=false
  assert.ok(target(g).ready,'Expected waypoint '+i+' to be reachable')
  interact(g,'e')
 }
 assert.equal(g.step,3);assert.equal(target(g),null)
 assert.ok(stamps>20&&g.oxygen<100)
})
test('lunar hop peaks before one second and lands after 1.75 seconds',()=>{
 const g=newSuit();interact(g,' ')
 for(let i=0;i<88;i++)stepSuit(g,.01)
 assert.ok(Math.abs(g.lift-.622)<.002)
 interact(g,' ');assert.ok(g.vy<0)
 for(let i=0;i<89;i++)stepSuit(g,.01)
 assert.equal(g.lift,0)
})
test('buggy moves, brakes and stays parked after dismount',()=>{
 const g=newSuit();interact(g,'b');assert.ok(g.riding)
 g.keys.w=true;for(let i=0;i<60;i++)stepSuit(g,1/30)
 assert.ok(g.speed>2.5)
 g.keys.w=false;interact(g,' ');assert.equal(g.speed,0)
 const parked={...g.cart};interact(g,'b')
 assert.ok(!g.riding)
 assert.deepEqual(g.cart,parked)
 interact(g,'b');assert.ok(g.riding)
 g.oxygen=.001;stepSuit(g,.1);assert.ok(g.stopped)
 interact(g,'r');assert.equal(g.oxygen,100);assert.equal(g.x,0)
})
test('boots use correct terrain triangle in nonuniform cells',()=>{
 const geometry=new PlaneGeometry(4,4,2,2),p=geometry.attributes.position
 for(let i=0;i<p.count;i++)if(p.getX(i)===0)p.setX(i,1)
 p.setZ(0,1);p.setZ(4,-1)
 const floor=floorSampler({geometry,position:{y:-.45}})
 assert.equal(floor(-2,-2),.55)
 assert.equal(floor(1,0),-1.45)
})
