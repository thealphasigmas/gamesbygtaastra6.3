import React,{useState,useRef,useLayoutEffect,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {motion,MotionConfig} from 'motion/react'
import {Bookmark,RotateCcw,Expand,Minimize,Minus,Plus,Check,Orbit,Pause,X,ArrowUpRight,Trash2,Download,ChevronRight,Camera,BookOpen,Rotate3D,Monitor,LayoutGrid,CornerDownRight,Keyboard,Footprints,Square,ChevronLeft} from 'lucide-react'
import {products,colors,options} from './data'
import {viewer} from './viewer'
import './style.css'
import './collection.css'
import Try from './Try'
import {dimensions} from './dimensions'
import {Ruler,ScanLine} from 'lucide-react'

const money=x=>'₹'+x.toLocaleString('en-IN')
const serial=i=>String(i+1).padStart(2,'0')
function Button({icon:I,text,onClick,active,disabled}){
 return <button title={text} aria-label={text} onClick={onClick} disabled={disabled} className={'icon'+(active?' active':'')}><I size={18} strokeWidth={1.55}/></button>
}

const details={
 pc:'System builder',shades:'Eyewear',scent:'Parfumerie',watch:'Timepieces',ring:'The jewellery suite',desk:'Gaming systems',keyboard:'Keyboard workshop',sofa:'Living collection',kitchen:'Kitchen planner',case:'Case lab',shoe:'Footwear studio'
}

function Backdrop({id,name}){
 if(['pc','shades','scent'].includes(id))return <div className="scenery" aria-hidden="true"><div>{({pc:'X',shades:'CAPRI',scent:'S'})[id]}</div></div>
 if(id==='watch')return <svg className="ticks" viewBox="0 0 640 640" aria-hidden="true">
   <circle cx="320" cy="320" r="273"/><circle cx="320" cy="320" r="314"/>
   {Array.from({length:120},(_,k)=><path key={k} transform={'rotate('+3*k+' 320 320)'} d={'M320 16v'+(k%10===0?23:k%5===0?14:6)}/>)}
 </svg>
 if(id==='ring')return <div className="arch" aria-hidden="true"/>
 if(id==='desk')return <div className="gridlines"/>
 if(id==='shoe')return <div className="stride" aria-hidden="true">STRIDE</div>
 if(id==='kitchen')return <div className="draft" aria-hidden="true"/>
 if(id==='case')return <div className="print" aria-hidden="true">{name}</div>
 if(id==='keyboard')return <div className="keylines"/>
 return <div className="light"/>
}
function Shape({id,n}){

 if(id==='pc'||id==='shades'||id==='scent')return null
 if(id==='watch')return null
 if(id==='desk')return <span className="displays">{Array.from({length:n+1},(_,i)=><Monitor key={i} size={15}/>)}</span>
 if(id==='ring')return <svg className="gem" width="40" height="27" viewBox="-24 -16 48 32" stroke="currentColor" strokeWidth="1" fill="none"><path d="M-8 0L0 -8L8 0L0 8Z M-8 0H8 M0 -8V8"/>{n===1?<circle r="12" strokeWidth="2.8" strokeDasharray="2 2"/>:n===2?<path d="M-21 0l5 -5l5 5l-5 5Z M21 0l-5 -5l-5 5l5 5Z"/>:null}</svg>
 if(id==='kitchen')return <svg width="32" height="20" viewBox="0 0 32 20" stroke="currentColor" strokeWidth="4" fill="none"><path d={['M2 5h28','M2 5h24v14','M2 5h28M8 15h16'][n]}/></svg>
 if(id==='sofa')return <svg width="52" height="20" viewBox="0 0 52 20" stroke="currentColor" strokeWidth="1.25" fill="none">{Array.from({length:n+2},(_,i)=><rect x={26-(n+2)*5+10*i} y="4" rx="2" width="10" height="12" key={i}/>)}<path d={'M'+(24-(n+2)*5)+' 10v7h'+(4+(n+2)*10)+'v-7'}/></svg>
 const I=({keyboard:Keyboard,case:[Orbit,CornerDownRight,LayoutGrid][n],shoe:Footprints})[id]||Square
 return <I strokeWidth={1.5} size={17}/>
}
function Field({p,values,i,change,selected}){
 const label=p.labels[i],swatch=i<3
 return <div role="group" aria-label={label} className={'field f'+i}>
  <div className="label">{label}{swatch&&<span>{selected[i]}</span>}</div>
  <div className={swatch?'swatches':'segments'}>{options(p,i).map((o,n)=>
   <button key={o} title={o} aria-label={label+' '+o} aria-pressed={values[i]===n} style={swatch?{'--c':'#'+colors[o]}:{}} onClick={()=>change(values.map((a,j)=>j===i?n:a))}>
    {swatch?<span className="finish"/>:<><Shape id={p.id} n={n}/>{o}</>}
   </button>)}</div>
 </div>
}
function Studio({p,index,values,change,save,saved,refs,go}){
 const {id,labels,name,type,base}=p,el=useRef(),v=useRef()
 const [spin,setSpin]=useState(false),[full,expand]=useState(false),[error,fail]=useState(false)
 const engraved=id==='scent'||id==='shades'
 const text=engraved?values[4]||'':''
 const selected=labels.map((l,i)=>options(p,i)[values[i]])
 const [scene,setScene]=useState('Room')
 const [ar,showAR]=useState(false),[measure,setMeasure]=useState(false)
 const config={body:'#'+colors[selected[0]],accent:'#'+colors[selected[1]],trim:'#'+colors[selected[2]],style:values[3],style2:engraved?0:values[4],text}
 const dim=dimensions(id,config)
 useLayoutEffect(()=>{v.current?.measure(measure)},[measure])
 useLayoutEffect(()=>{v.current?.pause(ar)},[ar])
 const price=base+(text?450:0)+values.slice(0,labels.length).reduce((a,n,i)=>a+Math.round(base*n*[.018,.025,.05,.12,.065][i]),0)
 useLayoutEffect(()=>{
  try{v.current=viewer(el.current,id)}catch(e){console.error(e);fail(true)}
  function esc(e){if(e.key==='Escape')expand(false)}
  window.addEventListener('keydown',esc)
  return ()=>{v.current?.dispose();window.removeEventListener('keydown',esc)}
 },[])
 useLayoutEffect(()=>{v.current?.update({body:'#'+colors[selected[0]],accent:'#'+colors[selected[1]],trim:'#'+colors[selected[2]],style:values[3],style2:engraved?0:values[4],text})},[values[0],values[1],values[2],values[3],values[4]])
 useEffect(()=>{if(full){document.body.style.overflow='hidden';return ()=>{document.body.style.overflow=''}}},[full])
 function photo(){
  const canvas=el.current.querySelector('canvas')
  if(!canvas)return
  const link=document.createElement('a')
  link.href=canvas.toDataURL('image/png')
  link.download='Atelier-'+name.replace(/[^a-zA-Z0-9]+/g,'-')+'.png'
  link.click()
 }
 const heading=<div className="heading">
  <div className="eyebrow"><span/>{type}</div>
  <h1>{id==='watch'?<>Meridian <em>01</em></>:name}</h1>
 </div>
 const stage=<section className={'stage'+(full?' full':'')} aria-label={name+' 3D preview'}>
  <Backdrop id={id} name={name}/>
  <div className="shadow"/><div ref={el} className="canvas"/>
  {error&&<div className="fallback"><img src={'./photos/'+id+'.jpg'} alt={type}/>Reference photo · 3D unavailable in this browser</div>}
  <div className="over">
   <div className="counter"><span>{serial(index)}</span><i/>{serial(products.length-1)}<b>{details[id]}</b></div>
   <div className="toptools">
   <div className="extras">
   <button aria-pressed={measure} onClick={()=>setMeasure(!measure)}><Ruler size={15}/>Dimensions</button>
   {['watch','ring','sofa','shades'].includes(id)&&<button className="trylaunch" onClick={()=>showAR(true)}><ScanLine size={15}/>{id==='sofa'?'View in room':'Try on'}</button>}
   </div>
    <Button icon={Camera} text="Download PNG" onClick={photo} disabled={error}/>
    <Button text={full?'Exit fullscreen':'Fullscreen'} icon={full?Minimize:Expand} onClick={()=>expand(!full)}/>
   </div>
  </div>
   {id==='kitchen'&&<div className="roomtabs">{['Room','Top view','Kitchen only'].map(label=><button key={label} aria-pressed={scene===label} onClick={()=>{setScene(label);setSpin(false);v.current?.view(label)}}>{label}</button>)}</div>}
 {measure&&<div className="specnote">Approx. {dim.slice(0,3).join(' × ')} {dim[3]}<br/>{dim[4]||'Width · Height · Depth'}</div>}
 {ar&&<Try id={id} name={name} config={config} close={()=>showAR(false)}/>}
 {!error&&<div className="bottom">
   <span className="hint"><Rotate3D size={17}/>{id==='kitchen'&&scene==='Top view'?'Plan view':'Drag to rotate'}</span>
   <div className="tools">
    <Button icon={spin?Pause:Orbit} text={spin?'Pause':'Auto rotate'} active={spin} onClick={()=>{if(scene==='Top view'){setScene('Room');v.current?.view('Room')}setSpin(!spin);v.current?.spin(!spin)}}/>
    <i/>
    <Button icon={Minus} text="Zoom out" onClick={()=>v.current?.zoom(1.16)}/>
    <Button icon={Plus} text="Zoom in" onClick={()=>v.current?.zoom(.86)}/>
    <i/>
    <Button icon={RotateCcw} text="Reset camera" onClick={()=>{setSpin(false);v.current?.spin(false);v.current?.reset()}}/>
   </div>
   <div className="pager"><Button icon={ChevronLeft} text="Previous product" onClick={()=>go((index+products.length-1)%products.length)}/><Button icon={ChevronRight} text="Next product" onClick={()=>go((index+1)%products.length)}/></div>
  </div>}
 </section>
 const field=i=><Field key={i} {...{p,values,i,change,selected}}/>
 const checkout=<footer>
  <div className="price"><small>Estimated price</small><strong aria-live="polite">{money(price)}</strong></div>
  <button className="save" onClick={()=>save({id,values,price,selected:text?[...selected,text]:selected,engraving:text})}>{saved?<Check size={17}/>:<Bookmark size={17}/>}{saved?'Saved':'Save design'}</button>
 </footer>
 const ref=<button className="ref" onClick={refs}>Inspired by {p.brand} <ArrowUpRight size={13}/></button>
 const engrave=<label className="engrave"><span>Engraving <small>Optional · ₹450</small></span><input maxLength={12} placeholder="ATELIER" value={text} onChange={e=>change([...values.slice(0,4),e.target.value.toUpperCase()])}/></label>
 const all=<div className="choices">{[0,1,2].map(field)}</div>
 return <motion.main initial={{opacity:0}} animate={{opacity:1}} transition={{duration:.34}} className={id} style={{'--tint':'#'+colors[selected[1]],'--shell':'#'+colors[selected[0]]}}>
  {id==='pc'&&<><article>{heading}{field(3)}{field(4)}{all}{checkout}{ref}</article>{stage}</>}
  {id==='shades'&&<>{stage}<article><div>{heading}{ref}</div><div>{field(3)}{engrave}</div>{all}{checkout}</article></>}
  {id==='scent'&&<>{stage}<article>{heading}{field(3)}{all}{engrave}{checkout}{ref}</article></>}
  {id==='watch'&&<>{stage}<article>{heading}{field(2)}{field(1)}{field(3)}{field(4)}{field(0)}{checkout}{ref}</article></>}
  {id==='ring'&&<><article>{heading}{field(3)}{field(1)}{field(0)}{field(2)}{checkout}{ref}</article>{stage}</>}
  {id==='desk'&&<><div className="console">{heading}{field(3)}{ref}</div>{stage}<article>{all}{checkout}</article></>}
  {id==='keyboard'&&<>{stage}<article><div>{heading}{ref}</div>{field(3)}{all}{checkout}</article></>}
  {id==='sofa'&&<><div className="cover">{heading}{field(3)}{ref}</div>{stage}<article>{all}{checkout}</article></>}
  {id==='kitchen'&&<><article>{heading}{field(3)}{all}{ref}</article>{stage}{checkout}</>}
  {id==='case'&&<>{stage}<article>{heading}<div className="paper">{field(3)}{all}</div>{checkout}{ref}</article></>}
  {id==='shoe'&&<>{stage}<article>{heading}{field(3)}{all}{checkout}{ref}</article></>}
 </motion.main>
}
const signature=[5,0,0,2,2]
function App(){
 const [visit,restart]=useState(0)
 const [index,select]=useState(()=>Math.max(0,products.findIndex(q=>q.id===location.hash.slice(1)))),[all,set]=useState({watch:signature}),[modal,open]=useState(''),[records,store]=useState(()=>{try{return JSON.parse(localStorage.atelier||'[]')}catch{return []}})
 const saved=records.filter(s=>products.some(p=>p.id===s.id))
 const [storage,remember]=useState(true),nav=useRef()
 const p=products[index],id=p.id,values=all[id]||p.labels.map(()=>0)
 function update(a){a=a.concat(records.filter(r=>!saved.includes(r)));store(a);try{localStorage.atelier=JSON.stringify(a)}catch{remember(false)}}
 function go(i,vals){if(i===0&&!vals){vals=signature;restart(n=>n+1)}history.replaceState(null,'','#'+products[i].id);select(i);if(vals)set({...all,[products[i].id]:vals});open('');window.scrollTo(0,0);nav.current.children[i]?.scrollIntoView({inline:'center',block:'nearest'})}
 const same=s=>s.id===id&&String(values)===String(s.values)
 useEffect(()=>{if(!modal)return;const esc=e=>{if(e.key==='Escape')open('')};window.addEventListener('keydown',esc);return ()=>window.removeEventListener('keydown',esc)},[modal])
 return <MotionConfig reducedMotion="user"><header>
 <button className="logo" onClick={()=>go(0)}><svg viewBox="0 0 40 36" width="34" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 33L19 3L36 33H28L19 17L10 33H2M14 26H31"/></svg>ATELIER</button>
 <nav ref={nav} aria-label="Products">{products.map((q,i)=><button key={q.id} aria-current={index===i} onClick={()=>go(i)}>{q.tab}</button>)}</nav>
 <div className="quick"><button className="allstudios" onClick={()=>open('All studios')}><LayoutGrid size={16}/> Studios</button><Button icon={BookOpen} text="Inspiration" onClick={()=>open('Design references')}/><button className="library" onClick={()=>open('Saved designs')}><Bookmark size={17}/><span>Saved</span> ({saved.length})</button></div>
 </header>
 <Studio key={id+visit} {...{p,index,values,go}} change={a=>set({...all,[id]:a})} saved={saved.some(same)} save={s=>{if(!saved.some(same))update([s,...saved]);open('Saved designs')}} refs={()=>open('Design references')}/>
 <div className="sigmas"><div><small>THE SIGMAS　/　Design studio</small><div>Want a 3D configurator or website like this for your brand?</div></div><a href="https://in.pinterest.com/alpha7555/" target="_blank" rel="noopener noreferrer">Contact THE SIGMAS <ArrowUpRight size={18}/></a></div>
 {modal&&<div className="mask" onClick={()=>open('')}><motion.aside initial={{x:'100%'}} animate={{x:0}} transition={{duration:.25}} role="dialog" aria-modal="true" aria-label={modal} onClick={e=>e.stopPropagation()}><Button icon={X} text="Close" onClick={()=>open('')}/><h2>{modal}</h2>
 {modal==='All studios'?<div className="studioGrid">{products.map((q,i)=><button key={q.id} onClick={()=>go(i)}><img src={'./photos/'+q.id+'.jpg'} alt=""/><span>{q.tab}</span></button>)}</div>:modal==='Saved designs'?<><p>{saved.length?(storage?'Saved on this browser. Open a design to edit it.':'Browser storage unavailable. Download designs before closing this page.'):'Choose a product and select Save design to keep it here.'}</p>{saved.map((s,k)=>{let i=products.findIndex(x=>x.id===s.id);return <div className="row" key={k}><button onClick={()=>go(i,s.values)}><b>{products[i].name} · {money(s.price)}</b><p>{s.selected.join(' · ')}</p></button><a title="Download design" download={s.id+'.json'} href={'data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify({...s,currency:'INR',specification:Object.fromEntries(products[i].labels.map((l,j)=>[l,s.selected[j]]))},null,2))}><Download size={18}/></a><Button icon={Trash2} text="Delete" onClick={()=>update(saved.filter((_,j)=>k!==j))}/></div>})}</>:<><p>Independent concepts inspired by these brands. Photography is for visual reference. Models and estimated prices are illustrative.</p>{products.map((q,i)=><div className="row" key={q.id}><button onClick={()=>go(i)}><img src={'./photos/'+q.id+'.jpg'} alt=""/>{q.tab}<ChevronRight size={14}/></button><a target="_blank" rel="noreferrer" href={'https://www.'+q.url}>{q.brand} ↗</a></div>)}<a href="./photos/credits.json" target="_blank">Photo sources</a> · <a href="./photos/newcredits.json" target="_blank">New collection sources</a></>}</motion.aside></div>}
 </MotionConfig>}
createRoot(document.querySelector('#root')).render(<App/>)
