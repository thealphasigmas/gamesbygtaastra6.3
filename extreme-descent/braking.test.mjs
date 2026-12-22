import assert from 'node:assert/strict'
import {Physics} from './physics.js'
import {cars} from './cars.js'
import {compare} from './garage.js'
const flat={width:40,length:5000,height:()=>0,center:()=>0,ground:()=>0,obstacles:[]}
const undamaged={engine:0,brakes:0,steering:0,wheels:[0,0,0,0]}
for(const car of cars){
 const {stop,wet,time}=compare(car)
 assert(stop>24&&stop<54&&wet>stop&&Number.isFinite(time),car.name)
 if(car.target100)assert(Math.abs(time-car.target100)<.2,car.name)
}
for(const id of [47,33,32,38]){
 const sim=new Physics(flat,cars[id])
 const stop=()=>{
  const temp=sim.rotor;sim.reset();sim.rotor=temp
  const z=sim.position.z
  sim.velocity.z=-100/3.6
  for(let i=0;i<20*120&&sim.velocity.length()>.2;i++)sim.step(1/120,{brake:1,steer:0,assist:'Assisted'},undamaged)
  return z-sim.position.z
 }
 const cold=stop()
 for(let i=0;i<30;i++)stop()
 const hot=stop(),C=sim.rotor
 console.log(cars[id].name,cold.toFixed(2),hot.toFixed(2),Math.round(C))
 assert(C>350&&hot>cold)
 for(let i=0;i<60*120;i++)sim.step(1/120,{steer:0,assist:'Assisted'},undamaged)
 assert(sim.rotor<C)
 sim.reset()
 assert(sim.fade===0&&Math.abs(stop()-cold)<.01)
}
