// One production / trade / settlement cycle per existing 08:00 world tick.
// A cargo unit represents a consignment. Currency is the same gold as the royal treasury.
const goods13=['粮食','木材','原棉','煤炭','铁矿','工具','钢材','成衣','机械','军械']
const prices13=[5,7,8,9,11,22,22,16,42,34]
const goodsInk13=['#f2cb72','#a1c381','#efccb9','#adb4c5','#e49a72','#77c8ce','#9bb9dc','#c7abe4','#76d2a2','#e48778']
// Name, cost, days, jobs, gross output, inputs, research prerequisite, construction per day.
const plants13=[
 ['谷物农庄',480,3,1580,19,[[5,.38]],-1,[[1,1.2]]],
 ['林场',440,3,1240,10,[[5,.42]],-1,[]],
 ['棉花农庄',510,3,1450,9,[[5,.28]],-1,[[1,1.1]]],
 ['煤矿',700,4,1530,11,[[5,.62]],-1,[[1,1.3],[5,.3]]],
 ['铁矿',750,4,1550,9,[[5,.63]],-1,[[1,1.4],[5,.3]]],
 ['工具工坊',800,4,1240,5.6,[[1,2.4],[4,2.4]],-1,[[1,1.7]]],
 ['炼钢厂',1120,5,1530,6.6,[[4,4],[3,3.5]],-1,[[1,1.4],[5,.5]]],
 ['纺织厂',850,4,1780,10,[[2,5.3],[1,1]],-1,[[1,1.6],[5,.4]]],
 ['机械厂',1470,6,1550,3.9,[[6,2.6],[5,1.5],[3,1]],0,[[5,.7],[6,1]]],
 ['军械厂',1340,6,1370,4.4,[[6,2.7],[5,1],[3,1]],-1,[[5,.6],[6,.8]]],
 ['铁路枢纽',1610,6,980,0,[[3,1.9],[8,.34]],2,[[5,.6],[6,1.45]]],
 ['工艺学堂',1000,5,810,0,[[1,.72]],-1,[[1,2],[5,.3]]]
]
const science13=[
 ['蒸汽动力',32,[],'解锁机械厂和蒸汽生产，机械化让单位产量提高 45%。'],
 ['轮作育种',24,[],'农庄产量提高 24%，冬季粮食损失减半。'],
 ['铁路工程',44,[0],'解锁铁路枢纽，改善本地运输并增加对外商路容量。'],
 ['焦炭冶炼',38,[0],'煤铁矿和炼钢厂产量提高 22%。'],
 ['公共卫生',40,[1],'减轻污染和疾病对生活与工人的影响。'],
 ['实业银行',36,[],'借款利息减半，提高私人投资的积累速度。'],
 ['电气工业',66,[2,3],'解锁电气生产，单位产量提高 95%，消耗煤炭和机械。'],
 ['普及识字',52,[4,5],'学校研究效率提高 50%，增加识字率与受教育者影响力。']
]
const methods13=['手工','蒸汽','电气']
const series13=['国内生产总值','生活水平','国库','不满度','产业就业']
const rates13=[.09,.14,.19,.25,.32]
const empty13=(n=10,v=0)=>Array(n).fill(v)
const fix13=x=>Math.round(x*100)/100
const fmt13=x=>Number.isFinite(x)?(+x.toFixed(1)).toLocaleString('zh-CN'):'—'
const sign13=x=>x>0?'+'+fmt13(x):fmt13(x)
const short13=x=>Math.abs(x)>=100000000?fmt13(x/1e8)+'亿':Math.abs(x)>=10000?fmt13(x/10000)+'万':fullNumber(x)
const works13=c=>c.works?.reduce((s,k)=>s+k,0)||0
const here13=n=>human14(n)
const ready13=(m,k)=>plants13[k][6]<0||m.tech.includes(plants13[k][6])
const autoMethod13=(m,k)=>k>9?0:m.method[k]
function mineral13(c,k){
 if(k>4)return 1
 let special=[c.product===0||c.river,c.product===1||c.eco.wood>68,c.product===4||c.zone==='雨林',c.zone==='火山'||c.product===5,c.product===2||c.eco.peak]
 return special[k]?1.36:c.zone==='沙漠'&&k<3?.68:.84+((c.id*7+k*13)%5)*.05
}
function space13(c){
 return Math.min(56,Math.max(c.capital?10:4,3+Math.floor(ppl(c)/3800)+(c.capital?3:0)+(c.works?.[10]||0)*3))
}
const charters13=[
 ['边防与实业',[0,0,1,0,0],[0,2],0,'依靠工商业税收维持军备，军械的价格关系到边防。'],
 ['海港通商',[0,0,0,0,0],[2,3],5,'民间进口免税，商人和学社希望扩大贸易。'],
 ['济困公金',[0,0,1,1,0],[0,1],1,'民众有基本保障，庞大的救济拨款考验国库。'],
 ['公学兴国',[0,1,1,0,0],[3,1],0,'公共教育普及较快，学社需要更多经费。'],
 ['乡社自治',[1,0,1,0,0],[0,1],1,'工时保障提高工人生活水平，也推高了用工成本。'],
 ['关税自立',[0,0,2,0,1],[0,4],5,'关税和累进税保护财政，进口原料和民间投资受限。']
]
function newCab13(n){
 let [,laws,bloc]=charters13[n.nature]
 return {tax:2,edu:1,relief:1,arms:1,credit:0,private:0,auto:false,
  stock:empty13(),price:prices13.slice(),out:empty13(),want:empty13(),use:empty13(),buy:empty13(),sell:empty13(),levels:empty13(12),active:empty13(12),method:empty13(),aid:empty13(),util:empty13(10,1),margin:empty13(),
  tech:[],topic:-1,science:0,queues:[],politics:laws.slice(),bloc:bloc.slice(),mood:[58,47,63,52,53],seats:[30,21,25,14,10],power:60,
  bill:null,cool:0,literacy:26+n.id%19,anger:19+n.id%15,strike:0,sol:14,gdp:1,legit:50,pop:0,jobs:0,idle:0,cost:0,cash:n.gold,budget:[],base:0,record:[],news:[],led:0,
  petition:null,next:day()+3+n.id%5,privateAt:day()+8,score:0,prev:[],won:0,passed:0,built:0,since:day(),voted:0}
}
function seedWorks15(c,j){
 let i=c.owner,x=c.works=empty13(12),size=ppl(c)
 let primary=[0,1,4,3,2,3][c.product]??0
 x[primary]++
 if(c.capital){x[0]++;x[5]++;x[7]++;x[11]++;x[6]++;x[9]++}
 let industry=[0,1,3,4,2,6,7,5,0,2,9,3][(j+i*5)%12]
 if(size>9000||j%3!==0)x[industry]++
 if(size>19000)x[(j+i)%5]++
 if(size>34000)x[6+(c.id%2)]++
}
function seedStock15(n){
 let m=n.cab,u=inhabitants(n.id)/1000
 m.stock=[1.55,.34,.21,.27,.26,.16,.18,.21,.055,.055].map(q=>fix13(q*u))
 m.topic=charters13[n.nature][3]
}
function initMarket13(w){
 if(w.market)return
 w.market={start:S.time,player:-1,latest:day(),deals:[],pacts:[],plays:[],serial:0}
 let counts=empty13(w.states.length)
 for(let n of w.states)n.cab=newCab13(n)
 for(let c of w.cities){
  let i=c.owner,j=counts[i]++
  if(early15(nation(i)))c.works=empty13(12);else seedWorks15(c,j)
 }
 for(let n of w.states){
  if(!early15(n))seedStock15(n)
 }
 industryDay13(w,true)
}
function post13(n,tag,line,major=false,city=n.capital){
 let m=n.cab
 m.news.unshift([day(),tag,line,city]);m.news.length=Math.min(m.led?52:9,m.news.length)
 let mine=here13(n)
 if(major&&(mine||S.continent.watch.includes(n.id)))worldLine(tag,countryName(n.id)+' · '+line,city)
 if(major&&mine&&typeof desk13!=='undefined'&&desk13)desk13.alert=true
}
function promise13(n){
 let m=n.cab
 return {at:day(),gdp:m.gdp,sol:m.sol,jobs:m.jobs,anger:m.anger,built:m.built,passed:m.passed,tech:m.tech.length}
}
function govern13(id){
 let w=S.continent
 if(id>=0&&(!nation(id)||nation(id).capital<0))return
 initMarket13(w)
 let u=w.market,old=u.player
 if(old===id)return
 if(old>=0){
  nation(old).cab.leftAt=day()
  post13(nation(old),'内阁','国政交还本地内阁。')
 }
 u.player=id
 if(id<0)return
 let n=nation(id),m=n.cab
 m.led++;m.since=day()
 if(!m.term||m.leftAt!=null&&m.leftAt<day())m.term=promise13(n)
 post13(n,'就职','你接掌了'+countryName(id)+'。内阁每 28 天提交一次执政报告。',true)
}
function input13(m,k){
 let method=autoMethod13(m,k),need=plants13[k][5].map(([i,q])=>[i,q*[1,1.25,1.6][method]])
 function add(i,n){let v=need.find(t=>t[0]===i);if(v)v[1]+=n;else need.push([i,n])}
 if(method){add(3,method===1?1.5:2.2);add(8,method===1?.19:.46)}
 return need
}
function output13(m,k){
 return plants13[k][4]*(m.era16>=12?1.30:m.era16>=8?1.12:1)*[1,1.45,1.95][autoMethod13(m,k)]*([0,2].includes(k)&&m.tech.includes(1)?1.24:1)*([3,4,6].includes(k)&&m.tech.includes(3)?1.22:1)
}
function jobs13(m,k){return round(plants13[k][3]*(m.era16>=12?.9:1)*[1,.88,.75][autoMethod13(m,k)])}
function workerCap13(c){return Math.floor(ppl(c)*.47)}
function access13(c){
 let count=works13(c),cap=3+5*(c.links17||0)+(c.capital?5:0)+(geo.ports.has(c.id)?2:0)+Math.floor(c.urban/10200)+(c.trains||0)*5
 return clamp(cap/Math.max(1,count),.44,1)
}
function staff13(c,m){
 let need=0
 for(let [k,v] of c.works.entries())if(v)need+=jobs13(m,k)*v
 return {need,people:workerCap13(c),rate:Math.min(1,workerCap13(c)/Math.max(1,need))}
}
function addPlant13(n,c,k,privateBuild=false){
 let m=n.cab,recipe=plants13[k],fund=privateBuild?m.private:n.gold
 if(!recipe||!c||c.owner!==n.id||!ready13(m,k)||m.queues.length>=6||fund<recipe[1]||works13(c)+m.queues.filter(v=>v.id===c.id).length>=space13(c))return false
 if(privateBuild)m.private-=recipe[1]
 else pay13(n,-recipe[1],0)
 m.queues.push({k,id:c.id,work:0,private:privateBuild,short:-1})
 post13(n,'开工',c.name+'开始建造'+recipe[0]+(privateBuild?'，由民间出资。':'，拨款 '+recipe[1]+' 金。'),false,c.id)
 return true
}
function cancelPlant13(n,i,lost=false){
 let m=n.cab,q=m.queues[i];if(!q)return
 let v=plants13[q.k],refund=Math.floor(v[1]*.75*(1-q.work/v[2]))
 if(q.private)m.private+=refund
 else pay13(n,refund,0)
 m.queues.splice(i,1)
 post13(n,'停建',province(q.id).name+'的'+v[0]+(lost?'因城市易主停工，':'已停工，')+'退回 '+refund+' 金。',lost,q.id)
}
function cityScore13(c,m,k){
 return mineral13(c,k)*100*access13(c)*(c.ruin?.25:1)*Math.min(1,(workerCap13(c)-staff13(c,m).need+jobs13(m,k))/(jobs13(m,k)*2))+(c.supply*.1)
}
function bestCity13(towns,m,k){
 let win=-Infinity,city
 for(let c of towns){
  if(works13(c)+m.queues.filter(q=>q.id===c.id).length>=space13(c))continue
  let score=cityScore13(c,m,k)+(k===10?(1-access13(c))*450-(c.works[10]?80:0):0)
  if(score>win){win=score;city=c}
 }
 return city
}
function invest13(n,towns,privateBuild){
 let m=n.cab,list=m.price.map((p,k)=>[k,p/prices13[k]+(m.stock[k]<m.want[k]?.19:0)])
 if(m.literacy<70&&m.levels[11]<Math.min(4,Math.ceil(m.pop/115000)))list.push([11,m.levels[11]?1.07:1.45])
 if(towns.some(c=>access13(c)<.87&&!c.works[10]))list.push([10,1.33])
 list.sort((a,b)=>b[1]-a[1])
 for(let [k,price] of list){
  if(price<1.01||!ready13(m,k)||m.queues.some(q=>q.k===k)||k<10&&m.levels[k]>0&&m.active[k]<.5*m.levels[k]&&m.stock[k]>m.want[k])continue
  let c=bestCity13(towns,m,k)
  if(c&&addPlant13(n,c,k,privateBuild))return true
 }
 return false
}
function buildDay13(n){
 let m=n.cab
 for(let i=m.queues.length-1;i>=0;i--)if(province(m.queues[i].id).owner!==n.id)cancelPlant13(n,i,true)
 let q=m.queues[0]
 if(!q)return
 let c=province(q.id),v=plants13[q.k],rate=Math.min(v[2]-q.work,c.ruin?.5:1)
 q.short=-1
 for(let [k,x] of v[7]){
  m.want[k]+=x*rate
  if(m.stock[k]/x<rate){q.short=k;rate=m.stock[k]/x}
 }
 for(let [k,x] of v[7]){m.stock[k]=Math.max(0,m.stock[k]-x*rate);m.use[k]+=x*rate}
 q.work=fix13(q.work+rate)
 if(q.work<v[2]-.01)return
 c.works[q.k]++;m.queues.shift();m.built++
 post13(n,'竣工',c.name+'的'+v[0]+'竣工，明晨投产，最多提供 '+fullNumber(jobs13(m,q.k))+' 个岗位。',true,c.id)
 if(S.continent.clans&&(here13(n)||tracked12(c)))trace12(c,28,v[0]+'开张了。巷口贴出了招工的告示。')
}
function research13(n,schools){
 let m=n.cab
 let speed=(1.25+m.edu*.66+Math.min(5,schools)*.7+m.literacy*.018)*(m.tech.includes(7)?1.5:1)
 m.rate=fix13(speed)
 m.literacy=fix13(clamp(m.literacy+(.016+m.edu*.022+Math.min(.07,schools*.025))*(m.politics[1]?1.8:1),0,98))
 if(m.topic<0)return
 m.science=fix13(m.science+speed)
 let t=science13[m.topic]
 if(m.science<t[1])return
 m.tech.push(m.topic);m.topic=-1;m.science=0;n.insight+=6
 post13(n,'发明','完成「'+t[0]+'」研究。'+t[3],true)
}
function popDemand13(u,n,m){
 let winter=phase()===3,rich=clamp(.36+m.sol/24,.68,1.75),modern=m.tech.length/8
 // Small shops, households and local transport also buy goods outside large plants.
 let urban=clamp(1-m.rural/Math.max(1,m.pop),.2,.95),service=(.53+.58*urban+.27*modern)*rich
 let demand=[u*(.88+.085*rich),u*(winter?.189:.143)*rich,u*.049*rich,u*(winter?.204:.104)*service,
  u*.026*service,u*.025*service,u*.048*service,u*(winter?.184:.146)*rich,
  u*(.004+.012*modern)*service,Math.max(1,m.troops/2560)*(m.war?1.68:1)*(.51+m.arms*.49)]
 m.endUse=demand.map(fix13)
 return demand
}
function produce13(n,towns,initial){
 n.cab.era16=n.culture
 let m=n.cab
 m.levels=empty13(12);m.active=empty13(12);m.use=empty13();m.buy=empty13();m.sell=empty13()
 m.pop=0;m.troops=n.reserve;m.war=false
 let link=relationsFor(n.id)
 for(let e of link)if(e.war){m.war=true;if(e.war.attacker===n.id)m.troops+=e.war.count}
 let plan=empty13(12),capacity=empty13(12),smog=0,country=0
 let staffing=[]
 for(let k=0;k<10;k++)efficiency13(m,k,initial)
 for(let c of towns){
  let total=ppl(c),staff=staff13(c,m)
  m.pop+=total;m.troops+=c.guard;country+=total-c.urban
  let access=access13(c),fac=staff.rate*access*(c.ruin?.53:1)*(c.supply<30?.75:1)*(m.strike>day()?.6:1)
  staffing.push([c,staff.people,staff.rate?fac/staff.rate:0]);smog+=c.eco.smog
  for(let k=0;k<12;k++)if(c.works[k]){
   let levels=c.works[k],q=levels*fac*(m.util[k]??1)
   m.levels[k]+=levels;capacity[k]+=q
   plan[k]+=q*mineral13(c,k)
  }
 }
 let u=m.pop/1000,seasonal=[1,1.06,1.28,m.tech.includes(1)?.91:.78][phase()]
 if(weather()==='drought'&&n.id<3)seasonal*=.81
 m.pollution=round(smog/towns.length)
 m.rural=country
 m.out=[(.43*u+.34*country/1000)*seasonal,.026*u,.014*u,.013*u,.011*u,.009*u,.003*u,.033*u,0,0]
 plan[0]*=seasonal;plan[2]*=seasonal
 let demand=popDemand13(u,n,m)
 m.want=demand.slice();m.jobs=0
 let daily=m.stock.slice()
 for(let i=0;i<10;i++)daily[i]+=m.out[i]
 // Allocate a scarce input proportionally across factories within a tier.
 for(let group of [[0,1,2,3,4],[5,6,7],[8,9],[10,11]]){
  let orders=empty13(),required=[]
  for(let k of group){
   if(!capacity[k])continue
   required[k]=input13(m,k)
   for(let [i,q] of required[k])orders[i]+=capacity[k]*q
  }
  let available=orders.map((q,i)=>q?Math.min(1,daily[i]/q):1)
  for(let i=0;i<10;i++)m.want[i]+=orders[i]
  for(let k of group){
   if(!capacity[k])continue
   let mult=1
   for(let [i] of required[k])mult=Math.min(mult,available[i])
   let units=capacity[k]*mult
   m.active[k]=fix13(units)
   for(let [i,q] of required[k]){
    daily[i]=Math.max(0,daily[i]-units*q);m.use[i]+=units*q
   }
   if(k<10){
    let gain=plan[k]*mult*output13(m,k)
    daily[k]+=gain;m.out[k]+=gain
   }
  }
 }
 m.jobs=0
 let recruitment=m.active.map((v,k)=>capacity[k]?v/capacity[k]*jobs13(m,k)*(m.util[k]??1):0)
 for(let [c,people,ratio] of staffing){
  let openings=round(c.works.reduce((s,units,k)=>s+units*recruitment[k],0)*ratio)
  c.hired=Math.min(people,openings)
  c.vacant=Math.max(0,openings-c.hired)
  m.jobs+=c.hired
 }
 m.demand=demand;m.raw=m.use.slice();m.millUse=m.want.map((v,k)=>fix13(v-demand[k]))
 m.aidCost=round(m.aid.reduce((s,v,k)=>s+(v?m.active[k]*Math.max(3,-m.margin[k]):0),0))
 if(!initial)m.stock=daily
 m.idle=fix13(100*clamp(1-m.jobs/(m.pop*.47),0,1))
 m.gdp=round(Math.max(2.5*u,7.4*u+m.out.reduce((s,q,i)=>s+(q-m.use[i])*prices13[i],0)+m.active[10]*40+m.active[11]*52))
 m.capacity=2+Math.min(5,Math.floor(m.active[10]))+(m.pop>220000?1:0)
 if(!initial)for(let c of towns){
  c.trains=m.levels[10]?fix13(c.works[10]*m.active[10]/m.levels[10]):0
  let smelting=c.works[6]+c.works[8]+c.works[3]+c.works[9]
  if(smelting)c.eco.smog=clamp(c.eco.smog+Math.min(3,smelting),0,100)
 }
}


