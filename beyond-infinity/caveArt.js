import * as T from 'three'
import {software} from './cpu.js'
import {centre,width,floor,route,target,clamp} from './caveRoute.js'
const {sin,cos,PI,hypot}=Math
export function caveArt(el,g){
 const canvas=document.createElement('canvas')
 const render=canvas.getContext('webgl2',{antialias:true})?new T.WebGLRenderer({canvas,antialias:true}):software()
 const gpu=render.isWebGLRenderer
 render.setPixelRatio(gpu?Math.min(devicePixelRatio,1.35):.56)
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(68,1,.04,110)
 el.append(render.domElement)
 const resize=()=>{cam.aspect=el.clientWidth/Math.max(1,el.clientHeight);cam.updateProjectionMatrix();render.setSize(el.clientWidth,el.clientHeight)}
 const observer=new ResizeObserver(resize);observer.observe(el);resize()
 const fog=0x100e13;scene.background=new T.Color(fog);scene.fog=new T.FogExp2(fog,.046)
 const ambient=new T.HemisphereLight(0xaacdff,0x9d5f41,.53)
 const torch=new T.SpotLight(0xffeccd,82,26,.6,.76,1.6)
 const sun=new T.DirectionalLight(0xffb277,1.35);sun.position.set(2,8,3)
 scene.add(ambient,torch,torch.target,sun)
 const group=(p,x=0,y=0,z=0)=>{const a=new T.Group();p.add(a);a.position.set(x,y,z);return a}
 const paint=(color,metalness=.2)=>new T.MeshStandardMaterial({color,metalness,roughness:.57})
 const led=color=>new T.MeshBasicMaterial({color})
 const steel=paint(0x88939b,.62),ivory=paint(0xe2dbcb),rust=paint(0xbf5924),black=paint(0x252930),blue=led(0x93eaff),amber=led(0xff9e42),ice=paint(0x72bdde),green=led(0x6cffe4)
 const mesh=(p,geo,m,x=0,y=0,z=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);p.add(o);return o}
 const cube=new T.BoxGeometry(),cyl=new T.CylinderGeometry(1,1,1,16)
 const box=(p,m,x,y,z,w,h,d)=>{const o=mesh(p,cube,m,x,y,z);o.scale.set(w,h,d);return o}
 const tube=(p,m,x,y,z,r,h)=>{const o=mesh(p,cyl,m,x,y,z);o.scale.set(r,h,r);return o}
 const lamp=(p,col,x,y,z,power)=>{const l=new T.PointLight(col,power,11,1.7);l.position.set(x,y,z);p.add(l);return l}
 let seed=7151
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const tile=new T.TextureLoader().load('./maps/aeolis.jpg')
 tile.colorSpace=T.SRGBColorSpace;tile.wrapS=tile.wrapT=T.RepeatWrapping
 const clay=new T.MeshStandardMaterial({map:tile,roughness:.94,side:T.DoubleSide,color:0xb6a69f})
 const stone=new T.MeshStandardMaterial({map:tile,roughness:1,side:T.DoubleSide,color:0x806561})
 const rock=new T.DodecahedronGeometry(1,0)
 const count=gpu?158:89
 // Separate the roof into wings beside the open skylight. An annular liner
 // joins the shaft to the dark chamber below without obstructing the lift.
 function sheet(side,kind,n,from=-6,to=95){
  const geo=new T.PlaneGeometry(1,1,n,count),v=geo.attributes.position,uv=geo.attributes.uv
  for(let j=0;j<v.count;j++){
   const u=v.getX(j)+.5,d=from+(to-from)*(.5-v.getY(j)),w=width(d)
   let x=centre(d)+(u*2-1)*(w+1),y
   if(kind===0){
    y=floor(x,d)-3.8*clamp(1-Math.max(Math.abs(x-centre(38)+5)-.44,Math.abs(d-38)-.74),0,1)
   }else if(kind===1){
    y=-1+u*12
    x=centre(d)+side*(w+.32*cos(y*6+d)+.58*rand()-2.6*u**4)
   }else y=8.2+.87*sin(.2*d)+.7*rand()+.2*cos(3*x)
   v.setXYZ(j,x,y,-d);uv.setXY(j,kind===1?y*.27:x*.25,d*.24)
  }
  geo.computeVertexNormals();mesh(scene,geo,kind===0?clay:stone)
 }
 sheet(1,0,30);sheet(-1,1,14);sheet(1,1,14);sheet(1,2,12,3)
 for(const d of [-6,94])box(scene,stone,centre(d),4,-d,22,15,1)
 for(let j=0;j<(gpu?290:115);j++){
  const d=rand()*94-4,side=j%2?1:-1,r=.13+rand()*.74
  const x=centre(d)+side*(3.9+r+rand()*3)
  const o=mesh(scene,rock,stone,x,floor(x,d),-d)
  o.scale.set(r,r*(.4+.7*rand()),r*1.6);o.rotation.y=rand()*PI
 }
 const shaft=new T.CylinderGeometry(2.95,3.1,30,38,45,true),attr=shaft.attributes.position
 for(let i=0;i<attr.count;i++){
  const s=1+.08*sin(attr.getY(i)*4+attr.getX(i))+.045*rand()
  attr.setX(i,attr.getX(i)*s);attr.setZ(i,attr.getZ(i)*s)
  shaft.attributes.uv.setXY(i,attr.getX(i)*.35,attr.getY(i)*.35)
 }
 shaft.computeVertexNormals();mesh(scene,shaft,clay,0,22,0)
 tube(scene,led(0xffe6bf),0,37,0,3.25,.1)
 const lift=group(scene)
 tube(lift,steel,0,-.15,0,1.7,.23);tube(lift,black,0,-.02,0,1.5,.04)
 for(const sign of [-1,1]){
  tube(scene,steel,sign*1.24,18,.15,.027,36)
  tube(lift,rust,sign*1.24,.68,.15,.068,1.6)
  for(let i=0;i<6;i++)tube(scene,amber,sign*1.24,5*i+6,.15,.047,.23)
 }
 const sites=route.map(([d,side])=>{const x=centre(d)+side*4.9;const o=group(scene,x,floor(x,d),-d);o.rotation.y=-side*PI/2;return o})
 const seam=sites[1]
 for(let i=0;i<26;i++){
  const crystal=mesh(seam,rock,ice,rand()*3-1.5,.18,-rand())
  crystal.scale.set(.2+.47*rand(),.45+rand()*1.83,.22+.42*rand());crystal.rotation.z=.44*(rand()-.5)
 }
 lamp(seam,0x58d5ff,0,1.92,1,33)
 const relay=sites[2]
 tube(relay,steel,0,1.6,0,.072,3.65)
 for(let j=0;j<7;j++)box(relay,steel,0,2+j*.19,0,1.9-.18*j,.039,.04)
 box(relay,black,0,.58,0,1,.96,.75)
 box(relay,amber,0,.75,.39,.69,.07,.05)
 const hoist=sites[3],bug=group(hoist)
 box(hoist,black,0,-.19,.25,3.8,.07,2.3)
 for(const x of [-1.5,1.5])box(hoist,rust,x,1.9,0,.15,4,.17)
 box(hoist,steel,0,3.9,0,3.24,.18,.18)
 tube(hoist,black,0,3.76,0,.25,.66).rotation.z=PI/2
 const cable=box(hoist,steel,0,2,0,.038,1,.038)
 box(bug,ivory,0,0,0,1.66,.43,1.02)
 box(bug,black,0,.31,0,.91,.21,.82)
 box(bug,blue,.64,.04,.525,.23,.08,.03)
 for(const x of [-.65,0,.65])for(const z of [-.62,.62]){
  tube(bug,black,x,-.28,z,.29,.23).rotation.x=PI/2
  tube(bug,steel,x,-.28,z,.12,.24).rotation.x=PI/2
 }
 lamp(hoist,0xff7130,0,2.84,1.2,19)
 const lab=sites[4]
 function hull(p){
  tube(p,ivory,0,1.53,-1.33,1.67,3.9).rotation.x=PI/2
  for(let j=0;j<5;j++)tube(p,j===0?rust:steel,0,1.53,.64-j*.83,1.7,.1).rotation.x=PI/2
  box(p,black,0,1.31,.75,1.25,2.38,.13)
  box(p,steel,0,1.3,.84,1.08,2.14,.08)
  box(p,blue,0,1.7,.9,.81,.36,.05)
  for(let j=0;j<7;j++)box(p,black,0,.6+j*.085,.9,.7,.03,.02)
 }
 hull(lab)
 lamp(lab,0x5aaaff,0,2.6,1.7,17)
 const cell=sites[5],pump=sites[6],base=sites[7],shell=group(base)
 for(const p of [cell,pump,base])box(p,steel,0,.06,0,3.1,.14,2.5)
 for(const x of [-.76,.76])tube(base,steel,x,1.18,.51,.07,2.37)
 box(base,steel,0,2.36,.51,1.6,.09,.11)
 hull(shell)
 const power=group(cell),water=group(pump)
 for(let j=-1;j<2;j++){
  box(power,black,j*.8,.89,0,.73,1.55,1.05)
  for(let n=0;n<6;n++)box(power,n===5?green:steel,j*.8,.48+n*.18,.54,.56,.06,.035)
  tube(water,j?ivory:ice,j*.82,1,0,.37,1.8)
  tube(water,steel,j*.82,1.86,0,.38,.13)
 }
 const hall=lamp(base,0x8edfff,0,3,2.2,39)
 const routeLights=group(scene)
 for(let j=1;j<18;j++){
  const d=j*5,side=j%2?1:-1,x=centre(d)+side*3.7
  tube(scene,steel,x,floor(x,d)+.25,-d,.043,.65)
  tube(routeLights,blue,x,floor(x,d)+.58,-d,.058,.18)
 }
 const marker=group(scene)
 tube(marker,amber,0,.5,0,.032,1.14);tube(marker,amber,0,1.19,0,.089,.16)
 const point=new T.Vector3(),dir=new T.Vector3()
 function draw(){
  const {x,d,stage,t}=g,q=target(g)
  lift.position.y=32-g.depth+.04
  const y=(g.depth===32?floor(x,d):lift.position.y)+1.69
  cam.position.set(x,y+(g.speed>.1?.026*sin(4.9*g.walk):0),-d)
  cam.rotation.set(g.lowering||!stage?-1.11:g.pitch,-g.yaw,0,'YXZ')
  cam.getWorldDirection(dir)
  torch.position.copy(cam.position);torch.target.position.copy(cam.position).add(dir)
  torch.visible=g.light
  ambient.intensity=stage>=6?1.18:.55;sun.intensity=g.depth<30?1.9:.12
  power.visible=stage>=6;water.visible=stage>=7;shell.visible=stage>=8;hall.visible=stage>=9
  routeLights.visible=stage>=6
  bug.position.y=-.54+g.haul*2.29;bug.rotation.z=(1-g.haul)*.34+.035*sin(t*2)
  cable.scale.y=3.56-bug.position.y;cable.position.y=3.76-cable.scale.y/2
  marker.visible=stage>0;marker.position.set(q.x,floor(q.x,q.d),-q.d)
  point.copy(marker.position);point.y+=1.6
  const angle=Math.atan2(q.x-x,q.d-d)-g.yaw
  g.turn=Math.atan2(sin(angle),cos(angle))
  point.project(cam)
  g.px=clamp(.5+.5*point.x,.08,.92);g.py=clamp(.5-.5*point.y,.22,.69)
  if(point.z>1||point.z<0||!Number.isFinite(g.px+g.py)){g.px=g.turn>0?.92:.08;g.py=.48}
  render.render(scene,cam)
 }
 return {draw,dispose(){
  observer.disconnect();scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});tile.dispose();render.dispose?.();render.domElement.remove()
 }}
}
