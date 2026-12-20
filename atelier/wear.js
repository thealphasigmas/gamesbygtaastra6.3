export function build(T,id,c){
 const root=new T.Group(), V=(...a)=>new T.Vector3(...a), tau=Math.PI*2
 const mat=(color,roughness=.55,metalness=.04)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide})
 const mesh=(g,m,x=0,y=0,z=0)=>{let o=new T.Mesh(g,m);o.position.set(x,y,z);root.add(o);return o}
 const line=(p,m,r=.012,loop=false)=>mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p,loop),Math.max(2,Math.floor(p.length*1.23)),r,r<.02?5:7,loop),m)
 const A=mat(c.body), B=mat(c.accent,.36), C=mat(c.trim,.42), black=mat('#121317',.45), steel=mat('#989697',.24,.86)
 // Tileable micro-relief, baked as tangent-space normals for portable glTF.
 function canvas(w,h,paint){
   const cv=document.createElement('canvas');cv.width=w;cv.height=h
   paint(cv.getContext('2d'),w,h)
   const t=new T.CanvasTexture(cv)
   t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t
 }
 let seed=1907
 const rng=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 function finish(material,kind,rx,ry){
   const n=128,h=new Float32Array(n*n),sample=(x,y)=>h[(x&127)+(y&127)*n]
   for(let y=0;y<n;y++)for(let x=0;x<n;x++){
     const a=x*tau/8,b=y*tau/8
     const weave=.29*Math.sin(a+b)*Math.sin(a-b)+.15*Math.cos(a*2+b)
     h[x+y*n]=kind==='knit'?weave+rng()*.12:kind==='rib'?.13*Math.cos(x*tau/4)+rng()*.11:rng()*.39
   }
   if(kind==='leather')for(let j=0;j<92;j++){
      const x=rng()*n|0,y=rng()*n|0
      for(let i=-6;i<=6;i++)for(let k=-6;k<=6;k++)h[((x+i)&127)+((y+k)&127)*n]+=.53*Math.max(0,1-(i*i+k*k)/36)
   }
   function texture(normal){const t=canvas(n,n,ctx=>{
     const img=ctx.createImageData(n,n),d=img.data
     for(let y=0;y<n;y++)for(let x=0;x<n;x++){
       const k=4*(x+n*y),dx=sample(x-1,y)-sample(x+1,y),dy=sample(x,y+1)-sample(x,y-1)
       const f=127/Math.hypot(dx,dy,1)
       if(normal){d[k]=128+f*dx;d[k+1]=128+f*dy;d[k+2]=128+f}
       else d[k]=d[k+1]=d[k+2]=Math.min(255,243+sample(x,y)*26)
       d[k+3]=255
     }
     ctx.putImageData(img,0,0)
   });t.repeat.set(rx,ry);return t}
   material.normalMap=texture(true);material.map=texture(false);material.map.colorSpace=T.SRGBColorSpace
 }
 finish(A,id==='case'?'grain':'leather',4,id==='case'?8:2)
 finish(B,id==='case'?'rib':'leather',3,1)
 finish(C,id==='case'?'grain':'rib',id==='case'?2:9,1)
 if(id==='case'){
  function panel(x,y,z,w,h,r,d,m,b=.035){
    let s=new T.Shape(),a=w/2-r,l=h/2-r
    for(let i=0;i<4;i++)s.absarc(i===0||i===3?a:-a,i<2?l:-l,r-b,i*Math.PI/2,(i+1)*Math.PI/2)
    s.closePath()
    const geo=new T.ExtrudeGeometry(s,{depth:d-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:3,curveSegments:w>1?9:4})
    const uv=geo.attributes.uv,p=geo.attributes.position
    for(let i=0;i<p.count;i++)uv.setXY(i,.5+p.getX(i)/w,.5+p.getY(i)/h)
    return mesh(geo,m,x,y,z-d/2+b)
  }
  const disc=(x,y,z,r,d,m)=>{let o=mesh(new T.CylinderGeometry(r,r,d,r>.14?48:20),m,x,y,z);o.rotation.x=Math.PI/2}
  const circle=(x,y,z,r,d,m)=>mesh(new T.TorusGeometry(r,d,d>.02?10:6,r>.6?80:48),m,x,y,z)
  panel(0,0,0,2.68,5.46,.49,.45,C,.088)
  panel(0,0,.194,2.57,5.35,.428,.093,steel)
  panel(0,0,.203,2.514,5.294,.401,.11,A)
  panel(0,0,-.219,2.52,5.29,.41,.045,black,.014)
  const glass=mat('#111825',.14,.48)
  panel(0,0,-.244,2.39,5.16,.356,.015,glass,.004)
  panel(0,2.32,-.256,.8,.206,.103,.02,black,.008)
  disc(.25,2.32,-.27,.068,.01,glass)
  for(let [x,y,h] of [[-1.34,1.59,.28],[-1.34,.98,.52],[-1.34,.29,.52],[1.34,.75,.83],[1.34,-1.4,.62]])panel(x,y,0,.09,h,.04,.16,B,.024)
  for(let i=-7;i<=7;i++)if(Math.abs(i)>2)mesh(new T.CylinderGeometry(.035,.035,.02,16),black,i*.133,-2.73,0)
  mesh(new T.BoxGeometry(.48,.02,.134),black,0,-2.73,0)
  mesh(new T.BoxGeometry(.36,.012,.028),steel,0,-2.742,0)
  for(const sign of [-1,1]){
    for(let i=0;i<9;i++)mesh(new T.BoxGeometry(.014,.021,.154),C,sign*1.338,-.51-i*.058,0)
  }
  if(c.style===0){
    circle(0,-.32,.253,.85,.066,B);circle(0,-.32,.26,.716,.009,B)
    panel(0,-1.55,.266,.126,.424,.063,.046,B,.016)
  }else if(c.style===1){
    for(let [x,w] of [[.542,.33],[.822,.09],[.97,.035]])panel(x,0,.256,w,5.13,w*.48,.018,B,.005)
  }else{
    for(let dir of [-1,1])for(let i=-7;i<=5;i++){
      let p=[]
      for(let k=0;k<=96;k++){
       let x=k/40-1.2,y=.53*i+dir*x
       if(Math.abs(y)<2.57&&Math.hypot(Math.max(0,Math.abs(x)-.87),Math.max(0,Math.abs(y)-2.24))<.34&&!(x<.34&&y>1.065))p.push(V(x,y,.258))
      }
      if(p.length>=3)line([p[0],p[p.length-1]],B,.011)
    }
  }
  panel(-.479,1.86,.30,1.63,1.59,.375,.17,C,.055)
  panel(-.479,1.86,.376,1.515,1.475,.319,.064,black,.027)
  // Multicoated optics with a radial aperture, internal reflections and a studio strip.
  const iris=mat('#ffffff',.17,.22), shine=mat('#a6dafa',.12,.51)
  iris.map=canvas(256,256,g=>{
   const grad=g.createRadialGradient(127,130,3,128,128,129)
   for(const [pos,color] of [[0,'#020411'],[.31,'#070a11'],[.33,'#172440'],[.45,'#293870'],[.47,'#101723'],[.7,'#11141e'],[.8,'#293148'],[1,'#04050a']])grad.addColorStop(pos,color)
   g.fillStyle=grad;g.fillRect(0,0,256,256)
   g.beginPath();g.arc(128,128,94,3.3,5.42);g.strokeStyle='#dadfff66';g.lineWidth=5;g.stroke()
   g.beginPath();g.arc(128,128,52,.36,1.6);g.strokeStyle='#6378ffbb';g.lineWidth=8;g.stroke()
   g.translate(69,78);g.rotate(-.56);g.fillStyle='#bdedff6b';g.fillRect(-29,-11,58,22)
  });iris.map.colorSpace=T.SRGBColorSpace
  for(let [x,y] of [[-.87,2.214],[-.87,1.51],[-.154,1.862]]){
    disc(x,y,.46,.338,.128,C);circle(x,y,.515,.311,.026,steel)
    disc(x,y,.523,.296,.022,black);circle(x,y,.541,.211,.008,glass)
    disc(x,y,.537,.211,.018,glass)
    mesh(new T.CircleGeometry(.205,48),iris,x,y,.547)
    circle(x,y,.544,.235,.005,steel)
    disc(x-.047,y+.049,.552,.014,.006,shine)
  }
  disc(-.163,2.384,.425,.117,.043,steel);disc(-.163,2.384,.454,.095,.02,mat('#f6e6c5'))
  disc(-.163,1.346,.42,.102,.03,glass);disc(.07,1.365,.422,.038,.03,steel)
  circle(-.163,2.384,.463,.066,.005,steel)
  disc(.07,1.365,.439,.022,.01,black)
  // Small inlaid maker's mark.
  for(let s of [-1,1])line([V(.117*s,-2.308,.266),V(0,-2.098,.266)],steel,.018)
  line([V(-.037,-2.29,.266),V(.009,-2.211,.266)],steel,.013)
  return root
 }
 const style=+c.style||0
 // Stations describe the last from toe to heel. Width, sole rise, instep height.
 const stations=[
 [-2.63,.009,.305,.015],[-2.57,.295,.26,.17],[-2.41,.548,.177,.315],[-2.09,.745,.084,.46],[-1.63,.819,.025,.541],[-1.18,.815,.008,.59],[-.86,.784,.004,.70],[-.45,.725,.002,.977],[.05,.66,.006,1.288+style*.066],[.54,.638,.015,1.524+style*.228],[.88,.658,.031,1.49+style*.28],[1.36,.708,.056,1.29+style*.31],[1.84,.684,.075,1.256+style*.32],[2.17,.582,.086,1.336+style*.32],[2.38,.365,.096,1.36+style*.31],[2.47,.015,.102,1.27+style*.31]]
 function sample(x){
  x=Math.max(-2.63,Math.min(2.47,x))
  let i=0;while(i<stations.length-2&&x>stations[i+1][0])i++
  let a=stations[i],b=stations[i+1],prev=stations[i-1]||a,next=stations[i+2]||b,h=b[0]-a[0],u=(x-a[0])/h
  return [1,2,3].map(j=>a[j]+(b[j]-a[j])*u*u*(3-2*u)+h*u*(1-u)*((1-u)*(b[j]-prev[j])/(b[0]-prev[0])-u*(next[j]-a[j])/(next[0]-a[0])))
 }
 const seq=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))
 const patch=(f,m,n=48,k=12)=>{
   let pts=[],uv=[],indices=[]
   for(let i=0;i<=n;i++)for(let j=0;j<=k;j++){
     pts.push(f(i/n,j/k));uv.push(i/n,j/k)
     let a=i*(k+1)+j,b=a+k+1
     if(i<n&&j<k)indices.push(a,b,a+1,b,b+1,a+1)
   }
   // Keep both halves outward-facing, including in software previews.
   const mid=Math.floor(n/2)*(k+1)+Math.floor(k/2)
   const normal=pts[mid+k+1].clone().sub(pts[mid]).cross(pts[mid+1].clone().sub(pts[mid]))
   if(pts[mid].z*normal.z<0)for(let j=0;j<indices.length;j+=3){
     let t=indices[j];indices[j]=indices[j+1];indices[j+1]=t
   }
   let g=new T.BufferGeometry().setFromPoints(pts)
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals()
   return mesh(g,m)
 }
 const top=(x,t,s,offset=0)=>{
   const [w,y,h]=sample(x),theta=t*1.571
   return V(x,y+.35+Math.sin(theta)*(h+offset),s*(w+offset)*Math.pow(Math.max(0,Math.cos(theta)),.63)*(.969+.04*Math.sin(t*5)))
 }
 const shadow=mat('#222223',.82)
 const thread=mat('#e7e2d6',.61)
 const woven=mat('#f6f1e5',.81)
 finish(woven,'knit',4,1)
 const lining=mat('#373738',.92)
 finish(lining,'knit',5,2)
 // Low-poly fibres batched per shoe, with a slightly crowned cross-section.
 const positions=[],faces=[]
 function strand(a,b,r){
    const tangent=b.clone().sub(a).normalize()
    const axis=tangent.clone().cross(Math.abs(tangent.y)>.94?V(0,0,1):V(0,1,0)).normalize().multiplyScalar(r)
    const binormal=tangent.clone().cross(axis),start=positions.length/3
    for(let p of [a,b])for(let i=0;i<4;i++){
      let q=p.clone().addScaledVector(axis,Math.cos(i*tau/4)).addScaledVector(binormal,Math.sin(i*tau/4))
      positions.push(q.x,q.y,q.z)
    }
    for(let i=0;i<4;i++){
      const l=start+i,m=start+(i+1)%4
      faces.push(l,m,l+4,l+4,m,m+4)
    }
 }
 function stitch(path,step=.069,r=.0067){
   let curve=new T.CatmullRomCurve3(seq(42,path))
   let count=Math.max(2,Math.round(curve.getLength()/step))
   for(let i=0;i<count;i++)strand(curve.getPointAt((i+.1)/count),curve.getPointAt((i+.82)/count),r)
 }
 const sole=(x,s,t,extra=0)=>{
   let [w,y]=sample(x)
   const arch=Math.exp(-((x-.36)**2)/.52)
   return V(x,y+t*.41+.055*arch*(1-t),s*(w*(1.03+.053*Math.sin(t*3.14))+extra))
 }
 for(let s of [-1,1]){
  patch((u,v)=>sole(-2.63+5.1*u,s,v),C,110,10)
  patch((u,v)=>sole(-2.63+5.1*u,s,v*.18,.006),B,110,3)
  line(seq(100,u=>sole(-2.63+5.1*u,s,.81,.006)),C,.022)
  line(seq(100,u=>sole(-2.63+5.1*u,s,.69,.005)),A,.009)
  line(seq(100,u=>sole(-2.63+5.1*u,s,.26,.008)),C,.011)
  stitch(u=>sole(-2.57+4.97*u,s,.731,.006),.059,.0068)
  // Heel counter block and ribbed rubber toe bumper.
  patch((u,v)=>sole(1.26+u*1.10,s,.29+.325*v,.009),C,26,4)
  for(let i=0;i<13;i++){
    let x=1.38+i*.063
    line([sole(x,s,.351,.018),sole(x+.052,s,.565,.018)],C,.012)
  }
  for(let i=0;i<18;i++){
    const x=-2.58+i*.052
    line([sole(x,s,.271,.003),sole(x+.031,s,.644,.007)],C,.01)
  }
  patch((u,v)=>top(-2.63+3.41*u,v,s),A,70,24)
  patch((u,v)=>top(.78+u*1.59,v*(.57+.14*(2*u-1)**2),s),A,48,15)
  patch((u,v)=>top(2.37+.1*u,v,s),B,12,24)
  const rim=(u)=>top(.78+u*1.59,.57+.14*(2*u-1)**2,s)
  patch((u,v)=>rim(u).lerp(V(1.55,.68,0),v),lining)
  for(let u of [0,1])patch((t,v)=>top(.78+u*1.59,.71+t*.29,s).lerp(V(1.55,.68,0),v),shadow,15,4)
  line(seq(35,u=>rim(u).add(V(0,-.019,-s*.066))),lining,.091)
  line(seq(35,rim),B,.065)
  function overlay(f,g,m=B,off=.019){
    const p=(u,v)=>{let [x,t]=f(u),[xx,tt]=g(u);return top(x+(xx-x)*v,t+(tt-t)*v,s,off)}
    patch(p,m,40,7)
    line(seq(42,u=>p(u,.995)),m,.012)
    line(seq(42,u=>p(u,.015)),m,.009)
    for(const v of [.117,.878]){
      stitch(u=>{const q=p(.035+.93*u,v);q.z+=s*.005;q.y+=.004;return q})
    }
  }
  overlay(u=>[-2.63+u*1.35,.055],u=>[-2.63+u*1.55,.59-.312*u+.044*Math.sin(6*u)])
  overlay(u=>[1.04+u*1.43,.03],u=>[1.43+u*1.04,.19+.41*u])
  overlay(u=>[-1.35+u*2.035,.30+u*.29],u=>[-1.13+u*1.866,.74+.063*u])
  overlay(u=>[-1.09+u*2.76,.235-.167*Math.sin(u*4.75)+.078*u*u*u],u=>[-1.09+u*2.76,.235-.167*Math.sin(u*4.75)+.078*u*u*u+.255*Math.sin(u*3.14159)],B,.046)
  overlay(u=>[.68+u*1.73,.53-.218*Math.sin(u*3.34)],u=>[.78+u*1.59,.57+.14*(2*u-1)**2],B,.029)
  for(let i=0;i<7;i++){
    let x=-.974+i*.243,p=top(x,.676,s,.042),q=top(x+.124,.676,-s,.042)
    let ring=mesh(new T.TorusGeometry(.062,.015,6,20),steel,p.x,p.y,p.z)
    ring.rotation.x=-s*.72;ring.rotation.y=-s*.38
    const hole=mesh(new T.CircleGeometry(.052,16),shadow,p.x,p.y,p.z)
    hole.rotation.copy(ring.rotation)
    let lace=seq(18,u=>top(x+u*.124,.676+Math.min(u,1-u)*.648,u<.5?s:-s,.066+(s>0?.058:0)))
    lace[0]=p;lace[18]=q;line(lace,woven,.041)
  }
  for(let i=0;i<5;i++)for(let j=0;j<4;j++){
    const p=top(-2.17+.167*i+.017*j,.65+j*.092,s,-.007)
    mesh(new T.SphereGeometry(.018,8,5),shadow,p.x,p.y,p.z)
  }
  // Reinforcing bar tacks stitched across the rear quarter.
  for(let i=0;i<3;i++)stitch(u=>top(1.91+.093*i+.111*u,.265+.117*u,s,.032),.034,.008)
 }
 patch((u,v)=>{let p=sole(-2.63+5.1*u,1,0);p.z*=2*v-1;return p},B,110,2)
 for(const x of [-2.63,2.47]){
   patch((u,v)=>{let p=sole(x,1,u);p.z*=2*v-1;return p},C,8,2)
 }
 patch((u,v)=>{let p=top(-2.63,u,1);p.z=.057*(v-.5);return p},B,4,2)
 for(let i=0;i<30;i++){
   let x=-2.54+i*.168
   line(seq(12,u=>{let p=sole(x+.066*Math.abs(2*u-1),1,.01);p.z*=(2*u-1)*.896;return p}),B,.035)
 }
 for(let u of [0,1]){
   let x=.78+u*1.59
   line(seq(24,k=>top(x,.71+.29*(1-Math.abs(2*k-1)),k<.5?1:-1)),B,.066)
 }
 patch((u,v)=>top(.431+.34*u,.75+.25*(1-Math.abs(2*v-1)),v<.5?-1:1,.024+.004*u),B,12,24)
 // Soft folded tongue with a centered woven keeper.
 patch((u,v)=>top(.61+.19*u,.837+.163*(1-Math.abs(2*v-1)),v<.5?-1:1,.073),woven,9,24)
 for(const s of [-1,1]){
    line(seq(12,u=>top(.657+.096*u,.895+.105*u,s,.087)),B,.013)
 }
 const loop=u=>{
   const h=1.685+style*.31
   return V(2.42+.16*Math.sin(u*Math.PI)-.073*u,h-.48+.61*u+.055*Math.sin(u*Math.PI),0)
 }
 patch((u,v)=>loop(u).add(V(0,0,.25*(v-.5))),B,20,4)
 for(const s of [-1,1])stitch(u=>loop(u).add(V(.007,0,.097*s)),.057,.006)
 patch((u,v)=>{let p=top(2.47,u,1);p.z=.24*(v-.5);return p},B,15,5)
 const stitches=new T.BufferGeometry()
 stitches.setAttribute('position',new T.Float32BufferAttribute(positions,3));stitches.setIndex(faces);stitches.computeVertexNormals()
 mesh(stitches,thread)
 root.position.y=-1
 return root
}
