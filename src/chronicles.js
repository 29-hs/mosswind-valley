// Long-lived records sit above the short rolling world log.
const stages=['石器时代','农业时代','青铜时代','封建时代','大航海时代','工业时代','电气时代','信息时代','太空时代']
const discoveries=['篝火营地','灌溉农场','青铜工坊','封建城堡','经纬海图','蒸汽铁路','城市电网','信息网络','轨道空间站']
const monuments=['千穗水渠','永昼星塔','万木书廊','太阳之门','明月长桥','云上天坛','黑石巨像','七彩灯塔']
function rememberWorld(type,msg,city){
 const w=S.continent
 if(['复国','覆亡','迁都','开海','奇观','革命','分裂','圣战','天灾','纪元','神谕','新法'].includes(type)){
  w.highlights.unshift({type,msg,city,time:S.time})
  if(w.highlights.length>140)w.highlights.pop()
 }
 if(city>=0&&w.watch.includes(province(city).owner)){
  w.fables.unshift({type,msg,city,time:S.time,country:province(city).owner})
  if(w.fables.length>60)w.fables.pop()
 }
}
function advanceCulture(n,owned){
 const w=S.continent
 n.insight=(n.insight||0)+discoveryRate(n,owned)*(early15(n)&&n.path15===2?1.6:1)
 let thresholds=techCost,k=n.culture||0
 if(k<8&&n.insight>=thresholds[k+1]){
  n.culture=k+1
  nextEra15(n,owned)
  if(!w.milestones.some(m=>m.level===k+1)){
   w.milestones.push({level:k+1,id:n.id,time:S.time})
   worldLine('纪元',countryName(n.id)+'率先建成'+discoveries[k+1]+'，世界步入'+stages[k+1]+'。',n.capital)
  }
  if(k>=3&&n.gold>3200){
   let c=seat(n.id),zone=c.region
   if(!w.states.some(v=>v.monument===zone)){
    n.gold-=1600;n.monument=zone;c.wonder=zone;n.honour+=15
    worldLine('奇观',countryName(n.id)+'在'+c.name+'落成'+monuments[zone]+'，四方工匠前来观摩。',c.id)
   }
  }
 }
 if(owned.some(c=>c.wonder!=null))n.stability=Math.min(100,n.stability+1)
}
function recordEra(){
 let w=S.continent
 if(seasonNumber()<w.nextSeason)return
 w.nextSeason=seasonNumber()+1
 let since=w.chapters[0]?.time??w.expanded
 let rank=w.states.map(n=>({i:n.id,count:landsOf(n.id).length})).sort((a,b)=>b.count-a.count)
 const switches=w.changes.filter(c=>c.time>since)
 let key=w.highlights.find(e=>e.time>since)
 let arrivals=w.ocean.arrivals-(w.chapters[0]?.sum||0)
 let msg=countryName(rank[0].i)+'坐拥 '+rank[0].count+' 座城，疆域居首。'+(switches.length?'这一季有 '+switches.length+' 次城池易主。':'各国守住了旧有的边界。')+arrivals+' 支船队抵达彼岸。'
 if(key)msg+=' '+key.msg
 w.chapters.unshift({time:S.time,s:seasonNumber()-1,sum:w.ocean.arrivals,msg,leader:rank[0].i,states:w.states.filter(s=>s.capital>=0).length,pop:w.cities.reduce((a,c)=>a+ppl(c),0)})
 if(w.chapters.length>60)w.chapters.pop()
}
function harbourEcho(i,report,q){
 if(typeof locals==='undefined')return
 let p=wp(locals(i))
 if(!p)return
 let text=report+' 我从船长'+q.captain+'那里听说了远方的风俗。'
 memory(p,text);ledger(i).lore+=1
 if(q.grain)ledger(i).food+=3
 news(names[p.id]+'带回远洋商队的消息。','book',p.id)
}
function seaPrayer(r,k){
 let w=S.continent,sail=r.ship,n=fleetTitles[r.id]
 if(k===3){
  r.calm=S.time+3*1440;r.storm=0
  if(sail){
   sail.loss=0
   let t=shipProgress(sail),dt=round((sail.end-sail.at)*.55)
   sail.at=S.time-round(dt*t);sail.end=sail.at+dt
  }
 }else{
  r.calm=0;r.storm=S.time+2*1440;w.ocean.storms++
  if(sail){
   let t=shipProgress(sail)
   sail.loss=.5;sail.at-=round(950*t);sail.end+=round(950*(1-t))
  }
 }
 let msg='「'+n+'号」的水手'+(k===3?'看见一道星光照亮航道，风平浪静。':'看见海上涌起黑云，航线被迫封闭。')
 shippingNews(r,msg);worldLine('神谕',msg,r.a)
}
function continentalTick(){
 const w=S.continent
 if(S.time%1440===480)imperialDay()
 if(S.time%15!==0)return
 if(w.clans)post12(w)
 if(w.archive)diplomacy10(w)
 for(let e of w.edges)if(e.war&&S.time>=e.war.end)settleWar(e)
 shippingTick();deliverWhispers(w);ageTick(w)
 for(let q of w.spells.filter(q=>q.at<=S.time)){
  if(q.k===3||q.k===4){let lane=activeRoute(q.id);seaPrayer(lane,q.k);for(let t of [lane.a,lane.b])witnessMemory(province(t),6,q.k)}
  else{
   let n=nation(q.id)
   if(q.k===5&&n.capital<0)annex(province(n.birthright),n.id)
   if(q.k===0||q.k===5){
    n.grain+=3600;for(let c of landsOf(q.id))c.supply=Math.min(100,c.supply+22)
   }
   if(q.k===1)for(let e of relationsFor(q.id)){
    if(e.b<3){let l=neighbor(e.a,e.b);if(l.war)peace(l,true);borderShift(l,18,'两地收到停战的神谕。')}
    if(e.war)settleWar(e,true);e.trust=clamp(e.trust+23,-100,100);e.until=S.time+4320
   }
   if(q.k===2){n.stability=Math.max(6,n.stability-29);for(let c of landsOf(q.id))c.loyalty=Math.max(1,c.loyalty-24)}
   for(let c of landsOf(q.id))witnessMemory(c,6,q.k)
   if(q.id<3)government(q.id).approval=clamp(government(q.id).approval+(q.k===2?-14:8),0,100)
   worldLine('神谕',countryName(q.id)+(q.k===5?'的流亡者看见故都亮起神火。':['迎来丰年，粮仓重新填满。','召回使节，各条战线上响起停战钟声。','出现不祥的彗星，民心动摇。'][q.k]),seat(q.id).id)
  }
  S.divine.last=S.time;S.divine[[2,4].includes(q.k)?'bad':'good']++;identity()
 }
 w.spells=w.spells.filter(q=>q.at>S.time)
}
