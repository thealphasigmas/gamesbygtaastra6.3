// Short switch transients and structure-borne low frequencies inside the capsule.
export function cabinSound(){
 const Audio=window.AudioContext||window.webkitAudioContext
 if(!Audio)return
 const ctx=new Audio(),out=ctx.createGain()
 out.gain.value=.36;out.connect(ctx.destination)
 const noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),data=noise.getChannelData(0)
 let seed=163
 for(let n=0;n<data.length;n++){seed=seed*16807%2147483647;data[n]=seed/1073741824-1}
 const rumble=ctx.createBufferSource(),tone=ctx.createBiquadFilter(),amp=ctx.createGain()
 rumble.buffer=noise;rumble.loop=true;tone.type='lowpass';tone.frequency.value=140
 amp.gain.value=0;rumble.connect(tone).connect(amp).connect(out);rumble.start()
 const tick=(hz,gain,length,delay=0)=>{
  const t=ctx.currentTime+delay,o=ctx.createOscillator(),v=ctx.createGain()
  o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(hz*.36,t+length)
  v.gain.setValueAtTime(gain,t);v.gain.exponentialRampToValueAtTime(.0001,t+length)
  o.connect(v).connect(out);o.start(t);o.stop(t+length)
 }
 let last,phase
 return {
  tap(){ctx.resume().catch(()=>{});tick(1350,.17,.023);tick(754,.12,.045,.028)},
  update(g){
   const on=g.seated&&!g.paused&&!g.bad&&g.audio
   const load=on&&!g.ready&&!g.count?(g.i===13?.62:g.i===14?.24:g.i===15?.15:g.power/100):0
   const v=on?.045+load*1.45:0
   if(last!==v){amp.gain.setTargetAtTime(v,ctx.currentTime,.12);tone.frequency.setTargetAtTime(100+load*135,ctx.currentTime,.15);last=v}
   if(phase!==g.i&&on&&[3,5,8,11,14,15,16].includes(g.i)&&!g.practice)tick(147,.47,.52)
   phase=g.i
  },
  close(){ctx.close().catch(()=>{})}
 }
}
