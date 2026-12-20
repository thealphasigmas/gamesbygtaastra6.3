import * as T from 'three'
export const fair={hour:15.5,wind:5,bearing:80,dust:14}
export function forecast({hour,wind,bearing,dust}){
 const rad=Math.PI/180,h=(hour-12)*15*rad,latitude=-4.6*rad,opacity=dust/100
 const sun=new T.Vector3(Math.sin(h),Math.cos(latitude)*Math.cos(h),-Math.sin(latitude)*Math.cos(h))
 const elevation=Math.asin(sun.y)/rad,azimuth=(360-Math.atan2(sun.x,sun.z)/rad)%360
 const heat=Math.cos(h-.62),air=-55+(34-15*opacity)*heat,soil=-43+(54-28*opacity)*Math.cos(h-.34)
 const daylight=T.MathUtils.smoothstep(elevation,-11,12)
 return {sun,elevation,azimuth,air,soil,opacity,daylight,wind,bearing,flux:Math.round(590*Math.max(0,sun.y)*Math.exp(-1.9*opacity)),pressure:815+28*Math.cos(2*h+.7)+11*Math.cos(h)}
}
// The far ridge is a cylindrical panorama. Its azimuth stays fixed while
// the observer rotates, changes lens or looks down from a helicopter.
let ridge,thinCloud
export function ridgeAvailable(){return !!ridge}
function prepareSky(){
 if(thinCloud)return
 const image=new Image()
 image.onload=()=>{
  const w=3072,h=426,canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  const ctx=canvas.getContext('2d')
  ctx.drawImage(image,0,0,w,h)
  const im=ctx.getImageData(0,0,w,h),p=im.data
  // Discard the source's pale blue sky but keep the strata at the summit.
  for(let x=0;x<w;x++){
   let top=0
   for(;top<h-1;top++){
    const i=4*(x+w*top)
    if(p[i]>p[i+2]+9&&p[i]>p[i+1]+4)break
   }
   const edge=Math.min(1,x/180,(w-1-x)/180)
   for(let y=0;y<h;y++){
    const i=4*(x+w*y)
    p[i+3]=255*edge*Math.max(0,Math.min(1,(y-top)*.5,(h-1-y)/60))
   }
  }
  ctx.putImageData(im,0,0);ridge=canvas
 }
 image.src='./maps/sharp.jpg'
 thinCloud=document.createElement('canvas')
 thinCloud.width=1024;thinCloud.height=256
 const ctx=thinCloud.getContext('2d')
 let seed=4124321
 const rand=()=>(seed=seed*16807%2147483647)/2147483647
 for(let i=0;i<140;i++){
  const x=1024*rand(),y=55+160*rand()
  ctx.save();ctx.translate(x,y);ctx.rotate(.02*Math.sin(x*.02)-.05);ctx.scale(1,.025+.08*rand())
  const grad=ctx.createRadialGradient(0,0,0,0,0,133)
  grad.addColorStop(0,'#fff5db0d');grad.addColorStop(1,'#fff5db00')
  ctx.fillStyle=grad;ctx.fillRect(-133,-133,266,266)
  ctx.restore()
 }
}
function distantTerrain(ctx,yaw,pitch,focal,aspect,opacity,day,center){
 if(!ridge||day<.03||opacity>.93||Math.abs(pitch)>1.36)return
 ctx.save()
 ctx.globalAlpha=.77*day*Math.pow(1-opacity,2)
 const tangent=Math.tan(pitch),sech=1/Math.cos(pitch)
 const width=768*aspect
 const half=1.17
 // Project short strips to keep the horizon locked to the lens, even at high zoom.
 for(let x=0;x<1024;x+=4){
  const dx=(x-512)*width/1024/focal
  const offset=Math.atan(dx/sech)
  const azimuth=yaw+offset-center
  const rel=Math.atan2(Math.sin(azimuth),Math.cos(azimuth))
  if(Math.abs(rel)>=half)continue
  const u=(.5+rel/(2*half))*ridge.width
  const du=Math.max(.35,4*width/1024/focal/sech*Math.cos(offset)**2*ridge.width/(2*half))
  const height=focal*.236*sech*sech/Math.cos(offset)
  const base=384+focal*tangent
  ctx.drawImage(ridge,u,0,du,ridge.height,x,base-height*.94,4,height)
 }
 ctx.restore()
}

