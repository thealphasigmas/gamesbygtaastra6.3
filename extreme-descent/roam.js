import {market,stone,detail,palm} from './finishes.js'
// Free Drive • Kesar Basin. Local metres, north = increasing s = negative world Z.
import * as T from 'three'
const {max,min,sin,cos,abs,PI,hypot,atan2,floor,round}=Math
const sat=t=>min(1,max(0,t)),smooth=t=>(t=sat(t))*t*(3-2*t)
export const spawns=[
 {name:'Salt Lake Airfield',hint:'1.36 km runway • jump lanes',x:0,s:180,bearing:0},
 {name:'Kesar Market',hint:'Wide streets • tank tower',x:360,s:610,bearing:0},
 {name:'Amber Dunes',hint:'Sand trails • wind farm',x:-225,s:800,bearing:-PI/2},
 {name:'Ridge Circuit',hint:'Bends • valley views',x:0,s:1490,bearing:PI/2},
 {name:'Jump Yard',hint:'Three practice ramps',x:-13,s:498,bearing:0}
]
const lips=[{x:-13,s:603,h:3.35},{x:13,s:950,h:4.25},{x:-13,s:1290,h:2.1}]
const sectorData={name:'Kesar Basin',grip:1,index:5}
const asphalt={road:true,grip:1,surface:'Asphalt'},runway={road:true,grip:1.03,surface:'Runway'},trail={road:false,grip:.82,surface:'Gravel',resistance:.036},sand={road:false,grip:.63,surface:'Sand',resistance:.071},salt={road:false,grip:.87,surface:'Hardpack',resistance:.027}
const ring=(side,s)=>side*(546+sin((s-110)/63)*27+sin((s-110)/158)*47)
const trailX=s=>-260+66*sin(s/90)-39*sin(s/51)
const city=(x,s)=>abs(s-800)<218&&abs(x-360)<133
const street=(x,s)=>city(x,s)&&min(abs(x-360-80*round((x-360)/80)),abs(s-800-80*round((s-800)/80)))<8
function surface(x,s){
 if(abs(x)<22&&abs(s-800)<690)return runway
 if(street(x,s)||x<ring(1,s)+10&&x>ring(-1,s)-10&&min(abs(s-110),abs(s-1490))<10||
 abs(s-800)<9&&x>=-210&&x<=ring(1,s)+6||abs(s-800)<691&&abs(x-ring(x<0?-1:1,s))<10)return asphalt
 if(abs(s-800)<9&&x< -210&&x>ring(-1,s)-8||abs(x-trailX(s))<7&&abs(s-800)<690)return trail
 return x<-86?sand:salt
}
function ground(x,s){
 let y=0
 if(x<-52){
  const dune=3.8*sin(.045*x+.022*s)+3.1*sin(.067*s+.011*x)+1.4*cos(.08*x-.052*s)
  const fade=smooth((abs(s-800)-615)/67)
  const track=smooth((abs(x-ring(-1,s))-20)/95)
  y=smooth((-x-52)/113)*(1-fade)*(6.5+sin(s/48)*3.4+track*(dune+3.6*sin(.015*x)))
 }else if(x>54){
  y=smooth((x-54)/180)*smooth((abs(s-800)-225)/136)*(1-smooth((abs(s-800)-550)/125))*(12+7*cos(s/63)+3*cos(x/57+s/41))
 }
 const edge=max(abs(s-800)-780,abs(x)-661)
 if(edge>0)y+=min(68,edge*.023*edge)
 return y
}
function heightAt(x,s){
 if(abs(abs(x)-13)<4.25){
  for(const r of lips){
   const t=s-r.s
   if(t<=0&&t>=-27&&abs(x-r.x)<4.25)return r.h*(1+t/27)**2
  }
 }
 return ground(x,s)
}
export function area(sim){
 const x=sim.position.x,s=-sim.position.z
 const name=abs(x)>650||abs(s-800)>775?'Basin rim':city(x,s)?spawns[1].name:
 abs(x)<88&&abs(s-800)<655?spawns[0].name:x< -72&&x>ring(-1,s)+22&&abs(s-800)<620?spawns[2].name:
 x>80&&x<460&&abs(s-800)<600?'Copper Hills':spawns[3].name
 return {name,...surface(x,s)}
}
export function out(sim){
 const {x,y,z}=sim.position
 return !Number.isFinite(x+y+z)||abs(x)>710||abs(z+800)>829||y< -64
}
const front=new T.Vector3(),normal=new T.Vector3(),right=new T.Vector3(),frame=new T.Matrix4()
function safe(w,x,s){
 if(abs(x)>650||abs(s-800)>757)return false
 const h=heightAt(x,s)
 if(lips.some(r=>abs(r.x-x)<12&&s>r.s-37&&s<r.s+12))return false
 for(const o of w.obstacles)if(abs(x-o.x)<o.w/2+7&&abs(s+o.z)<o.d/2+7)return false
 for(const k of [-3,3])if(abs(heightAt(x+k,s)-h)>.48||abs(heightAt(x,s+k)-h)>.48)return false
 return true
}
export function reset(sim,index=0,restart=true){
 const w=sim.world
 let {x,s,bearing}=spawns[index]||spawns[0]
 if(!restart&&Number.isFinite(sim.position.length())){
  const a=T.MathUtils.clamp(sim.position.x,-640,640),b=T.MathUtils.clamp(-sim.position.z,50,1550)
  front.set(0,0,-1).applyQuaternion(sim.quaternion)
  search:for(let r=0;r<175;r+=5)for(let i=0;i<24;i++){
   const xx=a+r*sin(i*PI/12),ss=b+r*cos(i*PI/12)
   if(safe(w,xx,ss)){
    x=xx;s=ss;bearing=atan2(front.x,-front.z);break search
   }
  }
 }
 sim.reset(s)
 sim.position.set(x,heightAt(x,s)+.103,-s)
 normal.copy(sim.normal(x,s))
 front.set(-sin(bearing),0,cos(bearing))
 right.crossVectors(normal,front).normalize()
 front.crossVectors(right,normal).normalize()
 sim.quaternion.setFromRotationMatrix(frame.makeBasis(right,normal,front))
}
const tangent=new T.Vector3(),check=new T.Vector3(),ray=new T.Ray()
export function camera(w,p,view,pos,aim){
 const v=p.position
 if(view===7){
  tangent.set(0,0,-1).applyQuaternion(p.quaternion);tangent.y=0;tangent.normalize()
  pos.copy(v).addScaledVector(tangent,15)
  pos.x-=tangent.z*7;pos.z+=tangent.x*7
  pos.y=w.ground(pos.x,-pos.z)+2.25
 }
 if(view===9||view>=3&&view<=6)return
 // Raise a follow camera over intervening walls, including the hangars.
 for(let i=0;i<4;i++){
  ray.origin.copy(aim);ray.direction.subVectors(pos,aim).normalize()
  let blocked=false
  for(const ob of w.obstacles){
   if(abs(ob.x-v.x)>65||abs(ob.z-v.z)>65||!ray.intersectBox(ob.box,check)||check.distanceToSquared(aim)>pos.distanceToSquared(aim))continue
   if(ob.y+ob.h<aim.y)continue
   pos.y=max(pos.y,ob.y+ob.h+1.4)
   pos.x+=(aim.x-pos.x)*.37;pos.z+=(aim.z-pos.z)*.37;blocked=true;break
  }
  if(!blocked)break
 }
 pos.y=max(pos.y,heightAt(pos.x,-pos.z)+.5)
}
export function world(layer,cfg={},lite=false){
 const obstacles=[],obstacleBins=[],roads=[],turbines=[],batches=new Map()
 let seed=395
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const w={roam:true,lite,obstacles,obstacleBins,roads,center:()=>0,grip:1,length:1600,width:44,ground:heightAt,height:()=>0,smoothHeight:()=>0,surface,sector:()=>sectorData,events:[],props:[],gates:[],update(s,dt,t){for(const r of turbines)r.rotation.z=(t||0)*.65+r.position.x}}
 function solid(x,s,b,d,h,tint,y=ground(x,s)){
  const ob={x,y:y-.23,z:-s,w:b,d,h:h+.23,kind:'concrete',tint,box:new T.Box3(new T.Vector3(x-b/2-.3,y-.3,-s-d/2-.3),new T.Vector3(x+b/2+.3,y+h+.3,-s+d/2+.3))}
  obstacles.push(ob)
  for(let j=floor((s-d/2-10)/10);j<=floor((s+d/2+10)/10);j++)(obstacleBins[j]??=[]).push(ob)
 }
 function item(shape,x,y,s,b,h,d,tint,rx=0,rz=0,ry=0){
  if(lite)return
  if(!batches.has(shape))batches.set(shape,[])
  batches.get(shape).push({x,y,s,b,h,d,tint,rx,rz,ry})
 }
 const box=(...args)=>item('box',...args)
 const tower=(...args)=>item('tube',...args)
 function block(x,s,b,d,h,tint,y=ground(x,s)){
  solid(x,s,b,d,h,tint,y)
  box(x,y+h/2-.2,s,b,h+.4,d,tint)
  box(x-.3*b,y+.012,s-.2*d,b*1.32,.022,d*1.23,0x8e7657)
 }
 const putRoad=(path,half,col)=>roads.push({path,half,col})
 function path(n,fn){return Array.from({length:n+1},(_,i)=>fn(i/n))}
 const road='#515661',dirt='#b5966c'
 for(const side of [-1,1]){
  putRoad(path(208,t=>[ring(side,110+t*1380),110+t*1380]),10,road)
  const s=800+690*side
  putRoad(path(180,t=>[(2*t-1)*(ring(1,s)+11),s]),10,road)
 }
 putRoad(path(225,t=>[trailX(110+t*1380),110+t*1380]),7,dirt)
 putRoad(path(100,t=>[-210+t*(ring(-1,800)+206),800]),9,dirt)
 putRoad(path(120,t=>[-210+t*(ring(1,800)+218),800]),9,road)
 for(let i=-1;i<2;i++)putRoad(path(52,t=>[360+i*80,582+t*436]),8,road)
 for(let i=-2;i<=2;i++)if(i)putRoad(path(32,t=>[224+272*t,800+i*80]),8,road)
 putRoad(path(180,t=>[0,110+1380*t]),22,'#454b54')
 // Small desert market. Flat roofs, awnings, inset arcade windows, rooftop tanks.
 const tones=[0xd8b17e,0xe6c996,0xb9714b,0xd09f73,0xbeb1a1,0xe3d0bd]
 for(let x=240;x<510;x+=80)for(let s=600;s<1050;s+=80){
  if(x===480||x===240&&s%240===200)continue
  const h=4.2+3.15*floor(rand()*3),b=21+rand()*19,d=18+rand()*18,col=tones[floor(rand()*6)]
  block(x,s,b,d,h,col)
  if(!lite)market(x,s,b,d,h,item,cfg.quality==='Low')
  box(x,h,s,b+.9,.48,d+.9,0xe5d4b7)
  for(const side of [-1,1]){
   for(let j=1;j<h;j+=3.2){
    for(let k=-2;k<=2;k++){
     item('pane',x+side*b*.5,j+1,s+k*d*.16,.09,1.65,d*.106,0x516071)
     item('pane',x+k*b*.16,j+1,s+side*d*.5,b*.098,1.65,.09,0x596672)
    }
   }
   box(x+side*(b*.5+.78),3.74,s,1.7,.21,d*.94,rand()>.5?0x226365:0xb04728,0,side*-.16)
  }
  tower(x-4,h+1.55,s,3,3.1,3,0x334659)
  for(let t=0;t<3;t++)tower(x-4,h+.68+t,s,3.16,.10,3.16,0x607888)
  for(const side of [-1,1]){
   const sx=x+side*(b/2+.41),shade=[0xb53520,0xcf7116,0x42654c,0x268697][floor(rand()*4)]
   item('pane',sx,1.50,s,1,3,4,0x445467)
   for(const k of [-1,0,1]){
    box(sx+side*.535,1.49,s+k*2,.12,3.01,.11,0x262525)
    if(k)box(sx+side*.62,1.37,s+k*.17,.061,.68,.047,0xd7d7ce)
   }
   box(sx+side*.56,2.62,s,.14,.085,4.09,0xb8b3a8)
   for(const k of [-1,1]){
    const q=s+.32*d*k
    box(sx+side*.12,1.39,q,.96,2.78,d*.20,0x565650)
    box(sx+side*.57,2.89,q,.26,.28,d*.20,0x393836)
    if(cfg.quality!=='Low')for(let u=1;u<21;u++)item('facade',sx+side*.613,.125*u,q,.043,.027,d*.195,0x373934)
   }
   for(let m=-5;m<=5;m++)box(sx+side*.60,3.33,s+m*.84,2.74,.22,.838,m%2?0xf6e5b3:shade,0,-side*.24)
   for(let k=-2;k<=2;k++)box(x+k*b*.16,3.4,s+d*.5+.42,b*.12,.13,.98,shade)
   tower(sx+side*.27,5.9,s-4,.092,11.8,.092,0x423e36)
   box(sx+side*.27,11.63,s-2.5,.08,.4,3,0x232b2c)
  }
 }
 // Airport service hangars and glazed tower
 for(let s=232;s<510;s+=80){
  block(67,s,41,55,12,0xb6b2a5)
  box(46.36,5,s,.4,10,46,0x343c43)
  box(45.9,9.7,s,.4,.5,46,0xff972c)
  for(let k=-20;k<=20;k+=5)box(46,5,s+k,.4,9,.21,0x8b8985)
  box(67,12,s,42,1,56,0x42515d)
 }
 block(-55,360,10,10,28,0xa7a79d)
 tower(-55,27,360,19,2,19,0xededde);tower(-55,30,360,17,5,17,0x203f53)
 tower(-55,33,360,19,1,19,0xdab493);tower(-55,39,360,.35,13,.35,0xdc4529)
 for(let s=135;s<1490;s+=24)for(const sign of [-1,1]){
  box(sign*20,.125,s,.43,.21,.43,0x74dcf9)
  box(sign*19,.09,s,.28,.025,23.9,0xf9f8d5)
  if(s<171||s>1430)for(let i=1;i<=7;i++)box(sign*2*i,.085,s,1.2,.03,15,0xe6e4d5)
 }
 // Contrasting white touchdown markers, threshold bands and rubber streaks
 for(const sign of [-1,1]){
  for(const m of [235,305,1320,1390]){
   box(sign*6.8,.096,m,2.65,.04,17.4,0xedeacf)
   for(let j=0;j<12;j++){
    box(sign*(3+(j%6)*.49),.098+j*.0008,m-23+rand()*42,.25+rand()*.19,.024,12+32*rand(),j%3?0x32373e:0x393e44)
   }
  }
  for(let i=0;i<15;i++)box(sign*(4+i*.39),.083,440+i*.62,.62,.046,1.8,0xffbb2e)
 }
 for(const r of lips)for(let j=0;j<54;j++){
  const s=r.s-27+j*.5+.25,grad=2*r.h*(s-r.s+27)/729
  box(r.x,heightAt(r.x,s)-.047,s,8.5,.125,.5*hypot(1,grad)+.01,j%10<2?0xffb32c:0x2b3645,Math.atan(grad))
  for(const sign of [-1,1])box(r.x+sign*4.06,heightAt(r.x,s)+.038,s,.28,.05,.515,0xffdf44,Math.atan(grad))
 }
 for(let k=0;k<12;k++){
  const x=-465+28*sin(k*.5),s=280+k*93,y=ground(x,s)
  if(!safe(w,x,s)||surface(x,s).road)continue
  solid(x,s,3.6,3.6,53,0xe7e3db,y)
  tower(x,y+26,s,3.4,58,3.4,0xebe8d8)
  box(x,y+53,s,4,4,6,0xb4b9bb)
  if(!lite){
   const rotor=new T.Group(),blade=new T.BoxGeometry(1.45,25,.47),mat=new T.MeshStandardMaterial({color:0xede9e2})
   for(let i=0;i<3;i++){
    const m=new T.Mesh(blade,mat),a=2*PI*i/3
    m.position.set(-sin(a)*13,cos(a)*13,0);m.rotation.z=a;rotor.add(m)
   }
   rotor.position.set(x,y+53,-s+3.5);layer.add(rotor);turbines.push(rotor)
  }
 }
 // Palms and scrub, with solid palm trunks
 for(let i=0;i<64;i++){
  const x=218+20*floor(i/4),s=604+floor(rand()*391)
  if(!safe(w,x,s)||surface(x,s).road||street(x+4,s)||street(x-4,s))continue
  const h=8+rand()*5
  solid(x,s,.5,.5,h,0x83684a)
  tower(x,h*.5,s,.48,h,.48,0x846248)
  for(let j=0;j<11;j++)item('palm',x,h+rand()*.45,s,1.45,3.8,4.4,j%2?0x35532c:0x727e34,.45*sin(j*2),j*.04,j*.58)
 }
 if(lite)return w
 buildLandscape(layer,w,cfg,rand,item,batches)
 return w
}
function buildLandscape(layer,w,cfg,rand,item,batches){
 const detailed=cfg.quality!=='Low'
 // Split into chunks so the renderer can cull distant terrain in chase view.
 const atlas=detail()
 const terrain=stone(new T.MeshStandardMaterial({vertexColors:true,roughness:.96}),'sand',atlas)
 const tint=new T.Color()
 for(let a=-4;a<4;a++)for(let b=-1;b<6;b++){
  const n=detailed?54:42,g=new T.PlaneGeometry(240,240,n,n)
  g.rotateX(-PI/2)
  const p=g.attributes.position,colors=[]
  for(let i=0;i<p.count;i++){
   const x=p.getX(i)+a*240+120,s=800+(b-2)*240-p.getZ(i)
   const y=ground(x,s)
   p.setXYZ(i,x,y,-s)
   tint.set(x<-120?0xe0ad70:x<35?0xe4ccb0:0xcda275).multiplyScalar(.88+rand()*.1+.076*sin(.077*x+.085*s)+.03*cos(.26*x-.09*s))
   colors.push(tint.r,tint.g,tint.b)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
  const land=new T.Mesh(g,terrain);land.receiveShadow=true;layer.add(land)
 }
 const points=[],colors=[]
 function strip(a,b,c,d,col){
  tint.set(col)
  for(const v of [a,b,c,a,c,d]){points.push(...v);colors.push(tint.r,tint.g,tint.b)}
 }
 for(let j=0;j<w.roads.length;j++){
  const {path,half,col}=w.roads[j],lift=(col==='#b5966c'?.129:.06)+j*.001
  const pt=([x,s],offset,up=0)=>{
   if(abs(path[0][0]-path.at(-1)[0])>160)s+=offset;else x+=offset
   // Keep the visual road skin within a centimetre of the solver on flat streets.
   const liftAt=city(x,s)?.006+j*.00052:lift
   return [x,ground(x,s)+liftAt+up,-s]
  }
  const crossGap=pt=>{
   const u=path[0][0]===path.at(-1)[0]?pt[1]-800:pt[0]-360
   return abs(u-80*round(u/80))
  }
  for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i]
   for(let h=0;h<8;h++){
    const u=half*(h/4-1),v=u+half/4
    strip(pt(a,u),pt(a,v),pt(b,v),pt(b,u),half===8?'#3e4042':col)
    if(half===8&&(h===0||h===7)&&min(crossGap(a),crossGap(b))>5){
     const k=h===0?-1:1
     const off=k*7.44
     strip(pt(a,off,.017),pt(a,off+.13,.017),pt(b,off+.13,.017),pt(b,off,.017),0xd8cfad)
    }
   }
   if(col==='#b5966c')continue
   const dash=half===22?.42:.087
   if(i%2)strip(pt(a,-dash,.017),pt(a,dash,.017),pt(b,dash,.017),pt(b,-dash,.017),half===22?0xffffff:0xe9bb48)
   if(half===10)for(const k of [-1,1]){
    const u=k*(half-.72),v=u+.2
    strip(pt(a,u,.02),pt(a,v,.02),pt(b,v,.02),pt(b,u,.02),0xd7d1c6)
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
 let map=null
 if(typeof document!=='undefined'){
  const image=document.createElement('canvas');image.width=image.height=256
  const c=image.getContext('2d'),pix=c.createImageData(256,256)
  for(let i=0;i<256*256;i++){const r=217+rand()*38;pix.data.set([r,r,r,255],i*4)}
  c.putImageData(pix,0,0);map=new T.CanvasTexture(image);map.wrapS=map.wrapT=T.RepeatWrapping
  const uv=[]
  for(let i=0;i<points.length;i+=3)uv.push(points[i]/5,points[i+2]/5)
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 }
 const pavement=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.81,map}))
 pavement.receiveShadow=true;layer.add(pavement);w.roadSurface=pavement
 // Irregular eroded ridges, with a second paler skyline behind the foothills.
 for(let j=0;j<2;j++){
  const slices=616,levels=14,p=[],rgb=[],indices=[]
  for(let i=0;i<=slices;i++){
   const theta=i*PI*2/slices
   const ridge=sin(theta*8)+.58*sin(theta*17+j*7)+.31*cos(theta*46)+.19*cos(theta*97)
   const peak=130+j*104+ridge*55+rand()*12
   for(let k=0;k<=levels;k++){
    const a=k/levels
    const d=1050+j*278+a*236+28*sin(theta*24+a)+16*sin(theta*45-a*3)+rand()*6
    const y=27+peak*(.22*a+.78*smooth(a*(1.24+.063*sin(theta*14))))+rand()*7
    p.push(cos(theta)*d,y, -800-sin(theta)*d)
    tint.set(j?0xb88365:k<5?0xc19068:k<9?0x9f644a:k<12?0xaf7359:0xb67d69)
    tint.multiplyScalar(.79+.28*rand()+.104*cos(theta*40))
    rgb.push(tint.r,tint.g,tint.b)
    if(i&&k){const o=i*(levels+1)+k;indices.push(o-levels-2,o-levels-1,o,o-levels-2,o,o-1)}
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.setIndex(indices);geo.computeVertexNormals()
  layer.add(new T.Mesh(geo,stone(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}),'ridge',atlas)))
 }
 for(let i=0;i<(detailed?3900:1300);i++){
  const x=rand()*1324-662,s=rand()*1530+35
  if(surface(x,s).road||city(x,s))continue
  const h=rand()*.69+.09
  item('leaf',x,ground(x,s)+h*.13,s,h*1.9,h,h*2.3,i%4===0?0x6a672d:i%3?0xb18c57:0x8b7634,0,0,rand()*PI)
 }
 const shapes={pane:new T.BoxGeometry(),palm:palm(),facade:new T.BoxGeometry(),box:new T.BoxGeometry(),tube:new T.CylinderGeometry(.45,.55,1,12),leaf:new T.IcosahedronGeometry(.59,0)}
 const obj=new T.Object3D()
 // Cull outlying facade batches as a unit when driving in the dunes or airfield.
 const groups=[]
 for(const [type,list] of batches){
  if(type!=='facade'){groups.push([type,list]);continue}
  const chunks=new Map()
  for(const item of list){
   const key=floor((item.s-550)/160)
   if(!chunks.has(key))chunks.set(key,[])
   chunks.get(key).push(item)
  }
  for(const chunk of chunks.values())groups.push([type,chunk])
 }
 for(const [type,items] of groups){
  const mesh=new T.InstancedMesh(shapes[type],new T.MeshStandardMaterial({roughness:.86}),items.length)
  if(type==='pane'){
   mesh.material.roughness=.24;mesh.material.metalness=.48;mesh.material.envMapIntensity=1.1
   mesh.material.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 glazed;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n glazed=position;')
    s.fragmentShader='varying vec3 glazed;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      float u=abs(glazed.x)>.4999?glazed.z:glazed.x;
      float blinds=.5+.5*sin(u*116.);
      float rail=smoothstep(.004,.016,abs(glazed.y-.29));
      float frame=smoothstep(.0,.034,.5-max(abs(u),abs(glazed.y)));
      outgoingLight*=mix(.45,1.35,glazed.y+.5)*(.85+.24*blinds);
      outgoingLight=mix(outgoingLight*.47+vec3(.087),outgoingLight,frame*rail);
      #include <opaque_fragment>`)
   }
  }
  if(type==='palm')mesh.material.side=T.DoubleSide
  if(type==='box'||type==='facade')stone(mesh.material,'plaster',atlas)
  for(let i=0;i<items.length;i++){
   const v=items[i]
   obj.position.set(v.x,v.y,-v.s);obj.scale.set(v.b,v.h,v.d)
   obj.rotation.set(v.rx,v.ry,v.rz,'YXZ');obj.updateMatrix()
   mesh.setMatrixAt(i,obj.matrix);mesh.setColorAt(i,tint.set(v.tint))
  }
  mesh.receiveShadow=true;mesh.castShadow=detailed&&(type==='box'||type==='palm')
  if(type==='facade'){
   mesh.computeBoundingSphere()
   const lod=new T.LOD()
   lod.position.copy(mesh.boundingSphere.center)
   mesh.position.copy(lod.position).negate()
   lod.addLevel(mesh,0);lod.addLevel(new T.Group(),cfg.quality==='Low'?245:420,.12)
   layer.add(lod)
  }else layer.add(mesh)
 }
}
function heading(p){
 front.set(0,0,-1).applyQuaternion(p.quaternion)
 return atan2(front.x,-front.z)
}
export function map(canvas,p){
 const c=canvas.getContext('2d'),scale=canvas.width/2180,x=canvas.width*.5,y=canvas.height*.5
 c.clearRect(0,0,canvas.width,canvas.height)
 c.save();c.translate(x,y);c.scale(scale,scale);c.beginPath();c.arc(0,0,1089,0,2*PI);c.clip()
 c.fillStyle='#091421df';c.fillRect(-1090,-1090,2180,2180)
 c.fillStyle='#664d35';c.fillRect(-665,-760,475,1520)
 for(const {path,half,col} of p.world.roads){
  c.strokeStyle=col==='#b5966c'?'#efbf77':'#a3c4ce'
  c.lineWidth=half*1.8;c.beginPath()
  for(const [x,s] of path)c.lineTo(x,800-s)
  c.stroke()
 }
 c.fillStyle='#7ae8ff'
 for(const r of lips)c.fillRect(r.x-25,784-r.s,50,32)
 c.fillStyle='#fffc';c.font='bold 72px sans-serif';c.textAlign='center'
 c.fillText('N',0,-915)
 c.translate(p.position.x,800+p.position.z);c.rotate(heading(p))
 c.beginPath();c.moveTo(0,-69);c.lineTo(44,48);c.lineTo(0,27);c.lineTo(-44,48);c.closePath();c.fillStyle='#ff6724';c.fill();c.lineWidth=9;c.strokeStyle='#fff';c.stroke()
 c.restore()
}
export function drawLite(c,w,p,W,H,spec,view){
 const a=heading(p)+(view===10?PI:0),ca=cos(a),sa=sin(a)
 const dist=view===1?5.2:view===8?19:view===2?12:7.7
 const lens=min(W*.64,H*.88),lift=view===8?10:view===1?1.9:view===2?4.7:3.05,base=H*.43
 const x=p.position.x,s=-p.position.z,h=p.position.y
 function project(X,S,Y){
  const d=(S-s)*ca+(X-x)*sa+dist,k=lens/max(.25,d)
  return [W*.5+((X-x)*ca-(S-s)*sa)*k,base+(h+lift-Y)*k,k,d]
 }
 const quad=(color,...pts)=>{
  c.fillStyle=color;c.beginPath()
  for(const q of pts)c.lineTo(q[0],q[1])
  c.closePath();c.fill()
 }
 c.fillStyle=x<-82?'#dfb67c':'#c4a782';c.fillRect(0,base,W,H-base)
 // A ground-aligned perspective pass supports arbitrary steering and reverse.
 const terrain=[]
 for(let j=55;j>=-5;j--){
  const d=j*5
  for(let k=-8;k<=8;k++){
   const l=k*max(2,d*.16),X=x+d*sa+l*ca,S=s+d*ca-l*sa
   const q=project(X,S,ground(X,S)),i=k+8
   if(i>0&&terrain[i]&&q[3]>.52){
    quad(j%2?'#c89c65':'#caa571',q,terrain[i],terrain[i-1],last)
   }
   if(!i)var last=q
   terrain[i-1]=last;last=q
   if(i===16)terrain[i]=q
  }
 }
 for(const {path,half,col} of w.roads){
  const vertical=abs(path[0][0]-path.at(-1)[0])<=160
  const pt=([X,S],k)=>{if(vertical)X+=k;else S+=k;return project(X,S,ground(X,S))}
  for(let i=1;i<path.length;i++){
   const q=path[i],r=path[i-1]
   if(abs(q[0]-x)>345||abs(q[1]-s)>345)continue
   const center=pt(q,0)
   if(center[3]<-13||center[3]>340)continue
   const pts=[pt(q,half),pt(q,-half),pt(r,-half),pt(r,half)]
   if(pts.every(v=>v[3]<=.1))continue
   quad(col,...pts)
   if(i%2&&col!=='#b5966c')quad(half===22?'#eff4ed':'#ffdf87',pt(q,.15),pt(q,-.15),pt(r,-.15),pt(r,.15))
  }
 }
 for(const r of lips){
  for(let i=0;i<27;i++){
   const at=(u,side)=>project(r.x+side*4.25,r.s-27+u,r.h*(u/27)**2)
   if(at(i,0)[3]>.5)quad(i%4===0?'#ffb22e':'#273043',at(i,1),at(i,-1),at(i+1,-1),at(i+1,1))
  }
 }
 const obs=[]
 for(const ob of w.obstacles){
  const q=project(ob.x,-ob.z,ob.y)
  if(q[3]<1||q[3]>430)continue
  obs.push([q,ob])
 }
 obs.sort((a,b)=>b[0][3]-a[0][3])
 for(const [[u,v,k],ob] of obs){
  const b=(ob.w*abs(ca)+ob.d*abs(sa))*k
  c.fillStyle='#'+ob.tint.toString(16).padStart(6,'0');c.fillRect(u-b/2,v-k*ob.h,b,k*ob.h)
  c.fillStyle='#12243888';c.fillRect(u-b/2,v-k*ob.h,b*.16,k*ob.h)
  if(ob.w>10)c.fillRect(u-b*.42,v-k*ob.h*.83,b*.84,k*.99)
  if(ob.h>50){
   c.strokeStyle='#fbecdc';c.lineWidth=max(.8,k*1.7);c.beginPath()
   for(let j=0;j<3;j++){const a=j*2*PI/3+performance.now()*.00068+ob.x;c.moveTo(u,v-k*52);c.lineTo(u+k*24*sin(a),v-k*(52+24*cos(a)))}
   c.stroke()
  }
 }
 const span=view===5||view===10?0:spec.width*lens/dist
 return {px:W/2,py:base+lift*lens/dist,span,angle:0,tilt:Math.atan2(2*p.quaternion.w*p.quaternion.z,1-2*p.quaternion.z**2)}
}
