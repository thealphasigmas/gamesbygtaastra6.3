import * as T from 'three'
const {round,max,min}=Math
const sec=t=>t.toFixed(2)+' s'
function read(key){try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
function write(key,data){try{localStorage.setItem(key,JSON.stringify(data));return true}catch{return false}}
export function layout(cfg){
 return 351273+cfg.map*3317+['Light','Normal','Dense'].indexOf(cfg.density)*137
}
// Bake body and tyres in local coordinates once, with a single translucent material.
function silhouette(car){
 const vertices=[],root=car.root
 root.updateMatrixWorld(true)
 const inv=root.matrixWorld.clone().invert(),q=new T.Vector3(),m=new T.Matrix4()
 root.traverseVisible(o=>{
  if(!o.isMesh||o.isInstancedMesh||!(/paint|glass|windscreen|tread|rubber|tyre|metal|coachwork|body|alloy/i.test(o.material.name)||o.userData.shell))return
  const a=o.geometry.attributes.position,idx=o.geometry.index
  if(!a)return
  m.multiplyMatrices(inv,o.matrixWorld)
  for(let i=0;i<(idx?.count||a.count);i++){
   q.fromBufferAttribute(a,idx?idx.getX(i):i).applyMatrix4(m)
   vertices.push(q.x,q.y,q.z)
  }
 })
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 const mesh=new T.Mesh(g,new T.MeshBasicMaterial({color:0x62ffef,transparent:true,opacity:.22,depthWrite:false}))
 mesh.visible=false
 return mesh
}
export class Race{
 constructor(world,layer,car,cfg,start,seed){
  this.world=world;this.start=start;this.check=start;this.timed=cfg.mode===9
  this.targets=[];this.splits=[];this.points=[];this.penalty=0;this.recovered=0
  const distance=world.length-start
  const count=max(1,round(distance/550))
  for(let i=1;i<count;i++){
   let s=round(start+i*distance/count)
   for(let k=0;k<30&&(world.events.some(e=>Math.abs(e.s-s)<38)||world.ramps?.some(r=>Math.abs(r.s-s)<60)||cfg.map===2&&s>600&&s<1540);k++)s+=10
   if(s<world.length-80&&(!this.targets.length||s>this.targets.at(-1)+170)&&!(cfg.map===2&&s>600&&s<1540))this.targets.push(s)
  }
  this.gold=round(distance/[38,28,49,30,29,37,31,35][cfg.map]+6)
  this.id='descent5/'+[cfg.map,cfg.mode,cfg.car,start,cfg.weather,cfg.density,cfg.assist].join('.')
  if(world.course)this.id+='.'+[world.course.id,world.course.leg,cfg.job,cfg.risk7].join('.')
  this.pb=read(this.id)||{}
  this.trace=read(this.id+'/trace')
  if(this.trace?.seed!==seed)this.trace=null
  this.seed=seed
  this.group=new T.Group();layer.add(this.group)
  this.player=car
  const markers=new T.InstancedMesh(new T.BoxGeometry(.18,4,.18),new T.MeshBasicMaterial({color:0x57f8de}),this.targets.length*2)
  let n=0
  for(const s of this.targets)for(const side of [-1,1])markers.setMatrixAt(n++,new T.Matrix4().makeTranslation(world.center(s)+side*(world.width/2-.3),world.height(s)+2,-s))
  this.group.add(markers)
 }
 tick(sim,time,toast){
  const s=-sim.position.z
  if(this.points.length<4500&&time>=this.points.length*.12){
   const p=sim.position,q=sim.quaternion
   this.points.push([p.x,p.y,p.z,q.x,q.y,q.z,q.w].map(x=>round(x*1000)/1000))
  }
  const i=this.splits.length
  if(s>=this.targets[i]){
   this.splits.push(time+this.penalty)
   const delta=time+this.penalty-this.pb.splits?.[i]
   toast('Split '+(i+1)+'   /   '+sec(time+this.penalty)+(Number.isFinite(delta)?'   '+(delta>0?'+':'')+sec(delta):''))
  }
  if(this.splits.length&&s>=this.targets[this.splits.length-1]&&sim.grounded&&sim.quaternion.x**2+sim.quaternion.z**2<.18){
   const cp=this.targets[this.splits.length-1]
   if(this.check<cp&&!this.world.events.some(e=>Math.abs(e.s-s)<18)&&!this.world.ramps?.some(r=>Math.abs(r.s-s)<40))this.check=s
  }
 }
 draw(time,active,enabled){
  const w=this.world
  w.ghost=null
  if(this.mesh)this.mesh.visible=false
  if(!active||!enabled||!this.trace?.path)return
  const t=time/.12,i=Math.floor(t),a=this.trace.path[i],b=this.trace.path[i+1]
  if(!a||!b)return
  if(!this.mesh){this.mesh=silhouette(this.player);this.group.add(this.mesh);this.to=new T.Quaternion()}
  const m=this.mesh
  m.position.set(...a.slice(0,3).map((x,j)=>x+(b[j]-x)*(t-i)))
  m.quaternion.fromArray(a,3).slerp(this.to.fromArray(b,3),t-i)
  m.visible=m.position.distanceTo(this.player.root.position)>.9
  if(m.visible)w.ghost=m.position
 }
 finish(time,clean,streak){
  const total=time+this.penalty,p=this.pb
  const medal=total<=this.gold?'Gold':total<=this.gold*1.25?'Silver':total<=this.gold*1.55?'Bronze':'Finished'
  const faster=!p.time||total<p.time
  let saved=true
  if(faster){
   p.time=total;p.splits=this.splits
   if(this.points.length<4500)saved=write(this.id+'/trace',{seed:this.seed,path:this.points})
  }
  p.clean=max(clean,p.clean||0);p.streak=max(streak,p.streak||0)
  saved=write(this.id,p)&&saved
  return '<div class="splitCard"><small>'+medal+(faster?'　 /　 Personal best':'')+'</small><strong>'+sec(total)+'</strong>Best '+sec(p.time)+' · Gold ≤ '+this.gold+' s'+(this.penalty?' · +'+this.penalty+' s penalties':'')+'<br>Best passes '+p.clean+' · Best streak '+p.streak+'</div><div class="muted">'+this.splits.map((s,i)=>'CP '+(i+1)+'　'+sec(s)).join('　·　')+'</div>'+(!saved?'<p>Storage full. Record not saved in full.</p>':'')
 }
}
