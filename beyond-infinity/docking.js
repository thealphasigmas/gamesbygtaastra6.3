import * as T from 'three'
export const defaults=()=>({x:1.35,y:-.85,range:24,vx:0,vy:0,speed:.18,fuel:100,auto:false,outcome:'',time:0,keys:{}})
export function advance(d,dt){
 if(d.outcome)return
 const k=d.keys,axis=(a,b)=>Number(!!k[a])-Number(!!k[b]),brake=k[' ']
 const nudge=(err,velocity)=>T.MathUtils.clamp(err*.85-velocity*1.85,-1,1)
 const x=brake?-d.vx*5:d.auto?nudge(-d.x,d.vx):axis('d','a')
 const y=brake?-d.vy*5:d.auto?nudge(-d.y,d.vy):axis('w','s')
 const z=brake?-d.speed*4:d.auto?(Math.min(1.4,.11+d.range*.22)-d.speed)*2:axis('q','e')
 const burn=v=>d.fuel>0?T.MathUtils.clamp(v,-1,1):0
 const a=burn(x),b=burn(y),c=burn(z)
 d.vx+=a*dt*.72;d.vy+=b*dt*.72;d.speed+=c*dt*.86
 d.fuel=Math.max(0,d.fuel-dt*(Math.abs(a)+Math.abs(b)+Math.abs(c))*2.8)
 d.x+=d.vx*dt;d.y+=d.vy*dt;d.range-=d.speed*dt;d.time+=dt
 if(d.range<=0){d.range=0;d.outcome=Math.hypot(d.x,d.y)>.2?'Missed port':Math.hypot(d.speed,d.vx,d.vy)>.24?'Hard contact':'Docked'}
 else if(Math.hypot(d.x,d.y)>12||d.range>49)d.outcome='Outside approach corridor'
 else if(!d.fuel)d.outcome='Propellant depleted'
}
export function createMode(){
 const root=new T.Group(),d=defaults()
 const mat=c=>new T.MeshStandardMaterial({color:c,metalness:.3,roughness:.56})
 const white=mat(0xe4ded2),gray=mat(0x858996),dark=mat(0x242734),blue=mat(0x28437a),gold=mat(0xcd954a),lit=new T.MeshBasicMaterial({color:0x68ffc9})
 function part(g,m,x,y,z){let o=new T.Mesh(g,m);o.position.set(x,y,z);root.add(o);return o}
 function tube(r,h,m,z){let o=part(new T.CylinderGeometry(r,r,h,48),m,0,0,z);o.rotation.x=Math.PI/2;return o}
 function box(x,y,z,w,h,l,m){return part(new T.BoxGeometry(w,h,l),m,x,y,z)}
 tube(2.3,8,white,-5);tube(2.37,.48,gray,-1.18);tube(1.54,.77,dark,-.61);tube(1.2,.22,white,-.13);tube(.89,.05,dark,-.016)
 for(let i=0;i<4;i++)part(new T.TorusGeometry(.92+i*.124,.032,7,56),i===1?lit:gray,0,0,.024)
 for(let j=0;j<32;j++){
 const a=j*Math.PI/16,cs=Math.cos(a),sn=Math.sin(a)
 box(1.46*cs,1.46*sn,-.17,.12,.08,.17,j%8?gold:lit).rotation.z=a
 box(2.05*cs,2.05*sn,-.9,.4,.31,.16,j%2?white:gray).rotation.z=a
 }
 box(0,0,.015,.056,1,.02,white);box(0,0,.016,1,.056,.02,white)
 for(let s of [-1,1]){
 box(s*9,0,-4,17,.6,.6,gray)
 for(let i=0;i<3;i++){
 let x=s*(5+i*4.3)
 box(x,0,-4,4.15,13,.12,gold)
 for(let j=0;j<20;j++)box(x,(j-9.5)*.64,-3.86,4,.59,.07,blue)
 box(x,0,-3.78,.046,12.92,.1,gray)
 }
 box(0,s*3,-4,.42,5,.4,gray)
 box(0,s*5.45,-4,4,1.54,1,white)
 }
 const keys=e=>{if(['w','a','s','d','q','e',' '].includes(e.key.toLowerCase())){e.preventDefault();d.keys[e.key.toLowerCase()]=e.type==='keydown'}}
 const blur=()=>d.keys={}
 window.addEventListener('keydown',keys);window.addEventListener('keyup',keys);window.addEventListener('blur',blur)
 return Object.assign(d,{root,planet:3,reset(){Object.assign(d,defaults())},update(dt,cam){
 for(let t=0;t<dt;t+=.02)advance(d,Math.min(.02,dt-t))
 cam.position.set(d.x,d.y,d.range+3.1);cam.lookAt(d.x,d.y,-1)
 },dispose(){
 window.removeEventListener('keydown',keys);window.removeEventListener('keyup',keys);window.removeEventListener('blur',blur)
 root.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
 }})
}
