// Fictional, compressed-time caldera event for the field-scale Olympus terrain.
import * as T from 'three'
import {stop,note} from './roamLogic.js'
const {min,max,sin,cos,hypot,floor}=Math
const X=106,Z=-211,warning=12,active=105,cool=30
const unit=x=>min(1,max(0,x))
const paths=[[.4,97,1.4],[1.21,103,2],[1.92,89,1.75],[2.78,80,1.2],[4.36,88,1.52],[5.53,103,1.65]]

export function erupt(g){
 if(g.duo||g.preflight||g.exhausted||g.erupting)return false
 Object.assign(g,{ventStart:g.time,ventPhase:'tremors',ventWarning:warning,erupting:true})
 note(g,'Olympus tremors · Leave the summit now')
 return true
}

function texture(ash){
 const n=64,pixels=new Uint8Array(n*n*4)
 // Periodic turbulence avoids visible seams as the melt flows downhill.
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const u=(i+.5)/n,v=(j+.5)/n,x=u*2*Math.PI,y=v*2*Math.PI
  const a=sin(x*3+2*cos(y*2))+sin(y*7+2*sin(x*4))+.49*sin(17*x+11*y)+.34*cos(y*27-19*x)
  const f=unit(.42+.45*a+.13*sin(41*x+35*y))
  const alpha=unit(1-2*hypot(u-.5,v-.5))*(.48+f*.51)
  pixels.set(ash?[255,255,255,255*alpha]:[56+199*unit(f*3),14+167*f,10+52*f*f,255],4*(j*n+i))
 }
 const map=new T.DataTexture(pixels,n,n)
 map.colorSpace=T.SRGBColorSpace
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true
 return map
}

