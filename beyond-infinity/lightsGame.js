import * as T from 'three'
import {route,validAction} from './lightsRoute.js'
import {note,stop} from './roamLogic.js'
const {hypot,atan2,sin,cos,min,max}=Math
const bearing=(x,z,t)=>atan2(t[0]-x,z-t[1])
export function resetLeg(g){
 const {stage:s,role:r}=g
 const [u,v]=s?route[min(s-1,5)]:[110,-197]
 const x=u+(r?4:-4),z=v
 const heading=bearing(x,z,route[s]||route[5])
 stop(g)
 Object.assign(g,{x,z,yaw:heading,view:false,pitch:.31,assistLeg:false,altitude:0,agl:0,vertical:0,landing:false,viewLock:0,driving:true,charge:100,vehicle:r&&s<5?'hopper':'rescue'})
 Object.assign(g.truck,{x,z,heading,steer:0,suspension:undefined})
}
export function nextLeg(g,s,fresh=false){
 stop(g)
 Object.assign(g,{stage:s,way:route[s]||null,assistLeg:false,landing:false,padEnabled:s<6&&!(g.role&&s>=5)})
 if(fresh)resetLeg(g)
 if(g.role&&s===5){
 g.vehicle='rescue';g.altitude=g.agl=g.vertical=0
 if(g.peer)Object.assign(g,{x:g.peer.x,z:g.peer.z,yaw:g.peer.h})
 }
 if((s===3||s===4)&&g.role)g.charge=12
}
export function instruction(g){
 const {stage:s,role:r,ready,altitude,x,z}=g
 if(s===6)return 'Crew safe · Exit'
 if(g.pending>=0)return 'Sending…'
 if(ready&(1<<r))return 'Confirmed · Waiting for partner'
 if(s===5&&r)return 'Activate base relay'
 if(validAction(s,r,x,z,g.vehicle,altitude)){
 if(s===4)return r?'Board the truck':'Open passenger door'
 if(r)return s===3?'Send distress signal':'Drop beacon '+(s+1)
 return s===5?'Dock at base':s===3?'Secure landing zone':'Check in at beacon'
 }
 if(g.assistLeg)return 'Stop guidance'
 if(s===3&&r&&hypot(x-59,z+17)<9&&altitude)return 'Land here'
 return 'Guide me'
}
export function lightsAction(g,sync){
 if(g.menu||g.pending>=0||g.stage===6)return
 if(g.ready&(1<<g.role)){note(g,'Waiting for your partner');return}
 const option=instruction(g)
 if(option==='Stop guidance'){g.assistLeg=false;g.keys={};return}
 if(option==='Guide me'||option==='Land here'){g.assistLeg=true;return}
 stop(g);g.assistLeg=false
 g.pending=g.stage;sync()
}
// The assist feeds the same pilot inputs as the player. Manual input cancels it.
export function guideLeg(g,dt){
 if(g.menu)return
 if(g.stage>=5&&g.role){
 const p=g.peer
 g.keys={}
 if(p){
 const k=1-Math.exp(-dt*5)
 g.x=g.truck.x=g.x+(p.x-g.x)*k
 g.z=g.truck.z=g.z+(p.z-g.z)*k
 g.truck.heading=p.h
 if(g.time>g.viewLock)g.yaw+=atan2(sin(p.h-g.yaw),cos(p.h-g.yaw))*k
 }
 return
 }
 if(!g.assistLeg||!g.way)return
 const heli=g.vehicle==='hopper',d=hypot(g.way[0]-g.x,g.way[1]-g.z),v=g.truck
 const aim=bearing(g.x,g.z,g.way)
 const turn=atan2(sin(aim-v.heading),cos(aim-v.heading))
 v.heading+=max(-dt*1.5,min(dt*1.5,turn))
 g.yaw=v.heading;g.viewLock=g.time+1;v.steer=0
 const near=d<4,land=g.stage===3||g.stage===4
 const climb=heli&&g.altitude<10&&!(near&&land)
 const ready=near&&(!heli||(land?g.altitude===0:g.altitude>=3))
 if(ready){g.assistLeg=false;stop(g);return}
 const brake=near||Math.abs(turn)>.5||v.drive*v.drive>16*max(0,d-2)
 g.keys={' ':brake,w:!brake&&(!heli||g.altitude>4),r:climb,f:heli&&near&&land}
}
export function lightMarkers(outside,height){
 const markers=route.map(([x,z])=>{
 const mast=new T.Group()
 const pole=new T.Mesh(new T.CylinderGeometry(.11,.16,3,8),new T.MeshStandardMaterial({color:0x643b21}))
 pole.position.y=1.5
 const lamp=new T.Mesh(new T.SphereGeometry(.48,12,8),new T.MeshBasicMaterial())
 lamp.position.y=3
 const beam=new T.Mesh(new T.CylinderGeometry(.04,.1,13,8),lamp.material)
 beam.position.y=9
 mast.add(pole,lamp,beam);mast.position.set(x,height(x,z),z);outside.add(mast)
 return {mast,lamp,beam}
 })
 return g=>markers.forEach(({mast,lamp,beam},i)=>{
 mast.visible=g.lights&&i<=g.stage&&!(i===3&&g.stage>=4)
 if(!mast.visible)return
 const active=i===g.stage,lit=!active||!!(g.ready&2)
 lamp.material.color.setHex(lit?0x61ffe4:0xffaa46)
 lamp.scale.setScalar(active?1+.34*sin(g.time*6):.6)
 beam.visible=active&&(lit||g.role===1)
 })
}
