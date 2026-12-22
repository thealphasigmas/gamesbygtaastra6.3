import assert from 'node:assert/strict'
import * as Park from './park.js'
import {Physics} from './physics.js'
import {cars} from './cars.js'
import * as T from 'three'
let saved={}
globalThis.localStorage={getItem:k=>saved[k]??null,setItem:(k,v)=>{saved[k]=v}}
const cfg={mode:7,challenge:0},cmd=s=>Park.command('parkcmd:'+s,cfg)
const d={engine:0,wheels:[0,0,0,0],steering:0,brakes:0,body:0}
function simulate(i,car=32,speed){
 const layer=new T.Group()
 const w=Park.world(layer,{mode:7,challenge:i})
 for(const m of layer.children)for(const n of m.geometry.attributes.position.array)assert(Number.isFinite(n))
 if(speed!==undefined)w.speed=speed
 const p=new Physics(w,cars[car])
 Park.reset(p)
 const input={assist:'Assisted',throttle:speed===undefined?1:0,steer:0,brake:0}
 for(let j=0;j<7000&&-p.position.z<w.length;j++){
  p.step(1/120,input,d)
  Park.step(p,input,d,1/120)
  if(p.loop){
   const camera=new T.PerspectiveCamera(),pos=new T.Vector3(),aim=pos.clone()
   Park.camera(p,pos,aim,camera,0);assert(pos.distanceTo(aim)>10)
  }
  assert(Number.isFinite(p.velocity.length()))
 }
 const t=w.stats
 console.log(w.name,car,Park.hud(w),'air',t.air.toFixed(2),'m',t.distance.toFixed(1),'flips',t.flips,'loops',t.loops,'finish',-round(p.position.z))
 if([10,12,13,14].includes(i))assert(Park.result(w).includes('Goal met'));if(i===8)assert(t.bullseye);if(i===4)assert(t.clean>0)
 if(speed===undefined&&i>=1&&i<=6&&car===32)assert(Park.result(w).includes('Goal met'))
 Park.reset(p,false);assert(p.position.z<0)
 p.reset();Park.reset(p);assert(!w.stats.score&&!p.loop)
 return t
}
const {round}=Math
for(let i=0;i<15;i++)simulate(i)
for(let car=33;car<38;car++)simulate(3,car)
assert(!simulate(5,32,45).loops)
assert(Park.setup(cfg).includes('Build Your Own'))
for(const op of ['add','obj:4','road:3','l:2','forward','size:2','save','remove','reload','test'])cmd(op)
assert.equal(cfg.mode,8)
const w=Park.world(new T.Group(),cfg)
assert.deepEqual(w.sections[1],{road:3,obj:4,l:2,at:120,size:2})
assert.equal(w.loops.length,2)
assert.equal(w.loops[0].x,6)
cmd('play:5');assert.equal(cfg.mode,7);assert.equal(cfg.challenge,5)
console.log('Editor placement, local save/reload, custom road construction and challenge selection passed')

for(const obj of [10,11,12]){
 cmd('pick:0');cmd('obj:'+obj);cmd('save');cmd('reload');cmd('test')
 const w=Park.world(null,cfg)
 assert.equal(w.sections[0].obj,obj)
}
