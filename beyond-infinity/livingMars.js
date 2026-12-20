import * as T from 'three'
import {consolidate} from './evaBatch.js'

const {sin,cos,PI,hypot,atan2,max,min}=Math
const smooth=(a,b,t)=>T.MathUtils.smoothstep(t,a,b)
function node(parent,name,x=0,y=0,z=0){
 const o=new T.Group()
 parent.add(o);o.name=name;o.position.set(x,y,z)
 return o
}

// Each joint owns its rigid sections. Share primitives and materials across the shift.
function kit(){
 const box=new T.BoxGeometry(),oval=new T.SphereGeometry(1,10,7),drum=new T.CylinderGeometry(1,1,1,10)
 const paint=(color,metalness=.1,roughness=.62)=>new T.MeshStandardMaterial({color,metalness,roughness})
 const cloth=paint(0xe9e3d7),graphite=paint(0x363638),amber=paint(0xe05b25),glass=paint(0x613d23,.54,.19)
 const steel=paint(0x9b9994,.45),lamp=new T.MeshBasicMaterial({color:0xb4f7ff})
 function shape(p,geo,m,x,y,z,w,h,d,tilt=0){
  const o=new T.Mesh(geo,m);p.add(o)
  o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.z=tilt
  return o
 }
 return {shape,box,oval,drum,cloth,graphite,amber,glass,steel,lamp}
}

function technician(root,height,k,name,route,offset){
 const {shape:S,box:B,oval:O,drum:D,cloth:C,graphite:G,amber:A,glass,steel,lamp}=k
 const p=node(root,name),body=node(p,'Harness',0,.91),head=node(body,'Helmet',0,.72)
 S(body,O,C,0,.27,0,.256,.405,.19)
 S(body,D,G,0,.08,0,.218,.102,.175)
 S(body,B,C,0,.34,-.207,.365,.56,.224)
 S(body,B,G,0,.34,-.316,.26,.326,.032)
 S(body,B,A,0,.505,-.322,.312,.071,.026)
 S(body,B,C,0,.377,.17,.285,.19,.095)
 S(body,B,G,0,.392,.22,.211,.076,.018)
 S(body,B,lamp,.056,.396,.231,.062,.023,.01)
 S(body,D,G,0,.56,0,.172,.076,.172)
 S(head,O,C,0,.018,0,.192,.207,.199)
 S(head,O,G,0,.016,.071,.188,.166,.18)
 S(head,O,glass,0,.02,.099,.181,.149,.164)
 S(head,B,A,0,.206,0,.071,.036,.113)
 const limbs=[]
 for(const side of [-1,1]){
  const arm=node(body,'Sleeve',side*.29,.49),hand=node(arm,'Gauntlet',0,-.32)
  const leg=node(p,'Hip',side*.127,.91),shin=node(leg,'Shin',0,-.405)
  arm.rotation.z=side*.1
  S(arm,O,C,0,-.128,0,.106,.233,.112)
  S(arm,D,A,0,-.096,0,.109,.079,.113)
  S(hand,O,C,0,-.124,0,.089,.195,.093)
  S(hand,D,G,0,-.249,0,.087,.061,.091)
  S(hand,O,G,0,-.333,.016,.067,.104,.085)
  if(side===1){
   // Sensor housing at the glove, with a lit readout and a forward probe.
   S(hand,B,G,.026,-.356,.09,.108,.186,.088)
   S(hand,B,lamp,.026,-.323,.136,.072,.057,.01)
   S(hand,D,steel,.026,-.481,.09,.023,.075,.023)
  }
  S(leg,O,C,0,-.164,0,.128,.288,.141)
  S(leg,B,C,.094*side,-.198,.026,.094,.164,.185)
  S(shin,O,C,0,-.188,0,.111,.274,.117)
  S(shin,O,steel,0,-.017,.068,.102,.114,.067)
  S(shin,D,A,0,-.31,0,.106,.047,.111)
  S(shin,B,G,0,-.438,.04,.213,.135,.341)
  S(shin,O,C,0,-.395,.055,.11,.089,.169)
  limbs.push({side,arm,hand,leg,shin})
 }
 consolidate(body,[head,...limbs.map(l=>l.arm)])
 const [ax,az,bx,bz]=route,angle=atan2(bx-ax,bz-az)
 const span=hypot(bx-ax,bz-az),duration=span/.99
 return (t,g)=>{
  const half=duration+5,phase=(t+offset)%(2*half),out=phase<half
  const age=phase%half,u=min(1,age/duration),f=out?u:1-u
  const x=ax+(bx-ax)*f,z=az+(bz-az)*f
  p.visible=hypot(g.x-x,g.z-z)<44
  if(!p.visible)return
  const walk=smooth(0,.36,age)*(1-smooth(duration-.34,duration,age))
  const work=smooth(duration,duration+.85,age)*(1-smooth(half-1.5,half-.7,age))
  const cycle=age*5.2,turn=smooth(half-.85,half,age)
  p.position.set(x,height(x,z)+.036*walk*sin(cycle)**2-.06*work,z)
  const forward=angle+(out?0:PI)
  const target=out?(ax<0?PI:PI/2):(ax<0?-PI/2:PI)
  p.rotation.y=forward+PI*turn+atan2(sin(target-forward),cos(target-forward))*work
  head.rotation.set(.21*work+.045*sin(t),.17*sin(.93*t+offset),0)
  body.rotation.set(.09*walk+.4*work+.01*sin(t*2.1),-.123*sin(cycle)*walk,.026*walk*cos(cycle))
  for(const {side,arm,hand,leg,shin} of limbs){
   const swing=sin(cycle)*walk*side,lift=max(0,side*cos(cycle))*walk
   leg.rotation.x=-.38*swing-.28*lift-.37*work
   shin.rotation.x=.6*lift+.72*work
   arm.rotation.x=.36*swing-work*(.62+.12*side*sin(t*4))
   hand.rotation.x=-.29-.27*lift-.79*work
  }
 }
}

