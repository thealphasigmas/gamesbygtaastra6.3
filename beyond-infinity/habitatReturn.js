import * as T from 'three'
import {consolidate} from './evaBatch.js'
const {sin,cos,PI}=Math

// A camera-relative scale keeps the capsule and its suspension lines legible
// throughout the compressed re-entry. Numeric altitude follows the flight profile.
export function makeReturn(root,g){
 const main=new T.Group();root.add(main)
 const ship=new T.Group();main.add(ship)
 const steel=0x758094,shield=0x251f21,white=0xd8d5c9,red=0xd44b22
 const glow=color=>new T.MeshBasicMaterial({color})
 const flame=glow(0xff9f3d),core=glow(0xfff0bf)
 function put(p,geo,c,x=0,y=0,z=0){
 const mat=c.isMaterial?c:new T.MeshStandardMaterial({color:c,roughness:.51,metalness:c===steel?.6:.17,side:T.DoubleSide})
 const o=new T.Mesh(geo,mat);o.position.set(x,y,z);p.add(o);return o
 }
 const tube=(p,c,top,bottom,height,y)=>put(p,new T.CylinderGeometry(top,bottom,height,32),c,0,y)
 function cable(p,a,b,c,r=.012){
 const end=new T.Vector3(...b),start=new T.Vector3(...a),delta=end.sub(start)
 const o=put(p,new T.CylinderGeometry(r,r,delta.length(),5),c)
 o.position.copy(start).addScaledVector(delta,.5)
 o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize())
 }
 tube(ship,white,.59,1.56,2,.07)
 tube(ship,shield,1.56,1.39,.23,-1.035)
 tube(ship,steel,1.58,1.55,.1,-.882)
 tube(ship,shield,.52,.66,.21,1.1)
 tube(ship,steel,.43,.43,.1,1.24)
 for(let j=0;j<16;j++){
 const a=j*PI/8
 cable(ship,[.63*cos(a),1.02,.63*sin(a)],[1.53*cos(a),-.8,1.53*sin(a)],steel,.016)
 if(j%4===0)for(const [r,d,c] of [[.29,.941,steel],[.23,.975,0x0c3043]]){
 const port=put(ship,new T.CylinderGeometry(r,r,.069,18),c,d*cos(a),.421,d*sin(a))
 port.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(cos(a),.48,sin(a)).normalize())
 }
 }
 // The service stage separates after the deorbit burn, exposing the heat shield.
 const service=new T.Group();ship.add(service)
 tube(service,steel,1.34,1.32,1.5,-1.875)
 tube(service,shield,1.35,1.35,.12,-1.19)
 tube(service,white,1.35,1.35,.4,-1.8)
 tube(service,shield,.22,.52,.56,-2.92)
 for(let i=0;i<16;i++){
 const a=i*PI/8
 cable(service,[1.361*cos(a),-1.27,1.361*sin(a)],[1.361*cos(a),-2.53,1.361*sin(a)],steel,.027)
 }
 const jet=tube(service,core,.41,.03,2.15,-4.21)
 consolidate(service,[jet])
 const tails=Array.from({length:40},(_,j)=>{
 const a=j*PI/20
 return put(ship,new T.CylinderGeometry(.004,.082,1,5),j%4?flame:core,1.55*cos(a),0,1.55*sin(a))
 })
 const ring=put(ship,new T.TorusGeometry(1.52,.07,8,48),flame,0,-.995)
 ring.rotation.x=PI/2
 const sling=put(ship,new T.TorusGeometry(1.56,.164,8,48),red,0,-.68)
 sling.rotation.x=PI/2
 consolidate(ship,[service,...tails,ring,sling])
 const chute=(x,z,r,h)=>{
 const group=new T.Group();main.add(group)
 for(let j=0;j<16;j++){
 const a=j*PI/8
 const panel=put(group,new T.SphereGeometry(r,3,7,a,PI/8,0,PI*.45),j%4<2?white:red,x,h,z)
 panel.scale.y=.63
 cable(group,[.39*cos(a),1.23,-.39*sin(a)],[x+r*.986*cos(a),h+r*.094,z-r*.986*sin(a)],white,.014)
 }
 consolidate(group)
 return group
 }
 const drogue=chute(0,0,1.43,6),mains=[chute(-3.96,0,2.48,10.5),chute(0,-3.3,2.48,11.68),chute(3.96,0,2.48,10.5)]
 const sky=document.createElement('canvas');sky.width=32;sky.height=512
 const c=sky.getContext('2d'),grad=c.createLinearGradient(0,0,0,512)
 ;['#143860','#6ca4cf','#d0e1de','#5089a5','#0c2635'].forEach((col,i)=>grad.addColorStop([0,.35,.49,.52,1][i],col))
 c.fillStyle=grad;c.fillRect(0,0,32,512)
 const tex=new T.CanvasTexture(sky);tex.colorSpace=T.SRGBColorSpace
 const dome=put(main,new T.SphereGeometry(41,32,28),new T.MeshBasicMaterial({map:tex,side:T.BackSide}))
 const sea=put(main,new T.PlaneGeometry(60,60,58,58),0x1f637b)
 sea.rotation.x=-PI/2;sea.material.roughness=.3
 const waves=sea.geometry.attributes.position
 const foam=Array.from({length:55},(_,j)=>{
 const o=put(main,new T.SphereGeometry(.09,6,4),0xd5f6ff);o.scale.set(1.18,.8,1.8);return o
 })
 return (cam,light,hemi)=>{
 main.visible=g.returning
 if(!g.returning)return
 const leg=Math.min(4,g.i-5),k=g.fraction,t=g.time
 const heat=leg===2?sin(k*PI):0
 const sep=leg===1?Math.max(0,(k-.31)*2.7):0
 service.visible=leg===0||leg===1&&sep<1
 service.position.set(-2*sep,-7*sep,0);service.rotation.z=-.54*sep
 ship.rotation.z=leg<2?1.44-.6*Math.min(1,sep)+.05*sin(t):leg===2?.84*(1-k):.052*sin(t*2)
 ship.rotation.y=.26*sin(.4*t)
 jet.visible=leg===1&&k<.31;jet.scale.y=.97+.12*sin(34*t);jet.position.y=-3.175-jet.scale.y*1.075
 ring.visible=heat>.07
 tails.forEach((o,j)=>{
 o.visible=ring.visible
 o.scale.y=heat*(2.75+.66*sin(t*22+j*14)+.73*cos(j*5))
 o.position.y=-.97+o.scale.y*.5
 })
 drogue.visible=leg===3;drogue.scale.setScalar(Math.min(1,.27+g.stageTime*1.85));drogue.position.y=1.23*(1-drogue.scale.y)
 mains.forEach(o=>{o.visible=leg===4&&g.altitude>0;o.scale.setScalar(Math.min(1,.23+g.stageTime*1.45));o.position.y=1.23*(1-o.scale.y);o.rotation.z=.034*sin(t*1.35)})
 sling.visible=g.altitude===0
 dome.visible=sea.visible=leg>=3||leg===2&&k>.63
 sea.position.y=-.72-Math.min(12,g.altitude*.06)+.085*sin(2*t)
 if(sea.visible){
 for(let j=0;j<waves.count;j++){
 const x=waves.getX(j),y=waves.getY(j)
 waves.setZ(j,.09*sin(1.6*x+t*2)+.06*cos(3*y+t)+.05*sin(x-y*2-t*3))
 }
 waves.needsUpdate=true;sea.geometry.computeVertexNormals()
 }
 const splash=Math.max(0,g.stageTime-12)
 foam.forEach((o,j)=>{
 o.visible=g.altitude===0
 const a=j*2.4,r=1.34+(splash*2+j*.191)%3
 o.position.set(cos(a)*r,sea.position.y+.1+Math.abs(sin(j*17))*Math.max(0,1.7-1.3*splash),sin(a)*r)
 })
 const wide=leg===3?Math.min(1,g.stageTime):leg===4?Math.min(1,(12-g.stageTime)/2):0
 const view=Math.max(0,wide),distance=8+Math.max(-1.1,Math.min(2,g.range-5.6))+(leg<2?3.34*(1-Math.min(1,sep)):0)+view*(leg===3?6:6+7*Math.min(1,g.stageTime*1.45))/Math.max(.53,Math.min(1,cam.aspect))
 const a=.29*sin(.32*t)+g.yaw
 cam.position.set(distance*sin(a),Math.max(-.16,1.2+distance*sin(Math.max(-.3,Math.min(.66,g.pitch)))+view*1.7),distance*cos(a))
 cam.lookAt(0,view*(leg===3?3.1:3.1+2.65*Math.min(1,g.stageTime*1.45)),0)
 cam.updateMatrixWorld()
 hemi.intensity=1.33+heat;light.intensity=3.4+heat*3
 light.color.setRGB(1,.94-.56*heat,.83-.65*heat)
 light.position.set(-3,7,3);light.target.position.set(0,0,0)
 }
}