function transfer13(w,c,old,now,revived){
 let m=old.cab
 for(let i=m.queues.length-1;i>=0;i--)if(m.queues[i].id===c.id)cancelPlant13(old,i,true)
 if(m.petition?.city===c.id)m.petition=null
 if(old.capital<0){
  post13(old,'流亡','最后一城失守，内阁已解散。政令和商约暂时中止。',true,c.id)
  if(w.market.player===old.id)w.market.player=-1
  w.market.deals=w.market.deals.filter(d=>d.from!==old.id&&d.to!==old.id)
  w.market.plays=w.market.plays.filter(q=>q.from!==old.id&&q.to!==old.id)
  w.market.pacts=w.market.pacts.filter(d=>d.a!==old.id&&d.b!==old.id)
  m.bill=null;m.term=null
 }
 if(revived){
  let t=now.cab
  t.pending=empty13(5);t.owed=0;t.cash=now.gold;produce13(now,[c],true);assess13(t,true);budget13(now,true);assembly13(now,[c],true)
  t.rate=fix13(1.25+t.edu*.66+Math.min(5,t.active[11])*.7+t.literacy*.018)
  history13(now)
 }
}
function check13(w,fail,valid,city,state){
 if(w.dawn!=null&&(!valid(w.dawn,w.v16?20:6)||w.states.some(n=>!valid(n.path15,3)||!valid(n.culture,w.v16?20:9))))fail()
 let a=w.market
 const list=(v,n)=>Array.isArray(v)&&v.length<=n
 const numbers=(v,n,lo=-Infinity,hi=Infinity)=>list(v,n)&&v.length===n&&v.every(x=>Number.isFinite(x)&&x>=lo&&x<=hi)
 const unique=(v,n)=>list(v,n)&&new Set(v).size===v.length&&v.every(i=>valid(i,n))
 const choice=(k,j)=>valid(k,5)&&valid(j,laws13[k][1].length)
 if(!w.clans||!Number.isFinite(a.start+a.latest+a.serial)||a.player!==-1&&(!state(a.player)||w.states[a.player].capital<0)||!list(a.deals,512)||!list(a.pacts,2048)||!list(a.plays,32))fail()
 for(let p of a.plays)if(!state(p.from)||!state(p.to)||p.from===p.to||!Number.isFinite(p.no+p.end)||!valid(p.type,3))fail()
 for(let q of a.deals){
  if(!state(q.from)||!state(q.to)||q.from===q.to||q.creator!==q.from&&q.creator!==q.to||!valid(q.k,10)||![3,8,16].includes(q.qty)||!Number.isFinite(q.no+q.paid+q.moved)||typeof q.msg!=='string')fail()
 }
 for(let v of a.pacts)if(!state(v.a)||!state(v.b)||v.a===v.b||!Number.isFinite(v.until))fail()
 for(let c of w.cities)if(!Number.isFinite((c.vacant??0)+(c.hired??0))||!numbers(c.works,12,0,56)||!c.works.every(Number.isInteger)||works13(c)>56||!Number.isFinite(c.trains??0))fail()
 for(let n of w.states){
  let m=n.cab
  if(!m||!valid(m.tax,5)||![m.edu,m.relief,m.arms].every(k=>valid(k,3))||!unique(m.tech,8)||!unique(m.bloc,5)||!m.bloc.length||m.bloc.length>3||!list(m.queues,6)||!numbers(m.politics,5,0,2)||!m.politics.every((j,k)=>choice(k,j)))fail()
  if(m.change&&!numbers(m.change,5,-100,100)||m.movers!=null&&(!Number.isSafeInteger(m.movers)||m.movers<0))fail()
  if(m.move&&(!numbers(m.move,4,0)||!city(m.move[1])||!city(m.move[2])))fail()
  if(m.pending&&!numbers(m.pending,5)||m.ledger&&!numbers(m.ledger,6)||m.recurring!=null&&!Number.isFinite(m.recurring))fail()
  if(m.studies&&!numbers(m.studies,8,0)||m.endUse&&!numbers(m.endUse,10,0)||m.millUse&&!numbers(m.millUse,10,0))fail()
  if(m.topic!==-1&&!valid(m.topic,8)||!numbers(m.mood,5,0,100)||!numbers(m.seats,5,0,100)||countVotes13(m.seats)!==100||!list(m.record,56)||!list(m.news,52)||!list(m.prev,6))fail()
  for(let key of ['power','credit','private','cash','science','literacy','anger','sol','strike','gdp','legit','pop','jobs','idle','cool','next','privateAt','passed','built','score','led','since','voted'])if(!Number.isFinite(m[key]))fail()
  for(let k of ['stock','price','out','want','use','buy','sell','method','util','aid'])if(!numbers(m[k],10,0))fail()
  if(!m.aid.every(k=>valid(k,2))||!numbers(m.margin,10)||!m.method.every(k=>valid(k,3))||!numbers(m.levels,12,0)||!numbers(m.active,12,0))fail()
  if(n.capital>=0&&(!Number.isFinite(m.unemployed+m.troops+m.pollution+m.cost+m.aidCost)||!numbers(m.cover,10,0,100)||!numbers(m.groups,5,0)||!numbers(m.solGroup,5,0)||!numbers(m.budget,10)||!Number.isFinite(m.rate+m.balance+m.capacity)))fail()
  for(let q of m.queues)if(!valid(q.k,12)||!city(q.id)||!Number.isFinite(q.work)||q.work<0||q.work>plants13[q.k][2]||q.short!==-1&&!valid(q.short,10))fail()
  let b=m.bill
  if(b&&(!choice(b.k,b.j)||!unique(b.heard,5)||!Number.isFinite(b.at+b.end)))fail()
  if(m.vote&&(!numbers(m.vote,4)||!choice(m.vote[1],m.vote[2])))fail()
  let p=m.petition
  if(p&&(!city(p.city)||!valid(p.k,docket13.length)||typeof p.name!=='string'||!Number.isFinite(p.end)))fail()
  if(n.id===a.player&&!m.term||m.term&&![m.term.at,m.term.gdp,m.term.sol,m.term.jobs,m.term.anger,m.term.built,m.term.passed,m.term.tech].every(Number.isFinite))fail()
  if(m.record.some(r=>!numbers(r,16))||m.news.some(r=>!Array.isArray(r)||!Number.isFinite(r[0])||typeof r[1]!=='string'||typeof r[2]!=='string'||r[3]!==-1&&!city(r[3])))fail()
 }
}