export function raceDrone(){
 const frame=new T.Group()
 const update=drone(frame,null,kit(),0,true)
 return {frame,pilot:new T.Group(),update}
}
function drone(root,height,k,i,race=false){
 const {shape:S,box:B,drum:D,cloth:C,graphite:G,amber:A,lamp}=k
 const p=node(root,'Inspection drone '+i),rotor=node(p,'Rotors')
 S(p,B,C,0,0,0,.4,.215,.34)
 S(p,B,A,0,0,.16,.39,.125,.073)
 S(p,B,G,0,-.114,.112,.155,.12,.19)
 S(p,B,lamp,0,-.121,.21,.096,.037,.02)
 for(const s of [-1,1]){
  S(p,B,G,s*.326,0,0,.4,.049,.061)
  S(p,D,G,s*.51,.045,0,.075,.13,.075)
  S(rotor,B,G,s*.51,.124,0,.88,.013,.05)
  S(p,B,G,s*.146,-.14,0,.032,.19,.032,s*.2)
 }
 consolidate(p,[rotor])
 if(race){
  p.position.y=.35;p.rotation.y=PI;p.scale.setScalar(1.55)
  return g=>{for(const blade of rotor.children)blade.rotation.y=g.time*49}
 }
 return (t,g)=>{
  const a=.32*t+i*2.1,x=(i?8:-5)+cos(a)*3.7,z=(i?-10:-2)+sin(a)*4.3
  p.visible=hypot(g.x-x,g.z-z)<56
  if(!p.visible)return
  p.position.set(x,height(x,z)+2.91+.83*sin(a*1.8),z)
  p.rotation.set(.12*cos(a),-a,-.16*sin(a))
  for(const blade of rotor.children)blade.rotation.y=t*46
 }
}

function freight(root,height,k){
 const {shape:S,box:B,drum:D,cloth:C,graphite:G,amber:A,steel,lamp}=k
 const p=node(root,'Cargo shuttle'),engine=node(p,'Descent engine')
 S(p,D,C,0,3.14,0,1.53,3.54,1.53)
 S(p,D,G,0,1.56,0,1.59,.81,1.59)
 S(p,D,A,0,4.45,0,1.554,.47,1.554)
 S(p,new T.CylinderGeometry(.83,1.53,1.29,10),C,0,5.55,0,1,1,1)
 S(p,D,G,0,6.19,0,.84,.16,.84)
 S(p,D,steel,0,1.12,0,.71,.72,.71)
 S(p,B,G,0,3.07,1.46,1.13,1.86,.18)
 S(p,B,C,0,3.07,1.56,.89,1.61,.09)
 S(engine,new T.CylinderGeometry(.49,.08,1,10),lamp,0,-.5,0,1,1,1)
 engine.position.y=.81
 for(const s of [-1,1])for(const d of [-1,1]){
  S(p,B,steel,1.52*s,1.05,1.52*d,.17,2.7,.17,s*.54).rotation.x=-d*.45
  S(p,D,G,2.17*s,.09,2.09*d,.41,.18,.41)
  S(p,D,lamp,1.09*s,4.75,1.09*d,.1,.145,.1)
 }
 consolidate(p,[engine])
 const x=-17,z=-29,y=height(x,z)
 return (t,g)=>{
  const age=t%145
  p.visible=age<55&&hypot(g.x-x,g.z-z)<min(159,g.detailRange??159)
  if(!p.visible)return
  const dy=(max(0,16-age)**2*.21+max(0,age-42)**2*.48)
  p.position.set(x-dy*.36,y+dy,z-dy*.32)
  engine.visible=dy>0
  engine.scale.y=min(.8+dy,2.55+.25*cos(t*42))
 }
}

