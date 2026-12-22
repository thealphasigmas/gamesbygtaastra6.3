import * as T from 'three'
const {PI,sin,cos,min,max,abs,round,floor,atan,hypot}=Math
const clamp=t=>max(0,min(1,t)),ease=t=>.5-.5*cos(PI*clamp(t))
export const tours=[
 ['Konkan Ghat','Rain forest · tight S-bends',3,6,'#55e2ab',1],
 ['Mega Ramp','Ice · launch & landing',2,8,'#88ceff',.6],
 ['Infinite Stairs','Stepped bends · chutes',1,9,'#ffc46c',.56],
 ['Wild Run','Five biomes · stunt lanes',7,4,'#ef995f',.9],
 ['Himalayan Pass','Snow · black ice',4,6,'#a2e6ff',.98],
 ['Mumbai Expressway','Toll gates · open highway',0,5,'#f89d83',.58],
 ['Rajasthan Desert','Sand · windblown roads',5,6,'#ffcf77',.74],
 ['Monsoon Valley','Rain · flooded corners',3,6,'#73c5ee',.81],
 ['Industrial City','Freight · rail crossings',0,5,'#cdb2ff',.75],
 ['Volcano Escape','Lava · falling rocks',5,6,'#ff6c49',.92],
 ['Mountain Village','Hills · narrow streets',6,7,'#b6df74',.88],
 ['Death Descent','Ravine · steep drops',0,5,'#fc9777',.93],
 ['Ember Canyon','Red cliffs · sweepers',5,6,'#ffc070',.82],
 ['Timber Trail','Pines · loose gravel',6,7,'#98dcb8',.97]]
export const jobs=[
 ['Road tour','Finish each stage. Follow the green side for safety or take the orange lane for bonus credits.'],
 // Keep the remaining activity IDs stable for existing stage saves.
 null,null,null,
 ['Brake failure','Your foot brake fails after the first third. Use Space to slide.'],
 ['Disaster escape','Outrun the approaching debris front.'],
 ['Taxi','Deliver the passenger with comfort remaining. Avoid impacts and hard cornering.'],
 ['Freight','Protect the load. Hard landings and impacts cost cargo.'],
 ['Beat the train','Clear the marked rail crossing before the express arrives.'],
 ['Caravan','Keep the trailer aligned. Wide slides damage the hitch.'],
 ['Endless','Finish a stage to unlock the next random road. '],
 ['Shelter stop','Stop under the marked shelters for 3 seconds at low speed.'],
 ['Duel','Use the same room and track in two browser windows. For two devices, run the LAN edition from the source package.']]
