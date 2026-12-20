function report13(n){
 let m=n.cab,q=m.queues[0],issue=playFor13(n.id)
 if(issue)return [7,'外交交涉将在 '+(issue.end-day())+' 天后结束','查看实力与谈判条件']
 let war=relationsFor(n.id).find(e=>e.war)
 if(war)return [7,province(war.war.to).name+'爆发战事','查看交战双方，可出资争取停战']
 if(m.petition)return [4,m.petition.name+'送来请愿书','「'+docket13[m.petition.k][0]+'」还剩 '+(m.petition.end-day())+' 天']
 if(m.bill)return [5,'议会正在审议「'+laws13[m.bill.k][1][m.bill.j][0]+'」','预计 '+countVotes13(division13(m,m.bill.k,m.bill.j,m.bill.heard))+' 票赞成，过半可通过']
 if(q?.short>=0)return [2,'工程因缺少'+goods13[q.short]+'放缓','查看库存或签下进口合同','good/'+q.short]
 if(m.anger>50)return [3,'民众不满正在累积','可降低税负或增加救济']
 if(n.gold<1000||m.defaulted)return [3,'国库告急','检查开支、税率与借款额度']
 if(m.topic<0&&m.tech.length<8)return [6,'学堂等候研究方向','选择技术，持续积累研究进度']
 if(!q){
  let k=firstIndustry13(n),price=m.price[k]/prices13[k]
  if(price>1.02||m.want[k]>m.out[k]+m.buy[k])return [1,goods13[k]+'供应吃紧，考察'+plants13[k][0],price>1?'比基准价高 '+round((price-1)*100)+'%，查看推荐选址':'查看备选厂址与本地劳力','goPlant/'+k]
  return [1,'查看产业余量，安排工程','新工厂会改变就业与物价']
 }
 return [2,'检查各地的商品价格','用外贸填补缺口，或把盈余卖到海外']
}
function agenda13(n){
 let m=n.cab,q=m.queues[0],topic=science13[m.topic],b=m.bill
 let panel=(k,title,text,percent,op)=>btn13('tab/'+k,`<div><div class="line13"><small>${title}</small><b>${op} ›</b></div><strong>${text}</strong>${bar13(percent,k===6?'#75b6d3':'#e9c675')}</div>`,'task13')
 let project=q?plants13[q.k]:null
 return panel(1,'建设　'+m.queues.length+'/6',q?province(q.id).name+' · '+project[0]:'安排下一项工程',q?100*q.work/project[2]:0,q?(q.short>=0?'缺'+goods13[q.short]:'约 '+Math.ceil(project[2]-q.work)+' 天'):'去建设')+
 panel(6,'研究',topic?topic[0]:m.tech.length===8?'研究全部完成':'选择研究方向',topic?100*m.science/topic[1]:m.tech.length===8?100:0,topic?'约 '+Math.max(1,Math.ceil((topic[1]-m.science)/m.rate))+' 天':'学堂')+
 panel(5,'议会',b?laws13[b.k][1][b.j][0]:'选择一项改革',b?100*(day()-b.at)/(b.end-b.at):0,b?b.end-day()+' 天后表决':'提案')
}
function headline13(m){
 let used=day()-m.term.at,list=milestones13(m),met=list.filter(v=>v[1]).length
 return `<div class="line13"><b>第 ${m.score+1} 期施政目标</b>${tag13(met+' / 6','goldText13')}</div>${bar13(used/28*100,'#e8bd76')}<small>第 ${Math.min(used+1,28)} / 28 天　·　届满提交报告</small><div class="checks13">${list.map(([t,ok])=>`<span class="${ok?'up13':''}">${ok?'✓':'○'}　${t}</span>`).join('')}</div>`
}
function news13(n,total=8){
 let m=n.cab
 return `<div class="news13">${m.news.slice(0,total).map(([t,k,v,id])=>`<div><small>第 ${t} 天　·　${k}</small><p>${v}</p>${id>=0&&['请愿','竣工','开工'].includes(k)?btn13('family/'+id,province(id).name+'的家书 ›','link13'):''}</div>`).join('')||tip13('内阁尚未收到最新消息。')}</div>`
}
function overview13(n){
 let m=n.cab,h=desk13,[tab,headline,action,go]=report13(n)
 let wanted=m.price.map((p,k)=>[k,p/prices13[k]]).sort((a,b)=>b[1]-a[1])
 let issues=wanted.slice(0,3).map(([k,v])=>btn13('good/'+k,stamp13(k,34)+`<span><b>${goods13[k]}</b><small>现价 ${fmt13(m.price[k])} 金</small></span><strong class="${v>1?'red13':'up13'}">${sign13(round((v-1)*100))}%</strong>`,'goodChip13')).join('')
 let plot=section13('国力走势',`<div class="row13 tabset13">${series13.map((name,i)=>btn13('series/'+i,name,h.series===i?'picked13':'')).join('')}</div>`+trend13(m,h.series+1,series13[h.series],['#e9c178','#80d8c2','#89bfe2','#ef9883','#d4b6fc'][h.series]),'近 '+m.record.length+' 次结算')
 let country=`<div class="hero13"><canvas id="river13" width="560" height="159" aria-label="蒸汽火车沿着河岸驶过工业城"></canvas><div class="heroLabel13">${countryName(n.id)}　/　${seat(n.id).name}</div>
 <div class="townStats13">${[['人口',short13(m.pop)],['产业就业',short13(m.jobs)],['工场与设施',countVotes13(m.levels)+' 级'],['平均污染',m.pollution+'%']].map(([k,v])=>'<div><small>'+k+'</small><b>'+v+'</b></div>').join('')}</div></div>`
 let next=btn13(go||'tab/'+tab,`<div><small>内阁待办　·　${tabs13[tab]}</small><b>${headline}</b><span>${action}</span></div><strong>›</strong>`,'todo13')
 return btn13('tab/6',stages[n.culture]+' · '+(n.culture===19?'创世中枢':stages[n.culture+1]+' '+progress16(n)+'%')+'　科技路线与远征 →','eraLink16')+`<div class="two13 overview13"><div class="stack13">${country}<div class="shortTodo13">${next}</div>${section13('物价观察','<div class="goodsRow13">'+issues+'</div>','与基准价相比')+plot}</div><div class="stack13 fullTasks13">${next}
 ${section13('施政进度',agenda13(n),btn13('tab/8','国报 ›','link13'))}
 ${section13('',headline13(m))}
 </div></div>`
}
function inputsLine13(a){
 return a.map(([i,q])=>`<span class="cargo13">${stamp13(i,21)}${goods13[i]} ${fmt13(q)}</span>`).join('')||'<span class="up13">本地资源</span>'
}
function banner13(k,m){return k<10?'每级 '+fmt13(output13(m,k))+' 批'+goods13[k]:k===10?'每级 +5 本地运力':'每级 +0.7 研究'}
function orders13(n){
 let m=n.cab
 return m.queues.map((q,i)=>{
  let v=plants13[q.k],c=province(q.id),rate=round(q.work*100/v[2])
  return `<div class="order13"><div class="line13"><b>${i+1}. ${c.name} · ${v[0]}</b>${tag13(q.private?'民资':'国营')}</div>
  ${bar13(rate)}<div class="line13"><small>${q.short>=0?'缺少'+goods13[q.short]+' · ':i?'等候施工 · ':c.ruin?'灾后缓建 · ':''}${rate}%</small>
  <div class="row13">${i?btn13('first/'+i,'优先','mini13'):''}${btn13('cancel/'+i,'撤项','mini13')}</div></div>
  ${q.short>=0?btn13('good/'+q.short,'采购'+goods13[q.short]+' ›','link13'):''}
  ${desk13.cancel===i?`<p>按剩余工程款的 75% 退回 ${fullNumber(Math.floor(v[1]*.75*(1-q.work/v[2])))} 金。</p>${btn13('yescancel/'+i,'确认撤项','danger13')+btn13('cancel/-1','保留')}`:''}</div>`
 }).join('')||tip13('施工队空闲。选择产业和城市，拨款后将自动采购建材。')
}
function plantPanel13(n){
 let h=desk13,m=n.cab,towns=landsOf(n.id),k=h.plant,v=plants13[k],c=province(h.city)
 if(!c||c.owner!==n.id)c=seat(n.id)
 h.city=c.id
 let best=bestCity13(towns,m,k),staff=staff13(c,m),room=space13(c)-works13(c)-m.queues.filter(q=>q.id===c.id).length
 let need=!ready13(m,k)?'先研究'+science13[v[6]][0]:m.queues.length>=6?'队列已满':room<=0?'地块已满，换一座城':n.gold<v[1]?'国库不足':''
 let choices=plants13.map((p,j)=>btn13('plant/'+j,stamp13(j,31)+`<span><b>${p[0]}</b><small>${ready13(m,j)?p[1]+' 金 · '+p[2]+' 天':'需要'+science13[p[6]][0]}</small></span><small>×${towns.reduce((s,t)=>s+t.works[j],0)}</small>`,'plant13 '+(j===k?'picked13':''))).join('')
 let picker=section13('产业目录','<div class="plantGrid13">'+choices+'</div>',btn13('map/8','七洲工业图 ›','link13'),'catalog13')
 let build=section13(v[0],`<div class="flow13">${inputsLine13(input13(m,k))}<span>→</span><b>${banner13(k,m)}</b></div>
 <div class="row13 field13">${select13('city',c.id,towns.map(x=>[x.id,x.name+(x.capital?' ★':'')+' · '+(space13(x)-works13(x)-m.queues.filter(q=>q.id===x.id).length)+' 块空地']),'建设城市')+btn13('best','推荐选址','',!best)}</div>
 ${pair13('当地现有 / 空地',c.works[k]+' 级 / '+room+' 块')+pair13('自然产量系数 / 运输',Math.round(mineral13(c,k)*100)+'% / '+round(access13(c)*100)+'%')+pair13('可转产劳力 / 岗位',fullNumber(Math.max(0,staff.people-staff.need))+' / '+fullNumber(jobs13(m,k)))}
 ${staff.people<staff.need+jobs13(m,k)?tip13('本地劳力偏少，新增工厂会与现有产业分摊工人。'):''}
 ${analysis13(n,k,c)}<small>施工 ${v[2]} 天 · 每天另需</small><div class="row13 wrap13">${inputsLine13(v[7])}</div>
 ${!ready13(m,k)?btn13('tab/6',need+' ›','full13'):btn13('build',need||('在'+c.name+'投资　−'+v[1]+' 金'),'gold13 full13',!!need)}
 ${k<10?`<hr><div class="line13"><b>全国生产方式</b><small>${fmt13(m.active[k])} / ${m.levels[k]} 级在产</small></div>
 <div class="row13 tabset13">${methods13.map((method,i)=>btn13('method/'+i,method+(i&&!m.tech.includes(i===1?0:6)?' · 待研':''),i===m.method[k]?'picked13':'',i>0&&!m.tech.includes(i===1?0:6))).join('')}</div>
 ${pair13('每级估算日利润',sign13(m.margin[k])+' 金',tone13(m.margin[k]))}
 ${btn13('aid',m.aid[k]?'停止企业补贴':'补贴亏损，维持满额招工',m.aid[k]?'picked13 full13':'full13')}
 <small>利润按基准厂址、当前价格和工资估算。补贴仍需原料、工人和运力。</small>`:tip13(k===10?'铁路消耗煤炭和机械，并提高本城运力和全国合同上限。':'学堂用木材制作教具，增加研究和识字增长。')}`,btn13('visit/'+c.id,'走进'+c.name+' ›','link13'),'buildCard13')
 let queue=section13('工程队列',orders13(n)+`<hr>${pair13('民间投资池',fullNumber(m.private)+' 金')}
 ${btn13('private',m.auto?'自动投资 · 已开启':'允许民间自动投资','full13 '+(m.auto?'picked13':''))}
 <small>民间项目使用投资池，同样占用工程队列。公共工程可调整优先级。</small>`,m.queues.length+' / 6','queue13')
 return `<div class="two13 worksGrid13">${picker+build+queue+estates13(n,c,k)}</div>`
}

