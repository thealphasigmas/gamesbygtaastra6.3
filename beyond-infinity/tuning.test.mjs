import {test} from 'node:test'
import assert from 'node:assert/strict'
import {fit,useTool,tunedDrive} from './tuning.js'
import {fieldRover} from './fieldRover.js'
import {fleet} from './fleet.js'

test('Two separate bores yield two analyses and unlock ground upgrades',()=>{
 const g={driving:true,duo:true,vehicle:'lab',x:0,z:0,truck:{drive:0},time:0,charge:100}
 useTool(g);assert.equal(g.charge,100)
 fit(g,'torque');assert.ok(!g.torque)
 g.vehicle='excavator';g.truck.drive=5
 useTool(g);assert.equal(g.charge,100)
 g.truck.drive=0
 useTool(g);g.time+=3;useTool(g);assert.equal(g.ore,1)
 g.x=9;useTool(g);assert.equal(g.ore,2)
 g.vehicle='lab';g.time+=3
 useTool(g);useTool(g);assert.equal(g.analysed,1)
 fit(g,'economy');assert.equal(g.economy,true)
 g.time+=3;useTool(g);assert.equal(g.ore,0);assert.equal(g.charge,88)
 const [accel]=tunedDrive(g,{})
 fit(g,'torque');assert.equal(tunedDrive(g,{})[0],accel*1.2)
 fit(g,'servo');assert.ok(tunedDrive(g,{})[2]>.82)
})
test('Industrial rigs swap and react to wheels and tools without stale transforms',()=>{
 const g={vehicle:'excavator',driving:true,toolStart:0,toolId:'excavator',time:1.25,truck:{heading:0,x:0,z:0,tilt:0,bank:0,suspension:.035}}
 const car=fieldRover(), update=fleet(car,g)
 const wheel=car.root.children[1],neutral=wheel.position.y
 update(g,.1,x=>x*.3)
 assert.notEqual(wheel.position.y,neutral)
 const rig=car.root.children.at(-1)
 assert.ok(rig.visible)
 assert.ok(rig.children.some(part=>part.position.y<-.5))
 g.vehicle='lab';g.toolId='lab'
 update(g,.1,()=>0)
 assert.ok(!rig.visible)
 assert.ok(car.root.children.at(-1).children.some(part=>part.rotation.y>3))
})
