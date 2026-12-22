import {realCars} from './real.js';
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Chassis dimensions in metres. Drag is effective drag area (Cd × frontal area).
export const cars=[
  ['Veloce S9','V10 supercar','#ffb300',1465,675,'RWD',2.00,4.61,1.20,.351,2.70,1.684,8900,7,.65],
  ['Bastion 4X','Expedition SUV','#829980',2280,365,'AWD',2.01,4.70,1.89,.422,2.85,1.684,6200,8,1.20],
  ['Zenith R','Hybrid hypercar','#12d2bf',1755,1240,'AWD',2.06,4.78,1.16,.356,2.78,1.72,9300,8,.72],
  ['Akari RS','Rally hatch','#3576f5',1280,345,'AWD',1.84,4.08,1.45,.324,2.57,1.565,7700,6,.70],
  ['Bandit 440','V8 muscle','#aa162d',1840,802,'RWD',2.01,4.96,1.41,.362,2.93,1.70,6800,8,.83],
  ['Arroyo TR','Desert pickup','#ff4e11',2460,560,'AWD',2.22,5.49,1.98,.473,3.32,1.854,6900,10,1.45],
  ['Mica City','Urban compact','#e3e5ea',980,104,'FWD',1.69,3.73,1.50,.296,2.42,1.46,6400,5,.64],
  ['Nebel GT','Touring sedan','#970eec',1710,530,'RWD',1.91,4.85,1.43,.347,2.86,1.61,7500,8,.60],
  // name, type, finish, curb weight, hp, driven wheels, W/L/H, tyre radius,
  // wheelbase, track, redline, gear count, CdA, powertrain sound family
  ['Chiku 800','City three-door','#97c834',772,62,'FWD',1.49,3.28,1.46,.266,2.17,1.302,6400,5,.59,6],
  ['Kaali LX','City taxi','#262e36',1060,86,'FWD',1.72,4.12,1.53,.297,2.50,1.488,6200,5,.68,6],
  ['Aster 1.5','Compact sedan','#f2d7a2',1158,122,'FWD',1.75,4.39,1.47,.309,2.61,1.51,6700,6,.61,6],
  ['Sahyadri 7','Family MPV','#b3d4eb',1515,144,'FWD',1.80,4.59,1.74,.328,2.78,1.556,5900,6,.87,6],
  ['Dune X','Urban crossover','#ca672b',1362,161,'AWD',1.81,4.32,1.66,.345,2.62,1.566,6400,7,.78,3],
  ['Parcel K','Delivery van','#f6f7f9',1670,129,'RWD',1.90,4.89,2.03,.36,3.12,1.638,4600,6,1.23,6],
  ['Nord V6','Sport estate','#1b546e',1864,412,'AWD',1.91,4.93,1.49,.345,2.94,1.627,7100,8,.673,7],
  ['Fiore Spider','Open GT','#c7436d',1498,394,'RWD',1.86,4.47,1.31,.341,2.61,1.573,7900,7,.72,7],
  ['Kumo 86','Gravel special','#e94c43',1080,231,'AWD',1.73,3.94,1.40,.316,2.44,1.492,7400,5,.701,3],
  ['Pico Sport','Hot hatch','#95e4d1',1192,204,'FWD',1.78,4.05,1.43,.323,2.54,1.53,6900,6,.67,3],
  ['Killa 4WD','Trail 4×4','#d1ad65',1618,147,'AWD',1.79,3.98,1.84,.382,2.46,1.522,5200,6,1.19,3],
  ['Summit S','Luxury SUV','#112742',2362,528,'AWD',2.02,5.09,1.81,.395,3.02,1.708,6750,8,.95,4],
  ['Mesa 2.8','Work pickup','#d0e3e6',1966,202,'AWD',1.91,5.25,1.82,.373,3.17,1.608,4600,6,1.145,1],
  ['Rift TX','Trophy truck','#db263b',2277,816,'RWD',2.37,5.31,2.08,.502,3.21,1.951,7600,6,1.589,5],
  ['Goliath XL','Lifted V8','#984de9',3210,932,'AWD',2.64,5.42,2.61,.657,3.42,2.094,6950,6,2.14,5],
  ['Regent L','Long-wheelbase saloon','#414759',2235,446,'RWD',1.98,5.42,1.52,.365,3.28,1.669,6900,9,.624,7],
  ['Hoshi 16','Light roadster','#f14921',1008,182,'RWD',1.74,3.92,1.24,.304,2.31,1.471,7600,6,.655,6],
  ['Porto 67','Classic GT','#1f5948',1242,264,'RWD',1.78,4.54,1.30,.328,2.51,1.486,6800,5,.736,7],
  ['Sora Z','Turbo coupe','#7644f0',1517,382,'RWD',1.87,4.38,1.32,.339,2.52,1.57,7150,6,.645,7],
  ['Comet 390','Pony car','#72bfec',1626,462,'RWD',1.93,4.74,1.39,.352,2.81,1.614,7320,6,.775,4],
  ['Boreal 6R','Rally raid coupe','#e9d5b5',1413,457,'AWD',1.94,4.43,1.49,.371,2.53,1.631,7630,6,.885,7],
  ['Orion HV','V12 flagship','#cc214e',1634,1052,'AWD',2.04,4.81,1.16,.354,2.76,1.711,9410,8,.687,2],
  ['Roccia 8','Mid-engine V8','#b8c0ce',1432,622,'RWD',1.99,4.56,1.18,.344,2.64,1.661,8280,7,.631,4],
  ['Tifone LM','Endurance racer','#d7ed45',1082,749,'RWD',2.07,4.91,1.105,.34,2.90,1.732,9680,6,1.004,0]
].map(([name,type,color,mass,hp,drive,width,length,height,radius,wheelbase,track,rpm,gears,drag,sound],i,all)=>({name,type,color,mass,hp,drive,width,length,height,radius,wheelbase,track,rpm,gears,drag,motor:all[sound??i][1]}));

// Flat-road governed speeds for the original concepts. Downhill coasting is unrestricted.
const limits=[334,206,407,251,312,222,178,305,147,163,191,179,196,148,281,270,228,225,155,252,183,246,226,255,216,232,276,271,251,388,332,310]
// Tyre compound and brake package for each concept in roster order.
// Changes longitudinal grip under braking independently of cornering.
const packages=[1.025,.974,1.045,1.016,.964,.93,.976,1.018,.93,.946,1.012,.97,1.006,.955,1.029,1.014,.99,.97,.909,1.026,.985,1.008,.944,1.019,.978,.896,1.026,.962,1.034,1.054,1.009,1.081]
cars.forEach((c,i)=>{c.limit=limits[i];c.brakePackage=packages[i]})
cars.push(...realCars);

// Batch the coachwork by finish. Each part has its own pivot so impacts can detach it.
const V=(x,y,z)=>new T.Vector3(x,y,z), pi=Math.PI;
function surface(rows){
  const geometry=new T.BufferGeometry(), p=[], idx=[];
  let width=rows[0].length;
  rows.forEach((row,i)=>row.forEach((a,j)=>{
    const n=i*width+j; p.push(...a);
    if(i&&j) idx.push(n-width-1,n-1,n,n,n-width,n-width-1);
  }));
  geometry.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geometry.setIndex(idx);geometry.computeVertexNormals();return geometry;
}
function batch(group){
  const chunks=new Map();
  function put(m,g,x=0,y=0,z=0,rot){
    if(rot)g.applyQuaternion(rot);
    g.translate(x,y,z);
    if(g.index)g=g.toNonIndexed();
    g.deleteAttribute('uv');
    if(!chunks.has(m))chunks.set(m,[]);
    chunks.get(m).push(g);
  }
  function box(m,x,y,z,w,h,l,r=0,rx=0,ry=0,rz=0){
    // Wide strips need subdivisions along their length to follow the fascia.
    let shape;
    if(w>.535&&l<.35){
      shape=new T.BoxGeometry(w,h,l,Math.ceil(w/.059),1,1);
      if(r){
        const p=shape.attributes.position, n=shape.attributes.normal;
        for(let j=0;j<p.count;j++){
          const dx=p.getX(j), u=Math.abs(dx)-w*.5+r;
          if(u<=0)continue;
          p.setZ(j,p.getZ(j)-Math.sign(p.getZ(j))*Math.min(u*.43,l*.33));
          p.setY(j,p.getY(j)-Math.sign(p.getY(j))*Math.min(u*.43,h*.33));
          n.setX(j,n.getX(j)+Math.sign(dx)*.54*u/r);
        }
      }
    }else shape=r?new RoundedBoxGeometry(w,h,l,1,r):new T.BoxGeometry(w,h,l);
    put(m,shape,x,y,z,new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)));
  }
  function line(m,a,b,r=.01,n=6){
    const A=V(...a),B=V(...b),d=B.clone().sub(A), pos=A.lerp(B,.5);
    if(d.lengthSq()<1e-9)return;
    put(m,new T.CylinderGeometry(r,r,d.length(),n),pos.x,pos.y,pos.z,new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));
  }
  function curve(m,p,r){
    put(m,new T.TubeGeometry(new T.CatmullRomCurve3(p.map(a=>V(...a))),Math.max(p.length*2,10),r,6));
  }
  function finish(){
    for(const [m,gs] of chunks){
      const q=new T.Mesh(gs.length===1?gs[0]:mergeGeometries(gs),m);
      q.castShadow=!m.transparent;q.receiveShadow=!m.transparent;q.name=m.name;
      group.add(q);
    }
    chunks.clear();
  }
  return {box,line,curve,finish,put};
}

