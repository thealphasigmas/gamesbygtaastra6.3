import test from 'node:test'
import assert from 'node:assert/strict'
import {expedition,fill,prompt,interact,blocked} from './roamLogic.js'
import {work,restoreColony} from './settlement.js'
test('build, seal, enter, analyse ice, tend potatoes and house two settlers',()=>{
 const g=expedition();fill(g,2);g.x=17;g.z=18
 let saved;globalThis.localStorage={setItem:(k,s)=>saved=s,getItem:()=>saved}
 function use(option){interact(g);assert.equal(g.menu,'settlement');work(g,option)}
 for(let i=1;i<=4;i++){use();assert.equal(g.colony.step,i)}
 assert.ok(blocked(g,17,13))
 use('check');assert.equal(g.colony.step,4);work(g,'seal');work(g)
 assert.equal(prompt(g),'Enter colony');interact(g);assert.ok(g.homeRoom)
 g.z=1;use();assert.equal(g.colony.step,6)
 g.z=5.7;interact(g);assert.ok(!g.inside);g.x=70;g.z=208;interact(g);assert.ok(g.colony.ice)
 g.x=17;g.z=18;interact(g);g.z=1;use('raw');assert.equal(g.colony.step,6);work(g,'clean')
 g.z=-3;use();use();assert.equal(g.colony.step,8)
 g.colony.moisture=65;work(g);g.colony.moisture=45;g.colony.light=75;use();use()
 assert.equal(g.colony.food,36);g.z=1;use();assert.equal(g.colony.crew,2)
 const h=expedition();restoreColony(h);assert.equal(h.colony.step,12);assert.equal(h.colony.food,24)
 delete globalThis.localStorage
})
