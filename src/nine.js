const aims9=['重建粮仓','争夺港口','收复故土','扩张边界','缔结商盟','守住山河']
const rank9=['近卫','远征','海防'],race9=['人类','树灵','智械','翼族']
function init9(w){
 if(!w.nine)w.nine={gods:!!S.rivals9,cycles:0,log:[],stars:[],signs:Array(7).fill(0)}
 for(let n of w.states)if(!n.legions){
  n.plan={aim:5,to:-1,until:0};council9(w,n,true)
  n.legions=rank9.map((name,j)=>({name:dynasties[n.id][6]+name+'军',captain:j?citizenName(n.birthright,80+j):n.commander.name,morale:70,wins:0,loss:0,rest:0}))
 }
 for(let e of w.edges)if(e.war&&e.war.unit==null)assign9(e.war)
}
function story9(w,type,msg,c){
 w.nine.log.unshift({d:day(),type,msg,id:c.id});w.nine.log.length=Math.min(70,w.nine.log.length)
 news7(type,msg,c)
}
function assign9(q){
 let n=nation(q.attacker),busy=relationsFor(n.id).map(e=>e.war).filter(x=>x?.attacker===n.id&&x!==q).map(x=>x.unit)
 let list=[0,1,2].filter(j=>!busy.includes(j))
 let score=j=>n.legions[j].morale+(j===2&&q.lane>=0?24:0)-(n.legions[j].rest>S.time?35:0)
 q.unit=list.sort((a,b)=>score(b)-score(a))[0]??0
 let unit=n.legions[q.unit]
 q.general=unit.captain;q.reason=n.plan.to===q.defender?aims9[n.plan.aim]:q.holy?'教派冲突':q.lane>=0?'控制航道':'边境争端'
 q.banner=unit.name;q.spirit=unit.morale
}
function resolve9(q,won){
 let n=nation(q.attacker),u=n.legions[q.unit],b=province(q.to),d=nation(q.defender)
 u[won?'wins':'loss']++;u.morale=clamp(u.morale+(won?9:-18),12,100);u.rest=S.time+2880
 if(won){
  let tax=Math.min(870,Math.floor(d.gold*.04));q.tax=tax;d.gold-=tax;n.gold+=tax
  u.last='攻下'+b.name+'，收取赔款 '+tax+' 金'
 }else{
  u.last='在'+b.name+'败退'
  if(u.captain===q.general&&u.morale<34&&n.stability<55){
   d.reserve+=round(q.count*.18);u.last+='，'+u.captain+'带领亲卫投敌'
   story9(S.continent,'哗变',u.name+u.last,b);u.captain=citizenName(b.id,day()+u.loss);u.morale=50;if(q.unit===0)n.commander={name:u.captain,wins:0,service:day()}
  }
 }
 u.last='第 '+day()+' 天 · '+u.last
}
function council9(w,n,initial=false){
 let p=n.plan
 if(!initial)for(let u of n.legions)if(u.rest<=S.time&&u.morale<74)u.morale++
 if(n.capital<0||n.id<3||here13(n))return
 let links=relationsFor(n.id).filter(e=>(e.border||e.ocean)&&nation(warSide(e,n.id)).capital>=0)
 let target=links.find(e=>warSide(e,n.id)===p.to)
 if(p.until<=day()||!target){
  let lost=links.find(e=>w.cities.some(c=>c.home===n.id&&c.owner===warSide(e,n.id)))
  let aim=n.grain<1500?0:n.stability<40||n.nature===5?5:lost?2:n.nature===1&&links.some(e=>e.ocean)?1:n.nature===3||n.gold<2200?4:3
  let aggressive=aim>0&&aim<4
  let score=e=>aggressive?-(e.pact?200:0)-e.trust-nation(warSide(e,n.id)).reserve/150+(aim===1&&e.ocean?100:0):e.trust
  target=aim===2?lost:links.sort((a,b)=>score(b)-score(a))[0]
  n.plan=p={aim,to:target?warSide(target,n.id):-1,until:day()+8+n.id%9}
  if(!initial&&w.watch.includes(n.id))story9(w,'国策',countryName(n.id)+'决定'+aims9[aim]+'。',seat(n.id))
 }
 if(!target||initial)return
 let o=nation(p.to)
 n.focus=[0,1,2,2,1,3][p.aim]
 if([1,2,3].includes(p.aim)&&!target.pact){
  target.trust=Math.max(-95,target.trust-6)
  if(day()%7===n.id%7&&n.gold>600&&!target.war){
   n.gold-=200
   if(n.reserve>o.reserve){o.grain=Math.max(0,o.grain-420);target.embargo=S.time+4320;p.dispatch='密使破坏了'+countryName(o.id)+'的粮运，封锁商路三天'}
   else{target.trust-=10;p.dispatch='密使在'+countryName(o.id)+'被发现，两国交恶'}
  }
 }else if(!target.war){
  target.trust=Math.min(95,target.trust+4)
  if(p.aim===0&&o.grain>2500&&n.gold>=140){n.gold-=140;o.gold+=140;o.grain-=300;n.grain+=300}
 }
}
function rival9(w){
 let a=w.nine,k=wr(7),sample=Array.from({length:10},()=>wp(w.cities))
 let priority=c=>[100-c.supply,c.walls,c.guard,geo.ports.has(c.id)?1:0,100-c.loyalty,c.ruin||0,19-nation(c.owner).culture][k]
 let c=sample.sort((x,y)=>priority(y)-priority(x))[0],n=nation(c.owner)
 if(n.rebel){story9(w,'拒神',c.name+'拒绝了'+beasts[k]+'的使者。',c);return}
 let old=n.sect
 if(k===0){c.urban+=120;c.supply=100}
 if(k===1){c.walls=Math.max(0,c.walls-1);c.ruin=3}
 if(k===2){n.flame=S.time+4320;n.reserve+=230}
 if(k===3)n.grain+=900
 if(k===4)for(let e of relationsFor(n.id))e.trust=Math.min(94,e.trust+9)
 if(k===5)c.guard+=160
 if(k===6)n.insight+=31
 a.signs[k]++;c.temple=k
 let change=n.zeal<60||a.signs[k]>a.signs[old]+3
 if(change)n.sect=k
 n.zeal=clamp(n.zeal+(old===k?8:-7),5,95)
 spreadCreed(c,k)
 story9(w,'诸神',beasts[k]+'在'+c.name+'施展「'+aspects[k]+'」。'+(old===k?'信众举办祭典。':change?countryName(n.id)+'由'+orders[old]+'改奉'+orders[k]+'。':'当地信众拒绝改宗。'),c)
}
function people9(w,c,fronts9){
 let s=c.soul,t=s.path9
 if(!t||t.gen!==s.gen)t=s.path9={gen:s.gen,health:95,trust:48,secret:Math.abs(c.id*17+s.gen*7)%5,rank:0}
 let q=fronts9.get(c.id),stress=q||c.ruin||c.supply<22
 t.health=clamp(t.health+(stress?-5:c.eco.smog>60?-1:2),8,100)
 t.trust=clamp(t.trust+(stress?-4:c.loyalty>60?2:-1),0,100)
 if(!w.ages.trees.includes(c.id)&&!c.capital&&c.chosen!==s.gen)return
 if(day()%6!==c.id%6)return
 let text
 if(t.health<38){let cost=Math.min(9,s.wealth);s.wealth-=cost;t.health+=cost;text='用 '+cost+' 金请医师治病'}
 else if(q&&t.trust>33){t.rank++;c.guard+=28;text='加入守军，抵御'+countryName(q.attacker)+'的进攻'}
 else if(t.rank>=2&&t.trust>68&&!t.promoted){t.promoted=true;nation(c.owner).legions[1].captain=witnessName(c);text='因守城有功，获任远征军统帅'}
 else if(t.trust<25){c.loyalty=Math.max(0,c.loyalty-4);text='在街头散发反对王廷的传单'}
 else if(s.bond>65){s.wealth+=5;text='与'+witnessName(province(s.friend))+'一道经商，赚了 5 金'}
 else return
 if(w.clans)episode12(c,20,text)
 s.diary??=[];s.diary.unshift([day(),witnessName(c),text]);s.diary.length=Math.min(18,s.diary.length)
}
function realmsDay9(w){
 if(!w.nine)return
 for(let n of w.states)council9(w,n)
 let fronts9=new Map(w.edges.filter(e=>e.war).map(e=>[e.war.to,e.war]))
 for(let c of w.cities)people9(w,c,fronts9)
 if(w.nine.gods&&day()%3===0)rival9(w)
 for(let p of w.nine.stars)advanceStar9(p,w)
 passage9(w.nine)
}
function strategy9(n){
 let p=n.plan
 return `<h3>国策 · ${n.id<3?strategic[n.focus]:aims9[p.aim]}</h3><p>${n.id<3?'由故乡议会决定国策':p.to<0?'王廷正在议事':'关注 '+countryName(p.to)+' · 第 '+p.until+' 天再议'}<br>${p.dispatch||''}</p>
 ${n.legions.map((u,i)=>{let q=relationsFor(n.id).find(e=>e.war?.attacker===n.id&&e.war.unit===i)?.war
 return `<div class="unit9"><b>⚑ ${u.name}</b>　${q?'出征 · '+q.reason:u.rest>S.time?'整编':'驻防'}<br>${u.captain}　士气 ${u.morale}　${u.wins} 胜 ${u.loss} 负<small>${u.last||''}</small>${q?cta('field',q.to,'跟随军团 → '+province(q.to).name):''}</div>`}).join('')}`
}
function bio9(c){
 let t=c.soul.path9
 return t?`<h3>个人境遇</h3><p>健康 ${t.health} · 对王廷的信任 ${t.trust} · 守城 ${t.rank} 次<br>秘密 · ${['想远渡重洋','藏有一张旧王朝地图','曾偷偷拜访异教神殿','盼望有朝一日成为将军','想和旧友一起离乡'][t.secret]}</p>`:''
}
function overview9(w){
 let a=w.nine
 return `<div class="stateHero" style="--hue:#ffd478"><strong>众生与帝国 · 17.0</strong><br>${territoryCount()} 国 · ${w.edges.filter(e=>e.war).length} 条战线 · ${a.stars.length} 颗远星</div>
 ${cta('cosmos',-1,'✧ 自由创世与星际探索',true)}
 ${a.stars.map((p,i)=>cta('cosmos',i,p.name+' · '+p.tribes.filter(t=>t.pop).length+' 个文明')).join('')}
 <div class="split">${cta('world','wars','军团战报')+cta('world','great','家族命运')}</div>
 <h3>列国谋略</h3>
 ${w.states.filter(n=>n.capital>=0&&n.id>=3).sort((x,y)=>Number(w.watch.includes(y.id))-Number(w.watch.includes(x.id))||y.reserve-x.reserve).slice(0,5).map(n=>cta('nation',n.id,countryName(n.id)+' · '+aims9[n.plan.aim])).join('')}
 <p>在王廷关注国家，优先查看国策和旗下军团。</p>
 <h3>诸神竞争</h3>${cta('rivals',1,a.gods?'其他神明正在显迹 · 点击关闭':'其他神明沉默中 · 点击开启')}
 <p>开启后每三天有一位神明降临，不消耗你的神力。各国可能改宗，也可能拒绝。</p>
 ${orders.map((v,i)=>`<div class="unit9"><b style="border-left:5px solid ${faith8[i]};padding-left:6px">${v}</b>　${w.states.filter(n=>n.capital>=0&&n.sect===i).length} 国 · 显迹 ${a.signs[i]} 次</div>`).join('')}
 <h3>命运纪事</h3>${a.log.slice(0,20).map(r=>cta('city',r.id,'第 '+r.d+' 天 · '+r.msg)).join('')||'<p>等待第一则纪事。</p>'}`
}

