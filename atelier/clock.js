export function angles(date){
 const seconds=date.getSeconds()+date.getMilliseconds()/1000,minutes=date.getMinutes()+seconds/60
 return [-(date.getHours()%12+minutes/60)*Math.PI/6,-minutes*Math.PI/30,-seconds*Math.PI/30]
}
export function bindClock(model,T){
 const parts=['HourHand','MinuteHand','SecondHand','SubSeconds'].map(n=>model.getObjectByName(n))
 const dateWindow=model.getObjectByName('Calendar')
 let day
 return now=>{
 const d=new Date(now),a=angles(d)
 parts.forEach((p,i)=>{if(p)p.rotation.z=a[Math.min(i,2)]})
 if(dateWindow&&day!==d.getDate()){
 day=d.getDate()
 const canvas=document.createElement('canvas');canvas.width=176;canvas.height=128
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#141817';ctx.fillRect(0,0,176,128);ctx.fillStyle='#fff7eb';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 103px Georgia';ctx.fillText(String(day),88,68)
 const m=dateWindow.material;m.map?.dispose();m.map=new T.CanvasTexture(canvas);m.map.colorSpace=T.SRGBColorSpace;m.needsUpdate=true
 }
 }
}
