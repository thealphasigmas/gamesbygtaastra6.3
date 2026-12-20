import * as T from 'three'
import {explorer} from './pressureSuit.js'
import {consolidate} from './evaBatch.js'

const tau=2*Math.PI
// One indexed mesh for all strips, including compacted shoulders, white
// edge paint and dashed centreline. Only rebuilt when the network changes.
function pave(roads,height){
 const xyz=[],colors=[],indices=[]
 const palette=[0x735744,0x3f3936,0xc6bfa9,0xc88739].map(n=>new T.Color(n))
 const edge=[-2.8,-2.47,-2.36,-.06,.06,2.36,2.47,2.8]
 for(const [x,z,u,v] of roads){
  const d=Math.hypot(u-x,v-z)
  if(!d)continue
  const steps=Math.ceil(d),dx=(v-z)/d,dz=(x-u)/d
  for(let i=0;i<steps;i++)for(let j=0;j<7;j++){
   const n=xyz.length/3
   const color=palette[[0,2,1,i%6<3?3:1,1,2,0][j]]
   for(const k of [i,i+1])for(const w of [edge[j],edge[j+1]]){
    const px=x+(u-x)*k/steps+w*dx,pz=z+(v-z)*k/steps+w*dz
    xyz.push(px,height(px,pz)+.054,pz)
    colors.push(color.r,color.g,color.b)
   }
   indices.push(n,n+2,n+1,n+1,n+2,n+3)
  }
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geometry.setIndex(indices);geometry.computeVertexNormals()
 return geometry
}

// Share the expedition suit geometry and textures, keeping independent joints.
function distress(marker,template){
 if(!template)return explorer(marker,false)
 const p=template.clone()
 marker.add(p)
 const torso=p.children[0],arms=torso.children.filter(o=>o.isGroup&&Math.abs(o.position.x)>.27&&o.position.y>.3)
 p.position.set(0,0,0);p.rotation.set(0,0,0)
 for(const arm of arms){
  const left=arm.position.x<0
  arm.rotation.set(.19,0,left?-.2:2.28)
  const elbow=arm.children.find(o=>o.isGroup&&o.position.y<-.29)
  if(elbow)elbow.rotation.x=left?.64:.37
 }
 return {p,animate(t){
  torso.rotation.x=-.105+.021*Math.sin(2.4*t)
  for(const arm of arms)if(arm.position.x>0)arm.rotation.z=2.28+.24*Math.sin(4.1*t)
 }}
}

export function fieldCourse(outside,height,g,template){
 const paint=color=>new T.MeshStandardMaterial({color,roughness:.67,metalness:.23})
 const amber=new T.MeshBasicMaterial({color:0xffb14b}),ceramic=paint(0xe2d6be),seal=paint(0x383533),orange=paint(0xbf5526)
 const marker=new T.Group(),capsule=new T.Group(),meteor=new T.Group(),post=new T.Group()
 const mesh=(parent,shape,mat,x=0,y=0,z=0)=>{
  const m=new T.Mesh(shape,mat)
  m.position.set(x,y,z);parent.add(m)
  return m
 }
 const ring=mesh(marker,new T.TorusGeometry(3.25,.076,6,84),amber)
 const rest=ring.geometry.attributes.position.array.slice()
 const beam=mesh(marker,new T.CylinderGeometry(.045,.115,11,8),new T.MeshBasicMaterial({color:0xffbd6f,transparent:true,opacity:.45,depthWrite:false}),0,5.5,0)
 const cyl=(parent,m,r,y,h,r2=r)=>mesh(parent,new T.CylinderGeometry(r,r2,h,24),m,0,y)
 cyl(capsule,ceramic,.41,.14,1.38,.81)
 cyl(capsule,orange,.49,.66,.14,.525)
 cyl(capsule,seal,.42,.842,.089)
 cyl(capsule,ceramic,.3,.9,.08)
 cyl(capsule,seal,.17,.954,.05)
 for(let i=0;i<10;i++){
  const a=tau*i/10
  mesh(capsule,new T.SphereGeometry(.029,6,5),seal,.367*Math.cos(a),.887,.367*Math.sin(a))
 }
 capsule.rotation.set(.23,.15,-.58)
 consolidate(capsule)
 const crust=paint(0x302e2c)
 crust.metalness=.57;crust.flatShading=true
 const rock=mesh(meteor,new T.IcosahedronGeometry(.68,1),crust,0,.19)
 rock.scale.set(1.25,.84,.91)
 for(let i=0;i<12;i++){
  const a=i*2.4,r=.28+.11*(i%7)
  mesh(meteor,new T.DodecahedronGeometry(.09+.053*(i%4)),i%4?crust:paint(0x89603a),r*Math.cos(a),.62-.53*r*r,r*Math.sin(a))
 }
 consolidate(meteor)
 for(const s of [-1,1]){
  const pole=new T.Group()
  pole.position.x=s*3.24;post.add(pole)
  cyl(pole,seal,.078,1.18,2.36)
  cyl(pole,ceramic,.089,1.88,.69)
  cyl(pole,amber,.104,2.36,.27)
  cyl(pole,orange,.15,.18,.4,.33)
 }
 marker.add(post,meteor,capsule);outside.add(marker);marker.visible=false
 const asphalt=mesh(outside,new T.BufferGeometry(),new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide}))
 asphalt.receiveShadow=true;asphalt.visible=false
 let lastRoads,count=-1,previous,survivor
 if(template){survivor=distress(marker,template);survivor.p.visible=false}
 return ()=>{
  const roads=g.roads
  if(lastRoads!==roads||count!==(roads?.length||0)){
   lastRoads=roads;count=roads?.length||0
   asphalt.visible=count>0
   if(count){asphalt.geometry.dispose();asphalt.geometry=pave(roads,height)}
  }
  const p=g.run?.point
  marker.visible=!!p
  if(!p){previous=null;return}
  const [x,z,action,altitude]=p
  if(!previous||x!==previous[0]||z!==previous[1]||action!==previous[2]||altitude!==previous[3]){
   previous=p.slice()
   const air=action==='Fly',base=height(x,z),yaw=Math.atan2(g.x-x,g.z-z)
   marker.position.set(x,base+(air?altitude||10:0),z)
   beam.visible=!air
   post.visible=!action
   post.rotation.y=yaw
   for(const pole of post.children){
    const d=pole.position.x
    pole.position.y=height(x+Math.cos(yaw)*d,z-Math.sin(yaw)*d)-base
   }
   capsule.visible=action==='Dig';meteor.visible=action==='Collect'
   if(action==='Rescue')survivor??=distress(marker,template)
   if(survivor)survivor.p.visible=action==='Rescue'
   const coords=ring.geometry.attributes.position
   coords.array.set(rest)
   ring.rotation.set(air?0:-Math.PI/2,air?yaw:0,0)
   if(!air)for(let i=0;i<coords.count;i++){
    coords.setZ(i,coords.getZ(i)+height(x+coords.getX(i),z-coords.getY(i))-base+.1)
   }
   coords.needsUpdate=true;ring.geometry.computeBoundingSphere()
  }
  if(survivor?.p.visible){
   survivor.p.rotation.y=Math.atan2(x-g.x,z-g.z)
   survivor.animate(g.time,0,0,{tired:true})
  }
  beam.material.opacity=.43+.14*Math.sin(g.time*3)
 }
}
