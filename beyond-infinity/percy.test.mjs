import test from 'node:test'
import assert from 'node:assert/strict'
import {motion,initialDrive} from './drive.js'
import {guidance,operate} from './roverScience.js'
import {percy} from './percy.js'
import {lab} from './roverRig.js'
import {Group,PerspectiveCamera} from 'three'
import {dropPack,findPack} from './lostPack.js'
test('Jezero route exposes rock, cores, verifies and stores four samples',()=>{
 const d={...initialDrive(),percy:true},root=new Group(),draw=percy(root),arm=lab(root,()=>0),cam=new PerspectiveCamera()
 const run=()=>{for(let i=0;i<4000&&['drill','nav','send'].includes(d.mode);i++)motion(d,.04);draw(d,()=>0);arm(d,cam,false)}
 for(let i=0;i<4;i++){
 operate(d);run();assert.ok(guidance(d).aligned)
 operate(d);run();assert.equal(d.abraded,true)
 operate(d);run();assert.equal(d.mode,'check')
 operate(d);assert.equal(d.mode,'sample')
 operate(d);run();assert.equal(d.site,i+1)
 }
 assert.equal(d.packets.length,4)
})
test('lost cargo is recovered once on foot',()=>{
 const g={x:0,z:0,cargo:[2],archived:[],life:{patches:0}}
 dropPack(g);g.cargo=[];g.x=20;assert.equal(findPack(g),false);g.x=0
 assert.ok(findPack(g));assert.deepEqual(g.cargo,[2]);assert.equal(findPack(g),false)
})
