import {detail} from './finishes.js'
import * as T from 'three';

const V=T.Vector3, rand=Math.random, clamp=T.MathUtils.clamp;
// Coastal humidity, sunlit dust and glacial haze. Distances here only
// affect scenic depth. Dense weather remains the explicit player setting.
const airTint=[0xc3d7e6,0xf4d5b0,0xdaecff,0xc4d7cb,0xc2d2e1,0xeeb984,0xacc0b4].map(c=>new T.Color(c));
const haze=[.00102,.00114,.00132,.00164,.00112,.00127,.00146];
const profiles={
 Day:{direction:[.68,.88,-.49],sun:0xfff2de,power:2.97,sky:0xc0dbff,fog:0xd0e3f5,fill:1.54,ground:0xc2af9b},
 Sunset:{direction:[-.32,.23,-1],sun:0xffb05c,power:3.75,sky:0xbbbcef,fog:0xffc6a5,fill:1.05,ground:0xdf9782},
 Night:{direction:[.42,.47,.88],sun:0xaacaff,power:.53,sky:0xaec5ff,fog:0x293956,fill:.49,ground:0x7d8196}
};

// Draw the sky once per lighting change. A companion HDR probe includes an
// approximate treeline and roadside reflectors to give curved paint definition.
class SkyProbe{
 constructor(renderer){
  this.renderer=renderer;
  this.stage=new T.Scene();
  const options={type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType,depthBuffer:false};
  this.sky=new T.CubeCamera(.1,5,new T.WebGLCubeRenderTarget(512,options));
  this.probe=new T.CubeCamera(.1,5,new T.WebGLCubeRenderTarget(256,options));
  const n=new Uint8Array(256*256);
  let seed=235;
  for(let i=0;i<n.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;n[i]=seed>>>24}
  const noise=new T.DataTexture(n,256,256,T.RedFormat);
  noise.minFilter=noise.magFilter=T.LinearFilter; noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.needsUpdate=true;
  this.u={sun:{value:new V()},twilight:{value:0},night:{value:0},storm:{value:0},reflection:{value:0},noiseTex:{value:noise}};
  const material=new T.ShaderMaterial({
   uniforms:this.u,side:T.BackSide,depthWrite:false,depthTest:false,toneMapped:false,
   vertexShader:`varying vec3 v;
    void main(){ v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
   fragmentShader:`varying vec3 v;
    uniform vec3 sun;
    uniform float twilight,night,storm,reflection;
    uniform sampler2D noiseTex;
    float n(vec2 p){return texture2D(noiseTex,p*(1./256.)).r;}
    float clouds(vec2 p){
      mat2 r=mat2(1.65,-1.22,1.22,1.65);
      float f=n(p)*.48;
      p=r*p;f+=.25*n(p);p=r*p;f+=.135*n(p);p=r*p;f+=.075*n(p);
      p=r*p;f+=.04*n(p);p=r*p;f+=.02*n(p);
      return f;
    }
    void main(){
      vec3 d=normalize(v);
      float h=max(0.,d.y), ct=clamp(dot(d,sun),0.,1.);
      float a=length(d-sun);
      vec3 horizon=mix(vec3(.77,1.08,1.54),vec3(2.,.58,.25),twilight);
      vec3 zenith=mix(vec3(.018,.09,.28),vec3(.028,.028,.13),twilight);
      vec3 air=mix(horizon,zenith,1.-exp(-h*6.94));
      air+=vec3(-.093,.034,.135)*exp(-pow(abs(h-.28)*4.,2.))*(1.-twilight);
      air=mix(air,mix(vec3(.045,.073,.125),vec3(.001,.003,.016),1.-exp(-h*8.)),night);
      air=mix(air,vec3(.47,.56,.65)*(1.-.76*h)*(1.-.93*night),storm*.78);
      vec3 light=mix(vec3(1.,.91,.72),vec3(1.,.39,.085),twilight);
      light=mix(light,vec3(.64,.78,1.),night);
      float haze=.024/(a*a+.02)+.12*ct*ct;
      air+=light*haze*(1.-.92*night)*(1.-storm*.89);
      float radius=.009+.009*twilight+.003*night;
      float disk=1.-smoothstep(radius-.003,radius+.003,a);
      air+=light*(22.*disk+.09/(a*10.+.036))*(1.-.87*night)*(1.-storm);
      if(h>0.){
       if(night>.5)air+=.53*smoothstep(.975,.999,n(d.xz/(h+.4)*422.))*smoothstep(.08,.27,h);
       vec2 p=d.xz/(h+.045)*2.4+vec2(8.7,6.15);
       // High streaked cirrus over a lower, broken cumulus layer. Sample
       // displaced cloud density toward the light for shaded edges.
       vec2 cirrusUV=p*vec2(.34,2.25)+vec2(3.,4.);
       float cirrus=smoothstep(.46,.76,clouds(cirrusUV+n(p*.47)*.8));
       air+=cirrus*(.12+.28*pow(ct,6.))*smoothstep(.04,.39,h)*(1.-night)*(1.-storm);
       p+=.5*vec2(n(p*.71),n(p*.51+.33));
       float f=clouds(p);
       float edge=clouds(p+sun.xz*.29)-f;
       float cloudiness=smoothstep(.508-storm*.243,.634-storm*.122,f)*smoothstep(.025,.195,h);
       vec3 cloud=mix(vec3(.65,.83,1.08),vec3(.21,.13,.23),twilight);
       cloud*=.47+.44*smoothstep(.23,.59,1.-f);
       cloud+=light*(.036+smoothstep(-.13,.22,-edge)*1.26+pow(ct,8.)*.83);
       cloud+=light*pow(ct,17.)*(1.-cloudiness)*1.7;
       cloud=mix(cloud,vec3(.37,.43,.48)*clamp(2.05-f*2.+edge,.32,1.4),storm);
       cloud*=1.-.976*night;
       air=mix(air,cloud,cloudiness);
      }
      if(reflection>.5){
       float ridge=.016+.16*n(d.xz*6.)+.069*n(d.xz*65.)+.032*n(d.xz*245.);
       float level=1.-night*.9;
       if(d.y<ridge)air=vec3(.064,.081,.084)*(.35+1.6*n(d.xz*26.))*level;
       if(d.y<ridge&&d.y>.002)air*=.26+.42*n(d.xz*112.);
       if(d.y>ridge&&d.y<ridge+.049)air+=vec3(.54,.62,.71)*level;
       if(d.y<-.027)air=vec3(.116,.112,.113)*level;
       // Wide highlights and gaps break up the treeline along curved panels.
       if(abs(d.x)>.34&&d.y>.044&&d.y<.142)
         air+=level*vec3(.83,.91,.98)*smoothstep(.55,.8,n(d.xz*11.))*(1.-storm*.62);
       if(d.y<-.056)air+=vec3(.43,.38,.3)*level*max(0.,1.-abs(d.y+abs(d.x)*.38)*30.);
       // Large, diffused highlights follow the horizon, with breaks for the canopy.
       float strip=smoothstep(.33,.75,abs(d.x))*(1.-smoothstep(.012,.079,abs(d.y-.17-.085*d.z)));
       air+=level*vec3(.95,1.08,1.28)*strip*(.51+.49*n(d.xz*3.));
       air+=level*vec3(.21,.235,.28)*exp(-abs(d.y+.18)*12.);
       air=mix(air,vec3(.034,.042,.054)*level,.49*(1.-smoothstep(.05,.1,abs(d.y-.021))));
      }
      gl_FragColor=vec4(max(air,vec3(0.)),1.);
    }`
  });
  this.stage.add(new T.Mesh(new T.BoxGeometry(2,2,2),material));
 }
 render(scene,sun,time,storm){
  const u=this.u;
  u.sun.value.copy(sun);u.twilight.value=+(time==='Sunset');u.night.value=+(time==='Night');u.storm.value=storm;
  u.reflection.value=0; this.sky.update(this.renderer,this.stage);
  u.reflection.value=1; this.probe.update(this.renderer,this.stage);
  scene.background=this.sky.renderTarget.texture;scene.environment=this.probe.renderTarget.texture;
  scene.environmentIntensity=time==='Night'?1.34:.71;
 }
}

function writeAttribute(count,components=3){
 return new T.BufferAttribute(new Float32Array(count*components),components).setUsage(T.DynamicDrawUsage);
}
function contactGradient(){
 const c=document.createElement('canvas');c.width=c.height=96
 const ctx=c.getContext('2d'),data=ctx.createImageData(96,96)
 for(let i=0;i<96*96;i++){
  const u=(i%96-47.5)/48,v=(Math.floor(i/96)-47.5)/48
  const r=Math.pow(u**4+v**4,.25)
  data.data.set([255,255,255,Math.round(255*(1-T.MathUtils.smoothstep(r,.27,.91)))],i*4)
 }
 ctx.putImageData(data,0,0)
 return new T.CanvasTexture(c)
}
function gradient(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
 const c=canvas.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);
 g.addColorStop(0,'#fff');g.addColorStop(.44,'#ffffffcd');g.addColorStop(.76,'#ffffff41');g.addColorStop(1,'#ffffff00');
 c.fillStyle=g;c.fillRect(0,0,128,128);return new T.CanvasTexture(canvas);
}
function bufferMesh(scene,kind,material,count){
 const g=new T.BufferGeometry();g.setAttribute('position',writeAttribute(count));g.setDrawRange(0,0);
 const mesh=new kind(g,material);mesh.frustumCulled=false;scene.add(mesh);return mesh;
}

// Vary wetness and frost by UV-space noise. Reflections sample the same
// static lighting probe as the body panels, without an extra scene pass.
function prepareRoad(material,sky,world) {
 const key=world.roam?'basin':world.sector(0).index===2?'ice':'track'
 const grain=material.grain=detail()
 const wet={value:0}, frost={value:0},gust={value:0};
 material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{grain:{value:grain},wet,frost,gust,roadNoise:sky.u.noiseTex,wetSky:{value:sky.probe.renderTarget.texture}});
  shader.vertexShader='varying vec3 roadPos;\n'+shader.vertexShader.replace('#include <project_vertex>','roadPos=position;\n#include <project_vertex>')
  shader.fragmentShader='varying vec3 roadPos; uniform sampler2D grain; uniform float wet, frost, gust; uniform sampler2D roadNoise; uniform samplerCube wetSky;\n'+shader.fragmentShader
   .replace('#include <map_fragment>', `#include <map_fragment>
    vec2 rn=vMapUv*vec2(.055,.024);
    vec2 groundP=roadPos.xz;
    vec3 chip=texture2D(grain,groundP*.127).rgb;
    float tar=texture2D(grain,groundP*vec2(.041,.013)).g;
    float spread=texture2D(grain,groundP*.017).b;
    float variation=.63+.149*chip.r+.182*chip.g+.31*tar+.15*spread;
    float fines=texture2D(grain,groundP*.228).r;
    variation+= (fines-.5)*.33*(1.-smoothstep(5.,20.,length(vViewPosition)));
    float pore=(chip.g-.5)*.13*(1.-smoothstep(3.,21.,length(vViewPosition)));
    variation+=pore;
    diffuseColor.rgb*=variation;
    ${key==='basin'?`
     vec2 block=abs(mod(groundP-vec2(360.,-800.)+40.,80.)-40.);
     float across=min(block.x,block.y);
     if(abs(groundP.x-360.)<130.&&abs(groundP.y+800.)<218.){
      float dust=smoothstep(5.,8.8,across+chip.g*1.24+tar-.7);
      float wheels=abs(abs(across-3.88)-.89);
      diffuseColor.rgb*=1.-.31*(1.-smoothstep(.1,.61,wheels))*(.45+tar);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.30,.19),dust*.57);
      float joint=abs(fract((groundP.y+chip.g*.21+spread)*.083)-.5);
      diffuseColor.rgb*=.73+.27*smoothstep(.0,.007,joint);
     }
    `:key==='ice'?`
     float verge=smoothstep(.399,.51,abs(vMapUv.x-.5)+.083*(tar-.45)+.043*(chip.g-.43));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.63,.77,.91)*variation,verge*verge);
    `:''}
    float amount=0.;
    if(wet+frost>.5){
      amount=.61*texture2D(roadNoise,rn).r+.27*texture2D(roadNoise,rn*4.2).r+.12*texture2D(roadNoise,rn*23.).r;
      if(frost>.5){
        float track=abs(fract(vMapUv.x*4.)-.5);
        float shoulder=smoothstep(.31,.47,abs(vMapUv.x-.5));
        float layer=smoothstep(.39,.76,amount+.18*shoulder-.31*smoothstep(.11,.23,track));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.69,.81,.95),.11+layer*.83);
      }
    }`)
   .replace('#include <opaque_fragment>', `
    if(wet>.5){
      vec3 eyeDir=normalize(vViewPosition);
      vec3 reflection=inverseTransformDirection(reflect(-eyeDir,normal),viewMatrix);
      float mask=smoothstep(.31,.68,amount);
      reflection.y+=.35*(amount-.5)+.07*(diffuseColor.r-.2);
      // Two slow, opposed wavelets break up the reflected horizon.
      vec2 wave=vec2(texture2D(roadNoise,rn*39.+vec2(.0,gust*.08)).r,
                     texture2D(roadNoise,rn*21.-vec2(gust*.051,.0)).r);
      reflection.xz+=(wave-.5)*(.15-.11*mask);
      reflection.y+=.024*(wave.x-wave.y);
      vec3 light=textureCube(wetSky,reflection).rgb;
      float f=pow(1.-clamp(dot(normal,eyeDir),0.,1.),3.);
      outgoingLight=outgoingLight*.68+light*(.035+.30*f)*(.32+.68*mask);
    }
    #include <opaque_fragment>`);
 };
 material.customProgramCacheKey=()=>'RoadDetail'+key;
 material.needsUpdate=true;
 return {wet,frost,gust};
}

