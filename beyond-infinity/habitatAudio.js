// Synthesize quiet suit conduction, filtered breathing and a separate air handler.
// No external microphone or audio files are needed.
export function suitAudio(ctx){
 const level=ctx.createGain();level.gain.value=0;level.connect(ctx.destination)
 const noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),data=noise.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 function channel(source,frequency){
 const filter=ctx.createBiquadFilter(),gain=ctx.createGain()
 filter.type='lowpass';filter.frequency.value=frequency;gain.gain.value=0
 source.connect(filter).connect(gain).connect(level);source.start()
 return gain.gain
 }
 const loop=()=>{const s=ctx.createBufferSource();s.loop=true;s.buffer=noise;return s}
 const fan=ctx.createOscillator();fan.frequency.value=87
 const air=channel(loop(),960),boots=channel(loop(),275),drone=channel(fan,106),wind=channel(loop(),400)
 return g=>{
 const set=(param,n,dt=.07)=>param.setTargetAtTime(n,ctx.currentTime,dt)
 set(level.gain,g.muted||g.paused||g.outcome?0:.4)
 const cycle=g.time*1.66+g.travel*.09
 set(air,.041+.16*Math.max(0,Math.sin(cycle))**2+.076*Math.max(0,-Math.sin(cycle))**2)
 set(boots,g.space?0:Math.min(1,g.speed)*.55*Math.max(0,Math.cos(g.travel*6.6))**6,.02)
 set(drone,g.inside?.035:g.work?.022:.007)
 set(wind,g.returning?.035+g.heat/3900:g.inside?.077:g.space?0:.045+g.front*.24)
 }
}
