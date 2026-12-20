
function sciencePanel13(n){
 let m=n.cab,active=science13[m.topic]
 let tree=science13.map(([name,cost,deps,desc],i)=>{
  let has=m.tech.includes(i),live=m.topic===i,missing=deps.filter(j=>!m.tech.includes(j))
  return `<div class="research13 ${live?'lit13':''}">
  <div class="line13"><b>${name}</b>${tag13(has?'已完成':live?'研究中':cost+' 点',has?'up13':live?'goldText13':'')}</div>
  <p>${desc}</p>
  ${live?bar13(m.science/cost*100):''}
  <small>${missing.length?'先完成'+missing.map(j=>science13[j][0]).join('、'):deps.length?'前置　'+deps.map(j=>science13[j][0]).join('、'):'基础研究'}</small>
  ${has||live?'':btn13('research/'+i,m.topic<0?'投入研究':'改研此项','full13',!!missing.length)}
  </div>`
 }).join('')
 let focus=active?`<div class="line13"><h2>${active[0]}</h2><b>${fmt13(m.science)} / ${active[1]} 点</b></div>${bar13(m.science/active[1]*100,'#77c3e1')}<p>${active[3]}</p>
 <small>预计还需 ${Math.max(1,Math.ceil((active[1]-m.science)/m.rate))} 天，更换项目会留下原有进度，随时可以回来继续。</small>`:tip13(m.tech.length===8?'全部技术已完成。可在工业页切换生产方式。':'选择下一个研究目标。')
 return panel16(n)+`<div class="two13"><div class="stack13">${section13('研究路线','<div class="tree13">'+tree+'</div>',m.tech.length+' / 8')}</div><div class="stack13">${section13('学社',focus,'每日 '+fmt13(m.rate)+' 点')+section13('教育与发明',pair13('识字率',fmt13(m.literacy)+'%')+pair13('运转中的学堂',fmt13(m.active[11])+' 级')+pair13('本国文明',stages[n.culture||0])+tip13('蒸汽生产可以提高产量，同时会多消耗煤和机械。改用机器会减少岗位。')+btn13('goPlant/11','兴建工艺学堂 ›','full13')+btn13('tab/3','调整教育预算 ›','full13'))}</div></div>`
}
function playView13(n){
 let q=playFor13(n.id)
 if(!q)return ''
 let m=n.cab,at=nation(q.from),de=nation(q.to)
 return section13(pressureNames13[q.type],`<p>${countryName(at.id)} 向 ${countryName(de.id)} 施压。若谈判失败，优势方可能迫使对方让步，两国实力相近时可能开战。</p>
 ${pair13('施压方实力',fullNumber(strength13(at)))+pair13('应对方实力',fullNumber(strength13(de)))}
 ${btn13('play/peace','寻求调解 · 600 金与 12 政治力','gold13 full13',n.gold<600||m.power<12)}
 ${q.from===n.id?btn13('play/withdraw','撤回要求','full13'):''}
 <small>调解达成后休战 18 天。你也可以静待摊牌。</small>`,'还剩 '+(q.end-day())+' 天','copper13')
}
function foreign13(n){
 let h=desk13,m=n.cab,ids=peers13(n).sort((a,b)=>Number(!!pairOf(n.id,b).war)-Number(!!pairOf(n.id,a).war)||pairOf(n.id,b).trust-pairOf(n.id,a).trust)
 if(!ids.includes(h.target))h.target=ids[0]
 if(!ids.length)return section13('外交','暂时没有接壤或通航的国家。')
 let i=h.target,other=nation(i),e=pairOf(n.id,i),status=passage13(n.id,i),open=canPass13(status),pact=compact13(n.id,i)
 let rows=ids.map(k=>{
  let f=pairOf(n.id,k)
  return btn13('target/'+k,flag13(k,34)+`<div><b>${countryName(k)}</b><small>${passage13(n.id,k)}　${f.pact?'军事同盟':compact13(n.id,k)?'互市协定':f.war?'交战中':'无盟约'}</small></div><strong class="${tone13(f.trust)}">${sign13(f.trust)}</strong>`,'pick13 '+(k===i?'picked13':''))
 }).join('')
 let methods=`<div class="row13">${flag13(i,48)}<div><h3>${countryName(i)}</h3><small>${seat(i).name} · ${status}</small></div></div>
 ${pair13('双边信任',sign13(e.trust),tone13(e.trust))+pair13('本国实力',fullNumber(strength13(n)))+pair13('对方实力',fullNumber(strength13(other)))+pair13('对方生产总值',fullNumber(other.cab.gdp))}
 ${btn13('gift','派遣使团 · 250 金与 8 政治力','full13',!open||n.gold<250||m.power<8)}
 ${btn13('treaty',pact?'两国已互免关税':'互市协定 · 15 政治力','full13',pact||!open||e.trust<15||m.power<15)}
 <small>使团提升 18 点信任。信任达到 15 可签订 28 天的免税协定。</small>
 ${btn13('tradeTo/'+i,'签订商品合同 ›','gold13 full13',!open)}`
 let cool=Math.max(e.treaty||0,e.until||0),lock=!open||m.power<20||cool>S.time||pact||playFor13(i)||playFor13(n.id)
 let fee=armisticePrice13(e,n)
 let demand=e.war?section13('前线来报',`<p>${countryName(e.war.attacker)}派出 ${fullNumber(e.war.count)} 人，目标为${province(e.war.to).name}。交战期间商路中断。</p>
 ${btn13('armistice','议和 · '+fee+' 金与 22 政治力','gold13 full13',m.power<22||n.gold<fee)}
 ${tip13('签署十二天的停战协定，撤回远征军，向对方支付和谈费用。')}`,'正在交战','copper13'):section13('外交施压',`<p>动用 20 政治力，降低双方信任并解除同盟。四天后视国力决定让步或开战。</p>
 <div class="row13 tabset13">${btn13('pressure/1','要求通商','',!!lock)+btn13('pressure/2','索取赔款','',!!lock)}</div>
 ${btn13('ban',e.embargo>S.time?'封锁中 · '+Math.ceil((e.embargo-S.time)/1440)+' 天':'贸易禁运 10 天 · 12 政治力','full13',!open||m.power<12||pact)}
 ${lock?tip13(!open?'商路不通，无法发起交涉。':pact?'双方正在互市。':cool>S.time?'休战期尚未结束。':m.power<20?'政治力不足。':'一方正在交涉。'):''}`)
 return `<div class="two13 equal13"><div class="stack13">${playView13(n)+section13('接壤与通航',rows,ids.length+' 国 · 信任')}</div><div class="stack13">${section13('',methods,'','foreignCard13')+demand}</div></div>`
}
function gazette13(n){
 let m=n.cab,p=m.prev
 let brief=p.length?`<h2>上期达成 ${p[1]} / 6 项</h2>
 ${pair13('生产总值变化',sign13(p[2])+'%',tone13(p[2]))+pair13('生活水平变化',sign13(p[3]),tone13(p[3]))+pair13('产业就业变化',sign13(p[4])+' 人',tone13(p[4]))+pair13('通过法案',p[5]+' 项')}`:tip13('每隔 28 天结算一次，内阁将记录你的施政成果。')
 let rank=S.continent.states.filter(v=>v.capital>=0).sort((a,b)=>b.cab.gdp-a.cab.gdp)
 let i=rank.indexOf(n)
 return `<div class="two13 equal13"><div class="stack13">${section13('',headline13(m))+section13('施政报告',brief+btn13('export','保存国报长图 ↓','full13'),'累计 '+m.score+' 期')}
 ${section13('列国生产总值',rank.slice(0,8).map((v,j)=>pair13((j+1)+'　'+countryName(v.id),fullNumber(v.cab.gdp),v===n?'up13':'')).join(''),'本国第 '+(i+1)+' 名')}</div>
 <div class="stack13">${section13('内阁纪事',news13(n,52),'由近至远')}</div></div>`
}

