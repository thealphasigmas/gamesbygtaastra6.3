import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {volcano,erupt} from './volcano.js'
import {expedition,fill,recover,go,interact} from './roamLogic.js'
import {olympus} from './olympus.js'

function fixture(){
 const g=expedition(),root=new T.Group(),cam=new T.PerspectiveCamera()
 const tick=volcano(root,olympus,g)
 fill(g,2)
 const advance=dt=>{g.time+=dt;tick(dt,cam)}
 return {g,root,advance}
}
test('south rim triggers warning, burns and field pack recovery',()=>{
 const {g,advance}=fixture()
 go(g,6)
 g.cargo=['sample']
 advance(.1)
 assert.equal(g.ventWarning,12)
 advance(11)
 assert.equal(g.heat,0)
 for(let i=0;i<80;i++)advance(.1)
 assert.equal(g.menu,'rescue')
 assert.match(g.cause,/Fatal burns/)
 recover(g);advance(0)
 assert.equal(g.heat,0)
 assert.equal(g.erupting,false)
 fill(g,2);go(g,6);advance(2)
 assert.equal(g.erupting,false)
 interact(g)
 assert.deepEqual(g.cargo,['sample'])
})
test('manual trigger with paused clock, helicopter clearance and contact',()=>{
 const {g,advance,root}=fixture()
 g.dynamic=false
 Object.assign(g,{x:106,z:-211,altitude:20,driving:true,vehicle:'hopper'})
 advance(2)
 assert.equal(g.erupting,false)
 assert.equal(erupt(g),true)
 assert.equal(erupt(g),false)
 advance(16)
 assert.equal(g.heat,0)
 root.updateMatrixWorld()
 root.traverse(o=>{
  if(o.isMesh)assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
  assert.ok(o.matrixWorld.elements.every(Number.isFinite))
 })
 g.altitude=0;g.paused=true
 advance(0)
 assert.equal(g.heat,0)
 g.paused=false;advance(.01)
 assert.equal(g.menu,'rescue')
 assert.match(g.cause,/Lava contact/)
})
test('story safety, cooling phase, no active draw after cooldown',()=>{
 const {g,advance,root}=fixture()
 g.story=0;go(g,6);advance(15)
 assert.equal(root.children.length,0)
 g.story=null
 advance(1);go(g,0)
 advance(120)
 assert.equal(g.ventPhase,'cooling')
 advance(30)
 assert.equal(g.ventPhase,'quiet')
 assert.equal(root.children[0].visible,false)
})
test('channel heat follows the leading edge rather than the full slope',()=>{
 const {g,advance}=fixture()
 const r=65,a=.4+(.93*Math.sin(.26*r)+1.45*Math.sin(.12*r))/r
 g.x=106+r*Math.cos(a);g.z=-211+r*Math.sin(a)
 advance(.01);advance(17)
 assert.equal(g.heat,0)
 advance(30)
 assert.equal(g.heat,100)
 assert.match(g.cause,/Lava contact/)
})
