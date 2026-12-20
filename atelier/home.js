// Procedural furniture in local product units. +Z faces the viewer.
export function build(T,id,c){
  const group=new T.Group(), V=T.Vector3, pi=Math.PI
  const mat=(color,roughness=.64,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness})
  const body=mat(c.body),accent=mat(c.accent),trim=mat(c.trim,.28,.63),black=mat(0x202025,.31,.38)
  const style=Number(c.style)||0
  let seed=1337
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  function surface(w,h,pixel,rx=1,ry=1){
    if(typeof document==='undefined')return null
    const canvas=document.createElement('canvas')
    canvas.width=w;canvas.height=h
    const g=canvas.getContext('2d'),img=g.createImageData(w,h)
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const n=(j*w+i)*4,v=pixel(i,j)
      img.data[n]=img.data[n+1]=img.data[n+2]=v
      img.data[n+3]=255
    }
    g.putImageData(img,0,0)
    const t=new T.CanvasTexture(canvas)
    t.colorSpace=T.SRGBColorSpace
    t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry)
    t.anisotropy=4
    return t
  }
  function mesh(g,m,x,y,z){
    const o=new T.Mesh(g,m)
    o.position.set(x,y,z)
    o.castShadow=o.receiveShadow=true
    group.add(o)
    return o
  }
  function box(x,y,z,w,h,d,m,r=0,puff=0){
    let n=puff?14:r?4:1
    const g=new T.BoxGeometry(w,h,d,n,n,n)
    if(r){
      const a=g.attributes.position, normals=g.attributes.normal
      const v=new V(), core=new V(), normal=new V()
      const lim=new V(w/2-r,h/2-r,d/2-r),min=lim.clone().negate()
      for(let i=0;i<a.count;i++){
        v.fromBufferAttribute(a,i)
        const X=v.x*2/w,Y=v.y*2/h,Z=v.z*2/d
        core.copy(v).clamp(min,lim)
        normal.copy(v).sub(core).normalize()
        v.copy(core).addScaledVector(normal,r)
        if(puff){
          v.x+=puff*X*(1-Y*Y)*(1-Z*Z)
          v.y+=puff*Y*(1-X*X)*(1-Z*Z)
          v.z+=puff*Z*(1-X*X)*(1-Y*Y)
          normal.x+=4*puff*X/w*(1-Y*Y*Z*Z)
          normal.y+=4*puff*Y/h*(1-X*X*Z*Z)
          normal.z+=4*puff*Z/d*(1-X*X*Y*Y)
          normal.normalize()
        }
        a.setXYZ(i,v.x,v.y,v.z)
        normals.setXYZ(i,normal.x,normal.y,normal.z)
      }
    }
    return mesh(g,m,x,y,z)
  }
  function cyl(x,y,z,r,h,m,b=r){
    return mesh(new T.CylinderGeometry(r,b,h,32),m,x,y,z)
  }
  function line(points,r,m,closed=false){
    const curve=new T.CatmullRomCurve3(points.map(p=>new V(...p)),closed)
    return mesh(new T.TubeGeometry(curve,points.length*5,r,7,closed),m,0,0,0)
  }
  if(id==='sofa'){
    const count=style+2, w=count*1.44
    const shadow=mat(new T.Color(c.body).multiplyScalar(.44))
    const welt=mat(new T.Color(c.body).multiplyScalar(.80))
    const weave=surface(192,192,(x,y)=>{
      const warp=Math.sin(pi*x/3),weft=Math.sin(pi*y/3)
      const lint=rand()*29
      const strand=((x/6|0)+(y/6|0))%2 ? warp : weft
      return 213+strand*22+lint+warp*weft*8
    },4,4)
    const jacquard=surface(384,384,(x,y)=>{
      const stripe=t=>Math.abs(48-(t+384)%96)
      const diamond=Math.min(stripe(x+y),stripe(x-y))
      return 211+Math.sin(x*1.5)*11+Math.cos(y*1.5)*11+rand()*34-(diamond<3||Math.abs(diamond-8)<1.5?70:0)
    })
    for(const m of [body,accent]){
      m.map=m.bumpMap=m===body?weave:jacquard
      m.bumpScale=.0017
      m.roughness=.94
    }
    function weltAround(obj,rx,ry,depth,r,m,vertical=true){
      const pts=[]
      for(let i=0;i<48;i++){
        const a=i*pi/24, f=t=>Math.sign(t)*Math.abs(t)**.25
        const x=rx*f(Math.cos(a)),y=ry*f(Math.sin(a))
        const v=vertical?new V(x,y,depth):new V(x,depth,y)
        pts.push(v.applyEuler(obj.rotation).add(obj.position).toArray())
      }
      line(pts,r,m,true)
    }
    for(const s of [-1,1]){
      for(const q of [-1,1]){
        const leg=cyl(s*(w/2+.11),.139,q*.73,.063,.273,trim,.039)
        leg.rotation.z=-s*.17
        leg.rotation.x=q*.12
        const foot=cyl(leg.position.x-s*.021,.021,leg.position.z-q*.014,.042,.035,black)
        foot.rotation.copy(leg.rotation)
      }
    }
    box(0,.24,0,w+.56,.075,1.76,trim,.035)
    box(0,.403,0,w+.79,.28,1.94,body,.118,.012)
    box(0,.535,0,w+.01,.055,1.84,shadow)
    box(0,.95,-.815,w+.74,.98,.31,body,.13,.02).rotation.x=-.086
    for(let i=0;i<count;i++){
      const x=1.44*(i+.5-count/2)
      box(x,.722,.174,1.414,.337,1.593,body,.128,.035)
      const back=box(x,1.221,-.435,1.413,.965,.376,body,.17,.056)
      back.rotation.x=-.183
      weltAround(back,.72,.501,.024,.008,welt)
      // Soft dimples anchored at the tufted buttons.
      const a=back.geometry.attributes.position
      for(let k=0;k<a.count;k++){
        if(a.getZ(k)<.11)continue
        const u=a.getX(k),v=a.getY(k)
        const d=Math.hypot(Math.abs(u)-.3,v-.067)
        a.setZ(k,a.getZ(k)-.055*Math.exp(-80*d*d))
      }
      back.geometry.computeVertexNormals()
      for(const sign of [-1,1]){
        const v=new V(sign*.3,.067,.185).applyEuler(back.rotation).add(back.position)
        const button=cyl(v.x,v.y,v.z,.034,.019,welt)
        button.rotation.x=pi/2+back.rotation.x
      }
      for(const y of [.628,.813]){
        const pts=[]
        for(let j=0;j<32;j++){
          const a=j*pi/16
          const f=t=>Math.sign(t)*Math.pow(Math.abs(t),.17)
          pts.push([x+.721*f(Math.cos(a)),y,.174+.81*f(Math.sin(a))])
        }
        line(pts,.008,welt,true)
      }
    }
    for(const s of [-1,1]){
      box(s*(w/2+.201),.883,.067,.394,.755,1.827,body,.16,.018)
      const throwPillow=box(s*(w/2-.378),1.28,.036,.782,.792,.266,accent,.118,.092)
      throwPillow.rotation.set(-.27,-s*.48,-s*.25)
      weltAround(throwPillow,.421,.427,.003,.007,accent)
    }
    if(count>2)box(-w/2+.791,1.113,.333,.828,.413,.232,welt,.108,.062).rotation.set(-.32,.212,.124)
  }else{
    const glass=mat(0x12161c,.12,.38),wood=mat(0x896046),white=mat(0xf2efdf),steel=mat(0x8c8985,.24,.68)
    const glow=new T.MeshBasicMaterial({color:0xffe4aa})
    accent.roughness=.32
    const stone=accent.clone()
    const grain=surface(256,512,(x,y)=>{
      const knot=Math.hypot(x-119,(y-290)*.43)
      const grain=x+.85*Math.sin(y/42+x/19)+2.2*Math.cos(y/140)
        +Math.sin(y/25+x/59)*1.2+Math.exp(-knot/28)*Math.cos(knot/2)*3
      return 230+rand()*18+Math.cos(grain*.31)*5+Math.sin(grain*.093)*6
        -Math.pow(Math.abs(Math.cos(grain*.622)),12)*21
        -Math.pow(Math.abs(Math.cos(grain*.15)),20)*12
    })
    body.map=body.bumpMap=wood.map=grain;body.bumpScale=.00065
    body.roughness=.45
    stone.map=surface(512,256,(x,y)=>{
      const v=x+y*1.71+17*Math.sin(x/55+y/42)+7*Math.sin(y/12)+2*Math.sin(x/5+y/4)+rand()*3
      const split=Math.abs(Math.sin((v+13*Math.sin(y/26))/42))
      return 249-rand()*6-65*Math.pow(Math.abs(Math.sin(v/42)),280)
        -22*Math.pow(split,48)-7*Math.cos(v/28)
    })
    const splash=stone.clone()
    splash.map=surface(512,256,(x,y)=>{
      const d=Math.min(x,512-x)
      const v=x+y*1.71+17*Math.sin(x/55+y/42)+7*Math.sin(y/12)+2*Math.sin(x/5+y/4)+rand()*3
      return 237-rand()*7-57*Math.pow(Math.abs(Math.sin(v/42)),280)
        -54*Math.exp(-d/12)-71*Math.exp(-Math.abs(y-165)/8)-48*Math.exp((y-256)/13)
    })
    const face=(x,y,w,h,z,handleY)=>{
      box(x,y,z,w-.018,h-.018,.056,body,.008)
      if(handleY){
        for(const side of [-1,1])box(x+w*.237*side,handleY,z+.055,.027,.032,.056,trim,.006)
        box(x,handleY,z+.092,w*.57,.024,.027,trim,.008)
      }
    }
    function lower(x,z,w,n){
      box(x,.069,z,w-.117,.138,.717,black)
      box(x,.604,z,w,.96,.829,body)
      box(x,.604,z+.415,w-.015,.957,.006,black)
      for(let i=0;i<n;i++){
        const X=x-w/2+w/n*(i+.5)
        face(X,.786,w/n,.572,z+.441,1.007)
        face(X,.312,w/n,.378,z+.441,.435)
      }
      box(x,1.116,z,w+.052,.084,.982,stone,.012)
    }
    lower(.515,0,4.17,5)
    box(-2.1,1.481,0,1.04,2.706,.84,body)
    box(-2.1,.064,0,.918,.128,.732,black)
    face(-2.1,.517,1.04,.783,.448,.823)
    face(-2.1,2.274,1.04,1.117,.448,1.793)
    box(-2.1,1.307,.454,1.02,.791,.082,glass,.018)
    box(-2.1,1.226,.498,.831,.439,.008,black)
    box(-2.1,1.496,.559,.87,.036,.083,trim,.012)
    for(const x of [-2.416,-1.784])cyl(x,1.612,.52,.05,.049,steel).rotation.x=pi/2
    box(.515,1.991,-.392,4.17,1.689,.055,splash)
    const display=mat(0x090b0e,.15)
    box(-2.1,1.61,.501,.33,.094,.011,display)
    for(const [i,num] of ['bc','abdeg','abcdg','bcfg'].entries()){
      const x=-2.19+.056*i+(i>1?.013:0)
      for(const [key,u,v,h] of [['a',0,1,1],['b',1,.5,0],['c',1,-.5,0],['d',0,-1,1],['e',-1,-.5,0],['f',-1,.5,0],['g',0,0,1]]){
        if(num.includes(key))box(x+u*.013,1.611+v*.026,.509,h?.026:.003,h?.003:.025,.002,glow)
      }
    }
    for(const y of [1.601,1.62])box(-2.1,y,.509,.005,.005,.002,glow)
    for(let i=0;i<3;i++)box(-2.1,1.102+.117*i,.504,.745,.009,.003,glass)
    for(const x of [-2.416,-1.784])box(x,1.64,.547,.005,.023,.006,black)
    box(.515,2.46,-.132,4.17,.75,.508,body)
    for(let i=0;i<5;i++)face(-1.153+.834*i,2.46,.834,.75,.146)
    box(.515,2.08,.121,4.12,.017,.048,glow)
    box(.515,1.761,-.225,4.116,.053,.287,wood,.011)
    for(const [x,r,h,m] of [[-.987,.087,.202,white],[-.769,.086,.166,white],[-.55,.085,.121,white],[1.44,.115,.154,black],[1.728,.093,.239,black]]){
      cyl(x,1.785+h/2,-.214,r,h,m)
      cyl(x,1.788+h,-.214,r+.005,.024,wood)
    }
    box(-.843,1.171,.072,1.024,.029,.635,glass,.013)
    for(const x of [-1.077,-.60])for(const z of [-.072,.226]){
      mesh(new T.TorusGeometry(.116,.003,6,32),steel,x,1.188,z).rotation.x=pi/2
    }
    box(.765,1.164,.096,1.039,.028,.557,steel,.013)
    box(.765,1.18,.096,.976,.015,.501,black,.007)
    line([[.765,1.163,-.256],[.765,1.486,-.256],[.765,1.579,-.188],[.765,1.579,-.046],[.765,1.511,.007]],.024,trim)
    cyl(.765,1.198,-.256,.049,.088,trim)
    box(1.956,1.438,-.241,.43,.572,.053,wood,.024).rotation.set(-.204,0,-.105)
    function vase(x,z){
      const profile=[[0,0],[.105,0],[.159,.093],[.161,.19],[.084,.279],[.072,.38],[.058,.38],[.048,.25],[0,.19]]
      mesh(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),40),white,x,1.16,z)
    }
    vase(1.911,.112)
    const leafColors=[mat(0x506533),mat(0x344828),mat(0x88915c)]
    for(let i=0;i<6;i++){
      const a=i*2.4,dx=.207*Math.cos(a),dz=.116*Math.sin(a)
      const top=1.724+rand()*.19
      line([[1.911,1.49,.112],[1.911+dx*.23,1.604,.112+dz*.23],[1.911+dx,top,.112+dz]],.004,leafColors[1])
      for(let j=0;j<4;j++){
        const t=.32+.215*j
        const leaf=mesh(new T.SphereGeometry(1,9,6),leafColors[(j+i)%3],
          1.911+dx*t+.035*Math.cos(a+j*pi),1.61+(top-1.604)*t,.112+dz*t+.035*Math.sin(a+j*pi))
        leaf.scale.set(.033,.073,.006)
        leaf.rotation.set(.3,a+j*pi,-.8)
      }
    }
    if(style===1){
      const start=group.children.length
      lower(0,0,1.982,2)
      for(const o of group.children.slice(start)){
        o.rotation.y=-pi/2
        o.position.set(2.119-o.position.z,o.position.y,1.508+o.position.x)
      }
    }
    if(style===2){
      lower(.302,2.171,3.134,3)
      box(.302,1.132,2.324,3.286,.083,1.353,stone,.016)
      for(const x of [-1.296,1.9])box(x,.56,2.324,.086,1.12,1.353,stone,.01)
      const dish=[[0,0],[.148,0],[.239,.05],[.291,.139],[.273,.139],[.201,.057],[0,.021]]
      mesh(new T.LatheGeometry(dish.map(p=>new T.Vector2(...p)),40),white,-.278,1.175,2.211)
      const citrus=[mat(0xe6a43c),mat(0xe3c255),mat(0x8b993b)]
      for(let j=0;j<6;j++){
        const a=j*2*pi/5,r=j===5?0:.138
        mesh(new T.SphereGeometry(.082,14,10),citrus[j%3],-.278+Math.cos(a)*r,j===5?1.414:1.318,2.211+Math.sin(a)*r)
      }
      for(const x of [-.41,1.02]){
        for(const a of [-1,1])for(const b of [-1,1]){
          const leg=cyl(x+a*.222,.361,3.128+b*.2,.023,.74,trim)
          leg.rotation.x=b*-.135
          leg.rotation.z=a*.135
        }
        cyl(x,.781,3.128,.314,.125,wood)
        mesh(new T.TorusGeometry(.283,.012,6,40),trim,x,.259,3.128).rotation.x=pi/2
      }
    }
  }
  const center=new T.Box3().setFromObject(group).getCenter(new V())
  group.children.forEach(o=>o.position.sub(center))
  return group
}
