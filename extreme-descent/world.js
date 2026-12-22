import {crownTexture} from './alpine.js'
import * as T from 'three'

const {sin,cos,floor,min,max,abs,PI,pow}=Math
const clamp=(x,a=0,b=1)=>max(a,min(b,x))
function sm(x){x=clamp(x);return x*x*(3-2*x)}
function hash(x,y=0){
  let n=Math.imul(x,374761393)+Math.imul(y,668265263)
  n=Math.imul(n^(n>>>13),1274126177)
  return ((n^(n>>>16))>>>0)/4294967296
}
function noise(x,y){
  const i=floor(x),j=floor(y),u=sm(x-i),v=sm(y-j)
  return ((1-u)*hash(i,j)+u*hash(i+1,j))*(1-v)+((1-u)*hash(i,j+1)+u*hash(i+1,j+1))*v
}
function ridge(x,y){
  let f=0,amp=1
  for(let a=0;a<6;a++){
    const r=1-abs(2*noise(x,y)-1)
    f+=amp*r*r
    amp*=.52
    const nx=x*1.6+y*1.25; y=y*1.6-x*1.25;x=nx
  }
  return f
}
function makeTexture(c){
  let t=new T.CanvasTexture(c)
  t.colorSpace=T.SRGBColorSpace
  t.wrapS=t.wrapT=T.RepeatWrapping
  t.anisotropy=8
  return t
}
function asphalt(i,r,step=1){
  let canvas=document.createElement('canvas');canvas.width=1024/step;canvas.height=2048/step
  const p=canvas.getContext('2d'),im=p.createImageData(canvas.width,canvas.height)
  const grain=[9,10,6,7,9,12,15][i]
  const streak=Float32Array.from({length:1024},(_,x)=>r()*2+1.4*cos(x*.041)+1.8*sin(x*.102))
  const base=[75,151,73,48,151,126,101][i],red=[0,8,0,-2,7,37,37][i],blue=[4,-6,4,8,25,-30,-31][i]
  for(let y=0,n=0;y<2048;y+=step)for(let x=0;x<1024;x+=step){
    const v=base+streak[x]+(r()+r()-1)*grain*2+3*hash(x>>3,y>>3)+2*hash(x>>1,y>>1)
    im.data[n++]=v+red;im.data[n++]=v+(i===4?15:1);im.data[n++]=v+blue;im.data[n++]=255
  }
  p.putImageData(im,0,0)
  if(step!==1)p.scale(1/step,1/step)
  for(const x of [0,1024,235,335,690,790]){
    let w=x===0||x===1024?115:44
    let g=p.createLinearGradient(x-w,0,x+w,0)
    g.addColorStop(0,'#14110e00');g.addColorStop(.5,'#14110e32');g.addColorStop(1,'#14110e00')
    p.fillStyle=g;p.fillRect(x-w,0,2*w,2048)
  }
  for(let j=0;j<22;j++){
    let x=r()*1024,y=r()*2048;p.beginPath();p.moveTo(x,y)
    let dx=10*r()-6
    for(let n=0;n<16;n++){x+=dx+(r()-.5)*14;y+=10*r();p.lineTo(x,y)}
    p.lineWidth=1+r();p.strokeStyle='#120f0a42';p.stroke()
  }
  if(i===1){
    for(let j=0;j<16;j++){
      p.fillStyle='#32343264';p.fillRect(0,j*128,1024,3)
      p.fillStyle='#f4eddb84';p.fillRect(0,j*128+3,1024,2)
    }
  }else{
    for(let j=0;j<2;j++){
      const x=200+300*j
      for(let wheel=0;wheel<2;wheel++){
        p.beginPath();p.moveTo(x+wheel*100,2100)
        p.bezierCurveTo(x+wheel*100-66,1660,x+wheel*100+140,1150,x+wheel*100+60,725)
        p.lineWidth=17;p.strokeStyle='#0d101524';p.stroke()
      }
    }
  }
  // Regional surfaces. Salt, snow drifts, dirt ruts, washed-out edges and wet patches.
  if(i===3){
    p.fillStyle='#9bcde113'
    for(let n=0;n<122;n++){
      const x=r()*1024,y=r()*2048
      p.beginPath();p.ellipse(x,y,1+r()*15,23+r()*114,r()*.12,0,PI*2);p.fill()
    }
    for(let side of [0,1]){
      p.fillStyle='#f3f3d6';p.fillRect(side?975:39,0,10,2048)
      p.fillStyle='#ebc54c'
      for(let k=0;k<4;k++)p.fillRect(507,k*512,10,250)
    }
    return makeTexture(canvas)
  }
  if(i>=4){
    for(let edge of [false,true]){
      let g=p.createLinearGradient(edge?1024:0,0,edge?746:278,0)
      const c=i===4?'#eff6ff':i===5?'#eeb56a':'#3c301b'
      g.addColorStop(0,c+'fa');g.addColorStop(.65,c+'57');g.addColorStop(1,c+'00')
      p.fillStyle=g;p.fillRect(edge?746:0,0,278,2048)
    }
    for(let lane of [216,341,662,787]){
      p.lineWidth=i===4?55:39;p.strokeStyle=i===4?'#1c243a34':'#3a241a33'
      p.beginPath();p.moveTo(lane,0)
      for(let y=0;y<=2048;y+=16)p.lineTo(lane+19*sin(y*PI/1024)+4*sin(y*PI/256),y)
      p.stroke()
    }
    if(i===5){
      p.fillStyle='#fff9d6aa'
      for(let j=0;j<4;j++)p.fillRect(506,j*512,12,242)
    }
    for(let n=0;n<(i===4?9000:22000);n++){
      const x=r()*1024,y=r()*2048,size=r()**3*(i===4?7:10)
      p.fillStyle=i===4?'#f4ffff7d':r()>.45?'#58352060':'#ecb78382'
      p.fillRect(x,y,.8+size,.36+size*.59)
    }
    return makeTexture(canvas)
  }
  // Painted road edges, centreline, expansion joints, rumble shoulders
  let stripe=['#c5291e','#e87d10','#09a6c9'][i]
  for(let k=0;k<2;k++){
    const x=k?1024-50:43
    p.fillStyle='#faf8eccc';p.fillRect(x,0,7,2048)
    for(let j=0;j<16;j++){
      p.fillStyle=j%2?'#f1f1eadd':stripe
      p.fillRect(k?989:0,j*128,35,128)
      p.fillStyle='#211f2142';p.fillRect(k?989:0,j*128,35,2)
    }
    if(i===0){
      p.fillStyle='#f3bf46df';p.fillRect(501+k*16,0,6,2048)
      p.fillStyle='#f9f9ea9f'
      for(let j=0;j<4;j++)p.fillRect(k?735:282,j*512,7,196)
    }else {
      p.fillStyle='#fffee9cc'
      for(let j=0;j<4;j++)p.fillRect(k?680:336,j*512,8,216)
    }
  }
  for(let j=0;j<26000/step;j++){p.fillStyle=j%2?'#15151522':'#cccccc17';p.fillRect(r()*1024,r()*2048,1+r()*1.8,1+r()*1.8)}
  return makeTexture(canvas)
}
// All biomes are packed into one repeating atlas to keep road submission to a
// single draw call, including when standing between two sectors.
function wildRoadTexture(rand){
  const canvas=document.createElement('canvas')
  canvas.width=2560;canvas.height=1024
  const c=canvas.getContext('2d')
  biomeOrder.forEach((id,i)=>{
    const t=asphalt(id,rand,2)
    c.drawImage(t.image,512*i,0,512,1024)
    t.dispose()
  })
  return makeTexture(canvas)
}
// Retain only the two most recent CPU bitmaps. Each world gets a fresh
// texture so disposal never invalidates the next track or another preview.
const cachedRoads=new Map()
let mineralCanvas
function surface(index){
  const existing=cachedRoads.get(index)
  if(existing){
    cachedRoads.delete(index);cachedRoads.set(index,existing)
    return makeTexture(existing)
  }
  let seed=493+index
  const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const t=index===7?wildRoadTexture(r):asphalt(index,r)
  if(cachedRoads.size>=2)cachedRoads.delete(cachedRoads.keys().next().value)
  cachedRoads.set(index,t.image)
  return t
}
const color=c=>new T.Color(c)
class Batch{
  constructor(){this.p=[];this.c=[];this.t=[];this.u=[]}
  v(x,y,z,c,u,v){
    const n=this.p.length/3
    this.p.push(x,y,z);this.c.push(c.r,c.g,c.b)
    if(u!==undefined)this.u.push(u,v)
    return n
  }
  quad(a,b,c,d){this.t.push(a,b,c,a,c,d)}
  mesh(scene,params={},shadow=false){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
    g.setAttribute('color',new T.Float32BufferAttribute(this.c,3))
    if(this.u.length)g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2))
    g.setIndex(this.t);g.computeVertexNormals()
    let m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,...params}))
    m.castShadow=shadow;m.receiveShadow=true;m.matrixAutoUpdate=false;scene.add(m);return m
  }
}
const biomeOrder=[3,5,4,6,0]
const biomeNames=['Alpine Ridge','Infinite Stairs','Mega Ramp','Konkan Ghat','Himalayan Pass','Ember Canyon','Timber Trail']
const biomes=biomeNames.map((name,index)=>({name,index,grip:[1,1,1,.86,.74,.89,.80][index]}))
const bumps=[220,1160,2140,3080,3990],lips=[625,1590,2550,3510,4470]
const section=s=>clamp(floor(s/960),0,4)
function wildHeight(s){
  // Smoothly reduce the grade into the long run-out.
  const tail=clamp(s-4550,0,228)
  const t=min(s,4550)+tail*(1-tail/456)
  const y=-.162*t+4.1*sin(t/174)+3.1*(cos(t/275)-1)
  const i=section(s),u=s-bumps[i],d=s-lips[i]
  if(u>=0&&u<=26){
    const v=u%11
    if(v<=4)return y+.135*sin(v*PI/4)**2
  }
  // Quadratic run-up, circularly eased crest and a smooth recovery.
  // The same analytic cross section is used by the tyre contacts and mesh.
  if(d>=-55&&d<63){
    const m=[.114,.109,.105,.111,.117][i]
    if(d<0)return y+m*(55+d)**2/110
    if(d<8)return y+m*(27.5+d-d*d/8)
    return y+m*(63-d)**2/110
  }
  return y
}
function wildCenter(s){
  const i=section(s),t=s-i*960
  const u=clamp((t-166)/366)
  return [8,-7,6,-9,7][i]*sin(PI*u)**2
}
export function makeWorld(scene,index=0,lite=false,quality='High',course=null){
  const low=quality==='Low',ultra=quality==='Ultra',detail=low?.65:quality==='Medium'?.84:ultra?1.2:1
  let seed=777+index+(course?course.leg*919+course.id*151:0)
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const stairs=index===1,jump=index===2
  const ghat=index===3,pass=index===4,canyon=index===5,timber=index===6
  const wild=index===7, sector=wild?s=>biomes[biomeOrder[section(s)]]:()=>biomes[index]
  const grip=sector(0).grip
  const events=wild?bumps.flatMap((s,i)=>[
    {s,kind:'bump',name:'Speed breakers'},
    {s:lips[i],kind:'jump',name:['Palm Launch','Mesa Flight','Ice Lift','Timber Gap','Summit Jump'][i]}
  ]):[]
  const width=1.28*[15,20,24,12,13.2,16.5,11.8,16][index],w=width/2,length=[3600,1850,2150,2900,3200,2650,2350,4800][index],launch=710,obstacles=[],obstacleBins=[]
  // Each landing is a horizontal tangent between opposing bends. The
  // raised treads and their collision normals share the same centreline.
  const bends=[[48,0],[218,14],[456,-14],[681,12],[902,-11],[1145,15],[1384,-13],[1642,15],[1836,0]]
  if(stairs&&!course)for(let i=0;i<bends.length-1;i++){
    const [s,x]=bends[i],right=bends[i+1][1]>x
    events.push({s:s+(i===0?76:21),kind:'turn',name:(right?'Right bend ↗':'Left bend ↖')+(i===0?' · steps ahead':i===6?' · run-out':'')})
  }
  const center=s=>{
    if(course)return course.center(s)
    if(stairs){
      for(let j=1;j<bends.length;j++){
        const [end,x]=bends[j]
        if(s<=end){
          const [start,a]=bends[j-1]
          return a+(x-a)*sm((s-start)/(end-start))
        }
      }
      return 0
    }
    if(wild)return wildCenter(s)
    if(index>2){
      // Cubic taper keeps the initial grid and the downhill braking area straight.
      const t=s-62
      const bend=ghat?24*sin(t/153)-13*sin(t/92)+29*sin(t/336):
        pass?36*sin(t/205)+14*sin(t/131)-18*sin(t/287):
        canyon?60*sin(t/430)+17*sin(t/171)+6*sin(t/101):
        19*sin(t/137)-8*sin(t/74)+20*sin(t/228)
      return sm(t/358)*sm((length+46-s)/444)*bend
    }
    if(index)return 0
    let t=clamp(s-124,0,3100)
    return sm(t/460)*(21*sin(t/199)+11*sin(t/124)+34*sin(t/371))
  }
  // Split the stair descent into flights. Across a full flight the
  // extra grade integrates back to zero, preserving the overall drop.
  const steps=t=>-.074*t-.00035*t*t+(.38+t*.0015)*sin(t*PI/74)**2-.28*sin(t*PI/37)**2
  const bypasses=stairs?[
   {start:209.2,end:306.4,side:1,name:'Service chute',tint:'#448e90',grip:1.03,resistance:.012,crown:.08},
   {start:655.6,end:781.6,side:-1,name:'Quarry gravel',tint:'#cf8955',grip:.76,resistance:.036,crown:.12},
   {start:1141.6,end:1237,side:-1,name:'Steel spillway',tint:'#688ab2',grip:.83,resistance:.009,crown:.09}
  ]:[]
  for(const b of bypasses){
   b.road=true;b.paint=color(b.tint).multiplyScalar(1.45)
   events.push({s:b.start,kind:'fork',name:(b.side<0?'↖ Left':'Right ↗')+' · '+b.name})
  }
  const branchAt=(x,s)=>{
    for(const b of bypasses)if(s>=b.start&&s<=b.end){
      const u=(x-center(s))*b.side
      if(u>2.6&&u<10.8)return b
    }
    return null
  }
  const tread={name:'Infinite Stairs',road:true,grip:1,resistance:.014}
  const shoulder={name:'Loose shoulder',road:false,grip:.53,resistance:.055}
  function branchY(b,q,s,y){
    const u=q*b.side
    const blend=sm(min(u-2.6,10.8-u)/2.34)*sm(min(s-b.start,b.end-s)/12)
    const t=(s-b.start)/(b.end-b.start)
    const top=smoothHeight(s-.97)+.03+b.crown*sin(t*PI)**2+(b.grip===.76?.014*sin(1.32*s):0)
    return y+(top-y)*blend
  }
  function smoothHeight(s){
    if(wild)return wildHeight(s)
    if(stairs){
      if(s<130)return -s*.105
      let n=clamp((s-130)/1.8,0,740)
      return -13.65+steps(n)
    }
    if(jump){
      if(s<550)return -.33*s
      if(s<=launch){const t=s-550;return -181.5-.33*t+.57/320*t*t}
      return -323.7
    }
    if(index>2){
      const approach=length-490
      const decel=clamp(s-approach,0,380)
      const u=min(s,approach)+decel*(1-decel/760)
      if(ghat)return -.148*u+3.8*sin(u/112)+4.5*(cos(u/159)-1)
      if(pass)return -.18*u-4*sin(u/121)+9*sin(u/305)
      if(canyon)return -.227*u-4.3*sin(u/94)+5.9*sin(u/116)-2.9*(1-cos(u/74))
      return -.135*u+3.5*sin(u/118)+.85*(cos(u/28)-1)+.021*sin(u/4.5)*sm((approach-u)/300)
    }
    const t=min(2950,s)
    // Analytic integral of variable grade, then ease into the braking apron
    const h=-.226*t+10*sin(t/160)-7*(1-cos(t/97))+7*sin(t/312)
    const f=clamp(s-2950,0,350)
    return h-.20*f*(1-f/700)
  }
  const height=s=>stairs&&s>=130?-13.65+steps(clamp(floor((s-130)/1.8+1e-7),0,740)):smoothHeight(s)
  const shelf=(side,s)=>side===-1?1-sm((s-435)/240)+sm((s-1510)/180)-sm((s-2080)/180):sm((s-700)/350)-sm((s-1330)/155)+sm((s-2310)/280)
  const ground=(x,s)=>{
    const q=x-center(s),d=abs(q)-w
    if(d<=0&&s>=-85&&s<=length+150){
      const b=stairs&&branchAt(x,s)
      return b?branchY(b,q,s,height(s)):height(s)
    }
    const bio=sector(s).index
    const ghat=bio===3,canyon=bio===5,pass=bio===4,timber=bio===6
    let y=smoothHeight(clamp(s,-85,length+145))
    let wall=shelf(Math.sign(q),s)
    if(bio)wall=stairs?0.1:0
    else wall*=.54*sm((s-45)/172)+.08
    const a=noise(s*.041,x*.065),b=noise(x*.23,s*.17)
    const up=sm((d-1.8)/6)*min(136,d*2.1)*(.7+.6*a+.22*b)
    const down=min(d*1.2,238)*(-1.1+.4*a+.1*b)
    const end=max(0,s-(length+150),-s-85)
    const outer=max(0,d-85,end)
    let value=y+wall*up+(1-wall)*down
    if(ghat){
      const terrace=min(183,max(0,d)*.68)
      const beds=4.2*floor(terrace/4.2)+4.2*sm((terrace%4.2)/1.9)
      const outside=sm(.42+Math.sign(q)*sin(s/280+.86))
      value=y+(1-outside)*(beds+min(d,36)*(.19*a+.12*b))*(.8+.22*sin(s*.012))-outside*beds*(.9+.17*a)
    }
    if(pass){
      const face=sm(.4+Math.sign(q)*sin(s/415-.8))
      value=y+sm(d/4)*(1.25+1.2*b)+(1-face)*min(d,118)*(.39+.76*a+.31*b)-face*min(d,190)*(.5+a*.94)
    }
    if(canyon){
      const dune=d*.17+min(d,38)*(.17*sin((x-s*.36)*.12)+.38*(a-.4))
      const escarpment=sm((d-22-34*a)/19)*(.3+.7*sm(.42+Math.sign(q)*cos(s/239)))*(39+18*sin(s/161)+6*a)
      value=y+dune+escarpment
    }
    if(timber)value=y+min(d,110)*(.24*sin(s/87+Math.sign(q)*1.74)+a*.47+.14*b-.17)
    if(outer>0){
      const dist=Math.hypot(x,end)
      // Offset ridge direction with a broad valley field to soften the grid.
      const fault=133*(noise(x*.00255,s*.00221)-.5)
      let n=ridge((x+338+fault)/482,(s-127-fault)/525)
      const peak=sm(dist/1700)
      let highland=-302+peak*(140+220*n+41*(ridge(x/183,s/182)-.8))
        - (x>0 ? 200*sm(1-abs(s-1100)/1150)*peak:0)
      if(!bio)highland=y-163+peak*(155+201*n+43*(ridge(x/217,s/259)-.8))
      if(ghat)highland=y-105+peak*(187+103*n)+86*noise(x/335,s/351)
      if(pass)highland=y-244+peak*(291+362*n)
      if(canyon)highland=y+sm(n/1.1)*153+42*sin(x/131+s/256)+peak*78
      if(timber)highland=y-125+220*noise(x/273,s/564)+peak*182
      value+=(highland-value)*sm(outer/460)
      value+=sm(end/650)*max(0,(425-.58*abs(x+270)-.44*abs(end-1660)))*(.64+n*.34)
    }
    if(wild&&s>810&&s<4000){
      const dist=abs(s-Math.round(s/960)*960)
      const edge=sm(dist/112)
      if(edge<1){
        const saddle=y+min(80,d)*(.03+.18*a)+sm(outer/390)*81
        value=saddle+(value-saddle)*edge
      }
    }
    return value
  }
  // Collision layout is common to Lite and WebGL. Lite stops here before
  // building any Three.js terrain, instanced vegetation or texture atlases.
  const gap=(s,sign)=>!index&&s>85&&((sign===1&&s%310<42)||(sign===-1&&s%460<47))
  function walkSigns(banner){
    banner(48,0);banner(length,1)
    if(jump)banner(650,3)
    if(stairs)banner(121,3)
    if(!index)banner(3240,2)
    if(wild){
      for(let k=1;k<5;k++)banner(k*960,3+k)
      for(const event of events)banner(event.s-100,event.kind==='bump'?2:3)
    }else if(!jump)for(let k=1;k<=4&&k*500<length-100;k++)banner(k*500,3+k)
  }
  for(let s=-60;s<length+100;s+=4){
    if(jump&&s>702&&s<761)continue
    const x=center(s),h=smoothHeight(s),dx=center(s+2)-center(s-2)
    for(const sign of [-1,1]){
      if(gap(s,sign))continue
      solid(x+sign*(w-.1),h-.18,s,.32+abs(dx),1.12,4.05,'guardrail')
    }
  }
  walkSigns(s=>{
    for(const sign of [-1,1])solid(center(s)+sign*(w-.1),height(s),s,.62,5.6+(w+.55)*.25,.67,'post')
  })
  obstacles.sort((a,b)=>b.z-a.z)
  const route={course,stairs,lite,quality,grip,sector,events,length,width,center,height,smoothHeight,ground,obstacles,obstacleBins,launch}
  if(stairs)Object.assign(route,{bypasses,branchAt,surface:(x,s)=>branchAt(x,s)??(abs(x-center(s))<=w?tread:shoulder)})
  if(lite)return {...route,update(){}}
  // Distant ridgelines use the same elevations as the ground queries
  const land=new Batch(),road=new Batch(),features=new Batch()
  const stones=['#827e75','#a77961','#788490','#455542','#a2b0b8','#ac5430','#736549'].map(color),snow=color(stairs?'#e7b68e':'#e7eef7'),grasses=['#808541','#b9986b','#cadde6','#799054','#f5fdff','#ecaf6d','#606639'].map(color)
  const cols=[]
  for(let x=0;x<4320;x+=(x<16?2.4:x<78?6.2:x<280?14:x<600?31:x<1800?50:97)/detail)cols.push(x)
  const rows=[]
  for(let s=-4300;s<-100;s+=s<-1700?112:47)rows.push(s)
  for(let s=-100;s<=length+150;s+=6/detail) rows.push(s)
  for(let s=length+170;s<length+4250;s+=s>length+1800?112:47)rows.push(s)
  // Stitch a fine roadside grid to more widely spaced samples in the mountains.
  // Adjacent strips reuse the same edge vertices even when resolution changes.
  const grids=[]
  for(let side of [-1,1]){
    const grid=[]
    grids.push(grid)
    for(let j=0;j<cols.length;j++){
      const d=cols[j],step=d<70?1:d<225?2:d<530?3:d<960?5:8,col=[]
      grid.push(col)
      for(let r=0;r<rows.length;r++){
        const s0=rows[r]
        if(r%step&&s0>-80&&s0<length+135)continue
        const bio=sector(s0).index,rock=stones[bio],grass=grasses[bio]
        const ghat=bio===3,canyon=bio===5,pass=bio===4,timber=bio===6
        const s=s0+(rand()-.5)*min(4,d*.05)
        const x=center(s)+side*(w+d),base=smoothHeight(clamp(s,-85,length))
        const y=j===0&&s>=-90&&s<=length+150?height(s)-.06:ground(x,s)
        let high=y-base
        let cap=sm((high-(300-min(178,max(0,-base)*.4))+120*noise(x*.01,s*.01)+50*rand())/75)
        let tint=rock.clone().lerp(grass,sm(.89-high*.015-.6*noise(s*.017,x*.018)+.39*rand())).lerp(snow,cap)
        if(ghat)tint=grass.clone().lerp(color('#234a34'),.18+.64*noise(x*.016,s*.035)).multiplyScalar(.74+.39*noise(x*.18,s*.11))
        if(pass)tint=snow.clone().lerp(rock,clamp((noise(x*.033,s*.016)-.49)*2)).multiplyScalar(.86+.18*rand())
        if(canyon)tint=rock.clone().lerp(grass,.74*sm((48-high)/47)+.14*rand()).multiplyScalar(.92+.18*sin(y*.87)+.13*cos(y*.65))
        if(timber)tint=grass.clone().lerp(rock,noise(s*.025,x*.05))
        if(stairs)tint.multiplyScalar(.94+.17*sin(y*.47)+.06*sin(y*1.3))
        tint.multiplyScalar((.82+.21*rand())*(.69+.45*noise(x*.009,s*.008)))
        if(j<2)tint.lerp(rock,.55)
        if(jump){
          const drift=noise(x*.012,s*.018)*.62+noise(s*.076,x*.056)*.24+noise(x*.002,s*.003)*.14
          tint=color('#404f63').lerp(color('#b8d0e5'),sm((drift-.20)*2.8)).lerp(snow,sm((drift-.32)*4.2))
        }
        if(ghat&&d>5)tint.multiplyScalar(.86+.32*noise(x*.015,s*.011))
        if(wild&&s>810&&s<4000){
          const boundary=abs(s-Math.round(s/960)*960)
          if(boundary<85)tint.lerp(color('#877b64'),1-sm(boundary/85))
        }
        col.push({id:land.v(x,y,-s,tint,(x*.79+(ghat?side:1)*y*.65)/34,(s+y*.17)/28),s:s0,y})
      }
      if(!j)continue
      const left=grid[j-1]
      let a=0,b=0
      while(a<left.length-1||b<col.length-1){
        const A=left[a].id,B=col[b].id
        const C=b===col.length-1||(a<left.length-1&&left[a+1].s<col[b+1].s)?left[++a].id:col[++b].id
        if(side>0)land.t.push(A,B,C)
        else land.t.push(B,A,C)
      }
    }
  }
  for(let i=1;i<rows.length;i++){
    const l=grids[0][0],r=grids[1][0]
    if(rows[i]<-84||rows[i]>=length+150)land.quad(l[i-1].id,r[i-1].id,r[i].id,l[i].id)
  }
  function support(x,s){
    const d=abs(x-center(s))-w,grid=grids[+(x>center(s))]
    let j=1
    while(j<cols.length-1&&cols[j]<d)j++
    const l=grid[j-1],r=grid[j]
    const find=col=>{
      let a=0,b=col.length-1
      while(b>a+1){
        const mid=(a+b)>>1
        if(col[mid].s>s)b=mid
        else a=mid
      }
      return [col[a],col[b]]
    }
    const [a,b]=find(l),[c,e]=find(r)
    const u=clamp((d-cols[j-1])/(cols[j]-cols[j-1]))
    return (1-u)*(a.y+(b.y-a.y)*clamp((s-a.s)/(b.s-a.s)))+u*(c.y+(e.y-c.y)*clamp((s-c.s)/(e.s-c.s)))
  }
  if(!mineralCanvas){
    let canvas=document.createElement('canvas');canvas.width=canvas.height=512
    let p=canvas.getContext('2d'),raw=p.createImageData(512,512)
    for(let j=0;j<512;j++)for(let i=0;i<512;i++){
      let n=(i+j*512)*4
      let value=119+72*ridge(i/60,j/36)+77*hash(i,j)-32*noise(i/12,j/12)
      raw.data[n]=value;raw.data[n+1]=value;raw.data[n+2]=value;raw.data[n+3]=255
    }
    p.putImageData(raw,0,0)
    mineralCanvas=canvas
  }
  const mineral=makeTexture(mineralCanvas)
  mineral.anisotropy=4
  const terrain=land.mesh(scene,{side:T.FrontSide,map:mineral})
  // Blend a second, rotated scale of mineral grain over the ground.
  if(!low){
    terrain.material.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        vec2 strataUV=mat2(.74,.67,-.67,.74)*vMapUv;
        float weathering=texture2D(map,strataUV*.177).g;
        float contact=texture2D(map,strataUV*5.65).g;
        float bank=texture2D(map,vMapUv*vec2(.44,1.8)).r;
        float stratum=texture2D(map,strataUV*vec2(.53,7.4)).g;
        float upness=abs(inverseTransformDirection(normalize(vNormal),viewMatrix).y);
        float exposed=smoothstep(.45,.91,1.-upness+.54*bank+.32*stratum);
        diffuseColor.rgb*=mix(.71,1.36,weathering)*mix(.74,1.34,contact);
        ${jump||pass?`
          // Smooth snow fields mask rock grain on horizontal shelves.
          vec3 ice=vColor.rgb*vec3(.69,.81,.97)*(.90+.17*weathering+.08*bank);
          ice*=.78+.22*smoothstep(.31,.94,upness);
          vec3 stone=vec3(.092,.125,.173)*(.24+stratum*1.38+contact*.45);
          float vein=texture2D(map,vMapUv*vec2(.18,.69)).g;
          float slab=smoothstep(.62,.86,(1.-upness)*.48+vein*.56+stratum*.24+bank*.27);
          diffuseColor.rgb=mix(ice,stone,smoothstep(.23,.89,max(slab*.74,exposed*.87)));
        `:`
          diffuseColor.rgb*=mix(vec3(.69,.74,.82),vec3(1.23,1.17,.99),bank);
          diffuseColor.rgb*=1.-exposed*(.61-.55*stratum);
        `}
      `)
    }
    terrain.material.customProgramCacheKey=()=>'v6ground'+(jump||pass)
  }
  let prev
  const lanes=stairs?[-w,-11.2,-10.8,-10,-9.1,-8.55,-6.7,-4.8,-4.3,-3.5,-2.6,0,2.6,3.5,4.3,4.8,6.7,8.55,9.1,10,10.8,11.2,w]:[-w,-w*.86,-w*.51,0,w*.51,w*.86,w]
  function slice(s,y=height(s),u=s,slot=0){
    const row=[]
    for(let x of lanes){
      // Broad changes in chip colour, exposed aggregate at the verge
      // and mottled tree shade break the short repeat of the asphalt.
      const bio=sector(s).index,edge=abs(x/w)
      const ambient=.84+.18*noise(s*.029,x*.085)+.08*noise(s*.17,x*.25)
      const canopy=bio===3||bio===6
      const wash=.96+.1*noise(s*.007,7.43)
      const v=wash*ambient*(1-edge**8*.39)*(canopy?1-(edge*.39+.08)*sm((noise(x*.18,s*.106)-.32)*2.2):1)
      const b=stairs&&branchAt(center(s)+x,s)
      const tint=new T.Color(v,v,v)
      if(b)tint.multiply(b.paint)
      row.push(road.v(center(s)+x,b?branchY(b,x,s,y):y,-s,tint,wild?(slot+.5+x/width*.994)/5:x/width+.5,u/(stairs?28.8:32)))
    }
    if(prev)for(let j=1;j<row.length;j++)road.quad(prev[j-1],prev[j],row[j],row[j-1])
    prev=row
  }
  if(wild){
    for(let i=0;i<5;i++){
      prev=null
      const start=i===0?-96:i*960,end=i===4?length+148:(i+1)*960
      for(let s=start;s<=end;){
        slice(s,height(s),s,i)
        const u=s-bumps[i],d=s-lips[i]
        if(s===end)break
        s=min(end,s+(u>=0&&u<26?.25:d>=-56&&d<64?.5:2))
      }
    }
  }else for(let s=-96;s<=(stairs?130:length+148);s+=2){
    slice(s)
    if(jump&&s===launch)slice(s,-323.7)
  }
  if(stairs){
    for(let n=1;n<=740;n++){
      let s=130+n*1.8
      slice(s,-13.65+steps(n-1),s-130)
      slice(s,-13.65+steps(n),s-130)
    }
    for(let s=1464;s<length+148;s+=2)slice(s)
  }
  const roadSurface=road.mesh(scene,{map:surface(index)})
  if(stairs){
    // On the downhill approach, the riser itself is occluded by the tread.
    // Paint the lip of each tenth step, including alternating shoulder bars.
    const edges=new Batch(),amber=color('#ffb521'),whiteEdge=color('#f9efd1')
    for(let j=0;j<740;j++){
      const end=130+(j+1)*1.8,y=height(end-.03)+.012
      function paint(a,b,d,col){
        const x=center(end-.5*d);a+=x;b+=x
        edges.quad(edges.v(a,y,d-end,col),edges.v(b,y,d-end,col),edges.v(b,y,.018-end,col),edges.v(a,y,.018-end,col))
      }
      if(j%10===0)paint(-w*.89,w*.89,.19,amber)
      else for(let side of [-1,1])paint(side*w*.74,side*w*.9,.21,j%2?amber:whiteEdge)
    }
    // Inlaid reflective studs and chevrons mark the decision points.
    for(const b of bypasses){
      const point=(q,s,c)=>{
        const x=center(s)+b.side*q
        return edges.v(x,ground(x,s)+.039,-s,c)
      }
      for(let s=b.start+1.8;s<b.end-.5;s+=1.8){
        const col=(Math.round((s-b.start)/1.8)%4)<2?whiteEdge:amber
        for(const q of [4.6,8.45])edges.quad(point(q,s+.06,col),point(q+.145,s+.06,col),point(q+.145,s+.64,col),point(q,s+.64,col))
      }
      for(let i=0;i<4;i++){
        const s=b.start-7.2-i*5.4+.11,q=5.9-i*.86
        for(const k of [-1,1])edges.quad(point(q+k*1.4,s,whiteEdge),point(q+k*1.4,s+.55,whiteEdge),point(q+.35,s+1.56,whiteEdge),point(q+.35,s+1.02,whiteEdge))
      }
    }
    edges.mesh(scene)
  }
  if(wild){
    const marks=new Batch(),amber=color('#ffc21b'),coal=color('#252423'),lime=color('#f2fcba'),aqua=color('#28ebcc')
    function patch(s0,s1,l0,r0,l1,r1,c){
      const point=(s,x)=>marks.v(center(s)+x,height(s)+.026,-s,c)
      marks.quad(point(s0,l0),point(s0,r0),point(s1,r1),point(s1,l1))
    }
    for(let i=0;i<5;i++){
      for(let row of [0,11,22]){
        for(let j=0;j<16;j++){
          let s=bumps[i]+row+j*.25
          for(let k=-10;k<10;k++)patch(s,s+.25,k*w/10,(k+1)*w/10,k*w/10,(k+1)*w/10,((k+floor(j/4))&1)?amber:coal)
        }
      }
      for(let x of [bumps[i],lips[i]]){
        for(let t of [65,49,37,29,24])patch(x-t,x-t+.39,-w+.56,w-.56,-w+.56,w-.56,x===lips[i]?aqua:amber)
      }
      const y=lips[i]
      for(let d of [48,38,28,18,8]){
        for(let k=0;k<6;k++){
          let s=y-d+k*.5,r=6-k*.85
          for(let sign of [1,-1])patch(s,s+.5,sign*(r-.9),sign*(r+.9),sign*(r-1.75),sign*(r+.05),aqua)
        }
      }
      for(let k=-1;k<=1;k++)patch(y+k*.5,y+k*.5+.5,-w,w,-w,w,k?lime:coal)
    }
    const strip=marks.mesh(scene)
    strip.material.polygonOffset=true;strip.material.polygonOffsetFactor=-1;strip.material.polygonOffsetUnits=-2
  }
  const steel=color('#a6adb0'),post=color('#606164'),dark=color('#181c22'),white=color('#fafafa'),accent=color(['#f4461e','#ffc11d','#00ceeb','#41d674','#4fadfc','#ff8f36','#e3ac55','#ff6922'][index])
  const groups=new Map()
  const obj=new T.Object3D()
  const put=(shape,x,y,z,a,b,c,paint,rx=0,ry=0,rz=0)=>{
    if(!groups.has(shape))groups.set(shape,[])
    obj.position.set(x,y,z);obj.scale.set(a,b,c);obj.rotation.set(rx,ry,rz,'YXZ');obj.updateMatrix()
    groups.get(shape).push({mat:obj.matrix.clone(),paint})
  }
  function solid(x,y,s,w,h,d,kind){
    const item={x,y,z:-s,w,h,d,kind}
    obstacles.push(item)
    for(let b=floor((s-d/2-6)/10);b<=floor((s+d/2+6)/10);b++){
      if(!obstacleBins[b])obstacleBins[b]=[]
      obstacleBins[b].push(item)
    }
  }
  // Retaining walls keep the shoulders sealed where a steep pitch changes
  const walls=new Batch(),concrete=color('#787879')
  for(let side of [-1,1]){
    let last
    function wallRow(s,y){
      let x=center(s)+side*(w-.03)
      let row=[walls.v(x,y-.015,-s,concrete),walls.v(x,y-5,-s,dark)]
      if(last)walls.quad(last[0],last[1],row[1],row[0])
      last=row
    }
    for(let s=-60;s<=length+90;s+=2){
      wallRow(s,height(s))
    }
  }
  walls.mesh(scene)
  // Scenic architecture uses the same batched steel and timber box instances as
  // the guardrails. Long diagonals are specified by their two end points.
  const axis=new T.Vector3(0,1,0),dir=new T.Vector3(),vermilion=color('#b63522')
  function beam(x,y,s,X,Y,S,r,paint){
    dir.set(X-x,Y-y,s-S)
    const len=dir.length()
    obj.position.set((x+X)/2,(y+Y)/2,-(s+S)/2)
    obj.quaternion.setFromUnitVectors(axis,dir.normalize())
    obj.scale.set(r,len,r);obj.updateMatrix()
    if(!groups.has('rail'))groups.set('rail',[])
    groups.get('rail').push({mat:obj.matrix.clone(),paint})
  }
  // Cable-stayed viaduct above the Alpine valley. The wires and pylons sit
  // outside the full-width road and the deck follows its bank-free centre.
  function viaduct(start){
    for(const s of [start,start+132]){
      const x=center(s),y=height(s)
      for(let sign of [-1,1]){
        const X=x+sign*(w+2.25)
        put('rail',X,y-8,-s,2.68,88,3.58,vermilion)
        put('rail',X,y+36.2,-s,2.74,.42,3.6,white)
        for(let k=1;k<=7;k++)for(const side of [-1,1]){
          let end=s+k*9*side
          beam(X,y+35-k*.96,s,center(end)+sign*(w+1.34),height(end)+.31,end,.18,steel)
        }
        for(let a of [12,23,31])put('rail',X,y+a,-s,2.72,.4,3.71,post)
      }
      for(let a of [21,31])put('rail',x,y+a,-s,width+4.5,1.86,2.4,vermilion)
      for(let sign of [-1,1])beam(x-sign*(w+1),y+21,s,x+sign*(w+1),y+31,s,.6,vermilion)
    }
  }
  if(!index){viaduct(157);viaduct(584)}
  // Kinetic landmarks use a single vertex-colour mesh per moving object.
  // Their transforms follow the same clock as debris when scrubbing replay.
  const motion=[]
  function model(){
    const batch=new Batch()
    function box(x,y,z,w,h,d,paint){
      const idx=[]
      for(let j=0;j<8;j++)idx.push(batch.v(x+(j&1?.5:-.5)*w,y+(j&2?.5:-.5)*h,z+(j&4?.5:-.5)*d,paint))
      for(const [a,b,c,d] of [[0,2,3,1],[4,5,7,6],[0,4,6,2],[1,3,7,5],[0,1,5,4],[2,6,7,3]])batch.quad(idx[a],idx[b],idx[c],idx[d])
    }
    return {box,bake:()=>{const m=batch.mesh(scene,{},true);m.matrixAutoUpdate=true;return m}}
  }
  function crossing(s,phase){
    const x=center(s),y=height(s)+10.4
    const blue=color('#1b4b70'),ivory=color('#ece3cc'),pane=color('#172732')
    for(let sign of [-1,1]){
      const extent=sign>0?730:127
      for(let r=w+4;r<extent;r+=29){
        const X=x+sign*r
        put('rail',X,y-41,-s,2.2,79,4.3,concrete)
        put('rail',X,y-2.5,-s,4.5,1.2,6.25,steel)
        for(const k of [-1,1])beam(X,y-7,s,X+k*4.9,y-1.3,s,1.16,concrete)
      }
      const X=x+sign*extent*.5
      put('rail',X,y-1,-s,extent,1.36,5.6,post)
      put('rail',X,y-.22,-s,extent,.28,5.82,concrete)
      for(const k of [-1,1]){
        put('rail',X,y-.78,-s+k*2.8,extent,.31,.16,vermilion)
        put('rail',X,y-.02,-s+k*.82,extent,.18,.15,dark)
      }
    }
    const train=model()
    for(let i=0;i<6;i++){
      const t=-i*18.6,body=i===0?vermilion:blue
      train.box(t,2.24,0,18,3.1,3.25,body)
      train.box(t,3.87,0,17.86,.27,3.19,steel)
      train.box(t,2.27,0,18.02,1.47,3.29,ivory)
      train.box(t,.62,0,18.6,.31,2.84,dark)
      for(let k of [-1,1])train.box(t+k*5.43,.43,0,3.8,.69,2.75,dark)
      for(let j=0;j<10;j++){
        if(!i&&j>0&&j<9)train.box(t-7.59+j*1.69,2.18,0,1.42,1.6,3.37,post)
        else train.box(t-7.59+j*1.69,2.39,0,1.29,.96,3.37,pane)
      }
      train.box(t+9.17,1.87,0,.35,2.49,2.57,dark)
    }
    const m=train.bake()
    motion.push((u,t)=>{
      m.visible=abs(s-u)<415
      if(m.visible)m.position.set(x-111+((t+phase)*16.4)%561,y,-s)
    })
  }
  if(ghat||wild)crossing(134,1)
  if(ghat){crossing(753,14);crossing(2037,8)}
  // Cableway over the glacier and over the high pass.
  function gondolas(s,phase){
    const x=center(s),y=height(s)+22,orange=color('#e2591a'),glass=color('#1e303c')
    const Y=t=>y+13*t+9*t*t
    for(let side of [-1,1]){
      for(let end of [-1,1])beam(x+side*78+end*2.8,y-151,s,x+side*78,Y(side),s,1.3,steel)
      put('rail',x+side*78,Y(side),-s,1.1,1,9,post)
      for(let i=-10;i<10;i++)beam(x+i*7.8,Y(i/10),s+side*3.1,x+(i+1)*7.8,Y((i+1)/10),s+side*3.1,.19,dark)
      const car=model()
      car.box(0,-1.45,0,.18,2.9,.18,steel)
      car.box(0,-2.65,0,4.4,.56,3.3,orange)
      car.box(0,-3.89,0,4.19,2.1,3.08,glass)
      car.box(0,-5.16,0,4.36,.93,3.2,orange)
      for(let j=-1;j<=1;j++)car.box(j*1.98,-3.8,0,.17,2.18,3.16,steel)
      const m=car.bake()
      motion.push((u,t)=>{
        m.visible=abs(s-u)<410
        const a=side*Math.sin((t+phase)*.16)
        if(m.visible)m.position.set(x+a*76,Y(a*76/78),-s-side*3.1)
      })
    }
  }
  if(jump){gondolas(116,0);gondolas(511,12);gondolas(1787,7)}
  if(pass||wild)gondolas(wild?2180:154,8)
  if(jump){
    // Arched launch gantries, trussed and colour-coded for the three
    // approach zones. Sharp transitions preserve a clear view over the lip.
    for(const s of [161,255,372,469,538,580,613]){
      const col=s<390?steel:s<540?accent:vermilion
      const p=(a,d)=>[cos(a)*(w+1.1),height(s)+4.6+sin(a)*9.6,s+d]
      for(const side of [-1,1])put('rail',center(s)+side*(w+1.1),height(s)-1.2,-s,1.15,12,2.8,col)
      for(let n=0;n<18;n++){
        const a=n*PI/18,b=(n+1)*PI/18
        for(const d of [-1.22,1.22])beam(...p(a,d),...p(b,d),.66,col)
        beam(...p(a,-1.22),...p(b,1.22),.25,post)
        if(n%2===0)beam(...p(a,-1.22),...p(a,1.22),.36,white)
      }
    }
    for(let s=465;s<699;s+=12){
      for(const k of [-1,1]){
        const a=s<575?accent:s<665?white:vermilion
        beam(k*(w-1.74),height(s)+.033,s,k*(w-4),height(s+3.1)+.033,s+3.1,.18,a)
      }
    }
  }
  if(wild)viaduct(4128)
  // A progression of striped depth gauges marks the growing concrete steps.
  if(stairs){
    for(let j=0;j<=12;j++){
      const s=130+j*108,y=height(s)
      for(const side of [-1,1]){
        const x=center(s)+side*(w+.86)
        put('rail',x,y-3,-s,.98,15+j*.68,1.1,post)
        for(let n=0;n<4+j;n++)put('rail',x,y+.5+n*.45,-s+.57,.86,.42,.08,n%2?dark:accent)
        put('rail',x,y+4.58+j*.34,-s,1.07,.32,1.22,white)
      }
    }
  }
  // Runway approach lights and a wind direction sock beside the glacier.
  if(jump){
    for(let s=10;s<705;s+=10)for(const k of [-1,1]){
      put('rail',k*(w-.28),height(s)+.92,-s,.26,.26,.41,s>640?vermilion:accent)
      if(s%100===0){
        const x=k*(w+1.3),y=height(s)
        put('rail',x,y+1.8,-s,.11,10,.11,steel)
        for(let j=0;j<6;j++)put('rail',x+k*(.25+j*.46),y+6.5-j*.086,-s,.5,.75-.09*j,.65-.06*j,j%2?white:vermilion,0,0,-.16*k)
      }
    }
  }
  const cedar=color('#583823'),roof=color('#913923'),window=color('#19323b')
  // Roofed shelters and timber yards sit beyond the outside edge of the verge.
  function cottage(s,sign,logging){
    const x=center(s)+sign*(w+7.4),y=height(s)+.41
    const base=logging?cedar:color('#e3cf9c')
    put('rail',x,y+1.42,-s,8.4,3.32,6.5,base)
    put('rail',x,y-2.3,-s,8.48,4.28,6.56,concrete)
    for(let k of [-1,1]){
      put('rail',x+2.26*k,y+3.91,-s,5.02,.24,7.79,logging?post:roof,0,0,-k*.366)
      put('rail',x+2.5*k,y+1.87,-s+3.29,1.75,1.26,.11,window)
      put('rail',x+2.5*k,y+1.87,-s+3.4,.08,1.32,.1,base)
      put('rail',x+4.22*k,y+1.78,-s,.11,1.33,3.48,window)
      put('rail',x+4.29*k,y+1.78,-s,.12,1.42,.09,base)
    }
    for(let n=0;n<5;n++)put('rail',x,y+3.19+.29*n,-s,7.6-n*1.5,.31,6.47,base)
    put('rail',x,y+1.15,-s+3.29,1.26,2.32,.08,cedar)
    if(logging)put('rail',x+2.58,y+4.4,-s+1,.54,2.57,.62,dark)
  }
  if(ghat||wild){
    for(let s=93;s<(wild?930:length);s+=341){
      const k=sin(s/280+.86)>0?1:-1
      cottage(s,k,false)
      for(let t=s-62;t<s+94;t+=28){
        const x=center(t)+k*(w+1.28),y=height(t)
        put('rail',x,y+2.3,-t,.21,11,.21,concrete)
        put('rail',x,y+7.63,-t,2.8,.13,.18,dark)
        if(t>s-62)for(let side of [-1,1]){
          const u=center(t-28)+k*(w+1.28)+side
          beam(u,height(t-28)+7.72,t-28,x+side,y+7.72,t,.047,dark)
        }
      }
    }
  }
  if(timber||wild){
    for(let s=wild?2970:118;s<(wild?3795:length);s+=305)cottage(s,-1,true)
  }
  // Stepped mountain cairns mark safe stopping areas on the pass.
  if(pass||wild){
    const brass=color('#dc9f39')
    for(let s=wild?2010:78;s<(wild?2850:length);s+=214){
      const x=center(s)+(sin(s/415-.8)>.0?1:-1)*(w+3.52),y=height(s)
      put('rail',x,y-2,-s,3.96,6,3.96,concrete)
      for(let j=0;j<10;j++){
        const a=[3.82,3.36,3,2.64,2.64,3.1,2.44,1.7,1,.61][j]
        put('rail',x,y+1.19+j*.4,-s,a,.4,a,j===5?vermilion:j>7?brass:white)
      }
      put('rail',x,y+5.37,-s,.15,1.1,.15,brass)
    }
  }
  // Lattice wind pumps rise out of the sand beside the long canyon bends.
  if(canyon||wild){
    for(let s=wild?1010:65;s<(wild?1870:length);s+=276){
      const x=center(s)+(s%552>276?1:-1)*(w+11),y=height(s)+13
      for(let k of [-1,1]){
        beam(x+3*k,y-18,s,x+.45*k,y,s,.31,cedar)
        for(let j=0;j<4;j++)beam(x+k*(.44+j*.45),y-3.16*j,s,x-k*(.89+j*.45),y-3.16*(j+1),s,.17,cedar)
      }
      for(let k=0;k<14;k++){
        const a=k*PI/7
        put('rail',x+sin(a)*2.58,y+cos(a)*2.58,-s+.43,.78,2.55,.105,k%2?steel:color('#c07c50'),0,.22,-a)
        beam(x,y,s-.29,x+sin(a)*1.62,y+cos(a)*1.62,s-.29,.105,post)
      }
    }
  }
  // The steel guardrail is represented by overlapping short boxes on bends
  for(let s=-60;s<length+100;s+=4){
    if(jump&&s>702&&s<761)continue
    const bio=sector(s).index
    const ghat=bio===3,canyon=bio===5,pass=bio===4,timber=bio===6
    if((bio===0||ghat||jump)&&s%16===0&&s<length-4)put('rail',center(s),height(s)+.009,-s,.093,.022,.152,white,Math.atan((height(s+.5)-height(s-.5))))
    let h=smoothHeight(s),x=center(s)
    let dx=center(s+2)-center(s-2),dy=smoothHeight(s+2)-smoothHeight(s-2)
    let len=Math.hypot(4,dx,dy),rx=Math.asin(dy/len),ry=-Math.atan2(dx,4)
    for(let sign of [-1,1]){
      if(gap(s,sign))continue
      let xp=x+sign*(w-.1)
      if(ghat){
        put('rail',xp,h+.3,-s,.38,.82,len+.01,(s/4)%2?dark:color('#f6bf2d'),rx,ry)
        put('rail',xp,h+.713,-s,.43,.058,len+.021,concrete,rx,ry)
      }else if(timber){
        put('trunk',xp,h+.32,-s,.22,1.32,.17,color('#4b2d1e'))
        for(let lift of [.32,.72])put('rail',xp-sign*.14,h+lift,-s,.105,.18,len+.02,color('#77543a'),rx,ry)
      }else if(canyon){
        put('rail',xp,h+.24,-s,.48,.83,len+.025,color('#be8154'),rx,ry)
        put('rail',xp,h+.68,-s,.38,.09,len+.025,color('#f8cd94'),rx,ry)
      }else{
      put('rail',xp,h+.32,-s,.16,1.2,.14,post)
      put('rail',xp-sign*.115,h+.63,-s,.105,.32,len+.025,steel,rx,ry)
      put('rail',xp-sign*.157,h+.648,-s,.034,.062,len+.025,post,rx,ry)
      put('rail',xp-sign*.172,h+.751,-s,.04,.037,len+.025,white,rx,ry)
      }
      if(pass&&s%20===0){
        put('rail',xp,h+1.37,-s,.095,1.45,.095,white)
        put('rail',xp,h+2.20,-s,.115,.41,.115,color('#ee3423'))
      }
      if(s%12===0&&(!index||index===1||index===2||pass)){
        put('rail',xp,h+.984,-s,.13,.16,.14,dark)
        put('rail',xp,h+.99,-s+.074,.092,.091,.031,sign>0?accent:white)
      }
      if((stairs||abs(dx)>.36)&&s%16===0) {
        const curve=center(s+15)-2*x+center(s-15)
        if(sign*curve<0){
          put('rail',xp,h+1.47,-s,.1,1.32,.12,post)
          put('rail',xp,h+2.24,-s,1.18,1.42,.08,dark)
          for(const k of [-1,1])put('rail',xp,h+2.24+k*.27,-s+.043,.38,.82,.03,color('#ffc339'),0,0,-sign*k*.73)
        }
      }
    }
  }
  // Course signs share a small texture atlas
  let atlas=document.createElement('canvas');atlas.width=1024;atlas.height=1024
  let ctx=atlas.getContext('2d'),labels=[
    ['DEATH DESCENT','INFINITE STAIRS','MEGA RAMP','KONKAN GHAT','HIMALAYAN PASS','EMBER CANYON','TIMBER TRAIL','WILD RUN'][index], 'FINISH','BRAKE',
    ['DESCENT','STEPS','TAKE OFF','SLOW','ICE','DUNES','GRAVEL','JUMP'][index], '500 M', '1000 M', '1500 M', '2000 M'
  ]
  const ink=['#ff5428','#f8ba29','#27cee6','#41d674','#4fadfc','#ff8f36','#e3ac55','#ff6922'][index]
  if(wild){
    labels=['KONKAN GHAT','FINISH','3 BUMPS    100 M','JUMP    100 M','EMBER CANYON','HIMALAYAN PASS','TIMBER TRAIL','ALPINE RIDGE']
  }
  if(course)labels[0]=course.name.toUpperCase()
  labels.forEach((str,k)=>{
    ctx.fillStyle='#12171a';ctx.fillRect(0,k*128,1024,128)
    ctx.fillStyle=wild&&k===2?'#ffbe22':wild&&k===3?'#13ecce':ink
    for(let d=0;d<4;d++)for(let side of [1,-1]){
      const p=side===1?10+d*43:1014-d*43,t=k*128
      ctx.beginPath();ctx.moveTo(p,t+10);ctx.lineTo(p+side*24,t+10);ctx.lineTo(p+side*56,t+64)
      ctx.lineTo(p+side*24,t+118);ctx.lineTo(p,t+118);ctx.lineTo(p+side*32,t+64);ctx.fill()
    }
    ctx.textAlign='center';ctx.fillStyle='#f9f8f5';ctx.font='italic 900 88px sans-serif'
    ctx.fillText(str,512,k*128+96,606)
  })
  function banner(s,k){
    const x=center(s),y=height(s),hw=w+.55,b=5.6,t=b+hw*.25
    const paint=wild?color(['#3ecd79','#ff843e','#54b9ff','#d59845','#ff541b'][section(s)]):accent
    for(const side of [-1,1]){
      const p=x+side*(w-.1)
      put('rail',p,y+t*.5,-s,.62,t,.67,dark)
      put('rail',p,y+2.9,-s+.36,.46,4.8,.094,paint)
    }
    put('rail',x,y+(t+b)/2,-s,width+1.2,t-b+.07,.7,dark)
    const vs=1-k*.125
    features.quad(features.v(x-hw,y+b,-s+.36,white,0,vs-.1249),features.v(x+hw,y+b,-s+.36,white,1,vs-.1249),features.v(x+hw,y+t,-s+.36,white,1,vs-.0001),features.v(x-hw,y+t,-s+.36,white,0,vs-.0001))
  }
  walkSigns(banner)
  features.mesh(scene,{map:makeTexture(atlas)},true)
  // Distance beacons mark the landing zone
  if(jump){
    for(let n=1;n<=13;n++){
      const s=launch+n*100
      for(let k of [-1,1]){
        put('rail',k*(w-.37),height(s)+2.8,-s,.26,5.6,.24,n%5===0?white:accent)
        put('rail',k*w*.45,height(s)+.014,-s,w*.9,.03,.43,n%5===0?white:accent)
      }
    }
  }
  for(let s of [length]){
    for(let row=0;row<4;row++)for(let col=0;col<30;col++)put('rail',center(s)-w+(col+.5)*width/30,height(s)+.018,-s+row*width/30,width/30,.03,width/30,(row+col)%2===0?dark:white)
  }
  // Forest clusters and talus. Use a shared eccentric conifer mesh for near trees.
  function pine(){
    let tree=new Batch()
    const tint=color('#ffffff')
    for(let i=0;i<3;i++){
      const x=cos(PI*i/3)*.28,z=sin(PI*i/3)*.28
      tree.quad(tree.v(-x,0,-z,tint,0,0),tree.v(x,0,z,tint,1,0),tree.v(x,1,z,tint,1,1),tree.v(-x,1,-z,tint,0,1))
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(tree.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(tree.u,2));g.setIndex(tree.t);g.computeVertexNormals()
    return g
  }
  // Branches and individually lit clumps are generated once, then
  // instanced as crossed foliage cards with an opaque cutout pass.
  function shrubMap(grass){
    const c=document.createElement('canvas');c.width=c.height=384
    const p=c.getContext('2d')
    const ink=k=>'rgb('+k+','+k+','+k+')'
    if(grass){
      for(let j=0;j<370;j++){
        const x=rand()*244+70,y=rand()*222+26,dx=115*(rand()-.5)
        p.fillStyle=ink(floor(70+rand()*150+(246-y)*.14));p.beginPath();p.moveTo(192+(x-192)*.69-2,384)
        p.quadraticCurveTo(x-4,210+y*.36,x+dx,y)
        p.quadraticCurveTo(x+6,202+y*.36,192+(x-192)*.69+2,384);p.fill()
      }
    }else{
      p.lineWidth=9;p.strokeStyle='#514637'
      for(let j=0;j<20;j++){
        const x=55+rand()*270,y=68+rand()*132
        p.beginPath();p.moveTo(192,380);p.quadraticCurveTo(190,250,x,y);p.stroke()
      }
      for(let j=0;j<128;j++){
        const ang=rand()*PI*2,r=Math.sqrt(rand()),x=192+cos(ang)*r*141,y=160+sin(ang)*r*108
        const grey=floor(68+rand()*91+(240-y)*.28)
        for(let k=0;k<70;k++){
          const a=rand()*PI*2,b=rand()*37
          p.fillStyle=ink(floor(grey+rand()*52-21-25*sin(a)))
          p.beginPath();p.ellipse(x+cos(a)*b,y+sin(a)*b*.81,2+rand()*5,2+rand()*9,a,0,PI*2);p.fill()
        }
      }
    }
    const t=makeTexture(c);t.wrapS=t.wrapT=T.ClampToEdgeWrapping;return t
  }
  function palmLeaf(){
    const c=document.createElement('canvas');c.width=192;c.height=384
    const p=c.getContext('2d')
    p.fillStyle='#c9c3ac';p.fillRect(94,0,4,384)
    for(let i=0;i<100;i++){
      const f=i/100,y=380-367*f
      for(let k of [-1,1]){
        const reach=k*(.8+rand()*.2)*(12+77*Math.sin(Math.pow(f,.78)*PI))
        p.fillStyle='hsl(80 11% '+floor(52+rand()*44)+'%)';p.beginPath();p.moveTo(96,y)
        p.lineTo(96+reach,y-7-25*(1-f));p.lineTo(96,y+6);p.fill()
      }
    }
    return makeTexture(c)
  }
  function frond(){
    const g=new T.PlaneGeometry(1,1,2,6),p=g.attributes.position
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),u=p.getY(i)+.5
      p.setXYZ(i,x,.31*sin(PI*u)-.34*u-.17*abs(x),u)
    }
    p.needsUpdate=true;g.computeVertexNormals();return g
  }
  // The active band changes with the camera. Impostors have different
  // crown envelopes to avoid a repeating silhouette along the skyline.
  const trunk=color('#503f32')
  if(!stairs&&!canyon&&!ghat&&!pass)for(let n=0;n<length*(timber?2.3:1.7);n++){
    const s=rand()*(length+150)-50,side=rand()>.5?1:-1
    const bio=sector(s).index,timber=bio===6
    if(wild&&!timber&&bio!==0)continue
    const d=timber?3.5+pow(rand(),2)*100:3.8+pow(rand(),1.8)*260,x=center(s)+side*(w+d)
    if(jump&&s>690&&s<730)continue
    if(d<14&&abs(s)<40)continue
    if(timber&&side===-1&&d<16){
      const t=s-(wild?2970:118)
      if(abs(t-Math.round(t/305)*305)<18)continue
    }
    if(noise(x*.01,s*.022)<(jump?.47:.27))continue
    const y=support(x,s),h=timber?15+rand()*19:9+rand()*14
    if(y>smoothHeight(s)+88)continue
    const c=color('#153934').lerp(color(jump?'#a3bec0':'#567634'),rand()*.8).multiplyScalar(.75+rand()*.5)
    if(d<210||!low){
      if(d<45) put('trunk',x,y-h*.3,-s,h*.022,h*.72,h*.022,trunk)
      const span=h*(.67+.55*rand())
      put('pine',x,y-h*.10,-s,span,h,span,c.multiplyScalar(1.77),rand()*.085-.04,rand()*6,rand()*.095-.046)
      if(d<32&&!low&&rand()>.55){
        const a=rand()*PI*2,rx=x+2.4*cos(a),rs=s+2.4*sin(a),rh=h*(.28+.3*rand())
        put('pine',rx,support(rx,rs)-rh*.1,-rs,rh,rh,rh,c.clone().multiplyScalar(.74),0,rand()*6)
      }
    }else put('far',x,y,-s,h*.21,h*1.52,h*.21,c)
  }
  // Visual stand clusters follow the existing slope. No additions to the contact grid.
  if(jump&&!low)for(let i=0;i<length*.42;i++){
    const s=hash(i,32)*length
    if(s>635&&s<803)continue
    const sign=hash(i,43)<.5?-1:1
    for(let k=0;k<4;k++){
      const z=s+hash(i,k)*20-10
      const d=5+hash(i,61)**3*53+hash(i,k+11)*10
      const x=center(z)+sign*(w+d),y=support(x,z),h=10+hash(i,k+5)*19
      if(y>smoothHeight(z)+82)continue
      const shade=color('#627e84').lerp(color('#d7e9f6'),hash(i,k+23))
      put('pine',x,y-.13*h,-z,h*.79,h,h*.79,shade,0,i+k*2.4)
    }
  }
  for(let i=0;i<length*.85;i++){
    let s=rand()*(length+95)-56,side=rand()>.5?1:-1
    if(jump&&s>685&&s<730)continue
    const d=1.2+pow(rand(),2)*70,x=center(s)+side*(w+d),y=min(support(x,s),ground(x,s)),q=min(.4+d*.45,(.2+rand())*4.35)
    const bio=sector(s).index,pass=bio===4
    const shade=stones[bio].clone().multiplyScalar(.48+rand()*.8)
    if(jump||pass)shade.lerp(snow,pass?.88:.65*rand())
    put('rock',x,y-q*.41,-s,q*.9,q*(.93+rand()),q*(.87+rand()*.48),shade,.4*rand(),3*rand(),.33*rand())
  }
  if(ghat||wild){
    // Irregular coconut stands and broadleaf shade at the road edge.
    for(let s=-35;s<(wild?944:length+48);s+=4+rand()*18){
      for(let side of [-1,1]){
        const d=5+rand()*15,x=center(s)+side*(w+d),y=support(x,s)
        if(rand()>.58){
          const h=8+rand()*9,lean=side*(rand()*1.9-.83),X=x+lean
          beam(x,y-2,s,X,y+h,s,.29,trunk)
          for(let n=0;n<10;n++){
            const a=PI*2*n/10+rand()*.44,L=3.3+rand()*2.42
            put('frond',X,y+h,-s,L*.34,L,L,color('#386829').lerp(color('#a1b85b'),rand()).multiplyScalar(1.35),rand()*.89-.71,a)
          }
        }
      }
    }
  }
  if(ghat||timber||wild||index===0){
    for(let j=0;j<length*1.44;j++){
      const s=rand()*(length+60)-28,bio=sector(s).index
      if(![3,6,0].includes(bio))continue
      if(bio!==3&&rand()>.43)continue
      const d=1.63+pow(rand(),2.7)*145,side=rand()>.5?1:-1,x=center(s)+side*(w+d)
      const y=support(x,s),h=min(2.3+d*1.7,(d<4?1.45:3)+rand()*(d<4?2.5:17))
      if(noise(x*.02,s*.044)<.23)continue
      const tint=color('#2a513a').lerp(color(bio===3?'#8fa655':'#aaa073'),rand()*.86).multiplyScalar(1.4)
      put('shrub',x,y-h*.29,-s,h*(1.38+rand()*1.45),h,h*2.05,tint,0,rand()*PI)
    }
  }
  if(!jump&&!pass&&!stairs){
    for(let s=-20;s<length+40;s+=.7+rand()*2.1)for(const side of [-1,1]){
      const bio=sector(s).index
      if(bio===4||noise(s*.09,side*10)<.31)continue
      const x=center(s)+side*(w+.9+rand()*3.3),y=support(x,s),h=.64+rand()*.87
      const tint=color(bio===5?'#af7d37':'#445427').lerp(color(bio===5?'#f6c780':'#b3b65f'),rand()).multiplyScalar(1.6)
      put('grass',x,y-h*.33,-s,h*2.4,h*.87,h*2.56,tint,0,rand()*6)
    }
  }
  // Low ferns grow in loose clumps down the banks, outside the barrier line.
  if(!low&&(ghat||timber||index===0||wild)){
    for(let i=0;i<length*.71;i++){
      const s=hash(i,309)*length,side=hash(i,461)>.5?1:-1
      if(![0,3,6].includes(sector(s).index))continue
      for(let j=0;j<3;j++){
        const q=s+hash(i,j)*3,x=center(q)+side*(w+2+hash(i,41)*12+hash(i,j)*2)
        const h=.54+hash(i,j+31)*2.75
        put('shrub',x,support(x,q)-h*.38,-q,3.5*h,h,2.7*h,color('#3c5b27').lerp(color('#9bad53'),hash(i,j)*.85),0,i+j*2)
      }
    }
  }
  // Plane pairs of wildflower and seed heads grouped along the verge.
  // One instance group for every colour, terminating well before the fog.
  if(!low&&!jump&&!pass){
    for(let s=0;s<length;s+=1.7+rand()*2.6){
      const b=sector(s).index
      if(b===4||b===2)continue
      const side=rand()>.5?1:-1
      if(noise(s*.026,side*11+.112)<.48)continue
      const distance=1.1+rand()*6,hue=rand(),col=color(hue<.3?'#e7c678':hue<.8?'#b2a54e':'#bab2ab')
      for(let i=0;i<3;i++){
        const m=s+rand()*2.4,x=center(m)+side*(w+distance+rand()),h=.55+rand()*1.14
        put('grass',x,support(x,m)-h*.29,-m,h*1.28,h,h*1.37,col,rand()*.22,rand()*6)
      }
    }
  }
  if(pass||wild){
    // Strung high pass pennants follow a catenary across the road.
    const ribbons=['#e77a2b','#d73939','#1f92cd','#f5f5e1','#2b894d','#e8cc3a'].map(color)
    for(let s=wild?1962:26;s<(wild?2800:length);s+=308){
      const x=center(s),y=height(s)
      for(let k of [-1,1])put('rail',x+k*(w-.06),y+4,-s,.14,8.2,.14,post)
      for(let j=0;j<32;j++){
        const t=(j+.5)/32,px=x+(t-.5)*width,py=y+8-1.08*sin(PI*t)
        put('rail',px,py,-s,width/32+.04,.035,.042,dark,0,0,-.26*cos(PI*t))
        put('rail',px,py-.24,-s+.085,width/32-.04,.48,.035,ribbons[j%6],-.17+rand()*.48,0,-.23*cos(PI*t))
      }
    }
    for(let s=wild?1928:-33;s<(wild?2875:length);s+=3.7)for(let side of [-1,1]){
      const x=center(s)+side*(w+1.72),y=height(s)
      put('rock',x,y-.42,-s,1.52,1.41+rand()*.73,3.25,color('#e5edf1'),-.11)
    }
  }
  if(canyon||wild||stairs){
    // Tapered sandstone spires with layered caprock and ledges.
    for(let s=wild?1005:-42;s<(wild?1890:length+110);s+=15+rand()*39){
      const side=rand()>.5?1:-1,d=24+rand()*113,x=center(s)+side*(w+d),y=ground(x,s)
      const h=13+rand()**1.55*101,r=min(d*.49,7+rand()*30),yaw=rand()*6
      put('mesa',x,y-48,-s,r*1.22,96,r*1.13,color('#944831'),0,yaw)
      let t=-.15
      for(let n=0;t<1;n++){
        const dh=min(1-t,.045+.25*rand()),radius=r*(1.1-.51*t)*(1+.14*rand())
        const c=color('#874633').lerp(color('#d28a57'),clamp(.21+.57*noise(s*.02,t*4)+.25*rand()))
        const drift=sin(s*.78)*r*t*.31
        put('mesa',x+drift,y+h*(t+dh*.5),-s,radius,h*dh+.27,radius*(.58+.3*noise(s,d)),c,0,yaw)
        if(d>50)put('mesa',x-side*r*.65,y+h*(t*.54+dh*.25),-s+r*.23,radius*.7,h*dh+.26,radius*.67,c,0,yaw+.26)
        t+=dh
      }
      put('mesa',x+sin(s*.78)*r*.31,y+h,-s,r*.75,2.35,r*.65,color('#894127'),0,yaw)
    }
    for(let s=wild?966:24;s<(wild?1915:length);s+=stairs?21:9.5){
      const sign=rand()>.5?1:-1,x=center(s)+sign*(w+2.8+rand()*10),y=ground(x,s),h=1.8+rand()*3
      const c=color('#486432')
      put('rod',x,y+h*.38,-s,.22,h*1.28,.22,c)
      for(let k of [-1,1]){
        put('rod',x+.28*k,y+h*.45,-s,.126,.69,.126,c,0,0,PI*.5)
        put('rod',x+.57*k,y+h*.55,-s,.146,h*.19+rand()*.64,.146,c)
      }
    }
  }
  if(timber||wild){
    const bark=color('#51301c'),wood=color('#d7a975')
    for(let s=wild?2911:31;s<(wild?3830:length);s+=91){
      const sign=rand()>.5?1:-1
      for(let j=0;j<4;j++)for(let i=0;i<4-j;i++){
        const x=center(s)+sign*(w+2.1+.52*i+.26*j),y=height(s)+.08+.465*j
        put('rod',x,y,-s,.265,7,.265,bark,PI/2-.126)
        put('rod',x,y+.432,-s+3.48,.227,.06,.227,wood,PI/2-.126)
      }
    }
  }
  function formation(){
    // Erosion channels are coherent across caprock layers, with a
    // chamfered lip above the ledges. Reuse one mesh for the entire ridge.
    const n=low?11:19,g=new T.CylinderGeometry(.95,1,1,n,3),v=g.attributes.position
    for(let i=0;i<v.count;i++){
      const a=v.getX(i),b=v.getY(i),d=v.getZ(i)
      const r=(.86+.31*noise(6.4*a+13,5.4*d+6)+.15*sin(3*a+7*d))*(abs(b)>.45?.88:1)
      v.setXYZ(i,a*r+.12*b,b+.068*noise(a*4,d*4),d*r-.05*b)
    }
    g.computeVertexNormals();return g
  }
  function boulder(){
    const g=new T.IcosahedronGeometry(1,low?0:2),v=g.attributes.position
    for(let i=0;i<v.count;i++){
      const x=v.getX(i),y=v.getY(i),z=v.getZ(i),r=.74+.39*noise(x*2.1+y,z*2.4-y*.56)
      v.setXYZ(i,x*r+y*.13,Math.min(y*r,.7+.083*x),z*r)
    }
    // Preserve faceting on the top only. A soft lower silhouette
    // reduces sparkling at speed.
    g.computeVertexNormals()
    const a=g.attributes.normal
    for(let i=0;i<a.count;i++){
      const n=new T.Vector3().fromBufferAttribute(v,i).normalize()
      n.lerp(new T.Vector3().fromBufferAttribute(a,i),.49).normalize()
      a.setXYZ(i,n.x,n.y,n.z)
    }
    return g
  }
  const geom={mesa:formation(),rod:new T.CylinderGeometry(1,1,1,8),frond:frond(),shrub:pine(),grass:pine(),rail:new T.BoxGeometry(),pine:pine(),far:new T.ConeGeometry(1,1,5,1,true),trunk:new T.CylinderGeometry(.36,.52,1,6),rock:boulder()}
  if(groups.has('pine')&&!low){
    const firs=groups.get('pine')
    for(let i=0;i<3;i++){
      const key=i?'pine'+i:'pine'
      const trees=firs.filter((e,k)=>Math.floor(hash(k,79)*3)===i)
      for(let k=0;k<trees.length;k++){
        const size=1.08+hash(k,i)*.44
        trees[k].mat.scale(new T.Vector3(size,.84+.17*hash(i,k),size))
      }
      geom[key]=geom.pine;groups.set(key,trees)
    }
  }
  const updateGroups=[]
  for(let [name,list] of groups){
    const conifer=name.startsWith('pine')
    const foil=conifer?crownTexture(+name.slice(4)||0,jump):name==='frond'?palmLeaf():name==='shrub'||name==='grass'?shrubMap(name==='grass'):null
    const mat=new T.MeshLambertMaterial(foil?{map:foil,alphaTest:.36,side:T.DoubleSide}:{})
    if(conifer&&jump)mat.emissive.setHex(0x0b131a)
    if(name==='shrub'||conifer||name==='grass'){
      mat.customProgramCacheKey=()=>conifer&&jump?'frosted-fir':'leaf'
      mat.onBeforeCompile=shader=>{
        shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
          float shade=smoothstep(.08,.91,vMapUv.y);
          ${jump&&conifer?`
            float snowCap=smoothstep(.11,.66,texture2D(map,vMapUv).r);
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.71,.81,.89),snowCap*.78);
            totalEmissiveRadiance+=vec3(.14,.18,.23)*snowCap;
          `:''}
          diffuseColor.rgb*=mix(vec3(.41,.48,.56),vec3(1.48,1.41,1.24),shade);`)
      }
    }
    if(name==='frond')mat.emissive.setHex(0x0c1506)
    if(name==='rock'||name==='mesa'){
      mat.map=mineral
      mat.flatShading=false
    }
    list.sort((a,b)=>b.mat.elements[14]-a.mat.elements[14])
    const inst=new T.InstancedMesh(geom[name],mat,list.length)
    list.forEach((e,i)=>{inst.setMatrixAt(i,e.mat);inst.setColorAt(i,e.paint)})
    inst.castShadow=!['far','rock','mesa','grass'].includes(name);inst.receiveShadow=true
    scene.add(inst)
    inst.frustumCulled=false
    const radius=(name==='rock'?171:name==='grass'?138:name==='shrub'?295:name==='rail'?445:name==='mesa'?780:410)*(name==='rail'?max(.84,detail):detail)
    const matrices=inst.instanceMatrix.array.slice(),tints=inst.instanceColor.array.slice()
    // Binary range lookup and unchanged-span reuse avoid walking every
    // tree or sending full matrix buffers on each move.
    const lower=bound=>{
      let l=0,r=list.length
      while(l<r){let m=l+((r-l)>>1);if(-matrices[m*16+14]<bound)l=m+1;else r=m}
      return l
    }
    let prior=-1,limit=-1
    updateGroups.push(s=>{
      const a=lower(s-radius),b=lower(s+radius)
      if(prior===a&&limit===b)return
      prior=a;limit=b
      inst.instanceMatrix.array.set(matrices.subarray(a*16,b*16))
      inst.instanceColor.array.set(tints.subarray(a*3,b*3))
      inst.instanceMatrix.clearUpdateRanges();inst.instanceColor.clearUpdateRanges()
      if(b>a){
        inst.instanceMatrix.addUpdateRange(0,(b-a)*16);inst.instanceColor.addUpdateRange(0,(b-a)*3)
        inst.instanceMatrix.needsUpdate=inst.instanceColor.needsUpdate=true
      }
      inst.visible=b>a
      inst.count=b-a
    })
  }
  let last=-10000
  let elapsed=0
  function update(s,dt=0,time){
    elapsed=time??(elapsed+dt)
    for(const move of motion)move(s,elapsed)
    if(abs(last-s)<(low?31:41))return
    updateGroups.forEach(fn=>fn(s));last=s
  }
  update(5)
  return {...route,roadSurface,update}
}
