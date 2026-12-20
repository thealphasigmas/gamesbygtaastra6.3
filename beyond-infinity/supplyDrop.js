import * as T from 'three'
import {collect,pad,persist} from './baseOps.js'
function capsule(outside){
 const frame=new T.Group(),chute=new T.Group()
 outside.add(frame);frame.add(chute)
 const metal=new T.MeshStandardMaterial({color:0x535355,metalness:.55})
 const ivory=new T.MeshStandardMaterial({color:0xe4d7be,side:T.DoubleSide})
 const paint=new T.MeshStandardMaterial({color:0xc3491e,side:T.DoubleSide})
 const beacon=new T.MeshBasicMaterial({color:0x9ffff7})
 const add=(p,m,geo,x,y,z)=>{
 const a=new T.Mesh(geo,m);a.position.set(x,y,z);p.add(a);return a
 }
 const hull=add(frame,ivory,new T.CylinderGeometry(.55,1.04,1.25,20),0,1.11,0)
 hull.castShadow=true
 for(const [r,y,h,m] of [[1.06,.51,.2,metal],[.94,.86,.12,paint],[.59,1.73,.12,paint],[.43,1.82,.08,metal],[.15,1.93,.16,beacon]])
  add(frame,m,new T.CylinderGeometry(r,r,h,24),0,y,0)
 const box=add(frame,metal,new T.BoxGeometry(.72,.62,.14),0,1.12,-.81)
 box.rotation.x=-.36
 for(let i=0;i<12;i++){
 const angle=i*Math.PI/6,x=Math.sin(angle),z=Math.cos(angle)
 if(i%3===1){
 const leg=add(frame,metal,new T.BoxGeometry(.105,.83,.105),1.08*x,.39,1.08*z)
 leg.rotation.set(-.53,angle,0,'YXZ')
 add(frame,metal,new T.CylinderGeometry(.16,.21,.07,12),1.29*x,.04,1.29*z)
 }
 add(chute,i%2?ivory:paint,new T.SphereGeometry(4.4,5,9,angle,Math.PI/6,0,Math.PI/2),0,9,0).scale.y=.55
 const line=add(chute,ivory,new T.CylinderGeometry(.013,.013,8.52,4),2.47*x,5.23,2.47*z)
 line.rotation.set(.476,angle,0,'YXZ')
 }
 return {frame,chute,beacon}
}
export function supplyDrop(outside,height,g){
 let craft,previous=g.time
 const y=height(pad[0],pad[1])
 return ()=>{
 const delta=Math.max(0,g.time-previous)
 previous=g.time
 const drop=g.colony.ops?.supply
 if(!drop||g.duo){if(craft)craft.frame.visible=false;return}
 const prev=drop.eta
 drop.eta=Math.max(0,prev-delta)
 if(Math.ceil(prev/4)!==Math.ceil(drop.eta/4))persist(g)
 if(drop.eta>13)return
 craft??=capsule(outside)
 const {frame,chute,beacon}=craft,t=drop.eta
 frame.visible=true
 frame.position.set(pad[0]+t*.6,y+t*(2+.22*t),pad[1])
 frame.rotation.z=.09*Math.min(t,1)*Math.sin(t*1.4)
 chute.visible=t>.02
 beacon.color.setHex(g.time%1<.5?0x7dfbff:0x24757d)
 if(prev>0&&!t){g.note='Supply pod landed · Approach on foot near L';g.until=g.time+5}
 if(!g.exhausted&&!g.menu&&!t)collect(g)
 }
}
