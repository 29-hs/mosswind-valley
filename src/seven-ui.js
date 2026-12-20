let sacredCity=0,filmTick=0
function sevenHUD(w){
 const special=planetMode||battleView>=0
 $('stage').classList.toggle('special',special)
 $('stage').classList.toggle('movie',!!film)
 $('stage').classList.toggle('field',battleView>=0)
 let q=battleAt()
 let tools=`<button class="industry13" data-gov13="-1">${w.market?.player>=0?"内阁":"执政"}${w.market?.player>=0&&(nation(w.market.player).cab.petition||playFor13(w.market.player))?"<i></i>":""}</button><button class="hearth12" data-album12="-1">家族${unread12(w)?"<i></i>":""}</button><button class="open11" data-annals="${w.watch[0]??chosenCountry}">兴衰</button><button class="chron10" data-front10="-1">战史</button><button class="new9" data-world="nine">众生</button><button data-world="fate" class="fate8">✦ 命运</button><button data-seven="sphere">${planetMode?'▦ 全图':'◉ 星球'}</button><button data-world="ages">文明</button><button data-world="pantheon">诸神</button><button data-seven="watch">▶ 观影</button>`
 if(net14?.active)tools='<button data-gov13="-1">国家内阁</button><button data-net="open">联机房间</button><button data-lens="8">产业</button>'
 else if(q)tools=`<button data-report="${q.serial}">本战纪事</button><button data-seven="leave">‹ 返回疆域</button><button data-nation="${q.attacker}">王廷</button><button data-world="wars">各地战线</button>`
 if(!q)tools='<button data-hub="open/0" class="entry17">世界中心</button>'+tools
 setHTML($('eraTools'),tools)
 let msg=''
 if(film)msg=`<section><small>七洲纪实　·　第 ${day()} 天　·　${film.title}</small><strong>${film.subtitle}</strong>
 <div><button data-cine="pause">${S.rate?'暂停':'继续'}</button><button data-cine="next">下一幕 ›</button><button data-cine="end">结束观影</button></div></section>`
 else if(q)msg=`<section><small>${q.banner||campaignName(q)} · ${q.reason||""} · ${arms8[nation(q.attacker).culture]} · ${q.cut?"粮道被切断":q.weather} · ${province(q.to).zone} · 剩余 ${durationLeft(q.end)}</small><strong>进攻 ${fullNumber(q.count)}　守军 ${fullNumber(province(q.to).guard)}　补给 ${q.supply}%</strong><small>${q.yielded?"守军已递降书 · ":q.breach?"破墙 "+q.breach+" 层 · ":""}${q.army.map((n,k)=>n?['步兵','弓兵','骑兵','攻城组','水军'][k]+' '+n:'').join('　')}</small></section>`
 else if(planetMode)msg='<section><small>拖动旋转星球 · 点陆地靠近 · 远洋航路跨越日界线</small></section>'
 setHTML($('filmHUD'),msg)
}
function householdPanel(c){
 let s=c.soul,a=S.continent.ages
 return `${cta("album12",c.id,"翻阅家族志 · 传家信物",true)}${bio9(c)}<h3>家业 · 第 ${s.gen+1} 代</h3><p>财产 ${s.wealth} 金 · ${s.fame||'志向是成为'+['科学家','诗人','将领','探险家','改革者'][s.goal]}${c.chosen===s.gen?' · 神选者':''}<br>长辈 ${s.parent||'始祖'}　伴侣 ${s.spouse||'未婚'}${s.spouse?'（感情 '+s.affection+'）':''}　继承人 ${s.child||'尚无'}</p>
 ${cta('treecity',c.id,a.trees.includes(c.id)?'★ 已收藏这一家族':'☆ 收藏这一家族')}
 ${(s.diary||[]).map(m=>`<p><small>第 ${m[0]} 天 · ${m[1]}</small><br>${m[2]}</p>`).join("")}
 ${(s.notes||[]).map(m=>`<p><small>第 ${day(m[0])} 天</small><br>${m[1]}</p>`).join('')}`
}
function heroesPanel(w){
 let a=w.ages
 return backs('world','ages','文明与王朝')+cta('album12',-1,'家族志与来信',true)+'<h3>收藏的家族</h3>'+(a.trees.map(k=>witnessCard(province(k))).join('')||'<p>进入任意城市，点居民名字收藏家族。后人会继承家业。</p>')+
 '<h3>名人列传</h3>'+a.heroes.slice(0,45).map(entryRow).join('')+(a.heroes.length?'':'<p>第一代居民还在书写自己的故事。</p>')+'<h3>当代守望者</h3>'+w.cities.filter(c=>c.capital).slice(0,12).map(witnessCard).join('')
}
function agesPanel(w){
 let i=chosenCountry,n=nation(i),c=seat(i),k=n.culture,a=w.ages
 return `<div class="stateHero" style="--hue:${dynasties[i][4]}"><strong>${countryName(i)}</strong> · ${cultures[n.nature]}<br>${ambitions[n.nature]}<br>${n.regime||dynasties[i][5]} · ${crownName(i)} · 第 ${n.era} 任</div>
 <div class="split">${cta('world','states','选择国家')+cta('nation',i,'查看王廷',true)}</div>
 <h3>${stages[k]} · ${paths16[n.civ.branch][0]}路线</h3>
 ${k<19?stat('研究',clamp(100*(n.insight-techCost[k])/(techCost[k+1]-techCost[k]),0,100)):'<p>已发射 '+n.orbit+' 次太空任务。</p>'}
 <p>将领 ${n.commander.name} · 胜利 ${n.commander.wins} 次<br>革命 ${n.revolts} 次 · 新村落（全球） ${a.branches}</p>
 <div class="split">${cta('world','great','英雄与家族',true)}${cta('worship',c.id,'宗教与神格')}</div>
 ${coalitionPanel(w)}<h3>文明进程 · 各国独立发展</h3>`+
 stages.map((v,j)=>`<div class="eraRow ${j===k?'at':''}"><b>${j<=k?'◆':'◇'} ${v}</b><span>${discoveries[j]}</span><small>${w.states.filter(t=>t.capital>=0&&t.culture===j).length} 国</small></div>`).join('')+
 '<h3>七洲风云</h3>'+a.records.slice(0,20).map(entryRow).join('')
}
function pantheonPanel(w){
 let a=w.ages,c=province(sacredCity),n=nation(c.owner),d=S.divine
 return `<div class="stateHero" style="--hue:#cea0ed"><strong>✦ ${d.mana} / ${d.limit}</strong>　${d.name||'无名之神'} · ${d.mood}<br>${c.name} · ${countryName(n.id)} · ${orders[n.sect]}<br>信奉度 ${n.zeal} · ${n.rebel?'弑神议会正在抵制神迹':n.prophet?'先知 '+n.prophet:'尚无先知'}</div>
 <div class="split">${cta('city',c.id,'目标 · '+c.name)}${cta('world','states','另选王廷')}</div>
 <p>在城情点「显迹」指定城市。信徒会随神迹改宗，神殿供奉圣物。首次显迹后，每七天获得额外神力。</p>
 ${a.cool>S.time?'<div class="notice">'+(a.rites.length?'神迹将在约 '+durationLeft(a.rites[0].at)+'后降临。':'冷却还需 '+durationLeft(a.cool))+'</div>':''}
 ${gods.map((v,k)=>`<button class="ballot" data-aspect="${k}" ${a.cool>S.time||d.mana<divinePrices[k]?'disabled':''}><span>${v}之神 · ${aspects[k]}<b>✦ ${divinePrices[k]}</b></span><small>${signs[k]}<br>${orders[k]} · ${w.states.filter(o=>o.capital>=0&&o.sect===k).length} 国 · ${beasts[k]}${a.relics.includes(k)?' · '+relics[k]:''}</small></button>`).join('')}
 ${creedPanel(w)}${cta('world','creator','国家神迹与七海公约')}`
}
function startFilm(){
 let prev=S.rate
 film={prev,title:'序章',subtitle:'从星海俯瞰七洲，等待下一段历史。',next:performance.now()+4500,scene:0,seen:[]}
 S.rate=prev||10;centerGlobe();planetMode=true;planetSize=1;openPanel('')
}
function endFilm(){
 if(!film)return
 let prev=film.prev;film=null;S.rate=prev;centerGlobe();cityScene=-1;openPanel('');save()
}
function nextFilm(){
 if(!film)return
 let w=S.continent,a=w.ages,i=film.scene++%5
 let wars=w.edges.filter(e=>e.war).map(e=>e.war),q=wars[film.scene%wars.length]
 let r=w.lanes.filter(r=>r.ship).sort((a,b)=>(b.storm>S.time)-(a.storm>S.time))[0]
 let clip=a.records.find(m=>!film.seen.includes(m))||w.history.find(m=>!film.seen.includes(m))
 let c=clip?.city>=0?province(clip.city):seat(chosenCountry)
 centerGlobe();cityScene=-1;film.next=performance.now()+6700
 if(i===0&&q){
  battleView=q.to;film.title=campaignName(q);film.subtitle=countryName(q.attacker)+'的'+q.general+'率领 '+fullNumber(q.count)+' 人进攻'+province(q.to).name+'。'
 }else if(i===1&&r){
  visitLane(r.id,true);film.title='远洋';film.subtitle='「'+fleetTitles[r.id]+'号」正从'+province(r.ship.from).name+'驶向'+province(r.ship.to).name+'，货舱里装着'+r.ship.goods+'。'
 }else if(i===3){
  cityScene=c.id;urbanX=550;urbanY=350;urbanZoom=1;film.title=c.name+' · 城中人';film.subtitle=witnessName(c)+'说：“'+(c.soul.mem[0]?describeMemory(c,c.soul.mem[0]):'想看看海的另一头。')+'”'
 }else if(i===4){
  planetMode=true;film.title=ageTitle();film.subtitle=territoryCount()+' 个国家仍在七洲间角逐。已有 '+fullNumber(w.ocean.arrivals)+' 支船队完成了远航。'
 }else{
  visitCity(c.id);film.title=locArea(c).name+' · '+(clip?.type||'纪事');film.subtitle=clip?.msg||c.name+'，又是平静的一天。'
  if(clip)film.seen.push(clip)
 }
 dirty=true;updateUI()
}
function advanceFilm(now,dt){
 if(!atlasMode||epochIndex>=0)return
 if(planetMode&&now>orbitStop&&S.rate){planetAngle+=dt*(film?.16:.035);dirty=true}
 if(film&&S.rate){
  if(now>film.next)nextFilm()
  else if(cityScene>=0){urbanZoom=Math.min(1.6,urbanZoom+dt*.043);dirty=true}
  else if(!planetMode&&battleView<0&&!motion){atlasZoom*=1+dt*.02;dirty=true}
 }
}
function sevenAction(d,el){
 let w=S.continent,a=w.ages
 if(d.cine){
  if(d.cine==='end')endFilm()
  if(d.cine==='next')nextFilm()
  if(d.cine==='pause'){if(S.rate){film.hold=S.rate;S.rate=0}else{S.rate=film.hold||10;film.next=performance.now()+5000}}
  return true
 }
 if(!atlasMode||epochIndex>=0)return false
 if(d.world==='home'||d.homeland!=null||d.shrine)resetSeven()
 if(d.seven==='sphere'){
  let on=!planetMode;centerGlobe();cityScene=-1;planetMode=on;planetSize=1;planetAngle=0;latitude=.12;openPanel('');return true
 }
 if(d.seven==='watch'){startFilm();return true}
 if(d.seven==='leave'){visitCity(battleView);return true}
 if(d.field!=null){centerGlobe();cityScene=-1;battleView=+d.field;openPanel('');return true}
 if(d.treecity!=null){
  let i=+d.treecity
  if(a.trees.includes(i))a.trees=a.trees.filter(k=>k!==i);else a.trees.push(i)
  save();return true
 }
 if(d.worship!=null||d.world==='pantheon'){
  sacredCity=d.worship!=null?+d.worship:cityScene>=0?cityScene:seat(chosenCountry).id
  worldTab='pantheon';openPanel('world');return true
 }
 if(d.aspect!=null){
  let k=+d.aspect
  if(a.cool>S.time||S.divine.mana<divinePrices[k])return true
  S.divine.mana-=divinePrices[k];a.cool=S.time+1440;a.patron=k;a.rites.push({id:sacredCity,k,at:S.time+150})
  save();toast('神迹已送出。'+(!S.rate?'继续时间以等待显迹。':'请留意七洲纪事。'));return true
 }
 return false
}
function coalitionPanel(w){
 let z=w.ages.congress
 if(!z)return w.ages.lastTreaty?`<h3>最近的和约</h3><p>${w.ages.lastTreaty}</p>`:''
 return `<h3>${z.name} · ${z.score.join(' ∶ ')}</h3><p>${z.sides.map(ids=>ids.map(i=>countryName(i)).join('、')).join('<br>对阵<br>')}<br>距和谈还有 ${Math.max(1,Math.ceil((z.until-S.time)/1440))} 天</p>`
}
function creedPanel(w){
 let myths=w.ages.creeds.filter(r=>r.story)
 return myths.length?'<h3>各地传说</h3>'+myths.map(r=>`<p><b>${regions[r.zone].name} · ${r.title}</b> · ${r.told?'传唱中':'口耳相传'}<br>${r.story}<br>敬爱 ${r.love} · 敬畏 ${r.fear}</p>`).join(''):''
}
