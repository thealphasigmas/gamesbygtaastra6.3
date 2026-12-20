import test from 'node:test'
import assert from 'node:assert/strict'
import {fill,recover,expedition,drive,prompt,interact,go,sites} from './roamLogic.js'
test('board, accelerate, brake and dismount',()=>{
 let g=expedition();fill(g,2);assert.equal(prompt(g),'Drive rover');interact(g);g.keys.w=true
 for(let j=0;j<140;j++)drive(g,.02)
 assert.ok(g.truck.travel>10);assert.equal(prompt(g),'')
 g.keys={' ':true};for(let j=0;j<60;j++)drive(g,.02)
 interact(g);assert.equal(g.driving,false);assert.ok(Math.hypot(g.x-g.truck.x,g.z-g.truck.z)>2.8)
})
test('airlock and map freeze movement, landmarks remain reachable',()=>{
 const g=expedition();fill(g,2);g.x=3;g.z=0;interact(g);assert.ok(g.inside);interact(g);assert.ok(!g.inside)
 g.keys.w=true;g.menu='map';drive(g,.02);assert.equal(g.z,1)
 sites.forEach((s,i)=>{go(g,i);drive(g,.02)})
 assert.equal(g.visited.length,sites.length)
})
test('suit reserves deplete, cannot refill in field, can use both stations',()=>{
 const g=expedition();fill(g,1);g.x=48
 drive(g,.1);const left=g.oxygen
 assert.ok(left<360);fill(g,3);assert.equal(left,g.oxygen)
 g.x=-48;g.z=64;fill(g,2);assert.equal(g.oxygen,720)
 g.x=3;g.z=1;fill(g,3);assert.equal(g.oxygen,1080)
 interact(g);drive(g,.1);assert.equal(g.oxygen,1080)
 interact(g);g.oxygen=.01;drive(g,.02);assert.ok(g.exhausted);recover(g);assert.ok(g.preflight)
})
import {olympus} from './olympus.js'
test('shield rises to a rim, caldera is recessed and survey still consumes air',()=>{
 assert.ok(olympus(106,-197)>olympus(106,-211))
 assert.ok(olympus(106,-211)>15)
 assert.equal(olympus(3,0),0)
 let g=expedition();fill(g,1);g.survey=true;g.keys.w=true;drive(g,.14);assert.equal(g.z,12);assert.ok(g.oxygen<360)
})
