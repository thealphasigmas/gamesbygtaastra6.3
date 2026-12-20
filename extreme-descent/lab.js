// Closed test pad. The sled controls the approach only. Once the bumper or
// side meets a fixture, the standard tyre/contact solver owns the whole car.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const {abs,max,min,round,cos,sin,PI}=Math, rad=PI/180, clamp=T.MathUtils.clamp
const tests=['Frontal','Offset','Side','Rollover','Door strike']
const desc={
 'Door strike':'An upright catches the open front left door. The body clears the post. Compare hinge failure at different speeds.',
 Frontal:'A full-width rigid target. Add yaw to load one front corner first.',
 Offset:'A partial barrier covers 40% of the nose at zero yaw. Watch the front right wheel and steering.',
 Side:'The sled carries the car broadside into a narrow post. At zero yaw it strikes the centre of the right side.',
 Rollover:'A tilt rig releases the car 2.8 m above the pad with 60° of initial roll. Add tilt for a steeper roof strike.'
}
const angleOf=cfg=>clamp(+cfg.labAngle||0,0,30)
const speedOf=cfg=>clamp(+cfg.launch||100,20,300)
const typeOf=cfg=>tests.includes(cfg.labTest)?cfg.labTest:'Frontal'
const zero=()=>0
const up=new T.Vector3(0,1,0)
const rollAxis=new T.Vector3(0,0,1)
const firstPart={fl:'Front left door',fr:'Front right door',rl:'Rear left door',rr:'Rear right door',hood:'Bonnet',boot:'Boot'}
const pad={index:0,name:'Impact pad',grip:1}

export function world(layer,cfg,spec){
 const test=typeOf(cfg), speed=speedOf(cfg), door=test==='Door strike', angle=door?0:angleOf(cfg)
 const roll=test==='Rollover',side=test==='Side',offset=test==='Offset'
 // Constant time on the rail keeps launch and replay usable at all speeds.
 const yaw=(side?90-angle:angle)*rad
 const approach=speed/3.6
 const target=cfg.target=roll?5+approach*.49:6+approach*1.62+spec.width*.484*sin(yaw)+spec.length*.493*cos(yaw)
 const w=door?.32:side?1.1:offset?4.8:11.5
 const x=door?-spec.width*.5-.51:side?spec.width*.484*cos(yaw):offset?w/2+spec.width*.1*cos(yaw)-spec.length*.493*sin(yaw):0
 const wall=roll?null:{x,y:-.05,z:-target,w,h:door?2.0:side?3.9:2.5,d:2,kind:'concrete'}
 const lab={test,speed,angle,target,wall,yaw,roll,time:0,contact:null,released:false}
 const out={lab,length:660,width:16,height:zero,smoothHeight:zero,ground:zero,center:zero,grip:1,sector:()=>pad,events:[],obstacles:[],obstacleBins:[],update(){}}
 if(wall){
  out.obstacles.push(wall)
  for(let i=Math.floor((target-12)/10);i<=Math.floor((target+12)/10);i++)out.obstacleBins[i]=[wall]
  lab.bounds=new T.Box3(new T.Vector3(x-w/2-.23,-1,-target-1.24),new T.Vector3(x+w/2+.23,wall.h+.22,-target+1.24))
 }
 // Catch walls keep glancing impacts and post-test driving on the pad.
 // The nearest contact remains the measured fixture, followed by any rebound.
 const stops=lab.stops=[]
 for(const k of [-1,1]){
  stops.push({x:k*27,y:-.05,z:-270,w:.45,h:2.1,d:760,kind:'concrete'})
  stops.push({x:0,y:-.05,z:-270+k*380,w:54,h:2.1,d:.45,kind:'concrete'})
 }
 for(const o of stops){
  out.obstacles.push(o)
  for(let b=Math.floor((-o.z-o.d/2-9)/10);b<=Math.floor((-o.z+o.d/2+9)/10);b++)(out.obstacleBins[b]??=[]).push(o)
 }
 if(layer)buildPad(layer,out)
 return out
}
export function launch(p){
 const a=p.world.lab
 p.reset(5)
 a.time=0;a.contact=null;a.released=false;a.peak=0;a.report=null;a.speedBefore=0
 p.lastContact=null
 p.velocity.set(0,0,-a.speed/3.6)
 if(a.roll){
  p.position.y=2.8
  p.quaternion.setFromAxisAngle(rollAxis,(60+a.angle)*rad)
  p.omega.set(0,0,2.15)
  p.grounded=false
 }else p.quaternion.setFromAxisAngle(up,a.yaw)
 p.wheelSpeed.fill(a.speed*cos(a.roll?0:a.yaw)/3.6)
}
export function before(p,input){
 const a=p.world.lab
 if(a.released)return
 a.time+=1/120
 input.throttle=input.brake=input.steer=input.handbrake=input.shift=0
 p.throttle=0;p.stopping=false
 if(!a.contact&&!a.roll){
  // A low-friction dolly keeps side and offset runs locked to the same
  // measured vector up to first contact. Never add energy after a hit.
  p.position.x=0
  p.velocity.set(0,0,-a.speed/3.6)
  p.quaternion.setFromAxisAngle(up,a.yaw)
  p.omega.set(0,0,0)
 }
 a.speedBefore=p.velocity.length()*3.6
}
export function hit(p,v,x,y,z){
 const a=p.world.lab
 if(a.released||v<2&&a.test!=='Door strike')return
 if(!a.roll&&abs(-p.position.z-a.target)>6)return
 const c=p.lastContact
 if(!a.contact)a.contact={time:a.time,speed:a.test!=='Door strike'&&Number.isFinite(c?.speed)?3.6*c.speed:a.speedBefore,normal:v*3.6,x,y,z}
 a.peak=max(a.peak,v*3.6)
}
export function done(p){
 const a=p.world.lab
 if(a.released)return false
 // Always leave footage after the contact to inspect rebounds and fragments.
 if(a.contact?a.time-a.contact.time<(a.roll?3.1:1.85):a.time<5)return false
 a.released=true
 return true
}

