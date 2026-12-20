import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const {sin,cos,abs,min,max,exp}=Math

// Single mesh per obstacle type. Instanced transforms use the replay clock.
const propImages=new Map()
function surface(type){
 if(!propImages.has(type))propImages.set(type,paint(type))
 const t=new T.CanvasTexture(propImages.get(type));t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 return new T.MeshStandardMaterial({map:t,roughness:.78})
}
function paint(type){
 const c=document.createElement('canvas');c.width=512;c.height=256
 const a=c.getContext('2d'),block=type==='block'
 a.fillStyle=block?'#9b9b92':type==='cone'?'#ff4605':'#ec590a';a.fillRect(0,0,512,256)
 if(block){
  a.fillStyle='#1b1d1d';a.fillRect(0,36,512,154)
  a.fillStyle='#ffc52d'
  for(let k=-1;k<6;k++){a.beginPath();for(let [x,y] of [[0,36],[48,36],[105,113],[48,190],[0,190],[57,113]])a.lineTo(k*106+x,y);a.fill()}
  a.fillStyle='#e05934';a.fillRect(12,8,55,16);a.fillRect(445,8,55,16)
 }else{
  a.fillStyle='#fdfbf3';for(let v of [65,148])a.fillRect(0,v,512,38)
  a.fillStyle='#231e21';a.fillRect(0,225,512,31)
 }
 for(let i=0;i<18000;i++){
  a.fillStyle=i%2?'#1a101123':'#ffffff30'
  a.fillRect(Math.random()*512,Math.random()*256,2,1)
 }
 if(type==='crate'){
  a.fillStyle='#643e20';a.fillRect(0,0,512,256)
  for(let k=0;k<8;k++){a.fillStyle=k%2?'#b28551':'#bb915c';a.fillRect(k*64,0,61,256)}
  a.strokeStyle='#ecd09a';a.lineWidth=20;a.strokeRect(6,6,500,244)
  a.beginPath();a.moveTo(0,0);a.lineTo(512,256);a.moveTo(512,0);a.lineTo(0,256);a.stroke()
  a.fillStyle='#231e19';a.fillRect(193,94,126,68);a.fillStyle='#fff';a.font='bold 32px sans-serif';a.fillText('FRAGILE',193,140)
 }
 if(type==='tyres'){
  a.fillStyle='#191d21';a.fillRect(0,0,512,256)
  for(let k=0;k<4;k++){a.fillStyle='#313638';a.fillRect(0,64*k+5,512,54)
  a.fillStyle='#12171b';for(let j=0;j<512;j+=17)a.fillRect(j,k*64+5,4,54)}
  a.fillStyle='#ffb400';a.fillRect(24,0,17,256);a.fillRect(280,0,17,256)
 }
 return c
}
export function hazards(layer,world,clock,knock,map=7,seed=1,density='Normal'){
 const props=world.props=[], batches=[],obj=new T.Object3D()
 function add(s,x,type,w){
  const h=type==='block'?1.18:type==='cone'?.75:1.05,d=type==='block'||type==='crate'?1:type==='cone'?.44:.72
  x+=world.center(s)
  const ob={x,y:(world.stairs?world.ground(x,s):world.height(s))-(type==='block'?.12:0),z:-s,w:w||d,d,h,type,mass:type==='cone'?3:type==='tyres'?49:type==='crate'?28:18,kind:type==='block'?'concrete':'breakable',broken:false,at:Infinity}
  ob.break=(v,vel)=>{
   ob.at=clock();ob.broken=true
   ob.vx=(x>world.center(s)?1:-1)*min(6,1+v*.095)+vel.x*.25
   ob.vz=min(34,max(1,-vel.z*.62))
   ob.vy=min(8,1+v*.18);knock(v)
  }
  props.push(ob);world.obstacles.push(ob)
  for(let i=Math.floor((s-9)/10);i<=Math.floor((s+9)/10);i++)(world.obstacleBins[i]??=[]).push(ob)
 }
 // Choose patterns once per run. Restarts and replay preserve the same course.
 let state=seed>>>0
 const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
 const half=world.width/2-.65,spacing=density==='Dense'?125:density==='Light'?285:192
 const gates=world.gates=[]
 const names=['Pass','Step','Landing','Ghat','Ice','Dune','Forest','Ridge']
 const easy=density==='Light',dense=density==='Dense'
 function gate(s,num,pattern=''){
  const prev=gates.at(-1)
  // Alternate two-way islands and single-lane work zones. A breakaway
  // approach always precedes the first rigid closure. The island leaves
  // two real lanes, so the player can plan a line through the next gate.
  const dir=pattern==='left'?-1:pattern==='right'?1:prev&&prev.gap&&!prev.alt&&rand()>.32?-Math.sign(prev.gap):rand()<.5?-1:1
  const r=rand(),theme=map===7?world.sector(s).index:map
  const fork=pattern==='island'||(!pattern&&num%4===2&&half>6.99)
  const middle=pattern==='straight'||!fork&&!pattern&&r<.23
  const radius=fork?max(3.25,(half-1.54)*.5):min(half*.51,(dense?3.35:easy?4.38:3.78)+rand()*.5)
  const offset=fork?half-radius:min(half-radius-.31,half*(.34+rand()*.12))
  const gap=middle?0:dir*offset
  const lane=fork?'Either side':middle?'Centre':dir>0?'Right':'Left'
  const soft=pattern==='soft'||(map===1&&s<1500)||r>.74||num===0||map===2&&s<500&&num<3
  const cargo=theme===6?'crate':theme===5?'tyres':['crate','barrel','tyres'][Math.floor(rand()*3)]
  const label=fork?'Island':soft?(cargo==='crate'?'Cargo':cargo==='tyres'?'Tyres':'Slalom'):middle?'Split gate':names[theme]+' works'
  const e={s,kind:'obstacle',name:label+' · '+lane,lane,gap,radius,objects:[]}
  const idx=props.length
  if(fork)e.alt={gap:-gap,radius}
  function close(left,right,side){
   const len=right-left
   if(len<.52)return
   if(soft||len<1.14){
    const n=Math.ceil(len/1.25)
    for(let k=0;k<n;k++){
     const depth=fork?Math.abs(k-(n-1)*.5):k*.53*side
     add(s+depth,left+(k+.5)*len/n,k%4===2||len/n<1?'cone':cargo)
    }
   }else{
    add(s,(left+right)*.5,'block',len)
    add(s-2.3,left+.51,'barrel')
    if(len>2.2)add(s-2.3,right-.51,'barrel')
   }
   if(fork){
    for(let k=0;k<5;k++)for(let sign of [-1,1]){
     const x=sign*(len*.5-.27)*(1-k*.19)
     if(sign===1&&x<.22)continue
     add(s-4-k*3,x,'cone')
    }
   }else{
    const count=min(7,Math.floor(len/.68))
    const near=side>0?left:right
    for(let k=1;k<=count;k++)add(s-4-k*3,near+side*(.25+(len-.5)*k/(count+1)),'cone')
    if(len>1.35&&num%3===1)for(let k=1;k<=3;k++)add(s+4+k*2.9,near+side*.39,'cone')
   }
  }
  if(fork)close(-offset+radius,offset-radius,0)
  else{close(-half,gap-radius,-1);close(gap+radius,half,1)}
  e.objects=props.slice(idx);gates.push(e);world.events.push(e)
 }
 const roll=(a,b)=>a+Math.floor(rand()*(b-a))
 if(map===7){
  for(let i=0;i<5;i++){
   const start=i*960
   gate(start+roll(77,109),gates.length,i===0?'soft':i%2?'island':'turn')
   if(!easy)gate(start+roll(315,352),gates.length,i%2?'turn':'island')
   if(dense||!easy&&i%2===0)gate(start+roll(455,482),gates.length,'turn')
  }
 }else if(map===1){
  // Trailing cones point through the tangent rather than over a stair lip.
  // Force a line choice before the next turn, with breakaway obstacles
  // on the steepest sections and concrete only on the level run-out.
  const sequence=[[78,'right'],[182,'island'],[332,'left'],[404,'straight'],[565,'island'],[633,'left'],[806,'right'],[863,'straight'],[1034,'island'],[1119,'left'],[1260,'left'],[1340,'right'],[1515,'island'],[1590,'straight'],[1746,'left']]
  for(const [s,pattern] of sequence){
   if([404,633,863,1119,1340,1590].includes(s)&&!dense)continue
   if([182,565,1034,1515].includes(s)&&easy)continue
   gate(s+roll(-7,8),gates.length,pattern)
  }
 }else if(map===2){
  gate(roll(74,91),0,'island')
  gate(roll(178,212),1,'soft')
  if(!easy)gate(roll(293,325),2,'island')
  if(dense)gate(roll(366,386),3,'soft')
  gate(roll(427,452),gates.length,'turn')
  world.events.push({s:710,kind:'jump',name:'Mega launch'})
  gate(roll(1640,1700),gates.length,'island')
  gate(roll(1860,1910),gates.length,'turn')
 }else{
  gate(roll(73,92),0,'soft')
  const first=roll(easy?235:165,easy?277:194)
  for(let s=first;s<world.length-110;s+=Math.round(spacing*(.85+.3*rand()))){
   gate(s,gates.length,s===first&&half>=6.99?'island':'')
  }
 }
 world.events.sort((a,b)=>a.s-b.s)
 if(!world.lite){
  // Tapered paint and paired lane chevrons follow the road's true tangent.
  const xyz=[],rgb=[]
  function mark(s,l,r,L,R,d,tint){
   const c=new T.Color(tint)
   for(const [u,x] of [[s,l],[s,r],[s+d,R],[s,l],[s+d,R],[s+d,L]]){
    xyz.push(world.center(u)+x,(world.stairs?world.ground(world.center(u)+x,u):world.height(u))+.038,-u);rgb.push(c.r,c.g,c.b)
   }
  }
  for(const g of gates){
   if(map===1&&g.s>=125&&g.s<1510){
    for(const lane of g.alt?[g,g.alt]:[g]){
     for(let j=0;j<8;j++){
      const z=130+Math.floor((g.s-139)/1.8-j)*1.8
      if(z<130||z>1460)continue
      for(const k of [-1,1]){
       const x=lane.gap+k*(1+j%4*.41)
       mark(z+.14,x-.39,x+.39,x-.39,x+.39,.42,0x1cbaa4)
      }
     }
    }
    continue
   }
   for(const lane of g.alt?[g,g.alt]:[g]){
    for(let j=0;j<3;j++){
     const y=g.s-11-6*j
     for(const side of [-1,1]){
      const x=lane.gap,off=side*1.48
      mark(y,x+off-.43,x+off+.43,x-.27,x+.27,1.8,0x47eaca)
      if(!j)mark(g.s-4,x+side*lane.radius-.11,x+side*lane.radius+.11,x+side*lane.radius-.11,x+side*lane.radius+.11,2.5,0xf7fff4)
     }
    }
   }
   for(const k of [-1,1])for(const t of [30,34,40]){
    const x=half*k*.85
    mark(g.s-t,x-.92,x+.92,x-.92,x+.92,.52,0xe9b551)
   }
  }
  if(xyz.length){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   g.computeVertexNormals()
   const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}))
   m.receiveShadow=true;layer.add(m)
  }
  for(const type of ['barrel','block','cone','tyres','crate']){
   const set=props.filter(p=>p.type===type)
   if(!set.length)continue
   const g=type==='crate'?new T.BoxGeometry():type==='tyres'?new T.CylinderGeometry(.5,.5,1,14):type==='block'?new RoundedBoxGeometry(1,1,1,1,.04):type==='barrel'?new T.CylinderGeometry(.46,.5,1,16):new T.CylinderGeometry(.06,.5,1,12)
   const m=new T.InstancedMesh(g,surface(type),set.length);m.castShadow=m.receiveShadow=true;m.frustumCulled=false
   m.instanceMatrix.setUsage(T.DynamicDrawUsage);layer.add(m)
   batches.push({set,m})
  }
 }
 return {
 reset(){for(const e of gates)e.done=false;for(const p of props){p.broken=false;p.at=Infinity}},
 update(time,s){
  for(const {m,set} of batches){
   let n=0
   for(const p of set){
    if(abs(-p.z-s)>(world.quality==='Low'?340:410))continue
    const t=min(5,max(0,time-p.at)),u=(1-exp(-1.28*t))*.78
    const x=p.x+(t?p.vx*u:0),z=p.z-(t?p.vz*u:0)
    const y=t?world.ground(x,-z)+max(0,t*(p.vy-4.905*t))+.42*abs(sin(t*7))*exp(-t*1.4):p.y
    obj.position.set(x,y+(t?T.MathUtils.lerp(p.h,p.d,min(1,t*2)):p.h)*.5,z)
    obj.rotation.set(t?Math.PI*(1.5+Math.floor(p.vy*.35))*min(1,u*1.3):0,t?p.vx*u:0,0)
    obj.scale.set(p.w,p.h,p.d);obj.updateMatrix();m.setMatrixAt(n++,obj.matrix)
   }
   m.count=n;m.visible=n>0
   if(n){
    m.instanceMatrix.clearUpdateRanges();m.instanceMatrix.addUpdateRange(0,n*16);m.instanceMatrix.needsUpdate=true
   }
  }
 }
}
}
