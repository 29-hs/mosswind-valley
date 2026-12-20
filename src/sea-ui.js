function laneStatus(r){
 if(laneTreaty(r)?.war)return '交战'
 if(r.storm>S.time&&r.calm<=S.time)return '风暴'
 if(r.calm>S.time)return '星光护航'
 if(laneTreaty(r)?.trust< -33&&!r.ship)return '封港'
 return r.ship?'在航':'装货'
}
function laneRow(r){
 let a=province(r.ship?.from??r.a),b=province(r.ship?.to??r.b)
 return `<button data-lane="${r.id}" class="ballot routeRow"><span>${fleetTitles[r.id]}号<b>${laneStatus(r)} ›</b></span><small>${a.name} → ${b.name} · ${r.ship?r.ship.goods+' '+round(shipProgress(r.ship)*100)+'%':fullNumber(round(laneLength(r)))+' 海里'}</small></button>`
}
function routesPanel(w){
 let lanes=w.lanes.filter(r=>(laneFilter==='全部'||(laneFilter==='通航'?!seaBlocked(r)&&laneStatus(r)!=='封港':laneFilter==='受阻'?seaBlocked(r)||laneStatus(r)==='封港':laneStatus(r)===laneFilter))&&(!searchTerm||fleetTitles[r.id].includes(searchTerm)||[province(r.a),province(r.b)].some(c=>[countryName(c.owner),c.name,locArea(c).name].some(v=>v.includes(searchTerm)))))
 return `<div class="stateHero" style="--hue:#6bcfcc"><strong>七海航路</strong>　${geo.ports.size} 港 · ${w.lanes.length} 条航线<br>累计完成 ${fullNumber(w.ocean.arrivals)} 次贸易，${w.ocean.raids} 次远征</div>
 <p>白帆载货，红帆出征。点击船只可以跟随航行、查看货舱，或向海面降下神迹。</p>
 ${cta('world','shipping','在地图上看航线',true)}
 ${picks(['全部','通航','受阻','风暴'],'lanefilter',laneFilter)}
 ${lanes.map(laneRow).join('')||'<p>暂无符合条件的航线。</p>'}`
}
const spellCosts=[7,10,9,5,8,16]
const offeringButton=(k,label,desc,locked=false)=>`<button data-ritualstate="${k}" class="ballot" ${locked||S.divine.mana<spellCosts[k]||S.continent.cool>S.time?'disabled':''}><span>${label}<b>✦ ${spellCosts[k]}</b></span><small>${desc}</small></button>`
const cooldownText=w=>w.cool>S.time?`<div class="notice">${w.spells.length?'神谕已送出，约 '+durationLeft(w.spells[0].at)+'后显迹。':'神力恢复中，还需 '+durationLeft(w.cool)+'。'}</div>`:''
function voyagePanel(w,r){
 if(!r)return routesPanel(w)
 let q=r.ship,a=province(q?.from??r.a),b=province(q?.to??r.b),d=laneTreaty(r)
 return backs('world','routes','全部航线')+`<div class="stateHero" style="--hue:#7ccac2"><div class="split"><strong>${fleetTitles[r.id]}号</strong><small>${laneStatus(r)}</small></div>
 ${locArea(a).name} · ${a.name} → ${locArea(b).name} · ${b.name}<br>全程 ${fullNumber(round(laneLength(r)))} 海里　累计到港 ${r.cycles} 次</div>
 <div class="split">${cta('chart',r.id,'航线全貌',true)}${q?cta('track',r.id,'跟随航船'):cta('locate',a.id,'前往港口')}</div>
 ${q?stat('航程',100*shipProgress(q))+`<p>${countryName(q.flag)}的船长${q.captain}，正运送 ${round(q.load*(1-q.loss))} 份${q.goods}，约 ${durationLeft(q.end)}后抵达${b.name}。${q.loss?'遇险减载 '+round(q.loss*100)+'%。':''}</p>`:'<p>'+(!seaBlocked(r)&&d?.trust>=-33?'正在靠港补给，准备下一航次。':'等待通航条件恢复。')+'</p>'}
 ${d?.war?'<p>两国正在交战，货船可能空手返航。</p>':''}
 ${r.storm>S.time?'<p>风暴还将持续 '+durationLeft(r.storm)+'。</p>':''}
 ${r.calm>S.time?'<p>星光护航还将持续 '+durationLeft(r.calm)+'。</p>':''}
 <h3>两岸港口</h3>${cityRows([a,b],true)}
 <h3>海上神迹 · 剩余 ${S.divine.mana} 神力</h3>${cooldownText(w)}
 ${offeringButton(3,'星光护航','两小时后风浪平息，航道加速并免受风暴三天。')}
 ${offeringButton(4,'唤起风暴','两小时后封锁航路两天，在途货船减载，远征军受阻。')}
 <h3>航海日志</h3><p>${r.last}</p>
 ${w.portLog.filter(e=>e.id===r.id&&e.msg!==r.last).slice(0,5).map(e=>`<p>第 ${day(e.time)} 天 · ${e.msg}</p>`).join('')}`
}
function battlePanel(w){
 let list=w.edges.filter(e=>e.war).sort((a,b)=>(b.war.to===lightCity)-(a.war.to===lightCity)||b.war.lane-a.war.lane)
 return `<div class="notice">${coalitionPanel(w)}陆上战线 ${list.filter(e=>!(e.war.lane>=0)).length} · 渡海远征 ${list.filter(e=>e.war.lane>=0).length}<br><small>城防、补给、风暴与援军都会影响胜负。首都失守将迁都，失去最后一城后仍可能复国。</small></div>`+
  list.map(e=>{
   let f=e.war,src=province(f.from),dst=province(f.to)
   return `<div class="warCard"><b>${f.lane>=0?'⚓︎ ':'⚔ '}${countryName(f.attacker)} → ${countryName(f.defender)}</b><p>${f.banner||"远征军"} · ${f.general} · ${f.reason||"交战"}<br>${src.name}　→　${dst.name}${dst.capital?' · 首都':''}<br>远征军 ${fullNumber(f.count)}　守军 ${fullNumber(dst.guard)}</p>
   ${cta("report",f.serial,"战役沙盘 · 赈济与调停")}${cta("field",dst.id,"进入战场 · "+campaignName(f),true)}${stat(f.lane>=0?'渡海':'行军',100*shipProgress(f))}<small>距攻城还有 ${durationLeft(f.end)}</small>
   <div class="split">${f.lane>=0?cta('chart',f.lane,'查看远征',true):cta('locate',dst.id,'查看战线',true)}${cta('city',dst.id,'前往城内')}</div></div>`
  }).join('')+'<h3>近期战报</h3>'+w.history.filter(e=>['易主','停战','守城','进军','远航','覆亡','复国','迁都'].includes(e.type)).slice(0,16).map(e=>`<button class="ballot" data-city="${e.city}"><small>第 ${day(e.time)} 天</small>${e.msg}</button>`).join('')
}
function edictPanel(w,i){
 let n=nation(i)
 return backs('nation',i,'返回王廷')+stateCard(i)+`<h3>国家神迹 · 剩余 ${S.divine.mana} 神力</h3>
 <p>降临需要两小时。国家与海上神迹共用一天冷却。</p>
 ${cooldownText(w)}${n.capital<0?offeringButton(5,'点燃故国之火','故都将再次升起旧旗，流亡的王廷重获立足之地。'):
 offeringButton(0,'赐予丰年','补充 3,600 份国粮，改善各郡补给。')+offeringButton(1,'停战钟声','召回各线远征军，缔结临时休战。')+offeringButton(2,'凶星降临','削弱国家稳定与各郡民心，可能引发叛离。')}`
}
function godAtlas(w){
 if(worldTab==='charter')return backs('world','creator','返回造物主')+`<h3>七海公约</h3><p>自由航行时各国自行决定通商与远征。顺风令加快新航次，停战令召回海上远征军并阻止新的渡海战争。</p>
 ${picks(['自由航行','顺风令','停战令'],'sealaw',({free:'自由航行',winds:'顺风令',peace:'停战令'})[w.seaLaw])}
 <h3>远洋风暴</h3><p>改变新风暴的频率。夏季的风浪通常更大。</p>
 ${picks(['风平浪静','寻常','狂风季'],'climat',({calm:'风平浪静',ordinary:'寻常',wild:'狂风季'})[w.climate])}
 <h3>万物法则</h3><p>季节长度、土地收成与冲突倾向也会影响各洲。</p>${cta('open','laws','季节、收成、冲突与居民法则')}`
 let t=chosenCountry
 return `<div class="stateHero" style="--hue:#e1b959"><strong>✦ ${S.divine.mana} / ${S.divine.limit}</strong>　${S.divine.name||'无名的神'}<br>${S.divine.mood} · 祈祷、感恩和新的一天带来神力</div>
 ${cooldownText(w)}
 ${cta("world","pantheon","七种神格与教派",true)}<h3>王廷神谕</h3><p>从地图上选择一国的城堡，赐予丰年、止战或动摇民心。故国覆亡后还能点燃复国之火。</p>
 ${cta('edictfor',t,'向'+countryName(t)+'显迹',true)}
 ${cta('world','states','选择其他国家')}
 <h3>海上神迹</h3><p>选择船队，赐下三天星光护航，或让风暴封锁航道。</p>
 ${cta('world','routes','选择一条航线')}
 ${cta('world','charter','修改世界法则与七海公约')}
 ${appealsPanel(w)}<h3>故乡神殿</h3><p>回到原来的村落，给居民托梦，听取他们的祈祷。</p>
 <div class="split">${cta('shrine','powers','显迹与托梦')+cta('shrine','notes','神之笔记')}</div>`
}
function entryRow(e){
 return `<div class="story"><small><b>${e.type}</b> 第 ${day(e.time)} 天 · ${clockText(e.time)}</small><br>${e.msg}${e.city>=0?'<button class="inlineLink" data-city="'+e.city+'"> 前往 ›</button>':''}</div>`
}
function historyPanel(w){
 let a=w.chapters,head=`<div class="stateHero" style="--hue:#e2b461"><strong>${ageTitle()}</strong>　 第 ${Math.floor(seasonNumber()/4)+1} 年<br>${w.revision} 次易主 · ${w.states.reduce((s,n)=>s+n.falls,0)} 次覆亡 · ${w.states.reduce((s,n)=>s+n.rebirth,0)} 次复国</div>
 <div class="split">${cta('world','epochs','疆域变迁',true)}${cta('world','postcard','导出世界长图')}</div>
 ${brief11(w)}
 ${w.journey?'<div class="notice">'+w.journey+'</div>':''}
 ${w.returned?'<div class="notice">'+w.returned+'</div>':''}
 ${picks(['大事','全部','季报','奇观','关注','航海'],'logmode',logMode)}`
 if(logMode==='奇观')return head+wondersPanel(w)
 if(logMode==='季报')return head+(a.map(c=>`<div class="story"><small>第 ${Math.floor(c.s/4)+1} 年 ${seasons[c.s%4]} · ${c.states} 国 · ${fullNumber(c.pop)} 人</small><br>${c.msg}</div>`).join('')||'<p>本季结束后，第一份世界季报将在这里出现。</p>')
 if(logMode==='航海')return head+w.portLog.map(e=>`<button class="ballot" data-lane="${e.id}"><small>第 ${day(e.time)} 天</small>${e.msg}</button>`).join('')
 let rows=logMode==='大事'?w.highlights:logMode==='关注'?w.fables:w.history
 return head+(rows.map(entryRow).join('')||'<p>在王廷页关注国家，这里将记录相关事件。</p>')
}

