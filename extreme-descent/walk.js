import * as T from 'three'
export function driver(layer,w,sim,car,cars,index){
 const A=sim.position.clone(),B=new T.Vector3(),head=new T.Vector3()
 const lots=[]
 for(let [x,s,n] of [[7,180,0],[-7,180,38],[367,610,32],[353,610,37],[5,1490,46],[-216,800,45],[-5,498,3]]){
  if(n===index)n=(n+1)%cars.length
  lots.push({x,s,n})
 }
 const markers=[]
 for(const l of lots){
  const mesh=new T.Group()
  const model=cars[l.n]
  function part(b,h,d,x,y,z,color){
   const obj=new T.Mesh(new T.BoxGeometry(b,h,d),new T.MeshStandardMaterial({color}))
   obj.position.set(x,y,z);mesh.add(obj)
  }
  const {length:L,width:W,height:H}=model
  part(W,H*.45,L,0,H*.38,0,model.color)
  part(W*.88,H*.38,L*.56,0,H*.77,.18,0x1a3445)
  part(W*.9,.08,L*.58,0,H*.96,.18,model.color)
  for(let u of [-1,1]){
   for(let v of [-1,1])part(.27,.57,.63,u*W*.45,.29,v*L*.31,0x12161b)
   part(.39,.15,.06,u*W*.3,H*.5,L/2,0xff2512)
  }
  mesh.position.set(l.x,w.ground(l.x,l.s),-l.s);mesh.visible=false
  layer.add(mesh);markers.push(mesh)
 }
 let active=false,heading=0
 const nearest=()=>lots.map((l,i)=>({...l,i,d:Math.hypot(l.x-A.x,l.s+A.z)})).sort((a,b)=>a.d-b.d)[0]
 return {
  get active(){return active},
  enter(){
   if(!active){
    if(sim.velocity.length()>2)return 'Stop before leaving the car'
    sim.velocity.setScalar(0);sim.omega.setScalar(0)
    A.set(2.1,0,0).applyQuaternion(sim.quaternion).add(sim.position)
    heading=0;active=true;markers.forEach(m=>m.visible=true)
    return 'WASD to walk · turn with arrows · E to enter'
   }
   const lot=nearest()
   if(lot.d<3&&lot.d<Math.hypot(A.x-sim.position.x,A.z-sim.position.z))return lot
   if(Math.hypot(A.x-sim.position.x,A.z-sim.position.z)>4)return 'Walk closer to a car or press R to return'
   this.leave();return 'Back at the wheel'
  },
  leave(){active=false;markers.forEach(m=>m.visible=false)},
  step(dt,k){
   heading+=dt*2*((+!!k.ArrowRight)-(+!!k.ArrowLeft))
   const f=dt*(k.ShiftLeft?9:4)*((+!!(k.KeyW||k.ArrowUp))-(+!!(k.KeyS||k.ArrowDown))),r=dt*4*((+!!k.KeyD)-(+!!k.KeyA))
   B.set(A.x+f*Math.sin(heading)+r*Math.cos(heading),0,A.z-f*Math.cos(heading)+r*Math.sin(heading))
   if(Math.abs(B.x)<690&&Math.abs(B.z+800)<807&&!w.obstacles.some(o=>Math.abs(o.x-B.x)<o.w/2+.2&&Math.abs(o.z-B.z)<o.d/2+.2))A.copy(B)
   A.y=w.ground(A.x,-A.z)+1.68
  },
  pose(camera){
   camera.position.copy(A);head.set(Math.sin(heading),-.14,-Math.cos(heading)).add(A)
   camera.up.set(0,1,0);camera.lookAt(head)
  },
  label(){const l=nearest();return l.d<3?'E · Enter '+cars[l.n].name:'Walk · '+Math.round(l.d)+' m to '+cars[l.n].name+' · R to return'}
 }
}
