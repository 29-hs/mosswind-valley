// Public contracts buy real cargo. Independent merchants only arbitrage nearby
// markets and leave a domestic reserve. Both observe blockades and storms.
const tariff13=m=>[0,.075,.16][m.politics[2]]
function passage13(a,b){
 if(a===b||nation(a)?.capital<0||nation(b)?.capital<0)return '无口岸'
 let e=pairOf(a,b)
 if(!e)return '无通路'
 if(e.war)return '交战'
 if(e.embargo>S.time)return '封锁'
 if(e.border)return '陆路'
 if(!e.ocean)return '断航'
 return S.continent.lanes.some(r=>!seaBlocked(r)&&((province(r.a).owner===a&&province(r.b).owner===b)||(province(r.b).owner===a&&province(r.a).owner===b)))?'海路':'风暴'
}
const canPass13=kind=>kind==='陆路'||kind==='海路'
function compact13(a,b){
 return S.continent.market.pacts.some(p=>p.until>day()&&(p.a===a&&p.b===b||p.a===b&&p.b===a))
}
function price13(from,to,k){
 let a=nation(from).cab,b=nation(to).cab,free=compact13(from,to)
 return {p:Math.max(1,round((a.price[k]+b.price[k])*.5)),duty:free?0:tariff13(b),discount:free}
}
function myDeals13(id){return S.continent.market.deals.filter(r=>r.to===id||r.from===id)}
function signDeal13(id,other,k,qty,buy){
 let market=S.continent.market,n=nation(id),m=n.cab
 if(!here13(n)||!nation(other)||!goods13[k]||![3,8,16].includes(qty)||!canPass13(passage13(id,other)))return false
 if(myDeals13(id).length>=m.capacity||market.deals.some(q=>q.k===k&&[q.from,q.to].includes(id)&&[q.from,q.to].includes(other)))return false
 let from=buy?other:id,to=buy?id:other
 market.deals.push({no:++market.serial,creator:id,from,to,k,qty,moved:0,paid:0,msg:'次日结算'})
 post13(n,'贸易','与'+countryName(other)+'签下每日'+(buy?'进口':'出口')+qty+' 批'+goods13[k]+'的合同。')
 return true
}
function endDeal13(n,id){
 let market=S.continent.market,r=market.deals.find(q=>q.no===id)
 if(!r||r.from!==n.id&&r.to!==n.id)return
 market.deals=market.deals.filter(q=>q!==r)
 post13(n,'贸易','终止了与'+countryName(r.from===n.id?r.to:r.from)+'的'+goods13[r.k]+'合同。')
}
function diplomats13(n,i,kind){
 let other=nation(i),e=pairOf(n.id,i),m=n.cab,a=S.continent.market
 if(!other||!e||!here13(n)||!canPass13(passage13(n.id,i)))return
 if(kind==='gift'&&n.gold>=250&&m.power>=8){
  pay13(n,-250,3);pay13(other,250,3);m.power-=8
  e.trust=Math.min(95,e.trust+18)
  if(e.b<3)neighbor(e.a,e.b).score=e.trust
  post13(n,'外交','派出使团拜访'+countryName(i)+'，两国关系改善。')
 }else if(kind==='treaty'&&!compact13(n.id,i)&&e.trust>=15&&m.power>=15){
  m.power-=15
  a.pacts.push({a:n.id,b:i,until:day()+28})
  post13(n,'通商','与'+countryName(i)+'签订 28 天互市协定，互免关税。',true)
 }
}
function shipOrder13(q){
 let a=nation(q.from),b=nation(q.to),x=a.cab,y=b.cab,k=q.k,way=passage13(a.id,b.id)
 q.moved=0;q.paid=0;q.msg=way
 if(!canPass13(way))return
 let quote=price13(q.from,q.to,q.k),p=quote.p
 let hold=q.creator===q.from?.22:.62,available=Math.max(0,x.stock[k]-x.want[k]*hold)
 let maxPay=Math.floor(Math.max(0,b.gold-(q.creator===q.to?0:350))/p)
 let intake=q.creator===q.to?q.qty:Math.max(0,Math.ceil(y.want[k]*2.45-y.stock[k]))
 let qty=Math.min(Math.floor(available),maxPay,q.qty,intake)
 if(qty<=0){q.msg=maxPay<1?'买方缺金':intake<1?'买方库存充足':'卖方缺货';return}
 let cost=qty*p
 x.stock[k]-=qty;x.sell[k]+=qty;y.stock[k]+=qty;y.buy[k]+=qty
 b.gold-=cost;a.gold+=cost;y.trade-=cost;x.trade+=cost
 q.paid=cost;q.moved=qty;q.msg=qty<q.qty?(maxPay<q.qty?'买方限付':'部分交货'):way+'交割'
 let e=pairOf(a.id,b.id);e.trade+=cost
 if(day()%5===0)e.trust=Math.min(95,e.trust+1)
}
function exchange13(w){
 let a=w.market
 a.pacts=a.pacts.filter(p=>p.until>day()&&!pairOf(p.a,p.b)?.war)
 for(let n of w.states){n.cab.trade=0;n.cab.duties=0}
 for(let q of a.deals)shipOrder13(q)
 for(let e of w.edges){
  if(!e.border&&!e.ocean||e.war||e.embargo>S.time||e.trust< -32)continue
  let a=nation(e.a),b=nation(e.b)
  if(early15(a)||early15(b)||a.capital<0||b.capital<0||!e.border&&!canPass13(passage13(a.id,b.id)))continue
  let free=compact13(a.id,b.id),left=(free?9:e.pact?6:3)+Math.min(4,Math.floor(a.cab.active[10]+b.cab.active[10]))
  for(let j=0;j<10&&left>0;j++){
   let k=(e.a+e.b+day()+j)%10
   let [x,y]=a.cab.price[k]<b.cab.price[k]?[a.cab,b.cab]:[b.cab,a.cab]
   let tariff=free?0:tariff13(y)
   if(x.price[k]*(1.09+tariff)>=y.price[k])continue
   let q=Math.floor(Math.min(left,x.stock[k]-1.15*x.want[k],2.2*y.want[k]-y.stock[k]))
   if(q<=0)continue
   left-=q;x.stock[k]-=q;y.stock[k]+=q;x.sell[k]+=q;y.buy[k]+=q
   y.duties+=round(q*x.price[k]*tariff);e.trade+=round(q*x.price[k])
  }
 }
}
function assess13(m,initial=false){
 let u=m.pop/1000,solved=[],flow=0
 for(let k=0;k<10;k++){
  let need=m.demand[k],qty=Math.min(need,m.stock[k])
  solved[k]=need>0?qty/need:1
  if(!initial)m.stock[k]-=qty
  m.use[k]+=qty
  let want=m.want[k]+m.sell[k],avail=m.out[k]+m.buy[k],pile=m.stock[k],base=prices13[k]
  let ratio=(want-avail)/Math.max(want,avail,.3),abundance=clamp(pile/Math.max(1,want),0,5)
  let desired=base*clamp(1+.76*ratio+(1.58-abundance)*.093,.48,2.25)
  m.price[k]=fix13(initial?desired:m.price[k]*.62+desired*.38)
  let cap=Math.max(13,10*want,5*avail,.28*u)
  m.stock[k]=fix13(Math.min(cap,pile*(initial?1:k===0?.97:.995)))
  m.use[k]=fix13(m.use[k]);m.want[k]=fix13(m.want[k]);m.out[k]=fix13(m.out[k])
  flow+=Math.max(0,m.out[k]*m.price[k]-(m.raw[k]||0)*m.price[k])
 }
 m.cover=solved.map(x=>round(x*100))
 m.short=round(100*(.54*(1-solved[0])+.23*(1-solved[7])+.13*(1-solved[3])+.1*(1-solved[1])))
 m.cost=round(40+60*(.43*m.price[0]/prices13[0]+.22*m.price[7]/prices13[7]+.12*m.price[1]/prices13[1]+.13*m.price[3]/prices13[3]+.06*m.price[5]/prices13[5]+.04*m.price[6]/prices13[6]))
 // Residents without a factory job work in smallholdings and informal trades.
 let industry=clamp(m.jobs/(m.pop*.47),0,1),wages=9.6+industry*8.6+(m.politics[0]?1.35:0)+m.literacy*.021
 let tax=rates13[m.tax],stress=m.pollution*(m.tech.includes(4)?.012:.03)
 let living=clamp((wages*(1.17-tax)+m.relief*1.25+(m.politics[3]?1.35:0))*100/Math.max(66,m.cost)-m.short*.112-stress-(m.war?.84:0),2,38)
 m.sol=fix13(initial?living:m.sol*.76+living*.24)
 m.wage=fix13(wages)
 m.unemployed=Math.min(Math.max(0,Math.floor(m.pop*.47)-m.jobs),round(m.pop*.47*(.025+(1-industry)*.065+Math.min(.12,m.short*.0015)+(m.strike>day()?.06:0))))
 m.solGroup=[-.7,-1.25+(m.politics[0]?2.3:0),8.5+(m.politics[4]?-2:1),3+m.edu,1.3*m.arms].map(diff=>fix13(clamp(m.sol+diff,1,49)))
 m.cashflow=round(flow)
 delete m.raw;delete m.demand
}
function forecast13(n){
 let m=n.cab,u=m.pop/1000
 let tax=round(m.gdp*S.continent.plus.mod.income/100*rates13[m.tax]*(m.politics[4]?1.115:1)),tariff=m.duties||0
 let education=round(u*(.16+.51*m.edu+(m.politics[1]?.42:0))+m.levels[11]*25)
 let care=round(u*(m.relief*.47+(m.politics[3]?.45:0)+(m.politics[0]?.2:0)))
 let arms=round(m.troops*(.005+m.arms*.01)*(m.war?1.3:1))
 let admin=round(u*.32+m.levels[10]*29+8)
 let interest=Math.ceil(m.credit*(m.tech.includes(5)?.003:.006))
 return [tax,tariff,m.trade||0,-education,-care,-arms,-admin,-interest,-m.aidCost]
}
// Track once-only movements separately from the running cost of government.
function pay13(n,delta,i){
 n.gold+=delta
 let m=n.cab
 m.pending??=empty13(5);m.pending[i]+=delta
}
function projection13(n){
 let m=n.cab,costs=forecast13(n)
 let deals=myDeals13(n.id),net=0
 for(let q of deals){
  if(!canPass13(passage13(q.from,q.to)))continue
  let p=price13(q.from,q.to,q.k).p
  let volume=q.msg==='次日结算'?q.qty:q.moved
  net+=(q.from===n.id?1:-1)*p*volume
 }
 costs[2]=net
 return round(countVotes13(costs)+(m.recurring??m.budget[9]))
}
function budget13(n,initial){
 let m=n.cab,t=forecast13(n),net=t.reduce((a,v)=>a+v,0)-t[2]
 let base=initial?-round(m.troops*.041):n.gold-m.cash-t[2]
 if(!initial){
  net-=m.owed||0;m.owed=0
  let need=net+n.gold
  if(need<0){
   let debt=Math.min(Math.max(0,borrowLimit13(m)-m.credit),-need)
   m.credit+=debt;m.pending??=empty13(5);m.pending[1]+=debt
   if(debt< -need){
    if(!m.defaulted)post13(n,'财政','信贷用尽，政府欠薪引发抗议。请调高税率或削减支出。',true)
    m.defaulted=true;m.anger=Math.min(100,m.anger+5);n.stability=Math.max(5,n.stability-4)
    m.pending[1]+=-need-debt
   }
  }else m.defaulted=false
  n.gold=clamp(n.gold+net,0,1e7)
  m.balance=n.gold-m.cash;n.income=m.balance
  base=m.balance-t.reduce((a,v)=>a+v,0)
  m.cash=n.gold
 }else m.balance=base+net+t[2]
 m.budget=t.concat(base)
 let ledger=initial?[0,0,0,0,base]:(m.pending||empty13(5))
 m.ledger=ledger.concat(base-countVotes13(ledger))
 m.pending=empty13(5)
 let usual=m.ledger[4]+m.ledger[5]
 m.recurring=initial||!Number.isFinite(m.recurring)?usual:round(.6*m.recurring+.4*usual)
}
const borrowLimit13=m=>Math.max(2000,round(m.gdp*2))
function nationImpact13(n,towns){
 let m=n.cab
 let warNeed=m.war?3:1
 if(m.cover[0]<70)n.grain=Math.max(0,n.grain-round(m.pop*.0006))
 else if(m.price[0]<4.3)n.grain=Math.min(60000,n.grain+round(m.pop*.00045))
 n.reserve=clamp(n.reserve+round(((m.cover[9]-70)*.34+(m.arms-1)*13)*warNeed),0,16000)
 n.stability=clamp(n.stability+(m.anger>70?-4:m.anger>48?-2:m.sol>=17?1:0),5,100)
 let workers=m.active.reduce((s,v)=>s+v,0)
 m.private=Math.min(30000,m.private+Math.floor((.007*m.gdp+workers*.45+m.margin.reduce((s,v,k)=>s+Math.max(0,v)*m.active[k],0)*.06)*(m.tech.includes(5)?1.65:1)*(m.politics[4]?.8:1)))
 for(let c of towns){
  c.supply=clamp(c.supply+(m.cover[0]<70?-3:m.sol>17?1:0),0,100)
  c.loyalty=clamp(c.loyalty+(m.anger>65?-3:m.sol>18?1:0),0,100)
  if((day()+c.id)%4===0){
   let s=c.soul
   s.wealth=clamp(s.wealth+round((m.sol-14)/3),0,99999)
   if(m.short>=30&&tracked12(c)&&!s.family.log.some(v=>v[1]===28&&v[2].includes('集市上')))trace12(c,28,'集市上的货架空了不少。我们把日常开支又算了一遍。')
  }
 }
}
function migrate13(n,towns){
 if((day()+n.id)%4!==0||towns.length<2)return
 let origin,destination,lo=.49,hi=.66
 for(let c of towns){
  if(c.ruin)continue
  let rate=c.hired/Math.max(1,workerCap13(c))
  if(c.urban>1600&&rate<lo){origin=c;lo=rate}
  if(c.supply>35&&c.urban<199800&&rate>hi){destination=c;hi=rate}
 }
 if(!origin||!destination)return
 let size=Math.min(180,Math.floor(origin.urban*.021),round((hi-lo)*135+(destination.vacant?40:0)))
 if(size<15)return
 origin.urban-=size;destination.urban+=size
 let m=n.cab
 m.move=[day(),origin.id,destination.id,size];m.movers=(m.movers||0)+size
 caravan8(origin,destination,2,size)
 if(here13(n)&&(!m.lastMove||day()-m.lastMove>=16)){
  m.lastMove=day()
  let line=size+' 人从'+origin.name+'迁到'+destination.name+'，找工的队伍排到了站外。'
  post13(n,'迁居',line,false,destination.id)
  if(tracked12(destination)||destination.capital)trace12(destination,28,'邻家腾出了空房，租给了从'+origin.name+'来做工的人。')
 }
}
function history13(n){
 let m=n.cab
 m.record.push([day(),m.gdp,m.sol,n.gold,m.anger,m.jobs,...m.price])
 if(m.record.length>(m.led?56:9))m.record.shift()
}
function preIndustry15(n){
 let m=n.cab
 m.pop=inhabitants(n.id);m.troops=armySize(n.id);m.balance=n.income||0
 m.cash=n.gold;m.capacity=m.unemployed=m.pollution=m.aidCost=m.rate=0
 m.cover=empty13(10,100);m.groups=empty13(5);m.solGroup=empty13(5);m.budget=empty13(10)
}
function industryDay13(w,initial=false){
 let a=w.market
 if(!a||!initial&&a.latest===day())return
 a.latest=initial?day(S.time-480):day()
 if(!initial)resolvePlays13(w)
 let states=w.states,areas=states.map(()=>[])
 for(let c of w.cities)areas[c.owner].push(c)
 let alive=states.filter(n=>areas[n.id].length&&!early15(n))
 for(const n of states)if(early15(n))preIndustry15(n)
 for(let n of alive)produce13(n,areas[n.id],initial)
 if(!initial)exchange13(w)
 for(let n of alive){
  let m=n.cab,towns=areas[n.id],mine=here13(n)
  if(!initial){
   if(!mine)cabinetAI13(n,towns)
   if((m.auto||!mine)&&m.privateAt<=day()&&m.queues.length<2&&m.private>630){
    if(invest13(n,towns,true))m.privateAt=day()+12
   }
   buildDay13(n);research13(n,m.active[11])
  }else m.rate=fix13(1.25+m.edu*.66+Math.min(5,m.active[11])*.7+m.literacy*.018)
  assess13(m,initial);budget13(n,initial)
  assembly13(n,towns,initial)
  if(!initial){nationImpact13(n,towns);migrate13(n,towns)}
  history13(n)
  if(mine&&!initial)mandate13(n)
 }
}


