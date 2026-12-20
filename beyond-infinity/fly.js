import * as T from 'three'
import {rubble} from './terrain.js'
const {sin,cos,atan2,hypot,PI,abs}=Math, {clamp,smoothstep}=T.MathUtils
const vortex=['Belt edge','Vortex eye','Upper haze']
export const destinations=[
 ['Saturn','Ring crossing','saturn',0xe0cfb7,'#010208','#0c101c',0,['Ice fragments','Ring gap','Inner band']],
 ['Jupiter','Storm chase','jupiter',0xffeee5,'#3c2326','#f7c095',.0026,vortex],
 ['Europa','Fractured plains','regolith',0xd3edff,'#020612','#182637',.0009,['Double ridge','Dark fracture','Ice raft']],
 ['Enceladus','Polar jets','regolith',0xe2f8ff,'#010510','#122539',.0011,['South polar jet','Ice plume','Tiger stripe']],
 ['Titan','Methane shores','aeolis',0xd59963,'#6a340d','#ffc467',.0036,['Rocky shore','Lake crossing','Highlands']],
 ['Venus','Volcanic highlands','aeolis',0xffbe5e,'#93500b','#ffe192',.0042,['Lava plain','Caldera','Volcanic ridge']],
 ['Mercury','Impact basin','regolith',0xb9afa7,'#010205','#04060b',.00026,['Crater rim','Central peak','Ejecta field']],
 ['Earth','Night pass','earth_nightmap',0xffffff,'#000111','#1761bc',.0007,['City lights','Auroral arc','Blue limb']],
 ['Neptune','Dark storm','neptune',0xaccbff,'#030e4e','#8eb2f5',.0026,vortex],
 ['Uranus','Methane haze','uranus',0xb9e5ef,'#084356','#c3f8fa',.0028,vortex],
 ['Pluto','Frozen plains','pluto',0xffefdf,'#000007','#1b395b',.0013,['Nitrogen ice','Cell boundary','Mountain foot']],
 ['Mars','Canyon flight','aeolis',0xf7bf91,'#773829','#f5bc8e',.0027,['Canyon mouth','Cliff edge','Dust flats']]
].map(([name,title,map,tint,zenith,horizon,fog,targets])=>({name,title,map,tint,zenith,horizon,fog,targets,cloud:targets===vortex}))
const sites=[[25,35],[-84,-125],[94,-239]]
function level(i,x,z){
 if(!i)return 0
 const d=hypot(x+84,z+125)
 if(i===7)return -(x*x+z*z)*.00022
 const n=sin(x*.016+sin(z*.023))*cos(z*.021)+.45*sin(.048*x+.037*z)*cos(.041*z)+.15*sin(.094*x-.09*z)
 const fracture=abs(sin(.032*x+z*.02+.18*sin(z*.063)))
 if(destinations[i].cloud)return n*12+sin(d*.082+2*atan2(x+84,z+125))*7+22-34*Math.exp(-d*d/3400)
 if(i===4)return Math.max(0,8+n*24+d*.031-60*Math.exp(-d*d/29000))
 if(i===6||i===5)return n*9+32*Math.exp(-(((d-89)/22)**2))-14*Math.max(0,1-d*d/7700)+29*Math.exp(-d*d/520)
 if(i===11)return 45*smoothstep(abs(x+28*sin(z*.022)),35,88)+12*n
 if(i===10)return n*4+Math.max(0,d-135)*.14*(1+.55*n)
 return 6*n+9*Math.exp(-((fracture*5)**2))-5*Math.exp(-((fracture*16)**2))
}
function height(i,x,z){
 const tx=x/9+90,tz=z/9+90,ix=Math.floor(tx),iz=Math.floor(tz)
 const a=tx-ix,b=tz-iz,X=(ix-90)*9,Z=(iz-90)*9
 const B=level(i,X+9,Z),C=level(i,X,Z+9)
 return a+b<1?level(i,X,Z)*(1-a-b)+B*a+C*b:level(i,X+9,Z+9)*(a+b-1)+B*(1-b)+C*(1-a)
}
export function resetFlight(i){
 return {i,turnRate:0,x:0,z:210,y:height(i,0,210)+(i===0?18:i===7?128:64),heading:.12,pitch:i===0?.038:-.24,roll:0,speed:19,clearance:i===0?18:i===7?128:64,auto:true,keys:{},step:0,dist:0,bearing:0,paused:false,elapsed:0,edge:false}
}
const wrap=a=>atan2(sin(a),cos(a))
export function advance(g,dt){
 const input=(a,b)=>Number(!!g.keys[a])-Number(!!g.keys[b])
 const [tx,tz]=sites[g.step%3],turn=input('d','a'),throttle=input('w','s'),vertical=input('e','q')
 const target=atan2(tx-g.x,g.z-tz)
 const steering=g.auto?clamp(wrap(target-g.heading)*2,-1,1):turn
 g.roll+=(-steering*.19-g.roll)*(1-Math.exp(-dt*4))
 g.turnRate=(g.turnRate||0)+(steering-(g.turnRate||0))*(1-Math.exp(-dt*10))
 g.heading=wrap(g.heading+dt*g.turnRate*1.04)
 g.speed=clamp(g.speed+dt*throttle*23,0,72)
 g.clearance=clamp(g.clearance+vertical*dt*42,g.i?12:3,220)
 let X=g.x+sin(g.heading)*g.speed*dt,Z=g.z-cos(g.heading)*g.speed*dt
 g.edge=hypot(X,Z)>430
 if(g.edge){if(!g.auto)g.speed=0}
 else {g.x=X;g.z=Z}
 const floor=height(g.i,g.x,g.z)
 g.y=Math.max(floor+6,g.y+(floor+g.clearance-g.y)*(1-Math.exp(-dt*3.6)))
 g.alt=g.y-floor
 g.elapsed+=dt
 g.dist=hypot(tx-g.x,tz-g.z)
 g.bearing=wrap(target-g.heading)
 if(g.dist<26&&g.step<3){
 g.step++
 if(g.step===3){g.speed=0;g.auto=false}
 }
}
function buildWorld(g,assets){
 const {root,i}=g,loc=destinations[i]
 let seed=i*2+167
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 const mesh=(geo,mat,x=0,y=0,z=0)=>{
 const o=new T.Mesh(geo,mat);o.position.set(x,y,z);root.add(o);return o
 }
 const lit=(color,map=null)=>new T.MeshStandardMaterial({color,map,roughness:.85})
 const flat=(color,map=null)=>new T.MeshBasicMaterial({color,map})
 function giant(map,r,x,y,z,tilt){
 const planet=mesh(new T.SphereGeometry(r,112,64),lit(0xffffff,assets(map)),x,y,z)
 planet.rotation.z=tilt;planet.rotation.y=-1.35;g.planet=planet
 }
 if(i===0){
 giant('saturn',463,190,0,-1260,-.03)
 const bands=new T.PlaneGeometry(3600,2300,64,230)
 const p=bands.attributes.position,colors=[]
 for(let j=0;j<p.count;j++){
 let x=p.getX(j),z=-p.getY(j),u=hypot(x-190,z+1260)
 let t=(.22+.54*Math.pow(sin(.067*u+.6*sin(u*.045)),2)+random()*.2)*smoothstep(abs(u-1110),19,33)*smoothstep(u,610,759)*(1-smoothstep(u,1690,1735))
 colors.push(t,t*.91,t*.8)
 }
 bands.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const ring=mesh(bands,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,color:0xbdb6ad}))
 ring.rotation.x=-PI/2
 }else{
 if(i===2)giant('jupiter',211,209,217,-1020,.3)
 if(i===3)giant('saturn',245,-190,241,-1060,-.47)
 const geo=new T.PlaneGeometry(1620,1620,180,180)
 const p=geo.attributes.position,uv=geo.attributes.uv,colors=[]
 for(let j=0;j<p.count;j++){
 let x=p.getX(j),z=-p.getY(j),h=level(i,x,z)
 p.setZ(j,h)
 let shade=.92+.08*random()
 if(i===2||i===3)shade=(h+22)/21*(.32+.68*smoothstep(abs(sin(x*.029+z*.016+.25*sin(x*.03))),0,.18))
 if(i===4&&h<=0)shade=.14
 if(i===7)shade=1.5
 if(i===10)shade=1.1+sin(x*.03+sin(z*.043))*sin(.04*z+sin(x*.03))*.15
 if(loc.cloud){
 const d=hypot(x+84,z+125),a=atan2(z+125,x+84)+4*Math.exp(-d/140)
 uv.setXY(j,.48+d*cos(a)/1550,.51-d*sin(a)/950)
 shade*=(.76+.48*smoothstep(d,12,86))*(.88+.17*sin(d*.2+4*a)+.08*cos(d*.095-3*a))
 }else if(i===7)uv.setXY(j,.565+x/3450,.694-z/1900)
 else if(i!==10)uv.setXY(j,x/166,z/166)
 colors.push(shade,shade,shade)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
 const mat=(i===7?flat:lit)(loc.tint,assets(loc.map));mat.vertexColors=true
 const ground=mesh(geo,mat);ground.rotation.x=-PI/2
 if(i===4){
 const sea=new T.PlaneGeometry(1620,1620,155,155)
 mesh(sea,flat(0x241d1a),0,.21,0).rotation.x=-PI/2
 }
 }
 if(!loc.cloud&&i!==7){
 const forms=rubble(i),materials=(i===0||i===2||i===3||i===10?[0xc8d6e3,0x98b4cf,0xffefd8]:[0x665842,0x928373,0x4b413d]).map(c=>lit(c))
 const count=i===0?1250:520
 for(let j=0;j<count;j++){
 let x=random()*980-490,z=random()*980-490,h=height(i,x,z),s=.35+random()**4*(i===0?8:6)
 if(i===4&&h<1)continue
 const b=mesh(forms[j%9],materials[j%3],x,i===0?random()**2*13:h,z)
 b.rotation.set(random(),random(),random());b.scale.set(s*1.3,s*(i===0?.9:.62),s)
 }
 }
 if(i===3||i===0||i===7){
 const n=i===3?3600:i===0?18000:6500,points=new T.BufferGeometry(),pos=new Float32Array(3*n),col=[]
 for(let j=0;j<n;j++){
 const [x,z]=sites[j%3],h=random()
 if(i===3){pos.set([x+(random()-.5)*(h*54+6),h*119,z+(random()-.5)*(h*43+7)],3*j)}
 else if(i===0)pos.set([random()*1400-700,random()**3*18,random()*1350-670],3*j)
 else{let xx=random()*1250-625;pos.set([xx,52+h*116+sin(.009*xx)*20,-215+sin(xx*.016)*71+random()*10],3*j)}
 col.push(.6,(1-h)*.95+.06,1)
 }
 points.setAttribute('position',new T.BufferAttribute(pos,3));points.setAttribute('color',new T.Float32BufferAttribute(col,3))
 const drops=new T.Points(points,new T.PointsMaterial({size:i===7?2.4:.84,color:i===7?0x39ffac:0xd8e4ff,vertexColors:true,transparent:true,opacity:i===7?.21:.74,depthWrite:false,blending:T.AdditiveBlending}))
 root.add(drops);g.drops=drops
 }
}
function paintSky(g,c,cam){
 const loc=destinations[g.i]
 const focal=384/Math.tan(cam.fov*PI/360),h=384+focal*Math.tan(g.pitch)
 c.save();c.fillStyle=loc.zenith;c.fillRect(0,0,1280,768)
 c.translate(640,384);c.rotate(-g.roll);c.translate(-640,-384)
 const sky=c.createLinearGradient(0,h-500,0,h+110)
 sky.addColorStop(0,loc.zenith);sky.addColorStop(g.i===7?.985:.81,loc.horizon);sky.addColorStop(1,loc.horizon)
 c.fillStyle=sky;c.fillRect(-200,-250,1680,1300)
 c.restore()
 cam.updateMatrixWorld()
 if(g.i===7){
 c.save();c.globalCompositeOperation='lighter'
 for(let j=0;j<1100;j++){
 const x=j*1.2-660,phase=x*.01+g.elapsed*.23
 const y=9+24*cos(phase)+6*sin(phase*3),z=-320+81*sin(phase*1.8)
 const start=new T.Vector3(x,y,z).project(cam),end=new T.Vector3(x,y+102+25*sin(phase*5),z).project(cam)
 if(start.z>1||end.z>1||abs(start.x)>1.2)continue
 const a=(start.x+1)*640,b=(1-start.y)*384,u=(end.x+1)*640,v=(1-end.y)*384
 const pulse=c.createLinearGradient(a,b,u,v)
 pulse.addColorStop(0,'#13ff9700');pulse.addColorStop(.12,'#32ffa737');pulse.addColorStop(.48,'#2bd99d17');pulse.addColorStop(1,'#bc53e700')
 c.globalAlpha=.82+.15*sin(phase*81)
 c.beginPath();c.moveTo(a,b);c.lineTo(u,v);c.strokeStyle=pulse;c.lineWidth=2.85;c.stroke()
 }
 c.restore()
 }
 if(g.i===3){
 c.save();c.globalCompositeOperation='lighter'
 for(const [x,z] of sites)for(let j=0;j<66;j++){
 const h=j*2
 const v=new T.Vector3(x+sin(j*2.7)*h*.052,h,z).project(cam)
 if(v.z>1||abs(v.x)>1.4||abs(v.y)>1.4)continue
 const a=640+640*v.x,b=384-384*v.y,r=Math.min(180,(8+h*.34)*focal/hypot(cam.position.x-x,cam.position.z-z))
 const plume=c.createRadialGradient(a,b,0,a,b,r)
 plume.addColorStop(0,'#d2efff40');plume.addColorStop(1,'#72cdff00')
 c.fillStyle=plume;c.globalAlpha=(1-j/66)**2;c.fillRect(a-r,b-r,2*r,2*r)
 }
 c.restore()
 }
 const project=v=>v.clone().multiplyScalar(500).add(cam.position).project(cam)
 if(loc.fog<.002){
 c.fillStyle='#fff7f2'
 for(const star of g.stars){
 const v=project(star)
 if(v.z>1||v.z<0||abs(v.x)>1||abs(v.y)>1)continue
 c.globalAlpha=.4+.55*abs(star.y)
 c.fillRect(640+640*v.x,384-384*v.y,1.4,1.4)
 }
 c.globalAlpha=1
 }
 const v=project(new T.Vector3(-.49,.24,-.88))
 if(v.z<1&&v.z>0&&g.i!==7){
 c.save();c.translate(640+640*v.x,384-384*v.y);c.scale(1280/(768*cam.aspect),1)
 const r=loc.fog>=.002?260:g.i===6?94:44
 const halo=c.createRadialGradient(0,0,0,0,0,r)
 halo.addColorStop(0,'#ffffee');halo.addColorStop(.09,'#fff3cfb2');halo.addColorStop(1,'#ffd8a300')
 c.fillStyle=halo;c.fillRect(-r,-r,2*r,2*r)
 c.beginPath();c.arc(0,0,g.i===6?11:3,0,PI*2);c.fillStyle='#ffffee';c.fill();c.restore()
 }
}
export function createMode(){
 const root=new T.Group(),assets=new Map(),loader=new T.TextureLoader()
 const sky=document.createElement('canvas');sky.width=1280;sky.height=768
 const c=sky.getContext('2d'),bg=new T.CanvasTexture(sky);bg.colorSpace=T.SRGBColorSpace;bg.generateMipmaps=false;bg.minFilter=T.LinearFilter
 let lastSky='',mounted=false,drag,sceneRef,camRef,initialFov
 let completed=[]
 try{const saved=JSON.parse(localStorage.getItem('beyond.flight.v1'));if(Array.isArray(saved))completed=saved}catch{}
 const events=new AbortController(),on=(el,key,fn)=>el.addEventListener(key,fn,{signal:events.signal})
 const g={root,completed,stars:Array.from({length:2800},()=>new T.Vector3().randomDirection()),select,update,dispose,key}
 function texture(name){
 if(!assets.has(name)){
 const t=loader.load('./maps/'+name+'.jpg');t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.anisotropy=4;assets.set(name,t)
 }
 return assets.get(name)
 }
 function clear(){
 const unique=new Set()
 root.traverse(o=>{if(o.geometry){unique.add(o.geometry);unique.add(o.material)}})
 unique.forEach(item=>item.dispose());root.clear();g.drops=g.planet=null
 }
 function select(i){
 if(!destinations[i])return
 clear();Object.assign(g,resetFlight(i));g.alt=g.clearance;drag=null;lastSky=''
 buildWorld(g,texture)
 }
 function key(k,down){
 if(down){g.auto=false;g.paused=false}
 g.keys[k]=down
 }
 function bind(canvas){
 const remap={arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'}
 function keys(e){
 const k=remap[e.key.toLowerCase()]||e.key.toLowerCase()
 if(!['w','a','s','d','e','q'].includes(k)||e.target.tagName==='SELECT')return
 e.preventDefault();key(k,e.type==='keydown')
 }
 on(window,'keydown',keys);on(window,'keyup',keys);on(window,'blur',()=>{g.keys={};drag=null})
 on(canvas,'pointerdown',e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];g.auto=false})
 on(canvas,'pointermove',e=>{if(!drag)return
 g.heading=wrap(g.heading-(e.clientX-drag[0])*.004)
 g.pitch=clamp(g.pitch+(e.clientY-drag[1])*.004,-1.26,1.1)
 drag=[e.clientX,e.clientY]})
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])on(canvas,ev,()=>drag=null)
 }
 function update(dt,cam,scene,light,hemi,canvas){
 if(!mounted){mounted=true;camRef=cam;sceneRef=scene;initialFov=cam.fov;bind(canvas)}
 const prev=g.step,loc=destinations[g.i]
 if(!g.paused)for(let left=Math.min(.18,dt);left>0;left-=1/90)advance(g,Math.min(left,1/90))
 if(g.step===3&&prev<3&&!g.completed.includes(g.i)){
 g.completed.push(g.i)
 try{localStorage.setItem('beyond.flight.v1',JSON.stringify(g.completed))}catch{}
 }
 const fov=cam.aspect<1?83:64
 if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}
 cam.position.set(g.x,g.y,g.z);cam.rotation.set(g.pitch,-g.heading,g.roll,'YXZ')
 scene.background=bg
 if(!scene.fog?.isFogExp2)scene.fog=new T.FogExp2()
 scene.fog.color.set(loc.horizon);scene.fog.density=loc.fog
 const skyKey=[g.i,g.i===3||g.i===7?g.elapsed.toFixed(1):0,cam.aspect,g.heading.toFixed(3),g.roll.toFixed(3),g.pitch.toFixed(3)].join()
 if(lastSky!==skyKey){paintSky(g,c,cam);bg.needsUpdate=true;lastSky=skyKey}
 if(g.planet)g.planet.rotation.y=-1.35+g.elapsed*.009
 if(g.drops&&g.i===3&&!g.paused){
 const p=g.drops.geometry.attributes.position
 for(let i=0;i<p.count;i++)p.setY(i,(p.getY(i)+dt*(13+i%15))%119)
 p.needsUpdate=true
 }
 light.position.set(-82,51,29);light.intensity=3.3;hemi.intensity=g.i===0?.65:1.3
 }
 function dispose(){
 events.abort();clear();bg.dispose();assets.forEach(t=>t.dispose())
 if(sceneRef?.background===bg){sceneRef.background=null;sceneRef.fog=null}
 if(camRef){camRef.fov=initialFov;camRef.updateProjectionMatrix()}
 }
 select(0)
 return g
}
