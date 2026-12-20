import * as C from './physics.js'
import * as T from './three.js'
const $=id=>document.getElementById(id), V=(...a)=>new T.Vector3(...a),pi=Math.PI,{sin,cos,max,min,abs,hypot}=Math,clamp=T.MathUtils.clamp
let seed=848,rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),rand=(a,b)=>a+(b-a)*rnd()
let walkMode=false,drivePick=false,route=null,lastWork=null,replayMode=false,frames=[],recordAt=0,playTime=0,returnFrame,quality='Auto',renderScale=1,adjustTime=0,frameAverage=22,frameSamples=0,job5=-1,jobStage=0,activePlot=-1,jobBusy=0,workAnim=0,slip=0,stuck=false,boost=0,blink=0,outriggers=false,washTime=0,drops=[],leak=0,leakPos=V(),idleClock=0
let avatar=V(),walkYaw=0,driveAngle=0,foot=0,showPins=true,frameSerial=0,soilRevision=0,recording=false,vehicleAction=false
const machines5=[
['Road roller','Compact a strip of gravel',16000,4],
['Concrete mixer','Pour a foundation slab',32000,6],
['Tower crane','Lift a pallet into place',65000,2],
['Mining excavator','Excavate with a wide bucket',52000,3],
['Motor grader','Cut and level a track',27000,5],
['Forklift','Pick up or lower pallets',12000,4],
['Water tanker','Spray the ground and suppress dust',19000,6],
['Skid steer','Scoop and tip soil in tight spaces',13000,5],
['Recovery truck','Winch a stranded machine',24000,6]]
const v5jobs=[
['Tractor rescue','Winch a bogged tractor onto firm ground.',12000,14,3,'Pull tractor'],
['Clear the landslide','Scoop and tip four loads of fallen rock.',25000,13,4,'Clear rocks'],
['Excavate a pool','Cut six sections with the mining bucket.',35000,9,6,'Excavate'],
['Pave the approach','Compact eight sections of village road.',50000,6,8,'Roll road'],
['Apartment demolition','Bring down the two-storey mill.',80000,0,100,'Crush wall'],
['Railway underpass','Excavate, pour the retaining walls and lift the deck.',150000,9,8,'Build underpass'],
['Build a dam','Place the foundations and build a spillway across the river.',500000,7,12,'Pour dam']]
const plotNames=['Starter home','Market house','Farmhouse','Footbridge','Storm drain','Site office']
const skillList=['Survey land','Lay foundation','Raise columns','Build walls','Place roof','Fit doors & windows']
const planPos=[[29,-11],[29,-4],[29,12],[22,-9],[13,1],[29,20]]
function qualitySet(q){
quality=company.quality=q;renderScale=q==='High'?1.22:q==='Performance'?.69:1
renderer.shadowMap.enabled=q!=='Performance';resize();revision++;bank()
}
function adapt(ms){
if(quality!=='Auto'||ms>2000||ms<4||paused)return
frameAverage=.92*frameAverage+.08*ms
if(++frameSamples<(frameAverage>50?16:75))return
frameSamples=0
let next=frameAverage>42?max(renderer.isWebGLRenderer?.62:.54,renderScale-.13):frameAverage<17&&(renderer.isWebGLRenderer||abs(speed)<.1)?min(1,renderScale+.06):renderScale
if(next!==renderScale){renderScale=next;resize();revision++}
}
const scene=new T.Scene,camera=new T.PerspectiveCamera(48,1,.045,260),renderer=document.createElement("canvas").getContext("webgl2")?new T.WebGLRenderer({antialias:true}):software()
document.body.append(renderer.domElement)
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(min(devicePixelRatio,1.55)*renderScale);renderer.setSize(innerWidth,innerHeight)}resize();window.onresize=resize
scene.fog=new T.FogExp2(0xf7e5c7,.012)
const sun=new T.DirectionalLight(0xffebc9,2.28);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:1,far:100});sun.shadow.normalBias=.017;sun.shadow.bias=-.00022
scene.add(sun,sun.target,new T.HemisphereLight(0xe3f1ff,0xffdeb8,1.62))
function tex(n,draw,repeat=1){let c=document.createElement('canvas');c.width=c.height=n;draw(c.getContext('2d'),n);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeat,repeat);t.anisotropy=4;return t}
function grit(n){return tex(512,(g,w)=>{g.fillStyle='#bdbdbd';g.fillRect(0,0,w,w);for(let scale of [8,32,128,512]){let c=document.createElement('canvas');c.width=c.height=scale;let h=c.getContext('2d'),d=h.createImageData(scale,scale);for(let i=0;i<d.data.length;i+=4){d.data[i]=d.data[i+1]=d.data[i+2]=rand(0,255);d.data[i+3]=255}h.putImageData(d,0,0);g.globalAlpha=scale==512?.34:.19;g.drawImage(c,0,0,w,w)}for(let i=0;i<2500;i++){g.fillStyle=rnd()<.5?'#fff':'#333';g.fillRect(rnd()*512,rnd()*512,rand(1,5),rand(1,3))}},n)}
const sand=grit(15), plaster=grit(1),mats=new Map
function mat(c){if(c.isMaterial)return c;if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c}));return mats.get(c)}
function group(p,x=0,y=0,z=0){let o=new T.Group;p.add(o);o.position.set(x,y,z);return o}
function mesh(p,g,c,x=0,y=0,z=0){let o=new T.Mesh(g,mat(c));o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o}
let cube=new T.BoxGeometry,ball=new T.IcosahedronGeometry(1,1),cyl=new T.CylinderGeometry(1,1,1,24)
function shape(p,g,c,x,y,z,a,b,d){let m=mesh(p,g,c,x,y,z);m.scale.set(a,b,d);return m}
const box=(p,c,...a)=>shape(p,cube,c,...a),oval=(p,c,...a)=>shape(p,ball,c,...a),rod=(p,c,x,y,z,r,h)=>shape(p,cyl,c,x,y,z,r,h,r)
function beam(p,c,a,b,w,d=w,round=false){let v=V(...a),u=V(...b),m=shape(p,round?cyl:cube,c,...v.clone().lerp(u,.5).toArray(),w,u.distanceTo(v),d);m.quaternion.setFromUnitVectors(V(0,1,0),u.sub(v).normalize());return m}
let sky=mesh(scene,new T.SphereGeometry(205,48,32),new T.ShaderMaterial({side:T.BackSide,uniforms:{clock:{value:0}},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 v;
uniform float clock;float hash(vec2 p){return fract(sin(dot(p,vec2(13.1,71.7)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
void main(){vec3 d=normalize(v);float h=max(.001,d.y);vec2 p=d.xz/(h+.025)*1.1;float a=n(p)*.55+n(p*2.7)*.26+n(p*6.)*.13+n(p*15.)*.06;vec3 c=mix(vec3(.99,.91,.78),vec3(.21,.55,.85),1.-exp(-h*4.8));if(clock>0.5)c=mix(vec3(1.,.58,.23),vec3(.28,.32,.62),1.-exp(-h*4.8));if(clock>1.5)c=mix(vec3(.13,.18,.3),vec3(.025,.042,.13),1.-exp(-h*4.));gl_FragColor=vec4(mix(c,clock>1.5?vec3(.22,.25,.33):vec3(1.,.94,.81),smoothstep(.48,.74,a)*smoothstep(.01,.14,h)*.9),1.);}`}))
sky.castShadow=false
let road=new Uint8Array(321*321);let trackReady=false;let N=320,D=80,step=D/N,geo=new T.PlaneGeometry(D,D,N,N).rotateX(-pi/2),pos=geo.attributes.position,base=[],cols=new T.BufferAttribute(new Float32Array(pos.count*3),3)
geo.setAttribute('color',cols)
let land=mesh(scene,geo,new T.MeshStandardMaterial({map:sand,vertexColors:true,bumpMap:sand,bumpScale:.25}));land.castShadow=false
function lane(x,z){return min(abs(z-1.8*sin(.16*x))-3,abs(x-10-2*sin(z*.18))-2,hypot(x,z)-10,max(abs(abs(x)-7.35)-2.36,abs(z)-11.35),max(abs(x)-18.9,abs(z)-2.93))}
function paint(i){let x=pos.getX(i),z=pos.getZ(i),d=lane(x,z),y=pos.getY(i)-base[i],c=new T.Color(0xffcf94),grass=new T.Color(0x9fab49)
c.lerp(grass,clamp((d+.52*sin(z*2)+.34*sin(x*4))/1.3,0,1));if(abs(y)>.005)c.lerp(new T.Color(0xb47041),min(1,abs(y)*7));c.multiplyScalar(1.33+.18*sin(x)*sin(z*2)+.1*sin(x*.5+z)+.075*sin(i*153.747));if(trackReady)c.multiplyScalar((1-tracks[i])*(1-shades[i]*.59));if(road[i])c.set([0,0x797774,0xbcb6aa,0xae8855][road[i]]);cols.setXYZ(i,c.r,c.g,c.b)}
for(let i=0;i<pos.count;i++){let x=pos.getX(i),z=pos.getZ(i);base[i]=.045*sin(.7*x)*cos(.6*z)+.025*sin(1.9*z+x)+rand(-.012,.012)+max(0,1-hypot(x-3.7,z+4)/2.25)*.79;pos.setY(i,base[i]);paint(i)}
function refresh(){pos.needsUpdate=cols.needsUpdate=true;geo.computeVertexNormals()}refresh()
let bridge5=false;function height(x,z){if(bridge5&&abs(x-22)<3.4&&abs(z+9)<1.9)return .24;if(abs(x-22)<3&&abs(z-5)<2.1)return .12;let u=clamp(x/step+160,0,319.99),v=clamp(z/step+160,0,319.99),i=Math.floor(u)+321*Math.floor(v),f=u%1,g=v%1;return (pos.getY(i)*(1-f)+pos.getY(i+1)*f)*(1-g)+(pos.getY(i+321)*(1-f)+pos.getY(i+322)*f)*g}
const world=group(scene),obstacles=[]
const leafMap=tex(256,(g,n)=>{
for(let i=0;i<1600;i++){let angle=rand(0,2*pi),r=116*Math.sqrt(rnd()),x=128+cos(angle)*r,y=128+sin(angle)*r
g.fillStyle='hsl('+rand(65,94)+' 48% '+clamp(24+(140-y)*.13+rand(-9,10),13,62)+'%)'
g.beginPath();g.ellipse(x,y,rand(4,13),rand(2,7),rand(0,pi),0,pi*2);g.fill()}})
let leafPixels=leafMap.image.getContext('2d').getImageData(0,0,256,256).data
const foliage=new T.SpriteMaterial({map:leafMap,alphaTest:.45,transparent:false}),crowns=[],shades=new Float32Array(pos.count),tracks=new Float32Array(pos.count)
function shade(x,z,r,intensity){
for(let j=max(0,Math.floor(160+(z-r)/step));j<=min(320,160+(z+r)/step);j++)
for(let i=max(0,Math.floor(160+(x-r)/step));i<=min(320,160+(x+r)/step);i++){
let d=hypot((i-160)*step-x,(j-160)*step-z),n=i+j*321
shades[n]=max(shades[n],clamp(1-d/r,0,1)*intensity)}}
function leaves(x,y,z,size){
let o=new T.Sprite(foliage);o.position.set(x,y,z);o.scale.setScalar(size);world.add(o);crowns.push(o)}
function details(x,z,a,i){
let p=group(world,x,0,z);p.rotation.y=a
shade(x+1,z,5.9,.72)
box(p,0x955339,0,.63,2.26,6,.32,.045)
for(let s of [-1,1]){box(p,white,s*1.93,2.36,2.36,1.43,.1,.25)
box(p,0x483120,s*.59,1.44,2.34,.12,2.05,.15)
rod(p,0x864325,2.35*s,.64,2.84,.19,.39)
for(let j=0;j<7;j++)oval(p,0x548338,s*2.35+rand(-.17,.17),rand(.86,1.18),2.84+rand(-.17,.17),.11,.22,.11)}
box(p,brown,0,2.49,2.36,1.38,.13,.17)
for(let j=0;j<2;j++)box(p,0x998369,0,.13+j*.13,3.48-j*.29,1.83,.25,.42)
if(i%2===1){for(let s of [-1,1])rod(p,brown,s*2.46,1.2,4.2,.048,2.54)
for(let j=0;j<16;j++){let point=t=>[-2.46+t*.3075,2.37-.27*sin(t*pi/16),4.2];beam(p,black,point(j),point(j+1),.018)}
for(let j=0;j<5;j++){let color=[0xe74f29,0xffaf0d,0x16768b,0xeeeee1,0xbb315e][j],h=rand(.68,1.19)
for(let q=0;q<8;q++)box(p,color,-2+j*.86+q*.09,2.31-.2*sin((j+.5)*pi/5)-h*.5,4.2+.05*sin(q*1.5),.106,h,.056).rotation.y=.27*cos(q*1.5)}}
}
for(let x of [-2.8,2.3,3.47]){let z=-8.52
for(let i=0;i<3;i++){let p=group(world,x,.29+i*.56,z)
box(p,0xc38c35,0,0,0,1.08,.54,.81);for(let u of [-.31,.31])box(p,0x714b24,u,0,0,.04,.56,.83)}
shade(x,z,1.9,.62)}

box(world,0x898e41,0,-2.62,0,260,1,260)
for(let i=0;i<60;i++){let a=i*2.4,r=rand(65,110);oval(world,0x657756,r*cos(a),-6,r*sin(a),rand(16,28),rand(9,19),rand(18,38))}
let brown=0x68432b,white=0xfff4d6,black=0x212525
function house(x,z,a,i){details(x,z,a,i);
let p=group(world,x,-.18,z);p.rotation.y=a;obstacles.push([x,z,4.6])
let wall=new T.MeshStandardMaterial({color:[0xffefc8,0x86d9d7,0xffba82,0xfff4e5,0xaacadf][i%5],map:plaster})
box(p,wall,0,1.69,0,6,3.38,4.5);box(p,0x886856,0,.3,.45,6.6,.6,5.7)
box(p,brown,0,1.56,2.27,1.12,2.1,.1)
for(let s of [-1,1]){
box(p,0x383933,1.93*s,1.85,2.28,1.14,1.22,.09)
for(let j=-3;j<=3;j++)box(p,brown,1.93*s+j*.15,1.85,2.34,.046,1.2,.06)
box(p,white,1.93*s,1.2,2.35,1.32,.12,.22);box(p,brown,2.78*s,1.8,3.04,.14,2.7,.14)
let roof=group(p,0,4.34,0);roof.rotation.x=.41*s
box(roof,0x913a23,0,0,1.8*s,7,.16,3.6)
for(let j=0;j<52;j++)box(roof,[0xb84c29,0x963720,0xce6539][Math.floor(rnd()*3)],j*.135-3.45,.095,1.8*s,.085,.08,3.62)
for(let j=0;j<9;j++)box(roof,0x80361f,0,.134,s*j*.42,7,.014,.025)
for(let j=0;j<11;j++)box(p,wall,2.94*s,3.35+j*.09,0,.1,.11,4.55-j*.44)
}}
;[[-15,-14,.63],[-5,-17,.2],[5,-17,-.25],[12,-27,-.91],[-17,13,2],[2,18,3],[14,29,-2.2],[-10,19,2.8]].forEach((a,i)=>house(...a,i))
function tree(x,z,h){if(x>18.5&&x<35&&abs(z)<28)return;shade(x+h*.36,z-h*.25,h*.62,.67);let p=group(world,x,-.12,z);rod(p,brown,0,h*.32,0,.039*h,h*.64)
for(let j=0;j<9;j++){let a=j*2.4,u=h*.26*cos(a),v=h*.26*sin(a),y=h*rand(.56,.92)
beam(p,brown,[0,h*.36,0],[u,y,v],.017*h)
if(hypot(x,z)<30){for(let m=0;m<3;m++)leaves(x+u+cos(m*2.1)*h*.14,y+sin(m*2.1)*h*.15,z+v+sin(m*3.7)*h*.16,h*.395)}for(let k=0;k<4;k++){let r=h*rand(.095,.175);if(hypot(x,z)<30){rnd();rnd();continue}oval(p,[0x506523,0x6a8027,0x455f23,0x859532][k],u+rand(-r,r)*.7,y+k*.14,v+rand(-r,r)*.8,r,r*.8,r)}}if(h>4)obstacles.push([x,z,1.45])}
for(let i=0;i<66;i++){let a=i*2.4,r=rand(26,48);tree(r*cos(a),r*sin(a),rand(4,10))}
for(let a of [[-13,-16,7],[.2,-13,8],[12,-15,9],[17,6,7],[-14,12,8],[10,16,6],[-21,-6,6]])tree(...a)
for(let s of [-1,1])for(let j=0;j<10;j++){let x=j*2-10,z=s*12.45;box(world,brown,x,.52,z,.13,1.25,.13).rotation.z=rand(-.1,.1);for(let y of [.42,.89])box(world,0x976b42,x+1,y,z,2.06,.09,.08);obstacles.push([x,.99*z,1.36])}
for(let i=-3;i<=3;i++){let x=12*i,z=-20;rod(world,0x78634f,x,3.25,z,.105,6.7);box(world,brown,x,6.36,z,.15,.16,1.5);obstacles.push([x,z,1.35]);for(let s of [-.6,.6])for(let j=0;j<8;j++){let at=t=>[x+1.5*t,6.5-.6*sin(pi*t/8),z+s];beam(world,black,at(j),at(j+1),.024)}}
let blades=[],colors=[]
for(let i=0;i<22500;i++){let x=rand(-33,33),z=rand(-33,33);if(x>19&&x<33&&abs(z)<27)continue;let d=lane(x,z),y=height(x,z);if(d<.1){if(rnd()<.22&&hypot(x,z)>3)oval(world,0x987453,x,y,z,.065,.026,.052);continue}
let h=rand(.09,.36),c=new T.Color([0x839534,0x63791d,0xc3b44e][i%3])
for(let j=0;j<5;j++){let u=x+rand(-.18,.18),v=z+rand(-.18,.18);blades.push(u-.025,y-.04,v,u+.025,y-.04,v+.04,u+rand(-.14,.14),y+h,v+.07);colors.push(...c.toArray(),...c.toArray(),...c.clone().multiplyScalar(1.55).toArray())}}
let bg=new T.BufferGeometry;bg.setAttribute('position',new T.Float32BufferAttribute(blades,3));bg.setAttribute('color',new T.Float32BufferAttribute(colors,3));bg.computeVertexNormals();mesh(scene,bg,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})).castShadow=false
function batch(p){p.updateWorldMatrix(true,true);let sets=new Map;for(let o of p.children.slice()){if(!o.isMesh)continue;let key=o.geometry.uuid+o.material.uuid;if(!sets.has(key))sets.set(key,[]);sets.get(key).push(o)}
for(let os of sets.values()){if(os.length<2)continue;let o=os[0],m=new T.InstancedMesh(o.geometry,o.material,os.length);os.forEach((o,i)=>{m.setMatrixAt(i,o.matrix);p.remove(o)});m.castShadow=m.receiveShadow=true;p.add(m)}}
world.children.slice().forEach(o=>{if(!o.isGroup)return;let arr=[];o.traverse(m=>{if(m.isMesh)arr.push(m)});arr.forEach(m=>world.attach(m));world.remove(o)});batch(world)
trackReady=true;for(let i=0;i<pos.count;i++)paint(i);refresh();
const car=group(scene),gold=new T.MeshStandardMaterial({color:0xffac05,metalness:.19,roughness:.31}),steel=new T.MeshStandardMaterial({color:0xaeb6ba,metalness:.45,roughness:.22}),rubber=0x202122,edge=0x353839,glass=new T.MeshStandardMaterial({color:0x709fb0,transparent:true,opacity:.36,roughness:.16,depthWrite:false})
function decal(p,x,y,z,w,h,txt='JCB',rot=0){let map=tex(256,(g,n)=>{g.fillStyle='#101315';g.fillRect(0,0,n,n);g.strokeStyle='white';g.lineWidth=8;g.strokeRect(6,6,244,244);g.scale(1,1.95);g.font='1000 106px Arial';g.fillStyle='white';g.textAlign='center';g.fillText(txt,128,104,226)})
let m=mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,y,z);m.rotation.y=z<0?pi:0;m.rotation.z=rot}
box(car,black,-.24,.87,0,3.96,.5,1.65)
box(car,gold,-1.64,1.43,0,1.94,.9,1.33);box(car,black,-2.63,1.43,0,.08,.79,1.22)
box(car,gold,.2,1.37,0,1.86,.68,1.72)
box(car,glass,.12,2.33,0,1.73,1.51,1.62);box(car,black,.12,3.12,0,1.98,.15,1.88);box(car,gold,.12,3.215,0,1.89,.06,1.79)
box(car,black,.32,1.95,0,.62,.18,.65);box(car,black,.6,2.22,0,.17,.7,.68)
beam(car,black,[-.62,1.63,0],[-.39,2.19,0],.045);rod(car,black,-.39,2.19,0,.055,.05).rotation.z=-.5
rod(car,black,-1.23,2.24,-.46,.075,1.13);rod(car,edge,-1.23,2.1,-.46,.108,.72);rod(car,black,.52,3.29,0,.118,.1);rod(car,0xff6700,.52,3.4,0,.1,.16)
let wheels=[]
for(let s of [-1,1]){
for(let x of [-.75,.38,.97])box(car,black,x,2.34,.82*s,.083,1.6,.085)
box(car,black,.1,1.72,.84*s,1.82,.079,.07)
box(car,black,.18,2,.87*s,.18,.047,.05)
box(car,gold,.96,1.71,s,1.68,.12,.51)
box(car,black,-.36,.67,.97*s,.7,.12,.36)
box(car,black,-.36,.43,1.05*s,.64,.085,.27)
box(car,black,1.45,1.01,.8*s,.37,1.37,.35);box(car,gold,1.45,.7,.8*s,.25,1.15,.4);box(car,edge,1.45,.22,.8*s,.48,.13,.51)
beam(car,black,[-.68,2.92,.78*s],[-.89,2.83,1.18*s],.038);box(car,black,-.89,2.72,1.18*s,.1,.32,.19)
for(let x of [-.89,1.12]){box(car,black,x,3.04,.65*s,.17,.22,.32);box(car,white,x+(x>0?.09:-.09),3.04,.65*s,.02,.14,.23)}
for(let j=0;j<7;j++)box(car,black,-2.4+j*.062,1.55,.67*s,.036,.4,.025).rotation.z=-.22
decal(car,-1.55,1.6,.672*s,.59,.3)
for(let [x,r] of [[-1.79,.584],[.94,.782]]){
let axle=group(car,x,r,s*.99),wheel=group(axle);wheels.push({axle,wheel,r,x})
function disk(c,R,h,z){rod(wheel,c,0,0,z*s,R,h).rotation.x=pi/2}
let w=r*.65;disk(rubber,r*.93,w,0);disk(edge,r*.76,w+.012,0);disk(rubber,r*.725,w+.02,0);disk(gold,r*.55,w+.045,0);disk(0x99600f,r*.443,.03,w/2+.022);disk(gold,r*.377,.06,w/2+.043);disk(black,.117,.12,w/2+.06)
for(let i=0;i<8;i++){let a=i*pi/4;rod(wheel,steel,r*.26*cos(a),r*.26*sin(a),s*(w/2+.082),.025,.04).rotation.x=pi/2}
for(let i=0;i<24;i++)for(let k of [-1,1]){let t=group(wheel);t.rotation.z=i*pi/12+.04*k;box(t,0x2a2927,0,r*.945,k*w*.24,r*.124,r*.113,w*.61).rotation.y=.43*k}
wheel.children.slice().filter(o=>o.isGroup).forEach(o=>{wheel.attach(o.children[0]);wheel.remove(o)});batch(wheel)}}
const front=group(car,-.48,1.57,0)
for(let s of [-1,1]){beam(front,gold,[0,0,s*.86],[-1.74,.2,s*.86],.21,.16);beam(front,gold,[-1.74,.2,s*.86],[-2.56,-.86,s*.86],.24,.17);beam(front,black,[-.2,-.48,s*.81],[-1.41,.07,s*.81],.075,.075,true);beam(front,steel,[-.95,-.16,s*.81],[-1.65,.14,s*.81],.043,.043,true)}
function scoop(p,w){let outline=new T.Shape;outline.moveTo(-.14,.09);outline.lineTo(.13,-.2);outline.lineTo(.96,-.22);outline.lineTo(.88,-.11);outline.quadraticCurveTo(.31,.51,-.05,.31);outline.closePath()
for(let s of [-1,1])mesh(p,new T.ExtrudeGeometry(outline,{depth:.044,bevelEnabled:false}),edge,0,0,s*w/2-.022)
beam(p,edge,[-.09,.24,0],[.32,.28,0],.09,w);beam(p,edge,[.3,.28,0],[.78,-.09,0],.09,w);box(p,black,.82,-.14,0,.23,.092,w)
for(let i=0;i<=Math.round(w/.2);i++)box(p,steel,.966,-.18,-w*.5+i*w/Math.round(w/.2),.25,.072,.097)}
beam(front,black,[-2.58,-.87,-1.14],[-2.58,-.87,1.14],.13,.13,true);let fork=group(front,-2.58,-.9,0);fork.rotation.y=pi;{
let panel=new T.Shape
panel.moveTo(-.12,.39);panel.lineTo(-.06,-.16);panel.lineTo(.96,-.22);panel.lineTo(.84,-.06);panel.lineTo(.24,.37);panel.closePath()
for(let side of [-1,1])mesh(fork,new T.ExtrudeGeometry(panel,{depth:.06,bevelEnabled:false}),edge,0,0,side*1.15-.03)
beam(fork,edge,[-.1,.39,0],[-.035,-.17,0],.11,2.32)
beam(fork,edge,[-.075,-.15,0],[.94,-.21,0],.075,2.32)
box(fork,steel,.91,-.21,0,.16,.05,2.35)
for(let i=0;i<10;i++)box(fork,steel,1.014,-.218,-1.08+i*.24,.22,.067,.11)
}
let turret=group(car,1.72,1.23,0),boom=group(turret),stick=group(boom,2.23,0,0),bucket=group(stick,2.23,0,0)
function pin(p,x,y,w=.52){rod(p,black,x,y,0,.127,w).rotation.x=pi/2;rod(p,steel,x,y,0,.073,w+.036).rotation.x=pi/2}
beam(boom,gold,[0,0,0],[1.22,.15,0],.41,.37);beam(boom,gold,[1.13,.15,0],[2.23,0,0],.34,.36)
for(let s of [-1,1]){decal(boom,1.37,.12,.19*s,.64,.305,'JCB',-.13*s);beam(boom,black,[.09,.29,s*.17],[1.03,.41,s*.17],.024);beam(boom,black,[1.03,.41,s*.17],[2.13,.24,s*.17],.024)}
box(stick,gold,.87,0,0,2.77,.285,.3);box(stick,black,1.75,0,0,.92,.234,.32)
pin(boom,0,0);pin(stick,0,0);pin(stick,-.46,0,.38);pin(bucket,0,0,.61);let diggingHead=group(bucket);scoop(diggingHead,.8)
let dirt=oval(diggingHead,0x8e512b,.49,-.015,0,.455,.27,.39)
let hydraulics=[]
function ram(p,a,q,b){let barrel=rod(p,black,0,0,0,.077,1),shaft=rod(p,steel,0,0,0,.047,1);hydraulics.push(()=>{let v=V(...a),u=p.worldToLocal(q.localToWorld(V(...b)));for(let [o,t,f] of [[barrel,.31,.62],[shaft,.81,.38]]){o.position.copy(v).lerp(u,t);o.scale.y=f*v.distanceTo(u);o.quaternion.setFromUnitVectors(V(0,1,0),u.clone().sub(v).normalize())}})}
ram(turret,[.38,-.36,0],boom,[1.48,-.18,0]);ram(boom,[.43,.33,0],stick,[-.46,0,0]);ram(stick,[.27,.2,0],bucket,[.03,.31,0]);batch(car)
let shadow=mesh(car,new T.PlaneGeometry(6.8,3.3),new T.MeshBasicMaterial({map:tex(128,g=>{let a=g.createRadialGradient(64,64,8,64,64,64);a.addColorStop(0,'#000a');a.addColorStop(1,'#0000');g.fillStyle=a;g.fillRect(0,0,128,128)}),transparent:true,depthWrite:false}),-.42,.063,0);shadow.rotation.x=-pi/2;shadow.castShadow=false
let keys={},mode=0,yaw=.42,pitch=.22,zoom=11.1,heading=0,speed=0,steer=0,load=0,sw=0,b=1.04,t=-1.23,k=-1.63,auto=null,paused=false,ctx,motor,gain,audio=false
let engineTones=[]
function sound(){if(!ctx){ctx=new AudioContext;gain=ctx.createGain();let f=ctx.createBiquadFilter();f.frequency.value=174;motor=ctx.createOscillator();motor.type='sawtooth';motor.connect(f).connect(gain).connect(ctx.destination);gain.gain.value=0;motor.start()
for(let [freq,vol] of [[.5,.53],[2,.21],[3,.08]]){
let oscillator=ctx.createOscillator(),mix=ctx.createGain();oscillator.type='triangle';mix.gain.value=vol;oscillator.connect(mix).connect(gain);oscillator.start();engineTones.push({oscillator,freq})}
}ctx.resume();audio=!audio;icon()}
function icon(){$('sound').innerHTML='<svg viewBox="0 0 24 24"><path d="M3 9h4l5-5v16l-5-5H3Z M16 9'+(audio?'q3 3 0 6 M19 5q6 7 0 14':'l6 6m0-6-6 6')+'"/></svg>'}icon();$('sound').onclick=sound
function cycle(){setCamera(vehicle>=2?(mode===0?1:0):(mode+1)%5)}
$('cam').onclick=cycle
function pause(){repeat=false;paused=!paused;keys={};if(paused)$('menu').showModal();else $('menu').close()}
$('menu').oncancel=e=>{e.preventDefault();pause()};$('resume').onclick=$('pause').onclick=pause
function reset(){quit();stow();switchTo(0);equip(3);car.position.set(0,0,0);center=false;tilt=frontLoad?.35:0;heading=speed=steer=sw=mode=front.rotation.z=0;auto=null;b=1.04;t=-1.23;k=load?-2.55:-1.63;yaw=.42;pitch=.22;zoom=11.1;$('view').textContent='Orbit';pause()}
$('reset').onclick=reset;$('clear').onclick=()=>{release();sites.forEach(build);frontLoad=load=0;storedLoads.fill(0);cargo[2]=cargo[5]=0;pond.visible=false;tracks.fill(0);road.fill(0);base.forEach((v,i)=>{pos.setY(i,v);paint(i)});refresh();reset()}
$('min').onclick=()=>{$('min').lastChild.textContent=$('keys').classList.toggle('hide')?'+':'−'}
let easy=true,vehicle=0,storedLoads=[0,0],fleetDirt=Array(6).fill(0),fleetWear=Array(6).fill(0);let buttons={},panel=0,slow=false,tilt=0,frontLoad=0,lights=false,day=0,noticeTimer,center=false
let frontDirt=oval(fork,0x884626,.37,.11,0,.45,.23,1.11)
function notice(s){$('toast').textContent=s;$('toast').style.opacity=1;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('toast').style.opacity=0,1800)}
function setCamera(n){mode=n;$('view').textContent=['Orbit','Drive','Dig','Cab','Loader'][mode];notice($('view').textContent+' camera')}
function action(parent,label,fn){let el=document.createElement('button');el.innerHTML=label;el.onclick=fn;parent.append(el);return el}
let tabs=['Drive','Backhoe','Loader'].map((v,i)=>action($('tabs'),v,()=>{choose(i);setCamera([1,2,4][i])}))
let sets=[['w Forward','s Reverse','a Steer left','d Steer right','b Brake','y Horn'],['q Swing left','e Swing right','i Raise boom','k Lower boom','j Pull stick','l Extend','u Curl in','o Dump'],['r Raise','f Lower','z Curl in','x Tip out','w Forward','s Reverse','a Steer left','d Steer right']]
function choose(i){
if(easy&&i===2)i=0;
if(auto&&panel!==i)auto=null;panel=i;tabs.forEach((el,j)=>el.classList.toggle('selected',j===i));$('rows').replaceChildren();buttons={}
let row
((easy||vehicle>=2)?sets[0]:sets[i]).forEach((desc,n)=>{if(n%2===0){row=document.createElement('div');row.className='pair';row.style.marginTop=n?'5px':'0';$('rows').append(row)}
let key=desc[0],el=action(row,'<kbd>'+key.toUpperCase()+'</kbd>'+desc.slice(2),null);buttons[key]=el
el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);press(key)}
el.onpointerup=el.onlostpointercapture=el.onpointercancel=()=>keys[key]=0})
}
choose(0)
let precision=action($('quick'),'Slow',()=>{slow=!slow;precision.classList.toggle('active',slow);notice(slow?'Precision mode · 35% speed':'Normal speed')})
action($('quick'),'Center arm',()=>press('v'));action($('quick'),'Camera',cycle)
function start(){if(paused||!running)return;if(attachment!==3&&panel!==2){strike();return}if(auto){auto=null;notice('Cycle stopped');return}
center=false;auto={front:panel===2,dump:(panel===2?frontLoad:load)>.001,time:0,b,t,k,angle:front.rotation.z,tilt}}
$('dig').onclick=start
function horn(){if(!ctx)sound();ctx.resume();let out=ctx.createGain();out.connect(ctx.destination);out.gain.value=.067;out.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.55)
for(let freq of [246,310]){let osc=ctx.createOscillator();osc.frequency.value=freq;osc.type='square';osc.connect(out);osc.start();osc.stop(ctx.currentTime+.55)}}
function press(l){if(quickKey(l))return;
if(l===' '){repeat=attachment<2&&panel!==2;return start()}
if('6789'.includes(l)&&l.length===1){equip(+l-6);return}
if('qejlikuorfzxwasdbv'.includes(l)){attack=null;repeat=false}
if(l==='c')cycle()
if(l==='h')$('min').click()
if(l==='v'){auto=null;center=true;notice('Centering backhoe')}
if(l==='y')horn()
if(l==='g')toggleLights()
if(l==='t')timeOfDay()
if('12345'.includes(l)&&l.length===1)setCamera(+l-1)
if('qejlikuo'.includes(l)){center=false;if(panel!==1)choose(1)}
if('rfzx'.includes(l)&&panel!==2)choose(2)
if('qejlikuorfzxwasdb'.includes(l))auto=null
keys[l]=1}
let aliases={arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'}
function keyOf(e){let key=e.key.toLowerCase();return aliases[key]||key}
window.onkeydown=e=>{let l=keyOf(e);if(paused)return;if(l===' '||e.key.startsWith('Arrow'))e.preventDefault();if(e.repeat)return;if(replayMode){shortcut(l);return}if(l==='escape'){e.preventDefault();pause();return}press(l)}
window.onkeyup=e=>{keys[keyOf(e)]=0;if(e.key===' '){repeat=false;keys.b=0}};window.onblur=()=>{keys={};repeat=false}
let canvas=renderer.domElement
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);let x=e.clientX,y=e.clientY;canvas.onpointermove=e=>{if(!canvas.hasPointerCapture(e.pointerId))return;mode=0;$('view').textContent='Orbit';if(walkMode)walkYaw-=(e.clientX-x)*.008;yaw-=(e.clientX-x)*.008;pitch=clamp(pitch+(e.clientY-y)*.006,.065,1.42);x=e.clientX;y=e.clientY}}
canvas.onwheel=e=>zoom=clamp(zoom+e.deltaY*.009,6.2,22)
let particles=Array.from({length:56},()=>{let m=mesh(scene,ball,0x925631);m.visible=false;return m})
function earth(v,amount,loader=false){if(vehicle<6&&mission<0&&job5<0&&abs(amount)>.15)rememberGround();let points=[],total=0,r=loader?1.13:.82,capacity=loader?.88:.38;for(let i=max(0,Math.floor((v.x-r)/step)+160);i<=min(320,(v.x+r)/step+160);i++)for(let j=max(0,Math.floor((v.z-r)/step)+160);j<=min(320,(v.z+r)/step+160);j++){let n=i+321*j,f=1-hypot(pos.getX(n)-v.x,pos.getZ(n)-v.z)/r;if(f>0){points.push([n,f]);total+=f}}
let moved=0;for(let [n,f] of points){let old=pos.getY(n),delta=clamp(amount*capacity*f/(total*step*step),-1.65-old,3-old);pos.setY(n,old+delta);paint(n);moved+=delta*step*step/capacity}
if(mission===0&&!loader&&moved<-.05&&hypot(v.x-4.3,v.z-7)<2.4)done+=1; if(loader)frontLoad=clamp(frontLoad-moved,0,1);else load=clamp(load-moved,0,1);if(frontLoad<.001)frontLoad=0;if(load<.001)load=0;refresh()
for(let m of particles){m.visible=true;m.position.copy(v);m.position.y=max(v.y,height(v.x,v.z))+.1;m.scale.setScalar(rand(.024,.089));m.vel=V(rand(-.95,.95),rand(.2,1.8),rand(-.95,.95))}}
function pose(){turret.rotation.y=sw;boom.rotation.z=b;stick.rotation.z=t-b;bucket.rotation.z=k-t}
function point(x=0,y=0){return bucket.localToWorld(V(x,y,0))}
const axis=(a,b)=>(keys[a]||0)-(keys[b]||0),mix=T.MathUtils.lerp
function run(dt){controls5(dt);if(!running&&!walkMode)keys={};
let gas=auto||transfer||attack||tipTime||!running||keys.b?0:axis('w','s')*(slow||keys.shift ? .35:1),turn=axis('a','d')
if(walkMode||outriggers||stuck){speed=steer=gas=turn=0}
if(route){turn=steer=0}else speed+=clamp(gas*(gas>0?([6,3,8,4,3,6][vehicle]??machines5[vehicle-6][3]):3)*(save.up.includes(vehicle)?1.25:1)*(1-.27*wear)*(1-weather*.085)-speed,-dt*(auto||keys.b?14:4),dt*(auto||keys.b?14:3));steer=mix(steer,turn*.52,min(1,dt*6));heading+=speed*Math.tan(steer)*dt/2.75
let x=car.position.x-speed*cos(heading)*dt,z=car.position.z+speed*sin(heading)*dt
if(lots.some((g,i)=>company.plots[i]>=3&&i!==3&&i!==4&&abs(x-g.position.x)<3.54&&abs(z-g.position.z)<3.41&&hypot(x-g.position.x,z-g.position.z)<hypot(car.position.x-g.position.x,car.position.z-g.position.z))||(abs(x-22)<3&&abs(z-5)>1.55&&(company.plots[3]<6||abs(z+9)>1.53))||sites.some(S=>S.pieces.some(p=>p.standing&&p.obj.position.y<2&&hypot(p.obj.position.x-x,p.obj.position.z-z)<1.65&&hypot(p.obj.position.x-x,p.obj.position.z-z)<hypot(p.obj.position.x-car.position.x,p.obj.position.z-car.position.z)))||max(abs(x),abs(z))>32||obstacles.some(([u,v,r])=>hypot(u-x,v-z)<r&&hypot(u-x,v-z)<hypot(u-car.position.x,v-car.position.z))) {speed=0;x=car.position.x;z=car.position.z}
function ground(u,v){return height(x+u*cos(heading)+v*sin(heading),z-u*sin(heading)+v*cos(heading))}
let l=ground(-1.79,-1),r=ground(-1.79,1),a=ground(.94,-1),d=ground(.94,1)
car.position.set(x,(l+r)*.17+(a+d)*.33+.012,z);car.rotation.set(clamp((l+a-r-d)/4,-.35,.35),heading,clamp((a+d-l-r)/5.46,-.38,.38),'YXZ')
for(let o of wheels){
let zoff=o.axle.position.z,delta=ground(o.x,zoff)-car.position.y-o.x*car.rotation.z+zoff*car.rotation.x
o.axle.position.y=mix(o.axle.position.y,o.r+clamp(delta,-.14,.14),min(1,dt*12))
o.wheel.scale.y=1-.022*(load+frontLoad)-.018*abs(sin(driven*4))*min(1,abs(speed))
o.wheel.rotation.z+=speed*dt/o.r;if(o.x<0)o.axle.rotation.y=steer}
let manual=(slow||keys.shift)?.35:1,rate=dt*manual
if(center){sw-=clamp(sw,-dt*1.6,dt*1.6);b+=clamp(1.25-b,-dt,dt);t+=clamp(-1.86-t,-dt,dt);k+=clamp(-2.45-k,-dt*2,dt*2);if(abs(sw)+abs(b-1.25)+abs(t+1.86)+abs(k+2.45)<.01)center=false}
let ha=front.rotation.z,edgePt=()=>fork.localToWorld(V(.96,-.18,0))
if(auto?.front){
let h=auto;h.time+=dt;let f=h.time,ramp=(a,b,f)=>mix(a,b,clamp(f,0,1))
if(h.dump){ha=ramp(h.angle,-.56,f/.8);tilt=ramp(h.tilt,-1.22,(f-.6)/.74);if(f>1.17&&!h.done){h.done=true;earth(edgePt(),frontLoad,true)}
if(f>1.54)tilt=ramp(-1.22,0,(f-1.54)/.55);if(f>2.1)auto=null}
else{let tip=edgePt(),floor=height(tip.x,tip.z)-car.position.y
ha=ramp(ramp(h.angle,clamp((.53-floor)/2.6,-.3,.28),f/.8),-.42,(f-1.22)/.96)
tilt=ramp(ramp(h.tilt,-.18,f/.78),.48,(f-.9)/.56)
if(f>.92&&!h.done){h.done=true;earth(tip,-1,true)}if(f>2.2)auto=null}}
else{ha=clamp(ha+axis('f','r')*rate*.61,-.92,.34);tilt=clamp(tilt+axis('z','x')*rate,-1.26,.62)}
front.rotation.z=ha;fork.rotation.z=ha+tilt
let lip=edgePt(),gap=lip.y-height(lip.x,lip.z)
if(vehicle===0&&!auto?.front){if(gap<-.13)front.rotation.z=max(-.92,ha-max(0,min(dt,.4*(-gap-.13))))
if(gap<.18&&frontLoad<.999&&(keys.z||speed>.4&&abs(tilt)<.3))earth(lip,-min(dt*1.45,1-frontLoad),true)
if(tilt<-.66&&frontLoad&&keys.x)earth(lip,frontLoad,true)}
frontDirt.visible=frontLoad>.001;frontDirt.scale.y=frontLoad*.225;frontDirt.position.y=-.106+frontLoad*.215
let moving=attack||auto||'qejlikuorfzx'.split('').some(c=>keys[c])
if(gain){gain.gain.setTargetAtTime(audio&&running?.105:0,ctx.currentTime,.04);for(let {oscillator,freq} of engineTones)oscillator.frequency.setTargetAtTime(freq*(31+abs(speed)*9+(moving?18:0)),ctx.currentTime,.065);motor.frequency.setTargetAtTime(32+abs(speed)*9+(moving?18:0)+sin(performance.now()*.021)*.7,ctx.currentTime,.06)}
if(auto?.front||transfer){}else if(auto){let h=auto;h.time+=dt
let f=h.time,lerp=(a,b,u)=>mix(a,b,clamp(u,0,1))
if(h.dump){k=lerp(h.k,-.55,f/.75);if(f>=.53&&!h.done){h.done=true;earth(point(.67,-.24),load)}if(f>.94)auto=null}
else{
let radius=h.rad||2.64,target=turret.localToWorld(V(radius,0,0)),dy=clamp(height(target.x,target.z)-car.position.y-.51,-2.13,.82),angle=Math.atan2(dy,radius),bend=Math.acos(min(.999,hypot(radius,dy)/4.46))
b=lerp(lerp(h.b,angle+bend,f/.95),1.28,(f-1.39)/.96);t=lerp(lerp(h.t,angle-bend,f/.95),-1.21,(f-1.39)/.96);k=lerp(lerp(h.k,-1.1,f/.95),-2.63,(f-.95)/.66);pose()
if(f>1.18&&!h.done){h.done=true;let v=point(.74,-.14);v.y=height(v.x,v.z);earth(v,-1)}
if(f>=2.36)auto=null}}
else{
sw=clamp(sw+axis('q','e')*rate*1.04,-1.54,1.54);b=clamp(b+axis('i','k')*.74*rate,-.36,1.52);t=clamp(t+axis('l','j')*.9*rate,-2.15,-.28);k=clamp(k+axis('o','u')*1.56*rate,-2.8,.3);pose()
let tip=point(.88,-.18),g=height(tip.x,tip.z)
if(vehicle<2&&attachment===3&&keys.u&&k> -2.8&&tip.y<g+.21&&load<.998&&k<-.8)earth(tip,-min(dt*1.8,1-load))
if(vehicle<2&&attachment===3&&keys.o&&k>-.99&&load)earth(point(.78,-.21),load)
if(tip.y<g-.22)b=min(1.52,b+min(dt*1.6,(g-tip.y-.22)*.52))
}
pose();hydraulics.forEach(f=>f());dirt.visible=load>.001;dirt.scale.y=.28*load
for(let m of particles)if(m.visible){m.vel.y-=dt*9.8;m.position.addScaledVector(m.vel,dt);if(m.position.y<height(m.position.x,m.position.z))m.visible=false}
let activeFront=auto?auto.front:panel===2,volume=activeFront?frontLoad:load
$('tool').textContent=activeFront?'Front bucket':'Rear bucket'
$('act').textContent=auto?'Stop cycle':volume?'Dump soil':'Scoop soil';$('pct').textContent=Math.round(volume*100)+'%';$('fill').value=volume;
$('hint').textContent=auto?(auto.dump?'Dumping soil…':'Scooping soil…'):volume?(activeFront?'Drive to your drop point':'Q / E to swing · Space to dump'):panel===0?'Drag to orbit · Scroll to zoom':panel===1?'Hold Shift for precise digging':'Lower with F · Curl with Z'
$('speed').textContent=String(Math.round(abs(speed)*3.6)).padStart(2,'0');$('gear').textContent=speed>0?'D':speed<0?'R':'N'
for(let key in buttons)buttons[key].classList.toggle('down',!!keys[key])
demolish(dt);advance(dt);hydraulics.forEach(f=>f());let target=car.localToWorld(vehicle===4?V(2.55,2.84,0):vehicle>=2||attachment===3?V(.46,1.32,0):V(2.69,sites[site].levels===2?2.18:1.4,0)),ang=yaw+heading
if(activePlot>=0){let [px,pz]=planPos[activePlot];target.lerp(V(px,1.7,pz),.53)}
if(job5>=0&&job5!==4)target.addScaledVector(V(cos(heading),0,-sin(heading)),job5===1||job5===3?-1.65:2.42)
camera.position.copy(target).add(V(sin(ang)*cos(pitch),sin(pitch),cos(ang)*cos(pitch)).multiplyScalar(zoom*max(1,1.12/camera.aspect)))
if(mode==1){camera.position.copy(car.localToWorld(V(7.8,4.7,0)));target=car.localToWorld(V(-2,1.3,0))}
if(mode==2){target=turret.localToWorld(V(1.82,.1,0));camera.position.copy(turret.localToWorld(V(3.75,2.4,5.45)))}
if(mode==4){camera.position.copy(car.localToWorld(V(-5.3,2.75,5.9)));target=car.localToWorld(V(-2.7,1.12,0))}
if(mode==3&&vehicle!==0){camera.position.copy(car.localToWorld(V(-1.35,3.45,0)));target=car.localToWorld(V(-7,.8,0))}
if(mode==3&&vehicle===0){camera.position.copy(car.localToWorld(V(.085,2.65,.035)));target=car.localToWorld(V(-6,.96,0))}
camera.position.y=max(camera.position.y,height(camera.position.x,camera.position.z)+.45);if(shaking>0){shaking=max(0,shaking-dt);camera.position.y+=sin(clockTime*105)*shaking*.42;camera.position.x+=cos(clockTime*123)*shaking*.25}camera.lookAt(target);clearView(target);sky.position.copy(camera.position)
boost=max(0,boost-dt)
if(!walkMode&&weather===2&&!boost&&abs(speed)>.1&&puddles.some(o=>hypot(x-o.position.x,z-o.position.z)<1)){speed*=Math.exp(-dt*3);slip+=dt;if(slip>1.1){stuck=true;cancelRoute()}}else slip=0
damageTick(dt);uiTick(dt);villageTick(dt);capture()
tread();sun.target.position.set(x,0,z);sun.position.set(x-19,day===1?9:26,z+13)
}
let lamps=[],glow=new T.MeshBasicMaterial({color:0xfffbe4}),headlight=[]
for(let s of [-1,1]){
for(let dir of [-1,1]){
let lamp=new T.SpotLight(0xffe7b0,0,22,.53,.58,1.5)
car.add(lamp);lamp.position.set(dir*1.17,3.04,s*.65);lamp.target=group(car,dir*7,0,s*1.86);lamps.push(lamp)
let bulb=box(car,glow,dir<0?-.99:1.22,3.04,.65*s,.025,.155,.235)
let sprite=new T.Sprite(new T.SpriteMaterial({map:tex(64,g=>{let grad=g.createRadialGradient(32,32,1,32,32,32);grad.addColorStop(0,'#fff');grad.addColorStop(.3,'#ffe69788');grad.addColorStop(1,'#ffc84a00');g.fillStyle=grad;g.fillRect(0,0,64,64)}),blending:T.AdditiveBlending,depthWrite:false}))
car.add(sprite);sprite.position.copy(bulb.position);sprite.position.x+=.12*dir;sprite.scale.setScalar(1.31);sprite.visible=false;headlight.push(sprite)}
for(let j=0;j<4;j++){box(car,edge,-.43,.89+j*.145,.9*s,.44,.06,.11);box(car,steel,-.43,.9+j*.145,.96*s,.34,.014,.02)}
for(let j=0;j<3;j++)box(car,0xffdc58,.53+j*.135,1.724,1.26*s,.058,.09,.025).rotation.z=-.3
box(car,0xce2823,1.54,1.57,1.067*s,.076,.19,.22)
box(car,black,.85,2.68,s*.845,.19,.36,.038)
for(let j=0;j<2;j++){
let cable=new T.CatmullRomCurve3([V(.42,.31,.13*s),V(1.27,.41+j*.05,.18*s),V(2.17,.31+j*.04,.16*s),V(2.34,.13,.15*s),V(2.24,.01,.13*s)])
mesh(boom,new T.TubeGeometry(cable,22,.021,6,false),black)}
ram(car,[-.57,.92,.95*s],front,[-1.52,.13,.95*s])
}
for(let i=0;i<8;i++)box(car,edge,-2.685,1.12+i*.086,0,.035,.031,1.14)
for(let j=0;j<5;j++)box(fork,edge,-.15,.094,-.94+j*.47,.086,.54,.067).rotation.z=.12
let hemi=scene.children.find(o=>o.isHemisphereLight)
function toggleLights(){lights=!lights;for(let o of headlight)o.visible=lights;for(let o of lamps)o.intensity=lights?82:0
$('lamp').classList.toggle('lit',lights);notice(lights?'Work lights on':'Work lights off')}
function timeOfDay(){day=(day+1)%3;hemi.intensity=[1.63,1.04,.43][day];hemi.color.set([0xe3f1ff,0xe0dcff,0x95baff][day])
sun.color.set([0xffebc9,0xffaa63,0x8cacfa][day]);sun.intensity=[2.28,2.1,.53][day]
scene.fog.color.set([0xf7e5c7,0xf2ad72,0x192643][day]);sky.material.uniforms.clock.value=day
if((day===2)!==lights)toggleLights()
notice(['Daylight','Golden hour','Night shift'][day])}
$('time').onclick=timeOfDay;$('lamp').onclick=toggleLights
let lastTrack=V(99,99,99)
function tread(){
if(abs(speed)<.12||car.position.distanceTo(lastTrack)<.23)return
lastTrack.copy(car.position)
for(let s of [-1,1]){
let p=car.localToWorld(V(1,0,s*.99)),i=Math.round(p.x/step)+160,j=Math.round(p.z/step)+160
for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){let n=i+a+321*(j+b)
let dx=pos.getX(n)-p.x,dz=pos.getZ(n)-p.z
if(abs(dx*sin(heading)+dz*cos(heading))<.238&&abs(dx*cos(heading)-dz*sin(heading))<.18){tracks[n]=.18+.11*rnd();paint(n)}}}cols.needsUpdate=true}

const rigid=new C.World({gravity:new C.Vec3(0,-9.81,0),allowSleep:true})
rigid.broadphase=new C.SAPBroadphase(rigid);rigid.solver.iterations=6;rigid.defaultContactMaterial.friction=.69;rigid.defaultContactMaterial.restitution=.12
let floorBody=new C.Body({mass:0,shape:new C.Plane()});floorBody.quaternion.setFromEuler(-pi/2,0,0);floorBody.collisionFilterGroup=2;floorBody.position.y=-.025;rigid.addBody(floorBody)
const sites=[{name:'Brick workshop',x:7.35,levels:1},{name:'Two-storey mill',x:-7.35,levels:2}]
let site=0,attachment=0,face=0,attack=null,held=null,shaking=0,revision=0,repeat=false,cooldown=0,clockTime=0,crashTimer=0
const gearNames=['Breaker','Crusher','Grapple','Bucket']
const icons=['M6 3h12v5l-2 2v5H8v-5L6 8ZM9 6h6M10 15v4l2 3 2-3v-4','M8 2h8v5H8zM8 6 3 12l2 8 5 2-3-7 5-6 5 6-3 7 5-2 2-8-5-6','M9 2h6v6H9zM9 7 3 12l1 7 5 3-2-6 5-5 5 5-2 6 5-3 1-7-6-5M12 11v6','M6 3h5l3 9 7 5-4 4H7L3 16zM7 17h10M9 7l1 5']
const gearButtons=gearNames.map((name,i)=>{let o=action($('attachments'),'<i>'+(i+6)+'</i><svg viewBox="0 0 24 24"><path d="'+icons[i]+'"/></svg>'+name,()=>equip(i));o.title=name+' ('+(i+6)+')';return o})
let gear=[group(bucket),group(bucket),group(bucket),diggingHead],jaws=[]
for(let i=0;i<3;i++){
let g=gear[i];box(g,black,.12,0,0,.32,.39,.39);box(g,gold,.35,0,0,.47,.45,.45)
for(let s of [-1,1]){box(g,black,.34,0,s*.229,.19,.27,.02);rod(g,steel,.32,0,.26*s,.065,.066).rotation.x=pi/2}
if(i===0){box(g,edge,.65,0,0,.23,.34,.34);rod(g,steel,.92,0,0,.086,.41).rotation.z=pi/2;box(g,black,1.14,0,0,.15,.12,.16)}
else for(let s of [-1,1]){let jaw=group(g,.47,s*.09,0);jaws.push({jaw,s,i})
for(let z of i===2?[-.22,.22]:[0]){beam(jaw,edge,[0,0,z],[.39,s*.22,z],.15,i===1?.45:.1);beam(jaw,black,[.39,s*.22,z],[.71,s*.045,z],.12,i===1?.42:.11)
for(let q=0;q<3;q++)box(jaw,steel,.44+.12*q,s*(.13-.061*q),z,.07,.14,.095)}}}
const brickPalette=[0xb65c3b,0xc77250,0x9e4c32,0xcf7950,0xb9603f],cement=[0xb1a893,0xcfc1a6,0xb5b0a2,0xe3d3b4]
function solid(size,mass,pos){
let body=new C.Body({mass,shape:new C.Box(new C.Vec3(size.x*.49,size.y*.49,size.z*.49)),sleepSpeedLimit:.45,sleepTimeLimit:.68})
body.collisionFilterGroup=2;body.position.copy(pos);rigid.addBody(body);return body}
let finish=new Map()
function masonry(color,type){
if(type!=='wall')return color
if(!finish.has(color)){
let m=new T.MeshStandardMaterial({color,map:plaster,bumpMap:plaster,bumpScale:.033});m.color.multiplyScalar(1.94);m.userData.brick=color;finish.set(color,m)}
return finish.get(color)}
function build(S){
if(S.pieces){fractures=fractures.filter(o=>o.parent?.userData.block?.site!==S)}
if(S.pieces)for(let p of S.pieces){rigid.removeBody(p.body);scene.remove(p.obj)}
S.pieces=[];S.lost=0;S.down=false
function piece(x,y,z,w,h,d,color,level,type,column=''){
let obj=box(scene,masonry(color,type),S.x+x,y,z,w,h,d),body=solid(obj.scale,0,obj.position)
let p={obj,body,type,level,column,standing:true,site:S,origin:obj.position.clone()}
S.pieces.push(p);obj.userData.block=p;return p}
for(let level=0;level<S.levels;level++){
let baseY=level*2.84
for(let side=0;side<4;side++){
let end=side<2,sgn=side%2?1:-1,n=end?8:6,span=end?4.8:3.36
for(let row=0;row<7;row++)for(let j=0;j<n;j++){
let door=end&&level===0&&(j===3||j===4)&&row<5
let windowHole=(end?level>0&&(j===1||j===2||j===5||j===6):j===2||j===3)&&row>=2&&row<=4
if(door||windowHole)continue
let u=(j+.5-n/2)*span/n,stone=row===0||row===6||S.levels===2&&(j===0||j===n-1),palette=stone?cement:brickPalette
let c=palette[Math.floor(rnd()*palette.length)]
piece(end?1.86*sgn:u,baseY+.19+row*.38,end?u:sgn*2.23,end?.34:span/n-.012,.368,end?span/n-.012:.33,c,level,'wall',side+'-'+j)
}}
for(let j=0;j<8;j++){
let z=(j-3.5)*.6
piece(0,baseY+2.75,z,4.29,.176,.593,level===S.levels-1?0x683e27:0x8c8274,level,'beam')
if(level===S.levels-1)for(let s of [-1,1]){
let p=piece(s*1.09,baseY+3.19,z,2.34,.136,.64,j%2?0xb44827:0xcc5e30,level,'roof')
p.obj.rotation.z=-s*.31;p.body.quaternion.copy(p.obj.quaternion);p.body.aabbNeedsUpdate=true}
}}
S.total=S.pieces.length;if(S.panes){windows(S);dress(S);frames=[];lastWork=null;recording=false;clearChips();leak=0;wetPatch.visible=false}revision++
}
sites.forEach(build)
function release(){
if(!held)return
held.freedAt=clockTime;held.body.type=C.Body.DYNAMIC;held.body.collisionResponse=true;held.body.velocity.set(0,-.5,0);held.body.wakeUp();held=null;revision++}
function equip(i){
transfer=null;aimTime=0;release();auto=attack=null;repeat=center=false;attachment=i;gear.forEach((g,n)=>g.visible=i===n);gearButtons.forEach((o,n)=>o.classList.toggle('on',i===n))
$('yard').classList.toggle('fold',i===3)
if(i!==3){sets[1][6]='u Tilt down';sets[1][7]='o Tilt up';choose(1);mode=0;$('view').textContent='Orbit';if(b<.4)b=.98;k=-.16;t=-1.18}
else {sets[1][6]='u Curl in';sets[1][7]='o Dump';choose(1);k=load?-2.6:-1.58}
revision++}
function relocate(n=site,newFace=0){
release();attack=auto=null;center=repeat=false;site=job5===4?1:(n+2)%2;face=newFace%4
let S=sites[site],angle=(S.x<0?pi:0)+face*pi/2
heading=angle;speed=steer=sw=0;let dist=face%2?7.55:7.35
if(vehicle===4)dist+=.72;car.position.set(S.x-dist*cos(angle),0,dist*sin(angle));car.rotation.set(0,heading,0)
yaw=face===0?-.44:-.26;pitch=face===0?.285:.43;zoom=vehicle===4?15.5:S.levels===2?14.9:13.6;b=1.17;t=-1.32;front.rotation.z=0
$('lot').textContent='Demolition · 0'+(site+1);$('structure').textContent=S.name
equip(attachment===3?0:attachment);revision++}
$('next').onclick=()=>relocate(site+1);$('prev').onclick=()=>relocate(site-1)
$('side').onclick=()=>relocate(site,face+1)
$('rebuild').onclick=()=>{release();build(sites[site]);relocate();notice('Building restored')}
let clouds=[]
const puffMap=tex(64,g=>{let a=g.createRadialGradient(32,32,0,32,32,32);a.addColorStop(0,'#e1c2a5e0');a.addColorStop(1,'#c0997000');g.fillStyle=a;g.fillRect(0,0,64,64)})
for(let i=0;i<50;i++){let m=new T.Sprite(new T.SpriteMaterial({map:puffMap,transparent:true,depthWrite:false}));scene.add(m);m.visible=false;clouds.push(m)}
let smokeIndex=0
function dust(v,n){if(dustLevel===0)return;if(weather||minQuality())n=Math.ceil(n*.48);for(let i=0;i<n;i++){let o=clouds[smokeIndex++%clouds.length];o.visible=true;o.life=1;o.position.copy(v);o.vel=V(rand(-1.45,1.45),rand(.3,1.8),rand(-1.45,1.45));o.scale.setScalar(.45)}}
function crash(big=false){
if(!ctx||!audio||crashTimer>0)return
crashTimer=.115
let len=big?.73:.39,buf=ctx.createBuffer(1,Math.floor(ctx.sampleRate*len),ctx.sampleRate),a=buf.getChannelData(0)
for(let i=0;i<a.length;i++){let f=i/a.length;a[i]=(Math.random()*2-1)*Math.exp(-f*5)*(.62+.38*cos(i*.0011))}
let src=ctx.createBufferSource(),filter=ctx.createBiquadFilter();filter.frequency.value=big?650:1280;src.buffer=buf;src.connect(filter).connect(ctx.destination);src.start()}
function free(p,power=0,dir=V()){
if(!p.standing)return
if(p.type==='beam'&&!p.rebar){p.rebar=true;for(let z of [-.24,.24])box(p.obj,0x5d392a,0,0,z,1.14,.18,.044)}
p.standing=false;p.site.lost++;let body=p.body
p.rest=0;p.freedAt=clockTime
// Keep direct impacts, supports and the leading edge of a collapse fully interactive.
let light=p.type==='wall'&&!power&&p.site.lost>(minQuality()?35:64)&&p.site.lost%5!==0
body.collisionFilterGroup=light?4:1;body.collisionFilterMask=light?2:-1
body.mass=p.type==='wall'?7:16;body.type=C.Body.DYNAMIC;body.linearDamping=.23;body.angularDamping=.36;body.updateMassProperties();body.wakeUp()
let scatter=power?.38:1.15
body.velocity.set(dir.x*power+rand(-scatter,scatter),max(0,power)*.37+rand(0,.18),dir.z*power+rand(-scatter,scatter))
body.angularVelocity.set(rand(-1,1),rand(-.75,.75),rand(-1,1));if(power)dust(p.obj.position,3)
revision++}
function supports(S){
for(let level=0;level<S.levels;level++){
let walls=S.pieces.filter(p=>p.level===level&&p.type==='wall'),broken=new Set()
for(let p of walls){if(!p.standing)broken.add(p.column);else if(broken.has(p.column))free(p)}
let count=walls.filter(p=>p.standing).length
if(level===S.levels-1){
for(let p of S.pieces)if(p.level===level&&p.type==='roof'&&p.standing&&!S.pieces.some(q=>q.level===level&&q.type==='beam'&&q.standing&&abs(q.origin.z-p.origin.z)<.15))free(p)
}
if(count<walls.length*.55&&S.pieces.some(p=>p.level>=level&&p.standing)){
if(S.collapseTime!=null){S.collapseLevel=min(level,S.collapseLevel);break}
S.collapseTime=clockTime;S.collapseLevel=level
shaking=.27;crash(true);dust(V(S.x,level*2.84+1,0),22);break}
}
if(S.lost===S.total&&!S.down){S.down=true;shatter(S,V());notice('Building down · Grab rubble or rebuild')}}
function smash(p,kind,dir){
let S=p.site,r=kind===5?2.03:kind===0?.91:kind===1?1.29:kind===4?1.37:.65
let origin=p.obj.position.clone()
rememberImpact(S);scatterChips(origin,brickPalette[0],dir,24)
for(let q of S.pieces)if(q.origin.distanceTo(origin)<r+.54&&q.origin.distanceTo(origin)>r)crack(q)
for(let q of S.pieces){
let d=q.obj.position.distanceTo(origin)
if(d>r)continue
if(q.standing)free(q,(kind===1?-1:1)*(1.6+2.7*(1-d/r)),dir)
else if(q!==held){q.freedAt=clockTime;q.body.wakeUp();q.body.velocity.set(dir.x*3,1.4,dir.z*3)}}
shaking=.16;dust(origin,10);supports(S);shatter(S,origin);crash(S.down)}
function reach(p){
let u=car.worldToLocal(p.obj.position.clone()).sub(turret.position),len=hypot(u.x,u.z)
let angle=Math.atan2(-u.z,u.x),toolAngle=clamp(Math.atan2(u.y,len)-.08,-.95,.68)
let x=len-1.08*cos(toolAngle),y=u.y-1.08*sin(toolAngle),r=hypot(x,y)
if(abs(angle)>1.59||r>4.42||r<1.03)return null
let mid=Math.atan2(y,x),bend=Math.acos(r/4.46)
return {sw:angle,b:mid+bend,t:mid-bend,k:toolAngle}}
function strike(p=null){
if(paused||attack||attachment===3)return
if(held){release();repeat=false;notice('Rubble released');return}
auto=null;center=false
if(!p){
let best=Infinity,tip=point(1,0)
for(let q of sites[site].pieces){
if(q.sorted||!q.standing&&attachment!==2)continue
let cost=tip.distanceTo(q.obj.position)+q.obj.position.y*.32+(attachment===2&&q.standing?3:0)
if(cost<best&&reach(q)){best=cost;p=q}
}}
let to=p&&reach(p)
if(!to&&!p&&easy&&attachment!==2&&!sites[site].down&&!sites[site].collapseTime&&sites[site].lost>0){
let S=sites[site],oldFace=face,holding=repeat
for(let step=1;step<=3&&!to;step++){relocate(site,oldFace+step);for(let q of S.pieces){if(q.standing&&(to=reach(q))){p=q;break}}}
repeat=holding;if(to)notice('Moved to the next wall')}
if(!to){notice(sites[site].down?'Building down · Choose grapple or rebuild':'Out of reach · Try Move around');repeat=false;return}
speed=0;attack={p,to,from:{sw,b,t,k},time:0,hit:false}
}
function work(dt){
if(!attack)return
let a=attack,to=a.to,f=a.time+=dt,impact=attachment===0?.46:.61
let progress=clamp(f/impact,0,1),e=progress*progress*(3-2*progress)
let retract=f<impact?.16*sin(pi*progress):.19*clamp((f-impact)/.24,0,1)
sw=mix(a.from.sw,to.sw,e);b=mix(a.from.b,to.b,e)+retract;t=mix(a.from.t,to.t,e)-retract;k=mix(a.from.k,to.k,e)
if(!a.crack&&f>=impact*.56){crack(a.p);a.crack=true;revision++}
if(f>=impact&&!a.hit){
a.hit=true;let p=a.p
if(attachment===2){free(p);held=p;p.body.type=C.Body.KINEMATIC;p.body.collisionResponse=false;p.body.velocity.setZero();p.body.angularVelocity.setZero();p.body.wakeUp();supports(p.site);repeat=false;crash()}
else smash(p,attachment,V(cos(heading+sw),0,-sin(heading+sw)))}
if(f>=impact+.27)attack=null}
function demolish(dt){
clockTime+=dt;crashTimer-=dt;cooldown-=dt
if(repeat&&!attack&&!held&&attachment!==3)strike()
work(dt);pose()
for(let {jaw,s,i} of jaws)if(i===attachment)jaw.rotation.z=s*(held?-.1:attack?.34*cos(attack.time*5):.25)
let tip=point(1.02,0)
if(held){held.body.position.copy(tip);held.body.aabbNeedsUpdate=true;held.body.velocity.setZero();revision++}
let frontPoint=fork.localToWorld(V(.92,-.17,0)),manual='qeikjluo'.split('').some(c=>keys[c])
for(let S of sites){
if(abs(S.x-car.position.x)>11)continue
for(let p of S.pieces){
let v=p.obj.position
if(p===held)continue
if(vehicle===0&&(speed>.06||keys.r||keys.f||keys.z||keys.x)){
let dx=v.x-frontPoint.x,dz=v.z-frontPoint.z
if(abs(dx*cos(heading)-dz*sin(heading))<.55&&abs(dx*sin(heading)+dz*cos(heading))<1.37&&abs(v.y-frontPoint.y)<.63){
if(p.standing&&cooldown<=0){smash(p,4,V(-cos(heading),0,sin(heading)));cooldown=.21;speed*=.48}
else if(!p.standing){p.freedAt=clockTime;p.body.wakeUp();p.body.velocity.set(-cos(heading)*max(1,speed),keys.r?2.2:.63,sin(heading)*max(1,speed))}}}
if(vehicle<2&&manual&&!attack&&p.standing&&tip.distanceTo(v)<.55&&cooldown<=0&&!held){
smash(p,attachment,V(cos(heading+sw),0,-sin(heading+sw)));cooldown=.26}}}
if(sites.some(S=>S.pieces.some(p=>!p.standing&&p.body.sleepState!==C.Body.SLEEPING))){
let awake=0
for(let S of sites)for(let p of S.pieces)if(!p.standing&&p!==held&&p.body.sleepState!==C.Body.SLEEPING){
let o=p.body
if(clockTime-p.freedAt>3&&o.position.y<2.6&&o.velocity.lengthSquared()<.46){o.sleep();continue}
if(o.position.y<1.8&&o.velocity.lengthSquared()<.15&&o.angularVelocity.lengthSquared()<.53){p.rest=(p.rest||0)+dt;if(p.rest>.36){o.sleep();continue}}else p.rest=0
awake++}
rigid.solver.iterations=awake>90?4:6;rigid.step(awake>90?1/40:1/55,min(dt,.065),3)
for(let S of sites)for(let p of S.pieces)if(!p.standing&&p.body.sleepState!==C.Body.SLEEPING){
let y=p.obj.position.y;p.obj.position.copy(p.body.position);p.obj.quaternion.copy(p.body.quaternion);revision++
if(y>.36&&p.obj.position.y<=.36&&p.body.velocity.y< -1){dust(p.obj.position,2);crash()}}}
for(let o of clouds)if(o.visible){o.life-=dt*.91;o.position.addScaledVector(o.vel,dt);o.scale.setScalar(2.25-1.86*o.life);o.material.opacity=max(0,o.life*.63);if(o.life<=0)o.visible=false;revision++}
let S=sites[site],pct=Math.floor(S.lost/S.total*100)
$('percent').textContent=pct+'%';$('damage').value=pct
if(vehicle<2&&attachment!==3&&panel!==2){
$('act').textContent=held?'Release rubble':attachment===2?'Grab piece':attachment===1?'Crush wall':'Break wall'
$('hint').textContent=held?'Swing with Q / E · Space to drop':S.down?'Building down · Grab rubble or rebuild':attachment===2?'Click a piece to grab it':'Click a wall to aim · Hold Space to repeat'
$('tool').textContent=gearNames[attachment];$('pct').textContent=S.lost+' / '+S.total;$('fill').value=S.lost/S.total
}}
let ray=new T.Raycaster,pressPos
canvas.addEventListener('pointerdown',e=>pressPos=[e.clientX,e.clientY])

let previousEye=V(99,99,99),previousFocus=V(99,99,99)
function clearView(target){
let eye=camera.position
if(previousEye.distanceToSquared(eye)<.025&&previousFocus.distanceToSquared(target)<.025)return
previousEye.copy(eye);previousFocus.copy(target)
let dx=target.x-eye.x,dz=target.z-eye.z,len=hypot(dx,dz)||1;dx/=len;dz/=len
function obscures(x,y,z,pad=0){
let vx=x-eye.x,vz=z-eye.z,depth=vx*dx+vz*dz
return depth> -2.8&&depth<len*.74&&abs(vx*dz-vz*dx)<3+depth*.38+pad&&y>eye.y+(target.y-eye.y)*clamp(depth/len,0,1)-3.7-pad
}
for(let c of crowns){let v=c.position;c.visible=!obscures(v.x,v.y,v.z,1.7)}
for(let o of world.children){
if(o.isSprite)continue
if(!o.isInstancedMesh){let v=o.position;o.visible=!obscures(v.x,v.y,v.z);continue}
let src=o.userData.original??=o.instanceMatrix.array.slice(),dst=o.instanceMatrix.array,count=0
for(let j=0;j<src.length;j+=16){
let y=src[j+13];if(y>.12&&obscures(src[j+12],y,src[j+14],1))continue
for(let k=0;k<16;k++)dst[count*16+k]=src[j+k];count++}
o.count=count;o.instanceMatrix.needsUpdate=true;o.frustumCulled=false
}}

const originals=car.children.slice(),fleet=[null],rolling=[],flat=0x29312f
const names=['JCB backhoe','Crawler excavator','Dumper truck','Bulldozer','Wrecking crane','Tractor & trolley'],costs=[0,15000,8000,20000,35000,5000]
let running=true,weather=0,dirty=0,wear=0,mission=-1,done=0,driven=0,water=0,aiming=null,aimTime=0,reachOffset=0,transfer=null,bladeDown=false,ballSwing=null,jobTick=0,swingTimer=0,tipTime=0,mirrorTime=0,stormTime=0,cycleTime=0,hand=false
let save={cash:0,owned:[0],up:[],wins:[]}
try{let v=JSON.parse(localStorage.getItem('mitti-works-1'));if(v?.owned)save=v}catch{}
const money=n=>'₹'+n.toLocaleString('en-IN')
function bank(){try{localStorage.setItem('mitti-works-1',JSON.stringify(save))}catch{}$('cash').textContent=money(save.cash)}
bank()
const baseSave={title:'Mitti Construction',fuel:Array(15).fill(100),plots:[0,-1,-1,0,0,0],crew:0,drivers:0,level:1,finished:[],used:[],paid:0,dispatch:0,quality:'Auto',automatic:true}
save.v5={...baseSave,...save.v5};const company=save.v5
quality=company.quality
const minQuality=()=>quality==='Performance'||quality==='Auto'&&renderScale<.78
function truckWheel(p,x,z,r,i){
let g=group(p,x,r,z),s=Math.sign(z)
for(let [color,size,w] of [[black,r,.39],[edge,r*.78,.415],[i===5?0xe6d9b6:steel,r*.56,.44],[flat,r*.26,.48]])rod(g,color,0,0,0,size,w).rotation.x=pi/2
for(let j=0;j<16;j++){let a=j*pi/8;box(g,edge,sin(a)*r,cos(a)*r,0,.14,.07,.39).rotation.z=-a}
batch(g);rolling.push({g,r,i});return g}
function cabin(p,x,y,c,w=1.75){
box(p,c,x,y,0,1.72,.76,w);box(p,0x375767,x,y+.88,0,1.65,1.06,w-.07)
box(p,c,x,y+1.49,0,1.85,.17,w+.15)
for(let s of [-1,1]){
for(let j of [-1,1])box(p,flat,x+j*.8,y+.88,s*(w/2-.03),.099,1.14,.105)
box(p,flat,x+.35,y+.88,s*w/2,.065,1.14,.075)
box(p,white,x-.87,y-.08,s*.64,.056,.18,.34);box(p,black,x-.78,y+.97,s*(w/2+.13),.14,.34,.17)}
for(let j=0;j<4;j++)box(p,edge,x-.88,y-.24+.12*j,0,.074,.06,.78)}
function tracked(p,i){
for(let s of [-1,1]){box(p,black,0,.49,s,3.65,.82,.51)
for(let j=-2;j<=2;j++)truckWheel(p,j*.82,s*1.09,.45,i)
for(let j=-9;j<=9;j++)for(let y of [.075,.94])box(p,edge,j*.205,y,s,.175,.11,.64)}
box(p,flat,0,.95,0,3.2,.37,2)}
for(let i=1;i<6;i++)fleet.push(group(car))
let excav=fleet[1],truck=fleet[2],dozer=fleet[3],crane=fleet[4],tractor=fleet[5]
tracked(excav,1);tracked(dozer,3);tracked(crane,4)
for(let p of [excav,crane]){rod(p,black,0,1.18,0,1.24,.32);box(p,gold,0,1.59,0,3.4,.85,2.3);cabin(p,.46,1.85,gold,1.05);box(p,edge,-1.02,2.11,0,1.22,.37,2.12)
for(let s of [-1,1])decal(p,-.85,1.57,s*1.16,1.12,.4,p===excav?'EX 210':'LIFT')}
cabin(dozer,.57,1.7,gold);box(dozer,gold,-1.36,1.46,0,1.9,1.11,1.74)
let blade=group(dozer,-2.84,.86,0)
box(blade,gold,0,0,0,.21,1.24,3.26).rotation.z=.14;box(blade,steel,-.15,-.6,0,.24,.17,3.35)
for(let s of [-1,1]){box(blade,gold,-.12,0,s*1.61,.48,1.29,.13);beam(blade,edge,[0,0,s*1.34],[2.65,0,s*1.34],.17);beam(blade,steel,[0,.24,s*.75],[1.45,.89,s*.75],.072,.072,true)}
const jib=group(crane,1.21,1.8,0)
for(let s of [-1,1]){beam(jib,gold,[0,0,s*.31],[3.9,5.68,s*.19],.15);beam(jib,black,[-2.75,.4,s*.31],[3.9,5.68,s*.19],.039)}
for(let j=0;j<13;j++)beam(jib,gold,[.3*j,.437*j,j%2?.25:-.25],[.3*j+.3,.437*j+.437,j%2?-.25:.25],.095)
let chain=group(jib,3.9,5.68,0)
rod(chain,edge,0,-2.9,0,.043,5.8)
let wreck=oval(chain,0x303539,0,-5.85,0,.74,.74,.74)
rod(chain,steel,0,-5.15,0,.14,.27)
let beds={},cargo={2:0,5:0}
for(let i of [2,5]){
let g=fleet[i],tr=i===5,c=tr?0x26865a:0xcb3f23
box(g,edge,0,.89,0,tr?6.3:5.79,.32,tr?.44:1.88)
if(tr){cabin(g,-1.26,1.43,c,1.32);box(g,c,-2.53,1,0,1.38,.83,1.2);rod(g,flat,-2.61,1.95,.45,.071,1.35)}
else cabin(g,-2.03,1.64,c,2.12)
for(let s of [-1,1])for(let x of tr?[-2.77,-.8,2.26]:[-1.95,1,2.29])truckWheel(g,x,s*(tr?.89:1.02),tr?(x===-.8?.79:.49):.57,i)
let hinge=group(g,tr?3.62:2.94,1.18,0),bin=group(hinge,tr?-1.48:-1.86,0,0),len=tr?2.96:3.72
box(bin,flat,0,0,0,len,.14,2.13)
for(let s of [-1,1]){box(bin,c,s*len/2,.51,0,.13,1.04,2.1);box(bin,c,0,.51,s*1.03,len,1.04,.13)
for(let j=-2;j<=2;j++)box(bin,tr?0x155937:0x982719,j*len*.22,.52,s*1.12,.082,1.02,.08)
box(bin,white,0,.24,s*1.116,len,.073,.035)}
let heap=oval(bin,0x99542e,0,.13,0,len*.47,1,.99)
beds[i]={hinge,bin,heap};batch(bin)}
for(let g of fleet.slice(1)){batch(g);g.visible=false}
let parked=group(scene),parkedId=2
function park(i,x,z,angle=0){
if(i===vehicle)return
parkedId=i;parked.clear();parked.add(fleet[i]);parked.position.set(x,height(x,z),z);parked.rotation.y=angle;fleet[i].visible=true;parked.visible=true
}
function stow(){if(parked.children.length){car.add(fleet[parkedId]);fleet[parkedId].visible=false}parked.visible=false}
stow()
function switchTo(i,keep=false){
jobMove=null;cancelRoute();if(walkMode)toggleWalk();frames=[];recording=false;lastWork=null;stuck=outriggers=false;slip=0;marker.visible=false
let jump=parked.visible&&i===parkedId,spot=parked.position.clone(),dir=parked.rotation.y
if(jump||i>=2)stow()
release();attack=auto=transfer=ballSwing=null;tipTime=0;hand=repeat=center=false;aiming=null;keys={};speed=sw=0
if(vehicle<2)storedLoads[vehicle]=load
fleetDirt[vehicle]=dirty;fleetWear[vehicle]=wear;dirty=fleetDirt[i];wear=fleetWear[i]
vehicle=i;load=i<2?storedLoads[i]:0;running=true;front.rotation.z=0;tilt=0;bladeDown=false
for(let o of originals)if(!o.isLight&&!headlight.includes(o)&&!lamps.some(l=>l.target===o))o.visible=i===0||o===shadow||o===turret&&i===1
for(let j=1;j<fleet.length;j++)if(fleet[j].parent===car)fleet[j].visible=j===i
for(let a of Object.values(beds))a.hinge.rotation.z=0
if(jump){car.position.copy(spot);heading=dir}
if(!keep&&i>=2&&i!==4&&!jump){car.position.set(0,0,7);heading=0}
if(i===4){attachment=0;relocate(site,0)}
if(i<2)equip(i===1?3:attachment)
else choose(0)
mode=0;yaw=-.4;pitch=i===4?.33:.29;zoom=i===4?15.5:13.6;$('view').textContent='Orbit'
car.rotation.y=heading;deployMachine();syncUI();revision++}

const jobs=[
['Dig a pond','Excavate four bucket loads by the field.',5000,4],
['Load a dumper','Fill the red truck with three scoops.',8000,3],
['Demolish the workshop','Bring down the entire brick building.',15000,100],
['Clear construction debris','Collect five blocks with the grapple.',20000,5],
['Build a village road','Grade 12 metres with the blade down.',35000,12]]
let jobLabel=['Pond','Dumper','Workshop','Rubble','Road'],jobHints=['Scoop soil and unload on the bank','Scoop, then load the truck','Break walls · Move around for a new angle','Grab a block and send it to the skip','Lower blade · Hold W to grade']
let savedJob=-1,roadProgress=0,prize=0
function openHub(type){
keys={};paused=true;repeat=false;let h=$('hub');h.innerHTML='<div class="head"><h2>'+({jobs:'Village jobs',garage:'Garage',easy:'Controls',company:'Company',used:'Used machines',build5:'Build village'})[type]+'</h2><button id="closehub">✕</button></div>'
function sub(s){let p=document.createElement('p');p.textContent=s;h.append(p)}
function entry(title,description,label,fn){let row=document.createElement('div');row.className='entry';h.append(row);action(row,'<span>'+title+'<small>'+description+'</small></span><em>'+label+'</em>',fn);return row}
function leave(){h.close();paused=false;last=performance.now()}
$('closehub').onclick=leave;h.oncancel=e=>{e.preventDefault();leave()}
business(type,entry,sub,leave,h)
if(type==='used')names.forEach((name,i)=>{if(save.owned.includes(i))return
let cost=Math.round(costs[i]*.6);entry(name,'68% condition · Service in Garage',money(cost),()=>{if(save.cash<cost){leave();notice('Complete jobs to earn more');return}save.cash-=cost;save.owned.push(i);company.used.push(i);fleetWear[i]=.32;if(vehicle===i)wear=.32;bank();openHub('garage')})})
if(type==='easy'){
entry('Graphics','Auto adjusts resolution as you play.',quality,()=>{qualitySet(({Auto:'Performance',High:'Auto',Performance:'High'})[quality]);openHub(type)})
entry('Automatic tools','Click soil for bucket or a wall for demolition.',company.automatic?'On':'Off',()=>{company.automatic=!company.automatic;bank();openHub(type)})
entry('Stabilizers','Lock machine in place for work.',outriggers?'Retract':'Deploy',()=>{cancelRoute();outriggers=!outriggers;leave()})
entry('Reset position','Return to the work area · Backspace','Reset',()=>{leave();resetPosition()})
entry('Cinematic view','H to restore controls','Hide HUD',()=>{leave();hudToggle()})
sub('Choose how you want to operate the machine.')
for(let v of [true,false])entry(v?'Easy mode':'Realistic mode',v?'Aim with the mouse. Click to work, right-click to release. Scroll for reach. Space brakes.':'Control the boom, stick and tilt individually. Space runs a work cycle. B brakes.',easy===v?'Selected':'Select',()=>{easy=v;leave();syncUI();notice(v?'Easy mode':'Realistic mode')})
sub('WASD drives · E cycles tools in Easy mode · C changes camera · Drag to orbit · Shift + scroll to zoom · P toggles ignition · Esc pauses.')
entry('Weather','Clear, rain or thunderstorm',['Clear','Rain','Storm'][weather],()=>{changeWeather();openHub(type)})
}
if(type==='jobs'){
sub('Complete a job for in-game rupees. The machine and work area are ready when you arrive.')
v5jobs.forEach(([name,desc,reward],i)=>entry((company.finished.includes(i)?'✓ ':'')+name,desc,money(reward),()=>{leave();startContract(i)}))
jobs.forEach(([name,desc,reward],i)=>entry((save.wins.includes(i)?'✓ ':'')+name,desc,money(reward),()=>{leave();begin(i)}))
entry('Free roam','Explore or dig anywhere.','Play',()=>{leave();quit();switchTo(0);equip(3);car.position.set(0,0,7);heading=0})}
if(type==='garage'){
sub('Balance '+money(save.cash)+' · Try any vehicle for free. Buy it to unlock performance tuning.')
names.forEach((name,i)=>{
let own=save.owned.includes(i),row=entry(name,['Dig, load and demolish','Tracked digging and demolition','Carry soil and tip the bed','Grade roads and push debris','Swing the wrecking ball','Haul soil in a tipping trolley'][i]??machines5[i-6]?.[1],vehicle===i?'Active':own?'Drive':'Try',()=>{leave();if(i!==vehicle){if(mission>=0||job5>=0||activePlot>=0)quit();switchTo(i);notice(name)}})
let price=own?3000:costs[i]
if(!save.up.includes(i)){let buy=action(row,own?'Tune ₹3,000':money(price),()=>{if(save.cash<price){buy.textContent='Need '+money(price-save.cash);return}save.cash-=price;(own?save.up:save.owned).push(i);bank();openHub(type)})
buy.className='buy'}})
sub('Tuning increases top speed by 25%. Dirt '+Math.round(dirty*100)+'% · Condition '+Math.round(100-wear*100)+'%')
let service=document.createElement('div');service.id='service';h.append(service)
action(service,'Wash',()=>{washTime=2.5;dirty=0;leave();notice('Machine washed')})
action(service,'Service',()=>{company.used=company.used.filter(i=>i!==vehicle);bank();wear=0;leave();notice('Service complete')})
action(service,running?'Stop engine':'Start engine',()=>{leave();ignition()})}
if(!h.open)h.showModal()}
for(let id of ['easy','garage','jobs','company','build5'])$(id).onclick=()=>openHub(id)
function ignition(){running=!running;keys={};speed=0;repeat=false;auto=attack=transfer=null;notice(running?'Engine started':'Engine off · P to start')}
function syncUI(){
$('aim').hidden=true;
$('hudname').textContent=names[vehicle];$('easy').textContent=(easy?'Easy':'Realistic')+' ▾';document.body.classList.toggle('simple',easy||vehicle>=2)
$('yard').hidden=vehicle>=2&&vehicle!==4;$('attachments').style.display=vehicle===4?'none':''
$('keys').classList.remove('hide');$('min').lastChild.textContent='−'
$('dig').querySelector('kbd').textContent=easy||vehicle>=2?'CLICK':'SPACE'
$('quick').replaceChildren()
if(easy||vehicle>=2){
let a=action($('quick'),vehicle<2?'Tool · E':'Ignition',()=>vehicle<2?equip((attachment+1)%4):ignition())
action($('quick'),'Camera',cycle);action($('quick'),['Clear','Rain','Storm'][weather],changeWeather)
}else{
precision=action($('quick'),'Slow',()=>{slow=!slow;precision.classList.toggle('active',slow)})
action($('quick'),'Center arm',()=>press('v'));action($('quick'),'Camera',cycle)}
choose(panel)}
function quit(){job5=activePlot=-1;jobBusy=0;paving=false;$('yard').hidden=vehicle>=2&&vehicle!==4;mission=-1;done=0;$('brief').hidden=true;repeat=false;keys={}}
$('quitjob').onclick=quit
function begin(i){
quit();stow();switchTo(i===4?3:0);mission=i;done=0;roadProgress=0;easy=true;running=true
if(i===0||i===1){car.position.set(0,0,7);heading=0;load=0;equip(3);yaw=-.48;pitch=.48;zoom=12;reachOffset=0;if(i===1){park(2,2.24,3.4);cargo[2]=0}
for(let n=0;n<pos.count;n++)if(hypot(pos.getX(n)-4.4,pos.getZ(n)-7)<2.8){pos.setY(n,base[n]);paint(n)}refresh();pond.visible=false}
if(i===2||i===3){build(sites[0]);relocate(0,0);equip(i===2?1:2)
if(i===3){let blocks=sites[0].pieces.filter(p=>p.origin.x<6&&p.origin.y<1.2)
for(let p of blocks){free(p);p.body.position.x-=rand(.65,1.56);p.body.aabbNeedsUpdate=true}supports(sites[0])}}
if(i===4){car.position.set(8,0,7);heading=0;mode=1;$('view').textContent='Drive';road.fill(0);for(let n=0;n<pos.count;n++)if(abs(pos.getZ(n)-7)<2)paint(n);cols.needsUpdate=true}
syncUI();$('brief').hidden=false;$('assist').textContent=i===2?'Move around':i===4?'Lower blade':'Work';notice(jobs[i][0]);revision++}
function progressJob(){
if(mission<0)return
let [name,desc,amount,total]=jobs[mission]
if(mission===2)done=Math.floor(100*sites[0].lost/sites[0].total)
if(mission===1)done=Math.floor(cargo[2]+.001)
if(mission===4)done=Math.floor(roadProgress)
$('objective').textContent=jobLabel[mission]+'  '+Math.floor(done)+' / '+total+(mission===2?'%':mission===4?' m':'')+'  ·  '+jobHints[mission]
if(done>=total){if(mission===0)pond.visible=true
if(!save.wins.includes(mission))save.wins.push(mission);quit();payJob(amount,name);revision++}}
$('assist').onclick=()=>job5===4?relocate(1,face+1):mission===2?relocate(site,face+1):perform()
function dock(){if(!parked.visible)return null;let v=beds[parkedId].bin.getWorldPosition(V());v.y+=1.35;let local=car.worldToLocal(v.clone()).sub(turret.position)
if(local.x<-.05||hypot(local.x,local.z)>5.15||cargo[parkedId]>=3)return null
return v}
function sendLoad(v,kind){
if(transfer||auto||attack)return
let u=car.worldToLocal(v.clone()).sub(turret.position),r=hypot(u.x,u.z),y=kind==='soil'?-.14:1.94
if(u.x<-.2||r>5.36){notice('Out of reach · Move closer');return}
let x=clamp(r-.68,.94,3.91),mid=Math.atan2(y,x),bend=Math.acos(clamp(hypot(x,y)/4.46,0,1))
transfer={kind,v,sw,b,t,k,time:0,goal:[clamp(Math.atan2(-u.z,u.x),-1.55,1.55),mid+bend,mid-bend]};speed=0}
function deliveries(dt){
if(!transfer)return
let h=transfer;h.time+=dt;let f=h.time,p=clamp(f/.8,0,1);p=p*p*(3-2*p)
sw=mix(h.sw,h.goal[0],p);b=mix(h.b,h.goal[1],p);t=mix(h.t,h.goal[2],p);k=mix(h.k,-.72,clamp((f-.65)/.49,0,1));pose()
if(f>1.06&&!h.did){h.did=true
if(h.kind==='truck'){cargo[parkedId]=min(3,Math.round((cargo[parkedId]+load)*10000)/10000);load=0;dust(h.v,5);notice((parkedId===5?'Trolley':'Truck')+' loaded · '+Math.round(100*cargo[parkedId]/3)+'%')}
else if(h.kind==='skip'){let p=held;release();if(p){p.body.position.set(h.v.x,.6,h.v.z);p.body.aabbNeedsUpdate=true;if(mission===3&&!p.sorted){p.sorted=true;done++}}}
else earth(h.v,load)}
if(f>1.25){transfer=null;aiming=null;revision++}}
function perform(right=false,target=null){
aimTime=0
if(walkMode){toggleWalk();return}
if(!running){ignition();return}
if(transfer||auto||attack||paused||replayMode)return
if(stuck){stuck=false;slip=0;boost=6;notice('Traction assist engaged');return}
if(extraAction())return
if(vehicle===4){if(!ballSwing)ballSwing={time:0,hit:false};return}
if(vehicle===3){bladeDown=!bladeDown;$('assist').textContent=bladeDown?'Raise blade':'Lower blade';notice(bladeDown?'Blade down · Drive forward':'Blade raised');return}
if(vehicle===2||vehicle===5){if(!cargo[vehicle]){let i=vehicle;quit();stow();switchTo(0);car.position.set(0,0,7);heading=0;load=0;equip(3);easy=true;syncUI();park(i,i===5?1.43:2.24,3.4);yaw=-.48;pitch=.48;zoom=12;notice('Scoop, then load · Switch back in Garage');return}if(!tipTime)tipTime=.01;return}
if(panel===2){start();return}
if(held){if(mission===3)sendLoad(car.localToWorld(V(2,.5,-3.6)),'skip');else release();return}
if(attachment!==3){if(!right)strike(target?.block||null);return}
if(load>.001){
let bed=dock()
if(bed&&(mission===1||target?.truck||!target&&mission!==0)){sendLoad(bed,'truck');return}
let v=mission===0?car.localToWorld(V(2.6,0,3.3)):target?.ground||car.localToWorld(V(3.3,0,2.9))
sendLoad(v,'soil');return}
if(right){notice('Bucket empty · Click to scoop');return}
let v=target?.ground,rad=2.64
if(v&&mission!==0&&mission!==1){let loc=car.worldToLocal(v.clone()).sub(turret.position);rad=hypot(loc.x,loc.z)
if(loc.x<-.05||rad>4.45){notice('Aim behind the machine, within reach');return}
sw=clamp(Math.atan2(-loc.z,loc.x),-1.54,1.54)}
else {sw=mission===0?[-.27,.07,.36,-.12][done]||0:parked.visible?[-.22,.08,.35][Math.floor(cargo[parkedId])]||0:0;rad=mission===0?[2.5,2.48,2.53,3.04][done]||2.64:2.64}
start();if(auto)auto.rad=clamp(rad+reachOffset,1.18,3.87)}

const pond=oval(scene,0x428f99,4.28,-.19,7,1.16,.159,1.06);pond.visible=false
let stream=group(scene)
for(let j=-20;j<20;j++){box(stream,0x398898,22,-.12,j*2+1,5.95,.18,2.005)
for(let k=0;k<4;k++)box(stream,0x69b1ac,22+2.3*sin(j*16+k*9),-.022,j*2+k*.43,.042,.014,.4+.26*cos(j+k))}
batch(stream)
for(let n=0;n<pos.count;n++)if(abs(pos.getX(n)-22)<3){pos.setY(n,-.87);base[n]=-.87}
refresh()
let countryside=group(scene)
for(let i=0;i<25;i++)box(countryside,i%2?0x96724a:0xa98255,18.88+i*.26,.05,5,.25,.16,4.5)
for(let s of [-1,1]){for(let i=0;i<=6;i++)box(countryside,brown,19+i,.54,5+s*2.2,.14,1.05,.14)
box(countryside,brown,22,.91,5+s*2.2,6.7,.11,.13)
for(let j=0;j<40;j++){let z=j*2-39;oval(countryside,0x7b8051,22+s*3.16,-.09,z,.48,.29,1.3)}}
for(let j=0;j<12;j++){let z=17+j*.78
box(countryside,j%2?0x7c982f:0x96a733,11,.1,z,11,.25,.62)
for(let n=0;n<14;n++)box(countryside,0xc4ad4a,5.7+n*.79,.47,z,.48,.71,.31).rotation.z=rand(-.25,.25)}
for(let j=0;j<2;j++){
let p=group(scene,-4.6+j*5,0,-10.52);obstacles.push([p.position.x,p.position.z,2.3])
box(p,j?0x2b8877:0xc67e32,0,.64,0,3.93,1.36,1.71);box(p,brown,0,1.34,.36,4.2,.13,1.79)
for(let s of [-1,1])box(p,brown,1.88*s,1.52,0,.13,3.12,.13)
for(let a=0;a<10;a++)box(p,a%2?white:j?0x245a51:0xc54a27,a*.44-1.98,3.02,.13,.44,.16,2.6).rotation.x=.13
let sign=tex(256,g=>{g.fillStyle=j?'#164438':'#902d16';g.fillRect(0,0,256,256);g.scale(1,4);g.font='bold 24px Arial';g.textAlign='center';g.fillStyle='#fff4c1';g.fillText(j?'किराणा • KIRANA':'चहा • CHAI DHABA',128,41,242)})
mesh(p,new T.PlaneGeometry(3.96,.71),new T.MeshBasicMaterial({map:sign}),0,2.68,1.44)
for(let a=0;a<8;a++)rod(p,j?0xe68825:steel,a*.38-1.3,1.55,.76,.096,.32);batch(p)}
let walkers=[]
for(let i=0;i<6;i++){let p=group(scene,-7+i*2.35,0,-8.5),legs=[]
if(i<4){let c=[0xaf4626,0x176b85,0xdd9933,0x478a5d][i]
oval(p,0x875335,0,1.58,0,.155,.199,.16);oval(p,black,0,1.71,0,.16,.102,.17);box(p,c,0,1.07,0,.4,.67,.26)
for(let s of [-1,1]){box(p,c,.262*s,1.14,0,.13,.39,.18);rod(p,0x875335,.262*s,.82,0,.065,.31);legs.push(box(p,0x333c50,.12*s,.399,0,.16,.79,.186))}}
else {p.position.set(i===4?13:15,0,-6);oval(p,white,0,1.03,0,.92,.53,.39);oval(p,0x583927,-.16,1.18,.18,.46,.4,.3);oval(p,white,.86,1.31,0,.34,.39,.24);oval(p,0x996f5f,1.08,1.2,0,.26,.16,.18)
for(let s of [-1,1]){rod(p,brown,.86,1.68,.17*s,.044,.26).rotation.x=.6*s;for(let x of [-.58,.56])legs.push(rod(p,white,x,.39,s*.24,.089,.78))}}
walkers.push({p,legs,x:p.position.x})}
let farm=group(scene,0,0,15.4)
box(farm,0x96382b,0,.86,0,2.9,.69,1.1);box(farm,0x9c3423,.45,2,0,1.58,.14,1.48)
for(let s of [-1,1]){for(let [x,r] of [[.69,.66],[-1.01,.39]])truckWheel(farm,x,s*.66,r,6);box(farm,black,.74,1.49,.53*s,.082,1.04,.082)}
let skip=group(scene,2.4,0,-3.6)
for(let s of [-1,1]){box(skip,0x327664,.98*s,.48,0,.13,.95,2);box(skip,0x327664,0,.48,.98*s,2,.95,.13)}
skip.visible=false;batch(skip);batch(countryside)
let puddles=Array.from({length:23},(_,i)=>{let x=rand(-15,15),z=rand(-10,10);return oval(scene,new T.MeshStandardMaterial({color:0x65767a,roughness:.17}),x,height(x,z),z,rand(.4,1.3),.038,rand(.27,.83))})
let cover=$('weather'),fx=cover.getContext('2d')
function changeWeather(){weather=(weather+1)%3;scene.fog.density=[.012,.026,.044][weather];notice(['Clear skies','Rain · Reduced grip','Thunderstorm'][weather]);syncUI();revision++}
function rain(dt){
if(cover.width!==innerWidth||cover.height!==innerHeight){cover.width=innerWidth;cover.height=innerHeight}
let w=cover.width,h=cover.height
fx.clearRect(0,0,w,h)
if(mode===3&&vehicle===0){
let cx=w*.5,cy=h*.795;fx.fillStyle='#111719ed';fx.beginPath();fx.roundRect(cx-117,cy-61,234,59,15);fx.fill()
fx.font='bold 13px Arial';fx.textAlign='center';fx.fillStyle='#ffbe21';fx.fillText(Math.round(abs(speed)*3.6)+' km/h   ·   '+(running?Math.round(780+abs(speed)*205+(auto||attack?360:0)):0)+' rpm',cx,cy-38)
fx.fillStyle='#d0dad7';fx.fillText(gearNames[attachment]+'   /   '+(running?'Engine on':'Engine off'),cx,cy-17)}
for(let m of puddles)m.visible=!!weather
if(!weather)return
fx.fillStyle=weather===1?'#263d5528':'#0c1c3d61';fx.fillRect(0,0,w,h)
fx.strokeStyle='#ddefff77';fx.lineWidth=1;fx.beginPath()
for(let i=0;i<weather*185;i++){let a=(i*281.57-clockTime*236+w*100000)%w,b=(i*117.31+clockTime*(570+i%6*41))%h;fx.moveTo(a,b);fx.lineTo(a-5,b+17)}fx.stroke()
if(weather===2){stormTime-=dt;if(stormTime<=0){stormTime=rand(5,12);crash(true)}if(stormTime>4&&stormTime%5<.11){fx.fillStyle='#e6ecff55';fx.fillRect(0,0,w,h)}}}
let rudder=group(car,-.59,2.33,0);rudder.rotation.z=.69
mesh(rudder,new T.TorusGeometry(.222,.026,8,28),black).rotation.x=pi/2
for(let j=0;j<3;j++)box(rudder,edge,0,0,0,.4,.025,.023).rotation.y=j*pi/3
let levers=[]
for(let s of [-1,1]){let p=group(car,.16,1.9,s*.43);rod(p,steel,0,.215,0,.022,.43);oval(p,black,0,.43,0,.059,.08,.052);levers.push(p)}
let mudParts=[]
for(let {wheel,r} of wheels)for(let j=0;j<9;j++){let angle=j*.698;mudParts.push(oval(wheel,0x62412a,r*.86*cos(angle),r*.86*sin(angle),r*.31*Math.sign(wheel.parent.position.z),.102,.074,.038))}
let mirrorEls=Array.from($('mirrors').children)
function cockpit(dt){
$('mirrors').hidden=mode!==3;rudder.visible=vehicle===0;rudder.rotation.y=steer*3.6
for(let [i,o] of levers.entries()){o.visible=vehicle===0;o.rotation.z=(i?axis('i','k'):axis('r','f'))*.42+(attack||auto?sin(clockTime*5)*.25:0)}
for(let [j,o] of mudParts.entries())o.visible=dirty>(j%9)/10+.03
if(mode!==3)return
mirrorTime-=dt;if(mirrorTime>0)return;mirrorTime=.17
for(let i=0;i<2;i++){let el=mirrorEls[i],g=el.getContext('2d'),sgn=i?1:-1
let grad=g.createLinearGradient(0,0,0,92);grad.addColorStop(0,day===2?'#243452':'#9ac4d9');grad.addColorStop(.47,'#ead9bf');grad.addColorStop(.48,'#839453');grad.addColorStop(1,'#b5906b');g.fillStyle=grad;g.fillRect(0,0,196,92)
let seen=[]
function add(pos,color,w,h){let v=car.worldToLocal(pos.clone());if(v.x>.4&&sgn*v.z>-.7)seen.push({v,color,w,h})}
for(let [x,z,r] of obstacles)add(V(x,0,z),r>3?'#ad764e':'#556835',r*.86,r)
for(let S of sites)for(let p of S.pieces)add(p.obj.position,'#ac6545',p.obj.scale.z,p.obj.scale.y)
if(parked.visible)add(parked.position,'#b64923',3,2)
for(let {v,color,w,h} of seen.sort((a,b)=>b.v.x-a.v.x)){let f=68/(v.x+1);g.fillStyle=color;g.fillRect(98+(v.z-sgn*2)*f-w*f/2,40+(2.2-v.y-h)*f,w*f,h*f)}
g.fillStyle='#252b2a';g.fillRect(i?0:175,53,21,39)}
}

let fractures=[],fragments=[]
function crack(p){
if(p.cracked||!p.standing||p.type!=='wall')return;p.cracked=true
for(let face of [-1,1]){let parent=group(p.obj,0,0,0)
for(let j=0;j<3;j++){let v=j*.27-.41,u=v+.27
let vec=(a,b)=>p.obj.scale.x<.4?[.505*face,a,b]:[b,a,.505*face]
beam(parent,0x4a3027,vec(v,j%2?.06:-.14),vec(u,j%2?-.14:.06),.034)}
fractures.push(parent)}}
function windows(S){
for(let o of S.panes||[])scene.remove(o)
S.panes=[]
for(let j=0;j<S.levels;j++)for(let side of [-1,1]){
let obj=box(scene,0x548494,S.x,1.33+2.84*j,2.23*side,1.1,1.12,.042)
S.panes.push(obj);box(obj,edge,0,0,0,.05,1,1.36);box(obj,edge,0,0,0,1,.05,1.37)}
}
sites.forEach(windows)
function shatter(S,v){
for(let o of S.panes||[])if(o.visible&&(S.down||v.distanceTo(o.position)<1.9)){o.visible=false
for(let i=0;i<15;i++){let m=box(scene,i%2?0xb1e1e5:0x468893,o.position.x+rand(-.45,.45),o.position.y+rand(-.36,.5),o.position.z,.13,.19,.018);m.v=V(rand(-1.5,1.5),rand(.5,2.2),rand(-2.7,2.7));m.life=2;fragments.push(m)}
if(audio){let o1=ctx.createOscillator(),a=ctx.createGain();o1.frequency.value=2410;a.gain.value=.07;a.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.26);o1.connect(a).connect(ctx.destination);o1.start();o1.stop(ctx.currentTime+.27)}}}
function advance(dt){
let dist=abs(speed)*dt;driven+=dist;dirty=min(1,dirty+dist*(weather?.019:.004));wear=min(1,wear+dist*.0008)
for(let o of rolling)if(o.i===vehicle||o.i===6)o.g.rotation.z+=(o.i===6?dt*1.8:dist*Math.sign(speed))/o.r
cycleTime+=dt
if(cycleTime>.12){cycleTime=0
for(let [i,{p,legs,x}] of walkers.entries()){
p.position.x=x+sin(clockTime*.44+i)*1.13;p.position.y=height(p.position.x,p.position.z)
p.rotation.y=i<4?(cos(clockTime*.44+i)>0?1.57:-1.57):0
legs.forEach((m,j)=>m.rotation.x=.31*sin(clockTime*4+j*pi))}
farm.position.x=sin(clockTime*.16)*6;farm.rotation.y=cos(clockTime*.16)>0?pi:0
if(!renderer.isWebGLRenderer&&(abs(speed)>.01||weather||fragments.length||ballSwing||tipTime||transfer||Math.floor(clockTime*3)!==Math.floor((clockTime-.12)*3)))revision++}
for(let m of fragments.slice()){m.life-=dt;m.v.y-=9.81*dt;m.position.addScaledVector(m.v,dt);m.rotation.z+=dt*6;if(m.position.y<.05){m.position.y=.05;m.v.y=abs(m.v.y)*.24}if(m.life<=0){scene.remove(m);fragments.splice(fragments.indexOf(m),1)}}
if(vehicle===4){
let f=0;if(ballSwing){ballSwing.time+=dt;f=ballSwing.time;revision++
if(f>.62&&!ballSwing.hit){ballSwing.hit=true;let pos=wreck.getWorldPosition(V()),targets=sites[site].pieces.filter(p=>p.standing).sort((a,b)=>a.obj.position.distanceTo(pos)-b.obj.position.distanceTo(pos))
if(targets.length&&targets[0].obj.position.distanceTo(pos)<3.9){let p=targets[0];smash(p,5,V(cos(heading),0,-sin(heading)));shatter(p.site,p.obj.position)}else notice('Move closer to the building')}
if(f>1.55)ballSwing=null}
chain.rotation.z=-.33+.58*sin(f*pi/1.55)**2}
if(vehicle===3){
blade.position.y=bladeDown?.62:1.14
if(bladeDown&&speed>.06){
let v=blade.getWorldPosition(V())
for(let j=-6;j<=6;j++)for(let u=-2;u<=2;u++){
let xx=v.x+sin(heading)*j*.25+cos(heading)*u*.25,zz=v.z+cos(heading)*j*.25-sin(heading)*u*.25,n=Math.round(xx*4)+160+321*(Math.round(zz*4)+160)
road[n]=1;pos.setY(n,.012);paint(n)}
if(mission===4&&abs(v.z-7)<1.6&&cos(heading)>.84)roadProgress=max(roadProgress,5.16-v.x)
refresh()
for(let S of sites)for(let p of S.pieces)if(p.obj.position.distanceTo(v)<1.73){
if(p.standing&&cooldown<=0){smash(p,4,V(-cos(heading),0,sin(heading)));cooldown=.28}
else if(!p.standing){p.freedAt=clockTime;p.body.wakeUp();p.body.velocity.set(-cos(heading)*speed*1.6,1,sin(heading)*speed*1.6)}}}}
if(tipTime&&beds[vehicle]){
tipTime+=dt;beds[vehicle].hinge.rotation.z=-.94*sin(min(1,tipTime/2.6)*pi)
if(tipTime>1.2&&cargo[vehicle]){let v=car.localToWorld(V(vehicle===5?4.48:3.77,0,0)),old=frontLoad;earth(v,cargo[vehicle]*.5,true);frontLoad=old;cargo[vehicle]=0;dust(v,12);notice('Soil unloaded')}
if(tipTime>=2.6)tipTime=0;revision++}
for(let id of [2,5]){let h=beds[id].heap;h.visible=cargo[id]>0;h.scale.y=cargo[id]*.45}
skip.visible=mission===3
if(skip.visible)skip.position.copy(car.localToWorld(V(2,0,-3.6)))
if(running&&easy&&vehicle<2&&aiming&&!auto&&!center&&!transfer&&!attack&&abs(speed)<.1&&aimTime>0){
aimTime-=dt;let u=aiming.goal
for(let [key,val] of Object.entries(u)){let f=min(1,dt*6);if(key==='sw')sw=mix(sw,val,f);if(key==='b')b=mix(b,val,f);if(key==='t')t=mix(t,val,f);if(key==='k'&&!load&&!held)k=mix(k,val,f)}
pose()}
deliveries(dt);progressJob();rain(dt);cockpit(dt)
if(vehicle>=2){let value=cargo[vehicle]||0;$('tool').textContent=vehicle===3?'Blade':vehicle===4?'Wrecking ball':'Payload'
$('pct').textContent=vehicle===3?(bladeDown?'Down':'Up'):vehicle===4?$('percent').textContent:Math.round(100*value/3)+'%'
$('fill').value=vehicle===3?+bladeDown:vehicle===4?$('damage').value/100:value/3
$('act').textContent=vehicle===3?(bladeDown?'Raise blade':'Lower blade'):vehicle===4?'Swing ball':tipTime?'Tipping…':value?'Tip bed':'Load with JCB'
$('hint').textContent=vehicle===3?'Drive forward to grade':vehicle===4?'Move around to reach another wall':'Drive to a drop point'}
else if(easy){
$('hint').textContent=held?'Right-click to release':attachment===3?'Click to scoop · Right-click to dump':'Click a wall · E changes tools'
if(auto)$('act').textContent=auto.dump?'Dumping…':'Scooping…'
else if(transfer)$('act').textContent='Transferring…'
else if(load&&attachment===3&&dock())$('act').textContent=parkedId===5?'Load trolley':'Load truck'
if(mission===3&&held&&!transfer)$('act').textContent='Send to skip'}
if(attack)$('act').textContent='Working…'
if(easy&&vehicle<2&&parked.visible&&cargo[parkedId]>.01&&mission<0&&attachment===3&&!transfer&&!auto)$('hint').textContent='Garage → '+names[parkedId]+' to drive'
if(!running)$('aim').hidden=true
if(!running){$('act').textContent='Start engine';$('hint').textContent='Engine off · Press P'}
}
function pick(e){
ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera)
if(attachment!==3||company.automatic){
let hit=ray.intersectObjects(sites[site].pieces.filter(p=>p.standing||attachment===2).map(p=>p.obj),false)[0]
if(hit)return {block:hit.object.userData.block,ground:hit.point}}
let v=V();if(!ray.ray.intersectPlane(new T.Plane(V(0,1,0),0),v))return null
let truck=parked.visible&&ray.intersectObject(parked,true).length>0
return {ground:v,truck}}
function pointMouse(e){marker.visible=false;if(busy5())return
if(!running||!easy||paused||vehicle>=2||e.buttons||e.pointerType==='touch'||mode===2||mode===3||mission===0||mission===1)return
let pickAt=pick(e),m=$('aim')
if(!pickAt)return
let u=pickAt.block?reach(pickAt.block):null
if(!u){let q=car.worldToLocal(pickAt.ground.clone()).sub(turret.position)
let r=clamp(hypot(q.x,q.z)+reachOffset,1.62,4.32),a=Math.acos(r/4.46)
if(q.x<0){m.hidden=true;return}
u={sw:clamp(Math.atan2(-q.z,q.x),-1.52,1.52),b:a+.04,t:-a,k:attachment===3?-1.18:-.45}}
if(!pickAt.block){marker.position.set(pickAt.ground.x,height(pickAt.ground.x,pickAt.ground.z)+.04,pickAt.ground.z);marker.visible=true;revision++}aiming={goal:u};aimTime=.65;m.hidden=false;m.style.left=e.clientX+'px';m.style.top=e.clientY+'px'
}
canvas.addEventListener('pointermove',pointMouse);canvas.onpointerleave=()=>{marker.visible=false;$('aim').hidden=true;revision++}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onwheel=e=>{e.preventDefault();if(easy&&!e.shiftKey&&vehicle<2){reachOffset=clamp(reachOffset-e.deltaY*.002,-1.2,1.1);t=clamp(t-e.deltaY*.001,-2.14,-.28);pointMouse(e)}else zoom=clamp(zoom+e.deltaY*.009,6.2,22)}
canvas.addEventListener('pointerup',e=>{
if(!pressPos||hypot(e.clientX-pressPos[0],e.clientY-pressPos[1])>6)return
if(replayMode)return
if(drivePick||walkMode){destination(e);return}
aimTime=0;marker.visible=false;let q=pick(e)
if(easy&&company.automatic&&mission<0&&!busy5()&&q&&!held&&!load&&panel!==2&&!e.button){
if(q.block&&attachment===3)equip(1)
if(!q.block&&attachment!==3&&attachment!==2)equip(3)}
if(easy||vehicle>=2||busy5())perform(e.button===2,q);else if(q?.block)strike(q.block)})
$('dig').onpointerdown=e=>{if((easy||busy5())&&!stuck&&vehicle<2&&attachment<2&&activePlot<0&&!walkMode&&running){$('dig').setPointerCapture(e.pointerId);repeat=true;strike();return}if(busy5()||easy||vehicle>=2||attachment===3||panel===2)return;e.preventDefault();$('dig').setPointerCapture(e.pointerId);repeat=attachment!==2;strike()}
$('dig').onlostpointercapture=$('dig').onpointercancel=$('dig').onpointerup=()=>repeat=false
$('dig').onclick=e=>{if(busy5()||easy||vehicle>=2)perform();else if(attachment===3||panel===2||e.detail===0)start()}
function quickKey(l){if(shortcut(l))return true
if(l==='m'||l==='v'&&easy){openHub(l==='m'?'jobs':'garage');return true}
if(l==='p'){ignition();return true}
if(!walkMode&&!running&&'wasd '.includes(l)){ignition();return true}
if(l==='n'){changeWeather();return true}
if(vehicle>=2&&'6789qejlikuorfzx'.includes(l))return true
if(easy&&l==='e'&&job5<0&&activePlot<0){equip((attachment+1)%4);syncUI();return true}
if(easy&&l===' '){keys.b=1;speed=0;keys.w=keys.s=0;return true}
if(vehicle>=2&&l===' '){perform();return true}
if('wasd'.includes(l))aimTime=0
return false}
for(let [i,[name,desc,price]] of machines5.entries()){
let n=i+6;names.push(name);costs.push(price);fleetDirt.push(0);fleetWear.push(0)
let g=group(car);g.visible=false;fleet.push(g)
let color=[gold,0xe55524,0xf8b60e,gold,gold,0xec7728,0x1686ab,0xf8891e,0xd13c21][i]
if([8,9,13].includes(n))tracked(g,n)
else{
let long=[7,10,12,14].includes(n);box(g,flat,0,.81,0,long?5.83:3.62,.37,1.79)
for(let s of [-1,1])for(let x of long?[-2.19,1.12,2.24]:n===6?[1.08]:[-1.16,1.15])truckWheel(g,x,s*.96,n===11?.43:.57,n)}
let x=[.26,-1.94,.25,.34,.79,.26,-1.94,.01,-1.94][i]
cabin(g,x,n===11?1.19:1.57,color,n===13||n===11?1.32:1.78)
for(let side of [-1,1]){box(g,black,x,2.2,side*.89,1.45,.046,.04);rod(g,0xff6b08,x+.55,3.18,side*.45,.08,.17)}
if(n===6||n===10||n===11){box(g,color,1.33,1.29,0,1.32,.94,1.73);for(let s of [-1,1])box(g,edge,1.52,1.25,s*.88,.74,.41,.06)}
if(n===9){box(g,gold,-1.36,1.7,0,1.52,1.1,2.61);box(g,black,-1.5,2.29,0,1.08,.12,2.21);rod(g,edge,-1.59,2.66,.77,.098,1)}
}
const roller=group(fleet[6],-1.92,.73,0),mixdrum=group(fleet[7],.87,1.98,0),tower=group(fleet[8],0,1,0),lift=group(fleet[11],-1.92,.18,0),mini=group(fleet[13],-2.04,.18,0),grader=group(fleet[10],-1.32,.47,0)
rod(roller,steel,0,0,0,.75,2.51).rotation.x=pi/2
for(let s of [-1,1]){
rod(roller,black,0,0,s*1.26,.57,.04).rotation.x=pi/2
rod(roller,gold,0,0,s*1.29,.32,.05).rotation.x=pi/2
beam(fleet[6],gold,[-.12,1.23,1.26*s],[-1.92,.76,1.26*s],.17)
box(fleet[11],black,-1.76,1.84,s*.68,.16,3.7,.12);box(lift,steel,-.72,0,.49*s,1.64,.084,.16)
box(lift,black,0,.44,.49*s,.13,.98,.13)
box(mini,gold,-.54,.28,s*.98,1.14,.56,.1);beam(fleet[13],gold,[-.1,1.19,s*.96],[-2,.4,s*.96],.18)
box(fleet[14],0xe0a51d,.88,1.18,s*1.03,4.14,.16,.19)
beam(fleet[14],gold,[.26,1.23,.77*s],[2.75,2.22,.4*s],.18)
box(fleet[12],steel,.74,1.23,s*.76,3.67,.26,.23)
}
box(mini,black,-.55,0,0,1.23,.13,2);box(mini,edge,0,.35,0,.12,.77,2)
const miniHeap=oval(mini,0x995228,-.56,.25,0,.56,.34,.93);miniHeap.visible=false
box(roller,edge,0,.744,0,.044,.018,2.46)
box(grader,gold,0,0,0,.17,.78,3.61);box(grader,steel,0,-.38,0,.22,.126,3.62);grader.rotation.y=.32
rod(fleet[12],0x4298b1,.84,1.99,0,.99,3.69).rotation.z=pi/2
for(let x of [-.8,.83,2.49])rod(fleet[12],steel,x,1.99,0,1.019,.11).rotation.z=pi/2
for(let x of [-1,0,1]){let r=x===0?1.15:.91;rod(mixdrum,white,x,0,0,r,1.08).rotation.z=pi/2
for(let j=0;j<5;j++){let a=j*pi*.4+x*.36;box(mixdrum,0x216b98,x,sin(a)*r,cos(a)*r,1.04,.17,.19).rotation.x=-a}}
box(fleet[7],steel,2.79,1.28,0,1.7,.15,.54).rotation.z=-.46
box(fleet[14],edge,.85,1.01,0,4.13,.12,2);rod(fleet[14],steel,2.76,2.25,0,.16,.97).rotation.x=pi/2
for(let s of [-1,1])for(let z of [-1,1])box(tower,gold,-.91+s*.4,4.8,z*.4,.11,9.65,.11)
for(let i=0;i<11;i++)for(let s of [-1,1])beam(tower,gold,[-.91+(-1)**i*.4,i*.87,s*.4],[-.91-(-1)**i*.4,(i+1)*.87,s*.4],.075)
box(tower,gold,1.23,9.53,0,10.4,.31,.71);box(tower,edge,-3.31,9.11,0,1.28,.74,1.05)
for(let x of [-3.7,6.3])beam(tower,steel,[-.92,11,0],[x,9.58,0],.033)
box(tower,gold,-.92,10,0,.1,2,.1)
const hook=group(tower,4.7,0,0),wire=rod(tower,black,4.7,4.91,0,.044,9)
box(hook,gold,0,.33,0,.33,.5,.33);rod(hook,edge,0,-.12,0,.083,.46)
let pallet=group(scene),towLine=rod(scene,black,0,0,0,.055,1),slab=group(scene),workPile=group(scene),stranded=group(scene)
for(let i=0;i<5;i++)box(pallet,brown,0,.07,-.48+i*.24,1.28,.13,.18)
for(let i=0;i<3;i++)for(let j=0;j<3;j++)box(pallet,0xc26439,0,.26+i*.22,-.34+j*.34,1.1,.201,.32)
for(let i=0;i<2;i++)box(pallet,edge,.42*(i?1:-1),.44,0,.04,.81,1.1)
let loadOn=false,elevation=0,paving=false,miniLoaded=false,pickupReady=false,toolTime=0
for(let p of [pallet,towLine,slab,workPile,stranded])p.visible=false
for(let i=6;i<15;i++)batch(fleet[i])
for(let p of [tower,mixdrum,pallet,mini,roller,lift])batch(p)
function deployMachine(){
if(pallet.parent!==scene)scene.attach(pallet)
pallet.visible=[8,11].includes(vehicle);loadOn=false;elevation=0;paving=false;miniLoaded=false;miniHeap.visible=false;towLine.visible=false;stranded.visible=false;toolTime=0;workAnim=0
if(vehicle===8||vehicle===11){let v=car.localToWorld(V(vehicle===8?3.8:-2.54,0,0));pallet.position.set(v.x,height(v.x,v.z),v.z);pallet.rotation.set(0,heading,0)}
if(vehicle===14)rescueSetup()
if(vehicle===9){turret.visible=true;turret.scale.setScalar(1.22);equip(3)}
else turret.scale.setScalar(1)
if(vehicle===8){zoom=23;pitch=.35}
}
function rescueSetup(){
stranded.clear();stranded.add(fleet[5].clone());stranded.children[0].visible=true
let v=car.localToWorld(V(8,0,0));stranded.position.set(v.x,height(v.x,v.z)-.24,v.z);stranded.rotation.y=heading;stranded.visible=true;towLine.visible=false
}
function carry(){
if(loadOn){scene.attach(pallet);let v=pallet.position;v.y=height(v.x,v.z);pallet.rotation.set(0,heading,0);loadOn=false;notice('Pallet placed')}
else{let v=vehicle===8?hook:lift
if(v.getWorldPosition(V()).distanceTo(pallet.position)>3.6){notice('Move closer to the pallet');return}
v.add(pallet);pallet.position.set(vehicle===8?0:-.73,vehicle===8?-1.2:.1,0);pallet.rotation.set(0,0,0);loadOn=true;notice('Pallet secured · Click to place')}
revision++}
function roadStrip(v,width,material=1){
let i=Math.round(v.x*4),j=Math.round(v.z*4)
for(let a=-width;a<=width;a++)for(let b=-width;b<=width;b++){
if(a*a+b*b>width*width)continue
let n=i+a+160+(j+b+160)*321
if(n<0||n>=pos.count)continue
road[n]=material;pos.setY(n,.013);paint(n)}
refresh()}
function special(){
if(!running){ignition();return}
if(job5>=0)return contractStep()
if(vehicle===6||vehicle===10){paving=!paving;notice(paving?'Drive forward to grade the soil':'Tool raised')}
if(vehicle===7){let v=car.localToWorld(V(3.88,0,0));roadStrip(v,6,2);dust(v,4);notice('Concrete poured')}
if(vehicle===11||vehicle===8)carry()
if(vehicle===9||vehicle===13){let v=car.localToWorld(V(vehicle===9?5.36:-2.54,0,0)),was=frontLoad
rememberGround();earth(v,miniLoaded?1:-1,true);frontLoad=was;miniLoaded=!miniLoaded;miniHeap.visible=miniLoaded;workAnim=1.25}
if(vehicle===12){washTime=3.5;dustLevel=0}
if(vehicle===14){if(!stranded.visible)rescueSetup();else pullTractor()}
revision++}
function pullTractor(){
let v=car.localToWorld(V(4.25,0,0)),delta=v.clone().sub(stranded.position)
if(delta.length()>10){notice('Reverse closer to the tractor');return false}
towLine.visible=true;stranded.position.addScaledVector(delta,min(1,1.39/max(.001,delta.length())));stranded.position.y=height(stranded.position.x,stranded.position.z)
if(delta.length()<1.5){towLine.visible=false;notice('Tractor recovered')}
return true}
function machineTick(dt){
if(vehicle<6)return
roller.rotation.z+=dt*speed/.75;mixdrum.rotation.x+=running?dt*1.6:0
grader.position.y=paving?.44:.81
if(paving&&abs(speed)>.2&&driven-lastPave>.27){roadStrip(car.localToWorld(V(-1.73,0,0)),6,vehicle===6?1:3);lastPave=driven}
if(vehicle===9){let cycle=sin(workAnim*2.51);b=.94-.46*cycle;t=-1.2+.48*cycle;k=miniLoaded?-2.55+cycle*1.55:-1.21;pose();hydraulics.forEach(f=>f());dirt.visible=miniLoaded;dirt.scale.y=.27}
mini.position.y=miniLoaded?1.25:.2
elevation=mix(elevation,loadOn?1:0,min(1,dt*3));lift.position.y=.19+elevation*1.84;hook.position.y=.23+elevation*4.2;wire.position.y=(9.4+hook.position.y)*.5;wire.scale.y=9.4-hook.position.y
if(towLine.visible){let a=car.localToWorld(V(2.74,2.21,0)),v=stranded.position.clone().add(V(0,.86,0));towLine.position.lerpVectors(a,v,.5);towLine.scale.y=a.distanceTo(v);towLine.quaternion.setFromUnitVectors(V(0,1,0),v.sub(a).normalize())}
let label=['Roll surface','Pour concrete','Lift pallet','Excavate','Lower grader','Lift pallet','Spray water','Scoop soil','Winch tractor'][vehicle-6]
$('act').textContent=paving?'Raise tool':loadOn?'Place pallet':miniLoaded?'Dump soil':label
$('tool').textContent=vehicle===8||vehicle===11?'Pallet':'Equipment';$('pct').textContent=loadOn?'Lifted':miniLoaded?'Full':paving?'Down':'Ready';$('fill').value=+(loadOn||miniLoaded||paving)
$('hint').textContent=machines5[vehicle-6][1]
if(abs(elevation-(loadOn?1:0))>.01||workAnim>0||washTime>0)revision++
}
let lastPave=-1,dustLevel=1,jobMove=null

const lots=planPos.map(([x,z],i)=>{let p=group(scene,x,0,z);return p})
function makeLot(i){
let g=lots[i],s=company.plots[i];g.children.forEach(m=>{if(m.isInstancedMesh)m.dispose()});g.clear()
bridge5=company.plots[3]===6;if(s<0)return
if(i===3||i===4){
for(let j=0;j<s;j++){
let x=j*1.14-2.85
if(i===3){box(g,0x87786a,x,.11,0,1.13,.26,3.86);for(let side of [-1,1]){box(g,steel,x,.66,side*1.82,.079,1,.09);box(g,edge,x,1.08,side*1.82,1.13,.09,.09)}}
else{box(g,0x487e88,x,.09,0,1.13,.12,1.32);for(let side of [-1,1])box(g,0x948c80,x,.19,side*.71,1.12,.41,.18);for(let k=0;k<6;k++)box(g,edge,x-.48+k*.19,.34,0,.069,.054,1.33)}
}batch(g);return}
for(let a of [-1,1])for(let c of [-1,1]){
if(s>=1)box(g,s>2?0xb6ae97:0xe28030,a*2.35,s>=3?1.65:.46,c*2.2,.21,s>=3?3.26:.9,.21)}
if(s>=2)box(g,0x99927f,0,.13,0,5,.26,4.75)
if(s>=4){let color=[0xe5aa79,0x8cc3ae,0xe3d8af,0,0,0xbdbca0][i]
for(let a of [-1,1]){
box(g,color,0,1.72,2.2*a,4.61,2.9,.18)
box(g,color,2.35*a,1.72,-1.41,.18,2.91,1.51)
box(g,color,2.35*a,1.72,1.41,.18,2.91,1.51)
box(g,color,2.35*a,2.87,0,.18,.65,1.39)
if(i===1&&s>=5){box(g,0xe5d4a6,0,3.23,0,5,.21,4.83);box(g,color,0,4.67,a*2.18,4.71,2.88,.18);box(g,color,2.34*a,4.67,0,.18,2.88,4.55)
for(let j of [-1,1]){box(g,0x355766,j*1.3,4.74,a*2.3,1.21,1.52,.11);box(g,white,j*1.3,5.53,a*2.41,1.48,.13,.47)}}
if(s>=5){let y=i===1?2.93:0;box(g,0xad4c27,a*1.29,y+3.53,0,2.79,.16,5.29).rotation.z=-a*.3
for(let j=-12;j<=12;j++)box(g,0x8c381e,a*1.29,y+3.62,.216*j,2.79,.07,.049).rotation.z=-a*.3}
if(s>=6){box(g,brown,2.35*a,1.34,-.38,.13,2.12,1.23).rotation.y=-1.15;box(g,0x426572,0,1.9,2.31*a,1.81,1.44,.065)
for(let j=-2;j<=2;j++)box(g,brown,j*.37,1.9,2.354*a,.052,1.48,.053)}
}}
if(s>=6){box(g,brown,0,.9,0,1.65,.11,.92);for(let a of [-1,1])box(g,edge,.65*a,.57,0,.12,.72,.74)}
batch(g)}
lots.forEach((_,i)=>makeLot(i))
function placeAt(x,z,angle=0){if(walkMode)toggleWalk();footman.visible=false;attack=auto=transfer=null;slip=0;stuck=false;
car.position.set(x,0,z);car.rotation.set(0,angle,0);heading=angle;speed=steer=0;mode=0;sw=0;route=null;drivePick=walkMode=false;yaw=-.47;pitch=.4;zoom=vehicle===8?23:14;$('view').textContent='Orbit';$('walk').textContent='Walk';$('go').classList.remove('hot');revision++}
function startPlot(i){
if(company.plots[i]<0){if(save.cash<12000){notice('Earn ₹12,000 to buy land');return}save.cash-=12000;company.plots[i]=0;bank()}
quit();activePlot=i;let [x,z]=planPos[i];switchTo(company.plots[i]===1?7:0);placeAt(x-2.65,z+4.29,1.02)
if(i===3)placeAt(15.8,z)
if(i===4)placeAt(11,6,1.23)
$('brief').hidden=false;$('assist').textContent='Build';$('yard').hidden=true;updatePlot()}
function updatePlot(){
let i=activePlot,s=company.plots[i];if(i<0)return
let label=s>=6?'Inspect on foot':i===3?'Lay bridge section':i===4?'Fit drainage channel':skillList[s]
$('objective').textContent=plotNames[i]+' · '+s+' / 6 · '+label;$('act').textContent=label;$('hint').textContent='Build in six stages · Progress saved on this device'}
function buildStep(){
let i=activePlot,s=company.plots[i];if(i<0)return
if(s>=6){let [x,z]=planPos[i];quit();toggleWalk();avatar.set(x-3,0,z);walkYaw=pi;return}
let [x,z]=planPos[i];if(hypot(x-car.position.x,z-car.position.z)>10){notice('Return to the plot to build');return}
let tool=i===3?8:i===4?0:[0,7,8,11,8,13][s]
let pos=car.position.clone(),h=heading
if(vehicle!==tool){switchTo(tool,true);placeAt(pos.x,pos.z,h)}
workAnim=1.3;company.plots[i]++;makeLot(i);dust(V(x,1,z),10);revision++;bank();updatePlot()
if(s===5){notice(plotNames[i]+' completed');$('assist').textContent='Inspect'}}
function business(type,entry,sub,leave,h){
let title=t=>{let a=document.createElement('div');a.className='groupTitle';a.textContent=t;h.append(a)}
if(type==='build5'){
sub('Visit a plot and use Build to complete six stages. Machines arrive automatically. Finished sites stay in this browser.')
lots.forEach((g,i)=>{let s=company.plots[i];entry(plotNames[i],s<0?'Buy a residential plot':s===6?'Complete · Explore on foot':s+' of 6 stages finished',s<0?'₹12,000':s===6?'Visit':'Build',()=>{leave();startPlot(i)})})
return}
if(type!=='company')return
let row=document.createElement('div'),input=document.createElement('input');row.className='entry';input.maxLength=28;input.value=company.title;input.setAttribute('aria-label','Company name');row.append(input);h.append(row)
action(row,'Save name',()=>{company.title=input.value.trim()||'Mitti Construction';bank();openHub(type)})
sub('HQ level '+company.level+' · '+company.drivers+' drivers · '+company.crew+' builders · '+money(save.cash)+' available')
function spend(n,cb){if(save.cash<n){leave();notice('Complete jobs to earn '+money(n-save.cash)+' more');return}save.cash-=n;cb();bank();openHub(type)}
title('Staff & headquarters')
for(let [id,n,role] of [['drivers',4000,'Hire a driver'],['crew',3000,'Hire a builder']])entry(role,'Adds contract income and ₹500 wages per job.',money(n),()=>spend(n,()=>company[id]++))
entry('Expand garage and HQ','Increase crew capacity and add a workshop bay.',money(company.level*12000),()=>spend(company.level*12000,()=>{company.level++;makeHQ()}))
entry('Dispatch crew',company.drivers&&company.crew?'Assign one driver and builder to a 45-second delivery. Net ₹4,000 after wages.':'Hire one driver and one builder first.',company.dispatch?'On site':'Assign',()=>{
if(!company.dispatch&&company.drivers&&company.crew){leave();company.dispatch=45;bank();notice('Crew dispatched') }
else if(company.dispatch){leave();notice(Math.ceil(company.dispatch)+' seconds remaining')}
else {leave();notice('Hire a builder and driver first')}})
title('Yard services')
entry('Diesel delivery',Math.round(company.fuel[vehicle])+'% in tank · Refuel free at the pump',money(300),()=>spend(300,()=>company.fuel[vehicle]=100))
entry('Used equipment','One pre-owned machine at a time, with some wear.', 'Browse',()=>openHub('used'))
entry('Visit headquarters','Park at the garage and fuel station.','Go',()=>{leave();quit();placeAt(-17,0)})
title('Open tenders')
for(let j of [3,5,6])entry(v5jobs[j][0],v5jobs[j][1],money(v5jobs[j][2]),()=>{leave();startContract(j)})}
function payJob(amount,label){
let staff=min(company.level*3,company.crew+company.drivers),wages=500*(company.crew+company.drivers)
let net=max(0,amount+staff*1150-wages)
save.cash+=net;company.paid+=wages;bank();notice(label+' · +'+money(net)+(wages?' after wages':''))}
let hq=group(scene,-17,0,-6),workSet=group(scene),rescueCable=null,haul=group(scene)
function makeHQ(){
hq.clear()
for(let i=0;i<min(4,company.level);i++){
let z=-i*4.2;box(hq,0x345859,0,3.4,z,5.55,.23,4.3);box(hq,0x667473,-2.65,1.7,z,.2,3.42,4.1)
for(let s of [-1,1])box(hq,gold,2.46,1.7,z+s*1.96,.14,3.45,.14)}
box(hq,0xd44932,-.9,.99,4.03,.83,1.95,.71);box(hq,black,-.9,1.28,4.41,.63,.45,.14);batch(hq)}
makeHQ()
const contractsAt=[[-3,6,0],[0,-5,0],[11,5,0],[8,7,0],[0,0,pi],[-19,4,pi],[16.21,12,0]]
function startContract(i){
quit();job5=i;jobStage=0;jobBusy=0;easy=true;stow();switchTo(v5jobs[i][3]);placeAt(...contractsAt[i]);workSet.clear();workSet.visible=true
if(i===0){rescueSetup();let v=stranded.position;oval(workSet,0x57351c,v.x,.06,v.z,2.73,.13,1.74)}
if(i===1){for(let j=0;j<16;j++)oval(workSet,[0x726153,0x907662,0x655f52][j%3],-3+rand(-1,1),.44+rand(-.2,.45),-5+rand(-1.1,1.1),.61,.57,.71)}
if(i===4){build(sites[1]);equip(1);relocate(1,0)}
if(i===3){heading=0;car.rotation.y=0}
if(i===2||i===5){let [x,z,h]=contractsAt[i];for(let j=0;j<6;j++){
let p=x+cos(h)*(4.7+j%2*1.1),q=z+(Math.floor(j/2)-1)*1.32
for(let k=0;k<pos.count;k++)if(hypot(pos.getX(k)-p,pos.getZ(k)-q)<1.1){pos.setY(k,base[k]);paint(k)}}refresh()}
$('brief').hidden=false;syncUI();$('yard').hidden=i!==4;jobDisplay();revision++}
function contractStep(){
if(jobBusy>0||job5<0)return
let i=job5,j=jobStage
if(i===4){if(attachment===3)equip(1);strike();return}
jobBusy=.58;workAnim=1.2;let [x,z,h]=contractsAt[i]
if(i!==3&&hypot(car.position.x-x,car.position.z-z)>5){placeAt(x,z,h);notice('Back at work site')}
if(i===0){if(!pullTractor())return}
if(i===1){for(let m=0;m<4;m++){let o=workSet.children[j*4+m];if(o)o.visible=false}
dust(V(-3,.5,-5),8);miniLoaded=j%2===0}
if(i===2||i===5){if(j<6){let v=V(x+cos(h)*(4.7+j%2*1.1),.1,z+(Math.floor(j/2)-1)*1.32),old=frontLoad;earth(v,-1,true);frontLoad=old;miniLoaded=true}
else if(j===6){switchTo(7,true);for(let s of [-1,1])box(workSet,0x91897d,-24,.24,z+2*s,5,1.73,.32)}
else {switchTo(8,true);box(workSet,0x66645d,-24,1.23,z,5,.29,4.4)}
if(i===2&&j===5)oval(workSet,0x3599ad,x+5.25,-.08,z,1.46,.04,2.16)}
if(i===3){paving=true;jobMove=x-(j+1)*1.53;roadStrip(V(jobMove,.02,7),6);roller.rotation.z+=1.43}
if(i===6){let side=j%6,level=Math.floor(j/6)
box(workSet,level?0x867c70:0x998f7f,19.49+side*1.01,.34+level*1.29,12,1,1.32,1.7)
if(j===11){box(workSet,steel,22,1.32,12.9,2.14,1.41,.2);box(workSet,0x84bcc2,22,.17,14.13,2,.16,2.55)}
dust(V(19.49+side,1,12),5)}
jobStage++;revision++;jobDisplay()}
function jobDisplay(){
if(job5<0)return
let [name,desc,amt,id,count,label]=v5jobs[job5]
if(job5===4)jobStage=Math.floor(sites[1].lost*100/sites[1].total)
$('objective').textContent=name+' · '+jobStage+' / '+count+(job5===4?'%':'')
$('assist').textContent=job5===4?'Move around':'Work'
$('act').textContent=jobBusy>0?'Working…':label;$('hint').textContent=job5===4?'Move around to reach another wall':desc
if(jobStage>=count){if(!company.finished.includes(job5))company.finished.push(job5);quit();payJob(amt,name)}}

const footman=group(scene),legs5=[],arms5=[]
footman.visible=false
function person(p){
box(p,0x163944,0,1.03,0,.44,.67,.28);box(p,0xff9f09,0,1.12,0,.47,.51,.31)
for(let s of [-1,1]){
box(p,white,.135*s,1.12,0,.052,.51,.329)
let leg=group(p,s*.113,.787,0),arm=group(p,s*.287,1.301,0);legs5.push(leg);arms5.push(arm)
box(leg,0x223344,0,-.33,0,.19,.69,.205);box(leg,black,0,-.715,.049,.198,.145,.317)
oval(arm,0x204256,0,-.184,0,.104,.263,.115);rod(arm,0x965634,0,-.48,0,.077,.29);oval(arm,0xffa338,0,-.62,0,.078,.102,.074)}
oval(p,0x965836,0,1.55,0,.158,.213,.175);oval(p,gold,0,1.71,0,.205,.152,.213);rod(p,gold,0,1.674,.035,.228,.043);box(p,0x242929,0,1.58,.15,.284,.058,.052)
}
person(footman)
function toggleWalk(){
if(replayMode)return
speed=steer=0;route=null;drivePick=false;keys={};attack=transfer=auto=null;release();repeat=false
walkMode=!walkMode;footman.visible=walkMode
if(walkMode){avatar.copy(car.localToWorld(V(0,0,1.88)));walkYaw=heading+pi*.5;pitch=.25;notice('WASD to walk · Drag to look · F to return')}
else{pitch=.29;mode=0;yaw=-.38;notice('Back in '+names[vehicle])}
$('walk').textContent=walkMode?'Return':'Walk';$('go').textContent=walkMode?'Walk to':'Drive to';$('go').classList.remove('hot')
$('yard').hidden=walkMode||activePlot>=0||vehicle>=2&&vehicle!==4
$('mirrors').hidden=true;revision++}
function navigate(){
drivePick=!drivePick;route=null;$('go').classList.toggle('hot',drivePick)
notice(drivePick?'Click open ground to travel · Space stops':'Travel cancelled')}
$('go').onclick=navigate;$('walk').onclick=toggleWalk
function destination(e){
ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera)
let p=V()
if(!ray.ray.intersectPlane(new T.Plane(V(0,1,0),0),p)||max(abs(p.x),abs(p.z))>32){notice('Pick a nearby destination');return}
route=p;drivePick=false;running=true;outriggers=false;speed=0;stall=0;$('go').classList.remove('hot');notice('Travelling · Space to stop')}
function cancelRoute(){route=null;drivePick=false;stall=0;$('go').classList.remove('hot')}
let stall=0
const marker=group(scene),goalPin=group(scene)
for(let p of [marker,goalPin]){
for(let j=0;j<16;j++){let a=j*pi/8;box(p,p===marker?0xffc229:0x18a584,.55*cos(a),.032,.55*sin(a),.175,.03,.05).rotation.y=-a+pi/2}
batch(p);p.visible=false}
function controls5(dt){
let v=walkMode?avatar:car.position
goalPin.visible=!!route
if(!route)return
goalPin.position.set(route.x,height(route.x,route.z)+.065,route.z)
let dir=route.clone().sub(v);dir.y=0;let dist=dir.length()
if(dist<(walkMode?.35:.6)){speed=0;cancelRoute();return}
if(walkMode)return
let angle=Math.atan2(dir.z,-dir.x),delta=Math.atan2(sin(angle-heading),cos(angle-heading))
heading+=clamp(delta,-dt*1.6,dt*1.6)
speed=abs(delta)>.7?0:min(4,dist*1.68)
}
function walkTick(dt){
let u=axis('w','s'),v=axis('d','a'),delta=V(-cos(walkYaw)*u+sin(walkYaw)*v,0,sin(walkYaw)*u+cos(walkYaw)*v)
if(route)delta.copy(route).sub(avatar).setY(0)
if(delta.length()>.001){
delta.normalize();let step=dt*(keys.shift?4.8:2.53),next=avatar.clone().addScaledVector(delta,step)
let roomWall=lots.some((g,i)=>{if(company.plots[i]<4||i===3||i===4)return false
let dx=abs(next.x-g.position.x),dz=abs(next.z-g.position.z)
return dx<2.6&&abs(dz-2.2)<.27||abs(dx-2.35)<.29&&dz<2.3&&dz>.46})
let wall=roomWall||sites.some(S=>S.pieces.some(p=>p.standing&&p.obj.position.y<1.68&&hypot(next.x-p.obj.position.x,next.z-p.obj.position.z)<.39))
if(!wall&&max(abs(next.x),abs(next.z))<34&&!(abs(next.x-22)<3&&abs(next.z-5)>1.8&&!(company.plots[3]===6&&abs(next.z+9)<1.8))&&hypot(next.x-car.position.x,next.z-car.position.z)>1.26){avatar.copy(next);foot+=step*3.8}else if(route){cancelRoute();notice('Path blocked')}
footman.rotation.y=Math.atan2(delta.x,delta.z)
}
avatar.y=height(avatar.x,avatar.z)
for(let [i,p] of lots.entries())if(company.plots[i]>=2&&abs(avatar.x-p.position.x)<2.55&&abs(avatar.z-p.position.z)<2.24)avatar.y=.28
footman.position.copy(avatar)
for(let i=0;i<2;i++){legs5[i].rotation.x=delta.length()?sin(foot+pi*i)*.53:0;arms5[i].rotation.x=-legs5[i].rotation.x*.62}
let target=avatar.clone().add(V(0,1.21,0)),inside=sites.some(S=>abs(avatar.x-S.x)<2.11&&abs(avatar.z)<2.5)||lots.some((p,i)=>company.plots[i]>=4&&abs(avatar.x-p.position.x)<2.6&&abs(avatar.z-p.position.z)<2.6)
let d=inside?.055:4.59
footman.visible=!inside
camera.position.copy(target).add(V(cos(walkYaw)*cos(pitch)*d,sin(pitch)*d,-sin(walkYaw)*cos(pitch)*d));camera.position.y=max(camera.position.y,avatar.y+1.61)
if(inside)target.copy(camera.position).add(V(-cos(walkYaw),-.06,sin(walkYaw)))
camera.lookAt(target);clearView(target);sky.position.copy(camera.position)
$('hint').textContent='WASD to walk · Drag to look · Garage for vehicles'
$('act').textContent='Return to vehicle';$('speed').textContent='00';$('gear').textContent='P'}
function hudToggle(){document.body.classList.toggle('clean')}
$('cinema').onclick=hudToggle
function shortcut(l){
if(replayMode){if(l==='r'||l==='escape')endReplay();return true}
if(l==='h'){hudToggle();return true}
if(l==='backspace'){resetPosition();return true}
if(l===' '||'wasdb'.includes(l))cancelRoute()
if(easy||walkMode){
if(l==='f'){toggleWalk();return true}
if(l==='g'){navigate();return true}
if(l==='l'){toggleLights();return true}
if(l==='r'){playReplay();return true}
if(l==='z'){undo();return true}}
if(walkMode&&!'wasdshift'.includes(l)&&!['m','v','n'].includes(l))return true
return false}
function resetPosition(){
if(walkMode)toggleWalk();cancelRoute();if(job5>=0)startContract(job5);else if(mission>=0)begin(mission);else if(activePlot>=0)startPlot(activePlot);else if(vehicle===0||vehicle===1||vehicle===4)relocate();else placeAt(0,7)
stuck=false;outriggers=false;notice('Machine reset')}
function busy5(){return walkMode||drivePick||replayMode||activePlot>=0||job5>=0||vehicle>=6}
function extraAction(){
if(walkMode){toggleWalk();return true}
if(activePlot>=0){buildStep();return true}
if(job5>=0||vehicle>=6){special();return true}
return false}
function uiTick(dt){
if(jobMove!=null){car.position.x=mix(car.position.x,jobMove,1-Math.exp(-dt*8));if(abs(car.position.x-jobMove)<.02)jobMove=null}
jobBusy=max(0,jobBusy-dt);workAnim=max(0,workAnim-dt)
machineTick(dt);jobDisplay();updatePlot()
if(walkMode)walkTick(dt);if(activePlot>=0||walkMode)$('yard').hidden=true
if(route&&!walkMode){if(abs(speed)<.01)stall+=dt;else stall=0;if(stall>2.45){cancelRoute();notice('Blocked · Pick a different path')}}
if(running&&!walkMode){
company.fuel[vehicle]=max(0,company.fuel[vehicle]-dt*(.005+abs(speed)*.018+(auto||attack||workAnim?.06:0)))
if(!company.fuel[vehicle]){running=false;notice('Empty tank · Refuel in Company')}}
if(hypot(car.position.x+17,car.position.z+1.9)<3.4&&company.fuel[vehicle]<99){company.fuel[vehicle]=100;notice('Tank full');bank()}
let psi=running?Math.round(38+abs(speed)*5+(attack||auto||transfer||jobBusy||workAnim||keys.i||keys.k?148:0)):0
$('fuel').textContent='Diesel '+Math.ceil(company.fuel[vehicle])+'%';$('pressure').textContent=outriggers?'Stabilized':psi+' bar'
if(washTime>0){washTime-=dt;dirty=max(0,dirty-dt*.6);spray(car.localToWorld(V(vehicle===12?3.03:0,1.9,0)),dt)}
if(company.dispatch>0){company.dispatch=max(0,company.dispatch-dt);if(!company.dispatch){save.cash+=4000;company.paid+=1000;bank();notice('Crew delivery complete · +₹4,000')}}
if(Math.floor(clockTime/15)!==Math.floor((clockTime-dt)/15))bank()
if(stuck){$('hint').textContent='Bogged down · Click to engage traction assist';$('act').textContent='Get unstuck'}
if(outriggers)$('hint').textContent='Stabilizers deployed · Click Easy to retract'
if(!running&&!walkMode)$('act').textContent='Start engine'
if(company.automatic&&!walkMode&&vehicle<2&&attachment<2&&mission<0&&job5<0&&activePlot<0&&!attack&&!sites[site].down&&easy)$('hint').textContent='Hold to break · Click ground to dig'
}

function snapshot(S){
let v=new Float32Array(S.pieces.length*8)
for(let [i,p] of S.pieces.entries()){
let j=i*8;p.obj.position.toArray(v,j);p.obj.quaternion.toArray(v,j+3);v[j+7]=p.standing?1:0}
return {S,v,b,t,k,sw,arm:chain.rotation.z,lost:S.lost,down:S.down,panes:S.panes.map(p=>p.visible),pos:car.position.clone(),rot:car.quaternion.clone(),time:clockTime}}
function restoreSnap(frame,physical=false){
let {S,v}=frame
if(S.pieces.length*8!==v.length)return
for(let [i,p] of S.pieces.entries()){
let j=i*8;p.obj.position.fromArray(v,j);p.obj.quaternion.fromArray(v,j+3)
if(physical){
p.standing=!!v[j+7];let o=p.body;o.position.copy(p.obj.position);o.quaternion.copy(p.obj.quaternion);o.velocity.setZero();o.angularVelocity.setZero();o.collisionFilterGroup=p.standing?2:1;o.collisionFilterMask=-1;o.type=p.standing?C.Body.STATIC:C.Body.DYNAMIC;o.mass=p.standing?0:p.type==='wall'?7:16;o.updateMassProperties();o.aabbNeedsUpdate=true;o.wakeUp()
if(p.standing){for(let child of p.obj.children.slice())if(child.isGroup||p.type==='beam')p.obj.remove(child);p.cracked=p.rebar=false}}}
S.panes.forEach((o,i)=>o.visible=frame.panes[i])
if(physical){S.down=frame.down;S.lost=frame.lost;S.collapseTime=null;S.burst=S.lost/S.total>.13;wetPatch.visible=false;leak=0}
b=frame.b;t=frame.t;k=frame.k;sw=frame.sw;chain.rotation.z=frame.arm;car.position.copy(frame.pos);car.quaternion.copy(frame.rot);pose();hydraulics.forEach(f=>f());revision++}
function rememberGround(){
lastWork={ground:pos.array.slice(),load,frontLoad,miniLoaded,road:road.slice(),cargo:{...cargo},done}
}
function rememberImpact(S){
if(replayMode)return
lastWork={frame:snapshot(S)}
if(frames.length&&frames.at(-1).S!==S)frames=[]
frames.push(lastWork.frame);recording=true;recordAt=clockTime+5
}
function undo(){
if(!lastWork||replayMode){notice('Make a scoop or hit a wall first');return}
if(job5>=0||mission>=0||activePlot>=0){notice('Undo is available in free roam');return}
release();attack=auto=transfer=ballSwing=null;speed=0;repeat=false;let h=lastWork
if(h.frame){restoreSnap(h.frame,true);heading=car.rotation.y;clearChips();supports(h.frame.S)}else{pos.array.set(h.ground);road.set(h.road);load=h.load;frontLoad=h.frontLoad;miniLoaded=h.miniLoaded;Object.assign(cargo,h.cargo);for(let i=0;i<pos.count;i++)paint(i);refresh()}
lastWork=null;frames=[];recording=false;revision++;notice('Last action undone')}
function capture(){
if(!recording)return
if(clockTime>recordAt){recording=false;return}
if(!frames.length||clockTime-frames.at(-1).time>.05)frames.push(snapshot(frames.at(-1)?.S||sites[site]))
if(frames.length>102)frames.shift()}
function playReplay(){
if(replayMode){endReplay();return}
if(frames.length<3){notice('Break a wall to record a replay');return}
if(walkMode)toggleWalk()
keys={};speed=0;returnFrame=snapshot(frames.at(-1).S);playTime=0;replayMode=true;document.body.classList.add('clean');$('cinema').textContent='End replay · R';$('cinema').onclick=endReplay
notice('Slow motion · 0.45×')}
function endReplay(){if(!replayMode)return
restoreSnap(returnFrame);replayMode=false;document.body.classList.remove('clean');$('cinema').textContent='Show controls · H';$('cinema').onclick=hudToggle}
function replayTick(dt){
playTime+=dt*.45
let length=frames.at(-1).time-frames[0].time
if(playTime>length+.34){endReplay();return}
let f=frames.find(o=>o.time>=frames[0].time+playTime)||frames.at(-1)
restoreSnap(f)
let ang=heading-.75+playTime/max(.15,length)*.8,focus=V(f.S.x,1.6,0)
camera.position.copy(focus).add(V(9*sin(ang),3.6,9*cos(ang)))
camera.lookAt(focus);clearView(focus);sky.position.copy(camera.position)}
$('undo').onclick=undo;$('replay').onclick=playReplay
let chips=[],chipIndex=0,chipActive=0
function clearChips(){for(let c of chips)c.visible=false;for(let c of clouds)c.visible=false;for(let c of fragments)scene.remove(c);fragments=[];chipActive=0}
function scatterChips(v,color,dir,n){
for(let i=0;i<n;i++){
let slot=chipIndex++%(minQuality()?64:175),m=chips[slot]??=mesh(scene,cube,color)
m.material=mat(color);m.visible=true;m.time=rand(1.3,3);m.position.copy(v)
let size=rand(.037,.143);m.scale.set(size*1.5,size,size*.83)
m.speed=V(rand(-2.75,2.75)+dir.x,rand(.64,3.5),rand(-2.5,2.5)+dir.z);m.rot=rand(-9,9);m.castShadow=false}
chipActive=3}
function spray(v,dt){
for(let i=0;i<3;i++){let o=box(scene,0x93d7ed,v.x,v.y,v.z,.031,.076,.04);o.v=V(rand(-2,2),rand(1,3),rand(-2.85,2.85));o.life=.67;fragments.push(o)}}
function damageTick(dt){
if(leak>0){leak-=dt;spray(leakPos,dt);wetPatch.visible=true;wetPatch.position.set(leakPos.x,height(leakPos.x,leakPos.z)+.02,leakPos.z);wetPatch.scale.x=wetPatch.scale.z=min(1.55,5.1-leak)}
if(chipActive>0){chipActive-=dt;revision++;for(let m of chips)if(m?.visible){
m.time-=dt;m.speed.y-=9.81*dt;m.position.addScaledVector(m.speed,dt);m.rotation.x+=m.rot*dt;m.rotation.z+=m.rot*.6*dt
let h=height(m.position.x,m.position.z)+m.scale.y*.56
if(m.position.y<h){m.position.y=h;m.speed.y=abs(m.speed.y)*.31;m.speed.x*=.64;m.speed.z*=.64;m.rot*=.48}
if(m.time<0)m.visible=false}}
for(let S of sites){
let ratio=S.lost/S.total
if(S.pipe){S.pipe.visible=ratio<.38
if(ratio>.13&&!S.burst){S.burst=true;leak=5;leakPos.set(S.x-1.57,.86,1.94)}}
if(S.interior){S.interior.visible=ratio<.74;S.interior.rotation.z=S.down?.13:0}
if(S.collapseTime!=null){let e=clockTime-S.collapseTime
for(let p of S.pieces)if(p.standing&&p.level>=S.collapseLevel&&e>p.level*.12+p.origin.y*.076+abs(p.origin.z)*.052){free(p,p.type==="wall"?0:.55,V(Math.sign(p.origin.x-S.x),0,Math.sign(p.origin.z)))}
if(e>1.25||S.lost===S.total){S.collapseTime=null;supports(S)}}
}}
const wetPatch=oval(scene,0x4f7478,0,0,0,1,.043,1);wetPatch.visible=false
function dress(S){
S.burst=false;S.collapseTime=null;S.collapseLevel=0
if(S.interior)scene.remove(S.interior,S.pipe)
let p=S.interior=group(scene,S.x,0,0)
for(let l=0;l<S.levels;l++){
let y=l*2.84
box(p,brown,.33,y+.77,-.6,1.42,.095,.84)
for(let a of [-1,1])for(let c of [-1,1])box(p,brown,.33+a*.61,y+.38,-.6+c*.31,.07,.76,.07)
for(let a of [-1,1]){box(p,0x6f4331,.33+a*.93,y+.43,-.6,.43,.1,.51);box(p,brown,.33+a*1.09,y+.51,-.6,.1,1,.49)}
box(p,0x415c58,1.51,y+1,-1.51,.47,1.95,.71)
if(l===0){box(p,0x573321,-1.93,.99,-.58,.08,1.9,.98).rotation.y=-1.19;box(p,steel,-1.98,1.94,0,.14,.11,1.23)}
}
if(S.levels>1)for(let j=0;j<13;j++)box(p,0x976243,-1.22+j*.197,.145+j*.216,1.31,.24,.136,.73)
batch(p)
let pipe=S.pipe=group(scene,S.x,0,0);rod(pipe,0x368fa4,-1.58,1.32,1.92,.052,2.64)
beam(pipe,0x368fa4,[-1.58,.86,1.92],[1.46,.86,1.92],.045,.045,true)
for(let o of S.pieces){
if(o.type==='roof')for(let j=-2;j<=2;j++)box(o.obj,0x913e25,0,.53,j*.194,1,.24,.055)
if(o.type==='wall'&&o.column.endsWith('-0')&&o.origin.y<.4)box(o.obj,0x8e7865,0,.39,0,1.007,.07,1.007)}
}
sites.forEach(dress)

// Share a single draw call for each masonry finish while retaining individual physics and picking.
const brickPools=[]
if(renderer.isWebGLRenderer){
let clay=tex(512,(g,n)=>{
g.fillStyle='#9c9382';g.fillRect(0,0,n,n)
for(let j=0;j<4;j++)for(let i=-1;i<3;i++){
let x=i*256+(j%2)*128,y=128*j
g.fillStyle='hsl(32,8%,'+rand(69,82)+'%)';g.fillRect(x+5,y+4,246,120)
g.fillStyle='#625442';g.fillRect(x+5,y+4,246,5)}
g.globalAlpha=.21;g.drawImage(plaster.image,0,0)})
for(let wall of [true,false]){
let material=new T.MeshStandardMaterial(wall?{map:clay,bumpMap:clay,bumpScale:.041,roughness:.9}:{roughness:.83})
let batch5=new T.InstancedMesh(cube,material,550);batch5.instanceMatrix.setUsage(T.DynamicDrawUsage);batch5.castShadow=batch5.receiveShadow=true;batch5.frustumCulled=false;scene.add(batch5);brickPools.push(batch5)}
}
const noDraw=new T.MeshBasicMaterial({visible:false})
function syncBricks(){
if(!brickPools.length)return
let count=[0,0],update=false
for(let S of sites)for(let p of S.pieces){
let id=p.type==='wall'?0:1,g=brickPools[id],n=count[id]++
if(p.obj.material!==noDraw){g.setColorAt(n,p.obj.material.color);p.obj.material=noDraw;update=true}
p.obj.updateMatrix();g.setMatrixAt(n,p.obj.matrix)}
brickPools.forEach((g,i)=>{g.count=count[i];g.instanceMatrix.needsUpdate=true;if(update)g.instanceColor.needsUpdate=true})}
const stabilizer=group(car)
for(let s of [-1,1]){
box(stabilizer,gold,1.48,1.03,s*1.24,.23,.26,1.34)
rod(stabilizer,steel,1.48,.6,s*1.86,.086,1.18);rod(stabilizer,black,1.48,1,s*1.86,.14,.62)
box(stabilizer,edge,1.48,.092,s*1.86,.48,.145,.57)}
const region=group(scene),rail=group(scene),train5=group(scene),crossing=group(scene,-22.55,.98,1.2)
for(let s of [-1,1])box(rail,steel,-24.6+s*.74,.14,0,.093,.105,80)
for(let z=-40;z<40;z+=.67)box(rail,0x685541,-24.6,.069,z,2.28,.1,.23)
for(let j=0;j<4;j++){
let z=-j*9.43
box(train5,j?0x195a87:0xe9dbba,0,1.8,z,2.78,2.24,9.19)
box(train5,0xbcb4a4,0,3,z,2.72,.2,9.22)
box(train5,j?0x83c5d8:0xac311e,0,1.99,z,2.83,.89,9.21)
for(let i=-4;i<=4;i++)box(train5,0x20333e,0,2.11,z+i*.95,2.86,.63,.69)
for(let i of [-3.7,-2.6,2.6,3.7])rod(train5,black,0,.56,z+i,.4,2.15).rotation.z=pi/2}
box(train5,0x22373e,0,2.35,4.62,2.33,.69,.07)
for(let s of [-1,1])box(train5,glow,.91*s,1.06,4.64,.27,.21,.06)
box(rail,black,-22.55,.52,1.2,.23,1.04,.23)
for(let i=0;i<13;i++)box(crossing,i%2?black:gold,0,0,i*.34,.12,.143,.34)
for(let g of [rail,train5,crossing])batch(g)
const traffic5=[]
for(let [i,z] of [-14,17.5,-17].entries()){
let g=group(scene,0,0,z),len=[6.98,2.34,1.79][i],w=[2.29,1.28,.37][i],h=[2.83,1.91,1.11][i]
box(g,[0xac3026,0x161918,0x2f6280][i],0,.83,0,len,i===2?.37:.93,w)
if(i!==2){
box(g,i?gold:0xf2d9a9,0,h,0,len,.18,w)
for(let j=0;j<(i?2:8);j++)box(g,i?black:0xe2b889,-len*.48+j*len*.96/(i?1:7),1.88,0,.088,h-1,w)
box(g,0x345662,0,h-.62,0,len-.064,h-1.31,w-.14)}
else{box(g,black,0,1.56,0,.35,.58,.35);oval(g,white,-.09,2,0,.203,.227,.18)}
for(let s of [-1,1])rod(g,black,s*len*.37,.44,0,.422,w+.085).rotation.x=pi/2
batch(g);traffic5.push(g)}
for(let [x,z] of [[17,-12],[17.3,-17],[26,8],[26,-14],[-14,-18],[-12,16]]){
let h=rand(5,7);rod(region,0x79604a,x,h*.5,z,.185,h)
for(let i=0;i<11;i++){let a=i*2.4
for(let j=0;j<4;j++){let r=.38+j*.59,o=oval(region,i%2?0x577329:0x39582a,x+r*cos(a),h+.43*sin(r*1.8)-.12*j+.26*sin(i),z+r*sin(a),.58,.09,.255)
o.rotation.set(0,-a,.76-j*.53,'YXZ')}}
shade(x,z,3,.84)}
for(let i=0;i<240;i++){let x=rand(9,17),z=rand(-26,-19),h=rand(1.47,2.45)
box(region,0x889438,x,h*.5,z,.063,h,.063)
box(region,i%2?0x587f27:0x94af37,x,h,z,.15,1.25,.055).rotation.z=rand(-.83,.83)}
for(let [x,z] of [[-4.6,-10.5],[.4,-10.5],[-17,-6],[7.35,0],[-7.35,0]])shade(x,z,4.8,.83)
for(let i=0;i<pos.count;i++)paint(i);cols.needsUpdate=true
batch(region)
let railSound=false,birds=3
function ambience(freq,end,duration,vol){
if(!audio||!ctx)return
let a=ctx.createGain(),o=ctx.createOscillator(),now=ctx.currentTime;o.frequency.value=freq;o.frequency.exponentialRampToValueAtTime(end,now+duration)
a.gain.value=.0001;a.gain.exponentialRampToValueAtTime(vol,now+.04);a.gain.exponentialRampToValueAtTime(.0001,now+duration)
o.connect(a).connect(ctx.destination);o.start();o.stop(now+duration)}
function villageTick(dt){
stabilizer.visible=outriggers
haul.visible=company.dispatch>0
if(haul.visible){if(!haul.children.length){let truck=fleet[2].clone();truck.visible=true;haul.add(truck)}
haul.position.set(-16+sin((45-company.dispatch)*pi/45)*29,0,-3.9);haul.rotation.y=company.dispatch>22.5?pi:0}
let z=clockTime*8%158-55;train5.position.set(-24.6,company.finished.includes(5)?1.21:0,z);train5.visible=z<77&&z> -47
let closed=z> -12&&z<43;crossing.rotation.x=mix(crossing.rotation.x,closed?0:-1.42,min(1,dt*2.1))
if(closed&&!railSound){ambience(342,316,2,.041);ambience(462,428,2,.024)}railSound=closed
if((birds-=dt)<0){birds=rand(4,12);if(day!==2&&!weather){ambience(2070,3270,.23,.024);ambience(2660,2310,.39,.013)}}
for(let [i,g] of traffic5.entries()){
let x=(clockTime*(3+i)+i*26)%92-46;g.position.x=x;g.position.y=height(x,g.position.z);g.rotation.y=pi;g.visible=abs(x)<37&&abs(x-22)>3}
if(washTime<=0)dustLevel=1
if(mode===3&&weather&&!walkMode){
let x=innerWidth*.34,y=innerHeight*.78,a=sin(clockTime*4.7)*.89+.29
fx.strokeStyle='#141819';fx.lineWidth=5;fx.beginPath();fx.moveTo(x,y);fx.lineTo(x+sin(a)*y*.61,y-cos(a)*y*.61);fx.stroke()}
if(!renderer.isWebGLRenderer&&Math.floor(clockTime*(minQuality()?3:7))!==Math.floor((clockTime-dt)*(minQuality()?3:7)))revision++
}

for(let i of company.used)fleetWear[i]=.32
if(quality!=='Auto')qualitySet(quality);relocate();syncUI()
window.addEventListener?.('pagehide',bank)

let last=performance.now()
function draw(now){let dt=clamp((now-last)/1000,0,.15);adapt(now-last);last=now;if(!paused){if(replayMode)replayTick(dt);else run(dt);syncBricks();renderer.render(scene,camera)}else if(gain)gain.gain.value=0;requestAnimationFrame(draw)}requestAnimationFrame(draw)
function software(){
let domElement=document.createElement('canvas'),g=domElement.getContext('2d',{alpha:false}),W,H,im,pix,Z,noise,cache='',landVersion=-1
let vp=new T.Matrix4,M=new T.Matrix4,tmp=new T.Matrix4,lowCylinder=new T.CylinderGeometry(1,1,1,8),low=new T.IcosahedronGeometry(1,0),L=V(-19,26,13).normalize(),transparent=[]
function setSize(w,h){let s=min(1.2,1140/w,820/h)*renderScale;W=domElement.width=Math.round(w*s);H=domElement.height=Math.round(h*s);domElement.style.width=w+'px';domElement.style.height=h+'px';im=g.createImageData(W,H);pix=new Uint32Array(im.data.buffer);Z=new Float32Array(W*H);noise=Float32Array.from(Z,()=>Math.random()-.5);cache=''}
let U5=new Float32Array(24),V5=U5.slice(),X=new Float32Array(110000),Y=X.slice(),D=X.slice(),A=X.slice()
function project(i,x,y,z){let e=vp.elements,q=1/(e[3]*x+e[7]*y+e[11]*z+e[15]);D[i]=q;X[i]=W*.5*(1+(e[0]*x+e[4]*y+e[8]*z+e[12])*q);Y[i]=H*.5*(1-(e[1]*x+e[5]*y+e[9]*z+e[13])*q)}
function tri(i,j,k,R,G,B,type=0){
let x=X[i],y=Y[i],u=X[j],v=Y[j],s=X[k],t=Y[k],a=D[i],b=D[j],c=D[k]
if(a<0||b<0||c<0)return
let w=(u-x)*(t-y)-(s-x)*(v-y)
if(w>=-.001&&type!==3)return
if(abs(w)<.001)return
let left=max(0,Math.ceil(min(x,u,s))),right=min(W-1,Math.floor(max(x,u,s))),top=max(0,Math.ceil(min(y,v,t))),bot=min(H-1,Math.floor(max(y,v,t)))
if(left>right||top>bot)return
let dx=(t-y)/w,dy=(x-s)/w,ex=(y-v)/w,ey=(u-x)/w,fade=min(.95, .00027/((a+b+c)/3)**2)
R=R*(1-fade)+240*fade;G=G*(1-fade)+222*fade;B=B*(1-fade)+192*fade
for(let h=top;h<=bot;h++){let f=dx*(left-x)+dy*(h-y),l=ex*(left-x)+ey*(h-y),n=h*W+left
for(let m=left;m<=right;m++,n++,f+=dx,l+=ex){if(f<-.00001||l<-.00001||f+l>1.00001)continue
let z=a+(b-a)*f+(c-a)*l;if(z<=Z[n])continue
if(type===2){pix[n]=(((pix[n]&0xfefefe)>>1)+0x524637)|0xff000000;continue}
Z[n]=z;let r=R,g=G,bv=B
if(type===1||type===4){let fac=1+noise[n]*.118+noise[(h>>2)*W+(m>>2)]*.056+noise[(h>>4)*W+(m>>4)]*.04
if(type===1){
let level=(A[i]+(A[j]-A[i])*f+(A[k]-A[i])*l)/A[i]
fac*=level}
if(type===4){let u=U5[i]*(1-f-l)+U5[j]*f+U5[k]*l,v=V5[i]*(1-f-l)+V5[j]*f+V5[k]*l
let row=Math.floor(v*4),cut=(u*2+(row%2)*.5)%1,d=(v*4)%1
if(d<.076||cut<.038){r=r*.54+76;g=g*.54+70;bv=bv*.54+63}else if(d<.14||cut<.071)fac*=.76;else fac+=noise[(row+10)*W+Math.floor(u*2+row%2*.5)+10]*.16}
r*=fac;g*=fac;bv*=fac}
pix[n]=0xff000000|(min(255,bv)<<16)|(min(255,g)<<8)|min(255,r)
}}}
function object(o,m){
let e=m.elements,dist=Math.sqrt((e[12]-camera.position.x)**2+(e[14]-camera.position.z)**2),geo=o.geometry
if(dist>10&&geo===ball&&abs(e[5])<.16)return
if(dist>18&&geo===cube&&abs(e[0])+abs(e[5])+abs(e[10])<.65)return
if(geo===cyl&&dist>7)geo=lowCylinder
if(minQuality()&&dist>25&&geo!==ball&&abs(e[0])+abs(e[5])+abs(e[10])<2.5)return
if(dist>44&&geo!==ball||geo===ball&&dist>17&&Math.abs(e[5])<.09)return
if(dist>9&&dist<60){
let v=vp.elements,x=e[12],y=e[13],z=e[14],q=v[3]*x+v[7]*y+v[11]*z+v[15]
if(q< -3||abs(v[0]*x+v[4]*y+v[8]*z+v[12])>q+5)return}
if(geo===ball&&dist>11&&dist<60&&o!==wreck)geo=low
let mat=o.material,col=mat.cached5??=(mat.userData.brick?new T.Color(mat.userData.brick):mat.color.clone()).convertLinearToSRGB(),R=col.r*255,G=col.g*255,B=col.b*255
if(mat.map===plaster&&!mat.userData.brick){R*=.78;G*=.78;B*=.78}
let p=geo.attributes.position.array,id=geo.index?.array,num=id?id.length:p.length/3
let normal=geo.attributes.normal.array,nm=new T.Matrix3().getNormalMatrix(m).elements
for(let i=0;i<p.length;i+=3){let x=p[i],y=p[i+1],z=p[i+2];project(i/3,e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14])
if(mat.userData.brick){U5[i/3]=(normal[i]?z:x)+.5;V5[i/3]=y+.5}x=normal[i];y=normal[i+1];z=normal[i+2];let a=nm[0]*x+nm[3]*y+nm[6]*z,b=nm[1]*x+nm[4]*y+nm[7]*z,c=nm[2]*x+nm[5]*y+nm[8]*z
A[i/3]=.59+.62*max(0,(L.x*a+L.y*b+L.z*c)/hypot(a,b,c))}
for(let n=0;n<num;n+=3){let i=id?id[n]:n,j=id?id[n+1]:n+1,k=id?id[n+2]:n+2,f=(A[i]+A[j]+A[k])/3;tri(i,j,k,R*f,G*f,B*f,mat===glass?2:mat.userData.brick?4:0)}
if(mat.map&&mat.map!==plaster&&geo.type==='PlaneGeometry'&&D[0]>0&&X[1]>X[0])transparent.push([mat.map.image,X[0],Y[0],X[1]-X[0],Y[1]-Y[0],X[2]-X[0],Y[2]-Y[0]])}
function drawLeaves(){
for(let j5=0;j5<crowns.length;j5+=minQuality()?3:2){let o=crowns[j5];if(!o.visible)continue;let {x,y,z}=o.position;project(0,x,y,z)
let q=D[0],r=q*o.scale.x*H*.56,cx=X[0],cy=Y[0]
if(q<=0||q>.36||cx<-r||cx>W+r||cy<-r||cy>H+r)continue
let f=clamp(.00027/(q*q),0,.85),mul=(1-f)*1.12
let left=max(0,Math.ceil(cx-r)),right=min(W-1,Math.floor(cx+r))
for(let j=max(0,Math.ceil(cy-r));j<=min(H-1,cy+r);j++){
let off=min(255,Math.floor(128+(j-cy)*127/r))*1024
for(let i=left;i<=right;i++){let n=j*W+i;if(Z[n]>=q)continue
let idx=off+4*Math.floor(128+(i-cx)*127/r)
if(leafPixels[idx+3]<135)continue
Z[n]=q;pix[n]=0xff000000|((leafPixels[idx+2]*mul+190*f)<<16)|((leafPixels[idx+1]*mul+214*f)<<8)|(leafPixels[idx]*mul+229*f)}}}}
function lighting(){
if(day){
let R=day===1?1.08:.29,G=day===1?.81:.4,B=day===1?.68:.65
for(let n=0;n<pix.length;n++){let c=pix[n]
pix[n]=0xff000000|((((c>>16)&255)*B)<<16)|((((c>>8)&255)*G)<<8)|min(255,(c&255)*R)}}
if(lights)for(let o of headlight){let a=o.getWorldPosition(V());project(0,a.x,a.y,a.z)
let x=X[0],y=Y[0];if(x<0||x>=W||y<0||y>=H||D[0]<=0||D[0]<Z[Math.floor(y)*W+Math.floor(x)]-.002)continue
let r=min(100,D[0]*H*.68);for(let i=max(0,Math.floor(x-r));i<min(W,x+r);i++)for(let j=max(0,Math.floor(y-r));j<min(H,y+r);j++){
let n=i+j*W,c=pix[n],f=max(0,2.1*(1-hypot(i-x,j-y)/r)**5)
pix[n]=0xff000000|(min(255,((c>>16)&255)+154*f)<<16)|(min(255,((c>>8)&255)+227*f)<<8)|min(255,(c&255)+255*f)}}}

let bgKey='',bgPix,bgZ
function render(scene,cam){
let key=[vehicle,dirty>.15,bladeDown,revision,day,lights,tilt,frontLoad,cam.position.toArray(),cam.quaternion.toArray(),car.rotation.toArray(),sw,b,t,k,load,steer,front.rotation.z,particles[0].visible?performance.now():0].join()
if(key===cache&&landVersion===pos.version)return;cache=key;landVersion=pos.version;transparent=[]
cam.updateMatrixWorld();scene.updateMatrixWorld();vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
let sk=[W,H,day,lights,cols.version,pos.version,sites[0].down,sites[1].down,...vp.elements,car.position.x,car.position.z,heading].join()
if(sk!==bgKey){bgKey=sk;Z.fill(0)
for(let j=0;j<H;j++){let f=min(1,j/H*3);pix.fill(0xff000000|((232-31*f)<<16)|((163+54*f)<<8)|(85+154*f),j*W,(j+1)*W)}
let col=new T.Color
let stride=quality==='High'?1:minQuality()?4:2,du=stride*321,s1=sin(heading),c1=cos(heading)
for(let iz=0;iz<=320;iz+=stride)for(let ix=0;ix<=320;ix+=stride){let i=iz*321+ix,x=pos.getX(i),z=pos.getZ(i),y=pos.getY(i);project(i,x,y,z);let u=(x-car.position.x-.46)*cos(heading)-(z-car.position.z+.33)*sin(heading),v=(x-car.position.x-.46)*sin(heading)+(z-car.position.z+.33)*cos(heading)
let cast=1
if(abs(z)<7&&abs(x)<17){let X0=x>0?x-7.35:x+7.35,S=sites[x>0?0:1]
if(!S.down){let h=(S.levels*2.84+.47)*(day===1?1.45:.77),s=clamp((X0-z*.64)*.7,0,h),d=max(abs(X0-s)-2.21,abs(z+s*.68)-2.51)
cast=1-.39*clamp(.55-d*2,0,1)}}
A[i]=cast*((lights?.89*clamp(1-abs(v)*.29,0,1)*clamp((abs(u)-1.55)*.75,0,1)*clamp(2-abs(u)/5,0,1):0)+.82+.18*geo.attributes.normal.getY(i)-.34*geo.attributes.normal.getX(i))*(1-.53*clamp(2.2-(u/2.45)**2-(v/1.08)**2,0,1))}
for(let iz=0;iz<320;iz+=stride)for(let ix=0;ix<320;ix+=stride){let i=iz*321+ix;if(D[i]<0||X[i]<-200||X[i]>W+200||Y[i]>H+200)continue
col.fromBufferAttribute(cols,i).convertLinearToSRGB();let f=A[i]*176
tri(i,i+du,i+stride,col.r*f,col.g*f,col.b*f,1);f=A[i+stride]*176;tri(i+stride,i+du,i+du+stride,col.r*f,col.g*f,col.b*f,1)}
world.traverseVisible(o=>{if(!o.isMesh)return;if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,tmp);M.multiplyMatrices(o.matrixWorld,tmp);object(o,M)}}else object(o,o.matrixWorld)})
drawLeaves();bgPix=pix.slice();bgZ=Z.slice()}else{pix.set(bgPix);Z.set(bgZ)}
let panes=[]
scene.traverseVisible(o=>{if(o.parent===world||!o.isMesh||o===sky||o===land||o===shadow||o.geometry===bg)return
if(o.material===glass){panes.push(o);return}
if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,tmp);M.multiplyMatrices(o.matrixWorld,tmp);object(o,M)}}else object(o,o.matrixWorld)})
for(let o of panes)object(o,o.matrixWorld);lighting()
g.putImageData(im,0,0);
for(let o of clouds)if(o.visible){project(0,o.position.x,o.position.y,o.position.z);let width=D[0]*H*o.scale.x;if(width>0&&width<W){g.globalAlpha=o.material.opacity;g.drawImage(puffMap.image,X[0]-width/2,Y[0]-width/2,width,width)}}g.globalAlpha=1;for(let [img,x,y,a,b,c,d] of transparent){g.setTransform(a/256,b/256,c/256,d/256,x,y);g.drawImage(img,0,0)}g.resetTransform()
}
return {domElement,setSize,render,shadowMap:{},setPixelRatio(){}}
}
