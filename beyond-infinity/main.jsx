import {useGameMotion} from './gameUI.jsx'
import {useGlider,useTactile} from './tactile.jsx'
import {NewMissions} from './NewMissions.jsx'
const labs={cave:()=>import("./CaveLab.jsx").then(m=>m.CaveLab),assembly:()=>import('./Assembly.jsx').then(m=>m.Assembly),depth:()=>import('./DepthLab.jsx').then(m=>m.DepthLab),orbit:()=>import('./CosmosLab.jsx').then(m=>m.CosmosLab)}
import {codeTime} from './pad.js'
import './stories.css'
import {Deck,programs} from './deck'
import {Gamepad2,Camera,Video,Save} from 'lucide-react'
const rescue=()=>Promise.all([import('./rescue.js'),import('./rescue.jsx')])
import {Touch} from './Touch.jsx'
const loaders={
duo:()=>Promise.all([import('./roam.js'),import('./Duo.jsx')]),
zero:()=>Promise.all([import('./zero.js'),import('./ZeroPanel.jsx')]),
haven:()=>Promise.all([import("./roam.js"),import("./roam.jsx")]),
roam:()=>Promise.all([import('./roam.js'),import('./roam.jsx')]),
command:()=>Promise.all([import('./command.js'),import('./command.jsx')]),
frontier:()=>Promise.all([import('./frontier.js'),import('./frontier.jsx')]),
sol:rescue,night:rescue,
docking:()=>Promise.all([import('./docking.js'),import('./docking.jsx')]),
fly:()=>Promise.all([import('./fly.js'),import('./fly.jsx')]),
lunar:()=>Promise.all([import('./lunar.js'),import('./lunar.jsx')]),
rotor:()=>Promise.all([import('./rotor.js'),import('./rotor.jsx')]),
pilot:()=>Promise.all([import('./pilot.js'),import('./pilot.jsx')]),
cosmos:()=>Promise.all([import('./cosmos.js'),import('./cosmos.jsx')])
}
import {Weather} from './weather'
import {fair} from './climate'
import {initialDrive} from './drive'
import {DrivePanel} from './drivePanel'
import {arrival,notes} from './data'
import {motor,mixDrive} from './sound'
import {atmosphere} from './sound.js'
import {Flight,Sources,DescentChart} from './telemetry'
import React,{useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {Orbit,Rocket,Sparkles as Galaxy,Volume2,VolumeX,Maximize,Minimize,Plus,Minus,Scan,Play,Pause,Info,X,Layers,Globe2,SkipBack,SkipForward,RotateCcw,Settings2,Mouse,ChevronDown,Search,Check,Focus} from 'lucide-react'
import {bodies,missions,galaxies,maps} from './data'
import {start} from './world'
import './style.css'
import './studio.css'
import './cabin26.css'
const safe=new URLSearchParams(location.search).has('safe')
const s={weather:fair,arrival,driving:false,drive:initialDrive(),safe,cinema:true,mode:safe?'Explore':'Play',slot:0,focus:5,quality:'High',graphicsMode:'Graphics Priority',id:3,mi:0,gi:0,step:safe?0:arrival,progress:0,play:true,speed:1,labels:true,time:0}
const bookmark='beyond-infinity.checkpoint.1'
try{s.graphicsMode=localStorage.getItem('beyondGraphicsMode')||'Graphics Priority'}catch{}
try{s.saved=JSON.parse(localStorage.getItem(bookmark));s.roverSave=JSON.parse(localStorage.getItem(bookmark+"rover"));s.quality=localStorage.getItem('beyondQuality')||'High'}catch{}
let audio,timer
function save(silent=false){
 if(s.game||s.mode!=='Missions')return
 let {mi,step,progress,speed,weather,driving,expedition}=s
 const checkpoint={mi,step,progress,speed,weather,driving,expedition,title:missions[mi].name}
 if(driving)checkpoint.drive={...s.drive,keys:{},speed:0}
 try{localStorage.setItem(bookmark+(driving?'rover':''),JSON.stringify(checkpoint));s[driving?'roverSave':'saved']=checkpoint;if(!silent)s.notify('Saved on this device')}catch{if(!silent)s.notify('Save unavailable')}
}

function App(){
useGameMotion()

const el=useRef(),[,draw]=useState(0),[panel,pop]=useState(''),[sound,mute]=useState(false),[error,fail]=useState(false),[query,search]=useState('')
function change(p){if(p.slot!=null)p.focus=programs[p.slot][5];Object.assign(s,p);draw(n=>n+1)}
s.notify=message=>{clearTimeout(timer);change({message});timer=setTimeout(()=>change({message:''}),2250)}
function leaveMode(){
 if(s.game&&s.mode==='Missions'){change({game:null,GamePanel:null,play:true});return}
 home()
}
function home(){
 if(s.mode==='Missions')save(true)
 if(s.driving){motor(false);mute(false)}
 change({expedition:false,game:null,GamePanel:null,loading:false,driving:false,mode:'Play',play:false,cinema:true});pop('')
}
async function launch(key){
 const garage=key==='garage'
 const activities=key==='activities'
 if(garage||activities)key='roam'
 if(s.loading)return
 if(key==='rover'||key==='percy'){begin(key==='percy');return}
 if(labs[key]){
 change({loading:true})
 try{const Lab=await labs[key]();change({Lab,loading:false})}catch(e){console.error(e);change({loading:false});s.notify('Could not load expedition')}
 return
 }
 change({loading:true})
 try{let [{createMode},{Panel}]=await loaders[key]()
 if(s.loading)change({game:Object.assign(createMode(key==="duo"?"duo":key==="night"||key==="haven"),{program:key,...(activities?{menu:"activities"}:{}),...(garage?{menu:"garage",preflight:false,oxygen:720,quickStart:true}:{})}),GamePanel:Panel,loading:false,play:false})
 }catch(e){console.error(e);change({loading:false});s.notify('Unable to start. Please refresh and retry.')}
}
function resume(v){
 if(!v)return
 change({...v,fromDeck:true,mode:'Missions',cinema:true,play:!v.driving&&v.progress<1,drive:v.driving?{...initialDrive(),...v.drive,keys:{}}:initialDrive()})
}

function show(p){pop(panel===p?'':p);search('')}
function select(mode,index){if(s.mode==='Missions')save(true);change({mode,loading:false,expedition:false,...(mode==='Explore'?{id:index}:mode==='Missions'?{mi:index,cinema:true,step:0,progress:0}:{gi:index}),play:true,speed:1});pop('')}
function play(){change(s.progress===1&&s.mode==='Missions'?{play:true,step:0,progress:0,cinema:true}:{play:!s.play})}
useEffect(()=>{const recover=e=>{console.error(e);fail(true)}
try{start(el.current,s,change,recover)}catch(e){recover(e)}
let t=setInterval(()=>{if(s.driving)mixDrive(s.drive);change({})},100)
const checkpoint=()=>save(true)
window.addEventListener('pagehide',checkpoint)
function key(e){
if(s.Lab)return
if(s.newList){if(e.key==='Escape')change({newList:false});return}
if(e.key==='F8'||e.key==='F9'){e.preventDefault();if(!e.repeat)(e.key==='F8'?s.photo:s.record)?.();return}
if(s.game||s.loading){if(e.key==='Escape'){
 if(s.game?.caveLab){s.game.caveLab=false;s.game.menu='activities';return}
 if(s.game?.free&&!s.game.exhausted&&!s.game.preflight)s.game.panel(s.game.menu||'settings')
 else leaveMode()
 }return}
if(s.mode==='Play'&&e.target.tagName!=='INPUT'&&['ArrowLeft','ArrowRight'].includes(e.key)){change({slot:(s.slot+(e.key==='ArrowLeft'?programs.length-1:1))%programs.length});return}
if(s.driving){if(e.key==='Escape')exit();return}if(e.key==='Escape')pop('');if(e.target.tagName==='INPUT'||e.target.tagName==='BUTTON')return;if(e.key===' ')play();if(e.key==='r')s.reset?.()}
window.addEventListener('keydown',key);return()=>{clearInterval(t);window.removeEventListener('keydown',key);window.removeEventListener('pagehide',checkpoint)}},[])
useEffect(()=>{document.querySelector('.rail .selected')?.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'})},[s.mode,s.id,s.mi,s.gi])
useEffect(()=>{document.querySelector('.deckGrid button[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'})},[s.slot,s.mode])
useEffect(()=>{
 if(s.expedition&&s.mode==='Missions'&&!s.driving&&s.mi===0&&s.step===arrival+9&&s.progress===1){
 change({expedition:false,fromDeck:true,drive:initialDrive(),driving:true,play:false});mute(false);audio?.suspend();pop('')
 }
},[s.progress,s.step,s.expedition,s.driving])
function begin(percy=false){
 pop('');motor(true);mute(true);audio?.suspend()
 change({expedition:false,fromDeck:s.mode==='Play',mode:'Missions',mi:0,step:arrival+9,progress:1,play:false,drive:{...initialDrive(),percy},driving:true})
}
function exit(){if(s.fromDeck){home();return}save(true);motor(false);mute(false);change({driving:false,cinema:true})}
async function audioToggle(){if(s.driving){motor(!sound);mute(!sound);return}if(!audio){audio=new AudioContext();atmosphere(audio,s);for(let f of [55,82.41,110.1,164.84,220,220.35]){let o=audio.createOscillator(),g=audio.createGain();o.frequency.value=f;g.gain.value=.024;o.connect(g).connect(audio.destination);o.start()}}await (sound?audio.suspend():audio.resume());mute(!sound)}
let {mode,id,gi,mi,play:running,speed,step,progress}=s,m=missions[mi],mission=mode==='Missions',gal=mode==='Galaxies',sys=mode==='System',b=bodies[id],title=mission?m.name:gal?galaxies[gi][0]:sys?'Solar System':b[0],time=new Date(Date.UTC(2026,11,12)+s.time*86400000)
const btn=(Icon,label,fn,active=false)=><button className={'icon '+(active?'active':'')} title={label} aria-label={label} onClick={fn}><Icon size={19}/></button>
const graphics=<>  <p>{s.backend} · Rendering quality</p><div className="quality">{['Low','Medium','High','Ultra','Cinematic'].map(q=><button key={q} className={s.quality===q?'active':''} onClick={()=>{change({quality:q});try{localStorage.setItem('beyondQuality',q)}catch{}}}>{q}</button>)}</div>
 <div className="renderModes"><label>Graphics mode<select aria-label="Graphics mode" value={s.graphicsMode} onChange={e=>{const graphicsMode=e.target.value;change({graphicsMode});try{localStorage.setItem('beyondGraphicsMode',graphicsMode)}catch{}}}>
 {['Graphics Priority','Balanced','Performance'].map(m=><option key={m}>{m}</option>)}</select></label>
 <p>{s.quality==='Cinematic'?'Cinematic locks full resolution in every mode.':s.graphicsMode==='Performance'?'Adaptive resolution down to 70%.':s.graphicsMode==='Balanced'?'Adaptive resolution down to 90%.':'Full selected resolution throughout play.'}{s.backend==='Compatibility'?' Software rendering has a separate size limit.':''}</p></div></>
const Lab=s.Lab,GamePanel=s.GamePanel,deck=mode==="Play"
const tabs=useGlider(mode+!!s.game+s.driving)
const overlay=useTactile(panel)
const landing=mission&&mi===0&&step>=arrival
return <>
<div ref={el} className="space"/>{!s.game&&!deck&&<div className={s.driving?"shade drivingSky":landing?"shade film":"shade"}/>}
 {s.game?<GamePanel graphics={graphics} game={s.game} exit={leaveMode} launch={launch} photo={()=>s.photo?.()}/>:<>
 {landing&&step>=arrival+8&&<Weather s={s} change={change}/>}
 {s.driving?<DrivePanel s={s} change={change} sound={sound} audioToggle={audioToggle} exit={exit}/>:<>
<header><div className="logo"><svg viewBox="0 0 54 48" width="47" fill="none" stroke="currentColor"><circle cx="26" cy="24" r="16" strokeWidth="3"/><ellipse cx="26" cy="24" rx="28" ry="6.5" transform="rotate(-35 26 24)" stroke="#609aff" strokeWidth="2.5"/></svg><span>BEYOND<small>INFINITY</small></span></div>
<nav ref={tabs} aria-label="Main"><i className="navSlide" aria-hidden="true"/><button className={deck?'active':''} onClick={home}><Gamepad2 size={18}/>Play</button>{[['Explore',Orbit],['Missions',Rocket],['Galaxies',Galaxy]].map(([name,I],i)=><button key={name} className={name===mode||!i&&sys?'active':''} onClick={()=>select(name,[id,mi,gi][i])}><I size={18}/>{name}</button>)}</nav>
<div className="tools">{btn(Search,'Find a destination',()=>show('Search'))}{btn(sound?Volume2:VolumeX,'Ambient sound',audioToggle,sound)}{btn(document.fullscreenElement?Minimize:Maximize,'Full screen',()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.())}{btn(Settings2,'Display settings',()=>show('Settings'))}</div></header>
 {deck?<Deck s={s} change={change} launch={launch} select={(mode,i)=>{select(mode,i);if(mode==='Missions'&&i===0)change({expedition:true})}} resume={resume}/>:<>
 {mission&&mi===1&&m.codes[step]==='E'&&<button className="driveLaunch beforeEntry" onClick={()=>launch('lunar')}>Start EVA</button>}
 {mission&&mi===2&&m.codes[step]==='l4'&&<button className="driveLaunch beforeEntry" onClick={()=>launch('pilot')}>Pilot descent</button>}
 {mission&&mi===0&&<button className={landing?"driveLaunch":"driveLaunch beforeEntry"} onClick={begin}><Globe2 size={17}/>Drive rover</button>}
{landing&&<button className="startFlight" onClick={()=>select('Missions',0)}><Rocket size={15}/>From launch</button>}
{landing?<Flight s={{...s,step:s.step-arrival}} change={change} show={show}/>:!sys&&<section className={'intro '+(mission||gal?'wide':'')} key={title}>
<div className="kicker">{mission?m.agency:gal?'Spiral galaxy':b[1]}</div>
<h1>{title}</h1>
{mission?<><p className="caption">Stage {step+1} / {m.steps.length}</p><h2>{m.steps[step]}</h2>{mi===0&&step===0&&<div className="launchRead">T {codeTime(progress)<0?'−':'+'} {Math.abs(codeTime(progress)).toFixed(1)} s　·　{codeTime(progress)<0?'Countdown':'Liftoff'}</div>}<p className="missionNote">{notes(m,step,progress)}</p><button className="detail" onClick={()=>show('Timeline')}><Layers/>Mission timeline</button></>:gal?<><h2>{galaxies[gi][1]}</h2><p className="caption">Illustrative 3D star field</p></>:<>
<div className="stats"><div>Diameter<strong>{b[2]} <em>km</em></strong></div><div>{id?'Orbital period':'Rotation period'}<strong>{(id?b[3]:'25 days').split(' ')[0]} <em>{(id?b[3]:'25 days').split(' ')[1]}</em></strong></div></div>
<button className="detail" onClick={()=>show('Details')}><Info/>View details</button></>}
</section>}
{sys&&<div className="sysnote"><button className="scaleMode" onClick={()=>change({scaleAU:((s.scaleAU||0)+1)%3})}><Orbit size={16}/>{['Compressed','Inner orbits · AU','Outer orbits · AU'][s.scaleAU||0]} <ChevronDown size={14}/></button>
 {s.scaleAU>0&&<small>Earth to Mars · {s.marsRange?.toFixed(1)} million km　·　Bodies enlarged</small>}</div>}
<aside>{btn(Plus,'Zoom in',()=>s.zoom?.(.8))}{btn(Minus,'Zoom out',()=>s.zoom?.(1.25))}{btn(Scan,'Reset camera',()=>s.reset?.())}</aside>
<footer>
<div className="control">
<div className="transport">
{mission?btn(SkipBack,'Previous stage',()=>change({step:Math.max(0,step-1),progress:0})):btn(RotateCcw,'Reset simulation',()=>{s.rewind?.();change({time:0,speed:1})})}
{btn(running?Pause:Play,running?'Pause':'Play',play,true)}
{mission&&btn(SkipForward,'Next stage',()=>change({step:Math.min(m.steps.length-1,step+1),progress:0}))}
<button className="speed" onClick={()=>show('Speed')}>{speed}× <ChevronDown size={14}/></button>
{panel==='Speed'&&<div className="speeds">{(mission?[.25,.5,1,2,4]:[.25,1,5,30,240,1440]).map(n=><button key={n} onClick={()=>{change({speed:n});pop('')}}>{n}×</button>)}</div>}
</div>
{mission?<input aria-label="Mission progress" type="range" min="0" max={m.steps.length} step=".001" value={step+progress} onChange={e=>{let v=+e.target.value,n=Math.min(m.steps.length-1,Math.floor(v));change({step:n,progress:v-n,cinema:true})}}/>:!gal&&<time>{time.toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'})} <span>{time.toISOString().slice(11,19)} UTC</span></time>}
{!mission&&!gal?<button className="sys" onClick={()=>select(sys?'Explore':'System',id)}>{sys?<Focus/>:<Orbit/>}{sys?'Focus view':'Solar system'}</button>:<span className="note">{mission?'3D reconstruction':'Drag to orbit'}</span>}</div>
<div className={'rail '+(mission?'missions':gal?'galaxies':'')} onWheel={e=>{e.currentTarget.scrollLeft+=e.deltaY}}>
{mission?missions.map((item,i)=><button key={i} className={i===mi?'selected':''} onClick={()=>select('Missions',i)}><small>{item.agency}</small>{item.name}</button>):gal?galaxies.map(([g],i)=><button key={g} className={gi===i?'selected':''} onClick={()=>select('Galaxies',i)}><Galaxy/>{g}</button>):bodies.map(([name],i)=><button key={name} className={!sys&&id===i?'selected':''} onClick={()=>select('Explore',i)}><i className={'body b'+i} style={{backgroundImage:'url(/maps/'+maps[i]+'.jpg)'}}/>{name}</button>)}
</div></footer></>}
{panel&&panel!=='Speed'&&<div className="back" onClick={()=>pop('')}><article ref={overlay} data-arrive onClick={e=>e.stopPropagation()}>{btn(X,'Close',()=>pop(''))}<h2>{panel==='Details'?title:panel}</h2>
{panel==='Flight data'&&<><DescentChart p={s.step-arrival+s.progress}/><Sources/></>}
{panel==='Details'&&<><p>{b[5]}</p><p>Diameter · {b[2]} km<br/>Axial rotation · {Math.abs(b[4])} Earth days{b[4]<0?' (retrograde)':''}</p>{id===3&&<button className="row" onClick={()=>select('Explore',4)}>Explore the Moon</button>}{[3,4,5,6,7,8,9].includes(id)&&<button className="row" onClick={()=>select('Missions',id===5?0:id>=6?4:1)}>Watch {id===5?'Curiosity':id>=6?'Voyager 2':'Apollo 11'}</button>}</>}
{panel==='Timeline'&&<><button className="row" onClick={()=>{pop('');launch('assembly')}}>Mars → Earth <small>Vehicle assembly</small></button><button className="row" onClick={()=>{pop('');launch('command')}}>Mars Commander <small>Fly from Earth</small></button><button className="row" onClick={()=>{pop('');launch('sol')}}>Sol 47 <small>Mars survival</small></button><button className="row" onClick={()=>{pop('');launch('night')}}>Nightfall <small>Orbital rescue</small></button><p>{m.name} · Illustrative stages with compressed time, simplified models and approximate paths.</p>{m.steps.map((name,i)=><button className={'row '+(i===step?'active':'')} key={i} onClick={()=>{change({step:i,progress:0,play:true,cinema:true});pop('')}}>{String(i+1).padStart(2,'0')}　{name}</button>)}</>}
{panel==='Search'&&<><input autoFocus placeholder="Planet, mission or galaxy" value={query} onChange={e=>search(e.target.value)}/>{[bodies.map(b=>b[0]),missions.map(m=>m.name),galaxies.map(g=>g[0])].map((arr,j)=>arr.map((name,i)=>name.toLowerCase().includes(query.toLowerCase())&&<button key={name} className="row" onClick={()=>select(['Explore','Missions','Galaxies'][j],i)}>{name}<small>{['Explore','Missions','Galaxies'][j]}</small></button>))}{![...bodies,...galaxies,...missions.map(m=>[m.name])].some(([n])=>n.toLowerCase().includes(query.toLowerCase()))&&<p>No matches found.</p>}</>}
{panel==='Settings'&&<>
 <button className="row" onClick={()=>change({forcePad:!s.forcePad})}>Show joysticks on desktop {s.forcePad?<Check/>:'Off'}</button>
 {graphics}
 <button className="row" onClick={()=>{pop('');s.photo?.()}}>Capture photo · F8 <Camera/></button>
 <button className="row" onClick={()=>{pop('');s.record?.()}}>{s.recording?'Finish':'Start'} video · F9 <Video/></button>
 {mission&&<button className="row" onClick={()=>save()}>Save replay position <Save/></button>}
 <p>F8 captures a clean still. F9 starts or stops silent video on supported browsers. Esc exits a simulation. Rover progress saves when you exit.</p><p>In Solar system, click Compressed to cycle through proportional orbital distances. These use approximate <a href="https://ssd.jpl.nasa.gov/planets/approx_pos.html">JPL orbital elements</a>, with enlarged bodies and an illustrative Pluto orbit.</p><button className="row" onClick={()=>change({labels:!s.labels})}>Object labels {s.labels?<Check/>:'Off'}</button><button className="row" onClick={audioToggle}>Ambient sound {sound?<Check/>:'Off'}</button><p>Drag to orbit. Scroll or pinch to zoom. Press R to reset the camera and Space to pause.</p><p>At 1×, one simulation day lasts four minutes. Orbits, lighting, sizes and mission stages are illustrative. The clock shows simulated time, independent of the historical replays.</p><p>The rover simulator uses a time multiplier and an approximate top speed of 4 cm/s. Its driving sound is adapted from NASA/JPL-Caltech’s <a href="https://science.nasa.gov/resource/sounds-of-perseverance-mars-rover-driving-sol-16-90-second-highlights/">Perseverance Sol 16 recording</a>. Vikram and Pragyan are reconstructions based on <a href="https://www.isro.gov.in/Chandrayaan3_Details.html">ISRO reference views</a>. The two anonymous suited figures illustrate historical events. Timelines, orbits and staging are compressed.</p><p>Spacecraft models from NASA Science and NASA/JPL-Caltech, including <a href="https://science.nasa.gov/resource/curiosity-rover-3d-model/">Curiosity</a>, Voyager, Juno, Saturn V and the Apollo lunar module. Mars imagery PIA16029 and PIA16768 by NASA/JPL-Caltech/MSSS. Models are adapted for this simulation.</p><p>Maps by <a href="https://www.solarsystemscope.com/textures/" target="_blank">Solar System Scope</a> (CC BY 4.0), with custom shading. Pluto map via <a href="https://github.com/jeromeetienne/threex.planets">THREEx.Planets</a>.</p></>}
</article></div>}
</>}
</>}
{((s.game&&!s.game.free&&!s.game.noHUD&&!s.game.hidden)||s.driving)&&<button className="cameraBtn" title="Photo (F8) · Video (F9)" aria-label="Take photo" onClick={()=>s.photo?.()}><Camera size={16}/></button>}
{s.recording&&<button className="recStop" onClick={()=>s.record?.()}>● Stop video</button>}
{(s.message||s.loading)&&<div className="saveStatus" role="status">{s.loading?'Preparing simulation…':s.message}</div>}
{s.newList&&<NewMissions launch={launch} change={change}/>}
{Lab&&<Lab exit={()=>change({Lab:null})}/>}
<Touch s={s}/>{error&&<Recovery/>}
</>}
function Recovery(){
 return <div className="back"><article><h2>Simulation interrupted</h2><p>Try again or open Earth with software rendering. You can select Missions from there.</p><a className="row" href="/">Restart simulation</a><a className="row" href="/?safe=1">Open in compatibility mode</a></article></div>
}
class Boundary extends React.Component{
 state={failed:false}
 static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed?<Recovery/>:this.props.children}
}
createRoot(document.querySelector('#root')).render(<Boundary><App/></Boundary>)
