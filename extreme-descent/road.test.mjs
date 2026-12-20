import {Physics} from './physics.js'
import {realCars} from './real.js'
import assert from 'node:assert/strict'
const flat={width:20,center:()=>0,height:()=>0,ground:()=>0,obstacles:[]}
const healthy={engine:0,steering:0,brakes:0,wheels:[0,0,0,0]}
const input={assist:'Assisted',throttle:1,brake:0,steer:0}
for(const car of realCars){
 const p=new Physics(flat,car)
 let accel=0
 for(let step=1;step<=140*120;step++){
  p.step(1/120,input,healthy)
  if(!accel&&p.velocity.length()*3.6>=100)accel=step/120
 }
 const terminal=p.velocity.length()*3.6
 console.log(car.name,accel.toFixed(2)+' s to 100 km/h',terminal.toFixed(1)+' km/h after 140 s')
 assert(Math.abs(accel-car.target100)<.15)
 assert(Math.abs(terminal-car.maxKmh)<1)
}
