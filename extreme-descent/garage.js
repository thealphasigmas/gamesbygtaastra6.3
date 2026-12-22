import {Physics} from './physics.js'
const flat={width:40,length:3000,height:()=>0,center:()=>0,ground:()=>0,obstacles:[]}
const damage={engine:0,brakes:0,steering:0,wheels:[0,0,0,0]}
const cache=new Map()
export function compare(spec,tune={}){
 const key=spec.name+JSON.stringify(tune)
 if(cache.has(key))return cache.get(key)
 const test=new Physics(flat,spec), input={...tune,assist:'Assisted',throttle:1,steer:0,brake:0}
 let t=0
 for(;t<3600&&test.velocity.length()<100/3.6;t++)test.step(1/120,input,damage)
 test.reset();test.velocity.z=-100/3.6;input.throttle=0;input.brake=1
 for(let i=0;i<2400&&test.velocity.length()>.2;i++)test.step(1/120,input,damage)
 const result={time:t<3600?t/120:Infinity,stop:-test.position.z-5}
 test.reset();test.velocity.z=-100/3.6;input.grip=.76
 for(let i=0;i<2400&&test.velocity.length()>.2;i++)test.step(1/120,input,damage)
 result.wet=-test.position.z-5
 cache.set(key,result);return result
}

export function drawRoute(canvas,world,sim){
 const c=canvas.getContext('2d'),pos=sim.position,s=-pos.z
 c.clearRect(0,0,300,300)
 c.save();c.beginPath();c.arc(150,150,143,0,Math.PI*2);c.clip()
 c.fillStyle='#09101bc2';c.fillRect(0,0,300,300)
 const h=Math.atan2(-sim.quaternion.y*2*sim.quaternion.w,1-2*sim.quaternion.y**2)
 c.translate(150,218);c.rotate(-h)
 const scale=1.12
 c.beginPath()
 for(let u=-140;u<=280&&s+u<world.length;u+=3){
  const x=(world.center(s+u)-pos.x)*scale
  c.lineTo(x,-u*scale)
 }
 c.lineWidth=world.width*scale+4;c.strokeStyle='#b5c6d5';c.stroke()
 c.lineWidth-=4;c.strokeStyle='#394656';c.stroke()
 c.lineWidth=2;c.setLineDash([8,7]);c.strokeStyle='#fff9';c.stroke()
 c.setLineDash([]);for(const e of world.events||[]){if(e.s-s>215||e.s<s)continue;c.fillStyle=e.kind==="jump"?"#35e6ff":"#ffae36";const x=(world.center(e.s)-pos.x)*scale,y=-(e.s-s)*scale
 if(e.kind==="stunt"){c.fillStyle="#31ffdf";c.fillRect(x-3.3*scale,y,6.6*scale,12);c.fillStyle="#ff752a";c.fillRect(x+4.7*scale,y,3.5*scale,10)}else if(e.gap!=null){const half=world.width*scale/2; c.fillRect(x-half,y,half+(e.gap-e.radius)*scale,7);c.fillRect(x+(e.gap+e.radius)*scale,y,half-(e.gap+e.radius)*scale,7);c.fillStyle='#56ffc0';c.fillRect(x+(e.gap-e.radius)*scale,y,2*e.radius*scale,7);if(e.alt)c.fillRect(x+(e.alt.gap-e.alt.radius)*scale,y,2*e.alt.radius*scale,7)}
 else c.fillRect(x-13,y,26,7)}
 c.restore();c.save()
 c.fillStyle='#ff6529';c.strokeStyle='#fff';c.lineWidth=3
 c.beginPath();c.moveTo(150,193);c.lineTo(164,230);c.lineTo(150,224);c.lineTo(136,230);c.closePath();c.fill();c.stroke()
 c.lineWidth=2;c.strokeStyle='#ffffff75';c.beginPath();c.arc(150,150,143,0,Math.PI*2);c.stroke();c.restore()
}
