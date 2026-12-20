// CPU rasterizer for browsers without WebGL. Same meshes, perspective and texture coordinates.
function software(canvas){
 const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true}),mvp=new THREE.Matrix4(),mv=new THREE.Matrix4(),frustum=new THREE.Frustum(),cache=new WeakMap(),texels=new WeakMap();
 let w,h,im,pix,depth,f,cx,cy,coords=new Float32Array(0),tex,tw,th,rep,repX,offX,offY,transparent,multiply,opacity;
 function resize(width,height){
 const sc=Math.min(1,Math.sqrt((eco?220000:540000)/(width*height)));
 canvas.width=w=Math.round(width*sc);canvas.height=h=Math.round(height*sc);
 im=ctx.createImageData(w,h);pix=new Uint32Array(im.data.buffer);depth=new Float32Array(w*h);cx=w/2;cy=h/2
 }
 const sr=x=>Math.min(255,Math.floor(Math.sqrt(Math.max(0,x))*255));
 let fr=243,fg=230,fb=211,tintR=1,tintG=1,tintB=1,haze=.0066;
 const sunDir=new THREE.Vector3();
 function paintSky(cam,s){
   const high=s?.zenith??0x71aae0,low=s?.horizon??0xf5e7d3;
   fr=low>>>16;fg=(low>>>8)&255;fb=low&255;
   tintR=s?.r??1;tintG=s?.g??1;tintB=s?.b??1;
   const r=(high>>>16)-fr,g=((high>>>8)&255)-fg,b=(high&255)-fb;
   // Project horizon using camera pitch, allowing the gradient to follow free look.
   let a=cam.matrixWorld.elements;
   const horizon=cy-f*a[9]/Math.max(.01,a[5]);
   for(let j=0;j<h;j++){
     let t=Math.pow(Math.min(1,Math.max(0,(horizon-j)/(f*.77))),.65);
     pix.fill(0xff000000|(fr+r*t)|((fg+g*t)<<8)|((fb+b*t)<<16),j*w,(j+1)*w)
   }
   if(!s||s.glow<.09)return;
   sunDir.copy(s.dir).transformDirection(cam.matrixWorldInverse);
   if(sunDir.z>-.25)return;
   const x0=cx-f*sunDir.x/sunDir.z,y0=cy+f*sunDir.y/sunDir.z;
   const size=f*(.16-.07*s.night),rr=1/(size*size);
   if(x0+size<0||x0-size>w||y0+size<0||y0-size>h)return;
   const sr=s.solar>>>16,sg=s.solar>>>8&255,sb=s.solar&255;
   for(let j=Math.max(0,Math.round(y0-size));j<Math.min(h,y0+size);j++){
     let q=(j-y0)*(j-y0)*rr,base=pix[j*w],dr=base&255,dg=base>>>8&255,db=base>>>16&255;
     for(let i=Math.max(0,Math.round(x0-size));i<Math.min(w,x0+size);i++){
       let d=q+(i-x0)*(i-x0)*rr;if(d>=1)continue;
       let glow=d<.018?1.4:s.glow*.66*(1-d)*(1-d)/(1+11*d);
       pix[j*w+i]=0xff000000|Math.min(255,dr+glow*sr)|Math.min(255,dg+glow*sg)<<8|Math.min(255,db+glow*sb)<<16
     }
   }
 }
 function prep(g,m){
 let a=g.attributes,P=a.position.array,I=g.index?.array,N=a.normal?.array,C=a.color?.array,num=I?.length||P.length/3,colors=new Uint32Array(num/3);
 for(let k=0;k<num;k+=3){
 let i=(I?I[k]:k)*3,s=N&&!m.isMeshBasicMaterial?.79+.49*Math.max(0,-.63*N[i]+.68*N[i+1]-.38*N[i+2]):1;
 colors[k/3]=sr((C?C[i]:m.color.r)*s)|sr((C?C[i+1]:m.color.g)*s)<<8|sr((C?C[i+2]:m.color.b)*s)<<16|0xff000000
 }
 let data={P,I,num,colors,U:a.uv?.array};cache.set(g,data);return data
 }
 function tri(x,y,z,u,v,X,Y,Z,U,V,A,B,D,S,R,col){
 let ax=cx+x*f/z,ay=cy-y*f/z,bx=cx+X*f/Z,by=cy-Y*f/Z,dx=cx+A*f/D,dy=cy-B*f/D;
 let l=Math.max(0,Math.ceil(Math.min(ax,bx,dx))),r=Math.min(w-1,Math.floor(Math.max(ax,bx,dx))),top=Math.max(0,Math.ceil(Math.min(ay,by,dy))),bottom=Math.min(h-1,Math.floor(Math.max(ay,by,dy)));
 if(l>r||top>bottom)return;
 let area=(bx-ax)*(dy-ay)-(by-ay)*(dx-ax);if(Math.abs(area)<.06)return;
 let ex=(dy-ay)/area,ey=(ax-dx)/area,gx=(ay-by)/area,gy=(bx-ax)/area;
 let za=1/z,zb=1/Z,zd=1/D;
 let fog=Math.min(.95,Math.min(z,Z,D)*haze);
 if(fog>.036||tintB!==1){let t=1-fog;col=0xff000000|((col&255)*t*tintR+fr*fog)|(((col>>8&255)*t*tintG+fg*fog)<<8)|(((col>>16&255)*t*tintB+fb*fog)<<16)}
 for(let j=top;j<=bottom;j++){
 let e=(l-ax)*ex+(j-ay)*ey,g=(l-ax)*gx+(j-ay)*gy,k=j*w+l;
 let start=0,end=r-l;
 if(end>15){
 if(ex>0)start=Math.max(start,Math.ceil((-.00001-e)/ex));else if(ex<0)end=Math.min(end,Math.floor((-.00001-e)/ex));
 if(gx>0)start=Math.max(start,Math.ceil((-.00001-g)/gx));else if(gx<0)end=Math.min(end,Math.floor((-.00001-g)/gx));
 if(ex+gx>0)end=Math.min(end,Math.floor((1.00001-e-g)/(ex+gx)));else if(ex+gx<0)start=Math.max(start,Math.ceil((1.00001-e-g)/(ex+gx)));
 k+=start;e+=start*ex;g+=start*gx
 }
 for(let i=start;i<=end;i++,k++,e+=ex,g+=gx){
 if(e<-.00001||g<-.00001||e+g>1.00001)continue;
 let a=(1-e-g)*za,b=e*zb,d=g*zd,q=a+b+d;
 if(q<depth[k])continue;
 let c=col,al=opacity;
 if(tex){
 let tu=offX+(a*u+b*U+d*S)/q*repX,tv=1-offY-(a*v+b*V+d*R)/q*rep;tu-=Math.floor(tu);
 c=tex[Math.min(th-1,Math.floor((tv-Math.floor(tv))*th))*tw+Math.min(tw-1,Math.max(0,Math.floor(tu*tw)))];
 if(multiply){al=(1-(c&255)/255)*.64;c=0x261819}else if(transparent)al*= (c>>>24)/255
 }
 if(transparent){let o=pix[k],m=1-al;pix[k]=0xff000000|((c&255)*al+(o&255)*m)|(((c>>8&255)*al+(o>>8&255)*m)<<8)|(((c>>16&255)*al+(o>>16&255)*m)<<16)}
 else{pix[k]=c;depth[k]=q}
 }
 }
 }
 const boxCenter4=new THREE.Vector3();
 function draw(o){
 const m=o.material,g=o.geometry;
 const bound=g.boundingSphere;
 if(bound&&bound.radius<135){
 const radius=bound.radius*o.matrixWorld.getMaxScaleOnAxis();
 boxCenter4.copy(bound.center).applyMatrix4(o.matrixWorld).applyMatrix4(camera.matrixWorldInverse);
 if(-boxCenter4.z-radius>(onCreek(travel)?280:eco?125:155)||radius*f<(-boxCenter4.z)*(eco?1.3:.6))return
 }
 const {P,I,num,colors,U}=cache.get(g)||prep(g,m);
 if(coords.length<P.length)coords=new Float32Array(P.length);
 const a=mv.multiplyMatrices(camera.matrixWorldInverse,o.matrixWorld).elements,c=coords;
 for(let i=0;i<P.length;i+=3){
 let x=P[i],y=P[i+1],z=P[i+2];
 c[i]=a[0]*x+a[4]*y+a[8]*z+a[12];c[i+1]=a[1]*x+a[5]*y+a[9]*z+a[13];c[i+2]=-a[2]*x-a[6]*y-a[10]*z-a[14]
 }
 tex=null;transparent=m.transparent;multiply=m.blending===THREE.MultiplyBlending;opacity=m.opacity;
 if(m.map){
 let img=m.map.image;tw=img.width;th=img.height;rep=m.map.repeat.y;repX=m.map.repeat.x;offX=m.map.offset.x;offY=m.map.offset.y;tex=texels.get(img);
 if(!tex||tex.version!==m.map.version){tex=new Uint32Array(img.getContext('2d').getImageData(0,0,tw,th).data.buffer);tex.version=m.map.version;texels.set(img,tex)}
 }
 let vx=cx/f,vy=cy/f,far=onCreek(travel)?280:eco?125:155;
 for(let i=0;i<num;i+=3){
 let ia=I?I[i]:i,ib=I?I[i+1]:i+1,id=I?I[i+2]:i+2;
 let z=c[3*ia+2],Z=c[3*ib+2],D=c[3*id+2];if((z<.06&&Z<.06&&D<.06)||(z>far&&Z>far&&D>far))continue;
 let x=c[3*ia],X=c[3*ib],A=c[3*id];if(x>vx*z&&X>vx*Z&&A>vx*D||x< -vx*z&&X< -vx*Z&&A< -vx*D)continue;
 let y=c[3*ia+1],Y=c[3*ib+1],B=c[3*id+1];if(y>vy*z&&Y>vy*Z&&B>vy*D||y< -vy*z&&Y< -vy*Z&&B< -vy*D)continue;
 if(!m.side&&x*(Y*D-B*Z)+X*(B*z-y*D)+A*(y*Z-Y*z)<=0)continue;
 let u=tex?U[2*ia]:0,v=tex?U[2*ia+1]:0,b=tex?U[2*ib]:0,t=tex?U[2*ib+1]:0,s=tex?U[2*id]:0,r=tex?U[2*id+1]:0;
 if(z>=.06&&Z>=.06&&D>=.06)tri(x,y,z,u,v,X,Y,Z,b,t,A,B,D,s,r,colors[i/3]);
 else{
 let vertices=[[x,y,z,u,v],[X,Y,Z,b,t],[A,B,D,s,r]],out=[];
 for(let j=0;j<3;j++){let p=vertices[j],q=vertices[(j+1)%3];if(p[2]>=.06)out.push(p);
 if((p[2]>=.06)!==(q[2]>=.06)){let k=(.06-p[2])/(q[2]-p[2]);out.push(p.map((v,h)=>v+(q[h]-v)*k))}}
 for(let j=2;j<out.length;j++)tri(...out[0],...out[j-1],...out[j],colors[i/3])
 }
 }
 }
 let signature='',stillPix,stillDepth;
 const moving4=o=>{
  for(let k=o;k&&k!==scene;k=k.parent){
   if(k===player||k===passing||k.userData.pose||k.userData.mobile)return true;
   if(k===train)return driving||closing||doorPhase==='opening'||doorPhase==='closing'||platformAway();
  }
  return false
 };
 return {shadowMap:{},setPixelRatio(){},setSize:resize,render(scene,cam){
 cam.updateMatrixWorld();scene.updateMatrixWorld();frustum.setFromProjectionMatrix(mvp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));f=cy*cam.projectionMatrix.elements[5];
 const cacheable=!ride&&!walkMetres&&!platformAway()&&!closing&&speed<.01&&!driving;
 const key=cacheable?[world.id,train.id,cam.matrixWorld.elements.join(),cam.fov,w,h,window.weatherMode,doors,Math.floor(time4/60),!!aboard].join():'';
 const hit=cacheable&&signature===key;
 signature=key;
 if(!hit)depth.fill(0);haze=(scene.fog?.density||.0095)*.72;paintSky(cam,scene.userData.cpuSky);
 const later=[],actors=[],blends=[];
 scene.traverseVisible(o=>{
  if(!o.isMesh||o.material.isShaderMaterial||!frustum.intersectsObject(o))return;
  if(cacheable&&moving4(o)){(o.material.transparent?blends:actors).push(o);return}
  if(hit)return;
  if(o.material.transparent)later.push(o);else draw(o)
 });
 if(hit){pix.set(stillPix);depth.set(stillDepth)}
 else{
 later.forEach(draw);
 if(cacheable){
  if(!stillPix||stillPix.length!==pix.length){stillPix=pix.slice();stillDepth=depth.slice()}
  else{stillPix.set(pix);stillDepth.set(depth)}
 }}
 actors.forEach(draw);blends.forEach(draw);ctx.putImageData(im,0,0)
 }}
}
