import test from 'node:test'
import assert from 'node:assert/strict'
import {operations,shift,order,expand,admit} from './baseOps.js'
import {Group} from 'three'
import {supplyDrop} from './supplyDrop.js'
import {expedition} from './roamLogic.js'
test('working shifts expand Haven and drop a single crate at the lander',()=>{
 const g=expedition()
 Object.assign(g,{inside:true,menu:'',preflight:false})
 Object.assign(g.colony,{crew:2,food:24,step:12})
 const o=operations(g)
 shift(g);expand(g);admit(g)
 assert.equal(o.roles.length,3);assert.equal(g.colony.crew,3)
 const update=supplyDrop(new Group(),()=>0,g)
 order(g,0);order(g,1)
 const count=g.colony.food
 g.time=30;update();assert.ok(o.supply)
 g.time=35;update();assert.ok(o.supply)
 Object.assign(g,{inside:false,x:-43,z:64});update();update()
 assert.equal(o.supply,null);assert.equal(g.colony.food,count+18)
})
