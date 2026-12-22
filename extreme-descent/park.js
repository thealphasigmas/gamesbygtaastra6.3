// Stunt arena. Distances are metres, speeds SI internally. The route editor
// stores only bounded indices and integers, never user markup or executable data.
import * as T from 'three'
import {sprite} from './sprites.js'
const {min,max,abs,floor,round,PI,sin,cos}=Math, tau=2*PI, turn=new T.Quaternion(), Y=new T.Vector3(0,1,0)
const Zaxis=new T.Vector3(0,0,1)
const clip=(x,a,b)=>min(b,max(a,x)), X=new T.Vector3(1,0,0), up=new T.Vector3()
const length=320, storage='extreme-descent-route-v5'
const roads=['Straight','Downhill','Crest','Rollers','Wet strip']
const features=['Open road','Jump','Sky ramp','Roll wedge','Loop','Split gate','Slalom','Wall','Kicker','Twin ramps','Corkscrew','Wall ride','Bridge gap']
const lane=['Left','Centre','Right']
const tile=(road=0,obj=0,l=1,at=100,size=1)=>({road,obj,l,at,size})
const courses=[
 ['Festival run','1.60 km · chain all five sections',119,[tile(0,4),tile(1,1,2),tile(0,5),tile(0,9),tile(0,3)]],
 ['Long jump','Land a jump of at least 75 m',146,[tile(0,1)]],
 ['Hang time','Stay airborne for 2.4 seconds',130,[tile(0,2)]],
 ['Barrel roll','Rotate 360° from ramp to touchdown',198,[tile(0,3)]],
 ['Clean landing','Finish a 15 m jump on your wheels',94,[tile(0,8)]],
 ['Vertical loop','Stay on the loop for a full turn',132,[tile(0,4)]],
 ['Double loop','Complete both loops in one run',136,[tile(0,4),tile(0,4,2)]],
 ['Precision gates','Clear the chicane without a hit',76,[tile(0,6),tile(0,5,0)]],
 ['Touchdown','Land upright inside the teal box · aim for 31 m',94,[tile(0,8)]],
 ['Monsoon gauntlet','Pass four gates and land a jump',92,[tile(4,6),tile(0,8),tile(3,5),tile(0,9)]],
 ['Triple loop','Link three full rotations',143,[tile(0,4),tile(0,4,2),tile(0,4)]],
 ['Ridge flight','2.24 km · score three clean landings',125,[tile(0,1),tile(1,9),tile(3,0),tile(0,8),tile(0,1),tile(2,0),tile(0,9)]],
 ['Corkscrew','Keep the tyres loaded for a full twist',153,[tile(0,10)]],
 ['Wall ride','Ride the bank to its exit',118,[tile(0,11)]],
 ['Broken bridge','Clear 28 m and land on all four wheels',122,[tile(0,12)]]
]
const valid=(n,lo,hi)=>Number.isInteger(n)&&n>=lo&&n<=hi
function load(){
 try{
  const p=JSON.parse(localStorage.getItem(storage))
  if(!valid(p?.speed,0,200)||!Array.isArray(p.parts)||!valid(p.parts.length,1,10))return
  const parts=[]
  for(const {road,obj,l,at,size} of p.parts){
   if(!valid(road,0,4)||!valid(obj,0,features.length-1)||!valid(l,0,2)||!valid(at,60,180)||!valid(size,0,2))return
   parts.push(tile(road,obj,l,at,size))
  }
  return {speed:p.speed,parts}
 }catch{}
}
let draft,selected=0,message=''
const route=()=>draft??=load()||{speed:118,parts:[tile(0,1),tile(1,5,0),tile(0,4)]}
const btn=(key,label,classes='')=>'<button class="'+classes+'" data-go="parkcmd:'+key+'">'+label+'</button>'
const row=(k,label,text,active=false)=>btn(k,'<div>'+label+'</div><span>'+text+' ›</span>','item'+(active?' chosen':''))
const zones=html=>'<div class="zones">'+html+'</div>'
const bestKey=i=>'sigmas-stunt-'+i
function best(i){try{return +localStorage.getItem(bestKey(i))||0}catch{return 0}}
export function setup(cfg){
 return row('editor','Build Your Own Death Road','Editor',true)+
 '<p class="muted">Pick a challenge to launch. Hold W, follow the coloured chevrons and cross the finish line. Ctrl R retries instantly.</p>'+
 courses.map(([name,desc],i)=>row('play:'+i,name+'<br><span>'+desc+'</span>',best(i)?best(i)+' pts':'Play',i===cfg.challenge)).join('')
}
export function editor(){
 const d=route(),p=d.parts[selected],count=d.parts.length
 let course=d.parts.map(({road,obj,l},i)=>btn('pick:'+i,(i+1)+' · '+roads[road]+'<br>'+features[obj]+(obj?' / '+lane[l] : ''),i===selected?'chosen':'')).join('')
 const choices=(key,list)=>zones(list.map((v,i)=>btn(key+':'+i,v,p[key]===i?'chosen':'')).join(''))
 return '<div class="muted">'+(message||'Pick a section, set its surface and place an obstacle.')+'</div>'+
 zones(btn('test','▶ Test route','chosen')+btn('save','Save locally')+btn('reload','Reload')+btn('park','Stunts'))+
 '<h3>Route · '+(count*length/1000).toFixed(2)+' km</h3>'+
 '<div class="parkList">'+zones(course)+'</div>'+
 zones(btn('add','+ Section')+btn('remove','Remove')+btn('earlier','← Move')+btn('later','Move →'))+
 '<h3>Section '+(selected+1)+' · 320 m</h3>'+choices('road',roads)+choices('obj',features)+
 (p.obj?choices('l',lane)+zones(btn('back','− 20 m')+'<span>'+p.at+' m</span>'+btn('forward','+ 20 m'))+
 choices('size',['Small','Medium','Large']):'')+
 '<h3>Launch · '+d.speed+' km/h</h3>'+zones(btn('slow','− 10')+btn('fast','+ 10')+btn('stop','From rest'))+
 '<p class="muted">Each new section goes after the selected one. Arrows move the whole section. Save writes one route to this browser. Testing keeps unsaved edits for this session.</p>'
}
export function command(a,cfg,toast=()=>{}){
 const [,key,index]=a.split(':'),i=+index,d=route(),p=d.parts[selected]
 message=''
 if(key==='park')return 'park'
 if(key==='play'&&courses[i]){cfg.challenge=i;cfg.mode=7;return 'play'}
 if(key==='test'){cfg.mode=8;return 'play'}
 if(key==='reload'){
  const saved=load()
  if(saved){draft=saved;selected=0;message='Saved route loaded.'}
  else message='No saved route in this browser.'
 }
 if(key==='save'){
  try{localStorage.setItem(storage,JSON.stringify(d));message='Saved locally · '+d.parts.length+' sections.'}
  catch{message='Storage unavailable. You can still test this route.'}
 }
 if(key==='pick'&&d.parts[i])selected=i
 if(key==='add'){
  if(d.parts.length<10)d.parts.splice(++selected,0,tile())
  else message='Limit reached · 10 sections.'
 }
 if(key==='remove'){
  if(d.parts.length>1){d.parts.splice(selected,1);selected=min(selected,d.parts.length-1)}
  else d.parts[0]=tile()
 }
 if(key==='earlier'||key==='later'){
  const target=clip(selected+(key==='earlier'?-1:1),0,d.parts.length-1)
  d.parts.splice(target,0,...d.parts.splice(selected,1));selected=target
 }
 if(key==='back'||key==='forward')p.at=clip(p.at+(key==='back'?-20:20),60,180)
 if(key==='slow'||key==='fast')d.speed=clip(d.speed+(key==='slow'?-10:10),0,200)
 if(key==='stop')d.speed=0
 if(['l','obj','size','road'].includes(key)&&valid(i,0,key==='road'?4:key==='obj'?features.length-1:2))p[key]=i
 return 'editor'
}
const smooth=t=>{t=clip(t,0,1);return t*t*(3-2*t)}
function profile(road,t){
 switch(road){
  case 1:return -19*smooth(t/length)
  case 2:return 7*sin(PI*t/length)**2
  case 3:return .43*sin(PI*t/40)**2
  default:return 0
 }
}
export function world(layer,cfg){
 const custom=cfg.mode===8,id=custom?-1:courses[cfg.challenge]?+cfg.challenge:0
 const [name,goal,speed,parts]=custom?['Death Road','Test your layout',route().speed,route().parts]:courses[id]
 const sections=parts.map(p=>({...p})), total=sections.length*length
 const base=[0]
 for(const p of sections)base.push(base.at(-1)+profile(p.road,length))
 const index=s=>clip(floor(s/length),0,sections.length-1)
 const height=s=>{
  const i=index(s)
  return base[i]+profile(sections[i].road,clip(s-i*length,0,length))
 }
 const sectorList=sections.map((p,i)=>({index:0,name:roads[p.road]+' '+(i+1),grip:p.road===4?.65:1}))
 const w={park:true,custom,id,speed,goal,name,sections,width:26,length:total,height,smoothHeight:height,center:()=>0,sector:s=>sectorList[index(s)],ramps:[],gaps:[],loops:[],props:[],gates:[],events:[],obstacles:[],obstacleBins:[],update(){}}
 function add(o){
  w.obstacles.push(o)
  for(let j=floor((-o.z-o.d*.5-9)/10);j<=floor((-o.z+o.d*.5+9)/10);j++)(w.obstacleBins[j]??=[]).push(o)
 }
 function block(s,x,b,h=1.25){
  if(b<.25)return
  const o={type:'block',kind:'concrete',x,z:-s,y:height(s)-.12,w:b,d:1.1,h:h+.12,broken:false,at:Infinity}
  add(o);w.props.push(o)
 }
 function gate(s,x,radius){
  const l=x-radius,r=x+radius
  block(s,(-13+l)/2,13+l);block(s,(13+r)/2,13-r)
  w.gates.push({s,gap:x,radius})
  w.events.push({s,name:'Gate · '+(x<0?'left':x>0?'right':'centre'),kind:'gate',gap:x,radius})
 }
 function ramp(s,x,b,len,h,roll=false){
  w.ramps.push({s,x,b,len,roll,rise:(u,q)=>h*(u/len)**2*(roll?1+.78*q/b:1)})
 }
 sections.forEach(({obj,l,at,size},i)=>{
  const s=length*i+at,x=(l-1)*6,k=[.8,1,1.16][size]
  if(obj&&obj!==5&&obj!==6)w.events.push({s,kind:obj===7?'wall':'jump',name:features[obj]+' · '+lane[l]+(obj===4?' 110+ km/h':'')})
  switch(obj){
   case 1:ramp(s,x,3.6,31,3.9*k);break
   case 2:ramp(s,x,3.8,33,5.75*k);break
   case 3:ramp(s,x,1.85,19,3.65*k,true);break
   case 4:w.loops.push({s,x,y:height(s),R:16*k,b:3.05,shift:x>0?-6.4:6.4});break
   case 5:gate(s,x,3.5/k);break
   case 6:gate(s-30,x,4.3/k);gate(s+35,x+(l===2?-5:5),4.3/k);gate(s+100,x,4.3/k);break
   case 7:block(s,x,6*k,1.65);break
   case 8:ramp(s,x,3.5,23,1.65*k);break
   case 12:ramp(s,x,4.2,31,2.25*k);w.gaps.push({s,end:s+28*k});break
   case 10:case 11:{
    const axis=obj===10?'twist':'bank'
    w.loops.push({s,x,y:height(s),R:obj===10?7:8,b:3.45,shift:0,axis,run:min(130,length-at-8)})
    break
   }
   case 9:ramp(s,x-3,2.5,27,3.15*k);ramp(s,x+3,1.85,19,2.55*k,true);break
  }
 })
 for(let s=-35;s<total+100;s+=10)for(const sign of [-1,1])add({kind:'guardrail',x:sign*12.96,z:-s,w:.44,d:10.15,y:height(s)-.42,h:1.52})
 w.rampAt=(x,s)=>{
  for(const r of w.ramps)if(s<=r.s&&s>=r.s-r.len&&abs(x-r.x)<=r.b)return r
 }
 w.ground=(x,s)=>{
  const r=w.rampAt(x,s)
  if(w.gaps.some(g=>s>g.s&&s<g.end))return height(s)-22
  return height(s)+(r?r.rise(s-r.s+r.len,x-r.x):0)
 }
 w.events.push({s:total,kind:'finish',name:'Finish'})
 if(layer)build(layer,w)
 return w
}
function fresh(){
 return {score:0,clean:0,loops:0,flips:0,air:0,distance:0,gates:0,seen:new Set(),time:0,prev:0}
}
export function reset(sim,restart=true){
 const w=sim.world
 if(restart||!w.stats)w.stats=fresh()
 else{
  const s=clip(floor(-sim.position.z/length)*length+5,5,w.length-5)
  sim.reset(s)
  w.stats.flight=w.stats.pending=null
 }
 const speed=w.speed/3.6
 sim.velocity.set(0,0,-speed).applyQuaternion(sim.quaternion)
 sim.wheelSpeed.fill(speed)
 sim.gear=clip(sim.redlines.findIndex(v=>v>speed*1.04)+1||sim.spec.gears,1,sim.spec.gears)
 sim.loop=null;w.stats.prev=-sim.position.z
}
const complete=(w,t=w.stats)=>[t.score>=1000,t.distance>=75,t.air>=2.4,t.flips>=1,t.clean>=1,t.loops>=1,t.loops>=2,t.gates===4,t.bullseye,t.gates>=4&&t.clean>=1,t.loops>=3,t.clean>=3,t.loops>=1,t.loops>=1,t.clean>=1&&t.distance>=28][w.id]
// A banked strip with a smooth entry and exit. Contact is released if
// speed cannot provide the normal acceleration required by the top arc.
const bankAngle=(r,a)=>r.axis==='bank'?.66*(1-cos(a)):a-sin(a)
function path(r,a,q,h=0){
 const u=bankAngle(r,a),d=r.run*a/tau
 return [r.x+q*cos(u)+(r.R-h)*sin(u),r.y+q*sin(u)+r.R-(r.R-h)*cos(u)+.024,-r.s-d]
}
function takeLoop(p,input,d,dt,toast){
 const w=p.world,t=w.stats,s=-p.position.z
 if(!p.loop){
  for(const r of w.loops){
   const f=-p.velocity.z
   if(s<r.s||t.prev>=r.s||!p.grounded||abs(p.position.x-r.x)>r.b-p.spec.width*.45)continue
   if(f<12||abs(p.velocity.x)>7){toast('Loop bypass · approach straight at 110+ km/h');break}
   p.loop={...r,a:0,speed:f,lateral:p.velocity.x,offset:p.position.x-r.x}
   break
  }
 }
 const r=p.loop
 if(!r)return false
 // A circular contact constraint acts only while the tyres have load.
 // Tangential work comes from gravity, engine, drag, braking and rolling losses.
 const g=input.gravity??9.81,v=r.speed,R=r.R
 if(r.axis){
  const u=bankAngle(r,r.a),factor=tau/r.run
  const slope=(r.axis==='bank'?.66*sin(r.a):1-cos(r.a))*factor*R
  const len=Math.hypot(1,slope),along=v/len,angular=along*slope/R
  const load=R*angular*angular+g*cos(u)
  const gas=(input.throttle||0)*min(5,p.spec.hp*635/(max(10,v)*p.spec.mass))*(1-d.engine)
  const brake=(input.brake||input.handbrake?10:0)*(1-.8*d.brakes)*(1-p.fade)
  r.speed+=dt*(gas-brake-g*sin(u)*slope/len-.012*max(0,load)-.61*p.spec.drag*v*v/p.spec.mass)
  r.a=min(tau,r.a+factor*along*dt)
  r.lateral+=dt*((input.steer||0)*7-r.lateral*2.5)
  r.offset+=dt*r.lateral
  p.position.set(...path(r,r.a,r.offset))
  p.position.y+=p.world.height(-p.position.z)-r.y
  p.velocity.set((slope*along+r.lateral)*cos(u),(slope*along+r.lateral)*sin(u),-along)
  p.quaternion.setFromAxisAngle(Zaxis,u).multiply(turn.setFromAxisAngle(Y,-Math.atan(slope)))
  p.omega.set(0,0,angular);p.suspension.fill(min(.075,max(0,load)*.00085));p.grounded=true;p.gForce=load/g
  if(r.a>=tau){p.loop=null;p.omega.set(0,0,0)
   if(!t.seen.has(r.s)){t.seen.add(r.s);t.loops++;t.score+=950;toast('Clean exit   +950')}
  }else if(load<0||v<4||abs(r.offset)>r.b-p.spec.width*.35){p.loop=null;p.grounded=false;toast('Contact lost · Ctrl R to retry')}
  return true
 }
 const load=max(0,v*v/R+g*cos(r.a))
 const drive=min(5,p.spec.hp*635/(max(10,v)*p.spec.mass))*(input.throttle||0)*(1-d.engine)
 const brake=(input.brake||input.handbrake?10:0)*(1-.8*d.brakes)
 r.speed+=dt*(clip(drive-brake,-load,load)-g*sin(r.a)-.012*load-.61*p.spec.drag*v*v/p.spec.mass)
 r.a=min(tau,r.a+max(0,r.speed)*dt/R)
 r.lateral+=dt*((input.steer||0)*7*(input.grip??1)-r.lateral*2.5)
 r.offset+=r.lateral*dt
 const {a,speed}=r
 // Shift the road sideways through a gentle helix. The lower arcs are
 // separated by a full lane so the exit cannot obstruct the approach.
 const cross=r.shift*(a-sin(a))/tau
 const slope=r.shift*(1-cos(a))/(tau*R)
 p.position.set(r.x+r.offset+cross,r.y+R*(1-cos(a))+.02,-r.s-R*sin(a))
 p.velocity.set(r.lateral+speed*slope,speed*sin(a),-speed*cos(a))
 p.quaternion.setFromAxisAngle(X,a).multiply(turn.setFromAxisAngle(Y,-Math.atan(slope)))
 p.omega.set(speed/R,0,0)
 p.suspension.fill(min(.075,load*.00085))
 p.grounded=true;p.gForce=load/g
 if(a>=tau){
  p.loop=null;p.omega.set(0,0,0)
  if(!t.seen.has(r.s)){
   t.seen.add(r.s);t.loops++;t.score+=900;toast('Loop complete   +900')
  }
 }else if(speed<=.5||speed*speed/R+g*cos(a)<=0||abs(r.offset)>r.b-p.spec.width*.35){
  p.loop=null;p.grounded=false;toast('Lost contact · retry with Ctrl R')
 }
 return true
}
export function step(p,input,dmg,dt,toast=()=>{}){
 const w=p.world,t=w.stats
 t.time+=dt
 const loop=takeLoop(p,input,dmg,dt,toast)
 const s=-p.position.z
 if(!loop){
  for(const g of w.gates)if(s>g.s+3&&t.prev<=g.s+3&&abs(p.position.x-g.gap)<g.radius-p.spec.width/2&&!t.seen.has(g.s)){
   t.seen.add(g.s);t.gates++;t.score+=125;toast('Clean gate   +125')
  }
  if(!p.grounded){
   const a=t.flight??={s,time:t.time,spin:new T.Vector3(0,0,2*Math.atan2(p.quaternion.z*Math.sign(p.quaternion.w||1),abs(p.quaternion.w))),key:floor(s/length),body:dmg.body||0}
   a.spin.addScaledVector(p.omega,dt)
  }else if(t.flight){
   const a=t.flight,distance=max(0,s-a.s),air=t.time-a.time
   t.flight=null
   if(air>.24&&distance>3&&!t.seen.has('jump'+a.key)){
    t.seen.add('jump'+a.key)
    const flips=floor((max(abs(a.spin.x),abs(a.spin.z))+.045)/tau)
    const points=round(distance*4+air*85+flips*650)
    t.distance=max(distance,t.distance);t.air=max(t.air,air);t.flips+=flips;t.score+=points
    t.pending={at:t.time+.36,body:a.body,distance,error:s-131,side:p.position.x}
    toast((flips?flips+' flip · ':'')+distance.toFixed(1)+' m · '+air.toFixed(2)+' s   +'+points)
   }
  }
  if(t.pending&&t.time>=t.pending.at){
   const a=t.pending;t.pending=null
   const stable=p.grounded&&up.set(0,1,0).applyQuaternion(p.quaternion).y>.94&&p.omega.length()<1.5
   if(w.id===8){
    const hit=abs(a.error)<=7&&abs(a.side)<=3
    if(hit&&stable){
     t.bullseye=true
     const bonus=800-round(abs(a.error)*55+abs(a.side)*85)
     t.score+=bonus;toast('On target · '+abs(a.error).toFixed(1)+' m from centre line   +'+bonus)
    }else toast(hit?'Settle on all four wheels':abs(a.side)>3?'Stay centred on the ramp':abs(a.error).toFixed(1)+' m '+(a.error<0?'short':'long'))
   }
   if(stable&&a.distance>=15&&(dmg.body||0)<=a.body+.035){
    t.clean++;t.score+=300;if(w.id!==8)toast('Clean landing   +300')
   }else if(w.id===4)toast(a.distance<15?'Too short · build up speed':'Hard landing · ease off before takeoff')
  }
 }
 t.prev=s
}
export function hud(w){
 const t=w.stats
 return t.score+' pts  /  '+(complete(w)?'Goal met':w.name)
}
export function result(w){
 const t=w.stats,done=complete(w)
 const previous=best(w.id)
 if(!w.custom&&t.score>previous)try{localStorage.setItem(bestKey(w.id),String(t.score))}catch{}
 return '<h3>'+w.name+' · '+t.score+' pts</h3><p>'+(w.custom?'Route complete':(done?'★ Goal met':'Try again')+' · '+w.goal+'<br>Best score '+max(t.score,previous))+'</p><p>Longest jump '+t.distance.toFixed(1)+' m<br>Air time '+t.air.toFixed(2)+' s<br>Flips '+t.flips+' · Clean landings '+t.clean+'<br>Loops '+t.loops+' · Gates '+t.gates+'<br>Time '+t.time.toFixed(2)+' s</p>'+row(w.custom?'editor':'park',w.custom?'Edit road':'Choose stunt','Return',true)
}
export function camera(p,pos,aim,camera,view){
 if(!p.loop||view>=3&&view<=6)return
 const r=p.loop
 camera.up.set(0,1,0)
 if(r.axis&&view!==1){
  pos.copy(p.position);pos.y+=5;pos.z+=11;pos.x+=4
  aim.copy(p.position);aim.y+=1;aim.z-=4;camera.fov=68
  return
 }
 if(view===1){
  camera.up.applyQuaternion(p.quaternion)
  pos.set(0,3,6).applyQuaternion(p.quaternion).add(p.position)
  aim.set(0,1.5,-4).applyQuaternion(p.quaternion).add(p.position)
  return
 }
 const side=view===10?-1:1
 pos.set(r.x+r.shift*.5+side*r.R*2.85,r.y+r.R*1.15,-r.s+r.R*.76)
 aim.set(r.x+r.shift*.5,r.y+r.R,-r.s)
 camera.fov=54
}
// Single indexed surface for the arena tarmac, one coloured structure mesh
// and one instanced batch of barriers, columns, lights and grandstands.
function build(layer,w){
 const pos=[],rgb=[],boxes=[],tint=new T.Color()
 const navy='#17263a',teal='#36f8d6',amber='#ff7218',milk='#f6f1de',steel='#768999'
 const quad=(a,b,c,d,col)=>{
  tint.set(col)
  for(const p of [a,b,c,a,c,d]){pos.push(...p);rgb.push(tint.r,tint.g,tint.b)}
 }
 const box=(x,y,z,b,h,d,col,pitch=0)=>boxes.push([x,y,z,b,h,d,col,pitch])
 if(w.id===8){
  box(0,.022,-131,6,.032,14,'#118275')
  for(const side of [-1,1]){
   box(side*3,.05,-131,.18,.02,14,teal)
   box(0,.05,-131+7*side,6,.02,.25,teal)
  }
  box(0,.05,-131,6,.022,.32,milk)
 }
 const coords=[],uv=[],indices=[],col=[]
 const road=new T.BufferGeometry()
 const noise=new Uint8Array(256*256*4)
 let seed=5001
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let k=0;k<noise.length;k+=4){
  let l=185+rand()*65-16*sin((k/4%256)*PI/16)**12
  noise[k]=noise[k+1]=noise[k+2]=l;noise[k+3]=255
 }
 const map=new T.DataTexture(noise,256,256);map.wrapS=map.wrapT=T.RepeatWrapping
 map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true
 const roadMat=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.82})
 for(let s=-60;s<=w.length+150;s+=2){
  const y=w.height(s),z=-s,i=coords.length/3
  coords.push(-13,y,z,13,y,z);uv.push(0,s/9,1,s/9)
  tint.set(w.sector(s).grip<1?'#344f60':'#525962')
  for(let k=0;k<2;k++)col.push(tint.r,tint.g,tint.b)
  if(w.gaps.some(g=>s>g.s&&s<=g.end)){
   if(w.gaps.some(g=>s===g.s+2))box(0,y-1.5,z+2,26,3,.7,amber)
   continue
  }
  if(i)indices.push(i-2,i-1,i,i,i-1,i+1)
  const y2=w.height(s+2)
  function strip(l,r,c){quad([l,y+.019,z],[r,y+.019,z],[r,y2+.019,z-2],[l,y2+.019,z-2],c)}
  for(const a of [-1,1]){
   strip(a*12.75,a*11.45,s%4?milk:amber)
   strip(a*11,a*11.15,milk)
   if(s%10===0)strip(a*4.2,a*4.32,'#929ca5')
   quad([a*13,y,z],[a*480,y,z],[a*480,y2,z-2],[a*13,y2,z-2],'#817b69')
   if(s%6===0){
    const dy=w.height(s+6)-y
    box(a*13,y+.43+dy*.5,z-3,.42,1.04,Math.hypot(6,dy),s%12?navy:steel,Math.atan(dy/6))
    box(a*13,y+.97+dy*.5,z-3,.44,.08,Math.hypot(6,dy),s%24?teal:milk,Math.atan(dy/6))
   }
   if(s%40===0){
    box(a*18,y+6,z,.22,13,.22,steel)
    box(a*18,y+12,z,.44,1.5,4.5,navy)
    for(let j=-2;j<=2;j++)box(a*17.72,y+12,z+j*.8,.14,1,.68,milk)
    box(a*13.6,y+2,z,.09,4.6,.09,steel)
    quad([a*13.6,y+4.3,z],[a*15.1,y+4.3,z],[a*14.9,y+2.2,z],[a*13.6,y+1.65,z],s%80?teal:amber)
   }
   if(s%20===0){
    // Canted spectator seating with shallow overhanging roofs.
    const x=a*(36+rand()*7)
    if(s%length<230&&s%length>0){
     for(let k=0;k<7;k++){
      box(x+a*k*1.8,y+.64*k,z,2,1.12,19.9,k%3?steel:navy)
      box(x+a*k*1.8,y+.64*k+.7,z,1,.4,19.8,(k+floor(s/60))%3?navy:amber)
     }
     box(x+a*12,y+3.5,z,.55,10,.55,navy)
     box(x+a*7,y+8.35,z,13,.3,19.98,milk)
    }
    const d=140+rand()*80,h=45+rand()*70
    quad([a*80,y,z+45],[a*80,y,z-70],[a*d,y+h*.9,z-15],[a*d,y+h,z],'#655b52')
    quad([a*80,y,z+45],[a*80,y,z-70],[a*d,y+h*.65,z+25],[a*d,y+h*.45,z+38],'#928271')
   }
  }
 }
 road.setIndex(indices)
 for(const [attr,array,n] of [['position',coords,3],['uv',uv,2],['color',col,3]])road.setAttribute(attr,new T.Float32BufferAttribute(array,n))
 road.computeVertexNormals();w.roadSurface=new T.Mesh(road,roadMat);w.roadSurface.receiveShadow=true;layer.add(w.roadSurface)
 for(const r of w.ramps){
  const {s,len,b,x,rise,roll}=r
  const pt=(u,q,v=0)=>[x+q,w.height(s-len+u)+.03+rise(u,q)+v,-s+len-u]
  const bottom=(u,q)=>pt(u,q,-rise(u,q))
  for(let u=0;u<len;u++){
   for(let j=0;j<4;j++){
    const l=(j*.5-1)*b,h=l+b*.5
    quad(pt(u,l),pt(u,h),pt(u+1,h),pt(u+1,l),u%2?navy:'#314054')
   }
   for(const a of [-1,1]){
    const q=b*a,t=q-a*.14
    quad(pt(u,q),pt(u+1,q),bottom(u+1,q),bottom(u,q),u%4<2?amber:navy)
    quad(pt(u,q,.025),pt(u,t,.025),pt(u+1,t,.025),pt(u+1,q,.025),u%4<2?milk:amber)
    if(u%5===1&&u+3<len)quad(pt(u,.8*q,.07),pt(u+1,.8*q,.07),pt(u+3,0,.07),pt(u+2,0,.07),roll?amber:teal)
   }
  }
  quad(pt(len,-b),pt(len,b),bottom(len,b),bottom(len,-b),navy)
 }
 for(const r of w.loops){
  const {x,s,y,R,b,shift}=r
  const point=(j,q,h=0)=>r.axis?path({...r,y:w.height(r.s+r.run*j/120)},j*tau/120,q,h):[x+q+shift*(j/120-sin(j*tau/120)/tau),y+R-(R-h)*cos(j*tau/120)+.028,-s-(R-h)*sin(j*tau/120)]
  for(let j=0;j<120;j++){
   const strip=(q,t,col,h=0)=>quad(point(j,q,h),point(j,t,h),point(j+1,t,h),point(j+1,q,h),col)
   strip(-b,b,j%6?'#293e52':steel)
   if(j%5===0)strip(-.06,.06,milk,.02)
   for(const a of [-1,1]){
    strip(a*b,a*(b-.33),j%6?teal:milk,.03)
    quad(point(j,a*b),point(j+1,a*b),point(j+1,a*b,-.8),point(j,a*b,-.8),j%10?amber:navy)
    if(j%6===2)quad(point(j,0,.06),point(j-2,a*(b-.6),.06),point(j-1,a*(b-.6),.06),point(j+1,0,.06),teal)
   }
  }
  if(r.axis)continue
  for(const a of [-1,1]){
   box(x+shift*(a===1?.9:.1)+a*(b+.4),y+R*.44,-s+a*(R+.92),.85,R*1.22,.95,navy)
   box(x+shift*(a===1?.9:.1)+a*(b+.4),y+R*.44,-s+a*(R+.92),.5,R*1.25,1.05,amber)
  }
 }
 for(const ob of w.props){
  const {x,y,z,w:b,d,h}=ob
  box(x,y+h/2,z,b,h,d,'#aaa797')
  box(x,y+h*.55,z,b,h*.6,d+.05,navy)
  for(let j=-b/2+.15;j<b/2-.5;j+=1.05){
   const pt=(dx,dy)=>[x+j+dx,y+h*dy,z+d*.5+.035]
   quad(pt(0,.28),pt(.29,.28),pt(.58,.82),pt(.29,.82),'#ffbd1c')
  }
 }
 for(let s=0;s<=w.length;s+=length){
  const y=w.height(s)
  for(let j=-13;j<13;j++)for(let k=0;k<2;k++)box(j+.5,y+.017,-s+k,1,.023,1,(k+j)%2?milk:navy)
  for(const a of [-1,1])box(13.45*a,y+4,-s,.7,8,.7,navy)
  box(0,y+8,-s,27.6,1.4,.6,navy)
  box(0,y+7.35,-s,27.6,.12,.75,s===w.length?amber:teal)
  for(let j=-13;j<13;j++)box(j+.5,y+8,-s,1,.85,.68,j%2?navy:milk)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals()
 const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.66})
 const decor=new T.Mesh(g,mat);decor.receiveShadow=true;layer.add(decor)
 const cubes=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.69}),boxes.length)
 const obj=new T.Object3D()
 boxes.forEach(([x,y,z,b,h,d,c,a],i)=>{
  obj.position.set(x,y,z);obj.rotation.x=a;obj.scale.set(b,h,d);obj.updateMatrix()
  cubes.setMatrixAt(i,obj.matrix);cubes.setColorAt(i,tint.set(c))
 })
 cubes.receiveShadow=true;layer.add(cubes)
}
export function drawLite(c,w,projection,p,W,H,id=0){
 if(!w.park)return
 c.save()
 if(w.id===8){
  for(let z=137;z>=124&&z>-p.position.z+1;z--){
   const a=projection(z),b=projection(z+1)
   c.fillStyle=z===131?'#ffffff':z===137||z===124?'#36f8d6':'#118275'
   c.fillRect(a.x-a.scale*3,b.y,6*a.scale,a.y-b.y+1)
  }
 }
 for(const g of w.gaps){
  if(g.s< -p.position.z+1||g.s> -p.position.z+250)continue
  const a=projection(g.s),b=projection(g.end)
  c.fillStyle='#11182b';c.beginPath();c.moveTo(a.x-a.w,a.y);c.lineTo(a.x+a.w,a.y);c.lineTo(b.x+b.w,b.y);c.lineTo(b.x-b.w,b.y);c.fill()
 }
 const r=p.loop
 if(r){
  const R=min(W*.34,H*.35)
  c.fillStyle='#12243a';c.fillRect(0,0,W,H)
  c.translate(W*.5,H*.5)
  c.fillStyle='#203b4f';c.fillRect(-W/2,R,W,H)
  for(const [col,width] of [['#f07828',R*.068],['#384758',R*.048],['#57fadd',R*.014]]){
   c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.arc(0,0,R,0,tau);c.stroke()
  }
  c.fillStyle='white';c.font='bold '+max(18,H*.05)+'px sans-serif';c.textAlign='center'
  const turnAngle=r.axis?bankAngle(r,r.a):r.a
  c.fillText(round(turnAngle*180/PI)+'°',0,0)
  c.rotate(-turnAngle);sprite(c,id,r.axis?0:1,0,R*.978,R*.37)
 }else for(const o of w.loops){
  const s=-p.position.z
  if(o.s<s||o.s>s+335)continue
  const pt=(i,x)=>{
   if(o.axis){
    const [x0,y0,z0]=path(o,i*tau/90,x),q=projection(-z0)
    return [q.x+x0*q.scale,q.y-(y0-o.y)*q.scale]
   }
   const a=i*tau/90,z=o.s+o.R*sin(a),q=projection(z)
   return [q.x+(o.x+x)*q.scale,q.y-(o.y+o.R*(1-cos(a))-w.height(z))*q.scale]
  }
  for(let j=0;j<(o.axis?90:45);j++){
   const xy=[pt(j,-o.b),pt(j,o.b),pt(j+1,o.b),pt(j+1,-o.b)]
   c.fillStyle=j%5?'#1a3345':'#3cfad2';c.beginPath();c.moveTo(...xy[0]);for(let i=1;i<4;i++)c.lineTo(...xy[i])
   c.closePath();c.fill()
  }
 }
 c.restore()
}
