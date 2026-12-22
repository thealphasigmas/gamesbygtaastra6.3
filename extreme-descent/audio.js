// Original procedural motor, chassis and environmental audio. All frequencies
// follow the simulation. No downloaded or looped engine samples are used.
const clamp = (x, a=0, b=1) => Math.max(a, Math.min(b, x))
const rand = (a,b) => a+Math.random()*(b-a)
// Ignition count in a four-stroke cycle, intake resonance, roughness, turbo,
// and electric motor contribution. Tuned separately for each body.
const motors = {
  'V10 supercar':   [10, 300, .20, 0, 0],
  'Expedition SUV': [6, 155, .47, .8, 0],
  'Hybrid hypercar':[12, 345, .16, .3, 1],
  'Rally hatch':    [4, 250, .43, 1, 0],
  'V8 muscle':      [8, 145, .54, 0, 0],
  'Desert pickup':  [8, 180, .46, .55, 0],
  'Urban compact':  [4, 310, .23, 0, 0],
  'Touring sedan':  [6, 245, .19, .8, 0],
}

// Share a base motor family between related vehicles. Redline, power density,
// and chassis scale colour the exhaust note and body resonance independently.
function voice(spec){
  const text=[spec.type,spec.name,spec.motor].join(' ')
  const [count,intake,texture,turbo,motor]=motors[spec.motor]||motors[spec.type]||
    motors[spec.mass>2300?'Desert pickup':spec.hp>500?'V10 supercar':spec.hp>225?'Touring sedan':'Urban compact']
  const stated=text.match(/\b(?:V|W|I|H|inline[- ]?|flat[- ]?)(3|4|5|6|8|10|12|16)\b/i)
  const n=stated ? +stated[1]:spec.hp<75?3:count
  const electric=/\b(EV|electric|BEV)\b/i.test(spec.type)&&!/hybrid/i.test(spec.type)
  const hybrid=!electric&&(motor||/hybrid/i.test(text))
  const diesel=spec.rpm<=5200||/diesel|hauler|semi truck|bus/i.test(text)
  const scale=clamp((spec.mass-1580)/1500,-.6,1)
  const power=clamp(spec.hp/spec.mass-.25,-.2,.48)
  const tune=clamp((spec.rpm-7250)/2400,-1,1)
  const res=intake*(1+tune*.12-scale*.12)
  const rough=clamp(texture+scale*.1-power*.16+(diesel ? .23:0),.1,.82)
  const boost=electric||/classic/i.test(text)?0:/turbo|supercharg/i.test(text)?1:diesel ? .84:turbo
  const tone=1+tune*.16+power*.34-scale*.12
  return {n,res,rough,boost,hybrid,electric,diesel,tone}
}

// Build a pressure pulse train in the frequency domain. Unequal header lengths
// and alternating exhaust banks give each motor its own half-order harmonics.
function combustion(c,n,rough,side){
  const re=new Float32Array(97), im=new Float32Array(97)
  for(let k=1;k<re.length;k++){
    for(let j=0;j<n;j++){
      const bank=n===8?[1,-1,-1,1,-1,1,1,-1][j]:j%2?1:-1
      const weight=(1+side*bank*.53+rough*Math.cos(j*3.6+.7))/
        (1+Math.pow(k/(n*1.28),1.52))
      const phase=(j+.18*rough*Math.sin(j*4.73)+.055*bank)*2*Math.PI*k/n
      re[k]+=weight*Math.cos(phase)
      im[k]+=weight*Math.sin(phase)
    }
    im[k]+=k===2?n*.21:k===n/2?n*.33:k===n?n*.4:0
  }
  return c.createPeriodicWave(re,im)
}

