// Civilization, landscape and household simulation. Daily work stays outside the render loop.
let lens8=0,brush8=-1,clean8=false,world8=null
const layers8=['政治','自然','军事','宗教','经济','人口','生态','海贸','工业','民生','物价']
const faith8=['#70cd89','#8d94ff','#fb684a','#49c9ef','#c672cf','#957f89','#ffd062']

const spells8=[
 ['隆起山脉',5,'减慢穿越该省的军队，增加矿藏'],
 ['开辟河流',4,'灌溉农田，增加森林和粮食'],
 ['播种森林',3,'恢复植被，净化污染，放归鹿群'],
 ['陨石降临',10,'留下陨坑，破坏城防，迫使居民逃难'],
 ['天命之子',7,'祝福当地家族，增加声望，影响王位继承'],
 ['升起群岛',9,'点远海，创造无人岛，由邻近港口派出移民'],
 ['冰封大地',6,'十天寒潮，减产并阻滞行军'],
 ['唤醒遗迹',6,'从废墟中发掘旧文明的技术']
]
function awaken8(w){
 if(world8!==w){world8=w;lens8=0;brush8=-1}
 w.fate??={id:crypto.randomUUID().replaceAll('-',''),title:'初始世界',cool:0,edits:[],flows:[],heat:0,note:'',next:day()+28}
 for(let c of w.cities){
  c.eco??={wood:['沙漠','火山'].includes(c.zone)?13:42+c.id%50,ore:70+c.id%31,deer:13+c.id%29,wolf:2+c.id%6,smog:0,roots:c.home,blend:0}
 }
 for(let n of w.states){
  n.house??={crown:n.king,heir:citizenName(n.birthright,n.era+33),line:[],guild:0,wed:-1,lord:-1,tribute:0}
 }
 for(let e of w.edges)if(e.war&&!e.war.road)plot8(e.war,false)
}
function plot8(q,extend=true){
 let a=province(q.from),b=province(q.to),n=nation(q.attacker)
 let queue=[a.id],prev=new Map([[a.id,-1]])
 for(let id of queue){
  if(id===n.capital)break
  for(let j of geo.neighbors[id])if(!prev.has(j)&&province(j).owner===n.id){
   prev.set(j,id);queue.push(j)
  }
 }
 q.road=[]
 for(let j=n.capital;prev.has(j);j=prev.get(j))q.road.push(j)
 if(!q.road.length)q.road=[a.id]
 q.isolated=!prev.has(n.capital)&&a.id!==n.capital
 if(extend&&q.lane<0){
  let delay=(b.eco?.peak?960:b.zone==='山地'?470:0)+(b.river?220:0)+(b.eco?.ice>S.time?610:0)+Math.min(600,q.road.length*60)
  q.arrive+=delay;q.end+=delay
 }
}
function caravan8(a,b,kind,count){
 let f=S.continent.fate
 if(!f||a===b)return
 f.flows.push({a:a.id,b:b.id,kind,count,at:S.time,end:S.time+1380})
 if(f.flows.length>120)f.flows.shift()
}
function flee8(c){
 let p=province(c.soul.friend),k=round(c.urban*.078)
 c.urban-=k;p.urban+=k;caravan8(c,p,1,k)
 return k+' 人迁往'+p.name
}
function politics8(w,n){
 if(n.capital<0)return
 let h=n.house,c=seat(n.id),neighbors=relationsFor(n.id)
 if(h.chosen!=null&&province(h.chosen).chosen!==province(h.chosen).soul.gen){h.chosen=null;h.heir=citizenName(c.id,n.era+33)}
 if(n.king!==h.crown){
  h.chosen=null
  h.line.unshift([day(),h.crown,n.king]);h.line.length=Math.min(h.line.length,8)
  h.crown=n.king;h.heir=citizenName(c.id,n.era+33)
 }
 let influence=[Math.min(100,20+round(n.reserve/80)),Math.min(100,25+round(n.gold/450)),n.zeal,100-n.stability+35]
 h.guild=influence.indexOf(Math.max(...influence))
 if(h.wed>=0&&(!neighbors.some(e=>warSide(e,n.id)===h.wed&&!e.war)||nation(h.wed).capital<0))h.wed=-1
 if(h.lord>=0){
  let l=nation(h.lord)
  if(l.capital<0||n.stability>86||l.stability<34||neighbors.some(e=>e.war&&warSide(e,n.id)===l.id)){
   news7('独立',countryName(n.id)+'解除对'+countryName(l.id)+'的臣属誓约。',c);h.lord=-1;h.tribute=0
  }else{h.tribute=Math.min(80,Math.floor(n.gold*.02));n.gold-=h.tribute;l.gold+=h.tribute}
 }
 if(day()%6!==n.id%6)return
 if(h.guild===0)n.reserve+=75
 if(h.guild===1)n.gold+=140
 if(h.guild===2)n.zeal=Math.min(99,n.zeal+2)
 if(h.guild===3){n.stability=Math.min(99,n.stability+5);n.gold=Math.max(0,n.gold-110)}
 for(let e of neighbors){
  let o=nation(warSide(e,n.id))
  if(o.capital<0||e.war)continue
  if(h.wed===o.id)e.trust=Math.min(95,e.trust+9)
  if(e.pact&&e.trust>45&&h.wed<0&&o.house.wed<0&&n.id>=3&&o.id>=3){
   h.wed=o.id;o.house.wed=n.id;news7('联姻',countryName(n.id)+'的'+h.heir+'与'+countryName(o.id)+'王室缔结婚盟。',c)
  }
  if(h.lord<0&&o.house.lord<0&&n.stability<55&&o.reserve>n.reserve*2&&e.border&&e.trust>0&&!w.states.some(v=>v.house.lord===n.id)){
   h.lord=o.id;e.pact=true;news7('附庸',countryName(n.id)+'向'+countryName(o.id)+'纳贡，换取保护。',c)
  }
 }
}
function ecology8(w,c){
 let e=c.eco,n=nation(c.owner),s=c.soul,k=n.culture,industrial=k>=7&&k<14,frost=e.ice>S.time||phase()===3
 let mine=e.ore>0&&k>=2&&day()%3===c.id%3
 if(mine){e.ore--;n.gold+=industrial?7:3}
 e.smog=clamp(e.smog+(industrial?2:k>=14?-2:-1)-(e.wood>75?1:0),0,100)
 e.wood=clamp(e.wood+(c.ruin?2:frost?0:c.river?2:1)-(industrial?2:mine?1:0)-(e.smog>67?1:0),0,100)
 e.deer=clamp(e.deer+(e.wood>e.deer?2:-1)-Math.ceil(e.wolf/6),0,90)
 if(day()%4===c.id%4)e.wolf=clamp(e.wolf+(e.deer>e.wolf*5?1:-1),0,14)
 if(frost||e.wood<12||e.smog>60)c.supply=Math.max(1,c.supply-2)
 if(c.river&&e.wood>40)n.grain+=5
 if(c.owner!==e.roots){
  e.blend+=c.loyalty>52?2:0
  if(e.blend>=100){e.roots=c.owner;e.blend=0;c.loyalty=Math.min(100,c.loyalty+8)}
 }else e.blend=0
 if(c.ruin)e.ruins=true
 if(day()%7===c.id%7){
  let b=geo.neighbors[c.id].map(province).find(t=>t.owner===c.owner&&t.supply+10<c.supply)
  if(b){b.supply+=5;c.supply-=5;caravan8(c,b,0,5)}
 }
 if(w.ages.trees.includes(c.id)||c.chosen===s.gen){
  s.diary??=[]
  if(day()%8===c.id%8){
   let friend=witnessName(province(s.friend))
   let event=c.ruin?'一家人离开残垣，投奔'+friend:e.smog>53?'与邻人联名请求工坊停炉':s.wealth>115&&!s.estate?'买下第一座石屋':s.spouse&&s.affection<35?'和伴侣冷战，向'+friend+'倾诉':c.chosen===s.gen?'梦见祖先将冠冕托付给自己':'与'+friend+'在市集商量合开新铺'
   if(event.includes('石屋')){s.estate=true;s.wealth-=65}
   if(w.clans)episode12(c,21,event)
   s.diary.unshift([day(),witnessName(c),event]);s.diary.length=Math.min(18,s.diary.length)
  }
 }
 return e.smog
}
function fateDay(w){
 let f=w.fate;if(!f)return
 f.flows=f.flows.filter(r=>r.end>S.time)
 let heat=0
 for(let n of w.states){politics8(w,n);skyDay8(n)}
 for(let c of w.cities)heat+=ecology8(w,c)
 f.heat=round(heat/w.cities.length)
 if(f.heat>=18&&day()%5===0){for(let c of w.cities)if(geo.ports.has(c.id))c.supply=Math.max(1,c.supply-5)}
 for(let island of f.edits)if(island.k===5){
  let c=province(island.city)
  if(!island.pop&&day()-island.day>=3&&c.urban>500){island.pop=100;c.urban-=100;news7('开拓',c.name+'首批移民抵达新岛，建立港埠。',c)}
  if(island.pop){island.pop+=Math.ceil(island.pop*.008);island.pop=Math.min(6000,island.pop);nation(c.owner).gold+=round(island.pop/70)}
 }
 if(day()>=f.next){f.next=day()+28;queueMicrotask(()=>{if(w===S.continent&&S.created&&!genesis&&!net14)stamp8(true)})}
}