function efficiency13(m,k,initial){
 let output=output13(m,k)*m.price[k]
 let expenses=input13(m,k).reduce((s,[g,q])=>s+q*m.price[g],0)
 let wage=jobs13(m,k)*(.019+(m.politics[0]?.004:0)+m.sol*.00022)
 m.margin[k]=fix13(output-expenses-wage)
 let target=m.aid[k]?1:clamp(1+Math.min(0,m.margin[k])/Math.max(33,expenses+wage)-clamp(m.stock[k]/Math.max(1,m.want[k])-2,0,5)*.137,.16,1)
 m.util[k]=initial?.86:fix13(m.util[k]*.64+target*.36)
}

function retireWorks13(n,c,k){
 let m=n.cab
 if(!here13(n)||c.owner!==n.id||!c.works[k])return false
 let size=works13(c),queued=m.queues.filter(v=>v.id===c.id).length
 if(k===10&&space13(c)-3<size-1+queued)return false
 c.works[k]--
 if(k===10)c.trains=Math.min(c.trains||0,c.works[k])
 let anger=m.politics[0]?2:4
 m.anger=Math.min(100,m.anger+anger);m.mood[1]=Math.max(0,m.mood[1]-6)
 c.loyalty=Math.max(0,c.loyalty-2)
 post13(n,'停业',c.name+'拆除一级'+plants13[k][0]+'，工人会要求安置工人。',true,c.id)
 trace12(c,28,plants13[k][0]+'门前贴出了停业通知。左邻右舍正在打听别处的活计。')
 return true
}
