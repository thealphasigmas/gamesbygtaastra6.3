// Optional cinematic mix. Relative levels follow visual events.
export function atmosphere(audio,state){
 const src=audio.createBufferSource(),low=audio.createBiquadFilter(),gain=audio.createGain()
 const buffer=audio.createBuffer(1,2*audio.sampleRate,audio.sampleRate),samples=buffer.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 src.buffer=buffer;src.loop=true;low.type='lowpass';gain.gain.value=0
 src.connect(low).connect(gain).connect(audio.destination);src.start()
 setInterval(()=>{
 const p=state.step-state.arrival+state.progress,entry=Math.max(0,1-Math.abs(p-1)*.59),powered=p>=6&&p<8.6
 const impulse=[3,4,6,8].reduce((v,t)=>v+Math.exp(-40*Math.abs(p-t)),0)
 let volume=state.play&&state.mode==='Missions'&&state.mi===0&&p>=0?.06+entry*.48+impulse*.8+(powered?.48:0):0
 if(state.play&&state.mode==='Missions'&&state.mi===0&&state.step===0){
 volume=.7*Math.min(1,Math.max(0,(state.progress-.295)*31))*(1.1-state.progress*.92)
 }
 low.frequency.setTargetAtTime(180+entry*640+impulse*1500+(powered?280:0),audio.currentTime,.1)
 gain.gain.setTargetAtTime(volume,audio.currentTime,.06)
 },70)
}
let wheels
export function motor(enabled){
 if(enabled&&!wheels){
 wheels=new Audio('./drive.mp3')
 wheels.loop=true
 wheels.volume=0
 }
 if(!wheels)return
 if(enabled)wheels.play().catch(()=>{})
 else wheels.pause()
}
export function mixDrive(d){
 if(wheels){
 const speed=Math.min(1,Math.abs(d.speed)*25)
 wheels.volume=Math.min(1,speed*.76)
 wheels.playbackRate=.78+.24*speed
 }
}
