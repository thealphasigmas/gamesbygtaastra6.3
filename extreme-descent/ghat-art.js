import * as T from 'three'
const {sin,cos,PI,abs,min,max,floor,round}=Math
const seed=k=>{const v=sin(k*27.319+17.72)*14336.74;return v-floor(v)}
import {crownTexture} from './alpine.js'
const foliageCache=[]
function treeMap(i,snow){
 if(snow)return crownTexture(i,true)
 if(!foliageCache[i]){
  const canvas=document.createElement('canvas');canvas.width=448;canvas.height=512
  const c=canvas.getContext('2d');let k=i*1557
  const rnd=()=>seed(++k),stroke=(x,y,a,b,r,col)=>{c.strokeStyle=col;c.lineWidth=r;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()}
  c.lineCap='round'
  const branches=[]
  for(let n=0;n<23;n++){
   const side=n%2?1:-1,y=242-rnd()*144,x=224+side*(.5+rnd()*.5)*(y*.55+21),u=224+side*28
   stroke(224,356,u,y+60,9,'#433a28');stroke(u,y+60,x,y,4,'#635038')
   branches.push([x,y],[x*.65+79,y-32*rnd()])
  }
  for(let n=0;n<12;n++)stroke(215+n*1.4,512,221+n*.42,244,3,['#3c3026','#463a29','#534630'][floor(rnd()*3)])
  for(const [cx,cy] of branches){
   for(let b=0;b<6;b++){
    const x=cx+52*rnd()-26,y=cy+45*rnd()-22,l=1.22-y*.002+rnd()*.32
    for(let j=0;j<140;j++){
     const a=rnd()*PI*2,r=Math.sqrt(rnd())*35
     const t=(.60+rnd()*.48-sin(a)*.18)*l
     c.fillStyle='rgb('+floor(87*t)+','+floor(122*t)+','+floor(65*t)+')'
     c.beginPath();c.ellipse(x+cos(a)*r,y+sin(a)*r*.65,1+rnd()*3,3+rnd()*6,a,0,PI*2);c.fill()
    }
   }
  }
  foliageCache[i]=canvas
 }
 const tex=new T.CanvasTexture(foliageCache[i]);tex.colorSpace=T.SRGBColorSpace;return tex
}
function mountainMaterial(vertexColors=true){
 const mat=new T.MeshLambertMaterial({vertexColors,side:T.DoubleSide})
 mat.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 terrainPoint;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nterrainPoint=(modelMatrix*vec4(position,1.)).xyz;')
  s.fragmentShader='varying vec3 terrainPoint;\nfloat hash8(vec2 x){vec3 p=fract(x.xyx*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}\nfloat n8(vec2 p){vec2 f=fract(p),i=floor(p); f=f*f*(3.-2.*f);return mix(mix(hash8(i),hash8(i+vec2(1.,0.)),f.x),mix(hash8(i+vec2(0.,1.)),hash8(i+1.),f.x),f.y);}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 uv8=terrainPoint.xz+vec2(.39,1.4)*terrainPoint.y;
    float s8=n8(uv8*.31)*.42+n8(uv8*1.63)*.24+n8(uv8*.07)*.36;
    diffuseColor.rgb*=.54+s8*.95;`)
 }
 return mat
}

function asphalt(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512
 const g=canvas.getContext('2d')
 for(let j=0;j<512;j++){
  const a=57+5*sin(j*.094)+3*sin(j*.165)-8*cos((j+3)*.049)+seed(j)*4
  g.fillStyle='rgb('+a+','+(a+5)+','+(a+9)+')';g.fillRect(j,0,1,512)
 }
 for(let j=0;j<23000;j++){g.fillStyle=j%3?'#11131533':'#f6eacb15';g.fillRect(512*seed(3*j),512*seed(3*j+1),2,seed(3*j+2)*3)}
 for(const x of [34,478,136,376]){g.fillStyle=x%2===0&&x!==136&&x!==376?'#ebe5cd':'#b0ac9e6b';g.fillRect(x-2,0,4,512)}
 g.fillStyle='#ffcc55';g.fillRect(253,0,6,181);g.fillRect(253,256,6,181)
 const t=new T.CanvasTexture(canvas);t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
export function landscape(layer,w,cfg){
 const {id,points,width,at,length}=w,low=cfg.quality==='Low',ice=id===5,arid=id===6||id===7,coast=id===8,half=width/2
 const grass=ice?0xc3d1dd:arid?0xa98865:id===4?0x758541:0x49613b,rock=ice?0x76808a:arid?0x87654d:0x4b5045
 const material=new T.MeshStandardMaterial({map:asphalt(),roughness:.87,side:T.DoubleSide})
 const base=mountainMaterial()
 const road=(p,q,h=0)=>[p.x+p.cs*q,p.y+h+w.profile(p.s,q),p.z+p.sn*q]
 // Bound the active strips. Low-detail banks continue down the valley.
 function strip(g,m){
  const o=new T.Mesh(g,m);o.receiveShadow=true;o.frustumCulled=false;layer.add(o);return o
 }
 const tarmac=w.roadSurface=strip(new T.BufferGeometry(),material),banks=strip(new T.BufferGeometry(),base)
 function mesh(o,xyz,uv,rgb,faces){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(faces)
  if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  if(rgb)g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.computeVertexNormals();o.geometry.dispose();o.geometry=g
 }
 const mat=new T.MeshStandardMaterial({roughness:.82}),basic=new T.MeshBasicMaterial(),unit=new T.BoxGeometry(),boulder=new T.DodecahedronGeometry(1,0)
 const batches=[],helper=new T.Object3D(),color=new T.Color()
 function batch(geo,m,n,cast=false){
  const objs=new T.InstancedMesh(geo,m,n);objs.count=0;objs.frustumCulled=false;objs.castShadow=cast;objs.receiveShadow=true;layer.add(objs);batches.push(objs)
  return (p,q,h,sx,sy,sz,c,rot=0,tilt=0)=>{
   if(objs.count>=n)return
   helper.position.set(...road(p,q,h));helper.rotation.set(tilt,-p.a+rot,0,'YXZ');helper.scale.set(sx,sy,sz);helper.updateMatrix()
   objs.setMatrixAt(objs.count,helper.matrix);objs.setColorAt(objs.count++,color.set(c))
  }
 }
 const beam=batch(unit,mat,3000),object=batch(unit,mat,1100,true),stone=batch(boulder,mat,1000),lamp=batch(unit,basic,700)
 const groves=Array.from({length:3},(_,i)=>batch(new T.PlaneGeometry(),new T.MeshLambertMaterial({map:treeMap(i,ice),alphaTest:.38,side:T.DoubleSide,emissive:0x0e1412}),720,!low))
 const sheet=new T.MeshStandardMaterial({color:0xa5c9df,roughness:.14,metalness:.25,transparent:true,opacity:.56,depthWrite:false})
 const pool=batch(unit,sheet,410)
 const chevron=document.createElement('canvas');chevron.width=chevron.height=128
 const g=chevron.getContext('2d');g.fillStyle='#ffd444';g.fillRect(0,0,128,128);g.fillStyle='#141c1c';g.beginPath()
 for(const [x,y] of [[12,0],[72,0],[122,64],[72,128],[12,128],[62,64]])g.lineTo(x,y)
 g.fill();const tex=new T.CanvasTexture(chevron);tex.colorSpace=T.SRGBColorSpace
 const sign=batch(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}),130)
 const water=new T.Mesh(new T.PlaneGeometry(2600,2600),new T.MeshStandardMaterial({color:coast?0x307d88:0x334e41,roughness:coast?.28:.9}))
 water.rotation.x=-PI*.5;layer.add(water)
 const mountain=new T.Group();layer.add(mountain)
 const origins=[]
 for(let j=0;j<3;j++){
  const xyz=[],colors=[],faces=[],c=new T.Color(ice?0x94a8b6:arid?0xad866c:0x425e5c)
  for(let i=0;i<=480;i++){
   const a=i*PI/240,r=440+j*332+sin(a*5)*73,h=44+j*75+41*sin(4*a+j)+25*sin(a*13)+8*sin(39*a+j)+2.5*sin(a*87)+seed(i)*3
   for(let k=0;k<=6;k++){
    const f=k/6,R=r*(.55+.45*f)+sin(19*a+k*.27)*15
    xyz.push(R*sin(a),-320+(320+h)*f,R*cos(a))
    const col=c.clone().lerp(new T.Color(0xdde9ef),ice&&f>.8?.62:.09*j).multiplyScalar(.76+.21*f+.16*seed(i+k))
    colors.push(col.r,col.g,col.b)
    if(k&&i){const v=i*7+k;faces.push(v-8,v-7,v,v-8,v,v-1)}
   }
  }
  const o=new T.Mesh(new T.BufferGeometry(),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));mountain.add(o);mesh(o,xyz,null,colors,faces);origins.push(o)
 }
 let last=-1000
 function stream(s){
  last=s
  for(const o of batches)o.count=0
  const start=max(0,floor((s-246)/2)),end=min(points.length-1,start+(low?310:490))
  const xyz=[],uv=[],faces=[],rgb=[],env=[],idx=[]
  function quad(a,b,c,d,shade,amount=1){
   const n=env.length/3;env.push(...a,...b,...c,...d)
   color.set(shade).multiplyScalar(amount)
   for(let j=0;j<4;j++)rgb.push(color.r,color.g,color.b)
   idx.push(n,n+1,n+3,n+1,n+2,n+3)
  }
  for(let i=start;i<=end;i++){
   const p=points[i],a=at(p.s+2),nr=seed(i+id*73),t=p.s/16,slope=Math.atan(p.slope)
   const k=xyz.length/3
   xyz.push(...road(p,-half),...road(p,half));uv.push(0,t,1,t)
   if(i>start)faces.push(k-2,k-1,k,k,k-1,k+1)
   if(i===end)break
   const edge=half+9*p.split,edge2=half+9*a.split
   if(p.split||a.split)quad(road(p,half),road(p,edge),road(a,edge2),road(a,half),0x9c805b,.82+nr*.24)
   const bridge=p.feature==='bridge',tunnel=p.feature==='tunnel'
   for(const side of [-1,1]){
    const q=side<0?-half:edge,q2=side<0?-half:edge2
    const wall=Math.sign(p.cs||.01)*side<0&&!p.curve
    const dh=wall?11+3*sin(p.s*.05):-13
    if(!bridge){
     quad(road(p,q,-.025),road(a,q2,-.025),road(a,q2+side*2,-.2),road(p,q+side*2,-.2),grass,.84+nr*.25)
     quad(road(p,q+side*2,-.2),road(a,q2+side*2,-.2),road(a,q2+side*19,dh),road(p,q+side*19,dh),wall?rock:grass,.91+nr*.11)
     if(i%3===0&&wall){
      stone(p,q+side*(6+nr),2.5,3.5+nr,5+nr*6,4+nr,rock,nr*2)
      if(i%9===0&&p.feature==='falls')pool(p,q+side*2.9,5,1.5,11,1.9,0xd2ebef,0,.04)
     }
    }else if(i%12===0)beam(p,q*.74,-23,1.2,46,1.2,0x777675)
    const bend=p.curve||0,rail=side<0?-half+.15:edge-.15
    const dq=(side<0?0:edge2-edge),dl=2-(a.a-p.a)*(rail||0)
    const between={...p,x:(p.x+a.x)*.5,z:(p.z+a.z)*.5,y:(p.y+a.y)*.5,a:(p.a+a.a)*.5,sn:sin((p.a+a.a)*.5),cs:cos((p.a+a.a)*.5)}
    beam(between,rail+dq/2,.59,.17,.29,Math.hypot(dl,dq)+.065,0x9ba7a6,-Math.atan2(dq,dl),slope)
    if(i%2===0){
     beam(p,rail,.38,.16,.8,.16,0x4b5154)
     if(i%4===0)lamp(p,rail,.83,.16,.14,.18,side===1?0xff9645:0xffefbf)
    }
    if(bend&&side===-bend&&i%5===0){
     object(p,rail,1.14,.075,2.3,.075,0x484641)
     sign(p,rail,1.82,1.35,1.35,1,0xffffff,bend<0?PI-.35:.35)
    }
    if(tunnel){
     if(i%3===0){object(p,q,3,.46,6,.66,0x898a84);lamp(p,side*4,5.82,1.5,.07,.41,0xffdda0)}
     if(side===1)object(p,0,6.2,width+1,.64,2.32,0x605f60,0,slope)
    }else if(!bridge&&i%(low?6:3)===0&&nr>.08){
     const pos=q+side*(1.52+nr),h=3.4+nr*4
     if(arid||ice&&nr<.4)stone(p,pos,.2,nr+1.1,.6+nr*2,nr+1,rock,nr*6)
     else{
      const size=h*1.56,kind=floor(seed(i)*3),shade=ice?0xfafaff:[0xb5d4b2,0xc1d5b4,0xc6ddc9][kind]
      for(let j=0;j<(low?2:3);j++){
       const rot=j*PI/(low?2:3)+nr*1.5
       groves[kind](p,pos+side*.86,size*.5-.7,(ice?.62:1)*size,size,1,shade,rot)
      }
      if(!low){
       groves[(kind+1)%3](p,pos,.25,4.5,3.1,1,shade,.8)
       groves[kind](p,pos+side*5,wall?6.4:1.1,13,12,1,shade,-.46)
      }
     }
    }
   }
   if(w.wet(p,2))pool(p,half*.4,.008,half*.78,.014,2.2,0x819da9,0,slope)
   if(p.split>.84&&p.s%4===0&&p.s<length-55){
    object(p,half,.47,.46,.95,.46,0x323634)
    lamp(p,half,.72,.48,.24,.48,0xff7626)
   }
   if(p.split>.45&&i%2===0)lamp(p,half,.018,.18,.028,1.5,0xffb348,0,slope)
   if(w.job===11&&p.feature==='pools'&&i%5===1)lamp(p,0,.026,width-.55,.032,.71,0xf8c341,0,slope)
   if(p.s===length-20||p.s===length||p.s%500===0&&p.s>20){
    const finish=p.s===length
    if(finish||p.s%500===0){for(const q of [-half,half])object(p,q,3,.29,6,.33,0x343b39);lamp(p,0,5.83,width,.35,.4,finish?0xff9b48:0x71deb7)}
    if(finish||w.job===10)lamp(p,0,.015,width,.02,.39,0xffd266)
   }
  }
  for(const o of w.rocks)if(o.s>start*2&&o.s<end*2){
   const p=at(o.s);stone(p,o.side*width*.29,.56,1.5,1.12,1.53,0x755749,.42)
   for(let k=-1;k<2;k++)lamp(p,o.side*width*.29+k*1.25,1.1,.14,.6,.16,0xff8030)
  }
  for(const o of batches){o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true}
  mesh(tarmac,xyz,uv,null,faces);mesh(banks,env,null,rgb,idx)
 }
 const chase=w.job===7||w.job===8
 const front=chase?new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({color:w.job===7?0xd0e4f7:0x397597,roughness:w.job===7?.81:.28}),60):null
 if(front){front.frustumCulled=false;layer.add(front)}
 w.update=(_,dt,time,sim)=>{
  const p=sim.position,s=w.locate(p.x,p.z).s
  if(abs(s-last)>130)stream(s)
  if(front){
   const head=sim.front??w.front
   front.visible=head>0&&s-head<240
   if(front.visible)for(let n=0;n<60;n++){
    const o=at(max(0,head-floor(n/6)*3.5)),q=(n%6-2.5)*width*.21
    const h=(w.job===7?1.98:.83)+sin(time*5+n)*.46
    helper.position.set(...road(o,q,h*.4));helper.scale.set(2.8,h,3.55);helper.rotation.set(time*.5,n,n*.3)
    helper.updateMatrix();front.setMatrixAt(n,helper.matrix);front.instanceMatrix.needsUpdate=true
   }
  }
  mountain.position.copy(p);water.position.set(p.x,p.y-58,p.z);sheet.opacity=.46+.07*sin(time*3.4)
 }
 stream(6)
}
