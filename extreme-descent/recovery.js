// Walk back from the incident, looking for a clear chassis-length of road.
// Never advance over the next obstacle or over a checkpoint by resetting.
export function safePoint(world,spec,desired){
 const q=Math.min(world.length-9,Math.max(5,Number.isFinite(desired)?desired:5))
 const radius=spec.length*.5+2.2
 for(let i=0;i<160;i+=2){
  const s=Math.max(5,q-i)
  if(s===5)return 5
  if(Math.abs(world.height(s-radius)-world.height(s+radius))>radius*1.8)continue
  if(world.ramps?.some(r=>s>r.s-r.len-radius&&s<r.s+radius))continue
  if(world.loops?.some(r=>Math.abs(r.s-s)<r.R+radius))continue
  const x=world.center(s)
  const danger=o=>!o.broken&&Math.abs(o.z+s)<radius+(o.d||1)*.5&&Math.abs(o.x-x)<spec.width*.5+(o.w||1)*.5+1.6
  if(world.obstacles?.some(danger))continue
  if(world.gates?.some(g=>Math.abs(g.s-s)<radius+12))continue
  return s
 }
 return Math.max(5,q-160)
}