// Snapshots are separate from the regular save slots.
let archive8=[],db8,pending8=false
async function store8(mode,fn){
 db8??=new Promise((ok,no)=>{
  let req=indexedDB.open('mosswind-fate-8',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('moments',{keyPath:'id'})
  req.onerror=()=>no(req.error);req.onsuccess=()=>ok(req.result)
 })
 let db=await db8
 return new Promise((ok,no)=>{
  let tx=db.transaction('moments',mode),r=fn(tx.objectStore('moments'))
  tx.oncomplete=()=>ok(r.result);tx.onabort=()=>no(tx.error)
 })
}
async function list8(){
 let f=S.continent.fate
 const prefix=f.id+'|'
 let ids=await store8('readonly',s=>s.getAllKeys(IDBKeyRange.bound(prefix,prefix+'\uffff')))
 if(f!==S.continent.fate)return
 archive8=ids.filter(id=>id.startsWith(f.id+'|')).sort().reverse().map(id=>{
  let [,date,d,label,auto,,summary='']=id.split('|')
  return {id,d,label:safeText(label,40),auto,date,summary:safeText(summary,120)}
 })
 if(view==='world'&&worldTab==='fork')refreshPage()
}
async function stamp8(auto=false,label=''){
 let f=S.continent.fate
 try{
  const w=S.continent
  const headline=territoryCount()+' 国 · '+fullNumber(peopleOf(w.cities))+' 人 · '+w.edges.filter(e=>e.war).length+' 场战争'
  const title=safeText(label||f.title,40).replaceAll('|','·')
  let id=[f.id,Date.now(),day(),title,auto?1:0,crypto.randomUUID(),headline].join('|')
  let data=JSON.stringify({...S,rate:0})
  await store8('readwrite',s=>s.put({id,data}))
  if(f!==S.continent.fate)return
  await list8()
  for(let r of archive8.filter(x=>x.auto==='1').slice(6))await store8('readwrite',s=>s.delete(r.id))
  if(archive8.filter(x=>x.auto==='1').length>6)await list8()
  if(!auto)toast('完整世界已保存 · 第 '+day()+' 天')
  return true
 }catch{toast('无法保存时间节点，请检查浏览器存储空间或导出存档');return false}
}
async function downloadMoment18(row){
 if(!row)return
 try{
  const record=await store8('readonly',s=>s.get(row.id))
  const copy=JSON.parse(record.data)
  if(copy.continent.fate.id!==S.continent.fate.id)throw Error()
  checkWorld(copy)
  download17('苔风谷-第'+row.d+'天-'+row.label.replace(/[\\/:*?]/g,'-')+'.json',copy)
  toast('已导出第 '+row.d+' 天的世界，当前时间线保持不变。')
 }catch{toast('无法导出此节点，请重新打开时间线后再试。')}
}
async function fork8(row){
 if(!row||pending8||!confirm('保存当前世界，然后从第 '+row.d+' 天分出新时间线？'))return
 pending8=true
 let original=S,rate=S.rate
 S.rate=0
 try{
  let {data}=await store8('readonly',s=>s.get(row.id)),copy=JSON.parse(data)
  checkWorld(copy)
  if(original!==S||copy.continent.fate.id!==S.continent.fate.id||!await stamp8(false)||original!==S)return
  S=copy;S.rate=0;S.last=Date.now()
  let f=S.continent.fate
  f.title='分支 '+(archive8.length+1)
  f.note='由「'+row.label+'」分出。原时间线已保存在节点列表中。'
  awaken();setAtlas(true);accum=0;drawGround(phase());save();toast(f.note)
 }catch{S=original;awaken();toast('无法载入节点，原世界已保留')}
 finally{if(S===original)S.rate=rate;pending8=false}
}
function forkPanel8(w){
 let f=w.fate
 return `<div class="stateHero" style="--hue:#f8cc86"><strong>${f.title}</strong><br>第 ${day()} 天 · ${territoryCount()} 国 · ${fullNumber(peopleOf(w.cities))} 人</div>
 <p>${f.note}每 28 天自动留存一次，保留最近六个自动节点。手动节点与分岔前的世界单独保留。节点仅存在当前浏览器。可逐个导出 JSON，在空白世界导入后继续演化。</p>
 ${cta('eight','stamp','＋ 留下此刻的完整世界',true)}${cta('eight','named','命名并保存节点')}${cta('world','epochs','播放疆域变迁 · '+w.changes.length+' 次易主')}
 <h3>平行时间线</h3>${archive8.map((r,i)=>`<div class="moment8"><b>${r.label} · 第 ${r.d} 天</b><small>${r.auto==='1'?'自动':'手动'} · ${new Date(+r.date).toLocaleString('zh-CN')}</small>${r.summary?'<small>'+r.summary+'</small>':''}${cta('moment',i,'导出这个世界')}<div class="split">${cta('fork',i,'从此处分岔')}${cta('forget',i,'删除节点')}</div></div>`).join('')||'<p>留下一个节点，以后可以回到这一刻尝试另一种命运。</p>'}`
}
function house8(n,c){
 let h=n.house,e=c.eco
 return `<h3>王室与议政厅</h3><p>${n.regime||dynasties[n.id][5]} · ${n.king||'议事会'}　${n.id>=3?'下任人选 '+h.heir:'由故乡推选'}<br>
 ${['军功贵族 · 扩充预备军','商会 · 增加税金','神殿 · 扩大信仰','平民议会 · 赈济安民'][h.guild]}<br>
 ${h.wed>=0?'婚盟 · '+countryName(h.wed):'尚无婚盟'}　${h.lord>=0?'宗主 · '+countryName(h.lord)+'，日贡 '+h.tribute:'自主'}<br>
 ${S.continent.states.filter(o=>o.house.lord===n.id&&o.capital>=0).map(o=>'附庸 · '+countryName(o.id)).join('　')}</p>
 ${h.line.slice(0,5).map(r=>`<p>第 ${r[0]} 天　${r[1]} → ${r[2]}</p>`).join('')}
 <h3>国防 · ${arms8[n.culture]}</h3><p>${n.commander.name} 统率 · ${n.commander.wins} 胜</p>
 ${cta('lens',2,'查看军事与补给线')}`
}
function earthPanel8(w){
 let f=w.fate,d=S.divine
 return `<div class="stateHero" style="--hue:#8ddfbe"><strong>命运之书　·　18.0</strong><br>${territoryCount()} 国　${cities18(w.cities)} 城　全球污染 ${f.heat}%</div>
 <div class="split">${cta('world','fork','时间线与分岔',true)}${cta('eight','quiet','纯净画面 · H')}</div>
 ${cta("world","sky8","远星航路 · "+w.states.filter(n=>n.outposts?.some(Boolean)).length+" 国已建立基地")}${cta("cosmos",-1,"✧ 自由创世与星际探索")}<h3>地图图层</h3><div class="grid8">${layers8.slice(0,w.market?11:8).map((v,i)=>cta('lens',i,(lens8===i?'◆ ':'')+v)).join('')}</div>
 <p>军事显示军粮运输与前线。宗教按信仰着色。经济、人口及生态由深到浅表示从低到高。放大查看城市、商队与难民。</p>
 <h3>重塑世界　✦ ${d.mana} / ${d.limit}</h3>
 <p>${f.cool>S.time?'下次显迹还需 '+durationLeft(f.cool):'选一项，再点地图。施法后需等待半天。'}</p>
 ${spells8.map(([name,price,tip],k)=>`<button class="ballot" data-brush="${k}" ${d.mana<price||f.cool>S.time?'disabled':''}><span>${name}<b>✦ ${price}</b></span><small>${tip}</small></button>`).join('')}
 <h3>远海新岛</h3>${f.edits.filter(r=>r.k===5).map(r=>`<p>${province(r.city).name}属岛 · ${r.pop?r.pop+' 名移民':'等待开拓船队'}</p>`).join('')||'<p>尚未在远海升起岛屿。</p>'}`
}
function changeLens8(k){
 if(k>=8&&!S.continent.market)k=0
 if(planetMode||battleView>=0)centerGlobe()
 cityScene=-1;focusEmpire=watchShip=-1;brush8=-1;lens8=k
 navMode=k===7;terrainMode=k===1;landRevision=-1;openPanel('');dirty=true
}
function quiet8(){
 clean8=!clean8;openPanel('');$('stage').classList.toggle('quiet8',clean8)
}
function eightAction(d){
 if(d.world==='fork'){archive8=[];list8().catch(()=>toast('此浏览器不支持本地节点，请导出存档'))}
 if(d.world==='epochs'||['earth','political','water','shipping','globe'].includes(d.world)||d.seven)brush8=-1
 if(['epochs','earth','political','water','shipping'].includes(d.world))lens8=d.world==='earth'?1:['shipping','water'].includes(d.world)?7:0
 if(d.moment!=null){downloadMoment18(archive8[+d.moment]);return true}
 if(d.eight==='named'){
  const label=prompt('给这段历史起个名字（最多 24 字）',S.continent.fate.title)
  if(label!=null)stamp8(false,safeText(label,24))
  return true
 }
 if(d.fork!=null){fork8(archive8[+d.fork]);return true}
 if(d.forget!=null){
  let row=archive8[+d.forget]
  if(row&&confirm('永久删除这个时间节点？'))store8('readwrite',s=>s.delete(row.id)).then(list8).catch(()=>toast('删除失败'))
  return true
 }
 if(d.lens!=null){changeLens8(+d.lens);return true}
 if(d.brush!=null){
  changeLens8(1);brush8=+d.brush;updateUI();toast('点选'+(brush8===5?'海面':'陆地')+'施展「'+spells8[brush8][0]+'」');return true
 }
 if(d.eight==='stamp'){stamp8();return true}
 if(d.eight==='quiet'){quiet8();return true}
 if(d.eight==='cancel'){brush8=-1;updateUI();return true}
 return false
}
function shape8(x,y){
 let u=round(px+x/mag),v=round(py+y/mag),k=brush8,w=S.continent,f=w.fate,d=S.divine,[name,price]=spells8[k]
 if(u<0||u>=CW||v<0||v>=CH)return toast('请点选世界范围内的位置')
 let id=geo.ownership[cellAt(u,v)],c=province(id)
 if(d.mana<price||f.cool>S.time)return toast('神力不足或仍在冷却')
 if(k===5){
  if(c||geo.depth[cellAt(u,v)]<18||f.edits.some(r=>r.k===5&&Math.hypot(r.x-u,r.y-v)<135))return toast('请选离海岸和岛屿更远的海面')
  let dist=t=>Math.hypot(t.x-u,t.y-v)
  c=w.cities.filter(t=>geo.ports.has(t.id)).sort((a,b)=>dist(a)-dist(b))[0]
 }else if(!c)return toast('请点选陆地上的省份')
 if(f.edits.length>=300&&![4,7].includes(k))return toast('世界已留下 300 处地貌印记')
 let e=c.eco,n=nation(c.owner),msg=c.name+' · '+name
 if(k===0){e.peak=true;e.ore+=40}
 if(k===1){c.river=(c.river||0)+1;e.wood=Math.min(100,e.wood+24);n.grain+=460}
 if(k===2){e.wood=100;e.smog=0;e.deer+=19}
 if(k===3){e.ruins=true;c.ruin=9;c.walls=0;c.guard=round(c.guard*.43);e.wood=0;msg+='，'+flee8(c)}
 if(k===4){
  if(w.clans)trace12(c,24,'王廷把我的名字写入继位候选名册')
  n.house.chosen=c.id;c.chosen=c.soul.gen;c.soul.merit+=16;n.house.heir=witnessName(c)
  if(!w.ages.trees.includes(c.id)){w.ages.trees.push(c.id)}
  msg+='，'+witnessName(c)+'受祝福'
 }
 if(k===6)e.ice=S.time+14400
 if(k===7){if(!e.ruins)return toast('这里没有遗迹。请寻找遭遇灾害的城市');e.ruins=false;n.insight+=82;c.ruin=0}
 if([0,1,2,3,5,6].includes(k))f.edits.push({x:u,y:v,k,city:c.id,day:day(),pop:0})
 if(k===5)msg=c.name+'港外出现新岛，移民将在三天后启程'
 d.mana-=price;d.last=S.time;d[[3,6].includes(k)?'bad':'good']++;f.cool=S.time+720
 spreadCreed(c,[0,3,0,1,4,3,5,6][k]);record(msg,'创世',-1,true);news7('创世',msg,c)
 brush8=-1;landRevision=-1;dirty=true;save();updateUI();toast(msg)
}

function shade8(w){
 let inWar=new Set(w.edges.flatMap(e=>e.war?[e.a,e.b]:[]))
 return w.cities.map(c=>{
  let n=nation(c.owner)
  if(lens8>=8&&n.cab)return productionShade13(c)
  if(lens8===2)return inWar.has(c.owner)?[222,86,54]:[62,101,122]
  if(lens8===3)return [1,3,5].map(i=>parseInt(faith8[n.sect].slice(i,i+2),16))
  let t=clamp(lens8===4?Math.log(1+n.gold/1800)/4:lens8===5?ppl(c)/34000:c.eco.wood/100,0,1)
  let to=lens8===4?[255,215,78]:lens8===5?[255,188,162]:[146,246,145]
  return to.map((v,i)=>round(39+t*(v-39)))
 })
}
function info8(c){
 let n=nation(c.owner),e=c.eco
 if(lens8>=8&&n.cab)return industryInfo13(c)
 return [c.zone,c.zone,arms8[n.culture]+' · 守军 '+c.guard,orders[n.sect],'国库 '+fullNumber(n.gold),'人口 '+fullNumber(ppl(c)),'林地 '+e.wood+'% · 污染 '+e.smog+'%',geo.ports.has(c.id)?'远洋港口':'内陆'][lens8]
}
function landscapes8(ctx){
 if(epochIndex>=0)return
 let w=S.continent,f=w.fate
 ctx.save()
 for(let r of f.edits){
  if(!mapPoint(r.x,r.y,140))continue
  let x=mapX(r.x),y=mapY(r.y),s=clamp(mag,.37,2.5),c=province(r.city)
  ctx.save();ctx.translate(x,y);ctx.scale(s,s)
  if(r.k===0&&Math.hypot(c.x-r.x,c.y-r.y)<35)ctx.translate(-42,-15)
  if(r.k===5){
   ctx.scale(mag/s,mag/s)
   for(let [m,ink] of [[1.18,'#4eadb6'],[1.05,'#f5d997'],[.94,'#7ea960'],[.6,'#50805c']]){
    ctx.fillStyle=ink;ctx.beginPath()
    for(let i=0;i<=50;i++){
     let a=i*Math.PI/25,b=m*(42+6*sin(a*3)+4*cos(a*7)+6*sin(a*5))
     ctx.lineTo(b*cos(a),b*sin(a)*.81)
    }
    ctx.closePath();ctx.fill()
   }
   if(r.pop)ctx.drawImage(stronghold(1,c.owner),-23,-36,46,49)
   if(mag>.44)mapText(ctx,0,55,c.name+'外岛 · '+r.pop,14)
  }else if(r.k===0){
   for(let j of [-1,1,0]){
    let a=j*18,b=Math.abs(j)*12
    ctx.beginPath();ctx.moveTo(a-24,b+13);ctx.lineTo(a,b-37);ctx.lineTo(a+25,b+13);ctx.fillStyle='#655449';ctx.fill()
    ctx.beginPath();ctx.moveTo(a,b-37);ctx.lineTo(a-24,b+13);ctx.lineTo(a+3,b+13);ctx.fillStyle="#b78b5c";ctx.fill()
    ctx.fillStyle='#faf1de';ctx.beginPath();ctx.moveTo(a-8,b-19);ctx.lineTo(a,b-37);ctx.lineTo(a+9,b-19);ctx.fill()
   }
  }else if(r.k===1){
   ctx.beginPath();ctx.moveTo(0,0)
   let dx=(mapX(c.x)-x)/s,dy=(mapY(c.y)-y)/s
   ctx.bezierCurveTo(42,7,dx-42,dy+24,dx,dy);ctx.strokeStyle='#236b8e';ctx.lineWidth=7;ctx.stroke();ctx.strokeStyle='#81e5ef';ctx.lineWidth=4;ctx.stroke()
  }else if(r.k===2){
   for(let j=0;j<23;j++){let a=sin(j*5)*26,b=cos(j*11)*15;ctx.fillStyle='#5a432e';ctx.fillRect(a,b,3,7);ctx.fillStyle=j%2?'#3d8250':'#245d42';ctx.fillRect(a-4,b-9,11,12)}
  }else if(r.k===3||r.k===6&&c.eco.ice>S.time){
   ctx.fillStyle=r.k===6?'#dbffffb0':'#714230';ctx.beginPath();ctx.ellipse(0,0,28,17,0,0,7);ctx.fill()
   if(r.k===3){ctx.fillStyle=c.ruin?'#ff8c3b':'#392e29';ctx.beginPath();ctx.ellipse(0,0,21,12,0,0,7);ctx.fill()}
  }
  ctx.restore()
 }
 let dark=clamp((Math.abs(hour()-12)-5)*.09,0,.39)
 if(dark&&lens8<2){
  ctx.fillStyle='rgba(12,21,61,'+dark+')';ctx.fillRect(0,0,innerWidth,innerHeight)
 }
 for(let c of w.cities){
  if(!mapPoint(c.x,c.y,80))continue
  let x=mapX(c.x),y=mapY(c.y)
  if(dark&&lens8<2){
   let r=clamp((c.capital?52:24)*mag,3,39),gl=ctx.createRadialGradient(x,y,0,x,y,r)
   gl.addColorStop(0,'rgba(255,207,95,'+dark*2.3+')');gl.addColorStop(1,'#ff9d3100')
   ctx.fillStyle=gl;ctx.fillRect(x-r,y-r,2*r,2*r)
  }
  if(mag>.82){
   let area=clamp(Math.floor(ppl(c)/2100),2,27)
   for(let j=0;j<area;j++){
    let a=x+round(sin(j*7)*Math.sqrt(j)*6),b=y+round(cos(j*7)*Math.sqrt(j)*4)
    ctx.fillStyle='#67483a';ctx.fillRect(a-1,b-4,8,7);ctx.fillStyle=dark?'#ffd365':'#ffe4ab';ctx.fillRect(a,b-2,6,4);ctx.fillStyle=dynasties[c.owner][4];ctx.fillRect(a,b-5,6,3)
   }
   if(c.eco.ruins)mapText(ctx,x-23,y-28,'⚒',16,'#ffba7b')
   if(lens8===6&&mag>1.2)mapText(ctx,x,y+36,'鹿 '+c.eco.deer+'  狼 '+c.eco.wolf+'  矿 '+c.eco.ore,12)
  }
 }
 if(mag>.35)for(let r of f.flows){
  let a=province(r.a),b=province(r.b),p=clamp((S.time-r.at)/(r.end-r.at),0,1)
  let x=mapX(a.x+(b.x-a.x)*p),y=mapY(a.y+(b.y-a.y)*p)
  if(!r.kind&&lens8!==4&&mag<.9)continue
  ctx.fillStyle='#392e26';ctx.fillRect(x-5,y-4,12,9);ctx.fillStyle=r.kind?'#ffd1a1':'#ffe382';ctx.fillRect(x-4,y-3,10,5)
  if(mag>1.35||r.kind)mapText(ctx,x,y-11,r.kind===2?'务工 '+r.count:r.kind?'难民 '+r.count:'粮车',11)
 }
 ctx.restore()
}
function lines8(ctx){
 if(epochIndex>=0||terrainMode)return
 let w=S.continent
 ctx.save()
 for(let e of w.edges){
  let q=e.war
  if(!q||!q.road||lens8!==2&&mag<.84)continue
  let a=province(q.from),b=province(q.to),p=shipProgress(q)
  ctx.strokeStyle=q.cut?'#fa6647':'#fff094';ctx.lineWidth=2;ctx.setLineDash([4,4]);ctx.lineDashOffset=-anim*8
  ctx.beginPath()
  for(let id of q.road){let c=province(id);ctx.lineTo(mapX(c.x),mapY(c.y))}
  ctx.stroke()
  if(q.lane>=0)continue
  let x=mapX(a.x+(b.x-a.x)*p),y=mapY(a.y+(b.y-a.y)*p)
  for(let i=0;i<Math.min(15,Math.ceil(q.count/100));i++){
   let u=x-(i%5)*5,v=y+6+Math.floor(i/5)*6
   ctx.fillStyle='#362a26';ctx.fillRect(u,v,5,6);ctx.fillStyle=dynasties[q.attacker][4];ctx.fillRect(u+1,v+1,3,4)
  }
  if(mag>.48)mapText(ctx,x,y+37,(q.cut?'断粮 ':'补给 ')+q.supply+'% · '+arms8[nation(q.attacker).culture],12)
 }
 ctx.restore()
}
function legend8(){
 let a=$('legend8'),show=atlasMode&&!planetMode&&battleView<0&&cityScene<0&&!film&&epochIndex<0&&!clean8
 a.hidden=!show||(!lens8&&brush8<0)
 if(a.hidden)return
 if(lens8>=8&&S.continent.market&&brush8<0){setHTML(a,economicLegend13());return}
 setHTML(a,brush8>=0?`<b>✦ ${spells8[brush8][0]}</b>　点选${brush8===5?'远海':'陆地'}　<button data-eight="cancel">取消</button>`:`<button data-world="fate">${layers8[lens8]}图 ▾</button>　${lens8===3?orders.map((s,i)=>'<span style="color:'+faith8[i]+'">● '+s+'</span>').join(' '):['','山川与林地','红色交战国 · 黄线补给 · 红线断粮','','国库少 ▰▰▰ 多','人口少 ▰▰▰ 多','林地少 ▰▰▰ 多','港口与航线'][lens8]}　<button data-lens="0">返回政治图</button>`)
}

function checkFate8(w,fail,valid,city,state){
 let f=w.fate
 if(!/^[a-f0-9]{32}$/.test(f.id)||!Array.isArray(f.edits)||f.edits.length>300||!Array.isArray(f.flows)||f.flows.length>120||!Number.isFinite(f.cool+f.heat+f.next))fail()
 for(let r of f.edits)if(!valid(r.x,CW)||!valid(r.y,CH)||!valid(r.k,8)||!city(r.city))fail()
 for(let r of f.flows)if(!city(r.a)||!city(r.b)||!(r.end>r.at))fail()
 for(let c of w.cities)if(!c.eco||!Number.isFinite(c.eco.wood+c.eco.ore+c.eco.smog+c.eco.wolf+c.eco.deer)||!state(c.eco.roots))fail()
 for(let n of w.states)if(n.outposts&&(!Array.isArray(n.outposts)||n.outposts.length!==3||n.outposts.some(v=>!valid(v,9001)))||!n.house||n.house.chosen!=null&&!city(n.house.chosen)||!Array.isArray(n.house.line)||[n.house.lord,n.house.wed].some(i=>i!==-1&&!state(i)))fail()
 for(let e of w.edges)if(e.war&&(!Array.isArray(e.war.road)||e.war.road.some(i=>!city(i))))fail()
}
const stars8=['苍月','流火','青环']
function skyDay8(n){
 if(n.capital<0||n.orbit<4)return
 n.outposts??=[0,0,0]
 for(let j=0;j<3;j++){
  if(n.orbit<[4,8,13][j])continue
  let pop=n.outposts[j]
  if(!pop&&n.gold>=1800&&n.grain>=600){
   let c=seat(n.id)
   if(c.urban<500)continue
   if(S.continent.clans)trace12(c,19,120,stars8[j])
   c.urban-=120;n.gold-=1800;n.grain-=600;n.outposts[j]=120
   news7('星港',countryName(n.id)+'在'+stars8[j]+'设立第一座基地，120 名移民离开'+c.name+'。',c)
  }else if(pop){
   let need=Math.ceil(pop/75)
   if(n.grain>=need){n.grain-=need;n.outposts[j]=Math.min(9000,pop+Math.ceil(pop*.012));n.gold+=need*(j+2)}
   else n.outposts[j]=Math.max(0,pop-3)
  }
 }
}
function skyPage8(w){
 return backs('world','fate','命运之书')+`${cta("cosmos",-1,"星图与自由创世",true)}<div class="orbits8"><i></i><i></i><i></i><b>远星航路</b></div>
 <p>各国在第 4、8、13 次发射后，可从首都迁出 120 人建立基地。每座基地需要 1800 金和 600 粮，后续依赖母国粮食，向国库输送矿藏。</p>`+stars8.map((name,j)=>{
  let list=w.states.filter(n=>n.outposts?.[j]).sort((a,b)=>b.outposts[j]-a.outposts[j])
  return `<h3>${name} · ${fullNumber(list.reduce((s,n)=>s+n.outposts[j],0))} 人</h3>`+(list.map(n=>cta('nation',n.id,countryName(n.id)+'　'+n.outposts[j]+' 人'+(n.capital<0?' · 失联':''))).join('')||'<p>尚未抵达</p>')
 }).join('')
}
function ecoPage8(c){
 let e=c.eco
 return `<h3>自然与居民</h3>
 <p>${countryName(e.roots)}文化${e.roots!==c.owner?' · 融合 '+e.blend+'%':''}　${e.peak?'山脉屏障':''} ${c.river?'河谷灌溉':''} ${e.ice>S.time?'寒潮中':''}<br>
 鹿群 ${e.deer}　狼群 ${e.wolf}　矿藏 ${e.ore}　${e.ruins?'⚒ 可发掘遗迹':''}</p>
 ${stat('林地',e.wood)}${stat('污染',e.smog)}
 <p>${c.supply<30?'补给告急。':''}${e.wood<12?'荒漠化导致减产。':''}${e.smog>60?'工坊排烟导致粮食减产。':''}${e.ore===0?'矿藏枯竭，矿税中断。':''}</p>`
}
function seal8(i){
 let color=dynasties[i][4]
 return `<svg width="54" height="60" style="float:right;margin:3px 3px 4px 10px" viewBox="0 0 54 60"><path d="M3 4H51V33Q49 47 27 57Q5 47 3 33Z" fill="${color}" stroke="#382e2a" stroke-width="3"/><path d="M7 8H47V32Q45 43 27 52Q9 43 7 32Z" fill="none" stroke="#ffe5a5" stroke-width="2"/><text x="27" y="36" text-anchor="middle" font-size="23" font-weight="bold" fill="#fff5c9" stroke="#322934" stroke-width=".75">${dynasties[i][6][0]}</text></svg>`
}
function landMarks8(ctx){
 for(let r of S.continent.fate.edits){
  if(r.k===6&&province(r.city).eco.ice<=S.time)continue
  let x=round(r.x/4),y=round(r.y/4)
  ctx.fillStyle=['#ad8964','#80d6fb','#3a8546','#743d34','','#ffe4a0','#ecffff'][r.k]
  ctx.beginPath();ctx.ellipse(x,y,r.k===5?11:5,r.k===5?9:4,0,0,7);ctx.fill()
  if(r.k===5){ctx.fillStyle='#87b565';ctx.beginPath();ctx.ellipse(x,y,9,7,0,0,7);ctx.fill()}
 }
}
function industry8(ctx,q,left){
 let n=nation(q.attacker)
 if(n.culture<9)return
 ctx.save()
 for(let j=0;j<3;j++){
  let x=left-103+(j%2)*35,y=242+j*82
  ctx.fillStyle='#253542';ctx.fillRect(x-20,y-6,42,13);ctx.fillStyle=dynasties[n.id][4];ctx.fillRect(x-18,y-12,36,12)
  ctx.fillStyle='#4e5b43';ctx.fillRect(x-8,y-20,19,12);ctx.fillRect(x+6,y-19,34,5)
  for(let d=0;d<4;d++){ctx.fillStyle='#adaba0';ctx.fillRect(x-16+d*9,y-3,6,6)}
  if((anim+j*.3)%1<.22){ctx.fillStyle='#ffb532';ctx.fillRect(x+41,y-22,16,10)}
 }
 if(n.culture>=9){
  for(let j=0;j<3;j++){
   let x=(anim*94+j*62)%1250-120,y=132+j*24
   ctx.fillStyle='#fff6c975';ctx.fillRect(x-83,y,74,2)
   ctx.fillStyle='#394c5a';ctx.fillRect(x-13,y-3,32,7);ctx.fillRect(x-6,y-14,8,28)
   ctx.fillStyle='#b6cfd4';ctx.fillRect(x-4,y-12,4,24);ctx.fillRect(x-10,y-2,24,4)
  }
 }
 ctx.restore()
}