// A self-contained keepsake. Render at a fixed print size, independently of the player's zoom.
function exportWorld(){
 let w=S.continent,width=1600,height=1760,c=layer(width,height),ctx=c.getContext('2d')
 prepareLand();territorialMap()
 function write(str,x,y,size,color='#ffedc5',align='left',weight=700){
  ctx.fillStyle=color;ctx.font=weight+' '+size+'px "Microsoft YaHei",sans-serif'
  ctx.textAlign=align;ctx.fillText(str,x,y)
 }
 function rule(y){
  ctx.fillStyle='#c9a66b';ctx.fillRect(65,y,1470,2)
 }
 ctx.fillStyle='#112f42';ctx.fillRect(0,0,width,height)
 ctx.lineWidth=3;ctx.strokeStyle='#cbac6f';ctx.strokeRect(20,20,1560,1720)
 ctx.strokeStyle='#487074';ctx.lineWidth=1;ctx.strokeRect(28,28,1544,1704)
 write('苔 风 谷   /   七 海 纪 元',70,85,25,'#efbd72')
 write(S.title+' · 世界舆图',68,160,57)
 write(ageTitle()+'   /   第 '+day()+' 天   /   '+seasons[phase()]+'季',1530,115,28,'#b5e5da','right')
 rule(197)
 let x0=64,y0=219,z=1472/CW
 for(let img of [baseLand,politicalLand])ctx.drawImage(img,x0,y0,1472,828)
 for(let r of w.lanes){
  ctx.beginPath()
  pathAtSea(ctx,r,(x,y)=>[x0+x*z,y0+y*z])
  ctx.lineWidth=1.5;ctx.setLineDash([3,4]);ctx.strokeStyle='#d6f3e681';ctx.stroke();ctx.setLineDash([])
  if(!r.ship)continue
  let p=shipLocation(r,r.ship)
  drawBoat(ctx,x0+p.x*z,y0+p.y*z,.48,r.ship.flag,p.dir)
 }
 for(let n of w.states)if(n.capital>=0){
  let c=seat(n.id);ctx.drawImage(stronghold(2,n.id),x0+c.x*z-13,y0+c.y*z-24,26,28)
 }
 for(let a of regions)mapText(ctx,x0+a.x*z,y0+a.y*z,a.name,26,'#fff2c2','#173041',5)
 compass(ctx,1480,991,1)
 rule(1066)
 let stats=[['现存国家',territoryCount()],['城市',w.cities.length],['村落',w.cities.reduce((s,a)=>s+a.hamlets.length,0)],['人口',fullNumber(peopleOf(w.cities))],['易主',fullNumber(w.revision)],['船队抵港',fullNumber(w.ocean.arrivals)]]
 for(let [j,[key,value]] of stats.entries()){
  let x=190+243*j
  write(key,x,1124,24,'#a9d2c9','center')
  write(String(value),x,1170,35,'#ffda8f','center')
 }
 rule(1213)
 write('疆 域 前 五',78,1279,30,'#e6bd73')
 write('七 海 纪 事',716,1279,30,'#e6bd73')
 w.states.map(n=>[n,landsOf(n.id).length]).sort((a,b)=>b[1]-a[1]).slice(0,5).forEach(([n,count],i)=>{
  let y=1348+61*i
  ctx.fillStyle=dynasties[n.id][4];ctx.fillRect(80,y-23,20,22)
  write(countryName(n.id),120,y,26);write(count+' 城',412,y,24,'#9aceca','right')
  write(miniNumber(inhabitants(n.id))+' 人',627,y,24,'#ffdfa3','right')
 })
 let logs=[...w.highlights,...w.history.filter(e=>!w.highlights.some(t=>t.msg===e.msg))].slice(0,3)
 logs.forEach((e,i)=>{
  let y=1339+i*102
  write('第 '+day(e.time)+' 天    ·    '+e.type,718,y,21,'#91c9c8')
  let rows=[],row=''
  for(let ch of e.msg){if(row.length>=33){rows.push(row);row=''}row+=ch}
  rows.push(row)
  rows.slice(0,2).forEach((t,k)=>write(t,718,y+34+29*k,23,'#ffedc5','left',500))
 })
 rule(1642)
 write('世界种子   '+S.origin,76,1702,24,'#9bc7bf')
 write('第 '+(Math.floor(seasonNumber()/4)+1)+' 年    ·    '+clockText(S.time),1523,1702,24,'#9bc7bf','right')
 c.toBlob(blob=>{
  if(!blob){toast('长图生成失败，请再次尝试');return}
  let link=document.createElement('a')
  link.download=S.title+'-七海纪元-第'+day()+'天.png';link.href=URL.createObjectURL(blob);link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),2500)
 },'image/png')
}

