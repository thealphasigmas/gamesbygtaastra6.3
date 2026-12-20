// Use a time constant instead of a fixed fraction per rendered frame.
export function follow(current,target,response,dt){
 return current+(target-current)*-Math.expm1(-response*dt)
}
export function course(current,target,response,dt){
 const delta=target-current
 return current+Math.atan2(Math.sin(delta),Math.cos(delta))*-Math.expm1(-response*dt)
}
// Keep the airframe level over small surface details. Blend back into
// exact ground contact as the landing gear approaches the surface.
export function rideHeight(previous,terrain,altitude,dt){
 if(previous==null||altitude<.08)return terrain
 const clearance=Math.min(.75*altitude,5)
 const base=follow(previous,terrain,2+6/(1+altitude),dt)
 return Math.max(terrain-clearance,Math.min(terrain+clearance,base))
}
export function flightResolution(){
 let elapsed=0,frames=0,good=0,scale=1
 return dt=>{
 if(dt<=0||dt>.25)return scale
 elapsed+=dt;frames++
 if(elapsed>1.35&&frames>=6){
 const ms=elapsed*1000/frames
 if(ms>29){scale=Math.max(.58,scale-(ms>45?.2:.1));good=0}
 else if(ms<19){if(++good>=3){scale=Math.min(1,scale+.08);good=0}}
 else good=0
 elapsed=frames=0
 }
 return scale
 }
}

// Quality determines the native drawing buffer. Only opt-in modes can reduce it.
export function renderPolicy(quality,mode){
 if(quality==='Cinematic')return {floor:1,shadowMs:0,range:Infinity}
 if(mode==='Performance')return {floor:.7,shadowMs:50,range:85}
 if(mode==='Balanced')return {floor:.9,shadowMs:32,range:130}
 return {floor:1,shadowMs:16,range:190}
}
export function renderRatio(base,policy,factor){
 return base*Math.max(policy.floor,Math.min(1,factor))
}