function mapTexture(width,height,draw){
 const canvas=document.createElement('canvas')
 canvas.width=width;canvas.height=height
 draw(canvas.getContext('2d'),width,height)
 const t=new T.CanvasTexture(canvas)
 t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 return t
}
function buildPad(layer,world){
 const {wall,target,test}=world.lab
 const ground=mapTexture(512,512,(ctx,w,h)=>{
  ctx.fillStyle='#717980';ctx.fillRect(0,0,w,h)
  let seed=111
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let i=0;i<33000;i++){
   ctx.fillStyle=rand()>.5?'#c5c7bb35':'#0309122a'
   ctx.fillRect(rand()*w,rand()*h,1.4,1.4)
  }
  for(let i=0;i<8;i++){
   ctx.fillStyle='#161a2116';ctx.fillRect(i*64,0,1.4,h);ctx.fillRect(0,i*64,w,1.4)
  }
  ctx.fillStyle='#161a2166';ctx.fillRect(0,0,1.8,h);ctx.fillRect(0,0,w,1.8)
 })
 ground.wrapS=ground.wrapT=T.RepeatWrapping;ground.repeat.set(130,130)
 const floor=new T.Mesh(new T.PlaneGeometry(1040,1040),new T.MeshStandardMaterial({map:ground,roughness:.86}))
 floor.rotation.x=-PI/2;floor.position.z=-280;floor.receiveShadow=true;layer.add(floor)
 world.roadSurface=floor
 // Baked vertex colours batch all the floor markings and modular buildings.
 const groups=[[],[]]
 function box(x,y,z,w,h,d,color,vertical=false,angle=0){
  const g=new T.BoxGeometry(w,h,d)
  if(angle)g.rotateZ(angle)
  g.translate(x,y,z)
  const c=new T.Color(color),rgb=[]
  for(let i=0;i<g.attributes.position.count;i++)rgb.push(c.r,c.g,c.b)
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  groups[+vertical].push(g)
 }
 const white=0xe9ece3, amber=0xffb324,dark=0x202c37
 const stripe=(x,s,w,d,color)=>box(x,.008,-s,w,.009,d,color)
 const end=Math.ceil(target+76)
 for(const o of world.lab.stops){
  box(o.x,o.y+o.h/2,o.z,o.w,o.h,o.d,0x84959f,true)
  box(o.x,1.92,o.z,o.w+.04,.14,o.d+.04,amber,true)
 }
 for(const k of [-1,1]){
  stripe(k*3.3,(end-12)/2,.1,end+12,white)
  stripe(k*3.55,(end-12)/2,.025,end+12,white)
  stripe(k*8,(end-12)/2,.12,end+12,amber)
  for(let j=-40;j<target+12;j++){
   const s=target-j
   stripe(k*3.02,s,j%5===0?.55:.21,.065,j%5===0?amber:white)
   if(j%4===0)stripe(k*1.55,s,.08,1.65,white)
  }
  for(let j=-6;j<=25;j++){
   const s=target+j*7
   if(j%3===0){
    box(k*28,4,-s,.17,8,.17,dark,true)
    box(k*27.82,8,-s,.46,.82,2.5,dark,true)
    box(k*27.55,8,-s,.09,.68,2.28,white,true)
   }
   box(k*27,.56,-s,.48,1.12,6.98,0xa6afb3,true)
   box(k*27,1.04,-s,.49,.11,6.98,j%2?white:amber,true)
   box(k*27,1.65,-s,.075,3.3,.075,dark,true)
   box(k*27,3.28,-s,.075,.075,7,dark,true)
  }
  // Viewing gallery and service bays sit well outside the measured corridor.
  for(let i=-4;i<12;i++){
   const s=target+i*11,H=i%4===0?9:8
   box(k*38,H/2,-s,14,H,11,i%2?0xa8b3bc:0x909ba4,true)
   box(k*30.89,5.8,-s,.22,2.1,10.98,0x253e51,true)
   box(k*30.9,2.23,-s,.23,4.46,7.2,dark,true)
   box(k*30.88,4.52,-s,.26,.19,11,amber,true)
   for(let j=-4;j<=4;j+=2)box(k*30.71,5.8,-s+j,.13,2.2,.08,0x58646e,true)
  }
 }
 stripe(0,target-1,15.9,.235,amber)
 for(let k=-6;k<=6;k++)stripe(k*.68,target+6,.54,.1,white)
 if(wall){
  const {x,z,w,h,d}=wall
  box(x,h/2-.05,z,w,h,d,0x515b63,true)
  for(const side of [-1,1]){
   const Z=z+side*1.012
   box(x,h*.5,Z,w,h*.85,.022,dark,true)
   const n=max(3,round(w/.33)),u=w/n
   for(let i=0;i<n;i++)for(let row=0;row<2;row++)
    box(x-w/2+(i+.5)*u,row?h*.80:h*.18,Z+side*.022,u*.57,u*.92,.027,(i+row)%2?amber:dark,true)
   for(const k of [-1,1])box(x+k*(w/2-.045) ,h*.5,Z,.038,h*.82,.044,white,true)
  }
  const face=mapTexture(1024,256,(ctx,W,H)=>{
   ctx.fillStyle='#111b25';ctx.fillRect(0,0,W,H)
   ctx.fillStyle='#ffffff';ctx.textAlign='center';ctx.font='900 171px Arial'
   ctx.fillText(test.toUpperCase(),512,186,880)
   for(const X of [64,960]){
    ctx.fillStyle='#ffd047';ctx.fillRect(X-32,96,64,64)
    ctx.fillStyle='#0a1119';ctx.fillRect(X-32,96,32,32);ctx.fillRect(X,128,32,32)
   }
  })
  const width=min(3.8,w*.95)
  const sign=new T.Mesh(new T.PlaneGeometry(width,width/4),new T.MeshBasicMaterial({map:face}))
  sign.position.set(x,h*.49,z+1.046);layer.add(sign)
  // A visible calibration stripe continues down the outer faces.
  for(const k of [-1,1])box(x+k*w*.5,h*.53,z,.037,.38,2,amber,true)
 }
 for(const [i,list] of groups.entries()){
  const mesh=new T.Mesh(mergeGeometries(list),new T.MeshStandardMaterial({vertexColors:true,roughness:i?.62:.85}))
  mesh.castShadow=!!i;mesh.receiveShadow=true;layer.add(mesh)
  for(const g of list)g.dispose()
 }
}

