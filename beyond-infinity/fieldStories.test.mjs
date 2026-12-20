import test from 'node:test'
import assert from 'node:assert/strict'
import {begin,current,stories,finish,survey} from './fieldStories.js'
import {expedition,drive,fill,interact,prompt} from './roamLogic.js'
for(const [i,s] of stories.entries())test(s.name+' · return and choose either ending',()=>{
 const g=expedition();fill(g,3)
 for(const n of [0,1]){
 begin(g,i)
 for(const [p,act] of s.steps){
 assert.equal(current(g)[1],act)
 g.x=p[1];g.z=p[2];g.torch=true;assert.equal(prompt(g),act);interact(g)
 }
 assert.equal(g.menu,'choice');finish(g,n);assert.equal(g.log[i],s.choices[n][1]);assert.ok(!current(g))
 }
})
test('active route expires and survey cannot freeze oxygen',()=>{
 const g=expedition();fill(g,1);begin(g,2);survey(g,3);g.time=g.storyEnd;drive(g,.1)
 assert.ok(!current(g));assert.ok(g.oxygen<360)
})
test('pressurised vehicle switches to suit on low charge',()=>{
 const g=expedition();fill(g,1);g.vehicle='truck';interact(g);drive(g,.1);assert.equal(g.oxygen,360)
 g.charge=3;drive(g,.1);assert.ok(g.oxygen<360)
})
