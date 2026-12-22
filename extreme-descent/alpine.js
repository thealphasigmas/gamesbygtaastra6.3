// Seeded fir crowns. Each texture represents a different age, exposure and
// branch spacing. Small branchlets and the snow cover are baked only once.
import * as T from 'three'
const cache=new Map()
export function crownTexture(kind,winter){
 const key=kind+10*+winter
 if(!cache.has(key)){
  let seed=183+kind*11
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const c=document.createElement('canvas')
  c.width=384;c.height=640
  const p=c.getContext('2d')
  const cx=y=>192+Math.sin(y*.017+kind)*5+kind*(y-320)*.013
  p.fillStyle='#544236';p.beginPath();p.moveTo(cx(21),21);p.lineTo(202,640);p.lineTo(181,640);p.fill()
  const stroke=(x,y,u,v,w,color)=>{
   p.strokeStyle=color;p.lineWidth=w;p.beginPath();p.moveTo(x,y);p.lineTo(u,v);p.stroke()
  }
  p.lineCap='round'
  const count=[15,20,12][kind],depth=[.76,.86,.69][kind]
  for(let i=count;i>=0;i--){
   let t=i/count,y=14+depth*640*t
   const width=10+152*Math.pow(t,[.69,1.03,.51][kind])*(.78+.26*rnd())
   for(let k=0;k<6;k++){
    const side=k%2?-1:1,x0=cx(y),y0=y+22*rnd()
    const L=side*width*(1-.105*k)*(.64+rnd()*.45)
    const drop=(.19+rnd()*.44)*Math.abs(L)
    const bright=1-t*.42+.23*rnd(),snow=winter&&rnd()>[.19,.55,.05][kind]
    const branch=(f)=>[x0+L*f,y0+drop*f*(1.39-.53*f)-8*f**6]
    stroke(x0,y0,...branch(.92),3,'#413d34')
    for(let n=0;n<46;n++){
     const f=n/46,[x,z]=branch(f),length=(7+23*t)*(1-.52*f)*(.4+1.1*rnd())
     const u=x+length*side*(.36+.55*rnd()),v=z+length*(.4+rnd())
     const b=Math.floor((74+rnd()*112)*bright)
     stroke(x,z,u,v,2+rnd()*4,winter?'rgb('+b*.37+','+b*.58+','+b*.61+')':'rgb('+b+','+b+','+b+')')
     if(snow&&rnd()>.16){
      const a=150+Math.floor(92*rnd())
      stroke(x,z-2,u,z-2+length*.11,2+t*5*rnd(),'rgb('+a+','+(a+6)+','+(a+12)+')')
     }
    }
   }
  }
  cache.set(key,c)
 }
 const map=new T.CanvasTexture(cache.get(key))
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=2
 return map
}