function atlasGuide(w){
 return `<div class="stateHero" style="--hue:#f8c879"><strong>万象新生 · 18.0</strong><br>七洲与星环群岛　${cities18(w.cities)} 座城　${geo.ports.size} 座港</div>
 <h3>执政与工业</h3>
 <p>点「执政」选择国家。蒸汽时代前可选发展重心和科技路线，之后开放产业、市场与议会。单机打开内阁会暂停世界，联机由房主按天推进。回到地图后仍保留执政权，点国名可换国或交还内阁。</p>
 <p>总览会根据本地供需推荐工程。也可以先在市场找短缺商品，到工业页选城市并投资。工厂需要劳工、原料和运力。缺货可以进口，研究蒸汽动力后可改用机器。</p>
 <p>在地图点「产业」可比较各城的工场密度、全国生活水平和十种商品的价格。点开一座城即可查看当地产业、就业和运力。</p>
 <p>议会共 100 席，51 票才可通过法案。增税、失业和高物价会激起不满，注意民间请愿与边境争端。每 28 天结算一次施政成绩。</p>
 ${cta('gov13',-1,'选择执政国',true)}
 <h3>万家灯火</h3>
 <p>点左上方的「家族」翻开手记。可按人名、城名、国家搜索，点「关注家族」就能收到家书。在地图上放大城市，点灯笼可回到这一家。点庭院插画左上角的「两城往来」或「求学路」，能看到笔友住在哪里。</p>
 <p>花 6 点神力赐下信物，约半天送达，两天后可再赠其他家族。每家只能收下一件，后人会继承它。</p>
 <p>托梦消耗 4 点神力，约六小时后有回应。推演到下一代，再看看孙辈，去「传说」找他们留下的故事。推演时七洲一起前进，结束后会暂停。</p>
 ${cta('album12',-1,'翻阅家族志',true)}
 <h3>星球与观影</h3><p>点「星球」并拖动地球，点击陆地进入分洲地图。连续放大至城内，再缩小回到地图。「观影」会自动追踪新闻与战役。「文明」可查看九个时代、英雄家族和神格。</p><h3>看懂世界</h3>
 <p>点洲名放大，滑动或拖动地图平移，滚轮或双指缩放。点小地图快速跳转。按 G 或点「全图」回到世界。</p>
 <p>大城堡是首都，小城堡是郡城。点首都查看王廷，选择「势力图」，就能辨认本土、海外领地、盟友和敌国。用「诸国」搜索国名、君主或城名。</p>
 <h3>海上的帆船</h3>
 <p>白帆运货，红帆远征，漩涡表示风暴。打开「航线」再点船只，可跟随航船、查看货物与两岸港口。点「神迹」能改变远洋公约。</p>
 <h3>如何使用神力</h3>
 <p>点「神迹」选择目标。对王廷可以赐福、止战或动摇民心，对船队可以护航或降下风暴。国家与航海神迹共享一天冷却，恢复时间流动后约两小时显迹。</p>
 <p>进入城市点带星号的名字，可向这位居民托梦。他们可能照做，也可能把话传给笔友。到「故乡」可了解其他居民的记忆、家谱和神格信仰。</p>
 <h3>见证兴衰</h3>
 <p>空格暂停或继续。点「时光」可推演数季或数年。点「变迁」播放历次易主和迁都。回看期间世界暂停，地图会回到当时的疆界。史册会保留最近 2,800 次易主、60 份季报和重要纪事。</p>
 <p>城市和村庄采用人口统计，每城有一位具备性格和记忆的居民。街上其他行人用于表现繁忙程度。故乡的三个村庄仍逐人模拟。</p>
 <h3>保留历史</h3>
 <p>自动存档只保存在当前浏览器中。换设备、移动文件或清理浏览器数据前，请在设置里导出存档。史册能另存当日世界长图。</p>
 <div class="split">${cta('world','globes','探索七洲',true)}${cta('world','creator','使用神力')}</div>`
}

function wondersPanel(w){
 return '<p>当一国掌握经纬海图，国库充足，便有机会在首都兴建本洲奇观。每洲一座，随城市易主，为所在国增加稳定。</p>'+regions.map(r=>{
  let c=geo.areas[r.id].find(c=>c.wonder!=null)
  return c?`<div class="zoneCard"><div class="split"><b>${monuments[r.id]}</b><small>${r.name}</small></div><div class="split">${cta('enter',c.id,'参观 · '+c.name,true)}${cta('locate',c.id,'定位')}</div></div>`:`<p><small>${r.name} · ${monuments[r.id]} ／ 尚未建成</small></p>`
 }).join('')
}