const pressureNames13=['边界争端','通商要求','索取赔款']
function playFor13(id){return S.continent.market.plays.find(p=>p.from===id||p.to===id)}
function strength13(n){
 let allies=relationsFor(n.id).filter(e=>e.pact&&!e.war&&nation(warSide(e,n.id)).capital>=0)
 return round((armySize(n.id)+allies.length*850+Math.min(n.gold/4,3800))*(.7+(n.cab.cover?.[9]??65)*.002+n.cab.arms*.105))
}
function contest13(from,to,type){
 if(!type&&to.culture>=10&&wr(4)!==0)return false
 let w=S.continent,a=w.market,e=pairOf(from.id,to.id)
 if(!e||e.war||e.treaty>S.time||e.until>S.time||from.capital<0||to.capital<0||playFor13(from.id)||playFor13(to.id)||compact13(from.id,to.id))return false
 if(!type&&(a.plays.length>=7||here13(from)||from.reserve<750||from.fatigue>=77))return false
 if(type&&(!here13(from)||from.cab.power<20||!canPass13(passage13(from.id,to.id))))return false
 if(type){from.cab.power-=20;e.trust=Math.max(-95,e.trust-20);e.pact=false}
 let q={no:++a.serial,from:from.id,to:to.id,type,end:day()+4}
 a.plays.push(q)
 for(let n of [from,to])post13(n,'交涉',countryName(from.id)+'向'+countryName(to.id)+'提出「'+pressureNames13[type]+'」，第 '+q.end+' 天摊牌。',here13(n))
 return true
}
function settlePlay13(q,reply='due',actor=null){
 let a=S.continent.market,x=nation(q.from),y=nation(q.to),e=pairOf(q.from,q.to)
 if(!a.plays.includes(q))return
 let boss=actor||(here13(x)?x:here13(y)?y:null)
 if(reply==='peace'){
  if(!boss||boss.gold<600||boss.cab.power<12)return
  pay13(boss,-600,3);boss.cab.power-=12
  let peer=boss===x?y:x;pay13(peer,600,3)
 }
 if(reply==='withdraw'&&boss!==x)return
 a.plays=a.plays.filter(i=>i!==q)
 if(!e||e.war||x.capital<0||y.capital<0)return
 let sx=strength13(x),sy=strength13(y),result
 if(reply==='peace'||reply==='withdraw'||e.trust>21||compact13(x.id,y.id)){
  e.trust=clamp(e.trust+35,8,95);result=reply==='withdraw'?'要求已撤回，暂缓冲突。':reply==='peace'?'双方接受调解，约定休战十八天。':'两国以和为贵，暂缓冲突。'
 }else if(reply!=='fight'&&sx>sy*1.27){
  if(q.type===1){
   a.pacts.push({a:x.id,b:y.id,until:day()+28});result='两国签下 28 天互市协定。'
  }else{
   let sum=Math.min(y.gold,q.type===2?1350:480)
   pay13(y,-sum,3);pay13(x,sum,3);result=countryName(y.id)+'让步，支付赔款 '+sum+' 金。'
  }
  e.trust=-12
 }else if(reply!=='fight'&&sy>sx*1.18){
  x.cab.power=Math.max(0,x.cab.power-8);e.trust=-15;result=countryName(x.id)+'因实力悬殊而撤回要求。'
 }else if(mobilize(e,x.id)){
  e.trust=-68;result='交涉破裂，军队开赴边境。'
 }else{e.trust=-16;result='边境局势缓和。'}
 if(!e.war){
  e.until=S.time+1440*(reply==='peace'?18:12)
  if(reply==='peace')e.treaty=e.until
  if(e.b<3){let l=neighbor(e.a,e.b);l.score=e.trust;l.truce=e.until}
 }
 for(let n of [x,y])post13(n,'外交',countryName(x.id)+'与'+countryName(y.id)+'的交涉结束。'+result,here13(n))
}
function resolvePlays13(w){
 for(let q of w.market.plays.slice()){
  let e=pairOf(q.from,q.to)
  if(!e||e.war||!e.border&&!e.ocean||nation(q.from).capital<0||nation(q.to).capital<0)w.market.plays=w.market.plays.filter(v=>v!==q)
  else if(q.end<=day())settlePlay13(q)
 }
}

