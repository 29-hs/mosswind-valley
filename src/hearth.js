let hearth12=null
function faces12(c,gen,job,owner,n=48){
 let look=(c.id+gen)%8,shirt=(job+owner)%8
 return `<span class="person12" style="--size:${n}px;--accent:${dynasties[owner][4]}">${pics['hearth'+look+'-'+shirt]??=icon(look,48,shirt)}</span>`
}
function unread12(w){return w.clans.inbox.filter(r=>!r.read).length}
function letters12(w){
 let a=w.clans
 return `<div class="letters12"><div class="between12"><h3>远方来信</h3><button data-house="allread">全部已读</button></div>
 <p>关注家族后，成家、战乱、神谕与信物的消息会送到这里。保留最近 60 封。</p>
 ${a.inbox.map(r=>`<button class="letter12" data-mail12="${r.no}"><small>${r.read?'':'● 未读　'}第 ${day(r.time)} 天　·　${province(r.id).name}　·　${label12(r.kind,r.line)}</small><b>${by12(province(r.id),r.gen)}　/　第 ${r.gen+1} 代</b>${r.line}</button>`).join('')||'<p>暂时没有新信。选中一个家庭，点「关注」，再推演一季。</p>'}</div>`
}
function directory12(){
 let w=S.continent,m=hearth12,query=m.query.trim(),list=[],mode=m.mode
 if(mode==='letters'){$('list12').innerHTML=letters12(w);return}
 if(mode==='tales'){$('list12').innerHTML=storyShelf12(w,query);return}
 if(mode==='home'){
  let a=Object.entries(S.album).reverse().filter(([,t])=>!query||[t.name,titles(t.town),jobs[t.role]].join('/').includes(query))
  a.sort(([u],[v])=>(+v<=8)-(+u<=8)||(+u<=8?u-v:0))
  $('list12').innerHTML='<p>最初的八个灵魂排在前面。点名字查看故乡家谱与子孙。</p>'+a.slice(0,90).map(([id,t])=>`<button class="item12" data-home12="${id}">${portrait(t,43)}<span><b>${t.name}　${id<=8?'✦':''}</b><small>${titles(t.town)} · ${t.died?'已故':jobs[t.role]||'成长中'}</small></span></button>`).join('')
  return
 }
 let score=c=>Number(tracked12(c))*200+Number(c.id===m.id)*100+Number(!!c.soul.family.token)*50+Number(c.capital)*5+Number(!!c.ruin)*8
 let rank=w.cities.filter(c=>mode!=='stars'||tracked12(c)).map(c=>{
  let gen=c.soul.gen,result=''
  if(query&&![c.name,countryName(c.owner),witnessName(c),guildJobs[c.soul.job],c.soul.fame].join('/').includes(query)){
   let a=c.soul.family.past.find(t=>by12(c,t.gen).includes(query))
   if(!a)return null
   gen=a.gen;result='旧页 · '
  }
  return {c,gen,result,priority:score(c)}
 }).filter(Boolean).sort((a,b)=>b.priority-a.priority)
 for(let {c,gen,result} of rank.slice(0,m.limit)){
  let s=c.soul,old=gen===s.gen?null:s.family.past.find(t=>t.gen===gen)
  list.push(`<button class="item12 ${c.id===m.id?'select12':''}" data-city12="${c.id}" data-page12="${gen}">${faces12(c,gen,old?.job??s.job,old?.owner??c.owner,44)}<span><b>${by12(c,gen)}　${tracked12(c)?'★':''}</b><small>${result}${c.name} · 第 ${gen+1} 代</small></span></button>`)
 }
 $('list12').innerHTML=(list.join('')||`<p>${mode==='stars'&&!query?'还没有关注的家族。点名字旁的「关注」，就能收到后人的家书。':'没有找到相符的家族。'}</p>`)+(rank.length>m.limit?`<button data-house="more">继续查看 · 还有 ${rank.length-m.limit} 家</button>`:'')
}
function layout12(){
 let d=$('family12'),w=S.continent,h=hearth12
 if(!d.open)d.showModal()
 d.innerHTML=`<header><div class="seal12">${stamp12(2,42)}<div><h2>万家灯火</h2><small>第 ${day()} 天　·　世界暂停</small></div></div>
 <div class="actions12"><button data-house="letters">家书 <b id="unread12">${unread12(w)||''}</b></button><button data-house="download"><span>保存长图</span> ↓</button><button data-house="close" aria-label="关闭家族档案"><span>返回</span> ×</button></div></header>
 <main><aside id="library12"><div class="shelf12"><button class="small12" data-house="reading">‹ 返回手记</button><div class="switch12"><button data-group12="all">七洲</button><button data-group12="stars">关注</button><button data-group12="tales">传说</button><button data-group12="home">故乡</button></div>
 <input type="search" id="search12" aria-label="搜索家族" placeholder="搜人名、城名、国家" maxlength="24"></div>
 <div id="list12"></div></aside>
 <article id="paper12"></article>
 <aside id="offer12"></aside></main>
 <footer><button data-house="directory" class="small12">选家庭</button><span class="steptext12">时光推演　<small>整个世界一起前进</small></span><div><button data-forward12="day">一天</button><button data-forward12="season">一季</button><button class="prime12" data-forward12="heir">至下一代 ›</button></div></footer>`
 $('search12').oninput=e=>{h.query=e.target.value;h.limit=45;directory12();$('list12').scrollTop=0}
 group12(h.mode,false);page12()
}
function group12(mode,reveal=true){
 let h=hearth12
 h.mode=mode;h.query='';h.limit=45;$('search12').value=''
 $('search12').hidden=mode==='letters'
 for(let btn of $('family12').querySelectorAll('[data-group12]'))btn.classList.toggle('select12',btn.dataset.group12===mode)
 $('family12').classList.toggle('libraryOpen12',reveal&&innerWidth<=1020)
 directory12();$('list12').scrollTop=0
}
function entry12(c,v){
 let [at,k,a,b,d,e]=v,w=S.continent
 let war=k===7?d:k===8?e:0
 let peer=k===11||k===22?a:k===15||k===16?b:-1
 return `<div class="episode12"><small>第 ${day(at)} 天　<b>${label12(k,a)}</b></small><div>${text12(c,v)}</div>
 ${war&&w.archive.rows.some(r=>r.id===war)?`<button data-warfamily="${war}">回看这场战役 ↗</button>`:''}
 ${peer>=0?`<button data-city12="${peer}">拜访${province(peer).name}的家庭 ›</button>`:''}</div>`
}
function bookTurn12(c,page){
 let student=page.child,job=guildJobs[page.job]
 let s=c.soul,f=s.family,generation=page.gen,mat=by12(c,generation)
 let childPage=generation<s.gen&&student
 let predecessor=f.past.some(p=>p.gen===generation-1)
 let old=generation!==s.gen
 return `<div class="familyLine12">
 ${page.parent?`<button ${predecessor?'data-page12="'+(generation-1)+'"':'disabled'}><small>上代</small>${page.parent}</button><i>›</i>`:''}
 <div class="pair12"><b>${mat}</b>${page.spouse?`<span> ♡ ${page.spouse}</span>`:''}</div>
 ${student?`<i>›</i><button ${childPage?'data-page12="'+(generation+1)+'"':'disabled'}><small>${childPage?'继任':'孩子'}</small>${student}</button>`:''}</div>
 <div class="numbers12"><span>手艺　<b>${job}</b></span><span>家产　<b>${fullNumber(page.wealth)} 金</b></span><span>信仰　<b>${page.faith}</b></span></div>
 ${!old&&f.school?`<p class="study12">${student} ${f.school.back?'已经从'+province(f.school.city).name+'学成归来':'正在'+province(f.school.city).name+'学做'+guildJobs[f.school.job]+(day()>f.school.until?'，归程受阻':'，预计第 '+f.school.until+' 天回家')}。</p>`:''}`
}
function offerPanel12(c){
 let w=S.continent,a=w.clans,s=c.soul,f=s.family,m=hearth12,p=m.page,d=S.divine,now=p.gen===s.gen
 let t=f.token,locked=a.cool>S.time||d.mana<6,old=!now
 let heir=t?keeps12[t.k]:null
 let card=old?`<p>你正在读第 ${p.gen+1} 代的记录。${p.token>=0?'这一代保管过'+keeps12[p.token][0]+'。':''}</p><button data-page12="${s.gen}" class="prime12">回到当代</button>`:t?`<div class="kept12">${stamp12(t.k,54)}<div><b>${heir[0]}</b><small>传了 ${s.gen-t.first+1} 代　·　使用 ${t.uses} 次</small></div></div><p>${heir[1]}${t.used===s.gen?'这一代已经做出了选择。':'家人会自己决定何时使用。'}</p>`:f.pending?`<div class="kept12">${stamp12(f.pending.k,48)}<div><b>${keeps12[f.pending.k][0]}</b><small>约 ${durationLeft(f.pending.at)} 后送达</small></div></div><p>推演一天，看看他们怎样收下这份礼物。</p>`:
 `<p>一家一件，代代相传。约半天送达。${a.cool>S.time?'还需 '+durationLeft(a.cool)+' 才能再赐。':d.mana<6?'神力不足。':'点选后确认赠予。'}</p>
 ${keeps12.map(([name,tip],k)=>`<button class="gift12 ${m.gift===k?'select12':''}" data-gift12="${k}" ${locked?'disabled':''}>${stamp12(k,38)}<span><b>${name}</b><small>${tip}</small></span></button>`).join('')}
 ${m.gift>=0?`<button class="prime12 full12" data-house="give">赠予${keeps12[m.gift][0]}　✦ 6</button>`:''}`
 let v=w.whispers.find(q=>q.id===c.id)
 return `<button class="quick12" data-house="totop">↑ 返回手记</button><div class="between12"><h3>传家信物</h3><b class="mana12">✦ ${d.mana} / ${d.limit}</b></div>
 ${card}
 ${now?`<div class="between12"><h3>给${witnessName(c)}托梦</h3></div>
 <small class="whisperHint12">${f.tales?.[0]?.voices.length<3?'家里正在传讲一个梦。新梦只由这一代回应。':'这个梦会传到第三代。后人会各自解读。'}</small>
 ${w.whisperCool>S.time?`<p>${v?'等待回应，约 '+durationLeft(v.at):'下次托梦还需 '+durationLeft(w.whisperCool)}。</p>`:
 whispers.map((line,k)=>`<button class="dream12" data-dream12="${k}" ${d.mana<4?'disabled':''}>${line}<b>✦ 4</b></button>`).join('')}`:''}
 <h3>走出家门</h3>
 <button class="item12" data-city12="${s.friend}">${witnessFace(province(s.friend))}<span><b>${witnessName(province(s.friend))}</b><small>${province(s.friend).name} · 当代笔友 · 情谊 ${s.bond}</small></span></button>
 <div class="actions12"><button data-house="locate">定位</button><button data-house="street">看街景</button><button data-house="nation">国家兴衰</button></div>
 <small class="hint12">七洲每城记录一户。点击城旁或街上的灯笼，可回到家族志。关注或获赠信物后，最多保留 12 代旧页，其他家庭保留 3 代。旧档从升级时续写。</small>`
}
function page12(reset=true){
 let h=hearth12,c=province(h.id),s=c.soul,f=s.family,w=S.continent,all=[photo12(c),...f.past],p=all.find(v=>v.gen===h.gen)||all[0]
 h.gen=p.gen;h.page=p;h.journey=detour12(c,p);h.path=null
 let name=by12(c,p.gen),cur=p.gen===s.gen
 let paper=$('paper12'),offer=$('offer12')
 let passage=`<div class="between12 title12"><div><small>${countryName(p.owner)}　/　${c.name}　·　第 ${p.gen+1} 代</small><h2>${name}<span>${guildTemper[p.trait]} · ${p.fame||guildJobs[p.job]}</span></h2></div>
 <button data-house="pin" class="${tracked12(c)?'select12':''}">${tracked12(c)?'★ 已关注':'☆ 关注家族'}</button></div>
 <div class="picture12"><canvas id="scene12" width="416" height="131" aria-label="家族庭院像素插画"></canvas>
 ${itinerary12(h.journey)}${journeyButton12(h.journey)}</div>
 <div class="saga12">${all.map(v=>`<button data-page12="${v.gen}" class="${v.gen===p.gen?'select12':''}">${v===all[0]?'当代':'第 '+(v.gen+1)+' 代'}<small>${by12(c,v.gen)}</small></button>`).join('')}</div>
 ${bookTurn12(c,p)}
 <button class="quick12" data-house="offer">${cur?'✦ 信物与托梦　↓':'返回当代与走访　↓'}</button>
 ${storyBook12(c,p)}
 <div class="between12"><h3>往事手记</h3><small>${p.end?'第 '+day(p.end)+' 天交棒':p.fame?'心愿已成':'想成为'+ambitions12[p.goal]}</small></div>
 <div class="episodes12">${p.log.slice().reverse().map(v=>entry12(c,v)).join('')||`<p>「我是${name}，住在${c.name}。我想成为一名${ambitions12[p.goal]}。」</p><p>日子刚开始。试着托一场梦，或推演一季，等这个家庭写下第一封信。</p>`}</div>`
 paper.innerHTML=passage;offer.innerHTML=offerPanel12(c)
 h.panels=[]
 for(let [n,details] of paper.querySelectorAll(".tale12").entries())details.ontoggle=()=>{if(details.open&&details.isConnected)readTale12(n,h.panels[n]?.index??0)}
 if(reset){paper.scrollTop=offer.scrollTop=0;$('family12').querySelector('main').scrollTop=0}
 let selected=paper.querySelector('.saga12 .select12')
 if(selected)selected.parentElement.scrollLeft=selected.offsetLeft-selected.parentElement.offsetLeft-100
 art12=scene12(c,p);vignette12(art12,$('scene12'),performance.now()/1000)
 $('unread12').textContent=unread12(w)||''
}
function open12(id){
 let w=S.continent,m=w.clans
 $('mapTip').hidden=true
 if(id<0)id=cityScene>=0?cityScene:m.last>=0?m.last:w.ages.trees[0]??0
 if(!province(id))id=0
 hearth12={id,mode:'all',query:'',gen:province(id).soul.gen,gift:-1,limit:45}
 m.last=id
 layout12()
}
function close12(){
 $('family12').close();art12=null;hearth12=null;last=performance.now();dirty=true;save()
}
function press12(d){
 if(d.album12!=null)return open12(+d.album12)
 let m=hearth12,a=d.house,w=S.continent,c=province(m.id),s=c.soul
 if(a==='close')return close12()
 if(a==='totop'){$('family12').querySelector('main').scrollTop=0;return}
 if(a==='offer')return $('offer12').scrollIntoView({block:'start'})
 if(a==='path')return showRoute12(!m.path)
 if(a==='reading'){$('family12').classList.remove('libraryOpen12');return}
 if(a==='directory')return group12('all')
 if(a==='letters')return group12('letters')
 if(a==='allread'){for(let v of w.clans.inbox)v.read=true;directory12();$('unread12').textContent='';return}
 if(d.group12)return group12(d.group12)
 if(a==='more'){m.limit+=45;directory12();return}
 if(d.home12){
  let uid=+d.home12;close12();setAtlas(false,S.album[uid].town);openBio(uid);return
 }
 if(d.warfamily){close12();theater10(+d.warfamily);return}
 if(a==='locate'){close12();if(!atlasMode)setAtlas(true);brush8=-1;focusEmpire=-1;navMode=terrainMode=false;visitCity(c.id);return}
 if(a==='street'||a==='nation'){
  let owner=m.page.owner;close12()
  if(a==='street'){if(!atlasMode)setAtlas(true);worldAction({enter:c.id},{});urbanX=550;urbanY=383;urbanZoom=1.47;dirty=true}
  else open11(owner)
  return
 }
 if(d.tell12!=null)return readTale12(+d.volume12,+d.tell12)
 if(d.taleimg!=null)return storyCard12(c,s.family.tales[+d.taleimg])
 if(d.forward12){
  let end=Math.max(S.time+1,handover12(c))
  let days=d.forward12==='day'?1:d.forward12==='season'?S.laws.length:Math.ceil((end-S.time)/1440)
  close12();startSkip(days)
  if(skipRun){
   skipRun.hearth=c.id
   if(d.forward12==='heir')skipRun.end=end
  }
  return
 }
 if(d.mail12){
  let r=w.clans.inbox.find(v=>v.no===+d.mail12)
  if(!r)return
  r.read=true;d={city12:r.id,page12:r.gen}
 }
 if(d.city12!=null||d.page12!=null){
  if(d.city12!=null){m.id=+d.city12;w.clans.last=m.id}
  m.gen=+(d.page12??province(m.id).soul.gen);m.gift=-1
  $('family12').classList.remove('libraryOpen12')
  directory12();page12()
  if(d.tale12!=null){let details=$('tale12-'+d.tale12);if(details){details.open=true;details.scrollIntoView({block:'start'})}}
  return
 }
 if(a==='pin'){sevenAction({treecity:m.id},{});directory12();page12(false);return}
 if(d.gift12!=null){m.gift=+d.gift12;$('offer12').innerHTML=offerPanel12(c);$('offer12').querySelector('[data-house="give"]')?.scrollIntoView({block:'nearest'});return}
 if(a==='give'){
  favor12(c,m.gift);m.gift=-1;save();directory12();page12(false);$('offer12').querySelector('.kept12')?.scrollIntoView({block:'nearest'});return
 }
 if(d.dream12!=null){
  let before=chosenCity;chosenCity=m.id;worldAction({whispercity:d.dream12},{});chosenCity=before
  $('offer12').innerHTML=offerPanel12(c);return
 }
 if(a==='download')export12(c,m.page)
}
function animate12(now){
 if(now<artNext12||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 artNext12=now+85
 if(hearth12?.path)paintTrip12(hearth12.path,now/1000)
 else vignette12(art12,$('scene12'),now/1000)
 for(let panel of hearth12?.panels||[])if(panel?.details.open)vignette12(panel.frame,panel.cn,now/1000)
}

function wrap12(ctx,str,width){
 let out=[],row='',words=Array.from(str)
 for(let [i,ch] of words.entries()){
  let more=words[i+1]||''
  if(row&&ctx.measureText(row+ch+(/[，。、：！？…」》）]/.test(more)?more:'')).width>width&&!/[，。、：！？…」》）]/.test(ch)){
   let cut=row.length
   if(words.length-i<6)cut=Math.max(4,cut-6)
   for(let j=cut-1;j>Math.max(4,cut-12);j--)if(/[。，！？]/.test(row[j])){cut=j+1;break}
   while(cut>1&&(/[「《（]/.test(row[cut-1])||/[，。、：！？…」》）]/.test(row[cut]||'')))cut--
   out.push(row.slice(0,cut));row=row.slice(cut)
  }
  row+=ch
 }
 out.push(row)
 return out
}
function export12(c,p){
 let w=S.continent,s=c.soul
 let cv=layer(1000,1),ctx=cv.getContext('2d'),rows=[],height=600
 ctx.font='24px Microsoft YaHei'
 let items=p.log.length?p.log:[[S.time,0,'这是'+c.name+'的'+by12(c,p.gen)+'留下的第一页。']]
 for(let v of items){
  let lines=wrap12(ctx,text12(c,v),765)
  rows.push({d:day(v[0]),k:label12(v[1],v[2]),lines,y:height})
  height+=Math.max(74,lines.length*38+24)
 }
 cv.height=height+84;ctx.fillStyle='#102c37';ctx.fillRect(0,0,1000,cv.height)
 let put=(str,x,y,size=24,color='#ffe7ae',bold=false)=>{
  ctx.fillStyle=color;ctx.font=(bold?'bold ':'')+size+'px Microsoft YaHei';ctx.fillText(str,x,y,908)
 }
 put(S.title+'   /   万家灯火',52,61,25,'#87d4c3')
 put(c.name+'  ·  第 '+(p.gen+1)+' 代   '+by12(c,p.gen),50,121,43,'#ffe8b7',true)
 ctx.imageSmoothingEnabled=false;ctx.drawImage($('scene12'),52,159,896,282)
 let labels=['故乡 '+c.name,guildTemper[p.trait]+'的'+guildJobs[p.job],p.spouse?'伴侣 '+p.spouse:'',p.child?'孩子 '+p.child:'',p.token>=0?'信物 '+keeps12[p.token][0]:'']
 put(labels.filter(Boolean).join('   ·   '),52,499,22)
 for(let r of rows){
  ctx.fillStyle='#385661';ctx.fillRect(52,r.y-46,896,1)
  put('第 '+r.d+' 天',52,r.y-6,20,'#85c9be')
  put(r.k,52,r.y+21,18,'#f4bb72')
  r.lines.forEach((l,i)=>put(l,180,r.y+i*38,24,'#fdf1d4'))
 }
 put('七洲家族志　·　'+countryName(p.owner)+'　/　存于第 '+day()+' 天',52,height+19,20,'#93bfb9')
 saveCard12(cv,c.name+'-'+by12(c,p.gen)+'-第'+(p.gen+1)+'代')
}
function saveCard12(cv,name){
 cv.toBlob(blob=>{
  if(!blob)return
  let uri=URL.createObjectURL(blob),a=document.createElement('a')
  a.download=name+'.png';a.href=uri;a.click();setTimeout(()=>URL.revokeObjectURL(uri),3000)
 })
}

