import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {rooms} from './worker/rooms.js'
import {route,validAction} from './lightsRoute.js'
import {nextLeg,guideLeg} from './lightsGame.js'
import {drive,expedition} from './roamLogic.js'
import {Group} from 'three'
import {badlands} from './badlands.js'
import {biomes} from './biomes.js'
test('rescue seats inherit mode and synchronize through six rescue checkpoints',async()=>{
 const sql=new DatabaseSync(':memory:')
 sql.exec(readFileSync('drizzle/0000_pair.sql','utf8'))
 const db={prepare:q=>({bind:(...v)=>({first:()=>sql.prepare(q).get(...v),run:()=>sql.prepare(q).run(...v)})})}
 const call=async(body,status=200)=>{
 const r=await rooms(new Request('https://test/api/pair',{method:'POST',body:JSON.stringify(body),headers:{'Content-Type':'application/json'}}),db)
 assert.equal(r.status,status);return r.json()
 }
 const a=await call({action:'create',mode:'lights'}),b=await call({action:'join',code:a.code})
 assert.equal(b.mode,'lights')
 const send=(g,s,vehicle,altitude)=>call({...g,action:'sync',x:route[s][0],z:route[s][1],h:0,confirm:s,vehicle,altitude})
 assert.equal((await send(b,0,'hopper',1)).ready,0)
 for(let i=0;i<6;i++){
 const ready=await send(b,i,i<5?'hopper':'rescue',i<3?10:0)
 assert.equal(ready.ready,2)
 const next=await send(a,i,'rescue',0)
 assert.equal(next.stage,i+1)
 assert.equal(next.ready,0)
 }
 sql.close()
})
for(const fps of [8,30,60])for(const role of [0,1])test('Rescue route clears all obstacles at '+fps+' fps, role '+role,()=>{
 const g=Object.assign(expedition(),{duo:true,preflight:false,menu:'',role,dynamic:false})
 const group=new Group()
 g.rockTest=badlands(group,()=>0);biomes(group,()=>0,g)
 const dt=1/fps
 for(let i=0;i<6;i++){
 nextLeg(g,i,!i)
 g.assistLeg=true
 for(let j=0;j<fps*25&&g.assistLeg;j++){
 guideLeg(g,dt)
 if(i===5&&role)break
 for(let k=0;k<dt;k+=.02)drive(g,Math.min(.02,dt-k))
 }
 assert.ok(validAction(i,role,g.x,g.z,g.vehicle,g.altitude),[i,g.x,g.z,g.altitude])
 }
})
