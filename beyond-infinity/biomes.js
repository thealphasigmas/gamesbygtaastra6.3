// Fictional field-scale transects, in game metres. The same curves describe
// the collision envelope and the sculpted wall profiles.
import * as T from 'three'
const {min,max,sin,cos,hypot,abs,floor,PI}=Math
const smooth=(a,b,x)=>T.MathUtils.smoothstep(x,a,b)
const rng=seed=>()=>((seed=seed*16807%2147483647)/2147483647)
const spine=z=>51+1.25*sin((z+163)*.18)
const river=x=>-48+4*sin((x+172)*.085)+1.3*sin((x+172)*.21)
const gorge=x=>8.7+1.6*cos(.16*x)+1.4*sin(.26*x)
const frost=(x,z)=>hypot((x-70)*.91,z-208)+2.1*sin(.19*x+.13*z)+1.2*sin(.53*z-.27*x)

// Mineral beds, grain and warped seams at several wavelengths.
function minerals(ice){
 const random=rng(ice?344:7619),w=384
 const grid=Float32Array.from({length:128**2},random)
 const pixels=new Uint8ClampedArray(w*w*4)
 const n=(x,y)=>{
  const i=floor(x),j=floor(y),r=x-i,t=y-j
  const pick=(a,b)=>grid[(a&127)+((b&127)<<7)]
  return (1-t)*((1-r)*pick(i,j)+r*pick(i+1,j))+t*((1-r)*pick(i,j+1)+r*pick(i+1,j+1))
 }
 for(let y=0,p=0;y<w;y++)for(let x=0;x<w;x++,p+=4){
  const warp=n(x*.008,y*.02),u=x+11*warp,v=y+12*warp+2*n(x*.07,y*.12)
  const bed=n(.006*u,v*.069),dust=n(.16*u,.32*v),chips=n(.08*u,.08*v)
  const vein=1-smooth(0,.038,abs(n(u*.011,v*.021)-.48))
  const fissure=1-smooth(0,.036,abs(n(u*.025,.005*v)-.42))
  const k=.50+.3*bed+.21*chips+.19*dust+.21*random()+.16*vein-(ice?.10:.29)*fissure
  if(ice){
   const h=(1-smooth(.002,.021,abs(n(.017*v+.12*chips,.013*u)-.46)))*.6
   pixels[p]=174*k+28-91*h
   pixels[p+1]=195*k+24-65*h
   pixels[p+2]=212*k+25-42*h
  }else{
   pixels[p]=172*k+16*bed
   pixels[p+1]=102*k+28*bed
   pixels[p+2]=75*k+31*bed
  }
  pixels[p+3]=255
 }
 const map=new T.DataTexture(new Uint8Array(pixels.buffer),w,w)
 map.wrapS=map.wrapT=T.MirroredRepeatWrapping;map.colorSpace=T.SRGBColorSpace
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.needsUpdate=true
 return map
}
function batch(parent,map,color,roughness=.94){
 const P=[],C=[],U=[],I=[]
 function add(x,y,z,u,v,b){
  P.push(x,y,z);U.push(u,v);C.push(b,b,b)
  return P.length/3-1
 }
 function grid(w,h,point,flip=false){
  const first=P.length/3
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
   point(i,j)
   if(j&&i){
    const n=first+j*(w+1)+i,a=n-w-2,b=a+1,c=n-1
    if(flip)I.push(a,c,b,b,c,n)
    else I.push(a,b,c,b,n,c)
   }
  }
 }
 function finish(){
  const geo=new T.BufferGeometry()
  for(const [key,array,size] of [['position',P,3],['uv',U,2],['color',C,3]])geo.setAttribute(key,new T.Float32BufferAttribute(array,size))
  geo.setIndex(I);geo.computeVertexNormals();geo.computeBoundingSphere()
  const mat=new T.MeshStandardMaterial({color,map,bumpMap:map,bumpScale:.084,vertexColors:true,roughness,side:T.DoubleSide})
  const mesh=new T.Mesh(geo,mat);mesh.castShadow=mesh.receiveShadow=true
  parent.add(mesh)
  return mesh
 }
 return {add,grid,finish}
}

