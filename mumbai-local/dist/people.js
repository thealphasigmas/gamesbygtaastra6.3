/* Articulated commuters; a single indexed surface per moving part. */
const makePerson=(()=>{
 const T=THREE, mat=new T.MeshLambertMaterial({vertexColors:true}), colors=new Map(), models=new Map()
 let shadow
 function shadowMat(){
   if(shadow)return shadow
   const c=document.createElement("canvas");c.width=c.height=64
   const ctx=c.getContext('2d'),grad=ctx.createRadialGradient(32,32,0,32,32,32)
   grad.addColorStop(0,'rgba(21,13,28,.55)');grad.addColorStop(.54,'rgba(30,17,34,.26)');grad.addColorStop(1,'rgba(20,12,31,0)')
   ctx.fillStyle=grad;ctx.fillRect(0,0,64,64)
   shadow=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false})
   return shadow
 }
 function build(seed,hero){
  let state=(seed+317)*731|0
  const r=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296),pick=arr=>arr[Math.floor(r()*arr.length)]
  const woman=!hero&&r()<.445, kurta=woman&&r()<.81, elder=!hero&&r()<.14, bag=hero||(!kurta&&r()<.48)
  const skin=hero?0xb97043:pick([0x975039,0xba7352,0x874931,0xce875b,0x9e6043,0xb57248,0x78402e,0xe4a675]),hair=elder?0x635e59:pick([0x19161b,0x251e1d,0x171821,0x30251e]),shirt=hero?outfits4[stats4.shirt||0][1]:kurta?pick([0xce3047,0x118277,0xe98229,0x933076,0x2371af,0x485090,0x079ba4]):pick([0xe3e9eb,0xdad7bf,0x647eb4,0x699789,0x943539,0xd79866,0xe0ddda,0x5e494c,0x4f7281,0x9ccce5,0xdb5f53,0xb3accc])
  const pants=hero?0x254c71:kurta?pick([0xf4d9ac,0x252741,0x493452]):pick([0x253647,0x353440,0x434b5b,0x344c71,0x76634c,0x23314a]),trim=kurta?pick([0xffcd6c,0xeff0db,0xf59370]):0xe9dfcc,pack=hero?0x113546:pick([0x43353b,0x253c4d,0x662539,0x34323b]),sole=0x211e28
  const body=new T.Group()
  const glasses=!hero&&(elder||r()<.16), phone=!hero&&seed%4===0, cap=!hero&&!woman&&r()<.22
  const office=!hero&&!kurta&&!elder&&seed%3===0
  const tiffin=!hero&&!phone&&seed%5===1
  const headphones=hero||(!cap&&!elder&&seed%6===2)
  body.userData.phone=phone
  body.userData.tiffin=tiffin
  body.userData.elder=elder
  body.scale.setScalar(hero?1.027:(woman?.885:.945)+r()*.105)
  body.scale.x*=hero?1:(woman?.87:.92)+r()*.19
  body.scale.z*=hero?1:.91+r()*.21
  let p=[],c=[],ix=[]
  function color(k){if(!colors.has(k))colors.set(k,new T.Color(k));return colors.get(k)}
  function v(x,y,z,k,m){p.push(x,y,z);const a=color(k);c.push(a.r*m,a.g*m,a.b*m)}
  // Cross sections from bottom to top, offset in the ground plane.
  function shape(k,rows,n=hero?14:9){
   let b=p.length/3
   rows.forEach(([y,w,d,x=0,z=0,m=1],j)=>{
    for(let i=0;i<n;i++){
     const a=i*2*Math.PI/n
     v(x+w*Math.sin(a),y,z-d*Math.cos(a),k,m)
     if(j){let a=b+j*n+i,h=b+j*n+(i+1)%n;ix.push(a-n,a,h,h,h-n,a-n)}
    }
   })
   let u=b+n*(rows.length-1)
   for(let i=2;i<n;i++)ix.push(b,b+i-1,b+i,u,u+i,u+i-1)
  }
  function oval(k,x,y,z,w,h,d,n=hero?10:7){
   shape(k,[-1,-.72,0,.72,1].map(f=>[y+f*h,w*Math.sqrt(1-f*f),d*Math.sqrt(1-f*f),x,z,.91+.09*f]),n)
  }
  function strip(k,a,b,width,radius=width){
   const A=new T.Vector3(...a),B=new T.Vector3(...b),e=B.clone().sub(A).normalize(),u=e.clone().cross(Math.abs(e.z)>.9?new T.Vector3(0,1,0):new T.Vector3(0,0,1)).normalize().multiplyScalar(width),f=e.clone().cross(u).normalize().multiplyScalar(radius)
   let j=p.length/3
   for(const q of [A,B])for(let i=0;i<6;i++){
    const pt=q.clone().addScaledVector(u,Math.cos(i*Math.PI/3)).addScaledVector(f,Math.sin(i*Math.PI/3))
    v(pt.x,pt.y,pt.z,k,1)
   }
   for(let i=0;i<6;i++){let a=j+i,b=j+(i+1)%6;ix.push(a,b,a+6,b,b+6,a+6)}
  }
  function part(parent,name,x,y,z){
   let g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals()
   let o=new T.Mesh(g,mat);o.name=name;o.position.set(x,y,z);o.castShadow=hero;parent.add(o);p=[];ix=[];c=[];return o
  }
  const shade=new T.Mesh(new T.PlaneGeometry(.93,.82),shadowMat());shade.rotation.x=-Math.PI/2;shade.position.y=.012;body.add(shade)
  shape(pants,[[-.092,.143,.095],[-.044,.171,.131],[.064,.16,.129]])
  const hips=part(body,'pelvis',0,.9,0)
  shape(shirt,[[kurta?-.24:-.026,kurta?.218:.174,.144,0,0,.77],[.005,.181,.14],[.052,.167,.127],[.139,woman?.138:.157,.116],[.266,.17,.132,0,-.012],[.373,.196,.124],[.426,.215,.104],[.462,.174,.086],[.482,.078,.077]])
  shape(skin,[[.444,.073,.068],[.554,.069,.066,0,-.008]])
  shape(kurta?trim:shirt,[[.44,.105,.098,0,0,.6],[.49,.086,.082],[.505,.082,.078]])
  strip(kurta?trim:shirt,[0,.464,-.094],[0,.24,-.146],.012,.006)
  if(kurta){
    shape(trim,[[-.235,.221,.148],[-.215,.218,.147]])
    strip(trim,[.164,.46,.021],[-.142,.033,-.126],.055,.039)
    strip(trim,[.161,.46,.011],[.101,-.28,.163],.071,.035)
    strip(trim,[.142,.417,-.088],[-.072,.26,-.153],.048,.019)
  }
  if(!kurta){
    for(const y of [.25,.325,.397,.441])oval(trim,0,y,-.152+(y-.25)*.235,.006,.006,.004,5)
    for(let s of [-1,1])strip(shirt,[s*.052,.481,-.066],[s*.067,.393,-.121],.032,.01)
    if(!hero&&seed%3===2){
      for(let y of [.198,.212,.259,.273]){
        let w=.171+(y-.26)*.11
        shape(trim,[[y,w,.134,0,-.012,.75],[y+.007,w,.134,0,-.012,.78]])
      }
    }else if(!bag){
      strip(shirt,[.045,.335,-.128],[.135,.335,-.095],.013,.006)
      strip(sole,[.083,.315,-.122],[.084,.368,-.119],.006,.007)
    }
  }
  if(bag){
    for(let s of [-1,1]){
     strip(pack,[s*.13,.456,.098],[s*.129,.477,-.031],.027,.023)
     strip(pack,[s*.129,.477,-.031],[s*.134,.341,-.118],.026,.018)
     strip(pack,[s*.134,.341,-.118],[s*.162,.154,-.044],.024,.014)
     strip(pack,[s*.162,.154,-.044],[s*.13,.107,.191],.019,.018)
    }
    shape(pack,[[.026,.125,.067,0,.185,.48],[.054,.16,.088,0,.19],[.304,.158,.095,0,.183],[.408,.136,.078,0,.173],[.444,.082,.056,0,.158]])
    shape(hero?0x215669:pack,[[.048,.114,.056,0,.232,.59],[.085,.132,.062,0,.24],[.21,.125,.057,0,.24],[.235,.088,.042,0,.232]])
    strip(sole,[-.11,.186,.271],[.116,.186,.271],.007,.01)
    strip(0xe5aa58,[.071,.188,.283],[.074,.154,.299],.006,.006)
    strip(0xc38b56,[0,.284,.282],[0,.34,.275],.026,.006)
    strip(sole,[0,.296,.29],[0,.329,.286],.005,.006)
    strip(pack,[-.056,.418,.164],[.056,.418,.164],.036,.026)
    if(hero){
      for(const s of [-1,1]){
        strip(0x2e6577,[s*.141,.088,.226],[s*.14,.325,.227],.009,.007)
        strip(0x162935,[s*.14,.325,.227],[s*.107,.401,.198],.007,.008)
        strip(0x101c24,[s*.118,.065,.252],[s*.118,.205,.252],.006,.006)
        strip(0xe8bc74,[s*.119,.206,.258],[s*.092,.229,.259],.005,.005)
        strip(0x071f28,[s*.144,.13,.158],[s*.162,.086,.224],.024,.012)
      }
      shape(0x9abbbe,[[.073,.034,.036,.159,.168],[.256,.034,.036,.159,.168],[.278,.023,.024,.159,.168]])
      shape(0x122a35,[[.27,.023,.024,.159,.168],[.294,.023,.024,.159,.168]])
      shape(0x244859,[[.042,.031,.034,.159,.168],[.069,.04,.041,.159,.168],[.171,.041,.042,.159,.168]])
      strip(0x9abbbe,[-.047,.104,.299],[.047,.104,.299],.004,.004)
    }
  }
  if(office){
    for(const s of [-1,1])strip(0x264b86,[s*.078,.474,-.07],[0,.23,-.168],.008,.008)
    shape(0xf8f5f2,[[.13,.044,.007,0,-.169],[.231,.044,.007,0,-.169]],6)
    shape(0x25478f,[[.204,.044,.009,0,-.169],[.23,.044,.009,0,-.169]],6)
    strip(0x425462,[-.018,.151,-.177],[.018,.151,-.177],.004)
    oval(skin,0,.18,-.177,.012,.018,.005,5)
  }
  if(!bag&&!hero&&seed%3===1){
    strip(pack,[-.148,.46,-.046],[0,.272,-.166],.021,.009)
    strip(pack,[0,.272,-.166],[.193,.021,-.067],.021,.009)
    strip(pack,[-.148,.46,.04],[.169,.059,.129],.023,.018)
    shape(pack,[[-.18,.07,.154,.172,.087],[-.15,.084,.182,.172,.087],[.029,.07,.163,.172,.087],[.061,.051,.142,.172,.087]],8)
    strip(0xdab278,[.242,.019,.021],[.246,-.043,.023],.017)
  }
  if(hero){
    for(let j=0;j<3;j++)strip(0xf6ead3,[-.068,.138-j*.012,.296],[.066-j*.023,.138-j*.012,.296],.0035)
    for(let side of [-1,1])strip(0x1d2f41,[side*.13,.38,-.107],[side*.111,.30,-.127],.009,.014)
  }
  const torso=part(hips,'chest',0,.037,0)
  shape(skin,[[0,.044,.057,0,-.034,.65],[.042,.082,.088,0,-.018],[.102,.095,.099,0,-.014],[.168,.096,.104],[.214,.08,.087]])
  oval(skin,0,.092,-.111,.019,.023,.02)
  strip(0x703b30,[-.026,.051,-.108],[.026,.051,-.108],.003,.003)
  shape(hair,[[.131,.098,.109,0,.009],[.182,.108,.121,0,.003],[.22,.097,.114],[.245,.065,.085,-.018,-.007],[.258,.024,.038,-.027,-.022]])
  oval(hair,0,.115,.058,.097,.095,.069)
  if(woman){
    if(seed%3===0){
      oval(hair,0,.132,.121,.055,.054,.049)
      oval(hair,0,.015,.157,.06,.131,.055)
      oval(trim,0,.094,.146,.054,.018,.05)
    }else oval(hair,0,.118,.129,.08,.081,.068)
  }
  else {
   oval(hair,-.024,.206,-.064,.096,.06,.072)
   if(hero||r()<.35)strip(hair,[-.043,.065,-.104],[.043,.065,-.104],.009,.008)
  }
  if(cap){
    shape(shirt,[[.169,.117,.137],[.224,.119,.142],[.263,.083,.093],[.278,.025,.02]])
    oval(shirt,0,.174,-.115,.111,.013,.096)
  }
  if(!woman&&(hero||seed%3===1))shape(hair,[[-.012,.039,.051,0,-.039],[.009,.07,.068,0,-.031],[.038,.086,.079,0,-.014],[.075,.091,.071,0,.003]])
  if(glasses)strip(sole,[-.023,.117,-.124],[.023,.117,-.124],.003)
  for(let s of [-1,1]){
   if(glasses){
     strip(sole,[s*.08,.126,-.107],[s*.1,.115,0],.004)
     for(let j=0;j<8;j++){
       const a=j*Math.PI/4,b=a+Math.PI/4
       strip(sole,[s*(.046+Math.cos(a)*.036),.112+Math.sin(a)*.025,-.121+.013*Math.cos(a)],[s*(.046+Math.cos(b)*.036),.112+Math.sin(b)*.025,-.121+.013*Math.cos(b)],.003)
     }
   }
   oval(skin,s*.095,.089,.002,.017,.031,.023)
   oval(hair,s*.088,.138,.004,.017,.05,.057)
   oval(0xf8e4ce,s*.041,.114,-.103,.02,.008,.005)
   oval(0x221a18,s*.041,.114,-.108,.009,.008,.005)
   strip(hair,[s*.018,.132,-.111],[s*.065,.134,-.093],.005,.005)
   if(woman)oval(0xf6bd46,s*.102,.056,.004,.01,.012,.01)
  }
  if(woman)oval(0x9d1128,0,.14,-.106,.007,.007,.006)
  if(headphones){
    for(let side of [-1,1]){
      oval(0x1a1d2a,side*.115,.1,0,.026,.061,.053)
      oval(0x40516a,side*.135,.1,0,.012,.04,.037)
      strip(0x1e2026,[side*.116,.136,0],[side*.108,.215,0],.011,.018)
      strip(0x1e2026,[side*.108,.215,0],[side*.062,.258,0],.011,.018)
    }
    strip(0x1e2026,[-.062,.258,0],[.062,.258,0],.011,.018)
  }
  part(torso,'head' ,0,.496,-.017)
  const long=kurta||(!hero&&r()<.5)
  for(let s of [-1,1]){
    shape(pants,[[-.445,.067,.067],[-.391,.075,.082],[-.33,.075,.073],[-.12,.085,.101],[0,.087,.096]])
    if(hero)strip(0x6d849c,[s*.082,-.121,0],[s*.073,-.351,.004],.003)
    const leg=part(hips,'leg'+s,s*.088,0,0)
    shape(pants,[[-.373,.065,.07,0,0,.65],[-.344,.074,.079],[-.293,.064,.068],[-.133,.074,.081,0,.009],[-.018,.068,.069],[.024,.055,.058]])
    if(hero){
      shape(0x415e79,[[-.372,.069,.074],[-.339,.075,.082]])
      strip(0x667c97,[s*.071,-.025,.004],[s*.066,-.33,.003],.003)
    }
    const calf=part(leg,'calf'+s,0,-.407,0)
    shape(hero?0xe0dbce:sole,[[-.087,.072,.142,0,-.051],[-.058,.074,.144,0,-.051]])
    shape(hero?0x293a4d:sole,[[-.06,.073,.141,0,-.052],[-.022,.069,.131,0,-.045],[.016,.065,.076],[.034,.063,.068]])
    if(hero){
      strip(trim,[-.035,-.005,-.094],[.035,-.005,-.094],.006)
      strip(trim,[-.035,.006,-.082],[.035,.006,-.082],.006)
      strip(trim,[s*.07,-.028,.021],[s*.066,-.037,-.086],.007)
    }
    part(calf,'shoe'+s,0,-.405,0)
    shape(skin,[[-.318,.046,.045],[-.265,.05,.05],[-.132,.054,.054]])
    shape(shirt,[[long?-.312:-.214,.067,.07,0,0,.73],[-.176,.068,.076],[-.026,.073,.079],[.024,.062,.067],[.052,.043,.056], [.06,.012,.012]])
    if(hero)shape(0xb85c16,[[-.214,.069,.071],[-.201,.07,.072]])
    const arm=part(torso,'arm'+s,s*.205,.401,0)
    shape(long?shirt:skin,[[-.253,.035,.039],[-.196,.038,.04],[-.072,.05,.054],[.01,.046,.046]])
    if((hero&&s===-1)||kurta)shape(kurta?trim:sole,[[-.25,.041,.044],[-.221,.042,.046]])
    oval(skin,0,-.304,0,.037,.08,.045)
    oval(skin,-s*.022,-.292,-.04,.017,.039,.018)
    if(hero&&s===-1)oval(0x82aab6,-.041,-.235,0,.008,.018,.018)
    if(phone&&s===1){
      strip(sole,[-.024,-.3,-.027],[-.133,-.377,-.027],.013,.04)
      strip(0x7397ad,[-.04,-.31,-.027],[-.13,-.374,-.027],.014,.033)
    }
    let forearm=part(arm,'forearm'+s,0,-.302,0)
    if(tiffin&&s===-1){
      for(let k of [-1,1])strip(sole,[0,0,0],[0,-.1,.081*k],.009)
      for(let j=0;j<3;j++){
        let base=-.16-j*.068
        shape(0xb3c1c7,[[base,.084,.084,0,0,.67],[base+.05,.085,.085],[base+.057,.089,.089],[base+.064,.086,.086,0,0,.72]],10)
      }
      strip(sole,[-.085,-.097,0],[-.085,-.294,0],.01)
      part(forearm,'tiffin',0,-.31,0)
    }
  }
  shade.name='contact'
  if(!hero){
    // Distant pedestrians use just three small meshes instead of the full skeleton.
    shape(pants,[[-.07,.16,.11],[.16,.17,.114]],5)
    shape(shirt,[[kurta?-.19:.015,.19,.143],[.2,.157,.13],[.44,.225,.108],[.52,.084,.077]],6)
    shape(skin,[[.488,.065,.06],[.60,.104,.114],[.73,.083,.083]],6)
    shape(hair,[[.66,.107,.115,0,.025],[.748,.1,.11],[.79,.051,.072]],6)
    if(bag)shape(pack,[[.046,.136,.09,0,.192],[.366,.148,.085,0,.184],[.422,.089,.063,0,.184]],6)
    for(let d of [-1,1]){
      shape(shirt,[[.132,.055,.065,d*.234],[.437,.069,.069,d*.19]],5)
      shape(skin,[[-.203,.034,.046,d*.23,-.078],[.142,.043,.049,d*.234]],5)
    }
    const far=part(body,'far',0,.89,0);far.visible=false
    for(let d of [-1,1]){
      strip(pants,[d*.094,0,0],[d*.11,-.02,-.4],.09)
      shape(pants,[[-.51,.06,.062,d*.11,-.48],[-.02,.074,.075,d*.11,-.39]],5)
      shape(sole,[[-.6,.068,.12,d*.11,-.534],[-.51,.068,.093,d*.11,-.525]],5)
    }
    part(far,'seatedLegs',0,0,0).visible=false
    for(let d of [-1,1]){
      shape(pants,[[-.829,.064,.068],[0,.086,.091]],5)
      shape(sole,[[-.89,.069,.132,0,-.056],[-.815,.067,.09,0,-.029]],5)
      part(far,'farLeg'+d,d*.093,0,0)
    }
  }
  return body
 }
 return function makePerson(seed,isPlayer=false){
   const key=isPlayer?-1-(stats4.shirt||0):Math.abs(Math.trunc(seed)||0)%41
   if(!models.has(key))models.set(key,build(key,isPlayer))
   const root=models.get(key).clone(),part={}
   root.traverse(o=>{part[o.name]=o})
   const sides=[-1,1].map(s=>({s,leg:part['leg'+s],calf:part['calf'+s],shoe:part['shoe'+s],arm:part['arm'+s],forearm:part['forearm'+s]}))
   const {sin,cos,PI,abs,min,max,exp}=Math, sat=x=>max(0,min(1,x)), ease=x=>x*x*(3-2*x)
   const elder=root.userData.elder,phone=root.userData.phone
   const tempo=(1/root.scale.y)*(.975+.046*abs(sin(key*2.1)))
   let phase=key*.194+2,last=0,move=0,run=0,turn=0,pace=0,accel=0
   root.userData.pose=(t,speed=0,turnVelocity=0,distant=false,sitting=false)=>{
    if(!isPlayer){
      if(distant&&!part.far.visible){
        part.far.traverse(o=>o.castShadow=false)
      }
      part.contact.visible=!distant&&!sitting
      part.far.visible=distant;part.pelvis.visible=!distant
      if(distant){
        const v=Math.min(1,speed*1.4),a=Math.cos(t*6.28+key)*v
        part.far.position.y=sitting?.605/root.scale.y:.89-.028*a*a
        part.seatedLegs.visible=sitting
        part.farLeg1.visible=part['farLeg-1'].visible=!sitting
        part.far.rotation.y=.08*a
        part.farLeg1.rotation.x=.34*a
        part['farLeg-1'].rotation.x=-.34*a
        return
      }
    }else {sitting=!!window.sitting;part.contact.visible=!sitting}
    const dt=max(0,min(.11,t-last)),a=1-exp(-15*dt),v=min(7,abs(speed))
    last=t
    pace+=(v-pace)*a
    accel+=((v-pace)*.18-accel)*a
    turn+=(Math.tanh(turnVelocity*.29)-turn)*(1-exp(-10*dt))
    move+=(sat(v/.72)-move)*a
    run+=(ease(sat((v-1.65)/2.65))-run)*a
    // Opposite footfall phases. During stance the planted foot moves back at ground speed.
    const hz=(.63+pace*.22)*tempo, length=pace/(hz*root.scale.z)
    phase+=dt*hz*move*(speed<0?-1:1)
    phase-=Math.floor(phase)
    const duty=min(.60,.80/max(.1,length)), stride=length*duty
    const clock=phase*2*PI, swing=cos(clock+(.50-duty)*PI), roll=sin(clock+(.50-duty)*PI)
    const idle=t*(1.69+.18*sin(key))+key, rest=1-move
    const weight=.035*rest*sin(idle*.61)+roll*move*(.031-.018*run)
    const yaw=swing*move*(.093+.051*run)
    const bob=cos((phase-duty*.5)*4*PI)
    let y=.894+sin(idle)*.002-.058*stride*stride*(1-.91*cos((phase-.23-.133*run)*4*PI))-.016*run*bob
    for(const side of sides){
      const {s}=side
      const time=(phase+(s<0?.5:0))%1
      let reach, pitch=0, lift=0
      if(time<=duty){
        const u=time/duty
        reach=(.5-u)*stride
        pitch=move*(.17*ease(sat(1-u*4))-(.26+.26*run)*ease(sat((u-.66)/.34)))
      }else{
        const u=(time-duty)/(1-duty),arch=sin(PI*u)
        reach=stride*(ease(u)-.5)-(.008+.018*run)*sin(2*PI*u)*move
        pitch=move*(-(.26+.26*run)*(1-u)+.17*u-(.43+.51*run)*arch*(1.32-u))
        lift=move*arch*arch*(.109+.27*run)*(1.33-.76*u)
      }
      side.reach=reach-.088*s*yaw+s*.061*rest
      side.pitch=pitch
      side.ankle=.087*cos(pitch)+max(.084*sin(pitch),-.185*sin(pitch))+lift
      y=min(y,side.ankle+Math.sqrt(max(.001,.811*.811-side.reach*side.reach-weight*weight)))
    }
    part.pelvis.position.set(weight,y,0)
    part.pelvis.rotation.set(0,yaw,0)
    const glance=(sin(idle*.54)+.35*sin(idle*1.92))*ease(sat(sin(idle*.8)*2+.3))
    const checkWatch=!phone&&!elder&&!isPlayer&&key%3===0?ease(sat((sin(idle*.47)-.63)*5))*rest:0
    const look=phone?rest*ease(sat(.58+sin(idle*.39))):0
    const lean=.06*move+.205*run+.085*accel+(elder?.08:0)
    part.chest.rotation.set(-.027-lean+.012*sin(idle),-1.87*yaw+.135*turn+.073*rest*glance,.019*move*roll+.16*turn*move-.68*weight)
    part.head.rotation.set(.026+.78*lean+.023*sin(idle*.81)-.405*look-.375*checkWatch,.43*turn+.38*glance*(1-.84*move)+.87*yaw-.306*look+.22*checkWatch,-.036*turn+.026*cos(idle))
    for(const {s,leg,calf,shoe,arm,forearm,reach,ankle,pitch} of sides){
      // Solve both knees from a common hip height. Preserve the sole angle through push-off.
      const h=y-ankle, sideAngle=Math.atan2(-weight+s*.029*rest,h)
      const dist=Math.hypot(reach,h,weight), knee=2*Math.acos(sat(dist/.812))
      const thigh=Math.atan2(reach,h)+knee*.5
      leg.rotation.set(thigh,-yaw,sideAngle,'YZX')
      calf.rotation.x=-knee
      shoe.rotation.set(pitch+knee-thigh,-.084*s,-sideAngle)
      const wave=s*move*(swing+.12*roll), holding=s===1?look:checkWatch
      arm.rotation.set(-wave*(.345+.39*run)-.113-.41*run+.46*holding+.018*rest*sin(idle+s),.33*holding,s*(.084+.05*move+.018*sin(idle+s)+.05*run))
      forearm.rotation.set(.235+1.04*run+.098*move-.14*wave+1.66*holding,0,-.31*s*holding)
      if(sitting){
        part.pelvis.position.set(0,.605/root.scale.y,0)
        part.pelvis.rotation.y=0
        leg.rotation.set(1.56,0,s*.068)
        calf.rotation.x=-1.38
        shoe.rotation.set(-.18,-.13*s,0)
        arm.rotation.set(.21+holding*.18,0,.073*s)
        forearm.rotation.set(.98+holding*1.04,0,-.21*s)
        part.chest.rotation.x=-.103+.023*sin(idle)
      }
      if(s===-1&&part.tiffin){
        arm.rotation.z=-.225
        arm.rotation.x*=.63
        forearm.rotation.x*=.64
        part.tiffin.rotation.set(-forearm.rotation.x-arm.rotation.x+.078*wave,0,.225)
      }
    }
   }
   root.userData.pose(0,0)
   return root
 }
})()

