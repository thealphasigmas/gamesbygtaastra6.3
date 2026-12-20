import {raceDrone} from './livingMars.js'
import {hopper} from './hopper.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {consolidate} from './evaBatch.js'

const V=T.Vector3,Y=new V(0,1,0),Q=Math.PI/2
const paint=(color,metalness=.26,roughness=.58)=>new T.MeshStandardMaterial({color,roughness,metalness})
const lit=color=>new T.MeshBasicMaterial({color})
function badge(title,subtitle){
 const m=lit(0xffffff)
 if(typeof document==='undefined')return m
 const canvas=document.createElement('canvas')
 canvas.width=512;canvas.height=128
 const c=canvas.getContext('2d')
 c.fillStyle='#202526';c.fillRect(0,0,512,128)
 c.fillStyle='#ffb957';c.fillRect(0,0,11,128)
 c.fillStyle='#eee8da';c.font='bold 70px monospace';c.fillText(title,25,75,466)
 c.fillStyle='#c1c4ba';c.font='bold 23px monospace';c.fillText(subtitle,27,109,466)
 m.map=new T.CanvasTexture(canvas);m.map.colorSpace=T.SRGBColorSpace
 return m
}
function body(id){
 const lab=id==='lab',dig=id==='excavator',truck=id==='truck'||lab||dig,rescue=id==='rescue',rally=id==='rally'

 const frame=new T.Group(),pilot=new T.Group()
 const grey=paint(0x807b71,.65),dark=paint(0x292d2e),white=paint(0xd3ccba),accent=paint(lab?0x168e90:dig?0xe6a129:rescue?0xad3924:rally?0x305969:truck?0xcd6427:0xe1a340),glass=paint(0x193044,.54,.17),lights=lit(0xffefc9),red=lit(0xff4020)
 function part(m,geo,x,y,z,p=frame){
  const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o
 }
 const box=(m,x,y,z,w,h,l,r=0,p)=>part(m,r?new RoundedBoxGeometry(w,h,l,1,r):new T.BoxGeometry(w,h,l),x,y,z,p)
 const pipe=(m,a,b,r)=>{
  const v=new V(...a),d=new V(...b).sub(v);v.addScaledVector(d,.5)
  const o=part(m,new T.CylinderGeometry(r,r,d.length(),10),v.x,v.y,v.z)
  o.quaternion.setFromUnitVectors(Y,d.normalize());return o
 }
 box(dark,0,.73,0,1.42,.42,4.09,.1)
 for(const z of truck||rescue?[-1.68,0,1.68]:[-1.68,1.68]){
  pipe(dark,[-1.16,.61,z],[1.16,.61,z],.137)
  for(const s of [-1,1]){
   for(const d of [-1,1]){
    pipe(grey,[1.04*s,.57,z],[.62*s,1.07,z+d*.51],.052)
    pipe(accent,[.92*s,.72,z+d*.15],[.62*s,1.07,z+d*.51],.088)
    box(dark,1.14*s,1.18,z+d*.65,.66,.047,.38).rotation.x=d*.61
   }
   box(dark,s*1.14,1.29,z,.66,.062,1.03)
   box(accent,s*1.47,1.28,z,.033,.069,.97)
  }
 }
 for(const s of [-1,1]){
  pipe(grey,[-1,.82,2.25*s],[1,.82,2.25*s],.06)
  for(const x of [-.65,.65]){
   box(dark,x,1.04,s*2.17,.39,.18,.24,.04)
   box(s===1?red:lights,x,1.04,s*2.3,.31,.085,.032)
   pipe(grey,[x,.83,2.25*s],[x,.66,1.63*s],.06)
  }
 }
 if(rally||rescue){
  const amber=lit(0xff9026),trim=paint(0xc69a57,.44),rubber=paint(0x101518)
  const decal=rescue?badge('RESCUE 06','RECOVERY  /  FIELD UNIT'):badge('T−09','DUNE  /  ELECTRIC 4X4')
  const label=(x,y,z,width,rot=0)=>{part(decal,new T.PlaneGeometry(width,width/4),x,y,z).rotation.y=rot}
  // Tapered six-sided cabin. Each station is [z, lower half-beam, upper
  // half-beam, sill height, roof height]. Flat facets retain sharp highlights.
  function loft(m,profiles){
   const points=[],indices=[]
   for(const [z,a,b,l,h] of profiles){
    const n=points.length/3
    points.push(-a,l,z, a,l,z, a,l+(h-l)*.56,z, b,h,z, -b,h,z, -a,l+(h-l)*.56,z)
    if(n)for(let j=0;j<6;j++){
     const u=n+j,v=n+(j+1)%6
     indices.push(u-6,v-6,u,u,v-6,v)
    }
   }
   const n=points.length/3-6
   for(let i=1;i<5;i++)indices.push(0,i+1,i,n,n+i,n+i+1)
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
   geo.setIndex(indices)
   const faces=geo.toNonIndexed()
   faces.computeVertexNormals()
   // Rigid batches have a shared UV layout even for untextured parts.
   faces.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(2*faces.attributes.position.count),2))
   part(m,faces,0,0,0)
  }
  for(const s of [-1,1]){
   box(grey,0,.77,2.21*s,1.97,.15,.17,.04)
   for(const d of [-1,1]){
    box(rubber,d*.77,.78,s*2.31,.31,.16,.07)
    box(trim,d*.77,.77,s*2.354,.18,.058,.03)
   }
   for(let j=0;j<10;j++)box(rubber,-.385+j*.086,1,s*2.14,.056,.19,.12)
  }
  if(rally){
   // Low two-seat cockpit, swept screen, separate battery bay and diffuser.
   loft(accent,[[-2.17,.72,.67,.78,1.13],[-1.58,.82,.81,.74,1.36],[-.82,1,.94,.68,1.42],[.73,1,.93,.68,1.44],[1.38,.85,.8,.7,1.44],[2.16,.77,.72,.78,1.33]])
   loft(glass,[[-1.22,.84,.83,1.35,1.4],[-.46,.893,.67,1.35,2.03],[.53,.884,.68,1.37,2.06],[1.46,.775,.74,1.35,1.46]])
   box(white,0,2.051,.055,1.41,.088,1.08,.04)
   box(rubber,0,2.131,.29,.62,.105,.56,.039)
   for(const s of [-1,1]){
    pipe(white,[s*.84,1.41,-1.22],[s*.67,2.04,-.46],.044)
    pipe(accent,[s*.67,2.05,.51],[s*.75,1.42,1.49],.074)
    pipe(dark,[s*.695,2.04,.31],[s*.887,1.37,.35],.049)
    box(white,s*.99,1.12,0,.041,.33,1.84)
    label(s*1.017,1.112,.02,1.11,s*Q)
    box(dark,s*1.015,.786,0,.081,.18,1.99)
    pipe(grey,[s*1.096,.69,-.91],[s*1.096,.69,.91],.041)
    pipe(dark,[s*.9,1.45,-.68],[s*1.071,1.52,-.61],.023)
    box(accent,s*1.097,1.52,-.62,.19,.117,.16,.045)
    box(lights,s*.55,1.129,-2.167,.338,.048,.033)
    box(red,s*.529,1.248,2.16,.429,.054,.035)
    box(grey,s*.54,1.51,1.84,.048,.33,.31).rotation.x=.28
    box(accent,s*.982,1.697,1.915,.047,.203,.354)
    for(let j=0;j<3;j++)box(rubber,s*.275,1.288+j*.03,-1.8+j*.079,.31,.041,.044)
   }
   for(let j=0;j<5;j++)box(dark,0,1.44-j*.012,1.54+j*.093,.91,.032,.053)
   box(dark,0,1.68,1.93,1.947,.061,.313).rotation.x=-.097
   box(dark,0,.586,2.064,1.383,.148,.342)
   for(let j=-3;j<=3;j++)box(grey,j*.207,.57,2.17,.018,.205,.28)
   label(0,1.178,2.165,.596)
  }else{
   // Cab-forward six-wheel recovery carrier. Roll shutters, winch drum,
   // high-visibility rear doors and a folding roof litter rail.
   box(white,0,1.367,0,1.934,.946,4.242,.123)
   loft(glass,[[-2.107,.95,.93,1.62,1.78],[-1.71,.969,.876,1.65,2.43],[-.41,.97,.889,1.65,2.43]])
   box(accent,0,2.47,-1.062,1.976,.156,1.436,.061)
   box(white,0,2.069,.888,2.099,1.419,2.671,.16)
   box(rubber,0,2.801,.913,1.71,.062,2.241)
   box(dark,0,2.581,-1.584,1.705,.106,.31)
   for(let k=-1;k<=1;k++)pipe(white,[k*.94,1.778,-2.119],[k*.875,2.433,-1.721],.039)
   for(const s of [-1,1]){
    box(accent,s*.978,1.558,-1.24,.071,.245,1.416)
    pipe(grey,[s*1.055,1.304,-.589],[s*1.055,2.4,-.589],.028)
    box(amber,s*.594,2.663,-1.574,.432,.115,.25,.041)
    box(lights,s*.476,1.42,-2.144,.643,.092,.059)
    box(accent,s*1.052,2.434,.861,.032,.403,2.271)
    label(s*1.075,2.445,.869,1.281,s*Q)
    for(const z of [.27,1.435]){
     box(dark,s*1.053,1.85,z,.065,.714,1.123)
     for(let j=0;j<9;j++)box(grey,s*1.094,1.56+j*.073,z,.031,.06,1.042)
     box(trim,s*1.125,1.641,z,.049,.051,.36)
    }
    box(accent,s*.453,1.925,2.232,.853,1.361,.093,.041)
    box(white,s*.46,1.713,2.29,.831,.146,.029)
    box(dark,s*.47,2.243,2.297,.566,.45,.05,.024)
    box(glass,s*.47,2.241,2.328,.493,.36,.021)
    pipe(grey,[s*.116,1.357,2.34],[s*.116,2.58,2.34],.029)
    for(const y of [1.52,2.38])box(grey,s*.83,y,2.289,.183,.086,.056)
    box(red,s*.943,1.734,2.208,.091,.502,.073)
    pipe(grey,[s*.8,2.925,-.218],[s*.8,2.925,2.04],.036)
    for(const z of [-.21,.92,2.04])pipe(grey,[s*.8,2.706,z],[s*.8,2.919,z],.026)
    box(trim,s*.377,2.952,.889,.617,.263,1.743,.067)
    for(const z of [.284,1.49])box(dark,s*.377,2.963,z,.636,.275,.067)
   }
   part(grey,new T.CylinderGeometry(.127,.127,.554,16),0,1.08,-2.237).rotation.z=Q
   for(let i=0;i<8;i++)part(dark,new T.CylinderGeometry(.137,.137,.02,14),-.226+i*.065,1.08,-2.237).rotation.z=Q
   box(dark,0,.878,2.302,1.427,.093,.388)
   box(grey,0,.659,2.471,1.047,.052,.154)
   for(const x of [-.411,.411])box(grey,x,.771,2.404,.058,.229,.077)
  }
 }else if(truck){
  box(accent,0,1.36,0,1.98,.88,4.26,.18)
  box(white,0,2.2,-1.26,2.14,1.67,1.93,.26)
  box(dark,0,2.32,-2.16,2.01,.87,.22,.1)
  for(const s of [-1,1]){
   box(glass,s*.47,2.32,-2.277,.87,.72,.04)
   box(dark,s*1.06,2.32,-1.36,.1,.89,1.32,.048)
   box(glass,s*1.12,2.32,-1.36,.03,.76,1.21)
   box(accent,s*1.065,1.74,-1.23,.06,.11,1.46)
   pipe(grey,[s*1.19,1.48,-.6],[s*1.19,2.82,-.6],.029)
   for(const y of [1.48,2.82])pipe(grey,[s*1.19,y,-.6],[s*.94,y,-.6],.032)
   box(dark,s*.69,2.97,-2,.51,.22,.3,.04)
   box(lights,s*.69,2.97,-2.16,.44,.11,.03)
  }
  // Sealed, insulated cylindrical utility module with reinforcing bulkheads.
  const tank=(m,r,z,h)=>part(m,new T.CylinderGeometry(r,r,h,28),0,2.13,z).rotation.x=Q
  tank(white,1.1,1,2.39)
  for(const z of [-.18,.14,1.26,1.91,2.18])tank(grey,1.123,z,.073)
  tank(accent,1.12,.68,.22)
  for(const [i,r] of [1.08,.87,.81,.71,.63,.33,.27].entries())tank([dark,grey,accent,white,dark,grey,glass][i],r,2.23+i*.042,.05)
  for(let i=0;i<16;i++)box(white,.97*Math.cos(i*Math.PI/8),2.13+.97*Math.sin(i*Math.PI/8),2.26,.049,.049,.04)
  for(const s of [-1,1]){
   box(dark,s*1.09,1.9,1,.16,.78,1.86,.06)
   for(let j=0;j<14;j++)box(grey,s*1.19,1.9,.2+j*.12,.042,.64,.046)
   box(red,s*.82,1.45,2.29,.24,.072,.059)
  }
  for(const x of [-.38,.38])pipe(grey,[x,.43,2.52],[x,1.42,2.52],.034)
  for(let i=0;i<5;i++)box(grey,0,.46+i*.24,2.5,.75,.027,.146)
  box(grey,0,3.26,1,1.3,.085,1.81)
  for(let j=0;j<8;j++)box(glass,0,3.315,.23+j*.22,1.23,.031,.207)
 }else{
  box(accent,0,1.02,-1.45,1.61,.45,1.4,.12)
  box(dark,0,1.03,1.48,1.6,.45,1.33,.11)
  box(grey,0,1.08,0,1.57,.13,1.61)
  box(dark,0,1.48,-.75,1.37,.2,.36,.08)
  for(const s of [-1,1]){
   const x=.74*s
   for(const [a,b] of [
    [[x,1.16,-1.31],[x,2.44,-.61]],[[x,2.44,-.61],[x,2.44,.66]],
    [[x,2.44,.66],[x,1.18,1.79]],[[x,2.44,.66],[x,1.14,.48]],
    [[x,1.26,.86],[x,1.26,-.86]],[[x,1.25,.44],[x,1.77,-.95]]
   ])pipe(accent,a,b,.048)
   box(grey,s*.38,1.47,1.52,.7,.49,1.01,.065)
   for(const z of [1.2,1.84])box(dark,s*.38,1.47,z,.713,.517,.056)
   box(dark,s*.33,1.43,.41,.59,.89,.19,.08).rotation.x=.16
   box(dark,s*.33,1.19,.08,.61,.19,.63,.05)
   box(accent,s*.33,1.72,.53,.38,.08,.04)
   pipe(grey,[s*.92,.95,-.8],[s*.92,.95,.8],.035)
  }
  for(const z of [-.61,.66])pipe(dark,[-.74,2.44,z],[.74,2.44,z],.046)
  box(dark,0,2.48,-.62,1.04,.14,.13,.03)
  for(let i=0;i<9;i++)box(lights,-.44+i*.11,2.48,-.693,.084,.073,.022)
  box(white,-.33,1.59,0,.53,.67,.46,.13,pilot)
  box(white,-.33,2.07,0,.46,.48,.47,.2,pilot)
  box(glass,-.33,2.08,-.17,.42,.29,.19,.09,pilot)
  for(const x of [-.59,-.07])box(white,x,1.61,-.29,.16,.19,.58,.07,pilot)
 }
 if(lab||dig){
  const labels=dig?badge('EX−04','GEOLOGY  /  CORE DRILL'):badge('ML−12','MOBILE  /  SAMPLE LAB')
  for(const s of [-1,1]){
   box(accent,s*1.07,2.48,.95,.16,.41,1.57,.05)
   part(labels,new T.PlaneGeometry(1.41,.352),s*1.158,2.48,.95).rotation.y=s*Q
   pipe(grey,[s*.69,3.41,.02],[s*.69,3.41,1.96],.032)
   for(const z of [.02,1.96])pipe(dark,[s*.69,2.84,z],[s*.69,3.41,z],.04)
  }
  const tool=new T.Group()
  if(dig){
   // Twin-rail hydraulic corer, rear outriggers and rotating helical flutes.
   for(const s of [-1,1]){
    box(dark,s*.71,1.32,2.52,.31,.31,.78,.045)
    pipe(grey,[s*.71,1.35,2.73],[s*1.22,.33,2.73],.097)
    box(dark,s*1.22,.26,2.73,.56,.11,.48,.045)
    pipe(accent,[s*.41,.51,2.84],[s*.41,3.83,2.84],.095)
    pipe(grey,[s*.41,2.94,2.84],[s*.71,1.35,2.73],.047)
    pipe(dark,[s*.41,3.74,2.84],[s*.41,2.94,1.66],.074)
    for(const y of [.52,1.16,2.76,3.65])box(dark,s*.41,y,2.84,.22,.09,.22,.035)
   }
   box(accent,0,3.83,2.84,1.07,.18,.39,.05)
   pipe(grey,[0,1.46,2.84],[0,3.8,2.84],.09)
   box(lights,0,3.84,3.05,.73,.064,.03)
   tool.position.set(0,0,2.84)
   part(dark,new T.CylinderGeometry(.245,.245,.56,18),0,2.04,0,tool)
   part(grey,new T.CylinderGeometry(.125,.09,1.29,16),0,1.12,0,tool)
   const path=[]
   for(let j=0;j<=96;j++)path.push(new V(.155*Math.cos(j*.35),.53+j*.012,.155*Math.sin(j*.35)))
   part(dark,new T.TubeGeometry(new T.CatmullRomCurve3(path),96,.047,6,false),0,0,0,tool)
   for(let i=0;i<7;i++)part(accent,new T.CylinderGeometry(.262,.262,.036,18),0,1.82+i*.073,0,tool)
  }else{
   // Sample cassette rack, analyzer status lamps and a roof spectrometer.
   box(dark,0,2.08,2.56,1.43,.98,.26,.092)
   for(let i=-2;i<=2;i++){
    const x=i*.25
    for(const [m,y,r,h] of [[white,2.08,.101,.54],[grey,1.81,.114,.08],[accent,2.36,.114,.09]])
     part(m,new T.CylinderGeometry(r,r,h,12),x,y,2.74)
    box(lights,x,2.49,2.69,.145,.037,.042)
   }
   tool.position.set(0,3.51,.39)
   part(dark,new T.CylinderGeometry(.31,.34,.35,16),0,0,0,tool)
   box(white,0,.24,0,1.14,.37,.42,.073,tool)
   for(const x of [-.36,0,.36]){
    part(grey,new T.CylinderGeometry(.142,.142,.18,16),x,.24,.24,tool).rotation.x=Q
    part(glass,new T.CylinderGeometry(.11,.11,.035,16),x,.24,.345,tool).rotation.x=Q
   }
  }
  consolidate(frame);consolidate(tool);frame.add(tool,pilot)
  return {frame,pilot,update(g){
   const t=g.time-g.toolStart,stroke=g.toolId===id&&t>=0&&t<=2.5?Math.sin(t*Math.PI/2.5):0
   if(dig){tool.position.y=-.61*stroke;tool.rotation.y=stroke?12*t:0}
   else tool.rotation.y=stroke*3.7
  }}
 }
 const tip=rally?2.32:3.4
 pipe(dark,[.68,1.35,2.03],[.68,tip,2.03],.016)
 box(red,.68,tip,2.03,.054,.07,.054)
 consolidate(frame);consolidate(pilot);frame.add(pilot)
 return {frame,pilot}
}