// One selectable run and its predecessor. Reading only typed, bounded fields
// keeps local test history separate from road times and garage settings.
const key='sigmas-lab-v5'
function previous(){
 try{
  const r=JSON.parse(localStorage.getItem(key))
  if(r&&tests.includes(r.test)&&typeof r.name==='string'&&/^[\w .®+()–-]{1,65}$/.test(r.name)&&Number.isFinite(r.speed+r.angle)&&Object.values(r.parts).every(Number.isFinite))return r
 }catch{}
 return null
}
const brief=r=>r.name+' · '+r.test+' · '+r.angle+'° · '+round(r.speed)+' km/h'
export function setup(cfg,cars){
 const current=typeOf(cfg),prior=previous()
 const opts=tests.map(name=>'<option '+(name===current?'selected':'')+'>'+name+'</option>').join('')
 const list=cars.map((c,i)=>'<option value="'+i+'" '+(+cfg.car===i?'selected':'')+'>'+c.name+'</option>').join('')
 const range=(name,key,value,lo,hi,step)=>'<label class="row">'+name+' <output>'+value+'</output><input type="range" data-setting="'+key+'" min="'+lo+'" max="'+hi+'" step="'+step+'" value="'+value+'"></label>'
 return '<label class="row">Vehicle<select style="width:70%" data-setting="car">'+list+'</select></label>'+
 '<label class="row">Test<select style="width:70%" data-setting="labTest">'+opts+'</select></label>'+
 range('Speed (km/h)','launch',speedOf(cfg),20,300,5)+
 (current==='Door strike'?'':range(current==='Rollover'?'Extra tilt (°)':'Yaw offset (°)','labAngle',angleOf(cfg),0,30,1))+
 '<p class="muted">'+desc[current]+'</p>'+
 '<button class="action" data-go="drive" style="margin:4px 0 12px">Launch test　→</button>'+
 '<div class="muted">The test rig controls the approach. Press C to change view and Ctrl R to repeat.</div>'+
 (prior?'<h3>Last test</h3><p class="muted">'+brief(prior)+'</p>':'')+
 '<p class="muted">Simulation for comparison only. No real-world safety rating.</p>'
}
function location(c,spec){
 if(!c)return 'No impact recorded'
 const side=abs(c.x)<spec.width*.15?'centre':c.x<0?'left':'right'
 return (c.y>spec.height*.78?'Roof':c.z<-spec.length*.2?'Front':c.z>spec.length*.2?'Rear':'Cabin')+' '+side
}
export function result(sim,dmg,car){
 const a=sim.world.lab
 if(a.report)return a.report
 const c=a.contact,prior=previous()
 const parts={}
 const add=(name,val)=>{if(Number.isFinite(val))parts[name]=round(clamp(val,0,1)*100)}
 for(const k of ['body','engine','radiator','gearbox','steering','brakes'])add(k[0].toUpperCase()+k.slice(1),dmg[k])
 for(const [k,v] of Object.entries(dmg.zones||{}))add(k[0].toUpperCase()+k.slice(1),v)
 dmg.wheels.forEach((d,i)=>add(['FL','FR','RL','RR'][i]+' wheel',d))
 const lost=[]
 for(const [id,h] of Object.entries(car.hinges||{})){
  add(firstPart[id]||id,h.broken?1:h.stress||0)
  if(h.broken)lost.push(firstPart[id]||id)
 }
 for(const m of dmg.mounts||[]){
  if(!m.part.visible)lost.push(m.part.name)
  add(m.part.name,m.wear)
 }
 for(let i=0;i<car.wheels.length;i++)if(!car.wheels[i].visible)lost.push(['FL','FR','RL','RR'][i]+' wheel')
 const effects=[]
 if(dmg.engine>.96)effects.push('engine stalled')
 else if(dmg.engine>.1)effects.push('power loss')
 if(dmg.steering>.12)effects.push('steering range reduced')
 if(abs(dmg.wheels[0]-dmg.wheels[1])>.21||abs(dmg.rackBias||0)>.4)effects.push('steering pull')
 if(dmg.brakes>.12)effects.push('weaker brakes')
 const rec={parts,name:sim.spec.name,test:a.test,speed:c?.speed??0,angle:a.angle}
 if(c)try{localStorage.setItem(key,JSON.stringify(rec))}catch{}
 const rows=Object.entries(parts).sort((a,b)=>b[1]-a[1]).map(([label,pct])=>{
  const last=prior?.parts?.[label],diff=Number.isFinite(last)?pct-last:null
  const color=pct>=65?'#ff794a':pct>=20?'#ffc154':'#63dbd2'
  return '<div style="display:grid;grid-template-columns:1.6fr 1fr 44px 42px;align-items:center;font-size:14px;border-bottom:1px solid #ffffff22;padding:5px 0"><span>'+label+'</span><div style="background:#ffffff24;height:5px"><div style="width:'+pct+'%;height:100%;background:'+color+'"></div></div><span style="text-align:right">'+pct+'%</span><span style="text-align:right;color:#aabdc7">'+(diff===null?'–':(diff>0?'+':'')+diff)+'</span></div>'
 }).join('')
 a.report='<div class="muted">'+sim.spec.name+' · '+a.test+' · '+a.angle+'°</div>'+
 '<h3 style="margin:8px 0">'+(c?round(c.speed)+' km/h　·　':'')+location(c,sim.spec)+'</h3>'+
 '<div class="muted">Set '+a.speed+' km/h'+(c?' · Closing speed '+round(c.normal)+' km/h':'')+'</div>'+
 '<button class="action" data-go="replay" style="margin:12px 0">Slow replay　↗</button>'+
 '<div class="zones"><button data-go="retry">Repeat test</button><button data-go="lab">Change test</button><button data-go="close">Inspect / drive</button><button data-go="home">Main menu</button></div>'+
 (effects.length?'<p class="muted">Handling • '+effects.join(', ')+'</p>':'')+
 (lost.length?'<p class="muted">Detached • '+lost.join(', ')+'</p>':'')+
 (prior?'<p class="muted">Compared with '+brief(prior)+'. Changes in percentage points.</p>':'<p class="muted">Repeat with another setup to compare damage.</p>')+
 '<div class="muted" style="margin-top:12px;display:flex;justify-content:space-between"><span>Simulated damage</span><span>Now　Δ</span></div>'+rows+
 '<p class="muted">F repairs the vehicle. Damage estimates are for gameplay only.</p>'
 return a.report
}

