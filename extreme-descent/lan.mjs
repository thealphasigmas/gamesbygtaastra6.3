// Optional two-player relay for a trusted local network. No files are written.
import http from 'node:http'
import {readFileSync} from 'node:fs'
const html=readFileSync(new URL('./dist/index.html',import.meta.url))
const rooms=new Map()
setInterval(()=>{for(const [key,m] of rooms){for(const [id,p] of m)if(Date.now()-p.at>4000)m.delete(id);if(!m.size)rooms.delete(key)}},2000).unref()
http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost')
 res.setHeader('Cache-Control','no-store')
 if(req.method==='GET'&&url.pathname==='/'){
  res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(html)
 }
 if(req.method!=='POST'||url.pathname!=='/duel'||req.headers['x-tour']!=='7')return res.writeHead(404).end()
 const room=url.searchParams.get('room'),user=url.searchParams.get('user')
 if(!/^\d{1,6}$/.test(room)||!/^[a-z0-9]{5,24}$/.test(user)||rooms.size>64)return res.writeHead(400).end()
 const [id,leg,x,s]=['id','leg','x','s'].map(k=>+url.searchParams.get(k))
 if(![id,leg,x,s].every(v=>Number.isFinite(v)&&Math.abs(v)<100000))return res.writeHead(400).end()
 if(!rooms.has(room))rooms.set(room,new Map())
 const m=rooms.get(room)
 if(m.size===2&&!m.has(user))return res.writeHead(409).end()
 m.set(user,{id,leg,x,s,at:Date.now()})
 const peer=[...m.keys()].find(v=>v!==user)
 res.setHeader('Content-Type','application/json')
 res.end(JSON.stringify(m.get(peer)||null))
}).listen(8077,'0.0.0.0',()=>console.log('Open http://localhost:8077/?lan=1 on host, and use the host LAN address on player two.'))