const lengths=[3600,1850,2150,2900,3200,2650,2350,4800]
export function course(id,leg,difficulty=1){
 const [name,desc,map,count,colour,strength]=tours[id],length=lengths[map]
 const sharp=strength*[.82,1,1.12,1.24][difficulty]
 const pts=[[0,0],[48,0]]
 let s=48,x=0,i=0
 while(s<length-200){
  const wave=sin(i*11.37+leg*2.7+id*7.8)
  const period=113+30*wave+leg%3*8+(1-sharp)*80
  s+=period
  x=(i%2?1:-1)*(leg%2?-1:1)*sharp*(24+9*sin(i*5.7+leg+id)+.075*period)
  pts.push([s,x]);i++
 }
 pts.push([length,0])
 function evaluate(s){
  if(s<48||s>=length)return 0
  let k=1;while(pts[k][0]<s)k++
  const [a,v]=pts[k-1],[b,q]=pts[k]
  let r=v+(q-v)*ease((s-a)/(b-a))
  if(map===2)r*=ease((s-1100)/240)+ease((465-s)/260)
  if(map===7)r*=ease((565-s%960)/185)*ease(s%960/162)
  return r
 }
 // A quarter-metre lookup avoids evaluating trigonometric curves for every
 // suspension, panel and obstacle probe. All renderers use the same samples.
 const samples=Float64Array.from({length:length*4+1},(_,i)=>evaluate(i*.25))
 function center(s){
  if(!(s>0&&s<length))return 0
  const f=s*4,i=floor(f)
  return samples[i]+(samples[i+1]-samples[i])*(f-i)
 }
 const bends=[]
 let last=-99
 for(let d=60;d<length-50;d+=5){
  const turn=atan((center(d+32)-center(d))/32)-atan((center(d)-center(d-32))/32)
  if(abs(turn)>.14&&d-last>60){bends.push({s:d,kind:'corner',dir:Math.sign(turn),name:(turn>0?'Right ↗':'Left ↖')+' · '+(abs(turn)>.4?'tight':'bend')});last=d}
 }
 return {id,map,leg,name,count,length,colour,center,bends,desc}
}
export function migrate(cfg){
 if(!jobs[cfg.job])cfg.job=0
 if(cfg.resume7&&!jobs[cfg.resume7.job])cfg.resume7.job=0
}
export function choose(cfg,cars){
 const j=cfg.job||0
 return (j===12?'<label class="row">Room number<input data-setting="room7" maxlength="6" value="'+(cfg.room7||1000)+'"></label>':'')+'<div class="pickbar"><button data-go="contracts">'+jobs[j][0]+'　⌄</button><select aria-label="Tour vehicle" data-setting="car">'+cars.map((c,i)=>'<option value="'+i+'" '+(cfg.car===i?'selected':'')+'>'+c.name+'</option>').join('')+'</select></div><p class="brief">'+jobs[j][1]+'</p>'+
 (cfg.resume7?'<button class="resume7" data-go="resume7">Continue '+tours[cfg.resume7.id][0]+' · Stage '+(cfg.resume7.leg+1)+' →</button>':'')+
 '<div class="tourgrid">'+tours.map((t,id)=>{
 const r=course(id,0)
 let points=''
 for(let s=0;s<=800;s+=8)points+=s*.36+','+(35+r.center(s)*.64)+' '
 return '<button data-go="tour:'+id+'" style="--route:'+r.colour+'"><svg viewBox="0 0 288 70"><polyline points="'+points+'"/></svg><strong>'+r.name+'</strong><span>'+r.desc+'</span><b>'+(r.count*r.length/1000).toFixed(1)+' KM　 /　 '+r.count+' STAGES</b></button>'
 }).join('')+'</div><button class="resume7" data-go="maps">Classic short tracks →</button>'
}
export function contracts(cfg,item){return jobs.map((job,i)=>job&&item(job[0],'job:'+i,i===cfg.job?'Selected':'',i===cfg.job)+'<p class="brief">'+job[1]+'</p>').join('')}
export function start(layer,w,cfg,toast){
 const r=w.course,{id,leg,map,center,length}=r,j=cfg.job||0,half=w.width/2,H=w.smoothHeight
 const moving=[],fixed=[],slots=[],zones=[]
 const bin=o=>{for(let i=floor((-o.z-9-o.d/2)/10);i<=floor((-o.z+9+o.d/2)/10);i++)(w.obstacleBins[i]??=[]).push(o)}
 function object(kind,s,lane,width,h,d,color,dynamic=false,solid=true){
  const o={kind,x:center(s)+lane,y:H(s),z:-s,s,lane,w:width,h,d,color,dynamic,solid,broken:false,angle:0}
  if(dynamic)moving.push(o);else{fixed.push(o);if(solid){bin(o);w.obstacles.push(o)}}
  return o
 }
 const event=(s,name)=>w.events.push({s,kind:'hazard',name})
 const lane=half*.48
 const blocked=s=>map===2&&s>490&&s<1380||map===7&&s%960>560||w.gates.some(g=>abs(g.s-s)<18)
 function clear(s){while(blocked(s)&&s<length-45)s+=10;return s}
 const train=clear(round(length*.58)),deadline=round(train/19+10)
 const danger=['rock','ball','oil',null,'container','water','bump',null]
 const density=[290,225,170,128][cfg.risk7??1]
 let n=0
 for(let s=clear(176);s<length-155;s=clear(s+density+round(48*sin(n*32+leg)))){
  n++
  if(abs(s-train)<66)continue
  let kind=danger[(n+id+leg+cfg.roll)%danger.length]
  if(id===7&&n%2)kind='water'
  if(id===4&&n%2)kind='ice'
  if(id===9&&n%2)kind='lava'
  if(id===6&&n%2)kind='sand'
  const side=(n%2?1:-1)
  if(n%4===2||n===1){
   const middle=object('divider',s,0,1,1,6,'#ef6734')
   for(let k=1;k<5;k++)object('divider',s+k*5,0,.75,.86,4.7,k%2?'#f8dbad':'#ed6325')
   object('marker',s,side*lane,half*.73,.09,3,'#20daaa',false,false)
   object('marker',s,-side*lane,half*.73,.09,3,'#f8952a',false,false)
   middle.side=side;zones.push(middle)
   for(let u=5;u<=62;u+=5){
    if(u>20)object('divider',s+u,0,.9,1,5.2,u%2?'#485459':'#ffb23d')
    for(let k of [-1,1])object('marker',s+u,k*lane,half*.54,.065,.34,k===side?'#30b99e':'#e77823',false,false)
   }
   if(id===8||id===5)for(let k of [-1,1])object('beam',s+22,k*lane,half,.75,5,'#2a4858',false,false).y+=4
   if(id===7||id===0)zones.push(object('weak',s+43,-side*lane,half*.83,.16,5,'#986237',false,false))
   event(s,(side<0?'← Safe   /   Risk →':'← Risk   /   Safe →'))
   kind='bump';s+=12
  }else if(!kind)continue
  else event(s,({rock:'Rockfall',ball:'Swinging weight',ice:'Black ice',oil:'Oil spill',water:'Flooding',container:'Falling freight',bump:'Speed hump',lava:'Hot lava',sand:'Deep sand'})[kind])
  if(['rock','ball','container'].includes(kind)){
   object(kind,s,0,2.5,2.45,2.45,kind==='rock'?'#73594a':kind==='ball'?'#252f3a':'#dc5422',true)

   if(kind==='ball')object('beam',s,0,w.width+1,.5,.6,'#bf973e',false,false).y+=8
  }
  else zones.push(object(kind,s,-side*lane,half*.82,.095,kind==='bump'?2.5:11,({bump:'#ffbc30',oil:'#151723',water:'#3a90ae',ice:'#96d5ee',sand:'#cca061',lava:'#ff4726'})[kind],false,false))
 }
 const rail=object('train',train,0,26,3.35,3,'#e33d27',true)
 event(train,'Rail crossing')
 for(const sign of [-1,1])object('rail',train+sign,0,w.width,.08,.16,'#c7ccd0',false,false)
 const front=j===5||id===9&&j===0?object('front',-90,0,w.width,6,4,id===9?'#fc5323':'#ad9272',true,false):null
 const trailer=j===9?object('trailer',1,0,2,1.6,3.5,'#cee0ed',true,false):null
 const peer=j===12?object('peer',-5,0,2,1.6,4.3,'#08debc',true,false):null
 const trap=clear(round(length*.78))
 event(trap,'Speed camera · 95+ km/h')
 for(const side of [-1,1]){
  object('post',trap,side*half,.24,3,.26,'#212637',false,false)
  object('camera',trap,side*half,.74,.7,.55,'#efc222',false,false).y+=2.8
 }
 const hide=clear(385)
 for(let s=hide;s<length-65;s+=460){
  for(let k=0;k<55;k+=5){
   object('roof',s+k,0,w.width+2,.55,5.3,'#454d59',false,false).y+=6
   for(const side of [-1,1])object('post',s+k,side*(half+.6),.85,7,.9,'#90969c',false,false)
  }
  event(s,j===11?'Shelter · stop for 3 s':'Underpass')
 }
 if([5,8,10].includes(id)){
  for(let s=60;s<length;s+=27)for(let side of [-1,1]){
   let h=(id===10?6:16)+(1+sin(s*side))*(id===10?2:13)
   object('house',s,side*(half+20),14,h+8,14,id===8?'#797875':side>0?'#afb9bf':'#d4b38c',false,false).y-=8
  }
 }
 w.events.push(...r.bends);w.events.sort((a,b)=>a.s-b.s)
 for(const turn of r.bends){
  for(let n=-1;n<2;n++){
   const d=turn.s+n*7,side=-turn.dir
   object('chevron',d,side*(half-.4),1.35,1.24,.13,'#ffd545',false,false).y+=1.04
  }
 }
 const all=[...fixed,...moving]
 w.actors=all
 const draw=shapes(layer,w,all)
 let cameraBonus,integrity,bonus,fail,escaped,hold,passed,broken,taken,finished,behind
 function reset(){
  cameraBonus=0;integrity=100;bonus=hold=0;escaped=passed=broken=finished=false;fail='';taken=new Set();behind=0
  for(const a of zones)a.broken=false
  for(const a of moving){a.tow=null;a.broken=false}
 }
 reset()
 function step(sim,time,dmg,input){
  const s=-sim.position.z,x=sim.position.x,v=sim.velocity.length(),q=x-center(s),dt=1/120
  for(const [b,o] of slots){let k=b.indexOf(o);if(k>=0)b.splice(k,1)}slots.length=0
  for(const a of moving){
   let u=a.s,l=a.lane,y=0
   const t=time+a.s*.073+cfg.roll
   if(a.kind==='peer'){
    const p=remote
    a.broken=!p||performance.now()-p.wall>1800||p.id!==id||p.leg!==leg
    if(!a.broken){u=p.s;l=p.x-center(u);behind=round(s-u)}
   }
   if(a.kind==='front'){u=-90+time*13;if(s<=u)fail='Caught by the debris front'}
   if(a.kind==='train')l=j===8?(deadline-time)*19+13:((t*15)%146)-73
   if(a.kind==='ball'){l=sin(t*1.5)*lane*1.45;y=1.9*(1-cos(t*3))*.5}
   if(a.kind==='container'||a.kind==='rock'){l=sin(a.s)*lane;y=max(0,9-((t%5)*2.15)**2)}
   if(a.kind==='trailer'){
    const yaw=2*Math.atan2(sim.quaternion.y,sim.quaternion.w)
    if(!a.tow||hypot(x-a.x,s+a.z)>12)a.tow=yaw
    a.tow+=Math.atan2(sin(yaw-a.tow),cos(yaw-a.tow))*min(.09,dt*(1+v*.27))
    const rear=sim.spec.length*.5
    u=s-rear*cos(yaw)-2.1*cos(a.tow);l=x+rear*sin(yaw)+2.1*sin(a.tow)-center(u);input.power*=.83
    if(abs(l)>half-1)integrity-=dt*15
   }
   if(a.kind==='peer'&&a.broken)continue
   if(abs(u-s)>460){a.z=-u;continue}
   const ox=a.x,oz=a.z
   a.x=center(u)+l;a.z=-u;a.y=H(u)+y
   if(a.solid){
    a.motion??=new T.Vector3()
    a.motion.set((a.x-ox)*120,0,(a.z-oz)*120)
    if(a.motion.lengthSq()>75*75)a.motion.setScalar(0)
   }
   a.angle=['trailer','peer'].includes(a.kind)?-atan((center(u+1)-center(u-1))/2):0
   if(a.kind==='trailer')a.angle=a.tow
   if(!a.solid||abs(s-u)>14||abs(a.x-x)>a.w/2+5)continue
   const b=w.obstacleBins[floor(s/10)]??=[]
   b.push(a);slots.push([b,a])
  }
  if(s>=trap&&!cameraBonus){
   cameraBonus=round(v*3.6)||1
   if(cameraBonus>=95)bonus+=60
   toast('Speed trap · '+cameraBonus+' km/h'+(cameraBonus>=95?' · +60 cr':''))
  }
  if(j===12)send(id,leg,x,s)
  if(j===4&&s>length/3&&!broken){broken=true;toast('Brakes failed · Space for handbrake')}
  if(broken)input.brake=0
  if(j===11&&!escaped){
   if(s>=hide&&(s-hide)%460<55&&v<3){hold+=dt;if(hold>=3){escaped=true;toast('Hidden · now finish')}}else hold=0
  }
  if(j===8&&!passed){if(s>train+3){passed=true;toast('Beat the train')}else if(time>deadline)fail='Train reached the crossing first'}
  if(j===6)integrity-=dt*max(0,abs(sim.lateralG||0)-.58)*8
  if(j===9){integrity-=dt*max(0,abs(sim.slip||0)-.55)*11;input.grip*=.94}
  for(const a of zones)if(abs(s-a.s)<a.d*.5+1){
   if(a.kind==='divider'){
    if(!taken.has(a)&&s>=a.s&&q*a.side<-.8){bonus+=75;taken.add(a);toast('Risk lane +75 cr')}
   }else if(abs(x-a.x)<a.w*.5&&sim.grounded){
    if(a.kind==='weak'){
     if(!taken.has(a)){taken.add(a);a.broken=true;sim.velocity.y-=3.2;sim.velocity.multiplyScalar(.8);toast('Deck failed · speed lost')}
    }else if(a.kind==='bump'){if(!taken.has(a)){sim.velocity.y+=min(4,v*.118);taken.add(a)}}
    else{input.grip*=a.kind==='water'?.68:.4;sim.velocity.multiplyScalar(1-dt*(a.kind==='sand'?.42:.11));if(a.kind==='lava')dmg.engine=min(1,dmg.engine+dt*.19)}
   }
  }
  if(integrity<=0)fail='Load lost'
  return fail
 }
 function result(ok,t){
  if(j===12&&peer.broken)fail='No peer connected'
  if(j===11&&!escaped&&!fail)fail='No successful hide'
  finished=ok&&!fail
  const pay=finished?[175,250,400,600][cfg.risk7??1]+bonus:0
  return {pay,finished,html:'<h3>'+(fail||'Stage clear')+'</h3><p>'+r.name+' · '+t.toFixed(1)+' s · '+pay+' credits</p>'}
 }
 function info(s,t){
  return (j===4?(broken?'Handbrake only':'Failure in '+round(length/3-s)+' m'):j===5||front?'Front '+round(s+90-13*t)+' m back':j===8?(passed?'Crossing cleared':'Train in '+max(0,deadline-t).toFixed(1)+' s'):j===11?(escaped?'Hidden · finish':hold?'Hide '+hold.toFixed(1)+' / 3 s':'Stop under a roof'):j===12?(peer.broken?'Waiting for peer':behind+' m lead'):[6,7,9].includes(j)?round(integrity)+'% intact':'+'+bonus+' cr')+' · '+((length-s)/1000).toFixed(2)+' km left'
 }
 return {step,reset,draw,info,result,hit:v=>{if([6,7,9].includes(j))integrity-=max(0,v-3)*(j===7?3.2:2.4)}}
}
const motor=a=>a.kind==='peer'
function shapes(layer,w,all){
 if(w.lite)return ()=>{}
 const boxes=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.68}),3200)
 const rocks=new T.InstancedMesh(new T.DodecahedronGeometry(.5),boxes.material,64)
 for(const b of [boxes,rocks]){b.frustumCulled=false;b.receiveShadow=true;layer.add(b)}
 const m=new T.Object3D(),col=new T.Color()
 return (s,time)=>{
  boxes.count=rocks.count=0
  for(const a of all){
   if(a.broken||abs(s+a.z)>410)continue
   const {w:b,h,d,color:c,kind:k}=a
   const box=(u,y,z,x,v,l,t,mesh=boxes)=>{
    if(mesh.count>=mesh.instanceMatrix.count)return
    const r=a.angle
    m.position.set(a.x+u*cos(r)+z*sin(r),a.y+y,a.z+z*cos(r)-u*sin(r))
    m.rotation.set(0,r,0);m.scale.set(x,v,l);m.updateMatrix()
    mesh.setMatrixAt(mesh.count,m.matrix);mesh.setColorAt(mesh.count++,col.set(t))
   }
   if(motor(a)){
    box(0,.64,0,b,.78,d,c);box(0,1.19,.19,b*.91,.5,d*.58,'#203446')
    box(0,1.49,.2,b*.93,.12,d*.57,c)
    for(let side of [-1,1]){
     box(side*b*.34,.82,d/2,.48,.19,.08,'#ff3422')
     box(side*b*.34,.69,-d/2,.46,.19,.08,'#fff4bc')
     for(let j of [-1,1])box(side*b*.435,.33,j*d*.32,.32,.66,.74,'#111419')
    }
    box(0,.03,0,b,.04,d,'#101317')
   }else if(k==='rock'||k==='ball'){
    box(0,h/2,0,b,h,d,c,rocks)
    if(k==='ball')box(0,4-a.y/2+w.smoothHeight(a.s)/2,0,.09,8-a.y+w.smoothHeight(a.s),.09,'#30343a')
   }else{
    box(0,h/2,0,b,h,d,c)
    if(k==='chevron'){
     for(let u=-3;u<=3;u++)box(Math.sign(a.lane)*(abs(u)*.14-.23),.62+u*.15,.08,.32,.18,.06,'#121824')
    }
    if(k==='train'||k==='house'){
     const dy=k==='house'?3:10
     for(let y=h-1;y>1;y-=dy)for(let i=-b/2+1;i<b/2;i+=2.3){
      box(i,y,d/2,1.52,1,.13,'#193344')
      if(k==='house')box(-Math.sign(a.lane)*b/2,y,i,.13,1,1.52,'#243a51')
     }
     if(k!=='house')box(0,.55,d/2,b,.4,.12,'#ffdb78')
    }
    if(k==='trailer'){box(0,.8,-2.1,.15,.16,1,'#666977');box(0,.29,0,b+.23,.56,.65,'#212224')}
   }
  }
  for(const b of [boxes,rocks]){b.instanceMatrix.needsUpdate=true;if(b.instanceColor)b.instanceColor.needsUpdate=true}
 }
}
export function lite(c,a,x,y,k){
 const b=a.w*k,h=max(3,a.h*k),l=x-b/2
 c.fillStyle=a.color;c.fillRect(l,y-h,b,h)
 if(a.kind==='chevron'){c.fillStyle='#111';c.font='bold '+h+'px sans-serif';c.textAlign='center';c.fillText(a.lane<0?'›':'‹',x,y)}
 if(motor(a)||a.kind==='train'){
  c.fillStyle='#193043';c.fillRect(l+b*.08,y-h*.9,b*.84,h*.37)
  for(let u of [.05,.72]){c.fillStyle='#ff4529';c.fillRect(l+b*u,y-h*.4,b*.23,h*.15);c.fillStyle='#12141b';c.fillRect(l+b*u,y-h*.11,b*.22,h*.19)}
 }
}
let remote,channel,lastSend=0,room,posting=false
const localNet=typeof location!=='undefined'&&location.protocol==='http:'&&location.port==='8077'&&new URLSearchParams(location.search).get('lan')==='1'
const player=Math.random().toString(36).slice(2)
export function join(code){
 channel?.close();remote=null;room=code;if(localNet)return
 channel=new BroadcastChannel('descent7/'+code)
 channel.onmessage=e=>{if([e.data?.x,e.data?.s].every(Number.isFinite))remote={...e.data,wall:performance.now()}}
}
function send(id,leg,x,s){
 const t=performance.now()
 if(t-lastSend<50)return
 lastSend=t
 if(!localNet)return channel?.postMessage({id,leg,x,s})
 if(posting)return
 posting=true
 fetch('/duel?'+new URLSearchParams({id,leg,x,s,room,user:player}),{method:'POST',headers:{'X-Tour':'7'}}).then(r=>r.ok?r.json():null).then(p=>{if(p)remote={...p,wall:performance.now()}}).catch(()=>{}).finally(()=>posting=false)
}
const upgrades=[['Turbo · +18% power',250],['Supercharger · +14% power',200],['Engine conversion · +35% power',750],['Sport tyres · dry grip',175],['Gravel tyres · loose grip',150],['AWD conversion',350],['RWD conversion',225],['Raised suspension',180],['Rear wing',95],['Privacy glass',70],['Twin exhaust',100],['Front splitter',85]]
export function shop(cfg,spec,item){
 const m=cfg.mods[cfg.car]||{}
 return '<h3>'+spec.name+' · '+cfg.bank+' cr</h3><p class="brief">Upgrades apply to passes and tours. Finish stages to earn credits. Select a purchased part again to remove it.</p><label class="row">Plate<input maxlength="9" data-setting="plate7" value="'+(cfg.plate7||'')+'"></label>'+upgrades.map(([name,price],i)=>item(name,'buy:'+i,m[i]?'Fitted':m[i]===false?'Owned':price+' cr',m[i])).join('')+item('Choose track','tours')
}
export function buy(cfg,k,toast){
 const m=cfg.mods[cfg.car]??={}
 if(m[k]==null){
  if(cfg.bank<upgrades[k][1])return toast('Earn more credits on passes and tours')
  cfg.bank-=upgrades[k][1]
 }
 for(const group of [[0,1],[3,4],[5,6]])if(group.includes(+k))for(const n of group)if(n!=k&&m[n])m[n]=false
 m[k]=!m[k]
}
export function upgrade(spec,cfg){
 const m=cfg.mods[cfg.car]||{}
 return {...spec,drive:m[5]?'AWD':m[6]?'RWD':spec.drive,hp:round(spec.hp*(m[2]?1.35:1)*(m[0]?1.18:m[1]?1.14:1))}
}
export function setup(cfg,i,sim){
 const m=cfg.mods[cfg.car]||{}
 const loose=cfg.map===5||cfg.map===6||cfg.map===1||cfg.weather==='Rain'
 i.grip*=m[3]?(loose?.91:1.1):m[4]?(loose?1.14:.97):1
 if(m[7]&&sim.travel===sim.setup.travel)sim.travel*=1.18
}
export function fit(car,cfg){
 const m=cfg.mods[cfg.car]||{},{a,d,plateY,glass,trim,step}=car.model
 function box(x,y,z,b,h,l,material=trim){
  const mesh=new T.Mesh(new T.BoxGeometry(b,h,l),material)
  mesh.position.set(x,y,z);car.root.add(mesh);return mesh
 }
 if(m[8]){
  const y=car.model.belt(d-.12)
  if(Number.isFinite(y)){
   for(const side of [-1,1])box(side*a*.54,y+.1,d-.12,.055,.36,.12)
   box(0,y+.29,d-.12,a*1.9,.047,.29)
  }
 }
 if(m[9]){glass.color.set(0x080b12);glass.opacity=.92}
 if(m[10])for(const side of [-1,1])box(side*a*.61,step+.04,d+.078,.17,.11,.15,car.model.alloy)
 if(m[11])box(0,step-.035,-d,a*1.85,.052,.28)
 if(cfg.plate7){
  const plate=document.createElement('canvas');plate.width=384;plate.height=96
  const c=plate.getContext('2d');c.fillStyle='white';c.fillRect(0,0,384,96);c.fillStyle='#111';c.font='bold 67px sans-serif';c.textAlign='center';c.fillText(cfg.plate7,192,73,360)
  box(0,plateY,d+.075,.46,.116,.01,new T.MeshBasicMaterial({map:new T.CanvasTexture(plate)}))
 }
}
