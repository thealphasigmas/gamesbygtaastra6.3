import {guideLeg,lightsAction,nextLeg,resetLeg,lightMarkers} from './lightsGame.js'
import {fieldRover} from './fieldRover.js'
import {fleet} from './fleet.js'
import {explorer} from './pressureSuit.js'
import {stages} from './pairSteps.js'
async function post(body){
 const r=await fetch('/api/pair',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),keepalive:body.action==='leave',signal:AbortSignal.timeout(10000)})
 const data=await r.json()
 if(!r.ok)throw Object.assign(new Error(data.error),{status:r.status})
 return data
}
export function partner(outside,height,g){
 Object.assign(g,{duo:true,dynamic:false,menu:'lobby',capacity:1080,oxygen:1080,stage:0,ready:0,pending:-1})
 g.life.mode='assisted'
 const suit=explorer(outside,true)
 suit.p.visible=false
 let session,closed=false,timer,travel=0,car,garage,busy=false
 let markers,originalPress
 const sessionKey="twin-room-v1"
 try{g.previous=JSON.parse(sessionStorage.getItem(sessionKey))}catch{}
 function target(stage){
 if(g.lights){nextLeg(g,stage,g.freshLeg);g.freshLeg=false;return}
 g.route=null;g.stage=stage;g.colony.step=stages[stage][0]
 const a=stages[stage][2+g.role]
 g.way=a?[a[1],a[2],a[0]]:null
 }
 async function sync(){
 if(closed||busy||!session)return
 clearTimeout(timer);busy=true
 const confirm=g.pending
 try{
 const data=await post({...session,action:'sync',x:g.x,z:g.z,h:g.driving?g.truck.heading:g.heading,vehicle:g.driving?g.vehicle:null,altitude:g.agl??g.altitude,confirm})
 if(closed)return
 g.peer=data.peer;g.ready=data.ready;g.problem=''
 if(g.stage!==data.stage)target(data.stage)
 g.freshLeg=false
 if(confirm===g.pending||g.pending!==g.stage)g.pending=-1
 }catch(e){
 if(closed)return
 g.peer=null
 if(e.status===410||e.status===403){g.previous=null;g.lights=false;g.press=originalPress;g.padEnabled=true;g.driving=false;g.altitude=0;g.truck.x=3.5;g.truck.z=10;try{sessionStorage.removeItem(sessionKey)}catch{};g.problem=e.message;g.menu='lobby';g.preflight=true;session=null;return}
 g.problem='Signal lost · Reconnecting…'
 }
 finally{busy=false}
 timer=setTimeout(sync,g.problem?1800:g.pending>=0?0:g.peer?330:750)
 }
 g.connect=async(action,code,mode)=>{
 if(g.busy||session)return
 g.busy=true;g.problem=''
 try{
 session=action==='resume'?g.previous:await post({action,code,mode})
 try{sessionStorage.setItem(sessionKey,JSON.stringify(session))}catch{}
 if(closed){g.leaveRoom();return}
 Object.assign(g,{room:session.code,role:session.role,driving:false,altitude:0,vertical:0,keys:{},x:session.role?10:17,z:21,menu:'',preflight:false,ready:0,pending:-1})
 g.lights=session.mode==='lights'
 g.front=.05;g.wind=7;g.peer=null;g.padEnabled=true;g.route=null;g.colony.step=0;g.freshLeg=false
 if(!originalPress)originalPress=g.press
 g.press=originalPress
 if(g.lights){
 markers??=lightMarkers(outside,height)
 g.freshLeg=true
 g.resetLeg=()=>resetLeg(g)
 g.press=k=>{
 if(k==='e'){lightsAction(g,sync);return}
 if(k==='j'||k==='v')return
 if(['w','s','d','a','r','f',' ','shift'].includes(k)){
 if(g.stage===6||g.stage>=5&&g.role)return
 if(g.assistLeg){g.assistLeg=false;g.keys={}}
 }
 originalPress(k)
 }
 }
 target(0);g.freshLeg=g.lights;sync()
 }catch(e){g.problem=e.status?e.message:'Unable to connect. Try again.'}
 finally{g.busy=false}
 }
 g.confirmPair=()=>{
 if(g.way&&!(g.ready&(1<<g.role))&&Math.hypot(g.x-g.way[0],g.z-g.way[1])<4){g.pending=g.stage;sync()}
 }
 g.leaveRoom=()=>{
 closed=true;clearTimeout(timer)
 if(session)try{sessionStorage.removeItem(sessionKey)}catch{}
 if(session)post({...session,action:'leave'}).catch(()=>{})
 }
 return (_,dt)=>{
 if(markers)markers(g)
 if(g.lights){
 const front=g.stage===6?.06:g.stage===5&&(g.ready&2)?.19:g.role&&g.altitude>6?.2:.76
 g.front+=(front-g.front)*(1-Math.exp(-dt*2))
 g.wind=Math.round(g.front*31)
 guideLeg(g,dt)
 }
 const a=g.lights&&g.stage>=5?null:g.peer
 if(a?.vehicle&&!car){
 car=fieldRover();outside.add(car.root);garage=fleet(car,{})
 }
 if(!a?.vehicle&&car)car.root.visible=false
 if(a?.vehicle)suit.p.visible=false
 const p=a?.vehicle?car.root:suit.p
 if(!a){p.visible=false;return}
 if(!p.visible)p.position.set(a.x,0,a.z)
 p.visible=true
 const dx=a.x-p.position.x,dz=a.z-p.position.z,k=1-Math.exp(-dt*3)
 p.position.x+=dx*k;p.position.z+=dz*k;p.position.y=height(p.position.x,p.position.z)+(a.altitude||0)
 p.rotation.y=-a.h
 const moved=Math.hypot(dx,dz)*k;travel+=moved
 if(a.vehicle){
 garage({vehicle:a.vehicle,driving:true,altitude:a.altitude,time:g.time,truck:{drive:0},speed:0})
 car.update(travel,0)
 }else suit.animate(g.time,moved/Math.max(dt,.001),travel)
 }
}
