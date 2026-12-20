// Bonnets, engine bays, boot lids and tailgates. SI car coordinates, nose at -Z.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

const V=T.Vector3, {min,max,abs,PI}=Math;
const charcoal=0x22262a, rubber=0x101113, steel=0x8a9299, alloy=0xccced1, iron=0x41474e;
// Merge interior fittings by assembly. Geometry is built in body coordinates
// and translated into hinge coordinates once, so no per-frame work is needed.
function assembly(group,origin=[0,0,0]){
  const parts=[];
  const put=(g,c)=>{
    if(g.index)g=g.toNonIndexed();
    g.deleteAttribute('uv');
    const col=new T.Color(c),arr=new Float32Array(g.attributes.position.count*3);
    for(let j=0;j<arr.length;j+=3)col.toArray(arr,j);
    g.setAttribute('color',new T.BufferAttribute(arr,3));
    parts.push(g);
  };
  function box(c,x,y,z,w,h,l,rx=0,ry=0,rz=0,round=0){
    const g=round?new RoundedBoxGeometry(w,h,l,1,round):new T.BoxGeometry(w,h,l);
    g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);
    put(g,c);
  }
  function line(c,p,q,r,n=10){
    const a=new V(...p),b=new V(...q),dir=b.clone().sub(a);
    const geom=new T.CylinderGeometry(r,r,dir.length(),n);
    geom.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),dir.normalize()));
    a.lerp(b,.5);geom.translate(a.x,a.y,a.z);put(geom,c);
  }
  function tube(c,pts,r){
    put(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new V(...p))),12,r,6,false),c);
  }
  function finish(name){
    const g=mergeGeometries(parts);
    g.translate(-origin[0],-origin[1],-origin[2]);
    const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.54,metalness:.34,side:T.DoubleSide}));
    mesh.name=name;mesh.receiveShadow=true;mesh.castShadow=true;
    group.add(mesh);
  }
  return {box,line,tube,finish};
}

// A recessed, closed tray prevents views through the floor or wheel wells.
function well(group,x,z0,z1,floor,top,engine,spec,index,back){
  const {box,line,tube,finish}=assembly(group);
  const z=(z0+z1)/2,L=z1-z0,D=top-floor,y=(top+floor)/2;
  const color=engine?rubber:0x29292b;
  box(color,0,floor,z,2*x,.039,L);
  for(const s of [-1,1]){
    box(color,s*x,y,z,.035,D,L);
    box(iron,s*x,top-.018,z,.049,.025,L);
    if(!back || engine || s===-1)box(color,0,y,z+s*L*.5,2*x,D,.034);
  }
  if(!engine){
    for(let j=-5;j<=5;j++)box(iron,j*x*.147,floor+.021,z,.012,.008,L*.82);
    for(const s of [-1,1]){
      box(charcoal,s*x*.904,floor+.053,z,.178*x,.091,.74*L,0,0,0,.024);
      for(const r of [-1,1]){
        const p=s*x*.68,t=z+L*.36*r;
        line(steel,[p-.033,floor+.033,t],[p+.033,floor+.033,t],.007);
        box(rubber,p,floor+.024,t,.087,.012,.048);
      }
    }
    box(steel,0,floor+.026,z1-.04,.164,.012,.055);
    finish(back?'Carpeted luggage compartment':'Front luggage compartment');
    return;
  }
  const banks=/V[68]|V10|V12/i.test(spec.type)||back||[4,5,7,21,22,23,27].includes(index);
  const n=index===38?2:/I3/.test(spec.type)?3:/V12/.test(spec.type)?6:/V10/.test(spec.type)?5:/V6/.test(spec.type)?3:4;
  const accent=back?0xa91b18:index===33?0x131820:0x34373c;
  const Y=top-.061;
  box(iron,0,y-.015,z,x*1.18,D*.76,L*.63,0,0,0,.022);
  box(charcoal,0,Y-.058,z,x*.58,.108,L*.72,0,0,0,.023);
  for(const s of [-1,1]){
    const bank=s*x*.365;
    box(accent,bank,Y-.066,z,x*.48,.098,L*.685,0,0,s*.18,.025);
    line(steel,[bank,Y-.009,z-.278*L],[bank,Y-.009,z+.278*L],.009);
    for(let j=0;j<n;j++){
      const p=z+L*.48*(j/(n-1)-.5);
      tube(banks?steel:iron,[[0,Y-.044,p],[s*x*.176,Y+.007,p],[s*x*.235,Y,p],[bank,Y-.045,p]],min(L*.042,.026));
      line(alloy,[bank*1.27,Y-.066,p],[bank*1.27,Y-.029,p],.009,6);
    }
    // Strut tower, top mount and hose.
    const X=x*.814;
    line(iron,[s*X,floor,z+.26*L],[s*X,Y,z+.26*L],.091*x);
    line(steel,[s*X,Y,z+.26*L],[s*X,Y+.009,z+.26*L],.061*x);
    tube(rubber,[[s*x*.53,Y-.094,z-.21*L],[s*X,Y-.045,z-.28*L],[s*X,Y-.082,z],[s*x*.43,Y-.092,z+.17*L]],.024);
  }
  // Fuse box, battery terminal, intake and fluid caps.
  box(rubber,x*.734,Y-.11,z-.214*L,.251*x,.125,L*.282,0,0,0,.009);
  box(0xc1271d,x*.754,Y-.038,z-.29*L,.053,.023,.042);
  line(0xfcc728,[-x*.39,Y-.023,z+.185*L],[-x*.39,Y+.015,z+.185*L],.032);
  box(0xaaa898,-x*.712,Y-.11,z-.272*L,x*.18,.127,L*.193,0,0,0,.015);
  line(0x1465bd,[-x*.712,Y-.06,z-.272*L],[-x*.712,Y-.027,z-.272*L],.024);
  for(let i=-4;i<=4;i++)box(steel,i*.094*x,Y-.058,z-.414*L,.021,.078,L*.068);
  finish('Powertrain and service components');
}

