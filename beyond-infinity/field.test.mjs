import {test} from 'node:test'
import assert from 'node:assert/strict'
import {drive,expedition,interact,fill,go,prompt,blocked} from './roamLogic.js'
import {start,credits,archive,build,restore} from './field.js'
const begin=()=>{const g=expedition();fill(g,2);return g}
test('recover a recorder on foot and transmit it at the habitat, once per save',()=>{
 const g=begin()
 for(let i=0;i<2;i++){
 start(g);go(g,1);interact(g);assert.equal(g.quest,'return')
 g.x=3;g.z=1;interact(g);assert.equal(g.quest,'');assert.equal(credits(g),2)
 }
 build(g,'plant');assert.equal(credits(g),0);fill(g,3);assert.equal(g.capacity,1350)
 assert.ok(blocked(g,-5,7))
})
test('storm, pause and timeout leave the explorer alive and allow a retry',()=>{
 const g=begin();start(g);g.menu='journal';drive(g,60);assert.equal(g.time,0)
 g.menu='';for(let i=0;i<1000;i++)drive(g,.1)
 assert.ok(g.front>.9);assert.equal(g.wind,34)
 for(let i=0;i<501;i++)drive(g,.1)
 assert.ok(!g.quest&&!g.exhausted);start(g);assert.equal(g.quest,'seek')
})
test('science must be logged on foot at base, duplicates blocked, local reload restores upgrades',()=>{
 const g=begin();let data
 globalThis.localStorage={setItem(k,v){data=v},getItem(){return data}}
 for(const n of [1,2,3,4,6]){go(g,n);interact(g);assert.equal(prompt(g),'')}
 archive(g);assert.equal(credits(g),0);assert.equal(g.cargo.length,5)
 g.x=3;g.z=0;archive(g);assert.equal(credits(g),5)
 for(const n of ['solar','plant','farm'])build(g,n)
 const h=begin();restore(h);assert.equal(h.built.length,3);assert.equal(credits(h),0);assert.equal(h.archived.length,5)
 delete globalThis.localStorage
})
test('stamina recovers and an empty rover can crawl back to recharge',()=>{
 const g=begin();g.keys={shift:true,s:true};for(let i=0;i<250;i++)drive(g,.1)
 assert.ok(g.tired);g.keys={};for(let i=0;i<70;i++)drive(g,.1)
 assert.ok(!g.tired)
 const h=begin();interact(h);h.truck.x=h.x=85;h.charge=0;h.keys={w:true}
 for(let i=0;i<60;i++)drive(h,.1)
 assert.ok(h.speed>0&&h.speed<2.51)
 h.x=h.truck.x=3;h.z=h.truck.z=10;drive(h,.1);assert.ok(h.charge>0)
})
