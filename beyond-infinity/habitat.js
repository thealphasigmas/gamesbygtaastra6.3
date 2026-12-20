import {labFinish} from './labFinish.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {consolidate} from './evaBatch.js'

// Station-frame geometry. Local +Z is the service face of each rack.
export function makeHabitat(root,g){
 const {deck,edge,lid,enamel,slate,liner,steel,plaque:face,dial}=labFinish()
 const base=new T.Group();root.add(base)
 const materials=new Map(),cube=new T.BoxGeometry(1,1,1),unit=new T.CylinderGeometry(1,1,1,12)
 const thin=new T.CylinderGeometry(1,1,1,6),tube=new T.CylinderGeometry(1,1,1,6,1,true)
 const dark=0x18252f,metal=0x758591,cream=0xd5d8d4,trim=0x364959,amber=0xe59a41
 function mat(c){
 if(c.isMaterial)return c
 if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.56,metalness:c===metal?.55:.18}))
 return materials.get(c)
 }
 const glow=c=>new T.MeshBasicMaterial({color:c})
 const running=glow(0xb6e7fd),strip=glow(0xe2f6ff),green=glow(0x50efc1),warn=glow(0xff9e54)
 function add(p,geo,c,x,y,z){
 const o=new T.Mesh(geo,mat(c));o.position.set(x,y,z);p.add(o);return o
 }
 function box(p,c,x,y,z,w,h,d){
 const o=add(p,cube,c,x,y,z);o.scale.set(w,h,d);return o
 }
 function pipe(p,c,x,y,z,r,h){
 const o=add(p,r<.061?(h>.8?tube:thin):unit,c,x,y,z);o.scale.set(r,h,r);return o
 }
 function plaque(p,title,x,y,z,w,h,screen=false){
 add(p,new T.PlaneGeometry(w,h),face(title,screen),x,y,z)
 }
 function ring(p,c,x,y,z,r,t){
  add(p,new T.TorusGeometry(r,t,5,32),c,x,y,z)
 }
 function wire(p,c,r,...pts){
  const spline=new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v)))
  add(p,new T.TubeGeometry(spline,pts.length*2,r,5),c,0,0,0)
 }
 // Fill the centre of the corridor with soft, neutral bounce from the overhead LEDs.
 for(const z of [-3.6,3.6]){
  const lamp=new T.PointLight(0xe8f4ff,4.8,6.3,1.8);lamp.position.set(0,2.87,z);base.add(lamp)
 }
 // Small floor tiles keep the software renderer's near plane out of view.
 for(let i=-7;i<7;i++){
 for(let j=-3;j<3;j++){
 box(base,Math.abs(j+.5)<1?deck:edge,j+.5,-.055,i+.5,.99,.11,.99)
 box(base,j===0||j===-1?lid:enamel,j+.5,3.22,i+.5,.99,.1,.99)
 }
 for(let sign of [-1,1]){
 box(base,amber,sign*1.6,.006,i+.5,.042,.012,.86)
 box(base,dark,sign*.92,3.14,i+.5,.32,.08,1)
 box(base,strip,sign*.92,3.092,i+.5,.17,.025,.91)
 box(base,slate,sign*2.19,2.967,i+.5,.72,.085,.99).rotation.z=-sign*.75
 pipe(base,steel,sign*1.68,2.94,i+.5,.052,1).rotation.x=Math.PI/2
 pipe(base,steel,sign*1.68,2.94,i+.42,.058,.048).rotation.x=Math.PI/2
 box(base,dark,sign*1.44,3.05,i+.5,.46,.16,1)
 for(let j=0;j<4;j++){
 const x=sign*(1.27+j*.09)
 pipe(base,[0x9d4227,0x526b7e,0x243644,0x4a5458][j],x,2.97,i+.5,.041,1).rotation.x=Math.PI/2
 }
 box(base,metal,sign*1.4,2.922,i+.34,.41,.024,.05)
 box(base,trim,sign*1.12,3.09,i+.5,.035,.18,1)
 box(base,amber,sign*1.12,2.99,i+.5,.038,.022,.34)
 box(base,dark,sign*2.025,.208,i+.5,.055,.41,1)
 box(base,running,sign*1.992,.124,i+.5,.015,.017,.87)
 }
 }
 const lamps=[],fans=[],plants=[]
 // The leaf midrib and curled tips catch light even at grazing angles.
 const leaf=new T.PlaneGeometry(1,1,2,4),verts=leaf.attributes.position
 for(let i=0;i<verts.count;i++){
  const u=verts.getX(i),v=verts.getY(i)+.5
  verts.setXYZ(i,u*.127*(.08+Math.sin(v*Math.PI)),.242*v-.033*Math.abs(u),.18*v*v+.035*Math.abs(u))
 }
 leaf.computeVertexNormals()
 const leaves=[0x658347,0x8eb33e,0x769642].map(color=>new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.78,emissive:0x16250a}))
 const modules=[
 [-1,4.5,'01   /   AIR FILTER',6],[1,4.5,'02   /   WORKSHOP'],
 [-1,1.5,'03   /   NURSERY',8],[1,1.5,'04   /   RECYCLER',7],
 [-1,-1.5,'05   /   OXYGEN',9],[1,-1.5,'06   /   MEDICAL'],
 [-1,-4.5,'07   /   CREW REST'],[1,-4.5,'08   /   UPLINK',10]
 ]
 modules.forEach(([s,z,label,n],idx)=>{
 const p=new T.Group();base.add(p);p.position.set(2.85*s,0,z);p.rotation.y=-s*Math.PI/2
 box(p,liner,0,1.5,0,3,3,.12)
 for(const side of [-1,1]){
 box(p,metal,side*1.436,1.45,.36,.111,2.9,.76)
 box(p,trim,side*1.32,1.44,.38,.08,2.54,.74)
 pipe(p,steel,side*1.322,1.455,.839,.033,1.713)
 for(const h of [.63,1.91,2.27])box(p,metal,side*1.322,h,.797,.089,.074,.175)
 pipe(p,0xd88c3e,side*1.322,1.47,.839,.036,.61)
 for(const h of [.42,.725,2.21,2.59])pipe(p,metal,side*1.44,h,.752,.028,.031).rotation.x=Math.PI/2
 for(const h of [2.07,2.19,2.31])box(p,dark,side*1.221,h,.609,.07,.045,.012)
 box(p,enamel,side*1.22,1.36,.32,.13,2.35,.56)
 }
 box(p,slate,0,2.57,.31,2.7,.46,.72)
 box(p,trim,0,.19,.34,2.7,.38,.7)
 box(p,strip,0,2.321,.55,2.16,.026,.124)
 for(const sign of [-1,1]){
 box(p,dark,sign*.818,2.783,.711,.92,.08,.031)
 for(let i=0;i<7;i++)box(p,metal,sign*(.435+i*.126),2.783,.737,.027,.073,.042)
 }
 wire(p,0x202530,.021,[-1.16,2.34,.23],[-.98,2.17,.28],[-.64,2.13,.22],[-.46,2.315,.22])
 if(idx%2===0)wire(p,0xbe682d,.017,[.68,2.34,.32],[.9,2.18,.25],[1.084,2.23,.29],[1.17,1.86,.25],[1.163,1.035,.49])
 plaque(p,label,0,2.55,.675,1.85,.217)
 for(let j=0;j<3;j++){
 box(p,enamel,(j-1)*.83,.21,.688,.797,.31,.036)
 box(p,dark,(j-1)*.83,.25,.72,.25,.048,.055)
 }
 if(n)lamps.push([n,box(p,warn,1.08,2.55,.69,.16,.08,.05)])
 if(idx===0){
 for(const x of [-.55,.55]){
 pipe(p,metal,x,1.66,.36,.504,.29).rotation.x=Math.PI/2
 pipe(p,dark,x,1.66,.53,.46,.063).rotation.x=Math.PI/2
 const hub=new T.Group();p.add(hub);hub.position.set(x,1.66,.6);fans.push(hub)
 for(let i=0;i<4;i++)box(hub,metal,0,0,0,.85,.12,.03).rotation.z=i*Math.PI/4
 consolidate(hub)
 pipe(p,cream,x,1.66,.615,.115,.086).rotation.x=Math.PI/2
 for(const r of [.22,.32,.415,.469])ring(p,metal,x,1.66,.684,r,.009)
 for(let j=0;j<6;j++)box(p,trim,x,1.66,.687,.929,.012,.009).rotation.z=j*Math.PI/6
 for(let i=0;i<8;i++)box(p,trim,x,.5+i*.075,.52,.87,.042,.2)
 }
 }else if(idx===2){
 for(let j=0;j<3;j++){
 const y=.52+j*.575
 box(p,enamel,0,y,.372,2.23,.19,.63)
 box(p,trim,0,y+.105,.372,2.05,.049,.51)
 box(p,glow(0xffdfc4),0,y-.101,.55,2.13,.022,.081)
 for(let j=-4;j<=4;j++)pipe(p,dark,j*.231,y+.139,.373,.108,.069)
 const tray=new T.Group();p.add(tray);tray.position.set(0,y+.176,.38);plants.push(tray)
 for(let i=-4;i<=4;i++){
  for(let k=0;k<6;k++){
   const o=add(tray,leaf,leaves[(k+j)%3],i*.231,0,0)
   o.scale.set(1,.73+.24*Math.sin(i*83+j*15+k*73),.61+.28*Math.cos(i*3+k*9))
   o.rotation.y=k*2.4+i*5+j
  }
 }
 consolidate(tray)
 }
 }else if(idx===3||idx===4){
 for(let j=-1;j<2;j++){
 const x=j*.7
 pipe(p,enamel,x,1.35,.405,.277,1.36)
 for(const h of [.842,1.882])pipe(p,steel,x,h,.405,.282,.058)
 pipe(p,dark,x,2.126,.405,.116,.103)
 pipe(p,amber,x,2.198,.405,.093,.059)
 pipe(p,metal,x,1.837,.683,.107,.056).rotation.x=Math.PI/2
 add(p,new T.CircleGeometry(.099,24),dial,x,1.837,.715)
 wire(p,idx===3?0x426f8b:0x508476,.029,[x,2.121,.427],[x+.243,2.149,.467],[x+.309,1.934,.476],[x+.327,.798,.484],[x+.196,.525,.437],[x,.497,.41])
 pipe(p,idx===3?0x327aa1:0x398b82,x,1.56,.405,.281,.27)
 for(const h of [.68,2.036])pipe(p,metal,x,h,.405,.29,.087)
 pipe(p,metal,x,1.36,.405,.062,1.94)
 }
 }else if(idx===6||idx===5){
 for(let j=0;j<(idx===6?2:1);j++){
 const y=.55+j*.91
 box(p,metal,0,y,.42,2.25,.168,.77)
 add(p,new RoundedBoxGeometry(2.19,.136,.74,1,.055),cream,0,y+.145,.42)
 add(p,new RoundedBoxGeometry(1.585,.132,.75,1,.057),idx===6?liner:0x608b8c,.23,y+.246,.42)
 add(p,new RoundedBoxGeometry(.363,.145,.593,1,.067),cream,-.851,y+.25,.42).rotation.y=.057
 for(const sign of [-1,1]){
  const x=.23+sign*.51
  box(p,metal,x,y+.16,.817,.047,.34,.016)
  box(p,trim,x,y+.32,.451,.046,.014,.719)
  box(p,amber,x,y+.114,.831,.063,.053,.018)
 }
 wire(p,metal,.02,[-1.03,y+.06,.83],[-1.018,y+.298,.83],[-.912,y+.39,.83],[-.423,y+.39,.83],[-.349,y+.32,.83],[-.334,y+.06,.83])
 box(p,strip,-.822,y+.67,.369,.421,.022,.07)
 }
 if(idx===5){
 plaque(p,'CREW  /  ECG',0,1.64,.403,1.2,.6,true)
 for(const r of [0,1])box(p,0xde6152,.866,1.64,.415,.35,.083,.04).rotation.z=r*Math.PI/2
 }
 }else{
 if(idx===7)plaque(p,'TX   /   POLAR RELAY',0,1.715,.415,1.86,.92,true)
 else for(let j=0;j<8;j++){
 const x=(j-3.5)*.221
 pipe(p,j%2?amber:metal,x,1.56,.34,.035,.6+j*.06)
 box(p,metal,x,1.23-j*.03,.34,.145,.12,.134)
 }
 box(p,cream,0,1.02,.45,2.26,.079,.704)
 for(let j=0;j<4;j++)box(p,metal,(j-1.5)*.45,.673,.36,.425,.484,.52)
 }
 if(idx===7&&g.free){
 // Hinged flight laptop on the right-hand communications rack.
 box(p,metal,.65,1.05,.91,.91,.05,.61)
 box(p,dark,.65,1.09,.91,.81,.034,.52)
 box(p,dark,.65,1.35,.679,.82,.52,.053)
 plaque(p,'EARTH  /  RELAY',.65,1.35,.708,.77,.453,true)
 for(let i=0;i<12;i++)for(let j=0;j<4;j++)box(p,trim,.35+i*.054,1.115,.79+j*.055,.047,.014,.044)
 box(p,metal,.65,1.11,1.079,.226,.01,.098)
 box(p,green,.99,1.118,1.11,.032,.009,.01)
 }
 if(n){
 box(p,dark,0,1.292,.757,.65,.478,.113)
 for(const sign of [-1,1]){
 box(p,trim,.316*sign,1.292,.819,.037,.478,.03)
 wire(p,sign===1?dark:0x715333,.016,[.199*sign,1.09,.782],[.243*sign,.987,.763],[.41*sign,.989,.697],[.457*sign,.781,.669])
 }
 plaque(p,['FILTER','PUMP','WATER','GAS','TX'][n-6],0,1.35,.816,.556,.267,true)
 for(let j=-2;j<=2;j++)box(p,j===-2?green:metal,j*.108,1.135,.817,.072,.044,.031)
 }
 })
 for(const s of [-1,1]){
 for(const end of [-6.5,6.5]){
 box(base,dark,s*2.61,1.55,end,.94,3.1,1)
 for(let y=.3;y<2.9;y+=.6){
 box(base,enamel,s*2.13,y,end,.06,.56,.95)
 box(base,dark,s*2.09,y,end,.04,.08,.16)
 }
 }
 const p=new T.Group();base.add(p);p.position.z=s*7;p.rotation.y=s>0?Math.PI:0
 for(let j=-3;j<3;j++)box(p,slate,j+.5,1.58,0,1,3.2,.09)
 for(let j=0;j<3;j++)pipe(p,[dark,steel,cream][j],0,1.37,.07+j*.08,1.24-j*.122,.11).rotation.x=Math.PI/2
 for(let j=0;j<8;j++)box(p,metal,0,1.37,.294,1.923,.034,.017).rotation.z=j*Math.PI/4
 ring(p,metal,0,1.37,.304,.976,.055)
 ring(p,dark,0,1.37,.191,1.108,.04)
 for(let j=0;j<20;j++){
  const r=j*Math.PI/10
  pipe(p,dark,Math.cos(r)*1.161,1.37+Math.sin(r)*1.161,.164,.042,.034).rotation.x=Math.PI/2
  pipe(p,metal,Math.cos(r)*1.161,1.37+Math.sin(r)*1.161,.186,.031,.023).rotation.x=Math.PI/2
 }
 pipe(p,dark,0,1.37,.335,.488,.12).rotation.x=Math.PI/2
 pipe(p,steel,0,1.37,.402,.341,.055).rotation.x=Math.PI/2
 for(let j=0;j<3;j++)box(p,metal,0,1.37,.478,.754,.036,.069).rotation.z=j*Math.PI/3
 ring(p,0xb84b29,0,1.37,.493,.371,.037)
 pipe(p,metal,0,1.37,.476,.078,.131).rotation.x=Math.PI/2
 for(const sign of [-1,1]){
 box(p,dark,sign*1.6,1.525,.102,.36,.87,.11)
 box(p,enamel,sign*1.6,1.525,.165,.335,.823,.03)
 box(p,dark,sign*1.6,1.54,.194,.283,.423,.036)
 for(let j=0;j<4;j++)box(p,j===0?(s>0&&g.free?green:warn):metal,sign*1.6,1.676-.092*j,.231,.163,.044,.039)
 box(p,strip,sign*1.914,1.4,.101,.035,1.89,.055)
 }
 plaque(p,s>0?(g.free?'SURFACE  /  E TO EXIT':'SURFACE  /  LOCKED'):'GARAGE  /  SEALED',0,2.754,.14,1.94,.23)
 }
 consolidate(base,[...fans,...plants,...lamps.map(([,o])=>o)])
 return ()=>{
 base.visible=g.inside
 if(!g.inside)return
 lamps.forEach(([n,o])=>o.material=g.free||n<g.i?green:warn)
 fans.forEach(o=>o.rotation.z=g.free||g.i>6?g.time*4:0)
 plants.forEach(o=>o.scale.y=g.free||g.i>8?1:.73)
 }
}
