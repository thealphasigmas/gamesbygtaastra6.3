// Local -Z is forward. All distances are metres. The phase integrates the
// distance actually travelled so blocked movement and pauses stop the gait.
const {sin,cos,atan2,PI,min,max,abs,hypot,exp}=Math
const clamp=(x,lo=0,hi=1)=>max(lo,min(hi,x))
function smooth(x){const a=clamp(x);return a*a*(3-2*a)}
const cycleTau=2*PI

export function surfaceMotion(p,body,head,limbs,reflect,cloth){
 let prev,metres=0,phase=.25,speed=0,weight=0,fatigue=0,bank=0,tilt=0,lastYaw=0
 let board=-Infinity,grab=-Infinity,trip=-Infinity,items=0,lastHit
 return function animate(t,walk,travel,g,height){
  const reset=prev==null||t<prev||t-prev>.35||travel<metres
  const dt=reset?0:t-prev,yaw=p.rotation.y,count=g?.cargo?.length||0
  const sYaw=sin(yaw),cYaw=cos(yaw)
  if(reset){
   phase=.25;speed=weight=fatigue=bank=tilt=0;lastYaw=yaw
   items=count;lastHit=g?.life?.lastHit;board=grab=trip=-Infinity
  }
  if(count>items||g?.suitAction==='kneel')grab=t
  if(g?.life?.lastHit>lastHit||g?.suitAction==='stumble')trip=t
  if(g?.suitAction==='board'||g?.suitAction==='climb'){board=t;g.suitAction=''}
  if(g?.suitAction==='kneel'||g?.suitAction==='stumble')g.suitAction=''
  lastHit=g?.life?.lastHit;items=count
  const delta=atan2(sin(yaw-lastYaw),cos(yaw-lastYaw))
  const turn=dt?clamp(delta/dt,-4,4):0
  lastYaw=yaw
  const response=1-exp(-dt*10),target=clamp(walk,0,6)
  bank+=(turn-bank)*response
  tilt+=(clamp(target-speed,-1,1)-tilt)*response
  speed+=(target-speed)*response
  fatigue+=((g?.tired?1:clamp((30-(g?.stamina??100))/30))-fatigue)*(1-exp(-dt*3))
  weight+=(smooth(target/.85)-weight)*(1-exp(-dt*(target>.4?15:11)))
  const run=smooth((speed-1.8)/3.2)
  // With longer strides the boot leaves the ground earlier, giving a
  // low-gravity flight interval at a run and double support at walking pace.
  const stride=1.14+.64*smooth(speed/2.7)+1.31*run
  const support=.57-.17*smooth(speed/2.7)-.165*run
  const advance=reset?0:clamp(travel-metres,0,dt*6)
  phase=(phase+advance/stride)%1
  prev=t;metres=travel
  const a=cycleTau*(phase-support*.5),sway=cos(a)*weight
  const lift=sin(a)*weight,idle=1-weight
  const scoop=smooth((t-grab)/.66)*smooth((2.12-t+grab)/.84)*idle
  const stumble=smooth((t-trip)/.16)*smooth((.9-t+trip)/.74)
  const step=smooth((t-board)/.4)*smooth((1.14-t+board)/.58)
  const breath=sin(t*1.94+.64*sin(t*.87))*(1+fatigue*.7)
  const lean=.046+.17*step+.079*weight+.082*run+.086*tilt+.105*fatigue+.51*scoop+.34*stumble
  const roll=.021*sway+.011*sin(t*.8)*idle+.041*bank
  const shift=.024*sway+.013*sin(.72*t)*idle+.052*scoop
  const hips=.906-weight*(.026+.019*run)+cos(a*2)*weight*(.026-.069*run)-.442*scoop-.091*stumble
  const twist=.111*lift+.019*sin(t*.77)+.043*bank+.11*scoop
  body.position.set(shift,hips+.083+.0034*breath,0)
  body.rotation.set(-lean,twist,roll,'YXZ')
  head.rotation.set(.022*cos(t*.54)+.6*lean-.043*weight-.5*scoop-.077*fatigue,
    .097*idle*sin(t*.67)+.027*sin(t*1.31)+.083*bank-.79*twist,-roll*.58,'YXZ')
  for(const limb of limbs){
   const {arm,leg,knee,elbow,ankle,s}=limb
   const u=(phase+(s<0?.5:0))%1
   const swing=clamp((u-support)/(1-support)),arc=sin(PI*swing)
   // In stance the heel retreats through local Z at ground speed.
   const z=u<support?stride*(u-support*.5):stride*support*.5*cos(PI*swing)
   const dz=(s<0?-.22*step:0)+(z-.018)*weight+s*.036*idle+scoop*(s>0?.31:-.28)
   const x=.113*s+shift
   const floor=height&&!g?.inside?clamp(height(p.position.x+cYaw*x+sYaw*dz,p.position.z-sYaw*x+cYaw*dz)-p.position.y,-.13,.15):0
   const clearance=(s<0?.26*step:0)+(.121+.136*run)*arc**1.4*weight+.04*scoop*(s>0?1:0)
   const hipY=hips+s*.013*lift+.5*floor
   const dy=hipY-.173-clearance-floor
   const reach=clamp(hypot(dy,dz),.0771,.76695)
   const flex=Math.acos(clamp((reach*reach-.422**2-.345**2)/(.844*.345),-1,1))
   const hip=atan2(-dz,dy)+atan2(.345*sin(flex),.422+.345*cos(flex))
   leg.position.set(x,hipY,0)
   leg.rotation.set(hip,-s*.049,.014*s-shift*.94,'ZXY')
   knee.rotation.x=-flex
   ankle.rotation.x=flex-hip-.43*sin(cycleTau*swing)*arc*weight-.76*scoop*(s>0?1:0)
   // One hand reaches for the sample while the other braces on the thigh.
   const swingArm=s*lift
   arm.rotation.set(-.117+(.39+.21*run)*swingArm+.017*sin(t*1.16+s)
      +step*(s>0?1.52:.48)+scoop*(s>0?.14:-.24)+stumble*.6,
     s*(.19+.126*run+.37*scoop),s*(.126+.02*breath+.08*run+.24*stumble-.11*scoop),'YXZ')
   elbow.rotation.x=.32+.24*weight+.41*run+.139*swingArm+.026*sin(t*1.67+s)+scoop*(s>0?-.24:.64)
  }
  reflect(body.rotation.x+head.rotation.x*5,yaw+head.rotation.y*4)
  const dust=clamp(travel*.006)
  cloth.color.setRGB(1-.086*dust,1-.218*dust,1-.329*dust)
 }
}
