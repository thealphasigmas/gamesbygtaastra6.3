import {Physics} from './physics.js'
import {cars} from './cars.js'
import {compare} from './garage.js'
const flat={width:40,length:30000,height:()=>0,center:()=>0,ground:()=>0,obstacles:[]},damage={engine:0,brakes:0,steering:0,wheels:[0,0,0,0]}
console.log('id,model,hp,mass_kg,target_0_100_s,limit_kmh,zero_to_100_s,flat_peak_140s_kmh,stop_100_dry_m,stop_100_rain_m')
for(const [k,c] of cars.entries()){
 const test=new Physics(flat,c), input={assist:'Assisted',throttle:1,steer:0,brake:0}
 let top=0
 for(let i=0;i<120*140;i++){test.step(1/120,input,damage);top=Math.max(top,-test.velocity.z*3.6)}
 const {time,stop,wet}=compare(c)
 console.log([k,c.name,c.hp,c.mass,c.target100,c.maxKmh||c.limit,time.toFixed(2),top.toFixed(1),stop.toFixed(1),wet.toFixed(1)].join(','))
}
