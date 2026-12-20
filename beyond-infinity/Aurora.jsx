import React from 'react'

// Bake starlight and the two aurora curtains once per resize. Compositing moves
// the ribbons independently of the planet renderer and its simulation clock.
export const Aurora=React.memo(function Aurora(){
 const ref=React.useRef(null)
 React.useEffect(()=>{
  const host=ref.current, layers=Array.from(host.children)
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let animations=[]
  function motion(){
   for(const a of animations)a.cancel()
   animations=[]
   if(reduced.matches)return
   for(const [i,layer] of layers.entries()){
    if(!layer.animate)continue
    const offset=i===0?'.55%, -.55%':i===1?'2.8%, 2.5%':'-2%, -3%'
    animations.push(layer.animate([
     {transform:'translate3d(0,0,0) scale(1)',opacity:1},
     {transform:'translate3d('+offset+',0) scale(1.03)',opacity:i===0?.85:.74}
    ],{duration:[26000,13400,17300][i],easing:'ease-in-out',direction:'alternate',iterations:Infinity}))
   }
  }
  function paint(){
   const w=host.clientWidth,h=host.clientHeight
   if(!w||!h)return
   const ratio=Math.min(window.devicePixelRatio||1,1.65,Math.sqrt(1950000/(w*h)))
   let seed=92713
   const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   for(const [i,layer] of layers.entries()){
    const width=layer.clientWidth,height=layer.clientHeight
    layer.width=Math.round(width*ratio);layer.height=Math.round(height*ratio)
    const c=layer.getContext('2d')
    if(!c)continue
    c.scale(ratio,ratio)
    if(i===0){
     const count=Math.min(520,Math.round(w*h/2400))
     for(let n=0;n<count;n++){
      const x=random()*width,y=random()*height
      if(x>width*.54&&x<width*.86&&y>height*.2&&y<height*.76)continue
      const r=.32+Math.pow(random(),5)*.93
      c.fillStyle=n%8===0?'#92cfff':'#ebeaff'
      c.globalAlpha=(.25+random()*.68)*(x<width*.39?.55:1)
      c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
      if(r>1.18){c.globalAlpha=.22;c.fillRect(x-3,y-.3,6,.6);c.fillRect(x-.3,y-3,.6,6)}
     }
     continue
    }
    const top=i===1
    const fade=c.createLinearGradient(0,0,width,0)
    for(const [at,color] of top?
     [[0,'#9a6bff'],[.3,'#8761ff'],[.61,'#529dff'],[.77,'#77edff88'],[1,'#477bff00']]:
     [[0,'#596bff'],[.44,'#9747ff'],[.67,'#7fa1ff'],[.82,'#4ddffc88'],[1,'#3867ff00']])
      fade.addColorStop(at,color)
    c.strokeStyle=fade
    function arc(t){
     const path=new Path2D()
     if(top){
      path.moveTo(-1,height*(.42+t*.46))
      path.bezierCurveTo(width*.18,height*(.14+t*.25),width*.38,height*(.74-t*.52),width*.62,height*(.32+t*.03))
      path.bezierCurveTo(width*.77,height*(.08+t*.42),width*.88,height*(.17-t*.25),width,height*.09)
     }else{
      path.moveTo(-1,height*(.42+t*.21))
      path.bezierCurveTo(width*.26,height*(.95-t*.5),width*.48,height*(.86+t*.14),width*.71,height*(.38+t*.13))
      path.bezierCurveTo(width*.81,height*(.09+t*.55),width*.89,height*(.19+t*.1),width,height*.08)
     }
     return path
    }
    // Wide, faint bands give a diffuse halo without live blur filters.
    const ridge=arc(.54)
    for(let j=10;j>=1;j--){
     c.globalAlpha=.022;c.lineWidth=height*j*.048;c.stroke(ridge)
    }
    for(let j=0;j<34;j++){
     const t=j/33
     c.lineWidth=j===18?1.35:.6
     c.globalAlpha=(j===18?.71:.06+.3*Math.pow(Math.sin(t*Math.PI),4))*(top?.85:1)
     c.stroke(arc(t))
    }
   }
  }
  const observer=new ResizeObserver(paint)
  observer.observe(host)
  motion()
  reduced.addEventListener('change',motion)
  return ()=>{observer.disconnect();reduced.removeEventListener('change',motion);for(const a of animations)a.cancel()}
 },[])
 const layer={position:'absolute',pointerEvents:'none',display:'block'}
 return <div ref={ref} aria-hidden="true" style={{position:'absolute',inset:0,overflow:'hidden',pointerEvents:'none',background:'radial-gradient(ellipse 53% 48% at 9% 0%,#5326ba55,transparent), radial-gradient(ellipse 52% 44% at 32% 93%,#2839a966,transparent),linear-gradient(90deg,#06092185,transparent 57%)'}}>
  <canvas style={{...layer,width:'104%',height:'104%',left:'-2%',top:'-2%'}}/>
  <canvas style={{...layer,width:'77%',height:'39%',left:'-6%',top:'-7%'}}/>
  <canvas style={{...layer,width:'86%',height:'38%',left:'-6%',bottom:'-2%'}}/>
 </div>
})
