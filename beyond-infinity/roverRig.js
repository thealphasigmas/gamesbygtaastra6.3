import * as T from 'three'
import {stops} from './roverScience.js'
import {rubble,stone} from './terrain.js'
const V=T.Vector3,up=new V(0,1,0)
export function lab(root,floor){
 const arm=new T.Group()
 root.add(arm)
 function mesh(parent,geometry,color,metalness=.18){
  const item=new T.Mesh(geometry,new T.MeshStandardMaterial({color,metalness,roughness:.63,flatShading:true}))
  item.castShadow=item.receiveShadow=true;parent.add(item);return item
 }
 const shapes=rubble(44)
 const rocks=stops.map(({x,z,color},j)=>{
  const slab=new T.Group();root.add(slab)
  for(let i=0;i<5;i++){
   const chunk=mesh(slab,shapes[(j+i)%9],i%2?color:0x83624f,0)
   if(typeof document!=="undefined")chunk.material=stone(i%2?color:0xa5846a)
   chunk.scale.set(.61-i*.04,.103,.45-i*.02)
   chunk.rotation.y=i*.18+j;chunk.position.set(i*.036-.09,.067*i,0)
  }
  const bore=mesh(slab,new T.CylinderGeometry(.035,.05,.018,14),0x24160f)
  bore.position.y=.37
  const patch=mesh(slab,new T.CylinderGeometry(.107,.113,.035,32),0xd5a47b)
  patch.position.set(.205,.374,0)
  const cache=new T.Group();slab.add(cache);cache.position.set(-.78,.04,0);cache.rotation.z=Math.PI/2
  for(const [y,r,h,c] of [[0,.024,.19,0xd4d6cf],[-.086,.029,.026,0xb28946],[.09,.026,.014,0x34332f]])mesh(cache,new T.CylinderGeometry(r,r,h,18),c).position.y=y
  return {bore,slab,x,z,patch,cache}
 })
 const inspection=new T.Group();root.add(inspection)
 for(const [r,h,y,col] of [[.052,.12,.06,0xa4a9ad],[.047,.028,.127,0xe5d8c6],[.039,.024,.145,0x272222],[.034,.018,.16,0xb18864]])mesh(inspection,new T.CylinderGeometry(r,r,h,48),col).position.y=y
 const core=inspection.children[3]
 if(typeof document!=="undefined"){
  core.material=stone(0xc19573);core.material.vertexColors=false;core.material.bumpScale=.003
 }
 const plate=mesh(inspection,new T.CylinderGeometry(.24,.24,.012,48),0x24292c)
 plate.position.y=.046
 for(let i=0;i<36;i++){
  const a=i*Math.PI/18,mark=mesh(inspection,new T.BoxGeometry(.001,.001,i%3?.004:.009),0xa3acae)
  mark.position.set(.068*Math.sin(a),.053,.068*Math.cos(a));mark.rotation.y=a
 }
 const white=0xece2cd,steel=0x7a7e82
 const tube=(a,b,color)=>mesh(arm,new T.CylinderGeometry(a,b,1,14),color)
 const upper=tube(.085,.1,white),lower=tube(.067,.083,white),link=tube(.021,.019,steel),joint=mesh(arm,new T.SphereGeometry(.134,14,10),steel)
 const drill=new T.Group();arm.add(drill)
 for(const [r,y,h,color] of [[.114,.34,.25,white],[.119,.29,.053,0xb89557],[.081,.18,.085,steel],[.036,.085,.144,0x342e2d]]){
  mesh(drill,new T.CylinderGeometry(r,r,h,16),color).position.y=y
 }
 for(let i=0;i<8;i++){
  const bit=mesh(drill,new T.BoxGeometry(.083,.012,.02),steel)
  bit.position.y=i*.016+.015;bit.rotation.y=i*.6
 }
 function connect(t,a,b){
  t.position.lerpVectors(a,b,.5)
  t.scale.y=a.distanceTo(b)
  t.quaternion.setFromUnitVectors(up,new V().subVectors(b,a).normalize())
 }
 return (d,cam,small)=>{
  for(let i=0;i<rocks.length;i++){
   const {slab,x,z,bore,patch,cache}=rocks[i]
   cache.visible=!!d.percy&&i<d.site;cache.position.y=floor(x-.78,z)-floor(x,z)+.038
   patch.visible=!!d.percy&&(i<d.site||i===d.site&&(d.abraded||d.mode==='drill'&&d.timer>3))
   patch.scale.x=patch.scale.z=i===d.site&&!d.abraded?T.MathUtils.smoothstep(d.timer,2.3,3.8):1
   slab.position.set(x,floor(x,z),z)
   bore.visible=i<d.site||i===d.site&&(['sample','send','check'].includes(d.mode)||d.mode==='drill'&&d.timer>3.4&&(!d.percy||d.abraded))
  }
  arm.visible=d.mode==='drill'
  d.marker=null
  inspection.visible=!!d.percy&&d.mode==='check'
  if(inspection.visible){
   core.material.color.setHex(stops[d.site]?.color??0xb18864)
   inspection.position.set(d.x,15,d.z)
   cam.position.set(d.x+.045,15.52,d.z+.025);cam.lookAt(d.x,15.16,d.z);return
  }
  if(!arm.visible){
   if(rocks[d.site]&&['nav','idle'].includes(d.mode)){
    cam.updateMatrixWorld()
    const point=rocks[d.site].slab.position.clone()
    point.y+=.46;point.project(cam)
    if(point.z>=0&&point.z<1&&Math.abs(point.x)<.94&&Math.abs(point.y)<.84)d.marker=[50+50*point.x,50-50*point.y]
   }
   return
  }
  const rock=rocks[d.site].slab.position,t=d.timer,s=Math.sin(d.heading),c=Math.cos(d.heading)
  const f=T.MathUtils.smoothstep(Math.min(t,5-t),0,1.32)
  const base=new V(d.x+s*1.02+c*.41,floor(d.x,d.z)+1.01,d.z+c*1.02-s*.41)
  const tip=base.clone().add(new V(s*.32,-.33,c*.32)).lerp(rock.clone().add(new V(d.percy&&!d.abraded?.205:0,.35,0)),f)
  tip.y+=Math.sin(f*Math.PI)*.43+Math.sin(t*137)*.004
  const wrist=tip.clone().add(new V(0,.35,0))
  joint.position.lerpVectors(base,wrist,.48).add(new V(c*.24,.32+.36*(1-f),-s*.24))
  connect(upper,base,joint.position);connect(lower,joint.position,wrist)
  const shift=new V(c*.092,.035,-s*.092)
  connect(link,joint.position.clone().add(shift),wrist.clone().add(shift))
  drill.position.copy(tip);drill.rotation.y=t*28
  const aim=base.clone().lerp(rock,.62);aim.y+=.36
  const r=small?4.7:2.5
  cam.position.set(aim.x+c*r+s*.88,aim.y+1.06,aim.z-s*r+c*.88)
  cam.lookAt(aim)
 }
}