function streaks(root){
 const trail=new T.ConeGeometry(.125,9,4)
 const mat=new T.MeshBasicMaterial({color:0xffdfaa,fog:false})
 const p=node(root,'Meteor shower')
 for(let i=0;i<9;i++){
  const m=new T.Mesh(trail,mat);m.rotation.z=.93;p.add(m)
 }
 return (t,g)=>{
  const age=(t+68)%111
  p.visible=age<7&&g.front<.62
  if(!p.visible)return
  p.position.set(g.x,0,g.z)
  for(let i=0;i<p.children.length;i++){
   const m=p.children[i],u=(age-.59*i)/1.62
   m.visible=u>=0&&u<1
   if(!m.visible)continue
   m.position.set(-75+(i*29)%104+72*u,58-51*u,-106+19*sin(i))
   m.scale.setScalar(sin(PI*u))
  }
 }
}

// Reuse the storm texture and the software renderer's vertex-alpha billboard path.
function vortex(root,height,cam,map){
 if(!cam||!map)return ()=>{}
 const n=44,geo=new T.BufferGeometry(),uv=[],indices=[]
 const pos=new T.BufferAttribute(new Float32Array(n*12),3).setUsage(T.DynamicDrawUsage)
 const color=new T.BufferAttribute(new Float32Array(n*16),4).setUsage(T.DynamicDrawUsage)
 for(let i=0;i<n*4;i+=4){uv.push(0,0,1,0,1,1,0,1);indices.push(i,i+1,i+2,i,i+2,i+3)}
 geo.setIndex(indices);geo.setAttribute('position',pos);geo.setAttribute('color',color);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const cloud=new T.Mesh(geo,new T.MeshBasicMaterial({map,vertexColors:true,transparent:true,depthWrite:false}))
 cloud.name='Transient dust devil';cloud.userData.plume=true;cloud.frustumCulled=false
 root.add(cloud)
 const right=new T.Vector3(),up=new T.Vector3()
 return (t,g)=>{
  const age=(t+11)%76,x=5+.85*age,z=-25+sin(t*.19)*6
  const fade=smooth(0,4,age)*(1-smooth(25,35,age))*smooth(0,5,g.wind)*(1-g.front)
  cloud.visible=fade>.01&&hypot(g.x-x,g.z-z)<min(120,g.detailRange??120)
  if(!cloud.visible)return
  const light=.06+.82*(g.weather?.daylight??1)
  right.set(1,0,0).applyQuaternion(cam.quaternion);up.set(0,1,0).applyQuaternion(cam.quaternion)
  const base=height(x,z)
  for(let i=0;i<n;i++){
   const u=(i/n+.14*t)%1,a=i*13.63+3.4*t,r=.55+1.31*u
   const cx=x+u*u*3+.65*r*cos(a),cy=base+u*12,cz=z+.65*r*sin(a)
   for(let j=0;j<4;j++){
    const dx=j===0||j===3?-r:r,dy=j<2?-r:r
    pos.setXYZ(i*4+j,cx+dx*right.x+dy*up.x,cy+dx*right.y+dy*up.y,cz+dx*right.z+dy*up.z)
    color.setXYZW(i*4+j,light,.54*light,.285*light,fade*.34*(1-u))
   }
  }
  pos.needsUpdate=color.needsUpdate=true
 }
}

export function livingMars(outside,height,g,cam){
 const map=outside.getObjectByName('Aeolian dust')?.material?.map
 const root=node(outside,'Ares operations'),k=kit()
 const update=[
  technician(root,height,k,'Power systems',[-2.06,1.71,-.96,-3.74],.6),
  technician(root,height,k,'Field science',[1.57,-1.62,12.54,-.29],1.45),
  drone(root,height,k,0),drone(root,height,k,1),freight(root,height,k),
  streaks(root),vortex(root,height,cam,map)
 ]
 let next=7,last=-1,index=0
 const chatter=['Power team · Checking the generator feed.','Survey · Starting another sampling pass.','Ares · Both inspection drones are airborne.','Field team · Sending the latest readings to the lab.']
 return function updateLiving(){
  root.visible=!g.inside&&!g.survey&&!g.inCave&&!g.preflight
  const t=g.time
  if(t<last){next=7;index=0}
  last=t
  if(!root.visible)return
  for(const render of update)render(t,g)
  if(t<next||g.menu||g.muted||g.exhausted||g.warned||g.caption||g.call||g.until>t||g.quest||g.hidden)return
  const local=hypot(g.x,g.z)<42
  const age=t%145
  let line
  if(g.front>.66)line='Weather desk · Dust front on radar. Watch your visibility.'
  else if((t+68)%111<5&&g.front<.62)line='Ares · Meteor streaks over the northern horizon.'
  else if(local&&age<16)line='Cargo flight · On final approach northwest of Ares.'
  else if(local&&age>=16&&age<42)line='Cargo flight · Touchdown confirmed. Engines off.'
  else if(local)line=chatter[index++%chatter.length]
  if(line){g.note=line;g.until=t+4}
  next=t+32+Math.random()*19
 }
}
