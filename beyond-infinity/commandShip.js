import * as T from 'three'

const {PI,sin,cos}=Math, tau=PI*2
const clip=x=>Math.min(1,Math.max(0,x))
function ease(x){x=clip(x);return x*x*(3-2*x)}

// Atlas panels have their own mechanical seams, access stencils and wear patterns.
// Draw once so the software renderer can sample the same UVs as the GPU.
function finish(kind){
 if(typeof document==='undefined')return null
 const c=document.createElement('canvas')
 c.width=1024;c.height=kind==='tank'?1024:512
 const ctx=c.getContext('2d'),w=c.width,h=c.height
 let seed=1274
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 const rect=(color,...p)=>{ctx.fillStyle=color;ctx.fillRect(...p)}
 const grad=(colors)=>{
  const ramp=ctx.createLinearGradient(0,0,0,h)
  colors.forEach(([where,c])=>ramp.addColorStop(where,c))
  rect(ramp,0,0,w,h)
 }
 if(kind==='jet'){
  grad([[0,'#e7f5ff'],[.1,'#fffaf3'],[.24,'#ffe399'],[.37,'#fff6d4'],[.52,'#ffb04f'],[.8,'#ee671d'],[1,'#cf2903']])
  for(let i=0;i<280;i++)rect(i%2?'#ff732312':'#fffff62b',random()*w,random()*h,random()*14,random()*360)
 }else if(kind==='cells'){
  grad([[0,'#263d65'],[.35,'#102050'],[.7,'#28426f'],[1,'#0b1b38']])
  for(let x=0;x<w;x+=64)for(let y=0;y<h;y+=64){
   rect('rgba(71,108,169,'+random()*.4+')',x,y,64,64)
   for(let j=1;j<8;j++)rect('#8bb4f333',x+j*8,y,1,62)
   rect('#b7a465',x,y,2,64);rect('#aebdd2',x,y,64,2)
   rect('#091426',x+2,y+2,3,61)
  }
 }else if(kind==='visor'){
  grad([[0,'#07111a'],[.3,'#254158'],[.44,'#83bad1'],[.45,'#f5dfc0'],[.47,'#26232a'],[.66,'#121820'],[1,'#03070a']])
 }else if(kind==='foil'){
  rect('#ad641e',0,0,w,h)
  for(let i=0;i<12500;i++){
   const x=random()*w,y=random()*h
   ctx.fillStyle=random()>.5?'#ffdd7c64':'#38150856'
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+random()*36,y+random()*30);ctx.lineTo(x-random()*16,y+random()*33);ctx.fill()
  }
  for(let i=0;i<w;i+=128)rect('#442614aa',i,0,4,h)
 }else if(kind==='chute'){
  for(let i=0;i<24;i++){
   const x=i*w/24
   rect(i%6===0?'#33373e':i%3===1?'#df461c':'#faf3e5',x,0,w/24+1,h)
   rect('#10080056',x,0,2,h)
   rect('#ffffff75',x+2,0,1,h)
  }
  for(let j=0;j<h;j+=64)rect('#1305003d',0,j,w,2)
 }else{
  const tank=kind==='tank',black=kind==='tile'
  grad(black?[[0,'#34363b'],[.5,'#212123'],[1,'#3d3029']]:[[0,'#c6c4ba'],[.05,'#eeeae1'],[.49,'#dbdcd8'],[.9,'#d5d4ce'],[1,'#857f75']])
  const H=tank?128:black?32:96
  for(let y=0;y<h;y+=H){
   for(let x=0;x<w;x+=black?40:128){
    rect('rgba(0,0,0,'+random()*(black?.35:.05)+')',x,y,128,H)
    rect('#201d1b66',x,y,1,H)
    rect('#ffffff44',x+2,y,1,H)
    if(!black){
     rect('#212428',x+10,y+9,16,3);rect('#ab3114',x+10,y+14,10,2)
     for(let j=0;j<128;j+=11)rect('#41423891',x+j,y+H-4,2,2)
    }
   }
   rect('#14151787',0,y,w,2);rect('#fafafa44',0,y+2,w,1)
  }
  if(tank){
   for(let x=0;x<w;x+=128){
    rect('#232628',x,0,64,68)
    rect('#232628',x+64,h-88,64,88)
   }
   for(let x of [256,768]){
    ctx.save();ctx.translate(x,440);ctx.rotate(PI/2)
    ctx.font='bold 83px sans-serif';ctx.textAlign='center';ctx.fillStyle='#152130'
    ctx.fillText('A R E S',0,28)
    rect('#c14b23',-216,-30,11,60);rect('#152130',-198,-30,4,60)
    ctx.restore()
   }
  }else if(!black){
   for(let x of [256,768]){
    ctx.fillStyle='#28303c';ctx.font='bold 48px monospace';ctx.textAlign='center'
    ctx.fillText('M–01',x,260);rect('#cb4522',x-58,274,116,6)
   }
  }
  for(let i=0;i<6500;i++)rect('#120a030a',random()*w,random()*h,1,random()*13)
 }
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}

