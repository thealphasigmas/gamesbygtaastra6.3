import * as T from 'three'

const {sin,cos,PI,max,min,exp,sqrt,hypot}=Math
const smooth=T.MathUtils.smoothstep
const random=seed=>()=>((seed=seed*16807%2147483647)/2147483647)

// Render the irregular limbs and pitted regolith once. Apparent diameters
// and orbital speeds are exaggerated for the compressed expedition clock.
const atlases=[]
function satellite(i){
 if(atlases[i])return atlases[i]
 const c=document.createElement('canvas');c.width=c.height=144
 const p=c.getContext('2d'),rand=random(357+i)
 p.translate(72,72);p.scale(58,48)
 p.beginPath()
 for(let j=0;j<=96;j++){
  const a=j*PI/48,r=1+.043*cos(3*a+i)+.088*sin(2*a)+.029*sin(7*a+i)+.019*cos(13*a)+.01*rand()
  p.lineTo(cos(a)*r,sin(a)*r)
 }
 p.closePath();p.clip()
 const ramp=p.createRadialGradient(.59,-.44,0,.2,-.19,1.24)
 ramp.addColorStop(0,'#ffecd4');ramp.addColorStop(.4,'#b7a698');ramp.addColorStop(.78,'#686064');ramp.addColorStop(1,'#37323e')
 p.fillStyle=ramp;p.fillRect(-1.5,-1.5,3,3)
 for(let j=0;j<36;j++){
  p.beginPath();p.moveTo(-1,-.4+j*.035);p.quadraticCurveTo(-.35,-.27+j*.031,1,-1+j*.023)
  p.strokeStyle=j%2?'#43363639':'#fff8e428';p.lineWidth=.008;p.stroke()
 }
 function crater(x,y,r){
  p.save();p.translate(x,y);p.scale(r,r*.85)
  const w=p.createLinearGradient(-.6,.65,.8,-.8)
  w.addColorStop(0,'#fff2db');w.addColorStop(.62,'#796b65');w.addColorStop(1,'#352c2b')
  p.fillStyle=w;p.beginPath();p.arc(0,0,1,0,7);p.fill()
  p.lineWidth=.09;p.strokeStyle='#fff2db88';p.stroke();p.restore()
 }
 for(let j=0;j<110;j++)crater(rand()*2-1,rand()*2-1,.013+.1*rand()**5)
 if(!i)crater(.43,-.27,.34)
 for(let j=0;j<1900;j++){
  p.fillStyle=j%2?'#38211238':'#ffffee36';p.fillRect(rand()*2-1,rand()*2-1,.019,.019)
 }
 return atlases[i]=c
}

export function moons(c,cam,f,g){
 const focal=384*cam.projectionMatrix.elements[5],stretch=4/(3*cam.aspect)
 const project=v=>v.clone().multiplyScalar(80).add(cam.position).project(cam)
 const dusk=exp(-(((f.elevation-3)/8)**2))
 const pos=project(f.sun)
 if(dusk>.01&&pos.z<1&&pos.z>0&&Math.abs(pos.x)<2&&Math.abs(pos.y)<2){
  const y=384-384*pos.y,horizon=384+focal*Math.tan(Math.asin(T.MathUtils.clamp(cam.getWorldDirection(new T.Vector3()).y,-1,1)))
  c.save()
  c.beginPath();c.rect(0,0,1024,max(0,horizon));c.clip()
  c.translate(512+512*pos.x,y);c.scale(stretch,1)
  const r=min(1050,focal*.92)
  const veil=c.createRadialGradient(0,0,0,0,0,r)
  veil.addColorStop(0,'#ecfaff');veil.addColorStop(.045,'#bee2ff')
  veil.addColorStop(.25,'#5a9ae1bb');veil.addColorStop(.54,'#567aac6c');veil.addColorStop(1,'#4a70ac00')
  c.globalAlpha=dusk*(1-f.opacity*.86)*f.daylight
  c.fillStyle=veil;c.fillRect(-r,-r,2*r,2*r)
  if(f.elevation>2.8){c.fillStyle='#faffff';c.beginPath();c.arc(0,0,max(2,focal*.0034),0,7);c.fill()}
  c.restore()
 }
 for(let i=0;i<2;i++){
  // Opposite apparent directions as observed from a rotating surface.
  const phase=i?2.63-g.time*.0049:.31+g.time*.014
  const v=new T.Vector3(-cos(phase),sin(phase),.08).normalize()
  v.applyAxisAngle(new T.Vector3(0,1,0),i?1.34:-1.09)
  if(v.y<.115)continue
  const q=project(v)
  if(q.z>=1||q.z<=0||Math.abs(q.x)>1.1||Math.abs(q.y)>1.1)continue
  const radius=focal*(i?.0065:.016)*(.82+.25*v.y)
  c.save()
  c.translate(512+512*q.x,384-384*q.y);c.scale(stretch,1)
  c.rotate(i?.9:-.4+phase*.23)
  c.globalAlpha=(1-f.opacity**1.4)*(1-.38*f.daylight)*smooth(v.y,.115,.25)*(1-smooth(v.dot(f.sun),.91,.996))
  c.drawImage(satellite(i),-radius,-radius,2*radius,2*radius)
  c.restore()
 }
}

