import test from 'node:test'
import assert from 'node:assert/strict'
import {motion,initialDrive} from './drive.js'
import {operate,guidance,stops} from './roverScience.js'
test('navigate, drill and relay all four outcrops, with a delayed acknowledgment',()=>{
 const d=initialDrive()
 for(let i=0;i<stops.length;i++){
  operate(d)
  assert.equal(d.mode,'nav')
  for(let j=0;j<3600&&d.mode==='nav';j++)motion(d,1/30)
  assert.equal(d.mode,'idle')
  assert.ok(guidance(d).aligned)
  operate(d)
  assert.equal(d.mode,'drill')
  for(let j=0;j<155;j++)motion(d,1/30)
  assert.equal(d.mode,'sample')
  operate(d)
  for(let j=0;j<80;j++)motion(d,1/30)
  assert.equal(d.site,i+1)
  assert.ok(d.delivered<d.site)
 }
 for(let j=0;j<600;j++)motion(d,1/30)
 assert.equal(d.delivered,stops.length)
})
test('manual override cancels AutoNav, depleted battery stops drive and recharges',()=>{
 const d=initialDrive()
 operate(d)
 d.keys.a=true;motion(d,.1)
 assert.equal(d.mode,'idle')
 d.battery=0;d.keys={w:true}
 for(let i=0;i<40;i++)motion(d,.1)
 assert.equal(d.total,0)
 assert.ok(d.battery>10)
})
import * as T from 'three'
import {lab} from './roverRig.js'
test('the marker projects above the rock and drill framing follows a restored survey',()=>{
 const camera=new T.PerspectiveCamera(38,1,.01,2000)
 camera.position.set(0,2,-6);camera.lookAt(0,0,6)
 const root=new T.Group(),animate=lab(root,()=>0)
 const d=initialDrive()
 animate(d,camera,false)
 assert.ok(d.marker&&Math.abs(d.marker[0]-50)<1)
 d.z=3.65;operate(d);motion(d,.1)
 const saved=JSON.parse(JSON.stringify(d))
 animate(saved,camera,false)
 assert.equal(saved.marker,null)
 assert.ok(camera.position.y>1&&camera.position.distanceTo(new T.Vector3(0,0,6))<5)
})
test('a storm increases dust coverage and the motors warm while driving',()=>{
 const d=initialDrive()
 d.ambient=-31;d.wind=30;d.airborne=.9;d.keys.w=true
 for(let i=0;i<300;i++)motion(d,1/30)
 assert.ok(d.wear>0&&d.dust>.12&&d.temp>-15)
})
