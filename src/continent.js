// Continental geography uses a permanent province index. Sovereignty may change during play.
const CW=5760,CH=3240,originX=2070,originY=1110
const dynasties=[
 ['金穗共和国','穗京',800,472,'#d5aa48','议会制','丰禾'],
 ['松岚公国','高松堡',512,463,'#6aa875','选举君主制','远山'],
 ['花汐同盟','千帆港',1083,466,'#d98191','城邦联盟','朝露'],
 ['寒鸦王国','霜冠城',383,241,'#788ec4','世袭王权','白狼'],
 ['北辰帝国','天极城',705,199,'#73afbc','世袭帝制','星辉'],
 ['云岫王朝','云上京',1031,232,'#a58acb','世袭王权','玄月'],
 ['赤潮列国','赤帆港',1343,366,'#c9654b','海商议会','海鹰'],
 ['碧湾王国','明珠港',1259,692,'#4bb5a2','世袭王权','青麟'],
 ['焰砂帝国','落日城',930,722,'#d8894a','世袭帝制','金狮'],
 ['青藤王庭','万木城',562,726,'#a0b957','世袭王权','银鹿'],
 ['西岬联邦','鲸歌港',248,554,'#61a2c8','议会制','潮声']
]
const cargo=['谷物','木材','铁矿','香料','丝绸','盐']
const rulerNames=['','','','伊芙琳','乌兰','姬衡','阿莱克','赛琳','赫连朔','云栖','艾尔文']
const strategic=['重农','通商','尚武','筑城']
const ctNames=['北境','剑湾','松原','青崖','银谷','风丘','白塔','枫岭','云屏','雾川','鹤鸣','龙脊','琥珀','长风','翠海','初阳','双星','落霞','雪松','金河','岩门','柳岸','河畔','沧浪','雨林','百泉','赤沙','黄昏','桦林','海角','暗石','鹿野','新月','飞雪','平野','泉眼','石桥','绿洲','丹霞','鸢尾','黑水','远望','斑斓','石榴','青铜','兰陵','鹭岛','霜松','西风','余晖']
const countryName=i=>dynasties[i][0],nation=i=>S.continent.states[i],province=i=>S.continent.cities[i]
const fullNumber=v=>round(v).toLocaleString('zh-CN')
const ppl=c=>c.urban+c.hamlets.reduce((s,v)=>s+v.n,0)
// Keep source order and return copies: callers sort and filter their own selections.
// A received multiplayer frame replaces the arrays even when the revision is unchanged.
const byOwner18=new WeakMap(),byNation18=new WeakMap()
function landsOf(t){
 const {cities,revision}=S.continent
 let index=byOwner18.get(cities)
 if(!index||index.revision!==revision||index.count!==cities.length){
  index={revision,count:cities.length,groups:new Map()}
  for(const city of cities){
   if(!index.groups.has(city.owner))index.groups.set(city.owner,[])
   index.groups.get(city.owner).push(city)
  }
  byOwner18.set(cities,index)
 }
 return index.groups.get(t)?.slice()||[]
}
const inhabitants=t=>landsOf(t).reduce((s,c)=>s+ppl(c),0)
function relationsFor(t){
 const {edges}=S.continent
 let index=byNation18.get(edges)
 if(!index||index.count!==edges.length){
  index={count:edges.length,groups:new Map()}
  for(const edge of edges){
   for(const id of [edge.a,edge.b]){
    if(!index.groups.has(id))index.groups.set(id,[])
    index.groups.get(id).push(edge)
   }
  }
  byNation18.set(edges,index)
 }
 return index.groups.get(t)?.slice()||[]
}
const pairOf=(a,b)=>S.continent.edges.find(e=>(e.a===a&&e.b===b)||(e.a===b&&e.b===a))
const seat=i=>province(nation(i).capital<0?nation(i).birthright:nation(i).capital)
function worldRandom(){
 let w=S.continent;w.rand=(Math.imul(w.rand,1664525)+1013904223)>>>0;return w.rand/4294967296
}
const wr=n=>Math.floor(worldRandom()*n),wp=a=>a[wr(a.length)]
function scramble(x,y,s){
 let a=Math.imul(x,374761393)+Math.imul(y,668265263)+s|0
 a=Math.imul(a^(a>>>13),1274126177)
 return ((a^(a>>>16))>>>0)/2147483648-1
}
function noise(x,y,n,s=0){
 x/=n;y/=n;let i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j
 u=u*u*(3-2*u);v=v*v*(3-2*v)
 return ((1-u)*scramble(i,j,s)+u*scramble(i+1,j,s))*(1-v)+((1-u)*scramble(i,j+1,s)+u*scramble(i+1,j+1,s))*v
}
function altitude(x,y,s){
 let a=(x-795)/679,b=(y-468)/393
 let f=1-Math.sqrt(a*a+b*b)+.23*noise(x,y,166,s)+.14*noise(x,y,60,s)+.049*noise(x,y,18,s)+.028*noise(x,y,6,s)
 f-=.36*Math.exp(-(((x-857)/87)**2+((y-71)/145)**2))+.53*Math.exp(-(((x-194)/194)**2+((y-414)/64)**2))+.44*Math.exp(-(((x-1123)/73)**2+((y-853)/132)**2))
 f-=.46*Math.exp(-(((x-1410)/134)**2+((y-556)/68)**2))
 let near=0
 for(let i=0;i<11;i++){
  let d=dynasties[i],dx=d[2]-x,dy=d[3]-y
  if(dx*dx+dy*dy<14400)near=Math.max(near,.27-.0026*Math.hypot(dx,dy))
 }
 return Math.min(Math.max(f,near||-1),Math.min(x-22,y-32,1600-x-22,960-y-32)/110+.07*noise(x,y,22,s))
}
function birthHeartland(){
 epochIndex=-1
 if(S.continent){S.continent.changes??=[];return}
 let w=S.continent={seed:S.origin>>>0,rand:(S.origin^67231)>>>0,states:[],cities:[],edges:[],history:[],revision:0,changes:[],epoch:S.time,spells:[],cool:0,news:0}
 let occupied=new Set()
 function cityName(){
  let name
  do{name=wp(ctNames)+wp(['郡','城','镇','堡','关','府','湾','港','坡','渡'])}while(occupied.has(name))
  occupied.add(name);return name
 }
 function addCity(x,y,t,cap){
  let id=w.cities.length,c={id,x,y,owner:t,home:t,name:cap?dynasties[t][1]:cityName(),capital:cap,
   urban:cap?33000+wr(29000):3400+wr(13200),hamlets:[],walls:cap?6:1+wr(4),supply:62+wr(30),loyalty:65+wr(30),
   guard:cap?1250+wr(1100):280+wr(570),product:wr(cargo.length),trade:0,events:[]}
  for(let k=0,n=2+wr(3);k<n;k++){
   let a=6.28*k/n+wr(10)/10,rad=19+wr(12)
   let u=round(x+cos(a)*rad),v=round(y+sin(a)*rad)
   if(altitude(u,v,w.seed)<=0){u=round((x+u)/2);v=round((y+v)/2)}
   c.hamlets.push({name:wp(ctNames)+wp(['村','庄','屯','寨','乡']),x:u,y:v,n:180+wr(1250)})
  }
  w.cities.push(c)
 }
 dynasties.slice(0,11).forEach(([name,capital,x,y,color],i)=>{
  addCity(x,y,i,true)
  w.states.push({id:i,king:rulerNames[i],era:1,ascended:day(),rulerAge:10+wr(25),focus:[0,3,1,2,2,3,1,1,2,0,3][i],gold:5400+wr(8400),grain:7200+wr(8600),reserve:2100+wr(2600),glory:0,stability:64+wr(25),income:0,edict:0})
 })
 for(let tries=0;w.cities.length<112&&tries<30000;tries++){
  let x=70+wr(1460),y=85+wr(790)
  if(altitude(x,y,w.seed)<.057)continue
  if(w.cities.some(c=>Math.hypot(c.x-x,c.y-y)<(tries>4800?53:67)))continue
  let id=0,best=Infinity
  for(let i=0;i<11;i++){
   let d=dynasties[i],r=Math.hypot(x-d[2],y-d[3])*(.87+worldRandom()*.26)
   if(r<best){id=i;best=r}
  }
  addCity(x,y,id,false)
 }
 // Use the nearest capital for the founding domains and keep a connected market network.
 for(let c of w.cities){
  if(!c.capital){
   let capital=w.cities.slice(0,11).sort((a,b)=>Math.hypot(c.x-a.x,c.y-a.y)-Math.hypot(c.x-b.x,c.y-b.y))[0]
   c.home=c.owner=capital.id
  }
 }
 for(let a=0;a<11;a++)for(let b=a+1;b<11;b++){
  let r=Math.hypot(province(a).x-province(b).x,province(a).y-province(b).y)
  if(r<437||b<3)w.edges.push({a,b,trust:wr(79)-37,war:null,until:0,pact:false,trade:0})
 }
 for(let e of w.edges)if(e.b>=3){
  if(e.a===3&&e.b===4){e.trust=-63;mobilize(e,3)}
  if(e.a===6&&e.b===7){e.trust=70;e.pact=true}
 }
 worldLine('纪元','十一国使者齐聚穗京，合绘中庭洲舆图。')
}
function worldLine(type,msg,city=-1){
 let w=S.continent
 w.history.unshift({type,msg,city,time:S.time});w.history.length=Math.min(w.history.length,250)
 if(city>=0){let c=province(city);c.events.unshift({msg,time:S.time});c.events.length=Math.min(12,c.events.length)}
 if(w.sphere)rememberWorld(type,msg,city)
 if(w.ages&&city>=0)recordLife(type,msg,city)
 if(['迁都','复国','神谕','覆亡','奇观'].includes(type)||city>=0&&w.watch?.includes(province(city).owner)&&type==='易主'){
  w.news++
  if(!summaryMode&&typeof atlasMode!=='undefined'&&atlasMode&&!genesis&&view!=='world')toast(msg)
 }
}
function crownName(i){return nation(i).capital===-1?'流亡议会':i<3?(chieftain(i)?sovereign(i):'临时议会'):nation(i).king}
function armySize(i){return nation(i).reserve+relationsFor(i).reduce((sum,e)=>sum+(e.war?.attacker===i?e.war.count:0),0)+landsOf(i).reduce((v,c)=>v+c.guard,0)}
function warSide(e,i){return e.a===i?e.b:e.a}
// A war has two real endpoints. A new frontier can bring previously distant countries into contact.
function frontOf(e,attacker){
 const other=warSide(e,attacker),w=S.continent
 let best=Infinity,pair
 if(!w.sphere){
  for(let a of landsOf(attacker))for(let b of landsOf(other)){
   let d=Math.hypot(a.x-b.x,a.y-b.y)+(b.capital?180:0)+b.walls*5
   if(d<best){best=d;pair=[a,b]}
  }
  return pair
 }
 for(let a of landsOf(attacker))for(let id of geo.neighbors[a.id]){
  let b=province(id)
  if(b.owner!==other)continue
  let dist=Math.hypot(a.x-b.x,a.y-b.y)+b.walls*9+b.guard*.058+(b.capital?130:0)-(b.home===attacker?88:0)
  if(dist<best){best=dist;pair=[a,b]}
 }
 return pair
}
function mobilize(e,attacker,route){
 let n=nation(attacker),other=warSide(e,attacker),w=S.continent
 if(n.dev?.born===0||nation(other).dev?.born===0)return false
 const deterrent=nation(other).dev
 if(deterrent?.units[7]&&deterrent.stance===2&&wr(4)!==0)return false
 if(e.treaty>S.time||n.fatigue>=86)return false
 if(n.reserve<550||e.war||n.capital<0||nation(other).capital<0)return false
 if(w.sphere&&relationsFor(attacker).filter(o=>o.war?.attacker===attacker).length>=2)return false
 let pair=route?null:frontOf(e,attacker)
 if(!pair){
  route??=w.lanes?.find(r=>laneTreaty(r)===e)
  if(!route||route.storm>S.time&&route.calm<=S.time||w.seaLaw==='peace')return false
  pair=[province(route.a),province(route.b)]
  if(pair[0].owner!==attacker)pair.reverse()
 }
 let [a,b]=pair
 if(w.edges.some(t=>t.war?.to===b.id))return false
 let count=Math.min(n.reserve-100,(b.capital?2550:1080)+wr(1450)+(n.focus===2?245:0))
 if(route&&count<980)return false
 n.reserve-=count;e.pact=false
 let duration=route?sailingTime(route)+825:1310+wr(1180)+round(Math.hypot(a.x-b.x,a.y-b.y)*4)
 e.war={from:a.id,to:b.id,attacker,defender:b.owner,count,at:S.time,end:S.time+duration,lane:route?.id??-1}
 if(w.ages)formArmy(e.war)
 if(w.nine)assign9(e.war)
 if(w.archive)openWar10(e.war)
 if(route)w.ocean.raids++
 worldLine(route?'远航':'进军',countryName(attacker)+'派出 '+fullNumber(count)+' 人，自'+a.name+(route?'渡海远征':'向')+b.name+(route?'。':'进军。'),b.id)
 return true
}
function settleWar(e,truce=false){
 let w=e.war,a=nation(w.attacker),b=province(w.to),d=nation(w.defender)
 e.war=null;e.until=S.time+1440*(4+wr(5));e.trust=truce?4:-19
 if(truce||b.owner!==w.defender||province(w.from).owner!==w.attacker||a.capital<0||d.capital<0){
  if(S.continent.archive)closeWar10(w,3)
  if(a.capital>=0)a.reserve+=w.count
  worldLine('停战',countryName(a.id)+'的远征军离开了'+b.name+'。',b.id);return
 }
 let support=relationsFor(d.id).filter(o=>o.pact&&nation(warSide(o,d.id)).capital>=0&&nation(warSide(o,d.id)).grain>1500&&warSide(o,d.id)!==a.id).slice(0,3)
 for(let ally of support)nation(warSide(ally,d.id)).grain-=300
 const r=w.lane>=0?activeRoute(w.lane):null
 let attack=w.count*(.73+worldRandom()*.5)*(a.grain>800?1:.71)*(r?(r.calm>S.time?1:r.storm>S.time?.49:.83):1)
 let defense=(b.guard+b.walls*151+support.length*180+Math.min(d.reserve*.16,415))*(.73+worldRandom()*.52)*(d.focus===3?1.16:1)*(b.supply<28?.74:1)
 attack*=strength17(a,!!r,false);defense*=strength17(d,!!r,true)
 let displaced=Math.min(Math.floor(b.urban*.035),230+wr(310)),refuge=seat(d.id)
 if(refuge===b)refuge=landsOf(d.id).filter(c=>c!==b).sort((x,y)=>y.urban-x.urban)[0]
 if(refuge){b.urban-=displaced;refuge.urban+=displaced;if(S.continent.fate)caravan8(b,refuge,1,displaced)}
 b.supply=Math.max(8,b.supply-21);b.walls=Math.max(1,b.walls-1)
 if(w.yielded)defense=0
 if(w.army){attack=Math.max(10,attack*combatRatio(w)+coalitionForce(w));warAftermath(w,attack>defense)}
 if(S.continent.nine)resolve9(w,attack>defense)
 if(S.continent.archive)closeWar10(w,attack>defense?1:2,refuge,displaced,support.length)
 if(attack>defense){
  b.guard=round(.34*w.count);b.loyalty=b.home===a.id?77:33
  a.reserve+=round(w.count*.39);a.glory++;d.stability=Math.max(5,d.stability-10)
  worldLine('易主',countryName(a.id)+(r?'渡海夺取':'攻下')+b.name+(refuge?'，'+fullNumber(displaced)+' 人避入'+refuge.name:'，城门已换上新的旗帜')+'。',b.id)
  annex(b,a.id)
 }else{
  b.guard=round(.68*b.guard);d.glory++;a.reserve+=round(w.count*.47);a.stability=Math.max(5,a.stability-7)
  worldLine('守城',b.name+'守住了城墙。'+(support.length?'盟国送来了援粮。':'')+countryName(a.id)+'的军队撤离。',b.id)
 }
}
function annex(c,t){
 let w=S.continent,old=nation(c.owner),newcomer=nation(t),wasCapital=c.capital,revived=newcomer.capital<0
 if(old.id===t)return
 let change={id:c.id,old:c.owner,next:t,time:S.time}
 if(c.soul)witnessMemory(c,5,t,old.id)
 if(w.clans)trace12(c,5,old.id,t)
 c.owner=t;c.capital=false;c.conquered=S.time;w.revision++
 if(wasCapital){
  let next=landsOf(old.id).sort((a,b)=>(b.urban+100*b.loyalty+2000*b.walls)-(a.urban+100*a.loyalty+2000*a.walls))[0]
  change.replaced=next?.id??-1;old.capital=change.replaced
  if(next){
   if(w.clans){trace12(c,6,0,next.id);trace12(next,6,1,c.id)}
   next.capital=true;next.walls=Math.max(3,next.walls)
   worldLine('迁都',countryName(old.id)+'失守'+c.name+'，王廷迁至'+next.name+'。',next.id)
  }else{
   old.falls++;old.fallen=S.time;old.reserve=0;old.stability=0;old.income=0
   for(let e of relationsFor(old.id)){e.pact=false;if(e.war)settleWar(e,true)}
   worldLine('覆亡',countryName(old.id)+'最后的旗帜在'+c.name+'降下，故土归入'+countryName(t)+'。',c.id)
  }
 }
 if(revived){
  change.revived=true;c.capital=true;c.loyalty=83;c.guard=Math.max(670,c.guard)
  newcomer.capital=c.id;newcomer.rebirth++;newcomer.era++;newcomer.ascended=day()
  newcomer.reserve=1270;newcomer.gold=3780;newcomer.grain=5800;newcomer.stability=72
  for(let e of relationsFor(t)){e.trust=6;e.until=S.time+6*1440}
  worldLine('复国',c.name+'的市民再度升起'+dynasties[t][6]+'旗，'+countryName(t)+'复国。',c.id)
 }
 if(w.market)transfer13(w,c,old,newcomer,revived)
 newcomer.peak=Math.max(newcomer.peak,landsOf(t).length)
 for(let k of geo.neighbors[c.id])ensureEdge(t,province(k).owner)
 for(let id of geo.ports.get(c.id)?.routes||[]){
  let r=activeRoute(id);ensureEdge(province(r.a).owner,province(r.b).owner,true)
 }
 w.changes.push(change)
 if(w.changes.length>2800){let first=w.changes.shift();w.epoch=first.time;w.trimmed=true}
 w.highlights??=[]
}
function activeFrontiers(){
 let w=S.continent
 for(let e of w.edges){e.border=false;e.ocean=false}
 let byPair=new Map(w.edges.map(e=>[e.a*100+e.b,e]))
 for(let c of w.cities)for(let k of geo.neighbors[c.id]){
  let a=c.owner,b=province(k).owner
  if(a>=b)continue
  let e=byPair.get(a*100+b);if(e)e.border=true
 }
 for(let r of w.lanes){let e=laneTreaty(r);if(e)e.ocean=true}
}
function newSovereign(n){
 let old=n.king
 let west=[1,2,6].includes(regionOf[n.id])
 n.king=west?wp(['罗','赛','维','奥','安','兰','菲','伊','托','阿','艾','米'])+wp(['瑟','莉娅','恩','德','斯塔','林','萨','娜','奥','莱','洛','塔']):wp(['云','陆','夏','秦','苏','林','叶','姬','黎','白','萧','魏'])+wp(['长明','无涯','行舟','晚晴','星河','青岚','海宁','云起','沉香','文远'])
 if(n.revolts===0&&['世袭帝制','世袭王权'].includes(dynasties[n.id][5]))n.king=n.line+n.king.slice(1)
 if(n.house&&(n.house.chosen!=null||n.stability>=32&&!n.regime&&["世袭帝制","世袭王权"].includes(dynasties[n.id][5])))n.king=n.house.heir
 n.focus=preferredFocus(n);n.era++;n.rulerAge=16+wr(10);n.stability=Math.max(58,n.stability);n.ascended=day()
 worldLine('登基',countryName(n.id)+'的'+old+'退位，'+n.king+'继任，推行'+strategic[n.focus]+'。',n.capital)
}
function imperialDay(){
 let w=S.continent,rebels=[]
 activeFrontiers()
 for(let n of w.states){
  let i=n.id,owned=landsOf(i),income=0,gain=0
  if(!owned.length)continue
  if(early15(n))harvest15(n)
  if(i<3)n.focus=[0,3,1,2][policy(i)]??n.focus
  let war=relationsFor(i).some(e=>e.war),bad=weather()==='drought'&&i<3
  let urban=0
  for(let c of owned){
   if(c.outpost)continue
   let rural=ppl(c)-c.urban,seasonal=phase()===2?.214:phase()===3?(c.region===1?.046:.081):.149
   let output=round(rural*w.plus.mod.food/100*seasonal*(n.focus===0?1.22:1)*(bad?.52:1)*(c.product===0?1.35:1)*(c.region===3?.9:1)*(1+(n.culture||0)*.038)*(.4+.6*S.laws.yield))
   let balance=output-round(c.urban*.027)
   urban+=c.urban;gain+=balance;income+=round((c.urban*.009+rural*.006)*w.plus.mod.income/100)
   c.supply=clamp(c.supply+(n.grain>800?2:-9)+(bad?-5:0)+wr(5)-2,0,100)
   let isColony=c.home!==i,resent=isColony&&(n.stability<45||war&&n.grain<1200)
   c.loyalty=clamp(c.loyalty+(c.supply<28?-4:1)+(n.stability<38?-2:0)+(resent?-2:0)+wr(3)-1,0,100)
   let growth=(c.supply>30?.00083:-.0025)+(worldRandom()-.48)*.002
   c.urban=clamp(c.urban+round(c.urban*growth),600,200000)
   if(n.dev.born)for(let h of c.hamlets)h.n=clamp(h.n+round(h.n*growth+worldRandom()-.5),60,4500)
   if(c.guard<(c.capital?1650:550)&&n.reserve>250){c.guard+=20;n.reserve-=20}
   if(n.focus===3&&c.walls<5&&n.gold>1200&&wr(7)===0){n.gold-=320;c.walls++}
   if(isColony){
    let exiled=nation(c.home),lost=exiled.capital<0&&S.time-exiled.fallen>1440*11
    if((c.loyalty<20&&wr(4)===0)||(lost&&c.id===exiled.birthright&&wr(80)===0))rebels.push(c)
   }
  }
  let upkeep=round(armySize(i)*.041)
  n.income=(w.market&&!early15(n)?0:Math.round(income*(n.route===1?1.13:1)))-upkeep
  if(w.market&&!early15(n)){
   n.cab.owed=Math.max(0,upkeep-n.gold)
   pay13(n,-upkeep,4);n.gold=Math.max(0,n.gold)
  }else n.gold=clamp(n.gold+n.income,0,1e7)
  n.grain=clamp(n.grain+gain-round(upkeep*.65),0,60000)
  if(n.grain<650&&n.gold>650){
   let buy=Math.min(1850,round(n.gold*.22),round(urban*.012))
   n.gold-=round(buy*.55);n.grain+=buy
  }
  n.stability=clamp(n.stability+(n.grain>500?2:-4)+(war?-2:0)+(n.gold<500?-4:0)+wr(3)-1,5,100)
  if(n.gold>700&&n.grain>450&&n.reserve<6800){
   let levy=n.focus===2?315:173
   n.reserve+=levy;n.grain-=round(.65*levy);if(w.market&&!early15(n))pay13(n,-levy,4);else n.gold-=levy
  }
  if(i>=3){
   n.rulerAge++
   if(n.rulerAge>56||n.stability<17&&day()-n.ascended>=12&&wr(3)===0)newSovereign(n)
  }else if(n.grain>5000&&ledger(i).food<16){ledger(i).food+=10;n.grain-=100}
  advanceCulture(n,owned)
 }
 for(let c of rebels){
  c.loyalty=60;worldLine('易主',c.name+'的居民打开城门，回归'+countryName(c.home)+'。',c.id)
  annex(c,c.home)
 }
 let ongoing=w.edges.filter(e=>e.war).length
 for(let e of w.edges){
  let a=nation(e.a),b=nation(e.b)
  if(a.capital<0||b.capital<0)continue
  if(e.b<3){
   let l=neighbor(e.a,e.b);e.trust=l.score;e.pact=l.pact
   if(l.war&&!e.war&&!e.limited){mobilize(e,l.war.front>=0?e.a:e.b);e.limited=true}
   if(!l.war){if(e.war)settleWar(e,true);e.limited=false}
  }else if(!e.war){
   if(!e.border&&!e.ocean){e.pact=false;continue}
   let strain=(a.focus===2||b.focus===2?4:0)+(S.tone===3?4:0)+(a.grain<1000||b.grain<1000?2:0)
   let shift=[a,b].reduce((v,n)=>v+(n.dev.units[7]?[0,2,-2][n.dev.stance]:0),0)+foreignPolicy(a,b,e)+wr(29)-12-round((strain+1)*S.laws.conflict)-Math.trunc(e.trust*.045)
   if(e.ocean&&w.seaLaw==='peace')shift+=8
   if(e.ocean&&wr(19)===0&&w.seaLaw!=='peace')shift-=34
   e.trust=clamp(e.trust+shift,-95,95)
   if(e.trust>50&&!e.pact){e.pact=true;worldLine('盟约',countryName(e.a)+'与'+countryName(e.b)+'签订互助盟约。',a.capital)}
   if(e.trust<16)e.pact=false
   if(w.market&&!early15(a)&&!early15(b)){
    if(compact13(a.id,b.id))e.trust=Math.max(0,e.trust)
    if(e.trust< -47&&e.until<S.time&&ongoing<14)contest13(a.reserve>b.reserve?a:b,a.reserve>b.reserve?b:a,0)
   }else if(e.trust< -41&&(Math.max(a.culture,b.culture)<10||wr(4)===0)&&e.until<S.time&&ongoing<20&&mobilize(e,a.reserve>b.reserve?a.id:b.id))ongoing++
  }
  if(!(e.embargo>S.time)&&!e.war&&e.trust>-22&&(e.border||e.b<3)&&a.nature!==5&&b.nature!==5){
   let trade=(e.pact?110:47)+(a.focus===1||b.focus===1?45:0)
   e.trade+=trade;a.gold+=trade;b.gold+=trade
   let rich=a.grain>b.grain?a:b,poor=rich===a?b:a
   if(rich.grain>poor.grain+500&&poor.gold>90){rich.grain-=150;poor.grain+=150;poor.gold-=65;rich.gold+=65}
  }
 }
 seaDay();witnessDay(w);ageDay(w);if(w.fate)fateDay(w);if(w.nine)realmsDay9(w);if(w.archive)armistice10(w);recordEra();if(w.clans)familyDay12(w);if(w.market)industryDay13(w);daily17(w);if(w.annals)daily11(w)
}
