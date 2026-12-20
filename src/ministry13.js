
function resetDesk13(id,choosing){
 return {pick:id,menu:choosing,region:-1,sort:0,zoom:false,query:'',tab:0,plant:0,good:0,city:seat(id).id,buy:true,qty:8,peer:-1,target:-1,series:0,law:0,option:1,cancel:-1,hint:'',frame:0,remaining:0,auto:false,alert:false}
}
function openGov13(id=-1,site=-1){
 if(genesis||skipRun||epochIndex>=0)return
 let fromLens=id<0?lens8:0,w=S.continent,player=w.market?.player??-1
 if(id<0)id=player>=0?player:cityScene>=0?province(cityScene).owner:chosenCountry
 if(!nation(id)||nation(id).capital<0)id=w.states.find(n=>n.capital>=0).id
 let dlg=$('cabinet13')
 desk13=resetDesk13(id,player<0||player!==id)
 if(site>=0&&province(site)?.owner===id){
  desk13.city=site;desk13.tab=1
 }else if(fromLens>=8&&!desk13.menu){desk13.tab=fromLens===10?2:fromLens===9?4:1;desk13.good=atlasGood13}
 if(!dlg.open)dlg.showModal()
 $('mapTip').hidden=true
 renderDesk13(true)
}
function closeGov13(){
 if(!$('cabinet13').open)return
 $('cabinet13').close();desk13=null;last=performance.now();dirty=true;save()
}
function renderDesk13(reset=false){
 let h=desk13,dlg=$('cabinet13')
 if(!h||!dlg.open)return
 let n=nation(h.pick),w=S.continent
 if(!n||n.capital<0||!h.menu&&!here13(n)){
  h.menu=true
  if(!n||n.capital<0){h.exile=n?countryName(n.id):'';h.pick=w.states.find(v=>v.capital>=0).id;n=nation(h.pick)}
 }
 let list=$('countryList13'),y=list?.scrollTop||0,scroll=reset?0:$('sheet13')?.scrollTop||0,bar=dlg.querySelector('nav')?.scrollLeft||0
 h.art=null
 if(h.wasEarly&&!early15(n))h.tab=0
 h.wasEarly=early15(n)
 dlg.classList.toggle('choosing13',h.menu)
 if(h.menu){
  // Keep the active search input in place so incoming frames do not interrupt IME composition.
  if(!reset&&net14&&$('filter13')===document.activeElement){
   countries13();$('countryList13').scrollTop=y
   return
  }
  dlg.innerHTML=picker13()
  let field=$('filter13')
  field.value=h.query
  field.oninput=e=>{h.query=e.target.value;countries13();$('countryList13').scrollTop=0}
  countries13();drawPicker13();$('countryList13').scrollTop=y
  if(h.exile)dlg.querySelector('.countryCard13 p').textContent=h.exile+'最后一城失守。你可以接掌别国，或返回世界等待复国。'
  return
 }
 if(early15(n)){dlg.innerHTML=council15(n);$('sheet13').scrollTop=scroll;return}
 let screen=[overview13,plantPanel13,marketPanel13,moneyPanel13,societyPanel13,lawPanel13,sciencePanel13,foreign13,gazette13][h.tab]
 dlg.innerHTML=header13(n)+`<div class="workspace13">${navigation13(n)}
 <div id="sheet13"><div class="pageTop13"><div class="row13">${glyph13(h.tab,24)}<h2>${tabs13[h.tab]}</h2></div><small>${note13[h.tab]}</small>
 <button data-hub="open/1">世界中心</button>${btn13('choose','换国 / 交还内阁','link13')}</div>
 ${screen(n)}</div></div>`+footer13(n)
 let pane=$('sheet13');pane.scrollTop=scroll
 dlg.querySelector('nav').scrollLeft=bar
 if(reset)dlg.querySelector('.nav13 .picked13')?.scrollIntoView({block:'nearest',inline:'nearest'})
 if($('river13')){
  h.art=dock13(n);cityArt13(h.art,performance.now()/1000)
 }
}
function navDesk13(tab){
 let h=desk13
 h.tab=tab;h.cancel=-1;h.hint='';renderDesk13(true)
}
function animate13(now){
 let h=desk13
 if(!h||h.menu)return
 if(h.remaining&&now>h.next){
  let w=S.continent,n=nation(h.pick),first=performance.now(),before=summaryMode
  h.alert=false;summaryMode=true
  let prior=n.cab.petition,crisis=playFor13(n.id),war=relationsFor(n.id).some(e=>e.war)
  try{
   let until=S.time+1440
   while(S.time<until)tick()
  }catch(ex){h.remaining=0;h.auto=false;h.hint='推演已停止，请返回世界检查存档。';console.error(ex);renderDesk13();return}
  finally{summaryMode=before}
  if(!h.auto)h.remaining--
  let newWar=!war&&relationsFor(n.id).some(e=>e.war)
  let urgent=(!prior&&n.cab.petition)||(!crisis&&playFor13(n.id))||newWar
  if(n.capital<0||!here13(n)||urgent||h.auto&&h.alert){h.remaining=0;h.auto=false}
  let lastEvent=n.cab.news[0]
  h.hint=newWar?'出现新战事，前往外交页查看前线。':h.alert&&lastEvent?lastEvent[2]:early15(n)?stages[n.culture]+' · '+ways15(n)[n.path15][0]:'已结算 · 国库 '+sign13(n.cab.balance)+' 金，生活水平 '+fmt13(n.cab.sol)
  if(!h.remaining||day()%7===0){save();saveTime=performance.now()}
  h.next=now+(h.auto?1060:Math.max(60,performance.now()-first))
  dirty=true;last=performance.now();renderDesk13();return
 }
 if(h.art&&now-h.frame>=70&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  cityArt13(h.art,now/1000);h.frame=now
 }
}
function startDeskTime13(days,auto=false){
 let h=desk13
 if(!h||h.menu||h.remaining)return
 if(S.rate)prevRate=S.rate
 S.rate=0;accum=0
 h.remaining=days;h.auto=auto;h.next=0;h.hint=auto?'连续推演，遇到重要消息将暂停。':'全世界一起前进。出现新请愿或外交交涉时会暂停。'
 renderDesk13()
}
function stopDeskTime13(){
 let h=desk13;if(!h)return
 h.remaining=0;h.auto=false;h.hint='时间已暂停。';save();renderDesk13()
}
function deskField13(el){
 if(!desk13||!el.dataset.field13)return
 let key=el.dataset.field13
 if(!['region','sort','city','peer'].includes(key))return
 desk13.shut=-1;desk13[key]=+el.value
 if(desk13.menu){
  countries13();$('countryList13').scrollTop=0
  let first=$('countryList13').querySelector('[data-m13]')
  if(first&&(key==='region'||key==='sort'))pressDesk13(first.dataset.m13)
 }
 else renderDesk13()
}
function pressDesk13(action){
 let h=desk13,w=S.continent
 if(!action||!h)return
 let [a,u,v]=action.split('/'),i=+u,j=+v
 if(a!=='shut')h.shut=-1
 if(a==='close')return closeGov13()
 if(a==='stars16'&&!net14){closeGov13();starIndex9(-1);return}
 if(a==='civil'&&!h.menu){
  if(net14?.active)return order14('set',[settings13.length+1,i])
  h.hint=command16(nation(h.pick),i)[1];save();renderDesk13();return
 }
 if(a==='path'&&!h.menu&&early15(nation(h.pick))){
  if(net14?.active)return order14('set',[settings13.length,i])
  path15(nation(h.pick),i);save();renderDesk13();return
 }
 if(net14?.active&&(a==='family'||submitDesk14(action)))return
 if(a==='stop')return stopDeskTime13()
 if(a==='take'||a==='resume'){
  let id=a==='resume'?w.market.player:h.pick
  if(id<0||nation(id).capital<0)return
  if(w.market?.player!==id){if(S.rate)prevRate=S.rate;S.rate=0;accum=0}
  govern13(id);desk13=resetDesk13(id,false)
  if(h.tab===1&&province(h.city)?.owner===id){desk13.city=h.city;desk13.tab=1}
  desk13.hint=early15(nation(id))?'选择发展重心，推进时间以积累知识。':'点工业投建工厂，或去议会争取改革。时间由你推进。'
  chosenCountry=id;chosenCity=seat(id).id;save();renderDesk13(true);return
 }
 if(a==='release'){govern13(-1);closeGov13();toast('各国将继续自主发展。');return}
 if(a==='pick'){h.pick=i;h.exile='';renderDesk13();return}
 if(a==='zoom'){h.zoom=!h.zoom;renderDesk13();return}
 if(h.menu)return
 let n=nation(h.pick),m=n.cab
 if(!here13(n))return
 if(a==='choose'){h.remaining=0;h.auto=false;h.menu=true;h.region=-1;h.query='';renderDesk13(true);return}
 if(a==='tab')return navDesk13(i)
 if(a==='map')return economicLens13(i,h.good)
 if(a==='visit'){closeGov13();worldAction({enter:i},{});urbanX=550;urbanY=350;updateUI();return}
 if(a==='family'){closeGov13();open12(i);return}
 if(a==='step')return startDeskTime13(i)
 if(a==='auto')return startDeskTime13(1,true)
 if(a==='series'){h.series=i;renderDesk13();return}
 if(a==='good'){h.good=i;h.peer=-1;h.hint='';if(h.tab!==2)navDesk13(2);else renderDesk13()
  if(innerWidth<850)deskFocus13('.priceBox13');return}
 if(a==='goPlant'||a==='plant'){
  h.plant=i
  if(a==='goPlant'){h.city=bestCity13(landsOf(n.id),m,i)?.id??seat(n.id).id;navDesk13(1)}
  else renderDesk13()
  if(innerWidth<850)deskFocus13('.buildCard13')
  return
 }
 if(a==='best'){
  h.city=bestCity13(landsOf(n.id),m,h.plant)?.id??h.city
  h.hint='已选 '+province(h.city).name+'，按资源、劳工与运力评估。';renderDesk13();return
 }
 if(a==='direction'){h.buy=!!i;h.peer=-1;renderDesk13();return}
 if(a==='quantity'){h.qty=i;renderDesk13();return}
 if(a==='law'){h.law=i;h.option=j;renderDesk13();deskFocus13('.proposal13');return}
 if(a==='target'){h.target=i;renderDesk13();if(innerWidth<850)deskFocus13('.foreignCard13');return}
 if(a==='tradeTo'){h.peer=i;navDesk13(2);return}
 if(a==='export'){printReport13(n);return}
 if(a==='cancel'){h.cancel=i;renderDesk13();return}
 h.hint=''
 switch(a){
  case 'askShut':h.shut=12*h.city+h.plant;renderDesk13();deskFocus13('.estates13');return
  case 'stay':renderDesk13();return
  case 'shut':
   if(h.shut===12*h.city+h.plant&&retireWorks13(n,province(h.city),h.plant))h.hint=m.news[0][2]
   h.shut=-1;break
  case 'build':
   h.hint=addPlant13(n,province(h.city),h.plant)?province(h.city).name+'的'+plants13[h.plant][0]+'排在第 '+m.queues.length+' 位，推进时间开始施工。':'暂时不能建设，请检查条件。'
   break
  case 'first':if(m.queues[i])m.queues.unshift(...m.queues.splice(i,1));h.cancel=-1;h.hint='施工顺序已更新，工程进度保留。';break
  case 'yescancel':cancelPlant13(n,i);h.cancel=-1;h.hint=m.news[0][2];break
  case 'private':m.auto=!m.auto;h.hint=m.auto?'民间投资者会根据行情兴建产业。':'已停止新的民间投资。';break
  case 'method':
   if(h.plant<10&&(!i||m.tech.includes(i===1?0:6))){m.method[h.plant]=i;h.hint='生产方式将在下次日结生效。'}break
  case 'aid':m.aid[h.plant]=1-m.aid[h.plant];h.hint='补贴将计入次日政府开支。';break
  case 'deal':h.hint=signDeal13(n.id,h.peer,h.good,h.qty,h.buy)?'合同已签，次日开始交割。':'商路已变动，请重新选择。';break
  case 'stopDeal':endDeal13(n,i);h.hint='合同已终止。';break
  case 'set':
   if(settings13.some(([key,,options])=>key===u&&options[j])){m[u]=j;h.hint='预算已调整，将在下次日结生效。'}break
  case 'loan':if(m.credit+1000<=borrowLimit13(m)){m.credit+=1000;pay13(n,1000,1);h.hint='国债发行成功，国库增加 1,000 金。'}break
  case 'repay':{let value=Math.min(1000,m.credit);if(n.gold>=value){pay13(n,-value,1);m.credit-=value;h.hint='已偿还 '+value+' 金。'}break}
  case 'answer':respond13(n,i);h.hint=m.news[0][2];break
  case 'coalition':amend13(n,i);h.hint=m.news[0][2];break
  case 'bill':propose13(n,i,j);h.hint=m.news[0][2]+' 可向两派听证争取支持。';break
  case 'hear':lobby13(n,i);h.hint=m.news[0][2];break
  case 'research':
   if(science13[i]&&!m.tech.includes(i)&&science13[i][2].every(v=>m.tech.includes(v))){
    m.studies??=empty13(8)
    if(m.topic>=0)m.studies[m.topic]=m.science
    m.science=m.studies[i];m.topic=i
    h.hint='学社开始研究「'+science13[i][0]+'」。'
   }break
  case 'armistice':case 'ban':warDecision13(n,h.target,a);h.hint=m.news[0][2];break
  case 'gift':case 'treaty':diplomats13(n,h.target,a);h.hint=m.news[0][2];break
  case 'pressure':if(contest13(n,nation(h.target),i))h.hint=m.news[0][2];break
  case 'play':{let q=playFor13(n.id);if(q){settlePlay13(q,u);h.hint=m.news[0][2]}break}
  default:return
 }
 save();renderDesk13()
 if(a==='bill'&&innerWidth<850)deskFocus13('.party13')
}
function deskFocus13(selector){$('cabinet13').querySelector(selector)?.scrollIntoView({block:'nearest'})}
function printReport13(n){
 let m=n.cab,cv=layer(1120,1460),ctx=cv.getContext('2d')
 let art=dock13(n),panorama=layer(560,159)
 cityArt13(art,6.2,panorama)
 let text=(s,x,y,sz=25,color='#f2e3c4',strong=false,w=1000)=>{
  ctx.fillStyle=color;ctx.font=(strong?'bold ':'')+sz+'px Microsoft YaHei';ctx.fillText(s,x,y,w)
 }
 ctx.fillStyle='#102833';ctx.fillRect(0,0,1120,1460);ctx.strokeStyle='#be945e';ctx.lineWidth=2;ctx.strokeRect(22,22,1076,1416)
 text(S.title+'　/　从篝火到群星',60,81,25,'#8cd2bc')
 text(countryName(n.id)+'　·　内阁国报',58,150,46,'#ffdc94',true);text(today13(),808,145,25)
 ctx.imageSmoothingEnabled=false;ctx.drawImage(panorama,60,192,1000,284)
 let fields=[['生产总值',fullNumber(m.gdp)],['国库',fullNumber(n.gold)+' 金'],['产业岗位',fullNumber(m.jobs)],['生活水平',fmt13(m.sol)],['识字率',fmt13(m.literacy)+'%'],['不满度',m.anger+'%']]
 for(let [i,[label,value]] of fields.entries()){
  let x=61+i%3*330,y=535+Math.floor(i/3)*105
  text(label,x,y,23,'#92bcb7');text(value,x,y+46,33,'#ffda92',true,308)
 }
 text('议会组成',60,766,29,'#9de0c8',true)
 let pos=60
 for(let i=0;i<5;i++){
  ctx.fillStyle=groupColors13[i];ctx.fillRect(pos,795,10*m.seats[i],23);pos+=10*m.seats[i]
  text(groups13[i]+' '+m.seats[i]+' 席',60+i*204,865,22,groupColors13[i])
 }
 text('现行法律',60,947,29,'#9de0c8',true)
 text(m.politics.map((j,k)=>laws13[k][1][j][0]).join('　·　'),60,997,25)
 text('内阁纪事',60,1087,29,'#9de0c8',true)
 m.news.slice(0,5).forEach(([date,tag,line],i)=>{text('第 '+date+' 天',60,1140+i*52,22,'#f4c680');text(line,215,1140+i*52,22,'#efecd8',false,835)})
 text('七洲国报　/　'+seat(n.id).name,60,1404,21,'#84b8b0')
 saveCard12(cv,countryName(n.id)+'-执政国报-第'+day()+'天')
}

