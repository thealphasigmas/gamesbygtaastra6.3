import * as T from 'three'
export function stunts(layer,w){
 const base=w.ground
 const ramps=w.ramps=[]
 w.targets=[];w.hitTargets=new Set();w.stuntScore=w.targetsHit=0
 for(let i=0;i<5;i++){
  const lip=790+i*960
  w.events.push({s:lip-65,kind:"stunt",name:"Left kicker · Centre straight"})
  const s=lip
  w.events.push({s,kind:'stunt',name:'Left bypass · Jump ↑ · Roll ↗'})
  for(const mode of [0,1,2]){
   const roll=mode===1,side=mode===2,s=side?lip-65:lip
   const x=side?-5.55:roll?6.45:0,b=side?1.76:roll?1.75:3.3,len=side?21:roll?19:28,h=side?2.98:roll?2.45:[3.6,4,3.2,4.4,4.7][i]
   const rise=(u,q)=>h*(u/len)**2*(roll?1+.52*q/b:1)
   ramps.push({s,x,b,len,rise,roll,side})
   const goal=s+(side?76:roll?55:[74,86,68,96,98][i]),t={lip:s,x,s:goal,width:b+.55,depth:side?18:24}
   w.targets.push(t)
   const pos=[],colors=[]
   function quad(a,b,c,d,col){
    const color=new T.Color(col)
    for(const v of [a,b,c,a,c,d]){pos.push(...v);colors.push(color.r,color.g,color.b)}
   }
   function pt(u,q,extra=0,floor=false){
    const z=s-len+u
    return [x+q,w.height(z)+(floor?0:rise(u,q)+.016+extra),-z]
   }
   for(let j=0;j<len;j++){
    const strip=(l,r,color)=>quad(pt(j,l),pt(j,r),pt(j+1,r),pt(j+1,l),color)
    strip(-b+.18,b-.18,j===len-1?'#ffe798':j%2?'#334554':'#273548')
    for(const k of [-1,1]){
     strip(k*b,k*(b-.18),j%4<2?'#ffb020':'#111827')
     quad(pt(j,k*b),pt(j+1,k*b),pt(j+1,k*b,0,true),pt(j,k*b,0,true),j%4<2?'#e45c12':'#151d25')
     if(j%5===1&&j+3<len)quad(pt(j,k*b*.78,.04),pt(j+1,k*b*.78,.04),pt(j+3,0,.04),pt(j+2,0,.04),roll?'#ff7722':'#26f7dc')
    }
   }
   quad(pt(len,-b),pt(len,b),pt(len,b,0,true),pt(len,-b,0,true),'#16202b')
   for(let j=-t.depth;j<t.depth;j+=2){
    const mark=(u,q)=>[t.x+q,w.height(t.s+u)+.055,-t.s-u]
    const color=Math.abs(j)<7?'#ffb831':'#31ffcb'
    for(const k of [-1,1])quad(mark(j,k*t.width),mark(j,k*(t.width-.24)),mark(j+2,k*(t.width-.24)),mark(j+2,k*t.width),color)
    if(j===-t.depth||j===t.depth-2||Math.abs(j)===6||j===0)quad(mark(j,-t.width),mark(j,t.width),mark(j+.58,t.width),mark(j+.58,-t.width),color)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
   const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}))
   m.receiveShadow=true;layer.add(m)
  }
 }
 w.rampAt=(x,s)=>{
  const i=Math.floor(s/960)*3+(x< -3.5?2:x>4?1:0),r=ramps[i]
  return r&&s<=r.s&&s>=r.s-r.len&&Math.abs(x-r.x)<=r.b?r:null
 }
 w.ground=(x,s)=>{
  const r=w.rampAt(x,s)
  return base(x,s)+(r?r.rise(s-r.s+r.len,x-r.x):0)
 }
}
export function wildLanding(w,sim,takeoff,s){
 if(!w.targets||s-takeoff<8)return ''
 const x=sim.position.x
 const t=w.targets.find(o=>Math.abs(o.lip-takeoff)<7&&Math.abs(o.x-x)<=o.width&&Math.abs(o.s-s)<=o.depth&&!w.hitTargets.has(o))
 if(!t)return ''
 w.hitTargets.add(t);w.targetsHit++
 const perfect=Math.abs(t.s-s)<6&&Math.abs(t.x-x)<t.width*.65
 const score=(perfect?500:200)+Math.round(s-takeoff)
 w.stuntScore+=score
 return (perfect?'Bullseye':'On target')+' · '+Math.round(s-takeoff)+' m  +'+score
}
export function drawTargets(c,w,projection,s){
 for(const t of w.targets){
  if(t.s-s>250||t.s-s< -t.depth)continue
  for(let i=t.depth;i>=-t.depth;i-=2){
   if(t.s+i<s-2)break
   const p=projection(t.s+i)
   const x=p.x+p.scale*t.x,r=t.width*p.scale
   c.fillStyle=Math.abs(i)<=6?'#ffb831':'#31ffcb'
   if(Math.abs(i)===t.depth||Math.abs(i)===6||i===0)c.fillRect(x-r,p.y,2*r,Math.max(1,.08*p.scale))
   for(const k of [-1,1])c.fillRect(x+r*k,p.y,Math.max(1,.2*p.scale),Math.max(1,.12*p.scale))
  }
 }
}
