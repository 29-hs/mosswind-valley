// One local inference at a time. Direct conversations take precedence over ambient turns.
let auto17=null,thinking17=false,nextThought17=0,request18=null
const local18='http://127.0.0.1:11434/api/'
const replyActions18=/\b(farm|wood|learn|fish|chat|walk)\b/gi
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
   const list=await fetch(local18+'tags',{signal:signal(3500)})
   if(!list.ok)throw Error()
   const {models}=await list.json()
   const model=models.find(m=>m.name==='qwen2.5:0.5b')||models.find(m=>!m.name.includes('cloud')&&!m.remote_host)
   if(!model||controller.signal.aborted)throw Error()
   const response=await fetch(local18+'generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:model.name,prompt:prompt18(p,q),stream:false,keep_alive:'2m',options:{num_predict:80,num_ctx:1024,num_gpu:0}}),signal:signal(75000)})
   if(!response.ok)throw Error()
   const text=(await response.json()).response
   const picked=text.match(replyActions18)?.at(-1)
   reply=safeText(text.replace(replyActions18,''),120)
   if(!reply)throw Error()
   if(picked)task=picked.toLowerCase()
   source=model.name
  }catch{source='未收到模型回答，使用规则'}
  if(request18!==ticket||S!==world||net14||!S.people.includes(p)||person&&auto17!==S)return
  if(person&&!reply){auto17=null;toast('没有收到本机模型的回应，已恢复规则决策。');return}
  reply||='我想'+wishes[p.wish]+'。等忙完手里的事，就去'+(verb[task]||'散步')+'吧。'
  p.idea17=task;memory(p,(person?'我的打算：':'与旅人交谈：')+reply)
  if(!person)remember18(p,reply)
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
 thinking17=true;nextThought17=Date.now()+30000
 ask17(true,S.people[i]).catch(()=>{auto17=null}).finally(()=>{thinking17=false})
}
document.addEventListener('change',e=>{
 if(e.target.id!=='talkWho17')return
 if(request18?.ans)cancel18()
 $('answer17').textContent=''
})
window.addEventListener('pagehide',cancel18)