export class AudioEngine {
  constructor(){ this.lastHit=this.lastThump=-1; this.intensity=0; this.nextThunder=0 }
  start(){
    const Ctx=window.AudioContext||window.webkitAudioContext
    if(!Ctx) return
    if(!this.c){
      this.c=new Ctx({latencyHint:'interactive'})
      this.setup()
    }
    if(this.c.state==='suspended') this.c.resume().catch(()=>{})
  }
  setup(){
    const c=this.c
    const gain=(out,val=0)=>{
      const a=c.createGain(); a.gain.value=val; a.connect(out); return a
    }
    const filter=(out,type,f,q=.7)=>{
      const a=c.createBiquadFilter()
      a.type=type; a.frequency.value=f; a.Q.value=q; a.connect(out)
      return a
    }
    const limit=c.createDynamicsCompressor()
    limit.threshold.value=-11; limit.knee.value=12; limit.ratio.value=6
    limit.attack.value=.003; limit.release.value=.18
    // Keep an optional tap for recordings without capturing microphone audio.
    this.master=gain(c.destination)
    limit.connect(this.master)
    // The garage can be open while the driving soundscape is paused.
    this.latch=gain(c.destination)
    this.cabin=filter(limit,'lowpass',19000)
    this.bus=gain(this.cabin,1)
    this.noise=c.createBuffer(1,Math.floor(c.sampleRate*3.77),c.sampleRate)
    const data=this.noise.getChannelData(0)
    for(let i=0;i<data.length;i++) data[i]=rand(-1,1)
    const channel=(out,pan)=>{
      const a=c.createStereoPanner(); a.pan.value=pan; a.connect(out); return a
    }
    const osc=(out,f,type='sine')=>{
      const a=c.createOscillator(); a.frequency.value=f; a.type=type
      a.connect(out); a.start(); return a
    }
    const noise=(out,type,f,q,pan)=>{
      const g=gain(channel(out,pan)), filterNode=filter(g,type,f,q)
      const src=c.createBufferSource()
      src.loop=true; src.buffer=this.noise; src.connect(filterNode)
      src.start(0,rand(0,3))
      return {level:g.gain,hz:filterNode.frequency,rate:src.playbackRate}
    }
    this.drive=gain(this.bus)
    this.inlet=filter(this.drive,'lowpass',700,.25)
    this.intake=filter(this.inlet,'peaking',170,.88)
    this.intake.gain.value=6
    this.banks=[-1,1].map(side=>osc(channel(this.intake,side*.42),7))
    // Low-frequency irregularities in combustion and drivetrain.
    // Route flutter only to oscillator detune inputs.
    const fm=c.createBufferSource(); fm.buffer=this.noise; fm.loop=true
    const vib=filter(gain(this.banks[0].detune,380),'lowpass',24)
    vib.connect(gain(this.banks[1].detune,460))
    fm.connect(vib); fm.start()
    this.chuff=noise(this.intake,'bandpass',175,.82,-.14)
    this.whirl=noise(this.bus,'bandpass',1200,12,.17)
    this.turbine=gain(this.bus)
    this.whistle=osc(this.turbine,1000)
    this.wind=noise(this.bus,'lowpass',730,.35,.33)
    this.gust=noise(this.bus,'bandpass',320,.73,-.45)
    this.road=noise(this.bus,'lowpass',290,.57,-.18)
    this.scrape=noise(this.bus,'bandpass',1800,3,-.21)
    this.spray=noise(this.bus,'highpass',1700,.3,.3)
    this.rain=noise(this.bus,'bandpass',2750,.67,-.3)
    this.skid=noise(this.bus,'bandpass',1100,9,.22)
    this.squeal=noise(this.bus,'bandpass',890,32,-.27)
    this.honk=gain(this.bus)
    osc(this.honk,398,'triangle'); osc(this.honk,502,'triangle')
    this.waves=new Map()
  }
  horn(active){
    if(this.honk) this.honk.gain.setTargetAtTime(active ? .115:0,this.c.currentTime,.012)
  }
  door(opening){
    if(!this.c)return
    const t=this.c.currentTime
    if(t-(this.doorAt??-1)<.05)return
    this.doorAt=t
    const f=rand(.94,1.06)
    const grain=(offset,duration,volume,start,end,tone=false,q=1)=>
      this.hit(t+offset,duration,volume,start*f,end*f,tone,q,0,this.latch)
    if(opening){
      grain(0,.071,.32,3580,1430)
      grain(.023,.13,.49,970,270)
      grain(.028,.18,.11,169,84,true)
      grain(.087,.098,.15,2650,870)
      grain(.124,.35,.13,443,840,false,4)
    }else{
      grain(.02,.38,.12,625,370,false,3)
      grain(.437,.13,.52,1870,330)
      grain(.45,.35,.26,119,58,true)
      grain(.457,.46,.93,390,88)
      grain(.483,.091,.22,3230,1310)
      grain(.514,.21,.14,590,365,false,3)
    }
  }
  // Short, independently pitched sound grains for impacts and shift transients.
  hit(t,duration,volume,hz,endHz,tone=false,q=.85,pan=0,bus=this.bus){
    const c=this.c, src=tone?c.createOscillator():c.createBufferSource()
    const env=c.createGain()
    let band
    if(tone){ band=src.frequency; src.connect(env) }
    else {
      src.buffer=this.noise
      const f=c.createBiquadFilter(); f.type='bandpass'; f.Q.value=q
      band=f.frequency
      src.connect(f); f.connect(env)
    }
    band.setValueAtTime(hz,t)
    band.exponentialRampToValueAtTime(endHz,t+duration*.79)
    env.gain.setValueAtTime(0,t)
    env.gain.linearRampToValueAtTime(Math.max(.0001,volume),t+.004)
    env.gain.exponentialRampToValueAtTime(.00005,t+duration)
    const out=pan?c.createStereoPanner():bus
    if(pan){ out.pan.value=pan; out.connect(bus) }
    env.connect(out)
    src.onended=()=>{ src.disconnect(); env.disconnect(); if(pan) out.disconnect() }
    if(tone) src.start(t)
    else src.start(t,rand(0,.68))
    src.stop(t+duration+.01)
  }
  impact(speed){
    if(!this.c||this.paused||speed<.9||!Number.isFinite(speed)) return
    const t=this.c.currentTime, v=clamp(speed/20,.09,1)
    if(t-this.lastHit<.11 && v<this.intensity+.12) return
    this.lastHit=t; this.intensity=v
    const scale=(this.scale||1)*rand(.94,1.04), stretch=clamp(1/scale,.86,1.65)
    // Fast panel buckle, lower subframe resonance and delayed debris shower.
    this.hit(t,(.16+.4*v)*stretch,.49*v,119*scale,43*scale,true)
    this.hit(t,(.25+.45*v)*stretch,1.86*v,365*scale,71*scale)
    this.hit(t,.09+.42*v,.63*v,2980*scale,630*scale)
    if(speed>4){
      for(let i=0;i<5;i++){
        const f=rand(390,2300)*scale,offset=(i*.036+rand(.002,.031))*stretch
        this.hit(t+offset,.15+v*.34,.77*v,f,f*rand(.24,.62),false,2.3,rand(-.66,.66))
      }
      this.hit(t+.082*stretch,.61*stretch,.72*v,212*scale,96*scale,false,1.1)
      this.hit(t+.174*stretch,.93*stretch,.12*v,580*scale,130*scale,false,.86)
    }
    if(speed>12){
      for(let i=0;i<9;i++){
        const f=rand(1900,8000)*scale
        const offset=rand(.03,.68)*stretch,pan=rand(-.83,.83)
        this.hit(t+offset,rand(.09,.29),.03*v,f,f*.96,true,1,pan)
        if(i<5)this.hit(t+offset,.21,.24*v,f*.92,f*.51,false,2,pan)
      }
    }
  }
  update(dt,p,spec,weather,cameraMode,volume=1,paused=false,slow=1,camera=null,damage=null){
    if(!this.c) return
    const t=this.c.currentTime
    const set=(param,val,tc=.04)=>{ if(Number.isFinite(val)) param.setTargetAtTime(val,t,tc) }
    this.paused=paused
    set(this.latch.gain,clamp(volume)*.72,.012)
    set(this.master.gain,paused?0:clamp(volume)*.78,.017)
    if(paused||!p||!spec){ this.horn(false); this.distance=null; return }
    const key=spec.name||spec.type
    const changed=!this.profile||this.motor!==key
    if(changed) this.profile=voice(spec)
    const {n,res,rough,boost,hybrid,electric,diesel,tone}=this.profile
    const wear=clamp(damage?.engine||0)
    const rpm=wear>.96?0:Math.max(0,p.rpm||0), rev=clamp(rpm/spec.rpm)
    const load=clamp(p.throttle||0), velocity=p.velocity.length()
    const speed=clamp(velocity/84), slip=p.grounded?clamp(p.slip||0):0
    const cockpit=cameraMode==='Cockpit', wet=weather==='Rain'
    const biome=p.world?.sector?.(-p.position.z)?.index
    const roughness=biome===5||biome===6?1.45:biome===4?.66:1
    const vents=Object.values(p.open||p.windows||{}).reduce((sum,v)=>sum+v,0)
    const aperture=clamp(vents*.48)
    const vibration=p.suspension?.reduce((sum,v)=>sum+Math.abs(v),0)||0
    if(vibration>.29&&p.grounded&&speed>.08&&t>(this.rattle||0)){
      this.rattle=t+.105
      this.hit(t,.096,Math.min(.29,vibration*.38),214,62,true)
    }
    let pitch=1
    const pos=camera?.position||camera
    if(pos && p.position?.distanceTo){
      const d=p.position.distanceTo(pos)
      if(this.distance!=null && this.cameraMode===cameraMode && d>13 && dt>0){
        const radial=clamp((d-this.distance)/dt,-100,100)
        pitch=343/(343+radial)
      }
      this.cameraMode=cameraMode; this.distance=d
      set(this.bus.gain,1/(1+Math.max(0,d-8)*.044),.065)
    }
    this.scale=pitch*clamp(Math.sqrt(slow),.24,1.15)
    const s=this.scale
    set(this.cabin.frequency,cockpit?1950+aperture*8000:18500,.065)
    if(changed){
      this.motor=key
      if(!this.waves.has(this.motor)){
        // PeriodicWave may keep a large per-octave wavetable behind the scenes.
        if(this.waves.size>=4) this.waves.delete(this.waves.keys().next().value)
        this.waves.set(this.motor,[-1,1].map(side=>combustion(this.c,n,rough,side)))
      }
      this.banks.forEach((bank,i)=>bank.setPeriodicWave(this.waves.get(this.motor)[i]))
      this.gear=p.gear; this.load=load; this.grounded=p.grounded
      if(electric) this.hit(t,.41,.068,540,810,true)
      else {
        this.hit(t,.47,.25,55*tone,115*tone,true)
        this.hit(t,.47,.33,1900,180)
      }
    }
    const miss=wear>.52 && Math.sin(t*27+2*Math.sin(t*13))>1.6-wear
    if(!rpm && this.running) this.hit(t,.48,.41,190,42)
    if(miss&&!this.missing&&rpm) this.hit(t,.092,.224,314,90)
    this.running=rpm>0; this.missing=miss
    for(const bank of this.banks) set(bank.frequency,Math.max(1,rpm/120*s*(miss ? .89:1)),.032)
    set(this.drive.gain,rpm&&!electric?(.143+.119*load+.068*rev)*(1-.29*rev)*(miss ? .23:1):0,.022)
    set(this.inlet.frequency,(445+2600*rev+1170*load)*s*tone)
    set(this.intake.frequency,(res+rev*108)*s)
    set(this.chuff.hz,(130+350*rev+85*load)*s*tone)
    set(this.chuff.level,(.54+load*.93+rev*.55)*(diesel?1.44:1))
    set(this.whirl.hz,(electric?365+speed*2160:870+1200*rev)*s*tone,.15)
    set(this.whirl.level,electric ? .35*Math.sqrt(speed):boost*load*rev*.175,.14)
    set(this.whistle.frequency,(hybrid||electric?165+speed*1420:520+rev*1450)*s*tone,.096)
    set(this.turbine.gain,electric ? (.029+.044*load)*Math.sqrt(speed):hybrid ? .042*speed:.019*boost*load*rev)
    const offRoad=p.world?.pass?false:p.world&&Math.abs(p.position.x-p.world.center(-p.position.z))>p.world.width*.5
    const q=p.quaternion
    const overturned=q && (q.x*q.x+q.z*q.z)>.38
    const scraping=overturned&&p.world&&p.position.y-p.world.ground(p.position.x,-p.position.z)<spec.height+.2
    if((offRoad&&p.grounded||scraping)&&speed>.025&&(!this.pebble||t>this.pebble)){
      this.pebble=t+rand(.03,.18)
      this.hit(t,rand(.06,.18),rand(.13,.36)*Math.sqrt(speed),rand(790,3500),238)
    }
    set(this.scrape.level,scraping ? .57*Math.sqrt(speed):0)
    set(this.scrape.hz,(970+speed*2410)*s)
    set(this.road.level,p.grounded?Math.sqrt(speed)*(offRoad ? .79:.44*roughness):0)
    set(this.road.hz,(126+speed*346)*s)
    set(this.road.rate,(.4+speed*1.4)*s)
    set(this.gust.level,.51*speed**1.55+.02)
    set(this.wind.level,(.31+.38*aperture)*speed**1.6)
    set(this.wind.hz,(430+1200*speed)*s)
    set(this.skid.level,slip*.62*clamp(speed*11))
    set(this.skid.hz,(1240-190*slip+rand(-65,65))*s)
    set(this.squeal.level,slip**1.7*1.15*clamp(speed*9)/roughness)
    set(this.squeal.hz,(770+240*slip+rand(-48,48))*s)
    set(this.spray.level,wet&&p.grounded ? .045*speed:0)
    set(this.rain.level,wet ? .061:0,.15)
    if(wet&&t>this.nextThunder){
      this.nextThunder=t+rand(21,38)
      this.hit(t+.19,2.9,.71,146,44)
      this.hit(t+.56,2.6,.89,96,49)
    }
    if(!electric&&this.gear!==p.gear){
      this.hit(t,.16,.078,165,55,true)
      this.hit(t,.18,.125,1650,423)
    }
    if(!electric&&(this.load>.52&&load<.21||this.gear!==p.gear)&&rev>.46){
      if(boost) this.hit(t,.37,.29*boost,3640,610,false,2.5)
      if(!diesel&&spec.hp>320&&Math.random()<.75){
        this.hit(t+.037,.15,.56,1190,129)
        this.hit(t+.045,.14,.135,162,81,true)
      }
    }
    // Measure contact speed relative to the road instead of absolute vertical
    // speed. A downhill straight should stay quiet even at high speed.
    const height=p.world?.smoothHeight
    const at=-p.position?.z
    const grade=height&&Number.isFinite(at)?clamp((height(at+1)-height(at-1))*.5,-.85,.85):0
    const suspension=p.suspension||[0,0,0,0]
    const compression=Math.max(...suspension)
    const jolt=(compression-(this.compression??compression))/Math.max(.008,dt*slow)
    const landing=p.grounded&&!this.grounded&&this.fall>1.8
    if(!changed&&p.grounded&&t-this.lastThump>.087&&(landing||jolt>1.1)){
      const force=clamp(landing?this.fall/13:jolt/13,.13,1)
      const weight=clamp(1.14-spec.mass*.000085,.81,1.1)*s
      this.hit(t,.12+force*.18,.32*force,133*weight,52*weight,true)
      this.hit(t,.23+force*.22,.88*force,315*weight,92*weight)
      this.hit(t+.042,.14,.24*force,1450*weight,367*weight)
      if(landing)this.hit(t+.084,.32,.44*force,192*weight,74*weight)
      this.lastThump=t
    }
    this.compression=compression
    this.grounded=p.grounded; this.fall=(-p.velocity.y-grade*(p.velocity.z||0))/Math.hypot(1,grade)
    this.gear=p.gear; this.load=load
  }
}