function tube(parent,map,height){
 const random=rng(117),rock=batch(parent,map,0xaaaabb),dust=batch(parent,map,0x847776)
 // Paired inner and outer vaults, joined by a broken rock lip at each mouth.
 const inner=[],outer=[],segments=22,steps=38
 for(let k=0;k<=steps;k++){
  const z=-144-k,c=spine(z),y=height(c,z),a=[],b=[]
  for(let i=0;i<=segments;i++){
   const t=i*PI/segments,ripple=.42*sin(5*t+.66*k)+.23*cos(11*t-.34*k)+.34*random()
   const x=c+cos(t)*(5.23+ripple*.62),xo=c+12.3*cos(t)+ripple
   const h=sin(t)*(8.3+ripple+.5*sin(.53*k))
   const Y=y-2+h+(height(x,z)-y)*.8
   const yo=max(height(xo,z)-2+sin(t)*(11.2+1.3*sin(k*.26)+ripple),y-2.2+10.8*max(0,1-((xo-c)/11.8)**2)+ripple*.5)
   a.push([x,Y,z,i*.11,k*.132,.32+.43*smooth(12,19,abs(k-19))+.16*random()])
   b.push([xo,yo,z,i*.21,k*.14,.63+.47*random()])
  }
  inner.push(a);outer.push(b)
 }
 rock.grid(segments,steps,(i,j)=>rock.add(...inner[j][i]))
 rock.grid(segments,steps,(i,j)=>rock.add(...outer[j][i]),true)
 for(const k of [0,steps])rock.grid(segments,3,(i,j)=>{
  const a=inner[k][i],b=outer[k][i],f=j/3
  const x=a[0]*(1-f)+b[0]*f,y=a[1]*(1-f)+b[1]*f
  rock.add(x,y,a[2]+sin(PI*f)*(k?-1:1)*(.2+random()),x*.13,y*.15,.61+.45*random())
 },k!==0)
 dust.grid(16,40,(i,j)=>{
  const x=43+i,z=-183+j
  dust.add(x,height(x,z)+.024,z,x*.16,z*.16,.39+.57*smooth(12,20,abs(j-20)))
 },true)
 rock.finish();dust.finish()
}
function chasm(parent,map,height){
 const rand=rng(547)
 for(const side of [-1,1]){
  const face=batch(parent,map,side===1?0xeed8cd:0xfff8e7)
  // Colluvial apron, vertical fault blocks and resistant ledges ending in
  // a broken rim. Broken bedding varies gradually along each canyon wall.
  const layers=[[-.12,0,.46],[.07,.75,.69],[.17,3,.88],[.22,3.6,.69],[.23,3,.93],[.30,3.1,.85],[.34,4.7,.62],[.36,4.2,1],[.47,4.6,.82],[.49,5.5,.62],[.52,5,1.13],[.66,5.6,.93],[.69,7.4,.65],[.70,6.3,.89],[.76,7.2,.86],[.77,8.1,.69],[.80,7.8,1.14],[.93,9,.79],[.96,8.3,.88],[1,8.8,1.13],[1,12,1.08],[.87,15,.94],[.52,18,.92],[-.15,19,.62]]
  face.grid(88,layers.length-1,(i,j)=>{
   const x=-227+i*1.25,[f,off,tone]=layers[j]
   const taper=1-smooth(43,56,abs(x+172))
   const tower=31+6*sin(.19*x+side)+3.8*cos(.4*x)+1.2*sin(.94*x)+4*side
   const joint=.73+.24*abs(cos(x*.32+.8*side))+.16*rand()
   const d=gorge(x)+off+.44*rand()+.34*sin(i+j*.48)+off*(joint-.9)*.77
   const z=river(x)+side*d
   const a=height(x,z),sway=1.75*sin(x*.063+j*.091)+.32*rand()
   const y=f<0?a-2.3:(a*(1-f)+f*tower+sway)*taper+(1-taper)*(a-2.1)
   face.add(x,y,z,(x+.54*z)*.093,(y+.05*x+.05*off)*.15,tone*joint)
  },side===1)
  face.finish()
 }
}

