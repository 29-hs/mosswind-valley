// The family is anchored to the city. Each generation owns an immutable page.
// Events store the contemporary owner and identity, so a later conquest cannot rewrite a memory.
const ambitions12=['科学家','诗人','将领','探险家','改革者']
const keeps12=[
 ['麦穗银匙','缺粮时开启家仓，或在丰年留种。','粮'],
 ['星纹罗盘','孩子外出学艺时指路，或资助下一代研究。','学'],
 ['守夜铜灯','围城时保护街坊，或协助灾后的重建。','守']
]
const short12=['旧页','接棒','成家','降生','心愿','易主','迁都','避难','归乡','天灾','托梦','来信','赐物','传承','信物','求学','归来','故交','神迹','远行','见闻','家事','学徒','旧识','显迹','喜讯','家训','传说','国政']
const interest12=[1,2,3,4,6,7,8,9,10,12,13,14,15,16,18,19,20,24,25,26,27,28]
function setup12(w){
 if(w.clans)return
 w.clans={since:S.time,cool:0,post:[],inbox:[],serial:0,last:-1}
 for(let c of w.cities){
  let s=c.soul
  // Preserve every name already seen, including a living child in a legacy save.
  s.family={log:[],past:[],surnameFrom:s.gen+(s.child?1:0)}
  // Preserve only attested events from an earlier save, including the original timestamp.
  let entries=[]
  for(let [d,n,m] of s.diary||[])if(n===witnessName(c))entries.push([Math.max(0,(d-1)*1440),0,m])
  for(let m of s.mem){if(m[1]!==4)entries.push([m[0],0,describeMemory(c,m)])}
  for(let [time,line] of s.notes||[])if(day(time)>=s.since)entries.push([time,0,line])
  s.family.log=entries.sort((a,b)=>a[0]-b[0]).slice(-7)
 }
}
function tracked12(c){return S.continent.ages.trees.includes(c.id)}
function photo12(c,end=0){
 let s=c.soul,f=s.family
 return {gen:s.gen,since:s.since,end,job:s.job,trait:s.trait,goal:s.goal,owner:c.owner,wealth:s.wealth,
  spouse:s.spouse||'',child:s.child||'',parent:s.parent||'',fame:s.fame||'',faith:s.faith,log:f.log,token:f.token?.k??-1,
  birth:f.birth??null,lesson:f.learned??-1}
}
function by12(c,n){
 let first=c.soul.family?.surnameFrom,name=citizenName(c.id,n)
 return first!=null&&n>first?citizenName(c.id,first)[0]+name.slice(1):name
}
function label12(k,line){
 if(k===20||k===21){
  for(let [keyword,kind] of [['归途受阻','滞留'],['回家的路','启程'],['经商','经商'],['统帅','晋升'],['守军','守城'],['治病','求医'],['传单','抗议'],['石屋','置业'],['投奔','避难'],['停炉','联名'],['冷战','争执'],['冠冕','梦兆'],['新铺','谋生']]){
   if(line.includes(keyword))return kind
  }
 }
 return short12[k]
}
function episode12(c,k,line){
 let h=c.soul.family.log,label=label12(k,line)
 if(h.some(m=>m[1]===k&&label12(k,m[2])===label))return
 trace12(c,k,line)
}
function handover12(c){
 let s=c.soul
 return (s.since+58+(c.id*11+s.gen*9)%32-1)*1440+480
}
function text12(c,v){
 let [at,k,a,b,d,e]=v
 switch(k){
  case 0:return a
  case 1:return '从'+a+'手里接过家业和 '+b+' 金。'+(d>=0?'我把在外学的手艺带回了家，做起了'+guildJobs[d]+'。':'')
  case 2:return '我与'+a+'成了家。'+['席上摆了六桌，最后一桌请来街坊。','那年家里没多少钱，喜字是自己写的。','我们在城门关闭前办完了婚礼。'][b]
  case 3:return '孩子出生了。我们给孩子取名叫'+a+'。'
  case 4:return '从'+guildJobs[a]+'做起，终于成了'+ambitions12[b]+'。'+['把手稿交给了学会。','新诗唱遍了街巷。','有人来应征入伍。','把商路标在地图上。','王廷采纳了我的提议。'][b]
  case 5:return '城楼上，'+countryName(a)+'的旗帜落下，换成了'+countryName(b)+'的旗帜。'
  case 6:return a===1?'王廷迁来'+c.name+'，集市里多了许多陌生口音。':'王廷迁往'+province(b).name+'。我还留在'+c.name+'。'
  case 7:return '战火烧到了'+c.name+'。'+b+' 位街坊逃往'+province(a).name+'。'
  case 8:return (b?b+' 人从'+province(a).name+'回到了这里。':'')+(d?d+' 人在'+province(a).name+'安了新家。':'')
  case 9:return a+'袭来，'+b+' 人离开家园，前往'+province(d).name+'。'
  case 10:return '梦里有人说「'+whispers[a]+'」。'+describeMemory(c,[at,8,a,b])
  case 11:return '笔友'+by12(province(a),b)+'从'+province(a).name+'捎来口信，说有人梦见了「'+whispers[d]+'」。'
  case 12:return (hour(at)<5||hour(at)>=19?'夜里，':hour(at)<11?'清早，':hour(at)<17?'午后，':'傍晚，')+'门前多了'+keeps12[a][0]+'。'+['我把它交给家人保管。','我把它藏在木箱里，想先看看会发生什么。','长辈没能等到它，我替长辈收下了。'][b]
  case 13:return '长辈'+a+'留下了'+keeps12[b][0]+'，算上我，它已经传了 '+d+' 代。'
  case 14:return ['我拿出银匙开仓分粮，送给街坊 '+b+' 份补给。','用银匙分好种子，收成里有 '+b+' 袋粮送进了国库。','我把罗盘借给学徒，带回来的笔记让研究多了 '+b+' 点进展。','城门外响起号角。我们提灯带路，召集了 '+b+' 名守军。','我提着铜灯挨户敲门，街坊一起把重建工期缩短了 '+b+' 天。','我把灯挂在城门，带着人巡夜。城防得到加固。','我把银匙借给街坊。'+province(d)?.name+'的仓库收到 '+b+' 份补给。'][a]
  case 15:return a+'背上行囊，到'+province(b).name+'向'+by12(province(b),d)+'学做'+guildJobs[e]+'。'
  case 16:return a+'从'+province(b).name+'回来，学会了'+guildJobs[d]+'的手艺。'+(e?'罗盘帮了大忙。':'')
  case 17:return '给'+province(a).name+'的'+by12(province(a),b)+'写了一封信。'+d
  case 18:return '我在'+c.name+'见到'+beasts[a]+'。城里人开始供奉'+relics[a]+'。'
  case 19:return '我送别了 '+a+' 名移民。他们启程前往'+b+'。'
  case 20:case 21:return /[。！？]$/.test(a)?a:a+'。'
  case 22:return '从'+province(a).name+'来的'+b+'登门学艺。我教了这孩子几招'+guildJobs[d]+'的手艺。'
  case 23:return '来自'+province(a).name+'的笔友'+by12(province(a),b)+'寄来回信。'+d
  case 24:return '这一天，'+a+'。'
  case 25:case 27:case 28:return a
  case 26:return '翻到'+a+'写下的梦。'+d
  default:return ''
 }
}
function letter12(c,v){
 let f=S.continent.clans
 if(!f||!tracked12(c))return
 let s=c.soul
 f.inbox.unshift({no:++f.serial,id:c.id,gen:s.gen,time:v[0],kind:v[1],line:text12(c,v),read:false})
 f.inbox.length=Math.min(60,f.inbox.length)
}
function trace12(c,k,...args){
 let f=c.soul?.family
 if(!f)return
 let v=[S.time,k,...args],h=f.log
 h.push(v)
 let keep=tracked12(c)||f.token||f.pending
 if(h.length>(keep?36:12)){
  let i=h.findIndex(m=>[0,5,7,8,11,17,20,21,22,23].includes(m[1]))
  h.splice(i<0?0:i,1)
 }
 if(interest12.includes(k)||k===21&&(args[0].includes('石屋')||args[0].includes('归途受阻')))letter12(c,v)
}
function bequeath12(c){
 let s=c.soul,f=s.family
 if(!f)return
 let page=photo12(c,S.time)
 let keep=tracked12(c)||f.token||f.pending
 if(!keep){
  // For unmarked households retain the most meaningful episodes in a compact form.
  let important=page.log.filter(m=>[2,3,4,10,12,14,15,16,18].includes(m[1]))
  page.log=important.concat(page.log.filter(m=>!important.includes(m)).slice(-2)).sort((a,b)=>a[0]-b[0]).slice(-8)
 }
 f.past.unshift(page);f.past.length=Math.min(keep?12:3,f.past.length)
 f.log=[];f.birth=f.childAt??null;f.learned=f.school?.back?f.school.job:-1
 if(f.learned>=0)s.job=f.learned
 delete f.childAt;delete f.school
}
function succession12(c){
 let s=c.soul,f=s.family
 if(!f)return
 trace12(c,1,s.parent,s.wealth,f.learned)
 inheritDream12(c)
 if(f.token){f.token.ready=Math.max(f.token.ready,day()+1);trace12(c,13,s.parent,f.token.k,s.gen-f.token.first+1)}
}
function event12(c,k,...args){
 if(c.soul?.family)trace12(c,k,...args)
}
function wake12(c,p,age,dayNow){
 let s=c.soul,f=s.family,t=f.token
 if(!t||t.used===s.gen||dayNow<t.ready)return
 let n=nation(c.owner),value=0,code=-1
 let thoughtful=s.trait===1||s.trait===4
 let waits=dayNow-t.ready
 if(t.k===0){
  if(c.supply<65){code=0;value=Math.min(25,100-c.supply);c.supply+=value;c.loyalty=Math.min(100,c.loyalty+5)}
  else if(!thoughtful&&p.supply<55){code=6;value=18;p.supply+=value;s.bond=Math.min(100,s.bond+12)}
  else if(waits>=3){code=1;value=thoughtful?140:100;n.grain+=value}
 }else if(t.k===1){
  if(f.school?.back||waits>=7){code=2;value=f.school?.back?16:10;n.insight+=value;s.merit+=2}
 }else{
  if(S.continent.edges.some(e=>e.war?.to===c.id)){value=75;c.guard+=value;code=3}
  else if(c.ruin>0){value=Math.min(2,c.ruin);c.ruin-=value;code=4}
  else if(waits>=8&&c.walls<8){value=1;code=5;c.walls++}
 }
 if(code===-1)return
 t.uses++;t.used=s.gen;t.ready=dayNow+5
 trace12(c,14,code,value,p.id)
 s.faith=Math.min(100,s.faith+5)
}
function familyDay12(w){
 let today=day()
 for(let c of w.cities){
  let s=c.soul,f=s.family,p=province(s.friend),age=today-s.since
  if(f.token)wake12(c,p,age,today)
  if(!s.child||age<23)continue
  if(!f.school&&age<=47){
   // Apprentices always travel to the real correspondent. A war closes the route.
   if(s.bond<44||c.ruin||p.ruin||s.wealth<12||c.owner!==p.owner&&pairOf(c.owner,p.owner)?.war)continue
   if((today+c.id)%4&&!f.token)continue
   let route=routeBetween12(c,p)
   if(route&&seaBlocked(route))continue
   let job=p.soul.job,distance=Math.hypot(worldDx(c.x-p.x),c.y-p.y),compass=f.token?.k===1
   let duration=clamp(Math.ceil(distance/350)+2,3,8)
   f.school={city:p.id,job,gen:p.soul.gen,back:0,compass,until:today+(compass?2:duration)}
   s.wealth-=8;p.soul.wealth+=8
   trace12(c,15,s.child,p.id,p.soul.gen,job)
   trace12(p,22,c.id,s.child,job)
  }else if(f.school&&!f.school.back&&today>=f.school.until){
   let h=f.school
   let route=routeBetween12(c,p)
   if((p.ruin||c.ruin||route&&seaBlocked(route)||c.owner!==p.owner&&pairOf(c.owner,p.owner)?.war)&&today-h.until<4){
    if(!h.delayed){h.delayed=true;trace12(c,21,s.child+'捎信说归途受阻，还要在'+p.name+'多住几天。')}
    continue
   }
   if(h.delayed)trace12(c,21,s.child+'托人找到了回家的路。')
   h.back=today;s.bond=Math.min(100,s.bond+9)
   s.wealth+=h.compass?16:10
   trace12(c,16,s.child,h.city,h.job,h.compass?1:0)
  }
 }
}
function post12(w){
 if(!w.clans?.post.length)return
 for(let q of w.clans.post){
  if(q.at>S.time)continue
  let c=province(q.id),s=c.soul,f=s.family
  let code=s.gen!==q.gen?2:[1,4].includes(s.trait)?1:0
  f.token={k:q.k,first:s.gen,uses:0,used:-1,ready:day()+(code===1?3:0)}
  delete f.pending
  trace12(c,12,q.k,code)
  s.faith=Math.min(100,s.faith+(code===1?3:12))
  S.divine.good++;S.divine.last=S.time;identity()
  let line=witnessName(c)+'在'+c.name+'收到了'+keeps12[q.k][0]+'。'
  record(line,'信物');worldLine('信物',line,c.id)
 }
 w.clans.post=w.clans.post.filter(q=>q.at>S.time)
}
function favor12(c,k){
 let w=S.continent,f=c.soul.family,a=w.clans,d=S.divine
 if(f.token||f.pending||d.mana<6||a.cool>S.time||!keeps12[k])return
 d.mana-=6;a.cool=S.time+2880
 if(!tracked12(c))w.ages.trees.push(c.id)
 f.pending={k,at:S.time+720}
 a.post.push({id:c.id,gen:c.soul.gen,...f.pending})
}

