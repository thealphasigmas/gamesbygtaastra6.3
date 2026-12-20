import * as Rescue from './rescue.js'
import {Physics} from './physics.js'
import * as T from 'three'
import {cars} from './cars.js'
import assert from 'node:assert/strict'

const db=new Map()
globalThis.localStorage={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)}
const d={wheels:[0,0,0,0],steering:0,brakes:0,engine:0}
const cfg={car:32,mode:10,weather:'Clear',assist:'Assisted',cargo:'Medicines'}
const clamp=x=>Math.max(-1,Math.min(1,x))
function session(car=32,cargo='Medicines'){
 const w=Rescue.world(new T.Group(),{...cfg,car,cargo},true)
 const hits=[]
 const p=new Physics(w,cars[car],(...a)=>{hits.push([-p.position.z,a[0]]);Rescue.hit(p,...a)})
 Rescue.reset(p,true)
 return {w,p,hits,r:w.rescue}
}
function run(car,shortcut){
 const {w,p,r,hits}=session(car)
 for(let tick=1;tick<120*200;tick++){
  const s=-p.position.z,x=p.position.x,speed=p.velocity.length()
  const S=s+Math.max(10,speed*.98)
  let offset=0
  for(const f of r.parts){
   const gap=Math.max(0,Math.abs(S-f.s-50)-50)
   offset+=(shortcut&&f.bridge?1:-1)*f.side*4*Math.max(0,1-gap/90)
  }
  const h=Math.atan2(p.velocity.x,-p.velocity.z)
  const steer=clamp((Math.atan((w.center(S)+offset-x)/(S-s))-(speed<2?0:h))*7)
  const limit=shortcut&&s>=1010&&s<=1185?17:23
  const input={steer,assist:'Assisted',grip:w.grip,throttle:speed<limit-1.5?1:0,brake:Math.max(0,clamp((speed-limit)*.45))}
  p.step(1/120,input,d)
  if(Rescue.tick(p,tick/120))break
 }
 console.log(cars[car].name,Rescue.hud(w).detail,r.ended,'delay',r.penalty,'s elapsed',r.elapsed.toFixed(1),'s. Collisions',hits.length)
 assert.equal(r.ended,'Delivered')
 assert.equal(r.express,shortcut?1:0)
 assert.equal(r.penalty,shortcut?16:24)
 assert(Rescue.result(w).includes('Personal best'))
 assert(r.life>97)
}
run(32,false);run(32,true);run(38,false);run(43,false);run(44,false)
const {w,p,r}=session(38,'Blood packs')
const f=r.parts[0]
Rescue.tick(p,6)
assert(!f.rock.broken)
Rescue.tick(p,8)
assert(f.rock.broken)
p.reset(f.s+42)
assert(Rescue.safe(p)<f.s-30)
Rescue.hit(p,22,0,.2,.8)
assert(r.life<90&&r.life>0)
const life=r.life
Rescue.reset(p,false)
assert.equal(r.life,life)
assert.equal(r.penalty,5)
Rescue.tick(p,170)
assert.equal(r.ended,'Time expired')
Rescue.reset(p,true)
assert.equal(r.penalty,0)
assert.equal(r.life,100)
Rescue.hit(p,95,0,1.5,1)
assert(Rescue.tick(p,2)&&r.ended==='Cargo lost')
Rescue.reset(p,true)
p.reset(1144);p.position.x+=4;p.velocity.z=-37
for(let i=0;i<60;i++)Rescue.tick(p,i/120)
assert(r.life<90&&w.ground(p.position.x,1144)>w.height(1144))
Rescue.reset(p,true)
p.reset(377);p.position.x-=3.5;p.velocity.set(0,0,-25).applyQuaternion(p.quaternion)
for(let i=0;i<120;i++){
 p.step(1/120,{throttle:0,steer:0,brake:0,grip:w.grip},d)
 Rescue.tick(p,6+i/120)
}
console.log('Rockfall strike cargo',r.life.toFixed(1),'%')
assert(r.life<90&&p.lastContact.kind==="concrete")
console.log('Cargo, over-speed bridge, moving rock hit, timer, recovery, retry and PB verified.')
