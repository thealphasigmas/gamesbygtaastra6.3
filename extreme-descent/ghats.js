// The road is parametrised by distance, independent of the global Z axis.
// Geometry, tyre contacts, barriers and pace notes use this same centreline.
import * as T from 'three'
import {landscape} from './ghat-art.js'
const {sin,cos,PI,abs,floor,round,min,max,sqrt}=Math,{clamp,lerp}=T.MathUtils
export const routes=[
 ['Malshej Ghat',21,39,'Rain','Basalt falls · forest','#7cdbba'],
 ['Tamhini',24,47,'Fog','Cloud forest · viaducts','#8edcc9'],
 ['Khandala',22,56,'Clear','Fast bends · tunnels','#ffe29c'],
 ['Amboli',26,35,'Rain','Waterfalls · wet rock','#95dbf0'],
 ['Kolli Hills',23,28,'Clear','Tight hairpins · tea slopes','#a6d678'],
 ['Zoji La',25,32,'Snow','Snowbanks · ice','#adceff'],
 ['Spiti',27,43,'Clear','High desert · scree','#ffc39a'],
 ['Ladakh',30,57,'Clear','Open sky · high passes','#ffda96'],
 ['Konkan Coast',20,51,'Rain','Coastal forest · sea bridges','#7fcfef'],
 ['Sahyadri Sprint',3,37,'Clear','Short practice route','#ffc670']
]
export const challenges=[
 ['Explore','Take your time. R rights the car, F repairs.'],
 ['Time attack','Fastest clean time. Each recovery or repair adds 8 s.'],
 ['One life','Finish without recovery, repairs or a major crash.'],
 ['Showroom finish','Keep body damage below 2%. No repairs.'],
 ['₹10,000 challenge','Every repair costs money. Spend carefully.'],
 ['Gravity run','Engine off. Coast downhill with brakes and steering.'],
 ['Brake failure','No foot brakes. Lift early and use the handbrake.'],
 ['Avalanche','Stay ahead of the snow front. A 20 second head start.'],
 ['Flash flood','Escape the rising water and avoid flooded lanes.'],
 ['Midnight','Finish by headlight before dawn.'],
 ['Precision stop','Hold still in the marked finish bay for 3 seconds.'],
 ['Suspension test','Cross the rumble strips. Keep wheel damage below 40%.'],
 ['Endurance','Limited fuel and tyre life. No refuelling or tyre changes.'],
 ['Hill climb','Climb from valley to summit against the clock.'],
 ['Daily descent','Today’s fixed road hazards. One life. No route preview.'],
 ['Dead engine','Lose power after 400 metres. Carry speed through the bends.']
]
export function choose(c,cars){
 const pick=(key,label,options,v)=>'<label class="row">'+label+'<select data-setting="'+key+'">'+options.map(([id,name])=>'<option value="'+id+'" '+(id===v?'selected':'')+'>'+name+'</option>').join('')+'</select></label>'
 const job=c.job8||0
 return '<div class="passTop"><button class="chosen">Mountain passes</button><button data-go="tours">World tours</button><button data-go="maps">Classic tracks</button></div><div class="passForm">'+
 pick('car','Car',[47,33,...cars.map((_,i)=>i).filter(i=>i!==47&&i!==33)].map(i=>[i,cars[i].name]),c.car)+pick('job8','Run',challenges.map(([v],i)=>[i,v]),job)+'</div><div class="brief">'+challenges[job][1]+'</div>'+
 '<details><summary>Driving options　＋</summary><div class="passForm">'+pick('voice8','Co-driver',['Off','Hindi','English'].map(k=>[k,k]),c.voice8||'Off')+pick('climate8','Weather',['Route','Dynamic','Clear','Rain','Snow','Fog'].map(k=>[k,k]),c.climate8||'Route')+pick('tyres8','Tyres',[[1,'Stock'],[.85,'Soft · 85%'],[1.15,'Firm · 115%']],c.tyres8||1)+pick('abs8','ABS',[[1,'On'],[0,'Off']],c.abs8??1)+'</div></details>'+
 '<div class="tourgrid">'+routes.map(([name,km,r,wet,desc,col],i)=>'<button data-go="pass:'+i+'" style="--route:'+col+'"><b>'+km+' KM　/　'+(job===7?'Snow':job===8?'Rain':c.climate8&&c.climate8!=='Route'?c.climate8:wet)+'</b><strong>'+name+'</strong><span>'+desc+'</span><b>DRIVE　→</b></button>').join('')+'</div><p class="muted">Fictional routes inspired by India · continuous runs · voice depends on device support</p>'
}
export function weather(cfg,s=0){
 const a=routes[cfg.passID][3]
 if(cfg.job8===7)return 'Snow'
 if(cfg.job8===8)return 'Rain'
 return cfg.climate8==='Dynamic'?[a,'Clear','Fog','Rain','Clear'][floor(s/1250)%5]:cfg.climate8&&cfg.climate8!=='Route'?cfg.climate8:a
}
const stride=2,cell=18,key=(x,z)=>floor(x/cell)*10000+floor(z/cell)
export function build(layer,cfg,lite){
 const id=cfg.passID,job=cfg.job8||0,[name,km,radius]=routes[id],length=km*1000,width=id===4?13:id===5?14:16
 const w={pass:true,id,name,length,job,width,progress:5,obstacles:[],events:[],sector:()=>({index:id===5?2:id===6||id===7?5:3,grip:1}),height:()=>0,center:()=>0,update(){}}
 const points=[],bends=[],grid=new Map(),obstacles=[],islands=[],hazards=[],date=new Date().toISOString().slice(0,10)
 const daily=job===14?Date.parse(date)/86400000:0,sign=job===13?1:-1
 let x=0,y=0,z=0
 const add=(angle,slope,split=0,feature='',curve=0)=>{
  const s=points.length*stride,last=points.at(-1)
  if(last){const a=(angle+last.a)*.5;x+=sin(a)*stride;z-=cos(a)*stride;y+=(slope+last.slope)*.5*stride}
  const p={x,y,z,a:angle,s,slope,sn:sin(angle),cs:cos(angle),split,feature,curve}
  points.push(p)
  if(split>.84&&s%4===0&&s<length-55){
   const q=width/2
   islands.push({s,kind:'bollard',x:x+p.cs*q,y:y-.08,z:z+p.sn*q,w:.47,d:.47,h:1.05})
  }
  const k=key(x,z)
  if(!grid.has(k))grid.set(k,[])
  grid.get(k).push(points.length-1)
 }
 for(let j=0;points.length*stride<length+100;j++){
  const alt=j%2,base=alt?PI:0,dir=alt?-1:1
  const n=round((j===0?166+id*5:(id===4?210:335)+radius+105*sin(j*1.61+id))/stride)
  const feature=['pools','fork','bridge','tunnel','falls','fork'][(j+id*2)%6]
  const grade=sign*(.075+.027*sin(j*1.26+id))
  for(let k=0;k<n;k++){
   const t=k/n,f=sin(PI*t)**2
   const part=t>.26&&t<.73?feature:''
   const split=feature==='fork'?sin(PI*t)**4:0
   add(base+dir*f*sin(t*2*PI)*(j?min(.31,(radius-16)*2.8/n):.14),lerp(sign*.044,grade,f),split,part)
   const p=points.at(-1)
   if(k===round(n*.5)&&j>0&&feature!=='fork'&&feature!=='tunnel'&&p.s<length-100){
    const side=sin(4*j+daily+id)>0?1:-1,q=width*.29*side
    obstacles.push({s:p.s,kind:'rock',x:p.x+q*p.cs,y:p.y-.15,z:p.z+q*p.sn,w:2.5,h:1.65,d:2.65,side})
   }
  }
  const r=radius+round(8*sin(j*2.37+id)),count=round(PI*r/stride),s=points.length*stride
  if(s<length)bends.push({s,end:s+count*stride,r,dir,index:j})
  for(let k=0;k<count;k++)add(base+PI*dir*k/count,sign*.044,0,'',dir)
 }
 const at=s=>points[clamp(round(s/stride),0,points.length-1)]
 function locate(x,z){
  let d=Infinity,i=0
  const b=key(x,z)
  for(let h=-1;h<2;h++)for(let j=-1;j<2;j++){
   const entries=grid.get(b+h*10000+j)
   if(entries)for(const m of entries){const p=points[m],r=(p.x-x)**2+(p.z-z)**2;if(r<d){d=r;i=m}}
  }
  if(!isFinite(d)){for(let m=0;m<points.length;m+=4){const p=points[m],r=(p.x-x)**2+(p.z-z)**2;if(r<d){d=r;i=m}}}
  const a=points[i],u=(x-a.x)*a.sn-(z-a.z)*a.cs,t=clamp(i+(u<0?-1:0),0,points.length-2)
  const p=points[t],e=points[t+1]
  // Zero of the displacement dotted with the interpolated tangent.
  const start=(x-p.x)*p.sn-(z-p.z)*p.cs,end=(x-e.x)*e.sn-(z-e.z)*e.cs
  const k=clamp(start/max(.01,start-end),0,1)
  const s=(t+k)*stride,sn=lerp(p.sn,e.sn,k),cs=lerp(p.cs,e.cs,k),q=(x-lerp(p.x,e.x,k))*cs+(z-lerp(p.z,e.z,k))*sn
  return {s,q,sn,cs,y:lerp(p.y,e.y,k)+profile(s,q),edge:width*.5+lerp(p.split,e.split,k)*9,p:a}
 }
 function profile(s,q){
  const p=at(s)
  if(job===11&&p.feature==='pools'&&s%10<4)return .095*sin(PI*(s%10)/4)**2
  return 0
 }
 function wet(p,q){return (p.feature==='pools'||job===8&&!p.curve&&p.s%170<38)&&q>-.6&&q<width*.5-1}
 function surface(x,mz){
  const {p,q,edge}=locate(x,-mz),gravel=p.split>.5&&q>width*.5-1,pool=wet(p,q)
  return {road:q>=-width*.5&&q<=edge,grip:pool?(job===8?.53:.74):gravel?.75:1,name:pool?'Standing water':gravel?'Gravel':'Tarmac'}
 }
 Object.assign(w,{points,at,locate,profile,bends,islands,rocks:obstacles,wet,surface,ground:(x,mz)=>locate(x,-mz).y})
 for(const rock of obstacles)hazards.push({s:rock.s,text:'Rock '+(rock.side>0?'right':'left')})
 for(const p of points)if(p.feature==='fork'&&at(p.s-2).feature!=='fork')hazards.push({s:p.s,text:'Gravel bonus lane ↗'})
 hazards.sort((a,b)=>a.s-b.s)
 let lastSync=0,announced,checkpoint,credit,bonus,penalty,delay,furthest,hold,repairs,starts,voice
 const cost=d=>round(200+7200*d.body+2900*d.engine+1800*d.steering+2200*d.brakes+900*d.wheels.reduce((x,y)=>x+y,0))
 w.place=(sim,s,restart)=>{
  const p=at(restart?6:clamp(s,6,length-5))
  const {rotor,fuel,tyreWear,fade}=sim
  sim.reset()
  if(!restart){Object.assign(sim,{rotor,fuel,tyreWear,fade});penalty+=8}
  else{checkpoint=bonus=penalty=delay=furthest=hold=repairs=starts=0;announced=-1;credit=10000;w.reason='';w.activeTime=0;w.warning='';w.detail='';w.urgent=false;w.finished=false}
  sim.position.set(p.x,p.y+.03+w.profile(p.s,0),p.z)
  sim.quaternion.setFromEuler(new T.Euler(Math.atan(p.slope),-p.a,0,'YXZ'))
  w.front=-1;w.progress=p.s;w.check=max(6,checkpoint*500);w.sync(p.s)
 }
 const solids=obstacles.concat(islands)
 w.sync=s=>{lastSync=s;w.obstacles=solids.filter(o=>abs(o.s-s)<30)}
 w.repair=d=>{
  if([2,3,14].includes(job))return 'Repairs disabled for this run'
  const bill=cost(d)
  if(job===4){if(bill>credit)return 'Repair needs ₹'+bill+' · ₹'+credit+' left';credit-=bill}
  penalty+=8;repairs++
 }
 w.setup=(input,sim)=>{
  input.tyrePressure=cfg.tyres8||1;input.abs=cfg.abs8!==0;input.endurance=job===12
  input.coast=job===5||job===15&&furthest>400
  if(job===6)input.brake=0
 }
 w.advance=(sim,d,time,toast,muted)=>{
  const p=sim.position,v=sim.velocity.length(),a=locate(p.x,p.z),s=a.s
  w.progress=s
  if(!starts){if(v<.3&&!sim.throttle){w.detail=km+' km · '+bends.length+' hairpins';return}starts=time||.000001}
  w.activeTime=time-starts+([1,9,13].includes(job)?penalty:0)
  const t=w.activeTime
  if(abs(s-lastSync)>10)w.sync(s)
  if(s>furthest){
   if(a.p.split>.8&&a.q>width/2+1)bonus+=s-furthest

   furthest=s
  }
  if(s>(checkpoint+1)*500){checkpoint++;w.check=checkpoint*500;toast('Checkpoint '+checkpoint+' · '+(checkpoint*.5)+' km')}
  const b=bends.find(b=>b.end>s),distance=b?b.s-s:Infinity,dir=b?.dir>0?'Right':'Left'
  const target=b?round(3.6*sqrt(b.r*(cfg.job8===7||id===5?2.1:3.4))):0
  const lead=max(135,v*v/(id===5?5:8)+v*1.7)
  const danger=distance<lead&&distance>-200
  const hz=hazards.find(h=>h.s>s&&h.s-s<120)
  w.warning=danger?dir+' 180°　'+(distance>0?round(distance)+' m':'now')+'　·　'+target+' km/h':hz?hz.text+' · '+round(hz.s-s)+' m':''
  if((job===7||job===8)&&s-w.front<50)w.warning='Escape · '+round(s-w.front)+' m lead'
  if(job===10&&length-s<100)w.warning='Stop in last 20 m · '+round(hold)+' / 3 s'
  w.urgent=danger&&v*3.6>target+6
  if(danger&&b.index!==announced){
   announced=b.index
   if(!muted&&cfg.voice8&&cfg.voice8!=='Off'&&globalThis.speechSynthesis&&globalThis.SpeechSynthesisUtterance){
    const hi=cfg.voice8==='Hindi'
    voice=new SpeechSynthesisUtterance(hi?(b.dir>0?'दायाँ':'बायाँ')+' तीखा मोड़। गति '+target:dir+' hairpin. Slow to '+target)
    voice.lang=hi?'hi-IN':'en-IN';speechSynthesis.speak(voice)
   }
  }
  if(job===7||job===8)w.front=(t-20)*(job===7?10:8)
  const gap=round(s-w.front),limit=length/(job===9?11:9)
  w.detail=job===4?'₹'+credit+' · Repair ₹'+cost(d):job===12?'Fuel '+round(sim.fuel*100)+'% · Tyres '+round(100-100*sim.tyreWear)+'%':job===7||job===8?'Escape lead '+gap+' m':job===9||job===13?round(limit-t)+' s left':job===11?'Wheel damage '+round(100*max(...d.wheels))+'%':job===15&&furthest>400?'Engine off':round(length-s)+' m left · '+surface(p.x,-p.z).name
  if(job===10&&s>length-20&&s<=length&&v<.3)hold+=1/120;else hold=0
  const reason=([2,14].includes(job)&&(d.body>.45||penalty))?'Life lost':job===3&&d.body>.02?'Body damaged':job===12&&sim.fuel<=0?'Fuel exhausted':[7,8].includes(job)&&gap<0?'Caught by the front':[9,13].includes(job)&&t>limit?'Time expired':job===11&&max(...d.wheels)>.4?'Suspension damaged':job===10&&s>length?'Missed the bay':''
  if(reason||hold>=3||job!==10&&s>=length){
   w.reason=reason;w.finished=true;return true
  }
  if(p.y<a.y-4||a.q< -width*.5-3||a.q>a.edge+3||s<2&&p.z>3)return 'recover'
 }
 w.result=(cfg,sim,top)=>{
  const key='pass'+id+'-'+job+'-'+cfg.car+'-'+(job===14?date:cfg.climate8||'Route')
  const best=cfg.best[key],win=!w.reason,secs=w.activeTime
  if(win&&job&&(!best||secs<best))cfg.best[key]=secs
  const reward=win?round(km*12+bonus*.5):0
  cfg.bank+=reward
  return '<h3>'+name+' · '+(w.reason||'Complete')+'</h3><p>'+(w.progress/1000).toFixed(2)+' km · '+round(top)+' km/h peak'+(job?' · '+secs.toFixed(1)+' s':'')+'<br>'+round(bonus)+' m gravel · '+repairs+' repairs · +'+reward+' cr'+(job&&cfg.best[key]?'<br>Best '+cfg.best[key].toFixed(1)+' s':'')+'</p><button class="item" data-go="passes">Choose mountain pass　↗</button>'
 }
 if(!lite)landscape(layer,w,cfg)
 return w
}
const heading=p=>{const q=p.quaternion;return Math.atan2(-2*(q.w*q.y+q.x*q.z),1-2*(q.x*q.x+q.y*q.y))}
export function map(canvas,sim){
 const w=sim.world,c=canvas.getContext('2d'),s=w.progress
 c.clearRect(0,0,300,300);c.save();c.beginPath();c.arc(150,150,143,0,PI*2);c.clip()
 c.fillStyle='#09131edb';c.fillRect(0,0,300,300);c.translate(150,188);c.rotate(-heading(sim))
 c.beginPath()
 for(let d=max(0,s-105);d<=min(s+300,w.length);d+=2){const p=w.at(d);c.lineTo(p.x-sim.position.x,p.z-sim.position.z)}
 c.strokeStyle='#fcf3dd';c.lineWidth=w.width+3;c.stroke();c.strokeStyle='#51606c';c.lineWidth=w.width;c.stroke()
 c.setLineDash([5,5]);c.strokeStyle='#ffc96e';c.lineWidth=2;c.stroke()
 c.fillStyle='#fc7342';for(const r of w.rocks)if(abs(r.s-s)<185)c.fillRect(r.x-sim.position.x-4,r.z-sim.position.z-4,8,8)
 c.restore();c.beginPath();c.moveTo(150,168);c.lineTo(161,198);c.lineTo(139,198);c.closePath();c.fillStyle='#53ffd0';c.fill()
}
export function lite(c,w,p,W,H,spec,view){
 const a=heading(p)+(view===10?PI:0),s=w.locate(p.position.x,p.position.z).s,cs=cos(a),sn=sin(a)
 const dist=view===8?20:view===2?12:view===1?6:8.5,f=min(H*1.02,W*.8),rise=view===8?11:view===5?.95:2.9,base=H*.48
 const project=(o,q,h=0)=>{
  const x=o.x+q*o.cs-p.position.x,z=o.z+q*o.sn-p.position.z,k=dist+sn*x-cs*z
  if(k<.95)return
  return [W*.5+f*(x*cs+z*sn)/k,base+f*(rise+p.position.y-o.y-h)/k,f/k,k]
 }
 const parts=[],half=w.width/2
 for(let t=max(0,floor(s/2)*2-215);t<min(w.length+20,s+330);t+=2){
  const r=w.at(t),e=w.at(t+2),q=project(r,0)
  if(!q)continue
  parts.push({r,e,k:q[3]})
 }
 for(const {r,e,k} of parts.sort((a,b)=>b.k-a.k)){
  const strip=(x,y,col,x2=x,y2=y)=>{
   const pts=[project(r,x),project(r,y),project(e,y2),project(e,x2)]
   if(!pts.every(Boolean))return
   c.fillStyle=col;c.beginPath();for(const p of pts)c.lineTo(p[0],p[1]);c.closePath();c.fill()
  }
  const right=half+9*r.split
  strip(-half-9,right+9,w.id===5?'#e0edf6':w.id===6||w.id===7?'#957455':'#495c3c')
  strip(-half,right,'#9e8266',-half,half+9*e.split);strip(-half,half,r.s%4?'#41474d':'#43494e')
  if(w.wet(r,2))strip(0,half-1,'#677983')
  if(r.s%8<4)strip(-.11,.11,'#ffcd58')
  for(const side of [-1,1]){
   const off=side<0?-half:right
   strip(off*.91,off*.91+.14,'#e1e1d9')
   const j=project(r,off),b=project(e,side<0?-half:half+9*e.split)
   if(!j||!b)continue
   c.strokeStyle='#b8c2c4';c.lineWidth=max(1,j[2]*.2);c.beginPath();c.moveTo(j[0],j[1]);c.lineTo(j[0],j[1]-.76*j[2]);c.lineTo(b[0],b[1]-.76*b[2]);c.stroke()
   if(r.curve===-side&&r.s%10===0){const v=j[2]*1.45;c.fillStyle='#fdc331';c.fillRect(j[0]-v/2,j[1]-v*1.85,v,v);c.fillStyle='#1a1d20';c.font='bold '+v+'px sans-serif';c.fillText(side===1?'‹':'›',j[0]-.25*v,j[1]-v)}
  }
  if(w.job===11&&r.feature==='pools'&&r.s%10===2||r.s===w.length||w.job===10&&r.s===w.length-20)strip(-half,half,'#efba48')
  if(r.split>.84&&r.s%4===0&&r.s<w.length-55){
   const j=project(r,half)
   if(j){c.fillStyle='#ff832b';c.fillRect(j[0]-j[2]*.23,j[1]-j[2],.46*j[2],j[2])}
  }
  if((w.job===7||w.job===8)&&r.s<=(p.front??w.front)){
   strip(-half,half,w.job===7?'#dce7ef':'#4392b4')
  }
  const rock=w.rocks.find(o=>o.s===r.s)
  if(rock){const j=project(r,rock.side*w.width*.29);if(j){c.fillStyle='#724d35';c.fillRect(j[0]-j[2]*1.25,j[1]-1.6*j[2],2.5*j[2],1.6*j[2])}}
 }
 return {px:W/2,py:base+rise*f/dist,span:view===5?0:min(W*.47,spec.width*f/(dist-spec.length*.45)),angle:view===10?2:0,tilt:0}
}
export function scan(d,sim,car){
 const cell=(label,v)=>'<div style="background:hsl('+round(143*(1-v))+' 44% 22%)">'+label+'<b>'+round(100*v)+'%</b></div>'
 return '<p>Damage · front at top</p><div class="scan8">'+[['LF',d.wheels[0]],['Nose',d.zones.front],['RF',d.wheels[1]],['Left',d.zones.left],['Engine',d.engine],['Right',d.zones.right],['Steering',d.steering],['Roof',d.zones.roof],['Brakes',d.brakes],['LR',d.wheels[2]],['Rear',d.zones.rear],['RR',d.wheels[3]]].map(a=>cell(...a)).join('')+'</div><p>Glass '+round(100*d.zones.glass)+'% · '+Object.values(car.hinges).filter(h=>h.broken).length+' detached panels<br>Brake discs '+round(sim.rotor)+' °C · fade '+round(sim.fade*100)+'%<br>Coolant '+round(sim.temperature)+' °C</p><button data-go="fix" class="item">Repair　F</button><button class="item" data-go="pause">Back to pause</button>'
}
