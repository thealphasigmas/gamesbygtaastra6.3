'use strict';
// The simulation may be accelerated. Real seconds drive rain, audio and exposure.
var weatherFrame = (function(){
 const modes={
 // horizon, zenith, sun disc, sky light, ground light, sunlight, ambient/directional strength, fog, cloud, solar altitude, glow
 Clear:[0xffefdb,0x438ed3,0xfff3d0,0xfff9ef,0xd0d5e5,0xffe3bd,1.86,2.05,.0087,.43,.65,.97],
 Monsoon:[0xb6c6c8,0x465c70,0xd9ecf3,0xdfedfc,0xb8c9d8,0xe1eaff,1.88,.5,.016,.9,.55,.035],
 Mist:[0xede6d8,0x9eafbb,0xffdeb0,0xfff9ee,0xc3cacc,0xffedca,2.12,.61,.027,.58,.24,.33],
 Sunset:[0xffb672,0x50578b,0xff8a36,0xffdfdc,0xc3bedc,0xffb060,1.68,2.62,.010,.5,.112,1],
 Night:[0x394057,0x060d21,0xcce6ff,0x9db9ea,0x7686ae,0xb5c8ff,1.13,.56,.010,.28,.55,.24]
 };
 const cpuSky={horizon:0,zenith:0,solar:0,dir:null,glow:1,night:0,r:1,g:1,b:1};
 let ambient,uniforms,headlamp,localLamp,glass,glassContext,overlay,rainCtx,audioFx;
 const web=!!renderer.isWebGLRenderer;
 const helperColor=new T.Color(),dir=new T.Vector3(),origin=new T.Vector3();
 const state={};
 for(const name in modes){
   const a=modes[name];
   state[name]=a.map((value,i)=>i<6?new T.Color(value):value);
 }
 let droplets=[],lastAngle=.095,glassTick=1,cover=0,nextAudio=0;
 function prepareSky(){
   ambient=scene.children.find(o=>o.isHemisphereLight);
   if(!web)return;
   // Low-resolution periodic noise repeated at four scales, using hardware bilinear filtering.
   const noise=new Uint8Array(128*128*4);
   let seed=571;
   for(let i=0;i<noise.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;noise[i]=seed>>>24}
   const texture=new T.DataTexture(noise,128,128,T.RGBAFormat);
   texture.wrapS=texture.wrapT=T.RepeatWrapping;
   texture.minFilter=texture.magFilter=T.LinearFilter;texture.needsUpdate=true;
   uniforms={
     cloudNoise:{value:texture},timeSec:{value:0},density:{value:0},sunPower:{value:1},night:{value:0},solarDir:{value:new T.Vector3()},
     zenith:{value:new T.Color()},horizon:{value:new T.Color()},solar:{value:new T.Color()}
   };
   const previous=sky.material;
   sky.material=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms,vertexShader:previous.vertexShader,fragmentShader:`
    varying vec3 dir;
    uniform sampler2D cloudNoise;
    uniform float timeSec, density, sunPower, night;
    uniform vec3 zenith,horizon,solar,solarDir;
    void main(){
      vec3 ray=normalize(dir);
      float h=clamp(ray.y,0.,1.);
      float angle=max(0.,dot(ray,solarDir));
      vec3 color=mix(horizon,zenith,pow(smoothstep(0.,.74,h),.36));
      if(h>.002){
        vec2 uv=ray.xz/(h+.075)*vec2(.045,.068)+vec2(.00048,.000083)*timeSec;
        float n=dot(vec4(texture2D(cloudNoise,uv).r,texture2D(cloudNoise,uv*2.03).g,texture2D(cloudNoise,uv*4.17).b,texture2D(cloudNoise,uv*8.37).a),vec4(.53,.26,.14,.07));
        float cloud=smoothstep(.77-density*.39,.96-density*.43,n)*smoothstep(.025,.18,h);
        float glow=sunPower*(.87*pow(angle,20.)+1.08*pow(angle,390.));
        vec3 bright=mix(vec3(1.,.994,.956),solar,min(.85,glow));
        vec3 cloudColor=mix(bright,zenith,clamp(.15+1.42*(n-.57)+density*.29,0.,.94));
        color+=solar*glow;
        color+=mix(vec3(2.5),vec3(.93),night)*smoothstep(.99970,.99982,angle)*smoothstep(.07,.2,sunPower);
        if(night>.1){
          vec2 p=ray.xz/(ray.y+.96)*256.;
          float hash=fract(sin(dot(floor(p),vec2(17.12,93.43)))*5948.);
          color+=vec3(.82,.86,1.)*smoothstep(.994,1.,hash)*(1.-smoothstep(.02,.21,length(fract(p)-.5)))*night*smoothstep(.09,.5,h);
        }
        color=mix(color,mix(cloudColor,zenith*.73,night),cloud);
      }
      gl_FragColor=vec4(color,1.);
      #include <colorspace_fragment>
    }`});
   previous.dispose();
   headlamp=new T.SpotLight(0xffefd1,0,105,.31,.72,1.15);
   headlamp.castShadow=false;
   localLamp=new T.PointLight(0xffebbf,0,24,1.45);
   scene.add(headlamp,headlamp.target,localLamp);
 }
 function prepareRain(){
   overlay=document.createElement('canvas');
   overlay.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:none';
   view.after(overlay);
   rainCtx=overlay.getContext('2d');
   const canvas=document.createElement('canvas');canvas.width=768;canvas.height=256;
   glassContext=canvas.getContext('2d');
   const map=new T.CanvasTexture(canvas);map.generateMipmaps=false;map.minFilter=T.LinearFilter;
   map.colorSpace=T.SRGBColorSpace;
   glass=new T.Mesh(new T.PlaneGeometry(2.96,.956),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide}));
   glass.visible=false;glass.renderOrder=12;glass.position.set(0,1.588,-49.908);vehicle.add(glass);
   for(let i=0;i<525;i++) droplets.push({x:Math.random()*768,y:Math.random()*256,r:.60+Math.random()**3*3.2,age:Math.random()*2.6});
 }
 function drops(seconds,tunnel){
   const c=glassContext,angle=typeof window.wiperAngle==='function'?window.wiperAngle():window.wipers?.095+1.24*(.5-.5*Math.cos(clock*4.1)):.095;
   c.clearRect(0,0,768,256);
   const min=Math.min(lastAngle,angle)-.06,max=Math.max(lastAngle,angle)+.06;
   lastAngle=angle;
   const count=eco?270:droplets.length;
   for(let i=0;i<count;i++){
     const drop=droplets[i];
     if((drop.age+=seconds)<0)continue;
     if(drop.y>260||drop.age>4.4){
       drop.x=Math.random()*768;drop.y=Math.random()*256;drop.age=0;
       if(tunnel){drop.age=-.24;continue}
     }
     if(tunnel&&drop.age<.4){drop.age=-.25;continue}
     const {x,y,r}=drop;
     const dx=1.175-Math.abs(x/768-.5)*2.96,dy=.508+(.5-y/256)*.956;
     const d=dx*dx+dy*dy;
     if(window.wipers&&d>.022&&d<1.12){
       const a=Math.atan2(dy,dx);
       if(a>=min&&a<=max){drop.age=-.25-Math.random()*.8;drop.x=Math.random()*768;drop.y=Math.random()*256;continue}
     }
     const trail=Math.max(0,r-2.45);
     drop.y+=seconds*(r*.64+trail*trail*17);
     c.globalAlpha=Math.min(1,drop.age*5);
     c.beginPath();c.ellipse(x,y,r,r*1.13+trail*.4,-.06,0,Math.PI*2);
     c.fillStyle='rgba(14,38,52,.34)';c.fill();
     c.fillStyle='rgba(220,244,255,.75)';c.fillRect(x-r*.54,y+r*.24,Math.max(.8,r),Math.max(.76,r*.4));
     if(trail>0){
       c.fillStyle='rgba(224,243,255,.21)';c.fillRect(x-.6,y-r-trail*8,1.2,trail*8);
       c.fillStyle='rgba(255,255,255,.81)';c.fillRect(x-r*.28,y-r*.79,.88,.88)
     }
   }
   c.globalAlpha=1;
   glass.material.map.needsUpdate=true;
 }
 function rain(dt,raining,tunnel){
   if(!overlay&&!raining)return;
   if(!overlay)prepareRain();
   const cab=driving&&mode===4;
   glass.visible=cab&&raining;
   if(glass.visible&&(glassTick+=dt)>(eco?.065:.035)){drops(glassTick,tunnel);glassTick=0}
   const inCoach=aboard&&mode<2,underRoof=!aboard&&!walkMetres&&p.x<11&&Math.abs(p.z)<54;
   const show=raining&&!tunnel&&!inCoach&&!underRoof;
   if(!show){overlay.style.display='none';return}
   overlay.style.display='block';
   const w=Math.min(innerWidth,eco?760:1280),h=Math.round(innerHeight*w/innerWidth);
   if(overlay.width!==w||overlay.height!==h){overlay.width=w;overlay.height=h}
   const c=rainCtx;c.clearRect(0,0,w,h);c.save();
   if(cab){
     // Clip projected rain to the actual windshield, including cab free look.
     camera.updateMatrixWorld();
     c.beginPath();
     for(const x of [-1.48,1.48]){
       for(const y of x<0?[1.11,2.06]:[2.06,1.11]){
         origin.set(x,y,-49.95).applyMatrix4(vehicle.matrix).project(camera);
         c.lineTo((origin.x+1)*w*.5,(1-origin.y)*h*.5)
       }
     }
     c.closePath();c.clip();
   }
   const fraction=velocity/30;
   for(let layer=0;layer<3;layer++){
     c.strokeStyle='rgba(224,244,255,'+((.19+layer*.055)*(cab?.74:1))+')';
     c.lineWidth=.65+layer*.35;c.beginPath();
     const count=eco?56:126;
     for(let i=0;i<count;i++){
       const seed=i*17.37+layer*2.3;
       const age=(seed+clock*(.69+.48*layer+(i%5)*.103))%1;
       const y=age*(h+30)-15,wind=(age-.5)*(54+layer*31+12*Math.sin(clock*.88));
       const x=((seed*1.26735)%1)*w+wind;
       const len=6+layer*6+(i%7),travelX=mode===2?-.9:(cab?fraction*(x/w-.5)*2.5:0);
       c.moveTo(x,y);c.lineTo(x+len*(.15+travelX),y+len)
     }
     c.stroke()
   }
   c.restore();
 }
 function atmosphereAudio(environment,raining){
   if(!audio||!gain||!gain.gain.value||clock<nextAudio||typeof audio.createBiquadFilter!=='function')return;
   nextAudio=clock+.085;
   if(!audioFx){
     const buffer=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate);
     const data=buffer.getChannelData(0);
     for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
     const source=audio.createBufferSource();source.buffer=buffer;source.loop=true;
     function band(f,q){
       const b=audio.createBiquadFilter(),g=audio.createGain();g.gain.value=0;
       b.type='bandpass';b.frequency.value=f;b.Q.value=q;
       source.connect(b).connect(g).connect(gain);return g.gain
     }
     audioFx={wind:band(204,.75),spray:band(2880,.58),rumble:band(77,2.5),roar:band(524,1.4),echo:audio.createGain(),beat:0};
     audioFx.echo.gain.value=0;
     const delay=audio.createDelay();delay.delayTime.value=.19;
     hiss.connect(delay).connect(audioFx.echo).connect(gain);
     source.start()
   }
   const tunnel=environment==='tunnel',bridge=environment==='bridge',v=velocity/30,quiet=aboard&&ac&&mode<3?.53:1;
   const fx=audioFx,t=audio.currentTime;
   fx.wind.setTargetAtTime(quiet*(.055+v*(bridge?1.25:.56)),t,.16);
   fx.spray.setTargetAtTime(raining&&!tunnel?quiet*(.19+.08*Math.sin(clock*.54)) : 0,t,.18);
   fx.rumble.setTargetAtTime(v*(tunnel?2.54:bridge?2.05:.74),t,.17);
   fx.roar.setTargetAtTime(tunnel?v*.89:0,t,.16);
   fx.echo.gain.setTargetAtTime(tunnel?.74:0,t,.18);
   if(bridge&&velocity>1&&clock>fx.beat){
     fx.beat=clock+13.38/velocity;tone(73,.21,.01,.41);tone(159,.16,.085,.17)
   }
 }
 return function weatherFrame(dt){
   if(!ambient)prepareSky();
   const requested=window.weatherMode||'Clear',automatic=requested==='Auto';
   let first=state[requested]?requested:'Clear',second=first,mix=0;
   if(automatic){
     const time=((Number(window.skyHour)||0)%24+24)%24;
     const day=Math.min(time,24-time);
     if(day<5.1)first=second='Night';
     else if(day<6.3){first='Night';second='Sunset';mix=(day-5.1)/1.2}
     else if(day<8){first='Sunset';second='Clear';mix=(day-6.3)/1.7}
   }
   const a=state[first],b=state[second],num=i=>a[i]+(b[i]-a[i])*mix;
   const night=(first==='Night'?1-mix:0)+(second==='Night'?mix:0);
   const field=typeof trackEnvironment==='function'?trackEnvironment():'';
   const tunnel=field==='tunnel',raining=first==='Monsoon';
   cover+=((tunnel?1:0)-cover)*(1-Math.exp(-dt*6));
   const bright=1-.78*cover;
   function set(c,i,f=1){return c.copy(a[i]).lerp(b[i],mix).multiplyScalar(f)}
   set(scene.fog.color,0,bright*bright);
   scene.background.copy(scene.fog.color);scene.fog.density=num(8)+cover*.013;
   if(ambient){
     set(ambient.color,3);set(ambient.groundColor,4);ambient.intensity=num(6)*(.38+bright*.62)
   }
   set(sun.color,5);sun.intensity=num(7)*(1-cover);
   dir.set(automatic&&window.skyHour<12?.8:-.8,num(10),-.56).normalize();
   if(web){
     const u=uniforms;
     set(u.zenith.value,1,bright);set(u.horizon.value,0,bright*bright);set(u.solar.value,2);
     u.night.value=night;u.density.value=num(9);u.sunPower.value=num(11)*(1-cover);u.timeSec.value=clock;
     u.solarDir.value.copy(dir);
     sun.position.copy(sun.target.position).addScaledVector(dir,57);
     const darkness=Math.max(night,cover,raining?.21:0);
     headlamp.position.set(0,1.08,-50.48).applyMatrix4(vehicle.matrix);
     headlamp.target.position.set(0,-1.3,-78).applyMatrix4(vehicle.matrix);
     headlamp.intensity=train.visible?darkness*107:0;
     localLamp.position.copy(camera.position);localLamp.position.y+=1.14;
     localLamp.intensity=darkness*(aboard&&mode<3?2.1:mode===4?.8:7.2)
   }else{
     cpuSky.horizon=scene.fog.color.getHex();cpuSky.zenith=set(helperColor,1,bright).getHex();
     cpuSky.solar=set(helperColor,2).getHex();cpuSky.dir=dir;cpuSky.glow=num(11)*(1-cover);cpuSky.night=night;
     const warm=(first==='Sunset'?1-mix:0)+(second==='Sunset'?mix:0);
     cpuSky.r=1-night*.71-cover*.48-raining*.21;
     cpuSky.g=1-night*.61-cover*.43-raining*.14-warm*.16;
     cpuSky.b=1-night*.43-cover*.36-raining*.09-warm*.29;
     scene.userData.cpuSky=cpuSky;
   }
   if(typeof view.after==='function')rain(dt,raining,tunnel);
   atmosphereAudio(field,raining)
 }
})();
