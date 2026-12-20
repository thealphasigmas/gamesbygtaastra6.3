import {test} from 'node:test'
import assert from 'node:assert/strict'
import {initLife,tickLife,collisionLife,serviceLife,useSupply,warning} from './life.js'

function spawn(){return initLife({time:0,x:22,z:65,bpm:70,speed:0})}
test('impact cooldown, field patch, recovery and difficulty',()=>{
 const g=spawn();g.driving=true
 collisionLife(g,3);assert.equal(g.life.integrity,100)
 collisionLife(g,13);const h=g.life.integrity;assert.ok(h<100)
 collisionLife(g,13);assert.equal(g.life.integrity,h)
 useSupply(g,'patch');assert.ok(g.life.integrity>h);assert.equal(g.life.patches,1)
 g.life.mode='expedition';serviceLife(g);assert.equal(g.life.patches,2);assert.equal(g.life.mode,'expedition')
 for(let i=0;i<2;i++){g.time+=3;collisionLife(g,19)}
 assert.equal(g.cause,'Suit breach');assert.equal(g.menu,'rescue')
})
test('solar storm warning, shelter and radiation limits',()=>{
 const g=spawn();g.time=190;assert.match(warning(g),/Solar storm/)
 g.life.mode='expedition';g.time=245;g.inCave=true;tickLife(g,30);assert.equal(g.life.dose,0)
 g.inCave=false;g.inside=true;tickLife(g,30);assert.equal(g.life.dose,0)
 g.inside=false;g.x=-48;g.z=60;tickLife(g,10);assert.equal(g.life.dose,0)
 g.x=17;tickLife(g,65);assert.equal(g.cause,'Radiation limit reached')
})
test('field hydration, cold drain, assisted mode and pause',()=>{
 const g=spawn();g.menu='journal';tickLife(g,90);assert.equal(g.life.water,100)
 g.menu='';g.life.mode='assisted';tickLife(g,1000);assert.equal(g.life.energy,100)
 g.life.mode='standard';tickLife(g,200);const w=g.life.water
 useSupply(g,'drink');assert.ok(g.life.water>w);assert.equal(g.life.drinks,1)
 g.life.energy=0;tickLife(g,120);assert.equal(g.cause,'Suit heating failure')
 const h=spawn();h.life.water=0;tickLife(h,.02);assert.equal(h.cause,'Dehydration')
})
