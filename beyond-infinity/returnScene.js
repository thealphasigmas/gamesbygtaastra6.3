import {seatView} from './seatView.js'
import * as T from 'three'
import {software} from './cpu.js'
import {aim,clamp} from './heavyFlight.js'
export function returnScene(el,g){
 const canvas=document.createElement('canvas'),gpu=canvas.getContext('webgl2',{antialias:true})
 const r=gpu?new T.WebGLRenderer({canvas,antialias:true}):software()
 r.setPixelRatio(Math.min(devicePixelRatio,1.45));el.append(r.domElement)
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.01,1500)
 const group=p=>{const o=new T.Group();p.add(o);return o}
 const mat=(color,m=.24)=>new T.MeshStandardMaterial({color,metalness:m,roughness:.48})
 const mesh=(p,geo,m,x=0,y=0,z=0)=>{let o=new T.Mesh(geo,m);p.add(o);o.position.set(x,y,z);return o}
 const tube=(p,m,y,a,b,h,x=0,z=0)=>mesh(p,new T.CylinderGeometry(a,b,h,32),m,x,y,z)
 const box=(p,m,x,y,z,a,b,c)=>mesh(p,new T.BoxGeometry(a,b,c),m,x,y,z)
 const white=mat(0xeeeae1),steel=mat(0xa1a7ae,.57),black=mat(0x18202a),orange=mat(0xd65a25),foil=mat(0xba8741,.53),glass=mat(0x213444,.7)
 const light=new T.DirectionalLight(0xfff1dc,3.7);light.position.set(8,6,5);scene.add(light,new T.HemisphereLight(0xc7daff,0xaa8e7b,1.65))
 const load=s=>{let a=new T.TextureLoader().load('./maps/'+s+'.jpg');a.colorSpace=T.SRGBColorSpace;return a}
 const sky=document.createElement('canvas');sky.width=1400;sky.height=900
 const c=sky.getContext('2d'),bg=new T.CanvasTexture(sky);bg.colorSpace=T.SRGBColorSpace;scene.background=bg
 let old=''
 function paint(k){
  if(old===k)return
  old=k
  const stops=k==='mars'?['#4d4140','#ce9470','#f3b988']:k==='blue'?['#123864','#84b2dc','#e1ebef']:k==='entry'?['#030711','#12305a','#ed9876']:['#010204','#03060b','#080e18']
  let grad=c.createLinearGradient(0,0,0,900);stops.forEach((v,i)=>grad.addColorStop(i/2,v));c.fillStyle=grad;c.fillRect(0,0,1400,900)
  if(k==='space'||k==='entry')for(let j=0;j<1100;j++){c.fillStyle='rgba(221,237,255,'+(.23+.6*Math.sin(43*j)**2)+')';c.fillRect(700+699*Math.sin(45*j),450+449*Math.cos(37*j),j%7?1:2,1.3)}
  bg.needsUpdate=true
 }
 const worlds=['mars','earth_daymap'].map((s,i)=>{
  const planet=mesh(scene,new T.SphereGeometry(1,72,48),new T.MeshStandardMaterial({map:load(s),roughness:1}))
  if(i&&gpu)mesh(planet,new T.SphereGeometry(1.009,64,40),new T.MeshStandardMaterial({map:load('earth_clouds'),transparent:true,blending:T.AdditiveBlending,opacity:.68,depthWrite:false}))
  return planet
 })
 // Bake a combined day/cloud map on the software path, which lacks additive blending.
 if(!gpu){
  const earth=worlds[1],base=earth.material.map,clouds=load('earth_clouds')
  const merge=()=>{
   if(!base.image?.width||!clouds.image?.width||earth.material.map!==base)return
   const layer=document.createElement('canvas');layer.width=2048;layer.height=1024
   const pen=layer.getContext('2d')
   pen.drawImage(base.image,0,0,2048,1024);pen.globalCompositeOperation='screen';pen.globalAlpha=.84
   pen.drawImage(clouds.image,0,0,2048,1024)
   earth.material.map=new T.CanvasTexture(layer);base.dispose();clouds.dispose()
  }
  base.onUpdate=merge
  worlds[1].userData.merge=merge
 }
 const land=group(scene),ground=load('aeolis')
 ground.wrapS=ground.wrapT=T.RepeatWrapping;ground.repeat.set(26,26)
 mesh(land,new T.PlaneGeometry(600,600,28,28),new T.MeshStandardMaterial({map:ground})).rotation.x=-Math.PI/2
 const cliff=new T.PlaneGeometry(1,1,220,22),cp=cliff.attributes.position
 for(let j=0;j<cp.count;j++){
  const u=cp.getX(j)*Math.PI*2,v=cp.getY(j)+.5
  const shoulder=10+Math.sin(7*u)*2+Math.cos(14*u)*1.6+Math.cos(24*u)*.63+Math.sin(60*u)*.44
  const radius=68+36*v+2*Math.sin(13*u+v*4)+.85*Math.cos(42*v+u*8)
  cp.setXYZ(j,radius*Math.sin(u),-1+v*shoulder+v*Math.sin(33*v+u*7)*.34,radius*Math.cos(u))
 }
 cliff.computeVertexNormals()
 const sandstone=ground.clone();sandstone.repeat.set(13,1);sandstone.needsUpdate=true
 mesh(land,cliff,new T.MeshStandardMaterial({map:sandstone,color:0xb99583,side:T.DoubleSide}))
 const haze=new T.FogExp2(0xdc9d78,.012)
 for(let j=0;j<28;j++){
  const a=j*Math.PI/14
  box(land,j%2?steel:white,4.4*Math.cos(a),.543,4.4*Math.sin(a),.39,.02,.12).rotation.y=-a
 }
 tube(land,black,.24,5,5,.48);tube(land,steel,.5,4.8,4.8,.06)
 const tower=group(land);tower.position.set(-3.1,0,-1.5)
 for(const x of [-.5,.5])for(const z of [-.5,.5])box(tower,steel,x,6,z,.105,12,.105)
 for(let i=0;i<10;i++){
  box(tower,i%3?black:orange,0,i*1.21+.5,0,1.32,.11,1.32)
  box(tower,steel,0,i*1.21+1.08,.5,.07,1.55,.075).rotation.z=i%2?.7:-.7
 }
 const ocean=group(scene),grid=new T.PlaneGeometry(160,160,124,124),wp=grid.attributes.position
 for(let i=0;i<wp.count;i++)wp.setZ(i,.048*Math.sin(wp.getX(i)*4+wp.getY(i))+.026*Math.cos(i*34))
 grid.computeVertexNormals()
 mesh(ocean,grid,new T.MeshStandardMaterial({color:0x17638b,flatShading:true,roughness:.32})).rotation.x=-Math.PI/2
 const craft=group(scene),core=group(craft),upper=group(craft),service=group(craft),pod=group(craft),jets=[]
 const flame=new T.MeshBasicMaterial({color:0xffb15a}),bright=new T.MeshBasicMaterial({color:0xfff3cc})
 function motor(p,y,r,phase,x=0,z=0){
  tube(p,black,y,r*.52,r,r*1.6,x,z)
  for(let i=0;i<6;i++)tube(p,steel,y-r*(i*.25-.5),r*(.67+i*.07),r*(.67+i*.07),r*.05,x,z)
  const j=group(p);j.position.set(x,y-r*.76,z)
  tube(j,flame,-r*4,r*.91,.01,r*8);tube(j,bright,-r*1.8,r,.2*r,r*3.6)
  jets.push({j,phase})
 }
 function ribs(p,y,a,n){
  for(let i=0;i<n;i++)tube(p,i%4?steel:black,y+i*.08,a,a,.028)
 }
 tube(core,orange,-8.83,.86,.86,6.8);tube(core,white,-11.92,.87,.87,.68)
 tube(core,white,-6,.87,.87,1.12);tube(core,black,-5.32,.865,.865,.24)
 for(let a=0;a<8;a++){
  const b=group(core);b.rotation.y=a*.7854
  box(b,a%2?steel:white,0,-8.82,.856,.052,5.5,.065)
  if(a%2===0)motor(b,-12.5,.298,3,0,.43)
  box(b,black,0,-5.87,.86,.28,.49,.045)
 }
 ribs(core,-11.59,.869,4);ribs(core,-6.75,.873,4)
 const twins=[-1,1].map(sign=>{
  const b=group(craft);tube(b,white,-8.93,.423,.423,6.57)
  tube(b,white,-5.13,.04,.423,1.05);tube(b,black,-12.15,.445,.445,.28)
  for(let i=0;i<7;i++)tube(b,i===6?orange:steel,-11.78+i*.93,.433,.433,i===6?.31:.07)
  for(const y of [-11.7,-6.3])box(b,black,-sign*.5,y,0,.35,.18,.18)
  motor(b,-12.56,.32,1);return b
 })
 tube(upper,white,-3.8,.84,.84,2.68);tube(upper,steel,-2.21,.63,.84,.5)
 tube(upper,black,-4.86,.852,.852,.27);ribs(upper,-2.95,.855,5)
 motor(upper,-5.42,.44,6)
 tube(service,foil,-1.36,.61,.61,1.22);motor(service,-2.13,.23,9)
 for(let a=0;a<12;a++){
  const b=group(service);b.rotation.y=a*Math.PI/6
  box(b,a%3?white:steel,0,-1.32,.61,.289,1.04,.033)
  box(b,black,0,-1.02,.64,.14,.11,.045)
 }
 const shield=mat(0x372922)
 tube(pod,shield,-.69,.72,.64,.14);tube(pod,white,-.23,.32,.72,.81)
 tube(pod,black,.21,.29,.34,.11);tube(pod,steel,.291,.2,.27,.066)
 tube(pod,orange,-.51,.678,.718,.08)
 for(let a=0;a<8;a++){
  const b=group(pod);b.rotation.y=a*Math.PI/4
  box(b,black,0,-.112,.479,.224,.24,.025).rotation.x=-.45
  box(b,glass,0,-.108,.495,.175,.175,.02).rotation.x=-.45
 }
 const label=document.createElement('canvas');label.width=256;label.height=512
 const ink=label.getContext('2d'),badge=new T.CanvasTexture(label);badge.colorSpace=T.SRGBColorSpace
 mesh(core,new T.PlaneGeometry(.68,2.86),new T.MeshStandardMaterial({map:badge}),0,-8.8,.893)
 let printed
 const silk=group(craft)
 for(let i=0;i<3;i++){
  let p=group(silk),x=(i-1)*2.06,y=i===1?4.6:3.96
  for(let j=0;j<12;j++)mesh(p,new T.SphereGeometry(1.04,5,10,j*Math.PI/6,Math.PI/6,0,1.49),j%3?white:orange,x,y,0)
  for(const s of [-1,1]){
   const dx=x+s*.96,dy=y-.24
   tube(p,white,(y+.24)/2,.009,.009,Math.hypot(dx,dy),dx/2).rotation.z=-Math.atan2(dx,dy)
  }
 }
 const fire=group(pod)
 for(let i=0;i<32;i++){
  const a=i*Math.PI/16
  tube(fire,i%4?flame:bright,.09,.005,.085,1.63,.83*Math.sin(a),.83*Math.cos(a)).quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(.2*Math.sin(a),1,.2*Math.cos(a)).normalize())
 }
 let yaw=.29,tilt=.075,drag,zoom=1,prev=-1,since=0,dist=28,centreY=-6.25
 const seat=seatView(scene,cam,worlds,land,ocean)
 const view=r.domElement
 view.ondblclick=seat.home
 view.onpointerdown=e=>{drag=[e.clientX,e.clientY];view.setPointerCapture(e.pointerId)}
 view.onlostpointercapture=()=>drag=null
 view.onpointermove=e=>{if(drag&&g.seated){seat.drag(e.clientX-drag[0],e.clientY-drag[1]);drag=[e.clientX,e.clientY];return}if(drag){yaw-=(e.clientX-drag[0])*.008;tilt=clamp(tilt+(e.clientY-drag[1])*.004,-.58,.88);drag=[e.clientX,e.clientY]}}
 view.onwheel=e=>{e.preventDefault();if(g.seated)return;zoom=clamp(zoom*Math.exp(e.deltaY*.001),.72,1.7)}
 function resize(){if(!el.clientHeight)return;cam.aspect=el.clientWidth/el.clientHeight;cam.updateProjectionMatrix();r.setSize(el.clientWidth,el.clientHeight)}
 const observer=new ResizeObserver(resize);observer.observe(el);resize()
 function draw(dt){
  if(worlds[1].userData.merge)worlds[1].userData.merge()
  const {i,clock:t}=g,{f}=aim(g)
  if(prev!==i){since=0;prev=i}
  since+=dt
  if(printed!==g.name){
   printed=g.name;ink.fillStyle='#eeeae0';ink.fillRect(0,0,256,512)
   ink.fillStyle='#162535';ink.font='bold 70px sans-serif';ink.textAlign='center'
   ink.save();ink.translate(128,256);ink.rotate(-Math.PI/2);ink.fillText((g.name||'ARUNA').toUpperCase(),0,23,445);ink.restore();badge.needsUpdate=true
  }
  orange.color.setHex([0xcd5728,0x277386,0xc18c30][g.paint])
  paint(i<2&&g.h<8?'mars':i>=14?'blue':i===13&&f>.33?'entry':'space')
  land.visible=i<2&&g.h<8;scene.fog=land.visible?haze:null;land.position.y=-13.43-g.h*20
  ocean.visible=i>=15;ocean.position.y=-.63-g.h*13+Math.sin(t*2)*.04
  worlds.forEach((p,n)=>{
   p.visible=n?i>=8&&i<14:i>=1&&g.h>=8&&i<=8
   if(!p.visible)return
   const size=n?(i===8?1+15*f**3:i===9?16+55*f:75):i===8?55*(1-f)**5+.4:i===7?44:87
   p.scale.setScalar(size)
   p.position.set(n?i<10?-20:-6:12,n?i<10?4:-size-7:i===8?-13:-size-9,-89)
   if(i===8&&!n)p.position.x=50+f*50
   p.rotation.y=t*.022+(i===5?f*6.28:0)
  })
  const drop=(o,stage,sign=0)=>{
   let k=i===stage?Math.min(4,since):0
   o.visible=i<stage||i===stage&&k<4
   o.position.set(sign*(1.34+2*k),-k*k*1.8,0);o.rotation.z=(sign||1)*k*.19
  }
  twins.forEach((b,j)=>drop(b,3,j?1:-1));drop(core,5);drop(upper,8);drop(service,11)
  jets.forEach(({j,phase})=>{
   j.visible=phase===3&&i===2||((phase===3&&i>=1&&i<=3)||phase===i)&&g.power>0
   j.scale.y=(i===2?.72:g.power*.01)*(1+.09*Math.sin(37*t))
  })
  const angle=i===0?0:i<11?(g.pitch-90)*.015:i===11?-1.44:i===12?-1.44*(1-f):0
  craft.rotation.set(i>=14?.07*Math.sin(t):0,g.yaw*.025,angle+(i===13?g.yaw*.022:0))
  shield.color.setHex(i===13&&f<.85?0xe0581b:0x342828)
  fire.visible=i===13&&f>.1&&f<.86;fire.scale.y=.7+Math.sin(t*19)*.14
  silk.visible=i===14||i===15||i===16&&since<2.5
  silk.scale.setScalar(i===14?.37*clamp(since,0,1):i===16?Math.max(.001,1-since*.4):.37+.63*clamp(since,0,1))
  silk.position.y=i===16?-since*.6:0
  const centre=i<5?-6.25:i<8?-2.4:i<11?-1:i<14?-.23:i===14?.6:i===15?2.45:0
  centreY+=(centre-centreY)*Math.min(1,dt*2.2)
  craft.position.set(0,-centreY,0).applyQuaternion(craft.quaternion)
  land.position.y+=craft.position.y;ocean.position.y+=craft.position.y
  const reach=i<5?30:i<8?14:i<11?7.8:i<14?4.8:i===14?8:i===15?15:6
  dist+=(reach-dist)*Math.min(1,dt*2.2)
  const d=dist*zoom*Math.max(1,(i>2&&i<11?1.14:.68)/cam.aspect)
  const a=yaw+g.cam*1.57,elv=Math.max(i===0?-.14:i>=15?.055:-.58,tilt)
  cam.position.set(d*Math.sin(a)*Math.cos(elv),d*Math.sin(elv),d*Math.cos(a)*Math.cos(elv))
  cam.lookAt(0,0,0)
  craft.visible=!g.seated
  seat.draw(g,f,dt)
  r.render(scene,cam)
 }
 return {draw,dispose(){observer.disconnect();scene.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()});bg.dispose();r.dispose?.();view.remove()}}
}
