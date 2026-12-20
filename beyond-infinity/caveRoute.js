// Cave coordinates use distance into the tube as the positive longitudinal axis.
export const centre=d=>1.4*Math.sin(d*.115)+1.1*Math.sin(d*.214)
export const width=d=>7.4+1.55*Math.sin(d*.26)+1.12*Math.sin(d*.082)
export const floor=(x,d)=>-.032*d+.13*Math.sin(d*.75+x*.5)+.09*Math.cos(x*1.1-d*.41)
export const route=[
 [0,0,'Enter the skylight','Descend','Lower your suit on the safety line.'],
 [12,-1,'Ice lens','Cut ice core','Recover ice for the outpost water supply.'],
 [24,1,'Abandoned relay','Read log','The relay still has backup power.'],
 [38,-1,'Rescue the rover','Winch','Hold to haul. Release before the cable overheats.'],
 [50,1,'Hidden field lab','Open archive','Recover the rover’s missing survey record.'],
 [62,-1,'Power station','Install cell','Connect the recovered rover cell to the field grid.'],
 [71,1,'Water extractor','Install pump','Load your ice core and start the extractor.'],
 [82,-1,'Underground habitat','Build shelter','Fit the pressure shell around the frame.'],
 [82,-1,'Pressure check','Seal airlock','Close the hatch and test for leaks.'],
 [82,-1,'Outpost online','Refill oxygen','Explore the tube or return to the surface lift.']
]
export const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
export function target(g){
 const [d,side]=route[g.stage]
 return {d,x:centre(d)+side*1.88}
}
export function gap(g){
 const q=target(g)
 return Math.hypot(g.d-q.d,g.x-q.x)
}
export function diver(stage=0){
 stage=Number.isInteger(stage)?clamp(stage,0,9):0
 const d=stage>1?route[stage-1][0]:0
 return {stage,d,x:centre(d),yaw:0,pitch:-.06,depth:stage?32:0,guide:false,light:true,air:100,heat:0,haul:stage>3?1:0,pull:false,jam:0,hint:'',until:0,t:0,paused:false,walk:0,speed:0,keys:{},stick:[0,0]}
}
function tell(g,text){g.hint=text;g.until=g.t+5}
export function operate(g){
 if(g.paused||g.lowering)return
 if(g.stage===9&&g.d<3){g.recovered=true;return}
 if(g.stage>=1&&g.d<3&&g.air<80){g.air=100;tell(g,'Lift supply connected. Oxygen restored.');return}
 if(gap(g)>2.05){g.guide=!g.guide;return}
 g.guide=false
 if(g.stage===3){g.pull=true;return}
 if(g.stage===9){g.air=100;tell(g,'Air supply restored. Lift at the start of the tube.');return}
 if(g.stage===0){g.lowering=true;return}
 if(g.stage===2||g.stage===4||g.stage===8)g.air=100
 tell(g,[
  '', 'Core sealed. Follow the orange relay mast.',
  'Last log — “Our rover dropped through the crust. Left wall, 14 metres ahead.”',
  '', 'Archive recovered. Ice extends beneath the entire vault.',
  'Power restored. Service lights online.', 'Water flowing. The shelter can now be pressurised.',
  'Structure complete. One last seal.', 'Pressure stable. Base saved. Oxygen restored.'
 ][g.stage])
 g.stage++
}
export function move(g,dt){
 if(g.paused||g.recovered)return
 g.t+=dt
 if(g.lowering){
  g.depth=clamp(g.depth+dt*6,0,32)
  if(g.depth===32){g.lowering=false;g.stage=1;tell(g,'On the floor. Follow the marker or use Guide me.')}
  return
 }
 if(!g.stage)return
 const k=g.keys
 g.air=Math.max(0,g.air-dt*(g.speed>3?.64:.36))
 if(!g.air){
  g.d=g.stage===9?82:0;g.x=centre(g.d);g.air=100;g.pull=g.guide=false
  tell(g,'Oxygen exhausted. Rescued at the nearest air supply.');return
 }
 g.jam=Math.max(0,g.jam-dt)
 if(g.stage===3&&g.pull&&!g.jam&&gap(g)<=2.05){
  g.heat+=dt*.36;g.haul+=dt*.18
  if(g.heat>=1){g.jam=2;g.haul=Math.max(0,g.haul-.13);g.pull=false;tell(g,'Thermal trip. Let the winch cool, then hold again.')}
  if(g.haul>=1){g.haul=1;g.stage=4;g.pull=false;tell(g,'Rover recovered. Salvaged a working power cell.')}
 }else g.heat=Math.max(0,g.heat-dt*.52)
 const u=(+!!k.d)-(+!!k.a)+g.stick[0],v=(+!!k.w)-(+!!k.s)-g.stick[1],mag=Math.hypot(u,v)
 if(mag>.04||k.arrowleft||k.arrowright)g.guide=false
 if(g.guide){
  const q=target(g),dz=q.d-g.d,dx=q.x-g.x
  const point=g.d+clamp(dz,-3,3)
  const aim=Math.atan2(Math.abs(dz)>3?centre(point)-g.x:dx+route[g.stage][1]*3.02,point-g.d)
  g.yaw+=Math.atan2(Math.sin(aim-g.yaw),Math.cos(aim-g.yaw))*Math.min(1,6*dt)
  g.pitch+=(-.12-g.pitch)*Math.min(1,4*dt)
  g.d+=clamp(dz,-3.6*dt,3.6*dt)
  g.x+=clamp((Math.abs(dz)>3?centre(g.d):q.x)-g.x,-dt*3.6,dt*3.6)
  g.speed=3.6
  if(gap(g)<1.65){g.guide=false;g.speed=0}
 }else{
  g.yaw+=((+!!k.arrowright)-(+!!k.arrowleft))*dt*1.65
  g.pitch=clamp(g.pitch+((+!!k.arrowup)-(+!!k.arrowdown))*dt,-1.35,1.23)
  const speed=(k.shift?4.5:2.65)/Math.max(1,mag)
  g.speed=speed*mag
  g.x+=dt*speed*(Math.cos(g.yaw)*u+Math.sin(g.yaw)*v)
  g.d+=dt*speed*(Math.cos(g.yaw)*v-Math.sin(g.yaw)*u)
 }
 g.walk+=g.speed*dt
 g.d=clamp(g.d,-2,88)
 g.x=clamp(g.x,centre(g.d)-3.05,centre(g.d)+3.05)
}
