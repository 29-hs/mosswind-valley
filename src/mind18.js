// One local inference at a time. Direct conversations take precedence over ambient turns.
let auto17=null,thinking17=false,nextThought17=0,request18=null
const local18='http://127.0.0.1:11434/api/'
const replyActions18=/\b(farm|wood|learn|fish|chat|walk)\b/gi
let interval18=30,localStatus18='尚未检测。点击检测只读取本机模型列表，不生成回答。'
const threadChoices18=[1,2,4,8].filter(n=>n<=(navigator.hardwareConcurrency||2))
let threads18=threadChoices18.filter(n=>n<=4).at(-1),retention18=120
function runtimePanel18(){
 if(net14)return ''
 return '<details id="runtime18"><summary>本机算力与内存</summary>'+
  '<label>CPU 推理线程 '+select17('threads18',threadChoices18.map(n=>[n,n+' 线程']),threads18)+'</label>'+
  '<label>回答后保留模型 '+select17('retention18',[[0,'立即释放'],[30,'30 秒'],[120,'2 分钟'],[300,'5 分钟']],retention18)+'</label>'+
  '<p>下次请求起生效，刷新后重置。线程少通常更省算力。立即释放会使下次对话重新加载模型。实际占用由本机 Ollama 决定。</p></details>'
}
function tokenStats18(data){
 const input=data.prompt_eval_count,output=data.eval_count
 if(!Number.isSafeInteger(input)||!Number.isSafeInteger(output)||input<0||output<0)return ''
 return ' · 输入 '+input+' / 输出 '+output+' 词元'+(input+output>=960?' · 接近上下文上限':'')
}
function showLocal18(message){
 localStatus18=message
 const line=$('localState18')
 if(line)line.textContent=message
}
function addPlan18(p,task,autonomous){
 const plans=p.plans18??=[]
 const previous=plans.find(v=>v.stage==='waiting')
 if(previous){previous.stage='changed';previous.end=S.time}
 plans.unshift({at:S.time,task,autonomous,stage:'waiting'})
 if(plans.length>5){
  const index=plans.findLastIndex(v=>v.stage!=='acting')
  plans.splice(index,1)
 }
 p.idea17=task
}
function decidePlan18(p,actual){
 const plan=p.plans18?.find(v=>v.stage==='waiting')
 if(!plan)return
 plan.actual=actual
 if(actual===plan.task)plan.stage='acting'
 else{plan.stage='other';plan.end=S.time}
}
function finishPlan18(p,actual,result){
 const plan=p.plans18?.find(v=>v.stage==='acting')
 if(!plan)return
 plan.end=S.time
 plan.actual=actual
 plan.result=safeText(result,64)
 plan.stage=plan.task===actual?'finished':'other'
}
function planText18(plan){
 const actual=verb[plan.actual]
 const stage=plan.stage==='waiting'?'等下一次白天决定':plan.stage==='changed'?'又有了新打算':
  plan.stage==='acting'?'正在行动':plan.stage==='other'?(['eat','rest'].includes(plan.actual)?'先去':'改去')+actual:
  plan.result||'已结束'
 return '第 '+day(plan.at)+' 天 · '+(plan.autonomous?'自主思考':'交谈后')+'想去'+verb[plan.task]+'。'+(plan.end!=null&&day(plan.end)!==day(plan.at)?'第 '+day(plan.end)+' 天，':'')+stage
}
function priorityPanel18(){
 const button=$('priority18')
 if(!button||net14)return
 const resident=S.people[value17('talkWho17')]
 const group=S.people.filter(p=>p.priority18)
 button.textContent=resident?.priority18?'★ 取消优先':'☆ 优先思考'
 button.disabled=!resident?.priority18&&group.length>=3
 button.setAttribute('aria-pressed',String(!!resident?.priority18))
 $('priorityNames18').textContent='优先名单 '+group.length+'/3'+(group.length?' · '+group.map(p=>names[p.id]).join('、'):'')
}
function togglePriority18(){
 if(net14||genesis||!$('talkWho17'))return
 const p=S.people[value17('talkWho17')]
 if(!p)return
 if(p.priority18)delete p.priority18
 else{
  if(S.people.filter(o=>o.priority18).length>=3)return
  p.priority18=true;S.priorityIndex18=p.id;S.regularNext18=false
 }
 priorityPanel18();save()
}
function planPanel18(){
 const box=$('plans18')
 if(!box)return
 const p=S.people[value17('talkWho17')],plans=p?.plans18||[]
 box.parentElement.hidden=!plans.length
 setHTML(box,plans.map(v=>'<li>'+esc14(planText18(v))+'</li>').join(''))
}
function recall18(){
 priorityPanel18();planPanel18()
 const box=$('recall18')
 if(!box)return
 const p=S.people[value17('talkWho17')]
 box.replaceChildren()
 for(const reply of p?.moments18||[]){
  const li=document.createElement('li');li.textContent=reply;box.append(li)
 }
 box.parentElement.hidden=!box.childElementCount
}
let installed18=[],choice18=''
function options18(){
 const picker=$('model18')
 if(!picker)return
 picker.hidden=!installed18.length||!!net14
 picker.replaceChildren(new Option('自动选择轻量模型',''))
 for(const model of installed18){
  picker.add(new Option(model.name+(model.size?' · '+Math.round(model.size/1e6)+' MB':''),model.name))
 }
 picker.value=choice18
}
async function localModel18(signal){
 const list=await fetch(local18+'tags',{signal,cache:'no-store'})
 if(!list.ok)throw Error('本机模型服务拒绝访问。请用本机启动器进入。')
 const {models}=await list.json()
 const installed=models.filter(m=>typeof m.name==='string'&&!/cloud/i.test(m.name)&&!m.remote_host&&!m.remote_model)
 if(signal.aborted)throw signal.reason
 installed18=installed
 options18()
 if(choice18){
  const chosen=installed.find(m=>m.name===choice18)
  if(!chosen)throw Error('上次选择的模型已不可用，请重新选择。')
  return chosen
 }
 const model=installed.find(m=>m.name==='qwen2.5:0.5b')||installed.filter(m=>m.size>0&&m.size<=1000000000).sort((a,b)=>a.size-b.size)[0]
 if(!model)throw Error('没有可用的轻量本机模型。可安装 qwen2.5:0.5b。')
 return model
}
function modelInfo18(model,threads=threads18){
 return model.name+(model.size?' · 文件 '+Math.round(model.size/1e6)+' MB':'')+' · 本机 CPU '+threads+' 线程 · 上下文 1024 词元'
}
function failure18(err){
 if(err.name==='TimeoutError')return '等待本机模型超时。'
 if(err.name==='TypeError')return '无法连接 Ollama。请检查本机服务，并通过本机启动器进入。'
 return err.message||'本机模型未生成有效回答。'
}
async function probe18(){
 const button=document.querySelector('[data-hub="probe"]')
 if(net14||!button)return
 button.disabled=true
 showLocal18('正在读取本机模型列表…')
 try{showLocal18('可用 · '+modelInfo18(await localModel18(AbortSignal.timeout(3500))))}
 catch(err){showLocal18(failure18(err))}
 finally{button.disabled=false}
}
function social18(p,q){
 const named=S.people.find(o=>o!==p&&names[o.id]&&q.includes(names[o.id]))
 const friends=S.people.filter(o=>o!==p&&p.friends[o.id]>0).sort((a,b)=>p.friends[b.id]-p.friends[a.id])
 const peer=named||lookup(p.partner)||friends[0]
 if(!peer)return null
 const name=safeText(names[peer.id],12),strength=p.friends[peer.id]||0
 const tie=peer.uid===p.partner?(p.married?'伴侣':'恋人'):strength>=80?'挚友':strength>=40?'朋友':strength?'熟人':'尚不熟悉'
 const memory=p.mem.find(m=>m.withId===peer.id&&m.msg.includes(name))
 const line=tie==='尚不熟悉'?'我跟'+name+'还不熟。':name+'是我的'+tie+'。'
 return {id:peer.id,name,tie,line,memory,named:!!named}
}
const topics18=[
 [/梦|托梦/,/梦见|梦里|梦中|托梦/],[/雨/,/雨/],[/雷击|雷电/,/雷/],[/地震/,/地震|地动/],
 [/约定|承诺|答应/,/约定|约好|答应/],[/争吵|吵架|和解/,/和解|握手言和|静一静/],
 [/种菜|蔬菜|农田/,/种菜|蔬菜|田地/],[/钓鱼|捕鱼/,/鱼/],[/伐木|木材/,/伐木|木材/]
]
const planTopics18=[
 [/种田|种菜|蔬菜|庄稼|农活/,'farm'],[/钓鱼|捕鱼|鱼获/,'fish'],[/木材|砍树|伐木/,'wood'],
 [/读书|学到|研究/,'learn'],[/聊天|谈心/,'chat'],[/散步|走走/,'walk'],[/建造|施工/,'build'],[/集市|交换/,'market']
]
function followup18(p,q){
 if(!/后来|上次|之后|结果|收获了|怎么样了|做完|做成|钓到了|还在忙/.test(q)||/明天|下次|接下来|打算怎么|神迹|梦|约定|下雨|雷击|地震/.test(q))return
 const task=planTopics18.find(([pattern])=>pattern.test(q))?.[1]
 if(!task&&!/后来呢|后来怎样|后来怎么样|后来做|上次.*打算|上次.*计划|结果呢|做完了[吗没]|做成了[吗没]|还在忙/.test(q))return
 const plan=p.plans18?.find(v=>!task||v.task===task)
 if(!plan)return
 const what=verb[plan.task],actual=verb[plan.actual]
 const line=plan.stage==='waiting'?'我还没动身，想去'+what+'。':
  plan.stage==='acting'?'我正忙着'+what+'，还没结束。':
  plan.stage==='changed'?'我原本想去'+what+'，后来又有了别的打算。':
  plan.stage==='other'?'我原本想去'+what+'，后来'+(['eat','rest'].includes(plan.actual)?'先去':'改去')+actual+'了。':
  '我去'+what+'了，'+(plan.result||'已经忙完了')+'。'
 return {msg:line,time:plan.end??plan.at}
}
function selected18(p,q){
 const relation=social18(p,q)
 const outcome=!relation?.named&&followup18(p,q)
 const promise=p.mem.find(m=>m.promised&&!m.kept&&S.time-m.time<1000)
 const match=topics18.find(([pattern])=>pattern.test(q))?.[1]
 const matches=m=>!m.msg.startsWith('与旅人交谈：')&&!m.msg.startsWith('我的打算：')&&match.test(m.msg)
 const topic=match&&p.mem.find(m=>matches(m)&&(!relation?.named||m.withId===relation.id&&m.msg.includes(relation.name)))
 const divine=!match&&/神|祈|显迹/.test(q)&&p.mem.find(m=>m.holy)
 const memories=outcome?[outcome]:[...new Set([topic,divine,relation?.memory,promise,...p.mem].filter(Boolean))].slice(0,3)
 return {relation,memories,topic:topic||divine,outcome}
}
function preview18(){
 const box=$('context18')
 if(!box||net14)return
 const p=S.people[value17('talkWho17')]
 if(!p)return
 const {relation,memories}=selected18(p,$('talk17').value)
 box.textContent=(relation?relation.name+' · '+relation.tie+'。':'')+memories.map(m=>'第 '+day(m.time)+' 天，'+safeText(m.msg,58)).join(' ')
}
document.addEventListener('input',e=>{if(e.target.id==='talk17')preview18()})
function prompt18(p,q){
 const {relation,memories}=selected18(p,q)
 const recent=memories.map(m=>safeText(m.msg,58))
 const bond=relation?.line||''
 const recollections=(p.moments18||[]).filter(x=>!recent.some(m=>m.includes(x.slice(0,18)))).slice(0,2)
 return '扮演村民'+safeText(names[p.id],12)+'，用第一人称和旅人说话。只挑一件有关的小事回答，不能把计划当成已完成的经历。不要照抄资料，不反问。reply用一句不超过25字的口语。task填下一步打算做的事。钓鱼fish，种地farm，散步walk，伐木wood，读书learn，聊天chat。\n背景：'+seasons[phase()]+'季，'+activity[p.task]+'。性格'+traits[p.trait]+'，心愿是'+wishes[p.wish]+'。体力'+round(p.energy)+'，饱腹'+round(p.hunger)+'。'+bond+'经历：'+recent.concat(recollections).join('；')
}
const replySchema18={
 type:'object',additionalProperties:false,required:['reply','task'],
 properties:{reply:{type:'string'},task:{type:'string',enum:['farm','wood','learn','fish','chat','walk']}}
}
function parseReply18(text,question=''){
 let reply,picked
 text=String(text||'').trim()
 if(text.startsWith('{')){
  const data=JSON.parse(text)
  if(typeof data.reply!=='string'||!replySchema18.properties.task.enum.includes(data.task))throw Error('本机模型返回的活动无效。')
  reply=data.reply; picked=data.task
 }else{
  // Legacy models sometimes return the action on a separate line.
  picked=text.match(replyActions18)?.at(-1)?.toLowerCase()
  reply=text.replace(replyActions18,'')
 }
 reply=safeText(reply,100)
 const sentence=reply.match(/^[^。！？]+[。！？]/u)
 if(sentence)reply=sentence[0]
 const clean=s=>s.replace(/[\p{P}\s]/gu,'')
 if(question&&clean(reply)===clean(question))throw Error('本机模型重复了提问，已改用规则回答。')
 if(!reply||reply.length>70)throw Error('本机回答不完整。')
 return {reply,picked}
}
function remember18(p,reply){
 const line=safeText(reply,46)
 if(!line)return
 p.moments18=[line,...(p.moments18||[]).filter(v=>v!==line)].slice(0,5)
}
function cancel18(){
 const current=request18
 if(!current)return
 current.controller.abort()
 request18=null
 showLocal18('本次请求已停止。')
 if(current.ans?.isConnected)current.ans.textContent='已停止回答。'
 if($('stop18'))$('stop18').hidden=true
}
async function ask17(ai,person=null){
 if(net14||genesis)return
 const p=person||S.people[value17('talkWho17')],world=S
 if(!p)return
 const q=person?'根据最近的记忆，今天你准备做什么？':$('talk17').value.trim()||'今天有什么心愿？'
 const ans=person?null:$('answer17')
 const outcome=!person&&selected18(p,q).outcome
 if(request18&&!(outcome&&!request18.ans)){
  if(person||ai&&request18.ans===ans&&request18.q===q&&request18.person===p)return
  cancel18()
 }
 if(outcome){
  ans.textContent=names[p.id]+' · '+outcome.msg+'　〔行动记录 · 回顾〕'
  return
 }
 const controller=new AbortController(),ticket={controller,ans,q,person:p,world,day:day()}
 request18=ticket
 let task=/农|种|田/.test(q)?'farm':/读|学/.test(q)?'learn':/树|木/.test(q)?'wood':/鱼/.test(q)?'fish':/聊/.test(q)?'chat':p.wish
 let reply='',source='规则'
 if(ans){ans.textContent='正在倾听…';$('stop18').hidden=!ai}
 try{
  if(ai)try{
   const signal=ms=>AbortSignal.any([controller.signal,AbortSignal.timeout(ms)])
   const model=await localModel18(signal(3500))
   if(controller.signal.aborted)return
   const threads=threads18
   showLocal18(modelInfo18(model,threads)+' · 正在思考…')
   const start=performance.now()
   const response=await fetch(local18+'generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:model.name,system:prompt18(p,q),prompt:safeText(q,80),format:replySchema18,stream:false,keep_alive:retention18?retention18+'s':0,options:{num_thread:threads,temperature:.35,num_predict:96,num_ctx:1024,num_gpu:0}}),signal:signal(75000)})
   if(!response.ok)throw Error()
   const data=await response.json()
   const result=parseReply18(data.response,q)
   reply=result.reply
   if(result.picked)task=result.picked
   source=model.name
   if(request18===ticket)showLocal18(modelInfo18(model,threads)+' · 上次用时 '+((performance.now()-start)/1000).toFixed(1)+' 秒'+tokenStats18(data))
  }catch(err){
   if(request18===ticket)showLocal18(failure18(err))
   source='规则回退'}
  if(request18!==ticket||S!==world||net14||!S.people.includes(p)||person&&auto17!==S)return
  if(person&&(summaryMode||document.hidden||ticket.day!==day()))return
  if(person&&!reply){disableAuto18();toast('没有收到本机模型的回应，已恢复规则决策。');return}
  if(!reply&&!person){
   const {relation:r,topic}=selected18(p,q)
   if(topic&&(!r?.named||topic.withId===r.id))reply='我记得，'+safeText(topic.msg,58)
   if(!reply&&r&&(r.named||/朋友|熟悉|伴侣|挚友/.test(q))){
    reply=r.line+(r.memory?'我还记得，'+safeText(r.memory.msg,58):'有空我想和对方聊一聊。')
    task=r.memory?.promised||'chat'
   }
  }
  reply||='我想'+wishes[p.wish]+'。等忙完手里的事，就去'+(verb[task]||'散步')+'吧。'
  addPlan18(p,task,!!person)
  memory(p,(person?'我的打算：':'与旅人交谈：')+reply)
  if(!person){remember18(p,reply);recall18();preview18()}
  if(ans)ans.textContent=names[p.id]+' · '+reply+'　〔'+source+'〕'
  save()
 }finally{
  if(request18===ticket){request18=null;if($('stop18'))$('stop18').hidden=true}
 }
}
function disableAuto18(){
 auto17=null
 const button=document.querySelector('[data-hub="autoAI"]')
 if(button)button.textContent='开启本机自主思考'
}
function cancelAmbient18(){
 if(request18&&!request18.ans)cancel18()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelAmbient18()})
