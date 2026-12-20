import {LIGHTS,validAction} from '../lightsRoute.js'
import {stages} from '../pairSteps.js'
const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}})
const fail=(error,status=400)=>reply({error},status)
export async function rooms(req,db){
 if(req.method!=='POST'||!req.headers.get('content-type')?.startsWith('application/json'))return fail('POST required',405)
 if(req.headers.get('origin')&&req.headers.get('origin')!==new URL(req.url).origin)return fail('Invalid origin',403)
 const body=await req.text()
 if(body.length>800)return fail('Invalid request')
 let data
 try{data=JSON.parse(body)}catch{return fail('Invalid request')}
 if(!data||typeof data!=='object')return fail('Invalid request')
 const {action,code,token,x,z,h,confirm}=data,now=Date.now()
 const run=(sql,...values)=>db.prepare(sql).bind(...values).first()
 const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
 const random=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>alphabet[b%32]).join('')
 if(action==='create'){
 await db.prepare('DELETE FROM pair_rooms WHERE expires <= ?').bind(now).run()
 const id=random(),key=crypto.randomUUID(),lights=data.mode==='lights'
 await db.prepare('INSERT INTO pair_rooms(code,expires,akey,atime,ready) VALUES(?,?,?,?,?)').bind(id,now+7200000,key,now,lights?LIGHTS:0).run()
 return reply({code:id,token:key,role:0,mode:lights?"lights":"build"})
 }
 if(typeof code!=='string'||!/^[A-Z2-9]{8}$/.test(code))return fail('Enter the 8-character room code')
 if(action==='join'){
 const key=crypto.randomUUID()
 const seat=await run('UPDATE pair_rooms SET bkey=?,btime=?,b=NULL WHERE code=? AND expires>? AND stage<6 AND (bkey IS NULL OR btime<?) RETURNING code,ready',key,now,code,now,now-90000)
 return seat?reply({code,role:1,token:key,mode:seat.ready&LIGHTS?"lights":"build"}):fail('Room full, unavailable or expired',409)
 }
 if(typeof token!=='string'||token.length!==36)return fail('Room expired',403)
 const role=data.role===0?0:1,col=role?'b':'a',key=col+'key'
 if(action==='leave'){
 if(role)await db.prepare('UPDATE pair_rooms SET bkey=NULL,b=NULL,btime=0 WHERE code=? AND bkey=?').bind(code,token).run()
 else await db.prepare('DELETE FROM pair_rooms WHERE code=? AND akey=? AND stage<6').bind(code,token).run()
 return reply({ok:true})
 }
 if(action!=='sync'||![x,z,h].every(Number.isFinite)||Math.hypot(x,z)>336)return fail('Invalid position')
 const spot=Number.isInteger(confirm)&&confirm>=0&&confirm<stages.length-1?stages[confirm][role+2]:null
 const vehicle=['rover','rally','rescue','truck','buggy','hopper','lab','excavator'].includes(data.vehicle)?data.vehicle:null
 const altitude=vehicle==='hopper'&&Number.isFinite(data.altitude)?Math.max(0,Math.min(data.altitude,80)):0
 const lights=data.mode==='lights',flag=lights?LIGHTS:0
 const valid=lights?validAction(confirm,role,x,z,vehicle,altitude):spot&&!vehicle&&Math.hypot(x-spot[1],z-spot[2])<4
 const mark=valid?1<<role:0
 const step=Number.isInteger(confirm)?confirm:-1
 const state=JSON.stringify(vehicle?{x,z,h,vehicle,altitude}:{x,z,h})
 // Compare the submitted stage inside the write so two simultaneous
 // confirmations cannot skip an objective or duplicate a credit.
 const row=await run(`UPDATE pair_rooms SET ${col}=?, ${col}time=?,
 stage=stage+CASE WHEN stage=? AND ((ready | ?) & 3)=3 THEN 1 ELSE 0 END,
 ready=CASE WHEN stage=? THEN (ready & 4) + (((ready | ?) & 3) % 3) ELSE ready END
 WHERE code=? AND ${key}=? AND expires>? AND (ready & 4)=? RETURNING a,b,atime,btime,stage,ready`,
 state,now,step,mark,step,mark,code,token,now,flag)
 if(!row)return fail('Room closed or expired',410)
 const other=role?'a':'b'
 return reply({stage:row.stage,ready:row.ready&3,peer:now-row[other+'time']<12000?JSON.parse(row[other]):null})
}
