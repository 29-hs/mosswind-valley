
const cultures=['军国','海商','神权','学府','游牧','孤立']
const ambitions=['扩张领土，优先征兵','远洋贸易，争夺港口','传播信仰，组织圣战','设立学院，加速发明','逐水草迁徙，骑兵突袭','封闭边境，加固长城']
const gods=['生命','雷霆','烈火','潮汐','梦境','幽冥','时光']
const orders=['常青会','雷鸣教','圣火军','潮音教','星梦会','守墓人','时轮院']
const relics=['世界树之种','鸣雷锤','赤焰旗','潮汐螺','月光镜','黄泉灯','时之沙']
const beasts=['白鹿','雷鹰','火狮','鲸灵','梦蝶','渡鸦','龙龟']
const aspects=['万物复苏','霹雳破城','战火加护','引潮护港','众生同梦','亡灵归乡','岁月跃迁']
const divinePrices=[6,10,8,6,7,11,12]
const signs=['补给、人口和民心增长','击破两层城墙，减少守军','三天内提升该国远征军战力','沿岸风暴消散，内陆也能丰收','增进与邻国的信任','唤回流民，招募守军','使本国获得数日科研进度']
const news7=(kind,text,c)=>worldLine(kind,text,c.id)
const campaignName=q=>q.holy?'圣战':q.lane>=0?'登陆战':'围城'
function awakenAges(w){
 if(!w.ages){
  w.ages={since:S.time,patron:0,rites:[],cool:0,trees:[],heroes:[],relics:[],crises:[],level:0,pilgrims:0,records:[],missions:[],branches:0}
  for(let n of w.states){
   n.nature=n.id%6;n.line=n.king?.slice(0,1)||'谷';n.revolts=0;n.zeal=36+wr(45);n.sect=(regionOf[n.id]+Math.floor(n.id/3))%7
   n.commander={name:citizenName(n.birthright,4),wins:0,service:day()}
   n.route=[0,1,2][n.id%3];n.research=0;n.orbit=0
   let old=n.culture||0
   n.culture=old?[0,2,4,5,6][old]:0
   n.insight=Math.max(n.insight||0,[0,32,84,159,265,418,636,914,1270][n.culture])
  }
  for(let m of w.milestones)m.level=[0,2,4,5,6][m.level]
  for(let c of w.cities){
   c.orig=c.urban;c.soul.wealth=15+wr(75);c.soul.goal=wr(5);c.soul.merit=0;c.soul.line=c.id;c.soul.parent=''
   c.zone=biome(c);c.ruin=0
  }
  for(let e of w.edges)if(e.war)formArmy(e.war)
 }
 provinceLegacy(w)
 if(typeof resetSeven==='function')resetSeven()
}
function biome(c){
 return c.region===1?'冰原':c.region===3?'沙漠':c.region===6?'火山':c.region===7?'湿地':noise(c.x,c.y,146,S.origin)>.42?'山地':c.region===2?'雨林':c.region===5?'竹海':'草原'
}
function preferredFocus(n){return [2,1,0,0,2,3][n.nature]??0}
function discoveryRate(n,owned){
 let base=1.4+Math.min(3,owned.length*.22)+(n.stability>=60?.9:0)+(n.grain>1600?.8:0)+Math.min(1.5,(n.merchants||0)*.02)
 let diffusion=relationsFor(n.id).some(e=>e.pact&&nation(warSide(e,n.id)).culture>n.culture)
 return base*(n.nature===3?1.64:n.nature===5?.69:1)*(n.route===2?1.18:1)+(diffusion?1.7:0)
}
function foreignPolicy(a,b,e){
 let faith=(a.nature===2||b.nature===2)&&a.sect!==b.sect
 return (faith?-2:0)+(a.nature===0||b.nature===0?-2:0)+(e.ocean&&(a.nature===1||b.nature===1)?2:0)+(a.nature===5||b.nature===5?1:0)
}
function recordLife(type,msg,id){
 let w=S.continent,c=province(id),a=w.ages
 if(['联军','和约','神话','革命','分裂','迁都','复国','覆亡','神迹','天灾','登月','远星','背叛','阵亡','圣战','先知','弑神','奇观','易主','纪元'].includes(type)){
  a.records.unshift({type,msg,city:id,time:S.time})
  if(a.records.length>110)a.records.pop()
 }
 if(c&&['神迹','易主','天灾','奇观','迁都','复国','覆亡'].includes(type)){
  let s=c.soul
  s.notes??=[];s.notes.unshift([S.time,msg]);s.notes.length=Math.min(3,s.notes.length)
 }
}
function formArmy(q){
 let n=nation(q.attacker),def=nation(q.defender),c=province(q.to)
 q.army=[0,0,0,0,0];let pool=q.count
 for(let [j,val] of [[4,q.lane>=0?.14:0],[3,n.culture>=2?.12:.035],[2,n.nature===4?.33:.17],[1,.21]]){
  let k=round(val*q.count);q.army[j]=k;pool-=k
 }
 q.army[0]=pool;q.supply=clamp(round(n.grain/80)+31,30,100)
 q.general=n.commander.name;q.weather=phase()===3?'大雪':wr(5)===0?'暴雨':'晴朗'
 q.holy=n.nature===2&&n.sect!==def.sect
 q.arrive=q.at+round((q.end-q.at)*.7)
 if(S.continent.fate)plot8(q)
 if(q.arrive<S.time)q.arrive=S.time-1
 if(q.holy)news7('圣战',orders[n.sect]+'向'+c.name+'发起圣战，'+q.general+'领军。',c)
}
function combatRatio(q){
 let n=nation(q.attacker),d=nation(q.defender),c=province(q.to)
 let [,bow,horse,siege,ship]=q.army
 let terrain=c.zone==='草原'?horse/q.count*.55:['山地','雨林','竹海'].includes(c.zone)?bow/q.count*.4-.16:c.zone==='湿地'?-.09:0
 let force=(n.culture-d.culture)*.037+Math.min(.17,n.commander.wins*.024)+(n.route===0?.09:0)-(d.nature===5?.12:0)
 return clamp(.87+((q.spirit??70)-70)/230+terrain+force+siege/q.count*.8+ship/q.count*.7+(q.supply-65)/250+(q.weather==='晴朗'?0:-.108)+(n.flame>S.time?.28:0)+(q.holy?.05:0),.38,1.85)
}
function warAftermath(q,won){
 let w=S.continent,n=nation(q.attacker),d=nation(q.defender),c=province(q.to)
 let commander=n.commander
 let alliance=w.ages.congress
 if(alliance&&q.side!=null){alliance.score[won?q.side:1-q.side]++;if(won&&!alliance.prizes.includes(c.id))alliance.prizes.push(c.id)}
 if(won){
  commander.wins++
  c.ruin=Math.max(c.ruin,2+wr(6));n.gold+=120
  if(q.holy)d.sect=n.sect
  if(n.nature===4){let food=Math.min(650,d.grain);n.grain+=food;d.grain-=food}
 }else if(wr(10)===0&&commander.name===q.general){
  let betray=n.stability<45
  news7(betray?'背叛':'阵亡',commander.name+(betray?'率亲卫投奔'+countryName(d.id):'在'+c.name+'战死')+'，一生赢得 '+commander.wins+' 场战役。',c)
  if(betray)d.reserve+=round(q.count*.16)
  n.commander={name:citizenName(c.id,day()),wins:0,service:day()}
  if(n.legions&&q.unit===0)n.legions[0].captain=n.commander.name
 }
 if(won&&n.nature===0&&commander.wins>=6&&n.id>=3&&wr(4)===0){
  n.king=commander.name;n.line=n.king[0];n.era++;n.ascended=day();n.rulerAge=17
  news7('革命',countryName(n.id)+'的将军'+n.king+'率军入京，建立新王朝。',seat(n.id))
 }
}
function ageTick(w){
 let a=w.ages
 if(!a)return
 for(let q of a.rites)if(q.at<=S.time)enactGod(q)
 if(a.rites.length)a.rites=a.rites.filter(q=>q.at>S.time)
 if(S.time%360)return
 for(let e of w.edges)if(e.war?.army){
  let q=e.war,n=nation(q.attacker),need=round(q.count*.025)
  let cut=province(q.from).supply<25||n.grain<need||q.lane>=0&&activeRoute(q.lane).storm>S.time
  if(q.road){
   cut=cut||q.isolated||q.road.some(id=>province(id).owner!==n.id||province(id).supply<14||province(id).ruin>0)
   if(cut&&!q.cut)news7('断粮',q.general+'的粮道中断，远征军开始消耗随军储粮。',province(q.from))
   q.cut=cut
   if(S.time>=q.arrive&&province(q.to).owner===q.defender){
    let fort=province(q.to),siege=q.army[3]
    fort.supply=Math.max(0,fort.supply-(cut?2:7))
    if(!cut&&siege>60&&fort.walls>0){fort.walls--;q.breach=(q.breach||0)+1}
    if(fort.supply<18){fort.guard=Math.floor(fort.guard*.91);fort.loyalty=Math.max(1,fort.loyalty-3)}
    if(fort.supply<8&&q.supply>50&&q.count>fort.guard*1.8&&!q.yielded){
     q.yielded=true;news7('开城',fort.name+'粮仓见底，守将向'+q.general+'递交降书。',fort)
    }
   }
   if(cut&&q.supply<30&&q.count>70){q.count-=5;let j=q.army.indexOf(Math.max(...q.army));q.army[j]-=5}
  }
  n.grain=Math.max(0,n.grain-need)
  q.supply=clamp(q.supply+(cut?-13:n.culture>=7?5:2),0,100)
 }
}
function civicTurn(w,n,owned){
 let c=seat(n.id),a=w.ages
 if(n.id>=3&&day()%5===0)n.focus=preferredFocus(n)
 
 if(n.culture>=8&&day()%4===0&&!n.prophet)n.zeal=Math.max(5,n.zeal-1)
 if(n.nature===5&&n.gold>800&&c.walls<8&&day()%6===0){c.walls++;n.gold-=240}
 if(n.nature===4&&day()%4===0){
  let poor=owned.find(t=>t.supply<35&&t.urban>900)
  if(poor&&poor!==c){poor.urban-=75;c.urban+=75}
 }
 if(n.culture>=5&&n.nature===3&&n.gold>3500&&!n.college){n.gold-=900;n.college=c.id+1}
 if(n.college)n.insight+=.8
 if(n.culture>=7)n.gold+=45*owned.length
 if(n.culture>=11)n.insight+=2
 if(n.culture>=15&&day()%12===n.id%12&&n.gold>5000){
  n.gold-=2700;n.orbit++
  if([1,4,10].includes(n.orbit))news7(n.orbit===4?'登月':'远星',countryName(n.id)+['','发射首艘载人飞船。','','','首次登月。','','','','','','向群星发射了探测器。'][n.orbit],c)
 }
 if(n.id>2&&(n.stability<23||owned.length>15&&n.stability<53)&&day()-(n.lastRevolt||0)>19&&wr(4)===0){
  n.lastRevolt=day();n.revolts++;n.nature=wr(6);n.focus=preferredFocus(n);n.era++;n.king=by12(c,c.soul.gen);n.line=n.king[0];n.ascended=day();n.rulerAge=16;n.stability=55
  n.dev.regime=-1;n.regime=wp(['共和国','军政府','议会制','新王朝']);news7('革命',countryName(n.id)+'爆发革命，'+n.king+'从'+guildJobs[c.soul.job]+'成为领袖，确立'+n.regime+'。',c)
  let breakaway=owned.filter(t=>!t.capital&&t.home!==n.id).sort((x,y)=>x.loyalty-y.loyalty)
  if(breakaway.length>=2){
   let first=breakaway[0],group=breakaway.filter(t=>t.home===first.home)
   for(let t of group)annex(t,first.home)
   news7('分裂',first.name+'等 '+group.length+' 座城市宣布脱离'+countryName(n.id)+'，归入'+countryName(first.home)+'。',first)
  }
 }
 if(n.nature===2&&day()%5===0){
  let e=relationsFor(n.id).find(e=>e.pact||e.border&&e.trust>25)
  if(e){let other=nation(warSide(e,n.id));if(other.zeal<n.zeal-15){other.sect=n.sect;other.zeal+=8}}
 }
 if(n.culture>=11&&n.zeal<35&&!n.rebel){n.rebel=true;news7('弑神',countryName(n.id)+'的学者结成弑神议会，开始抵制神迹。',c)}
 if(n.rebel&&n.zeal>=55)n.rebel=false
 if(n.zeal>=75&&!n.prophet){
  n.prophet=by12(c,c.soul.gen);c.temple=n.sect
  news7('先知',n.prophet+'在'+c.name+'建立了'+orders[n.sect]+'的神殿，奉'+beasts[n.sect]+'为圣兽。',c)
 }
}
function familyTurn(w,c){
 let s=c.soul,a=w.ages,n=nation(c.owner),name=by12(c,s.gen)
 if(c.ruin>0){c.ruin--;c.supply=Math.max(0,c.supply-3)}
 if(s.lastGen!==s.gen){
  if(s.lastGen!=null){
    if(a.trees.includes(c.id)){s.diary??=[];s.diary.unshift([day(),name,"继承了"+by12(c,s.lastGen)+"与"+(s.spouse||"家人")+"的家业"]);s.diary.length=Math.min(18,s.diary.length)}
   let prev=by12(c,s.lastGen)
   s.parent=prev;s.wealth=round(s.wealth*.75);s.spouse='';s.child='';s.merit=0;s.goal=wr(5)
   if(w.clans)succession12(c)
   if(a.trees.includes(c.id)||c.capital)heroRecord(c,prev+'去世，'+name+'继承了家业与 '+s.wealth+' 枚金币。',prev)
  }
  s.lastGen=s.gen;s.notes=[];s.fame=""
 }
 let years=day()-s.since
 if(s.spouse&&s.affection==null)s.affection=58
 if(s.spouse)s.affection=clamp((s.affection||50)+(c.supply<35?-3:1),0,100)
 if(years>=11&&!s.spouse){s.spouse=citizenName(c.id,s.gen+631);s.affection=52;if(w.clans)trace12(c,2,s.spouse,c.ruin?2:s.wealth<55?1:0);if(a.trees.includes(c.id))heroRecord(c,name+'与'+s.spouse+'在'+c.name+'成家。',name)}
 if(years>=17&&s.spouse&&!s.child){s.child=by12(c,s.gen+1);if(w.clans){s.family.childAt=day();trace12(c,3,s.child)}if(a.trees.includes(c.id))heroRecord(c,s.child+'降生，成为'+name+'的继承人。',name)}
 s.wealth=clamp(s.wealth+(c.supply<30?-3:1)+(s.job===0?1:0),0,99999)
 if(day()%6===c.id%6)s.merit+=c.loyalty>=60?2:1
 if(s.merit>=16&&!s.fame){
  s.fame=['科学家','诗人','将领','探险家','改革者'][s.goal]
  if(w.clans)trace12(c,4,s.job,s.goal)
  if(s.goal===0)n.insight+=5
  if(s.goal===1)c.loyalty=Math.min(100,c.loyalty+6)
  if(s.goal===2)n.reserve+=45
  if(s.goal===3)n.gold+=60
  if(s.goal===4)n.stability=Math.min(100,n.stability+3)
  if(c.capital||a.trees.includes(c.id))heroRecord(c,name+'从'+guildJobs[s.job]+'成为'+s.fame+'，为'+countryName(c.owner)+'作出贡献。',name)
 }
 if(years<2)s.fame=''
 if(c.hamlets.length<7&&c.urban>=c.orig*(1.04+.07*Math.max(0,c.hamlets.length-3))&&c.supply>50&&day()%9===c.id%9){
  let angle=wr(628)*.01,x=round(c.x+44*cos(angle)),y=round(c.y+44*sin(angle))
  if(geo.ownership[cellAt(x,y)]===c.id&&c.hamlets.every(h=>Math.hypot(h.x-x,h.y-y)>17)){
   c.urban-=130;c.hamlets.push({name:c.name.slice(0,2)+['东','南','西','北','新','上','下'][c.hamlets.length]+'村',x,y,n:130,settled:day()});a.branches++
  }
 }
}
function heroRecord(c,msg,name){
 let a=S.continent.ages
 a.heroes.unshift({name,msg,city:c.id,time:S.time,type:'列传'})
 if(a.heroes.length>130)a.heroes.pop()
}
function ageDay(w){
 coalitionDay(w);provinceLegacy(w)
 for(let n of w.states)if(n.capital>=0)civicTurn(w,n,landsOf(n.id))
 for(let c of w.cities)familyTurn(w,c)
 let a=w.ages
 a.crises=a.crises.filter(e=>e.end>S.time)
 if(day()%6===0){
  let c=wp(w.cities),kind=c.zone==='火山'?'火山喷发':geo.ports.has(c.id)?'海潮倒灌':wp(['河道改流','地震','旱灾'])
  if(kind==='河道改流')c.river=(c.river||0)+1
  c.ruin=4;c.supply=Math.max(4,c.supply-26)
  let refugees=round(c.urban*.022),p=province(c.soul.friend)
  c.urban-=refugees;p.urban+=refugees;if(w.fate)caravan8(c,p,1,refugees)
  if(w.clans)trace12(c,9,kind,refugees,p.id)
  a.crises.push({city:c.id,kind,end:S.time+5760})
  news7('天灾',c.name+'遭遇'+kind+'，'+refugees+' 人迁往'+p.name+'。',c)
 }
 let level=w.fate?.heat>=18?1:[0,1,0,-1][phase()]
 if(level!==a.level){a.level=level;if(typeof landRevision!=='undefined')landRevision=-1}
 if(day()%7===0&&a.relics.length&&typeof power==='function')power(1)
}
function enactGod(q){
 let w=S.continent,a=w.ages,c=province(q.id),n=nation(c.owner),k=q.k
 if(n.rebel&&(n.culture===19||wr(2)===0)){news7('弑神',c.name+'的弑神议会截断了祭仪。',c);return}
 if(k===0){c.supply=100;c.loyalty=Math.min(100,c.loyalty+16);c.urban+=round(c.urban*.025);c.ruin=0}
 if(k===1){c.walls=Math.max(1,c.walls-2);c.guard=round(c.guard*.67)}
 if(k===2)n.flame=S.time+4320
 if(k===3){n.grain+=3000;for(let r of w.lanes)if([province(r.a).owner,province(r.b).owner].includes(n.id)){r.calm=S.time+4320;r.storm=0}}
 if(k===4)for(let e of relationsFor(n.id))e.trust=Math.min(100,e.trust+24)
 if(k===5){c.guard+=220;c.urban+=166}
 if(k===6)n.insight+=42
 n.sect=k;n.zeal=clamp(n.zeal+([1,2].includes(k)?-16:17),0,100)
 c.temple=k;a.pilgrims++;spreadCreed(c,k)
 if(!a.relics.includes(k))a.relics.push(k)
 let d=S.divine;d.last=S.time;d[[1,2].includes(k)?'bad':'good']++;identity()
 let line=beasts[k]+'现身'+c.name+'，'+orders[k]+'奉「'+relics[k]+'」为圣物。'
 if(w.clans)trace12(c,18,k)
 news7('神迹',line,c)
 heroRecord(c,by12(c,c.soul.gen)+'亲眼看见'+beasts[k]+'降临，成为神选者。',by12(c,c.soul.gen))
 c.chosen=c.soul.gen
}

