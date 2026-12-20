// History entries reference stable city IDs. Never retain active simulation objects.
function init10(w){
 w.archive??={seq:0,rows:[],cool:0,total:0,exiles:0,home:0,truce:0}
 for(let n of w.states)n.fatigue??=0
 for(let e of w.edges)if(e.war&&!e.war.serial)openWar10(e.war,true)
}
function openWar10(q,old=false){
 let w=S.continent,a=w.archive,c=province(q.to)
 q.serial=++a.seq
 let r={id:q.serial,from:q.from,to:q.to,lane:q.lane,a:q.attacker,b:q.defender,at:q.at,arrive:q.arrive,end:q.end,rev:w.revision,army:q.count,guard:c.guard,who:witnessName(c),gen:c.soul.gen,banner:q.banner,general:q.general,why:q.reason,weather:q.weather,events:[],old,evac:0,returned:0,refuge:-1,status:0}
 a.rows.unshift(r)
 if(a.rows.length>180){let i=a.rows.findLastIndex(x=>x.status&&!x.due);if(i>=0)a.rows.splice(i,1)}
 note10(r,(old?'接续旧档 · ':'')+r.general+'率'+r.banner+'从'+province(r.from).name+(q.lane>=0?'出海':'出征')+'，目标是'+c.name+'。')
}
function note10(r,msg){
 r.events.push([S.time,msg])
}
const entry10=q=>S.continent.archive.rows.find(r=>r.id===q.serial)
function memory10(r,text){
 let s=province(r.to).soul
 s.diary??=[];s.diary.unshift([day(),witnessName(province(r.to)),text]);s.diary.length=Math.min(18,s.diary.length)
}
function closeWar10(q,status,refuge,num=0,support=0){
 let w=S.continent,a=w.archive,r=entry10(q),c=province(q.to)
 if(!r)return
 if(r.pending){r.pending=0;note10(r,"战事提前结束，神谕未能送达。")}
 r.status=status;r.end=S.time;r.supply=q.supply;r.wall=q.breach||0;r.tax=q.tax||0;r.aid=support
 r.after=w.revision+(status===1?1:0)
 if(status===3){note10(r,q.peace?'两国接受调停，签下十二天停战协定。':'远征终止，部队撤回。');return}
 a.total++
 for(let i of [r.a,r.b]){let n=nation(i);n.fatigue=Math.min(100,n.fatigue+(i===r.a?10:7)+(status===1&&i===r.b?9:0))}
 if(refuge&&num){
  if(w.clans)trace12(c,7,refuge.id,num,q.serial)
  r.refuge=refuge.id;r.evac=num;r.due=S.time+1440*6;a.exiles+=num
  note10(r,num+' 人离开'+c.name+'，在'+refuge.name+'避难。')
 }
 let msg=status===1?(q.yielded?'守将交出城门钥匙。':'城防失守。')+countryName(r.a)+'夺取'+c.name+'，收取赔款 '+r.tax+' 金。':c.name+'守住了城墙，'+r.banner+'撤退。'
 note10(r,msg);memory10(r,msg+(r.evac?'邻居们去了'+refuge.name+'避难。':''))
}
function armistice10(w){
 if(!w.archive)return
 for(let n of w.states){
  if(n.fatigue>40)n.stability=Math.max(5,n.stability-2)
  n.fatigue=Math.max(0,n.fatigue-(relationsFor(n.id).some(e=>e.war)?1:3))
 }
 for(let r of w.archive.rows){
  if(!r.due||S.time<r.due)continue
  let c=province(r.to),p=province(r.refuge)
  if((c.ruin||c.supply<30||w.edges.some(e=>e.war?.to===r.to))&&S.time-r.end<20*1440){r.due+=1440;continue}
  r.due=0
  let k=Math.max(0,Math.min(p.urban-600,round(r.evac*(r.blessed?1:c.owner===r.b?.8:.45))))
  if(c.ruin||c.supply<30||w.edges.some(e=>e.war?.to===r.to))k=0
  c.urban+=k;p.urban-=k;r.returned=k;w.archive.home+=k
  if(k)caravan8(p,c,1,k)
  let msg=(k?k+' 人从'+p.name+'返回'+c.name+'。':'')+(k<r.evac?(r.evac-k)+' 人在'+p.name+'定居。':'')
  if(w.clans)trace12(c,8,p.id,k,r.evac-k,r.id)
  note10(r,msg);memory10(r,msg)
  if(w.watch.includes(r.a)||w.watch.includes(r.b)||w.ages.trees.includes(r.to))news7('归乡',msg,c)
 }
}
function diplomacy10(w){
 for(let e of w.edges){
  let q=e.war
  if(!q?.serial)continue
  let r=entry10(q),c=province(q.to)
  if(!r.arrived&&S.time>=q.arrive){r.arrived=true;note10(r,'军团抵达城下，守军 '+c.guard+' 人，远征军补给 '+q.supply+'%。')}
  if(!r.cut&&q.cut){r.cut=true;note10(r,'补给线中断，军团开始消耗储粮。')}
  if(!r.pending||r.pending>S.time)continue
  r.pending=0
  if(r.rite===1){
   r.blessed=true;c.supply=Math.min(100,c.supply+32);note10(r,'粮车抵达。若城镇恢复安全，流民将优先返乡。')
  }else{
   let odds=clamp(25+(nation(r.a).fatigue+nation(r.b).fatigue)*.45+(q.cut?22:0)+(q.supply<45?12:0),25,95)
   if(wr(100)<odds){
    q.peace=true;settleWar(e,true);e.until=e.treaty=S.time+12*1440;e.trust=32;w.archive.truce++
    news7('和谈',countryName(r.a)+'与'+countryName(r.b)+'在'+c.name+'缔结十二天停战协定。',c)
   }else{note10(r,'双方未能达成一致，战事继续。');news7('和谈',c.name+'的和谈破裂。',c)}
  }
 }
}
function check10(w,bad){
 let a=w.archive
 if(!a)return
 if(!Array.isArray(a.rows)||a.rows.length>500||!Number.isSafeInteger(a.seq))bad()
 for(let r of a.rows){
  if(!w.cities[r.from]||!w.cities[r.to]||!w.states[r.a]||!w.states[r.b]||r.lane>=0&&!w.lanes[r.lane]||r.refuge>=0&&!w.cities[r.refuge]||!Array.isArray(r.events)||!Number.isFinite(r.at+r.end+r.id+r.rev))bad()
 }
 for(let e of w.edges)if(e.war&&!a.rows.some(r=>r.id===e.war.serial&&!r.status))bad()
}

