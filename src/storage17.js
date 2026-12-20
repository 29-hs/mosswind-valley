let resume17=null,localCopy17=null,cloudCopy17=null
const db17=vaultOpen12()
db17.catch(()=>{})
function note17(msg){$('note17').textContent=msg}
let pending18=null,backupTimer18=null
function scheduleBackup18(raw){
 if(!localCopy17||document.hidden)return backup17(raw)
 pending18=raw
 backupTimer18??=setTimeout(()=>backup17(pending18),3000)
}
async function backup17(raw){
 clearTimeout(backupTimer18);backupTimer18=null;pending18=null
 try{
  const db=await db17
  await new Promise((resolve,reject)=>{
   const tx=db.transaction('worlds','readwrite')
   tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error)
   tx.objectStore('worlds').put({id:170,raw})
  })
  localCopy17=raw
  return true
 }catch{
  tell14('本地存档写入失败，请导出文件。')
  return false
 }
}
function flushBackup18(){
 const r=net14
 if(r?.active&&r.host&&!r.leaving&&(r.unsent18||r.scheduled))return backup17(JSON.stringify({world:S,offers:r.offers}))
 if(pending18)return backup17(pending18)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)flushBackup18()})
window.addEventListener('pagehide',flushBackup18)
async function lastBackup17(){
 if(localCopy17)return localCopy17
 const db=await db17
 return new Promise((ok,no)=>{
  let r=db.transaction('worlds').objectStore('worlds').get(170)
  r.onsuccess=()=>ok(r.result?.raw);r.onerror=()=>no(r.error)
 })
}
function validateTree18(world){
 function safe(x,level){
  if(level>18||typeof x==='number'&&!Number.isFinite(x)||typeof x==='string'&&/[<>&"']/.test(x))throw Error('存档内容有误')
  if(x&&typeof x==='object')for(let k of Object.keys(x)){
   if(!/^[a-zA-Z0-9]+$/.test(k)||k==='constructor'||k==='prototype')throw Error('存档属性有误')
   safe(x[k],level+1)
  }
 }
 safe(world,0)
}
function validateCopy17(world){
 validateTree18(world)
 if(!Number.isSafeInteger(world.time)||!world.created||!world.continent?.v16||!Array.isArray(world.people)||world.people.length>36||!world.people.every((p,i)=>p.id===i&&Object.hasOwn(verb,p.task)))throw Error('此处仅支持 V16 以来的完整世界。')
 checkWorld(world)
 return world
}
function clearCloud18(){
 cloudCopy17=null
 if($('restore17'))$('restore17').hidden=true
}
document.addEventListener('input',e=>{
 if(e.target.id==='pass17'){clearCloud18();note17('')}
})
async function cloudAction18(action){
 const field=$('pass17')
 if(!field||field.readOnly)return
 field.readOnly=true
 if(action==='cloud')field.dataset.uploading='1'
 const buttons=[...$('paper17').querySelectorAll('[data-hub^="store/"]')]
 for(const b of buttons)b.disabled=true
 clearCloud18()
 note17(action==='cloud'?'正在上传，请保持页面打开…':action==='fetch'?'正在读取副本…':'')
 try{
  if(action==='cloud')await saveCloud17(field)
  else await cloudRead17(action==='delete',field)
 }catch(err){
  if(field.isConnected)note17('操作未完成 · '+(err.name==='TimeoutError'?'网络超时，请稍后重试。':err.message))
 }finally{
  field.readOnly=false
  delete field.dataset.uploading
  for(const b of buttons)b.disabled=false
 }
}
async function saveCloud17(field){
 if(!S.created||genesis||net14&&!net14.active)return note17('请先进入已创建的世界。')
 const hosted=$('hosted17').checked
 const w=S.continent
 const rows=hosted?w.states.map(n=>[landsOf(n.id).length,n.culture,n.civ.branch]):null
 const id=token14(),key=crypto.getRandomValues(new Uint8Array(32))
 const secret=await crypto.subtle.importKey('raw',key,'AES-GCM',false,['encrypt'])
 const iv=crypto.getRandomValues(new Uint8Array(12))
 const raw=JSON.stringify(S)
 const zip=await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()
 const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},secret,zip)
 let res=await cloudRequest17(id,'POST',new Blob([iv,cipher]),rows)
 if(res.status!==201)throw Error('上传未完成')
 if(!field.isConnected)return
 field.value=id+'.'+Array.from(key,v=>v.toString(16).padStart(2,'0')).join('')
 field.select()
 note17('已生成 30 天取档码。请复制并私下保存，关闭面板后不再显示。')
}
async function cloudRequest17(id,method,body,rows){
 const res=await fetch(relay14.socket.replace(/^wss:/,'https:')+'/vault17',{method,headers:{Authorization:'Bearer '+id,...(rows?{'X-Turns':JSON.stringify(rows)}:{})},body,cache:'no-store',signal:AbortSignal.timeout(45000)})
 if(!res.ok)throw Error(({404:'存档不存在或已过期',413:'压缩后超过 4 MB',429:'请稍后重试'})[res.status]||'服务暂不可用 '+res.status)
 return res
}
async function cloudRead17(del,field){
 const code=field.value.trim()
 if(!/^[a-f0-9]{48}\.[a-f0-9]{64}$/.test(code))throw Error('请输入完整取档码')
 const [id,key]=code.split('.')
 if(del){
  if(confirm('删除此取档码对应的云端副本？')){
   await cloudRequest17(id,'DELETE');if(field.isConnected)note17('云端副本已删除。')
  }
  return
 }
 const res=await cloudRequest17(id,'GET'),buf=await res.arrayBuffer()
 const secret=await crypto.subtle.importKey('raw',new Uint8Array(key.match(/../g).map(v=>parseInt(v,16))),'AES-GCM',false,['decrypt'])
 const zip=await crypto.subtle.decrypt({name:'AES-GCM',iv:buf.slice(0,12)},secret,buf.slice(12))
 const raw=await unpackSnapshot18(zip,64000000)
 const data=validateCopy17(JSON.parse(raw))
 const [turn,board]=JSON.parse(res.headers.get('X-Turns'))
 if(turn&&board){
  let total=0
  for(let [i,n] of data.continent.states.entries()){
   const [towns,k,b,food,gold,lore,hazards]=board[i]
   if(!towns)continue
   n.grain=Math.max(0,Math.min(60000,n.grain+food-200))
   n.gold=Math.max(0,n.gold+gold);n.insight+=lore;total+=hazards
  }
  data.continent.history.unshift({type:'托管',msg:'离线完成 '+turn+' 轮生产，累计遭遇 '+total+' 次地方灾情。',city:-1,time:data.time})
  data.continent.history.length=Math.min(250,data.continent.history.length)
 }
 if(!field.isConnected||field.value.trim()!==code)return
 cloudCopy17=data
 $('restore17').hidden=false
 $('restoreLabel17').textContent=data.title+' · 第 '+day(data.time)+' 天 · 托管 '+turn+' 轮'
 note17('已解密并校验。选择载入方式。')
}
async function storeAction17(a){
 if(['cloud','fetch','delete'].includes(a))return cloudAction18(a)
 if(a==='copy')return copyText18($('pass17').value.trim(),$('pass17'),note17,'取档码')
 if(a==='export'||a==='zip'){
  if(!S.created||genesis)return note17('请先进入世界。')
  if(a==='zip')return archiveFile18(S,note17)
  return download17('苔风谷-'+day()+'天.json',S)
 }
 if(a==='download'&&cloudCopy17)return download17('苔风谷-云端副本.json',cloudCopy17)
 if(net14)return note17('请先离开房间，再载入其他世界。')
 let data=cloudCopy17
 if(a==='resume'){
  const raw=await lastBackup17()
  if(!raw)return note17('此设备没有房主存档。')
  data=validateCopy17(JSON.parse(raw).world)
 }
 if(!data)return note17('请先读取副本。')
 data=structuredClone(data);data.last=Date.now();data.away=false;data.rate=0
 if(a==='solo'){
  let free=freeSlot18()
  if(!free)return note17('暂无可用空位。可下载副本，或直接从副本开房。')
  if(!confirm('将副本写入空白槽位 '+free+' 并载入？'))return
  const db=await db17
  await new Promise((ok,no)=>{
   let tx=db.transaction('worlds','readwrite'),store=tx.objectStore('worlds')
   store.add({id:130+free,raw:JSON.stringify(data)});store.put({id:130,active:free})
   tx.oncomplete=ok;tx.onabort=()=>no(tx.error)
  })
  try{localStorage.setItem(vaultFlag12,'1');localStorage.setItem(key+'-active',free)}catch{}
  genesis=true;location.reload();return
 }
 if(!confirm('从「'+data.title+'」第 '+day(data.time)+' 天创建新房间？原房间席位和聊天不会恢复。'))return
 $('hub17').close()
 if(!$('room14').open)open14()
 resume17=data
 try{enter14(true)}finally{resume17=null}
}
const fileLimit18=64000000
async function readFile18(file){
 if(file.size>fileLimit18)throw Error('存档超过 64 MB。')
 const first=new Uint8Array(await file.slice(0,2).arrayBuffer())
 if(first[0]===31&&first[1]===139)return unpackSnapshot18(file,fileLimit18)
 return file.text()
}
async function archiveFile18(world,notify){
 const title=safeText(world.title,30)+'-第'+day(world.time)+'天.json.gz'
 const source=new Blob([JSON.stringify(world)])
 if(source.size>fileLimit18)return notify('此世界超过 64 MB，请导出完整 JSON。')
 if(!window.CompressionStream)return notify('浏览器不支持压缩，请导出完整 JSON。')
 notify('正在压缩备份…')
 const blob=await new Response(source.stream().pipeThrough(new CompressionStream('gzip'))).blob()
 saveBlob18(title,blob.slice(0,blob.size,'application/gzip'))
 notify('已生成本地备份 · '+Math.ceil(blob.size/1024)+' KB，压缩前 '+Math.ceil(source.size/1024)+' KB。')
}
function download17(name,data){
 saveBlob18(name,new Blob([JSON.stringify(data)],{type:'application/json'}))
}
function saveBlob18(name,blob){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(blob);link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)
}
function storagePage17(){
 return serverPanel17()+'<h2>世界档案</h2><p>房主的最近一局自动保存在本机浏览器。续玩会生成新邀请，所有人重新选国。</p>'+button17('store/resume','从房主存档开房')+button17('store/export','导出当前世界')+button17('store/zip','下载压缩备份')+'<p>本地备份未加密。可以直接导入 JSON 或压缩备份，解压后上限 64 MB。</p>'+
 '<h3>跨设备云存档</h3><p>点击上传才会发送加密副本，30 天后过期。每次生成独立取档码，持码者能读取和删除该副本。请妥善保管。</p>'+
 '<label><input type="checkbox" id="hosted17"> 启用离线经济托管</label><p>另发各国城市数、时代和路线。每小时结算粮食、税收、灾情与知识，最多 168 轮。读取时合并，不推进战争或游戏日历。</p>'+
 button17('store/cloud','上传新副本')+'<input id="pass17" autocomplete="off" spellcheck="false" placeholder="在此粘贴或复制取档码">'+button17('store/copy','复制取档码')+button17('store/fetch','读取副本')+button17('store/delete','删除云端副本')+
 '<section id="restore17" hidden><h3 id="restoreLabel17"></h3>'+button17('store/download','下载解密副本')+button17('store/solo','载入空白单机槽位')+button17('store/restore','从副本开房')+'</section>'
}
function serverPanel17(){
 if(location.origin!=='http://127.0.0.1:8790')return '<p>要让所有玩家下线后仍继续模拟，可在本机启动器的「存档」页开启独立托管。</p>'
 return '<h2>独立联机主机</h2><p>本机需保持开机和联网。关闭玩家页面后也会继续运行。主机占用一个旁观位，使用独立存档。开始新局时旧进度会另存。</p>'+
 select17('eraServer17',stages.map((s,i)=>[i,s]))+'<label>每个游戏日的现实秒数 <input id="speedServer17" type="number" min="10" max="86400" value="120"></label>'+
 ['start','resume','status','pause','continue','stop'].map((a,i)=>button17('server/'+a,['新建托管','续开托管','查看邀请','暂停并存档','继续推进','停止并存档'][i])).join('')+
 '<div id="stateServer17"></div>'
}
async function serverAction17(action){
 if(action==='stop'&&!confirm('结束托管房间并保存？'))return
 note17('正在联系本机主机…')
 const r=await fetch('/host',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,era:value17('eraServer17'),seconds:value17('speedServer17')})})
 const info=await r.json()
 if(info.error)return note17(info.error)
 const box=$('stateServer17')
 if(!box)return
 box.replaceChildren()
 if(info.url){
  const input=document.createElement('input')
  input.value=info.url;input.readOnly=true;input.style.width='96%';box.append(input);input.select()
  const mode=info.syncWarning&&info.users?info.syncWarning:info.writeFailed?'存档失败，等待重试':!info.online?'重连中':info.paused?'已暂停':'运行中'
  note17(mode+' · 第 '+info.day+' 天 · '+info.users+' 位在线访客'+(info.savedDay?' · 已存至第 '+info.savedDay+' 天':'')+'。')
 }else note17(info.reason||'托管未运行。')
}