function place(parent,obj,x=0,y=0,z=0){
 obj.position.set(x,y,z);parent.add(obj);return obj
}
const group=(parent,...args)=>place(parent,new T.Group(),...args)
function mesh(parent,geo,mat,...args){
 const item=place(parent,new T.Mesh(geo,mat),...args)
 item.castShadow=item.receiveShadow=!mat.isMeshBasicMaterial
 return item
}
function cyl(parent,mat,y,b,h,a=b,n=28,x=0,z=0){
 return mesh(parent,new T.CylinderGeometry(a,b,h,n),mat,x,y,z)
}
const box=(p,m,x,y,z,w,h,d)=>mesh(p,new T.BoxGeometry(w,h,d),m,x,y,z)
function rod(parent,mat,a,b,r){
 const start=new T.Vector3(...a),end=new T.Vector3(...b)
 const dir=end.clone().sub(start),mid=start.lerp(end,.5)
 const item=cyl(parent,mat,mid.y,r,dir.length(),r,7,mid.x,mid.z)
 item.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize())
 return item
}
function radial(parent,n,fn,offset=0){
 for(let i=0;i<n;i++){
  const g=group(parent)
  g.rotation.y=i*tau/n+offset
  fn(g,i)
 }
}
const standard=(color,metalness=.18,roughness=.64,map=null)=>new T.MeshStandardMaterial({color,metalness,roughness,map,side:T.DoubleSide})
const bright=(color,map=null)=>new T.MeshBasicMaterial({color,map,side:T.DoubleSide})
export function ship(){
 const root=new T.Group(),core=group(root),upper=group(root),service=group(root),capsule=group(root)
 const shield=group(root),canopy=group(root),heat=group(root),legs=group(root)
 const white=standard(0xe3dfd5),iron=standard(0x3f454c,.62,.42),trim=standard(0xb0b5ba,.65,.25)
 const orange=standard(0xd45329),black=standard(0x161a20),foil=standard(0xffffff,.43,.38,finish('foil'))
 const tank=standard(0xffffff,.14,.6,finish('tank')),skin=standard(0xffffff,.2,.55,finish('skin'))
 const tiles=standard(0xffffff,.24,.7,finish('tile')),glass=standard(0xffffff,.26,.12,finish('visor'))
 const cells=standard(0xffffff,.24,.28,finish('cells')),fabric=standard(0xffffff,0,.77,finish('chute'))
 const flame=bright(0xffffff,finish('jet')),hot=bright(0xffc269),beacon=bright(0x93e6ff)
 const flames=[]
 function engine(parent,x,y,z,r,channel){
  const body=group(parent,x,y,z)
  cyl(body,iron,r*.66,r,r*1.32,r*.44,16)
  cyl(body,black,0,r*.94,.018,r*.94,16)
  for(let j=0;j<3;j++)cyl(body,trim,j*r*.34,(1.025-j*.145)*r,r*.075,(1.025-j*.145)*r,16)
  const jet=group(body)
  mesh(jet,new T.CylinderGeometry(r*.87,r*.045,r*11,14,1,true),flame,0,-r*5.5,0)
  cyl(jet,brightWhite,-r*.15,r*.94,r*.29,r*.94,14)
  flames.push({jet,channel})
 }
 const brightWhite=bright(0xfff8dc)
 // Heavy lift core and two detachable strap-on stages.
 cyl(core,tank,-14.14,1.02,12.64,1.02,48).rotation.y=-PI/2
 cyl(core,tiles,-8.2,1.046,.8)
 cyl(core,skin,-7.31,1.025,1.13)
 for(const y of [-7.79,-6.83])cyl(core,trim,y,1.045,.07)
 cyl(core,iron,-20.27,1.05,.4)
 for(const y of [-8.52,-12.58,-15.08,-19.4,-20.06])cyl(core,trim,y,1.037,.055)
 radial(core,4,g=>{
  box(g,white,0,-14.38,1.028,.098,10.6,.07)
  for(const y of [-9.7,-14.6,-19.54])box(g,iron,0,y,1.08,.13,.075,.04)
 },PI/4)
 radial(core,4,g=>engine(g,0,-21,.55,.36,'core'),PI/4)
 engine(core,0,-21,0,.217,'core')
 const boosters=[],shells=[],wings=[]
 for(const side of [-1,1]){
  const b=group(root,side*1.75,-15.5)
  boosters.push({b,side})
  cyl(b,skin,0,.65,9.86,.65,32).rotation.y=-PI/2
  cyl(b,white,5.74,.65,1.62,.19)
  cyl(b,black,6.68,.19,.26,.056)
  cyl(b,tiles,-4.86,.7,.39)
  for(const y of [-4.42,-2.72,-.27,2.15,4.72])cyl(b,iron,y,.664,.09)
  cyl(b,orange,4.5,.66,.16)
  box(b,trim,.44*side,0,.48,.055,9.3,.055)
  for(const y of [-4.27,4.24])box(b,iron,-side*.66,y,0,.28,.27,.34)
  engine(b,0,-5.5,0,.49,'strap')
  const f=group(root)
  shells.push({f,side})
  const angle=side===1?0:PI
  for(const [bottom,top,r0,r1,m] of [[-3.76,-3.53,1.04,1.32,trim],[-3.53,1.29,1.32,1.32,skin],[1.29,1.86,1.32,1.17,white],[1.86,2.68,1.17,.66,white],[2.68,3.16,.66,.12,white],[3.16,3.2,.12,.001,iron]]){
   mesh(f,new T.CylinderGeometry(r1,r0,top-bottom,22,1,true,angle,PI),m,0,(top+bottom)/2,0)
  }
  for(const z of [-1.32,1.32])box(f,iron,side*.018,-1.1,z,.028,4.78,.025)
  const wing=group(service,side*.91,-2.2,0)
  wings.push({wing,side})
  rod(wing,trim,[0,0,0],[side*4,0,0],.046)
  box(wing,foil,.16*side,0,0,.26,.27,.28)
  for(let j=0;j<3;j++){
   const x=side*(1+j*1.24)
   box(wing,trim,x,0,0,1.21,1.67,.058)
   for(const z of [-.033,.033])mesh(wing,new T.PlaneGeometry(1.16,1.59),cells,x,0,z)
   box(wing,iron,x,.015,.047,1.18,.026,.022)
  }
 }
 // Orbital injection stage.
 cyl(upper,skin,-5.28,1.02,3.08,1.02,36).rotation.y=-PI/2
 cyl(upper,iron,-6.9,.78,.42,1.04)
 cyl(upper,foil,-7.16,.55,.28,.74)
 engine(upper,0,-7.94,0,.52,'upper')
 for(const y of [-3.84,-4.35,-6.68])cyl(upper,trim,y,1.04,.08)
 radial(upper,8,g=>box(g,iron,0,-5.27,1.023,.049,2.64,.045),PI/8)
 // Transfer module with insulation, radiators, power and attitude jets.
 cyl(service,foil,-2.37,.89,1.92,.89,32)
 cyl(service,iron,-3.39,.81,.19,.93)
 engine(service,0,-3.82,0,.31,'transfer')
 for(const y of [-3.18,-2.08,-1.53])cyl(service,trim,y,.932,.087)
 radial(service,6,(g,j)=>{
  box(g,j%3===0?white:iron,0,-2.34,.886,.59,1.36,.086)
  for(let k=0;k<6;k++)box(g,trim,0,-2.81+k*.195,.943,.52,.04,.025)
  rod(g,trim,[.339,-3.12,.848],[.339,-1.57,.848],.023)
 })
 // Pressurised cabin, landing thrusters and articulated four-point gear.
 cyl(capsule,tiles,-.87,1.06,.65,1.06,44)
 cyl(capsule,skin,.13,1.06,1.38,.56,44).rotation.y=-PI/2
 cyl(capsule,iron,.89,.58,.19,.54)
 cyl(capsule,white,1.11,.54,.27,.39)
 cyl(capsule,trim,1.27,.4,.1)
 cyl(capsule,black,1.33,.32,.035)
 for(const [y,r,m] of [[-.99,1.076,trim],[-.54,1.068,orange],[.77,.591,trim]])cyl(capsule,m,y,r,.055)
 radial(capsule,8,(g,i)=>{
  const window=group(g,0,.35,.811)
  window.rotation.x=-.347
  box(window,iron,0,0,0,.368,.293,.053)
  box(window,trim,0,0,.03,.333,.26,.02)
  box(window,glass,0,0,.05,.293,.228,.028)
  box(g,i%2?iron:white,0,-.78,1.056,.214,.274,.061)
  box(g,i%2?beacon:black,0,-.788,1.092,.15,.039,.014)
 })
 radial(capsule,4,g=>{
  box(g,iron,0,-.81,.88,.4,.63,.46)
  engine(g,0,-1.26,.94,.152,'land')
 },PI/4)
 radial(legs,4,g=>{
  rod(g,iron,[0,-.44,1],[0,-1.95,1.69],.062)
  rod(g,trim,[0,-1.34,1.406],[0,-1.95,1.69],.072)
  for(const x of [-.34,.34])rod(g,trim,[x,-.96,.91],[0,-1.74,1.6],.036)
  cyl(g,iron,-1.95,.223,.1,.129,12,0,1.69)
 })
 cyl(shield,tiles,-1.25,1.29,.16,1.16,44)
 cyl(shield,tiles,-1.39,.45,.12,1.29,44)
 cyl(shield,trim,-1.29,1.30,.035,1.30,44)
 cyl(heat,hot,-1.348,1.34,.076,1.295,44)
 const streaks=[]
 radial(heat,28,(g,j)=>{
  const s=group(g,0,-1.35,1.29);s.rotation.x=.23+.055*sin(j)
  streaks.push(s)
  cyl(s,j%4?flame:hot,1,.074,2,.003,6)
 })
 const dome=[]
 for(let j=0;j<=10;j++){
  const a=j*1.47/10
  dome.push(new T.Vector2(4.5*cos(a),9+3*sin(a)))
 }
 mesh(canopy,new T.LatheGeometry(dome,48),fabric)
 radial(canopy,24,g=>rod(g,white,[0,1.25,.34],[0,9,4.5],.012))
 const phases='pad launch stage orbit escape cruise correct approach entry chute descent landed'.split(' ')
 function update({phase,p=0,t=0,throttle=0}){
  const i=phases.indexOf(phase),s=i===2?p:0
  core.visible=i<3;core.position.y=-36*Math.max(0,s-.38)**1.48
  // Spent hardware coasts on its own during the next manoeuvre.
  const separation=i===5?p:0,release=i===7?p:0
  upper.visible=i<5||(i===5&&p<.68)
  upper.position.set(-separation*3,-separation*23,0)
  upper.rotation.z=separation*.32
  service.visible=i<7||(i===7&&p<.85)
  service.position.set(release*3,-release*18,-release*4)
  service.rotation.x=release*.83
  service.rotation.z=release*.69
  for(const {b,side} of boosters){
   const q=Math.max(0,s-.02)
   b.visible=i<3
   b.position.set(side*(1.75+q*7),-15.5-q*q*22,0)
   b.rotation.z=-side*q*.74
  }
  for(const {f,side} of shells){
   const q=Math.max(0,s-.62)
   f.visible=i<3
   f.position.set(side*q*17,-q*7,0);f.rotation.z=-side*q*1.6
  }
  for(const {wing} of wings){
   wing.visible=i>=5
   wing.scale.x=i===5?.01+.99*ease(p*5):1
   wing.rotation.x=-.25+sin(.09*t)*.19
  }
  shield.visible=i<=8||(i===9&&p<.85)
  shield.position.y=i===9?-40*Math.max(0,p-.45)**2:0
  heat.visible=i===8
  for(let j=0;j<streaks.length;j++)streaks[j].scale.y=(.14+1.84*sin(p*PI))*(.68+.22*sin(j*14+t*18)+.1*sin(j*7+t*20))
  canopy.visible=i===9||(i===10&&p<.4)
  const open=i===9?ease(p*5):1
  canopy.scale.set(.025+.975*open,.45+.55*open,.025+.975*open)
  canopy.position.set(i===10?p*27:0,i===10?p*38:1.25*(1-canopy.scale.y),0)
  canopy.rotation.z=i===10?-p*2:.045*sin(t*1.3)
  legs.visible=i>=10
  const extend=i===10?ease(p*4):1
  legs.scale.y=.16+.84*extend;legs.position.y=-.44*(1-legs.scale.y)
  const burns={strap:i===1,core:i===1||i===2&&p<.38,upper:i===2&&p>=.48||i===4,transfer:i===6,land:i===10}
  for(let j=0;j<flames.length;j++){
   const {jet,channel}=flames[j]
   jet.visible=burns[channel]&&throttle>.005
   jet.scale.y=(channel==='land'?.65:1)*(.15+.85*throttle)*(.954+.045*sin(42*t+j))
  }
 }
 update({phase:'pad'})
 return {root,update}
}
