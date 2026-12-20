import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// The thermal blankets, MLI and silicon are baked once rather than drawn as
// thousands of small meshes. The long edge of the blanket wraps the barrel.
function surface(kind) {
 if(typeof document==='undefined')return null
 const c=document.createElement('canvas'),w=c.width=1024,h=c.height=kind==='skin'?512:1024
 const ctx=c.getContext('2d')
 let seed=317
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 function rect(color,x,y,width,height){
  ctx.fillStyle=color;ctx.fillRect(x,y,width,height)
 }
 function type(str,x,y,size,color='#17202a'){
  ctx.fillStyle=color;ctx.font='bold '+size+'px monospace';ctx.fillText(str,x,y)
 }
 if(kind==='cells'){
  rect('#9e9583',0,0,w,h)
  for(let i=0;i<32;i++)for(let j=0;j<32;j++){
   const x=i*32,y=j*32
   rect('hsl('+(218+random()*13)+',47%,'+(18+random()*13)+'%)',x+1,y+1,31,31)
   for(let k=0;k<2;k++)rect('#bbb59799',x+9+k*14,y,1,32)
   for(let k=0;k<7;k++)rect('#c6e2ff23',x+1,y+4+k*4,30,.65)
  }
  for(let i=0;i<5;i++)rect('#1f222b',0,i*256-2,w,5)
  const sheen=ctx.createLinearGradient(0,0,w,h)
  sheen.addColorStop(0,'#02041252');sheen.addColorStop(.46,'#5ca2dc42');sheen.addColorStop(1,'#2214343d')
  rect(sheen,0,0,w,h)
 }else if(kind==='skin'){
  rect('#625f59',0,0,w,h)
  for(let x=0;x<w;x+=128)for(let y=0;y<h;y+=128){
   const grad=ctx.createLinearGradient(x,y,x+128,y+112)
   grad.addColorStop(0,'#a6a49b');grad.addColorStop(.09,'#dcdcd4');grad.addColorStop(.6,random()>.5?'#e9e9e4':'#dfdfda');grad.addColorStop(1,'#aaa79e')
   rect(grad,x+1,y+1,126,126)
   ctx.strokeStyle='#aea99e';ctx.strokeRect(x+4,y+4,120,120)
   for(let i=0;i<5;i++)for(const j of [7,121]){
    rect('#616460',x+14+i*24,y+j,2,2)
    rect('#ffffff',x+14+i*24,y+j+2,2,1)
   }
   if(random()>.7){rect('#92877a',x+15,y+13,32,14);type('ML−06',x+18,y+23,8)}
   for(let i=0;i<10;i++){
    ctx.beginPath();ctx.moveTo(x+random()*126,y+3);ctx.lineTo(x+64,y+random()*95)
    ctx.strokeStyle='#746d5a11';ctx.stroke()
   }
  }
 }else if(kind==='foil'){
  rect('#ba7f24',0,0,w,h)
  for(let i=0;i<6500;i++){
   let x=random()*w,y=random()*h
   ctx.fillStyle=['#fdd87967','#66380486','#f6a51487','#fff9bf85','#84470f7d'][Math.floor(random()*5)]
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+random()*98-49,y+random()*85);ctx.lineTo(x+random()*39-16,y-random()*82);ctx.fill()
  }
 }else{
  rect('#e9e7db',0,0,w,h)
  for(const [j,name] of ['AIRLOCK   01','SERVICE   02','SERVICE   03','ORBITAL LAB'].entries()){
   const y=j*256
   rect('#1a2834',0,y,w,20);rect('#c55119',0,y+20,28,236)
   type(name,62,y+159,133);type('EVA    /    EXTERNAL OPERATIONS                  '+(j+1)+'   ■',66,y+219,31)
  }
 }
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return map
}