let selected10,filter10=-1,phase10=1,playing10=false,tick10=0,cache10
const status10=['交战中','攻陷','守住','撤军']
function theater10(id=0,filter=-1){
 let w=S.continent,a=w.archive,dlg=$('war10')
 filter10=filter;playing10=false;phase10=1;cache10=null
 let rows=a.rows.filter(r=>filter<0||r.a===filter||r.b===filter)
 selected10=rows.find(r=>r.id===id)||rows.find(r=>!r.status)||rows[0]
 if(!dlg.open){prepareLand();dlg.showModal()}
 dlg.innerHTML=`<header><div><small>七洲战史　/　第 ${day()} 天　·　世界暂停</small><strong>烽火与归途</strong></div><button data-ten="close">返回世界　×</button></header>
 <div class="summary10">${[['进行中',a.rows.filter(r=>!r.status).length],['已决战役',a.total],['避难人次',fullNumber(a.exiles)],['返乡人次',fullNumber(a.home)],['调停成功',a.truce]].map(([k,v])=>`<div><small>${k}</small><b>${v}</b></div>`).join('')}</div>
 <main><aside><select id="country10" aria-label="筛选参战国">${options([[-1,'所有国家 · 近期战役'],...w.states.map(n=>[n.id,countryName(n.id)])],filter)}</select><nav>${rows.map(r=>`<button data-report="${r.id}" class="${r===selected10?'chosen10':''}"><small>第 ${day(r.at)} 天　·　${status10[r.status]}</small><b>${province(r.to).name}之战</b>${countryName(r.a)} → ${countryName(r.b)}</button>`).join('')||'<p>尚无战役记录</p>'}</nav></aside><section id="report10"></section></main>`
 $('country10').onchange=e=>theater10(0,+e.target.value)
 if(selected10){report10();dlg.querySelector('.chosen10')?.scrollIntoView({block:'nearest',inline:'nearest'})}
 else $('report10').innerHTML='<p>此处从升级后开始记录，保留最近约 180 场战役。返回地图等待新的战事。</p>'
}
function report10(){
 let r=selected10,w=S.continent,c=province(r.to),q=w.edges.find(e=>e.war?.serial===r.id)?.war,d=S.divine
 let pending=r.pending?'神谕在途 · 返回世界继续推演':r.rite?'本场已干预':w.archive.cool>S.time?'神力恢复中 · '+durationLeft(w.archive.cool):r.end-S.time<=120?'战役即将结束':''
 let past=w.archive.rows.filter(t=>t.id!==r.id&&[t.a,t.b].includes(r.a)&&[t.a,t.b].includes(r.b))
 $('report10').innerHTML=`<div class="caption10"><div><small>${r.old?'接续旧档 · ':''}第 ${day(r.at)} 天　/　${r.why}　/　${r.weather}</small><h2>${c.name}之战　<em>${status10[r.status]}</em></h2></div><div>${q?'<button class="jump10" data-ten="jump">干预</button> ':''}<button data-ten="export">保存战报 ↓</button></div></div>
 <canvas id="field10" width="850" height="418"></canvas>
 <div class="scrub10"><button id="play10" data-ten="play">▶ 重演</button><input aria-label="战役进程" id="range10" type="range" min="0" max="1000" value="1000"><b id="stage10"></b></div>
 <div class="teams10">${[r.a,r.b].map((i,k)=>`<div style="border-color:${dynasties[i][4]}"><b>${k?'守':'攻'}　${countryName(i)}</b><br>${k?c.name+' · 守军 '+fullNumber(r.guard):r.banner+' · '+fullNumber(r.army)}<br>${k?'城中人 '+r.who:'将领 '+r.general}　·　当前厌战 ${nation(i).fatigue}%</div>`).join('')}</div>
 ${q?`<div class="peace10"><strong>神力 ✦ ${d.mana}　${pending}</strong><p>每场限一次，约两小时后生效。厌战或断粮更容易促成停战。救济提高城内补给与安全返乡比例。</p>
 <button data-ten="watch">进入战场</button> <button data-rite10="1" ${pending||d.mana<4?'disabled':''}>赈济 ✦ 4</button> <button data-rite10="2" ${pending||d.mana<7?'disabled':''}>调停 ✦ 7</button></div>`:`<p>城墙被攻破 ${r.wall||0} 层　·　援军 ${r.aid||0} 国　·　避难 ${r.evac} 人　·　${r.due?'等待返乡':r.returned+' 人返乡'}</p>`}
 <h3>战地纪事</h3>${r.events.map(([at,msg])=>`<div class="line10"><small>第 ${day(at)} 天　${clockText(at)}</small>${msg}</div>`).join('')}
 <button data-ten="visit">前往${c.name}</button> <button data-ten="family">追踪当地家族</button> <button data-ten="book">家族志</button>
 ${past.length?'<h3>两国其他交锋</h3>'+past.slice(0,5).map(t=>`<button data-report="${t.id}">第 ${day(t.at)} 天 · ${province(t.to).name} · ${status10[t.status]}</button>`).join(''):''}`
 $('range10').oninput=e=>{phase10=e.target.value/1000;playing10=false;$('play10').textContent='▶ 重演';paint10()}
 paint10()
}
function map10(r,after){
 let w=S.continent,a=province(r.from),b=province(r.to),l=w.lanes[r.lane],steps=[]
 if(l)for(let i=0;i<=80;i++){let p=routePosition(l,l.a===r.from?i/80:1-i/80);steps.push([p.x,p.y])}
 steps.unshift([a.x,a.y]);steps.push([b.x,b.y])
 if(l?.wrap)for(let j=1;j<steps.length;j++)steps[j][0]=steps[j-1][0]+worldDx(steps[j][0]-steps[j-1][0])
 let xx=steps.map(p=>p[0]),yy=steps.map(p=>p[1]),cx=(Math.max(...xx)+Math.min(...xx))/2,cy=(Math.max(...yy)+Math.min(...yy))/2
 let z=Math.min(1.55,580/(Math.max(...xx)-Math.min(...xx)||1),236/(Math.max(...yy)-Math.min(...yy)||1))
 let X=x=>425+worldDx(x-cx)*z,Y=y=>209+(y-cy)*z
 let rev=after?r.after:r.rev,owners=w.cities.map(c=>c.owner)
 for(let i=w.changes.length-1;i>=Math.max(0,w.changes.length-w.revision+rev);i--){let ch=w.changes[i];owners[ch.id]=ch.old}
 let cv=layer(850,418),g=cv.getContext('2d')
 g.fillStyle='#123e57';g.fillRect(0,0,850,418)
 for(let off of [-CW,0,CW])g.drawImage(baseLand,425+(off-cx)*z,209-cy*z,CW*z,CH*z)
 let rgba=g.getImageData(0,0,850,418),pixels=rgba.data,colors=dynasties.map(d=>[1,3,5].map(i=>parseInt(d[4].slice(i,i+2),16)))
 let prev=new Int16Array(850).fill(-1)
 for(let y=0;y<418;y++){
  let v=cy+(y-209)/z,left=-1
  if(v<0||v>=CH)continue
  for(let x=0;x<850;x++){
   let u=((cx+(x-425)/z)%CW+CW)%CW,k=geo.ownership[cellAt(u,v)],o=owners[k]??-1
   if(o>=0){
    let border=left>=0&&left!==o||prev[x]>=0&&prev[x]!==o,p=(y*850+x)*4
    let tone=border?[255,238,174]:colors[o],f=border?.97:o===r.a||o===r.b?.62:.22
    for(let j=0;j<3;j++)pixels[p+j]=pixels[p+j]*(1-f)+tone[j]*f
   }
   prev[x]=left=o
  }
 }
 g.putImageData(rgba,0,0)
 for(let c of w.cities){
  let x=X(c.x),y=Y(c.y)
  if(x<0||y<0||x>850||y>418||c===a||c===b)continue
  g.fillStyle='#102b38';g.fillRect(x-3,y-3,6,6);g.fillStyle='#ffe4aa';g.fillRect(x-2,y-2,4,4)
  if(z>.94&&Math.hypot(x-X(a.x),y-Y(a.y))>85&&Math.hypot(x-X(b.x),y-Y(b.y))>85)mapText(g,x,y+18,c.name,12)
 }
 let pts=steps.map(([x,y])=>[425+(x-cx)*z,Y(y)])
 g.beginPath();for(let p of pts)g.lineTo(...p)
 g.strokeStyle='#362725';g.lineWidth=6;g.stroke();g.setLineDash([8,5]);g.strokeStyle='#ffe18c';g.lineWidth=3;g.stroke();g.setLineDash([])
 for(let c of [a,b]){
  let x=X(c.x),y=Y(c.y),i=owners[c.id]
  g.drawImage(stronghold(2,i),x-32,y-56,64,68)
  mapText(g,x,y+26,c.name,17);mapText(g,x,y+44,countryName(i),14)
 }
 return {cv,pts}
}
function paint10(){
 let r=selected10,now=r.status?r.end:S.time,t=r.at+phase10*(now-r.at),f=clamp((t-r.at)/Math.max(1,r.arrive-r.at),0,1),after=phase10===1&&!!r.status
 let key=after?'end':'start'
 cache10??={};let {cv,pts}=cache10[key]??=map10(r,after),g=$('field10').getContext('2d')
 g.drawImage(cv,0,0)
 let j=Math.min(pts.length-2,Math.floor(f*(pts.length-1))),k=f*(pts.length-1)-j
 let [x,y]=pts[j].map((u,i)=>u+(pts[j+1][i]-u)*k)
 if(after&&r.evac){g.fillStyle='#102739dd';g.fillRect(0,380,850,38);mapText(g,425,405,'避难地 · '+province(r.refuge).name+'　　迁出 '+r.evac+' 人　　'+(r.due?'等待返乡':'返乡 '+r.returned+' 人'),17)}
 if(!after){g.fillStyle='#ae3f2b';g.strokeStyle='#ffe6a8';g.lineWidth=3;g.beginPath();g.arc(x,y,9,0,tau);g.fill();g.stroke()}
 let stage=after?status10[r.status]:f===1?'围城':r.lane>=0?'渡海':'行军'
 g.fillStyle='#0c243be6';g.fillRect(0,0,850,35)
 mapText(g,105,24,'第 '+day(Math.floor(t))+' 天 · '+clockText(Math.floor(t)),15)
 mapText(g,727,24,(r.old?'接续旧档 · ':'')+'战役示意 · '+stage,15)
 $('stage10').textContent=stage;$('range10').value=round(phase10*1000)
}
function animate10(now){
 if(!playing10)return
 phase10=Math.min(1,phase10+(now-tick10)/6500);tick10=now
 paint10()
 if(phase10===1){playing10=false;$('play10').textContent='▶ 重演'}
}