// A dynamic stream of indexed quads. Each stream is a single draw call,
// including per-particle fade and colour across the entire sprite pool.
function quadStream(scene,capacity,map,bias=false){
 const mesh=bufferMesh(scene,T.Mesh,new T.MeshBasicMaterial({
  map,transparent:true,depthWrite:false,vertexColors:true,side:T.DoubleSide,
  polygonOffset:bias,polygonOffsetFactor:-1,polygonOffsetUnits:-2
 }),capacity*4);
 mesh.material.forceSinglePass=true;
 const g=mesh.geometry,indices=[];
 g.setAttribute('color',writeAttribute(capacity*4,4));
 g.setAttribute('uv',writeAttribute(capacity*4,2));
 for(let i=0;i<capacity*4;i+=4){
  indices.push(i,i+1,i+2,i+2,i+1,i+3);
  const uv=g.attributes.uv;
  uv.setXY(i,0,0);uv.setXY(i+1,1,0);uv.setXY(i+2,0,1);uv.setXY(i+3,1,1);
 }
 g.setIndex(indices);
 mesh.renderOrder=bias?1:3;
 return mesh;
}
function writeQuad(mesh,i,x,y,z,u,v,color,opacity) {
 const {position:p,color:c}=mesh.geometry.attributes;
 for(let k=0;k<4;k++){
  const a=k&1?1:-1,b=k<2?-1:1;
  p.setXYZ(i+k,x+a*u.x+b*v.x,y+a*u.y+b*v.y,z+a*u.z+b*v.z);
  c.setXYZW(i+k,color.r,color.g,color.b,opacity);
 }
}
function flush(mesh,n){
 const g=mesh.geometry;
 mesh.visible=n>0;
 if(!n)return;
 g.setDrawRange(0,n*6);
 g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=true;
}
// Bake soft, turbulent density once. Reuse a single mipmapped texture
// for gravel dust, impact haze, snow powder and road spray.
function plumeMap(){
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=128;
 const ctx=canvas.getContext('2d'),im=ctx.createImageData(128,128);
 const density=new Float32Array(128*128);
 for(let octave=4;octave<=64;octave*=2){
  const n=octave+1,samples=Float32Array.from({length:n*n},()=>rand()-.5);
  for(let y=0;y<128;y++)for(let x=0;x<128;x++){
   const u=x*octave/128,v=y*octave/128;
   const i=Math.floor(u)+Math.floor(v)*n;
   const a=u%1,b=v%1;
   const intensity=(samples[i]*(1-a)+samples[i+1]*a)*(1-b)+(samples[i+n]*(1-a)+samples[i+n+1]*a)*b;
   density[y*128+x]+=intensity*(4/octave)**.55;
  }
 }
 for(let i=0;i<density.length;i++){
  const x=(i%128-64)/64,y=(Math.floor(i/128)-64)/64;
  const d=clamp(1-Math.hypot(x,y),0,1);
  im.data[i*4]=im.data[i*4+1]=im.data[i*4+2]=255;
  im.data[i*4+3]=clamp(d*d*(3-2*d)*(1+density[i]),0,1)*255;
 }
 ctx.putImageData(im,0,0);
 return new T.CanvasTexture(canvas);
}
function treadTexture(){
 const c=document.createElement('canvas');c.width=64;c.height=128;
 const ctx=c.getContext('2d'),im=ctx.createImageData(64,128);
 for(let y=0,i=0;y<128;y++)for(let x=0;x<64;x++,i+=4){
  const shoulder=clamp(Math.min(x,63-x)/5,0,1);
  const groove=Math.abs((x%13)-6)<1.5?.46:1;
  const chevron=(y+Math.abs(x-32)*.62)%11<2?.67:1;
  im.data[i]=im.data[i+1]=im.data[i+2]=255;
  im.data[i+3]=255*shoulder*groove*chevron*(.57+.43*rand());
 }
 ctx.putImageData(im,0,0);
 const texture=new T.CanvasTexture(c);
 texture.wrapT=T.RepeatWrapping;
 return texture;
}
const charcoal=new T.Color(0x050608);
const trails=[0xb2936d,0xdcb385,0xdbe6eb,0x93795f,0xdfeaf3,0xd89661,0xab8661].map(c=>new T.Color(c));
const spray=new T.Color(0xd1dfed), smoke=new T.Color(0xd5d8d9);
const blackRubber=new T.Color(0x18181a),dirtTread=new T.Color(0x5c4230);
const maxMarks=780, sparkLimit=156;

