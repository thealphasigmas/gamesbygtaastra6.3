export function capture(state,el,canvas){
 let recorder,buffer,ctx,stream,chunks=[],photo=false
 const download=(blob,name)=>{
 if(!blob?.size){state.notify('Capture unavailable');return}
 const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='Beyond-Infinity-'+Date.now()+name
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
 }
 state.photo=()=>photo=true
 state.record=()=>{
 if(recorder?.state==='recording'){recorder.stop();return}
 if(state.recording)return
 try{
 prepare();stream=buffer.captureStream(30)
 recorder=new MediaRecorder(stream);chunks=[]
 recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
 recorder.onstop=()=>{
 stream.getTracks().forEach(t=>t.stop())
 state.recording=false
 const type=recorder.mimeType
 download(new Blob(chunks,{type}),type.includes('mp4')?'.mp4':'.webm')
 chunks=[];state.notify('Recording finished')
 }
 recorder.start(1000);state.recording=true;state.notify('Recording · F9 to finish')
 }catch{state.notify('Recording unavailable in this browser');stream?.getTracks().forEach(t=>t.stop())}
 }
 function prepare(){
 buffer??=document.createElement('canvas');ctx??=buffer.getContext('2d')
 if(!state.recording){buffer.width=canvas.width;buffer.height=canvas.height}
 }
 return ()=>{
 if(!photo&&!state.recording)return
 if(!state.recording)prepare()
 ctx.drawImage(canvas,0,0,buffer.width,buffer.height)
 const fx=el.querySelector('canvas.fx')
 if(fx&&fx.width&&fx.style.visibility!=='hidden')ctx.drawImage(fx,0,0,buffer.width,buffer.height)
 if(photo){photo=false;buffer.toBlob(b=>download(b,'.png'));state.notify('Photo captured')}
 }
}