function ribbon(parent,height,mat,[angle,end,width],id){
 const verts=[],indices=[],uv=[],shade=[],samples=[]
 const start=11,step=.5
 for(let i=0;i<=(end-start)/step;i++){
  const r=start+i*step,a=angle+(.93*sin(.26*r+id)+1.45*sin(.12*r+2*id))/r
  const x=X+r*cos(a),z=Z+r*sin(a),w=width*(.85+.19*sin(.6*r)+.09*cos(2*r+id))
  samples.push([x,z,w])
  for(let j=0;j<=4;j++){
   const q=j*.5-1,u=x-q*w*sin(a),v=z+q*w*cos(a),k=i*5+j
   verts.push(u,height(u,v)+.09+.095*(1-q*q),v)
   uv.push(j*.25,r*.18+.08*q)
   const b=j===0||j===4?.054:1.36-.27*q*q
   shade.push(b,b,b)
   if(i&&j)indices.push(k-6,k-5,k,k-6,k,k-1)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('color',new T.Float32BufferAttribute(shade,3))
 geo.setIndex(indices)
 const mesh=new T.Mesh(geo,mat)
 parent.add(mesh)
 // Heat follows the rendered channel rather than an invisible circular boundary.
 return (t,g,r)=>{
  const tip=min(samples.length-1,max(0,floor((t-1-id*.8)*4.1)))
  mesh.visible=tip>0;geo.setDrawRange(0,tip*24)
  if(!tip)return Infinity
  let d=Infinity
  for(let i=max(0,floor((r-start-18)/step));i<=min(tip,(r-start+18)/step);i++){
   const [x,z,w]=samples[i]
   d=min(d,hypot(g.x-x,g.z-z)-w)
  }
  return d
 }
}

function plume(parent){
 const geo=new T.BufferGeometry(),index=[],uv=[],count=46
 const pos=new T.BufferAttribute(new Float32Array(count*12),3).setUsage(T.DynamicDrawUsage)
 const shade=new T.BufferAttribute(new Float32Array(count*16),4).setUsage(T.DynamicDrawUsage)
 for(let i=0;i<4*count;i+=4){
  index.push(i,i+1,i+2,i,i+2,i+3)
  uv.push(0,0,1,0,1,1,0,1)
 }
 geo.setIndex(index);geo.setAttribute('position',pos);geo.setAttribute('color',shade)
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({map:texture(true),transparent:true,depthWrite:false,vertexColors:true,side:T.DoubleSide}))
 mesh.userData.plume=true;mesh.frustumCulled=false
 parent.add(mesh)
 const right=new T.Vector3(),up=new T.Vector3()
 return (t,y,cam,wind)=>{
  right.set(1,0,0);up.set(0,1,0)
  if(cam){right.applyQuaternion(cam.quaternion);up.applyQuaternion(cam.quaternion)}
  for(let i=0;i<count;i++){
   const h=((t+warning)*.09+i*.618034)%1,age=h/.09
   const born=t-age,size=4+20*h
   const x=X+wind*h*h*2+size*.58*sin(i*3.8+t*.45)
   const z=Z+size*.55*cos(i*8.2+t*.28)
   const hot=unit(1-h*4)*unit(born+1),b=.047+.055*sin(i*72)**2
   const alpha=unit((born+warning)/warning)*unit((active-born)/7)*unit((1-h)*4)*.92
   for(let j=0;j<4;j++){
    const a=j===0||j===3?-size:size,c=j<2?-size:size
    pos.setXYZ(4*i+j,x+a*right.x+c*up.x,y+h*87+a*right.y+c*up.y,z+a*right.z+c*up.z)
    shade.setXYZW(4*i+j,b+hot*.85,b*.86+hot*.086,b*.78,alpha)
   }
  }
  pos.needsUpdate=shade.needsUpdate=true
 }
}

function build(parent,height){
 const group=new T.Group()
 parent.add(group)
 const mat=new T.MeshBasicMaterial({map:texture(false),side:T.DoubleSide,vertexColors:true})
 const flows=[]
 const lake=new T.Mesh(new T.CircleGeometry(10,48),new T.MeshBasicMaterial({map:mat.map,side:T.DoubleSide}))
 lake.rotation.x=-Math.PI/2
 group.add(lake)
 const glow=new T.PointLight(0xff5518,0,43)
 glow.position.set(X,65,Z);group.add(glow)
 const smoke=plume(group)
 const rock=new T.IcosahedronGeometry(1),crust=new T.MeshBasicMaterial({color:0x321e1c})
 const ember=new T.MeshBasicMaterial({color:0xff8431})
 const ejecta=Array.from({length:24},(_,i)=>{
  const chunk=new T.Mesh(rock,i%3?crust:ember)
  const tail=new T.Mesh(rock,ember)
  group.add(chunk,tail)
  const a=2.4*i,d=16+26*sin(i*73)**2
  return {chunk,tail,x:d*cos(a),z:d*sin(a),end:height(X+d*cos(a),Z+d*sin(a)),size:.14+.36*sin(i*35)**2}
 })
 const axis=new T.Vector3(0,1,0),v=new T.Vector3()
 return {group,frame(t,cam,g,r,power){
  group.visible=true
  const hot=unit(t*1.6)*power*(.95+.05*sin(t*6))
  mat.color.setRGB(.21+hot,.16+hot,.19+hot)
  mat.map.offset.y=-max(0,min(t,active))*.18
  lake.material.color.copy(mat.color)
  lake.position.set(X,49+9*unit(t/3)+.14*sin(t*3),Z);lake.visible=t>=0
  glow.intensity=hot*460
  smoke(t,61,cam,g.wind||7)
  let distance=t<0?Infinity:r-10
  // Precompute the terrain ribbons over the warning interval, one per frame.
  if(t>-11){
   while(flows.length<paths.length){
    const i=flows.length
    flows.push(ribbon(group,height,mat,paths[i],i))
    if(t<0)break
   }
  }
  for(const flow of flows)distance=min(distance,flow(t,g,r))
  for(let i=0;i<ejecta.length;i++){
   const {chunk,tail,x,z,end,size}=ejecta[i]
   const span=3+size*4,f=(max(0,t)/span+i/24)%1,start=t-f*span
   chunk.visible=tail.visible=start>=0&&start<active
   if(!chunk.visible)continue
   const rise=95+42*sin(i*729)**2
   chunk.position.set(X+x*f,61+(end-61)*f+rise*f*(1-f),Z+z*f)
   chunk.rotation.set(i+t*4,t*3,i);chunk.scale.set(size,size*.79,size*1.25)
   v.set(x,end-61+rise*(1-2*f),z).normalize()
   tail.position.copy(chunk.position).addScaledVector(v,-2*size)
   tail.quaternion.setFromUnitVectors(axis,v)
   tail.scale.set(size*.43,size*2.3,size*.43)
  }
  return distance
 }}
}

export function volcano(parent,height,g){
 let fx,last=g.time,next=0
 function reset(){
  if(fx)fx.group.visible=false
  Object.assign(g,{ventPhase:'quiet',erupting:false,ventWarning:0,lavaDistance:Infinity,heat:0})
 }
 g.resetVent=reset
 if(!g.erupting)reset()
 return (dt,cam)=>{
  const elapsed=g.time-last
  last=g.time
  if(g.preflight||elapsed<0){next=0;reset();return}
  if(g.exhausted||g.duo||g.paused||g.menu)return
  const r=hypot(g.x-X,g.z-Z)
  if(!g.erupting){
   if(!g.dynamic||g.time<next||g.quest||g.story!=null||g.lostPack||g.inCave||r>=87)return
   erupt(g)
  }
  const t=g.time-g.ventStart-warning
  if(t>=active+cool){next=g.time+120;reset();return}
  if(t>=0&&g.ventPhase==='tremors')note(g,'Olympus erupting · Avoid glowing rock and channels')
  g.ventPhase=t<0?'tremors':t<active?'erupting':'cooling'
  g.ventWarning=max(0,Math.ceil(-t))
  const power=unit(1-(t-active)/cool)
  fx??=build(parent,height)
  const edge=fx.frame(t,cam,g,r,power)
  g.lavaDistance=hypot(max(0,edge),g.altitude||0)
  if(cam&&!g.survey&&!g.inside&&r<110){
   cam.rotateZ(.003*unit((110-r)/60)*unit(1-Math.abs(t)/14)*sin(31*t))
  }
  const contact=g.lavaDistance<.25&&!g.inCave&&!g.inside
  const dose=g.inCave||g.inside?0:unit(1-g.lavaDistance/14)*power
  const rate=45*dose*(g.driving&&g.vehicle==='truck'?.56:1)-10
  const before=g.heat
  g.heat=contact&&power>.38?100:min(100,max(0,g.heat+rate*min(dt,elapsed)))
  if(g.heat>=100){
   stop(g)
   Object.assign(g,{cause:contact?'Fatal burns · Lava contact':'Fatal burns · Radiant heat',exhausted:true,survey:false,hidden:false,menu:'rescue'})
  }else if(before<20&&g.heat>=20)note(g,'Suit overheating · Move away from lava')
 }
}