// Stable lane assignments keep a crowd at speed without a full path finder.
const updateCommuters=(()=>{
 const doorsAt=[0,6,-6,14,-14,20,-20,26,-26,34,-34,40,-40,46,-46]
 const pavement=[4.15,5.26,6.52,7.96,3.47,6.05,8.50,15.1,31,50,63,97,109]
 const seats=[[-1,3,1],[1,-3,-1],[-1,-3,1],[1,3,-1],[-1,3,-1],[-1,-3,-1]]
 const extras=[],spares=[]
 let deck
 function init(){
   deck=new THREE.Group();scene.add(deck)
   for(let j=0;j<36;j++){
     const person=makePerson((j*19+15)%40+1)
     deck.add(person);extras.push(person)
     if(j<22)spares.push(makePerson((j*7+28)%40+1))
   }
 }
 function place(o,x,z,heading,v,seat=false){
   const deltaZ=z+(loaded?travel-span:travel)+walkMetres-p.z
   const d2=(x-p.x)**2+deltaZ**2
   if(d2>(eco?36:65)**2||d2<.30||(!seat&&x>2.7&&!allowed(x,z,.155))){o.visible=false;return}
   o.visible=true
   o.position.set(x,0,z);o.rotation.y=heading
   o.userData.pose(clock,v,0,d2>(eco?4:8.5)**2,seat)
 }
 function riding(o,i,fill){
   if(o.parent!==train)train.add(o)
   if(mode===4||!train.visible||(!aboard&&p.x>21)||i>=Math.ceil(fill*(eco?15:30))){o.visible=false;return}
   const group=Math.floor(i/5),coach=[0,-1,1,-2,2][i%5]
   const seat=seats[(group+Math.abs(coach))%6],standing=group>=4
   let x=seat[0]*1.09,z=coach*20+seat[1]+seat[2]*1.485
   let a=seat[2]===1?0:Math.PI
   if(standing){
     x=group===4?-.35:.35;z=coach*20+(group===4?-2.89:2.99)
     a=x<0?-Math.PI*.5:Math.PI*.5
   }
   const d2=(x-p.x)**2+(z-p.z)**2
   if((aboard&&d2<.46)||d2>(eco?16:35)**2){o.visible=false;return}
   let car=train.userData.cars[coach+2]
   o.visible=true
   o.position.set(x,0,z).applyQuaternion(car.quaternion).add(car.position)
   o.rotation.y=a+car.rotation.y
   o.userData.pose(clock,0,0,d2>(eco?4:7.5)**2,!standing)
   o.rotation.z=ride?.021*Math.sin(clock*2.5+i*.078)*Math.min(1,velocity*.08):0
 }
 return function(){
   if(!deck)init()
   const station=world.userData.station
   const factor=Math.min(1.45,Math.max(.5,window.rushFactor||1))
   const densityNow=Math.min(1,density(station)*factor*.87)
   const fill=window.occupancy??Math.min(1,density(stop)*factor)
   if(deck.visible=world.visible){
     deck.position.copy(world.position);deck.quaternion.copy(world.quaternion)
   }
   const n=stationOrder.indexOf(station),exchange=aboard&&!ride&&doorPhase==='exchange'
   const trainHere=!walkMetres&&(!ride||loaded)
   const queue=Math.ceil(15*densityNow)
   for(let i=0;i<32;i++){
     const o=crowd[i];o.visible=false
     if(!world.visible||eco&&i>19)continue
     if(i<10){
       if(i>=queue)continue
       let z=doorsAt[i],x=3.04,v=0
       if(exchange){
         const time=Math.max(0,flowTime-.19*i%0.71)
         x=Math.max(.47,3.04-Math.max(0,time-.87)*1.57)
         z+=.76*(1-Math.min(1,time/.93))
         if(x<.5)continue
         v=time>.87?1.57:.8
       }else{
         if(aboard&&!ride&&doorPhase!=='closed'&&doorPhase!=='opening')continue
         z+=.76
       }
       place(o,x,z,Math.PI/2,v);continue
     }
     const j=i-10,lane=j%pavement.length
     if((j*7%23)/23>densityNow+.13&&j!==1)continue
     const x=pavement[lane],s=lane%2?1:-1
     let v=o.userData.elder?.84:(j%6===2?2.92:1.17+.085*(j%5))
     let z=((j*17.71+n*5.21+s*clock*v+120000)%120)-60
     const rel=z+travel+walkMetres-(loaded?span:0)-p.z
     const dodge=(!aboard&&Math.abs(p.x-x)<.62)?Math.max(0,1-Math.abs(rel)*.33):0
     const shift=(p.x>x?-1:1)*dodge*.76
     place(o,x+shift+.103*Math.sin(z*.41+j),z,s===1?Math.PI:0,v)
   }
   for(let i=0;i<extras.length;i++){
     const o=extras[i];o.visible=false
     if(!world.visible||eco&&i>12)continue
     if(i<15){
       if(i>=queue)continue
       let z=doorsAt[i]
       if(exchange&&trainHere){
         let t=Math.max(0,flowTime-i*.031)
         let x=.71+Math.min(t,2.46)*1.68
         let bend=Math.max(0,t-1.13)
         z-=Math.min(.55,t)*.44+bend*.88
         place(o,x,z,t>2.46?0:t>1.13?-1.06:-Math.PI/2,t>2.46?.88:1.68)
       }else if(!aboard||ride||doorPhase==='closed'||doorPhase==='opening'){
         place(o,i<10?3.18:2.89,z-.94,Math.PI/2+.2*Math.sin(i),0)
       }
     }else if(i<19){
       if(densityNow>.13*(i-15)&&!/Vaitarna|Thansit|Umbermali|Palasdhari|Gavhan/.test(station)){
         place(o,9.29,(i<17?5:-39)+(i%2?.64:-.64),Math.PI/2,0,true)
       }
     }else if((i-19)<densityNow*17){
       const j=i-19
       if(j<4){
         place(o,9.68,[-6,9,-29,33][j],-Math.PI/2,0)
       }else{
         const z=doorsAt[j-4]+1.94
         place(o,2.88+.21*Math.sin(j),z,Math.PI/2+.19*Math.sin(j*9),0)
       }
     }
   }
   for(let i=0;i<8;i++)riding(crowd[i+32],i,fill)
   for(let i=0;i<spares.length;i++)riding(spares[i],i+8,fill)
 }
})()
