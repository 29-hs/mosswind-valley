let searchTerm='',filterZone=-1,rankBy='人口',logMode='大事',laneFilter='全部',epochIndex=-1,pastOwners=[]
const worldTitles={nine:"众生与帝国",sky8:"远星航路",fork:"时间线与分岔",fate:"命运之书",ages:"文明与王朝",pantheon:"诸神与教派",great:"英雄与家族",guide:'七洲地图 · 游玩指南',time:'时光与历史',voice:'城中人',globes:'七洲与群岛',states:'列国志',country:'王廷与疆域',edict:'国家神迹',town:'城市档案',wars:'前线战报',routes:'远洋商路',route:'航海日志',history:'世界史册',creator:'造物主',charter:'世界法则'}
const anchorIcon=svg('M12 8v13M6 12h12M3 15c1 8 17 8 18 0M3 18v-3h3m12 0h3v3M15 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0',20)
const globeIcon=svg('M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20',20)
const metrics=arr=>`<div class="metrics">${arr.map(([a,b])=>`<div><small>${a}</small><b>${b}</b></div>`).join('')}</div>`
const cta=(k,v,text,prime=false)=>`<button class="action ${prime?'primary':''}" data-${k}="${v}">${text}</button>`
const backs=(k,v,t)=>`<button class="back" data-${k}="${v}">‹ ${t}</button>`
const picks=(items,key,active)=>`<div class="seaChips">${items.map(t=>`<button data-${key}="${t}" class="${t===active?'sel':''}">${t}</button>`).join('')}</div>`
const ageTitle=()=>stages[Math.max(S.continent.dawn||0,...S.continent.milestones.map(m=>m.level))]
const territoryCount=()=>S.continent.states.filter(n=>n.capital>=0&&n.dev?.born!==0).length
const peopleOf=arr=>arr.reduce((s,c)=>s+ppl(c),0)
const settled18=c=>!c.outpost&&nation(c.owner).dev?.born!==0
const cities18=arr=>arr.reduce((sum,c)=>sum+Number(settled18(c)),0)
const holdings18=i=>nation(i).dev?.born===0?'氏族营地':cities18(landsOf(i))+' 城'
const flagsOf=arr=>new Set(arr.filter(settled18).map(c=>c.owner)).size
const miniNumber=n=>n>=10000?(n/1e4).toFixed(1)+'万':fullNumber(n)
const groupLine=(r,only=false)=>`<button class="zoneRow" data-zone="${r.id}" style="--tone:${r.tone}"><b>${r.name}</b><span>${flagsOf(geo.areas[r.id])} 国 · ${cities18(geo.areas[r.id])} 城</span>${only?'':'<small>'+r.tag+' · '+miniNumber(peopleOf(geo.areas[r.id]))+' 人</small><em>›</em>'}</button>`
function setAtlas(on,home=0){
 lens8=0;brush8=-1
 reviewEpoch(-1);atlasMode=on;cityScene=-1;hoverProvince=-1
 if(on){centerGlobe();worldTab='country';chosenCountry=0;chosenCity=0;filterZone=-1;navMode=terrainMode=false;searchTerm=''}
 else{motion=null;watchShip=-1;zoom=1;cx=centers[home];cy=0}
 openPanel('');resize();dirty=true
}
function updateWorldHeader(){
 const search=view==='world'&&['states','routes'].includes(worldTab)
 $('worldSearch').hidden=!search
 if(view!=='world')return
 setHTML($('heading'),(worldTab.startsWith('route')?anchorIcon:worldTab==='globes'?globeIcon:pic(worldTab==='history'?'book':worldTab==='creator'?'star':'crown',26))+(worldTitles[worldTab]||'世界'))
 if(search){
  $('finder').placeholder=worldTab==='routes'?'搜索船名、港口、航运国家或大洲':'搜索国家、君主、城市或大洲'
  if($('finder').value!==searchTerm)$('finder').value=searchTerm
 }
}
function atlasPanelUI(){
 let w=S.continent,city=cityScene>=0?province(cityScene):null,global=atlasZoom<=1.03&&!city&&focusEmpire<0
 $('stage').classList.toggle('global',atlasMode)
 $('stage').classList.toggle('streets',!!city)
 $('stage').classList.toggle('unfold',global&&epochIndex<0)
 $('stage').classList.toggle('reading',!!view)
 if(!atlasMode)return
 const eraTitle=w.dawn==null?'汽笛与议会':stages[w.market?.player>=0?nation(w.market.player).culture:Math.max(...w.states.filter(n=>n.capital>=0).map(n=>n.culture))]
 document.title=S.title+' · '+eraTitle
 $('brand').querySelector('h1').textContent=city?city.name:S.title&&S.title!=='苔风谷'?S.title:eraTitle
 let count=w.cities.filter(c=>!c.outpost&&nation(c.owner).dev.born).length,people=peopleOf(w.cities),alive=territoryCount()
 $('storage').dataset.open='world'
 $('storage').title=city?'查看城市':'列国排名与搜索'
 setHTML($('storage'),city?`${pic('flag',23)} ${countryName(city.owner)} ${pic('people',24)} ${fullNumber(ppl(city))}`:`${pic('flag',24)} ${alive} 国${w.plus.tribes&&w.states.some(n=>!n.dev.born)?' · '+w.states.filter(n=>!n.dev.born).length+' 族':''} ${pic('village',28)} ${count} 城 ${pic('people',27)} ${fullNumber(people)} 人`)
 sevenHUD(w)
 let wars=w.edges.filter(e=>e.war),n=w.watch.length
 const dock=(key,icon,text)=>`<button data-world="${key}" class="${view==='world'&&worldTab===key?'active':''}">${icon}<span>${text}</span></button>`
 setHTML($('worldDock'),(city?`<button data-world="back">‹ 地图</button><button data-city="${city.id}">${pic('village',25)} 城情</button><button data-nation="${city.owner}">${pic('crown',23)} 王廷</button><button data-voice="${city.id}">✦ 居民</button>`+(geo.ports.has(city.id)?dock('routes',anchorIcon,'航线'):''):
 dock('globes',globeIcon,'七洲')+dock('states',pic('crown',26),'诸国')+dock('routes',anchorIcon,'远洋')+dock('wars',pic('flag',23),'战线 '+wars.length)+dock('history',pic('book',22),'史册'+(w.news?' '+Math.min(99,w.news):''))+dock('creator',pic('star',22),'神迹'))+dock('home',pic('village',25),'故乡'))
 setHTML($('worldLog'),`<button class="worldNews" data-world="history"><b>${pic('book',22)} ${ageTitle()}</b><span>世界纪事 ›</span></button>`+w.history.slice(0,2).map(e=>`<button class="worldLine" ${e.city>=0?'data-city="'+e.city+'"':'data-world="history"'}><strong>${e.type}</strong><span>${e.msg}</span></button>`).join(''))
 setHTML($('mapStyle'),`<button data-world="globe" title="回到世界全图（G）">${globeIcon} 全图</button><button data-world="political" class="${!terrainMode&&!navMode&&!lens8?'active':''}">疆域</button><button data-world="earth" class="${terrainMode?'active':''}">地貌</button><button data-world="water" class="${navMode?'active':''}">航线</button><button data-world="epochs">变迁</button>${w.market?'<button class="'+(lens8>=8?'active':'')+'" data-lens="8">产业</button>':''}`)
 if(!city&&pocketAtlas()&&global){
  setHTML($('pocketHead'),`<b>七洲与星环群岛</b><small>${alive} 国　${count} 城　${miniNumber(people)} 人</small>`)
  setHTML($('pocket'),regions.map(r=>groupLine(r,true)).join(''))
 }
 let shortcut=''
 if(city)shortcut=`<button class="goto" data-world="back">‹ 返回${locArea(city).name}</button>`
 else if(focusEmpire>=0&&focusDistrict18>=0){
  shortcut='<button class="goto" data-districtback="'+focusDistrict18+'">'+province(focusDistrict18).name+'行省 ›</button><button data-world="unfocus" class="goto" aria-label="退出行省地图">×</button><div class="empireKey"><b>本省辖区</b><b>本国其他领土</b></div>'
 }else if(focusEmpire>=0){
  shortcut='<button class="goto" data-nation="'+focusEmpire+'">'+countryName(focusEmpire)+' · '+cities18(landsOf(focusEmpire))+' 城 ›</button><button data-world="unfocus" class="goto" aria-label="退出势力图">×</button><div class="empireKey"><b>本国</b><b>盟国</b><b>交战</b></div>'
 }else if(selectedLane>=0){
  let r=activeRoute(selectedLane)
  shortcut=`<button class="goto" data-lane="${r.id}">${anchorIcon} ${fleetTitles[r.id]}号 · ${watchShip>=0?'跟随中':laneStatus(r)} ›</button><button class="goto" data-world="unbind">×</button>`
 }else if(!global&&selectedZone>=0){
  let r=regions[selectedZone]
  shortcut=`<button class="goto" data-territory="${r.id}">${r.name} · ${flagsOf(geo.areas[r.id])} 国 ›</button>`
 }
 setHTML($('seaCrumb'),shortcut)
 $('center').title=city?'重置城市视角':'查看世界全图'
}
function warBadge(i){
 if(nation(i).capital<0)return '<small class="atWar">已覆亡</small>'
 return relationsFor(i).some(e=>e.war)?'<small class="atWar">交战中</small>':''
}
function stateCard(t){
 let a=dynasties[t],n=nation(t)
 return `<div class="stateHero" style="--hue:${a[4]}">${seal8(t)}<div class="split"><strong>${a[0]}</strong>${warBadge(t)||'<small>'+a[6]+'纹章</small>'}</div>
 <div class="split"><span>${n.regime||a[5]} · ${crownName(t)}</span><b>${cultures[n.nature]} · ${strategic[n.focus]}</b></div></div>`+
 metrics([['领土',holdings18(t)],['人口',fullNumber(inhabitants(t))],['兵力',fullNumber(armySize(t))],['国库',fullNumber(n.gold)],['粮储',fullNumber(n.grain)],['稳定',n.stability+'%']])
}
function cityRows(arr,detail=false){
 return arr.map(c=>`<button class="ballot" data-city="${c.id}"><span>${c.capital?'♛ ':''}${geo.ports.has(c.id)?'⚓︎ ':''}${c.name}　${c.owner!==c.home?'新领土':''}<b>${fullNumber(ppl(c))} 人 ›</b></span><small>${detail?countryName(c.owner):locArea(c).name} · ${cargo[c.product]} · 城防 ${c.walls} · 驻军 ${fullNumber(c.guard)}</small></button>`).join('')
}
function globePanel(w){
 return `<div class="stateHero" style="--hue:#eec276"><strong>${S.title}</strong>　${ageTitle()}<br>七块大陆 · 星环群岛 · ${w.lanes.length} 条远洋航线</div>
 <p>点击大洲飞近地图，点击城堡查看国家。滚轮缩放，拖动画面或小地图探索。按 G 返回全图。</p>`+
 regions.map(r=>`<div class="zoneCard">${groupLine(r)}<div class="split"><small>盛产${r.goods} · ${geo.areas[r.id].filter(c=>settled18(c)&&geo.ports.has(c.id)).length} 个通商港</small><button class="inlineLink" data-territory="${r.id}">列国详情 ›</button></div></div>`).join('')+
 `<p>各地人口按城镇与附属村落统计。每座城都有一位可托梦的居民。点击「故乡」还能探望逐人模拟的居民，查看家谱、记忆和心愿。</p>${cta('world','guide','游玩指南')}`
}
function rankings(w){
 let r=regions[filterZone],arr=r?geo.areas[r.id]:w.cities
 let list=w.states.map(n=>{
  let i=n.id,cities=landsOf(i)
  return {i,cities,人口:peopleOf(cities),领土:cities18(cities),兵力:armySize(i),海贸:n.merchants,关注:peopleOf(cities)}
 }).filter(o=>(!r||regionOf[o.i]===r.id||o.cities.some(c=>c.region===r.id))&&(rankBy!=='关注'||w.watch.includes(o.i)))
 let towns=searchTerm?arr.filter(c=>!c.outpost&&c.name.includes(searchTerm)):[]
 if(searchTerm)list=list.filter(o=>[countryName(o.i),crownName(o.i),regions[regionOf[o.i]].name,seat(o.i).name].some(k=>k.includes(searchTerm)))
 list.sort((a,b)=>b[rankBy]-a[rankBy])
 let banner=r?`<div class="stateHero" style="--hue:${r.tone}"><strong>${r.name}</strong>　${r.tag}<br>${r.lore}</div><div class="split">${cta('zone',r.id,'飞往'+r.name,true)}${cta('territory',-1,'全部国家')}</div>`:
 `<div class="notice">${territoryCount()} 个现存国家 · ${cities18(arr)} 座城 · ${arr.reduce((n,c)=>n+c.hamlets.filter(h=>h.n>0).length,0)} 个村落<br><small>按全国数据排列。点国名查看王廷、神迹与领土。</small></div>`
 return banner+picks(['人口','领土','兵力','海贸','关注'],'rankby',rankBy)+
 (towns.length?'<h3>城市 · '+towns.length+'</h3>'+cityRows(towns,true):'')+
 (list.length?'<h3>列国 · '+list.length+'</h3>':'')+list.map((o,j)=>`<button data-nation="${o.i}" class="ranking"><b style="background:${dynasties[o.i][4]}">${j+1}</b><span>${w.watch.includes(o.i)?'★ ':''}${countryName(o.i)} ${warBadge(o.i)}<small>${regions[regionOf[o.i]].name} · ${holdings18(o.i)} · ${strategic[nation(o.i).focus]}</small></span><strong>${fullNumber(o[rankBy])}${rankBy==='海贸'?' 航次':''} ›</strong></button>`).join('')+
 (!towns.length&&!list.length?`<p>${rankBy==='关注'?'在王廷页点击「关注」，就能在这里找到它。':'没有匹配结果。'}</p>`:'')
}
// A district keeps its founding geography even when a new border splits it.
// Cache IDs only, so an incoming room snapshot never leaves stale city objects.
let districtMap18=null,chosenDistrict18=-1
function districts18(w){
 if(districtMap18?.source===geo.neighbors)return districtMap18.ids
 const ids=new Int16Array(w.cities.length).fill(-1)
 const origins=new Set(w.states.map(n=>n.birthright))
 for(const root of [...w.cities].sort((a,b)=>Number(origins.has(b.id))-Number(origins.has(a.id))||a.id-b.id)){
  if(ids[root.id]>=0)continue
  const queue=[root.id]
  ids[root.id]=root.id
  for(const id of queue){
   for(const j of geo.neighbors[id]){
    if(queue.length>=5)break
    const c=w.cities[j]
    if(ids[j]>=0||c.region!==root.region||c.home!==root.home)continue
    ids[j]=root.id;queue.push(j)
   }
  }
 }
 districtMap18={source:geo.neighbors,ids}
 return ids
}
function districtStats18(w,i){
 const ids=districts18(w),groups=new Map(),targets=new Set(relationsFor(i).map(e=>e.war?.to))
 for(const c of landsOf(i)){
  if(!settled18(c))continue
  const id=ids[c.id]
  if(!groups.has(id))groups.set(id,{id,rows:[],population:0,villages:0,guards:0,ports:0,short:0,unstable:0,siege:0})
  const g=groups.get(id),people=ppl(c),warnings=[]
  g.population+=people;g.villages+=c.hamlets.filter(h=>h.n>0).length;g.guards+=c.guard
  if(geo.ports.has(c.id))g.ports++
  if(targets.has(c.id)){g.siege++;warnings.push('敌军逼近')}
  if(c.supply<28){g.short++;warnings.push('补给短缺')}
  if(c.home!==i){
   const home=nation(c.home)
   if(c.loyalty<20||home.capital<0&&c.id===home.birthright&&S.time-home.fallen>11*1440){
    g.unstable++;warnings.push('可能回归'+countryName(c.home))
   }
  }
  g.rows.push({c,people,warnings})
 }
 return [...groups.values()].sort((a,b)=>b.siege-a.siege||b.unstable-a.unstable||b.short-a.short||b.population-a.population||a.id-b.id)
}
function districtPanel18(w,i){
 const groups=districtStats18(w,i),back=backs('nation',i,countryName(i)+' · 王廷')
 const total=key=>groups.reduce((sum,g)=>sum+g[key],0)
 const title=g=>province(g.id).name+'行省'
 const g=groups.find(g=>g.id===chosenDistrict18)
 if(!g)return back+'<h3>行省与辖城 · '+groups.length+' 省</h3>'+
  metrics([['辖城',groups.reduce((a,g)=>a+g.rows.length,0)],['村落',total('villages')],['人口',fullNumber(total('population'))],['敌军逼近',total('siege')+' 城'],['补给短缺',total('short')+' 城'],['回归风险',total('unstable')+' 城']])+
  '<p>按建国故土与相邻地块分区，每省至多五城。跨国的行省只统计本国辖城，险情优先显示。</p>'+
  groups.map(g=>`<button class="ballot" data-district="${g.id}"><span>${title(g)}<b>${fullNumber(g.population)} 人 ›</b></span><small>${locArea(province(g.id)).name} · ${g.rows.length} 城 · ${g.villages} 村 · ${g.ports} 港</small><small>${[g.siege&&g.siege+' 城临战',g.short&&g.short+' 城缺补给',g.unstable&&g.unstable+' 城可能回归故国'].filter(Boolean).join(' · ')||'暂无军情或补给警报'}</small></button>`).join('')
 const rows=g.rows.sort((a,b)=>b.warnings.length-a.warnings.length||b.people-a.people)
 return backs('district',-1,countryName(i)+' · 全部行省')+'<h3>'+title(g)+' · '+locArea(province(g.id)).name+'</h3>'+
  metrics([['人口',fullNumber(g.population)],['村落',g.villages],['驻军',fullNumber(g.guards)]])+
  cta('mapdistrict',g.id,'在地图上查看本省',true)+
  rows.map(({c,people,warnings})=>`<button class="ballot" data-city="${c.id}"><span>${c.capital?'♛ ':''}${c.name}<b>${fullNumber(people)} 人 ›</b></span><small>补给 ${round(c.supply)} · 忠诚 ${round(c.loyalty)} · 驻军 ${fullNumber(c.guard)}</small><small>${warnings.join(' · ')||cargo[c.product]}</small></button>`).join('')+
  '<p>补给低于 28 会降低忠诚。新领土忠诚低于 20 时可能回归故国。故国覆亡超过 11 天后，旧都也可能举旗复国。</p>'
}
function courtPanel(w,i,n){
 let c=seat(i),r=locArea(c),owned=landsOf(i),routes=w.lanes.filter(l=>[province(l.a).owner,province(l.b).owner].includes(i))
 return backs('world','states','列国总览')+stateCard(i)+(cities18(owned)?cta("district",-1,"行省与辖城 · 查看地方军情和补给",true):"")+(n.capital>=0&&w.market&&!early15(n)?metrics([['生产总值',fullNumber(n.cab.gdp)],['生活水平',fmt13(n.cab.sol)],['不满度',n.cab.anger+'%']]):'')+(n.capital>=0?cta("gov13",i,stages[n.culture]+" · "+(w.market?.player===i?"进入内阁":"执政此国"),true):"")+cta("annals",i,"查看本国兴衰与历史对比",true)+
 `<div class="split">${cta('locate',c.id,n.capital<0?'故都 · '+c.name:'定位 · '+c.name)}${cta('watch',i,w.watch.includes(i)?'★ 已关注':'☆ 关注')}</div>
 <div class="split">${cta('enter',c.id,n.capital<0?'进入故都':'进入首都',true)}${cta('world','edict','✦ 国家神迹')}</div>
 ${n.capital>=0?cta('survey',i,'查看势力图 · 本土、盟国与战线'):''}
 ${i<3?cta('homeland',i,'进入故乡 · '+titles(i)):''}
 <p>${n.capital<0?'第 '+day(n.fallen)+' 天覆亡。原都现属'+countryName(c.owner)+'，故土仍可能举旗复国。':r.name+(w.market?' · 上次国库净变动 ':' · 每日税收扣除军费 ')+(n.income>=0?'+':'')+fullNumber(n.income)+'。'+(i>=3?'第 '+n.era+' 任君主，在位 '+(day()-n.ascended+1)+' 天。':'王廷遵循故乡的选举结果。')}</p>
 <h3>文明 · ${stages[n.culture||0]}</h3><p>鼎盛疆域 ${n.peak} 地区 · 战功 ${n.glory} · 复国 ${n.rebirth} 次<br>已完成 ${n.merchants} 次海贸。${owned.filter(c=>c.wonder!=null).map(c=>'坐拥'+monuments[c.wonder]+'。').join('')}</p>`+
 cta('world','ages','王朝、科技与军队')+cta('worship',c.id,'宗教与显迹')+cta("front10",n.id,"本国战史 · 厌战 "+n.fatigue+"%")+strategy9(n)+house8(n,c)+witnessCard(c)+(routes.length?`<h3>海路 · ${routes.length}</h3>`+routes.map(laneRow).join(''):'')+
 (n.capital<0?'':'<h3>邻国与盟友</h3>'+relationsFor(i).filter(e=>e.border||e.ocean||e.pact||e.war||e.b<3).map(e=>{
  let o=warSide(e,i)
  return `<button class="treaty" data-nation="${o}"><span>${e.ocean?'⚓︎ ':''}${countryName(o)}</span><b class="seal ${e.war?'war':e.pact?'ally':'regular'}">${e.war?'交战':e.pact?'同盟':e.until>S.time?'休战':e.trust<-21?'交恶':'通商'}</b> ${e.trust} ›</button>`
 }).join('')+`<h3>领土 · ${holdings18(i)}</h3>`+cityRows(owned.filter(c=>!c.outpost).sort((a,b)=>b.capital-a.capital||ppl(b)-ppl(a))))
}
function worldPanel(){
 let w=S.continent,i=chosenCountry,n=nation(i),c=province(chosenCity)
 if(worldTab==='districts')return districtPanel18(w,i)
 if(worldTab==='nine')return overview9(w)
 if(worldTab==='sky8')return skyPage8(w)
 if(worldTab==='fate')return earthPanel8(w)
 if(worldTab==='fork')return forkPanel8(w)
 if(worldTab==='ages')return agesPanel(w)
 if(worldTab==='pantheon')return pantheonPanel(w)
 if(worldTab==='great')return heroesPanel(w)
 if(worldTab==='guide')return atlasGuide(w)
 if(worldTab==='time')return timePanel(w)
 if(worldTab==='voice')return voicePanel(w,c)
 if(worldTab==='globes')return globePanel(w)
 if(worldTab==='states')return rankings(w)
 if(worldTab==='history')return historyPanel(w)
 if(worldTab==='wars')return battlePanel(w)
 if(worldTab==='routes')return routesPanel(w)
 if(worldTab==='route')return voyagePanel(w,activeRoute(selectedLane))
 if(worldTab==='creator'||worldTab==='charter')return godAtlas(w)
 if(worldTab==='town'){
  let siege=w.edges.find(e=>e.war?.to===c.id),port=geo.ports.get(c.id)
  return backs('nation',c.owner,countryName(c.owner))+`<div class="stateHero" style="--hue:${dynasties[c.owner][4]}"><strong>${c.name}</strong>　${c.capital?'首都':port?'港城':'郡城'} · ${locArea(c).name}<br>辖区人口 ${fullNumber(ppl(c))}　驻军 ${fullNumber(c.guard)}</div>`+
   (settled18(c)?cta('district',districts18(w)[c.id],'查看所属行省'):'')+
   (siege?`<button class="action danger" data-world="wars">⚔ ${countryName(siege.war.attacker)}的军队正在逼近</button>`:'')+
   `<div class="split">${cta('enter',c.id,'进入城市',true)}${cta('locate',c.id,'定位疆域')}</div>
   ${cta('worship',c.id,'在'+c.name+'显迹 · '+orders[nation(c.owner).sect])}<p>${c.zone} · ${stages[nation(c.owner).culture]}${c.ruin?' · 重建还需 '+c.ruin+' 天':''}</p>${witnessCard(c)}${c.id<3?cta('homeland',c.id,'进入故乡 · '+titles(c.id)):''}
   ${port?'<h3>通商港 · 累计税金 '+fullNumber(c.trade)+'</h3>'+port.routes.map(id=>laneRow(activeRoute(id))).join(''):''}
   ${c.wonder!=null?'<div class="notice">✦ 世界奇观 · '+monuments[c.wonder]+'<br>每日为所属国家增加 1 点稳定。</div>':''}
   <h3>主产${cargo[c.product]} · 城墙 ${c.walls} 级 · 城内 ${fullNumber(c.urban)} 人</h3>
   ${stat('补给',c.supply)}${stat('民心',c.loyalty)}${cta("album12",c.id,"翻阅"+c.name+"家族志")}${localEconomy13(c)}${ecoPage8(c)}
   <h3>所属村落</h3>${c.hamlets.map(h=>`<div class="split"><p>${pic('village',25)} ${h.name}</p><b>${fullNumber(h.n)} 人</b></div>`).join('')}
   <h3>城志</h3>${c.events.slice(0,6).map(e=>`<p>第 ${day(e.time)} 天　${e.msg}</p>`).join('')||'<small>尚无重大事件。</small>'}`
 }
 if(worldTab==='edict')return edictPanel(w,i)
 return courtPanel(w,i,n)
}