export function orbitalLab(root) {
 const lab=new T.Group()
 lab.name='Orbital research platform'
 root.add(lab)
 const parts=new Map()
 const colors={skin:0xffffff,foil:0xffdd99,cells:0xe1ebff,tag:0xffffff,silver:0xa6a7a4,graphite:0x353a43,black:0x10161b,cream:0xe2e1d7,rail:0xdd9f32,glass:0x20374d,lamp:0x92e9ff}
 const add=(kind,g,x,y,z)=>{
  if(!parts.has(kind))parts.set(kind,[])
  parts.get(kind).push(g.translate(x,y,z))
 }
 const box=(kind,x,y,z,w,h,d)=>add(kind,new T.BoxGeometry(w,h,d),x,y,z)
 const ax=(kind,x,r,len)=>add(kind,new T.CylinderGeometry(r,r,len,40,1,true).rotateZ(Math.PI/2),x,0,-5)
 const disk=(kind,x,y,z,r,d,n=28)=>add(kind,new T.CylinderGeometry(r,r,d,n).rotateX(Math.PI/2),x,y,z)
 const ring=(kind,x,y,z,r,w)=>add(kind,new T.TorusGeometry(r,w,6,36),x,y,z)
 const tag=(x,y,z,width,num)=>{
  const plate=new T.PlaneGeometry(width,width/4)
  const uv=plate.attributes.uv
  for(let i=0;i<4;i++)uv.setY(i,.75-.25*num+.002+.246*uv.getY(i))
  add('tag',plate,x,y,z)
 }
 const rod=(kind,x,y,z,X,Y,Z,r=.035)=>{
  const dir=new T.Vector3(X-x,Y-y,Z-z)
  const g=new T.CylinderGeometry(r,r,dir.length(),6,1,true)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()))
  add(kind,g,(x+X)/2,(y+Y)/2,(z+Z)/2)
 }
 // Axial modules and flexible interconnects.
 ax('skin',0,1.65,4.8)
 for(const s of [-1,1]){
  ax('foil',s*2.85,1.34,1)
  ax('skin',s*6.45,1.65,6.4)
  ax('foil',s*10.16,1.15,1.24)
  ax('graphite',s*11.84,.75,2.32)
  add('silver',new T.CylinderGeometry(.87,.87,.12,24).rotateZ(Math.PI/2),s*12.94,0,-5)
  for(const x of [2.35,3.28,9.6,10.72]){
   const radius=x===10.72?1.19:1.69
   ax('graphite',s*x,radius,.21)
   for(const d of [-.103,.103])ax('silver',s*x+d,radius+.027,.054)
   // Tapered collar between blankets and joint.
   add('silver',new T.CylinderGeometry(radius,radius*.72,.19,32,1,true).rotateZ((x===3.28?-s:s)*Math.PI/2),s*(x+(x===3.28?-.17:.17)),0,-5)
  }
  for(const t of [-1,1]){
   for(const x of [1.65,4.3,6.1,7.9,9]){
    const X=s*x,Y=t*.99
    for(const u of [-.51,.51])rod('silver',X+u,Y,-3.72,X+u,Y,-3.51)
    rod('rail',X-.53,Y,-3.51,X+.53,Y,-3.51,.029)
   }
   for(const y of [1.49,1.58])rod('silver',s*2,t*y,-4.28,s*10.97,t*y,-4.28,.056)
   // Fold-out photovoltaic wings beyond the rotary joint.
   const X=s*11.85
   for(const d of [-.31,.31])rod('silver',X+d,t*.63,-5,X+d,t*15.54,-5,.071)
   for(let i=0;i<15;i++)rod('cream',X+(i%2?.31:-.31),t*(.65+i),-5,X+(i%2?-.31:.31),t*(1.65+i),-5,.043)
   for(const y of [2,6.5,11,15.5])box('silver',X,t*y,-5,10,.096,.16)
   for(const d of [-1,1]){
    for(let i=0;i<3;i++){
     const xx=X+2.79*d,yy=t*(4.25+i*4.5)
     box('graphite',xx,yy,-5,4.43,4.4,.075)
     box('cells',xx,yy,-5,4.33,4.28,.092)
    }
   }
  }
  // Separate rectangular service covers with protected release handles.
  const x=7*s
  box('graphite',x,0,-3.36,1.71,1.18,.29)
  box('foil',x,0,-3.205,1.62,1.09,.048)
  box('cream',x,0,-3.16,1.21,.92,.083)
  tag(x,.198,-3.11,1.02,s===1?1:2)
  box('graphite',x,-.16,-3.104,.9,.24,.04)
  box('lamp',x-.31,-.16,-3.077,.12,.062,.03)
  for(const d of [-1,1]){
   box('silver',x+d*.23,-.16,-3.034,.04,.07,.13)
   rod('rail',x+d*.66,-.31,-3.11,x+d*.66,.32,-3.11,.032)
  }
  rod('rail',x-.25,-.16,-2.97,x+.25,-.16,-2.97,.034)
  for(const n of [4.26,5.18]){
   disk('silver',s*n,0,-3.37,.364,.18)
   disk('black',s*n,0,-3.26,.313,.062)
   disk('glass',s*n,0,-3.222,.266,.024)
  }
  tag(s*1.68,.03,-3.335,.93,3)
 }
 // Forward-facing pressurised hatch and docking dogs.
 disk('graphite',0,0,-3.49,1.08,.63,48)
 disk('silver',0,0,-3.16,.974,.083,48)
 ring('cream',0,0,-3.117,.91,.042)
 disk('black',0,0,-3.11,.763,.05,44)
 disk('cream',0,0,-3.071,.69,.07,44)
 ring('graphite',0,0,-3.027,.615,.023)
 disk('graphite',0,.21,-3.015,.226,.049)
 disk('glass',0,.21,-2.982,.188,.029)
 tag(0,-.196,-3.026,.81,0)
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8
  add(i%4?'graphite':'lamp',new T.BoxGeometry(.094,.062,.062).rotateZ(a),.833*Math.cos(a),.833*Math.sin(a),-3.098)
 }
 for(const [kind,chunks] of parts){
  const map=['cells','tag','skin','foil'].includes(kind)?surface(kind):null
  const mat=kind==='lamp'?new T.MeshBasicMaterial({color:colors.lamp}):new T.MeshStandardMaterial({
   color:colors[kind],map,roughness:kind==='glass'?.18:kind==='foil'?.38:.68,metalness:kind==='silver'?.5:.12,side:T.DoubleSide
  })
  const mesh=new T.Mesh(mergeGeometries(chunks),mat)
  mesh.name='Lab / '+kind;lab.add(mesh)
  for(const g of chunks)g.dispose()
 }
 return lab
}
