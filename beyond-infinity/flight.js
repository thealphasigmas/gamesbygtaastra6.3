// NASA/JPL MSL landing press kit, nominal timeline on p. 29.
// Intermediate states and atmospheric conditions are illustrative.
export const chapters=[
 ['Atmospheric entry',0,125000,5900,'The aeroshell banks over Mars. The heat shield takes the brunt of the incoming flow.'],
 ['Peak heating',75,41100,5050,'Compressed gas glows around the capsule. The outer heat shield can reach about 2,100 °C.'],
 ['Guided descent',140,19800,1230,'Bank reversals steer the capsule toward Gale Crater as the plasma fades.'],
 ['Parachute deployment',254,11000,405,'The supersonic parachute opens above the backshell and slows the vehicle.'],
 ['Heat shield release',278,8000,125,'The shield drops away, exposing the rover and its downward-looking camera.'],
 ['Radar lock',313,4420,96,'Radar measures the remaining distance to the crater floor.'],
 ['Powered descent',364,1600,80,'The backshell and parachute separate. Eight engines brake the descent stage.'],
 ['Sky crane',404,20,.75,'Four engines stay lit while the bridle lowers Curiosity onto its wheels.'],
 ['Touchdown',416,0,0,'The cables release. The descent stage flies clear of the rover.'],
 ['Bradbury Landing',431,0,0,'Curiosity rests on the floor of Gale Crater. The mast is shown deployed for the surface view.']
]
export function profile(p){
 p=Number.isFinite(p)?Math.max(0,Math.min(chapters.length,p)):0
 const index=Math.min(9,Math.floor(p)),q=p-index,a=chapters[index],b=chapters[index+1]||a
 let blend=(i,f=q)=>a[i]+(b[i]-a[i])*f
 let height=blend(2,index===6?1-(1-q)**2:q),speed=blend(3,index===3?1-(1-q)**4:index===7?0:q)
 return {height,speed,elapsed:blend(1),pressure:740*Math.exp(-height/10800),temp:-27-68*(1-Math.exp(-height/19000)),index,q}
}

// Only compare timestamps from the same animation clock.
export function frameSeconds(now,last){
 return last==null||!Number.isFinite(now-last)?0:Math.max(0,Math.min(.27,(now-last)/1000))
}
