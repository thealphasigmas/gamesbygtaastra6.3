import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera} from 'three'
import {livingMars} from './livingMars.js'
import {stormFX} from './stormFX.js'

function world(){
 const root=new Group(),cam=new PerspectiveCamera(),g={time:0,x:0,z:12,wind:8,front:.1}
 const height=()=>0
 stormFX(root,height)
 const update=livingMars(root,height,g,cam)
 const item=name=>root.getObjectByName(name)
 const at=time=>{g.time=time;update(.016)}
 at(0)
 return {at,item,g}
}

test('Ares shift patrols, lands, lifts off and culls distant workers',()=>{
 const {at,item,g}=world()
 const tech=item('Power systems'),cargo=item('Cargo shuttle'),bot=item('Inspection drone 0')
 const z=tech.position.z,x=bot.position.x
 assert.ok(cargo.position.y>30)
 assert.ok(item('Transient dust devil').visible)
 at(2)
 assert.ok(tech.position.z<z)
 assert.notEqual(x,bot.position.x)
 at(16)
 assert.equal(cargo.position.y,0)
 assert.equal(item('Descent engine').visible,false)
 at(45)
 assert.ok(cargo.position.y>0&&item('Meteor shower').visible)
 g.z=180;at(59)
 assert.equal(tech.visible,false)
 assert.equal(cargo.visible,false)
 g.survey=true;at(60)
 assert.equal(item('Ares operations').visible,false)
})

test('ambient text gives priority to mission feedback and low oxygen',()=>{
 const {at,g}=world()
 g.note='Priority';g.until=9;at(8)
 assert.equal(g.note,'Priority')
 g.warned=true;at(10)
 assert.equal(g.note,'Priority')
 g.warned=false;at(11)
 assert.match(g.note,/final approach/)
})
