// The first dream starts an oral tradition. It can be contradicted or adapted
// by two successors, without consuming random numbers from the simulation.
const storyTitles12=[
 ['不熄的粥火','一粒麦子的春天','空碗的规矩'],
 ['渡过边关的信','家门口的和约','那封没有寄出的信'],
 ['风暴里的火把','灯下的避风处','城墙外的花']
]
const response12=['守诺','改写','质疑']
function firstDream12(c,k,code){
 let f=c.soul.family
 f.tales??=[]
 if(f.tales[0]?.voices.length<3)return
 let tale={k,voices:[]}
 f.tales.unshift(tale);f.tales.length=Math.min(3,f.tales.length)
 voice12(c,tale,code===1?0:code===2?1:2,text12(c,[S.time,10,k,code]))
}
function voice12(c,tale,act,msg){
 let s=c.soul
 tale.voices.push({time:S.time,gen:s.gen,trait:s.trait,job:s.job,owner:c.owner,act,msg})
}
function inheritDream12(c){
 let s=c.soul,f=s.family,t=f.tales?.[0]
 if(!t||t.voices.length>=3||t.voices.at(-1).gen!==s.gen-1)return
 let k=t.k,ancestor=by12(c,t.voices[0].gen)
 let need=k===0?c.supply<55:k===1?relationsFor(c.owner).some(e=>e.war):c.ruin||c.walls<4
 let thought=[12,-10,0,-12,-28,24][s.trait]+s.faith+(need?12:0)+(t.voices.at(-1).act===2?-10:0)
 let act=thought<30?2:thought>=68&&s.trait!==2?0:1
 let msg,third=t.voices.length===2,previous=t.voices.at(-1),elder=by12(c,previous.gen)
 if(k===0){
  if(act===0&&(s.wealth<8||c.supply>=99))act=1
  if(act===0){
   let grain=Math.min(12,100-c.supply)
   s.wealth-=8;c.supply+=grain
   msg=third?'街坊又闻到了粥香。我拿 8 金买了米，照着'+ancestor+'的法子分出 '+grain+' 份补给。':'我照着旧册子，在巷口架起了粥锅。家里出了 8 金，街坊得了 '+grain+' 份补给。'
  }else if(act===1){
   nation(c.owner).grain+=34
   msg=third?'我在粮仓的墙上刻下了家里的老话。开春借种，入秋还粮，今年多收了 34 袋。':'要是下一个冬天也挨饿呢？我把麦种留给农户，一起给粮仓攒了 34 袋粮。'
  }else msg=third?'我在旧册子里夹进了一张自家的账单。粮缸见底的时候，谁来给我们盛一碗？':'家里也有人饿过肚子。我把碗倒扣在桌上，这次要先顾自己人。'
 }else if(k===1){
  let e=relationsFor(c.owner).filter(r=>r.border||r.ocean).sort((a,b)=>a.trust-b.trust)[0]
  if(act===0&&(!e||e.trust>=98))act=1
  if(act===0){
   let other=countryName(e.a===c.owner?e.b:e.a)
   e.trust=Math.min(98,e.trust+8)
   msg=third?'我把这三代人的手迹一起寄往'+other+'。对面也送来一封家书，纸上还有孩子画的船。':'我真把信寄到了'+other+'。王廷的回信里，头一次提到了两边失散的家人。'
  }else if(act===1){
   let other=province(s.friend)
   s.bond=Math.min(100,s.bond+10);c.loyalty=Math.min(100,c.loyalty+2)
   msg=third?'我请'+other.name+'的老朋友来家里吃饭。席上说开了几桩旧怨，我想这也算一份和约。':'我没有惊动王廷。我请'+other.name+'的'+witnessName(other)+'做见证，劝两户闹翻的邻居坐下来喝了茶。'
  }else msg=third?'我一遍遍念着信上的话。到了邮驿，还是把信折好带回了家。':'我把信锁进了抽屉。失去亲人的街坊还没准备好说原谅。'
 }else{
  if(act===0){
   c.guard+=35
   msg=third?'旧城墙的砖上有'+ancestor+'的名字。今夜，我和 35 个守城人把火把插在了那里。':'每逢大风，家里就要有一人去城门举火。今晚我带了 35 人去换岗。'
  }else if(act===1){
   if(c.ruin>0)c.ruin--
   c.loyalty=Math.min(100,c.loyalty+4)
   msg=third?(previous.act===1?'我把'+elder+'留下的钥匙挂在了门外。以后再起风，谁都能自己进来。':'我在自家门前挂起一块木牌，写上「避风处」。城墙有尽头，屋檐也能挡雨。'):'我觉得那句话说的是护住人。我把旧屋的门打开，留给没地方躲雨的街坊。'
  }else msg=third?'城门外的空地开满了花。我把一朵压进旧册，写下「我有自己想守的东西」。':'砖石挡不住每一场祸事。我没去守城，在城外种了一畦花。'
 }
 if(act===2)s.faith=Math.max(0,s.faith-4)
 else if(act===0)s.faith=Math.min(100,s.faith+4)
 else s.merit+=1
 voice12(c,t,act,msg)
 trace12(c,26,ancestor,act,msg)
 if(t.voices.length===3){
  t.title=storyTitles12[k][act]
  let line=c.name+'人把'+ancestor+'的梦编成了《'+t.title+'》。'+witnessName(c)+['守住了祖辈的约定。','给老故事写下了另一种结局。','在故事末尾留下了疑问。'][act]
  trace12(c,27,line);record(line,'传说');worldLine('传说',line,c.id)
 }
}
function validateTales12(f,s,valid,state,fail){
 if(!f.tales)return
 if(!Array.isArray(f.tales)||f.tales.length>3)fail()
 for(let [i,t] of f.tales.entries()){
  if(!valid(t.k,3)||!Array.isArray(t.voices)||!t.voices.length||t.voices.length>3)fail()
  if(t.voices.length<3&&(i!==0||t.voices.at(-1).gen!==s.gen)||t.voices.length===3&&typeof t.title!=='string')fail()
  for(let [j,v] of t.voices.entries()){
   if(!Number.isFinite(v.time)||!Number.isInteger(v.gen)||v.gen!==t.voices[0].gen+j||v.gen>s.gen||!valid(v.trait,6)||!valid(v.job,8)||!state(v.owner)||!valid(v.act,3)||typeof v.msg!=='string')fail()
  }
 }
}