export function fleet(car,g){
 const [science,...hubs]=car.root.children
 const models={}
 g.vehicle??='rover'
 const ride=hubs.map(h=>h.position.y)
 return (g,dt,height)=>{
  const id=g.vehicle,model=id==='hopper'&&g.run?.id==='air'?'drone':id
  // Subtract chassis slope so each hub reacts to local rocks and hollows.
  if(height&&id!=='hopper'&&g.driving){
   const v=g.truck,c=Math.cos(v.heading),s=Math.sin(v.heading)
   const blend=1-Math.exp(-dt*24)
   if(Number.isFinite(v.suspension))for(let i=0;i<hubs.length;i++){
    const p=hubs[i].position
    const floor=height(v.x+c*p.x-s*p.z,v.z+s*p.x+c*p.z)
    const delta=floor+.035-v.suspension+Math.sin(v.tilt)*p.z-Math.sin(v.bank)*p.x
    p.y+=(ride[i]+Math.max(-.145,Math.min(.098,delta))-p.y)*blend
   }
  }else for(let i=0;i<hubs.length;i++)hubs[i].position.y=ride[i]
  science.visible=id==='rover'
  // Common axle geometry keeps wheel travel synchronized with the terrain.
  for(const hub of hubs)hub.visible=id!=='hopper'&&((id!=='buggy'&&id!=='rally')||Math.abs(hub.position.z)>.1)
  if(id!=='rover'&&!models[model]){
   models[model]=model==='drone'?raceDrone():id==='hopper'?hopper(badge('H−01','COAXIAL  /  SURVEY')):body(id)
   car.root.add(models[model].frame)
  }
  for(const [name,{frame,pilot}] of Object.entries(models)){
   frame.visible=name===model
   pilot.visible=g.driving
   if(frame.visible)models[name].update?.(g)
  }
 }
}
