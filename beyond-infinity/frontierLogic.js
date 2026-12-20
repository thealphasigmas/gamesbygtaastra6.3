// Fictional proximity-flight drills. Distances and lateral control rates are local to the course.
export const routes=[
 ['Europa Below','Ice shelf  /  Submersible','Map a channel under the ice before the probe runs out of power.','Current',.73,'#8ce5f5',
 ['Ping the ice roof','Measure the brine flow','Collect a plume sample','Upload the sonar map']],
 ['Titan Descent','Methane coast  /  Rotorcraft','Follow the haze down to the lakeshore and land on a survey platform.','Crosswind',1.1,'#ffc885',
 ['Sample the haze','Open radar imaging','Survey the shoreline','Set down on the pad']],
 ['Lunar Silence','South pole  /  Hopper','Bring a dark relay chain back online above a crater floor.','Trim bias',.26,'#d5dbff',
 ['Locate the fault','Isolate array B','Restart the repeater','Confirm the uplink']],
 ['Venus 52','Cloud deck  /  Aerostat','Recover four drifting atmospheric sensor packages.','Shear',1.38,'#ffdd91',
 ['Recover the anemometer','Recover the barometer','Recover the spectrometer','Recover the flight log']],
 ["Saturn’s Shadow",'Ring plane  /  Scout','Sample separate bands of orbiting ice in a narrow ring gap.','Orbit drift',.41,'#f8d9af',
 ['Measure dust density','Scan the ice grains','Record ring structure','Relay the observations']],
 ['Lost Signal','Deep space  /  Service craft','Track a silent probe and wake up its onboard radio.','Relative drift',.49,'#9bcaff',
 ['Acquire the beacon','Read the fault log','Reset the transmitter','Test the downlink']],
 ['Event Horizon','Accretion disk  /  Observatory','Gather four exposures outside the capture region of a black hole.','Tidal drift',1.22,'#ffba79',
 ['Calibrate the optics','Record the bright arc','Map the central shadow','Transmit the mosaic']],
 ['Gaganyaan','Earth orbit  /  Training','Practise precision positioning in an imagined Indian crew module exercise.','Orbit drift',.34,'#91dcff',
 ['Check attitude control','Confirm the solar array','Test the crew radio','Verify return alignment']]
]
const {sin,cos,min,max,hypot}=Math
const clamp=(v,r)=>max(-r,min(r,v))
export function start(id){
 return {id,step:0,t:0,x:0,y:0,z:0,vx:0,vy:0,charge:100,keys:{},guided:false,paused:false,ended:'',started:false,view:false,diagnostic:false,wrong:false,order:id%2,tip:'',until:0}
}
export function target(g,n=g.step){
 const side=g.id%2?-1:1
 const oscillation=g.id===3||g.id===5?.55*sin(g.t*.35+n):0
 const x=side*[3,-4,4,-2][n]+oscillation
 const y= g.id===1?[2,0,-1,-3.7][n]:[1.9,-2.3,-.5,2.2][n]*(g.id%3?-1:1)
 const z=-18*(n+1)
 return {x,y,z,dx:x-g.x,dy:y-g.y,range:g.z-z,miss:hypot(x-g.x,y-g.y)}
}
export function ready(g){
 const a=target(g)
 return a.range<.03&&a.miss<1.16&&hypot(g.vx,g.vy)<.88
}
export function action(g,key){
 if(g.ended)return
 if(key==='p'){g.paused=!g.paused;g.keys={};return}
 if(g.paused)return
 if(g.diagnostic){
 if(key==='1'||key==='2')diagnose(g,+key-1)
 return
 }
 if(key==='c'){g.view=!g.view;return}
 if(key==='g'){g.guided=!g.guided;g.started=true;return}
 if(key==='e'){
 if(!g.started){g.started=true;return}
 if(ready(g)){
 if(g.step===2){
 g.keys={};g.diagnostic=true;g.order=(g.id+Math.floor(g.t))%2;return
 }
 if(g.step===3){g.ended='complete';return}
 g.step++;g.tip='Confirmed   /   Next gate acquired';g.until=g.t+1.7
 }else{g.tip=target(g).range>.03?'Wait for the approach to finish.':'Close to 1.1 m and slow below 0.88 m/s.';g.until=g.t+2}
 return
 }
 g.guided=false;g.started=true;g.keys[key]=true
}
export function tick(g,dt){
 if(g.paused||g.ended||g.diagnostic||!g.started)return
 const a=target(g),k=g.keys,wind=routes[g.id][4]
 g.t+=dt
 const f=wind*(sin(g.t*1.25)+.34*cos(g.t*2.3)),h=wind*.68*cos(g.t*.8)
 g.drift=f
 const drag=g.id===0||g.id===1||g.id===3?1.45:.84
 const thrust=(e,v,w,hi,lo)=>g.guided?clamp(e*3-3.1*v-w,5):k[' ']?clamp(-v*8-w,7):5*(+!!k[hi]-+!!k[lo])
 const ax=thrust(a.dx,g.vx,f,'d','a'),ay=thrust(a.dy,g.vy,h,'w','s')
 g.vx=clamp(g.vx+(ax+f-drag*g.vx)*dt,4)
 g.vy=clamp(g.vy+(ay+h-drag*g.vy)*dt,4)
 g.x=clamp(g.x+g.vx*dt,8);g.y=clamp(g.y+g.vy*dt,4.5)
 if(Math.abs(g.x)===8)g.vx=0
 if(Math.abs(g.y)===4.5)g.vy=0
 g.z=max(a.z,g.z-min(4,.3+a.range*1.32)*dt)
 g.charge=max(0,g.charge-dt*(.63+.055*(Math.abs(ax)+Math.abs(ay))))
 if(!g.charge)g.ended='depleted'
}

// Instrument readings are synthetic training scenarios and values apply only to this drill.
export const diagnostics=[
 ['Plume sampler','Coolant is at 12%. The intake valve must stay closed until coolant exceeds 25%.','Start coolant pump','Open intake valve','Coolant restored. Sampling valve released.'],
 ['Radar altimeter','The visible camera reports no contrast. Radar still detects the ground through the haze.','Switch to radar','Disable radar','Terrain lock acquired.'],
 ['Relay power','Array B is offline. Array A is supplying steady power but the relay is still linked to B.','Transfer to array A','Reset array B','The lunar relay is transmitting again.'],
 ['Sample chamber','The filter seals correctly only below 5 kPa differential. The current difference is 9 kPa.','Equalise pressure','Lock the sample lid','The spectrometer is sealed.'],
 ['Imaging head','At the current speed, long exposures smear fast ice particles across the frame.','Shorten exposure','Lengthen exposure','The ice grains are now in focus.'],
 ['Transponder','Antenna A has lost its reference signal. The standby antenna has a strong lock.','Select standby','Retry antenna A','Probe carrier recovered.'],
 ['Photometry','The bright disk saturates the detector. Reduce sensitivity to resolve the inner edge.','Reduce gain','Increase gain','The inner edge is resolved.'],
 ['Crew radio','The primary loop has no return signal. The backup loop has passed its test.','Route to backup','Keep primary only','Voice link established.']
]
export function diagnose(g,index){
 if(!g.diagnostic||g.paused||g.ended)return
 if(index!==g.order){
 g.wrong=true;g.charge=Math.max(0,g.charge-5)
 if(!g.charge){g.ended='depleted';g.diagnostic=false}
 return
 }
 g.wrong=g.diagnostic=false
 g.step++;g.tip=diagnostics[g.id][4];g.until=g.t+3
}