export function lids(car,spec,index,cut){
  const {root,model}=car;
  const {crown,width,rz,step,pickup,truck,hatch,sport}=model;
  const a=spec.width*.5,d=spec.length*.5,H=spec.height;
  const bays=new T.Group();bays.name='Vehicle compartments';
  const front=-d+.129,hinge=rz[0]-.088;
  const noseY=crown(0,front),rearY=crown(0,hinge),run=hinge-front;
  const x0=width(front)*.554,x1=width(hinge)*.702;
  const taper=(x1-x0)/run;
  const pivot=[0,rearY-.005,hinge];
  const hood=cut({id:'hood',origin:pivot,axis:'x',angle:1.43,planes:[
    [0,0,1,-front],[0,0,-1,hinge],[0,1,0,-min(noseY,rearY)+.038],
    [1,0,taper,x0-taper*front],[-1,0,taper,x0-taper*front]
  ]});
  Object.assign(hood.userData,{x0,x1,front,hinge,noseY,rearY,run});
  const h=assembly(hood,pivot);
  for(const s of [-1,1]){
    const path=[];
    for(let i=0;i<=10;i++){
      const z=front+run*i/10,x=s*(x0+taper*(z-front)-.027);
      path.push([x,crown(abs(x)/width(z),z)-.023,z]);
    }
    h.tube(iron,path,.013);
    h.tube(charcoal,[[s*x1*.81,rearY-.052,hinge],[s*x1*.6,crown(.39,front+.47*run)-.047,front+.47*run],[0,noseY-.03,front+.031]],.019);
  }
  h.box(steel,0,noseY-.032,front+.055,.112,.034,.034);
  h.finish('Bonnet inner bracing');
  const rearPower=sport||index===38||index===45||index===46;
  car.rearPower=rearPower;
  const ceiling=min(noseY,rearY)-.061;
  well(bays,x0+.022,front-.008,hinge+.009,max(step+.066,ceiling-.373),ceiling,!rearPower,spec,index,false);

  const side=[34,35,37].includes(index);
  const lift=(truck||hatch)&&!pickup&&!model.open;
  const cap=lift?rz[2]+.012:pickup?d-.133:rz[3]+.085;
  // Follow the inner rear arches, avoiding any clipped wheel liners that
  // would otherwise swing up with a wide hatch.
  const archLimit=spec.track*.5-(spec.width-spec.track)*.911*.62-.008;
  const span=lift?min(a*.68,archLimit):a*(pickup?.69:.625);
  const sill=pickup?H*.397:lift?step+.245:max(step+.202,H*.39);
  const origin=pickup?[0,sill,d]:side?[-span,H*.67,d]:[0,lift?H-.032:crown(0,cap),cap];
  const slope=max(0,(spec.wheelbase*.5+.126-cap)/(H-.42-spec.radius));
  const planes=[[0,0,1,-cap],[0,1,0,-sill],[1,0,0,span],[-1,0,0,span]];
  if(lift&&slope)planes.push([0,slope,1,-cap-slope*(H-.09)]);
  const boot=cut({id:'boot',origin,axis:side?'y':'x',
    angle:side?-1.51:pickup?1.55:lift?-1.79:-1.39,planes});
  const rear=assembly(boot,origin);
  const edge=crown(0,d);
  Object.assign(boot.userData,{span,cap,d,sill,lift,side,pickup,edge});
  const height=max(.062,edge-sill-.048);
  rear.box(charcoal,0,sill+height*.5,d-.117,span*1.965,height,.029,0,0,0,.012);
  // The folded return joins the outer skin to the upholstered inner liner.
  rear.box(rubber,0,sill+.012,d-.08,span*1.984,.024,.067);
  if(lift){
    const innerZ=rz[3]-.066;
    rear.box(charcoal,0,edge-.081,(d+innerZ)*.5,span*1.988,.043,d-innerZ);
    rear.box(charcoal,0,edge-.082,innerZ,span*1.997,.151,.042);
    for(const side of [-1,1]){
      const x=side*(span-.012);
      rear.box(charcoal,x,sill+height*.5,d-.088,.026,height,.078);
      rear.box(charcoal,x,edge-.204,innerZ+.071,.032,.286,.15);
    }
  }
  rear.box(iron,0,sill+.054,d-.14,span*.456,.05,.03,0,0,0,.009);
  rear.box(rubber,0,sill+.059,d-.16,span*.362,.03,.027);
  for(const s of [-1,1]){
    rear.line(iron,[s*span*.92,sill+.035,d-.134],[s*span*.92,edge-.042,d-.134],.016);
    if(lift)rear.line(charcoal,[s*span*.981,edge-.036,rz[3]+.027],[s*span*.96,H-.042,cap],.033);
    else if(!pickup)rear.line(charcoal,[s*span*.91,crown(.57,cap)-.047,cap],[s*span*.81,edge-.051,d-.11],.019);
  }
  rear.finish(pickup?'Tailgate liner':'Boot trim and lock');
  const wing=car.parts.find(p=>p.name==='Spoiler');
  if(wing){
    const mount=new T.Group();
    mount.position.copy(boot.position).negate();
    boot.add(mount);
    mount.add(wing);
  }
  const start=lift?max(spec.wheelbase*.5+.064,cap+.066):pickup?rz[3]+.18:cap-.013;
  const end=d-.115;
  const maxTop=min(crown(0,start),edge)-.078;
  well(bays,span+.016,start,end,min(sill-.022,maxTop-.11),maxTop,rearPower,spec,index,true);
  root.add(bays);
}
