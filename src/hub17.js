let page17=0,resCity17=0,resId17=0,selected17=0
const tabs17=['居民','产业','议政','军备','星图','成就','模组','存档']
const button17=(act,title,disabled=false)=>'<button data-hub="'+act+'" '+(disabled?'disabled':'')+'>'+title+'</button>'
const select17=(id,arr,i=0)=>'<select id="'+id+'">'+options(arr,i)+'</select>'
const value17=id=>Number($(id).value)
function open17(page,keep=false){
 const dlg=$('hub17')
 const top=keep?$('paper17').scrollTop:0
 if(!dlg.open)dlg.showModal()
 page17=page
 const n=clientNation17(),on=!genesis&&S.created&&(!net14||net14.active)
 const w=S.continent
 if(!on)page17=7
 $('tabs17').innerHTML=tabs17.map((v,i)=>button17('page/'+i,v,!on&&i!==7)).join('')
 $('tabs17').children[page17].classList.add('at17')
 $('label17').textContent=n?countryName(n.id)+' · '+stages[n.culture]+' · '+fullNumber(n.gold)+' 金':on?'第 '+day()+' 天 · '+S.title:'苔风谷 · 档案'
 $('note17').textContent=''
 $('paper17').innerHTML=page17===7?storagePage17():page17===0?residents17(w):page17===4?galaxy17(w,n):page17===5?awards17(w):page17===6?mods17(w):!n?'<h2>先选择一个国家</h2><p>执政后可管理生产线、制定军备计划、发起公投。</p>'+button17('go','选择国家'):page17===1?industry17(n):page17===2?politics17(n):army17(n)
 $('paper17').scrollTop=top
}
function table17(cols,rows){
 return '<div class="wrap17"><table><thead><tr>'+cols.map(s=>'<th>'+s+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(s=>'<td>'+s+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
}
function person17(c,id){
 let seed=(Math.imul(c.id+1,1103515245)+Math.imul(id+1,2654435761)+S.origin)>>>0
 return {name:'陈苏叶林何周赵陆顾江柳白'[seed%12]+'晴禾欣予秋川风晓云青星桐雪夏庭初'[(seed>>>7)%16]+'安月远岚舟生霖明雅宁之言若文玉山'[(seed>>>14)%16],age:1+(seed>>>3)%78,job:jobs[(seed>>>18)%jobs.length],trait:traits[(seed>>>11)%traits.length]}
}
function residents17(w){
 const c=province(resCity17)||province(0),size=Math.max(0,Math.floor(ppl(c)))
 resId17=clamp(resId17,0,Math.max(0,size-1))
 const f=w.plus.pins.find(f=>f.city===c.id&&f.id===resId17),v=person17(c,resId17)
 return '<h2>七洲户籍</h2><p>每座城市按人口编号生成居民档案。关注后开始逐日记录心情和经历，最多同时关注 60 人。户籍档案与故乡逐人模拟分开。</p>'+
 select17('town17',w.cities.map(c=>[c.id,c.name+' · '+countryName(c.owner)]),c.id)+'<input type="number" min="1" max="'+size+'" id="person17" value="'+(resId17+1)+'">'+button17('read','查找')+button17('random','随机走访')+
 (size?'<section><h3>'+v.name+' · '+v.age+' 岁 · '+v.job+' · '+v.trait+'</h3><p>'+c.name+'　'+(resId17+1)+' / '+fullNumber(size)+'　'+(f?'心情 '+f.mood:'尚未关注')+'</p>'+button17('pin',f?'取消关注':'关注此人',!!net14)+(f?f.log.map(s=>'<p>'+esc14(s)+'</p>').join(''):'')+'</section>':'<p>此地尚无人定居。</p>')+
 w.plus.pins.map(r=>button17('visit/'+r.city+'/'+r.id,province(r.city).name+' · '+person17(province(r.city),r.id).name)).join('')+
 '<h2>故乡居民 · 本地对话</h2><p>可向本机 Ollama 请求回答。只提交所选人物的姓名、性格、愿望、最近三条记忆和你的话。无可用模型时使用本地规则。浏览器限制连接时，请改用本机启动器。建议会影响下一次白天行动，生存需求仍优先。</p>'+
 select17('talkWho17',S.people.map(p=>[p.id,names[p.id]+' · '+traits[p.trait]]))+
 '<input id="talk17" maxlength="80" placeholder="今天想做些什么？">'+button17('ask','本地模型对话',!!net14)+button17('rule','规则对话',!!net14)+'<p id="answer17"></p>'+button17('autoAI',auto17===S?'关闭自主思考':'开启本机自主思考',!!net14)+'<p>开启后，每个游戏日轮到一名故乡居民调用本机模型，决定下一项活动。现实时间至少间隔 30 秒。仅本次单机有效。</p>'
}
async function ask17(ai,person=null){
 let p=person||S.people[value17('talkWho17')],q=person?'根据最近的记忆，明天你准备做什么？':$('talk17').value.trim()||'今天有什么心愿？',ans=person?null:$('answer17'),world=S
 const prompt='你是山谷居民'+names[p.id]+'，性格'+traits[p.trait]+'，心愿'+wishes[p.wish]+'，记忆'+p.mem.slice(0,3).map(m=>m.msg).join('。')+'。访客问：'+q+'。用第一人称中文说一句具体的回答，最后另起一行选择下一项活动，只写 farm、wood、learn、fish、chat、walk 之一。'
 let task=/农|种|田/.test(q)?'farm':/读|学/.test(q)?'learn':/树|木/.test(q)?'wood':/鱼/.test(q)?'fish':/聊/.test(q)?'chat':p.wish
 let reply='',source='规则'
 if(ans)ans.textContent='正在倾听…'
 if(ai)try{
  const base='http://127.0.0.1:11434/api/'
  let models=(await (await fetch(base+'tags',{signal:AbortSignal.timeout(3500)})).json()).models
  let model=models.find(m=>m.name==='qwen2.5:0.5b')||models[0]
  if(!model)throw Error()
  let response=await fetch(base+'generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:model.name,prompt,stream:false,options:{num_predict:80,num_ctx:1024,num_gpu:0}}),signal:AbortSignal.timeout(75000)})
  let text=(await response.json()).response
  const chosen=text.match(/\b(farm|wood|learn|fish|chat|walk)\b/i)
  if(chosen)task=chosen[0].toLowerCase()
  reply=safeText(text.replace(/\b(farm|wood|learn|fish|chat|walk)\b/gi,''),120)
  source=model.name
 }catch(err){source='模型未连接，使用规则';console.warn(err.message)}
 if(S!==world||net14||!S.people.includes(p)||person&&auto17!==S)return
 if(person&&!reply){auto17=null;toast('没有收到本机模型的回应，已恢复规则决策。');return}
 reply||='我想'+wishes[p.wish]+'。等忙完手里的事，就去'+(verb[task]||'散步')+'吧。'
 p.idea17=task;memory(p,(person?'我的打算：':'与旅人交谈：')+reply)
 if(ans)ans.textContent=names[p.id]+' · '+reply+'　〔'+source+'〕';save()
}
function industry17(n){
 let d=n.dev,t=landsOf(n.id).map(c=>[c.id,c.name]),peers=peers13(n).filter(i=>!occupant14(i)&&nation(i).culture>=7&&canPass13(passage13(n.id,i)))
 return '<h2>进阶产业 · 日净收入 '+d.revenue+' 金</h2><p>各生产线每日自动消耗原料，结算本地需求并保留余货。投建每级需要 '+8+' 金日常开工费，单品最多 20 级。</p>'+
 table17(['产品','每级原料','日产','等级','存货','单价','扩建'],lines17.map(([name,k,cost,qty,inputs],i)=>[name,inputs.map(([j,v])=>lines17[j][0]+'×'+v).join('、')||'本地资源',qty,d.mills[i],d.stores[i],d.prices[i],button17('act/0/'+i,n.culture<k?stages[k]:cost+' 金',n.culture<k||n.gold<cost||d.mills[i]>=20)]))+
 '<h3>现货贸易 · 每笔 3 批</h3>'+(!peers.length?'<p>暂无可通商的自治工业国。</p>':select17('peer17',peers.map(i=>[i,countryName(i)]))+select17('good17',lines17.map((v,i)=>[i,v[0]]))+button17('trade/0','进口')+button17('trade/1','出口'))+
 '<h3>城际铁路</h3><p>连接两地后各增加 5 运力。两端分属不同国家时线路中断。</p>'+select17('from17',t,t[0]?.[0])+select17('to17',t,t[1]?.[0])+button17('rail','核价并建设',n.culture<7)+
 S.continent.plus.rails.filter(([a,b])=>province(a).owner===n.id).map(([a,b])=>'<p>'+province(a).name+' ━━━ '+province(b).name+'</p>').join('')
}
function politics17(n){
 let d=n.dev
 return '<h2>'+esc14(n.regime||dynasties[n.id][5])+'</h2><p>民心 '+n.stability+' · 政治力 '+n.cab.power+' · 预计赞成 '+votes17(n)+'%　'+(d.poll?'第 '+d.poll+' 天表决 '+constitutions17[d.proposal]:'上次赞成 '+d.turnout+'%')+'</p>'+
 '<p>蒸汽时代起消耗 15 政治力发起五日公投，民心、合法性、不满与智械权利影响投票。51% 通过。</p>'+
 constitutions17.map((v,i)=>button17('act/4/'+i,v+' · '+['知识 +1','稳定 +1','每城 +9 金'][i]+' · '+votes17(n,i)+'%',n.culture<7||!!d.poll||d.regime===i)).join('')+
 '<h3>智械人口 · '+d.force+'</h3><p>人工智能时代起，每消耗一批机器人增加 10 名智械。生产工具贡献较高收入，劳工获得保障，平等公民能参与科研与公投。</p>'+
 rights17.map((v,i)=>button17('act/5/'+i,(i===d.rights?'✓ ':'')+v,n.culture<12)).join('')
}
function army17(n){
 let d=n.dev
 return '<h2>国防署 · 预备兵 '+n.reserve+'</h2><p>军团按方针参与全国战斗。海军仅用于跨海战役，造舰需要港口。同时最多整备 4 支部队。</p>'+
 tactics17.map((v,i)=>button17('act/2/'+i,(i===d.formation?'✓ ':'')+v)).join('')+
 '<p>'+['防守战力提高','提高进攻，削弱防守','放大骑兵优势','增加舰队支援'][d.formation]+'</p>'+
 table17(['编制','现役','需兵','整备','招募'],units17.map(([name,k,cost,p],i)=>[name,d.units[i],p,(2+Math.floor(i/2))+' 天',button17('act/1/'+i,n.culture<k?stages[k]:cost+' 金',n.culture<k||n.gold<cost||n.reserve<p)]))+
 d.jobs.map(([i,t])=>'<p>'+units17[i][0]+' · 第 '+t+' 天入列</p>').join('')+
 '<h3>战略威慑</h3><p>建成基地后选择方针。裁军增加互信，戒备降低遭到进攻的概率，同时损失外交信任。</p>'+['常态','裁军','戒备'].map((v,i)=>button17('act/9/'+i,(d.stance===i?'✓ ':'')+v,!d.units[7])).join('')
}
function galaxy17(w,n){
 let stars=w.nine.stars,p=stars[selected17]
 const points=stars.map((s,i)=>{let t=i*2.39996,r=48+Math.sqrt(i)*26;return [round(320+1.58*r*Math.cos(t)),round(185+r*Math.sin(t))]})
 let links='',nodes=''
 for(let [i,s] of stars.entries()){
  let [x,y]=points[i],[a,b]=points[s.parent]||[320,185]
  links+='<path d="M'+a+' '+b+' L'+x+' '+y+'" stroke="'+(s.parent>=0?'#e4b359':'#76a6d3')+'" stroke-dasharray="4 4" opacity=".6"/>'
  nodes+='<g data-hub="node/'+i+'"><circle cx="'+x+'" cy="'+y+'" r="14" fill="hsl('+s.seed%360+' 58% 62%)" stroke="'+(i===selected17?'#ffdd7d':'#496582')+'" stroke-width="3"/><text x="'+x+'" y="'+(y+4)+'">'+(i+1)+'</text></g>'
 }
 let form='<h2>银河航图 · '+stars.length+' / 24</h2><p>虚线连接母星与衍生世界。点击编号切换星球，展开地表后可绘制地形。联机绘制由房主授权。</p>'+
 '<svg class="galaxy17" viewBox="0 0 640 370">'+links+'<circle cx="320" cy="185" r="17" fill="#ffc675"/><text x="320" y="189">母星</text>'+nodes+'</svg>'+
 stars.map((s,i)=>button17('node/'+i,(i+1)+' · '+esc14(s.name))).join('')+
 (!net14||net14.host?button17('star/-1','星球编辑器'):'')+
 (net14?.host?button17('share',w.plus.edit?'收回共同绘制权限':'允许执政玩家共同绘制'):'')
 if(!p)return form+'<p>可通过星际远征发现新星，也可以由造物主自由创建。</p>'
 form+='<h3>'+esc14(p.name)+' · '+(p.parent>=0?'源自 '+esc14(stars[p.parent].name):'主星系')+'</h3>'+button17('star/'+selected17,'查看地表')+
 table17(['文明','种族','人口','时代'],p.tribes.filter(t=>t.pop).map(t=>[esc14(t.name),race9[t.race],fullNumber(t.pop),stages[t.tech]]))
 if(!n)return form+'<p>选择执政国后可以签订协定。</p>'
 let ally=n.dev.allies.find(a=>a[0]===selected17)
 return form+'<h3>星际外交</h3><p>进入星际探索时代后，与有居民的星球缔约，每项 600 金，持续 28 天。每颗星同时只能维持一项协定。</p>'+
 (ally?'<p>'+treaties17[ally[1]]+'协定 · 第 '+ally[2]+' 天到期</p>':treaties17.map((r,i)=>button17('act/6/'+selected17+'/'+i,r+' · '+['收入 +96','知识 +3','兵源 +65'][i],n.culture<15)).join(''))+
 '<p>母国与目标星球均达到超维时代后，可以发起下一层创世。子宇宙也能继续衍生。</p>'+button17('act/7/'+selected17,'协助创造子宇宙 · 5000 金',n.culture<19||!p.tribes.some(t=>t.pop&&t.tech===19))
}
function awards17(w){
 const x=w.plus
 return '<h2>世界成就 · '+Object.keys(x.wins).length+' / 12</h2><p>记录当前世界中首次达成目标的国家，随世界一起保存。</p><div class="wins17">'+flags17.map((s,i)=>{
 let r=x.wins[i]
 return '<section><h3>'+(r?'◆ ':'◇ ')+s+'</h3><p>'+['由氏族立国','进入蒸汽时代','修建城际铁路','护航舰或战列舰服役','战斗机服役','完成人民公投','赋予智械公民权','首份星际协定','文明衰退后重返巅峰','创造独立世界','建立两级衍生世界','达到超维文明'][i]+'</p>'+(r?'第 '+r[0]+' 天 · '+countryName(r[1]):'尚未达成')+'</section>'
 }).join('')+'</div>'
}
const keys17=['income','food','science','works']
function modOK17(m){return m&&Object.keys(m).length===4&&keys17.every(k=>Number.isInteger(m[k])&&m[k]>=25&&m[k]<=400)}
function mods17(w){
 return '<h2>规则模组</h2><p>参数取 25 至 400，100 为原值。导入 JSON 只修改四项数值，不执行脚本。联机仅房主可更改。</p>'+
 keys17.map((k,i)=>'<label>'+['地方税收','农业收成','基础科研','进阶工厂产量'][i]+' % <input id="'+k+'17" type="number" min="25" max="400" value="'+w.plus.mod[k]+'"></label>').join('')+
 button17('apply','应用',!!net14&&!net14.host)+button17('default','恢复默认',!!net14&&!net14.host)+button17('export','导出 JSON')+'<label>导入规则 <input type="file" id="mod17" accept=".json"></label>'+button17('import','读取并应用',!!net14&&!net14.host)
}
function refresh17(msg){
 dirty=true
 if(net14?.host)publish14()
 if(!net14)save()
 if(desk13)renderDesk13()
 open17(page17,true);note17(msg)
}
async function run17(action){
 const [a,...s]=action.split('/'),[i,j]=s.map(Number)
 if(a==='open'||a==='page'){open17(i||0);return}
 if(a==='close'){$('hub17').close();return}
 if(a==='go'){$('hub17').close();openGov13();return}
 if(a==='server')return serverAction17(s[0])
 if(a==='store')return storeAction17(s[0])
 const w=S.continent,n=clientNation17()
 if(a==='autoAI'&&!net14){auto17=auto17===S?null:S;open17(0,true);note17(auto17?'已开启，下一日开始轮流思考。':'自主思考已关闭。');return}
 if(a==='ask'||a==='rule'){if(!net14)await ask17(a==='ask');return}
 if(a==='node'){selected17=i;open17(4,true);return}
 if(a==='star'){
  if(net14&&!net14.host&&i<0)return
  $('hub17').close();if(desk13)closeGov13();if($('room14').open)$('room14').close()
  starIndex9(i);return
 }
 if(a==='share'&&net14?.host){w.plus.edit=!w.plus.edit;refresh17('绘制权限已更新。');return}
 if(a==='visit'||a==='read'||a==='random'){
  resCity17=a==='visit'?i:value17('town17')
  resId17=a==='visit'?j:a==='random'?Math.floor(Math.random()*ppl(province(resCity17))):Math.floor(value17('person17')-1)||0
  open17(0,true);return
 }
 if(a==='pin'&&!net14){
  const p=w.plus.pins,index=p.findIndex(f=>f.city===resCity17&&f.id===resId17)
  if(index>=0)p.splice(index,1)
  else if(p.length<60)p.push({city:resCity17,id:resId17,owner:province(resCity17).owner,mood:60,log:['第 '+day()+' 天 · 开始关注']})
  else return note17('请先取消其他关注。')
  refresh17('已更新关注名单。');return
 }
 if(a==='export')return download17('苔风谷-规则.json',w.plus.mod)
 if(['apply','import','default'].includes(a)&&(!net14||net14.host)){
  const file=$('mod17').files[0]
  if(a==='import'&&(!file||file.size>4096))return note17('请选择 4 KB 以内的规则 JSON。')
  let m=a==='import'?JSON.parse(await file.text()):Object.fromEntries(keys17.map(k=>[k,a==='default'?100:value17(k+'17')]))
  if(!modOK17(m))return note17('规则格式不符，请按导出文件填写四个整数。')
  w.plus.mod=m;refresh17('规则已生效。');return
 }
 if(!n)return
 let args=s.map(Number)
 if(a==='rail'){
  let from=value17('from17'),to=value17('to17')
  if(from===to)return note17('请选择两座不同的城市。')
  if(!confirm('修建铁路将花费 '+railPrice17(province(from),province(to))+' 金，确认建设？'))return
  args=[3,from,to]
 }else if(a==='trade')args=[8,value17('peer17'),value17('good17'),i]
 else if(a!=='act')return
 if(net14)return order14('set',[settings13.length+2,...args])
 let [ok,msg]=act17(n,args)
 if(ok){achieve17(w);refresh17(msg)}else note17(msg)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-hub]')
 if(!b)return
 e.stopPropagation();e.preventDefault()
 if(b.disabled)return
 const act=b.dataset.hub
 if(act.startsWith('store/'))b.disabled=true
 run17(act).catch(err=>{note17('操作未完成 · '+err.message);console.error(err)}).finally(()=>{b.disabled=false})
},true)
$('hub17').onkeydown=e=>e.stopPropagation()
$('hub17').onclose=()=>{cloudCopy17=null;$('paper17').replaceChildren();last=performance.now()}
function check17(w,fail,valid){
 let x=w.plus
 if(!x)return
 const list=(a,max)=>Array.isArray(a)&&a.length<=max
 const nums=(a,k)=>list(a,k)&&a.length===k&&a.every(v=>valid(v,1000000000))
 if(!modOK17(x.mod)||!list(x.rails,640)||!x.rails.every(r=>nums(r,2)&&r.every(v=>valid(v,640)))||!list(x.pins,60)||!x.pins.every(p=>valid(p.city,640)&&valid(p.id,100000000)&&list(p.log,12))||!x.wins||!Object.values(x.wins).every(v=>nums(v,2)&&valid(v[1],64)))fail()
 for(const n of w.states){
  const d=n.dev
  if(!d||!nums(d.units,8)||!nums(d.mills,10)||!nums(d.stores,10)||!nums(d.prices,10)||!list(d.jobs,4)||!d.jobs.every(r=>nums(r,2)&&valid(r[0],8))||!list(d.allies,24)||!d.allies.every(r=>nums(r,3)&&valid(r[1],3))||!valid(d.rights,3)||!valid(d.formation,4)||!Number.isFinite(d.force+d.poll+d.born+d.stance+d.regime+d.revenue))fail()
 }
 for(const [i,p] of w.nine.stars.entries())if(p.parent!=null&&p.parent!==-1&&!valid(p.parent,i))fail()
}
let auto17=null,thinking17=false,nextThought17=0
function think17(){
 if(!auto17||auto17!==S||net14||genesis||thinking17||Date.now()<nextThought17||document.hidden)return
 thinking17=true;nextThought17=Date.now()+30000
 ask17(true,S.people[day()%S.people.length]).catch(()=>{auto17=null}).finally(()=>{thinking17=false})
}