function storyName12(t){return t.title?'《'+t.title+'》':'「'+whispers[t.k]+'」'}
function storyShelf12(w,query){
 let rows=[]
 for(let c of w.cities){
  let f=c.soul.family
  if(!f.tales)continue
  for(let [i,t] of f.tales.entries()){
   if(query&&![c.name,countryName(c.owner),storyName12(t),whispers[t.k],...t.voices.map(v=>by12(c,v.gen))].join('/').includes(query))continue
   let speaker=t.voices[0]
   rows.push({time:t.voices.at(-1).time,html:`<button class="item12" data-city12="${c.id}" data-tale12="${i}">${faces12(c,speaker.gen,speaker.job,speaker.owner,40)}<span><b>${storyName12(t)}</b><small>${c.name} · ${t.title?'三代传说':'传了 '+t.voices.length+' 代'}</small></span></button>`})
  }
 }
 return rows.length?rows.sort((a,b)=>b.time-a.time).map(r=>r.html).join(''):'<p>'+(query?'没有发现对应的传说。':'先托一场梦，再去看两代后人如何解读。每户保留最近三个故事。')+'</p>'
}
function storyBook12(c,p){
 if(p.gen!==c.soul.gen)return ''
 let f=c.soul.family
 return (f.tales||[]).map((t,i)=>`<details id="tale12-${i}" class="tale12">
 <summary>${t.title?'三代传说':'家传旧梦 · '+t.voices.length+'/3'}　${storyName12(t)}</summary>
 <canvas class="legendScene12" width="416" height="131" aria-label="传说插画。点下方人物切换场景。"></canvas>
 ${t.voices.map((v,j)=>`<button data-tell12="${j}" data-volume12="${i}" class="voice12">${faces12(c,v.gen,v.job,v.owner,44)}<div><small>第 ${v.gen+1} 代　·　${by12(c,v.gen)}　·　${j?response12[v.act]:'入梦'}</small>${v.msg}</div></button>`).join('')}
 <div class="between12"><small>${t.title?'点人物看插画 · 已记入神之笔记':'继续推演，等后人写下回应。'}</small><button data-taleimg="${i}">保存故事长图 ↓</button></div></details>`).join('')
}
function storyCard12(c,t){
 let count=t.voices.length,width=960,h=230+count*505
 let canvas=layer(width,h),ctx=canvas.getContext('2d'),vignette=layer(416,131)
 ctx.imageSmoothingEnabled=false
 ctx.fillStyle='#0d2736';ctx.fillRect(0,0,width,h)
 ctx.strokeStyle='#b89861';ctx.lineWidth=2;ctx.strokeRect(19,19,width-38,h-38)
 function put(str,x,y,sz,color,bold=false,max=848){
  ctx.fillStyle=color;ctx.font=(bold?'bold ':'')+sz+'px Microsoft YaHei';ctx.fillText(str,x,y,max)
 }
 let name=t.title||'在'+c.name+'做过的梦'
 put(S.title+'　/　'+c.name+'　·　'+(t.title?'三代传说':'家传旧梦'),54,73,23,'#94d8c8')
 put(name,52,139,46,'#ffde98',true)
 for(let [i,v] of t.voices.entries()){
  let top=174+i*505
  let portrait=scene12(c,v,i,t.k)
  vignette12(portrait,vignette,1+i*3)
  ctx.fillStyle='#183843';ctx.fillRect(50,top,860,477)
  ctx.drawImage(vignette,50,top,860,271)
  put('第 '+(v.gen+1)+' 代　'+by12(c,v.gen),77,top+323,30,'#ffdc93',true)
  put(guildTemper[v.trait]+'的'+guildJobs[v.job]+'　/　第 '+day(v.time)+' 天',539,top+321,22,'#a0c8c4',false,350)
  ctx.font='25px Microsoft YaHei'
  wrap12(ctx,v.msg,802).forEach((part,j)=>put(part,77,top+380+j*38,25,'#fff3d9',false,808))
  ctx.fillStyle='#0e2836e6';ctx.fillRect(66,top+14,86,44)
  put(i?response12[v.act]:'入梦',85,top+45,23,'#ffe6a4',true)
 }
 put('苔风谷　·　万家灯火　　　　　　　　　　　　　　　　　　　　七洲家族志',52,h-44,21,'#81c3b7')
 saveCard12(canvas,c.name+'-'+name)
}

function readTale12(n,index){
 let c=province(hearth12.id),t=c.soul.family.tales[n]
 let details=$('tale12-'+n),cn=details.querySelector('canvas')
 let frame=scene12(c,t.voices[index],index,t.k)
 hearth12.panels[n]={frame,index,details,cn}
 for(let [j,btn] of details.querySelectorAll('.voice12').entries()){
  btn.setAttribute('aria-pressed',String(index===j))
 }
 vignette12(frame,cn,performance.now()/1000)
}

