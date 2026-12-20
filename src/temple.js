const godPages={powers:'显迹',laws:'法则',faith:'神格',notes:'笔记'}
let slot=1,creating=1,ritual=null,chosen='',target=0,draft=null,audioCtx,melody
function safeText(s,n=48){return String(s).replace(/[<>&"'\x00-\x1f]/g,'').trim().slice(0,n)}
function options(list,v){return list.map(([k,s])=>`<option value="${k}" ${k==v?'selected':''}>${s}</option>`).join('')}
function storageKey(i){return 'mosswind-v13-slot'+i}
function parseSlot18(raw){
 if(raw==null)return null
 const data=JSON.parse(raw)
 checkWorld(data)
 return data
}
function slotLabel(i){
 try{const s=parseSlot18(readSlot(i));return s?`${safeText(s.title||'苔风谷',10)} · 第 ${day(s.time)} 天`:'空白世界'}catch{return '无法读取'}
}
function beginWorld(i){
 if(i!==slot||!localBase18.has(i))captureSlot18(i)
 creating=i;genesis=true;ritual={era:0,tone:0,title:'苔风谷',seed:Math.floor(Math.random()*90000000)+10000000,souls:talents.slice(0,8).map((wish,trait)=>({wish,trait}))}
 showRitual(false)
 if(!$('birth').open)$('birth').showModal()
}
function paintSky(){
 let c=$('sky');if(!c)return
 let old=g;g=c.getContext('2d');seed=165
 for(let y=0;y<66;y++)rect(0,y,280,1,'rgb('+round(49+y*1.4)+','+round(40+y*.7)+','+round(80+y*1.1)+')')
 for(let j=0;j<80;j++){
  let x=ri(276),y=ri(51)
  if(x>69&&x<206&&y>12)continue
  dot(x,y,'#ffe0a8');if(j%8===0){rect(x-1,y,3,1,cream);rect(x,y-2,1,5,cream)}
 }
 iconArt('star',138,11)
 for(let j=0;j<3;j++)for(let x=0;x<276;x++){
  let y=round(54+6*j+(7+4*j)*sin(x/34-2.4)-7*cos(x/14+j)+2*sin(.45*x))
  rect(x,y,1,70-y,['#685682','#423b68','#2c294e'][j])
 }
 for(let x=0;x<275;x+=4+ri(6)){
  let h=ri(16)+9
  if(x>53&&x<223)h=ri(6)+4
  for(let y=0;y<h;y++){let w=Math.floor(y*.23);rect(x-w,66-h+y,w*2+1,1,'#292842')}
 }
 g=old
}
function showRitual(edit){
 let r=ritual
 $('birth').innerHTML=`<div class="sky"><canvas width="276" height="66" id="sky"></canvas><h2>${edit?'初生的灵魂':'苔风谷 · 万象新生'}</h2><span>${edit?'故乡的八位居民　·　赋予心愿':'七洲与群岛　·　64 国　·　640 城'}</span></div><div class="scroll">`+
 (edit?`<div class="split"><b>八位居民的性格与心愿</b><button data-ritual="shuffle">↻ 重新抽取</button></div>
 <div class="souls">${r.souls.map((p,i)=>`<div>${pic(i,42)}<b>${firstNames[i]}</b><select aria-label="${firstNames[i]}性格" data-trait="${i}">${options(traits.map((t,j)=>[j,t]),p.trait)}</select><select aria-label="${firstNames[i]}心愿" data-wish="${i}">${options(Object.keys(ideas).map(k=>[k,wishes[k]]),p.wish)}</select></div>`).join('')}</div>
 <button data-ritual="finish" class="action ink">唤醒他们　✦　降下第一场雨</button>
 <div class="split"><button data-ritual="back">上一步</button><button data-ritual="dry">静静降临</button></div>
 <p>第一场雨消耗 3 点神力。你也可以等居民先开口。</p>`:
 `<div class="fields"><div><label for="worldTitle">世界之名</label><input id="worldTitle" maxlength="10" value="${r.title}"></div><div><label for="worldSeed">地貌与命运种子</label><input id="worldSeed" inputmode="numeric" maxlength="10" value="${r.seed}"></div></div>
 ${eraPicker15("era15",r.era)}<label>世界底色</label><div class="tones">${tones.map((n,i)=>`<button data-tone="${i}" class="${r.tone===i?'picked':''}">${pic(['wheat','log','heart','bolt','moon'][i],32)}${n}</button>`).join('')}</div>
 <label><input type="checkbox" id="rivals9" ${r.rivals?"checked":""}> 允许其他神明降临七洲</label><label><input type="checkbox" id="create9" ${r.stars?"checked":""}> 创世后直接进入自由星球编辑器</label>
 <p id="toneDesc">${toneText[r.tone]}</p>
 <button data-ritual="next" class="action ink">下一步　·　塑造八位居民　→</button>
 <button data-net="open" class="action">联机大厅 · 创建 / 加入</button><div class="split"><button data-ritual="import">导入存档</button>${S.created?'<button data-ritual="cancel">返回原世界</button>':'<button data-ritual="quick">直接进入世界</button>'}</div><button data-hub="open/7">云存档与续玩</button><button data-manual="open">游戏说明 · README</button>`)+'</div>'
 bindEra15('era15');paintSky()
}
function ritualClick(d){
 let r=ritual,a=d.ritual
 if(d.tone!=null){
  r.tone=+d.tone;document.querySelectorAll('[data-tone]').forEach(b=>b.classList.toggle('picked',+b.dataset.tone===r.tone));$('toneDesc').textContent=toneText[r.tone];return
 }
 if(!a)return
 if(a==='import'){importGame();return}
 if(a==='cancel'){endRitual();return}
 if(a==='next'||a==='quick'){
  r.tribal=$("era15Tribe").checked;r.rivals=$("rivals9").checked;r.stars=$("create9").checked
  r.title=safeText($('worldTitle').value,10)||'苔风谷'
  r.seed=(Number($('worldSeed').value)>>>0)||r.seed
  if(a==='next')return showRitual(true)
 }
 if(a==='back')return showRitual(false)
 if(a==='shuffle'){
  r.souls.forEach(p=>{p.trait=Math.floor(Math.random()*traits.length);p.wish=Object.keys(ideas)[Math.floor(Math.random()*6)]})
  return showRitual(true)
 }
 names.splice(0,names.length,...firstNames);newWorld()
 S.rivals9=r.rivals;S.title=r.title;S.seed=r.seed;S.tone=r.tone;S.created=true;awaken();beginEra15(r.era);if(r.tribal&&r.era===0)tribal17(S.continent)
 for(let [i,p] of S.people.slice(0,8).entries()){
  Object.assign(p,r.souls[i]);life(p).trait=p.trait;for(let m of life(p).events)m.msg=m.msg.replace('苔风谷',r.title);for(let m of p.mem)m.msg=m.msg.replace('苔风谷',r.title)
 }
 S.log.at(-1).msg='八位居民在'+r.title+'安下了家。'
 S.divine.history.push({time:S.time,msg:'你在'+stages[r.era]+'将八个灵魂放进'+r.title+'，赋予世界「'+tones[r.tone]+'」的底色。',tag:'创世',id:-1})
 slot=creating
 if(a==='finish')cast('rain')
 endRitual();setAtlas(true);resetCamera();music();save();$('labels').replaceChildren();openPanel('')
 if(r.stars)starIndex9(-1)
 toast(a==='finish'?'故乡迎来第一场雨。点击任意大洲，走近这里的王国。':'点击大洲或帆船，滚轮缩放，拖动地图探索七洲。')
}
function endRitual(){
 $('birth').close();genesis=false;last=performance.now();accum=0;dirty=true
}
function slotUI(){
 let out='<p>每个世界独立保存。切换后，离开的山谷按自己的设置继续演化。</p>'
 for(const i of slots18){
  let label=slotLabel(i)
  out+=`<button class="action ${i===slot?'primary':''}" data-slot="${i}" ${i===slot?'disabled':''}>${i}　${label}　${i===slot?'当前':label==='空白世界'?'创世':'进入'}</button>`
 }
 return out+`<h3>世界种子</h3><div class="notice" style="user-select:text">${S.origin} · ${tones[S.tone]||'原初'}</div><p>相同种子、初始灵魂与底色决定起点。选择和时机会改变之后的故事。</p>`+action('export','导出完整存档')+action('import','替换当前槽 · 导入存档')
}
function switchSlot(i){
 if(!slots18.includes(i)||net14)return
 if(i===slot)return
 if(conflicts18.has(i))return toast('此槽位已在别处更新，请导出本页进度后刷新。')
 if(conflicts18.has(slot)&&!confirm('此页进度尚未保存。确定放弃本页进度并切换世界？'))return
 const previous=S,oldSlot=slot
 try{
  captureSlot18(i)
  const data=parseSlot18(readSlot(i))
  save()
  if(!data)return beginWorld(i)
  slot=i;S=data;S.created=true;awaken();catchUp()
 }catch{
  if(S!==previous){S=previous;slot=oldSlot;awaken()}
  return toast('该世界无法读取，已保留原存档。')
 }
 setAtlas(true);accum=0;resetCamera();$('labels').replaceChildren();openPanel('');save()
}
function dashboard(){
 let d=S.divine
 setHTML($('divinity'),pic('star',28)+'神力 <b>'+d.mana+'</b> / '+d.limit)
 setHTML($('journal'),pic('book',23)+(d.question?'待回应':'神之笔记')+(d.unread?'<em>'+Math.min(99,d.unread)+'</em>':''))
 $('divinity').classList.toggle('on',view==='powers')
 $('journal').classList.toggle('on',view==='notes')
 $('brand').querySelector('h1').textContent=S.title
 document.title=S.title+' · 山谷诸邦'
}
function godNav(){
 $('drawer').classList.toggle('divine',!!godPages[view])
 $('tabs').hidden=!godPages[view]
 $('tabs').innerHTML=Object.keys(godPages).map(k=>`<button class="${view===k?'current':''}" data-tab="${k}">${godPages[k]}</button>`).join('')
}
function godContent(){
 let d=S.divine
 if(view==='slots')return slotUI()
 if(view==='notes'){
  let rows=[...d.history,...S.records.map(e=>({...e,tag:'文明'}))].sort((a,b)=>b.time-a.time)
  let q=d.question,e=q&&petitions[q.key]
  return (q?'<div class="notice"><b>'+e[0]+' · '+(q.answer===null?'祈愿':'商议中')+'</b><br>'+e[1].replace('星野',names[q.who])+(q.answer===null?'<div class="split">'+e[2].map((s,i)=>'<button class="action ink" data-answer="'+i+'" '+(d.mana<2?'disabled':'')+'>'+s+' ✦ 2</button>').join('')+'</div><small>今晚 22 时前若没有回应，居民会自行决定。</small>':'')+'</div>':'')+(d.returned?`<div class="score"><strong>归来时 · 第 ${day(d.returned.time)} 天</strong><br>${d.returned.msg}</div>`:'')+
   `<div class="filters">${[['all','编年史'],['sign','神迹'],['echo','回声'],['dreams','梦迹'],['people','人间']].map(([k,v])=>`<button data-filter="${k}" class="${archiveFilter===k?'on':''}">${v}</button>`).join('')}</div>`+
   action('report','导出本年故事长图')+
   (archiveFilter==='dreams'?dreams18(d):rows.filter(e=>archiveFilter==='all'||({sign:['创世','神迹','神约'],echo:['信仰','祈祷','回声','传说'],people:['世代','往来','文明','祈愿','姻缘','议事','邦交','战事']}[archiveFilter]||[]).includes(e.tag)).slice(0,150).map(e=>`<div class="story"><small><b>${e.tag}</b>第 ${day(e.time)} 天　${clockText(e.time)}</small><br>${e.msg}</div>`).join('')||'<p>这页还空着，等山谷写下第一笔。</p>')
 }
 if(view==='faith')return `<div class="score"><small>居民眼中的你</small><br><strong style="font-size:20px">${d.name||'尚无神名'}</strong>　${d.mood}<br>${d.temple?'河边的小神庙已落成。':'居民还在篝火边祈祷。'}</div>
 <p>每天清晨恢复 2 点神力。祈祷、感恩、供奉与祭典也会带来神力。长久沉默，村民也会记得。</p>
 <h3>最近的祈祷</h3>${d.prayers.slice(0,3).map(e=>`<p>${e.msg}</p>`).join('')||'<p>风吹过树梢，还没有人开口。</p>'}
 <h3>众生之声</h3>${S.people.map(p=>`<button class="row" data-id="${p.id}">${pic(p.id,42)}<span>${names[p.id]} · ${attitude(p)}<small>${p.testimony||'还没有亲历神迹。'}</small></span></button>`).join('')}`
 if(view==='laws'){
  let lock=d.lock>S.time
  return `<div class="notice">世界底色 · ${tones[S.tone]||'原初'}<br><small>法则生效后，须等待半个谷中日才能再改。</small></div>
  ${Object.entries(lawOptions).map(([k,[label,vals,text]])=>`<label class="rule">${label}<select data-law="${k}">${options(vals.map((v,j)=>[v,text[j]]),S.laws[k])}</select></label>`).join('')}
  <small>子嗣七天长成。长者有成年后辈或可迁入的继任者时才会离世。</small>
  <h3 id="vowCount">神约 · 已守 ${d.kept||0} 次，违背 ${d.broken||0} 次</h3>
  <select id="vow">${options(Object.keys(vows).map(k=>[k,vows[k][0]]),d.vow)}</select>
  <p id="vowText">${vows[d.vow][1]}</p>
  <button class="action ink" id="edict" data-do="edict" ${lock?'disabled':''}>${lock?'法则尚在冷却':'刻下法则与神约'}</button>`
 }
 if(view==='powers'){
  if(chosen)return powerForm()
  return `<div class="score"><div class="split"><b>可用神力</b><strong id="balance">${d.mana} / ${d.limit}</strong></div><div class="bar"><span id="meter" style="width:${100*d.mana/d.limit}%"></span></div></div>
  <div id="queue"></div>
  <div class="cards">${Object.entries(miracles).map(([k,m])=>`<button data-miracle="${k}" class="card ${k==='dream'?'wide picked':m[1]>=8?'danger':''}">${pic(m[5],30)}<span>${m[0]}<small id="cost-${k}">✦ ${m[1]}</small></span></button>`).join('')}</div>
  <p>显迹需要时间，居民会有自己的解读。紫色的月亮可以把一句话送进梦里。</p>`
 }
}
function dreams18(d){
 const groups=new Map()
 for(const row of d.history){
  if(!Number.isSafeInteger(row.dream18)||row.dream18<=0)continue
  if(!groups.has(row.dream18))groups.set(row.dream18,[])
  groups.get(row.dream18).unshift(row)
 }
 let html=d.queue.filter(q=>q.k==='dream').map(q=>'<p class="notice">'+esc14(q.who)+'的梦还在路上，约 '+Math.max(0,q.at-S.time)+' 分钟后抵达。</p>').join('')
 if(!groups.size&&!html)html='<p>在「显迹」里选择托梦。居民醒来后的第一句话、私下的转述和日后的传说，都会按同一个梦收在这里。</p>'
 for(const [id,rows] of [...groups].slice(0,12)){
  html+='<h3>第 '+id+' 场梦 · '+(rows.some(e=>e.step18==='传说')?'已被编成传说':rows.some(e=>e.step18==='转述')?'在人群中流传':'梦中的话')+'</h3>'
  for(const row of rows){
   const link=Number.isInteger(row.id)&&S.people[row.id]?'<button class="inlineLink" data-id="'+row.id+'">'+esc14(names[row.id])+' ›</button>':''
   html+='<div class="story dream18"><small><b>'+esc14(row.step18)+'</b> 第 '+day(row.time)+' 天 '+clockText(row.time)+'</small><br>'+esc14(row.msg)+link+'</div>'
  }
 }
 return html+cta('tab','powers','前往显迹')
}
function attitude(p){return p.rebel?'弑神者':p.fear>30?'畏惧':p.belief>=65?'虔信':p.belief>=42?'敬畏':'存疑'}
function powerForm(){
 let m=miracles[chosen]
 return `<div class="powerform"><button data-do="backPowers">‹ 所有神迹</button>
 <h3>${pic(m[5],30)} ${m[0]}　✦ ${m[1]}</h3><p>按谷中时间，约 ${m[3]} 分钟后显迹，冷却 ${Math.round(m[2]/60*10)/10} 小时。<br>${m[2]>=1200?'灾祸会留下怨恨。':''}</p>
 <div class="notice">${m[4]}</div>
 ${m[6]?`<label>见证者<select id="target">${options(S.people.map(p=>[p.id,names[p.id]+' · '+traits[p.trait]+' · '+attitude(p)]),target)}</select></label>`:''}
 ${chosen==='dream'?`<label>要留下怎样的念头？<select id="idea">${options(Object.entries(ideas),'chat')}</select></label>
 <label>梦里的话（可改写）<input id="whisper" maxlength="42" value="${ideas.chat}"></label>
 <small>意图影响行动，原话留在记忆里。居民可能误解，或把它传给朋友。到「神之笔记 → 梦迹」查看后续。</small>`:''}
 <button id="cast" data-do="cast" class="action ink"></button></div>`
}


function refreshGod(){
 let d=S.divine
 if(view==='powers'&&$('balance')){
  $('balance').textContent=d.mana+' / '+d.limit
  $('meter').style.width=100*d.mana/d.limit+'%'
  for(let [k,m] of Object.entries(miracles)){
   let left=d.cool[k]-S.time
   $('cost-'+k).textContent=left>0?'冷却 '+left+' 分':'✦ '+m[1]
  }
  setHTML($('queue'),d.queue.map(q=>`<div class="notice">${miracles[q.k][0]} · 约 ${q.at-S.time} 分钟后显迹</div>`).join(''))
 }
 if(view==='powers'&&$('cast')){
  let left=d.cool[chosen]-S.time
  $('cast').disabled=!!canCast(chosen)
  $('cast').textContent=left>0?'还需 '+left+' 分钟':canCast(chosen)||'消耗 '+miracles[chosen][1]+' 神力 · '+(chosen==='dream'?'送入梦境':'降下'+miracles[chosen][0])
 }
 if(view==='laws'&&$('edict')){
  $('vowCount').textContent='神约 · 已守 '+(d.kept||0)+' 次，违背 '+(d.broken||0)+' 次'
  let left=d.lock-S.time
  $('edict').disabled=left>0
  $('edict').textContent=left>0?'法则冷却 · '+left+' 分钟':'刻下法则与神约'
 }
}
function refreshPage(){
 $('content')._html=null;setHTML($('content'),panelContent());$('content').scrollTop=0;refreshGod()
}
function godClick(d){
 if(d.answer!=null)answerQuestion(+d.answer)
 if(d.slot){switchSlot(+d.slot);music()}
 if(d.tab)openPanel(d.tab)
 if(d.filter){archiveFilter=d.filter;refreshPage()}
 if(d.miracle){chosen=d.miracle;target=0;refreshPage()}
 if(d.dream!=null){openPanel('powers');chosen='dream';target=+d.dream;refreshPage()}
 switch(d.do){
  case 'backPowers':chosen='';refreshPage();break
  case 'cast':{
   let k=chosen,id=+($('target')?.value||0)
   if(cast(k,id,$('idea')?.value||'chat',safeText($('whisper')?.value||''))){
    save();openPanel('')
    if(miracles[k][6])focus(S.people[id])
    toast(S.rate?miracles[k][0]+'已送出，等待山谷的回应。':'已送出。时间暂停中，继续后才会显迹。')
   }
   break
  }
  case 'edict':{
   let laws={}
   document.querySelectorAll('[data-law]').forEach(el=>laws[el.dataset.law]=+el.value)
   if(Object.keys(laws).every(k=>laws[k]===S.laws[k])&&S.divine.vow===$('vow').value){toast('法则与神约没有变化。');break}
   setLaws(laws,$('vow').value);save();refreshPage();break
  }
  case 'music':S.volume=!S.volume;music();save();break
  case 'report':annualReport();break
 }
}
document.addEventListener('change',e=>{
 let el=e.target,d=el.dataset
 if(d.trait!=null)ritual.souls[d.trait].trait=+el.value
 if(d.wish!=null)ritual.souls[d.wish].wish=el.value
 if(el.id==='idea')$('whisper').value=ideas[el.value]
 if(el.id==='vow')$('vowText').textContent=vows[el.value][1]
})
document.getElementById('birth').oncancel=e=>{e.preventDefault();if(S.created)endRitual()}
function music(){
 if(!S.volume){clearInterval(melody);melody=null;audioCtx?.suspend();return}
 if(melody)return
 audioCtx??=new AudioContext();audioCtx.resume()
 let i=0
 function play(){
  if(document.hidden||!S.volume||genesis||!S.rate)return
  let ac=audioCtx,when=ac.currentTime
  let notes=atlasMode&&cityScene>=0&&province(cityScene).ruin?[0,-5,-2,0,3,-2,-5,-9]:atlasMode&&battleView>=0?[0,0,3,0,7,3,2,-5]:atlasMode&&planetMode?[7,14,12,19,14,9,12,16]:[[0,4,7,12,9,7,4,2],[7,9,12,14,16,12,9,7],[4,7,9,7,4,2,0,-3],[0,3,7,10,7,5,3,0]][phase()]
  for(let k of [0,1]){
   let osc=ac.createOscillator(),gain=ac.createGain()
   osc.type=k?'sine':'triangle';osc.frequency.value=(k?392:98)*2**((k?notes[i%8]:notes[Math.floor(i/4)%8])/12)
   gain.gain.setValueAtTime(0,when);gain.gain.linearRampToValueAtTime(k?.035:.023,when+.16)
   gain.gain.exponentialRampToValueAtTime(.0001,when+2.8)
   osc.connect(gain).connect(ac.destination);osc.start(when);osc.stop(when+3)
  }
  i++
 }
 play();melody=setInterval(play,1400)
}
function annualReport(){
 let y=Math.floor(seasonNumber()/4)+1,rows=S.divine.history.concat(S.records).filter(e=>e.time>=(S.yearStart||0)&&e.tag!=='祈祷').sort((a,b)=>a.time-b.time)
 if(rows.length>28)rows=rows.filter((e,i)=>i===rows.length-1||i%Math.ceil(rows.length/27)===0)
 let c=layer(800,360+rows.length*145),ctx=c.getContext('2d')
 ctx.fillStyle='#fff0cc';ctx.fillRect(0,0,800,c.height);ctx.fillStyle='#503652';ctx.fillRect(0,0,800,235)
 ctx.fillStyle='#ffe3a3';ctx.font='bold 39px Microsoft YaHei';ctx.fillText(S.title+' · 第 '+y+' 年',50,86)
 ctx.font='24px Microsoft YaHei';ctx.fillText('山谷年鉴　/　'+S.people.length+' 位居民　/　'+(S.divine.name||'无名之神'),50,150)
 ctx.fillText('截至第 '+day()+' 天　·　种子 '+S.origin,50,192)
 rows.forEach((row,i)=>{
  let y=286+i*145
  ctx.fillStyle='#854a67';ctx.font='bold 21px Microsoft YaHei';ctx.fillText('第 '+day(row.time)+' 天　·　'+(row.tag||'文明'),50,y)
  ctx.fillStyle='#563923';ctx.font='23px Microsoft YaHei'
  let lines=[...row.msg].join('').match(/.{1,29}/gu)||[];lines.slice(0,3).forEach((s,j)=>ctx.fillText(s,50,y+36+j*30))
 })
 ctx.fillText('✦　苔风谷　·　山谷大事选录',50,c.height-38)
 let a=document.createElement('a');a.download=S.title+'-第'+y+'年.png';a.href=c.toDataURL();a.click()
}

