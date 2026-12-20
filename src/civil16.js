// Name, landmark, equipment, knowledge threshold, daily benefit, food and income policies.
const eras16=[
 ['石器时代','篝火营地','石矛',0,'围猎与采集维持聚落。','采集与狩猎','磨制石斧'],
 ['农业时代','灌溉农场','猎弓',32,'灌溉让各地每日多收 80 粮。','开垦农田','烧制陶器'],
 ['青铜时代','青铜工坊','青铜战斧',84,'工坊向国库每日缴纳 40 金。','兴修水渠','铸造铜器'],
 ['铁器时代','冶铁炉','铁甲军团',142,'军团每日补充 24 名预备兵。','铁犁深耕','锻造铁器'],
 ['封建时代','封建城堡','重骑兵',211,'各地庄园每日再贡献 110 粮。','经营庄园','建造水磨'],
 ['文艺复兴','印刷学社','火绳枪',296,'印刷术每天增加 2 点知识。','改良农具','印刷书籍'],
 ['大航海时代','远洋船坞','风帆战舰',398,'每座海港每天带来 32 金。','扩建渔港','开辟商路'],
 ['蒸汽时代','蒸汽铁路','野战炮',518,'执政后开放工厂、商品市场和议会。'],
 ['电气时代','城市电网','装甲车',655,'电网令工业品产量提高 12%。'],
 ['世界大战时代','航空基地','战机编队',810,'战时额外动员 65 名预备兵。'],
 ['原子时代','核电站','核威慑',985,'威慑让邻国更少主动挑起争端。'],
 ['信息时代','数据中心','卫星侦察',1180,'借助网络，每个领先的友邦每天额外传播 1 点知识。'],
 ['人工智能时代','智能工厂','无人机群',1395,'自动化再增产 18%，岗位需求下降 10%。'],
 ['生物科技时代','生命研究院','医疗无人机',1630,'每座城市每天多接纳 12 名新居民。'],
 ['聚变时代','聚变能源塔','等离子护盾',1885,'清洁能源使每城每日额外消散 4 点烟霾。'],
 ['星际探索时代','轨道发射场','轨道支援',2160,'国库充裕时发射飞船，开启星外远征。'],
 ['行星文明','轨道电梯','行星卫队',2460,'可以派遣殖民船，每座存续的殖民地每天送回 180 金。'],
 ['恒星文明','戴森环','恒星舰队',2785,'恒星能源每日为国库带来 420 金。'],
 ['银河文明','虫洞星门','跃迁舰队',3135,'星门将远征工期减半，殖民收益翻倍。'],
 ['超维文明','创世中枢','维度屏障',3510,'文明可以孕育自主演化的新世界，也可能拒绝神迹。']
]
const stages=eras16.map(a=>a[0]),discoveries=eras16.map(a=>a[1]),arms8=eras16.map(a=>a[2]),techCost=eras16.map(a=>a[3])
const paths16=[['军事','后备兵','军团训练','防线协同'],['生态','粮仓','林地恢复','净化空气'],['科研','学堂','实验室','开放学术'],['经济','集市','银行','商业网络'],['信仰','祭坛','神殿','朝圣之路']]
function newCivil16(n){
 return {branch:[0,3,4,2,1,1][n.nature]??2,depth:[0,0,0,0,0],peak:n.culture,strain:0,ruins:0,mission:0,end:0,worlds:0}
}
function upgrade16(w){
 if(w.v16)return
 const map=[0,1,2,4,6,7,8,11,15],cost=[0,32,84,159,265,418,636,914,1270]
 for(let n of w.states){
  const old=n.culture,k=map[old],ratio=old===8?0:clamp((n.insight-cost[old])/(cost[old+1]-cost[old]),0,1)
  n.culture=k;n.insight=techCost[k]+ratio*(techCost[k+1]-techCost[k])
  n.civ=newCivil16(n)
 }
 if(w.dawn!=null)w.dawn=map[w.dawn]
 for(let m of w.milestones)m.level=map[m.level]??0
 for(let f of w.annals?.frames||[])for(let row of f.data)row[7]=map[row[7]]??0
 for(let p of w.nine?.stars||[]){
  p.tech=map[p.tech]??0
  for(let t of p.tribes)t.tech=map[t.tech]??0
 }
 w.v16=true
}
function validate16(w,fail,valid){
 if(!w.v16)return
 for(const n of w.states){
  const x=n.civ
  if(!x||!valid(x.branch,5)||!valid(x.peak,20)||x.peak<n.culture||!Array.isArray(x.depth)||x.depth.length!==5||!x.depth.every(v=>valid(v,31))||!valid(x.mission,4)||!valid(x.strain,6)||!Number.isFinite(x.end+x.ruins+x.worlds+n.insight))fail()
 }
}
function rank16(x,i){return x.depth[i]>=30?3:x.depth[i]>=14?2:x.depth[i]>=5?1:0}
function progress16(n){
 let k=n.culture
 return k===19?100:clamp(Math.floor(100*(n.insight-techCost[k])/(techCost[k+1]-techCost[k])),0,99)
}
function story16(n,line){
 worldLine('纪元',countryName(n.id)+line,n.capital)
 if(n.cab)post13(n,'文明',line)
 if(here13(n)&&desk13)desk13.alert=true
}
function cycle16(n,owned){
 let x=n.civ,k=n.culture,i=x.branch
 if(x.depth[i]<30)x.depth[i]++
 if(!here13(n)&&x.depth[i]===30&&x.depth.some(v=>v<30))x.branch=(i+1)%5
 let [mil,eco,sci,cash,faith]=paths16.map((_,j)=>rank16(x,j))
 let war=relationsFor(n.id).some(e=>e.war)
 let crisis=(n.stability<28&&(!n.grain||war||n.gold<150))||owned.filter(c=>c.ruin>0).length*2>=owned.length
 x.strain=crisis&&k>0?x.strain+1:Math.max(0,x.strain-1)
 if(x.strain>=5){
  x.strain=0;x.ruins++;x.peak=Math.max(x.peak,k)
  n.culture=--k;n.insight=techCost[k]
  seat(n.id).eco.ruins=true
  if(k===6&&n.cab&&S.continent.dawn!=null){
   let a=S.continent.market
   a.deals=a.deals.filter(q=>q.from!==n.id&&q.to!==n.id)
   a.plays=a.plays.filter(q=>q.from!==n.id&&q.to!==n.id)
   n.cab.pending=null
  }
  story16(n,'在长期危机中退回'+stages[k]+'，遗迹保存了失落的技艺。')
  return false
 }
 n.reserve=Math.min(16000,n.reserve+mil*15+(k>=3?24:0)+(k>=9&&war?65:0))
 n.gold+=cash*48+(k>=2?40:0)+(k>=6?owned.filter(c=>geo.ports.has(c.id)).length*32:0)+(k>=17?420:0)
 n.grain=Math.min(60000,n.grain+eco*65+(k>=1?80:0)+(k>=4?110:0))
 if(faith&&day()%(5-faith)===0)n.zeal=Math.min(100,n.zeal+1)
 if(eco>=2||k>=13)for(let c of owned){
  if(eco>=2)c.eco.wood=Math.min(100,c.eco.wood+1)
  if(k>=13)c.urban+=12
  c.eco.smog=Math.max(0,c.eco.smog-(eco===3?2:0)-(k>=14?4:0))
 }
 if(k>=16)for(let p of S.continent.nine.stars)if(p.tribes.some(t=>t.origin===n.id&&t.pop))n.gold+=k>=18?360:180
 if(x.mission&&day()>=x.end)finish16(n)
 if(k>=15&&S.continent.nine.stars.length<4&&!x.mission&&!here13(n)&&day()%31===n.id%31&&n.gold>9500)command16(n,k===19&&!x.worlds?7:k>=16?6:5)
 if(k===19&&n.zeal<50&&!n.rebel){n.rebel=true;story16(n,'的创世中枢宣布独立，拒绝神迹。')}
 if(crisis)return false
 n.insight+=sci*1.4+(k>=5?2:0)+(k>=11?relationsFor(n.id).filter(e=>e.pact&&nation(warSide(e,n.id)).culture>k).length:0)
 return true
}
const trips16=[['深空勘探',15,1200,4],['建立殖民地',16,2200,6],['孕育新世界',19,5000,10]]
function command16(n,i){
 const x=n.civ
 if(!Number.isInteger(i)||i<0||i>7||n.capital<0)return [false,'无效的文明决策。']
 if(i<5){
  x.branch=i
  return [true,'转向'+paths16[i][0]+'路线。已有积累保留。']
 }
 const [name,era,cost,time]=trips16[i-5]
 if(x.mission||n.culture<era||n.gold<cost||i===7&&S.continent.nine.stars.length>=24)return [false,'时代、资金或星球空位不足，或已有远征在途。']
 if(i===6&&seat(n.id).urban<1300)return [false,'首都人口不足。']
 n.gold-=cost;x.mission=i-4;x.end=day()+Math.ceil(time/(n.culture>=18?2:1))
 return [true,name+'已经开始，第 '+x.end+' 天完成。']
}
function seedPlanet16(n,create){
 let stars=S.continent.nine.stars,seed=(S.origin+1753*(1+stars.length)+day()*11+n.id)>>>0
 let p={parent:-1,name:(create?'镜界':'远星')+'·'+(stars.length+1),seed,rng:seed,count:4,width:96,water:48,initial:60,tech:2,mode:0,climate:0,rich:2,conflict:10,tribes:[],visitors:[],animals:[],log:[],winter:0,rebirth:0,cycle:1}
 let grid=kernel9(p)
 p.land=encode9(grid);p.own=encode9(new Uint8Array(grid.length))
 for(let i=0;i<(create?6:2);i++)found9(p,randomSite9(p))
 flush9(p);stars.push(p)
 event9(p,countryName(n.id)+(create?'孕育了这个世界。':'的探测船进入轨道。'))
 return p
}
function finish16(n){
 let x=n.civ,i=x.mission,stars=S.continent.nine.stars
 x.mission=0
 let fail=()=>{n.gold+=trips16[i-1][2];story16(n,'的远征未能完成，资金已退回。')}
 if(n.culture<trips16[i-1][1]||i===3&&stars.length>=24)return fail()
 if(i===2){
  if(seat(n.id).urban<1300)return fail()
  let p=stars.find(p=>!p.visitors.includes(n.id)&&!p.winter&&randomSite9(p)>=0)
  if(!p&&stars.length<24)p=seedPlanet16(n,false)
  if(!p||!found9(p,randomSite9(p),n.id))return fail()
  seat(n.id).urban-=120;p.visitors.push(n.id);flush9(p)
  story16(n,'的 120 名移民在'+p.name+'建立据点。')
 }else if(stars.length<24){
  let p=seedPlanet16(n,i===3)
  if(i===3)x.worlds++
  story16(n,(i===3?'创造了':'发现了')+p.name+'。')
 }else{n.insight+=45;story16(n,'完成深空巡航，带回 45 点知识。')}
 n.orbit++
}
function panel16(n){
 let k=n.culture,x=n.civ,pc=progress16(n)
 let summary=k===19?'文明已抵达超维时代':discoveries[k+1]+' · '+pc+'%'
 let status=x.strain?'危机持续度 '+x.strain+' / 5，研究可能停滞。':k<x.peak?'正在重建，遗迹使研究翻倍。':'研究进度由各国独立积累。'
 let tree=paths16.map(([name,...nodes],j)=>{
  let rank=rank16(x,j)
  return btn13('civil/'+j,'<b>'+name+' · '+rank+'/3</b>'+bar13(x.depth[j]/30*100)+'<small>'+(rank===3?'已掌握':nodes[rank]+'　'+x.depth[j]+'/'+[5,14,30][rank])+'</small>',j===x.branch?'picked13':'')
 }).join('')
 let stars=S.continent.nine.stars
 let space=k<15?'':section13('星际远征',tip13(x.mission?trips16[x.mission-1][0]+' · 第 '+x.end+' 天完成':'发现新星、派遣移民，或创造独立演化的文明。星系最多容纳 24 颗星球。')+
 '<div class="exp16">'+trips16.map(([name,era,cost,t],i)=>btn13('civil/'+(i+5),name+' · '+(era>k?stages[era]:cost+' 金 / '+Math.ceil(t/(k>=18?2:1))+' 天'),era<=k?'gold13':'',!!x.mission||era>k||n.gold<cost||i===2&&stars.length>=24)).join('')+'</div>'+
 stars.map((p,i)=>pair13(p.name,p.tribes.filter(t=>t.pop).length+' 支文明 · '+fullNumber(p.tribes.filter(t=>t.pop&&t.origin===n.id).reduce((s,t)=>s+t.pop,0))+' 本国移民')).join('')+(!net14&&stars.length?btn13('stars16','打开星系地图 →'):'') ,n.orbit+' 次任务')
 return '<div class="tech16">'+section13(stages[k]+' · '+discoveries[k],tip13(eras16[k][4])+pair13(k<19?'下一站 · '+stages[k+1]:'文明顶点',summary)+bar13(pc)+tip13(status+' 历史巅峰 · '+stages[x.peak]+'　衰退 '+x.ruins+' 次')+
 '<div class="branch16">'+tree+'</div>'+tip13('选择一条路线，每日积累 1 点，达到 5、14、30 点时升级。每级分别增加每日兵源 15、粮食 65、知识 1.4、收入 48 金，或加快信仰恢复。切换保留进度。')+
 tip13('民心低于 28 且处于战争、断粮或国库不足 150 金，或半数领地受灾时，危机累积。达到 5 点倒退一个时代，安定一天消退一点。'),paths16[x.branch][0]+'路线')+space+'</div>'
}
// All landmarks use the same 72 x 76 pixel grid and ground baseline as the atlas.
function landmark16(k,large,col){
 const ink='#202e3e',stone='#edce9d',shine='#a1f8ef',gold='#ffd16e'
 g.save()
 if(!large){g.translate(16,29);g.scale(.55,.55)}
 shadow(36,64,31,7)
 const block=(x,y,w,h,c)=>{rect(x,y,w,h,ink);rect(x+2,y+2,w-4,h-4,c)}
 if(k<4){
  for(let i of [19,51]){
   block(i-11,47,22,16,k===3?'#ac8471':stone)
   for(let j=0;j<15;j++)rect(i-j,34+j,1+j*2,2,j%4===0?'#995830':'#dc9448')
   rect(i-3,53,6,10,ink)
  }
  if(k===0){rect(28,64,16,3,brown);oval(36,59,5,7,'#ed6c2b');oval(36,61,3,5,gold)}
  if(k===1)for(let x=11;x<62;x+=5){rect(x,60,2,7,'#787933');rect(x-1,58,4,4,gold)}
  if(k>=2){block(28,35,16,31,k===2?'#c77548':'#7c8492');rect(32,54,8,10,'#ff933b');rect(35,57,3,7,gold)}
 }else if(k<11){
  for(let x of [17,40]){
   block(x,19,10,33,'#ae593b')
   for(let y of [22,29])rect(x+2,y,6,3,stone)
  }
  block(9,42,54,23,k===7?'#b76140':'#608597')
  for(let j=0;j<3;j++){
   for(let i=0;i<16;i++)rect(10+17*j+i,42-Math.floor(i/2),1,2+Math.floor(i/2),ink)
   rect(14+j*17,47,11,6,gold);rect(17+j*17,56,5,9,ink)
  }
  if(k===8){rect(34,22,2,44,ink);rect(25,27,20,3,ink);rect(28,22,3,6,shine)}
  if(k===9){rect(24,15,34,4,ink);rect(39,8,5,19,ink);rect(30,16,18,2,col)}
  if(k===10){for(let y=0;y<31;y++){let h=9+Math.floor((y-9)**2/48);rect(51-h,36+y,h*2,1,ink);rect(53-h,36+y,h*2-4,1,'#c6d7cb')}}
 }else{
  const glass=k<14?'#40798d':k<18?'#446a9e':'#66529b'
  for(let j of [0,2,1]){
   let x=9+17*j,y=j===1?18:34+j*3
   block(x,y,20,66-y,glass)
   rect(x+3,y+3,3,60-y,'#79b7be')
   for(let a=y+6;a<62;a+=6)rect(x+9,a,8,2,a%4?shine:gold)
  }
  if(k===12){for(let a of [17,51]){block(a-6,26,13,10,col);rect(a-2,29,6,3,shine);rect(a,18,2,8,ink);rect(a-2,17,6,3,gold)}}
  if(k===13){oval(25,50,16,14,ink);oval(25,50,14,12,'#68a988');oval(21,45,5,3,shine)}
  if(k===14||k>=17){
   oval(36,31,14,14,ink);oval(36,31,11,11,k>=18?'#bda4ff':gold)
   oval(36,31,7,7,k>=18?'#271f51':'#f78647')
   oval(36,31,3,3,cream)
   rect(12,29,48,2,shine)
  }
  if(k===15){block(46,26,12,33,cream);rect(49,19,6,9,col);rect(50,33,4,6,navy);rect(49,59,6,8,'#ffa641')}
  if(k===16){rect(50,5,3,56,shine);block(43,13,17,9,stone);rect(42,5,19,3,ink)}
  if(k===19)for(let x of [9,59]){rect(x,10,2,14,gold);rect(x-5,16,12,2,gold)}
 }
 if(large){rect(34,6,2,28,ink);block(34,3,18,12,col);rect(37,6,4,4,cream)}
 g.restore()
}
