// Each city has one named resident in addition to the population model.
// No extra draws from the valley RNG: adding a port does not reroll the family tree.
const guildJobs=['粮商','抄书人','木匠','医师','守灯人','铁匠','织工','信使']
const guildTemper=['热心','谨慎','好奇','倔强','多疑','虔诚']
const whispers=['把粮分给挨饿的人','给旧敌写一封和信','为风暴加固城墙']
const shrineWords=['丰年','停战的钟声','夜空中的凶星','护航的星光','海上的风暴','复国的火种']
const whisperActions=['捐出家里的余粮，邻居也跟着送来了面粉。','给对面的王廷写去和信，边境的戒备松动了。','召集工匠修补了城墙，还补齐了守军的物资。']
function citizenName(id,gen=0){
 let family='林苏周江顾叶陈卢夏白许田沈齐陆何丁章柳温孟岳季姜黎唐秦楚萧罗谢宁',middle='清听星怀秋远望晓云知小映',last='川梅帆乔澜岚音舟霁歌珂野'
 let v=(S.continent.seed%4608+id*311+gen*149)%4608
 return family[v%32]+middle[Math.floor(v/32)%12]+last[Math.floor(v/384)%12]
}
function awakenWitnesses(w){
 w.appeals??=[];w.whispers??=[];w.whisperCool??=0;w.echoes??=[]
 for(let c of w.cities){
  if(c.soul)continue
  let rng=(salt,n)=>Math.floor((scramble(c.id,salt,w.seed)+1)*.5*n)
  let route=geo.ports.get(c.id)?.routes[0],lane=activeRoute(route),pal=lane?(lane.a===c.id?lane.b:lane.a):
    geo.neighbors[c.id][0]??geo.areas[c.region].find(other=>other.id!==c.id).id
  c.soul={job:lane?4:rng(1,8),trait:rng(2,6),friend:pal,bond:25+rng(3,48),faith:27+rng(4,54),gen:0,since:day()-rng(9,28),mem:[]}
 }
 if(w.appeals.length===0)petitionFrom(w,w.lanes.length?province(w.lanes[0].a):w.cities[0])
}
function witnessMemory(c,k,a=-1,b=-1){
 let p=c.soul
 if(!p)return
 p.mem.unshift([S.time,k,a,b])
 if(p.mem.length>4)p.mem.pop()
 if(k===6)p.faith=clamp(p.faith+([2,4].includes(a)?-13:12),0,100)
}
function describeMemory(c,item){
 let [time,k,a,b]=item
 if(k===0)return '仓库里只剩下几袋谷子，我们把麦粥分给了街坊。'
 if(k===1)return '听说'+province(a).name+'有了战事，我为城门加固了木栓。'
 if(k===2)return '收到一封来自'+province(a).name+'的信，随信还捎来了'+locArea(province(a)).goods+'。'
 if(k===3)return '我和邻居在门前摆了长桌，聊了整晚故乡的事。'
 if(k===4)return '从前辈手里接过这本旧册子。以后由我来写这座城的故事。'
 if(k===5)return '我看着'+countryName(b)+'的旗帜落下，换成了'+countryName(a)+'的旗帜。'
 if(k===6)return '我见证了'+shrineWords[a]+'。'+([2,4].includes(a)?'有人开始害怕夜里的天空。':'街坊把这一日写进了歌谣。')
 if(k===7)return '昨夜听见一个声音说：“'+whispers[a]+'。”'
 if(k===8)return b===1?'我'+whisperActions[a]:b===2?'我把这个梦写信告诉了远方的朋友。':b===3?'我把神意看作警告，劝大家把门锁好。':'也许只是个梦。我决定再等等。'
 if(k===9)return '从'+province(a).name+'寄来的信里，有人也梦见了“'+whispers[b]+'”。'
 if(k===10)return '从码头回来时，我听见船长讲起'+province(a).name+'的风景。'
 return '还没有写下故事。'
}
function petitionFrom(w,c){
 let port=geo.ports.get(c.id),storm=port?.routes.find(k=>activeRoute(k).storm>S.time)
 let reason=storm!=null?3:c.supply<44?0:w.edges.some(e=>e.war?.to===c.id)?1:c.walls<3?2:4
 let msg=['仓房快空了，给我们一个熬过寒冬的办法吧。','城外的军旗越来越近了，还有人肯议和吗？','城门年久失修，下一次围城时能守住吗？','海上起了风暴，愿船长和水手都能回来。','我想知道，隔着山海，您还听得见我吗？'][reason]
 w.appeals.unshift({id:c.id,time:S.time,name:by12(c,c.soul.gen),msg,reason,lane:storm??-1})
 if(w.appeals.length>5)w.appeals.pop()
}
function witnessDay(w){
 let danger=new Set(w.edges.flatMap(e=>e.war?[e.war.to]:[])),candidates=[]
 for(let c of w.cities){
  let s=c.soul,p=province(s.friend),war=danger.has(c.id)
  let v=(scramble(day(),c.id,w.seed+944)+1)/2
  if(S.time>=handover12(c)){
   if(w.clans)bequeath12(c)
   s.since=day();s.gen++;s.trait=(s.trait+1+c.id%5)%6;s.mem=[];witnessMemory(c,4)
  }
  if(war||c.supply<30)candidates.push(c)
  if((day()+c.id)%3)continue
  if(c.supply<44){
   c.supply=Math.min(100,c.supply+(s.trait===0?7:3))
   witnessMemory(c,0)
  }else if(war){
   c.guard+=s.trait===1?36:15
   witnessMemory(c,1,c.id)
  }else if(v<.48){
   let enemies=c.owner!==p.owner&&pairOf(c.owner,p.owner)?.war
   s.bond=clamp(s.bond+(enemies?-12:s.trait===2?6:3),0,100)
   if(!enemies){
    if(p.supply<40&&c.supply>65&&s.bond>=55){c.supply-=3;p.supply+=3}
    witnessMemory(c,2,p.id)
   }
  }else if(v>.83){
   c.loyalty=Math.min(100,c.loyalty+1);witnessMemory(c,3)
  }
 }
 let hot=w.lanes.filter(r=>r.storm>S.time)
 if(hot.length)candidates.push(province(hot[0].a))
 if(!candidates.length)candidates=w.cities
 let c=candidates[(w.seed+day()*53)%candidates.length]
 petitionFrom(w,c)
 if(typeof power==='function'&&c.soul.faith>45&&day()%3===0)power(1)
}
function deliverWhispers(w){
 if(!w.whispers.length)return
 for(let q of w.whispers){
  if(q.at>S.time)continue
  let c=province(q.id),s=c.soul,p=province(s.friend),e=relationsFor(c.owner).filter(e=>e.border||e.ocean).sort((a,b)=>a.trust-b.trust)[0]
  let f=(scramble(c.id,q.at,w.seed+459)+1)/2
  let respond=[.86,.66,.55,.41,.26,.89][s.trait]+(s.faith-50)*.003
  let code=f<respond?1:f<respond+.18?2:s.trait===4||s.trait===1?3:0
  if(code===1){
   if(q.k===0){c.supply=Math.min(100,c.supply+24);c.loyalty=Math.min(100,c.loyalty+9)}
   if(q.k===1){
    if(e){e.trust=Math.min(98,e.trust+24);if(e.war&&e.trust>-33)settleWar(e,true)}
    else c.loyalty=Math.min(100,c.loyalty+10)
   }
   if(q.k===2){c.walls=Math.min(8,c.walls+1);c.guard+=140}
   s.faith=Math.min(100,s.faith+8)
  }else if(code===2){
   witnessMemory(p,9,c.id,q.k);s.bond=Math.min(100,s.bond+15);p.soul.faith=Math.min(100,p.soul.faith+9)
  }else if(code===3)c.loyalty=Math.max(0,c.loyalty-5)
  if(w.clans){
   if(q.gen!=null&&q.gen!==s.gen)trace12(c,21,'长辈留下了一场未听完的梦。')
   trace12(c,10,q.k,code);firstDream12(c,q.k,code)
   if(code===2)trace12(p,11,c.id,s.gen,q.k)
  }
  witnessMemory(c,7,q.k);witnessMemory(c,8,q.k,code)
  let name=by12(c,s.gen),answer=code===1?whisperActions[q.k]:code===2?'把听见的话传到了'+p.name+'。':code===3?'把神意当成了凶兆。':'没有把这个梦当真。'
  let title=c.name+'的'+name+answer
  worldLine('神谕',title,c.id)
  if(typeof identity==='function'){S.divine.good++;S.divine.last=S.time;identity()}
 }
 w.whispers=w.whispers.filter(q=>q.at>S.time)
}

