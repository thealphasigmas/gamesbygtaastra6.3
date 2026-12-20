import {lines} from './radioLines.js'
const numbers=['','one','two','three','four','five']
const midway={1:[.55,'climb'],2:[.53,'upper'],3:[.49,'coast'],5:[.51,'panels']}
export function cue(g){
 if(g.fail)return 'abort'
 if(g.count)return numbers[Math.ceil(g.count)]
 if(!g.i)return ''
 const extra=midway[g.i]
 return extra&&g.warp===1&&g.p>extra[0]?extra[1]:g.phase
}
export function radio(g){
 // Local clips keep the countdown and two radio speakers available offline.
 let ctx,playing,last='',dead=false,paused=false,captionTimer
 const clips=new Map()
 function prime(){
 if(ctx||dead||!window.AudioContext)return
 ctx=new AudioContext()
 ctx.resume().catch(()=>{})
 for(const id of [...numbers.slice(1),...Object.keys(lines).filter(k=>!numbers.includes(k))]){
 clips.set(id,fetch('./radio/'+id+'.mp3').then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).catch(()=>null))
 }
 }
 function stop(){
 clearTimeout(captionTimer)
 if(playing){playing.stop();playing.disconnect();playing=null}
 g.caption=''
 }
 let serial=0
 function say(id){
 const key=++serial
 stop()
 if(g.muted||!lines[id]||dead)return
 prime()
 if(!numbers.includes(id)){
 g.caption=lines[id]
 captionTimer=setTimeout(()=>{g.caption=''},4800)
 }
 clips.get(id)?.then(buffer=>{
 if(key!==serial||!buffer||g.muted||dead)return
 const node=ctx.createBufferSource(),volume=ctx.createGain()
 volume.gain.value=.84
 node.buffer=buffer;node.connect(volume).connect(ctx.destination);node.start()
 playing=node
 })
 }
 return {prime,say,
 update(){
 if(g.muted){if(playing||g.caption){serial++;stop()}return}
 const frozen=!!(g.paused||g.menu)
 if(ctx&&paused!==frozen){paused=frozen;(frozen?ctx.suspend():ctx.resume()).catch(()=>{})}
 if(frozen)return
 const id=g.free?(g.warned&&!g.inside?'air':Math.hypot(g.x-106,g.z+211)<26?'volcano':''):cue(g)
 if(id!==last){
 const prev=last;last=id
 if(id)say(id)
 else if(!g.free)say(numbers.includes(prev)?'hold':'')
 }
 },
 dispose(){dead=true;serial++;stop();ctx?.close()}
 }
}