function check12(w,fail,valid,city,state){
 let a=w.clans
 if(!a)return
 if(!w.ages||!Array.isArray(w.ages.trees)||!w.ages.trees.every(city)||!Number.isFinite(a.since+a.cool+a.serial)||!Array.isArray(a.post)||!Array.isArray(a.inbox)||a.inbox.length>60||a.post.length>640)fail()
 for(let q of a.post)if(!city(q.id)||!valid(q.k,3)||!Number.isFinite(q.at+q.gen))fail()
 for(let r of a.inbox)if(!city(r.id)||!valid(r.kind,short12.length)||typeof r.line!=='string'||!Number.isFinite(r.gen+r.time))fail()
 function entries(arr){
  if(!Array.isArray(arr)||arr.length>36)fail()
  for(let m of arr){
   if(!Array.isArray(m)||!Number.isFinite(m[0])||!valid(m[1],short12.length)||m.length>8||m.some(k=>!['number','string'].includes(typeof k)))fail()
   let [,k,u,v,d]=m
   if(k===5&&(!state(u)||!state(v))||[7,8,11,17,22,23].includes(k)&&!city(u)||[15,16].includes(k)&&!city(v)||k===6&&u!==1&&!city(v)||k===9&&!city(d)||k===12&&!valid(u,3)||k===13&&!valid(v,3)||k===14&&u===6&&!city(d))fail()
  }
 }
 for(let c of w.cities){
  let s=c.soul,f=s?.family
  if(!f||!city(s.friend)||!Number.isFinite(s.gen+s.since+s.wealth)||!Array.isArray(f.past)||f.past.length>12)fail()
  if(f.surnameFrom!=null&&(!Number.isInteger(f.surnameFrom)||f.surnameFrom<0||f.surnameFrom>s.gen+1))fail()
  entries(f.log)
  validateTales12(f,s,valid,state,fail)
  if(f.token&&(!valid(f.token.k,3)||!Number.isFinite(f.token.first+f.token.uses+f.token.ready))||f.pending&&!a.post.some(q=>q.id===c.id&&q.k===f.pending.k&&q.at===f.pending.at)||f.school&&!city(f.school.city))fail()
  for(let p of f.past){
   if(!state(p.owner)||!Number.isFinite(p.gen+p.end+p.since+p.wealth)||!valid(p.trait,6)||!valid(p.job,8)||p.token!==-1&&!valid(p.token,3))fail()
   entries(p.log)
  }
 }
}
function highlights12(w,from){
 let letters=w.clans.inbox.filter(r=>r.time>from)
 let first=letters.filter((r,i)=>letters.findIndex(v=>v.id===r.id)===i).slice(0,3)
 return first.length?'<h3>这段日子里的家书</h3>'+first.map(r=>cta('album12',r.id,province(r.id).name+' · '+by12(province(r.id),r.gen)+'　'+r.line)).join(''):''
}