// Keep a clear line of sight from the shot to the car. Near a wall we can
// move the camera onto the same unobstructed side as the car centre.
const segment=new T.Line3(),ray=new T.Ray(),intercept=new T.Vector3(),pivot=new T.Vector3()
export function camera(world,p,view,pos,aim,cam,yaw=0,pitch=0,zoom=1,showroom=false){
 const a=world.lab,box=a.bounds
 pivot.copy(p.position);pivot.y=max(.45,pivot.y+.76)
 if(!showroom&&[0,1,2,7,8,11].includes(view)){
  const d=({0:7.7,1:6.2,2:11.5,7:10,8:12,11:8})[view]*zoom
  const theta=(a.test==="Door strike"&&(view===0||view===11)?(view===11?-1.13+.38*sin((p.t??a.time)*1.4):-.75):({0:.49,1:-.85,2:.2,7:-1.36,8:0,11:1.20+sin((p.t??a.time)*.92)*.8})[view])+yaw
  pos.copy(pivot)
  pos.x+=sin(theta)*d
  pos.y+=max(.78,(view===8?15:view===2?4.7:view===7?1.1:2.15)+pitch*d)
  pos.z+=cos(theta)*d
  aim.copy(pivot)
  if(view===0||view===2)aim.z-=clamp(-p.velocity.z*.022,0,2.4)
  cam.up.set(0,1,0)
  cam.fov=view===7?43:view===8?45:55
 }
 pos.y=max(.24,pos.y)
 // Do not put the camera inside the observation gallery, even if a glancing
 // impact has carried the vehicle right to the edge of the test pad.
 if(abs(pos.x)>26.45||pos.z>109.4||pos.z< -649.4){
  pos.x=clamp(pos.x,-26.45,26.45)
  pos.z=clamp(pos.z,-649.4,109.4)
  if(pos.distanceToSquared(pivot)<14){
   pos.y=max(pos.y,pivot.y+5)
   aim.copy(pivot);cam.up.set(0,1,0)
  }
 }
 if(!box)return
 segment.set(pivot,pos)
 ray.origin.copy(pivot);ray.direction.subVectors(pos,pivot).normalize()
 if(!box.containsPoint(pos)&&(!ray.intersectBox(box,intercept)||intercept.distanceToSquared(pivot)>segment.distanceSq()))return
 const lo=box.min,hi=box.max
 if(pivot.z>hi.z)pos.z=hi.z+.95
 else if(pivot.z<lo.z)pos.z=lo.z-.95
 else if(pivot.x<lo.x)pos.x=lo.x-.95
 else if(pivot.x>hi.x)pos.x=hi.x+.95
 else pos.y=hi.y+3.45
 if(pos.distanceToSquared(pivot)<14||view>=3&&view<=6){
  pos.x+=pos.x>pivot.x?4.8:-4.8
  pos.y+=1.8
  if(pivot.z>hi.z)pos.z=max(pos.z,pivot.z+1.6)
  if(pivot.z<lo.z)pos.z=min(pos.z,pivot.z-1.6)
  aim.copy(pivot);cam.up.set(0,1,0)
 }
}
