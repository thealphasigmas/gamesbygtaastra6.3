// Local panel crush + rigid breakaway pieces. Contacts and impulses are supplied by
// the chassis solver. Cosmetic fragments do not feed impulses back to the car.
import * as T from 'three';

const V = T.Vector3;
const sat = v => Math.max(0,Math.min(1,v));
const sq = x => x*x;
const rand = n => (2*Math.random()-1)*n;
const EPS=1e-6;
const freshZones=()=>({front:0,rear:0,left:0,right:0,roof:0,glass:0});


// A material-local rest position lets the abrasion move with the crumpled
// bodywork. Only the shell receives this shader, keeping detached trim cheap.
function wearShader(shader){
  shader.vertexShader='attribute vec3 intact; varying vec4 scar;\n'+shader.vertexShader.replace(
    '#include <begin_vertex>','#include <begin_vertex>\nscar=vec4(intact, distance(position,intact));');
  shader.fragmentShader='varying vec4 scar;\n'+shader.fragmentShader.replace(
    '#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    if(scar.w>0.008) {
      vec3 p=scar.xyz;
      float grain=fract(52.982*fract(dot(p,vec3(56.141,171.639,33.129))));
      float u=p.y*134.0+5.0*p.z+5.0*p.x+sin(p.x*14.0+p.z*6.0)*0.54;
      float streak=fract(31.87*fract(floor(u)*0.75839));
      float wear=smoothstep(0.01,0.38,scar.w);
      float steel=wear*smoothstep(0.81,1.0,streak*0.7+grain*0.34);
      float groove=wear*smoothstep(0.67,0.97,streak*.64+grain*.38);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.019,.018,.017),groove*.84);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.46,.43,.396),steel);
      roughnessFactor=mix(roughnessFactor,.81,wear*(.36+groove*.64));
    }`);
}

// Transparent engine plumes with a soft, uneven falloff. No network resources.
function plume(){
  const pixels=new Uint8Array(64*64*4);
  for(let j=0;j<64;j++)for(let i=0;i<64;i++){
    let x=i/31.5-1, y=j/31.5-1;
    const f=sat(1-x*x-y*y+.09*Math.sin(9*x)*Math.cos(11*y));
    pixels.set([255,255,255,Math.round(255*f*f*(.78+rand(.15)))],4*(j*64+i));
  }
  const t=new T.DataTexture(pixels,64,64);
  t.magFilter=t.minFilter=T.LinearFilter; t.needsUpdate=true;
  return t;
}

export class Damage {
  constructor(scene,car,spec,world) {
    this.scene=scene; this.car=car; this.spec=spec; this.world=world;
    this.gravity=9.81;
    this.panels=[];
    this.history=[]; this.pieces=[]; this.fragments=[];
    this.wheels=[0,0,0,0];
    this.puffs=[]; this.plumeMap=plume();
    this.midEngine=car.rearPower??(car.model.sport||/Nano|Buggy/i.test(spec.name));
    this.shards=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshStandardMaterial({
      roughness:.25, metalness:.6
    }),96);
    this.shards.frustumCulled=false;this.shards.count=0;
    this.shards.instanceMatrix.setUsage(T.DynamicDrawUsage);
    this.shards.name='Safety glass and bodywork fragments';
    scene.add(this.shards);
    this.tmp=new T.Object3D();
    this.black=new T.Color(0x19232a);
    this.ice=new T.Color(0x8ec8d9);
    this.paint=car.root.children.find(o=>o.material?.name==='Paint')?.material.color.clone()||new T.Color(spec.color);
    const excluded=new Set([...car.parts,...car.wheels,car.steeringWheel]);
    // Save pristine shell only once. Detached groups stay rigid.
    car.root.updateMatrixWorld(true);
    // Include the bay trays, door cards and bracing behind the outer skin.
    // Otherwise an offset crush exposes an undamaged rectangular engine
    // or the rigid inner door liner through the collapsed sheet metal.
    this.coated=[];
    const shell=car.root.children.slice();
    const toBody=car.root.matrixWorld.clone().invert();
    car.root.traverse(o=>{
      if(o.isMesh&&(o.userData.shell||o.parent.name==='Vehicle compartments'||car.hinges?.[o.parent.name]?.pivot===o.parent))shell.push(o);
    });
    for (const obj of shell){
      if(excluded.has(obj) || !obj.isMesh || obj.isInstancedMesh)continue;
      const g=obj.geometry;
      if(!g?.attributes?.position)continue;
      const m=obj.userData.shell?new T.Matrix4():toBody.clone().multiply(obj.matrixWorld),inv=m.clone().invert();
      const hinge=car.hinges?.[obj.parent.name]?.pivot===obj.parent?obj.parent.name:null;
      // Apertures share the same rest coordinates as the body. The original
      // positions back both repair/replay and the paint shader, so abrasions
      // follow the bonnet, doors and tailgate even if the hinges break.
      const rest=g.attributes.position.array.slice();
      if(obj.material.name==='Paint'){
        if(!this.coat){
          this.baseMaterial=obj.material;
          this.coat=obj.material.clone();
          this.coat.onBeforeCompile=wearShader;
        }
        obj.material=this.coat;
        this.coated.push(obj);
        g.setAttribute('intact',new T.BufferAttribute(rest,3));
      }
      this.panels.push({g,m,inv,hinge,name:obj.material.name,identity:m.equals(new T.Matrix4()),
        p:rest, n:g.attributes.normal?.array.slice()});
    }
    this.screen=this.panels.find(p=>p.name==='Windscreen');
    const crack=new T.BufferGeometry();
    crack.setAttribute('position',new T.BufferAttribute(new Float32Array(2048*3),3));
    this.crack=new T.LineSegments(crack,new T.LineBasicMaterial({color:0xdbeaf0,
      transparent:true,opacity:.76,depthWrite:false}));
    this.crack.frustumCulled=false;
    car.root.add(this.crack);
    this.mounts=car.parts.map(part=>({part,base:part.position.clone(),rot:part.rotation.clone()}));
    this.hubs=[];
    // The upright and sheared half-shaft are exposed when a wheel comes off.
    const steel=new T.MeshStandardMaterial({color:0x544f49,metalness:.8,roughness:.49});
    for(const wheel of car.wheels){
      const hub=new T.Group(),r=spec.radius;
      hub.position.copy(wheel.position);
      hub.position.y=r*.53;
      hub.position.x*=.92;
      const sign=Math.sign(hub.position.x);
      for(const [x,y,r1,r2,len,angle] of [[0,0,.32,.31,.18,1.57],[-sign*.4,.04,.08,.10,.9,1.48],[-sign*.24,.42,.103,.084,1.01,sign*.32]]){
        const link=new T.Mesh(new T.CylinderGeometry(r1*r,r2*r,len*r,12),steel);
        link.position.set(x*r,y*r,0);link.rotation.z=angle;
        hub.add(link);
      }
      this.hubs.push(hub);
      car.root.add(hub);
    }
    this.repair();
  }

  _wear(){
    for(let i=0;i<4;i++){
      const wheel=this.car.wheels[i],d=this.wheels[i];
      this.hubs[i].visible=d>=.97;
      const loss=.19*d;
      wheel.scale.set(1+loss*.53,1-loss,1-loss);
      wheel.position.x=(i%2?1:-1)*(this.spec.track*.5-this.spec.radius*d*.26);
      wheel.position.z=(i<2?-1:1)*(this.spec.wheelbase*.5-this.spec.radius*sq(d)*.89);
    }
  }

  _hinges(t){
    for(const a of this.mounts){
      const {part,base,rot}=a;
      if(!a.wear)continue;
      const age=t-a.t;
      const bounce=Math.sin(age*22)*Math.exp(-3*age)+.11*Math.sin(age*8);
      const loose=a.wear*(1+.28*bounce);
      const end=Math.sign(base.z);
      part.position.copy(base);part.rotation.copy(rot);
      if(/bumper/i.test(part.name)){
        // One mount has broken, the opposite corner acts as the pivot.
        const drop=.68*base.y*loose;
        part.rotation.z-=a.side*drop/this.spec.width;
        part.rotation.y+=a.side*end*.065*loose+a.yaw;
        part.position.y-=drop*.51;
        part.position.z+=end*.071*loose+a.shift;
        part.rotation.x+=end*.23*loose;
      }else if(/mirror/i.test(part.name)){
        part.rotation.y+=a.side*loose*.93;
        part.rotation.z-=a.side*loose*.71;
        part.position.y-=loose*.071;
      }else{
        part.rotation.z-=a.side*.22*loose;
        part.position.y-=.11*loose;
      }
    }
  }

  _resetShell(){
    this.crack.visible=false;
    this.crackStrength=0;
    for(const a of this.mounts){
      a.wear=0;a.shift=0;a.yaw=0;a.part.position.copy(a.base);a.part.rotation.copy(a.rot);
    }
    for(const a of this.panels){
      if(!a.changed)continue;
      const {g,p,n}=a;
      g.attributes.position.array.set(p);
      g.attributes.position.needsUpdate=true;
      if(n){g.attributes.normal.array.set(n);g.attributes.normal.needsUpdate=true;}
      g.computeBoundingSphere();
      a.changed=false;
    }
  }

  _fracture(e){
    // A laminated screen stays in place. Project a branching star pattern onto
    // the windshield grid, including any deformation caused by this contact.
    if(!this.screen?.p.length||e.k<.17||e.k<=this.crackStrength)return;
    const pos=this.screen.g.attributes.position;
    const hit=new V(e.x,e.y,e.z),tri=new T.Triangle(),out=new V(),temp=new V();
    const axis=new V(),up=new V(),center=new V();
    function project(target,nearest,normal){
      let d=Infinity;
      for(let i=0;i<pos.count;i+=3){
        tri.setFromAttributeAndIndices(pos,i,i+1,i+2);
        tri.closestPointToPoint(target,temp);
        const d2=temp.distanceToSquared(target);
        if(d2<d){d=d2;nearest.copy(temp);if(normal)tri.getNormal(normal);}
      }
      return Math.sqrt(d);
    }
    const normal=new V(),dist=project(hit,center,normal);
    if(dist>1.12+.89*e.k)return;
    this.crackStrength=e.k;
    if(normal.y<0)normal.negate();
    axis.set(1,0,0).projectOnPlane(normal).normalize();
    up.crossVectors(axis,normal).normalize();
    center.addScaledVector(up,.11);
    project(center.clone(),center);
    const prev=new V(),target=new V();
    const buf=this.crack.geometry.attributes.position;
    let n=0;
    const ring=[];
    for(let j=0;j<19;j++){
      const angle=j*2*Math.PI/19+.066*Math.sin(j*7);
      prev.copy(center);
      for(let i=1;i<17;i++){
        const r=i*(.013+.03*e.k)*(.76+.33*Math.cos(7*j));
        const a=angle+.069*Math.sin(j*13.1+i*8.7);
        target.copy(center).addScaledVector(axis,Math.cos(a)*r).addScaledVector(up,Math.sin(a)*r);
        if(project(target,out)>.09)break;
        buf.setXYZ(n++,prev.x,prev.y,prev.z);
        buf.setXYZ(n++,out.x,out.y,out.z);
        if(i===2||i===4||i===7){
          const q=ring[i];
          if(q&&q.j===j-1&&j%4!==1){
            buf.setXYZ(n++,q.x,q.y,q.z);
            buf.setXYZ(n++,out.x,out.y,out.z);
          }
          ring[i]={j,x:out.x,y:out.y,z:out.z};
        }
        prev.copy(out);
      }
    }
    this.crack.visible=true;
    buf.needsUpdate=true;
    this.crack.geometry.setDrawRange(0,n);
  }

  _dent(e){
    // Smooth shared displacement field keeps adjacent seams together. Strength
    // falls to zero at the edge; longitudinal shortening buckles the bonnet.
    const {x,y,z,k}=e;
    const {width:w,height:h,length:l}=this.spec;
    const a = Math.abs(2*x/w), b = Math.abs(2*z/l);
    const roof=y>h*.82 && b<.60;
    const nose=b>.728 && b+.30>a;
    const side=!nose&&!roof && a>.6;
    // A centred barrier loads both rails. When it only catches one rail,
    // narrow the lateral footprint to leave the opposite corner intact.
    const spread=nose?.71+1.63*sat((a-.1)*1.7):1;
    const r = .46 + Math.sqrt(Math.min(k,1.12))*(nose?1.56:1.12);
    // Cap intrusion at the passenger cell and distribute high-energy
    // shortening down the longer front rails. No per-triangle noise.
    const depth = Math.min(1,k**.86)*(roof?.33*h:nose?.18*l:.215*w);
    const span=Math.min(1.43,l*.256);
    const axis=new V(-x/w, .12*(h*.45-y), -z/l);
    if(roof)axis.set(-.12*x,-1,0);
    else if(nose)axis.set(-.095*x,.02,-Math.sign(z));
    else if(side)axis.set(-Math.sign(x),.03,-.13*z);
    else if(y<h*.25)axis.y=.58;
    axis.normalize();
    const v=new V();
    for(const a of this.panels){
      if(a.hinge&&e.absent?.includes(a.hinge))continue;
      const {g,m,inv,identity}=a;
      const pos=g.attributes.position;
      let touched=false;
      for(let i=0;i<pos.count;i++){
        v.fromBufferAttribute(pos,i);
        if(!identity)v.applyMatrix4(m);
        const dz=v.z-z;
        const f=1-(spread*sq(v.x-x)+sq(v.y-y)+(side?.68:1)*dz*dz)/(r*r);
        if(f<=0)continue;
        touched=true;
        const firewall=nose?sat((Math.abs(v.z)-l*.203)/(.297*l)):1;
        const crush=depth*f*f*(3-2*f)*firewall;
        // Progressive accordion folds in longitudinal rails. Shallow contacts
        // deflect smoothly, deeper impacts buckle into narrow high spots.
        const transverse=nose?v.x:v.z;
        const along=nose?dz:v.x-x;
        const primary=along*5.2+transverse*.24;
        const fold=Math.cos(primary);
        const wrinkle=.038*fold*sat(k*2);
        const outside=T.MathUtils.clamp(v.x/.24,-1,1);
        const panel=nose?sat((Math.abs(v.z)-l*.19)/.32)*sat(1-Math.abs(v.x)/(.37*w)):0;
        const buckle=Math.exp(-sq((Math.abs(v.z)-.379*l+.035*v.x)/(.075*l)));
        const bonnetLift=panel*sat((v.y-.19*h)/(.25*h))*(.06+.042*fold+.45*buckle);
        const buckleFace=nose?firewall*firewall*.038*Math.cos(5*v.x-3*v.y):0;
        const edge=side?sat((v.y-.26*h)/(.23*h))*Math.sin(4*v.z):0;
        v.addScaledVector(axis,crush);
        if(roof)v.x+=wrinkle*crush;
        else {
          v.y+=crush*(wrinkle+bonnetLift+.065*edge+(nose?.068:.027));
          if(side)v.x+=Math.sign(x)*crush*.15*Math.tanh((v.y-y)*11);
          v.x+=crush*(nose?outside*(.057+wrinkle*.44):wrinkle*.34);
          v.z+=crush*(.069*edge+buckleFace);
        }
        if(!identity)v.applyMatrix4(inv);
        // Limit repeated damage so the same corner can't move through the cabin.
        const j=3*i, ox=a.p[j],oy=a.p[j+1],oz=a.p[j+2];
        const dist=sq(v.x-ox)+sq(v.y-oy)+sq(v.z-oz);
        const frac=dist>span*span ? span/Math.sqrt(dist):1;
        pos.setXYZ(i,ox+(v.x-ox)*frac,oy+(v.y-oy)*frac,oz+(v.z-oz)*frac);
      }
      if(touched){
        // Project a continuous break radius across tempered windows
        // and lamp lenses, leaving laminated windscreens in their frame.
        const window=a.name==='Glass',light=a.name==='Lights'||a.name==='Brakes';
        if(!g.index && (window||light) && k>(window?.23:.105)){
          const limit=sq((window?1.23:1.02)*Math.sqrt(k));
          for(let j=0;j<pos.count;j+=3){
            const i=j*3;
            const d2=sq(x-a.p[i])+sq(y-a.p[i+1])+sq(z-a.p[i+2]);
            if(d2>limit)continue;
            if(window)e.glassHit=true;
            v.fromBufferAttribute(pos,j);
            pos.setXYZ(j+1,v.x,v.y,v.z);
            pos.setXYZ(j+2,v.x,v.y,v.z);
          }
        }
        a.changed=true;
        pos.needsUpdate=true;
        g.computeBoundingSphere();
        if(a.n&&k>.08){
          // Keep the pristine shading on undamaged portions of the smooth shell.
          g.computeVertexNormals();
          const n=g.attributes.normal;
          for(let i=0;i<pos.count;i++){
            const j=i*3;
            const u=.62*sat(8*(Math.abs(pos.array[j]-a.p[j])+Math.abs(pos.array[j+1]-a.p[j+1])+Math.abs(pos.array[j+2]-a.p[j+2])));

            v.fromBufferAttribute(n,i).multiplyScalar(u);
            v.x+=a.n[j]*(1-u);v.y+=a.n[j+1]*(1-u);v.z+=a.n[j+2]*(1-u);
            v.normalize();n.setXYZ(i,v.x,v.y,v.z);
          }
          n.needsUpdate=true;
        }
      }
    }
    this._fracture(e);
  }

  hit(speed,x,y,z,velocity){
    if(!(speed>3) || !Number.isFinite(x+y+z+speed))return;
    const {width:w,length:l,height:h,mass,track,wheelbase,radius}=this.spec;
    x=T.MathUtils.clamp(x,-w*.57,w*.57);
    y=T.MathUtils.clamp(y,0,h);
    z=T.MathUtils.clamp(z,-l*.51,l*.51);
    const side = Math.abs(2*x/w);
    const front = sat(.5-z/l);
    const wheelContact = Math.abs(y-radius)<.015 && Math.abs(Math.abs(z)-wheelbase*.5)<.025;
    const k=Math.min(1.55,Math.pow(Math.max(0,speed-(wheelContact?5:2.5))/24,1.66)*Math.pow(mass/1500,.13));
    if(k<.006)return;
    const engineEnd=this.midEngine?1-front:front;
    const force=k*(wheelContact?.32:1);
    const low=sat(1.49-y/h*1.64);
    const axle=sat(1-Math.abs(Math.abs(z)-wheelbase*.5)/(.25*l));
    const central=sat(1-.56*side);
    // Score the primary local panel and only its adjacent zones. Preserve
    // a left/right distinction even for a partial nose or tail strike.
    const end=sat((Math.abs(2*z/l)-.44)*2.65);
    const top=sat((y/h-.67)*4.1);
    const zones=this.zones;
    const longitudinal=z<0?'front':'rear', lateral=x<0?'left':'right';
    zones[longitudinal]=sat(zones[longitudinal]+force*end*(1-.87*top));
    zones[lateral]=sat(zones[lateral]+force*sat(side*1.5)*(1-.68*end)*(1-.74*top));
    zones.roof=sat(zones.roof+force*top);
    this.rackBias=T.MathUtils.clamp(this.rackBias-k*low*front*x/w,-1,1);
    this.body=sat(this.body+force*.79);
    this.radiator=sat(this.radiator+force*low*front**3*(.24+1.48*central));
    this.gearbox=sat(this.gearbox+k*low*(.12+.67*central*sq(engineEnd)+.13*axle));
    this.engine=sat(this.engine+force*(.042+low*(1.38*sq(engineEnd)*(.31+.69*central)+.11*front)));
    this.steering=sat(this.steering+k*low*(.06+.49*sq(front)+.66*side*front*axle));
    this.brakes=sat(this.brakes+k*low*(.07+.34*axle*side));
    const point=new V(x,y,z);
    const root=this.car.root;
    root.updateMatrixWorld(true);
    const origin=root.localToWorld(point.clone());
    const kick=new V(x/w,.22,z/l).normalize().applyQuaternion(root.quaternion);
    const vel=velocity?.clone()||new V();
    const e={t:this.time,x,y,z,k:force,engine:this.engine,brakes:this.brakes,steering:this.steering,body:this.body,
      gearbox:this.gearbox,radiator:this.radiator};
    // A swung-open or previously detached panel cannot be crushed by
    // the impact of a body panel back at its closed coordinates.
    e.absent=Object.keys(this.car.hinges||{}).filter(id=>this.car.open[id]>.12||this.car.hinges[id].loose?.time<this.time-EPS);
    e.rackBias=this.rackBias;
    const farHit=this.history.at(-1);
    // Coalesce very light repetitive scrapes for the replay/deformation pass.
    e.dent=force>.016&&(!farHit||this.time-farHit.t>.09||force>.15);
    if(e.dent)this._dent(e);
    zones.glass=sat(Math.max(zones.glass,this.crackStrength,e.glassHit?force:0));
    e.zones={...zones};
    for(let i=0;i<4;i++){
      const dx=x-(i%2?1:-1)*track*.5, dz=z-(i<2?-1:1)*wheelbase*.5;
      const loss=k*(.007*low+(wheelContact&&side<.05?1.42:1.95)*Math.exp(-(sq(dx)+sq(y-radius)+sq(dz))/.95));
      this.wheels[i]=sat(this.wheels[i]+loss);
      if(this.wheels[i]>=.97)this._detach(this.car.wheels[i],vel,kick,k,true);
    }
    this._wear();
    e.wheels=this.wheels.slice();
    this.history.push(e); this.cursor=this.history.length;
    for(const mount of this.mounts){
      const {part,base}=mount;
      if(!part.visible||e.absent.includes(part.parent?.parent?.name))continue;
      const mirror=/mirror/i.test(part.name);
      const bumper=/bumper/i.test(part.name);
      const dist=base.distanceTo(point);
      const reach=(mirror?.52:bumper?1.25:.88)+Math.min(k,1)*.86;
      if(dist>=reach)continue;
      const stress=force*(1-.42*sq(dist/reach))/(mirror?.115:bumper?.37:.49);
      if(stress<.076)continue;
      mount.wear=sat(mount.wear+stress);
      mount.side=Math.sign(x||base.x||base.z||1);
      mount.t=this.time;
      if(bumper){
        const edgeShift=sign=>{
          const r=.44+1.57*Math.sqrt(force);
          const f=sat(1-((.71+1.63*sat((side-.1)*1.7))*sq(sign*w*.41-x)+sq(base.y-y)+sq(base.z-z))/(r*r));
          return -Math.sign(base.z)*.188*l*force**.86*f*f*(3-2*f);
        };
        const left=edgeShift(-1),right=edgeShift(1);
        mount.shift+=(left+right)*.5;
        mount.yaw+=(left-right)/(.82*w);
      }
      if(mount.wear>=1)this._detach(part,vel,kick,k,false);
    }
    e.mounts=this.mounts.map(({wear,side,t,shift,yaw})=>({wear,side,t,shift,yaw}));
    this._hinges(this.time);
    if(k>.055){
      const count=Math.ceil(7+19*k);
      for(let i=0;i<count;i++){
        const v=vel.clone().multiplyScalar(.30+Math.random()*.57).addScaledVector(kick,rand(4));
        v.x+=rand(3.8);v.y+=Math.random()*6;v.z+=rand(3.8);
        const glass=(e.glassHit||this.crackStrength>0||y>h*.44)&&i%3!==0;
        this.fragments.push({t:this.time,p:origin,v,g:this.gravity,life:.7+Math.random()*.93,
          color:glass?this.ice:(i%3===0?this.paint:this.black),size:.025+Math.random()*(glass?.048:.085)});
      }
    }
  }

  _detach(src,v,kick,k,wheel){
    if(!src.visible)return;
    const obj=src.clone();
    src.visible=false;
    src.matrixWorld.decompose(obj.position,obj.quaternion,obj.scale);
    this.scene.add(obj);
    const vel=v.clone().multiplyScalar(.74).addScaledVector(kick,2+2*k);
    vel.y+=2.5+rand(1.5);
    const axis=wheel?new V(1,.09,rand(.11)).normalize():new V(rand(1),rand(1),rand(1)).normalize();
    const rot=wheel?-Math.min(100,v.length()/this.spec.radius):rand(13);
    this.pieces.push({src,obj,vel,axis,rot,wheel,t:this.time,
      r:wheel?this.spec.radius:(/mirror/i.test(src.name)?.083:.13),
      poses:[{t:this.time,p:obj.position.clone(),q:obj.quaternion.clone()}]});
  }

  _fall(a,dt){
    const {obj,vel,axis,r}=a;
    const p=obj.position;
    const steps=Math.max(1,Math.ceil(dt/.012));
    const h=dt/steps;
    for(let i=0;i<steps;i++){
      vel.y-=this.gravity*h;
      p.addScaledVector(vel,h);
      // Detached trim and wheels may bounce off a lab barrier or concrete
      // gate. Use their small collision radius rather than the vehicle box.
      const obs=this.world.obstacleBins?.[Math.floor(-p.z/10)]||[];
      for(const ob of obs){
        if(ob.broken||ob.kind==='breakable'||p.y-r>ob.y+ob.h||p.y+r<ob.y)continue;
        const dx=p.x-ob.x,dz=p.z-ob.z;
        const px=ob.w*.5+r-Math.abs(dx),pz=ob.d*.5+r-Math.abs(dz);
        if(px<=0||pz<=0)continue;
        if(px<pz){p.x+=px*Math.sign(dx);if(vel.x*dx<0)vel.x*=-.34;}
        else {p.z+=pz*Math.sign(dz);if(vel.z*dz<0)vel.z*=-.34;}
      }
      obj.rotateOnAxis(axis,a.rot*h);
      const floor=this.world.ground(p.x,-p.z)+r;
      if(p.y<floor){
        p.y=floor;
        if(vel.y<0)vel.y*=-.31;
        const damp=Math.exp(-(a.wheel?.5:4.7)*h);
        vel.x*=damp;vel.z*=damp;a.rot*=damp;
      }
    }
    if(this.time-a.poses.at(-1).t>=.025)
      a.poses.push({t:this.time,p:p.clone(),q:obj.quaternion.clone()});
  }

  _drawFragments(t){
    const o=this.tmp;
    let count=0;
    for(let i=this.fragments.length-1;i>=0&&count<96;i--){
      const f=this.fragments[i],u=t-f.t;
      if(u>1.64)break;
      if(u<0||u>f.life)continue;
      o.position.copy(f.p).addScaledVector(f.v,u);
      o.position.y-=.5*f.g*u*u;
      if(o.position.y<this.world.ground(o.position.x,-o.position.z))continue;
      o.rotation.set(19*u+i,8*u,i*1.3+27*u);
      o.scale.set(.45*f.size,.11*f.size,f.size);
      o.updateMatrix();this.shards.setMatrixAt(count,o.matrix);this.shards.setColorAt(count++,f.color);
    }
    this.shards.count=count;
    if(count){this.shards.instanceMatrix.needsUpdate=true;this.shards.instanceColor.needsUpdate=true;}
  }

  _smoke(dt){
    if(this.engine>.34||this.radiator>.35){
      const steam=this.radiator>this.engine||this.engine<.38;
      const severity=steam?this.radiator:this.engine;
      this.timer-=dt;
      if(this.timer<=0){
        this.timer=.038+.131*(1-severity);
        let p=this.puffs.find(o=>!o.visible);
        if(!p&&this.puffs.length<42){
          p=new T.Sprite(new T.SpriteMaterial({map:this.plumeMap,transparent:true,depthWrite:false}));
          this.scene.add(p);this.puffs.push(p);
        }
        if(p){
          const {length,height,width}=this.spec;
          this.car.root.localToWorld(p.position.set(rand(.18)*width,.54*height,(this.midEngine&&!steam?.31:-.32)*length));
          p.userData.strength=steam?.39*severity:.63*severity;
          p.visible=true;p.userData.age=0;p.userData.life=1.25+rand(.4);
          const fire=this.engine>.86&&this.body>.45&&this.puffs.length%3!==0&&Math.random()<.5;
          if(fire){p.userData.life=.39;p.userData.strength=.95}
          p.material.color.set(fire?0xff6618:!steam&&severity>.69?0x353337:0xdadddf);
          p.material.rotation=Math.random()*6;
        }
      }
    }
    for(const p of this.puffs)if(p.visible){
      const u=(p.userData.age+=dt)/p.userData.life;
      p.position.y+=dt*(1.6+u);
      p.position.x+=dt*.75;
      p.material.rotation+=dt*.72;
      p.scale.setScalar(.57+u*2.9);
      p.material.opacity=Math.max(0,(1-u)*(.07+p.userData.strength));
      if(u>=1)p.visible=false;
    }
  }

  update(dt,speed){
    if(!(dt>0))return;
    this.time+=dt;
    if(this.history.length)this._hinges(this.time);
    for(const a of this.pieces){
      if(this.time-a.t>10){a.obj.visible=false;continue;}
      this._fall(a,dt);
    }
    // Retain fragment seeds for the replay horizon, then discard them in batches.
    if(this.fragments.length&&this.time-this.fragments[0].t>35)
      this.fragments=this.fragments.filter(f=>this.time-f.t<33);
    if(this.shards.count||this.fragments.length)this._drawFragments(this.time);
    if(this.engine>.34||this.radiator>.35||this.puffs.length)this._smoke(dt);
  }

  // Reconstruct local dents only when crossing an impact. Independent part poses
  // are sampled at simulation time, so slow-motion playback keeps the breakaway.
  seek(t){
    t=Math.max(0,Math.min(t,this.time));
    let n=this.history.length;
    while(n&&this.history[n-1].t>t+EPS)n--;
    if(n!==this.cursor){
      if(n<this.cursor){this._resetShell();this.cursor=0;}
      for(let i=this.cursor;i<n;i++)if(this.history[i].dent)this._dent(this.history[i]);
      this.cursor=n;
      const e=this.history[n-1];
      this.zones=e?{...e.zones}:freshZones();this.rackBias=e?.rackBias||0;
      this.engine=e?.engine||0;this.steering=e?.steering||0;
      this.body=e?.body||0;this.brakes=e?.brakes||0;
      this.gearbox=e?.gearbox||0;this.radiator=e?.radiator||0;
      for(let i=0;i<4;i++)this.wheels[i]=e?.wheels[i]||0;
      this._wear();
      if(e)this.mounts.forEach((a,i)=>Object.assign(a,e.mounts[i]));
    }
    this._hinges(t);
    for(const p of this.puffs)p.visible=false;
    for(const a of this.pieces){
      a.src.visible=t+EPS<a.t;
      a.obj.visible=!a.src.visible&&t-a.t<=10;
      if(!a.obj.visible)continue;
      const ps=a.poses;
      let i=ps.length-1;
      while(i&&ps[i].t>t)i--;
      const A=ps[i],B=ps[i+1]||A,f=sat((t-A.t)/(B.t-A.t||1));
      a.obj.position.copy(A.p).lerp(B.p,f);
      a.obj.quaternion.copy(A.q).slerp(B.q,f);
    }
    this._drawFragments(t);
  }

  repair(){
    this._resetShell();
    for(const a of this.pieces){a.src.visible=true;this.scene.remove(a.obj);}
    for(const p of this.puffs)p.visible=false;
    this.zones=freshZones();this.rackBias=0;
    this.engine=this.steering=this.brakes=this.body=this.gearbox=this.radiator=0;
    this.time=this.timer=this.cursor=0;
    this.wheels.fill(0);
    this._wear();
    this.fragments.length=this.pieces.length=this.history.length=this.shards.count=0;
  }

  dispose(){
    this.repair();
    if(this.coat){
      this.coat.dispose();
      for(const obj of this.coated){
        obj.material=this.baseMaterial;
        obj.geometry.deleteAttribute('intact');
      }
    }
    for(const hub of this.hubs){
      this.car.root.remove(hub);
      for(const link of hub.children)link.geometry.dispose();
    }
    this.hubs[0]?.children[0].material.dispose();
    this.car.root.remove(this.crack);
    this.crack.geometry.dispose();this.crack.material.dispose();
    for(const p of this.puffs){this.scene.remove(p);p.material.dispose();}
    this.puffs.length=0;
    this.scene.remove(this.shards);
    this.shards.geometry.dispose();this.shards.material.dispose();this.shards.dispose();
    this.plumeMap.dispose();
  }
}
