import * as T from 'three'
import {explorer} from './pressureSuit.js'
import {sites,blocked,note} from './roamLogic.js'
import {samples} from './field.js'
const {hypot,atan2,sin,cos,min,max}=Math
const free=(g,x,z)=>hypot(x,z)<335&&!blocked(g,x,z)
const remaining=(b,x,z)=>hypot(x-b.x,z-b.z)

// Plan around rock shelves and the rover only when the direct path is blocked.
// Replan on a moving goal, not every animation tick.
export function routeBuddy(g,b,x,z,r){
 const step=1.65
 const direct=(a,c)=>{
  const count=Math.ceil(hypot(a-b.x,c-b.z)/.25)
  for(let i=1;i<=count;i++)if(!free(g,b.x+(a-b.x)*i/count,b.z+(c-b.z)*i/count))return false
  return true
 }
 const d=remaining(b,x,z)
 if(d<=r)return []
 const ax=x+(b.x-x)*r*.9/d,az=z+(b.z-z)*r*.9/d
 if(direct(ax,az))return [[ax,az]]
 let best={x:b.x,z:b.z,i:0,j:0,cost:0,d,score:d}
 const q=[best], costs=new Map([[0,0]])
 for(let n=0;n<1000&&q.length;n++){
  let k=q.length-1
  for(let i=0;i<q.length;i++)if(q[i].score<q[k].score)k=i
  const [p]=q.splice(k,1)
  if(p.d<best.d)best=p
  if(p.d<r)break
  for(let i=p.i-1;i<=p.i+1;i++)for(let j=p.j-1;j<=p.j+1;j++){
   const id=i*2048+j,cost=p.cost+step*hypot(i-p.i,j-p.j)
   if((costs.get(id)??Infinity)<=cost)continue
   const u=b.x+i*step,v=b.z+j*step
   if(!free(g,u,v)){costs.set(id,-1);continue}
   let clear=true
   for(let a=.125;a<1;a+=.125)if(!free(g,p.x+(u-p.x)*a,p.z+(v-p.z)*a)){clear=false;break}
   if(!clear)continue
   const dist=hypot(u-x,v-z)
   costs.set(id,cost)
   q.push({x:u,z:v,i,j,cost,d:dist,score:cost+dist*1.3,prev:p})
  }
 }
 const points=[]
 for(let p=best;p.prev;p=p.prev)points.push([p.x,p.z])
 return points.reverse()
}

export function buddy(outside,height,g){
 const suit=explorer(outside,false),body=suit.p.children[0]
 suit.p.scale.setScalar(.958)
 suit.p.traverse(o=>{
  if(o.material?.color?.getHex()===0xb5471d)o.material.color.setHex(0x139ebc)
 })
 const beacon=new T.Mesh(new T.SphereGeometry(.033,8,6),new T.MeshBasicMaterial({color:0x7deaff}))
 body.add(beacon);beacon.position.set(-.174,.58,.27)
 const b=g.buddy={x:-2.6,z:5.3,mode:'follow',heading:2.8,travel:0,carry:0,status:'Following'}
 let path=[],refresh=0,goalX=0,goalZ=0,lastTime=0,dig=0
 function order(mode){
  if(mode==='scout'&&!g.way)return
  b.mode=mode;b.status={base:'Heading home',follow:'Following',hold:'Holding',scout:'Scouting',stranded:'Distress beacon'}[mode]
  if(mode==='scout')b.target=g.way.slice()
  path=[];refresh=0;dig=0
 }
 g.orderBuddy=mode=>{if(b.mode!=='stranded')order(mode)}
 g.strandBuddy=(x,z)=>{b.x=x;b.z=z;b.carry=0;order('stranded')}
 g.rescueBuddy=()=>order('follow')
 return function update(g,dt){
  const time=g.time
  if(time<lastTime){b.x=-2.6;b.z=5.3;b.carry=0;order('follow')}
  lastTime=time
  const down=b.mode==='stranded',atHome=g.inside||b.mode==='base'
  const [x,z]=b.mode==='scout'?b.target:atHome?[3,1]:[g.x,g.z]
  const r=b.mode==='scout'?2.4:g.driving&&!atHome?4:2.7
  const dist=remaining(b,x,z)
  const paused=g.paused||g.preflight||g.menu||g.exhausted||g.survey
  let speed=0
  if(!paused&&!down){
   if(b.carry&&(g.archived.includes(b.carry)||g.cargo.includes(b.carry)))b.carry=0
   if(b.carry&&remaining(b,g.inside?3:g.x,g.inside?1:g.z)<4.6){
    g.cargo.push(b.carry);note(g,'Mira · '+samples[b.carry]+' transferred to your pack');b.carry=0
   }
   if(b.mode!=='hold'&&dist>r&&!dig){
    if(time>=refresh||hypot(x-goalX,z-goalZ)>6){
     path=routeBuddy(g,b,x,z,r)
     refresh=time+(path.length?3:1.8);goalX=x;goalZ=z
    }
    if(path.length){
     const [u,v]=path[0],len=remaining(b,u,v)
     const a=atan2(u-b.x,b.z-v),turn=atan2(sin(a-b.heading),cos(a-b.heading))
     b.heading+=turn*(1-Math.exp(-dt*9))
     const ds=min(len,dt*min(4.8,max(1.1,(dist-r)*1.6)))
     const nx=b.x+sin(a)*ds,nz=b.z-cos(a)*ds
     if(free(g,nx,nz)){
      b.x=nx;b.z=nz;b.travel+=ds;speed=ds/max(dt,.001)
      if(len-ds<.03){path.shift();if(!path.length)refresh=0}
      b.status=b.carry?'Returning sample':b.mode==='scout'?'Scouting':atHome?'Heading home':'Following'
     }else{refresh=0;path=[]}
    }else b.status='Route blocked'
   }else if(b.mode==='scout'&&!dig){order('hold');b.status='On station'}
   else if(b.mode==='base'&&dist<=r)b.status='At habitat'
   if(!b.carry&&b.mode!=='base'){
    const index=sites.findIndex(([,u,v],i)=>samples[i]&&remaining(b,u,v)<5&&!g.archived.includes(i)&&!g.cargo.includes(i))
    if(index>0){
     dig+=dt;b.status='Sampling'
     if(dig>=2.5){order('follow');b.carry=index;note(g,'Mira · Sample sealed. Returning to you.')}
    }else dig=0
   }
  }
  suit.p.visible=!g.inside&&!g.survey&&remaining(b,g.x,g.z)<90
  if(!suit.p.visible)return
  suit.p.position.set(b.x,height(b.x,b.z),b.z)
  suit.p.rotation.y=-b.heading
  suit.animate(time+.7,speed,b.travel)
  body.rotation.x-=down?.43:dig?.57:0
  beacon.material.color.setHex(down?0xff5422:0x7deaff)
  beacon.visible=!down||sin(time*8)>-.25
 }
}