const witnessName=c=>by12(c,c.soul.gen)
function witnessFace(c){
 let i=(c.id+c.soul.gen)%8,a=(c.owner+c.soul.job)%8
 let k='guest'+i+'-'+a
 let years=day()-c.soul.since
 return '<span class="face8 '+(years>42?'old8':years<9?'young8':'')+'">'+(pics[k]??=icon(i,46,a))+'</span>'
}
function witnessCard(c){
 let s=c.soul
 return `<button class="row visitor" data-voice="${c.id}">${witnessFace(c)}<span>${witnessName(c)} · ${guildJobs[s.job]}<small>${c.name} · ${guildTemper[s.trait]} · 记忆与托梦</small></span><b>›</b></button>`
}
function voicePanel(w,c){
 let s=c.soul,p=province(s.friend),v=w.whispers.find(q=>q.id===c.id)
 return backs('city',c.id,c.name+' · 城市档案')+
 `<div class="bio">${witnessFace(c)}<div><strong>${witnessName(c)}</strong>　${guildTemper[s.trait]} · ${guildJobs[s.job]}<small>${countryName(c.owner)} · ${c.name} · 第 ${s.gen+1} 代</small></div></div>
 <p>“${c.supply<40?'粮铺又排起了长队。':w.edges.some(e=>e.war?.to===c.id)?'我能听见号角声。':s.faith<33?'我更愿意相信自己的眼睛。':s.faith>70?'我给神龛放了一束鲜花。':['希望街坊每天都有饭吃。','该趁天晴修好城墙了。','我想知道海的另一头有什么。','日子还得自己过。','天上的异象可靠吗？','愿神今夜听见我。'][s.trait]}”</p>
 ${stat('信仰',s.faith)}
 ${householdPanel(c)}<h3>与${p.name}的笔友 · 情谊 ${s.bond}</h3>${witnessCard(p)}
 <h3>托梦 · 剩余 ${S.divine.mana} 神力</h3>
 <p>消耗 4 神力，约六小时后听到回音。性格和信仰会影响他们怎样解读这场梦。</p>
 ${w.whisperCool>S.time?'<div class="notice">'+(v?'梦境已送达，等待回应。':'下次托梦还需 '+durationLeft(w.whisperCool))+'</div>':''}
 ${whispers.map((t,k)=>`<button class="action" data-whispercity="${k}" ${S.divine.mana<4||w.whisperCool>S.time?'disabled':''}>${t}　✦ 4</button>`).join('')}
 <h3>亲历与回忆</h3>${s.mem.map(m=>`<p><small>第 ${day(m[0])} 天　${clockText(m[0])}</small><br>${describeMemory(c,m)}</p>`).join('')||'<p>来到这座城，想把听到的故事写下来。</p>'}
 <div class="split">${cta('enter',c.id,'到街上看看',true)}${cta('locate',c.id,'在地图定位')}</div>`
}
function appealsPanel(w){
 return `<h3>七洲的祈祷</h3>`+w.appeals.slice(0,3).map(q=>`<div class="story"><small>${province(q.id).name} · ${q.name} · 第 ${day(q.time)} 天</small><br>“${q.msg}”<button class="inlineLink" data-voice="${q.id}">倾听 ›</button>${q.lane>=0?'<button class="inlineLink" data-lane="'+q.lane+'">看看航道 ›</button>':''}</div>`).join('')
}
function drawWitness(c){
 let x=550+sin(anim*.1)*86,y=420
 companions12(c,x,y)
 person(x,y,(c.id+c.soul.gen)%8,Math.floor(anim*4)%3,cos(anim*.1)>0?1:-1,false,(c.owner+c.soul.job)%8)
 return [x,y]
}
function witnessPosition(){
 return [round((550+sin(anim*.1)*86-ux)*urbanMag),round((420-uy)*urbanMag)]
}
function showWitness(c){
 let [x,y]=witnessPosition(),ctx=screenCtx
 let [lx,ly]=streetLight12()
 houseLantern12(ctx,lx,ly,S.continent.clans.inbox.some(r=>r.id===c.id&&!r.read))
 let label=witnessName(c)+' ✦',w=79
 ctx.fillStyle='#182f3df0';ctx.strokeStyle='#ffdb88';ctx.lineWidth=1.6
 y-=round(urbanMag*24+11)
 ctx.beginPath();ctx.roundRect(x-w/2,y-14,w,23,7);ctx.fill();ctx.stroke()
 mapText(ctx,x,y+2,label,13,'#ffe9ae','#122633',1)
}

