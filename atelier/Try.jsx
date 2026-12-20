import React,{useEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {Camera,Image,ScanLine,X,SwitchCamera} from 'lucide-react'
import {viewer} from './viewer'
import {floor} from './floor'
import {dimensions} from './dimensions'
import './try.css'

function stop(stream){stream?.getTracks().forEach(t=>t.stop())}
export default function Try({id,name,config,close}){
 const face=id==='shades',sofa=id==='sofa',ring=id==='ring',W=dimensions(id,config)[0]
 const [mode,setMode]=useState('start'),[hint,msg]=useState(''),[xr,support]=useState(false),[auto,track]=useState(!sofa),[size,scale]=useState(1),[angle,rotate]=useState(0),[front,flip]=useState(false)
 const mount=useRef(),video=useRef(),stage=useRef(),stream=useRef(),dead=useRef(false),photo=useRef(),generation=useRef(0)
 const coords=useRef(null)
 function place(center){
 const m=mount.current;if(!m)return
 coords.current=center
 const {x,y,w,r}=center
 m.style.left=x+'px';m.style.top=y+'px'
 m.style.setProperty('--s',w/m.offsetWidth);m.style.setProperty('--r',r+'rad')
 }
 function reset(){
 const a=stage.current
 place({x:a.clientWidth/2,y:a.clientHeight*.47,w:Math.min(a.clientWidth,a.clientHeight)*(sofa?.95:ring?.25:.55),r:0});scale(1);rotate(0)
 }
 useEffect(()=>{
 const old=document.body.style.overflow;document.body.style.overflow='hidden'
 const exit=e=>{if(e.key==='Escape')close()}
 window.addEventListener('keydown',exit)
 if(sofa)navigator.xr?.isSessionSupported('immersive-ar').then(support).catch(()=>{})
 function hidden(){if(document.hidden&&stream.current){stop(stream.current);stream.current=null;setMode('start');msg('Camera paused. Open it again to resume.')}}
 document.addEventListener('visibilitychange',hidden)
 return ()=>{dead.current=true;stop(stream.current);if(photo.current)URL.revokeObjectURL(photo.current);document.body.style.overflow=old;document.removeEventListener('visibilitychange',hidden);window.removeEventListener('keydown',exit)}
 },[])
 useEffect(()=>{
 if(!['live','photo'].includes(mode))return
 const v=viewer(mount.current,id,true);v.update(config);reset()
 window.addEventListener('resize',reset)
 return()=>{window.removeEventListener('resize',reset);v.dispose()}
 },[mode])
 async function camera(isFront=false){
 const token=++generation.current
 stop(stream.current);setMode('loading');msg('Waiting for camera permission…')
 try{
 const s=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:isFront?'user':'environment'},width:{ideal:1280},height:{ideal:960}}})
 if(dead.current||token!==generation.current||document.hidden){stop(s);return}
 stream.current=s;video.current.srcObject=s;await video.current.play()
 flip(isFront);track(!sofa);setMode('live');msg('')
 }catch(e){if(!dead.current&&token===generation.current){stop(stream.current);setMode('start');msg('Camera unavailable. Allow camera access in your browser or choose a photo.')}}
 }
 useEffect(()=>{
 if(mode!=='live'||!auto||sofa)return
 let ended=false,detector,frame,last=0,seen=0
 const el=mount.current;el.style.visibility='hidden'
 msg(face?'Loading face tracking…':'Loading hand tracking…')
 const fail=()=>{if(!ended){track(false);msg('Tracking unavailable. Drag to position manually.')}}
 async function init(){
 const {FilesetResolver,HandLandmarker,FaceLandmarker}=await import('@mediapipe/tasks-vision')
 const files=await FilesetResolver.forVisionTasks('./ar')
 if(ended)return
 detector=face?await FaceLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:'./ar/face.task',delegate:'CPU'},runningMode:'VIDEO',numFaces:1}):await HandLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:'./ar/hand.task',delegate:'CPU'},runningMode:'VIDEO',numHands:1})
 if(ended){detector.close();return}
 const run=now=>{
 if(ended)return
 const v=video.current,a=stage.current
 if(now-last>75&&v.readyState>=2){
 last=now
 try{
 const hand=detector.detectForVideo(v,now)[face?'faceLandmarks':'landmarks'][0]
 if(hand){
 const z=Math.max(a.clientWidth/v.videoWidth,a.clientHeight/v.videoHeight)
 const point=i=>({x:a.clientWidth/2+(hand[i].x-.5)*v.videoWidth*z*(front?-1:1),y:a.clientHeight/2+(hand[i].y-.5)*v.videoHeight*z})
 const start=point(ring?13:0),end=point(ring?14:9),dx=end.x-start.x,dy=end.y-start.y
 const span=Math.hypot(point(5).x-point(17).x,point(5).y-point(17).y)
 const t=ring?.41:-.25
 const result={x:start.x+t*dx,y:start.y+t*dy,r:Math.atan2(dx,-dy)+(ring?0:Math.PI/2),w:span*(ring?.48:1.48)}
 if(face){
 const l=point(33),r=point(263),bridge=point(168)
 result.x=bridge.x;result.y=bridge.y+Math.abs(l.x-r.x)*.045;result.w=Math.hypot(r.x-l.x,r.y-l.y)*1.93
 result.r=Math.atan2((r.y-l.y)*Math.sign(r.x-l.x),Math.abs(r.x-l.x))
 }
 if(now-seen<350){const prev=coords.current;for(let k of ['x','y','w'])result[k]=prev[k]*.48+result[k]*.52
 const diff=result.r-prev.r;result.r=prev.r+.52*Math.atan2(Math.sin(diff),Math.cos(diff))}
 seen=now;place(result);el.style.visibility='visible';msg(face?'Tracking face':ring?'Tracking ring finger':'Tracking wrist')
 }else if(now-seen>400){el.style.visibility='hidden';msg(face?'Look straight at the camera':'Show the back of your hand and wrist in frame')}
 }catch{fail();return}
 }
 frame=requestAnimationFrame(run)}
 frame=requestAnimationFrame(run)}
 init().catch(fail)
 return()=>{ended=true;cancelAnimationFrame(frame);detector?.close();el.style.visibility='visible'}
 },[mode,auto,front])
 function drag(e){
 if(!mount.current)return
 const rect=stage.current.getBoundingClientRect()
 if(e.type==='pointerdown'){e.currentTarget.setPointerCapture(e.pointerId);track(false);msg('')}
 if(e.currentTarget.hasPointerCapture(e.pointerId))place({...coords.current,x:e.clientX-rect.left,y:e.clientY-rect.top})
 }
 const ready=mode==='live'||mode==='photo'
 return createPortal(<div className="try" role="dialog" aria-label="AR preview" aria-modal="true">
 <div className="trytop"><span>ATELIER　/　{name}</span><button aria-label="Close preview" onClick={close}><X/></button></div>
 <div className="tryview" ref={stage} onPointerDown={drag} onPointerMove={drag}>
 <video ref={video} muted autoPlay playsInline style={{display:mode==='live'?'block':'none',transform:front?'scaleX(-1)':'none'}}/>
 {mode==='photo'&&<img src={photo.current} alt="Your selected background" onError={()=>{setMode('start');msg('Choose a JPG or PNG image.')}}/>}
 {ready?<><div ref={mount} className="tryobject" style={{'--angle':angle+'deg','--size':size}}/><div className="tryhint">{hint||'Drag to position'}</div></>:<div className="tryintro">
 <ScanLine size={36} strokeWidth={1.2}/><h2>{sofa?'See it in your room':'Virtual try-on'}</h2>
 <p>{face?'Look straight into your camera. Keep your face evenly lit and both eyes visible.':sofa?'Point the camera at your room and drag the sofa into place.':'Hold the back of your hand in view. Keep your fingers and wrist visible for live tracking.'}</p>
 <button disabled={mode==='loading'} onClick={()=>camera(face)}><Camera size={18}/>Open camera</button>
 <label><Image size={18}/>Use a photo<input type="file" accept="image/*" onChange={e=>{const f=e.target.files[0];if(!f)return;generation.current++;stop(stream.current);if(photo.current)URL.revokeObjectURL(photo.current);photo.current=URL.createObjectURL(f);track(false);msg('');setMode('photo')}}/></label>
 {xr&&<><button onClick={()=>floor(config,W,()=>msg('')).catch(()=>msg('Floor tracking unavailable. Use camera placement instead.'))}>Scan floor in AR</button><p>Move slowly, then tap the white circle to place the {W} cm sofa.</p></>}
 <p role="status">{hint||'Images stay on this device. Preview size is approximate.'}</p></div>}
 </div>
 {ready&&<div className="trycontrols">
 <div><button onClick={()=>{stop(stream.current);stream.current=null;setMode('start');msg('')}}>Back</button>
 {mode==='live'&&!sofa&&<button onClick={()=>{track(!auto);msg('')}}>{auto?'Manual fit':face?'Track face':'Track hand'}</button>}
 {mode==='live'&&<button aria-label="Switch camera" onClick={()=>camera(!front)}><SwitchCamera size={19}/></button>}
 <button onClick={reset}>Reset</button></div>
 <label>Size<input aria-label="Size" type="range" min=".25" max="2.5" step=".01" value={size} onChange={e=>scale(+e.target.value)}/></label>
 <label>Angle<input aria-label="Angle" type="range" min="-180" max="180" value={angle} onChange={e=>rotate(+e.target.value)}/></label>
 <small>Visual preview only · Approximate scale</small></div>}
 </div>,document.body)
}
