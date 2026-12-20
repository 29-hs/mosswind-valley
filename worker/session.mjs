// Session metadata stays in the room. The game runs in the host browser.
// Frames are forwarded to authenticated guests. World data and chat are never written to server storage.
const validName=s=>typeof s==='string'&&/^[\p{L}\p{N}_·-]{1,12}$/u.test(s)
const safeText=s=>typeof s==='string'&&s.length<=200&&!/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(s)
const guestTTL=120000,hostTTL=600000
const maxPlayers=8,maxPeers=12
const allowedOps=new Set(['build','first','yescancel','private','method','aid','deal','stopDeal','set','loan','repay','answer','coalition','bill','hear','research','gift','treaty','ban','armistice','pressure','play','shut','respond'])
export function checkOrigin(origin,page){
 if(origin===page&&!!page||origin==='null')return true
 return /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d{1,5})?$/.test(origin||'')
}
export function validOperation(o){
 if(!o||typeof o!=='object'||!allowedOps.has(o.op)||!Array.isArray(o.args)||o.args.length>6)return false
 return o.args.every(v=>Number.isSafeInteger(v)&&v>=-1&&v<1000000000)
}
function send(s,obj){try{if(s?.readyState===1)s.send(typeof obj==='string'||obj instanceof ArrayBuffer?obj:JSON.stringify(obj))}catch{}}
function deny(s,message,code=4403){
 send(s,{type:'error',message,terminal:true})
 try{s.close(code,message)}catch{}
}
function notice(s,message){send(s,{type:'error',message})}
function unique(){return crypto.randomUUID().replaceAll('-','').slice(0,16)}
export class Session {
 constructor(io){
  this.io=io
  this.data=null
  this.lastRefresh=0
  this.nextAlarm=0
 }
 async attach(s){
  let now=Date.now()
  this.io.set(s,{since:now,id:'',conn:unique(),credit:36,updated:now})
  await this.alarmBy(now+20000)
 }
 async alarmBy(at){
  if(this.nextAlarm&&this.nextAlarm<=at)return
  this.nextAlarm=at
  await this.io.alarm(at)
 }
 get peers(){return this.data?.peers||[]}
 identity(s){
  let a=this.io.get(s)
  return a?.id?this.peers.find(p=>p.id===a.id&&p.conn===a.conn&&!p.off):null
 }
 socket(peer){
  return peer&&!peer.off&&this.io.sockets().find(s=>this.io.get(s)?.conn===peer.conn)
 }
 get leader(){return this.peers.find(p=>p.host)}
 broadcast(o,except=null){
  let msg=o instanceof ArrayBuffer?o:JSON.stringify(o)
  for(let s of this.io.sockets())if(s!==except&&this.identity(s))send(s,msg)
 }
 roster(message=''){
  if(!this.data)return
  let {title,locked,epoch}=this.data
  this.broadcast({type:'roster',title,locked,epoch,message,peers:this.peers.map(({id,name,host,country,ready,off})=>({id,name,host,country,ready,online:!off}))})
 }
 async commit(message=''){
  if(!this.data)return
  this.data.epoch++
  let epoch=this.data.epoch
  await this.io.save(this.data)
  if(this.data?.epoch===epoch)this.roster(message)
 }
 async start(s,m,a,now){
  if(m.type!=='hello'||m.v!==14)return deny(s,'联机版本不一致，请刷新游戏。')
  if(typeof m.pass!=='string'||!/^[A-HJ-NP-Z2-9]{10}$/.test(m.pass)||typeof m.token!=='string'||!/^[a-f0-9]{48}$/.test(m.token))return deny(s,'入场信息无效。')
  if(!validName(m.name))return deny(s,'昵称限 1 到 12 个汉字、字母或数字。')
  let create=m.mode==='create'
  if(create){
   if(this.io.creationKey&&m.key!==this.io.creationKey)return deny(s,'创建房间需要本机房主钥匙。',4401)
   if(this.data)return deny(s,'房间已存在，请重新创建。')
   this.data={pass:m.pass,title:validName(m.title)?m.title:'苔风谷',locked:false,peers:[],epoch:0,dead:[],born:now}
  }
  let room=this.data
  if(!room||room.pass!==m.pass)return deny(s,'邀请码不正确，或房间已关闭。',4404)
  let p=this.peers.find(p=>p.token===m.token)
  if(m.mode==='resume'&&!p)return deny(s,'原席位已释放，请凭邀请重新加入。',4404)
  if(p){
   let old=this.socket(p)
   if(old&&old!==s)deny(old,'你的席位已在其他窗口恢复。',4409)
   p.conn=a.conn;p.off=0;p.ready=false
  }else{
   if(!create&&room.locked)return deny(s,'房主已锁定房间。')
   if(!create&&this.leader?.off)return deny(s,'房主正在重连，稍后再试。',4410)
   if(this.peers.length>=maxPeers)return deny(s,'房间人数已满。')
   if(this.peers.some(q=>q.name===m.name))return deny(s,'昵称已有人使用，请换一个。')
   p={id:unique(),name:m.name,token:m.token,conn:a.conn,country:-1,host:create,ready:false,off:0}
   room.peers.push(p)
  }
  a.id=p.id
  this.io.set(s,a)
  send(s,{type:'welcome',id:p.id,host:p.host,title:room.title})
  await this.commit(p.name+(m.mode==='resume'?' 重新连接':' 加入房间'))
  if(!p.host)send(this.socket(this.leader),{type:'sync',to:p.id})
 }
 async handle(s,data){
  const now=Date.now(),a=this.io.get(s)
  if(!a)return deny(s,'请重新连接。')
  let cost=data instanceof ArrayBuffer?3:1
  a.credit=Math.min(36,a.credit+(now-a.updated)*.009)-cost;a.updated=now
  this.io.set(s,a)
  if(a.credit<0)return deny(s,'操作过快，请稍后重连。',4429)
  let p=this.identity(s)
  if(data instanceof ArrayBuffer){
   if(!p?.host)return deny(s,'仅房主可以发布世界状态。')
   if(data.byteLength<8||data.byteLength>5*1024*1024||new Uint8Array(data,0,1)[0]!==14)return notice(s,'世界数据超出限制。')
   this.data.rev=new DataView(data).getUint32(1)
   this.broadcast(data,s)
   return
  }
  if(typeof data!=='string'||data.length>1400)return deny(s,'消息过长。')
  let m
  try{m=JSON.parse(data)}catch{return deny(s,'无效的消息。')}
  if(!m||typeof m!=='object')return deny(s,'消息格式错误。')
  if(!p){
   if(a.id||now-a.since>20000)return deny(s,'连接已过期。')
   return this.start(s,m,a,now)
  }
  let room=this.data
  if(m.type==='standby'&&!p.host&&Number.isInteger(m.rev)&&m.rev>0&&m.rev<=this.data.rev){a.rev=m.rev;this.io.set(s,a);return}
  if(m.type==='bye')return this.drop(s,true)
  if(m.type==='chat'){
   if(!safeText(m.message)||!m.message.trim()||m.message.length>140)return notice(s,'聊天消息最长 140 字。')
   if(a.chat&&now-a.chat<370)return notice(s,'发言太快，稍后再试。')
   a.chat=now;this.io.set(s,a)
   return this.broadcast({type:'chat',sender:p.id,name:p.name,message:m.message.trim()})
  }
  if(m.type==='sync'){
   if(a.sync&&now-a.sync<2000)return
   a.sync=now;this.io.set(s,a)
   return send(this.socket(this.leader),{type:'sync',to:p.id})
  }
  if(this.leader?.off)return notice(s,'房主离线，世界已暂停。')
  if(m.type==='claim'){
   let n=m.country
   if(!Number.isInteger(n)||n< -1||n>63||room.dead.includes(n))return notice(s,'这个国家目前无法执政。')
   if(n===p.country){this.roster();return}
   if(n>=0&&this.peers.some(v=>v.country===n))return notice(s,'这个国家已有执政者。')
   if(n>=0&&p.country<0&&this.peers.filter(v=>v.country>=0).length>=maxPlayers)return notice(s,'八个执政席位已满，可以先旁观。')
   p.country=n;p.ready=false
   return this.commit(p.name+(n<0?' 转为旁观':' 选定了执政国'))
  }
  if(m.type==='ready'&&p.country>=0&&typeof m.ready==='boolean'){
   p.ready=m.ready
   return this.commit()
  }
  if(m.type==='order'){
   if(p.country<0||m.country!==p.country)return notice(s,'请先选择自己的执政国。')
   if(!validOperation(m)||!Number.isInteger(m.seq)||m.seq<1||m.seq>2147483646)return notice(s,'指令无效。')
   if((a.seq||0)>=m.seq)return
   a.seq=m.seq;this.io.set(s,a)
   send(this.socket(this.leader),{type:'order',id:p.id,country:p.country,op:m.op,args:m.args,seq:m.seq})
   return
  }
  if(!p.host)return notice(s,'这项操作仅房主可用。')
  switch(m.type){
   case 'reply':
    if(!safeText(m.message))return
    return send(this.socket(this.peers.find(v=>v.id===m.to)),{type:'reply',message:m.message,ok:!!m.ok,seq:m.seq})
   case 'turn':
    if(!Array.isArray(m.dead)||m.dead.length>64||m.dead.some(n=>!Number.isInteger(n)||n<0||n>63))return
    room.dead=m.dead
    for(let v of this.peers){
     if(m.advance)v.ready=false
     if(m.dead.includes(v.country))v.country=-1
    }
    return this.commit()
   case 'kick':{
    let v=this.peers.find(q=>q.id===m.id)
    if(!v||v.host)return
    let other=this.socket(v)
    room.peers=room.peers.filter(q=>q!==v)
    if(other)deny(other,'房主已将你移出房间。',4409)
    return this.commit(v.name+' 离开了房间')
   }
   case 'lock':
    room.locked=!!m.locked
    return this.commit(room.locked?'已停止接收新成员':'房间已开放邀请')
   case 'close':return this.finish()
  }
 }
 async drop(s,quit=false){
  let p=this.identity(s)
  if(!p)return
  if(p.host&&quit)return this.finish()
  if(quit){
   this.data.peers=this.peers.filter(q=>q!==p)
   try{s.close(1000,'bye')}catch{}
  }else{
   p.off=Date.now();p.ready=false
   if(p.host){
    const revision=v=>this.io.get(this.socket(v))?.rev||0
    const next=this.peers.filter(v=>!v.off&&this.socket(v)&&revision(v)).sort((a,b)=>revision(b)-revision(a))[0]
    if(next){
     const rev=Math.max(this.data.rev||0,revision(next))
     p.host=false;next.host=true
     this.broadcast({type:'promote',id:next.id,rev})
     await this.alarmBy(p.off+guestTTL)
     return this.commit(next.name+' 已接任房主，请核对最新回合。')
    }
   }
   await this.alarmBy(p.off+(p.host?hostTTL:guestTTL))
  }
  await this.commit(p.name+(quit?' 退出房间':p.host?' 断线，世界暂停，保留房间十分钟':' 断线，席位保留两分钟'))
 }
 async finish(){
  this.broadcast({type:'closed',message:'房间已结束，已返回你的单机世界。'})
  this.data=null
  for(let s of this.io.sockets())try{s.close(1000,'closed')}catch{}
  await this.io.save(null)
 }
 async tidy(){
  this.nextAlarm=0
  let now=Date.now(),next=Infinity
  for(let s of this.io.sockets()){
   let a=this.io.get(s)
   if(!a||a.id)continue
   if(a.since+20000<=now)deny(s,'认证超时。')
   else next=Math.min(next,a.since+20000)
  }
  if(this.data){
   let change=false
   for(let p of this.peers){
    if(!p.off&&!this.socket(p)){p.off=now;change=true}
    if(!p.off)continue
    let end=p.off+(p.host?hostTTL:guestTTL)
    if(now>=end){
     if(p.host)return this.finish()
     this.data.peers=this.peers.filter(q=>q!==p);change=true
    }else next=Math.min(next,end)
   }
   if(change)await this.commit('离线席位已更新')
  }
  if(Number.isFinite(next))await this.alarmBy(next)
 }
}