function polar(parent,map,height){
 const rand=rng(821),base=batch(parent,map,0xe2f1ff,.37),shelf=batch(parent,map,0xbce6ff,.29)
 const floes=[]
 base.grid(52,48,(i,j)=>{
  const x=18+2*i,z=160+2*j,r=frost(x,z)
  const ablation=smooth(30,40,r)
  base.add(x,height(x,z)+.063-.81*ablation,z,(x+.34*z)*.042+.12*sin(z*.27),(z-.25*x)*.048+.12*cos(x*.31),.99+.12*rand()-.39*ablation)
 },true)
 base.finish()
 // Fractured ice cliffs around the edge of the cap leave a direct approach
 // from camp between two calved tongues on the north side.
 for(let i=0;i<68;i++){
  const a=2*PI*i/68,r=31+8*rand()
  const x=70+1.11*r*sin(a),z=208+r*cos(a)
  if(z<208&&abs(x-70)<11)continue
  const radius=1.9+rand()*3.4,H=2+rand()**1.6*11
  const Y=height(x,z),fracture=rand()*1.4,lean=rand()*1.9-1
  floes.push([x,z,radius])
  const rim=Array.from({length:7},(_,u)=>{
   const phi=u*2*PI/7+fracture
   return [cos(phi),sin(phi),rand()*.31+.74,rand()*.3+.78]
  })
  shelf.grid(7,5,(u,v)=>{
   const [dx,dz,b,c]=rim[u%7],s=[1,.95,.93,.79,.71,0][v]*radius*b
   const X=x+s*dx+lean*v*.27,Z=z+s*dz
   const h=[-2,H*.12,H*.62,H*.83,H*.97,H][v]
   const y=v?Y+h*(1+.16*dx+.12*dz)+(v===5?0:.18*rand()):height(X,Z)-1.8
   shelf.add(X,y,Z,(X+.57*Z)*.09,(y+Z*.1)*.095,c*(.74+v*.068))
  },true)
 }
 shelf.finish()
 return floes
}
export function biomes(outside,height,g){
 const rock=minerals(false),ice=minerals(true)
 const cave=new T.Group(),canyon=new T.Group(),cap=new T.Group()
 outside.add(cave,canyon,cap)
 tube(cave,rock,height);chasm(canyon,rock,height)
 const floes=polar(cap,ice,height)
 g.biomeTest=(x,z,p=.31)=>{
  if(abs(z+163)<19+p){
   const d=abs(x-spine(z))
   if(d>4.72-p&&d<12.64+p)return true
  }
  if(abs(x+172)<54+p){
   const r=abs(z-river(x)),w=gorge(x)
   if(r>w-p&&r<w+19+p)return true
  }
  return abs(x-70)<56+p&&abs(z-208)<50+p&&floes.some(([a,b,r])=>hypot(x-a,z-b)<r+p)
 }
 return function update(g,cam){
  g.inCave=!g.inside&&!g.survey&&abs(g.z+163)<19&&abs(g.x-spine(g.z))<5.2
  // Keep the skyline when viewed from the basin. Cull distant ice and floor
  // detail under the dust horizon, especially in software rendering.
  const reach=g.front>.68?110:310,x=cam.position.x,z=cam.position.z
  cave.visible=hypot(x-51,z+163)<reach
  canyon.visible=hypot(x+172,z+48)<reach+68
  cap.visible=hypot(x-70,z-208)<reach+50
 }
}