function catchReport13(w,start){
 let id=w.market?.player
 if(id==null||id<0)return ''
 let n=nation(id),m=n.cab,from=day(start),old=m.record.findLast(v=>v[0]<=from)
 let change=old?.[1]>0?'生产总值 '+sign13(round((m.gdp/old[1]-1)*100))+'%，生活水平 '+sign13(m.sol-old[2])+'。':'生活水平 '+fmt13(m.sol)+'。'
 if(early15(n))return countryName(id)+' · '+stages[n.culture]+'，迈向'+stages[n.culture+1]+'的进度为 '+progress16(n)+'%。'
 let item=m.news.find(r=>r[0]>from&&['文明','纪元','表决','施政报告','竣工','发明','罢工','外交','财政'].includes(r[1]))
 let play=playFor13(id)
 return countryName(id)+' 内阁　'+change+(item?item[2]:'')+(play?'边境交涉还有 '+Math.max(0,play.end-day())+' 天。':m.petition?'有一封民间请愿等待答复。':'')
}
function armisticePrice13(e,n){
 let q=e.war
 return q?.attacker===n.id?440:Math.min(1850,610+round((q?.count||0)*.21))
}
function warDecision13(n,id,option){
 let e=pairOf(n.id,id),other=nation(id),m=n.cab
 if(!e||!here13(n)||!other||other.capital<0)return
 if(option==='armistice'&&e.war){
  let fee=armisticePrice13(e,n)
  if(m.power<22||n.gold<fee)return
  let c=province(e.war.to)
  m.power-=22;pay13(n,-fee,3);pay13(other,fee,3)
  e.war.peace=true;settleWar(e,true)
  e.treaty=e.until=S.time+12*1440;e.trust=16
  S.continent.archive.truce++
  if(e.b<3){
   let l=neighbor(e.a,e.b)
   if(l.war)peace(l,true)
   l.truce=e.treaty;l.score=e.trust;e.limited=false
  }
  let line=countryName(n.id)+'支付 '+fee+' 金与'+countryName(id)+'停战十二天。'
  for(let a of [n,other])post13(a,'停战',line,here13(a),c.id)
  trace12(c,28,'城外的军队撤走了。商行又挂出了开门的招牌。')
 }else if(option==='ban'&&m.power>=12&&!compact13(n.id,id)&&canPass13(passage13(n.id,id))){
  m.power-=12;e.embargo=S.time+1440*10;e.trust=Math.max(-95,e.trust-19)
  if(e.b<3)neighbor(e.a,e.b).score=e.trust
  for(let a of [n,other])post13(a,'禁运',countryName(n.id)+'对'+countryName(id)+'实施十天禁运，贸易合同暂停交付。',here13(a))
 }
}
