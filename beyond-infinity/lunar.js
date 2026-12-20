import * as T from 'three'
import {makeMoon} from './terrain.js'
import {nasa,rod} from './assets.js'

const {sin,cos,hypot,PI}=Math
const clamp=T.MathUtils.clamp
const sites=[
 {x:-1.8,z:3.5,label:'Collect basalt',hint:'Dark rock',range:1.7},
 {x:9,z:4.5,label:'Deploy seismometer',hint:'Survey site',range:2},
 {x:0,z:0,label:'Stow sample',hint:'Lunar module',range:4.7}
]
export function newSuit(){
 return {x:0,z:11.8,yaw:0,pitch:-.095,lift:0,vy:0,speed:0,step:0,oxygen:100,keys:{},distance:0,lastStamp:0,
 riding:false,cart:{x:2.05,z:9.1,yaw:.83},look:0,elapsed:0,stopped:false,navCart:false,notice:'',limit:0}
}
export function target(g){
 const t=g.navCart&&!g.riding?{...g.cart,label:'Board buggy',hint:'Buggy',range:3.45}:sites[g.step]
 if(!t)return null
 const distance=hypot(t.x-g.x,t.z-g.z)
 return {...t,distance,ready:distance<=t.range&&g.lift===0}
}
function safe(x,z,riding=false){return hypot(x,z)<29&&hypot(x,z)>(riding?5.2:3.65)}
function tell(g,msg){g.notice=msg;g.limit=g.elapsed+2.6}
export function interact(g,key){
 if(key==='r'){Object.assign(g,newSuit());g.reset?.();return}
 if(g.stopped)return
 if(key===' '){
  if(g.riding)g.speed=0
  else if(g.lift===0&&g.vy===0){g.vy=1.42;g.oxygen=Math.max(0,g.oxygen-.24)}
  return
 }
 if(key==='b'){
  if(g.lift>0)return
  if(g.riding){
   let found=false
   const objective=sites[g.step],approach=objective?Math.atan2(objective.x-g.x,g.z-objective.z)-g.yaw:PI/2
   for(const a of [approach,PI/2,-PI/2,PI,0]){
    let x=g.x+2.05*sin(g.yaw+a),z=g.z-2.05*cos(g.yaw+a)
    if(safe(x,z)){g.x=x;g.z=z;found=true;break}
   }
   if(!found)return
   g.riding=false;g.speed=0;g.look=0;g.pitch=-.2;if(objective)interact(g,'f');tell(g,'On foot')
  }else if(hypot(g.x-g.cart.x,g.z-g.cart.z)<=3.45){
   Object.assign(g,g.cart,{riding:true,navCart:false,speed:0,look:0,pitch:-.29})
   tell(g,'Buggy online · Space to brake')
  }else{
   g.navCart=!g.navCart
   interact(g,'f')
  }
  return
 }
 const t=target(g)
 if(!t)return
 if(key==='f'){
  const direction=Math.atan2(t.x-g.x,g.z-t.z)
  if(g.riding){g.look=direction-g.yaw;g.pitch=-.3}
  else{g.yaw=direction;g.pitch=-Math.atan2(1.05,Math.max(t.distance,.6))}
  return
 }
 if(key!=='e')return
 if(g.navCart&&t.ready){interact(g,'b');return}
 if(g.riding){interact(g,'b');return}
 if(!t.ready){interact(g,'f');tell(g,'Approach the marked site');return}
 g.step++
 tell(g,['','Basalt sealed · 1 sample','Seismometer transmitting','Traverse complete · Sample stowed'][g.step])
}
export function stepSuit(g,dt,stamp){
 if(g.stopped)return
 dt=clamp(dt,0,.25)
 const held=(k)=>Number(!!g.keys[k]),drive=held('w')-held('s'),turn=held('d')-held('a')
 g.elapsed+=dt
 const inAir=g.lift>0||g.vy>0
 g.oxygen=Math.max(0,g.oxygen-dt*(.12+.11*Math.abs(drive)+.04*Math.abs(turn)))
 if(!g.oxygen){g.stopped=true;g.speed=0;g.keys={};return}
 if(g.riding){
  g.speed=clamp(g.speed+drive*dt*2.2,-2.3,5.1)*Math.exp(-dt*(drive?.25:1.6))
  g.yaw+=dt*turn*clamp(g.speed*.61,-1.24,1.24)
  if(drive||turn)g.look*=Math.exp(-dt*4)
 }else{
  g.yaw+=dt*turn*1.68
  if(!inAir)g.speed+=(drive*1.58-g.speed)*(1-Math.exp(-dt*7))
 }
 g.pitch=clamp(g.pitch+dt*(held('i')-held('k'))*1.1,g.riding?-.95:-1.47,g.riding?-.04:1.38)
 const walk=dt*g.speed,x=g.x+walk*sin(g.yaw),z=g.z-walk*cos(g.yaw)
 if(!g.riding&&hypot(x-g.cart.x,z-g.cart.z)<1.54&&hypot(x-g.cart.x,z-g.cart.z)<hypot(g.x-g.cart.x,g.z-g.cart.z)){
  g.speed=0;tell(g,'Buggy nearby · Press B to board')
 }else if(safe(x,z,g.riding)){
  const dist=Math.abs(walk)
  g.distance+=dist
  g.x=x;g.z=z
  if(g.riding)Object.assign(g.cart,{x,z,yaw:g.yaw})
  else if(!inAir&&g.distance-(g.lastStamp||0)>.68){stamp?.();g.lastStamp=g.distance}
 }else{
  g.speed=0
  tell(g,hypot(x,z)>=29?'Traverse limit · Turn back':g.riding?'Park here and dismount':g.step===2?'Press E to stow sample':'Module perimeter · Turn back')
 }
 if(inAir){
  g.lift=Math.max(0,g.lift+dt*g.vy-.81*dt*dt);g.vy-=dt*1.62
  if(!g.lift){g.vy=0;stamp?.();g.lastStamp=g.distance}
 }
}
export function floorSampler(ground){
 const geo=ground.geometry,p=geo.attributes.position,n=geo.parameters.widthSegments,stride=n+1
 function locate(x,axis){
  let lo=0,hi=n
  while(hi-lo>1){const mid=(hi+lo)>>1;if(axis(mid)>x)hi=mid;else lo=mid}
  return [lo,clamp((x-axis(lo))/(axis(hi)-axis(lo)),0,1)]
 }
 return (x,z)=>{
  const [u,a]=locate(x,i=>p.getX(i)),[v,b]=locate(z,i=>-p.getY(i*stride)),i=u+v*stride
  return ground.position.y+(a+b<1?p.getZ(i)*(1-a-b)+a*p.getZ(i+1)+b*p.getZ(i+stride):p.getZ(i+stride+1)*(a+b-1)+(1-a)*p.getZ(i+stride)+(1-b)*p.getZ(i+1))
 }
}
const white=0xe7ded1,gold=0xf3b34f,metal=0x8e9198,black=0x292b32
function mesh(parent,geo,color,x,y,z){
 const o=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.63,metalness:color===gold?.48:.15}))
 o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o
}
const box=(p,x,y,z,w,h,d,c)=>mesh(p,new T.BoxGeometry(w,h,d),c,x,y,z)
function line(p,a,b,r,c){
 const m=rod(new T.Vector3(...a),new T.Vector3(...b),r,c)
 m.castShadow=true;p.add(m)
}
function buggy(root){
 const b=new T.Group(),wheels=[]
 root.add(b)
 box(b,0,.46,0,1.35,.1,2.38,metal)
 box(b,0,.57,-.86,1.27,.22,.68,white)
 box(b,0,.68,1,1.14,.37,.62,gold)
 for(let s of [-1,1]){
  box(b,s*.32,.63,.18,.53,.08,.58,white)
  box(b,s*.32,.94,.51,.5,.61,.06,white).rotation.x=.17
  for(let i=-1;i<=1;i++)box(b,s*.32,.85+.12*i,.46,.51,.022,.046,black)
  line(b,[s*.6,.44,-1.11],[s*.6,1.05,-.33],.022,metal)
  line(b,[s*.6,1.05,-.33],[s*.6,.51,.28],.022,metal)
  for(let t of [-1,1]){
   const w=new T.Group();w.position.set(s*.86,.34,t*.89);b.add(w);wheels.push(w)
   mesh(w,new T.CylinderGeometry(.34,.34,.23,24),black,0,0,0).rotation.z=PI/2
   mesh(w,new T.CylinderGeometry(.19,.19,.245,16),metal,0,0,0).rotation.z=PI/2
   for(let j=0;j<14;j++){
    const a=j*PI/7
    box(w,0,.335*cos(a),.335*sin(a),.244,.022,.058,0x525153).rotation.x=a
   }
   box(b,s*.86,.74,t*.89,.31,.04,.6,0xbf6536)
   line(b,[s*.54,.5,t*.78],[s*.86,.34,t*.89],.06,metal)
  }
 }
 line(b,[.51,.63,-.92],[.51,1.75,-.92],.025,metal)
 mesh(b,new T.SphereGeometry(.33,18,8,0,2*PI,0,1.05),white,.51,1.54,-.92).rotation.x=.76
 box(b,-.26,1.03,-.44,.49,.28,.15,black)
 for(let i=-1;i<=1;i++)box(b,-.26+.12*i,1.04,-.357,.069,.065,.014,i?white:gold)
 return {b,wheels}
}
function station(root,x,y,z){
 const group=new T.Group();root.add(group);group.position.set(x,y,z)
 mesh(group,new T.CylinderGeometry(.21,.26,.38,24),gold,0,.22,0)
 mesh(group,new T.CylinderGeometry(.22,.22,.048,24),white,0,.42,0)
 for(let i of [-1,1]){
  line(group,[0,.31,0],[i*.47,.5,0],.02,metal)
  box(group,.61*i,.5,0,.72,.052,.61,0x34425c)
  for(let j=-2;j<=2;j++)box(group,.61*i+.14*j,.531,0,.008,.011,.61,metal)
 }
 line(group,[0,.4,0],[0,1.19,0],.016,white)
 box(group,0,1.19,0,.12,.12,.11,gold)
 return group
}
function prints(root,floor){
 const pieces=[],mat=new T.MeshBasicMaterial({color:0x494644,side:T.DoubleSide})
 let count=0
 return {
 clear(){pieces.forEach(o=>o.visible=false);count=0},
 stamp(g){
  const id=count++%144
  if(!pieces[id]){
   let geo=new T.BufferGeometry(),v=[]
   for(let i=-3;i<=3;i++){
    const z=i*.045,w=.076-.002*i*i
    v.push(-w,0,z-.016,w,0,z-.016,w,0,z+.016,-w,0,z-.016,w,0,z+.016,-w,0,z+.016)
   }
   geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
   const o=new T.Mesh(geo,mat);o.userData.local=v;pieces.push(o);root.add(o)
  }
  let o=pieces[id],p=o.geometry.attributes.position
  for(let i=0;i<p.count;i++){
   let a=o.userData.local[i*3]+(id%2?.135:-.135),b=o.userData.local[i*3+2]
   let x=g.x+a*cos(g.yaw)-b*sin(g.yaw),z=g.z+a*sin(g.yaw)+b*cos(g.yaw)
   p.setXYZ(i,x,floor(x,z)+.008,z)
  }
  p.needsUpdate=true;o.geometry.computeBoundingSphere();o.visible=true
 }}
}
export function createMode(){
 const root=new T.Group(),ground=makeMoon(),floor=floorSampler(ground)
 root.add(ground)
 const module=nasa(root,'eagle',7.4,-.45)
 module.userData.shared=true
 const earthMap=new T.TextureLoader().load('./maps/earth_daymap.jpg')
 earthMap.colorSpace=T.SRGBColorSpace
 const earth=new T.Mesh(new T.SphereGeometry(5.2,42,28),new T.MeshBasicMaterial({map:earthMap}))
 earth.rotation.set(.16,-1.9,-.38);root.add(earth)
 const sample=mesh(root,new T.DodecahedronGeometry(.275,1),0x493a31,-1.8,floor(-1.8,3.5)+.1,3.5)
 sample.scale.set(1.38,.84,1);sample.rotation.z=.32
 const experiment=station(root,9,floor(9,4.5),4.5)
 const {b,wheels}=buggy(root),footprints=prints(root,floor)
 let drag=null,cam0,previous,events,audio
 function enableAudio(){
  if(!window.AudioContext)return
  try{audio??=new AudioContext();if(audio.state==='suspended')audio.resume()}catch{}
 }
 function stamp(){
  footprints.stamp(g)
  if(!audio||g.muted)return
  const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime
  osc.type='triangle';osc.frequency.setValueAtTime(108,t);osc.frequency.exponentialRampToValueAtTime(34,t+.15)
  gain.gain.setValueAtTime(.07,t);gain.gain.exponentialRampToValueAtTime(.0001,t+.2)
  osc.connect(gain).connect(audio.destination);osc.start(t);osc.stop(t+.22)
 }
 function bind(canvas){
  events=new AbortController()
  const listen=(node,event,handler)=>node.addEventListener(event,handler,{signal:events.signal})
  const keys={arrowleft:'a',arrowright:'d',arrowup:'w',arrowdown:'s'}
  function press(e){
   const key=keys[e.key.toLowerCase()]||e.key.toLowerCase()
   if(e.ctrlKey||e.altKey||e.metaKey||!['w','s','a','d','i','k',' ','e','b','f'].includes(key))return
   e.preventDefault()
   if(e.type==='keyup'){g.keys[key]=false;return}
   if(!e.repeat)g.press(key)
  }
  listen(window,'keydown',press);listen(window,'keyup',press)
  listen(window,'blur',()=>{g.keys={};drag=null;g.speed=0})
  listen(canvas,'pointerdown',e=>{enableAudio();canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]})
  listen(canvas,'pointermove',e=>{
   if(!drag)return
   const angle=(e.clientX-drag[0])*.005
   if(g.riding)g.look+=angle
   else g.yaw+=angle
   g.pitch-=(e.clientY-drag[1])*.005
   drag=[e.clientX,e.clientY]
  })
  for(let event of ['pointerup','pointercancel','lostpointercapture'])listen(canvas,event,()=>drag=null)
 }
 const g={...newSuit(),root,reset(){footprints.clear()},
 press(key){enableAudio();g.keys[key]=true;interact(g,key)},
 update(dt,cam,scene,light,hemi,canvas){
  if(!events){bind(canvas);cam0=cam;previous=cam.fov}
  const fov=cam.aspect<.8?72:60
  if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}
  stepSuit(g,dt,stamp)
  light.position.set(-13,5,4);light.target.position.set(0,0,0);light.intensity=5.4;hemi.intensity=.31
  cam.userData.env={sun:light.position.clone().normalize(),lunar:true,power:1}
  sample.visible=g.step===0;experiment.visible=g.step>=2
  const {x,z,yaw}=g.cart
  const height=(dx,dz)=>floor(x+cos(yaw)*dx-sin(yaw)*dz,z+sin(yaw)*dx+cos(yaw)*dz)
  b.position.set(x,height(0,0),z);b.rotation.set(-Math.atan((height(0,1)-height(0,-1))*.5),-yaw,Math.atan((height(1,0)-height(-1,0))*.5),'YXZ')
  if(g.riding)for(let w of wheels)w.rotation.x-=dt*g.speed/.34
  const a=g.yaw+g.look,eye=floor(g.x,g.z)+g.lift
  if(g.riding){
   const r=cam.aspect<.8?6.8:4.8,X=g.x-r*sin(a)*cos(g.pitch),Z=g.z+r*cos(a)*cos(g.pitch)
   cam.position.set(X,Math.max(floor(X,Z)+1,eye+1.12-r*sin(g.pitch)),Z)
   cam.lookAt(g.x,eye+.85,g.z)
  }else{
   cam.position.set(g.x,eye+1.61+(g.lift?0:.038*sin(g.distance*9.24)),g.z)
   cam.rotation.set(g.pitch,-a,0,'YXZ')
  }
  earth.position.copy(cam.position).add(new T.Vector3(-48,34,-150))
  const objective=target(g)
  g.target=objective
  if(objective){
   cam.updateMatrixWorld()
   const {x,z}=objective
   const v=new T.Vector3(x,floor(x,z)+(g.navCart?1.9:g.step===0?.64:g.step===1?.26:2),z).project(cam)
   g.marker=v.z>0&&v.z<1&&Math.abs(v.x)<.89&&Math.abs(v.y)<.75?[50+50*v.x,50-50*v.y]:null
   const angle=Math.atan2(x-g.x,g.z-z)-a
   g.angle=Math.atan2(sin(angle),cos(angle))*180/PI
  }else g.marker=null
 },
 dispose(){
  events?.abort();audio?.close()
  if(cam0){cam0.fov=previous;cam0.updateProjectionMatrix();cam0.userData.env=null}
  root.remove(module)
  root.traverse(o=>{
   o.geometry?.dispose()
   if(o.material){o.material.map?.dispose();o.material.bumpMap?.dispose();o.material.dispose()}
  })
 }}
 return g
}
