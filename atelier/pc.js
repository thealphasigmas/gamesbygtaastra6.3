// Open-frame workstation. Local +Z is the open service panel.
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export function build(T,id,c){
 const pc=new T.Group(),pi=Math.PI,turn=2*pi,n=(c.style2||0)+1
 const metal=(color,m=.38,r=.43,light=0)=>new T.MeshStandardMaterial({color,metalness:m,roughness:r,emissive:color,emissiveIntensity:light})
 const shell=metal(c.body,.31),gpu=metal(c.trim,.43),alloy=metal('#8e959f',.72,.31),charcoal=metal('#242936'),obsidian=metal('#0b0e14',.12),braid=metal('#32343a',.1,.72)
 const rgb=metal(c.accent,.06,.27,1.55),core=metal(new T.Color(c.accent).lerp(new T.Color('white'),.48),0,.34,.84)
 const diffused=metal(new T.Color(c.accent).lerp(new T.Color('#dceaff'),.16),.22,.47,.33)
 const ghost=metal(new T.Color(c.accent).multiplyScalar(.23),.4,.48,.5)
 const cube=new T.BoxGeometry(1,1,1),disk=new T.CylinderGeometry(1,1,1,32),ringGeos=new Map()
 function put(g,geo,m,x=0,y=0,z=0){let o=new T.Mesh(geo,m);g.add(o);o.position.set(x,y,z);return o}
 function box(m,x,y,z,w,h,d,g=pc){let o=put(g,cube,m,x,y,z);o.scale.set(w,h,d);return o}
 function circ(g,m,x,y,z,r,h){let o=put(g,disk,m,x,y,z);o.rotation.x=pi/2;o.scale.set(r,h,r);return o}
 function hoop(g,m,x,y,z,r,w){
   let k=r+'/'+w
   if(!ringGeos.has(k))ringGeos.set(k,new T.TorusGeometry(r,w,5,42))
   return put(g,ringGeos.get(k),m,x,y,z)
 }
 function tube(m,r,path){
  return put(pc,new T.TubeGeometry(new T.CatmullRomCurve3(path.map(v=>new T.Vector3(...v))),24,r,7,false),m)
 }
 function print(w,h,paint){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
  paint(canvas.getContext('2d'),w,h)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  return new T.MeshBasicMaterial({map})
 }
 const label=(txt,fg='#f7f9fc',bg='#12151c')=>print(512,96,g=>{
  g.fillStyle=bg;g.fillRect(0,0,512,96);g.textAlign='center';g.textBaseline='middle'
  g.fillStyle=fg;g.font='bold 56px Arial';g.fillText(txt,256,53,478)
 })
 function plaque(x,y,z,w,h,m){return put(pc,new T.PlaneGeometry(w,h),m,x,y,z)}
 // Slotted aluminium deck, feet and layered perimeter trim.
 for(const s of [-1,1]){
  box(shell,0,s*2.12,0,4.62,.22,2.48)
  box(charcoal,0,s*2.005,0,4.57,.04,2.44)
  box(shell,s*2.235,0,-1.03,.14,4.18,.4)
  if(s<0)box(shell,s*2.235,0,1.18,.129,4.12,.12)
  if(s<0)box(alloy,s*2.173,0,1.197,.01,4.11,.064)
  for(const v of [-1,1]){
   box(obsidian,s*1.89,-2.31,v*.94,.51,.17,.46)
   box(shell,s*1.89,-2.256,v*.94,.57,.087,.5)
   circ(pc,alloy,s*2.23,v*2.118,1.24,.035,.012)
   circ(pc,obsidian,s*2.23,v*2.118,1.25,.017,.013)
  }
  box(shell,0,s*1.946,1.08,4.51,.124,.16)
  box(rgb,0,s*1.923,1.165,4.3,.018,.012)
 }
 box(shell,0,0,-1.17,4.55,4.17,.134)
 box(shell,-2.236,0,0,.13,4.12,2.4)
 for(let i=0;i<36;i++)box(obsidian,-2.02+i*.107,2.235,-.01,.051,.012,1.87)
 for(let i=0;i<21;i++)box(charcoal,-2.305,-1.81+.175*i,-.23,.018,.087,1.61)
 for(let i=0;i<3;i++)box(obsidian,1.25+i*.26,2.114,1.246,.182,.067,.014)
 circ(pc,obsidian,2,2.111,1.248,.077,.012);hoop(pc,rgb,2,2.111,1.256,.055,.009)
 plaque(-1.49,-2.118,1.246,.77,.14,label('A T E L I E R'))
 const pcb=print(768,768,(g,w,h)=>{
  g.fillStyle='#171921';g.fillRect(0,0,w,h)
  for(let i=0;i<150;i++){
   let x=(i*157)%w,y=i*53%h
   g.strokeStyle=i%3?'#363c48':'#68513d';g.beginPath();g.moveTo(x,y);g.lineTo(x+25,y);g.lineTo(x+60,y+35);g.lineTo(x+90,y+35);g.stroke()
   g.fillStyle='#9b9ca2';g.fillRect(x,y,3,3)
   if(i%3===0){g.fillStyle='#05070b';g.fillRect(x,y,25,14)}
  }
 })
 box(charcoal,-.66,0,-.921,2.91,3.52,.21)
 plaque(-.66,0,-.809,2.91,3.52,pcb)
 for(let i=0;i<13;i++){
  box(alloy,-1.35+i*.115,1.334,-.697,.046,.25,.18)
  box(charcoal,-1.902+i*.126,-1.32,-.676,.058,.298,.184)
 }
 for(let i=0;i<4;i++){
  box(obsidian,.017+i*.142,.621,-.564,.114,1.469,.45)
  box(alloy,.017+i*.142,.62,-.332,.104,1.358,.032)
  box(rgb,.017+i*.142,.625,-.303,.075,1.347,.045)
  box(core,.017+i*.142,.63,-.275,.024,1.25,.01)
 }
 for(const y of [-.144,-.33,-1.097])box(alloy,-.78,y,-.76,2.23,.055,.09)
 // Tapered impellers are batched into one mesh per rotor.
 const blade=new T.Shape();blade.moveTo(.065,-.025);blade.bezierCurveTo(.15,-.12,.397,-.18,.416,-.047);blade.bezierCurveTo(.42,.058,.38,.117,.349,.131);blade.quadraticCurveTo(.232,.037,.074,.076);blade.closePath()
 const vane=new T.ShapeGeometry(blade,5)
 const rotorGeo=mergeGeometries(Array.from({length:9},(_,i)=>vane.clone().rotateX(.27).rotateZ(i*turn/9)))
 let fans=0
 function fan(x,y,z,diameter,rx=0,ry=0,dark=false){
  let frame=new T.Group();pc.add(frame);frame.position.set(x,y,z);frame.rotation.set(rx,ry,0);frame.scale.setScalar(diameter)
  if(!dark)box(shell,0,0,-.073,.994,.994,.13,frame)
  circ(frame,obsidian,0,0,0,.486,.033)
  hoop(frame,dark?alloy:rgb,0,0,.024,.453,.023)
  hoop(frame,dark?rgb:core,0,0,.042,.434,.009)
  if(!dark)hoop(frame,ghost,0,0,.04,.36,.04)
  const rotor=put(frame,rotorGeo,dark?braid:diffused,0,0,.074);rotor.name='Fan'+String(++fans).padStart(2,'0')
  circ(frame,dark?gpu:charcoal,0,0,.081,.142,.072)
  hoop(frame,rgb,0,0,.122,.113,.011)
  box(core,0,0,.122,.041,.118,.01,frame).rotation.z=-.51
  if(!dark)for(const a of [-1,1])for(const b of [-1,1])box(alloy,a*.428,b*.428,.006,.041,.041,.027,frame)
 }
 // Angled intake array faces out through the open front corner.
 for(let i=0;i<3;i++){
  fan(1.454,1.25-i*1.25,-.51,1.238,0,.40)
  fan(-1.305+i*1.305,-1.766,.29,1.284,-pi/2)
  fan(-1.305+i*1.305,1.766,.29,1.284,pi/2)
 }
 fan(-2.028,.723,.277,1.238,0,pi/2)
 // Cooling hardware.
 if(!c.style){
  box(charcoal,-.862,.614,-.535,1.118,1.124,.507)
  for(let i=0;i<20;i++)box(alloy,-.862,.087+i*.056,-.241,1.117,.03,.51)
  fan(-.862,.618,.119,1.067)
 }else{
  circ(pc,charcoal,-.86,.652,-.503,.464,.621)
  hoop(pc,alloy,-.86,.652,-.182,.43,.027)
  hoop(pc,rgb,-.86,.652,-.139,.39,.026)
  circ(pc,obsidian,-.86,.652,-.132,.345,.01)
  plaque(-.86,.652,-.115,.59,.155,label(c.style===1?'37°C':'LIQUID',c.accent,'#0b0e14'))
  for(let j=0;j<2;j++){
   const path=[[-1.16,.72+j*.15,-.264],[-1.42,.74+j*.15,.104],[-1.61,.89+j*.17,.556],[-1.61+j*.18,1.35,.76],[-1.26+j*.15,1.784,.929]]
   tube(c.style===2?rgb:braid,.055,path)
   circ(pc,alloy,-1.175,.74+j*.15,-.26,.081,.124)
  }
  if(c.style===2){
   box(charcoal,.82,.79,.34,.38,1.46,.26)
   box(rgb,.82,.79,.478,.224,1.269,.043)
   box(core,.773,.79,.51,.038,1.234,.027)
   tube(rgb,.044,[[-.63,.47,-.21],[-.33,.174,.05],[.149,.129,.278],[.82,.183,.44]])
   tube(rgb,.044,[[.82,1.398,.417],[.82,1.682,.55],[.82,1.803,.851]])
  }
 }
 // Vertically mounted GPU with configurable fan count, power combs and routed leads.
 const width=.67+.846*n,start=-1.964,end=start+width,middle=(start+end)/2
 box(obsidian,middle,-.704,.074,width,1.069,.515)
 box(gpu,middle,-.704,.387,width,.999,.143)
 box(gpu,middle,-.146,.081,width,.078,.682)
 box(rgb,middle,-.105,.345,width*.87,.027,.041)
 box(charcoal,end-.147,-.704,.47,.222,.78,.028)
 for(let i=0;i<10;i++)box(alloy,end-.147,-1.037+i*.074,.49,.169,.024,.022)
 for(let i=0;i<n;i++)fan(start+.536+i*.847,-.705,.484,.849,0,0,true)
 for(let i=0;i<6;i++){
  let x=end-.71+i*.072
  tube(i%2?braid:ghost,.032,[[x,-.126,.078],[x,.008,.093],[x+.064,.074,-.056],[x+.223,.045,-.49],[x+.25,-.153,-.801]])
 }
 for(let i=0;i<4;i++)box(alloy,-2.077,-1.325+i*.31,.45,.091,.156,.143)
 // Collapse static pieces by material to limit draw calls on mobile.
 pc.updateMatrixWorld(true)
 const batches=new Map(),result=new T.Group()
 pc.traverse(o=>{
  if(!o.isMesh)return
  if(o.name.startsWith('Fan')){
   let node=new T.Group();o.parent.matrixWorld.decompose(node.position,node.quaternion,node.scale);node.add(o.clone());result.add(node);return
  }
  if(!batches.has(o.material))batches.set(o.material,[])
  const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
  batches.get(o.material).push(g.applyMatrix4(o.matrixWorld))
 })
 for(let [m,geos] of batches)put(result,mergeGeometries(geos),m)
 return result
}
