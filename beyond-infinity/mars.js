import {soil,rubble,stone,scree} from './terrain.js'
import {skyPaint,ridgeAvailable} from './climate.js'
import {attachDrive,groundY} from './drive.js'
import * as T from 'three'
import {nasa,rod,canopy} from './assets.js'
import {profile} from './flight.js'
const V=T.Vector3,pi=Math.PI,cl=x=>Math.max(0,Math.min(1,x)),ease=x=>cl(x)**2*(3-2*cl(x))
const loader=new T.TextureLoader()
function texture(name){
 const t=loader.load('./maps/'+name+'.jpg');t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.MirroredRepeatWrapping;return t
}
function part(root,g,c,x,y,z,metal=.32){
 const o=new T.Mesh(g,new T.MeshStandardMaterial({color:c,metalness:metal,roughness:.51,side:T.DoubleSide}))
 o.position.set(x,y,z);root.add(o);o.receiveShadow=true;o.castShadow=true;return o
}
function cyl(root,a,b,h,c,y,x=0,z=0){return part(root,new T.CylinderGeometry(a,b,h,48),c,x,y,z)}
function box(root,w,h,d,c,x,y,z){return part(root,new T.BoxGeometry(w,h,d),c,x,y,z)}
export function buildMars(){
 let root=new T.Group(),rig=new T.Group(),back=new T.Group(),shield=new T.Group(),crane=new T.Group(),rover=new T.Group()
 root.add(rig);rig.add(back,shield,crane,rover)
 const gold=0xc68b43,ivory=0xece5d9,metal=0x81868b,dark=0x332a27
 function tiles(mesh,burnt=false){
 const tile=document.createElement('canvas');tile.width=1536;tile.height=256
 let ctx=tile.getContext('2d')
 ctx.fillStyle=burnt?'#170d0a':'#8c8176';ctx.fillRect(0,0,1536,256)
 for(let j=0;j<4;j++)for(let i=-1;i<32;i++){
 let u=i*48+(j%2)*24,v=j*64,t=(burnt?54:225)+Math.sin(i*14+j*88)*(burnt?19:7)
 ctx.fillStyle='rgb('+t+','+(t-6)+','+(t-14)+')';ctx.fillRect(u,v,47,63)
 ctx.fillStyle='#0004';ctx.fillRect(u+3,v+4,2,3);ctx.fillRect(u+43,v+4,2,3)
 }
 let pixels=ctx.getImageData(0,0,1536,256)
 for(let i=0;i<pixels.data.length;i+=4){
 let noise=(Math.random()-.5)*(burnt?48:26)
 for(let k=0;k<3;k++)pixels.data[i+k]+=noise
 }
 ctx.putImageData(pixels,0,0)
 const t=new T.CanvasTexture(tile);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
 mesh.material.map=t;mesh.material.bumpMap=t;mesh.material.bumpScale=.006;mesh.material.roughness=.88;mesh.material.metalness=.09
 }
 tiles(cyl(back,1.46,2.25,1.45,0xffffff,.25))
 cyl(back,.57,.58,.12,dark,1.78);cyl(back,.51,.51,.07,ivory,1.86)
 for(let j=0;j<16;j++){
 let a=j*pi/8
 cyl(back,.025,.03,.046,metal,1.9,.46*Math.sin(a),.46*Math.cos(a))
 }
 for(let j=0;j<12;j++){
 const a=j*pi/6,x=Math.cos(a),z=Math.sin(a)
 let plate=box(back,.052,.22,.27,metal,2.025*x,-.073,2.025*z);plate.rotation.order='YXZ';plate.rotation.y=-a;plate.rotation.z=.52
 let motor=box(back,.084,.14,.17,dark,2.047*x,-.073,2.047*z);motor.rotation.order='YXZ';motor.rotation.y=-a;motor.rotation.z=.52
 }
 cyl(back,.72,1.46,.63,0xd5cabb,1.29);cyl(back,.65,.74,.15,metal,1.655)
 cyl(back,2.27,2.27,.07,metal,-.47)
 for(let i=0;i<30;i++){
 const a=i*pi/15,x=Math.cos(a),z=Math.sin(a)
 if(i%5===0)back.add(rod(new V(x*2.24,-.47,z*2.24),new V(x*1.46,.98,z*1.46),.009,0x928777))
 if(i%3===0){cyl(back,.12,.16,.09,dark,.99,1.35*x,1.35*z);let block=box(back,.18,.16,.28,0x6e6660,1.85*x,.22,1.85*z);block.rotation.y=-a}
 }
 cyl(shield,2.26,2.2,.16,0x655351,-.58);tiles(cyl(shield,2.2,.62,.56,0xffffff,-.94),true);cyl(shield,.62,.31,.08,dark,-1.25)
 const chute=canopy(7.8,15);back.add(chute);chute.position.y=1.71
 let engines=[]
 for(let x of [-1,1])for(let z of [-1,1]){
 box(crane,.75,.56,.64,gold,x*.92,.05,z*.92)
 part(crane,new T.SphereGeometry(.37,20,14),ivory,x*.94,.08,z*.57)
 for(let r of [-1,1]){
 let mount=new T.Group();crane.add(mount);mount.position.set(x*(1.29+.19*r),.06,1.05*z);mount.rotation.z=x*.39;mount.rotation.x=-z*.18
 cyl(mount,.066,.156,.31,0x4a4848,-.33);cyl(mount,.17,.165,.044,metal,-.49)
 for(let j=0;j<4;j++)cyl(mount,.093,.093,.048,j%2?metal:gold,-.18+.062*j)
 engines.push(mount)
 }
 crane.add(rod(new V(1.5*x,.02,1.02*z),new V(.36*x,.63,.48*z),.047,metal))
 crane.add(rod(new V(.86*x,.44,.97*z),new V(-.86*x,.44,.97*z),.05,ivory))
 }
 box(crane,1.67,.41,1.34,ivory,0,.15,0);cyl(crane,.68,.69,.18,gold,.47);cyl(crane,.48,.48,.13,metal,.63)
 for(let j=0;j<22;j++)box(crane,.035,.04,1.08,0x777579,(j-10)*.068,.381,0)
 const cables=[[.86,.67],[-.86,.67],[0,-.98],[.33,-.64]].map(([x,z],j)=>{let wire=cyl(rig,.014,.014,1,j===3?dark:ivory,0,x,z);return wire})
 let model=nasa(rover,'curiosity',2.8,0,0)
 const ground=new T.Group();root.add(ground)
 const geo=new T.PlaneGeometry(210,210,208,208),a=geo.attributes.position,uv=geo.attributes.uv
 let seed=931;function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
 for(let j=0;j<a.count;j++){
 let x=a.getX(j),y=a.getY(j),r=Math.hypot(x,y)
 a.setZ(j,groundY(x,-y)+ease((r-91)/14)*(3.4+1.7*Math.sin(x*.13+y*.07)+1.2*Math.cos(y*.19-x*.12)+.74*Math.sin(x*.71+y*.63)+.64*rand()))
 }
 geo.computeVertexNormals()
 
 const field=new T.Mesh(geo,soil('aeolis',17));field.rotation.x=-pi/2;field.userData.span=210;field.receiveShadow=true;ground.add(field)
 const base=a.array.slice(),scour=[],tint=new Float32Array(a.count),tones=new T.BufferAttribute(new Float32Array(a.count*3).fill(1),3)
 geo.setAttribute('color',tones);field.material.vertexColors=true
 for(let j=0;j<a.count;j++){
 let x=a.getX(j),z=a.getY(j),r=Math.hypot(Math.abs(x)-3.7,Math.abs(z)-2.35)
 // Bands of wind-sorted sand, bedrock and narrow dark drift margins.
 let vein=.29*x+.11*z+.85*Math.sin(.38*z-.055*x)+.24*Math.cos(.9*x+.53*z)
 let v=.92+.12*Math.sin(vein)+.085*Math.cos(.21*z-.09*x)-.17*Math.cos(vein*1.38)**12+.063*rand()
 tint[j]=v
 tones.setXYZ(j,v,v*.986,v*.969)
 if(r<3.3)scour.push([j,Math.exp(-.54*r*r)*(.64+.36*rand())])
 }
 let lastBlast=-1
 function disturb(amount){
 if(amount===lastBlast)return
 lastBlast=amount
 for(let [j,f] of scour){
 const force=f*amount
 a.setZ(j,base[j*3+2]-.112*force)
 tones.setXYZ(j,tint[j]*(1-force*.79),.986*tint[j]*(1-force*.69),.969*tint[j]*(1-force*.56))
 }
 a.needsUpdate=tones.needsUpdate=true;geo.computeVertexNormals()
 }
 const bank=scree(ground)
 const rockGeo=rubble(6),strata=[0x9f7159,0xc78f66,0xaa7557,0x806051,0xcf9a72].map(stone)
 function chunk(i,x,z,y,w,h,d,yaw,lean){
 const rock=new T.Mesh(rockGeo[i%9],strata[i%5])
 rock.position.set(x,y,z);rock.rotation.set(lean,yaw,.42*lean,'YXZ')
 rock.scale.set(w,h,d);rock.castShadow=rock.receiveShadow=true
 bank.place(rock)
 }
 for(let i=0;i<1120;i++){
 let angle=rand()*pi*2,r=2+rand()**1.31*90,size=.023+rand()**4*.29
 const x=Math.sin(angle)*r,z=Math.cos(angle)*r
 chunk(i,x,z,groundY(x,z),size*1.54,size*.76,size,rand()*pi,rand()*.56-.22)
 }
 // Layered sediment exposures beyond the edge of the driving area.
 for(let row=0;row<14;row++){
 const angle=row*.45+rand()*.12
 for(let i=0;i<6;i++){
 const a=angle+i*.028,r=87+rand()*2,x=r*Math.sin(a),z=r*Math.cos(a)
 const layers=2+Math.floor(4*rand())
 for(let j=0;j<layers;j++){
 const w=3.7-j*.36
 chunk(row*41+i*4+j,x+.16*j,z,groundY(x,z)+.38*j,w,.48,w*.52,-a,.04)
 }
 }
 }
 bank.bake()
 let terrain=texture('mars'),far=new T.Mesh(new T.SphereGeometry(180,92,64),new T.MeshBasicMaterial({map:terrain,color:0xffdcc1}));root.add(far)
 let sky=document.createElement('canvas');sky.width=1024;sky.height=768
 let skyTex=new T.CanvasTexture(sky);skyTex.colorSpace=T.SRGBColorSpace
 let c=sky.getContext('2d'),last=''
 function drawSky(p){
 let key=[Math.round(p*16)]
 if(last===key.join())return
 last=key.join()
 let g=c.createLinearGradient(0,0,0,768),f=ease((p-1.15)/2.6)
 function mix(a,b){return '#'+new T.Color(a).lerp(new T.Color(b),f).getHexString()}
 g.addColorStop(0,mix(0x030812,0x89503d));g.addColorStop(.57,mix(0x120d10,0xefbd8e));g.addColorStop(1,mix(0xd37a46,0xffddb1));c.fillStyle=g;c.fillRect(0,0,1024,768)
 skyTex.needsUpdate=true
 }
 let camera=new V(),target=new V()
 function pose(p,cam,controls,small,auto){
 let {index:i,q,height}=profile(p)
 if(p<6.85)drawSky(p)
 rig.visible=true;if(driveRoot)driveRoot.visible=false;field.userData.cx=field.userData.cz=0
 rig.rotation.z=-1.06*(1-ease((p-1.4)/1.8))+.055*Math.sin(p*9)*(1-ease(p-5))
 rig.rotation.y=.34*Math.sin(p*2)
 back.visible=p<6.55;back.position.set(22*ease((p-6)*1.5),25*ease((p-6)*1.7),0)
 chute.visible=p>=3;let open=ease((p-3)*3.9);chute.scale.set(.012+.988*open,.015+.985*ease((p-3)*6),.012+.988*open)
 chute.rotation.z=.055*Math.sin(p*8)
 shield.visible=p<4.74;shield.position.set(3*ease((p-4)*1.5),-15*cl((p-4)*1.22)**1.6,0);shield.rotation.z=2*cl(p-4)
 crane.visible=p>=4&&p<8.84;rover.visible=p>=4
 let gap=6.4*ease((p-7)*1.42),fly=ease((p-8)*1.2)
 crane.position.set(36*fly,.35*ease((p-5.94)*5)+.97*ease((p-7)*2)+14*fly,-15*fly);crane.rotation.z=-.66*fly
 let y=-1.02-gap;rover.position.y=y
 model.scale.y=model.scale.x*(.58+.42*ease(p-8.72))
 cables.forEach(w=>{w.visible=p>7&&p<8;w.position.y=(crane.position.y+y+.76)/2;w.scale.y=crane.position.y-y-.76})
 ground.visible=p>=6.85;ground.position.y=y+.035-Math.min(45,height);field.userData.contact=cl(1-height/4)
 far.visible=p<6.85;far.position.set(0,-181-Math.min(16,height*.00021),-78);far.rotation.set(1.38,1.07+p*.03,-.09)
 let angle=.7+p*.42,dist=10,cy=0,look=0
 if(i<3){angle=.23+.5*p;dist=11.9-2.3*Math.sin(p*1.08);cy=3.55+Math.sin(p*2.2)*1.55}
 else if(i<4){dist=11+45*ease(q*3);look=9*ease(q*3);cy=look-3;angle=1.3+q*.45}
 else if(i<6){dist=i===4?18+4*Math.sin(pi*q):10+3*q;cy=i===4?-6:-5+q*3;angle=.56+.64*(p-4);look=i===4?-2.62*Math.sin(q*pi):-.1}
 else if(i===6){dist=16-4*q;angle=1.2+q*1.9;cy=-2+5*q}
 else if(i===7){dist=13+7*ease(q*2);angle=3.1+.62*q;look=-gap*.52;cy=look+1.8}
 else {dist=11.2-3.6*ease((p-8)*1.25);angle=3.72+(p-8)*.94;look=y+1;cy=look+.92+.4*Math.cos(p*3)}
 let mult=small?Math.max(1,.84/cam.aspect):1
 target.set(0,look,0);camera.set(Math.sin(angle)*dist*mult,cy,Math.cos(angle)*dist*mult)
 if(auto){cam.position.copy(camera);controls.target.copy(target);cam.lookAt(target)}
 else {cam.position.add(target.clone().sub(controls.target));controls.target.copy(target)}
 return {engines,rig,crane,rover,ground}
 }
 let driver,driveRoot
 function run(d,dt,cam,small){
 if(!driver){driveRoot=new T.Group();root.add(driveRoot);driver=attachDrive(driveRoot,ground,sky)}
 rig.visible=far.visible=false;ground.visible=driveRoot.visible=true;ground.position.y=0;driver(d,dt,cam,small)
 }
 function environment(cam,f,p){
 disturb(ease((p-7.1)/.99))
 let key=[...cam.quaternion.toArray(),cam.zoom,cam.aspect,f.elevation,f.azimuth,f.opacity,ridgeAvailable()].join(',')
 if(key===last)return
 last=key;skyPaint(c,cam,f,driveRoot?.visible?null:2.62);skyTex.needsUpdate=true
 }
 return {root,skyTex,pose,run,environment}
}