function exit10(){
 playing10=false;cache10=null;$('war10').close();last=performance.now();dirty=true;save()
}
function click10(d){
 let r=selected10,w=S.continent
 if(d.ten==='close')return exit10()
 if(d.front10!=null)return theater10(0,+d.front10)
 if(d.report!=null)return theater10(+d.report,filter10)
 if(!r)return
 if(d.ten==='jump')$('report10').querySelector('.peace10').scrollIntoView({block:'center'})
 if(d.ten==='play'){
  if(phase10>=1)phase10=0
  playing10=!playing10;tick10=performance.now();$('play10').textContent=playing10?'Ⅱ 暂停':'▶ 重演'
 }
 if(d.ten==='book'){exit10();open12(r.to);return}
 if(d.ten==='visit'||d.ten==='watch'||d.ten==='family'){
  exit10();openPanel('')
  if(d.ten==='watch')worldAction({field:r.to},{})
  else if(d.ten==='family'){if(!w.ages.trees.includes(r.to))w.ages.trees.push(r.to);worldAction({voice:r.to},{});save()}
  else visitCity(r.to)
 }
 if(d.rite10){
  let cost=+d.rite10===1?4:7
  if(r.rite||r.status||r.end-S.time<=120||S.divine.mana<cost||w.archive.cool>S.time)return
  r.rite=+d.rite10;r.pending=S.time+120;w.archive.cool=S.time+720
  S.divine.mana-=cost;S.divine.last=S.time;S.divine.good++
  note10(r,'收到'+(r.rite===1?'赈济':'调停')+'的神谕。');save();report10()
 }
 if(d.ten==='export'){
  let cv=layer(900,630+52*r.events.length),g=cv.getContext('2d')
  g.fillStyle='#102739';g.fillRect(0,0,900,cv.height)
  mapText(g,450,53,S.title+' · '+province(r.to).name+'之战',27)
  mapText(g,450,88,countryName(r.a)+' → '+countryName(r.b)+'　'+r.why+'　'+status10[r.status],18)
  g.drawImage(map10(r,!!r.status).cv,25,108)
  mapText(g,450,564,r.banner+' · '+r.general+'　出征 '+r.army+' 人　避难 '+r.evac+' 人　返乡 '+r.returned+' 人',18)
  g.fillStyle='#cfdedc';g.textAlign='left';g.font='17px Microsoft YaHei'
  r.events.forEach(([time,msg],j)=>g.fillText('第 '+day(time)+' 天　'+clockText(time)+'　'+msg,33,612+j*52,832))
  let a=document.createElement('a');a.href=cv.toDataURL();a.download=province(r.to).name+'之战-'+r.id+'.png';a.click()
 }
}