function nextResident18(){
 const count=S.people.length
 const find=preferred=>{
  const cursor=preferred?S.priorityIndex18:S.turn18
  const start=Number.isSafeInteger(cursor)&&cursor>=0?cursor%count:0
  for(let offset=0;offset<count;offset++){
   const p=S.people[(start+offset)%count]
   if(!!p.priority18===preferred&&!p.idea17)return p
  }
 }
 const preferred=!S.regularNext18
 const p=find(preferred)||find(!preferred)
 if(!p)return
 if(p.priority18)S.priorityIndex18=(p.id+1)%count
 else S.turn18=(p.id+1)%count
 S.regularNext18=!!p.priority18
 return p
}
function think17(){
 if(!auto17||summaryMode||auto17!==S||net14||genesis||thinking17||request18||Date.now()<nextThought17||document.hidden||!S.people.length)return
 const p=nextResident18()
 if(!p)return
 thinking17=true;nextThought17=Date.now()+interval18*1000
 const world=S
 ask17(true,p).catch(()=>{if(world===S)disableAuto18()}).finally(()=>{thinking17=false})
}
document.addEventListener('change',e=>{
 if(e.target.id==='model18'){
  cancel18()
  choice18=e.target.value
  const chosen=installed18.find(m=>m.name===choice18)
  showLocal18(chosen?modelInfo18(chosen):'下次对话将自动选择轻量模型。')
 }
 if(e.target.id==='threads18'&&threadChoices18.includes(+e.target.value))threads18=+e.target.value
 if(e.target.id==='retention18'&&[0,30,120,300].includes(+e.target.value))retention18=+e.target.value
 if(e.target.id==='interval18'){
  const value=Number(e.target.value)
  if([30,60,120,300].includes(value)){
   if(nextThought17)nextThought17+=(value-interval18)*1000
   interval18=value
  }
 }
 if(e.target.id!=='talkWho17')return
 recall18();preview18()
 if(request18?.ans)cancel18()
 $('answer17').textContent=''
})
window.addEventListener('pagehide',cancel18)