// Project the angular relief around the full horizon so looking away
// from the photographic ridge reveals a continuous, hazy crater rim.
function craterRim(c,yaw,pitch,focal,aspect,d,o){
 if(d<.035||o>.94||Math.abs(pitch)>1.31)return
 const base=384+focal*Math.tan(pitch),mag=1/Math.cos(pitch)
 c.save()
 for(let layer=0;layer<3;layer++){
  const depth=1-layer*.32
  c.beginPath()
  for(let x=0;x<=1024;x+=3){
   const side=(x-512)*.75*aspect/focal/mag,delta=Math.atan(side)
   const a=yaw+delta+layer*1.7
   let h=.054+.025*sinR(7)+.018*sinR(12)+.01*sinR(29)+.005*sinR(55)+.0024*sinR(137)+.0013*sinR(304)
   function sinR(k){return Math.sin(a*k+Math.sin(a*6)*1.08)}
   const y=base-focal*depth*mag*mag*h/Math.cos(delta)
   if(x===0)c.moveTo(x,y);else c.lineTo(x,y)
  }
  c.lineTo(1025,base+focal*.23);c.lineTo(0,base+focal*.23);c.closePath()
  c.globalAlpha=d*(1-o)*(.14+.065*layer)
  const ramp=c.createLinearGradient(0,base-focal*.086,0,base+focal*.14)
  ramp.addColorStop(0,'#583d38');ramp.addColorStop(.39,'#91614c');ramp.addColorStop(1,'#cca58800')
  c.fillStyle=ramp;c.fill()
 }
 c.restore()
}

export function skyPaint(c,cam,f,center=0){
 prepareSky()
 const dir=cam.getWorldDirection(new T.Vector3())
 const yaw=Math.atan2(dir.x,-dir.z),pitch=Math.asin(T.MathUtils.clamp(dir.y,-1,1))
 const focal=384*cam.projectionMatrix.elements[5]
 const horizon=384+focal*Math.tan(T.MathUtils.clamp(pitch,-1.36,1.36))

 const {sun,daylight:d,opacity:o,elevation}=f
 const dusk=Math.exp(-((elevation/13)**2))
 const sky=(night,day,haze)=>new T.Color(night).lerp(new T.Color(day).lerp(new T.Color(haze),o),d).getStyle()
 const g=c.createLinearGradient(0,horizon-1.1*focal,0,horizon+.76*focal)
 g.addColorStop(0,sky(0x020412,0x745447,0xa55e3c))
 g.addColorStop(.35,sky(0x0d0e18,0xc18867,0xb96b47))
 g.addColorStop(.59,sky(0x171825,0xffd3aa,0xb86f47))
 g.addColorStop(1,sky(0x14131a,0xe5a371,0xcd8e5b))
 c.fillStyle=g;c.fillRect(0,0,1024,768)
 c.save()
 c.globalAlpha=d*(1-o)*.43
 const cloudX=(yaw/Math.PI*.5+.5)*1024
 c.drawImage(thinCloud,-cloudX,horizon-.67*focal,1024,.65*focal)
 c.drawImage(thinCloud,1024-cloudX,horizon-.67*focal,1024,.65*focal)
 c.restore()
 cam.updateMatrixWorld()
 const project=v=>v.clone().multiplyScalar(80).add(cam.position).project(cam)
 c.save()
 if(d<.4){
 c.fillStyle='white'
 for(let j=1;j<1250;j++){
 const v=project(new T.Vector3(Math.sin(27*j),Math.sin(317*j)**2,Math.cos(27*j)).normalize())
 if(v.z<1&&v.z>0){c.globalAlpha=(.4-d)*Math.sin(j)**2;c.fillRect(512+512*v.x,384-384*v.y,1.5,1.5)}
 }
 }
 const pos=project(sun)
 if(pos.z<1&&pos.z>0&&elevation>-6){
 c.translate(512+512*pos.x,384-384*pos.y);c.scale(4/(3*cam.aspect),1)
 let halo=c.createRadialGradient(0,0,0,0,0,190+180*dusk)
 halo.addColorStop(0,'#ffffff');halo.addColorStop(.09,dusk>.42?'#b1dbff':'#fff6de')
 halo.addColorStop(.46,dusk>.42?'#719ecc93':'#ffeac351');halo.addColorStop(1,'#ffe0b600')
 c.globalAlpha=(1-o*.8)*Math.min(1,d*2);c.fillStyle=halo;c.fillRect(-380,-380,760,760)
 c.beginPath();c.arc(0,0,Math.max(2,focal*.0031),0,7);c.fillStyle='#fff';c.fill()
 }
 c.restore()
 craterRim(c,yaw,pitch,focal,cam.aspect,d,o)
 if(center!==null)distantTerrain(c,yaw,pitch,focal,cam.aspect,o,d,center)
}