export function createCar(index=0,color){
  const c=cars[index], {width:W,length:L,height:H,radius:R,track:track,wheelbase:wb}=c;
  const is=(...ids)=>ids.includes(index);
  const real=index>=32, toyota=index===32,cullinan=index===47,phantom=index===33||cullinan,gClass=index===34,
    roxx=index===35,swift=index===36,scorpio=index===37,
    nano=index===38,alto=index===39,wagon=index===40,creta=index===41,
    innova=index===42,range=index===43,limousine=index===44,buggy=is(45,46),desert=index===46;
  const a=W*.5,d=L*.5,b=wb*.5, pickup=is(5,20,21,22), truck=pickup||is(1,13,18,19,32,34,35,37,41,42,43,45,46,47),
    hatch=is(3,6,8,11,12,13,14,16,17,36,38,39,40), sport=is(0,2,29,30,31), muscle=is(4,27),
    classic=is(18,25,27,28), open=is(15,24,45,46), utility=is(11,12,13,18,20), rally=is(16,28),
    economy=is(6,8,9,10,11,12,13,17,18,20), contrast=is(12,16,17,18,21,27,28,29,31,35,36,40,41,43,46);
  const root=new T.Group(), wheels=[],parts=[];
  root.name=c.name;
  const mat=(name,color,roughness=.4,metalness=.2,emissive=0,emissiveIntensity=0)=>new T.MeshStandardMaterial({name,color,roughness,metalness,emissive,emissiveIntensity,side:T.DoubleSide});
  const paint=new T.MeshPhysicalMaterial({name:'Paint',color:color||c.color,metalness:.34,roughness:.266,clearcoat:1,clearcoatRoughness:.125,specularIntensity:1,envMapIntensity:1.21,side:T.DoubleSide});
  const trim=mat('Carbon',0x151922,.36,.28), gap=mat('Recess',0x050609,.75,.08), alloy=mat('Alloy',0xb4bdc3,.24,.78), dark=mat('Gunmetal',0x404853,.24,.66);
  const hotDisc=mat('Rotor',0x62646b,.48,.54,0xf33a07,0);
  const rubber=mat('Rubber',0x121419,.69,.042), disc=mat('Disc',0x62646b,.48,.54), red=mat('Caliper',0xe52915,.32,.36);
  red.emissive.setHex(0xc31408);red.emissiveIntensity=.62;
  // Tinted cabin glazing lets the seats and far pillars show through the reflected sky.
  const glass=mat('Glass',0x13202a,.115,.32);
  Object.assign(glass,{transparent:true,opacity:limousine?.9:range?.79:buggy?.48:.61,depthWrite:false,forceSinglePass:true,envMapIntensity:2.08});
  alloy.envMapIntensity=1.45;dark.envMapIntensity=1.23;
  const leather=mat('Leather',limousine?0xc79a69:range?0xb98c6b:nano?0xa99574:wagon?0x493933:innova?0x993b1e:creta?0x9b9183:buggy?0x282b31:phantom?0xb57b53:gClass?0x7e2520:toyota?0x61433b:sport?0x722219:0x39424e,.61,.035);
  const lamp=mat('Lens',0x97070d,.085,.51,0x580600,.27);
  const roof=cullinan?paint:phantom?alloy:is(9,16,28)?mat('Roof',index===9?0xffbc00:0xf0eee6,.216,.3):(sport||contrast?trim:paint);
  const screen=mat('Windscreen',0x19384a,.079,.22);
  screen.envMapIntensity=1.49
  glass.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
     float glancing=1.-abs(dot(normal,normalize(vViewPosition)));
     diffuseColor.a=mix(diffuseColor.a,.95,glancing*glancing);
     vec3 reflected=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
     float skyBand=smoothstep(.075,.51,reflected.y);
     outgoingLight+=vec3(.034,.058,.067)*glancing+vec3(.048,.078,.108)*skyBand*clamp(length(outgoingLight)*6.,0.,1.);
     diffuseColor.a=mix(diffuseColor.a,.92,.31*skyBand);
     #include <opaque_fragment>`)
  }
  screen.transparent=true;screen.opacity=.395;screen.depthWrite=false;screen.forceSinglePass=true;
  const brakes=mat('Brakes',0xf00802,.18,.2,0xff0901,.83),lights=mat('Lights',0xf1faff,.16,.23,0xd5edff,.65);
  const indicators=mat('Indicators',0xfb5709,.2,.25,0xff5500,0),reverse=mat('Reverse',0xadb6ba,.2,.25,0xffffff,0);
  // Fine prismatic facets fade at distance, avoiding flicker in the chase camera.
  for(const lens of [lamp,brakes,lights,indicators,reverse])lens.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 lensPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlensPos=position;')
    s.fragmentShader='varying vec3 lensPos;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 cell=lensPos.xy*vec2(29.,47.);
      float visibleFacet=1.-smoothstep(.29,.91,length(fwidth(cell)));
      vec2 uv=fract(cell)-.5;
      float diamond=1.-smoothstep(.14,.66,abs(uv.x)+abs(uv.y));
      outgoingLight*=1.+visibleFacet*(diamond*.89-.31);
      outgoingLight+=.1*pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
      #include <opaque_fragment>`)
  }
  const {box,line,put,curve,finish}=batch(root);
  function part(name,x,y,z,detach=true){
    const p=new T.Group();p.name=name;p.position.set(x,y,z);root.add(p);if(detach)parts.push(p);
    return p;
  }
  const step=cullinan?.264:buggy?R*.78:range?.275:innova?.195:creta?.198:index===22?.529:pickup?.29:utility?.203:truck?.248:rally?.214:sport?.113:open?.139:.156, arch=R+(truck?.123:rally?.105:.066), tw=(W-track)*(buggy?1.23:.911);
  // Lower silhouette, shoulder, cowl, roof and rear deck stations.
  const [nose,waist,tail,cowl,r1,r2,back,roofWidth]=[
    [.425,.685,.682,-.541,-.077,.258,.714,.645],
    [.611,.654,.668,-.359,-.21,.821,.926,.826],
    [.395,.692,.673,-.60,-.112,.19,.697,.605],
    [.487,.641,.668,-.54,-.167,.607,.871,.748],
    [.543,.683,.65,-.368,-.013,.335,.726,.696],
    [.594,.637,.644,-.382,-.18,.309,.35,.773],
    [.413,.583,.625,-.59,-.173,.589,.839,.75],
    [.509,.66,.648,-.451,-.103,.36,.70,.695],
    [.456,.591,.612,-.603,-.264,.651,.885,.772],
    [.51,.646,.645,-.457,-.167,.441,.712,.752],
    [.491,.639,.65,-.491,-.132,.347,.732,.727],
    [.478,.608,.616,-.643,-.259,.785,.931,.799],
    [.508,.637,.653,-.544,-.23,.614,.853,.736],
    [.427,.586,.598,-.735,-.501,.85,.942,.853],
    [.501,.646,.662,-.41,-.086,.71,.895,.724],
    [.482,.684,.693,-.415,-.033,.251,.529,.711],
    [.537,.665,.669,-.462,-.24,.562,.904,.794],
    [.454,.666,.681,-.584,-.118,.531,.887,.712],
    [.609,.639,.651,-.422,-.296,.756,.871,.827],
    [.563,.642,.665,-.445,-.172,.658,.924,.761],
    [.539,.638,.643,-.441,-.219,.307,.374,.794],
    [.59,.628,.639,-.411,-.209,.201,.267,.726],
    [.612,.685,.67,-.407,-.179,.229,.286,.73],
    [.518,.655,.626,-.404,-.102,.447,.719,.759],
    [.459,.697,.672,-.395,.031,.232,.493,.731],
    [.461,.661,.628,-.286,.017,.284,.79,.672],
    [.456,.658,.709,-.438,-.074,.21,.793,.68],
    [.546,.671,.652,-.326,-.061,.408,.71,.758],
    [.471,.614,.637,-.43,-.079,.184,.788,.704],
    [.43,.71,.737,-.63,-.124,.22,.679,.627],
    [.411,.694,.684,-.565,-.044,.201,.617,.677],
    [.442,.727,.729,-.651,-.216,.164,.57,.558],
    [.572,.667,.685,-.454,-.155,.73,.906,.783],
    [.617,.674,.629,-.325,-.068,.43,.708,.756],
    [.631,.653,.636,-.393,-.264,.782,.878,.843],
    [.606,.641,.648,-.401,-.237,.696,.889,.799],
    [.449,.622,.66,-.52,-.139,.614,.892,.759],
    [.609,.66,.653,-.409,-.196,.797,.944,.807],
    [.386,.582,.618,-.763,-.112,.575,.89,.754],
    [.443,.609,.641,-.602,-.125,.664,.89,.732],
    [.476,.588,.601,-.537,-.22,.792,.94,.791],
    [.585,.652,.657,-.458,-.17,.693,.9,.789],
    [.508,.629,.661,-.651,-.191,.745,.942,.761],
    [.621,.667,.645,-.418,-.196,.779,.901,.814],
    [.585,.667,.626,-.536,-.292,.549,.75,.79],
    [.40,.494,.515,-.473,-.194,.451,.632,.662],
    [.428,.534,.517,-.449,-.16,.415,.639,.716],
    [.602,.654,.638,-.414,-.156,.793,.937,.821]
  ][index];
  const lerp=T.MathUtils.lerp, smooth=(x,u,v)=>T.MathUtils.smoothstep(x,u,v);
  const width=z=>a*(1-(gClass||roxx?.031:sport?.131:.081)*smooth(-z/d,.786,1)-(gClass||roxx?.016:.066)*smooth(z/d,.84,1)-(gClass||roxx?.005:sport?.073:.039)*Math.pow(Math.cos(Math.min(1,Math.abs(z)/b)*pi/2),2));
  const cut=z=>Math.abs(Math.abs(z)-b);
  const rim=z=>cut(z)>=arch?step:R+Math.sqrt(arch*arch-cut(z)**2);
  const belt=z=>H*(lerp(waist,nose,smooth(-z/d,.414,1))+(tail-waist)*smooth(z/d,.53,1));
  const shoulder=z=>Math.max(belt(z),rim(z)+.024)+.038*Math.exp(-((cut(z)/.46)**2));
  // Fender ridges over each wheel, tapering into a recessed centre deck.
  const crown=(x,z)=>{
    const fender=Math.exp(-((cut(z)/.58)**2)), tip=smooth(Math.abs(z)/d,.84,1);
    const raised=((sport?.046:.025)*fender+.024*tip)*Math.exp(-(((x-.772)/.151)**2));
    const ridge=(sport?.037:.014)*smooth(z/d,.808,.996);
    return lerp(belt(z)+.023,shoulder(z),smooth(x,.35,.92))+.011*(1-x*x)+raised+ridge*(1-x*x);
  };
  const flank=(s,z,y)=>{
    const t=smooth(y,step,shoulder(z)), sculpt=(sport?.069:.026)*(1-smooth(Math.abs(z),.31,b-.21));
    const blunt=roxx||gClass;
    const flare=Math.exp(-((cut(z)/.62)**2));
    const ridge=.018*Math.exp(-(((t-.80+.057*z/d)/.09)**2));
    const contour=blunt?0:.022*flare*(1-t)+ridge+.015*Math.sin(t*pi)-.019*smooth(t,.8,1);
    return [s*width(z)*(1-.063*(1-t)-sculpt*Math.exp(-(((t-.37)/.237)**2))+.013*Math.sin(t*pi*1.25)+contour),y,z];
  };
  const stations=Array.from({length:105},(_,i)=>lerp(-d,d,i/104)).filter(z=>Math.abs(cut(z)-arch)>.022);
  for(const axle of [-b,b])for(const sign of [-1,1])stations.push(axle+sign*arch,axle+sign*(arch-.002),axle+sign*(arch-.014));
  // Leave the entire passenger compartment open below the glass.
  const noseEnd=cowl*d+.014, tailStart=back*d-.021;
  stations.push(noseEnd,tailStart);
  stations.sort((x,y)=>x-y);
  const bridge=z=>Array.from({length:25},(_,i)=>{
    const x=(i-12)*.89/12;
    return [x*width(z),crown(Math.abs(x),z),z];
  });
  put(phantom?alloy:paint,surface(stations.filter(z=>z<=noseEnd).map(bridge)));
  put(phantom?alloy:paint,surface(stations.filter(z=>z>=tailStart).map(bridge)));
  for(const s of [-1,1]){
    put(paint,surface(stations.map(z=>{
      const w=width(z),y=shoulder(z),low=rim(z);
      return [[s*w*.89,crown(.89,z),z],[s*w*.944,crown(.944,z),z],[s*w*.976,y-.008,z],
      [s*w*.996,y-.026,z],...[.95,.907,.86,.825,.779,.73,.655,.54,.394,.299,.206,.104,0].map(t=>flank(s,z,lerp(low,y,t)))];
    })));
    // Inner door card below the side glass.
    put(trim,surface(stations.filter(z=>z>=noseEnd&&z<=tailStart).map(z=>[
      [s*.891*width(z),crown(.89,z),z],[s*.817*width(z),belt(z)-.018,z],[s*.793*width(z),step,z]
    ])));
    // Flared arch surrounds and wheel wells.
    for(const zz of [-b,b]){
      const arc=Array.from({length:31},(_,i)=>{
        const z=zz-arch*Math.cos(pi*i/30),y=R+arch*Math.sin(pi*i/30);return flank(s,z,y);
      });
      arc.unshift(flank(s,zz-arch,step));arc.push(flank(s,zz+arch,step));
      curve(truck?trim:paint,arc,truck?.035:.015);
      put(gap,surface(arc.map(([x,y,z])=>[[x,y,z],[s*(track*.5-tw*.62),y,z]])));
    }
    box(trim,s*a*.923,step+.013,0,.086,.085,2*(b-arch),.018);
    // Return the lower lip beneath the nose and tail.
    for(const direction of [-1,1]){
      const ext=Array.from({length:12},(_,i)=>direction*lerp(b+arch,d,i/11));
      put(trim,surface(ext.map(z=>[[s*width(z)*.947,step+.042,z],[s*width(z)*.985,step+.039,z],[s*width(z)*.996,step-.018,z],[s*width(z)*.844,step-.018,z]])));
    }
    curve(gap,Array.from({length:39},(_,j)=>{
      const z=lerp(-b+arch,b-arch,j/38);
      return flank(s,z,shoulder(z)-.119+.051*z);
    }),.004);
    box(paint,s*a*.951,step+.072,0,.046,.047,2*(b-arch),.012);
    if(index===2)box(trim,s*a*.926,step+.096,0,.095,.151,2*(b-arch),.024);
    // Fine hood parting lines.
    curve(gap,Array.from({length:13},(_,i)=>{
      const z=lerp(-d*.98,cowl*d,i/12),x=lerp(.528,.706,i/12);
      return [s*width(z)*x,crown(x,z)+.002,z];
    }),.004);
  }
  box(gap,0,step+.052,0,track-tw*1.08,.102,L-.062,.038);
  box(trim,0,step+.113,0,track-tw*1.09,.23,L-.145,.061);
  for(const z of [-d,d]){
    const y=belt(z),w=width(z);
    put(paint,surface([0,.118,.312,.59,.87,.961,.988,1].map(t=>Array.from({length:37},(_,i)=>{
      const x=(i-18)/18;
      return [x*w*(1-.049*(1-smooth(t,0,1))),lerp(step,crown(Math.abs(x),z),t),z+Math.sign(z)*(.004*(1-x*x)-.046*(1-smooth(t,0,.325)))];
    }))));
    box(paint,0,(y+step)/2,z-Math.sign(z)*.065,w*1.883,y-step+.006,.076,.037);
  }

  // Curved greenhouse with independently profiled windscreen, side windows and pillars.
  const rz=[cowl,r1,r2,back].map(t=>t*d);
  const base=z=>belt(z)+.008;
  const bottom=(s,z)=>[s*.925*width(z),base(z),z], top=(s,z)=>[s*roofWidth*a,H-.054,z];
  const rows=(z0,z1,kind)=>Array.from({length:9},(_,i)=>{
    const t=i/8,z=lerp(z0,z1,t);
    return Array.from({length:17},(_,j)=>{
      const u=(j-8)/8,k=1-u*u;
      let y=kind===0?lerp(base(z0),H-.054,t):kind===2?lerp(H-.054,base(z1),t):H-.054;
      if(kind===1&&!gClass&&!roxx){y+=Math.sin(pi*t)*.033-.024*Math.abs(u)**4;}
      let x=kind===0?lerp(width(z0)*.925,roofWidth*a,t):kind===2?lerp(roofWidth*a,width(z1)*.925,t):roofWidth*a;
      return [u*x,y+k*(kind===1?.035:.04)+Math.sin(pi*t)*(kind===1?.005:.025),z+(kind-1)*.069*k*(kind===0?1-t:t)];
    });
  });
  for(let k=0;k<(open?1:3);k++){
    const grid=rows(rz[k],rz[k+1],k);
    put(k===0?screen:k===1?roof:glass,surface(grid));
    if(k===2){
      // Black ceramic glass border and central brake light.
      for(const j of [1,15])curve(trim,grid.map(r=>r[j]),.011);
      const edge=grid[real&&truck?1:7][8];
      line(trim,[-.219,edge[1]+.002,edge[2]+.002],[.219,edge[1]+.002,edge[2]+.002],.018);
      line(brakes,[-.179,edge[1]+.015,edge[2]+.014],[.179,edge[1]+.015,edge[2]+.014],.008);
      // Screen heating elements follow the curve of the glass.
      for(let j=2;j<=6;j++){
        const r=grid[j];
        curve(dark,r.slice(2,15).map(([x,y,z])=>[x,y+.003,z+.004]),.00165);
      }
      if(hatch||index===19||toyota){
        const p=grid[7][9],q=grid[6][14];
        line(trim,[p[0],p[1]+.018,p[2]+.032],[q[0],q[1]+.015,q[2]+.032],.013);
      }
    }
    for(const j of [0,16]) curve(k===1?paint:trim,grid.map(r=>r[j]),k===2?.049:.032);
    for(const row of [grid[0],grid[8]])curve(k===1?paint:trim,row,.021);
  }
  for(const s of [-1,1]){
    const B=bottom(s,rz[3]),C=top(s,rz[1]),D=top(s,rz[2]);
    const sills=Array.from({length:21},(_,i)=>bottom(s,lerp(rz[0],rz[3],i/20)));
    const zP=limousine?-.3:lerp(C[2],D[2],sport||open?.92:muscle?.68:.46);
    if(buggy){
      const frontTop=[s*a*roofWidth,H-.054,rz[1]],rearTop=[s*a*roofWidth,H-.045,rz[2]];
      line(trim,frontTop,rearTop,.044,10);
      line(trim,rearTop,[s*a*.705,waist*H-.15,.54],.05,10);
      line(trim,rearTop,[s*a*.67,shoulder(b)+.031,b+.272],.038,10);
      line(trim,frontTop,bottom(s,rz[0]),.04);
      line(paint,bottom(s,rz[0]),bottom(s,rz[3]),.045);
      line(trim,[s*.531,H-.073,rz[2]],[-s*.522,waist*H,.55],.025);
      line(trim,[s*a*roofWidth,H-.045,rz[2]],[-s*a*roofWidth,H-.054,rz[1]],.024);
      for(const z of [-b,b]){
        const x=s*(track*.5-.127);
        const z2=z+Math.sign(z)*.105;
        line(dark,[x,R,z],[x*.809,H*.61,z2],.028);
        line(alloy,[x,R,z],[x*.809,H*.61,z2],.011);
      }
      line(paint,[s*a*.837,step+.111,-b+arch],[s*a*.834,H*waist-.028,b-arch],.018);
    }else if(open){
      const hoop=s*W*.176;
      curve(alloy,[[hoop-.154,waist*H-.064,.472],[hoop-.147,H-.227,.472],[hoop,H-.163,.472],[hoop+.147,H-.227,.472],[hoop+.154,waist*H-.064,.472]],.025);
      box(trim,s*W*.216,waist*H-.045,(rz[3]+.436)/2,a*.926,.142,rz[3]-.352,.065);
      line(trim,bottom(s,rz[0]),bottom(s,rz[3]),.026);
    }else{
    put(glass,surface(sills.map((p,i)=>Array.from({length:6},(_,j)=>{
      const f=j/5,k=Math.sin(pi*i/20);
      return [lerp(p[0],D[0],f)+s*k*Math.sin(pi*f)*(gClass?.005:.024),
        lerp(p[1],D[1]+.025*k,f),lerp(p[2],lerp(C[2],D[2],i/20),f)];
    }))));
    curve(phantom||toyota||scorpio?alloy:trim,sills,.019);
    if(phantom||toyota||scorpio){
      curve(alloy,[...sills.slice(14,18),[s*width(rz[3]-.118)*.901,base(rz[3])+.043,rz[3]-.118],B],.012);
    }
    const topedge=Array.from({length:13},(_,i)=>[D[0],D[1]+.025*Math.sin(pi*i/12),lerp(C[2],D[2],i/12)]);
    curve(phantom?alloy:swift||roxx?trim:paint,topedge,.036);

    line(trim,bottom(s,zP),[C[0],C[1],zP],sport?.023:.048);
    if(limousine){
      line(trim,bottom(s,1.2),[D[0],D[1],1.2],.056);
      for(const z of [-.29,1.2]){
        curve(alloy,[[s*(width(z)*.93+.012),base(z),z],[s*(width(z)*.93+roofWidth*a)*.5+s*.021,(base(z)+D[1])*.5,z],[D[0],D[1],z]],.009);
      }
      line(gap,flank(s,1.2,step+.159),flank(s,1.2,waist*H-.023),.005);
      curve(alloy,sills,.012);
      for(let j=0;j<3;j++)line(alloy,flank(s,.49+j*.048,.771),flank(s,.427+j*.048,.886),.012);
    }
    const lead=bottom(s,lerp(rz[3],rz[0],sport?.257:.142));
    put(paint,surface([[lead,B],[[D[0],D[1],D[2]-.085],D]]));
    line(paint,lead,D,.035);
    line(paint,B,D,.052);
    if(truck&&!pickup)line(trim,bottom(s,b*.71),[C[0],C[1],b*.71],.042);
    if(index===13){
      const start=bottom(s,zP),end=bottom(s,rz[3]);
      const upper=[C[0],C[1],zP];
      put(paint,surface([[start,end],[upper,D]].map(row=>row.map(([x,y,z])=>[x+.025*s,y,z]))));
      line(trim,flank(s,zP,waist*H-.218),flank(s,b,waist*H-.218),.018);
    }
    }
    const x1=Math.max(rz[0]+.153,-b+arch+.066), x2=Math.min(zP,b-arch-.063);
    const seam=[...Array.from({length:10},(_,j)=>flank(s,x1,lerp(shoulder(x1)-.025,step+.17,j/9))),flank(s,x1+.063,step+.113),flank(s,x2-.042,step+.113),...Array.from({length:10},(_,j)=>flank(s,x2,lerp(step+.15,shoulder(x2)-.026,j/9)))];
    for(let k=1;k<seam.length;k++)line(gap,seam[k-1],seam[k],.005);
    const hz=x2-.124;
    box(trim,s*width(hz),buggy?waist*H-.153:shoulder(hz)-.083,hz,.024,.04,.18,.012);
    box(sport?trim:alloy,s*(width(hz)+.013),buggy?waist*H-.144:shoulder(hz)-.074,hz,.021,.022,.148,.008);
    if(!sport&&!muscle&&!pickup&&!open&&!is(8,16,18,25,26,28)){
      const rz2=b-.24;
      box(trim,s*width(rz2),shoulder(rz2)-.073,rz2,.026,.033,.17,.009);
      line(gap,flank(s,rz2+.13,shoulder(rz2)-.02),flank(s,rz2+.132,Math.min(shoulder(rz2)-.023,R+arch+.012)),.005);
    }
    if(index===3||pickup||is(2,16,17,28,31)){
      // Inlaid motorsport livery conforms to the changing flank camber.
      const band=pickup?.138:.081;
      for(const [lo,hi,material] of [[0,band,trim],[band+.021,band+.046,index===2?trim:alloy]]){
        const livery=Array.from({length:38},(_,j)=>{
          const t=j/37,z=lerp(-b+arch+.022,b-arch-.039,t), y=step+.094+(pickup?.226:.112)*Math.pow(t,3);
          return [lo,hi].map(dy=>{const a=flank(s,z,y+dy);a[0]+=s*.009;return a});
        });
        put(material,surface(livery));
      }
    }
    // Rolled rocker return and swept sill garnish.
    if(!roxx&&!gClass){
      const strip=Array.from({length:28},(_,j)=>{
        const z=lerp(-b+arch+.034,b-arch-.034,j/27),u=j/27;
        const h=step+.115+.095*u**3;
        return [0,.019,.044].map((offset,k)=>{
          const q=flank(s,z,h+offset);q[0]+=s*[.004,.017,.005][k]*Math.sin(pi*u);return q;
        });
      });
      put(sport?dark:paint,surface(strip));
    }
    if(truck&&!buggy&&!creta&&!innova&&!range){
      box(trim,s*(a+.018),step-.054,0,.143,.083,2*(b-arch-.04),.03);
      line(alloy,[s*(a+.066),step-.043,-b+arch+.02],[s*(a+.066),step-.043,b-arch-.02],.032);
      for(const k of [-1,1])line(trim,[s*(a+.038),step-.052,k*.519],[s*(a-.136),step+.039,k*.519],.037);
    }
    if(sport){
      const zz=b-arch-.104;
      put(trim,surface([[flank(s,zz-.488,step+.143),flank(s,zz-.056,waist*H-.213)],[flank(s,zz-.053,step+.112),flank(s,zz+.052,waist*H-.135)]].map(r=>r.map(([x,y,z])=>[x+s*.024,y,z]))));
      line(paint,flank(s,zz-.48,step+.136),[s*(width(zz)+.029),waist*H-.136,zz+.052],.017);
    }
    const mirror=batch(part(s<0?'Left mirror':'Right mirror',s*(a+.085),base(rz[0])+.113,rz[0]+.208));
    mirror.line(trim,[-s*.218,-.111,.045],[0,0,0],.029);
    mirror.box(truck?trim:paint,0,0,0,.219,truck?.16:.096,.142,.046,0,s*.17);
    mirror.box(trim,0,0,.044,.214,truck?.153:.089,.076,.033,0,s*.17);
    mirror.box(alloy,0,0,.084,.183,truck?.117:.062,.015,.007,0,s*.17);
    mirror.finish();
  }
  // Instrument panel, bolstered buckets, centre stack and steering wheel.
  const cabinZ=limousine?-.93:0;
  const dashY=H*waist-(buggy?.025:nano?.105:.049), dashZ=cabinZ-.89, posX=W*.176, driverX=real?posX:-posX;
  const eye=[driverX, Math.min(H-.155,dashY+(buggy?.393:.351)),cabinZ+.064];
  const wheelY=dashY-.175;
  // Cabin trim. Plastic mouldings in small city cars, stitched fascia and
  // veneered beltline in saloons, exposed accessory rail in sand rails.
  const luxury=range||phantom||limousine||index===23;
  const fascia=luxury?mat('Veneer',0x65371c,.22,.11):buggy?paint:dark;
  box(fascia,0,dashY-.074,dashZ+.218,a*1.585,.056,.017,.006);
  for(let j=-12;j<=12;j++)line(luxury?alloy:trim,[j*.041,dashY-.102,dashZ+.224],[j*.041+.021,dashY-.102,dashZ+.224],.0018,4);
  if(luxury||creta||innova){
   box(trim,-driverX*.255,dashY+.049,dashZ+.253,.342,.178,.031,.012);
   box(gap,-driverX*.255,dashY+.049,dashZ+.272,.321,.159,.011,.005);
   for(let j=0;j<4;j++){
    const x=-driverX*.255-.112+.074*j;
    box(dark,x,dashY+.075,dashZ+.282,.058,.047,.007,.003);
    line(j===1?lights:alloy,[x-.016,dashY+.046,dashZ+.284],[x+.016,dashY+.046,dashZ+.284],.002);
   }
  }
  if(buggy)for(const s of [-1,1]){
   line(paint,[s*a*.736,dashY+.022,dashZ+.152],[s*a*.636,dashY+.015,dashZ-.176],.018);
   for(let i=0;i<3;i++)line(i===0?red:alloy,[s*(.091+i*.032),dashY-.022,dashZ+.246],[s*(.091+i*.032),dashY,dashZ+.281],.007);
  }

  if(index>=38){
    const lip=Math.min(dashY+.03,base(noseEnd)-.04);
    put(trim,surface([[[-a*.85,lip,noseEnd],[a*.85,lip,noseEnd]],[[-a*.83,dashY-.012,dashZ+.083],[a*.83,dashY-.012,dashZ+.083]]]));
  }else box(trim,0,dashY-.106,(noseEnd+dashZ)/2,a*1.71,.302,Math.abs(noseEnd-dashZ)+.239,.051);
  box(trim,0,dashY-.226,tailStart,a*1.73,.451,.173,.043);
  box(trim,0,dashY-.26,index>=38?dashZ+.096:dashZ,a*1.61,.447,index>=38?.146:.296,.045);
  box(trim,0,dashY,index>=38?dashZ+.126:dashZ,a*1.69,.146,index>=38?.166:.418,.057);
  box(dark,0,dashY-.021,dashZ+.19,a*1.66,.033,.051,.008);
  box(gap,driverX,dashY+.051,dashZ+.213,.413,.168,.061,.03);
  // Curved binnacle, leather fascia, HVAC vents and metal trim.
  curve(trim,[
    [driverX-.221,dashY+.012,dashZ+.193],[driverX-.191,dashY+.122,dashZ+.203],[driverX-.085,dashY+.141,dashZ+.198],
    [driverX+.085,dashY+.141,dashZ+.198],[driverX+.191,dashY+.122,dashZ+.203],[driverX+.221,dashY+.012,dashZ+.193]],.018);
  box(leather,0,dashY-.114,dashZ+.187,a*1.61,.134,.048,.021);
  line(alloy,[-a*.796,dashY-.043,dashZ+.218],[a*.796,dashY-.043,dashZ+.218],.005);
  for(const x of [-a*.687,a*.687]){
    box(gap,x,dashY-.021,dashZ+.221,.132,.081,.033,.016);
    for(let n=-2;n<=2;n++)box(dark,x,dashY-.021+n*.013,dashZ+.239,.12,.005,.01);
    box(alloy,x,dashY-.022,dashZ+.247,.03,.009,.011);
  }
  const passengerX=-driverX;
  box(gap,passengerX,dashY-.023,dashZ+.222,.292,.044,.013);
  for(let n=-1;n<=1;n++)box(dark,passengerX,dashY-.023+n*.012,dashZ+.229,.279,.005,.006);
  for(const k of [-1,1]){
    const y=base(rz[0])+.032;
    line(trim,[k*.33,y,rz[0]+.009],[k*.27-.19,y+.034,rz[0]-.003],.009);
    line(trim,[k*.27-.29,y+.03,rz[0]],[k*.27+.144,y+.04,rz[0]],.011);
  }
  box(gap,0,dashY-.033,dashZ+.23,.283,.18,.034,.014);
  const digital=mat('LCD',0x145369,.17,.2,0x13bbfc,.52),dialRed=mat('Instrument needles',0xd02c12,.34,.12,0xff3015,.84);
  const tach=[],band=part('Power',-.113,dashY+.021,dashZ+.249,false),bar=batch(band);
  bar.box(digital,.109,0,0,.218,.012,.004);bar.finish();
  const cap=c.maxKmh?Math.ceil((c.maxKmh+20)/20)*20:truck?240:400;
  const uprights=[],screenPanel=part('Instruments',driverX,dashY+.05,dashZ+.249,false);
  screenPanel.rotation.x=-.155;
  let readout;
  if(typeof document!=='undefined'&&typeof HTMLCanvasElement!=='undefined'){
    const lcd=document.createElement('canvas');lcd.width=288;lcd.height=128;
    const ctx=lcd.getContext('2d');
    if(ctx){
      const display=new T.CanvasTexture(lcd);display.colorSpace=T.SRGBColorSpace;
      display.minFilter=T.LinearFilter;display.generateMipmaps=false;
      const face=new T.Mesh(new T.PlaneGeometry(.117,.067),new T.MeshBasicMaterial({map:display,toneMapped:false}));
      face.position.z=.014;screenPanel.add(face);
      let last='';
      readout=(speed,gear)=>{
        const key=speed+' / '+gear;
        if(key===last)return;
        last=key;
        ctx.fillStyle='#030811';ctx.fillRect(0,0,288,128);ctx.textAlign='center';
        ctx.fillStyle='#f9fcff';ctx.font='bold 90px sans-serif';ctx.fillText(speed,95,83,174);
        ctx.fillStyle='#42dbff';ctx.font='bold 32px sans-serif';ctx.fillText('km/h',95,121);
        ctx.fillRect(199,13,3,102);ctx.font='bold 60px sans-serif';ctx.fillText(gear===-1?'R':gear||'N',246,81);
        display.needsUpdate=true;
      };
    }
  }
  function setGauges(kmh,rpm,gear=0){
    readout?.(Math.round(kmh||0),gear);
    for(const [wheel,caliper] of uprights)caliper.rotation.x=-wheel.rotation.x;
    const rev=T.MathUtils.clamp((rpm||0)/c.rpm,0,1);
    tach[0].rotation.z=2.21-4.42*T.MathUtils.clamp((kmh||0)/cap,0,1);
    tach[1].rotation.z=2.21-4.42*rev;
    band.scale.x=Math.max(.003,rev);
  }
  for(let i=0;i<6;i++){
    box(dark,-.093+i*.038,dashY-.022,dashZ+.249,.029,.012,.003);
    box(dark,-.093+i*.038,dashY-.055,dashZ+.249,.029,.012,.003);
  }
  box(paint,0,dashY-.091,dashZ+.25,.191,.003,.003);
  box(dark,0,dashY+.02,dashZ+.248,.217,.015,.004);
  for(const s of [-1,1]){
    const x=s*posX,seatZ=cabinZ+.089;
    box(trim,x,step+.24,seatZ,.484,.145,.539,.062);
    box(trim,x,H*.504,seatZ+.245,.49,H*.489,.178,.063,-.18);
    box(trim,x,H*.80,seatZ+.32,.289,.234,.143,.061,-.15);
    box(leather,x,H*.56,seatZ+.155,.343,H*.347,.064,.031,-.18);
    box(leather,x,step+.301,seatZ-.041,.354,.043,.451,.019);
    for(const k of [-1,1]){
      const harness=buggy||sport?red:trim;
      const x0=x+k*.145;
      line(harness,[x0,H*.718,seatZ+.092],[x+k*.085,step+.342,seatZ-.003],buggy?.022:.009);
      line(alloy,[x+k*.077,H*.658,seatZ+.287],[x+k*.077,H*.77,seatZ+.313],.01);
    }
    for(let n=-3;n<=3;n++){
      const y=H*(.56+n*.038);
      line(trim,[x-.158,y,seatZ+.122-(y-H*.56)*.182],[x+.158,y,seatZ+.122-(y-H*.56)*.182],.0026,4);
    }
    for(const f of [-1,1])box(trim,x+f*.209,H*.49,seatZ+.116,.099,H*.381,.155,.047,-.16);
  }
  box(trim,0,H*.332,-.05,.211,.246,1.212,.035);
  box(gap,0,H*.416,-.28,.133,.084,.304,.022);
  line(dark,[0,H*.416,-.28],[0,H*.416+.135,-.243],.024,12);
  box(leather,0,H*.416+.142,-.24,.071,.067,.088,.028);
  box(alloy,0,H*.416+.174,-.24,.05,.009,.062,.004);
  for(const z of [-.056,.072])put(dark,new T.TorusGeometry(.046,.007,6,20),0,H*.332+.123,z,new T.Quaternion().setFromAxisAngle(V(1,0,0),pi/2));
  if(limousine){
   // Partition behind the driver, separate cabin and reading lights.
   box(trim,0,H*.47,-.464,a*1.56,H*.409,.113,.031);
   box(glass,0,H*.795,-.463,a*1.578,H*.309,.044,.009);
   for(const s of [-1,1]){
    box(fascia,s*.64,.891,.76,.264,.082,.671,.022);
    line(lights,[s*.43,H-.145,.592],[s*.43,H-.145,1.634],.009);
    for(let k=0;k<3;k++)box(alloy,s*.671,.96,.559+k*.094,.054,.12,.061,.024);
   }
  }
  const steeringWheel=part('Steering wheel',driverX,wheelY,cabinZ-.482,false), steering=batch(steeringWheel);
  steering.put(trim,new T.TorusGeometry(.155,.018,8,36));
  steering.box(paint,0,.155,0,.023,.038,.038,.008);
  line(trim,[driverX,wheelY,cabinZ-.482],[driverX,dashY-.141,dashZ+.06],.048,10);
  for(const k of [-1,1]){
    const x=k*.097;
    line(trim,[driverX,wheelY,cabinZ-.535],[driverX+k*.19,wheelY+.035,cabinZ-.56],.012,8);
    steering.box(alloy,x,.018,.011,.082,.043,.032,.01,0,0,k*.115);
    steering.box(trim,x,.018,.026,.076,.036,.019,.007);
    for(const j of [-1,0,1])steering.box(dark,x+j*.019,.018,.037,.015,.018,.01);
    steering.curve(leather,[[k*.142,-.055,0],[k*.155,0,0],[k*.143,.064,0]],.021);
  }
  steeringWheel.rotation.order='XYZ';steeringWheel.rotation.x=-.26;
  for(const s of [-1,1]){
    put(alloy,new T.TorusGeometry(.061,.004,5,32),driverX+s*.129,dashY+.052,dashZ+.246);
    const cx=driverX+s*.129, cy=dashY+.052,cz=dashZ+.251;
    for(let j=0;j<=14;j++){
      const angle=-2.21+j*4.42/14;
      const dx=Math.sin(angle),dy=Math.cos(angle);
      const length=j%2?.047:.04;
      line(j>11?red:digital,[cx+dx*length,cy+dy*length,cz],[cx+dx*.055,cy+dy*.055,cz],.0019,4);
    }
    const needle=part(s<0?'Speed':'Tachometer',cx,cy,cz+.004,false), pointer=batch(needle);
    pointer.line(dialRed,[0,-.009,0],[0,.046,0],.0032,5);
    pointer.line(alloy,[0,0,0],[0,0,.006],.006,8);
    pointer.finish();tach.push(needle);
  }
  setGauges(0,0);
  steering.box(trim,0,0,0,.124,.112,.082,.035);
  for(const a0 of [0,pi,1.5*pi])steering.line(dark,[0,0,0],[.151*Math.cos(a0),.151*Math.sin(a0),0],.024);
  steering.box(alloy,0,0,.041,.041,.028,.009,.004);steering.finish();

  // Recessed fascia and individual LED signatures.
  const fw=width(-d),rw=width(d),fy=belt(-d)-.077,ry=belt(d)-.104;
  const front=batch(part('Front bumper',0,step+.105,-d)),rear=batch(part('Rear bumper',0,step+.115,d));
  // Six hand-built fascia sets. Profiles use measurements from the chassis
  // table, with trim and lettering in model space. No external meshes or decals.
  if(real){
    const ring=(material,x,y,z,rx,ry,thick=.008)=>{
      const g=new T.TorusGeometry(1,thick/rx,6,32);
      g.scale(rx,ry,rx);put(material,g,x,y,z);
    };
    function stroke(m,coords,z,size=.009){
      for(let j=1;j<coords.length;j++)
        line(m,[...coords[j-1],z],[...coords[j],z],size,6);
    }
    // Compact raised silver boot lettering, each point a local pen position.
    function label(str,x,y,z,h=.034,m=alloy){
      const pts=[[-1,1],[-1,0],[1,1],[1,0],[-1,-1],[0,-1],[1,-1],[0,1],[0,0]];
      const glyph={
        A:'476,13',M:'40826',F:'204,13',G:'204638',R:'40231,86',C:'2046',
        S:'201364',H:'04,26,13',D:'4073654',X:'06,24',U:'0462',N:'4062',E:'2046,13',
        O:'02640',T:'02,75',I:'75',W:'04862',P:'40231',6:'204631',3:'0264,13',
        V:'052',L:'046',B:'402364,13',K:'04,216',Y:'082,85',J:'264'
      };
      [...str].forEach((ch,i)=>{
        for(const path of (glyph[ch]||'').split(',')){
          stroke(m,[...path].map(id=>[x+Math.sign(z)*((i-(str.length-1)/2)*1.04+pts[id][0]*.343)*h,y+pts[id][1]*.5*h]),z,h*.086);
        }
      });
    }
    function emblem(kind,x,y,z,r){
      const dir=Math.sign(z);
      if(kind==='star'){
        ring(alloy,x,y,z,r,r,r*.064);
        for(const t of [0,pi*2/3,pi*4/3]){
          const dx=Math.sin(t),dy=Math.cos(t);
          put(alloy,surface([[[x-r*.092*dy,y+r*.092*dx,z],[x+r*.092*dy,y-r*.092*dx,z]],[[x+dx*r,y+dy*r,z],[x+dx*.87*r,y+dy*.87*r,z+dir*.011]]]));
          line(alloy,[x,y,z+dir*.014],[x+dx*r,y+dy*r,z],r*.037,6);
        }
      }else if(kind==='oval'){
        ring(alloy,x,y,z,r,.68*r,r*.115);
        ring(alloy,x,y,z,r*.328,.61*r,r*.084);
        ring(alloy,x,y+.215*r,z,r*.718,.268*r,r*.076);
      }else if(kind==='twin'){
        for(const k of [-1,1])stroke(alloy,[[x+k*r*.22,y-r*.51],[x+k*r*.81,y+r*.201],[x+k*r,y+r*.493],[x+k*r*.143,y+.043*r],[x+k*r*.095,y-r*.223]],z,r*.107);
      }else if(kind==='swift'){
        stroke(alloy,[[x+r*.67,y+r*.512],[x,y+r],[x-r*.746,y+.461*r],[x+r*.746,y-.41*r],[x,y-r],[x-.68*r,y-.476*r]],z,.208*r);
      }else{
        box(alloy,x,y,z,.069,.11,.011,.003);
        box(trim,x,y,z+dir*.006,.056,.091,.009);
        for(const k of [-1,1]){
          const cx=x+k*.006,cy=y-k*.007;
          stroke(alloy,[[cx-.011,cy-.023],[cx-.011,cy+.023],[cx+.009,cy+.023],[cx+.013,cy+.014],[cx+.008,cy+.001],[cx-.011,cy+.001]],z+dir*.014,.0029);
          stroke(alloy,[[cx,cy+.001],[cx+.016,cy-.023]],z+dir*.014,.0031);
        }
      }
    }
    const f=-d,r=d, upper=belt(f),lower=step+.15;
    if(index>=38&&!cullinan){
      const name=['NANO','ALTO','WAGON R','CRETA','INNOVA','RANGE ROVER','REGENT','DUNE','RAID'][index-38];
      const lamps=mat('Graphite lens',0x1d2633,.113,.512);
      const bright=mat('Chrome bezel',0xe6edf4,.167,.839);
      const small=nano||alto||wagon;
      const inlay=limousine||range||innova?bright:dark;
      front.box(buggy?trim:paint,0,.04,.012,fw*2.017,.249,.151,.037);
      front.box(trim,0,-.063,-.013,fw*1.919,.063,.17,.012);
      rear.box(buggy?trim:paint,0,.04,.011,rw*2.011,.247,.144,.052);
      rear.box(trim,0,-.067,.037,rw*1.78,.059,.154,.018);
      for(const k of [-1,1]){
        rear.box(brakes,k*rw*.757,.037,.101,.16,.021,.008,.003);
        if(!small){
          rear.box(bright,k*.573,-.003,.123,.154,.066,.042,.012);
          rear.box(gap,k*.573,-.003,.145,.128,.047,.012,.004);
        }
      }
      const gw=fw*(nano?.44:alto?.59:creta?.618:range?.568:buggy?.795:.492);
      const gh=nano?.086:alto?.252:wagon?.14:creta?.289:innova?.388:range?.189:limousine?.397:.184;
      const gy=upper-(nano?.246:alto?.277:wagon?.141:creta?.228:innova?.234:range?.176:limousine?.237:.159);
      box(inlay,0,gy,f-.036,gw*2+.045,gh+.049,.11,.021);
      box(gap,0,gy,f-.047,gw*2,gh,.106,.031);
      if(limousine){
        for(let k=-10;k<=10;k++)box(alloy,k*gw/11,gy,f-.113,.016,gh,.012);
        ring(bright,0,gy,f-.135,.054,.054,.009);
      }else{
        const count=Math.max(1,Math.floor(gh/.046));
        for(let j=0;j<count;j++){
          const yy=gy+gh*((j+.5)/count-.5);
          box(innova||range?alloy:dark,0,yy,f-.111,gw*1.966,.011,.012);
        }
        if(creta||range||buggy)for(let i=-7;i<=7;i++)
          box(innova||range?alloy:dark,i*gw/8,gy,f-.109,.017,gh,.013,0,0,0,.22);
        if(!nano&&!buggy){
          if(innova)emblem('oval',0,gy+.025,f-.136,.064);
          else if(alto||wagon)emblem('swift',0,gy+.008,f-.128,.043);
          else ring(bright,range?-.338:0,gy,f-.129,.064,.029);
        }
      }
      if(range||creta){
        line(lights,[-.71*fw,fy+.026,f-.097],[.71*fw,fy+.026,f-.097],.008);
        label(name,0,upper+.013,f-.024,.041);
      }
      if(nano||alto||wagon)label(name,-.262,ry-.067,r+.056,.031);
      else if(!range)label(name,0,ry-.104,r+.056,.043);
      for(const k of [-1,1]){
        const sx=k*fw,tx=k*rw;
        const x=sx*(small?.73:innova?.757:buggy?.739:.749);
        if(buggy){
          for(const q of [.64,.813]){
            const cx=sx*q;
            line(trim,[cx,fy,f-.082],[cx,fy,f-.148],.087,16);
            ring(bright,cx,fy,f-.151,.074,.074);
            line(lights,[cx,fy,f-.15],[cx,fy,f-.155],.061,16);
          }
          front.line(alloy,[0,-.075,-.139],[k*.679,-.075,-.139],.037);
          front.line(alloy,[k*.679,-.075,-.139],[k*.809,.085,-.072],.037);
          const rail=[k*a*roofWidth,H-.037,rz[2]];
          if(k===1)line(trim,rail,[-rail[0],H-.037,rz[2]],.043);
          if(k===1)line(trim,[k*a*roofWidth,H-.03,rz[1]],[-k*a*roofWidth,H-.03,rz[1]],.035);
          for(let j=0;j<3;j++){
            const xx=k*(j+.5)*.176;
            box(trim,xx,H+.005,rz[1],.17,.08,.112,.017);
            for(const n of [-1,0,1])box(lights,xx+n*.047,H+.006,rz[1]-.059,.035,.031,.005);
          }
          if(desert&&k===1)box(trim,0,H-.034,(rz[1]+rz[2])*.5,1.34,.041,rz[2]-rz[1]+.094,.009);
          const rearBar=[k*a*.451,H*.58,b+.027];
          line(trim,rail,rearBar,.029);
          for(const z of [-b,b]){
            // Open truss suspension and coil-over sleeves.
            const top=[k*a*.734,shoulder(z)-.075,z],bottom=[k*track*.48,R,z];
            line(dark,bottom,top,.041,10);
            for(let n=1;n<=6;n++)put(red,new T.TorusGeometry(.046,.008,4,12),lerp(bottom[0],top[0],n/7),lerp(R,top[1],n/7),z,new T.Quaternion().setFromAxisAngle(V(1,0,0),pi/2));
          }
          box(trim,tx*.699,ry,r+.036,.303,.143,.075,.024);
          for(let j=0;j<3;j++)line(brakes,[tx*.7+.086*(j-1),ry,r+.063],[tx*.7+.086*(j-1),ry,r+.086],.033,10);
          for(let n=0;n<4;n++){
            const z=b+(-.144+n*.096);
            box(trim,k*.265,crown(.34,z)+.046,z,.365,.074,.051,.012,-.076);
          }
        }else{
          const y=fy-(small?.046:range?.035:creta?.075:.012), w=fw*(nano?.291:creta?.308:.407),h=nano?.203:alto?.141:range?.095:creta?.205:.124;
          const angle=k*(nano?.439:alto?.279:wagon?.116:range?.004:.089);
          box(lamps,x,y,f-.034,w,h,.079,.034,0,0,angle);
          for(const n of [-1,1]){
            const xx=x+k*w*n*.202,yy=y+.011*n;
            const rad=Math.min(.057,w*.203,h*.354);
            line(dark,[xx,yy,f-.067],[xx,yy,f-.084],rad,16);
            line(lights,[xx,yy,f-.082],[xx,yy,f-.085],rad*.727,16);
          }
          stroke(lights,[[x-k*w*.428,y+h*.216],[x+k*w*.12,y+h*.326],[x+k*w*.458,y+h*(range?.341:.423)]],f-.085,range?.008:.011);
          if(creta||wagon)stroke(lights,[[x+k*w*.451,y+h*.42],[x+k*w*.451,y-h*.261],[x+k*w*.315,y-h*.357]],f-.085,.012);
          box(indicators,x+k*w*.38,y-h*.223,f-.08,.037,.019,.014);
          if(!small){
            front.box(dark,sx*.752,.106,-.076,.205,.128,.046,.017);
            front.box(lights,sx*.752,.119,-.104,.122,.022,.012);
          }
          if(nano||wagon){
            const zz=rz[3]+.019;
            const low=[k*width(zz)*.906,H*.589,zz],high=[k*roofWidth*a,H*.895,rz[2]+.059];
            line(trim,low,high,.084,8);
            line(brakes,[low[0],low[1],low[2]+.065],[high[0],high[1],high[2]+.065],.034,8);
            box(lamp,.844*tx,ry,r+.042,.137,.218,.068,.023);
            box(brakes,.844*tx,ry+.031,r+.077,.093,.071,.012,.008);
          }else if(range){
            line(trim,[tx*.896,ry-.174,r+.033],[tx*.896,ry+.085,r+.033],.048);
            for(const n of [-1,1])box(brakes,tx*.896+.018*n,ry-.053,r+.089,.009,.232,.006);
          }else{
            const yy=ry+.011;
            box(lamp,tx*.721,yy,r+.031,rw*.524,limousine?.169:.122,.072,.026);
            for(const n of [-1,1])stroke(brakes,[[tx*.491,yy+n*.015],[tx*.78,yy+n*.032],[tx*.919,yy+n*.025+.028]],r+.081,.011);
            if(creta)line(brakes,[tx*.891,yy-.083,r+.083],[tx*.891,yy+.083,r+.083],.012);
          }
          if(creta||wagon||innova)line(trim,[k*a*.732,H+.007,rz[1]+.065],[k*a*.732,H+.007,rz[2]-.055],.019);
        }
        box(reverse,tx*.65,ry-.049,r+.084,.082,.018,.013);
        box(indicators,tx*.853,ry-.036,r+.085,.063,.016,.012);
      }
      if(!buggy){
        if(range||creta||innova||limousine)box(range?trim:alloy,0,ry+.009,r+.026,rw*1.347,range?.133:.049,.052,.008);
        if(creta)box(brakes,0,ry+.021,r+.074,rw*.992,.018,.019);
        if(range)label(name,0,ry+.016,r+.072,.034,bright);
        if(!limousine){
          box(roof,0,H-.035,rz[2]+.047,a*1.556,.056,.174,.027,-.056);
          box(brakes,0,H-.045,rz[2]+.14,.274,.012,.009);
        }
      }

    }else{
    const blunt=gClass||roxx;
    const mid=(upper+lower)/2;
    front.box(blunt?trim:paint,0,.018,.016,fw*2.044,.201,.14,.033);
    front.box(trim,0,-.074,-.025,fw*1.854,.036,.122,.017);
    if(!phantom){
      const span=swift?.811:gClass?1.106:1.014;
      const center=swift?.083:blunt?.129:.144;
      front.box(trim,0,center,-.069,span,swift?.113:.168,.066,.029);
      for(const delta of [-.043,0,.043])front.box(gap,0,center+delta,-.105,span-.078,.018,.014);
      front.box(blunt?alloy:dark,0,-.041,-.079,span+.171,.031,.071,.013);
      if(blunt)front.box(trim,0,.288,-.018,.94,.209,.056,.018);
    }
    rear.box(blunt?trim:paint,0,.037,.019,rw*2.013,.211,.147,.042);
    rear.box(trim,0,-.064,.029,rw*1.932,.062,.132,.024);
    rear.box(truck?dark:trim,0,-.029,.089,rw*1.18,.085,.041,.015);
    for(const side of [-1,1]){
      const sx=side*fw,tx=side*rw;
      rear.box(brakes,tx*.803,.037,.104,.169,.029,.012,.006);
      if(!phantom&&!swift){
        line(roof,[side*a*.723,H+.017,rz[1]+.11],[side*a*.723,H+.017,rz[2]-.093],.023);
        box(trim,side*a*.997,step+.104,0,.079,.119,2*(b-arch),.022);
      }
      if(blunt){
        const waistY=base(.1)-.135;
        box(trim,side*a*.985,waistY,0,.032,.059,1.84*b,.011);
        for(const zz of [-b+arch+.08,.014]){
          for(const yy of [.561,waistY-.086])box(paint,side*a*.973,yy,zz,.069,.048,.083,.014);
        }
        for(const zz of [-b,b]){
          const lip=Array.from({length:25},(_,i)=>{
            const ang=pi*i/24;
            return [[side*(a-.071),R+(arch+.054)*Math.sin(ang),zz-(arch+.06)*Math.cos(ang)],[side*(a+.047),R+(arch+.035)*Math.sin(ang),zz-(arch+.039)*Math.cos(ang)],[side*(a+.048),R+arch*Math.sin(ang),zz-arch*Math.cos(ang)]];
          });
          put(roxx?trim:paint,surface(lip));
        }
        line(trim,[side*.701,base(0),.637],[side*roofWidth*a,H-.08,.637],.045);
      }
      if(gClass){
        for(const zz of [.461,.621]){
          line(alloy,[side*(a-.114),step+.002,zz],[side*(a+.148),step+.002,zz],.06,20);
          line(gap,[side*(a+.148),step+.002,zz],[side*(a+.153),step+.002,zz],.046,20);
        }
        box(trim,side*.766,upper+.041,f+.256,.163,.085,.224,.031);
        box(reverse,side*.766,upper+.078,f+.229,.135,.049,.155,.013);
      }
      if(phantom){
        line(alloy,[side*a*.96,base(0)-.06,-b+.127],[side*a*.96,base(0)-.06,b-.164],.007);
        box(alloy,side*.973,base(0)-.103,.152,.027,.037,.208,.013);
        box(alloy,side*.972,base(0)-.103,-.106,.027,.037,.208,.013);
        box(alloy,side*.957,step+.033,0,.051,.036,wb-.758,.011);
      }
      // Each body has its own headlamp lens, turn signal and air inlet.
      if(blunt){
        const x=sx*.784,y=upper-.183;
        box(roxx?paint:trim,x,y,f-.021,.346,.335,.073,.042);
        line(trim,[x,y,f-.043],[x,y,f-.083],.149,32);
        line(glass,[x,y,f-.081],[x,y,f-.089],.124,32);
        ring(lights,x,y,f-.095,.115,.115,.012);
        line(alloy,[x,y,f-.089],[x,y,f-.102],.064,18);
        line(lights,[x,y,f-.102],[x,y,f-.108],.039,16);
        box(lights,x,y,f-.108,.196,.015,.009);
        box(trim,sx*.796,lower+.032,f-.064,.247,.132,.146,.035);
        box(reverse,sx*.796,lower+.032,f-.139,.162,.029,.013);
      }else if(phantom){
        box(trim,sx*.711,upper-.116,f-.025,.424,.16,.073,.024);
        box(glass,sx*.711,upper-.116,f-.069,.352,.124,.041,.014);
        box(lights,sx*.723,upper-.071,f-.087,.339,.015,.019,.006);
        for(const delta of [-.064,.064])box(reverse,sx*.725+delta,upper-.134,f-.092,.099,.059,.019,.007);
        box(gap,sx*.704,lower+.085,f-.026,.374,.119,.085,.026);
        box(alloy,sx*.704,lower+.094,f-.067,.347,.022,.011);
      }else{
        const x=sx*(swift?.742:.746),y=upper-(swift?.078:.117);
        const slope=swift?.296:toyota?.145:.055;
        box(trim,x,y,f-.014,.427,swift?.167:.147,.094,.035,0,0,slope*side);
        const dy=side*Math.sin(slope);
        for(const dt of [-.091,.061]){
          line(dark,[x+dt,y+dy*dt,f-.059],[x+dt,y+dy*dt,f-.079],.055,16);
          line(lights,[x+dt,y+dy*dt,f-.081],[x+dt,y+dy*dt,f-.088],.034,18);
        }
        box(lights,x,y-.048,f-.084,.341,.017,.011,.005,0,0,slope*side);
        for(const dx of [-.091,.061]){
          ring(alloy,x+dx,y+dy*dx,f-.088,.048,.048,.0045);
          ring(lights,x+dx,y+dy*dx,f-.092,.024,.024,.004);
        }
        box(indicators,x+side*.168,y+.031,f-.066,.044,.023,.014);
        box(trim,sx*.789,lower+.071,f-.035,.204,swift?.091:.184,.114,.026);
        box(lights,sx*.789,lower+.047,f-.094,.133,.016,.011);
        if(scorpio)stroke(lights,[[sx*.708,lower+.164],[sx*.901,lower+.175],[sx*.888,lower+.023]],f-.089,.015);
      }

      // Dedicated rear lighting and boot profiles.
      if(toyota){
        const y=base(d)-.063;
        box(trim,tx*.674,y,d+.036,.501,.134,.065,.02,0,0,side*.121);
        box(lamp,tx*.679,y,d+.073,.455,.107,.021,.01,0,0,side*.121);
        stroke(brakes,[[tx*.396,y-.008],[tx*.845,y+.043],[tx*.916,y+.052],[tx*.843,y-.016],[tx*.606,y-.039]],d+.087,.012);
        for(let k=0;k<6;k++)box(brakes,tx*(.537+.043*k),y+.015+k*.004,d+.09,.018,.024,.009,0,0,0,side*.225);
        const lip=Array.from({length:13},(_,k)=>{
          const t=k/12,z=d-.323*(1-t),x=side*(width(z)+.003);
          return [[x,y+.048+.069*(1-t),z],[x+side*.003,y+.034-.062*t,z]];
        });
        put(lamp,surface(lip));curve(brakes,lip.map(q=>q[0]),.009);
        box(reverse,tx*.665,y-.006,d+.088,.169,.014,.013,0,0,0,.108*side);
      }else if(phantom){
        const x=tx*.822,y=base(d)-.149;
        box(alloy,x,y,d+.029,.182,.246,.063,.028);
        box(lamp,x,y,d+.057,.153,.216,.033,.021);
        box(trim,x,y,d+.078,.103,.147,.015,.007);
        box(brakes,x,y,d+.087,.087,.127,.007);
        box(reverse,x,y-.077,d+.092,.127,.023,.008);
        rear.box(alloy,tx*.734,-.016,.11,.207,.072,.058,.016);
        rear.box(trim,tx*.734,-.016,.144,.181,.048,.012,.006);
      }else if(gClass){
        const x=tx*.75,y=step+.173;
        box(trim,x,y,d+.072,.341,.134,.086,.024);
        box(lamp,x,y,d+.114,.313,.112,.026,.009);
        for(const k of [-1,1]) box(brakes,x,y+k*.033,d+.133,.264,.015,.011);
        box(reverse,x,y,d+.133,.211,.013,.009);
      }else if(roxx){
        const x=tx*.816,y=base(d)-.22;
        box(trim,x,y,d+.041,.21,.259,.094,.034);
        box(lamp,x,y,d+.093,.156,.223,.027,.012);
        box(gap,x,y,d+.109,.101,.161,.009,.004);
        stroke(brakes,[[x-side*.051,y-.083],[x+side*.051,y-.083],[x+side*.051,y+.083],[x-side*.051,y+.083]],d+.123,.013);
        box(reverse,x,y,d+.119,.088,.044,.019);
      }else if(swift){
        const x=tx*.775,y=base(d)-.108;
        box(trim,x,y,d+.027,.252,.208,.093,.036);
        box(lamp,x,y,d+.073,.207,.166,.028,.012);
        box(gap,x,y,d+.085,.153,.111,.021,.01);
        stroke(brakes,[[x+side*.087,y+.062],[x-side*.081,y+.062],[x-side*.081,y-.057],[x+side*.087,y-.057]],d+.101,.012);
        box(reverse,x,y,d+.105,.132,.025,.021);
        if(side<0)line(paint,[-a+.031,.786,b+.183],[-a-.008,.786,b+.183],.066,24);
      }else{
        const x=tx*.875,y=base(d)-.046;
        box(trim,x,y-.024,d+.033,.187,.289,.084,.029);
        box(lamp,x,y-.024,d+.073,.154,.257,.028,.01);
        box(reverse,x,y-.047,d+.095,.132,.047,.013);
        const corner=[side*roofWidth*a,H-.068,rz[2]+.026];
        const elbow=[x,y+.063,d+.063];
        line(gap,corner,elbow,.069);
        line(brakes,[corner[0]+.026*side,corner[1],corner[2]+.061],[x+.03*side,y+.052,d+.115],.021);
        stroke(brakes,[[x+side*.027,y+.081],[x+side*.042,y-.124],[x-side*.041,y-.124]],d+.118,.019);
      }
      if(toyota||swift||scorpio){
        const y=step+.26;
        // Fold into the lower diffuser, with a polished exhaust finisher.
        rear.box(trim,tx*.764,-.039,.091,.39,.104,.044,.022,0,0,.088*side);
        rear.box(alloy,tx*.764,-.058,.117,.258,.024,.035,.01);
        if(!swift||side===1){
          rear.line(disc,[tx*.706,-.076,-.109],[tx*.706,-.073,.124],.048,18);
          rear.line(gap,[tx*.706,-.073,.124],[tx*.706,-.073,.131],.038,18);
        }
        // Pressed waist on the tailgate and a wraparound park light.
        const span=rw*(swift?.52:.59);
        const contour=Array.from({length:14},(_,i)=>{
          const u=i/13,x=side*span*u,level=y+.25+.045*u**3;
          return [[x,level,d+.008],[x,level-.038,d+.023],[x,y+.11,d+.018],[x,y+.065,d+.005]];
        });
        put(paint,surface(contour));
        box(trim,tx*.922,step+.291,d+.021,.05,.239,.067,.02,0,0,-side*.103);
        box(brakes,tx*.922,step+.297,d+.055,.016,.157,.009,0,0,0,-side*.103);
      }
      if(!blunt){
        const xx=tx*(swift?.571:.632);
        line(gap,[xx,step+.261,d+.009],[xx,base(d)-.053,d+.009],.005);
        line(gap,[xx,step+.261,d+.009],[0,step+.261,d+.009],.005);
      }
    }
    // Radiator shutters and emblems.
    if(phantom){
      box(alloy,0,mid,f-.036,.881,upper-lower+.073,.127,.031);
      box(gap,0,mid-.028,f-.102,.763,upper-lower-.094,.043,.022);
      for(let i=-9;i<=9;i++)box(alloy,i*.039,mid-.028,f-.139,.012,upper-lower-.102,.012);
      emblem('rr',0,upper-.019,f-.143,.072);
      line(alloy,[0,upper+.027,f-.044],[0,upper+.128,f-.061],.014);
      for(const sign of [-1,1])line(alloy,[0,upper+.108,f-.062],[sign*.039,upper+.147,f+.014],.013);
      emblem('rr',0,base(d)-.121,d+.053,.086);
      box(alloy,0,base(d)-.203,d+.031,1.214,.026,.047);
      if(cullinan){
       box(roof,0,H-.042,rz[2]+.045,a*1.55,.052,.192,.019)
       box(brakes,0,H-.06,rz[2]+.145,.413,.016,.013)
       for(const u of [-1,1]){
        line(alloy,[u*a*.91,step+.015,-b+.395],[u*a*.91,step+.015,b-.395],.021)
        box(lamp,u*a*.778,base(d)-.143,d+.058,.148,.278,.037,.019)
       }
      }
    }else if(blunt){
      if(gClass){
        box(trim,0,upper-.182,f-.041,.986,.354,.063,.026);
        for(let j=-7;j<=7;j++)box(alloy,j*.062,upper-.182,f-.078,.018,.326,.019);
        line(gap,[0,upper-.182,f-.079],[0,upper-.182,f-.097],.145,28);
        emblem('star',0,upper-.182,f-.111,.127);
        box(trim,0,lower+.028,f-.089,.879,.168,.087,.031);
      }else{
        for(let j=-2.5;j<=2.5;j++){
          box(trim,j*.141,upper-.189,f-.021,.102,.224,.094,.03);
          box(trim,j*.141,upper-.378,f-.021,.102,.097,.094,.016);
        }
        label('MAHINDRA',0,upper-.038,f-.058,.048);
        box(alloy,0,lower-.044,f-.104,.812,.086,.062,.022);
      }
      const z=d+.179,y=base(d)-.058;
      put(rubber,new T.TorusGeometry(.309,.097,11,42),0,y,z);
      line(trim,[0,y,d+.018],[0,y,z+.111],.277,32);
      if(gClass){
        line(alloy,[0,y,z-.08],[0,y,z+.079],.412,42);
        line(paint,[0,y,z+.079],[0,y,z+.133],.389,42);
        ring(alloy,0,y,z+.136,.372,.372,.008);
        emblem('star',0,y,z+.142,.139);
        label('AMG',-.607,y-.071,d+.044,.04);
        label('G 63',.619,y-.071,d+.044,.04);
      }else{
        ring(alloy,0,y,z+.125,.233,.233,.011);
        for(let j=0;j<10;j++){
          const angle=j*pi*.2;
          line(alloy,[0,y,z+.124],[.221*Math.cos(angle),y+.221*Math.sin(angle),z+.126],.018);
        }
        line(trim,[0,y,z+.122],[0,y,z+.149],.078,19);
        emblem('twin',0,y,z+.157,.058);
        label('THAR',-.578,y-.256,d+.035,.04);
      }
    }else if(toyota){
      const y=upper-.246;
      box(trim,0,y,f-.031,.874,.382,.129,.051);
      for(let j=-2;j<=2;j++)box(dark,0,y+j*.066,f-.102,.819,.031,.024);
      for(const s of [-1,1])stroke(alloy,[[s*.518,upper-.054],[s*.456,upper-.156],[s*.339,y-.182],[s*.017,y-.185]],f-.124,.028);
      emblem('oval',0,y+.014,f-.142,.109);
      box(alloy,0,base(d)-.065,d+.037,.81,.067,.081,.024);
      label('FORTUNER',0,base(d)-.065,d+.081,.044,trim);
      emblem('oval',0,base(d)+.012,d+.101,.063);
    }else if(swift){
      box(trim,0,upper-.192,f-.025,.828,.261,.101,.049);
      for(let j=-2;j<=2;j++)box(gap,0,upper-.205+j*.041,f-.084,.725,.016,.021);
      emblem('swift',0,upper+.014,f-.065,.056);
      emblem('swift',0,base(d)-.093,d+.038,.058);
      label('SWIFT',-.297,base(d)-.227,d+.031,.033);
    }else{
      box(trim,0,upper-.211,f-.031,.863,.328,.086,.041);
      for(const i of [-3,-2,-1,1,2,3])stroke(alloy,[[i*.123,upper-.074],[i*.119,upper-.312],[i*.106,upper-.347]],f-.096,.023);
      emblem('twin',0,upper-.216,f-.119,.101);
      emblem('twin',0,base(d)-.091,d+.057,.081);
      label('SCORPIO',-.348,base(d)-.213,d+.036,.038);
      box(trim,.462,base(d)-.254,d+.039,.133,.033,.034,.011);
    }
    if(!phantom&&!blunt){
      box(roof,0,H-.019,rz[2]+.066,a*1.583,.074,.245,.032,-.125);
      box(brakes,0,H-.034,rz[2]+.188,.362,.014,.023);
    }
    }
  }else{

  front.box(trim,0,-.101,-.019,fw*2.09,.052,.203,.022);
  front.box(paint,0,-.054,-.011,fw*2.017,.063,.116,.025);
  const inletHeight=Math.max(.111,fy-step-.199), inletY=inletHeight*.5-.014;
  front.box(gap,0,inletY,-.023,fw*(truck?1.21:1.043),inletHeight,.085,.035);
  rear.box(trim,0,-.077,0,rw*2.05,.126,.178,.049);
  rear.box(paint,0,.014,.017,rw*1.997,.082,.113,.028);
  rear.box(gap,0,-.005,.066,rw*1.04,.11,.062,.016);
  for(let j=-3;j<=3;j++) rear.box(trim,j*.132,-.069,.087,.021,.112,.174,.006,-.28);
  for(let j=-4;j<=4;j++){
    if(truck)front.box(alloy,j*fw*.112,inletY,-.066,.039,inletHeight*.893,.023,.009);
    else front.box(trim,j*fw*.098,inletY,-.065,.014,inletHeight*.9,.011);
  }

  box(gap,0,ry,d+.004,1.922*rw,.147,.065,.029);
  // Rolled edge above the tail panel and a clear shoulder around the trunk.
  const seamZ=lerp(d,tailStart,.186);
  if(!pickup){
    const lip=Array.from({length:33},(_,k)=>{
      const x=k/16-1;
      return [x*width(seamZ)*.931,crown(Math.abs(x)*.931,seamZ)+.004,seamZ];
    });
    curve(gap,lip,.004);
    const fold=Array.from({length:33},(_,k)=>{
      const x=k/16-1;
      return [x*rw*.932,crown(Math.abs(x)*.932,d)-.009,d+.002];
    });
    put(paint,surface(fold.map(([x,y,z])=>[[x,y,z-.006],[x,y+.006,z+.011],[x,y-.005,z+.029],[x,ry+.072,z+.031]])));
    curve(sport?trim:paint,fold.map(([x,y,z])=>[x,y-.004,z+.023]),.009);
  }
  if(!sport&&!muscle&&!is(7,26)){
    const y=step+.188;
    const span=rw*(pickup?.721:.647);
    for(const s of [-1,1]){
      const crease=[[span*s,y,d+.009],[s*span*1.063,y+.037,d+.009],[s*span*1.119,ry-.061,d+.009]];
      curve(gap,crease,.005);
      box(trim,s*.402*rw,step+.106,d+.059,.067,.018,.026,.005);
    }
    curve(gap,Array.from({length:21},(_,j)=>[span*(j/10-1),y,d+.009]),.004);
    if(!pickup)box(trim,0,ry-.121,d+.009,.348,.047,.037,.012);
  }
  for(const s of [-1,1]){
    const out=s*rw;
    // Lamp side markers sweep around the haunch towards the rear wheel.
    const tailStrip=Array.from({length:12},(_,k)=>{
      const z=lerp(d-.014,d-(sport?.321:.238),k/11);
      const y=ry+.013+k*.0025;
      const [x]=flank(s,z,y);return [x+s*.012,y,z];
    });
    curve(trim,tailStrip,.022);
    curve(brakes,tailStrip.slice(0,-2).map(([x,y,z])=>[x+s*.014,y+.002,z]),.011);
  }
  box(trim,0,ry-.068,d+.022,rw*1.91,.021,.06,.009);
  if(is(2,7,12,14,19,23,29))box(brakes,0,ry+.034,d+.044,1.73*rw,.015,.013,.006);
  if(index===4||truck||classic){
    box(trim,0,fy,-d-.021,1.96*fw,.154,.044,.02);
    for(const s of [-1,1])line(alloy,[0,fy-.025,-d-.047],[s*.088,fy+.014,-d-.047],.011);
    if(truck){
      box(trim,0,step+.029,-d-.022,fw*2.041,.18,.138,.029);
      for(const s of [-1,1]){
        box(trim,s*fw*.804,fy-.174,-d-.019,fw*.326,.227,.082,.028);
        box(dark,s*fw*.804,fy-.176,-d-.059,fw*.297,.163,.047,.021);
        box(indicators,s*fw*.804,fy-.19,-d-.088,fw*.233,.039,.015,.006);
        box(trim,s*fw*.812,step+.107,-d-.032,fw*.327,.215,.094,.026);
        line(alloy,[s*fw*.831,step+.149,-d-.084],[s*fw*.831,step+.149,-d-.099],.071,24);
        line(lights,[s*fw*.831,step+.149,-d-.101],[s*fw*.831,step+.149,-d-.108],.052,24);
        box(trim,s*rw*.721,step+.233,d+.016,rw*.392,.062,.051,.014);
      }
      line(gap,[-rw*.658,step+.226,d+.011],[rw*.658,step+.226,d+.011],.01);
    }
  }
  else for(const s of [-1,1]){
    line(alloy,[0,fy-.013,-d-.012],[s*.058,fy+.014,-d-.012],.007);
    line(alloy,[s*.029,fy-.014,-d-.012],[s*.085,fy+.011,-d-.012],.005);
  }
  for(const s of [-1,1]){
    if(!hatch&&index!==1){
      box(trim,s*fw*.942,step+.101,-d-.041,.029,.14,.075,.012,0,0,-s*.224);
      box(trim,s*fw*.531,step+.114,-d-.039,.041,.152,.093,.015,0,0,s*.281);
    }
    if(!truck&&!sport){
      const f0=s*fw*.957;
      line(gap,[f0,fy+.014,-d],[s*.934*a,fy+.085,-d+.218],.008);
      line(indicators,[s*a*.974,step+.14,-b+arch+.057],[s*a*.974,step+.14,-b+arch+.154],.007);
    }
  }
  for(const s of [-1,1]){
    const ex=s*.681*rw;
    const count=sport||muscle||index===7?2:1;
    if(!economy||s<0)for(let j=0;j<count;j++){
      const x=ex+s*(j-(count-1)*.5)*.131;
      rear.box(trim,x,-.029,.075,.159,.146,.093,.046);
      rear.line(alloy,[x,-.021,.044],[x,-.021,.161],.059,24);
      rear.line(gap,[x,-.021,.159],[x,-.021,.164],.049,24);
      rear.put(dark,new T.TorusGeometry(.049,.005,5,24),x,-.021,.165);
    }
    rear.box(brakes,s*.814*rw,.061,.075,rw*.179,.016,.02,.006);
    if(!sport)front.box(trim,s*fw*.759,.035,-.014,fw*.358,.139,.114,.025);
    if(!truck&&!sport)for(let j=0;j<3;j++)front.box(dark,s*.759*fw,j*.035,-.076,fw*.29,.012,.024);
    if(truck||muscle||classic||index===24){
      for(let j=0;j<(muscle?2:1);j++){
        const x=s*fw*(.802-j*.179);
        line(dark,[x,fy,-d-.035],[x,fy,-d-.071],.082,20);
        line(glass,[x,fy,-d-.072],[x,fy,-d-.08],.062,20);
        put(lights,new T.TorusGeometry(.058,.01,6,24),x,fy,-d-.081);
      }
    }else if(!sport){
      box(gap,s*fw*.696,fy,-d-.008,fw*.493,.103,.059,.023,0,0,s*.077);
      for(let j=0;j<3;j++)box(lights,s*fw*(.63+.098*j),fy-.011,-d-.042,.062,.03,.014,.006);
      line(lights,[s*.459*fw,fy-.045,-d-.043],[s*.584*fw,fy+.023,-d-.043],.013);
      line(lights,[s*.584*fw,fy+.023,-d-.043],[s*.898*fw,fy+.045,-d-.043],.012);
    }
    if(!sport)box(indicators,s*fw*.918,fy-.02,-d-.043,.024,.023,.014);
    box(reverse,s*rw*.558,ry-.035,d+.039,.094,.013,.011);
    box(indicators,s*rw*.866,ry-.029,d+.039,.11,.014,.011);
    if(classic||is(15,24,26,30)){
      for(const x of [.55,.78]){
        line(trim,[s*x*rw,ry,d+.03],[s*x*rw,ry,d+.057],.079,24);
        put(alloy,new T.TorusGeometry(.069,.005,5,24),s*x*rw,ry,d+.057);
        put(brakes,new T.TorusGeometry(.051,.014,6,24),s*x*rw,ry,d+.061);
        line(gap,[s*x*rw,ry,d+.057],[s*x*rw,ry,d+.067],.033,18);
      }
    }else if(muscle||is(3,16,31)){
      for(let j=0;j<3;j++)box(brakes,s*(.56+j*.136)*rw,ry,d+.043,rw*.068,.098,.022,.009,0,0,-s*.2);
    }else if(truck||is(6,8,11)){
      box(trim,s*rw*.834,ry-.032,d+.027,.162,.277,.053,.021);
      for(let j=0;j<3;j++)box(brakes,s*rw*.834,ry+.053-j*.086,d+.061,.123,.048,.022,.01);
    }else{
      const signature=[[.308,.036],[.693,.036],[.886,.049],[.753,-.025],[.638,-.025]].map(([x,y])=>[s*rw*x,ry+y,d+.044]);
      for(let j=1;j<signature.length;j++)line(brakes,signature[j-1],signature[j],.012,8);
      for(let j=0;j<7;j++)box(brakes,s*rw*(.43+j*.045),ry+.008,d+.041,.017,.015,.009,0,0,0,-s*.28);
    }
    // Winged emblem and repeated grille texture.
    line(alloy,[0,ry-.009,d+.042],[s*.067,ry+.022,d+.042],.008);
    line(alloy,[s*.034,ry-.014,d+.042],[s*.094,ry+.013,d+.042],.006);
    if(sport||muscle||is(7,26)){
      const portY=lerp(step+.174,ry-.078,.511), portH=ry-.078-step-.174;
      box(gap,s*rw*.624,portY,d+.012,rw*.61,portH,.042,.018);
      for(let j=0;j<16;j++){
        const x=s*rw*(.35+.036*j);
        box(trim,x,portY,d+.037,.009,portH*.811,.011,0,0,0,-.31*s);
        box(trim,x,portY,d+.037,.006,portH*.811,.009,0,0,0,.31*s);
      }
      const edges=[[.308,-.49],[.344,.498],[.905,.492],[.941,-.37],[.794,-.47],[.308,-.49]];
      for(let j=1;j<edges.length;j++){
        const P=([x,v])=>[s*rw*x,portY+portH*v,d+.047];
        line(trim,P(edges[j-1]),P(edges[j]),.011);
      }
    }
  }
  }
  front.finish();rear.finish();
  // Registration enamel with raised lettering. Geometry only, including in offline builds.
  const plateY=gClass||roxx?step+.182:real?lerp(ry-.199,step+.328,.5):lerp(ry-.084,step+.178,.5);
  if(real&&!gClass&&!roxx){
    box(dark,0,plateY+.095,d+.037,.476,.023,.039,.011);
    box(gap,0,plateY+.095,d+.061,.127,.015,.009,.004);
  }
  box(trim,0,plateY,d+.029,.512,.147,.043,.012);
  box(alloy,0,plateY,d+.053,.456,.11,.011,.005);
  for(const s of [-1,1]){
    line(dark,[s*.198,plateY,d+.058],[s*.198,plateY,d+.064],.008,7);
    box(lights,s*.134,plateY+.068,d+.06,.053,.009,.009);
  }
  const glyphs=[['111','100','111','001','111'],['111','100','101','101','111'],['101','101','111','001','001'],['111','001','111','100','111']];
  for(let i=0;i<4;i++){
    const digits=[['010','110','010','010','111'],['111','001','111','100','111'],['111','001','111','001','111'],glyphs[2],glyphs[0],['111','100','111','101','111'],['111','001','001','010','010'],['111','101','111','101','111'],['111','101','111','001','111'],['111','101','101','101','111']];
    const no=index+21;
    const map=i<2?glyphs[i]:digits[((i===2?Math.floor(no/10):no%10)+9)%10];
    for(let v=0;v<5;v++)for(let u=0;u<3;u++)if(map[v][u]==='1')box(gap,(i-1.5)*.071+(u-1)*.014,plateY+(.028-v*.014),d+.061,.014,.014,.006);
  }

  // Model-specific bodywork.
  if(is(0,2,3,16,26,28,31)){
    const z=d*(hatch?.762:.848), y=hatch?H+.025:H*tail+(index===31?.358:index===2?.246:.181);
    const wing=batch(part('Spoiler',0,y,z));
    wing.box(trim,0,0,0,a*1.844,.041,.238,.019,-.084);
    for(const s of [-1,1]){
      wing.box(sport?trim:paint,s*a*.904,.006,0,.037,.113,.267,.016,-.121);
      const pylon=y-(hatch?H-.178:tail*H+.032);
      wing.box(trim,s*a*.564,-pylon*.5,-.024,.029,pylon+.031,.126,.012,.261);
      wing.box(brakes,s*a*.74,.007,.116,.188,.011,.009);
    }
    wing.finish();

  }
  if(sport){
    for(let j=0;j<5;j++){
      const z=lerp(tailStart+.081,d-.183,j/4);
      box(trim,0,crown(0,z)+.006,z,a*1.012,.022,.061,.009,-.153);
    }
  }
  if(index===9){
    box(trim,0,H+.013,.12,.527,.048,.185,.021);
    box(roof,0,H+.088,.122,.463,.122,.151,.026);
    for(let i=-3;i<=3;i+=2)box(trim,i*.049,H+.086,.201,.052,.062,.007);
  }
  if(rally||is(18,21)){
    const y=H+.114;
    box(trim,0,y-.057,rz[1]+.134,W*.599,.049,.134,.018);
    for(const k of [-3,-1,1,3]){
      const x=k*.134,z=rz[1]+.134;
      line(trim,[x,y,z-.055],[x,y,z+.032],.09,18);
      line(lights,[x,y,z-.061],[x,y,z-.056],.071,20);
    }
  }
  if(pickup){
    const cargoZ=d*.651;
    box(trim,0,base(cargoZ)+.03,cargoZ,W*.844,.072,L*.29,.032);
    for(let j=-5;j<=5;j++)box(dark,j*.149,base(cargoZ)+.074,cargoZ,.028,.019,L*.26,.007);
    for(const s of [-1,1]){
      box(paint,s*a*.907,base(cargoZ)+.062,cargoZ,.135,.167,L*.303,.036);
      line(trim,[s*a*.826,base(cargoZ)+.119,d*.702],[s*a*.771,H-.129,d*.423],.049);
      line(trim,[s*a*.799,base(cargoZ),d*.433],[s*a*.771,H-.129,d*.423],.049);
    }
    box(trim,0,H-.129,d*.423,1.6*a,.095,.092,.039);
    box(trim,0,base(cargoZ)-.065,d+.027,.378,.073,.053,.021);
    if(index===21){
      for(const s of [-1,1])put(rubber,new T.TorusGeometry(.279,.124,9,28),s*.431,base(cargoZ)+.33,d*.684,new T.Quaternion().setFromAxisAngle(V(1,0,0),1.15));
    }
  }
  if((truck&&!real)||is(6,11,12,14,28))for(const s of [-1,1]){
    const z1=rz[1]+.037,z2=rz[2]-.03;
    line(trim,[s*a*.639,H+.071,z1],[s*a*.639,H+.071,z2],.027);
    for(const z of [z1,z2])box(trim,s*a*.639,H+.018,z,.065,.142,.128,.026);
  }
  if(is(1,18)){
    put(rubber,new T.TorusGeometry(.302,.092,12,40),0,ry+.041,d+.144);
    line(trim,[0,ry+.041,d+.056],[0,ry+.041,d+.234],.251,32);
    for(let j=0;j<6;j++)box(alloy,.093*Math.sin(j*pi/3),ry+.041+.093*Math.cos(j*pi/3),d+.234,.046,.198,.015,0,0,0,-j*pi/3);
  }
  if(muscle){
    for(const s of [-1,1])for(const [start,end] of [[-d,cowl*d],[back*d,d]]){
      put(trim,surface(Array.from({length:23},(_,j)=>{
        const z=lerp(start,end,j/22);
        return [.028,.188].map(x=>[s*x,crown(x/width(z),z)+.004,z]);
      })));
    }
    box(trim,0,waist*H-.035,-b*.811,.608,.086,.457,.029,.239);
  }
  // Ducts below the front bonnet and the return seams on the rear haunches.
  if(sport||is(3,16,26,28))for(const s of [-1,1]){
    const ventStart=-d*.784,ventEnd=-d*.632;
    const wing=Array.from({length:15},(_,i)=>{
      const t=i/14,z=lerp(ventStart,ventEnd,t);
      return [.153,.344].map(x=>[s*(x+t*.079)*width(z),crown(x+t*.079,z)+.005,z]);
    });
    put(trim,surface(wing));
    for(let j=2;j<14;j+=3)line(dark,...wing[j],.009);
  }
  if(is(2,31)){
    const center=Array.from({length:24},(_,i)=>{
      const z=lerp(-d,cowl*d,i/23);
      return [-.106,0,.106].map(x=>[x*width(z),crown(Math.abs(x),z)+.004,z]);
    });
    put(trim,surface(center));
    box(trim,0,H+.037,.171,.361,.107,.461,.042,-.087);
    box(gap,0,H+.061,-.054,.287,.067,.031,.014);
  }
  // Underside, exhaust tubing and transverse control arms, visible in a rollover.
  box(trim,0,step-.014,0,track-tw*1.41,.048,L*.91,.021);
  for(const z of [-b,b]){
    box(dark,0,step-.031,z,.681,.073,.509,.036);
    for(const s of [-1,1]){
      for(const k of [-1,1])line(dark,[s*.323,step-.04,z+.173*k],[s*(track*.5-tw*.339),R-.064,z],.024);
      line(alloy,[s*(track*.5-tw*.55),R-.074,z],[s*(track*.5-tw*.841),R+.296,z],.029);
    }
  }
  for(const s of [-1,1]){
    curve(disc,[[s*.177,step-.038,-b*.87],[s*.173,step-.043,b*.35],[s*.529,step-.043,b*.723],[s*.544,step-.013,b+.217],[s*.644,step+.104,d-.062]],.031);
    box(dark,s*.571,step-.017,b+.333,.209,.093,.38,.037);
  }
  finish();
  // Shape the transverse bulge and raked lower edges once, before impact
  // geometry is stored. Apply inverse-transpose to preserve polished highlights.
  const tailDepth=gClass||roxx?.032:truck?.115:sport?.163:phantom?.089:.132;
  const noseDepth=gClass||roxx||phantom?.037:truck?.129:classic?.117:.177;
  function formEnd(obj,origin){
    const g=obj.geometry,p=g.attributes.position,n=g.attributes.normal;
    const finish=obj.material;
    const tone=new Uint8Array(p.count*3);
    for(let i=0;i<p.count;i++){
      const x=p.getX(i)+origin.x,y=p.getY(i)+origin.y,z=p.getZ(i)+origin.z;
      const isBack=z>=0, depth=isBack?tailDepth:noseDepth;
      const sgn=isBack?1:-1, u=x/(isBack?rw:fw),dist=Math.abs(z);
      const low=1-smooth(y,step,step+.23);
      const t=smooth(dist,d-.509,d-.036);
      // Blend towards the tapered ends. Keep the wheel openings unaltered.
      if(t>0){
        const tip=Math.min(1.1,Math.abs(u)),p2=tip*tip;
        // Draw the tail and air dam back under the widest point of the shoulder.
        const height=(y-step)/(belt(sgn*d)-step);
        const curve=height-.647;
        const bow=(gClass||roxx?.018:truck?.083:.131);
        const shift=depth*(.29*p2+.71*p2*p2)+low*(truck?.012:.049)+bow*curve*curve;
        const dx=depth*(.58*tip+2.84*tip*p2)*Math.sign(x)/(isBack?rw:fw);
        const slope=sgn*t*dx;
        const lift=(sport?.044:truck?.011:.028)*p2*t;
        const nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i);
        const roll=sgn*t*(2*bow*curve/(belt(sgn*d)-step)+.057*Math.sin((y-step)*14.1));
        const normalX=nx+nz*slope-ny*lift*2/(Math.abs(x)>.0001?x:1);
        const normalY=ny+roll*nz;
        const inv=1/(Math.sqrt(normalX*normalX+normalY*normalY+nz*nz)||1);
        n.setXYZ(i,normalX*inv,normalY*inv,nz*inv);
        p.setZ(i,p.getZ(i)-sgn*t*shift);
        p.setY(i,p.getY(i)+lift);
      }
      let shade=1;
      if(finish===paint||finish===trim||finish===dark||finish===disc||finish===alloy){
        const side=Math.abs(x)/a,under=1-smooth(y,step+.021,step+.392);
        const around=Math.abs(Math.hypot(cut(z),y-R)-arch);
        const wheelAO=1-smooth(around,.015,.092);
        const recess=(1-smooth(side,.549,.92))*(1-t);
        const shoulderShade=.13*Math.exp(-(((y-belt(z)+.21)/.109)**2))*smooth(side,.76,.95);
        const seam=.22*Math.exp(-(((y-step-.125)/.049)**2));
        shade=1-.28*low-.235*under-.218*wheelAO-.29*recess-shoulderShade*1.24-seam;
      }
      const q=Math.max(36,Math.min(255,Math.round(shade*255)));
      tone[i*3]=tone[i*3+1]=tone[i*3+2]=q;
    }
    g.setAttribute('color',new T.BufferAttribute(tone,3,true));
    finish.vertexColors=true;
  }
  for(const child of root.children){
    if(child.isMesh)formEnd(child,root.position);
    else if(child!==screenPanel)child.children.forEach(mesh=>formEnd(mesh,child.position));
  }
  // Wheel centres are suspension pivots. Lathed tyre sections retain grooves across
  // the crown, shoulders and sidewall, independently of the rim design.
  const spoke=mat('Machined metal',0xffffff,.235,.79),tyre=mat('Tread',0xffffff,.691,.015);
  spoke.vertexColors=tyre.vertexColors=true;spoke.envMapIntensity=1.31;
  for(const zz of [-b,b])for(const s of [-1,1]){
    const wheel=part((zz<0?'Front ':'Rear ')+(s<0?'left wheel':'right wheel'),s*track*.5,R,zz,false);
    wheels.push(wheel);
    const rimR=R*(real?[.595,.73,.677,.603,.652,.591,.561,.598,.59,.624,.619,.706,.674,.504,.488,.69][index-32]:truck?.568:sport?.794:hatch?.681:.751), t=tw*.5, out=s*t;
    const w=batch(wheel);
    const tyreProfile=[[-.93,rimR],[-1,.885*R],[-.982,.933*R],[-.94,.97*R],[-.81,R]];
    for(const k of [-.46,0,.46])tyreProfile.push([k-.049,R],[k-.038,R-.01],[k+.038,R-.01],[k+.049,R]);
    tyreProfile.push([.81,R],[.94,.97*R],[.982,.933*R],[.998,.912*R],[1,.89*R],[.995,lerp(rimR,R,.39)],[.978,lerp(rimR,R,.17)],[.963,rimR]);
    w.put(rubber,surface(Array.from({length:57},(_,i)=>{
      const th=i*2*pi/56;
      return tyreProfile.map(([x,r])=>[out*x,Math.cos(th)*r,Math.sin(th)*r]);
    })));
    // Alternating shoulder cuts wrap onto the tread and sidewall.
    const sipes=truck?38:52;
    for(let i=0;i<sipes;i++){
      const a=i*2*pi/sipes;
      const at=(t,f,r)=>[out*t,r*Math.cos(f),r*Math.sin(f)];
      const shoulder=i%2?.54:.48;
      const edge=a+(i%2?.027:-.031);
      const wd=truck?.027:.019;
      const channel=[[shoulder,edge,R+.001],[.807,a,R+.001],[.941,a-.015,R*.972],[.985,a-.02,R*.936]];
      w.put(gap,surface(channel.map(([x,theta,r])=>[at(x,theta,r),at(x,theta+wd,r)])));
    }
    if((truck&&!real)||roxx||buggy)for(let i=0;i<24;i++){
      const th=i*2*pi/24;
      w.box(rubber,0,Math.cos(th)*R,Math.sin(th)*R,tw*.949,.021,.066,0,th);
    }
    const rot=new T.Quaternion().setFromAxisAngle(V(0,1,0),pi/2);
    // Rolled outer bead, stepped barrel, sidewall moulding and stamped ribs.
    const ring=(profile,mat,n=48)=>w.put(mat,surface(Array.from({length:n+1},(_,i)=>{
      const f=i*2*pi/n
      return profile.map(([xx,r])=>[out*xx,r*Math.cos(f),r*Math.sin(f)])
    })))
    ring([[.62,rimR*.916],[.923,rimR*.932],[.973,rimR*.969],[1.026,rimR*.977]],dark)
    ring([[.965,rimR*.928],[1.013,rimR*.939],[1.022,rimR*.959]],alloy)
    for(const u of [.27,.43]){
      const rr=lerp(rimR,R,u)
      ring([[.997,rr-.002],[1.013,rr],[.997,rr+.002]],rubber)
    }
    for(let j=0;j<80;j++){
      const f=j*2*pi/80
      if(Math.sin(3*f)<-.12)continue
      const at=(t,r)=>[out*1.007,Math.cos(t)*r,Math.sin(t)*r]
      const r=lerp(rimR,R,.52),q=lerp(rimR,R,.78)
      w.put(gap,surface([[at(f,r),at(f+.011,r)],[at(f+.021,q),at(f+.032,q)]]))
    }
    w.put(alloy,new T.TorusGeometry(rimR,.007,5,48),out,0,0,rot);
    w.put(rubber,new T.TorusGeometry(rimR+.018,.004,4,40),out*.99,0,0,rot);
    w.line(trim,[-out,0,0],[out*.62,0,0],rimR,32);
    w.line(hotDisc,[out*.63,0,0],[out*.724,0,0],rimR*.85,48);
    ring([[.725,rimR*.39],[.736,rimR*.44],[.746,rimR*.48]],dark,28)
    for(const t of [.51,.68,.821]){
      ring([[.727,rimR*t],[.729,rimR*t+.002]],alloy,36)
    }
    if(sport||muscle||range||rally){
      for(let j=0;j<14;j++){
        const f=j*2*pi/14
        const at=(r,a)=>[out*.733,Math.cos(f+a)*r*rimR,Math.sin(f+a)*r*rimR]
        w.put(gap,surface([[at(.564,.08),at(.564,.107)],[at(.788,0),at(.788,.017)]]))
      }
    }
    w.box(red,out*.79,0,-rimR*.691,.032,rimR*.793,rimR*.311,.014);
    for(const u of [-1,1]){
      w.box(red,out*.811,u*rimR*.24,-rimR*.705,.039,rimR*.259,rimR*.33,.009);
      w.line(red,[out*.804,u*rimR*.16,-rimR*.606],[out*.94,u*rimR*.16,-rimR*.606],rimR*.093,10)
    }
    w.put(dark,new T.TorusGeometry(rimR*.855,.006,4,32),out*.719,0,0,rot);
    w.put(alloy,new T.TorusGeometry(rimR*.92,.0038,4,32),out*.958,0,0,rot);
    for(let i=0;i<18;i++){
      const y=Math.cos(i*pi/9)*rimR*.723,z=Math.sin(i*pi/9)*rimR*.723;
      w.line(trim,[out*.718,y,z],[out*.735,y,z],.006,4);
    }
    const count=[5,6,9,10,5,7,6,8,4,6,7,8,5,5,12,7,8,5,6,10,6,8,5,14,4,15,6,5,7,8,10,6,6,14,12,5,8,5,3,6,8,5,8,12,14,5,6,10][index];
    for(let i=0;i<count;i++){
      const th=i*2*pi/count;
      const r=rimR;
      // A stamped, dished spoke, with cut faces and a tapered outer fork.
      const light=is(2,16,29,31,34)||truck&&!real?dark:alloy;
      const fork=is(0,4,7,12,15,17,19,26,29,31,32,35,37);
      const span=Math.min(pi/count*.76,.326);
      const along=(r0,a0,h)=>[out*h,Math.cos(th+a0)*r*r0,Math.sin(th+a0)*r*r0];
      for(const dir of fork?[-1,1]:[0]){
        const bands=[[.218,.0,span*.94,1.113],[.364,.017,span*.612,1.065],[.55,.083,span*.346,1.021],[.812,.197,span*.253,1.043],[.924,.244,span*.32,1.023],[.988,.251,span*.452,.967]];
        const section=bands.map(([rad,phase,width,depth])=>{
          const theta=dir*phase;
          return [along(rad,theta-width,depth-.165),along(rad,theta-width,depth-.033),along(rad,theta-width*.81,depth),along(rad,theta+width*.81,depth),along(rad,theta+width,depth-.033),along(rad,theta+width,depth-.165)];
        });
        w.put(dark,surface(section));
        w.put(light,surface(bands.map(([rad,phase,width,depth])=>[
          along(rad,dir*phase-width*.79,depth+.012),along(rad,dir*phase+width*.21,depth+.012)
        ])));
      }
    }
    if(phantom||gClass||range||limousine){
      w.line(alloy,[out*1.071,0,0],[out*1.121,0,0],cullinan?.081:phantom?.14:.084,28);
      if(phantom&&!cullinan)w.put(alloy,new T.TorusGeometry(rimR*.94,.012,5,32),out*1.033,0,0,rot);
    }
    if(is(8,9,10,11,13,20,38)){
      w.line(disc,[out*.923,0,0],[out*1.089,0,0],rimR*.831,28);
      for(let k=0;k<10;k++){
        const y=rimR*.628*Math.cos(k*pi/5), z=rimR*.628*Math.sin(k*pi/5);
        w.line(trim,[out*1.089,y,z],[out*1.103,y,z],.017,7);
      }
    }
    w.line(trim,[out*.79,0,0],[out*1.092,0,0],.075,12);
    w.line(alloy,[out*1.089,0,0],[out*1.134,0,0],.034,12);
    if(buggy||rally||truck){
      w.put(dark,new T.TorusGeometry(rimR+.016,.009,4,30),out*1.018,0,0,rot);
      for(let j=0;j<12;j++){
        const u=j*pi/6,v=rimR+.017;
        w.line(alloy,[out*1.016,v*Math.cos(u),v*Math.sin(u)],[out*1.049,v*Math.cos(u),v*Math.sin(u)],.006,5);
      }
    }
    for(let i=0;i<5;i++){const y=.054*Math.cos(i*pi*.4),z=.054*Math.sin(i*pi*.4);w.line(alloy,[out*1.09,y,z],[out*1.14,y,z],.008);}
    w.put(alloy,new T.TorusGeometry(.034,.0035,4,20),out*1.134,0,0,rot)
    w.line(dark,[out*1.137,0,0],[out*1.149,0,0],.029,18)
    for(let j=0;j<5;j++){
      const t=j*pi*.4,y=.054*Math.cos(t),z=.054*Math.sin(t)
      w.line(gap,[out*1.081,y,z],[out*1.105,y,z],.015,10)
      w.line(dark,[out*1.131,y,z],[out*1.145,y,z],.0055,6)
    }
    w.finish();
    // Merge spokes, lug nuts and rotor by finish. Keep the fixed caliper independent.
    const finishes=new Map([[spoke,[]],[tyre,[]]]);
    for(const sub of [...wheel.children]){
      if(sub.material===hotDisc)continue;
      if(sub.material===red){uprights.push([wheel,sub]);continue}
      const finish=sub.material===rubber||sub.material===gap?tyre:spoke;
      const g=sub.geometry,p=g.attributes.position,rgb=new Uint8Array(p.count*3),color=sub.material.color;
      for(let j=0;j<p.count;j++){
        const depth=p.getX(j)*s,brightness=255*(.31+.69*smooth(depth,-.017,t));
        rgb[j*3]=Math.round(brightness*color.r);
        rgb[j*3+1]=Math.round(brightness*color.g);
        rgb[j*3+2]=Math.round(brightness*color.b);
      }
      g.setAttribute('color',new T.BufferAttribute(rgb,3,true));
      finishes.get(finish).push(g);wheel.remove(sub);
    }
    for(const [material,buffers] of finishes){
      const mesh=new T.Mesh(mergeGeometries(buffers),material);
      mesh.name=material.name;mesh.castShadow=true;wheel.add(mesh);
    }
    wheel.rotation.order='YXZ';
  }
  return {eye,hotDisc,model:{plateY,a,b,d,arch,step,rz,waist,sport,muscle,pickup,open,roofWidth,width,flank,shoulder,base,trim,alloy,dark,gap,paint,crown,belt,truck,hatch,tailStart,noseEnd,tail,nose,cowl,back,r1,r2,glass},root,wheels,brakes,lights,parts,steeringWheel,reverse,indicators,setGauges};
}
