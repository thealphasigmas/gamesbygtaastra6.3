import {schoolFlight,stepSchool,hover,marker,padX,rewind} from './landingSchool.js'
import * as T from 'three'
import {vikram} from './surface.js'
import {makeMoon} from './terrain.js'

// Fictional precision landing exercise. SI units, lunar gravity and a
// variable-mass, vertically stabilised vehicle with independent translation jets.
const G=1.62,DRY=840,MAX_FORCE=3600,EXHAUST=2900,limit=T.MathUtils.clamp
export function initialFlight(challenge=false){
 return {
  x:challenge?-11:7,z:challenge?16:12,y:challenge?38:28,
  vx:challenge?1.2:0,vz:challenge?-.8:0,vy:challenge?-3:-1.7,
  time:0,keys:{},fuel:challenge?21:34,challenge,fault:false,
  power:0,auto:true,mode:'ready',throttle:0,reason:'',score:0
 }
}
export function hoverSetting(g){
 if(g.lesson!=null)return hover(g)
 return G*(DRY+g.fuel)/MAX_FORCE/(g.fault?.72:1)
}
export function advance(g,dt){
 if(g.lesson!=null)return stepSchool(g,dt)
 if(g.mode!=='flying')return
 const n=Math.ceil(dt*90)
 for(let i=0;i<n&&g.mode==='flying';i++){
 const h=dt/n,k=g.keys,axis=(a,b)=>Number(!!k[a])-Number(!!k[b])
 g.time+=h
 if(g.challenge&&!g.fault&&g.y<18){g.fault=true;g.vx-=.84;g.vz+=.48}
 const mass=DRY+g.fuel,force=MAX_FORCE*(g.fault?.72:1)
 let x=axis('d','a'),z=axis('s','w')
 if(g.auto){
 x=-g.x*.34-g.vx*1.12
 z=-g.z*.34-g.vz*1.12
 const target=-limit(.27*g.y+.22,.3,2.7)
 const hold=g.y<5&&Math.hypot(g.x,g.z)>1.4
 const acc=limit(((hold?0:target)-g.vy)*1.55,-G,2.5)
 g.throttle=limit((G+acc)*mass/force,0,1)
 }else{
 g.throttle=limit(g.throttle+h*.55*axis('r','f'),0,1)
 if(k[' ']){
 x=-g.vx*1.7;z=-g.vz*1.7
 g.throttle=limit((G-g.vy*1.7)*mass/force,0,1)
 }
 }
 const planarScale=1.12/Math.max(1.12,Math.hypot(x,z))
 x*=planarScale;z*=planarScale
 const fuelRequired=(g.throttle*force+mass*Math.hypot(x,z))*h/EXHAUST
 const fraction=fuelRequired?Math.min(g.fuel/fuelRequired,1):1
 g.power=g.throttle*fraction
 g.fuel=Math.max(0,g.fuel-fuelRequired)
 const vertical=g.power*force/mass-G
 g.x+=h*(g.vx+.5*x*h*fraction);g.vx+=x*h*fraction
 g.z+=h*(g.vz+.5*z*h*fraction);g.vz+=z*h*fraction
 g.y+=h*(g.vy+.5*vertical*h);g.vy+=vertical*h
 const dist=Math.hypot(g.x,g.z),drift=Math.hypot(g.vx,g.vz)
 if(dist>33||g.y>85){g.mode='failed';g.reason='Outside the training area'}
 if(g.y<=0){
 g.y=0
 g.reason=Math.abs(g.vy)>1.5?'Vertical speed exceeded 1.5 m/s':drift>.8?'Drift exceeded 0.8 m/s':dist>2.5?'Missed the 2.5 m target zone':'All four legs down'
 g.mode=dist<=2.5&&drift<=.8&&Math.abs(g.vy)<=1.5?'landed':'failed'
 g.score=Math.round(limit(100-12*dist-20*drift-10*Math.abs(g.vy),0,100))
 }
 if(g.mode!=='flying'){g.power=0;g.keys={}}
 }
}
const aliases={arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'}
export function createMode(){
 const root=new T.Group(),ground=makeMoon(),ship=vikram(),deck=new T.Group()
 ground.scale.setScalar(2.5);ground.position.y=-.14;ground.userData.lunar=false
 ground.material.color.setHex(0xb1b1b0)
 const {position:vert,uv}=ground.geometry.attributes
 for(let i=0;i<vert.count;i++){
 let a=vert.getX(i),b=vert.getY(i),r=Math.hypot(a,b)*2.5
 uv.setXY(i,.19+(a+.22*b+.19*Math.sin(b*1.7)+Math.cos(.74*a+.61*b)*.31)/56,.61+(b-.41*a+.29*Math.sin(a*.89-b*.6)+Math.cos(.4*b)*.5)/56)
 vert.setZ(i,vert.getZ(i)*T.MathUtils.smoothstep(r,9,26))
 }
 ground.geometry.computeVertexNormals()
 for(const rock of ground.children)rock.visible=rock.position.length()>4
 root.add(ground,ship,deck)
 const shape=(parent,geo,col,x,y,z,lit=false)=>{
 let obj=new T.Mesh(geo,lit?new T.MeshStandardMaterial({color:col,roughness:.84}):new T.MeshBasicMaterial({color:col}))
 obj.position.set(x,y,z);parent.add(obj);return obj
 }
 const block=(parent,w,h,d,c,x,y,z,lit)=>shape(parent,new T.BoxGeometry(w,h,d),c,x,y,z,lit)
 const pad=new T.Group()
 root.add(pad)
 const disk=(r,h,c,y)=>shape(pad,new T.CylinderGeometry(r,r,h,64),c,0,y,0,true)
 const deckLower=disk(5.6,.19,0x31383f,-.091),deckUpper=disk(5.18,.02,0x515960,.002)
 deckLower.receiveShadow=true
 function ring(r,w,y,c){
 const band=shape(pad,new T.BufferGeometry().copy(new T.RingGeometry(r-w,r,72)),c,0,y,0)
 band.rotation.x=-Math.PI/2;return band
 }
 ring(5.32,.085,.017,0xffaa54);const target=ring(2.5,.085,.021,0xffe1b6)
 for(let j=0;j<36;j++){
 let a=j*Math.PI/18,s=Math.sin(a),c=Math.cos(a)
 let stripe=block(pad,.34,.016,.11,0xe0e7df,s*4.79,.026,c*4.79);stripe.rotation.y=a
 if(j%3===0){
 block(pad,.14,.27,.14,0x353e49,s*5.48,.1,c*5.48,true)
 block(pad,.135,.066,.135,j%9?0xffb561:0x68fff3,s*5.48,.27,c*5.48)
 }
 }
 block(pad,.15,.01,1.6,0xdfe9e9,0,.024,0)
 block(pad,1.6,.01,.15,0xdfe9e9,0,.023,0)
 const prediction=ring(.67,.14,.07,0x65ffd9)
 const moonMap=ground.material.map
 let marsMap,current=-1,earthBody,stars
 const booster=new T.Group(),capsule=new T.Group(),wings=new T.Group(),vents=new T.Group()
 root.add(booster,capsule,wings,vents)
 const tube=(parent,r,t,h,c,y)=>shape(parent,new T.CylinderGeometry(r,t,h,32),c,0,y,0,true)
 tube(booster,.79,.79,7,0xcecec6,3.35)
 tube(booster,.81,.81,1,0x23292f,.26)
 tube(booster,.81,.81,.46,0x202732,6.63)
 tube(booster,.81,.81,.21,0xf3691d,5.8)
 tube(booster,.36,.5,.54,0x41454a,-.47)
 for(let s of [-1,1])for(let t of [-1,1]){
 const leg=block(booster,.16,2.74,.14,0x2c313a,s*1.1,.29,t*1.1,true)
 leg.rotation.set(-.34*t,0,.36*s)
 block(booster,.55,.09,.55,0x1e232b,s*1.56,-.85,t*1.56,true)
 block(booster,.37,.46,.95,0x252a32,s*.89,6,t*.82,true)
 const vent=shape(vents,new T.CylinderGeometry(1.2,4.3,2.7,14),0x412726,s*10,.88,t*9,true)
 shape(vents,new T.CylinderGeometry(1.16,1,.12,14),0xff6824,s*10,2.26,t*9)
 }
 const plume=shape(booster,new T.CylinderGeometry(.38,.05,1,12),0xffc357,0,-1,0)
 tube(capsule,.52,1.28,1.53,0xddd6c0,0)
 tube(capsule,1.28,1.2,.19,0x151a23,-.82)
 tube(capsule,.49,.52,.28,0x31363e,.88)
 for(let i=0;i<12;i++){
 const a=i*Math.PI/6
 const canopy=shape(capsule,new T.SphereGeometry(3.95,5,12,a,Math.PI/6,0,1.36),i%2?0xf6f0dd:0xff5720,0,7,0,true)
 canopy.material.side=T.DoubleSide
 const cord=block(capsule,.022,8.14,.022,0xe5dfd9,-2*Math.cos(a),4.27,2*Math.sin(a))
 cord.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(-3.8*Math.cos(a),7,3.8*Math.sin(a)).normalize())
 }
 const water=shape(root,new T.PlaneGeometry(640,640,120,120),0x146280,0,-.35,0,true)
 water.rotation.x=-Math.PI/2
 const p=water.geometry.attributes.position
 for(let i=0;i<p.count;i++)p.setZ(i,.22*Math.sin(i*15.5))
 water.geometry.computeVertexNormals();water.material.flatShading=true
 block(wings,46,.6,.82,0x999b9f,0,-1,0,true)
 for(let side of [-1,1])for(let j=0;j<6;j++){
 block(wings,2.6,.21,15,0x384487,side*(7.5+j*2.7),-.62,0,true)
 block(wings,2.6,.24,.08,0xcbd8e4,side*(7.5+j*2.7),-.61,0)
 }
 const shadow=shape(root,new T.CircleGeometry(1.13,18),0x151920,0,.044,0);shadow.rotation.x=-Math.PI/2
 const jets=[]
 for(let x of [-1,1])for(let z of [-1,1]){
 const flame=shape(ship,new T.CylinderGeometry(.068,.012,1,9),0xffdc9c,.48*x,-.6,.48*z)
 jets.push(flame)
 }
 for(let side of [-1,1]){
 let beam=block(deck,.16,.92,.07,0x252e3b,.55*side,0,-1,true)
 beam.rotation.z=-side*.18
 block(deck,1.6,.13,.12,0x17202c,0,side*.42,-1,true)
 block(deck,1.45,.018,.08,0x566673,0,side*.363,-1,true)
 for(let j=0;j<9;j++){
 let y=j*.08-.32,edge=side*(.519+y*.18)
 shape(deck,new T.SphereGeometry(.009,7,5),0x78838e,edge,y,-.957,true)
 block(deck,.028,.004,.019,0x9ab7c0,side*(.468+y*.18),y,-.973)
 }
 }
 for(let j=-7;j<=7;j++){
 block(deck,.058,.044,.025,0x323b4b,j*.067,-.343,-.92,true)
 block(deck,.031,.005,.01,j%3?0x71f0cf:0xffac62,j*.067,-.335,-.903)
 }
 const indicators=[]
 for(let side of [-1,1]){
 const needle=block(deck,.052,.01,.025,side<0?0x7dfff0:0xffb765,0,0,-.945)
 indicators.push(needle)
 }
 const caution=block(deck,.084,.008,.015,0xff5c30,0,.342,-.905)
 const g={...schoolFlight(),root,view:0,rewind(){rewind(g)},
 worlds(planets,points,group){
 earthBody=planets[3];stars=points
 earthBody.position.set(36,-154,-71);earthBody.scale.setScalar(124)
 group.add(earthBody);current=-1
 },
 reset(lesson=g.lesson,level=g.level){Object.assign(g,schoolFlight(lesson,level));g.throttle=hover(g)},
 pause(){if(g.mode==='flying'){g.mode='paused';g.keys={}}else if(['ready','paused'].includes(g.mode))g.mode='flying'},
 press(key,down){
 if(!down){delete g.keys[key];return}
 if(g.mode==='ready')g.mode='flying'
 if(g.mode!=='flying')return
 g.auto=false;g.keys[key]=true
 if(key===' ')g.throttle=hoverSetting(g)
 },
 assist(){if(g.level===2)return;g.keys={};g.auto=!g.auto;if(g.mode==='ready')g.mode='flying'},
 update(dt,cam,scene,light,hemi){
 advance(g,dt)
 if(!g.time&&g.mode==='ready')g.throttle=hoverSetting(g)
 const {y,z,view,lesson}=g
 const x=g.x+padX(g)
 pad.position.x=padX(g)
 target.scale.setScalar(g.radius/2.5)
 const spot=marker(g)
 prediction.visible=g.mode==='flying'||g.mode==='paused'
 prediction.position.set(spot.x,.07,spot.z);prediction.material.color.setHex(spot.color)
 if(current!==lesson){
 current=lesson
 const mars=lesson===1||lesson===6,earth=lesson===2||lesson===9
 if(mars&&!marsMap){
 marsMap=new T.TextureLoader().load('./maps/aeolis.jpg')
 marsMap.wrapS=marsMap.wrapT=T.RepeatWrapping;marsMap.colorSpace=T.SRGBColorSpace
 }
 ground.material.map=mars?marsMap:moonMap
 ground.material.color.setHex(mars?0xf5ad85:lesson===7?0x55504b:0xb1b1b0)
 ground.material.needsUpdate=true
 ground.visible=!earth&&lesson!==8
 if(earthBody){earthBody.visible=lesson===8;stars.visible=lesson===8||lesson===7}
 deckUpper.visible=deckLower.visible=lesson!==2
 water.visible=earth;wings.visible=lesson===8;vents.visible=lesson===6
 scene.fog=earth||mars?new T.FogExp2(earth?0x93bfd3:0xcf8962,earth?.003:lesson===6?.008:.005):null
 scene.background=scene.fog?.color??null
 }

 const onboard=view===1,nadir=view===2
 const fov=onboard?67:50
 if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}
 ship.position.set(x,y+.94,z);ship.visible=!onboard&&lesson!==2&&lesson!==9
 ship.rotation.set(g.vz*.032,0,-g.vx*.032)
 booster.visible=!onboard&&lesson===9;capsule.visible=!onboard&&lesson===2
 if(booster.visible||capsule.visible){
 const craft=booster.visible?booster:capsule
 craft.position.copy(ship.position);craft.rotation.copy(ship.rotation)
 plume.visible=g.power>.02;plume.scale.y=Math.min(y+.1,g.power*4);plume.position.y=-.74-plume.scale.y/2
 }
 for(const jet of jets){
 let len=Math.min(y+.25,g.power*(1.1+.17*Math.sin(63*g.time)))
 jet.visible=len>.025;jet.scale.y=len;jet.position.y=-.58-len/2
 }
 shadow.visible=Math.hypot(g.x,z)<4.55&&y<8
 shadow.position.set(x,.044,z);shadow.scale.setScalar(1-y*.07)
 deck.visible=onboard
 const aspect=cam.aspect
 if(onboard){
 cam.position.set(x,y+.63,z);cam.rotation.set(-Math.PI/2,0,0)
 const gauges=[g.mode==='flying'?g.power:g.throttle,g.fuel/g.initialFuel]
 for(let idx=0;idx<2;idx++){
 const pos=gauges[idx]*.64-.32
 indicators[idx].position.set((idx===0?-1:1)*(.459+pos*.18),pos,-.945)
 }
 caution.visible=(g.fault||g.fuel<6||g.y<8&&g.vy< -1.5)&&Math.sin(g.time*9)>0
 deck.position.copy(cam.position);deck.quaternion.copy(cam.quaternion);deck.scale.set(aspect*1.259,1.635,1).multiplyScalar(.32)
 }else if(nadir){
 cam.position.set(x*.55,y+Math.max(10,Math.hypot(x,z)*1.3/Math.min(1,aspect)),z*.55);cam.rotation.set(-Math.PI/2,0,0)
 }else if(g.mode==='ready'){
 const distance=(lesson===2?17:lesson===9?12:5.3)/Math.min(aspect,1)
 cam.position.set(x+distance*.5,y+distance*.44,z+distance*.78)
 cam.lookAt(x,y+(lesson===2?5:lesson===9?4:1),z)
 cam.translateX(aspect>1.45?-distance*.12:0)
 cam.translateY(aspect<.9?-distance*.14:0)
 }else{
 const offset=Math.max(lesson===2?23:lesson===9?17:10,Math.hypot(x,z)*1.28/Math.min(1,aspect),y*.46)
 cam.position.set(x*.86,y+offset*.82,z+offset)
 cam.lookAt(x*.5,y*.56+(lesson===2?5:lesson===9?3:.35),z*.5-.62)
 }
 hemi.intensity=lesson===4?.18:.77;light.intensity=lesson===4?.43:4.8
 light.target.position.set(x,y,z);light.position.set(x-10,y+9,z+6)
 },
 dispose(){
 window.removeEventListener('keydown',key);window.removeEventListener('keyup',key)
 window.removeEventListener('blur',blur)
 const items=new Set([moonMap,marsMap].filter(Boolean))
 root.traverse(o=>{if(o.isMesh)for(let res of [o.geometry,o.material,o.material.map,o.material.bumpMap])if(res)items.add(res)})
 for(const r of items)r.dispose()
 }
 }
 function key(e){
 if(['INPUT','SELECT'].includes(e.target?.tagName))return
 let name=e.key.toLowerCase();name=aliases[name]||name
 if(name==='backspace'){e.preventDefault();if(!e.repeat&&e.type==='keydown')g.rewind();return}
 if(!['shift','r','f','w','s','a','d',' ','p','c','g'].includes(name))return
 e.preventDefault()
 if(e.repeat)return
 if(['p','c','g'].includes(name)){
 if(e.type==='keydown'){if(name==='p')g.pause();if(name==='c')g.view=(g.view+1)%3;if(name==='g')g.assist()}
 }else g.press(name,e.type==='keydown')
 }
 function blur(){if(g.mode==='flying')g.pause()}
 g.throttle=hover(g)
 window.addEventListener('keydown',key);window.addEventListener('keyup',key);window.addEventListener('blur',blur)
 return g
}
