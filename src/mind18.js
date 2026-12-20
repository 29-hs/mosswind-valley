// One local inference at a time. Direct conversations take precedence over ambient turns.
let auto17=null,thinking17=false,nextThought17=0,request18=null
const local18='http://127.0.0.1:11434/api/'
const replyActions18=/\b(farm|wood|learn|fish|chat|walk)\b/gi
let interval18=30,localStatus18='尚未检测。点击检测只读取本机模型列表，不生成回答。'
function showLocal18(message){
 localStatus18=message
 const line=$('localState18')
 if(line)line.textContent=message
}
function recall18(){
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
function modelInfo18(model){
 return model.name+(model.size?' · 文件 '+Math.round(model.size/1e6)+' MB':'')+' · 本机 CPU · 上下文 1024 词元'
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
function prompt18(p,q){
 const recent=p.mem.slice(0,3).map(m=>safeText(m.msg,58))
 const recollections=(p.moments18||[]).filter(x=>!recent.some(m=>m.includes(x.slice(0,18)))).slice(0,2)
 return '你是山谷居民'+safeText(names[p.id],12)+'，性格'+traits[p.trait]+'，心愿'+wishes[p.wish]+'。'+seasons[phase()]+'季，体力'+round(p.energy)+'，饱腹'+round(p.hunger)+'。记忆：'+recent.concat(recollections).join('。')+'。访客问：'+safeText(q,80)+'。用第一人称中文说一句具体的回答，最后另起一行选择下一项活动，只写 farm、wood、learn、fish、chat、walk 之一。'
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
 if(request18){
  if(person||ai&&request18.ans===ans&&request18.q===q&&request18.person===p)return
  cancel18()
 }
 const controller=new AbortController(),ticket={controller,ans,q,person:p}
 request18=ticket
 let task=/农|种|田/.test(q)?'farm':/读|学/.test(q)?'learn':/树|木/.test(q)?'wood':/鱼/.test(q)?'fish':/聊/.test(q)?'chat':p.wish
 let reply='',source='规则'
 if(ans){ans.textContent='正在倾听…';$('stop18').hidden=!ai}
 try{
  if(ai)try{
   const signal=ms=>AbortSignal.any([controller.signal,AbortSignal.timeout(ms)])
   const model=await localModel18(signal(3500))
   if(controller.signal.aborted)return
   showLocal18(modelInfo18(model)+' · 正在思考…')
   const start=performance.now()
   const response=await fetch(local18+'generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:model.name,prompt:prompt18(p,q),stream:false,keep_alive:'2m',options:{num_predict:80,num_ctx:1024,num_gpu:0}}),signal:signal(75000)})
   if(!response.ok)throw Error()
   const text=(await response.json()).response
   const picked=text.match(replyActions18)?.at(-1)
   reply=safeText(text.replace(replyActions18,''),120)
   if(!reply)throw Error()
   if(picked)task=picked.toLowerCase()
   source=model.name
   if(request18===ticket)showLocal18(modelInfo18(model)+' · 上次用时 '+((performance.now()-start)/1000).toFixed(1)+' 秒')
  }catch(err){
   if(request18===ticket)showLocal18(failure18(err))
   source='未收到模型回答，使用规则'}
  if(request18!==ticket||S!==world||net14||!S.people.includes(p)||person&&auto17!==S)return
  if(person&&!reply){auto17=null;toast('没有收到本机模型的回应，已恢复规则决策。');return}
  reply||='我想'+wishes[p.wish]+'。等忙完手里的事，就去'+(verb[task]||'散步')+'吧。'
  p.idea17=task;memory(p,(person?'我的打算：':'与旅人交谈：')+reply)
  if(!person){remember18(p,reply);recall18()}
  if(ans)ans.textContent=names[p.id]+' · '+reply+'　〔'+source+'〕'
  save()
 }finally{
  if(request18===ticket){request18=null;if($('stop18'))$('stop18').hidden=true}
 }
}
function think17(){
 if(!auto17||auto17!==S||net14||genesis||thinking17||request18||Date.now()<nextThought17||document.hidden||!S.people.length)return
 const i=(S.turn18||0)%S.people.length
 S.turn18=(i+1)%S.people.length
 thinking17=true;nextThought17=Date.now()+interval18*1000
 ask17(true,S.people[i]).catch(()=>{auto17=null}).finally(()=>{thinking17=false})
}
document.addEventListener('change',e=>{
 if(e.target.id==='model18'){
  cancel18()
  choice18=e.target.value
  const chosen=installed18.find(m=>m.name===choice18)
  showLocal18(chosen?modelInfo18(chosen):'下次对话将自动选择轻量模型。')
 }
 if(e.target.id==='interval18'){
  const value=Number(e.target.value)
  if([30,60,120,300].includes(value)){
   if(nextThought17)nextThought17+=(value-interval18)*1000
   interval18=value
  }
 }
 if(e.target.id!=='talkWho17')return
 recall18()
 if(request18?.ans)cancel18()
 $('answer17').textContent=''
})
window.addEventListener('pagehide',cancel18)
