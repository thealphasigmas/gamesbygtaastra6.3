import {forecast} from './climate.js'
import {groundY} from './drive.js'
import * as T from 'three'
const V=T.Vector3,cl=x=>Math.max(0,Math.min(1,x))
export function effects(el,cam){
 let canvas=document.createElement('canvas');canvas.className='fx';el.append(canvas)
 const c=canvas.getContext('2d')
 let W,H,t,elapsed=0
 function project(o,x,y,z){
 const p=new V(x,y,z).applyMatrix4(o.matrixWorld).project(cam)
 return [(p.x+1)*W/2,(1-p.y)*H/2]
 }
 function aura(x,y,r,color,power){
 if(!(r>0)||!Number.isFinite(x+y+r)||r>W*5)return
 let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color+'00')
 c.fillStyle=g;c.globalAlpha=cl(power);c.fillRect(x-r,y-r,2*r,2*r)
 }
 function jet(obj,X,Y,Z,length,size,heat=1){
 let [x,y]=project(obj,X,Y,Z),[u,v]=project(obj,X,Y-length,Z)
 let d=Math.hypot(u-x,v-y),r=Math.max(1,d*size)
 if(!Number.isFinite(x+y+d)||d>H*4)return
 c.save();c.translate(x,y);c.rotate(Math.atan2(v-y,u-x))
 c.scale(1,.88+Math.sin(t*201+X)*.08)
 let g=c.createLinearGradient(0,0,d,0);g.addColorStop(0,'#fffadb');g.addColorStop(.18,'#ffb454');g.addColorStop(.52,'#ec5a2244');g.addColorStop(1,'#f5520500')
 c.globalAlpha=heat;c.fillStyle=g;c.beginPath();c.moveTo(0,-r);c.lineTo(d,-r*1.7);c.lineTo(d,r*1.7);c.lineTo(0,r);c.fill()
 aura(0,0,r*6,'#ff7c2c',heat*.76);aura(0,0,r*2,'#fffdd4',heat)
 c.restore()
 }
 return function draw(p,m,ship,k,dt,state,rocket){
 if(canvas.width!==el.clientWidth||canvas.height!==el.clientHeight){canvas.width=el.clientWidth;canvas.height=el.clientHeight}
 W=canvas.width;H=canvas.height;t=p;c.clearRect(0,0,W,H);c.save();c.globalCompositeOperation='lighter'
 if(rocket){
 if(p<.58){
 c.save();c.globalCompositeOperation="source-over"
 for(let j=0;j<130;j++){
 const phase=(j*.618+p*7)%1,side=j%2?-1:1
 const [x,y]=project(rocket[0],side*(.15+phase*3),-1.83-78*Math.max(0,p-.33)**2+phase*.62*Math.sin(j),Math.cos(j)*phase)
 aura(x,y,H*(.025+phase*.115),'#dce1e4',.38*(1-phase)*cl((p-.307)*51))
 }
 c.restore()
 }
 for(const motor of rocket){
 if(!motor.visible)continue
 jet(motor,0,-1.69,0,1.19+.12*Math.sin(p*140),.056,.83)
 for(let j=0;j<13;j++){
 let b=(j*.618+p*7)%1,[x,y]=project(motor,.06*Math.sin(j*7),-1.72-1.89*b,.09*Math.cos(j*16))
 aura(x,y,H*(.009+.041*b),'#ffbd78',.49*(1-b))
 }
 }
 }
 if(m){
 if(p<2.95){
 let hot=Math.sin((p+.48)*Math.PI/3.46)**2
 for(let i=0;i<155;i++){
 let a=i*2.4,b=(i*.236+t*4)%1,[x,y]=project(m.rig,2.23*Math.cos(a),-.56,2.23*Math.sin(a)),[u,v]=project(m.rig,Math.cos(a)*(2.4+b*1.15),-.6+8*b,Math.sin(a)*(2.4+b*1.15))
 if(!Number.isFinite(x+y+u+v))continue
 let R=Math.min(H*.13,H*.084)
 aura(x,y,R,'#ff6619',hot*.093)
 aura(x,y,R*.32,'#ffb437',hot*.29)
 if(Math.sin(a+(.36+.28*p))>0)continue
 let g=c.createLinearGradient(x,y,u,v);g.addColorStop(0,'#ffdd88');g.addColorStop(.33,'#ff4c14');g.addColorStop(1,'#bf410000')
 c.strokeStyle=g;c.globalAlpha=hot*(1-b)*.18;c.lineWidth=H*(.011+.024*b);c.lineCap="round";c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x*.65+u*.35,y*.65+v*.35+Math.sin(i*27+p*48)*H*.014,u,v);c.stroke()
 aura(u,v,H*.082,'#ff5b14',.066*hot*(1-b))
 }
 }
 if(p>6.04&&p<8.62)m.engines.forEach((e,i)=>{if(p<6.96||i%2===1)jet(e,0,-.5,0,(1.8+.24*Math.sin(t*137+i))*(p>=8?1.7:1),.077,.89)})
 if(p>6.9&&p<8.96){
 c.globalCompositeOperation='source-over'
 let strength=cl((p-6.9)*2.3)*cl((8.96-p)*1.18)
 for(let j=0;j<110;j++){
 let a=j*2.4,u=(p*.89+j*.618)%1,d=1.1+u*9,[x,y]=project(m.ground,Math.sin(a)*d,.14+u*Math.sin(j*44)**2*1.3,d*Math.cos(a))
 aura(x,y,H*(.04+.19*u),'#efb784',strength*.46*(1-u))
 }
 }
 }else if(ship){
 if(k==='r')for(let x of [-.14,0,.14])jet(ship,x,-1.36,0,1.44,.082)
 if(k==='l'||k==='a')jet(ship,0,-.56,0,1.12,.14,.68)
 if(k==='w'&&p%1>.81){
 let f=cl((p%1-.81)*6);c.globalCompositeOperation='source-over'
 for(let i=0;i<80;i++){let a=i*2.4,b=.7+f*(1+Math.sin(i)**2),[x,y]=project(ship,Math.cos(a)*b,Math.sin(f*Math.PI)*.55*Math.sin(i)**2,Math.sin(a)*b);aura(x,y,11,'#fffaff',.78*(1-f))}
 }
 if(k==='p')for(let i=0;i<32;i++){let a=i*2.4;let [x,y]=project(ship,.65*Math.cos(a),0,.65*Math.sin(a));aura(x,y,H*.12,'#ff570e',.43)}
 }
 c.restore()
 if(state.driving||m&&p>=8){
 const d=state.drive,f=forecast(state.weather),a=f.bearing*Math.PI/180
 const dx=Math.sin(a),dz=-Math.cos(a),base=m?m.ground.position.y:0
 const X=m?0:d.x,Z=m?0:d.z,light=f.daylight*.94+.06
 elapsed+=dt
 c.save()
 function dust(x,z,h,r,alpha){
 let v=new V(x,groundY(x,z)+h+base,z).project(cam)
 if(v.z>1||v.z<0||Math.abs(v.x)>1.3||Math.abs(v.y)>1.3)return
 aura((v.x+1)*W/2,(1-v.y)*H/2,H*r,'#edb57f',alpha*light)
 }
 for(let j=0;j<145;j++){
 let b=((elapsed*f.wind*.024+j*.618)%1-.5)*36,u=Math.sin(j*82)*17
 dust(X+b*dx-u*dz,Z+b*dz+u*dx,.19+Math.sin(j*19)**2*1.14,.015+.1*Math.abs(Math.sin(j)),f.opacity*.32*cl(f.wind/14))
 }
 if(state.weather.whirl){
 const u=(elapsed*.042)%1,centerX=11+dx*(u-.5)*17,centerZ=16+dz*(u-.5)*17
 const fade=Math.min(1,u*10,(1-u)*10)
 for(let j=0;j<142;j++){
 const t=(j*.618+elapsed*.17)%1,b=j*41+elapsed*5+t*8
 const radius=.21+t*.84
 const x=centerX+Math.cos(b)*radius+dx*t*t*2,z=centerZ+Math.sin(b)*radius+dz*t*t*2
 const distance=Math.hypot(x-X,z-Z)
 dust(x,z,.12+t*7,(.45+t*.8)/Math.max(9,distance),fade*(1-t)*.33)
 }
 }
 if(state.driving&&d.speed){
 let ca=Math.cos(d.heading),sa=Math.sin(d.heading)
 for(let j=0;j<88;j++){
 let u=(elapsed*1.4+j*.618)%1,x=(j%2?1:-1)*(1.08+.11*Math.sin(31*j)),z=(j%3-1)*1.1-u*.63*Math.sign(d.speed)
 dust(X+x*ca+z*sa+dx*f.wind*u*u*.06,Z+z*ca-x*sa+dz*f.wind*u*u*.06,.06+.29*Math.sin(u*Math.PI)*Math.abs(Math.sin(j)),.008+.046*u,.36*(1-u)*Math.abs(d.speed)*25)
 }
 }
 c.restore()
 }
 }
}
