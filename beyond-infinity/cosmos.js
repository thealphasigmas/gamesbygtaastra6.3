import * as T from 'three'
const {sin,cos,atan2,hypot,sqrt,PI,abs,min,max,exp,floor,pow}=Math, tau=PI*2, clamp=(v,l=0,h=1)=>min(h,max(l,v))
const aux=(w,h=w)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
function rng(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
const rand=rng(543)
const hash=Float32Array.from({length:65536},rand)
const smooth=x=>x*x*(3-2*x)
function noise(x,y){
 const i=floor(x),j=floor(y),fx=smooth(x-i),fy=smooth(y-j)
 const a=((j&255)<<8),b=(((j+1)&255)<<8),p=i&255,q=(i+1)&255
 return (hash[a+p]*(1-fx)+hash[a+q]*fx)*(1-fy)+(hash[b+p]*(1-fx)+hash[b+q]*fx)*fy
}
function fbm(x,y){
 let g=0
 for(let w=.54;w>.012;w*=.5){
 g+=w*noise(x,y);x=x*2.04+.42;y=y*2.04+17
 }
 return g
}
function sprite(color){
 const c=aux(96),g=c.createRadialGradient(48,48,0,48,48,48)
 g.addColorStop(0,color);g.addColorStop(.21,color+'9a');g.addColorStop(.67,color+'1f');g.addColorStop(1,color+'00')
 c.fillStyle=g;c.fillRect(0,0,96,96);return c.canvas
}
function discMap(){
 const map=new Float32Array(512*256)
 for(let i=0;i<256;i++){
 let density=.36+noise(.12*i,5)*.78+rand()*.5
 for(let j=0;j<512;j++){
 let phase=tau*j/512,r=i*.13
 let x=cos(phase)*6+r,y=sin(phase)*6
 map[512*i+j]=density*pow(.16+fbm(x,y),1.7)
 }
 }
 return map
}
// Approximate curved rays in the observer's radial plane. Near the shadow,
// the same ray may cross the equatorial emission surface twice.
function accretion(){
 let key='',data,u,v,shine,edge,bent,w=0,h=0,buffer
 const field=discMap(),vel=Float32Array.from({length:256},(_,i)=>154/(1+i*.019)**1.5)
 function geometry(width,height,R,pitch,bend){
 w=width;h=height;buffer=aux(w,h);data=buffer.createImageData(w,h)
 const n=w*h
 u=new Int32Array(n).fill(-1);v=new Int32Array(n).fill(-1)
 shine=new Float32Array(n);edge=new Float32Array(n);bent=new Float32Array(n)
 const st=sin(pitch),ct=cos(pitch)
 for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++,k++){
 const X=(x-w*.5)/R,Y=(h*.5-y)/R,b=sqrt(X*X+Y*Y)+1e-7
 const s=Y/b,c=X/b,angle=atan2(st,-s*ct)
 const arc=b<=1?PI*.5:PI-(bend?.84:0)*Math.log(1-1/b)
 const glow=abs(1-b)
 edge[k]=bend ? .79*exp(-glow*R*.8)+.23*exp(-glow*13) : 0
 if(b<=1)data.data[k*4+3]=255
 else if(b<5)edge[k]+=.036*exp(-(b-1)*2.2)
 for(let m=0;m<2;m++){
 let a=angle+PI*m
 if(a>=arc||(b<=1&&m===1))break
 let r=b/sin(a*(b<=1?1:PI/arc))
 if(r<1.29||r>5.5)continue
 let i=clamp(floor((r-1.29)*60),0,255)
 let phase=atan2(ct*cos(a)-s*st*sin(a),c*sin(a))
 let q=i*512+(floor(phase*512/tau+i*1.1)&511)
 let intensity=clamp(i*.15)*clamp((252-i)*.012)*1.88/(1+i*.039)*(1-.52*c*ct)
 if(m===0){u[k]=q;shine[k]=intensity}
 else{v[k]=q;bent[k]=intensity*.86}
 }
 }
 }
 return (ctx,scale,pitch,time,yaw,bend)=>{
 const factor=min(1,270/(scale*.315))
 let radius=scale*.315*factor,width=2*floor(min(ctx.canvas.width*.5*factor,radius*5.6)),height=2*floor(min(ctx.canvas.height*.5*factor,radius*(1.85+4*sin(pitch))))
 let next=[width,height,radius,pitch,bend].join()
 if(next!==key){geometry(width,height,radius,pitch,bend);key=next}
 const offset=Int32Array.from(vel,a=>floor(time*a+yaw*81))
 const pix=data.data
 for(let i=0,j=0;i<u.length;i++,j+=4){
 let a=u[i],b=v[i],L=edge[i]
 if(a>=0)L+=shine[i]*field[(a&~511)+((a+offset[a>>9])&511)]
 if(b>=0)L+=bent[i]*field[(b&~511)+((b+offset[b>>9])&511)]
 if(!L)continue
 pix[j]=L*490;pix[j+1]=L*258;pix[j+2]=L*(87+L*45);pix[j+3]=255
 }
 buffer.putImageData(data,0,0);ctx.scale(1/factor,1/factor)
 ctx.drawImage(buffer.canvas,-w/2,-h/2)
 ctx.globalCompositeOperation='lighter'
 ctx.globalAlpha=.3;ctx.filter='blur(12px)';ctx.drawImage(buffer.canvas,-w/2,-h/2)
 ctx.globalAlpha=1;ctx.filter='none'
 }
}
// Sample a rotating ocean world in spherical coordinates.
function oceanWorld(){
 const w=768,h=384,land=new Float32Array(w*h),cloud=new Float32Array(w*h)
 const c=aux(400),img=c.createImageData(400,400),rgba=img.data
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){
 let a=x*tau/w,b=y*PI/h,M=cos(a)*sin(b),N=sin(a)*sin(b),P=cos(b)
 let warp=fbm(M*6,N*6)
 land[i]=fbm(4*M+P*11+warp,N*6+P*3+warp)+.14*P**6
 cloud[i]=clamp((fbm(7*M+P*16,8*N+P*19+warp*1.9)-.49)*4.8)
 }
 return (ctx,S,t,yaw,pitch)=>{
 let angle=floor((t*.027+yaw/tau)*w),ca=cos(pitch),sa=sin(pitch)
 for(let y=0,k=0;y<400;y++)for(let x=0;x<400;x++,k+=4){
 const X=(x-200)/199,Y=(200-y)/199,z=1-X*X-Y*Y
 if(z<0)continue
 let Z=sqrt(z),sun=X*-.78+Y*.39+Z*.44
 let a=floor(atan2(X,Z*ca-Y*sa)*w/tau)+angle
 let j=min(h-1,floor(Math.acos(clamp(Y*ca+Z*sa,-1,1))*h/PI))*w
 const v=land[j+(a%w+w)%w],q=cloud[j+((a+floor(t*3))%w+w)%w]
 let l=clamp(sun+.06),rim=pow(1-Z,3)*clamp(sun+.57)
 let spec=pow(max(0,-.458*X+.23*Y+.858*Z),70)*105
 let r=8,g=32+v*50,b=73+v*99
 if(v>.62){r=130;g=165;b=174}
 else if(v>.545){r=48+v*54;g=125+v*50;b=104}
 else if(v>.52){r=48;g=161;b=180}
 else {r+=spec;g+=spec;b+=spec}
 rgba[k]=(r*(1-q)+q*255)*l+rim*103+1
 rgba[k+1]=(g*(1-q)+q*255)*l+rim*221+4
 rgba[k+2]=(b*(1-q)+q*255)*l+rim*377+9
 rgba[k+3]=255
 }
 c.putImageData(img,0,0);ctx.drawImage(c.canvas,-S,-S,2*S,2*S)
 }
}
export function createMode(){
 let c=aux(1),texture=new T.CanvasTexture(c.canvas),events,drag,planet,lens,debounce=0,lastView=''
 texture.colorSpace=T.SRGBColorSpace;texture.generateMipmaps=false;texture.minFilter=T.LinearFilter
 const points=[],stars=[],glows=['#ffac60','#ffa193','#77b0ff','#6fdbff','#d485ff','#ffe4ce','#a0eeff','#ffffff'].map(sprite)
 const r=rng(1948),normal=()=>r()+r()+r()-1.5
 for(let i=0;i<2700;i++){
 let u=tau*r(),v=2*r()-1,s=sqrt(1-v*v),d=r()
 points.push([s*cos(u),v,s*sin(u),d,r(),r()])
 stars.push([tau*r(),normal()*1.34,d])
 }
 const g={root:new T.Group(),id:0,time:0,rate:1,paused:false,yaw:.12,pitch:.24,zoom:1,effect:true,
 reset(){g.yaw=.12;g.pitch=[.24,.37,.34,.52,.31][g.id];g.zoom=1},
 select(i){g.id=i;g.time=0;g.paused=false;g.effect=true;g.reset()},
 dispose(){events?.abort();texture.dispose();c.canvas.height=1;points.length=stars.length=0;lens=planet=null},
 update(dt,cam,scene,light,hemi,canvas){
 if(!events){
 events=new AbortController()
 const on=(name,cb)=>canvas.addEventListener(name,cb,{signal:events.signal,passive:false})
 on('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]})
 on('pointermove',e=>{
 if(!drag)return
 g.yaw+=(e.clientX-drag[0])*.007;g.pitch=clamp(g.pitch+(e.clientY-drag[1])*.004,g.id===0?.055:-1.4,1.45)
 drag=[e.clientX,e.clientY]})
 on('lostpointercapture',()=>drag=null)
 on('wheel',e=>{e.preventDefault();g.zoom=clamp(g.zoom*Math.exp(-e.deltaY*.001),.56,2.8)})
 }
 scene.background=texture
 if(!g.paused)g.time+=g.rate*dt
 debounce+=dt
 if(debounce<.032&&c.canvas.width>1)return
 debounce=0
 const factor=min(1.25,(drag&&g.id===0?690:1320)/max(1,canvas.clientWidth),(drag&&g.id===0?490:930)/max(1,canvas.clientHeight))
 const W=max(8,floor(canvas.clientWidth*factor)),H=max(8,floor(canvas.clientHeight*factor))
 const key=[W,H,g.id,g.time,g.yaw,g.pitch,g.effect,g.zoom].join()
 if(key===lastView)return
 lastView=key
 if(c.canvas.width!==W||c.canvas.height!==H){c.canvas.width=W;c.canvas.height=H}
 c.fillStyle='#000000';c.fillRect(0,0,W,H)
 const t=g.time,rad=min(W*.32,H*.34)*g.zoom,p=g.pitch,yaw=g.yaw+(g.id===0?0:t*.081),sa=sin(yaw),ca=cos(yaw),sp=sin(p),cp=cos(p)
 const glow=(x,y,r,i,opacity)=>{c.globalAlpha=clamp(opacity);c.drawImage(glows[i],x-r,y-r,2*r,2*r)}
 const project=(x,y,z)=>{
 let u=x*ca-z*sa,v=x*sa+z*ca,h=y*cp-v*sp,d=v*cp+y*sp
 let k=rad*5/(5-d);return [k*u,-k*h,d,k]
 }
 c.save();c.translate(W/2,H*(W<700?.51:.48))
 if(g.id===0){lens??=accretion();c.save();c.rotate(-.105);lens(c,rad,p,t,yaw,g.effect);c.restore()}
 c.globalCompositeOperation='lighter';c.fillStyle='#c7defe'
 for(let [u,v,d] of stars){
 let a=u+yaw*.13,b=v-p*.16
 let x=sin(a)*W*.78,y=b*H*.63
 if(cos(a)<0)continue
 if(g.id===0){
 let r=hypot(x,y)+.01,R=rad*.315
 if(!g.effect&&r<R)continue
 let mag=g.effect?.5+sqrt(.25+(R*1.55/r)**2):1
 x*=mag;y*=mag
 }
 let size=.58+d**7*1.41
 c.globalAlpha=.17+d*d*.72;c.fillRect(x,y,size,size)
 if(d>.982)glow(x,y,5,d>.993?5:2,.43)
 }
 if(g.id===1){
 const spin=t*2.7
 for(let side of [-1,1]){
 let vx=.6*cos(spin)*side,vy=.8*side,vz=.6*sin(spin)*side
 if(g.effect)for(let j=0;j<15;j++){
 let u=tau*j/15+spin,ux=.8*cos(spin)*cos(u)-sin(spin)*sin(u),uy=-.6*cos(u),uz=.8*sin(spin)*cos(u)+cos(spin)*sin(u)
 c.beginPath()
 for(let m=0;m<=54;m++){
 let a=m*PI/54,r=.14+sin(a)**2*.65,h=cos(a)*r
 let [x,y]=project(vx*h+ux*sin(a)*r,vy*h+uy*sin(a)*r,vz*h+uz*sin(a)*r)
 c.lineTo(x,y)
 }
 c.lineWidth=.9;c.strokeStyle='#50bcff';c.globalAlpha=.18;c.stroke()
 }
 for(let n=1;n<92;n++){
 let q=n/55,[x,y,z,k]=project(vx*q,vy*q,vz*q)
 glow(x,y,k*(.03+.15*q),3,.52*(1-n/92))
 glow(x,y,k*(.027+.044*q),7,.39*(1-n/92))
 }
 }
 glow(0,0,.7*rad,2,.77);glow(0,0,.32*rad,3,1);glow(0,0,.25*rad,7,1)
 c.globalAlpha=1;c.fillStyle='#f7ffff';c.beginPath();c.arc(0,0,.115*rad,0,tau);c.fill()
 }
 if(g.id===2||g.id===3){
 const blast=g.id===3,q=(t%16)/16,phase=blast?pow(q,.49):.5+.5*cos(t*.32)
 for(let i=0;i<points.length;i++){
 let [x,y,z,d,b,e]=points[i]
 let X,Y,Z,R,I,A
 if(blast){
 let f=.84+.25*sin(x*5+z*8)+.13*cos(y*9+x*7)+.16*sin(z*11+y*7)
 let r=(.025+phase*1.31)*f*(.79+d*.38)
 X=x*r;Y=y*r;Z=z*r;R=.012+b**4*.16;I=(i%3===0||phase>.62)?2:d>.66?0:1;A=(.08+e*.21)*(1-q*.59)
 }else{
 const arm=i%4*PI*.5+d*3.1+phase*.83
 let radius=(.12+1.22*d)*(.61+.52*phase)
 X=cos(arm)*radius+x*(.05+.3*d);Y=y*(.07+.4*d)+sin(arm*2+d*8)*.14;Z=sin(arm)*radius+z*(.05+.3*d)
 R=.036+b**3*.26;I=i%4===0?4:d>.55?1:2;A=(.026+.064*e)*(.21+.85*d)
 }
 let [a,l,depth,k]=project(X,Y,Z)
 if(g.effect||i%4===0)glow(a,l,k*R,I,A)
 if(b>.925){glow(a,l,k*.04,5,.66);c.globalAlpha=.78;c.fillRect(a,l,1.4,1.4)}
 }
 const core=blast?.035+.78*exp(-q*15):.09+.18*(1-phase)
 glow(0,0,rad*core*2,blast?1:0,.8);glow(0,0,rad*core,5,1);glow(0,0,rad*core*.43,7,1)
 }
 if(g.id===4){
 planet??=oceanWorld()
 let R=rad*.65,orbit=t*.49
 let [x,y,depth,k]=project(1.08*cos(orbit),.14*sin(orbit),1.08*sin(orbit))
 function moon(){
 c.globalCompositeOperation='source-over';c.globalAlpha=1
 let m=k*.081,h=c.createRadialGradient(x-m*.65,y-m*.42,.01,x,y,m)
 h.addColorStop(0,'#fcdebc');h.addColorStop(.57,'#846e63');h.addColorStop(1,'#120f1e')
 c.beginPath();c.arc(x,y,m,0,tau);c.fillStyle=h;c.fill()
 }
 if(g.effect){
 c.beginPath();for(let i=0;i<=160;i++){let a=tau*i/160,[u,v]=project(1.08*cos(a),.14*sin(a),1.08*sin(a));c.lineTo(u,v)}
 c.globalAlpha=.29;c.strokeStyle='#addeff';c.lineWidth=1;c.stroke()
 }
 if(depth<0)moon()
 c.globalCompositeOperation='source-over'
 glow(-R*.21,-R*.13,R*1.67,3,.65)
 c.globalAlpha=1;planet(c,R,t,yaw,p)
 if(depth>=0)moon()
 }
 c.restore();texture.needsUpdate=true
 }}
 return g
}
