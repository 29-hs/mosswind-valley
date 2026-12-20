let net14=null
const alphabet14='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const code14=()=>Array.from(crypto.getRandomValues(new Uint8Array(20)),v=>alphabet14[v%32]).join('')
const token14=()=>Array.from(crypto.getRandomValues(new Uint8Array(24)),v=>v.toString(16).padStart(2,'0')).join('')
const esc14=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
function tell14(s){
 $('info14').textContent=s
 if($('hub17').open)note17(s)
 if(desk13){desk13.hint=s;if($('status13'))$('status13').textContent=s}
 if(!$('room14').open&&!desk13)toast(s)
}
function send14(m){if(net14?.ws?.readyState===1)net14.ws.send(JSON.stringify(m))}
function open14(){
 if(!net14){
  $('startRoom15').innerHTML=eraPicker15('hostEra15',genesis?ritual.era:0)
  bindEra15('hostEra15')
  $('code14').oninput=()=>{$('startRoom15').hidden=document.querySelector('#entry14 [data-net=create]').hidden=!!$('code14').value.trim()}
  $('code14').oninput()
 }
 if(!$('room14').open)$('room14').showModal()
 draw14()
}
function audience18(r){
 return r.peers.some(p=>!p.host&&p.online)
}
function syncLabel18(r){
 $('retry18').hidden=r.host
 $('retry18').disabled=!r.online
 let label=!r.online?'等待连接':r.host&&!audience18(r)?'仅房主在线，已暂停上传快照':r.transfer18||'等待世界快照'
 $('sync18').textContent=label
}
function retrySync18(r){
 if(r.host||!r.online)return
 if(!r.peers.some(p=>p.host&&p.online))return tell14('请等待房主重新上线。')
 if(Date.now()-(r.retry18||0)<5000)return tell14('同步请求已发送，请稍候。')
 r.retry18=Date.now()
 send14({type:'sync'})
 tell14('已请求房主发送最新世界。')
}
function draw14(){
 let r=net14
 $('entry14').hidden=!!r
 $('inside14').hidden=!r
 if(!r){$('roomTitle14').textContent='七洲联机大厅';$('roomHud14').textContent='联机';return}
 syncLabel18(r)
 let me=mySeat14(),host=r.peers.find(p=>p.host)
 $('roomTitle14').textContent=r.title+(r.active&&S.continent.dawn!=null?' · '+stages[S.continent.dawn]+'开局':'')+' · '+(r.online?(host&&!host.online?'房主离线':r.active?'已连接':'同步中'):'连接中')
 const invite=r.manualLink18||r.code.match(/.{5}/g).join('-')
 if($('invite14').value!==invite)$('invite14').value=invite
 $('people14').innerHTML=r.peers.map(p=>'<div class="person14"><b>'+esc14(p.name)+(p.id===r.id?'（我）':'')+'</b><span>'+(p.host?'房主 · ':'')+(p.country>=0?countryName(p.country):'旁观')+'</span><small>'+(!p.online?'暂离':p.ready?'已准备':'在线')+'</small>'+(r.host&&!p.host?'<button data-net="kick/'+p.id+'">移出</button>':'')+'</div>').join('')
 $('actions14').innerHTML=(r.active?'<button data-net="desk" class="join14">'+(me?.country>=0?'进入内阁':'选择国家')+'</button>':'')+(me?.country>=0?'<button data-net="ready">'+(me.ready?'取消准备':'我准备好了')+'</button>':'')+(r.host?'<button data-net="day">'+(r.timer?'暂停推进':'推进一天')+'</button><button data-net="lock">'+(r.locked?'开放邀请':'锁定房间')+'</button>':'')
 $('leave14').textContent=r.host?'结束房间':'离开房间'
 $('offers14').innerHTML=r.offers.filter(o=>o.to===me?.country).map(o=>'<div>'+esc14(o.text)+'<button data-net="yes/'+o.id+'">同意</button><button data-net="no/'+o.id+'">拒绝</button></div>').join('')
 const log=$('log14'),text=r.chat.join('\n')
 if(log.textContent!==text){
  const atEnd=log.scrollHeight-log.clientHeight-log.scrollTop<12
  const top=log.scrollTop
  log.textContent=text
  log.scrollTop=atEnd?log.scrollHeight:top
 }
 $('roomHud14').textContent='联机 · '+r.peers.filter(p=>p.online).length+(r.unread?' ●':'')
 $('roomHud14').hidden=false
}
function line14(s){
 let r=net14
 r.chat.push(s);if(r.chat.length>40)r.chat.shift()
 if(!$('room14').open){r.unread=true;tell14(s)}
 draw14()
}
async function enter14(create){
 if(net14)return
 let name=$('nick14').value.trim(),code=create?code14():$('code14').value.trim().split('#join=').at(-1).replace(/[\s-]/g,'').toUpperCase()
 if(!/^[\p{L}\p{N}_·-]{1,12}$/u.test(name))return tell14('请填写 1 至 12 字昵称，限文字、数字或短横线。')
 if(!/^[A-HJ-NP-Z2-9]{20}$/.test(code))return tell14('请粘贴完整邀请码或邀请链接。')
 const restore=create?resume17:null
 let title='苔风谷'
 cancel18();auto17=null
 if(!genesis){
  save()
  const prior=S
  for(let i=0;writes12&&i<100;i++)await new Promise(resolve=>setTimeout(resolve,20))
  if(net14||prior!==S||!$('room14').open)return
  if(conflicts18.has(slot))return tell14('另一个页面已更新此世界。请返回单机导出本页进度并刷新，再进入联机。')
  if(writes12)return tell14('正在保存单机进度，请稍后重试。')
 }
 net14={tribe:$('hostEra15Tribe').checked,restore,startEra:+$("hostEra15").value,code,name,title,token:token14(),host:create,id:'',seq:0,serial:0,rev:0,received:0,peers:[],offers:[],chat:[],attempt:0,chain:Promise.resolve(),controlled:[],enter:null}
 draw14();connect14(create?'create':'join')
}
function connect14(mode){
 const r=net14
 let base=location.hostname==='127.0.0.1'&&location.port==='8787'?'ws://127.0.0.1:8787':relay14.socket
 let ws=r.ws=new WebSocket(base+'/v14/'+r.code.slice(0,10))
 ws.binaryType='arraybuffer'
 tell14(mode==='resume'?'正在恢复连接…':'正在连接七洲…')
 let greeted=false
 let timeout=setTimeout(()=>{if(!r.online)ws.close()},18000)
 ws.onopen=()=>{
  if(net14!==r||ws!==r.ws||r.leaving)return
  greeted=true
  send14({type:'hello',v:14,mode,name:r.name,title:r.title,pass:r.code.slice(10),token:r.token})
 }
 ws.onmessage=e=>{
  if(net14!==r||ws!==r.ws)return
  r.last=Date.now()
  if(e.data==='pong')return
  if(typeof e.data==='string')receive14(JSON.parse(e.data))
  else if(!r.host){
   r.latest=e.data
   r.chain=r.chain.then(async()=>{
    if(!r.latest||net14!==r)return
    let buf=r.latest;r.latest=null
    await loadFrame14(buf,r)
   }).catch(err=>{
    if(net14!==r||r.host||r.leaving)return
    console.error(err)
    r.errors18=(r.errors18||0)+1
    if(r.errors18<=2)retrySync18(r)
    else tell14('未能载入世界，请检查游戏版本后点击重新同步。')
   })
  }
 }
 ws.onclose=event=>{
  clearTimeout(timeout);clearInterval(r.beat);clearInterval(r.timer);r.timer=null
  if(net14!==r||r.ws!==ws)return
  r.online=false;draw14()
  const limit=r.id?11:3
  if(r.terminal||event.code>=4400||++r.attempt>limit)return leave14(r.terminal||'无法连接房间，请检查网络或重新加入。')
  tell14('连接中断，正在重试（'+r.attempt+'/'+limit+'）…')
  const retry=r.id||greeted&&mode==='create'?'resume':mode
  setTimeout(()=>{if(net14===r&&!r.leaving&&r.ws===ws)connect14(retry)},Math.min(10000,1000*r.attempt))
 }
}
function receive14(m){
 let r=net14
 switch(m.type){
  case 'welcome':
   r.online=true;r.attempt=0;r.id=m.id;r.host=m.host;r.title=m.title
   r.beat=setInterval(()=>{if(Date.now()-r.last>70000)r.ws.close();else if(r.ws.readyState===1)r.ws.send('ping')},22000)
   if(r.host&&r.active)publish14()
   if(r.host&&!r.active){
    if(r.restore){
     S=r.restore;r.restore=resume17=null;awaken();initMarket13(S.continent)
     S.continent.market.player=-1
    }else{
    names.splice(0,names.length,...firstNames);newWorld()
    S.title=r.title;S.created=true;S.tone=0;S.rate=0;S.away=false;awaken();beginEra15(r.startEra);if(r.tribe&&r.startEra===0)tribal17(S.continent);initMarket13(S.continent)
    }
    activate14();publish14()
   }
   tell14(r.host?'复制邀请给朋友，再选择各自的国家。':'已入场，正在接收世界。')
   break
  case 'promote':
   r.host=r.id===m.id;r.rev=m.rev;r.limit18='';r.notified18=null
   if(r.host){r.controlled=r.peers.map(p=>p.country).filter(i=>i>=0);r.serial=Math.max(0,...r.offers.map(o=>o.id));publish14()}
   break
  case 'roster':{
   let before=mySeat14()?.country??-1
   r.peers=m.peers;r.locked=m.locked
   if(r.notified18)r.notified18=new Set(r.peers.filter(p=>p.online&&r.notified18.has(p.id)).map(p=>p.id))
   let current=mySeat14()?.country??-1
   if(r.host){
    let ids=r.peers.map(p=>p.country).filter(i=>i>=0)
    for(let i of ids)if(!r.controlled.includes(i)){
     let n=nation(i),a=n.cab
     a.led++;a.term=promise13(n);a.since=day()
     post13(n,'就职',occupant14(i).name+'接掌了内阁。')
    }
    if(ids.join(',')!==r.controlled.join(',')){r.controlled=ids;cleanOffers14();publish14()}
   }
   if(r.active)S.continent.market.player=current
   if(m.message)line14(m.message)
   if(current!==before){
    if(current<0){if(desk13)closeGov13();r.enter=null}
    else if(r.host||nation(current).cab?.term)openSeat14()
   }else if(desk13)renderDesk13()
   break
  }
  case 'sync':if(r.host)publish14();break
  case 'order':{
   if(!r.host||occupant14(m.country)?.id!==m.id)return
   if(r.limit18&&m.id!==r.id)return send14({type:'reply',to:m.id,seq:m.seq,ok:false,message:r.limit18})
   let [ok,message]=asAuthority14(()=>enact14(nation(m.country),m.op,m.args))
   send14({type:'reply',to:m.id,seq:m.seq,ok,message})
   if(ok){publish14();refresh14()}
   break
  }
  case 'reply':
   if(m.seq===0&&!r.host){r.limit18=m.message;r.transfer18=m.message}
   tell14(m.message);break
  case 'chat':line14(m.name+'　'+m.message);break
  case 'closed':leave14(m.message);return
  case 'error':if(m.terminal)r.terminal=m.message;r.enter=null;tell14(m.message);break
 }
 draw14()
}
function activate14(){
 let r=net14;r.active=true
 if(genesis)endRitual()
 S.rate=0;S.away=false;accum=0
 S.continent.market.player=mySeat14()?.country??-1
 $('stage').classList.add('online14')
 setAtlas(true);resetCamera();resize();paint();updateUI()
}
function openSeat14(){
 let r=net14
 r.enter=null
 $('room14').close()
 let id=mySeat14().country
 chosenCountry=id;chosenCity=seat(id).id
 openGov13(id)
}
function refresh14(){
 if(net14?.host&&$('hub17').open&&[1,2,3,4,5].includes(page17))open17(page17,true)
 dirty=true
 if(desk13)renderDesk13()
 draw14()
}
function publish14(){
 const r=net14
 if(!r?.host||r.leaving||r.scheduled)return
 r.scheduled=true
 setTimeout(()=>{
  r.scheduled=false
  if(net14!==r||r.leaving||!r.host)return
  clearTimeout(r.batchTimer18);r.batchTimer18=null
  r.unsent18=0
  const json=JSON.stringify({world:S,offers:r.offers})
  scheduleBackup18(json)
  // Never let network congestion delay a checkpoint. Only the newest unsent
  // snapshot is useful, because each frame contains the complete world.
  r.frame18=r.online&&audience18(r)?{json,sentDay:day()}:null
  flushFrame18(r)
 },160)
}
const rawRoom18=16000000,wireRoom18=5*1024*1024
// Only oversized frames use a dictionary. Keep regular clients and all disk
// saves on the original format. Never edit the live world or checkpoint.
const lifeBudget18=44000000
function compactRoom18(json){
 if(!json.startsWith('{'))return null
 const frame=JSON.parse(json),album=frame.world?.album
 if(!album||frame.lifeText18!=null)return null
 const ids=new Map(),texts=[],costs=[],encoder=new TextEncoder()
 let budget=lifeBudget18
 for(const life of Object.values(album)){
  if(!Array.isArray(life.events)||life.events.length>32)return null
  const pairs=[]
  for(const e of life.events){
   if(!e||!Number.isSafeInteger(e.time)||typeof e.msg!=='string'||Object.keys(e).length!==2)return null
   let i=ids.get(e.msg)
   if(i===undefined){
    i=texts.length;ids.set(e.msg,i);texts.push(e.msg)
    costs.push(40+encoder.encode(JSON.stringify(e.msg)).length)
   }
   if((budget-=costs[i])<0)return null
   pairs.push(e.time,i)
  }
  life.events=pairs
 }
 if(!texts.length||texts.length>500000)return null
 frame.lifeText18=texts
 return new Blob([JSON.stringify(frame)])
}
function expandRoom18(frame){
 const {world,lifeText18:texts}=frame
 if(texts===undefined)return frame
 const invalid=()=>{throw Error('家谱快照无效')}
 if(!Array.isArray(texts)||!world?.album||texts.length>500000)invalid()
 const sizes=[],encoder=new TextEncoder()
 let budget=lifeBudget18
 for(const life of Object.values(world.album)){
  const pairs=life.events
  if(!Array.isArray(pairs)||pairs.length%2||pairs.length>64)invalid()
  const events=[]
  for(let j=0;j<pairs.length;j+=2){
   const time=pairs[j],i=pairs[j+1]
   if(!Number.isSafeInteger(time)||!Number.isInteger(i)||i<0||i>=texts.length||typeof texts[i]!=='string')invalid()
   const cost=sizes[i]??=40+encoder.encode(JSON.stringify(texts[i])).length
   if((budget-=cost)<0)invalid()
   events.push({time,msg:texts[i]})
  }
  life.events=events
 }
 delete frame.lifeText18
 return frame
}
function frameTooLarge18(r,reason){
 const message='同步暂停，'+reason+'。请房主导出世界备份，或改用较早的存档开房。'
 const changed=r.limit18!==message
 r.limit18=r.transfer18=message
 clearInterval(r.timer);r.timer=null
 if(r.unsent18)publish14()
 syncLabel18(r)
 if(changed)tell14(message)
 // Normal orders start at 1. A zero reply carries a room status to each guest.
 r.notified18??=new Set()
 for(const peer of r.peers){
  if(peer.host||!peer.online||!changed&&r.notified18.has(peer.id))continue
  r.notified18.add(peer.id)
  send14({type:'reply',to:peer.id,seq:0,ok:false,message})
 }
}
async function flushFrame18(r){
 if(!r.frame18||r.sending18||r.drain18)return
 if(net14!==r||r.leaving||!r.host||!r.online||!audience18(r)){
  r.frame18=null
  return
 }
 const ws=r.ws
 if(ws.bufferedAmount>65536){
  r.transfer18='正在上传，等待发送最新进度'
  syncLabel18(r)
  r.drain18=setTimeout(()=>{r.drain18=null;flushFrame18(r)},750)
  return
 }
 const {json,sentDay}=r.frame18
 r.frame18=null;r.sending18=true
 try{
  let source=new Blob([json]),compact=false,zip
  for(;;){
   if(source.size<=rawRoom18){
    zip=await new Response(source.stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()
    if(net14!==r||r.leaving||r.ws!==ws||!r.online||ws.readyState!==1||!r.host||!audience18(r))return
    if(zip.byteLength+5<=wireRoom18)break
   }
   const smaller=!compact&&source.size<=64000000&&compactRoom18(json)
   if(!smaller)return frameTooLarge18(r,source.size>rawRoom18?'世界快照超过 16 MB':'压缩快照超过 5 MiB')
   source=smaller;compact=true
  }
  const head=new DataView(new ArrayBuffer(5))
  head.setUint8(0,14);head.setUint32(1,++r.rev)
  ws.send(new Blob([head,zip]))
  r.limit18='';r.notified18=null
  r.transfer18='已发送 · 第 '+sentDay+' 天 · '+Math.ceil(zip.byteLength/1024)+' KB'+(compact?' · 家谱已精简传输':'')
  syncLabel18(r)
 }catch(e){
  if(net14===r&&!r.leaving){console.error(e);tell14('同步暂时失败。')}
 }finally{r.sending18=false;flushFrame18(r)}
}
async function unpackSnapshot18(bytes,limit){
 let stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')),reader=stream.getReader(),parts=[],size=0
 while(true){
  let {done,value}=await reader.read();if(done)break
  if((size+=value.length)>limit){reader.cancel().catch(()=>{});throw Error('解压后的世界过大')}
  parts.push(value)
 }
 return new Blob(parts).text()
}
async function loadFrame14(buf,r){
 let head=new DataView(buf),rev=head.getUint32(1)
 if(head.getUint8(0)!==14||rev<=r.received)return
 const raw=await unpackSnapshot18(buf.slice(5),rawRoom18)
 if(net14!==r||r.host)return
 const frame=JSON.parse(raw),compact=frame.lifeText18!==undefined
 let {world,offers}=expandRoom18(frame)
 validateTree18(world);checkWorld(world)
 if(!world.continent.plus){leave14('房主版本过旧，请更新后重新开房。');return}

 if(!world.continent.market||world.continent.cities.length!==640||!Array.isArray(offers)||!offers.every(o=>Number.isSafeInteger(o.id)))throw Error('wrong edition')
 const mine=mySeat14()?.country??-1
 world.continent.market.player=mine
 world.rate=0;world.away=false;world.volume=false
 if(!r.active){
  S=world;awaken();activate14();tell14('世界已同步。请选择执政国，也可以旁观。')
 }else{
  let w=S.continent
  if(world.continent.dawn==null)delete w.dawn
  Object.assign(w,world.continent);world.continent=w;S=world
  geo.areas=regions.map(a=>w.cities.filter(c=>c.region===a.id));landRevision=-1
  names.splice(0,names.length,...S.names)
 }
 if(star9&&$('system9').open){star9=wStar17();if(star9){if(!star9.tribes[pick9])pick9=-1;drawStar9()}}
 if($('hub17').open&&[1,2,3,4,5].includes(page17))open17(page17,true)
 r.limit18=''
 r.received=rev
 r.errors18=0
 r.transfer18='已接收 · 第 '+day()+' 天 · '+Math.ceil(buf.byteLength/1024)+' KB'+(compact?' · 家谱已还原':'')
 send14({type:"standby",rev})
 let fresh=offers.find(o=>o.to===mine&&!r.offers.some(v=>v.id===o.id))
 r.offers=offers
 if(fresh)line14('有一封新外交提议，请打开联机房间。')
 if(mine>=0&&r.enter===mine&&nation(mine).cab.term)openSeat14()
 refresh14()
}
function everyBatchBackup18(r){
 if(!r.batchTimer18)r.batchTimer18=setTimeout(()=>{
  r.batchTimer18=null
  if(net14===r&&!r.leaving&&r.unsent18)publish14()
 },3000)
}
function advance14(days){
 let r=net14
 if(!r.host)return tell14('时间由房主统一推进。')
 clearInterval(r.timer);r.timer=null
 if(days&&r.limit18&&audience18(r)){tell14(r.limit18);publish14();return}
 if(!days||!r.online){if(r.unsent18)publish14();refresh14();return}
 function next(){
  if(r!==net14||!r.online||document.hidden)return
  let old=summaryMode
  try{
   summaryMode=true
   asAuthority14(()=>{for(let i=0;i<1440;i++)tick()})
   cleanOffers14()
   send14({type:'turn',advance:true,dead:S.continent.states.filter(n=>n.capital<0).map(n=>n.id)})
   // During a batch, checkpoint every four days and always send the final day.
   r.unsent18=(r.unsent18||0)+1
   if(days<=1||r.unsent18>=4)publish14()
   if(days>1)everyBatchBackup18(r)
   refresh14()
   if(days>0&&!--days){clearInterval(r.timer);r.timer=null;refresh14()}
  }finally{summaryMode=old}
 }
 r.timer=setInterval(next,days<0?3000:900);next()
}
async function leave14(message){
 let r=net14;if(!r||r.leaving)return
 r.leaving=true
 clearTimeout(r.drain18);clearTimeout(r.batchTimer18);r.frame18=null
 clearInterval(r.timer);clearInterval(r.beat)
 const finalSave=r.active&&r.host?backup17(JSON.stringify({world:S,offers:r.offers})):null
 if(!message)send14({type:r.host?'close':'bye'})
 r.online=false;r.ws.onmessage=null;r.ws.onclose=null;r.ws.close()
 if(r.active){
  if(finalSave&&!await finalSave){
   if(confirm('最后一次存档失败。是否下载世界文件后退出？'))download17('苔风谷-房间备份.json',S)
   message='房间存档写入失败，本机可能只保留了较早的进度。'
  }
  if(message)try{sessionStorage.setItem('reason14',message)}catch{}
  location.reload();return
 }
 net14=null;draw14();tell14(message||'连接已取消。')
}
function action14(key){
 let [a,id]=key.split('/'),r=net14
 if(a==='open'){if(r)r.unread=false;open14();return}
 if(a==='hide'){$('room14').close();return}
 if(a==='create'||a==='join')return enter14(a==='create')
 if(!r)return
 if(a==='sync')return retrySync18(r)
 if(a==='desk'){$('room14').close();openGov13();return}
 if(a==='ready')send14({type:'ready',ready:!mySeat14()?.ready})
 if(a==='lock')send14({type:'lock',locked:!r.locked})
 if(a==='kick'&&confirm('移出这位成员并释放席位？'))send14({type:'kick',id})
 if(a==='leave'&&(!r.active||confirm(r.host?'结束联机并返回单机？本机将尝试保留最新进度。':'退出房间并返回单机？')))leave14()
 if(a==='day')advance14(r.timer?0:1)
 if(a==='yes'||a==='no')order14('respond',[+id,Number(a==='yes')])
 if(a==='copy'){
  let url=(location.protocol.startsWith('http')&&location.port!=='8790'?location.origin+location.pathname:relay14.page)+'#join='+r.code
  copyText18(url,$('invite14'),message=>{if(net14===r)tell14(message)},'邀请链接',()=>{r.manualLink18=url})
 }
 if(a==='chat'){
  let text=$('say14').value.trim()
  if(!text)return
  if(!r.online||r.ws.readyState!==1)return tell14('还未连接，草稿已保留。')
  if(r.lastChat18&&Date.now()-r.lastChat18<400)return tell14('发送太快，请稍后再试。')
  r.lastChat18=Date.now()
  send14({type:'chat',message:text})
  $('say14').value=''
 }
}
function footer14(){
 let r=net14
 let buttons=r.host?r.timer?btn13('stop','暂停','gold13'):btn13('step/1','一天')+btn13('step/7','七天')+btn13('auto','连续','gold13'):'<button data-net="ready">'+(mySeat14()?.ready?'取消准备':'准备')+'</button>'
 return '<div class="bottom13"><div class="cal13"><b>'+today13()+'</b><small>'+(r.host?'房主':'联机执政')+'</small></div><div id="status13" role="status">'+esc14(desk13.hint||'由房主统一推进时间')+'</div><div class="row13 time13"><button data-net="open">房间'+(r.unread?' ●':'')+'</button>'+buttons+'</div></div>'
}
async function copyText18(value,field,notify,what,onManual){
 if(!value)return notify('没有可复制的'+what+'。')
 try{
  await navigator.clipboard.writeText(value)
  notify(what+'已复制，请私下保存。')
 }catch{
  if(!field.isConnected)return
  onManual?.()
  field.value=value
  field.focus();field.select()
  notify('浏览器未允许自动复制，请手动复制选中的'+what+'。')
 }
}
function boot14(){
 $('room14').onclick=e=>{e.stopPropagation();let b=e.target.closest('[data-net]');if(b)action14(b.dataset.net)}
 $('room14').onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229&&!e.repeat&&e.target===$('say14'))action14('chat')}
 $('nick14').value='旅人'+String(Math.floor(Math.random()*9000+1000))
 if(location.hash.startsWith('#join=')){
  $('code14').value=location.hash.slice(6);history.replaceState(null,'',location.pathname+location.search);open14()
 }
 try{
  let reason=sessionStorage.getItem('reason14')
  if(reason){sessionStorage.removeItem('reason14');toast(reason)}
 }catch{}
}
