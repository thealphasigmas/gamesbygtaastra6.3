import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {rooms} from './worker/rooms.js'
import {stages} from './pairSteps.js'
test('two astronauts work together in an isolated room',async()=>{
 const sql=new DatabaseSync(':memory:')
 sql.exec(readFileSync('drizzle/0000_pair.sql','utf8'))
 const db={prepare:q=>({bind:(...v)=>({first:()=>sql.prepare(q).get(...v),run:()=>sql.prepare(q).run(...v)})})}
 const call=async(body,status=200)=>{
 const r=await rooms(new Request('https://test/api/pair',{method:'POST',body:JSON.stringify(body),headers:{'Content-Type':'application/json'}}),db)
 assert.equal(r.status,status);return r.json()
 }
 const a=await call({action:'create'}),join={action:'join',code:a.code},b=await call(join)
 await call(join,409)
 const sync=(session,confirm,x=0,z=0,status)=>call({...session,action:'sync',x,z,h:0,confirm},status)
 await sync({...b,token:a.token},0,0,0,410)
 assert.equal((await sync(a,0)).ready,0)
 assert.deepEqual((await sync(b,-1)).peer,{x:0,z:0,h:0})
 const flying=await call({...a,action:'sync',confirm:0,x:17,z:19,h:1,altitude:12,vehicle:'hopper'})
 assert.equal(flying.ready,0)
 assert.deepEqual((await sync(b,-1)).peer,{x:17,z:19,h:1,altitude:12,vehicle:'hopper'})
 for(let i=0;i<stages.length-1;i++){
 const step=async j=>sync([a,b][j],i,...stages[i][j+2].slice(1))
 assert.equal((await step(i%2)).ready,1<<(i%2))
 assert.equal((await step(1-i%2)).stage,i+1)
 assert.equal((await step(i%2)).ready,0)
 }
 await call({...a,action:'leave'});assert.equal((await sync(b,-1)).stage,6)
 const host=await call({action:'create'}),guest=await call({action:'join',code:host.code})
 await call({...host,action:'leave'});await sync(guest,-1,0,0,410)
 sql.close()
})
