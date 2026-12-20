import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
export function build(T,id,c){
 const root=new T.Group(),V=T.Vector3,pi=Math.PI,tau=pi*2,{cos,sin}=Math,style=c.style||0
 const word=(String(c.text||'').trim()||'ATELIER').slice(0,28)
 function put(geo,m,x=0,y=0,z=0){
  const o=new T.Mesh(geo,m);o.position.set(x,y,z);root.add(o);return o
 }
 const mat=(color,metalness=.45,roughness=.22,map=null)=>new T.MeshStandardMaterial({color,metalness,roughness,map})
 const box=(x,y,z,w,h,d,r,m)=>put(new RoundedBoxGeometry(w,h,d,3,r),m,x,y,z)
 const sphere=(x,y,z,w,h,d,m)=>{let o=put(new T.SphereGeometry(1,24,14),m,x,y,z);o.scale.set(w,h,d);return o}
 const cyl=(x,y,z,r,h,m)=>put(new T.CylinderGeometry(r,r,h,64),m,x,y,z)
 function tube(points,r,m,segments=32,closed=false){
  const path=new T.CatmullRomCurve3(points.map(p=>new V(...p)),closed)
  return put(new T.TubeGeometry(path,segments,r,10,closed),m)
 }
 function tex(w,h,draw){
  const cv=document.createElement('canvas');cv.width=w;cv.height=h
  const g=cv.getContext('2d');draw(g,w,h)
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;return t
 }
 function lettering(g,t,x,y,size,max,font='Georgia',fill='#fff1cc'){
  g.font=size+'px '+font;g.textAlign='center';g.textBaseline='middle';g.fillStyle=fill;g.fillText(t,x,y,max)
 }
 const gold=mat('#ebbf76',.86,.18),dark=mat('#211d17',.55,.28),pearl=mat('#fcecd5',.08,.2)
 const trim=mat(c.trim,.72,.21)
 if(id==='shades'){
  const metal=mat(c.body,style===2?.27:.85,.18),r=[.034,.048,.089][style],sep=1.26
  const contours=[
   [[1.11,.31],[.92,.73],[.47,.896],[-.12,.914],[-.746,.801],[-1,.535],[-1,.082],[-.81,-.386],[-.347,-.827],[.087,-1.002],[.55,-.936],[.908,-.64],[1.101,-.136]],
   Array.from({length:24},(_,i)=>[1.042*cos(i*tau/24),.99*sin(i*tau/24)]),
   [[1.067,.654],[.781,.778],[.05,.782],[-.723,.741],[-.995,.596],[-1,.243],[-.8,-.529],[-.53,-.743],[.24,-.794],[.722,-.684],[.922,-.338],[1.043,.166]]
  ]
  const outline=new T.CatmullRomCurve3(contours[style].map(([x,y])=>new V(x,y,0)),true).getPoints(88).slice(0,-1)
  const armLabel=mat('#fff3be',.3,.35,tex(768,100,g=>lettering(g,word,384,50,74,740)))
  armLabel.alphaTest=.38
  for(const sign of [-1,1]){
   const top=style===1?.24:style===2?.591:.385
   const center=sign*sep
   const coord=(x,y)=>[sign*(x+sep),y,.092-.108*x-.102*x*x-.047*y*y]
   const loop=outline.map(p=>coord(p.x,p.y))
   tube(loop,r,metal,108,true)
   if(style!==2)tube(loop.map(([x,y,z])=>[center+(x-center)*1.015,y*1.018,z-.028]),.017,metal,108,true)
   const glass=mat(c.accent,.26,.115,tex(768,768,(g,w,h)=>{
    const gradient=g.createLinearGradient(0,0,0,h)
    for(let [s,t] of [[0,'#565660'],[.28,'#979698'],[.48,'#b4b4b6'],[.54,'#8b8781'],[.93,'#fff4e8'],[1,'#bbb3b0']])gradient.addColorStop(s,t)
    g.fillStyle=gradient;g.fillRect(0,0,w,h)
    g.fillStyle='#ffffff42';g.beginPath();g.moveTo(0,60);g.lineTo(610,0);g.lineTo(165,420);g.lineTo(0,500);g.fill()
    g.fillStyle='#ffffff20';g.beginPath();g.moveTo(520,0);g.lineTo(710,0);g.lineTo(240,650);g.fill()
   }))
   glass.side=T.DoubleSide;glass.emissive.set('#171517');glass.emissiveIntensity=.32
   let pos=[],uv=[],idx=[],count=outline.length
   for(let j=0;j<=10;j++)for(let i=0;i<count;i++){
    let x=outline[i].x*j/10,y=outline[i].y*j/10
    pos.push(...coord(x,y));uv.push(.5+x*sign*.4,.5+y*.465)
    let a=j*count+i,b=j*count+(i+1)%count
    if(j>0){if(j>1)idx.push(a-count,a,b-count);idx.push(a,b,b-count)}
   }
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();put(geo,glass)
   if(sign<0){
    const mark=put(new T.PlaneGeometry(.561,.075),armLabel,-1.807,.495,.116)
    mark.rotation.z=.082;mark.rotation.y=-.18
   }
   const ax=2.419*sign
   box(ax,top,-.108,.243,style===2?.256:.15,.19,.045,metal)
   cyl(ax,top,-.242,.069,.199,gold)
   for(let side of [-1,1]){
    cyl(ax,top+side*.102,-.242,.049,.014,dark)
    box(ax,top+side*.111,-.242,.067,.004,.01,.002,gold)
    sphere(ax+side*.047,top,-.009,.023,.023,.017,pearl)
   }
   box(ax,top,-.768,.11,.187,1.007,.044,trim)
   put(new T.PlaneGeometry(.82,.109),armLabel,ax+sign*.056,top,-.785).rotation.y=sign*pi/2
   for(let j=0;j<5;j++)box(ax,top,-1.14-j*.033,.118,.181,.009,.003,gold)
   tube([[ax,top,-1.22],[2.445*sign,top,-2],[2.44*sign,top-.001,-3.68],[2.401*sign,top-.012,-4.14]],style===2?.079:.045,trim)
   tube([[2.42*sign,top,-3.873],[2.39*sign,top-.022,-4.22],[2.301*sign,top-.218,-4.61],[2.172*sign,top-.564,-5.181],[2.111*sign,top-.644,-5.329]],.085,metal)
   sphere(2.111*sign,top-.644,-5.329,.085,.085,.085,metal)
   if(style!==2){
    tube([[.266*sign,.062,.081],[.213*sign,.088,-.12],[.249*sign,-.045,-.258],[.302*sign,-.148,-.235]],.021,metal)
    sphere(.314*sign,-.155,-.216,.076,.202,.104,pearl).rotation.z=.38*sign
    sphere(.269*sign,-.143,-.135,.032,.042,.029,gold)
   }
  }
  tube([[-.322,.232,.074],[-.17,.337,.099],[0,.382,.11],[.17,.337,.099],[.322,.232,.074]],style===2?.095:.043,metal)
  if(!style)tube([[-.613,.811,.081],[-.396,.871,.109],[0,.882,.131],[.396,.871,.109],[.613,.811,.081]],.035,metal)
  return root
 }
 const outer=mat(c.body,.51,.177),edge=mat('#f6e3c1',.65,.179)
 const shine=tex(1024,384,(g,w,h)=>{
  let gradient=g.createLinearGradient(0,0,0,h)
  for(let [k,col] of [[0,'#fffbeb'],[.03,'#fff6da'],[.1,'#ccb7a0'],[.25,'#ead1ac'],[.6,'#ddd3c4'],[.87,'#fff9eb'],[.95,'#e0b292'],[1,'#fff1bd']])gradient.addColorStop(k,col)
  g.fillStyle=gradient;g.fillRect(0,0,w,h)
  for(let i=0;i<4;i++){
   const a=i*256;const b=g.createLinearGradient(a,0,a+256,0)
   for(let [s,color] of [[0,'#44352f5c'],[.25,'#fffaf25e'],[.32,'#fff9e661'],[.328,'#180d072e'],[.55,'#ffffff04'],[.88,'#ffffff79'],[.883,'#0000000a'],[1,'#44352f5c']])b.addColorStop(s,color)
   g.fillStyle=b;g.fillRect(a,0,256,h)
  }
 })
 const elixir=mat(c.accent,.24,.117,shine)
 function loft(rows,m,flute=0){
  const count=style===1?16:160
  let p=[],uv=[],idx=[]
  for(let j=0;j<rows.length;j++){
   const [y,w,d]=rows[j]
   for(let i=0;i<=count;i++){
    const u=i/count,a=u*tau+pi+(style===1?pi/count:0)
    const f=t=>Math.sign(t)*Math.pow(Math.abs(t),style===0?.535:1)
    p.push((w+flute*cos(40*a))*f(sin(a)),y,(d+flute*cos(40*a))*f(cos(a)));uv.push(u,(y-rows[0][0])/(rows.at(-1)[0]-rows[0][0]))
    const k=j*(count+1)+i
    if(j&&i)idx.push(k-count-2,k-count-1,k-1,k-1,k-count-1,k)
   }
  }
  let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx)
  if(style===1)geo=geo.toNonIndexed()
  geo.computeVertexNormals();put(geo,m)
 }
 if(style===2){
  loft([[.08,.55,.34],[.14,.758,.455],[.236,.846,.517],[.43,1.013,.578],[.732,1.165,.652],[1.17,1.247,.712],[1.56,1.208,.688],[1.87,1.093,.613],[2.18,.866,.515],[2.317,.68,.427]],elixir)
  loft([[.007,.54,.312],[.013,.78,.51],[.09,.842,.538],[.246,.859,.53],[.247,.7,.411]],outer)
  loft([[2.309,.674,.414],[2.334,.68,.429],[2.441,.515,.368],[2.506,.331,.29],[2.512,.206,.222]],outer)
 }else{
  const ripple=style===0?.031:0
  loft([[.014,.96,.51],[.048,1.025,.582],[.108,1.041,.6],[.29,1.041,.6],[.31,.986,.546]],outer,ripple)
  loft([[.281,1.027,.586],[.32,1.04,.6],[2.117,1.04,.6],[2.19,1.01,.576]],elixir,ripple)
  loft([[2.16,1.026,.592],[2.227,1.041,.6],[2.31,1.009,.572],[2.428,.89,.511],[2.495,.428,.311],[2.509,.237,.224]],outer,ripple)
  loft([[.273,1.044,.606],[.298,1.044,.606]],edge,ripple)
 }
 const label=tex(840,640,(g,w,h)=>{
  g.fillStyle='#f7f0e3';g.fillRect(0,0,w,h)
  g.strokeStyle='#a3834c';g.lineWidth=4;g.strokeRect(16,16,w-32,h-32)
  g.lineWidth=2;g.strokeRect(24,24,w-48,h-48)
  lettering(g,'A',420,124,100,150,'Georgia','#a38043')
  lettering(g,word,420,280,130,727,'Georgia','#241c16')
  g.fillStyle='#bea375';g.fillRect(346,380,148,3)
  lettering(g,'E A U   D E   P A R F U M',420,460,33,690,'Arial','#342c21')
  lettering(g,'1 0 0   M L',420,548,29,600,'Georgia','#54432e')
 })
 const z=style===2?.708:.619
 box(0,1.31,z-.049,1.245,.96,style===0?.15:.266,.036,trim)
 put(new T.PlaneGeometry(1.185,.902),mat('#ffffff',.035,.53,label),0,1.31,z+(style===0?.028:.086))
 cyl(0,2.529,0,.333,.084,trim)
 cyl(0,2.637,0,.282,.152,gold)
 for(let j=0;j<4;j++)cyl(0,2.577+j*.032,0,.295,.015,trim)
 cyl(0,2.717,0,.338,.04,dark)
 if(style===2)sphere(0,3.023,0,.481,.401,.476,trim)
 else{
  cyl(0,3.052,0,.447,.632,trim)
  for(let i=0;i<48;i++)cyl(.444*sin(i*tau/48),3.052,.444*cos(i*tau/48),.014,.594,trim)
  for(let y of [2.751,3.353])cyl(0,y,0,.464,.041,trim)
  cyl(0,3.38,0,.403,.019,gold)
  cyl(0,3.396,0,.372,.017,outer)
 }
 return root
}
