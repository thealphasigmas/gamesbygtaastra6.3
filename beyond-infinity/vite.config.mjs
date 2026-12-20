import {rooms} from './worker/rooms.js'
import {readFileSync} from 'node:fs'
export default {plugins:[{name:'local-pair',async configureServer(server){
 const {DatabaseSync}=await import('node:sqlite')
 const sql=new DatabaseSync(':memory:')
 sql.exec(readFileSync('drizzle/0000_pair.sql','utf8'))
 const db={prepare:q=>({bind:(...v)=>({first:()=>sql.prepare(q).get(...v),run:()=>sql.prepare(q).run(...v)})})}
 server.middlewares.use('/api/pair',async(req,res)=>{
 try{
 let body='';for await(const chunk of req)body+=chunk
 const r=await rooms(new Request('http://localhost/api/pair',{method:'POST',body,headers:{'content-type':'application/json'}}),db)
 res.statusCode=r.status;res.setHeader('Content-Type','application/json');res.end(await r.text())
 }catch{res.statusCode=500;res.end()}
 })
}}]}
