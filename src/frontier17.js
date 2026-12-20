// Extended state is part of each world snapshot, never global across saves.
const lines17=[
 ['砂矿',7,360,9,[],6],['玻璃',7,520,5,[[0,2]],18],['铜材',8,600,8,[],14],['原油',8,750,9,[],12],
 ['燃油',9,950,6,[[3,3]],24],['汽车',9,1300,3,[[2,2],[4,2],[1,1]],70],
 ['晶圆',11,1500,4,[[1,2],[2,1]],48],['处理器',11,1800,3,[[6,2],[2,1]],90],
 ['机器人',12,2200,2,[[7,1],[2,1]],155],['聚变电池',14,2400,3,[[1,1],[7,1]],180]]
const units17=[['步兵团',2,450,160],['骑兵团',4,800,120],['炮兵营',7,1200,80],['护航舰',6,1500,75],['战列舰',8,2200,115],['侦察机',9,1700,35],['战斗机',9,2400,50],['威慑基地',10,4800,0]]
const tactics17=['固守','突击','迂回','护航']
const constitutions17=['议会共和','君主立宪','联邦自治']
const rights17=['生产工具','受保护劳工','平等公民']
const treaties17=['贸易','科研','互保']
const flags17=['聚落建国','跨入蒸汽','首条铁路','首支舰队','制空力量','普选之日','智械公民','星际盟约','文明重建','文明造物','三代宇宙','群星之巅']
function clientNation17(){
 const i=net14?.active?mySeat14()?.country:S.continent.market?.player
 return Number.isInteger(i)&&i>=0?nation(i):null
}
function init17(w){
 w.plus??={rails:[],mod:{income:100,science:100,food:100,works:100},pins:[],wins:{},tribes:false}
 for(let n of w.states)n.dev??={born:1,stores:Array(10).fill(0),mills:Array(10).fill(0),prices:lines17.map(r=>r[5]),units:Array(8).fill(0),jobs:[],formation:0,regime:-1,poll:0,rights:0,force:0,allies:[],turnout:0,revenue:0,stance:0}
 for(let p of w.nine?.stars||[])p.parent??=-1
}
function tribal17(w){
 w.plus.tribes=true
 for(let e of w.edges)if(e.war)settleWar(e,true)
 for(let n of w.states){
  n.dev.born=0;n.reserve=80;n.gold=200;n.grain=280;n.regime='氏族议事会';n.college=0
 }
 for(let c of w.cities){
  c.urban=c.capital?680:0;c.walls=0;c.guard=c.capital?60:0;c.outpost=!c.capital
  for(let v of c.hamlets)v.n=0
 }
 w.annals.frames=[sample11(w)]
 worldLine('纪元','各氏族在荒野燃起营火，尚无王国与城市。')
}
function camp17(n,owned){
 if(!n.dev.born){
  let c=seat(n.id)
  c.urban+=12+n.id%7
  if(n.culture>=1&&c.urban>=740&&n.grain>=100){
   c.hamlets.forEach(h=>h.n=60);n.dev.born=day();n.regime='部落联盟';n.grain-=100;c.walls=1
   story16(n,'推举首领，在'+c.name+'立国。')
  }
 }
 if(n.dev.born&&n.grain>=70){
  let t=owned.find(c=>c.outpost)
  if(t){n.grain-=70;t.outpost=false;t.urban=620;t.guard=65;t.walls=1;t.hamlets.forEach(v=>v.n=60);worldLine('开拓',countryName(n.id)+'的先民在'+t.name+'定居。',t.id)}
 }
}
function routes17(w){
 for(let c of w.cities)c.links17=0
 w.plus.rails=w.plus.rails.filter(([a,b])=>province(a).owner===province(b).owner)
 for(let [a,b] of w.plus.rails){province(a).links17++;province(b).links17++}
}
// Preview and actual settlement follow the same upstream-to-downstream order.
function production18(n,towns,d,report){
 for(let [i,[name,k,cost,qty,inputs,price]] of lines17.entries()){
  if(k>n.culture)continue
  let run=Math.min(d.mills[i],...inputs.map(([j,v])=>Math.floor(d.stores[j]/v)))
  const available=d.stores[i]
  const missing=report&&run<d.mills[i]?inputs.map(([j,v])=>[j,v*d.mills[i]-d.stores[j]]).filter(([,v])=>v>0):[]
  if(run){
   for(let [j,v] of inputs)d.stores[j]-=v*run
   d.stores[i]=Math.min(9999,d.stores[i]+Math.max(1,round(qty*run*S.continent.plus.mod.works/100)))
  }
  let demand=1+Math.floor(towns.length/8)+(i===4?d.units[3]+d.units[5]:0)
  d.prices[i]=round(price*clamp(1.7-d.stores[i]/(5*demand),.5,2))
  const sold=Math.min(d.stores[i],demand)
  if(report)report[i]={run,missing,output:d.stores[i]-available,demand,sold,net:sold*d.prices[i]-run*8}
  d.stores[i]-=sold;d.revenue+=sold*d.prices[i]-run*8
 }
}
function forecast18(n,towns){
 const d={...n.dev,stores:n.dev.stores.slice(),prices:n.dev.prices.slice(),revenue:0}
 const report=[]
 production18(n,towns,d,report)
 return report
}
function market17(n,towns){
 const d=n.dev,m=n.cab
 d.revenue=0
 if(n.culture<7)return
 production18(n,towns,d)
 if(n.culture>=12&&d.stores[8]){
  d.stores[8]--;d.force=Math.min(3000,d.force+10)
 }
 if(d.force){
  let fee=[0,1,2][d.rights]
  d.revenue+=round(d.force*(.5-fee*.12))
  if(m&&day()%5===0)m.anger=clamp(m.anger+[2,0,-1][d.rights],0,100)
  if(d.rights===2)n.insight+=Math.min(5,d.force/50)
 }
 if(d.regime===0)n.insight+=1
 if(d.regime===1)n.stability=Math.min(100,n.stability+1)
 if(d.regime===2)d.revenue+=towns.length*9
 n.gold=Math.max(0,n.gold+d.revenue)
 if(!here13(n)&&day()%8===n.id%8&&n.gold>4000){
  let i=lines17.findIndex((a,i)=>n.culture>=a[1]&&d.mills[i]<1)
  if(i>=0)act17(n,[0,i])
 }
}
function votes17(n,plan=n.dev.proposal??0){
 const d=n.dev,m=n.cab
 const score=(m?.legit??50)+(n.stability-50)*.5-(m?.anger??0)*.25+(d.rights===2?6:0)
 let base=[[0,1,-1,1,-1],[1,-1,1,-1,1],[1,0,1,0,-1]][plan]
 const swing=m.seats.reduce((a,v,i)=>a+base[i]*v*.18,0)
 return clamp(round(score+10+swing),5,95)
}
function person17(c,id){
 let seed=(Math.imul(c.id+1,1103515245)+Math.imul(id+1,2654435761)+S.origin)>>>0
 return {name:'陈苏叶林何周赵陆顾江柳白'[seed%12]+'晴禾欣予秋川风晓云青星桐雪夏庭初'[(seed>>>7)%16]+'安月远岚舟生霖明雅宁之言若文玉山'[(seed>>>14)%16],age:1+(seed>>>3)%78,job:jobs[(seed>>>18)%jobs.length],trait:traits[(seed>>>11)%traits.length]}
}
function register18(c,id){
 return {owner:c.owner,absent:id>=Math.floor(ppl(c)),ruined:!!c.ruin,rail:!!c.links17,short:c.supply<30,era:nation(c.owner).culture}
}
function watchResident18(f){
 const c=province(f.city),next=register18(c,f.id),n=nation(c.owner),events=[]
 const changed=k=>typeof f[k]==='boolean'&&f[k]!==next[k]
 if(changed('absent'))events.push(next.absent?'户籍缩减，暂时查不到这个编号':'户籍中重新出现了这个编号')
 let routine=false
 if(!next.absent){
  f.mood=clamp(round((c.supply+n.stability+c.loyalty)/3)-(c.ruin?26:0),0,100)
  if(f.owner!==next.owner)events.push('故乡易主，如今归属'+countryName(c.owner))
  else if(Number.isInteger(f.era)&&next.era!==f.era)events.push('家乡进入'+stages[next.era])
  if(changed('ruined')||f.ruined==null&&next.ruined)events.push(next.ruined?'到临时营地避难':'离开避难营，回乡修整')
  if(changed('rail'))events.push(next.rail?'在站台看见家乡的第一班列车':'家乡的铁路停运了')
  if(changed('short'))events.push(next.short?'城中补给紧张，开始节省口粮':'城里补给好转，松了一口气')
  if(!events.length&&!next.ruined&&!next.short&&day()%5===f.id%5){
   routine=true
   const job=person17(c,f.id).job
   const line=f.mood<45?'为家人寻找食物':f.mood>75?'去集市给家人买礼物':({农夫:'在田边修补水渠',学者:'整理旧书里的乡土记录',木匠:'帮邻居修好家门',诗人:'把故乡的名字写进诗里',渔夫:'收拾渔网，准备出发',园丁:'为花圃里的幼苗浇水',采集者:'带着一篮野果回家',探险家:'在地图上标出一条小路'})[job]||'在家乡谋生'
   if(!f.log[0]?.endsWith(' · '+line))events.push(line)
  }
 }
 if(events.length){
  if(!routine)f.dispatch18={time:S.time,msg:events.join('，')}
  f.log.unshift('第 '+day()+' 天 · '+events.join('，'))
  f.log.length=Math.min(12,f.log.length)
 }
 Object.assign(f,next)
}
function daily17(w){
 routes17(w)
 let areas=w.states.map(()=>[])
 for(let c of w.cities)areas[c.owner].push(c)
 for(let n of w.states){
  if(n.capital<0)continue
  let d=n.dev,owned=areas[n.id]
  if(w.plus.tribes)camp17(n,owned)
  market17(n,owned)
  if(d.poll&&day()>=d.poll){
   d.poll=0;d.turnout=votes17(n)
   if(d.turnout>=51){d.regime=d.proposal;n.regime=constitutions17[d.regime]}
   story16(n,'举行公投，'+d.turnout+'% 赞成'+constitutions17[d.proposal]+'，'+(d.turnout>=51?'通过。':'未获通过。'))
  }
  for(let job of d.jobs.filter(t=>t[1]<=day())){
   d.units[job[0]]++
   if(n.cab)post13(n,'整编',units17[job[0]][0]+'已就绪。')
  }
  d.jobs=d.jobs.filter(t=>t[1]>day())
  if(!here13(n)&&n.gold>4500&&day()%9===n.id%9){
   let list=units17.map((r,i)=>i).filter(i=>units17[i][1]<=n.culture&&d.units[i]<2)
   if(list.length)act17(n,[1,list[(day()+n.id)%list.length]])
  }
  d.allies=d.allies.filter(([i,kind,until])=>{
   const p=w.nine.stars[i]
   if(until<=day()||!p?.tribes.some(t=>t.pop))return false
   if(kind===0)n.gold+=96
   if(kind===1)n.insight+=3
   if(kind===2)n.reserve=Math.min(16000,n.reserve+65)
   return true
  })
  if(!here13(n)&&n.culture>=15&&n.gold>3000&&day()%17===n.id%17&&w.nine.stars.length)act17(n,[6,(n.id+day())%w.nine.stars.length,n.id%3])
 }
 for(const f of w.plus.pins)watchResident18(f)
 achieve17(w)
}
function achieve17(w){
 for(let n of w.states){
  if(n.capital<0)continue
  let d=n.dev
  const checks=[w.plus.tribes&&d.born,n.culture>=7,w.plus.rails.some(r=>province(r[0]).owner===n.id),d.units[3]+d.units[4],d.units[6],d.turnout,d.rights===2&&d.force,d.allies.length,n.civ.ruins&&n.culture===n.civ.peak,n.civ.worlds,w.nine.stars.some(p=>p.parent>=0&&w.nine.stars[p.parent]?.parent>=0),n.culture===19]
  for(let i=0;i<checks.length;i++)if(checks[i]&&!w.plus.wins[i])w.plus.wins[i]=[day(),n.id]
 }
}
function strength17(n,sea,defend){
 const d=n.dev,u=d.units
 const tactic=d.formation
 return 1+Math.min(.52,(u[0]*.024+u[1]*(tactic===2?.07:.035)+u[2]*.05+(sea?(u[3]*.06+u[4]*.095)*(tactic===3?1.5:1):0)+u[5]*.026+u[6]*.048))+(tactic===0&&defend?.1:tactic===1?defend?-.06:.12:0)
}
function act17(n,args){
 const [a,i,j,k,l]=args,d=n.dev,w=S.continent
 const fail=[false,'条件不足，或目标已发生变化。'],ok=msg=>[true,msg]
 if(!args.every(Number.isSafeInteger)||i==null||i<0||n.capital<0)return fail
 if(a===0){
  let r=lines17[i]
  if(!r||n.culture<r[1]||n.gold<r[2]||d.mills[i]>=20)return fail
  n.gold-=r[2];d.mills[i]++;return ok('扩建了'+r[0]+'生产线。')
 }
 if(a===1){
  let r=units17[i]
  if(!r||n.culture<r[1]||n.gold<r[2]||d.jobs.length>=4||n.reserve<r[3]||d.units[i]>=12||[3,4].includes(i)&&!landsOf(n.id).some(c=>geo.ports.has(c.id)))return fail
  n.gold-=r[2];n.reserve-=r[3];d.jobs.push([i,day()+2+Math.floor(i/2)]);return ok('已编入整备队列。')
 }
 if(a===2&&i<4){d.formation=i;return ok('作战方针已调整。')}
 if(a===3){
  let x=province(i),y=province(j)
  if(n.culture<7||!x||!y||x===y||x.owner!==n.id||y.owner!==n.id||w.plus.rails.length>=640||w.plus.rails.some(r=>r.includes(i)&&r.includes(j)))return fail
  const cost=railPrice17(x,y)
  if(n.gold<cost)return fail
  n.gold-=cost;w.plus.rails.push([i,j]);routes17(w);return ok('铁路通车，两端运力提升。')
 }
 if(a===4&&i<3&&!d.poll&&n.culture>=7&&n.cab.power>=15){
  n.cab.power-=15;d.poll=day()+5;d.proposal=i;return ok('公投将在五日后结算。')
 }
 if(a===5&&i<3&&n.culture>=12){d.rights=i;return ok('智械地位已变更。')}
 if(a===6&&n.culture>=15&&j>=0&&j<3){
  let p=w.nine.stars[i]
  if(!p||!p.tribes.some(t=>t.pop)||n.gold<600||d.allies.some(v=>v[0]===i))return fail
  n.gold-=600;d.allies.push([i,j,day()+28]);event9(p,countryName(n.id)+'签订了'+treaties17[j]+'协定。');return ok('星际协定生效 28 天。')
 }
 if(a===7&&n.culture===19&&n.gold>=5000&&w.nine.stars[i]?.tribes.some(t=>t.tech>=19&&t.pop)&&w.nine.stars.length<24){
  let p=seedPlanet16(n,true);p.parent=i;p.name='子宇宙·'+w.nine.stars.length;n.gold-=5000;n.civ.worlds++
  story16(n,'协助'+w.nine.stars[i].name+'创造了'+p.name+'。');return ok('已开启新的宇宙分支。')
 }
 if(a===8&&j>=0&&j<10&&k>=0&&k<2&&nation(i)?.capital>=0&&n.culture>=7&&nation(i).culture>=7&&canPass13(passage13(n.id,i))&&!occupant14(i)&&i!==n.id){
  let seller=k?n:nation(i),buyer=k?nation(i):n,cost=seller.dev.prices[j]*3
  if(l!=null&&l!==cost)return [false,'报价已变化，本次未成交，请重新核对。']
  if(seller.dev.stores[j]<3)return [false,'卖方存货不足 3 批，本次未成交。']
  if(buyer.gold<cost)return [false,'买方资金不足，本次未成交。']
  seller.dev.stores[j]-=3;buyer.dev.stores[j]+=3;buyer.gold-=cost;seller.gold+=cost;return ok('已按卖方报价交割 3 批。')
 }
 if(a===9&&i<3&&n.culture>=10&&d.units[7]){d.stance=i;return ok('威慑政策已调整。')}
 return fail
}
function railPrice17(a,b){return 350+round(Math.hypot(a.x-b.x,a.y-b.y)*1.5)}
function railMap17(ctx){
 if(epochIndex>=0||mag<.3)return
 ctx.save()
 for(let [i,j] of S.continent.plus.rails){
  let a=province(i),b=province(j)
  ctx.beginPath();ctx.moveTo(mapX(a.x),mapY(a.y));ctx.lineTo(mapX(b.x),mapY(b.y))
  ctx.setLineDash([]);ctx.lineWidth=4;ctx.strokeStyle='#463634';ctx.stroke()
  ctx.lineWidth=2;ctx.strokeStyle='#f6cb79';ctx.setLineDash([5,4]);ctx.stroke()
 }
 ctx.restore()
}
let starIdx17=-1
function wStar17(){return S.continent.nine.stars[starIdx17]||null}
function paintStar17(index,i,tool){
 const w=S.continent,p=w.nine.stars[index]
 const fail=[false,'共同绘制未开放或神力不足。']
 if(!w.plus.edit||!p||!Number.isInteger(tool)||tool<1||tool>7||!Number.isInteger(i)||i<0||i>=p.width*p.width*9/16||p.mode!==2&&S.divine.mana<1)return fail
 const m=cells9(p)
 if(tool===5){
  if(!found9(p,i))return fail
 }else if(tool===7){
  if(m.land[i]<2||p.animals.length>=120)return fail
  p.animals.push(i)
 }else{
  let r=tool===6?4:2
  for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){
   let j=i+a+p.width*b
   if(i%p.width+a<0||i%p.width+a>=p.width||j<0||j>=m.land.length||a*a+b*b>r*r)continue
   m.land[j]=[0,3,1,4,6,0,7][tool]
   if(tool===2||tool===6)m.own[j]=0
  }
 }
 if(p.mode!==2)S.divine.mana--
 flush9(p)
 if(star9===p)drawStar9()
 return [true,'地表已更新。']
}
