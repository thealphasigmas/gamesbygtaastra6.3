import {percy} from './percy.js'
import {command,drift,freshSurvey} from './roverScience.js'
import {lab} from './roverRig.js'
import * as T from 'three'
import {nasa} from './assets.js'
const V=T.Vector3, clamp=(v,l,h)=>Math.min(h,Math.max(l,v))
export const groundY=(x,z)=>drift(x,z)*(.14+.047*Math.sin(z*3+x*.67))+.13*Math.sin(x*.42)*Math.sin(z*.43)+.38*Math.sin(.13*x)*Math.sin(.2*z)+.023*Math.sin(x*1.47+z*.8)
// Match the mesh triangles, including landing scour, for tires and tracks.
export function sampleTerrain(field,x,z){
 const geo=field.geometry,{widthSegments:n,width:w}=geo.parameters,p=geo.attributes.position
 const u=clamp((x/w+.5)*n,0,n-.0001),v=clamp((z/w+.5)*n,0,n-.0001)
 const i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=j*(n+1)+i
 return a+b<1?p.getZ(k)*(1-a-b)+a*p.getZ(k+1)+b*p.getZ(k+n+1):p.getZ(k+n+2)*(a+b-1)+(1-a)*p.getZ(k+n+1)+(1-b)*p.getZ(k+1)
}
export function motion(d,dt){
 const input=(a,b)=>Number(!!d.keys[a])-Number(!!d.keys[b])
 const [thrust,turn]=command(d,dt,input('w','s'),input('a','d'))
 d.slip=.54*drift(d.x,d.z)
 const speed=Math.abs(d.speed)
 d.dust=Math.min(1,(d.dust||0)+dt*d.rate*((d.airborne||0)**2*(d.wind||0)*.000016+speed*(.002+.01*d.slip)))
 d.wear=Math.min(1,(d.wear||0)+speed*dt*d.rate*(.0005+.008*d.slip))
 const ambient=d.ambient??-24
 d.temp=(d.temp??ambient)+((ambient+10+speed*720)-(d.temp??ambient))*(1-Math.exp(-dt*d.rate/95))
 d.speed+=(thrust*.04*(1-.28*d.wear)-d.speed)*(1-Math.exp(-dt*5))
 if(Math.abs(d.speed)<.0002)d.speed=0
 const travel=d.speed*dt*d.rate*(1-d.slip)
 d.heading+=turn*dt*(d.rate===1?.03:.76)
 const nx=d.x+Math.sin(d.heading)*travel,nz=d.z+Math.cos(d.heading)*travel
 d.limit=Math.hypot(nx,nz)>84
 if(!d.limit){d.x=nx;d.z=nz;d.total+=Math.abs(travel);d.roll+=travel/(.245*(1-d.slip))}
 else d.speed=0
 d.pitch=clamp(d.pitch+dt*.72*input('i','k'),d.view===1?-1.56:.04,1.35)
 d.yaw+=dt*input('j','l')
}
export const initialDrive=()=>({...freshSurvey(),keys:{},rate:40,speed:0,x:0,z:0,heading:0,roll:0,total:0,yaw:.59,pitch:.133,zoom:9.5,view:0,limit:false})
export function input(state,canvas){
 const keys={arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'}
 function handle(e){
 if(!state.driving||e.target.tagName==="INPUT"&&e.type==="keydown")return
 const key=keys[e.key.toLowerCase()]||e.key.toLowerCase()
 if(!['w','a','s','d','i','j','k','l',' '].includes(key))return
 e.preventDefault()
 if(key===' '){state.drive.keys={};state.drive.speed=0;if(state.drive.mode==="nav")state.drive.mode="idle"}
 else state.drive.keys[key]=e.type==='keydown'
 }
 window.addEventListener('keydown',handle);window.addEventListener('keyup',handle)
 window.addEventListener('blur',()=>{state.drive.keys={};state.drive.speed=0;if(state.drive.mode==="nav")state.drive.mode="idle"})
 let drag
 canvas.addEventListener('pointerdown',e=>{if(state.driving){canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]}})
 canvas.addEventListener('pointermove',e=>{if(!state.driving||!drag)return
 let d=state.drive;d.yaw-=(e.clientX-drag[0])*.006;d.pitch=clamp(d.pitch+(e.clientY-drag[1])*.005,d.view===1?-1.56:.04,1.35);drag=[e.clientX,e.clientY]})
 for(let event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>drag=null)
 canvas.addEventListener('wheel',e=>{if(state.driving){e.preventDefault();let d=state.drive;if(d.view===1)d.optics=clamp(d.optics*Math.exp(-e.deltaY*.001),1,6);else d.zoom=clamp(d.zoom*Math.exp(e.deltaY*.001),4,15)}},{passive:false})
}
export function attachDrive(root,ground,sky){
 const floor=(x,z)=>sampleTerrain(ground.children[0],x,z)
 const updateLab=lab(root,floor)
 const mount=new T.Group(),original=new T.Group();root.add(mount);mount.add(original);let percyRig
 const surfaces=new Map(),sediment=new T.Color(0xc38761)
 let spin=()=>{}
 nasa(original,'curiosity',2.8,0,0,h=>{
 h.traverse(o=>{
 if(o.isMesh&&o.material.color)surfaces.set(o.material,o.material.color.clone())
 if(!o.isMesh||o.material.name!=='wheels')return
 o.geometry=o.geometry.clone()
 const a=o.geometry.attributes.position,p=a.array.slice(),n=o.geometry.attributes.normal,nn=n.array.slice()
 // The original mesh stores all six tires in one primitive. Resolve their
 // individual suspension travel before applying each tire's rotation.
 const centers=[]
 for(let x of [-2.256,.138])for(let axis of [-2.257,-1.182,.003]){
  centers.push(new V(x,.005,axis))
 }
 spin=angle=>{
 const bob=centers.map(v=>{
   const world=o.localToWorld(new V(v.x,.005,v.z))
   return clamp((floor(world.x,world.z)+.242-world.y)/h.scale.x,-.096,.096)
 })

 let ca=Math.cos(angle),sa=Math.sin(angle)
 for(let j=0;j<p.length;j+=3){
 const z=p[j+2],axis=z< -1.8?-2.257:z<-.5?-1.182:.003
 let y=p[j+1]-.005,dz=z-axis
 a.array[j+1]=y*ca-dz*sa+.005+bob[(p[j]<-1.059?0:3)+(z< -1.8?0:z<-.5?1:2)];a.array[j+2]=dz*ca+y*sa+axis
 n.array[j+1]=nn[j+1]*ca-nn[j+2]*sa;n.array[j+2]=nn[j+1]*sa+nn[j+2]*ca
 }
 a.needsUpdate=n.needsUpdate=true
 }
 })
 })
 let trail=new T.Group();root.add(trail)
 const trackGeo=new T.PlaneGeometry(.394,.12,6,2),points=trackGeo.attributes.position
 for(let i=0;i<points.count;i++){
 const x=points.getX(i),y=points.getY(i)
 points.setXYZ(i,x,Math.abs(x)>.18?.023:y===0?.001:.008,-y+Math.abs(x)*.41)
 }
 trackGeo.computeVertexNormals()
 let mat=new T.MeshStandardMaterial({color:0x794b32,roughness:1,side:T.DoubleSide}),trailIndex=0,last=0
 for(let j=0;j<480;j++){let t=new T.Mesh(trackGeo,mat);t.visible=false;trail.add(t)}
 return function drive(d,dt,cam,small){
 motion(d,dt)
 for(const [mat,base] of surfaces){
 mat.color.copy(base).lerp(sediment,.57*d.dust)
 mat.userData.dust=true
 }
 const {x,z,heading:a,view}=d,y=floor(x,z)
 const sin=Math.sin(a),cos=Math.cos(a)
 const left=floor(x-cos,z+sin),right=floor(x+cos,z-sin),front=floor(x+sin,z+cos),rear=floor(x-sin,z-cos)
 mount.position.set(x,(left+right+front+rear)*.25-.009-d.slip*.04,z)
 mount.rotation.order='YXZ';mount.rotation.set(-Math.atan((front-rear)/2),a,Math.atan((right-left)/2))
 mount.updateMatrixWorld(true)
 original.visible=!d.percy
 if(d.percy)percyRig??=percy(mount)
 percyRig?.(d,floor)
 if(!d.percy)spin(d.roll)
 const zoom=view===1&&!['drill','check'].includes(d.mode)?d.optics:1
 if(cam.zoom!==zoom){cam.zoom=zoom;cam.updateProjectionMatrix()}

 if(d.total<last||d.total-last>1){trail.children.forEach(o=>o.visible=false);last=d.total}
 while(d.total-last>.12){
 last+=.12
 let offset=(1.09+d.total-last)*Math.sign(d.speed)
 for(let s of [-1,1]){
 let u=x+s*1.19*Math.cos(a)-offset*Math.sin(a),v=z-s*1.19*Math.sin(a)-offset*Math.cos(a),t=trail.children[trailIndex++%480]
 t.visible=true;t.position.set(u,floor(u,v)+.006,v);t.rotation.set(-Math.atan((floor(u,v+.1)-floor(u,v-.1))*5),a,Math.atan((floor(u+.1,v)-floor(u-.1,v))*5),"ZXY");t.receiveShadow=true
 }
 }
 const yaw=a+d.yaw,r=Math.min(d.zoom*(small?1.65:1),Math.max(7,91-Math.hypot(x,z))),el=Math.max(.045,d.pitch)
 if(view===1){
 cam.position.set(x+1.38*Math.sin(a),y+2.33,z+1.38*Math.cos(a))
 cam.lookAt(cam.position.clone().add(new V(Math.sin(yaw),-Math.tan(d.pitch),Math.cos(yaw))))
 }else{
 let h=view===2?1.44:el
 let X=x-r*Math.cos(h)*Math.sin(yaw),Z=z-r*Math.cos(h)*Math.cos(yaw)
 cam.position.set(X,Math.max(floor(X,Z)+.65,y+1+r*Math.sin(h)),Z)
 cam.lookAt(x,y+1,z)
 }
 updateLab(d,cam,small)
 const field=ground.children[0];field.userData.contact=1;field.userData.cx=x;field.userData.cz=z
 }
}
