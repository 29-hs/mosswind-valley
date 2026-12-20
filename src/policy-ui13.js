function peers13(n){
 return relationsFor(n.id).filter(e=>!early15(nation(warSide(e,n.id)))&&(e.border||e.ocean||e.war)&&nation(warSide(e,n.id)).capital>=0).map(e=>warSide(e,n.id))
}
function marketPanel13(n){
 let h=desk13,m=n.cab,k=h.good,peers=peers13(n)
 let rows=m.price.map((v,i)=>{
  let score=round((v/prices13[i]-1)*100),gap=m.out[i]+m.buy[i]-m.want[i]
  return btn13('good/'+i,`<span>${stamp13(i,26)}${goods13[i]}</span><span>${fmt13(m.out[i])}</span><span>${fmt13(m.want[i])}</span><span class="${gap<0?'red13':''}">${fmt13(m.stock[i])}</span><span>${fmt13(v)}</span><b class="${score>0?'red13':'up13'}">${sign13(score)}%</b>`,'marketRow13 '+(k===i?'picked13':''))
 }).join('')
 let chart=`<div class="line13"><div class="row13">${stamp13(k,40)}<strong>${goods13[k]}</strong></div>${tag13('基准 '+prices13[k]+' 金 / 批')}</div>
 ${trend13(m,k+6,goods13[k]+'单价',goodsInk13[k])}
 ${pair13('实际消耗 / 总需求',fmt13(m.use[k])+' / '+fmt13(m.want[k])+' 批')}
 ${m.endUse?pair13('民用和军需 / 工厂需求',fmt13(m.endUse[k])+' / '+fmt13(m.millUse[k])+' 批'):''}
 ${pair13('进口 / 出口',fmt13(m.buy[k])+' / '+fmt13(m.sell[k])+' 批')}
 ${btn13('goPlant/'+k,'增建'+plants13[k][0]+' ›','link13')}`
 let list=section13('国内市场',`<div class="marketHead13"><span>商品</span><span>产出</span><span>需求</span><span>库存</span><span>单价</span><span>溢价</span></div>${rows}`+tip13('点商品查看价格与合同。产需为最近一次日结的批数，价格同时受供需和库存影响。'),btn13('map/10',goods13[k]+'价格地图 ›','link13'))
 let orders=myDeals13(n.id)
 let counter=orders.map(t=>{
  let inbound=t.to===n.id,p=inbound?t.from:t.to
  return `<div class="order13"><div class="line13"><b>${countryName(p)} · ${inbound?'进口':'出口'}${goods13[t.k]}</b>${btn13('stopDeal/'+t.no,'终止','mini13')}</div>
  <small>${t.msg} · 最近交割 ${t.moved} / ${t.qty} 批 · ${inbound?'支出':'收款'} ${t.paid} 金</small></div>`
 }).join('')||tip13('民间商人会自行买卖。签订政府合同可指定商品、对象和每日数量。')
 let viable=peers.filter(j=>canPass13(passage13(n.id,j)))
 if(!viable.includes(h.peer))h.peer=viable.sort((a,b)=>(nation(b).cab.stock[k]-nation(a).cab.stock[k])*(h.buy?1:-1))[0]
 let foreign=nation(h.peer),trade=tip13('暂时没有畅通的商路。外交页可查看战争、封锁与风暴。')
 if(foreign){
  let from=h.buy?h.peer:n.id,to=h.buy?n.id:h.peer,q=price13(from,to,k),a=foreign.cab
  let duplicate=S.continent.market.deals.some(x=>x.k===k&&x.from+x.to===from+to&&[x.from,x.to].includes(n.id))
  let disabled=orders.length>=m.capacity?'商路已满，需增建铁路':duplicate?'两国已签同类合同':''
  trade=`<div class="row13 tabset13">${btn13('direction/1','进口',h.buy?'picked13':'')+btn13('direction/0','出口',!h.buy?'picked13':'')}</div>
  ${select13('peer',h.peer,viable.map(id=>[id,countryName(id)+' · '+passage13(n.id,id)+' · 库存 '+fmt13(nation(id).cab.stock[k])]),'贸易伙伴')}
  ${pair13('对方单价 / 国内价',fmt13(a.price[k])+' / '+fmt13(m.price[k])+' 金')}
  <div class="row13 tabset13">${[3,8,16].map(v=>btn13('quantity/'+v,v+' 批',h.qty===v?'picked13':'')).join('')}</div>
  ${pair13('按现价每日'+(h.buy?'最多支出':'最多收入'),q.p*h.qty+' 金')}
  ${btn13('deal',disabled||('签约'+(h.buy?'进口':'出口')+goods13[k]),'gold13 full13',!!disabled)}
  ${tip13('按两国当日均价交割，直接使用国库。卖方保留部分库存，买方会按需收货。战争、禁运或风暴会中断贸易。')}`
 }
 return `<div class="two13 marketGrid13">${list+section13('',chart,'','priceBox13')+section13('开辟商路',trade,goods13[k],'dealBox13')+section13('政府合同',counter,orders.length+' / '+m.capacity+' 条','contracts13')}</div>`
}
const settings13=[
 ['tax','税率',['9%','14%','19%','25%','32%'],'高税能增加收入，也会压低购买力，激起不满。'],
 ['edu','教育预算',['紧缩','常规','扩张'],'投入越高，研究和识字增长越快。'],
 ['relief','公共救济',['停发','基本','充足'],'缓冲高物价，改善劳工生活。'],
 ['arms','军需预算',['削减','常备','动员'],'影响军械需求、兵员补充与谈判实力。']
]
function moneyPanel13(n){
 let m=n.cab,b=m.budget,net=projection13(n)
 let levers=settings13.map(([key,title,range,desc])=>`<div class="lever13"><div class="line13"><b>${title}</b><small>${range[m[key]]}</small></div>
 <div class="row13 tabset13">${range.map((txt,i)=>btn13('set/'+key+'/'+i,txt,m[key]===i?'picked13':'')).join('')}</div><small>${desc}</small></div>`).join('')
 let items=['国内税收','民间关税','贸易合同净额','学校与研究','劳工与救济','军需拨款','行政与铁路','国债利息','企业补贴','其他国库变动']
 let parts=m.ledger||[0,0,0,0,0,b[9]]
 let accounting=b.slice(0,9).map((v,i)=>pair13(items[i],sign13(v)+' 金',tone13(v))).join('')
 let notes=['公共工程与退款','举债、还款与欠薪','听证与民间请愿','外交拨款与赔偿','军队维护与征兵','商队与地方国库变动']
 accounting+='<hr>'+parts.map((v,i)=>v||i>3?pair13(notes[i],sign13(v)+' 金',tone13(v)):'').join('')
 let loan=section13('公债',pair13('借款余额',fullNumber(m.credit)+' / '+fullNumber(borrowLimit13(m)))+bar13(m.credit/borrowLimit13(m)*100,'#e79f73')+`<div class="row13 tabset13">${btn13('loan','发行 1,000 金','',borrowLimit13(m)-m.credit<1000)+btn13('repay','偿还 '+Math.min(1000,m.credit)+' 金','',!m.credit||n.gold<Math.min(1000,m.credit))}</div>`+tip13('结算出现缺口时会自动举债。信用耗尽可能引发欠薪和抗议。'),'日息 '+(m.tech.includes(5)?'0.3%':'0.6%'))
 return `<div class="two13 equal13"><div class="stack13">${section13('预算草案',`<div class="forecast13">按现有产销估算每日结余 <strong class="${tone13(net)}">${sign13(net)} 金</strong></div>`+levers+tip13('修改后次日按新标准结算。估算按近期军费和地方收支计算，剔除一次性工程、借款和外交费用。新签合同按足额交割估算。'),'即时调整')+loan}</div>
 <div class="stack13">${section13('最近结算',accounting+'<hr>'+pair13('当日净变动',sign13(m.balance)+' 金',tone13(m.balance))+tip13('此处为上次结算的金库流水。本日新下达的拨款会立即扣款，明晨入账。'),m.record.length===1?'就任估算':'单位 · 金')+section13('国库',trend13(m,3,'结余','#f0c576'),fullNumber(n.gold)+' 金')}</div></div>`
}
function seats13(m){return `<div class="seats13">${m.seats.map((seats,i)=>`<span title="${groups13[i]} ${seats} 席" style="width:${seats}%;background:${groupColors13[i]}"></span>`).join('')}</div>`}
function petitionView13(n){
 let m=n.cab,p=m.petition
 if(!p)return section13('民间请愿',tip13('各城会因物价、战事和生产环境递交请愿书。请愿有时限，逾期由地方内阁处置。'),'暂无待办')
 let v=docket13[p.k]
 return section13(v[0],`<div class="row13">${witnessFace(province(p.city))}<div><b>${p.name}</b><small>${province(p.city).name}　·　剩余 ${p.end-day()} 天</small></div></div><p>${v[1]}</p>
 ${[0,1].map(i=>btn13('answer/'+i,`<div><b>${v[i+2]}</b><small>${v[i+4]}</small></div>`,'choice13',i===0&&!affordPetition13(n,p.k))).join('')}`,'地方来信','copper13')
}
function societyPanel13(n){
 let m=n.cab,people=landsOf(n.id).slice().sort((a,b)=>Number(tracked12(b))-Number(tracked12(a))||ppl(b)-ppl(a))
 let rows=groups13.map((g,i)=>`<div class="class13">
 <div class="line13"><b style="color:${groupColors13[i]}">${g}　${fullNumber(m.groups[i])} 人</b>${tag13('好感 '+m.mood[i],m.mood[i]<40?'red13':'up13')}</div>
 <div class="line13"><small>${groupAim13[i]}</small><small>生活 ${fmt13(m.solGroup[i])}</small></div>
 ${bar13(m.mood[i],groupColors13[i])}</div>`).join('')
 let list=people.slice(0,8).map(c=>btn13('family/'+c.id,witnessFace(c)+`<div><b>${witnessName(c)}　·　${c.name}</b><small>${guildJobs[c.soul.job]}　工场与设施 ${works13(c)} 级　民心 ${c.loyalty}</small></div>›`,'voice13')).join('')
 let movement=m.move?'第 '+m.move[0]+' 天，'+m.move[3]+' 人从'+province(m.move[1]).name+'迁到'+province(m.move[2]).name+'，在当地寻找工作。':'工场集中的城市会吸引外地人来找工作。'
 let jobs=pair13('居民消费价格指数',m.cost+' / 100')+pair13('产业岗位',fullNumber(m.jobs))+pair13('估算待业人口',fullNumber(m.unemployed))+pair13('识字率',fmt13(m.literacy)+'%')+pair13('工人出勤',m.strike>day()?'罢工 · '+(m.strike-day())+' 天':'正常',m.strike>day()?'red13':'up13')+pair13('累计因工作迁居',fullNumber(m.movers||0)+' 人次')+tip13(movement)+tip13('没有进入工厂的居民也可以务农或经营小生意。人口分组按产业就业、识字率与军队规模估算。')
 return `<div class="two13"><div class="stack13">${section13('社会群体',seats13(m)+rows,'议会席位 · 100')+section13('生活与工作',jobs,btn13('map/9','七洲民生图 ›','link13'))}</div><div class="stack13">${petitionView13(n)+section13('走访居民',list,'打开家族志')}</div></div>`
}
function lawPanel13(n){
 let h=desk13,m=n.cab,b=m.bill,k=b?.k??h.law,j=b?.j??h.option
 if(!laws13[k][1][j]||m.politics[k]===j)j=laws13[k][1].findIndex((_,i)=>i!==m.politics[k])
 h.option=j
 let next=laws13[k][1][j],heard=b?.heard||[],votes=division13(m,k,j,heard),sum=countVotes13(votes)
 let factions=groups13.map((t,i)=>`<div class="party13"><div style="background:${groupColors13[i]}"></div><div><b>${t}　${m.seats[i]} 席${m.change?.[i]?'　'+sign13(m.change[i]):''}</b><small>好感 ${m.mood[i]}　预计赞成 ${votes[i]} 票</small></div>
 ${b?btn13('hear/'+i,heard.includes(i)?'已听证':'听证','mini13',heard.includes(i)||heard.length>=2||m.power<12||n.gold<120):btn13('coalition/'+i,m.bloc.includes(i)?'移出内阁':'邀请入阁',m.bloc.includes(i)?'picked13 mini13':'mini13',m.power<8||(m.bloc.includes(i)?m.bloc.length<=1:m.bloc.length>=3))}</div>`).join('')
 let proposal=`<div class="line13"><h2>${next[0]}</h2>${tag13(b?'审议中':'拟议')}</div>
 <p>${next[1]}</p>${impact13(n,k,j)}
 <div class="vote13"><strong class="${sum>=51?'up13':'red13'}">${sum}</strong> / 100 票预计赞成　·　需要 51 票</div>${bar13(sum,sum>=51?'#79d1a2':'#df8b74')}
 ${b?`<p>第 ${b.end} 天表决，还剩 ${b.end-day()} 天。期间最多向两个派别召开听证会。</p>`:
 btn13('bill/'+k+'/'+j,m.cool>day()?'休会中 · 还剩 '+(m.cool-day())+' 天':m.power<15?'政治力不足':'提交法案 · 15 政治力','gold13 full13',m.cool>day()||m.power<15)}
 <small>每 14 天重选议席。好感、内阁立场和议席变化都会影响最终票数。</small>`
 let laws=laws13.map(([title,options],i)=>`<div class="lever13"><b>${title}</b>
 <div class="row13 tabset13">${options.map(([name],v)=>btn13('law/'+i+'/'+v,(m.politics[i]===v?'✓ ':'')+name,m.politics[i]===v?'current13':i===k&&v===j?'picked13':'',!!b||m.politics[i]===v)).join('')}</div></div>`).join('')
 let last=m.vote?'上次表决 · '+laws13[m.vote[1]][1][m.vote[2]][0]+'获 '+m.vote[3]+' 票，'+(m.vote[3]>=51?'通过':'被否决'):'带勾为现行法律，点击其他选项可预览支持票。'
 return `<div class="two13 equal13"><div class="stack13">${section13('内阁与议席',chamber13(m,votes)+'<small class="seatNote13">实心席位预计赞成，空心席位预计反对</small>'+factions+tip13(b?'每次听证花费 120 金与 12 政治力。审议期间不能改组内阁。':'选择 1 至 3 个派别组成内阁。调整一次消耗 8 政治力。立场冲突会削弱正当性。'),'正当性 '+m.legit+'% · '+Math.max(0,14-day()+m.voted)+' 天后改选')}</div>
 <div class="stack13">${section13('法案预览',proposal,b?'第 '+b.end+' 天表决':laws13[k][0],'proposal13')+section13('现行法律',tip13(last)+laws,'已通过 '+m.passed+' 项')}</div></div>`
}
function chamber13(m,votes){
 let dots=[],idx=0
 for(let [row,length] of [12,16,20,24,28].entries()){
  let r=57+row*16
  for(let j=0;j<length;j++){
   let fraction=(j+.5)/length,theta=Math.PI*fraction
   dots.push({row,fraction,x:fix13(134-Math.cos(theta)*r),y:fix13(127-Math.sin(theta)*r)})
  }
 }
 dots.sort((a,b)=>a.fraction-b.fraction||a.row-b.row)
 let lines=m.seats.map((seats,g)=>{
  let group=dots.slice(idx,idx+seats).sort((a,b)=>a.row-b.row||a.fraction-b.fraction)
  idx+=seats
  return `<g><title>${groups13[g]} · ${seats} 席，预计 ${votes[g]} 票赞成</title>${group.map(({x,y},j)=>`<circle cx="${x}" cy="${y}" r="5.1" fill="${groupColors13[g]}" fill-opacity="${j<votes[g]?1:.11}" stroke="${groupColors13[g]}" stroke-width=".8"/>`).join('')}</g>`
 }).join('')
 return `<svg class="chamber13" viewBox="0 0 268 134" role="img" aria-label="议会一百席，预计赞成 ${countVotes13(votes)} 席">
 ${lines}
 <path fill="#ac8251" d="M112 121h44v6h-44zM116 116h36v4h-36z"/>
 <path d="M116 99l18-11 18 11zm4 2h4v13h-4zm9 0h4v13h-4zm8 0h4v13h-4zm9 0h4v13h-4z" fill="#ffda9a"/>
 </svg>`
}
function impact13(n,k,j){
 let m=n.cab,proposed={...m,politics:m.politics.slice()}
 proposed.politics[k]=j
 let delta=countVotes13(forecast13({...n,cab:proposed}))-countVotes13(forecast13(n))
 let voters=[...groups13.keys()],affinity=g=>laws13[k][1][j][2][g]-laws13[k][1][m.politics[k]][2][g]
 voters.sort((a,b)=>affinity(b)-affinity(a))
 return (k===2?tip13('关税收入随商路成交量浮动。'):pair13('按当前产销估算，日结余变化',sign13(delta)+' 金',tone13(delta)))+
 `<small>最支持　<span style="color:${groupColors13[voters[0]]}">${groups13[voters[0]]}</span>　　最反对　<span style="color:${groupColors13[voters.at(-1)]}">${groups13[voters.at(-1)]}</span></small>`
}