function firstIndustry13(n){
 let m=n.cab,materials=m.queues[0]?.short
 if(materials>=0)return materials
 let highest=-Infinity,k=0
 for(let i=0;i<10;i++){
  if(!ready13(m,i))continue
  let deficit=m.want[i]-m.out[i]-m.buy[i]+m.sell[i],days=m.stock[i]/Math.max(.2,m.want[i])
  let need=(m.price[i]/prices13[i]-1)*90+clamp(deficit/Math.max(1,m.want[i]),-1,1)*34+(days<1?20:0)+(i===0&&deficit>0?12:0)
  if(need>highest){highest=need;k=i}
 }
 return k
}
function analysis13(n,k,c){
 let m=n.cab,raw=input13(m,k),s=staff13(c,m),room=space13(c)-works13(c)-m.queues.filter(q=>q.id===c.id).length
 let text=[]
 if(k<10){
  let gap=fix13(m.out[k]+m.buy[k]-m.want[k]-m.sell[k]),high=m.price[k]/prices13[k]>1.05
  text.push(btn13('good/'+k,goods13[k]+' '+(gap<0?'每日短缺 ':'每日结余 ')+fmt13(Math.abs(gap))+' 批　'+(high?'高价':'现价')+' '+fmt13(m.price[k])+' 金 ›','link13'))
  let lacking=raw.filter(([i,q])=>m.stock[i]+m.out[i]+m.buy[i]<q+m.want[i]+m.sell[i])
  for(let [i] of lacking)text.push(btn13('good/'+i,goods13[i]+'可能不够，查看进口 ›','link13 red13'))
 }
 let output=k<10?output13(m,k)*mineral13(c,k):0
 let slots=m.queues.filter(q=>q.id===c.id),newJobs=slots.reduce((s,q)=>s+jobs13(m,q.k),0)+jobs13(m,k)
 let use=Math.min(1,s.people/Math.max(1,s.need+newJobs))
 if(k<10&&room>0&&ready13(m,k)){
  let access=Math.min(1,(3+(c.capital?5:0)+(geo.ports.has(c.id)?2:0)+Math.floor(c.urban/10200)+(c.trains||0)*5)/(works13(c)+slots.length+1))
  let limit=clamp(access,.44,1)*use
  text.push('<small>在当前选址，单级满料日产约 '+fmt13(output*limit)+' 批。已计入劳力与运力，季节和原料价格会改变实际产出。</small>')
 }
 return text.length?'<div class="assessment13">'+text.join('')+'</div>':''
}
function estates13(n,c,k){
 let m=n.cab,q=c.works[k],h=desk13
 let industries=c.works.map((v,i)=>v?btn13('plant/'+i,plants13[i][0]+' ×'+v,'mini13 '+(i===k?'picked13':'')):'').join('')
 let cancel=h.shut===c.id*12+k,locked=k===10&&space13(c)-3<works13(c)-1+m.queues.filter(q=>q.id===c.id).length
 let removal=q?cancel?`<p>拆除一级${plants13[k][0]}会减少最多 ${fullNumber(jobs13(m,k))} 个岗位，引发工人不满。腾出的地块可以改建其他产业。</p>
 <div class="row13 tabset13">${btn13('shut','确认拆除','danger13',locked)+btn13('stay','保留')}</div>`:btn13('askShut',locked?'铁路正在支撑本城用地':'拆除一级'+plants13[k][0],'full13',locked):''
 return section13(c.name+'的产业',`<div class="row13 wrap13">${industries||'<small>尚无大型工场</small>'}</div>`+pair13('最近结算就业 / 空缺',fullNumber(c.hired||0)+' / '+fullNumber(c.vacant||0)+' 人')+removal,btn13('visit/'+c.id,'走进街巷 ›','link13'),'estates13')
}