// Joined campaigns share reserves and remember gains until the armistice.
function coalitionDay(w){
 let a=w.ages
 if(a.congress&&S.time>=a.congress.until){
  let war=a.congress
  a.congress=null
  let victor=war.score[0]>=war.score[1]?0:1,claims=war.prizes.filter(id=>war.sides[victor].includes(province(id).owner))
  let divided=[]
  for(let id of claims){
   let city=province(id)
   if(city.capital)continue
   let ally=war.sides[victor].filter(i=>nation(i).capital>=0&&geo.neighbors[id].some(k=>province(k).owner===i)).sort((x,y)=>landsOf(x).length-landsOf(y).length)[0]
   if(ally!=null&&ally!==city.owner){annex(city,ally);divided.push(city.name)}
  }
  let parties=war.sides.flat()
  for(let e of w.edges)if(parties.includes(e.a)&&parties.includes(e.b)){
   if(e.war)settleWar(e,true)
   e.until=Math.max(e.until,S.time+1440*7)
  }
  let treaty=war.name+'结束，两方战果 '+war.score.join(' 比 ')+'。'+(divided.length?divided.join('、')+'按和约转交盟军。':'各方承认现有疆界。')
  news7('和约',treaty,province(war.cap));a.lastTreaty=treaty
 }
 let war=a.congress
 if(!war&&day()-(a.lastWar||0)>=31){
  let possible=w.edges.filter(e=>e.war&&e.b>=3)
  if(!possible.length)return
  let first=possible.sort((a,b)=>(b.war.lane>=0)-(a.war.lane>=0))[0].war
  let sides=[[first.attacker],[first.defender]]
  for(let d of [0,1])for(let i of sides[d]){
   if(sides[d].length>=5)break
   let list=relationsFor(i).filter(e=>!e.war&&(e.pact||e.trust>=15)&&(e.ocean||e.border)).sort((x,y)=>y.trust-x.trust)
   for(let e of list){
    let j=warSide(e,i)
    if(sides.flat().includes(j)||nation(j).capital<0||nation(j).nature===5)continue
    sides[d].push(j)
    if(sides[d].length>=5)break
   }
  }
  if(sides.some(arr=>arr.length<2))return
  let c=province(first.to)
  let continents=new Set(sides.flat().map(i=>regionOf[i])).size
  war=a.congress={cap:c.id,name:c.name+(continents>=3?'世界大战':'同盟战争'),sides,score:[0,0],prizes:[],until:S.time+12*1440}
  a.lastWar=day()
  news7('联军',war.name+'爆发，'+sides.flat().length+' 国参战，波及 '+continents+' 片地区。',c)
 }
 if(!war)return
 for(let side of [0,1])for(let i of war.sides[side]){
  let enemy=war.sides[1-side],n=nation(i)
  if(n.capital<0)continue
  for(let e of relationsFor(i)){
   if(enemy.includes(warSide(e,i))&&!e.war&&e.until<S.time&&(e.border||e.ocean)&&e.b>=3&&wr(3)===0)mobilize(e,i)
  }
 }
}
function coalitionForce(q){
 let war=S.continent.ages.congress
 if(!war)return 0
 let side=war.sides.findIndex(arr=>arr.includes(q.attacker))
 if(side<0||!war.sides[1-side].includes(q.defender))return 0
 q.side=side
 let power=0
 for(let d of [0,1])for(let i of war.sides[d]){
  let n=nation(i)
  if(n.capital<0||i===q.attacker||i===q.defender||n.reserve<350||n.grain<250)continue
  n.grain-=120;n.reserve-=65;power+=d===side?115:-115
 }
 return power
}
function provinceLegacy(w){
 let a=w.ages
 if(!a.creeds)a.creeds=regions.map(r=>({love:0,fear:0,story:'',zone:r.id}))
 for(let r of a.creeds){
  if(!r.story||r.told||S.time-r.at<7*1440)continue
  r.told=true
  let msg=regions[r.zone].name+'流传着《'+r.title+'》：'+r.story
  news7('神话',msg,province(r.city))
  if(typeof record==='function')record(msg,'传说',-1)
 }
}
function spreadCreed(c,k){
 let w=S.continent
 provinceLegacy(w)
 let b=w.ages.creeds[c.region],harsh=[1,2].includes(k)
 b[harsh?'fear':'love']++
 b.at=S.time;b.city=c.id;b.told=false
 b.title=beasts[k]+(harsh?'之怒':'之约')
 b.story=witnessName(c)+'在'+c.name+'遇见'+beasts[k]+(harsh?'，城中人从此在雷雨夜闭门不出。':'，人们每年在这里点亮长灯。')
 for(let e of relationsFor(c.owner)){
  let v=nation(warSide(e,c.owner))
  if(v.capital>=0&&e.pact&&v.zeal<55)v.sect=k
 }
}