function worldAction(d,el){
 const w=S.continent,cmd=d.world
 if(sevenAction(d,el))return
 if(cmd==='epochs'){
  openPanel('');cityScene=-1;navMode=terrainMode=false;centerGlobe();reviewEpoch(w.changes.length);return
 }
 if(epochIndex>=0){
  if(cmd==='playpast'){toggleHistory();return}
  if(cmd==='prev'||cmd==='next'){if(playPast)toggleHistory();reviewEpoch(clamp(epochIndex+(cmd==='prev'?-1:1),0,w.changes.length));return}
  if(cmd==='today'||cmd||d.open){reviewEpoch(-1);if(cmd==='today')return}
  else return
 }
 if(d.skip!=null){startSkip(+d.skip);return}
 if(cmd==='land'){setAtlas(true);return}
 if(cmd==='home'||d.homeland!=null||d.shrine){setAtlas(false,+(d.homeland||0));if(d.shrine)openPanel(d.shrine);return}
 if(!atlasMode)return
 if(el.id==='storage'){
  worldTab=cityScene>=0?'town':'states';chosenCity=Math.max(0,cityScene);filterZone=-1;searchTerm=''
 }
 if(cmd==='globe'){cityScene=-1;centerGlobe();openPanel('');return}
 if(cmd==='back'){visitCity(cityScene);return}
 if(cmd==='unfocus'){focusEmpire=-1;openPanel('');return}
 if(d.mapdistrict!=null){surveyEmpire(chosenCountry,+d.mapdistrict);return}
 if(d.districtback!=null&&focusEmpire>=0){chosenCountry=focusEmpire;chosenDistrict18=+d.districtback;worldTab='districts';openPanel('world');return}
 if(d.survey!=null){surveyEmpire(+d.survey);return}
 if(cmd==='unbind'){watchShip=selectedLane=-1;openPanel('');return}
 if(['water','political','earth','shipping'].includes(cmd)){
  cityScene=focusEmpire=-1;terrainMode=cmd==='earth';navMode=cmd==='water'||cmd==='shipping'
  if(!navMode)watchShip=selectedLane=-1
  if(cmd==='shipping')centerGlobe()
  openPanel('');return
 }
 if(d.zone!=null){visitZone(+d.zone);return}
 if(d.locate!=null){visitCity(+d.locate);return}
 if(d.chart!=null||d.track!=null){visitLane(+(d.chart??d.track),d.track!=null);return}
 if(d.enter!=null){
  planetMode=false;battleView=-1
  cityScene=chosenCity=+d.enter;chosenCountry=province(cityScene).owner
  motion=null;watchShip=-1;urbanZoom=1;urbanX=geo.ports.has(cityScene)?225:550;urbanY=350
  openPanel('');return
 }
 if(d.watch!=null){
  let i=+d.watch
  if(w.watch.includes(i))w.watch=w.watch.filter(t=>t!==i)
  else w.watch.push(i)
  save();return
 }
 if(d.sealaw||d.climat){
  if(d.sealaw){
   let k=({'自由航行':'free','顺风令':'winds','停战令':'peace'})[d.sealaw]
   if(w.seaLaw===k)return
   w.seaLaw=k
   if(k==='peace')for(let e of w.edges)if(e.war?.lane>=0)settleWar(e,true)
  }else{
   let k=({'风平浪静':'calm','寻常':'ordinary','狂风季':'wild'})[d.climat]
   if(w.climate===k)return
   w.climate=k
  }
  worldLine('新法','七海公约修订，沿岸诸港实行「'+(d.sealaw||d.climat)+'」。');save();return
 }
 if(d.whispercity!=null){
  if(S.divine.mana<4||w.whisperCool>S.time)return
  w.whispers.push({id:chosenCity,gen:province(chosenCity).soul.gen,k:+d.whispercity,at:S.time+360})
  w.whisperCool=S.time+720;S.divine.mana-=4;save()
  toast(S.rate?'梦已送出，等待远方的回音。':'梦已送出，时间恢复后才会显迹。');return
 }
 if(d.ritualstate!=null){
  let k=+d.ritualstate,cost=spellCosts[k],id=k===3||k===4?selectedLane:chosenCountry
  if(id<0||w.cool>S.time||S.divine.mana<cost)return
  w.spells.push({k,at:S.time+120,id});w.cool=S.time+1440;S.divine.mana-=cost;save()
  toast('已消耗 '+cost+' 神力，约两小时后显迹。');return
 }
 if(cmd==='postcard'){exportWorld();return}
 if(cmd==='clearsearch'){searchTerm='';$('finder').value='';$('finder').focus();refreshPage();return}
 if(d.rankby){rankBy=d.rankby;refreshPage();return}
 if(d.edition!=null){
  edition18=clamp(+d.edition,0,w.annals.previous18?.length||0)
  refreshPage();return
 }
 if(d.logmode){logMode=d.logmode;refreshPage();return}
 if(d.lanefilter){laneFilter=d.lanefilter;refreshPage();return}
 if(d.territory!=null){worldTab='states';filterZone=+d.territory;searchTerm='';rankBy='人口'}
 else if(d.voice!=null){worldTab='voice';chosenCity=+d.voice;chosenCountry=province(chosenCity).owner}
 else if(d.district!=null){if(worldTab==='town')chosenCountry=province(chosenCity).owner;chosenDistrict18=+d.district;worldTab='districts'}
 else if(d.nation!=null){worldTab='country';chosenCountry=+d.nation}
 else if(d.edictfor!=null){worldTab='edict';chosenCountry=+d.edictfor}
 else if(d.city!=null){worldTab='town';chosenCity=+d.city;chosenCountry=province(chosenCity).owner}
 else if(d.lane!=null){focusEmpire=-1;worldTab='route';selectedLane=+d.lane}
 else if(cmd){
  if(cmd==='states'&&worldTab!=='country'){filterZone=-1;searchTerm='';rankBy='人口'}
  if(cmd==='routes'){searchTerm='';laneFilter='全部'}
  if(cmd==='history'){w.news=0;edition18=0}
  worldTab=cmd
 }else return
 openPanel('world')
}
function displayOwner(c){return epochIndex<0?c.owner:pastOwners[c.id]}
function reviewEpoch(i){
 let w=S.continent
 epochIndex=i;landRevision=-1;dirty=true
 $('epochs').hidden=i<0;$('mapTip').hidden=true
 $('stage').classList.toggle('review',i>=0)
 if(i<0){playPast=false;$('playPast').textContent='▶';return}
 $('playPast').disabled=!w.changes.length
 pastOwners=w.cities.map(c=>c.owner);pastCrown=w.cities.map(c=>c.capital)
 for(let j=w.changes.length-1;j>=i;j--){
  let change=w.changes[j]
  pastOwners[change.id]=change.old
  if(change.revived)pastCrown[change.id]=false
  if(change.replaced!=null){
   pastCrown[change.id]=true
   if(change.replaced>=0)pastCrown[change.replaced]=false
  }
 }
 let last=w.changes[i-1]
 $('chronometer').max=w.changes.length;$('chronometer').value=i
 $('epochLabel').textContent='疆域变迁 · 第 '+day(last?last.time:w.epoch)+' 天　'+i+' / '+w.changes.length
 $('epochStory').textContent=!last?(w.changes.length?(w.trimmed?'最早留存的疆域':'初始疆域')+' · 拖动时间轴查看易主的城池。':'尚未发生领土转移，首场战役结束后再来看看。'):province(last.id).name+'　'+countryName(last.old)+' → '+countryName(last.next)+(last.revived?' · 复国':last.replaced===-1?' · 覆亡':last.replaced!=null?' · 迁都':'')
 if(last&&atlasZoom>1.13){
  let c=province(last.id)
  if(mapX(c.x)<72||mapX(c.x)>innerWidth-72||mapY(c.y)<110||mapY(c.y)>innerHeight-165){ax=c.x;ay=c.y}
 }
}
document.getElementById('chronometer').oninput=e=>{if(playPast)toggleHistory();reviewEpoch(+e.target.value)}
document.getElementById('finder').oninput=e=>{searchTerm=e.target.value.trim();refreshPage()}
function miniTravel(e){
 let b=e.currentTarget.getBoundingClientRect()
 ax=(e.clientX-b.x)*CW/b.width;ay=(e.clientY-b.y)*CH/b.height
 motion=null;watchShip=lightCity=selectedLane=selectedZone=-1;dirty=true
}
const miniCompass=document.getElementById('miniMap')
miniCompass.onpointerdown=e=>{e.currentTarget.setPointerCapture(e.pointerId);miniTravel(e)}
miniCompass.onpointermove=e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))miniTravel(e)}
