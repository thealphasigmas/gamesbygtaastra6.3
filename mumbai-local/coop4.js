// Optional one driver + one passenger. LAN peers exchange only game state
// through an encrypted WebRTC data channel, without a signalling server.
// Local preview uses a BroadcastChannel between two tabs of the same origin.
(function(){
'use strict';
let pc=null,link=null,role='',method='',code='',out='',status='',live=false,snapshot=null,
    lastPacket=0,lastSend=0,lastBuzz=-10000,first=true,peer='',localID='',lastChange=-10000,timeout;
window.coopGuest=false;
const phases=['ready','opening','closing','exchange','closed','sealed'];
const weather=['Clear','Monsoon','Mist','Sunset','Night','Auto'];
const fleets=['AC','Siemens','Medha','Bombardier','Classic'];
const now=()=>performance.now();
function tell(t){
 status=t;
 const v=$('pairStatus'); if(v)v.textContent=t;
}
function send(payload){
 if(!link)return;
 const msg=JSON.stringify(payload);
 if(method==='tabs')link.postMessage({id:localID,to:peer,msg});
 else if(link.readyState==='open'&&link.bufferedAmount<16384)link.send(msg)
}
function leave(note='Co-op ended',inform=true){
 if(inform)send({end:true});
 const wasGuest=window.coopGuest,channel=link,conn=pc;
 clearTimeout(timeout);
 pc=link=null;live=false;window.coopGuest=false;role=method=code=out=peer=localID='';snapshot=null;first=true;
 if(channel)channel.close();
 if(conn)conn.close();
 if(wasGuest){
   document.body.classList.remove('ridingPeer');
   window.sitting=false;reset(stop,ri,dir)
 }
 tell(note);if(note)notice(note)
}
function hostData(){
 return {r:ri,d:dir,s:stop,x:travel,v:velocity,u:ride,t:targetStop,h:doorPhase,a:doors,f:flowTime,
  time:window.railTime?.()||0,fill:window.occupancy||0,k:rate,w:window.weatherMode||'Clear',m:ac?'AC':window.rakeStyle||'Siemens',l:closing,b:driving}
}
function receive(msg){
 if(typeof msg!=='string'||msg.length>600)return;
 let a;try{a=JSON.parse(msg)}catch{return}
 if(!a||typeof a!=='object')return;
 if(a.end===true){leave('Your partner left the ride',false);return}
 if(role==='host'){
   if(a.buzz===true&&now()-lastBuzz>2500){
    lastBuzz=now();tone(700,.19);tone(990,.22,.22);notice('Passenger bell  •  Please stop at '+(targetStop||next()))
   }
   if(a.ready===true){
    if(!live)connected();
    send(hostData())
   }
   return
 }
 if(!Number.isInteger(a.r)||!routes[a.r]||![1,-1].includes(a.d))return;
 const stops=routes[a.r].stops,idx=stops.indexOf(a.s);
 if(idx<0||!stops[idx+a.d]||!(a.t===''||stops.includes(a.t))||!phases.includes(a.h)||
  !weather.includes(a.w)||!fleets.includes(a.m)||![1,2,4,8].includes(a.k)||
  ![a.x,a.v,a.u,a.a,a.f,a.time,a.fill].every(Number.isFinite)||a.fill>1||a.fill<0||a.time<0||a.time>=86400||a.x<0||a.x>100000||a.v<0||a.v>80||
  a.a<0||a.a>1||a.f<0||a.u<0||typeof a.b!=='boolean'||typeof a.l!=='boolean')return;
 if(!a.b){leave('Driver left the cab');return}
 if(!live)connected();
 snapshot=a;lastPacket=now()
}
function connected(){
 if(live)return;
 clearTimeout(timeout);live=true;
 if(role==='guest'){
   window.coopGuest=true;document.body.classList.add('ridingPeer')
 }
 if($('pairStatus')&&panel.open)panel.close();
 tell('Connected');notice(role==='guest'?'On board  •  C for camera, B to ring the bell':'Passenger connected  •  Drive when ready')
}
function sync(dt,at){
 const a=snapshot;if(!a)return;
 const change=first||ri!==a.r||stop!==a.s||dir!==a.d||(ac?'AC':window.rakeStyle||'Siemens')!==a.m||!aboard||driving;
 if(change){
  if(at-lastChange<350)return;
  lastChange=at;
  const board=first||!aboard||driving;
  const prior=[p.x,p.z,mode,yaw,pitch];
  reset(a.s,a.r,a.d);
  if(typeof selectFleet==='function'&&(ac?'AC':window.rakeStyle)!==a.m)selectFleet(a.m);
  else if(ac!==(a.m==='AC'))swapTrain();
  aboard=true;driving=false;window.sitting=false;
  if(board){p.set(0,0,0);mode=2;pitch=.06;yaw=0}
  else{p.set(prior[0],0,prior[1]);mode=prior[2];yaw=prior[3];pitch=prior[4]}
  first=false;lastHUD='';notice('Riding together  •  '+a.s)
 }
 const age=clamp((at-lastPacket)/1000,0,.2);
 const extrap=Math.min(span,a.x+a.v*a.k*age);
 const predicted=travel+a.v*a.k*dt;
 travel=clamp(change||!a.u||Math.abs(extrap-predicted)>22?extrap:predicted+(extrap-predicted)*(1-Math.exp(-dt*14)),0,span);
 ride=a.u;velocity=a.v;targetStop=a.t;rate=a.k;doors=a.a;flowTime=a.f;closing=a.l;doorPhase=a.h;
 window.weatherMode=a.w;window.occupancy=a.fill;
 if(typeof time4==='number'&&Math.abs(time4-a.time)>1.5)time4=a.time;
 train.userData.doors(doors);
 if(ride>1.4&&called!==(targetStop||next()))announce();
 if(ride)streamRail();
 if(!loaded&&span-travel<315){environment(next(),span);loaded=true}
}
window.coopTick=function(dt){
 if(!role)return;
 const at=now();
 if(role==='host'&&live){
  if(!driving){leave('Left the shared cab');return}
  if(at-lastSend>=65){lastSend=at;send(hostData())}
 }else if(role==='guest'){
  if(method==='tabs'&&!live&&at-lastSend>1000){lastSend=at;send({ready:true})}
  if(live){
   sync(dt,at);
   if(at-lastPacket>2500&&$('tag'))$('tag').textContent='●  Waiting for driver'
  }
 }
};
function bell(){
 if(!window.coopGuest||now()-lastBuzz<2600)return;
 lastBuzz=now();send({buzz:true});tone(880,.16);notice('Bell sent to driver')
}
function uid(){return Array.from(crypto.getRandomValues(new Uint8Array(5)),n=>n.toString(16).padStart(2,'0')).join('').toUpperCase()}
function tabRide(type,token){
 if(typeof BroadcastChannel==='undefined')throw Error('This browser does not support tab pairing.');
 method='tabs';role=type;code=token;localID=uid();
 const ch=link=new BroadcastChannel('mumbai4-'+code);
 ch.onmessage=e=>{
  let obj=e.data;
  if(link!==ch||!obj||typeof obj.id!=='string'||!/^([A-F0-9]{10})$/.test(obj.id)||(peer&&peer!==obj.id)||(obj.to&&obj.to!==localID))return;
  if(!peer&&role==='host'&&obj.msg!=='{"ready":true}')return;
  peer=obj.id;receive(obj.msg)
 };
 if(type==='guest')send({ready:true});
 timeout=setTimeout(()=>{if(link===ch&&!live){leave('Pairing timed out. Try a fresh code.');if($('pairStatus'))draw()}},90000);
 tell(type==='host'?'Open this game in a second tab and enter the code.':'Waiting for the host tab…');draw()
}
function bind(ch,conn){
 if(link||ch.label!=='ML4'||conn!==pc){ch.close();return}
 link=ch;
 ch.onmessage=e=>{if(ch===link)receive(e.data)};
 ch.onopen=()=>{if(ch===link&&role==='guest')send({ready:true})};
 ch.onclose=()=>{if(ch===link)leave('Peer disconnected',false)}
}
function parse(text,kind){
 const s=text.replace(/\s/g,'');
 if(!s.startsWith('ML4'+kind[0]+'.')||s.length>20000)throw Error('Paste a complete '+kind+' code.');
 let desc;try{desc=atob(s.slice(5))}catch{throw Error('Invalid pairing code.')}
 const media=desc.split(/\r?\n/).filter(x=>x.startsWith('m='));
 if(media.length!==1||!media[0].startsWith('m=application ')||!desc.includes('webrtc-datachannel'))throw Error('Expected a game data code.');
 return {type:kind,sdp:desc}
}
async function localCode(conn,desc){
 await conn.setLocalDescription(desc);
 if(conn.iceGatheringState!=='complete')await new Promise(resolve=>{
  const end=()=>{clearTimeout(timer);conn.removeEventListener('icegatheringstatechange',check);resolve()};
  const check=()=>{if(conn.iceGatheringState==='complete')end()};
  const timer=setTimeout(end,5000);conn.addEventListener('icegatheringstatechange',check);check()
 });
 if(pc!==conn||live)return;
 out='ML4'+desc.type[0]+'.'+btoa(conn.localDescription.sdp);
 tell(role==='host'?'Send your offer privately, then paste the rider’s answer.':'Send this answer back to the driver, then wait for connection.');
 if($('pairStatus'))draw()
}
async function lan(type,remote){
 if(!window.RTCPeerConnection)throw Error('WebRTC unavailable. Try two tabs.');
 const conn=pc=new RTCPeerConnection({iceServers:[]});
 method='lan';role=type;tell('Preparing secure link…');draw();
 conn.onconnectionstatechange=()=>{
  if(pc===conn&&['failed','closed'].includes(conn.connectionState)){leave('Connection failed. Check your Wi-Fi or try two tabs.',false);if($('pairStatus'))draw()}
 };
 timeout=setTimeout(()=>{if(pc===conn&&!live){leave('Pairing expired. Start a new ride.');if($('pairStatus'))draw()}},180000);
 if(type==='host'){
  bind(conn.createDataChannel('ML4'),conn);await localCode(conn,await conn.createOffer())
 }else{
  conn.ondatachannel=e=>bind(e.channel,conn);
  await conn.setRemoteDescription(remote);await localCode(conn,await conn.createAnswer())
 }
}
function draw(){
 const visible=panel.open;
 panel.innerHTML='<div class="small">Two players · Beta</div><h2>Ride together</h2><p id="pairStatus" aria-live="polite"></p>';
 tell(status);
 function text(t){const el=document.createElement('p');el.textContent=t;panel.append(el)}
 function button(label,fn){
  const el=document.createElement('button');el.textContent=label;panel.append(el);
  el.onclick=async()=>{
   try{el.disabled=true;await fn()}catch(err){if(pc&&!out)leave('',false);tell(err.message||'Could not pair. Please try again.');if(role===''&&!panel.querySelector('textarea'))draw()}
   finally{el.disabled=false}
  }
 }
 function field(label,value=''){
  const el=document.createElement('textarea');el.value=value;el.readOnly=!!value;el.spellcheck=false;el.placeholder=label;el.setAttribute('aria-label',label);
  el.maxLength=20000;el.style.cssText='width:100%;height:60px;padding:10px;border-radius:8px;background:#081b2b;color:#c6edff;border:1px solid #49718c;resize:none;user-select:text';
  panel.append(el);return el
 }
 if(live){
  text(role==='host'?'You control the train. Your rider can move around the coach and send a bell. Leaving the cab ends the session.':'Use WASD to walk, C to look around and B to ring the driver. Only the driver can change routes or control doors. Leaving returns you to the platform.');
  if(role==='guest')button('Ring driver bell',()=>{panel.close();bell()});
 }else if(!role){
  text('Share one train. The driver hosts and the passenger joins. Both need independent access to this game. Use the same Wi-Fi or two tabs in this browser.');
  text('Share codes only with a trusted player. Direct WebRTC pairing may reveal local network addresses. There is no voice or relay server.');
  function host(){
   if(!driving){
    if(typeof platformAway==='function'&&platformAway())throw Error('Wait for your train to arrive.');
    if(walkMetres||aboard||ride)throw Error('Return to the platform or enter the cab first.');
    enterCab()
   }
   if(!driving)throw Error('Enter the cab first.')
  }
  button('Drive · Create Wi-Fi offer',()=>{host();return lan('host')});
  button('Drive · Create two-tab code',()=>{host();tabRide('host',uid())});
  const input=field('Paste driver offer or two-tab code');
  button('Ride · Join train',()=>{
   const q=input.value.trim();
   if(!q)throw Error('Enter the driver’s offer or tab code.');
   if(/^[a-f0-9]{10}$/i.test(q))tabRide('guest',q.toUpperCase());
   else return lan('guest',parse(q,'offer'))
  })
 }else{
  if(code||out){
   const fieldOut=field('Your pairing code',code||out);
   button('Copy '+(code?'code':role==='host'?'offer':'answer'),async()=>{
    fieldOut.focus();fieldOut.select();
    try{await navigator.clipboard.writeText(fieldOut.value);tell('Copied. Send it privately to your partner.')}
    catch{tell('Copy the selected text with Ctrl+C or the device copy command.')}
   })
  }
  if(role==='host'&&method==='lan'&&out){
   const answer=field('Paste the passenger’s answer');
   button('Connect passenger',async()=>{await pc.setRemoteDescription(parse(answer.value,'answer'));tell('Connecting…')})
  }
 }
 if(role)button(live?'End shared ride':'Cancel pairing',()=>{leave();draw()});
 if(!visible)showPanel();
 else{const b=document.createElement('button');b.className='gold';b.textContent='Back to game';b.onclick=()=>panel.close();panel.append(b)}
 panel.scrollTop=0
}
window.coopPanel=()=>{if(!role)status='';draw()};
if(typeof window.addEventListener!=='function')return;
window.addEventListener('keydown',e=>{
 if(panel.open||window.mapVisible)return;
 if(e.code==='KeyJ'&&role){e.preventDefault();e.stopImmediatePropagation();window.coopPanel();return}
 if(!window.coopGuest)return;
 if(['KeyE','KeyR','KeyT','KeyM','KeyQ','KeyF','KeyB'].includes(e.code)){
  e.stopImmediatePropagation();e.preventDefault();
  if(e.code==='KeyB'||e.code==='KeyE')bell();else notice('Driver controls the service  •  J to disconnect')
 }
},true);
window.addEventListener('pagehide',()=>{if(role)leave()});
if(typeof document!=='undefined'&&document.head&&document.createElement){
 const style=document.createElement('style');
 style.textContent='.ridingPeer #game :is(#fleet,#actions,#mapBtn,#next){display:none!important}.ridingPeer #info::after{content:"Guest   ·   B   Bell    /    J   Leave";display:block;font-size:12px;color:#80e9ce;margin-top:7px}';
 document.head.append(style);
 if($('actions')?.parentElement){
  const controls=document.createElement('div');
  controls.id='pairControls';
  controls.style.cssText='position:absolute;bottom:24px;left:50%;transform:translateX(-50%);gap:6px;white-space:nowrap';
  style.textContent+='#pairControls{display:none}.ridingPeer #pairControls{display:flex}#game #pairControls button{padding:10px 14px}@media(max-width:760px){#pairControls{left:auto!important;right:10px;transform:none!important}}';
  for(const [title,fn] of [['Ring bell',bell],['Co-op',window.coopPanel]]){
   const b=document.createElement('button');b.textContent=title;b.className='glass';b.onclick=fn;controls.append(b)
  }
  $('actions').parentElement.append(controls)
 }
}
})();