export class Atmosphere{
 constructor(scene,renderer){
  this.scene=scene;this.renderer=renderer;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=.96;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  scene.fog=new T.FogExp2(0xd0e3f5,.00038);
  this.sky=new SkyProbe(renderer);
  this.dir=new V();
  this.sun=new T.DirectionalLight();
  this.fill=new T.HemisphereLight();
  this.lamp=new T.SpotLight(0xfff6db,0,103,.56,.55,1.47);
  scene.add(this.sun,this.fill,this.sun.target,this.lamp,this.lamp.target);
  this.gradient=gradient();
  this.occlusion=quadStream(scene,5,contactGradient(),true);
  this.marks=quadStream(scene,maxMarks,treadTexture(),true);
  this.marks.renderOrder=0;
  this.streaks=bufferMesh(scene,T.LineSegments,new T.LineBasicMaterial({vertexColors:true,blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false}),sparkLimit*2);
  this.streaks.geometry.setAttribute('color',writeAttribute(sparkLimit*2));
  this.streaks.renderOrder=4;
  this.sparks=Array.from({length:sparkLimit},()=>({p:new V(),v:new V(),life:0,age:0}));
  this.spark=0;
  this.puffs=Array.from({length:96},()=>({p:new V(),v:new V(),age:0,life:0}));
  this.plumes=quadStream(scene,this.puffs.length,plumeMap());
  this.right=new V();this.forward=new V();this.up=new V();this.lightX=new V();this.lightY=new V();
  this.u=new V();this.v=new V();this.motion=new V();
  this.lastPosition=new V();
  this.rain=bufferMesh(scene,T.LineSegments,new T.LineBasicMaterial({color:0xd9f1ff,transparent:true,opacity:.31,depthWrite:false}),3000);
  this.snow=bufferMesh(scene,T.Points,new T.PointsMaterial({color:0xffffff,map:this.gradient,transparent:true,opacity:.88,size:.13,depthWrite:false}),1500);
  this.drops=Array.from({length:1500},()=>new V(rand()*42-21,rand()*24-12,rand()*42-21));
  this.last=Array.from({length:2},()=>({a:new V(),b:new V(),center:new V(),valid:false,t:0}));this.markCount=0;this.puff=0;this.distance=0;
  this.tmp=new V();this.groundNormal=new V();this.baseTint=new T.Color();
  this.set('Day','Clear','High');
 }
 set(time,weather,quality){
  const p=profiles[time]||profiles.Day;
  const storm=({Clear:0,Fog:.49,Rain:.95,Snow:.64})[weather]||0;
  this.dir.set(...p.direction).normalize();
  if(this.time!==time || this.weather!==weather){
   this.sky.render(this.scene,this.dir,time,storm);
   this.time=time;this.weather=weather;
  }
  this.scene.fog.color.set(p.fog).lerp(new T.Color(time==='Night'?0x263451:0xb2c1c9),storm);
  this.scene.fog.density=({Clear:.00038,Fog:.005,Rain:.00115,Snow:.002})[weather]||.00038;
  this.baseTint.copy(this.scene.fog.color);this.region=-1;
  this.lightX.set(this.dir.z,0,-this.dir.x).normalize();
  this.lightY.crossVectors(this.dir,this.lightX);
  this.sun.color.set(p.sun);this.sun.intensity=p.power*(1.-storm*.85);
  this.fill.color.set(p.sky);this.fill.groundColor.set(p.ground);this.fill.intensity=p.fill*(1.+.47*storm);
  this.renderer.shadowMap.enabled=this.sun.castShadow=quality!=='Low';
  const shadow=this.sun.shadow;
  const size=quality==='Ultra'?2048:quality==='Medium'?512:1536;
  if(shadow.map&&size!==shadow.mapSize.x){shadow.map.dispose();shadow.map=null}
  shadow.mapSize.set(size,size);
  const extent=this.extent=quality==='Ultra'?47:quality==='High'?36:22
  Object.assign(shadow.camera,{left:-extent,right:extent,top:extent,bottom:-extent,near:.5,far:160});
  shadow.camera.updateProjectionMatrix();
  shadow.bias=-.00014;shadow.normalBias=.024;shadow.intensity=.83;
  this.rain.visible=weather==='Rain';this.snow.visible=weather==='Snow';
  this.count=quality==='Low'?410:quality==='Medium'?830:1500;
  this.particleScale=quality==='Low'?.46:quality==='Medium'?.78:1;
  this.rain.material.opacity=time==='Night'?.19:.245;
  this.snow.material.opacity=time==='Night'?.5:.66;
 }
 plume(x,y,z,color,strength,drift,life,size) {
  const p=this.puffs[this.puff++%this.puffs.length];
  p.age=0;p.life=life;p.size=size;p.opacity=strength;p.color=color;p.flip=rand()<.5?1:-1;
  p.p.set(x,y,z);
  p.v.copy(this.motion).multiplyScalar(drift);
  p.v.x+=rand()*1.2-.42;p.v.y=.48+rand()*.9;p.v.z+=rand()-.5;
 }
 impact(position,speed){
  if(speed<3)return;
  const count=Math.min(114,Math.ceil(speed*2.65*this.particleScale*(this.rain.visible?.47:1)));
  for(let i=0;i<count;i++){
   const s=this.sparks[this.spark++%sparkLimit];
   const energy=(.23+rand()*.77)*Math.min(22,speed*.86);
   s.p.copy(position);s.age=0;s.life=.135+.45*rand()+.093*energy/15;
   const theta=rand()*Math.PI*2,spread=energy*(.26+rand()*.68);
   s.v.set(Math.cos(theta)*spread,(rand()-.22)*.57*energy,Math.sin(theta)*spread);
   s.v.addScaledVector(this.motion,.08+rand()*.29);
  }
  // Ground contact lifts local dust, while a higher impact produces
  // compact metallic sparks and a small burst of neutral smoke.
  const high=this.world&&position.y-this.world.ground(position.x,-position.z)>.69;
  const color=this.rain.visible?spray:this.snow.visible?trails[4]:high?smoke:trails[this.region]||smoke;
  for(let i=0;i<Math.min(12,speed*.44)*this.particleScale;i++){
   this.plume(position.x,position.y,position.z,color,.155,.04+rand()*.12,.56+rand()*.56,.32+rand()*.6);
   const p=this.puffs[(this.puff-1)%this.puffs.length];
   p.v.x+=(rand()-.5)*5;p.v.z+=(rand()-.5)*5;
  }
 }
 mark(index,x,h,z,n,width,tint,alpha){
  const last=this.last[index];
  const m=this.marks.geometry;
  const {position:p,color:c,uv}=m.attributes;
  const t=this.tmp.set(x,h+.012,z),u=this.u,v=this.v;
  const len=t.distanceTo(last.center);
  if(last.valid&&len<.09)return;
  if(!last.valid||len>5.6){
   u.set(1,0,0).applyQuaternion(this.orientation);
   u.addScaledVector(n,-n.dot(u)).normalize().multiplyScalar(width);
   last.valid=true;last.t=0;
  }else{
   // Use the actual contact patch travel direction so drift stripes
   // stay connected around a bend even when the body rotates.
   u.crossVectors(v.subVectors(t,last.center),n).normalize().multiplyScalar(width);
   if(u.dot(v.subVectors(last.b,last.a))<0)u.negate();
   const k=(this.markCount++%maxMarks)*4;
   last.a.toArray(p.array,k*3);last.b.toArray(p.array,k*3+3);
   v.copy(t).sub(u).toArray(p.array,k*3+6);v.copy(t).add(u).toArray(p.array,k*3+9);
   const next=last.t+len*1.5;
   uv.setXY(k,0,last.t);uv.setXY(k+1,1,last.t);uv.setXY(k+2,0,next);uv.setXY(k+3,1,next);
   last.t=next%1;
   for(let j=0;j<4;j++)c.setXYZW(k+j,tint.r,tint.g,tint.b,alpha);
   for(const a of [p,c,uv]){
    a.addUpdateRange(k*a.itemSize,4*a.itemSize);
    a.needsUpdate=true;
   }
   m.setDrawRange(0,Math.min(maxMarks,this.markCount)*6);
  }
  last.a.copy(t).sub(u);last.b.copy(t).add(u);last.center.copy(t);
 }
 update(dt,car,physics,world,camera){
  const {position,velocity,quaternion}=physics;
  const t=this.tmp;
  this.motion.copy(velocity);this.orientation=quaternion;
  const target=this.sun.target.position.copy(position);
  // Stabilise the shadow projection at sub-texel camera displacements.
  const pitch=2*this.extent/this.sun.shadow.mapSize.x;
  for(const basis of [this.lightX,this.lightY]){
   const component=target.dot(basis);
   target.addScaledVector(basis,Math.round(component/pitch)*pitch-component);
  }
  this.sun.position.copy(target).addScaledVector(this.dir,78);
  const nose=car.model?.d??2.1;
  this.lamp.position.set(0,.81,-nose-.13).applyQuaternion(quaternion).add(position);
  this.lamp.target.position.set(0,-.81,-39).applyQuaternion(quaternion).add(position);
  this.lamp.intensity=car.lights?.emissiveIntensity>1?895:0;
  if(this.world!==world){
   this.road=world.roadSurface?.material?.map&&prepareRoad(world.roadSurface.material,this.sky,world);this.region=-1;
   this.world=world;this.markCount=0;this.marks.geometry.setDrawRange(0,0);
   this.lastPosition.set(1e6,0,0);
  }
  if(this.lastPosition.distanceToSquared(position)>900 || car!==this.lastCar){
   for(const p of this.puffs)p.life=0;
   for(const s of this.sparks)s.life=0;
   for(const mark of this.last)mark.valid=false;
   this.lastCar=car;this.distance=0;
  }
  this.lastPosition.copy(position);
  if(this.road){this.road.wet.value=+this.rain.visible;this.road.frost.value=+this.snow.visible;this.road.gust.value+=dt}
  if(this.rain.visible||this.snow.visible){
   const rain=this.rain.visible;
   const geo=(rain?this.rain:this.snow).geometry,arr=geo.attributes.position;
   for(let i=0;i<this.count;i++){
    const d=this.drops[i];
    d.y-=dt*(rain?21+(i%7):1.3+.31*(i%7));d.x+=dt*(rain?3:.29+(i%9)*.12);
    if(d.y< -12)d.y+=24;if(d.x>21)d.x-=42;
    // Repeat the volume in world space as the camera travels through it.
    const cam=camera.position;
    const x=d.x+42*Math.round((cam.x-d.x)/42),y=d.y+24*Math.round((cam.y-d.y)/24),z=d.z+42*Math.round((cam.z-d.z)/42);
    // Keep near-camera flakes and drops off the sightline.
    const dist=(x-cam.x)**2+(z-cam.z)**2+(y-cam.y)**2;
    if(rain){
     const wind=.031+.005*(i%9);
     arr.setXYZ(i*2,x,y,z);arr.setXYZ(i*2+1,dist<8?x:x+wind,dist<8?y:y-.25-.037*(i%8),z)
    }else arr.setXYZ(i,x+.53*Math.sin(y*.33+i),dist<14?y+14:y,z);
   }
   arr.needsUpdate=true;geo.setDrawRange(0,this.count*(rain?2:1));
  }
  const geom=this.streaks.geometry;
  let count=0;
  for(const s of this.sparks){
   if(s.age>=s.life)continue;
   s.age+=dt;
   const fade=clamp(1-s.age/s.life,0,1);
   s.v.y-=dt*9.81;s.v.multiplyScalar(Math.exp(-1.55*dt));s.p.addScaledVector(s.v,dt);
   const h=world.ground(s.p.x,-s.p.z);
   if(s.p.y<h){s.p.y=h+.025;s.v.y=Math.abs(s.v.y)*.43;s.v.x*=.76;s.v.z*=.76}
   s.p.toArray(geom.attributes.position.array,count*3);
   geom.attributes.color.setXYZ(count++,Math.min(1,2.1*fade),.92*fade,.52*fade**4);
   t.copy(s.p).addScaledVector(s.v,-.022).toArray(geom.attributes.position.array,count*3);
   geom.attributes.color.setXYZ(count++,.79*fade,.19*fade,.02*fade);
  }
  geom.setDrawRange(0,count);this.streaks.visible=count>0;
  if(count)geom.attributes.position.needsUpdate=geom.attributes.color.needsUpdate=true;
  const track=2*Math.abs(car.wheels[0].position.x),wb=2*Math.abs(car.wheels[0].position.z);
  const speed=velocity.length(),slip=physics.slip||0;
  const sector=world.sector?.(-position.z)?.index??0;
  if(this.weather==='Clear'){
   const index=airTint[sector]?sector:0;
   const a=this.region<0?1:1-Math.exp(-dt*1.85);
   const fog=this.scene.fog,weight=this.time==='Night'?0:this.time==='Sunset'?.16:.44;
   fog.color.lerp(this.baseTint,a*(1-weight)/(1-weight*a));
   fog.color.lerp(airTint[index],a*weight);
   fog.density+=((world.lab?.00038:haze[index])-fog.density)*a;
   this.region=index;
  }
  const wet=this.rain.visible,loose=sector===6,powder=this.snow.visible||sector===4;
  const radius=physics.spec?.radius??(car.wheels[0].position.y-(physics.suspension?.[0]||0));
  const moving=physics.grounded&&speed>2.4;
  this.distance+=dt*speed;
  const emit=this.distance>.45&&dt>0;
  if(emit)this.distance=0;
  const forward=this.forward.set(0,0,-1).applyQuaternion(quaternion);
  const u=this.u,v=this.v;
  let shadows=0;
  for(let i=0;i<5;i++){
   const last=i>=3?this.last[i-3]:null;
   if(i){
    const w=car.wheels[i-1];
    if(!w.visible){if(last)last.valid=false;continue}
    t.copy(w.position).applyQuaternion(quaternion).add(position);
   }else t.copy(position);
   const x=t.x,z=t.z,h=world.ground(x,-z);
   if(Math.abs(t.y-h)>2.35){if(last)last.valid=false;continue}
   const dx=world.ground(x-.25,-z)-world.ground(x+.25,-z);
   const dz=world.ground(x,.25-z)-world.ground(x,-.25-z);
   // Ignore the discontinuity at a step or the ramp lip.
   const n=this.groundNormal.set(Math.abs(dx)<1?dx:0,.5,Math.abs(dz)<.36?dz:0).normalize();
   const gap=(t.y-h)*n.y-(i?radius:0);
   if(gap>1.35||gap<-.9){if(last)last.valid=false;continue}
   u.crossVectors(forward,n).normalize();
   v.crossVectors(n,u).normalize();
   const size=1+Math.max(0,gap)*.45;
   u.multiplyScalar(size*(i?radius*1.21:track*.91));
   v.multiplyScalar(size*(i?radius*1.46:wb*1.07));
   writeQuad(this.occlusion,4*shadows++,x,h+(world.roam?(Math.abs(x-360)<133&&Math.abs(z+800)<218?.041:.105):.012),z,u,v,charcoal,(i?.98:.93)*clamp(1-gap*.92,0,1));
   if(!last)continue;
   if(!moving||gap>.105||gap<-.24){last.valid=false;continue}
   if(!emit)continue;
   const shoulder=world.pass?false:Math.abs(x-world.center(-z))>world.width*.5-.32;
   const contact=world.surface?.(x,-z);
   const dirt=contact?contact.road===false||contact.name==='Quarry gravel':loose||shoulder||sector===5;
   const slide=clamp((slip-.17)*1.5,0,1);
   const sprayLevel=clamp((speed-7)/25,0,1);
   const billow=(wet||powder||dirt)?sprayLevel:0;
   const strength=Math.max(slide,billow*.78);
   if(strength>.03){
    const color=wet?spray:powder?trails[4]:dirt?trails[sector]||trails[0]:smoke;
    const alpha=(wet?.18:dirt?.28:.23)*strength;
    if(velocity.lengthSq()>620&&this.particleScale>.65&&Math.abs(gap)<.095&&rand()<.42){
     this.plume(x+forward.z*(i===3?.18:-.18),h+.05,z,color,alpha*.54,.012,.25+rand()*.23,.085+rand()*.062)
    }
    this.plume(x,h+.12,z,color,alpha,.014+.032*rand(),(wet?.36:.84)+rand()*.39,.18+rand()*.26);
   }
   if(slide>.025||dirt||powder){
    this.mark(i-3,x,h,z,n,clamp(radius*.34,.087,.187),dirt?dirtTread:blackRubber,
      wet?.19*slide:powder?.27+.29*slide:dirt?.35+.37*slide:.12+slide*.66);
   }else last.valid=false;
  }
  flush(this.occlusion,shadows);
  this.right.set(1,0,0).applyQuaternion(camera.quaternion);
  this.up.set(0,1,0).applyQuaternion(camera.quaternion);
  let clouds=0;
  const lighting=this.time==='Night'?.24:this.time==='Sunset'?.74:1;
  for(const p of this.puffs){
   if(p.age>=p.life)continue;
   p.age+=dt;
   const fade=1-p.age/p.life;
   if(fade<=0||camera.position.distanceToSquared(p.p)<.56)continue;
   p.p.addScaledVector(p.v,dt);
   p.v.multiplyScalar(Math.exp(-.67*dt));
   const size=p.size+p.age*(.95+Math.min(1,p.life)*.85);
   u.copy(this.right).multiplyScalar(size*1.19*p.flip);
   v.copy(this.up).multiplyScalar(size*.91);
   writeQuad(this.plumes,clouds++*4,p.p.x,p.p.y,p.p.z,u,v,p.color,p.opacity*fade*lighting);
  }
  flush(this.plumes,clouds);
 }
}
