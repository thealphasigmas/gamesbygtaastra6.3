import {course,follow} from './flightMotion.js'
import * as T from 'three'
import {soil,rubble} from './terrain.js'
import {skyPaint,forecast,fair} from './climate.js'
const {sin,cos,hypot,PI}=Math,V=T.Vector3,clamp=T.MathUtils.clamp
export const route=[
 {name:'Windward ridge',x:0,z:-15},
 {name:'Delta outcrop',x:17,z:-23},
 {name:'Basalt field',x:20,z:4},
 {name:'Home zone',x:0,z:0}
]
function height(x,z){
 const r=hypot(x,z),rim=Math.max(0,r-38)
 return clamp((r-2)/4,0,1)*(.54*sin(.16*x)*cos(.2*z)+.18*sin(.34*z+.3*x)+.044*sin(.74*z+.33*x)*cos(x*.42))
 +rim*(.16+.093*sin(.24*x+.17*z)+.036*sin(x*.62-.51*z)+.018*sin(x*1.81+z*1.7))
}
export function fresh(){
 return {x:0,y:0,z:0,vx:0,vy:0,vz:0,yaw:0,alt:0,keys:{},view:0,energy:100,stage:0,auto:false,landed:true,finished:'',time:0,spin:0,phase:.3,scan:0,limit:false,dist:15,bearing:0}
}
export function advance(g,dt){
 if(g.finished)return
 const key=(a,b)=>Number(!!g.keys[a])-Number(!!g.keys[b])
 const forward=key('w','s'),right=key('d','a'),up=key('r','f'),turn=key('e','q')
 const target=route[g.stage],dx=target.x-g.x,dz=target.z-g.z,d=hypot(dx,dz)
 if(up||right||forward||turn)g.auto=false
 if(g.landed&&(up>0||g.auto))g.landed=false
 g.spin=T.MathUtils.damp(g.spin,g.landed?0:1,3.2,dt)
 g.phase=(g.phase+g.spin*dt*24)%(2*PI)
 if(g.landed)return
 g.time+=dt
 g.energy=Math.max(0,g.energy-dt*(.55+.07*Math.abs(g.vy)+.021*hypot(g.vx,g.vz)))
 const yawDiff=Math.atan2(dx,-dz)-g.yaw
 g.yaw+=dt*(g.auto?(d>.35?clamp(Math.atan2(sin(yawDiff),cos(yawDiff))*2,-1.1,1.1):0):1.45*turn)
 const u=cos(g.yaw),v=sin(g.yaw),power=4.2/Math.max(1,hypot(forward,right))
 let tx=(forward*v+right*u)*power,tz=(-forward*u+right*v)*power
 let ty=up>0?2:up<0?(g.alt<.7?-.46:-1.45):0
 if(g.auto){
 const scale=g.alt>1?Math.min(1.6,4/Math.max(.001,d)):0
 tx=dx*scale;tz=dz*scale
 ty=g.stage===3&&d<1.05?(g.alt<.68?-.42:-1.13):clamp((3.6-g.alt)*1.5,-1.1,2)
 }
 const spool=g.spin>.72
 g.vx=T.MathUtils.damp(g.vx,g.alt>.16?tx:0,2.55,dt)
 g.vz=T.MathUtils.damp(g.vz,g.alt>.16?tz:0,2.55,dt)
 g.vy+=dt*(g.energy?clamp(4.4*((spool?ty:0)-g.vy),-3.71,3.1):-3.71)
 g.y=Math.min(12,g.y+g.vy*dt)
 if(g.y>=12)g.vy=Math.min(0,g.vy)
 g.x+=dt*g.vx;g.z+=dt*g.vz
 const r=hypot(g.x,g.z)
 g.limit=r>=35
 if(g.limit){g.x*=35/r;g.z*=35/r}
 g.alt=Math.max(0,g.y-height(g.x,g.z))
 if(!g.alt){
 g.y=height(g.x,g.z)
 if(!g.energy)g.finished='Flight battery depleted'
 else if(g.vy<-.94||hypot(g.vx,g.vz)>1.25)g.finished='Hard landing'
 else if(g.stage===3&&d<2)g.finished='Survey complete'
 if(spool&&ty<=0||g.finished){g.landed=true;g.auto=false;g.vx=g.vy=g.vz=0}
 }
 if(g.stage<3){
 const inside=d<2&&g.alt>=1.5&&g.alt<=7&&hypot(g.vx,g.vz)<1.5
 g.scan=inside?g.scan+dt:0
 if(g.scan>=1.25){g.stage++;g.scan=0}
 }
 const next=route[g.stage]
 g.dist=hypot(next.x-g.x,next.z-g.z)
 g.bearing=Math.atan2(next.x-g.x,g.z-next.z)-g.yaw
}
const dark=0x242328,metal=0xb6bbbc,gold=0xe8a83f
function mesh(parent,geometry,color,x,y,z){
 const obj=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:.62,metalness:color===gold?.43:.13}))
 obj.position.set(x,y,z);obj.castShadow=obj.receiveShadow=true;parent.add(obj)
 return obj
}
function box(parent,x,y,z,w,h,d,color){return mesh(parent,new T.BoxGeometry(w,h,d),color,x,y,z)}
function shaft(parent,a,b,r,color){
 const v=b.clone().sub(a),m=b.clone().lerp(a,.5)
 const obj=mesh(parent,new T.CylinderGeometry(r,r,v.length(),7),color,m.x,m.y,m.z)
 obj.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize())
}
function craft(){
 const body=new T.Group(),blades=[]
 box(body,0,.218,0,.154,.132,.19,gold)
 box(body,0,.285,0,.188,.019,.206,dark)
 box(body,0,.296,0,.175,.005,.188,metal)
 box(body,-.044,.148,0,.055,.027,.058,dark)
 mesh(body,new T.CylinderGeometry(.015,.015,.019,12),0x304052,-.044,.129,0)
 for(let i=0;i<48;i++){
 const side=i%2?1:-1,j=Math.floor(i/2)
 let strip=box(body,side*.078,.218,-.091+j*.0079,.002,.123,.0079,[0xfaaf36,0xb76b1f,0xf6c261,0xe7aa36][j%4])
 strip.rotation.y=.61*sin(i*16)
 }
 for(let a of [-1,1])for(let b of [-1,1]){
 const elbow=new V(.128*a,.261,.123*b),foot=new V(.264*a,.008,.256*b)
 shaft(body,new V(.078*a,.283,.079*b),elbow,.008,metal)
 shaft(body,elbow,foot,.0055,dark)
 shaft(body,new V(.114*a,.262,.117*b),elbow.clone().lerp(foot,.21),.003,gold)
 mesh(body,new T.SphereGeometry(.011,8,6),dark,...foot.toArray())
 box(body,.077*a,.216,.093*b,.009,.133,.008,metal)
 }
 for(let a of [-1,1]){
 box(body,0,.218,.096*a,.133,.106,.002,0xd79938)
 box(body,.02,.245,.1*a,.047,.032,.007,0xf4eee1)
 for(let j=0;j<6;j++)box(body,.02,.255-j*.004,.104*a,.043,.0018,.002,0x981e22)
 box(body,.008,.251,.106*a,.019,.012,.002,0x102247)
 }
 shaft(body,new V(0,.29,0),new V(0,.55,0),.011,metal)
 for(let j=0;j<4;j++)shaft(body,new V(.055*cos(j*PI/2),.293,.055*sin(j*PI/2)),new V(0,.36,0),.004,dark)
 mesh(body,new T.CylinderGeometry(.026,.035,.06,16),dark,0,.33,0)
 for(let j=0;j<2;j++){
 const hub=new T.Group();body.add(hub);hub.position.y=.39+j*.09;blades.push(hub)
 mesh(hub,new T.CylinderGeometry(.023,.023,.025,16),metal,0,0,0)
 for(let side of [-1,1]){
 const wing=new T.Group();hub.add(wing);wing.rotation.y=side===1?0:PI
 shaft(wing,new V(.01,0,0),new V(.09,0,0),.006,dark)
 const outline=new T.Shape()
 outline.moveTo(.07,-.009);outline.lineTo(.156,-.052);outline.lineTo(.45,-.047)
 outline.lineTo(.595,-.022);outline.lineTo(.605,.012);outline.lineTo(.19,.035);outline.lineTo(.07,.011)
 let blade=mesh(wing,new T.ExtrudeGeometry(outline,{bevelEnabled:false,depth:.004}),0x24242a,0,0,0)
 blade.rotation.x=PI/2+(j?-.11:.11)
 box(wing,.579,0,-.006,.015,.007,.04,0xeeaa51)
 }
 }
 box(body,0,.549,0,.335,.009,.156,dark)
 for(let x=-4;x<=4;x++)for(let z of [-1,1])box(body,x*.036,.555,.037*z,.034,.004,.071,0x203456)
 shaft(body,new V(0,.555,0),new V(0,.626,0),.0018,metal)
 return {body,blades}
}
export function createMode(){
 const g=fresh(),root=new T.Group(),{body,blades}=craft()
 root.add(body)
 const geom=new T.PlaneGeometry(140,140,146,146),pos=geom.attributes.position
 for(let i=0;i<pos.count;i++)pos.setZ(i,height(pos.getX(i),-pos.getY(i)))
 geom.computeVertexNormals()
 const floor=new T.Mesh(geom,soil('aeolis',15))
 floor.rotation.x=-PI/2;floor.receiveShadow=true;floor.userData.contact=.00001;root.add(floor)
 let seed=37
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const shapes=rubble(41)
 for(let j=0;j<550;j++){
 const a=rand()*PI*2,r=1+rand()**1.7*51,x=r*sin(a),z=r*cos(a)
 if(route.some(p=>hypot(p.x-x,p.z-z)<1.7))continue
 const size=.012+rand()**3*Math.min(.4,.016*r)
 const rock=mesh(root,shapes[j%9],[0x795242,0x956652,0x64453c,0xb57651][j%4],x,height(x,z),z)
 rock.scale.set(size*1.6,size*.56,size)
 rock.rotation.set(.32*rand(),a,.37*rand())
 }
 const marker=new T.Group();root.add(marker)
 for(let j=0;j<24;j++){
 const a=PI*j/12
 const bar=new T.Mesh(new T.BoxGeometry(.27,.025,.043),new T.MeshBasicMaterial({color:0x96f8fa}))
 bar.position.set(1.75*sin(a),0,1.75*cos(a));bar.rotation.y=a;marker.add(bar)
 }
 const sky=document.createElement('canvas')
 sky.width=1024;sky.height=768
 const ctx=sky.getContext('2d'),tex=new T.CanvasTexture(sky)
 tex.colorSpace=T.SRGBColorSpace;tex.generateMipmaps=false;tex.minFilter=T.LinearFilter
 const climate=forecast({...fair,hour:10.16}),fog=new T.FogExp2(0xf1c192,.023)
 const toggle=()=>{if(g.finished)return;g.auto=!g.auto;g.keys={}}
 const camera=()=>g.view=(g.view+1)%3
 const reset=()=>Object.assign(g,fresh())
 const blur=()=>g.keys={}
 const keyboard=e=>{
 const key=e.key.toLowerCase()
 if(!['w','a','s','d','q','e','r','f','c','g'].includes(key))return
 e.preventDefault()
 if(key==='c'||key==='g'){if(e.type==='keydown'&&!e.repeat)(key==='c'?camera:toggle)()}
 else g.keys[key]=e.type==='keydown'
 }
 window.addEventListener('blur',blur)
 window.addEventListener('keydown',keyboard)
 window.addEventListener('keyup',keyboard)
 let skyKey='',camRef,orbit,arm
 function update(dt,cam,scene,light,hemi){
 camRef=cam
 for(let s=Math.min(dt,.3);s>0;s-=1/60)advance(g,Math.min(s,1/60))
 scene.background=tex;scene.fog=fog
 const {x,y,z,yaw,alt,vx,vz}=g,p=route[g.stage]
 orbit=g.view||g.landed?yaw:course(orbit??yaw,yaw,10,dt)
 const c=cos(orbit),v=sin(orbit)
 body.position.set(x,y+.005,z)
 body.rotation.set((vz*cos(yaw)-vx*sin(yaw))*.034,-yaw,-(vx*cos(yaw)+vz*sin(yaw))*.037,'YXZ')
 blades[0].rotation.y=g.phase;blades[1].rotation.y=PI/2-g.phase
 floor.userData.cx=x;floor.userData.cz=z
 marker.position.set(p.x,0,p.z)
 for(let child of marker.children)child.position.y=height(p.x+child.position.x,p.z+child.position.z)+.075
 cam.userData.env={sun:climate.sun,power:1}
 light.target.position.set(x,y,z);light.target.updateMatrixWorld()
 light.position.copy(light.target.position).addScaledVector(climate.sun,16)
 light.color.setHex(0xffebce);light.intensity=3.85;hemi.intensity=1.53
 const range=Math.max(1,.94/cam.aspect)
 arm=g.landed?alt:follow(arm??alt,alt,8,dt)
 const dist=(2.3+Math.min(arm,5)*.52)*range
 if(g.view===0){
 const offset=.79*clamp(1-arm/2,0,1)
 cam.position.set(x-v*dist+c*offset,y+.78+Math.min(arm,6)*.40,z+c*dist+v*offset)
 cam.lookAt(x,y+.29,z)
 }else if(g.view===1){
 cam.position.set(x-v*.18,y+.16,z+c*.18)
 cam.lookAt(x+v*4,y-.45,z-c*4)
 }else{
 cam.position.set(x-v*.08,y+6*range,z+c*.08)
 cam.lookAt(x,y,z)
 }
 cam.updateMatrixWorld()
 const key=[cam.aspect,cam.quaternion.toArray().map(t=>t.toFixed(2))].join()
 if(key!==skyKey){skyPaint(ctx,cam,climate);tex.needsUpdate=true;skyKey=key}
 const aim=new V(p.x,height(p.x,p.z)+.32,p.z).project(cam)
 g.screen=aim.z>0&&aim.z<1&&Math.abs(aim.x)<.94&&Math.abs(aim.y)<.71&&g.dist>3?{left:(aim.x+1)*50+'%',top:(1-aim.y)*50+'%'}:null
 }
 function dispose(){
 window.removeEventListener('blur',blur)
 window.removeEventListener('keydown',keyboard)
 window.removeEventListener('keyup',keyboard)
 if(camRef)camRef.userData.env=null
 tex.dispose()
 const used=new Set()
 root.traverse(o=>{if(o.isMesh){used.add(o.geometry);used.add(o.material);if(o.material.map)used.add(o.material.map);if(o.material.bumpMap)used.add(o.material.bumpMap)}})
 used.forEach(o=>o.dispose())
 }
 return Object.assign(g,{root,update,dispose,camera,toggle,reset})
}