// Coordinates describe the exposed faces of the fixed mesas in badlands.
const scarps=[[-49,-65,9,22,0,1],[-32,-72,8,18,0,1],[152,52,8,26,-1,0],
 [-155,146,16,13,0,-1],[36,-54,7,5,0,1],[83,31,14,7,-1,0],
 [-87,17,18,11,1,0],[17,83,11,18,0,-1],[-22,96,13,10,0,-1]]
export function quakes(parent,height){
 const debris=[],rand=random(21014)
 const rock=new T.MeshStandardMaterial({color:0x85553e,roughness:.98,flatShading:true})
 for(const [cx,cz,r,h,nx,nz] of scarps){
  const face=new T.Group();parent.add(face)
  for(let j=0;j<9;j++){
   const geo=new T.IcosahedronGeometry(1,0),p=geo.attributes.position
   for(let n=0;n<p.count;n++){
    const k=.91+.17*sin(p.getX(n)*32+p.getZ(n)*23+j)
    p.setXYZ(n,p.getX(n)*k,p.getY(n)*k*.8,p.getZ(n)*k*.72)
   }
   geo.computeVertexNormals()
   const mesh=new T.Mesh(geo,rock),s=.09+rand()**2*.48,across=(rand()-.5)*r*1.32
   mesh.scale.setScalar(s);mesh.castShadow=true;mesh.visible=false;face.add(mesh)
   const x=cx+r*.83*nx+across*nz,z=cz+r*.83*nz-across*nx
   const y=h*(.46+.39*rand()),fall=sqrt(2*y/3.71),delay=.25+rand()*2.7,speed=1.35+2*rand()
   debris.push({mesh,cx,cz,x,z,nx,nz,s,y,fall,delay,speed})
  }
 }
 let last=-1
 return (g,cam)=>{
  const cycle=Math.floor((g.time-42)/174)
  const t=g.time-42-cycle*174
  if(cycle<0){last=-1;for(const a of debris)a.mesh.visible=false;return}
  if(cycle!==last){
   last=cycle
   if(!g.menu&&!g.survey&&!g.warned&&g.time>g.until){g.note='Marsquake · Keep clear of cliff faces';g.until=g.time+4}
  }
  if(t<7&&!g.survey&&!g.menu){
   const strength=smooth(t,0,.5)*(1-smooth(t,2,7))*(g.driving?.56:1)
   cam.position.y+=strength*(.021*sin(t*47)+.013*sin(t*65))
   cam.rotateZ(strength*(.009*sin(t*24)+.006*cos(t*41)))
   cam.rotateX(strength*.005*sin(t*29))
  }
  for(const a of debris){
   const {mesh,cx,cz,x,z,nx,nz,s,y,fall,delay,speed}=a,u=t-delay
   mesh.visible=u>=0&&hypot(g.x-cx,g.z-cz)<90
   if(!mesh.visible)continue
   // Ballistic descent, then two diminishing hops and a short roll.
   const k=max(0,u-fall),travel=speed*(min(fall,u)+1.05*(1-exp(-k*.96)))
   const px=x+nx*travel,pz=z+nz*travel
   const hop=(start,len)=>max(0,1.855*(k-start)*(len-k+start))
   const altitude=max(0,y-1.855*u*u)+hop(0,fall*.32)+hop(fall*.32,fall*.135)
   mesh.position.set(px,height(px,pz)+s*.64+altitude,pz)
   mesh.rotation.set(nz*travel/s*.4,delay,-nx*travel/s*.4)
  }
 }
}