function roads9(ctx){
 if(mag<.53||epochIndex>=0||terrainMode)return
 ctx.save()
 for(let c of S.continent.cities){
  if(!mapPoint(c.x,c.y,260*mag))continue
  let x=mapX(c.x),y=mapY(c.y),n=nation(c.owner)
  for(let id of geo.neighbors[c.id]){
   if(id<c.id)continue
   let b=province(id)
   if(c.owner!==b.owner||!landPass(c,b))continue
   let rail=n.culture>=7
   if(!rail&&n.culture<2)continue
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(mapX(b.x),mapY(b.y))
   ctx.setLineDash([]);ctx.strokeStyle=rail?'#473b36aa':'#6939167a';ctx.lineWidth=rail?4:3;ctx.stroke()
   ctx.setLineDash(rail?[2,4]:[]);ctx.strokeStyle=rail?'#dfcbb4':'#e4c385';ctx.lineWidth=rail?3:1;ctx.stroke()
   if(rail&&mag>.95&&(id+c.id)%4===0){
    let p=(anim*.055+id*.37)%1
    ctx.fillStyle='#172534';ctx.fillRect(x+(mapX(b.x)-x)*p-5,y+(mapY(b.y)-y)*p-3,11,7)
   }
  }
  if(mag<1.05)continue
  if(c.ruin){
   ctx.fillStyle='#381b1e8e';ctx.beginPath();ctx.ellipse(x,y,37,22,0,0,tau);ctx.fill()
   for(let j=0;j<7;j++){ctx.fillStyle='#4635337d';ctx.fillRect(x+18+sin(j+anim)*5,y-23-(j*8+anim*7)%53,9,8)}
  }else if(c.product===0||c.product===1){
   for(let j=0;j<4;j++){
    ctx.fillStyle='#76553a';ctx.fillRect(x-42,y-2+j*4,23,4)
    ctx.fillStyle=phase()===2?'#ffe57e':'#abc35d';ctx.fillRect(x-41,y-1+j*4,21,2)
   }
  }else if(n.culture>=7){
   ctx.fillStyle='#392f38';ctx.fillRect(x+23,y-8,18,13);ctx.fillRect(x+34,y-20,5,15)
   ctx.fillStyle='#d2a86f';ctx.fillRect(x+25,y-6,11,4)
  }
 }
 ctx.restore()
}
function skies9(ctx){
 if(epochIndex>=0)return
 let rain=weather()==='rain',snow=weather()==='snow'||phase()===3
 ctx.save()
 if(mag<1.5&&lens8<2)for(let i=0;i<21;i++){
  let x=((i*811+anim*4)% (CW+500))-250,y=(i*i*329)%CH
  if(!mapPoint(x,y,320))continue
  let s=clamp(mag,.21,.55)
  for(let j=0;j<9;j++){
   ctx.fillStyle=rain?'#4a648634':'#ebfbff23'
   ctx.fillRect(mapX(x)+j*29*s,mapY(y)+sin(i+j*4)*39*s,87*s,54*s)
  }
 }
 if(mag>.8&&lens8<2&&(rain||snow)){
  ctx.fillStyle='#f8fbff96'
  for(let j=0;j<240;j++)ctx.fillRect((j*239+anim*6)%innerWidth,(j*317+anim*(snow?38:155))%innerHeight,2,snow?2:10)
  if(rain&&anim%13<.13){ctx.fillStyle='#fff9d555';ctx.fillRect(0,0,innerWidth,innerHeight)}
 }
 if(mag>=.445&&mag<=1.13&&!lens8&&focusEmpire<0){
  let coords=[]
  for(let n of S.continent.states){
   if(n.capital<0)continue
   let c=seat(n.id)
   if(!mapPoint(c.x,c.y,180))continue
   let land=landsOf(n.id).filter(t=>Math.hypot(t.x-c.x,t.y-c.y)<475)
   let a=land.reduce((u,t)=>u+t.x,0)/land.length,b=land.reduce((u,t)=>u+t.y,0)/land.length
   let x=mapX(a),y=mapY(b)
   if(Math.abs(y-mapY(c.y))<33)y=mapY(c.y)+27
   if(coords.some(([u,v])=>Math.abs(u-x)<96&&Math.abs(v-y)<25))continue
   coords.push([x,y])
   let size=clamp(round(11+Math.sqrt(land.length)*mag*3),14,26)
   mapText(ctx,x,y,countryName(n.id).split('').join(land.length>7?' ':''),size,'#fff6d9','#302c29',4)
   ctx.fillStyle='#493c2b';ctx.fillRect(mapX(c.x)+11,mapY(c.y)-42,2,25)
   ctx.fillStyle=dynasties[n.id][4];ctx.fillRect(mapX(c.x)+13,mapY(c.y)-42,18,12)
   ctx.fillStyle='#fff1be';ctx.fillRect(mapX(c.x)+20,mapY(c.y)-41,3,10)
  }
 }
 ctx.restore()
}
function passage9(a){
 if(a.stars.length<2)return
 for(let [i,p] of a.stars.entries()){
  if((day()+i)%10||p.winter||!p.tribes.some(t=>t.tech>=15&&t.pop>220))continue
  let t=p.tribes.filter(t=>t.tech>=15&&t.pop>220).sort((u,v)=>v.pop-u.pop)[0]
  let b=a.stars[(i+1+rng9(p,a.stars.length-1))%a.stars.length]
  if(b.winter)continue
  let other=b.tribes.filter(v=>v.pop>0).sort((u,v)=>v.pop-u.pop)[0]
  let msg=p.name+'的'+t.name
  if(!other){
   let loc=randomSite9(b)
   if(!found9(b,loc))continue
   let colony=b.tribes[cells9(b).own[loc]-1]
   Object.assign(colony,{name:t.name.slice(0,10)+'远征领',race:t.race,tech:7,pop:120,color:t.color});t.pop-=120;flush9(b);msg+='登陆'+b.name+'，建立远征领。'
  }else if(rng9(p,100)<Math.min(b.conflict,p.conflict)){
   let win=t.pop*(1+rng9(p,3))>other.pop*(1+rng9(b,3))
   let loser=win?other:t,victor=win?t:other
   loser.pop=Math.ceil(loser.pop*.86);victor.wins++
   msg+='和'+b.name+'的'+other.name+'在近地轨道交战，'+victor.name+'获胜。'
  }else{
   other.stock+=17;t.pop+=12;other.pop+=8;msg+='与'+b.name+'的'+other.name+'交换技术和物资。'
  }
  event9(p,msg);event9(b,msg)
 }
}

