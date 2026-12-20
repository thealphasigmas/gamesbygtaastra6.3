// Rescue uses the same grade, tyres, metal impacts and replay clock as Konkan.
// The green convoy lane has a fixed radio-clearance delay. Amber service
// lanes avoid it at the cost of crossing a rock chute or a rough timber deck.
import * as T from 'three'
import {makeWorld} from './world.js'
const {min,max,round,abs,floor,sin,PI}=Math
const loads={
 'Medicines':{time:190,sensitivity:.9},
 'Blood packs':{time:165,sensitivity:1.3},
 'Surgical kit':{time:145,sensitivity:1.6}
}
const name=c=>Object.hasOwn(loads,c.cargo)?c.cargo:'Medicines'
const delay=8
const dir=k=>k<0?'Left':'Right'
const stamp=t=>floor(max(0,t)/60)+':'+String(floor(max(0,t))%60).padStart(2,'0')
export function setup(cfg,cars){
 const cargo=name(cfg),vehicle=cars.map((c,i)=>'<option value="'+i+'" '+(+cfg.car===i?'selected':'')+'>'+c.name+'</option>').join('')
 return '<div class="muted">KONKAN GHAT　 /　 2.9 KM</div><p>Reach the hill clinic before the deadline with your shipment intact. Hard landings, impacts and rollovers damage cargo.</p>'+
 '<label class="row">Vehicle<select data-setting="car" style="width:70%">'+vehicle+'</select></label>'+
 '<label class="row">Cargo<select style="width:70%" data-setting="cargo">'+Object.entries(loads).map(([c,d])=>'<option value="'+c+'" '+(c===cargo?'selected':'')+'>'+c+' · '+stamp(d.time)+'</option>').join('')+'</select></label>'+
 '<p><b style="color:#72edd1">Green</b> · Convoy clearance costs '+delay+' seconds.<br><b style="color:#ffab47">Amber</b> · Take the express lane. Dodge falling rocks or cross the wooden deck below 65 km/h.</p>'+
 '<button class="action" data-go="drive">Dispatch　→</button><div class="muted">Repair and recovery each cost 5 seconds. Neither restores cargo. Ctrl R restarts.</div>'
}
function obstacle(w,o){
 w.obstacles.push(o)
 const s=-o.z
 for(let j=floor((s-11)/10);j<=floor((s+11)/10);j++)(w.obstacleBins[j]??=[]).push(o)
}
const deckStart=1120,deckEnd=1180
function deckHeight(s){
 if(s<=deckStart||s>=deckEnd)return 0
 const u=s-deckStart
 return sin(u*PI/60)**2*(.54+.041*sin(u*PI*.5)+.013*sin(u*PI))
}
function boardTitle(f,side){
 return f.side!==side?'CONVOY   +8 s':f.bridge?'TIMBER   65 km/h':'ROCKFALL'
}
export function world(layer,cfg,lite=false){
 const w=makeWorld(layer,3,lite,cfg.quality)
 const cargo=name(cfg),parts=[330,1100,2060].map((s,i)=>({s,side:i===1?1:-1,bridge:i===1}))
 const r=w.rescue={cargo,...loads[cargo],parts,lights:[],lite:(...args)=>paintLite(w,...args),car:cfg.car}
 r.key='descent6/rescue/'+[cfg.car,cargo,cfg.weather,cfg.assist].join('/')
 for(const f of parts){
  for(let d=0;d<=100;d+=2){
   const s=f.s+d
   obstacle(w,{kind:'concrete',x:w.center(s),z:-s,y:w.height(s)-.26,w:.65,h:1.27,d:2.05})
  }
  if(!f.bridge){
   const s=f.s+62
   f.rock={kind:'concrete',x:w.center(s)-4,y:w.height(s),z:-s,w:2.47,d:2.45,h:2.4,broken:true}
   obstacle(w,f.rock)
  }
  w.events.push({kind:'obstacle',s:f.s,name:dir(f.side)+' express',gap:-4*f.side,radius:3.31})
 }
 const base=w.ground,patch=w.surface,branch=w.branchAt
 const deck=(x,s)=>s>deckStart&&s<deckEnd&&x>w.center(s)&&x<w.center(s)+7.6
 w.branchAt=(x,s)=>deck(x,s)||branch?.(x,s)
 w.ground=(x,s)=>base(x,s)+(deck(x,s)?deckHeight(s):0)
 const boards={road:true,grip:.68,resistance:.022}
 w.surface=(x,s)=>deck(x,s)?boards:patch?.(x,s)
 if(!lite)build(layer,w)
 return w
}
// The chute stays clear for over three seconds between falls. Rock in-flight
// height and the 120 Hz contact proxy come from the same deterministic phase.
function rockPose(f,t){
 const phase=(t+(f.s===330?1.6:4.1))%6.4
 const x=phase<1.2?-7.2+3.1*phase:-3.48+max(0,phase-2.2)*2.95
 const high=phase<1.2?12*(1-(phase/1.2)**2):.66*abs(sin((phase-1.2)*6))*max(0,2.2-phase)
 return {x,high,visible:phase<2.88,warning:phase<2.88||phase>5.68}
}
function rocks(w,t){
 for(const f of w.rescue.parts)if(f.rock){
  const o=f.rock,q=rockPose(f,t)
  o.broken=!q.visible;o.x=w.center(-o.z)+q.x;o.y=w.height(-o.z)+q.high
 }
}
export function reset(p,restart){
 const w=p.world,r=w.rescue
 if(restart){
  Object.assign(r,{life:100,penalty:0,elapsed:0,distance:0,express:0,ended:'',lastHit:-1,warning:'',report:null,reason:'',pending:''})
  for(const f of r.parts)Object.assign(f,{passed:false,shook:false})
 }else r.penalty+=5
 rocks(w,r.elapsed)
}
export function safe(p){
 const s=T.MathUtils.clamp(-p.position.z-4,6,p.world.length-15)
 for(const f of p.world.rescue.parts)if(s>f.s-28&&s<f.s+112)return f.s-63
 return s
}
function lose(r,n,reason){
 if(n<=0)return
 r.life=max(0,r.life-n)
 r.pending=reason+' · Cargo '+round(r.life)+'%'
}
export function hit(p,v,x,y,z){
 const r=p.world.rescue
 if(r.ended||r.elapsed-r.lastHit<.23||v<3.8)return
 // The parcel is restrained behind the rear seat. Rear and roof hits transfer
 // more of the normal closing impulse through the parcel's supports.
 r.lastHit=r.elapsed
 const area=z>.16*p.spec.length||y>.71*p.spec.height?1.29:1
 lose(r,(v-3.4)*1.9*area*r.sensitivity,'Impact')
}
export function tick(p,t,toast=()=>{}){
 const w=p.world,r=w.rescue
 if(r.ended)return true
 r.elapsed=t
 const s=-p.position.z,x=p.position.x-w.center(s),v=p.velocity.length()*3.6
 r.distance=s;r.warning=''
 rocks(w,t)
 if(p.quaternion.x**2+p.quaternion.z**2>.56)r.life=max(0,r.life-.11*r.sensitivity)
 for(const f of r.parts){
  const u=s-f.s
  if(u< -235||u>112)continue
  const fast=x*f.side>0
  if(u<0){
   r.warning=round(-u)+' m · '+dir(f.side)+' '+(f.bridge?'deck 65':'rockfall')+' / '+dir(-f.side)+' +8 s'
  }else if(fast&&f.bridge){
   r.warning='Timber · keep below 65 km/h'
   if(u>20&&u<80&&v>65){
    r.life=max(0,r.life-min(60,(v-65)*.48)*r.sensitivity/120)
    if(!f.shook){r.pending='Rough deck · slow down';f.shook=true}
   }
  }else if(fast&&u<74){
   const danger=rockPose(f,t).warning
   r.warning=danger?'Rockfall · '+round(max(0,62-u))+' m':'Chute clear · '+round(max(0,62-u))+' m'
  }else r.warning=fast?'Express lane':'Convoy lane · clearance +8 s'
  if(u>=93&&!f.passed){
   f.passed=true
   if(fast)r.express++
   else r.penalty+=delay
   toast(fast?'Express lane clear':'Convoy clearance · +8 s')
  }
 }
 if(s>w.length-300)r.warning='Hill clinic · '+max(0,round(w.length-s))+' m'
 if(r.pending){toast(r.pending);r.pending=''}
 if(!r.life)r.ended='Cargo lost'
 else if(t+r.penalty>=r.time)r.ended='Time expired'
 else if(s>=w.length)r.ended='Delivered'
 return !!r.ended
}
export function hud(w){
 const r=w.rescue
 return {title:'Rescue / '+r.cargo,detail:stamp(r.time-r.elapsed-r.penalty)+' left　·　Cargo '+Math.ceil(r.life)+'%　·　'+max(0,round(w.length-r.distance))+' m',warning:r.warning}
}
export function result(w){
 const r=w.rescue
 if(r.report)return r.report
 const time=r.elapsed+r.penalty,ok=r.ended==='Delivered'
 const score=ok?round(r.life*10+max(0,r.time-time)*8):0
 let best=score
 try{
  best=max(score,+localStorage.getItem(r.key)||0)
  if(ok)localStorage.setItem(r.key,String(best))
 }catch{}
 r.report='<h3>'+r.ended+' · '+r.cargo+'</h3><div class="splitCard"><small>Mountain rescue</small><strong>'+score+' pts</strong>Personal best '+best+' pts</div>'+
 '<p>Cargo '+round(r.life)+'% · Express lanes '+r.express+'/3<br>Drive '+r.elapsed.toFixed(1)+' s + '+r.penalty+' s delays<br>Total '+time.toFixed(1)+' s / '+r.time+' s</p>'+
 '<button class="item" data-go="rescue">Change shipment<span>Vehicle &amp; cargo ›</span></button>'
 return r.report
}
export function draw(w,t){
 const r=w.rescue
 for(const f of r.parts)if(f.mesh){
  const q=rockPose(f,t)
  f.mesh.visible=q.visible
  f.mesh.position.set(w.center(-f.rock.z)+q.x,w.height(-f.rock.z)+q.high+1.15,f.rock.z)
  f.mesh.rotation.set(t*1.91,t*.3,t*1.13)
  f.lamp.color.set(q.warning?0xff3000:0x19ffbb)
 }
 r.drawTime=t
}
function build(layer,w){
 const boxes=[],r=w.rescue
 function box(s,x,y,l,h,d,color,slope=true){
  const m=new T.Object3D()
  m.position.set(w.center(s)+x,w.height(s)+y,-s)
  m.scale.set(l,h,d)
  if(slope){
   m.rotation.x=Math.atan((w.height(s+1)-w.height(s-1))*.5)
   m.rotation.y=-Math.atan((w.center(s+1)-w.center(s-1))*.5)
   m.rotation.order='YXZ'
  }
  m.updateMatrix()
  boxes.push([m.matrix,new T.Color(color)])
 }
 function sign(s,x,text,bg){
  const canvas=document.createElement('canvas')
  canvas.width=512;canvas.height=96
  const c=canvas.getContext('2d')
  c.fillStyle=bg;c.fillRect(0,0,512,96);c.strokeStyle='#fff';c.lineWidth=3;c.strokeRect(6,6,500,84)
  c.fillStyle='white';c.font='bold 56px sans-serif';c.textAlign='center'
  c.fillText(text,256,68,465)
  const tint=new T.CanvasTexture(canvas)
  tint.colorSpace=T.SRGBColorSpace
  const g=new T.Mesh(new T.PlaneGeometry(7.15,1.34),new T.MeshBasicMaterial({map:tint,side:T.DoubleSide}))
  g.position.set(w.center(s)+x,w.height(s)+5.66,-s+.18)
  layer.add(g)
 }
 const steel='#364856'
 function arch(s){
  for(const sign of [-1,1])box(s,sign*7.65,3,.23,6.8,.25,steel,false)
  box(s,0,5.7,15.55,1.56,.25,steel,false)
 }
 for(const f of r.parts){
  arch(f.s-33)
  for(const side of [-1,1])sign(f.s-33,side*3.84,boardTitle(f,side),side===f.side?'#a64004':'#007159')
  for(let j=0;j<=100;j+=2){
   const s=f.s+j
   box(s,0,.395,.67,1.16,2.04,j%4?'#242524':'#ffae10')
   box(s,0,1.004,.68,.074,2.04,'#dbdce1')
   if(j%8===0)box(s,0,1.14,.28,.28,.28,'#fa6129')
  }
  for(let j=-80;j<104;j+=4){
   for(const side of [-1,1]){
    const fast=side===f.side
    box(f.s+j,side*(j<0?1.35:1.04),.045,.15,.03,3.87,fast?'#ff8a21':'#53efbc')
    if(j>=0||j%12)continue
    for(const k of [-1,1])for(let i=0;i<5;i++)box(f.s+j-i*.44,side*4+k*(i*.32),.045,.56,.04,.57,fast?'#ff8a21':'#53efbc')
   }
  }
  if(f.bridge){
   for(let j=0;j<120;j++){
    const s=deckStart+.25+j*.5,y=deckHeight(s)
    box(s,4,y-.036,6.73,.13,.48,['#a76e41','#7b522d','#ac7a58'][j%3])
    if(j%4===0)for(const side of [1,7])box(s,side,y+.14,.19,.22,1.97,'#e8b342')
   }
  }else{
   const rock=new T.Mesh(new T.DodecahedronGeometry(1.5,0),new T.MeshStandardMaterial({color:0x644438,flatShading:true,roughness:.94}))
   rock.rotation.x=.47;rock.castShadow=true;layer.add(rock);f.mesh=rock
   f.lamp=new T.MeshBasicMaterial({color:0xff4200})
   for(let j=0;j<3;j++){
    const beacon=new T.Mesh(new T.SphereGeometry(.235,8,6),f.lamp)
    beacon.position.set(w.center(f.s+j*23),w.height(f.s+j*23)+1.52,-f.s-j*23)
    layer.add(beacon)
   }
  }
 }
 const end=w.length-54
 arch(end)
 sign(end,0,'HILL CLINIC','#007872')
 for(let side of [-1,1]){
  const s=end+27
  box(s,side*10.8,1.17,5.8,2.86,10,'#ecede8',false)
  box(s,side*10.8,2.64,6.24,.44,10.4,'#198788',false)
  box(s-5.14,side*10.8,1.3,1.8,.45,.15,'#da3228',false)
  box(s-5.14,side*10.8,1.3,.45,1.8,.15,'#da3228',false)
 }
 const blocks=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.77}),boxes.length)
 for(let j=0;j<boxes.length;j++){blocks.setMatrixAt(j,boxes[j][0]);blocks.setColorAt(j,boxes[j][1])}
 blocks.receiveShadow=true
 layer.add(blocks)
 draw(w,0)
}
function paintLite(w,c,z,prev,q,project,reverse){
 if(!prev)return
 const r=w.rescue
 function strip(x1,x2,y1,y2,color){
  c.fillStyle=color;c.beginPath()
  c.moveTo(prev.x+prev.scale*x1,prev.y-prev.scale*y1)
  c.lineTo(prev.x+prev.scale*x2,prev.y-prev.scale*y1)
  c.lineTo(q.x+q.scale*x2,q.y-q.scale*y2)
  c.lineTo(q.x+q.scale*x1,q.y-q.scale*y2)
  c.fill()
 }
 function sign(at,x,name,color){
  const p=project(at),k=p.scale
  c.fillStyle=color;c.fillRect(p.x+(x-3.7)*k,p.y-6.4*k,7.4*k,1.5*k)
  c.fillStyle='#fff';c.textAlign='center';c.font='bold '+(.87*k)+'px sans-serif'
  c.fillText(name,p.x+x*k,p.y-5.33*k,7*k)
 }
 if(abs(z-(w.length-54))<.6)sign(w.length-54,0,'HILL CLINIC','#00804b')
 for(const f of r.parts){
  const d=z-f.s
  if(d< -82||d>106)continue
  if(d===-34)for(const side of [-1,1])sign(z,side*3.84,boardTitle(f,side),side===f.side?'#a64004':'#007159')
  if(d>0&&d<=100){
   strip(-.33,.33,1,1,z%4?'#ffb030':'#171e25')
   if(f.bridge&&d>=20&&d<=80)strip(.72,7.2,deckHeight(z+reverse*2),deckHeight(z),z%4?'#a8784d':'#8f6234')
   if(f.rock&&d===62){
    const a=rockPose(f,r.drawTime||0)
    if(a.visible){
     c.fillStyle='#634130';c.strokeStyle='#37291e';c.beginPath()
     c.arc(q.x+a.x*q.scale,q.y-(a.high+1.25)*q.scale,1.25*q.scale,0,PI*2)
     c.fill();c.stroke()
    }
   }
  }
  for(const side of [-1,1])strip(side*1.1,side*1.38,0,0,side===f.side?'#ff9a39':'#43efc5')
 }
}
