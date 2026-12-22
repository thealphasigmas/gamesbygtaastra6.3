import {lite as drawTour} from './tour.js'
import * as Ghats from './ghats.js'
import * as Roam from './roam.js'
import {drawTargets} from './stunts.js'
import * as Park from './park.js'
// Canvas 2D path for browsers where creating a WebGL2 context failed.
// Physics, road elevation samples, replay and input still come from the same simulation.
import {sprite} from './sprites.js'
const {max,min,abs,sin,cos,floor,PI}=Math
function rand(n){
  const x=sin(n*128.31+12.324)*43758.2
  return x-floor(x)
}
function poly(c,fill,...q){
  c.fillStyle=fill;c.beginPath();c.moveTo(q[0],q[1])
  for(let i=2;i<q.length;i+=2)c.lineTo(q[i],q[i+1])
  c.closePath();c.fill()
}
function line(c,stroke,w,x,y,a,b){
  c.strokeStyle=stroke;c.lineWidth=max(w,.5);c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()
}
function fade(c,t,b,...stops){
  const f=c.createLinearGradient(0,t,0,b)
  stops.forEach((s,i)=>f.addColorStop(i/(stops.length-1),s));return f
}
function canvas(w,h){const a=document.createElement('canvas');a.width=w;a.height=h;return a}
const banners=['COL DE ROCHE','RED MESA','ICE FALL','KONKAN GHAT','HIMALAYAN PASS','EMBER CANYON','TIMBER TRAIL','WILD RUN']
function thrown(o,clock,world){
  if(!o.broken||clock<=o.at)return o
  const t=min(5,clock-o.at),u=(1-Math.exp(-1.28*t))*.78
  const x=o.x+o.vx*u,z=o.z-o.vz*u
  const y=world.ground(x,-z)+max(0,t*(o.vy-4.905*t))+.42*abs(sin(t*7))*Math.exp(-t*1.4)
  return {...o,x,y,z,spin:PI*(1.5+floor(o.vy*.35))*min(1,u*1.3)}
}
function prop(c,p,x,y,k){
  const w=p.w*k,h=p.h*k,l=x-w*.5,b=y-h
  if(w<1||x+w<0||x-w>c.canvas.width||b>c.canvas.height||y<0)return
  if(p.spin){
    c.save();c.translate(x,y-w*.5);c.rotate(p.spin);c.translate(-x,-y+h*.5)
  }else poly(c,'#090b1180',l,y,x+w*.55,y,x+w*.7+h*.32,y+h*.04,l+h*.22,y+h*.036)
  if(p.type==='cone'){
    c.fillStyle='#202025';c.fillRect(l,y-h*.1,w,h*.1)
    poly(c,'#ff5817',l+w*.12,y-h*.1,x-w*.042,b,x+w*.042,b,x+w*.38,y-h*.1)
    poly(c,'#fff6db',x-w*.24,b+.52*h,x-w*.164,b+.331*h,x+w*.164,b+.331*h,x+w*.24,b+.52*h)
    poly(c,'#42241460',x,b,x+w*.042,b,x+w*.38,y-h*.1,x,y-h*.1)
  }else if(p.type==='crate'){
    c.fillStyle='#a87947';c.fillRect(l,b,w,h);c.strokeStyle='#edc895';c.lineWidth=w*.07;c.strokeRect(l,b,w,h)
    line(c,'#edc895',w*.07,l,b,l+w,y);line(c,'#edc895',w*.07,l+w,b,l,y)
  }else if(p.type==='tyres'){
    c.fillStyle='#202224';for(let j=0;j<4;j++)c.fillRect(l,b+j*h/4,w,h*.23)
    c.fillStyle='#ffc109';c.fillRect(l+w*.18,b,w*.09,h)
  }else if(p.type==='barrel'){
    const g=c.createLinearGradient(l,0,l+w,0)
    for(const [n,col] of [[0,'#8e2008'],[.29,'#ff9333'],[.63,'#ef4a0c'],[1,'#7b2012']])g.addColorStop(n,col)
    c.fillStyle=g;c.fillRect(l,b,w,h)
    for(let f of [.19,.6]){
      c.fillStyle='#f8ebda';c.fillRect(l,b+h*f,w,h*.129)
      c.fillStyle='#431d13';c.fillRect(l,b+h*(f+.161),w,h*.034)
    }
    c.fillStyle='#422421';c.beginPath();c.ellipse(x,b,w*.5,w*.094,0,0,2*PI);c.fill()
    c.fillRect(l-w*.05,y-h*.08,w*1.1,h*.08)
  }else{
    c.fillStyle=fade(c,b,y,'#dcdbcf','#706d6c','#414344')
    c.fillRect(l,b,w,h);c.fillStyle='#efeadc';c.fillRect(l,b,w,h*.08)
    c.save();c.beginPath();c.rect(l,b+h*.18,w,h*.54);c.clip()
    c.fillStyle='#1d2028';c.fillRect(l,b,w,h)
    for(let z=0;z<w+h;z+=h*.57) line(c,'#ffb825',h*.24,l+z,b,l+z-h*.62,y)
    c.restore()
  }
  if(p.spin)c.restore()
}
function damageCar(c,canvas,id,angle,span,dmg,spec){
  // Keep scratches inside the alpha mask of the current body. Window fracture
  // lines and local compression use the simulation's recorded impact points.
  const b=canvas.getContext('2d',{willReadFrequently:true}),w=canvas.width,h=canvas.height
  b.clearRect(0,0,w,h)
  sprite(b,id,angle,w/2,h,w)
  b.save();b.globalCompositeOperation='source-atop'
  const end=dmg.cursor??dmg.history.length
  let left=0,right=0
  for(let i=max(0,end-32);i<end;i++){
    const e=dmg.history[i]
    if(!e||e.k<.015)continue
    const u=min(.42,max(-.42,e.x/spec.width)),v=min(.95,e.y/spec.height)
    const x=w*(.5+u),y=h-w*(.16+v*.38)
    const r=w*min(.38,.04+Math.sqrt(e.k)*.29)
    left+=e.k*(.5-u);right+=e.k*(.5+u)
    const f=b.createRadialGradient(x,y,0,x,y,r)
    f.addColorStop(0,'#130e0edf');f.addColorStop(.56,'#361f16a1');f.addColorStop(1,'#26191100')
    b.fillStyle=f;b.fillRect(x-r,y-r,2*r,2*r)
    for(let j=0;j<8;j++){
      const k=j+i*11
      const a=x+r*(rand(k+2)-.5),l=y+r*(rand(k+4)-.5)
      const X=a+r*(rand(k+7)-.6),Y=l+r*(rand(k+8)-.5)
      line(b,'#0e0f10df',4,a,l,X,Y);line(b,'#c5ccd2b0',1.6,a,l-2,X,Y-2)
    }
  }
  if(dmg.body>.25){
    const x=w*(left>right?.38:.62),y=h-w*min(.66,spec.height/spec.width*.7)
    for(let i=0;i<12;i++){
      const a=i*.524,r=w*(.03+rand(i)*.1)
      const p=x+r*.43*sin(a+.33),q=y+r*.4*cos(a)
      line(b,'#ecf8ffbc',1.3,x,y,p,q)
      line(b,'#d5f1ffb5',1,p,q,x+r*sin(a),y+r*cos(a))
    }
  }
  b.restore()
  if(!angle)for(let i=2;i<4;i++)if(dmg.wheels[i]>=.97){
    b.clearRect(i===2?0:w*.799,h-w*.12,w*.201,w*.13)
  }
  const depth=min(.16,dmg.body*.15)
  const squeeze=x=>depth*(.23+.77*Math.exp(-(((x-(left>right?.25:.75))*4)**2)))
  const count=40
  for(let i=0;i<count;i++){
    const x=i/count,loss=squeeze(x)
    c.drawImage(canvas,x*w,0,w/count,h,span*(x-.5),-span*(1-loss),span/count+.55,span*(1-loss))
  }
}
// Project the live hinge poses onto the three offline body views. Camera
// positions match the sprite cameras. Draw the far panels before the body.
function panels(c,car,spec,angle,span,near){
  if(!car.open||!Object.values(car.open).some(f=>f>0))return
  const {a,b,d,rz,waist,width,crown,step,truck,hatch,pickup,roofWidth}=car.model
  const H=spec.height,R=spec.radius
  const az=[0,-.86,2.28][angle],distance=angle?1.88*spec.length:9
  const eye=angle?H*1.34+distance*.047:2.45,look=H*(angle?.56:.52)
  const p=Math.atan2(eye-look,distance),cs=cos(az),sn=sin(az)
  let lo=Infinity,hi=-Infinity,floorY=-Infinity
  function point(x,y,z){
    const depth=(x*sn+z*cs)
    const div=(distance-depth)*cos(p)+(eye-y)*sin(p)
    return [(x*cs-z*sn)/div,((eye-y)*cos(p)-(distance-depth)*sin(p))/div]
  }
  for(const s of [-1,1]){
    for(const z of [-d,-d*.91,-b,b,d*.91,d]){
      const [u]=point(s*width(z),z===b||z===-b?R:H*.49,z)
      lo=min(lo,u);hi=max(hi,u)
    }
    for(const z of [-b,b])floorY=max(floorY,point(s*a,0,z)[1])
  }
  const scale=span/(hi-lo),px=scale/distance
  const project=([x,y,z])=>{
    const [u,v]=point(x,y,z);return [(u-(lo+hi)*.5)*scale,(v-floorY)*scale]
  }
  const paint=spec.color,trim='#10161e',steel='#96a8b6'
  const glass=fade(c,-span*.45,-span*.1,'#7792a9ba','#152435d4','#0d1927ab')
  c.save();c.lineJoin='round'
  function shape(pts,fill,edge=trim,weight=.012){
    poly(c,fill,...pts.flat());c.lineWidth=max(.65,px*weight)
    c.strokeStyle=edge;c.stroke()
  }
  function bar(A,B,col=steel,r=.017){line(c,col,r*px,...A,...B)}
  function rotate(id){
    const h=car.hinges[id],o=h.pivot.position
    const f=car.open[id],v=h.angle*f*f*(3-2*f),C=cos(v),S=sin(v)
    return ([x,y,z])=>{
      x-=o.x;y-=o.y;z-=o.z
      return project(h.axis==='y'?[o.x+C*x+S*z,o.y+y,o.z-S*x+C*z]:
        [o.x+x,o.y+C*y-S*z,o.z+S*y+C*z])
    }
  }
  for(const door of car.sidePanels||[]){
    const {id,front,rear,bottom,top}=door
    const side=id.endsWith('l')?-1:1
    if(car.hinges[id]?.broken||!car.open[id]||near!==(angle===1?side===-1:angle===2?side===1:false))continue
    const x=side*width(0)*.973,Y=H*waist
    const A=[x,bottom,front],B=[x,bottom,min(rear,b-car.model.arch-.07)]
    const C=[x,Y,rear],D=[x,Y,front]
    const E=[side*a*roofWidth,top,min(rear,rz[2])],F=[side*a*roofWidth,top,max(front,rz[1])]
    const rot=rotate(id)
    if(near){
      shape([A,B,C,E,F,D].map(project),'#121820')
      bar(project(A),project(B),steel,.032)
      bar(project(D),project(C),'#495766',.042)
    }
    c.save();c.globalAlpha=min(1,car.open[id]*5)
    const outer=angle&&door.angle>0
    const lining=fade(c,rot(C)[1],rot(B)[1],'#414952','#171b23','#2b343e','#12181e')
    shape([A,B,C,D].map(rot),outer?paint:lining,paint,.038)
    const mid=(u,v)=>rot([x,bottom+(Y-bottom)*v,front+(rear-front)*u])
    if(!outer){
      shape([mid(.11,.32),mid(.81,.32),mid(.89,.77),mid(.11,.77)],'#131920')
      bar(mid(.17,.76),mid(.84,.76),steel,.022)
      bar(mid(.22,.56),mid(.76,.56),'#56616e',.055)
      bar(mid(.17,.2),mid(.68,.2),'#0a0d10',.033)
    }else{
      bar(mid(.02,.77),mid(.98,.77),'#ffffff56',.024)
      bar(mid(.01,.16),mid(.94,.16),'#10131c7d',.042)
    }
    bar(mid(.67,.83),mid(.84,.83),'#edf0f4',.033)
    if(!car.model.open)shape([D,C,E,F].map(rot),glass,trim,.044)
    bar(rot(D),rot(C),steel,.026)
    c.restore()
  }
  for(const id of ['hood','boot']){
    const hood=id==='hood',isNear=hood?angle===2:angle!==2
    if(car.hinges[id]?.broken||!car.open[id]||near!==isNear)continue
    const rot=rotate(id),h=car.hinges[id]
    const lift=car.hinges.boot.pivot.userData.lift
    const edge=hood?-d+.129:d,cap=hood?rz[0]-.088:lift?rz[2]+.012:pickup?d-.133:rz[3]+.085
    const w=hood?width(edge)*.554:a*(lift?.713:pickup?.69:.625)
    const inner=hood?width(cap)*.702:w
    const y=crown(0,edge),L=lift&&!hood?H-.032:crown(0,cap)
    const sill=pickup?H*.397:lift?step+.245:max(step+.202,H*.39)
    const A=[-inner,L,cap],B=[inner,L,cap],C=[w,y,edge],D=[-w,y,edge]
    const E=[w,sill,d],F=[-w,sill,d]
    c.save();c.globalAlpha=min(1,car.open[id]*6)
    if(near){
      shape((hood?[A,B,C,D]:[A,B,C,E,F,D]).map(project),'#090e14')
      if(hood){
        const bay=(u,v)=>project([u*w,y+(L-y)*v-.018,edge+(cap-edge)*v])
        const block=(l,r,top,bottom,col)=>shape([bay(l,top),bay(r,top),bay(r,bottom),bay(l,bottom)],col)
        block(-.88,.88,.05,.91,'#111619')
        block(-.41,.38,.17,.78,'#47505b')
        block(.49,.83,.43,.81,'#313742')
        block(.47,.62,.39,.48,'#b82d1b')
        for(let k=-2;k<=2;k++)bar(bay(k*.099,.21),bay(k*.099,.69),'#9da9b6',.019)
        for(let k of [-1,1]){
          bar(bay(k*.32,.32),bay(k*.71,.25),'#68747a',.042)
          bar(bay(k*.71,.25),bay(k*.71,.58),'#383d44',.045)
        }
        bar(bay(-.94,.05),bay(.94,.05),'#b2c0ca',.018)
      }else{
        bar(project(F),project(E),steel,.038)
        bar(project(D),project(C),'#29343f',.058)
        for(let i=1;i<5;i++)bar(project([-w*.95,sill+(y-sill)*i*.15,d]),project([w*.95,sill+(y-sill)*i*.15,d]),'#2b3541',.012)
        bar(project([-.13,sill+.045,d]),project([.13,sill+.045,d]),'#656f77',.037)
      }
    }
    shape([A,B,C,D].map(rot),hood||!lift?near?'#1c2630':paint:glass,paint,.045)
    bar(rot(A),rot(B),steel,.018)
    if(!hood){
      shape([D,C,E,F].map(rot),near?trim:paint,paint,.045)
      bar(rot([-w*.34,y-.116,d]),rot([w*.34,y-.116,d]),steel,.036)
      if(h.axis==='y')bar(rot(F),rot(D),'#6a7683',.043)
    }else{
      bar(rot(A),rot(C),'#52616f',.039)
      bar(rot(B),rot(D),'#52616f',.039)
    }
    c.restore()
  }
  c.restore()
}
function palmCard(){
  const a=canvas(280,320),c=a.getContext('2d',{willReadFrequently:true})
  for(let i=0;i<50;i++){
    const y=i*5,x=139+sin(i*.077)*24
    line(c,i%3?'#604338':'#845c3f',8+i*.08,x,y+69,x+cos(i*.077)*1.91,y+75)
  }
  for(let i=0;i<12;i++){
    const dir=i%2?1:-1,len=40+rand(i)*88,drop=26+rand(i+4)*145
    const col=['#0b371c','#245727','#416b21','#143f21'][i%4]
    for(let j=0;j<47;j++){
      const f=j/47,x=139+dir*len*f,y=73-173*f+drop*f*f+119*f*f
      line(c,col,3,x,y,x+dir*11,y+3+(16+rand(i*47+j)*15)*sin(f*PI))
    }
  }
  return a
}
function forestCard(){
  const a=canvas(160,320),c=a.getContext('2d',{willReadFrequently:true})
  line(c,'#332722',6,80,14,80,320)
  for(let i=230;i>=0;i--){
    const x=i/230,y=6+x*248,h=(2+x*75)*(.2+.8*rand(i)),s=i%2?1:-1
    const g=['#0b2420','#284e34','#0e352a','#4a6238','#1d4631'][i%5]
    poly(c,g,80,y,80+s*h,y+h*.55,80,y+18)
    for(let k=0;k<19;k++){
      const m=k/19
      line(c,g,2,80+s*h*m,y+h*.55*m,80+s*(h*m+4),y+h*.55*m+4+rand(k*i)*(10+8*x))
    }
  }
  return a
}
function noise(){
  const a=canvas(350,350),c=a.getContext('2d',{willReadFrequently:true}),data=c.createImageData(350,350)
  for(let i=0;i<data.data.length;i+=4){
    const v=rand(i)>.5?255:0
    data.data[i]=data.data[i+1]=data.data[i+2]=v;data.data[i+3]=rand(100+i)*35
  }
  c.putImageData(data,0,0);return a
}
function landscape(width,height,cfg,pine){
  const {time,weather,map}=cfg,desert=map===1||map===5,ice=map===2||map===4,night=time==='Night',sunset=time==='Sunset'
  const out=canvas(width,height),c=out.getContext('2d',{willReadFrequently:true})
  const sky=night?['#060f22','#122248','#555477']:sunset?['#464762','#ff8764','#ffe4b3']:weather==='Clear'?['#326497','#80bcec','#fff7d8']:['#384657','#7e96a2','#d4dbe4']
  c.fillStyle=fade(c,0,.47*height,...sky);c.fillRect(0,0,width,height)
  const sunX=width*.76,sunY=height*(sunset?.248:.13)
  let glow=c.createRadialGradient(sunX,sunY,2,sunX,sunY,height*.37)
  glow.addColorStop(0,night?'#cde3ffbe':'#fff5dfde');glow.addColorStop(1,'#fff4ba00')
  c.fillStyle=glow;c.fillRect(0,0,width,height)
  c.fillStyle=night?'#daf1ff':'#ffffef'
  c.beginPath();c.arc(sunX,sunY,height*(sunset?.041:.021),0,2*PI);c.fill()
  if(night){
    for(let i=0;i<146;i++)c.fillRect(rand(2*i)*width,rand(2*i+1)*height*.3,1.1,1.1)
  }else for(let i=0;i<42;i++){
    c.fillStyle='rgba(255,245,232,0.1)'
    let x=rand(i)*width,y=(.03+rand(30+i)*.25)*height
    for(let k=0;k<11;k++){
      c.beginPath();c.ellipse(x+rand(k*i)*width*.11,y+rand(k-i)*height*.021,width*rand(i+k)*.038,height*.008,0,0,2*PI);c.fill()
    }
  }
  for(let l=0;l<4;l++){
    const base=map===3?['#659d7a','#42865c','#336338','#1e4b2a']:map===6?['#8f9986','#66705e','#475a41','#283f29']:desert?['#a97462','#9f6250','#8a4b37','#6d3e34']:ice?['#b8ccda','#7f9ebc','#50779e','#385a79']:['#7394b4','#486686','#275567','#1a383a']
    let points=[]
    const peak=x=> {
      const p=x*4.8+l*66+map*14
      let z=.025
      for(let n=1;n<150;n*=2){
        const t=p*n,i=floor(t),u=t-i
        z+=((1-u)*rand(i+12*n)+u*rand(i+1+12*n))*.187/(n**.81)
      }
      return z*(1-.14*l)*(.67+abs(x-.5))
    }
    let by=(.415+.047*l)*height
    for(let i=0;i<=212;i++){
      const x=i/212,h=peak(x)*height
      points.push([x*width,by-h])
    }
    c.fillStyle=base[l];c.beginPath();c.moveTo(0,height)
    for(const [x,y] of points)c.lineTo(x,y)
    c.lineTo(width,height);c.fill()
    for(let i=1;i<points.length;i++){
      const [x,y]=points[i],[a,b]=points[i-1],depth=by-y
      const r=x+depth*(.31+sin(x/width*23+l)*.21)
      poly(c,y>b?'#fef6e411':'#0a18320f',x,y,a,b,r-width/212,by,r,by)
      const shade=desert?'#f4b5779f':y>b?'#ffffffcc':'#bfcddd99'
      if(ice&&l<=2){
        const d=max(0,depth-(ice?.076:.152)*height+rand(i)*height*.041)
        if(d>0)poly(c,shade,x,y,a,b,a-2+d*.21,b+d*.65,x+d*.24,y+d*.84)
      }
    }
    c.fillStyle=fade(c,by-height*.21,by,'#ebeafa00',night?'#14295836':'#bed2e452')
    c.fillRect(0,by-height*.21,width,height*.21)
  }
  c.fillStyle=fade(c,.485*height,height,ice?'#adaec5':desert?'#7f5846':'#546052',ice?'#fffaff':desert?'#83523a':'#262d24');c.fillRect(0,height*.485,width,height)
  for(let i=0;i<200&&!desert;i++){
    const h=height*(.028+.088*rand(i)),x=rand(i+41)*width
    c.drawImage(pine,x,.513*height-h-(x/width-.5)**2*height*.22,h*.5,h)
  }
  if(night||sunset){
    c.fillStyle=night?'#02112ba3':'#cd552d32';c.fillRect(0,.24*height,width,height)
  }
  return out
}
export class Fallback{
  constructor(canvas){
    this.domElement=canvas;this.c=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
    this.r=1;this.pine=forestCard();this.grain=this.c.createPattern(noise(),'repeat')
    this.bodyMask=document.createElement('canvas');this.bodyMask.width=this.bodyMask.height=600
    this.palm=palmCard()
  }
  setPixelRatio(r){this.r=r}
  setSize(w,h){
    this.domElement.width=Math.round(w*this.r);this.domElement.height=Math.round(h*this.r)
    this.key=''
  }
  state(car,sim,world,cfg,spec,showroom,view=0,dmg=null,clock=0,damageTime=dmg?.time||0){
    Object.assign(this,{car,sim,world,cfg,spec,showroom,view,dmg,clock,damageTime})
  }
  render(scene,camera){
    if(!this.sim)return
    const {c,sim:p,world,spec,view,showroom,car,dmg}=this
    const cfg=world.park||world.lab?{...this.cfg,map:0}:this.cfg
    const W=c.canvas.width,H=c.canvas.height,small=W<H*.95,now=performance.now()/1000
    const s=-p.position.z
    const biome=z=>world.sector?.(max(0,min(z,world.length)))?.index??cfg.map
    const current=biome(s),key=cfg.time+cfg.weather+current
    if(this.key!==key){
      this.oldBg=this.bg;this.changed=now
      this.bg=landscape(W,H,{...cfg,map:current},this.pine);this.key=key
    }
    c.drawImage(this.bg,0,0)
    if(this.oldBg&&now-this.changed<.8){
      c.globalAlpha=1-(now-this.changed)/.8;c.drawImage(this.oldBg,0,0,W,H);c.globalAlpha=1
    }else this.oldBg=null
    const foreground=[]
    let px=W/2,py=H*.80,span=min(H*.31,W*.4),angle=0,tilt=0
    
    if(showroom){
      angle=+showroom===2?2:1
      px=W*(small?.5:.694);py=H*(small?(car.inspect?.37:.655):.706)
      span=min(W*(small?.88:.533),H*1.05)
      if(car.open){const n=max(0,...Object.values(car.open));span*=1-.15*n;px-=small?0:W*.032*n}
      const yy=H*.423,d=angle===2?.11:-.11
      const road=fade(c,yy,H,'#767982','#454854','#232630')
      poly(c,road,0,yy+W*d*.5,W,yy-W*d*.5,W,H,0,H)
      poly(c,this.grain,0,yy+W*d*.5,W,yy-W*d*.5,W,H,0,H)
      for(let i=0;i<12;i++){
        let x=i*W/11,y=yy+d*(W/2-x)
        line(c,'#272e34',W*.008,x,y,x,y-H*.091)
      }
      for(let k of [-.088,-.061,-.054])line(c,k===-.061?'#3c4348':'#c9d1d5',H*.015,0,yy+d*W*.5+H*k,W,yy-d*W*.5+H*k)
      for(let k of [.245,.273])line(c,'#fcb033',H*.018,0,yy+d*W*1.36+H*k,W,yy-d*W*.74+H*k)
      line(c,'#e3dfcb',H*.011,0,yy+d*W*.50+H*.016,W,yy-d*W*.50+H*.016)
    }else if(world.pass){
      ;({px,py,span,angle,tilt}=Ghats.lite(c,world,p,W,H,spec,view))
    }else if(world.roam){
      ;({px,py,span,angle,tilt}=Roam.drawLite(c,world,p,W,H,spec,view))
    }else{
      const reverse=view===10?-1:1
      const lens=min(H*1.07,W*.92)/Math.tan(camera.fov*PI/360)*.61
      const dist=[7.4,5.3,12,2,2,2,2,11,18,12,8,9][view]||8
      const rise=view===8?10:view===2?4:view===5?.8:view===1?1.98:2.66
      const look=cfg.map===7?20:5
      const slope=cfg.map===2&&s>705?(s>710?0:.24):(world.smoothHeight(s+look)-world.smoothHeight(s-look))/(look*2)
      const horizon=H*(view===8?.19:.429)
      const delta=p.position.x-world.center(s),offset=max(-world.width*.45,min(world.width*.45,delta*.36))
      const cx=p.position.x-offset
      const jump=max(0,p.position.y-world.height(s))
      span=spec.width*lens/dist;px=W*(car.reporting&&!small?.71:.5)+offset*lens/dist;py=horizon+rise*lens/dist
      if(view>=3&&view<=6){span=0;px=W*.5}
      if(view===10)span=0
      if(view===7||view===11||world.lab?.test==="Side")angle=1
      if(angle)span*=1.9
      px=max(span*.38,min(W-span*.38,px))
      tilt=-Math.atan2(2*(p.quaternion.w*p.quaternion.z+p.quaternion.x*p.quaternion.y),1-2*(p.quaternion.z**2+p.quaternion.x**2))
      const projection=z=>{
        const u=(z-s)*reverse,scale=lens/max(.5,dist+u)
        let y=horizon+(rise+min(jump,60)+world.height(s)+slope*u*reverse-world.height(z))*scale
        return {x:W*(car.reporting&&!small?.71:.5)+(world.center(z)-cx)*scale,y,scale,w:world.width*.5*scale}
      }
      let prev
      const props=(world.props||[]).map(o=>thrown(o,this.clock,world)).concat((world.actors||[]).filter(o=>!o.broken))
        .filter(o=>(-o.z-s)*reverse>=.5-dist&&(-o.z-s)*reverse<359)
        .sort((a,b)=>(b.z-a.z)*reverse)
      const events=world.course?world.events.filter(e=>e.s>=s-25&&e.s<s+470&&e.kind!=="corner"):world.events||[]
      for(let j=180;j>=-10;j-=j>70?4:j>40?2:1){
        const z=(reverse===1?floor(s/2)+j:Math.ceil(s/2)-j)*2
        if((z-s)*reverse+dist<.5)break
        if(cfg.map===2&&(s>710&&z<=710||s<=710&&z>710)){prev=null;continue}
        const pnt=projection(z),{x,y,w,scale}=pnt
        const id=biome(z),desert=id===1||id===5,ice=id===2||id===4
        const stripe=ice?'#119dd4':desert?'#e69614':'#e43a1d'
        const accent=id===3?'#448337':id===6?'#54452d':desert?'#bb9a75':ice?'#e3f2fe':'#6a7446'
        if(prev){
          const {x:a,y:b,w:f}=prev
          if(min(b,y)<H&&max(y,b)>0){
            c.fillStyle=world.lab?'#80888e':world.park?'#606972':accent;c.fillRect(0,min(y,b)-.5,W,abs(b-y)+1)
            const strip=(l,r,col)=>poly(c,col,a+l*f,b-.5,a+r*f,b-.5,x+r*w,y+.6,x+l*w,y+.6)
            strip(-1,1,id===6?'#966640':id===4?'#87939f':id===5?'#765144':desert?'#948a7c':cfg.weather==='Rain'?'#303746':'#454950')
            let board=''
            for(const e of events){
              const u=z-e.s
              if(u>=-100&&u< -98&&e.s>100)board=e.name.toUpperCase()+'    100 M'
              if(e.kind==='jump'&&u>=-55&&u<0){
                strip(-.91,.91,'#242e38')
                if(u>=-3)strip(-.91,.91,'#f9cd26')
                else if(z%8===0){
                  const tip=projection(z+3)
                  for(let side of [-1,1])line(c,'#55efd2',.37*scale,x+side*w*.36,y,tip.x,tip.y)
                }
              }
              if(e.kind==='bump'&&u>=0&&u<26&&u%11<4){
                strip(-.91,.91,'#201f23')
                for(let col=-.9;col<.9;col+=.24)strip(col,col+.12,'#f8b926')
              }
            }
            if(j<22){
              strip(-1,1,this.grain)
              if(!desert)for(let side of [-1,1]){strip(side*.193,side*.274,'#00000017');strip(side*.651,side*.742,'#0000001a')}
            }
            const even=z%4===0
            for(let side of [-1,1]){
              strip(.91*side,.93*side,'#f7f4ea')
              strip(.95*side,1*side,even?stripe:'#fff')
              if(z%12<5)strip(.449*side,.469*side,'#fff')
              if(!desert)strip(.011*side,.022*side,'#ffbf32')
              if(world.lab||world.park){
                if(j>0&&z%20===0){
                 const sx=x+side*w*1.65
                 line(c,'#394958',.2*scale,sx,y,sx,y-6*scale)
                 line(c,'#a9bac7',.65*scale,sx-scale,y-6*scale,sx+scale,y-6*scale)
                }
                if(world.lab&&z%10===0)strip(side*.59,side*.86,'#fce595')
                continue
              }
              if(j>0&&rand(side*z)>.67){
                const h=scale*(4+13*rand(z)),tx=x+side*w*(1.35+rand(z*2))
                if(desert){
                  poly(c,'#9c6548',tx-.3*h,y,tx-.14*h,y-.36*h,tx+.15*h,y-.4*h,tx+.4*h,y)
                  poly(c,'#6b4138',tx-.3*h,y,tx-.14*h,y-.36*h,tx+.05*h,y-.18*h,tx+.12*h,y)
                  poly(c,'#db9870',tx-.14*h,y-.36*h,tx+.15*h,y-.4*h,tx+.21*h,y-.306*h,tx+.05*h,y-.18*h)
                }
                else if(id===3)c.drawImage(this.palm,tx-h*.4,y-h,h*.8,h)
                else c.drawImage(this.pine,tx-h*.23,y-h,h*.46,h)
              }
              if(!ice&&!desert&&z>85&&((side===1&&z%310<42)||(side===-1&&z%460<47)))continue
              const xt=x+side*w,at=a+side*f
              if(even)line(c,'#292f34',scale*.15,xt,y,xt,y-scale*.91)
              line(c,'#c2cbd0',scale*.31,xt,y-scale*.7,at,b-prev.scale*.7)
              line(c,'#606873',scale*.08,xt,y-scale*.61,at,b-prev.scale*.61)
            }
            if(world.stairs){
             if(z>=130&&z<=1462)line(c,'#564e47',scale*.055,x-w,y,x+w,y)
             for(const r of world.bypasses||[])if(z>=r.start&&z<=r.end){
              const l=r.side*2.6,rgt=r.side*10.8
              poly(c,r.tint,a+l*prev.scale,b-.4,a+rgt*prev.scale,b-.4,x+rgt*scale,y+.6,x+l*scale,y+.6)
              line(c,'#f8d085',scale*.16,a+l*prev.scale,b,x+l*scale,y)
              if(z%12===0)line(c,'#fff8c8',scale*.38,x+l*scale,y,x+rgt*scale,y)
             }
            }
            if(!world.lab&&j>0&&(z===48||z===world.length||cfg.map===2&&z===650||board)){
              c.fillStyle='#161d24';c.fillRect(x-w,y-7.2*scale,2*w,1.84*scale)
              c.fillStyle=stripe
              for(let sign of [-1,1])c.fillRect(x+sign*w-.22*scale,y-7.2*scale,.44*scale,7.2*scale)
              c.fillStyle='#fff';c.textAlign='center';c.font='italic 900 '+(scale*1.24)+'px sans-serif'
              c.fillText(board||(z===48?(world.park?world.name:world.lab?'IMPACT LAB':world.course?.name||banners[cfg.map]):z===650?'TAKE OFF':'FINISH'),x,y-5.86*scale,w*1.87)
            }
          }
        }
        if(world.rescue)world.rescue.lite(c,z,prev,pnt,projection,reverse)
        while(props.length&&(-props.at(-1).z-z)*reverse>=0){
          const o=props.pop(),q=projection(-o.z)
          const X=q.x+(o.x-world.center(-o.z))*q.scale,Y=q.y-(o.y-world.height(-o.z))*q.scale
          if(o.color)drawTour(c,o,X,Y,q.scale);else if((-o.z-s)*reverse<-.7)foreground.push([o,X,Y,q.scale])
          else prop(c,o,X,Y,q.scale)
        }
        if(world.lab?.wall&&(cfg.target-z)*reverse>=0&&(cfg.target-z)*reverse<2){
          const pt=projection(cfg.target),k=pt.scale
          const width=world.lab.wall.w
          const l=pt.x+(world.lab.wall.x-width*.5)*k,t=pt.y-world.lab.wall.h*k,bw=width*k
          c.save()
          c.fillStyle=fade(c,t,pt.y,'#adaba2','#6c6f71','#535862')
          c.fillRect(l,t,bw,k*3.2)
          c.fillStyle='#151719';c.fillRect(l,t+.5*k,bw,2*k)
          c.beginPath();c.rect(l,t+.5*k,bw,2*k);c.clip()
          for(let i=-2;i<width+2;i+=.6)line(c,'#ffb31c',.28*k,l+i*k,t,l+(i-1.42)*k,t+3*k)
          c.fillStyle='#191e24';c.fillRect(l,t+.97*k,bw,1.1*k)
          c.fillStyle='white';c.font='bold '+(.77*k)+'px sans-serif';c.textAlign='center'
          const count=Math.max(1,Math.round(width/6))
          for(let i=0;i<count;i++)c.fillText('IMPACT',l+bw*(i+.5)/count,t+1.78*k,bw/count*.9)
          c.restore()
        }
        prev=pnt
      }
      if(world.targets)drawTargets(c,world,projection,s)
      for(const r of world.ramps||[]){
        if((r.s-s)*reverse < -dist-r.len || (r.s-s)*reverse>345)continue
        const pt=(u,q,base=false)=>{
          const a=projection(r.s-r.len+u)
          return [a.x+a.scale*(r.x+q),a.y-a.scale*(base?0:r.rise(u,q))]
        }
        const b=r.b
        for(let j=0;j<r.len;j++){
          const u=reverse===1?r.len-1-j:j
          if((r.s-r.len+u-s)*reverse+dist<1.1)continue
          for(const k of [-b,b])poly(c,'#9c4313',...pt(u,k,true),...pt(u+1,k,true),...pt(u+1,k),...pt(u,k))
          poly(c,u%2?'#324459':'#243145',...pt(u,-b),...pt(u,b),...pt(u+1,b),...pt(u+1,-b))
          for(const k of [-b,b]){
            line(c,u%4<2?'#ffc545':'#151923',max(1,projection(r.s-r.len+u).scale*.16),...pt(u,k),...pt(u+1,k))
            if(u%5===1&&u+3<r.len)poly(c,r.roll?'#ff7621':'#38ffdf',...pt(u,k*.78),...pt(u+1,k*.78),...pt(u+3,0),...pt(u+2,0))
          }
        }
      }
      if(world.park){Park.drawLite?.(c,world,projection,p,W,H,cfg.car);if(p.loop)span=0}
      const ghost=world.ghost
      if(ghost&&-ghost.z>s+1&&-ghost.z<s+190){
       const g=projection(-ghost.z)
       c.save();c.globalAlpha=.34;sprite(c,cfg.car,0,g.x+(ghost.x-world.center(-ghost.z))*g.scale,g.y-(ghost.y-world.height(-ghost.z))*g.scale,spec.width*g.scale);c.restore()
      }
      for(const h of Object.values(car.hinges))if(h.broken&&h.pivot.visible){
       const off=h.pivot.position.clone().applyQuaternion(p.quaternion).add(p.position)
       if((-off.z-s)*reverse<1-dist)continue
       const q=projection(-off.z)
       c.save();c.translate(q.x+(off.x-world.center(-off.z))*q.scale,q.y-(off.y-world.height(-off.z))*q.scale);c.rotate(h.pivot.rotation.z)
       c.fillStyle=spec.color;c.fillRect(-q.scale*.46,-q.scale*.5,q.scale*.92,q.scale*.92);c.fillStyle='#1d2e3e';c.fillRect(-q.scale*.4,-q.scale*.45,q.scale*.8,q.scale*.4);c.restore()
      }
      if(!p.grounded&&span>0){
        const y=py+jump*lens/dist
        c.fillStyle='rgba(10,13,17,'+(.43/(1+jump*.3))+')'
        c.beginPath();c.ellipse(px,y,span*.55,span*.13,0,0,2*PI);c.fill()
      }
      // Project shards directly from the same ballistic data as the 3D view.
      for(const piece of dmg?.fragments||[]){
        const t=this.damageTime-piece.t
        if(t<0||t>piece.life)continue
        const z=-piece.p.z-t*piece.v.z
        if((z-s)*reverse+dist<.5)continue
        const pt=projection(z),k=pt.scale
        const x=pt.x+(piece.p.x+t*piece.v.x-world.center(z))*k
        const y=pt.y-(piece.p.y+t*(piece.v.y-.5*t*piece.g)-world.height(z))*k
        const r=piece.size*k
        if(y<pt.y)poly(c,'#'+piece.color.getHexString(),x,y,x+r*cos(t*17),y-r,x-r,y+r*sin(t*10))
      }
    }
    if(span>0){
      c.save();c.translate(px,py)
      const f=c.createRadialGradient(0,0,.1,0,0,span*.58);f.addColorStop(0,'#080808d6');f.addColorStop(.58,'#08080892');f.addColorStop(1,'#00000000')
      c.save();if(angle){c.translate(-.012*span,-.096*span);c.rotate(angle===1?.208:-.208)}c.scale(1,angle?.159:.3)
      if(p.grounded||showroom){c.fillStyle=f;c.fillRect(-span,-span,span*2,span*2)}
      c.restore()
      c.translate(0,-span*.2);c.rotate(tilt);c.translate(0,span*.2)
      panels(c,car,spec,angle,span,false)
      if(!showroom&&dmg?.body>.015&&dmg.history?.length)damageCar(c,this.bodyMask,cfg.car,angle,span,dmg,spec)
      else sprite(c,cfg.car,angle,0,0,span)
      panels(c,car,spec,angle,span,true)
      if((p.stopping||car.indicators?.emissiveIntensity>1)&&!angle)for(let i of [-1,1]){
        const g=c.createRadialGradient(i*.37*span,-span*.55,1,i*.37*span,-span*.55,span*.15)
        g.addColorStop(0,car.indicators?.emissiveIntensity>1?'#ffaa06ff':'#ff1308dc');g.addColorStop(1,'#f0100000')
        c.fillStyle=g;c.fillRect(-span,-span,span*2,span)
      }
      if(dmg?.engine>.18&&!showroom)for(let i=0;i<10;i++){
        const q=(i*.13+now*.8)%1
        c.fillStyle='rgba(44,42,43,'+(.21*(1-q))+')';c.beginPath();c.arc(span*(.19+.12*sin(i)),span*(-.3-q),span*.2*q,0,PI*2);c.fill()
      }
      c.restore()
    }
    for(const args of foreground)prop(c,...args)
    if(cfg.time!=='Day'||cfg.weather!=='Clear'){
      c.fillStyle=cfg.time==='Night'?'#0717337f':cfg.weather==='Fog'?'#eef0f372':cfg.time==='Sunset'?'#ec733227':'#0f1a2445';c.fillRect(0,0,W,H)
    }
    if(cfg.weather==='Snow'||cfg.weather==='Rain'){
      const snow=cfg.weather==='Snow'
      for(let i=0;i<240;i++){
        const x=((rand(i)+now*.021)%1)*W,y=((rand(i+700)+now*(snow?.17:1.32))%1)*H
        line(c,'#f8faffa0',snow?2:1,x,y,x+(snow?1:-3),y+(snow?2:17))
      }
    }
  }
}
