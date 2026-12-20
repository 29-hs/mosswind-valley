// Political offices follow permanent soul ids. Town ids are stable across elections.
const housesOfState=['金穗','青松','绯樱'],banners=['#ae552b','#246a66','#a33d65']
const platforms=[
 ['开仓济民','丰收时留粮，缺粮时鼓励下田。'],
 ['兴学筑城','支持研究，优先建造公共建筑。'],
 ['互市通商','主动结交邻村，增加贸易收益。'],
 ['守卫边境','消耗木材加固哨所，边境争议中态度强硬。']
]
const messages=[
 ['白鸽衔枝','愿你们放下旧怨，坐下来谈一谈。',5],
 ['并蒂花开','两面旗帜下，也能有同一个家。',6],
 ['赤星临野','有人正在觊觎你们的土地。',7]
]
const fronts=[[0,1],[0,2],[1,2]]
let councilTab='map',townTab=0,pairTab=0
const government=t=>S.politics.councils[t]
const chieftain=t=>lookup(government(t).uid)
const neighbor=(a,b)=>S.politics.links.find(l=>l.a===a&&l.b===b||l.b===a&&l.a===b)
const republic=t=>government(t).charter?housesOfState[t]+'邦':titles(t)
const sovereign=t=>chieftain(t)?life(chieftain(t)).name:'候选人'
const rankName=t=>government(t).charter?'执政官':'村长'
const policy=t=>government(t).agenda
const warAt=t=>S.politics.links.find(l=>l.war&&(l.a===t||l.b===t))
const pairName=l=>titles(l.a)+'与'+titles(l.b)
function durationLeft(n){
 let h=Math.max(0,Math.ceil((n-S.time)/60))
 return (h>=24?Math.floor(h/24)+' 天 ':'')+(h%24||!h?h%24+' 小时':'')
}
function stateOf(l){
 return l.war?'交战':l.pact?'同盟':l.truce>S.time?'休战':l.score<=-26?'敌对':l.score<0?'紧张':l.score>=25?'友好':'中立'
}
function founding(){
 if(S.politics)return
 S.politics={birth:S.time,accord:false,ledger:[],unread:0,lock:0,pending:null,
  councils:[0,1,2].map(t=>({uid:0,term:0,agenda:-1,approval:64,guard:1,until:S.time+45+t*30,ballots:[],charter:false,losses:0,renown:0})),
  links:fronts.map(([a,b],i)=>({a,b,score:[14,8,-9][i],pact:false,war:null,truce:0,trade:0,reason:'使者沿商路初次会面。',wins:[0,0]}))}
}
function dispatch(msg,tag='邦交',major=false){
 let pol=S.politics
 pol.ledger.unshift({time:S.time,msg,tag})
 if(pol.ledger.length>200)pol.ledger.pop()
 if(major&&(view!=='realm'||summaryMode))pol.unread++
 record(msg,tag,-1,major)
}
function candidatePolicy(p){
 return [0,1,0,2,3,2,0,3,1,2,3,1][p.trait]
}
function elect(t,why){
 let council=government(t),people=locals(t),former=chieftain(t),previous=council.uid
 let eligible=people.filter(p=>!(former===p&&(why==='罢免'||council.streak>=2)))
 let votes=eligible.map(p=>({uid:p.uid,policy:candidatePolicy(p),support:[]}))
 for(let voter of people){
  let best=-Infinity,pick
  for(let ballot of votes){
   let p=lookup(ballot.uid),aim=ballot.policy
   let need=ledger(t).food<people.length*3?0:warAt(t)?3:ledger(t).level<3?1:2
   let s=(voter.friends[p.id]||0)*.42+(voter.partner===p.uid?11:0)+(voter===p?13:0)
   s+=Math.min(10,p.finished*.4)+Math.min(8,(p.skills.build||0)*1.2)
   s+=(aim===need?8:0)+(aim===candidatePolicy(voter)?9:0)+(former===p?(council.approval-50)*.3:0)
   if(S.tone===3&&aim===3)s+=14
   if(p.rebel&&voter.belief>50)s-=16
   s+=random()*30
   if(s>best){pick=ballot;best=s}
  }
  pick.support.push(voter.uid)
 }
 votes.sort((a,b)=>b.support.length-a.support.length)
 let tied=votes.filter(v=>v.support.length===votes[0].support.length)
 let win=choose(tied),p=lookup(win.uid)
 council.ballots=[win,...votes.filter(v=>v!==win)]
 council.term++;council.uid=p.uid;council.streak=p.uid===previous?(council.streak||0)+1:1
 council.agenda=win.policy;council.until=S.time+6*1440;council.approval=round(47+win.support.length/people.length*42)
 council.lastReason=why;council.voted=S.time;council.tied=tied.length>1
 let line=why==='罢免'?'居民罢免了'+life(former).name+'。':why==='补选'?'居民补选新领袖。':''
 let msg=titles(t)+'举行第 '+council.term+' 次选举，'+line+names[p.id]+'以 '+win.support.length+' 票'+(council.tied?'在平票抽签中胜出':previous===p.uid?'连任':'当选')+'，主张'+platforms[win.policy][0]+'。'
 milestone(p.uid,'当选'+titles(t)+'的'+rankName(t)+'，主张'+platforms[win.policy][0]+'。')
 if(former&&former!==p)milestone(former.uid,why==='罢免'?'在抗议中被罢免。':'卸任，将印信交给'+names[p.id]+'。')
 dispatch(msg,'议事',why==='罢免'||why==='补选'||council.term===1)
}
function borderShift(l,change,reason){
 l.score=clamp(l.score+change,-100,100);l.reason=reason
 if(l.pact&&l.score<22){
  l.pact=false
  dispatch(pairName(l)+'解除了盟约。'+reason,'邦交',true)
 }
}
function tradeAllowed(a,b){
 let l=neighbor(a,b)
 return !l.war&&l.score>-26
}
function tradeCredit(a,b){
 let l=neighbor(a,b)
 l.trade++
 borderShift(l,3,'两地商人顺利完成了互市。')
 for(let t of [a,b]){
  if(policy(t)===2)ledger(t).food+=3
  government(t).approval=Math.min(100,government(t).approval+2)
 }
}
function civicMotive(p,score){
 const t=p.town,v=ledger(t)
 switch(policy(t)){
  case 0:if(v.food<40){score.farm+=10;score.fish+=7}break
  case 1:score.learn+=4;if(score.build)score.build+=7;break
  case 2:if(score.market)score.market+=8;score.chat+=4;break
  case 3:if(government(t).guard<7)score.wood+=6;break
 }
 if(warAt(t)){score.wood+=5;score.farm+=5;if(score.build)score.build-=9}
}
function publicMood(t){
 let gov=government(t),v=ledger(t),pop=locals(t),leader=chieftain(t)
 if(!leader)return
 if(v.level>=2&&!gov.charter){
  gov.charter=true
  let msg=titles(t)+'通过自治公约，成立'+republic(t)+'。'+sovereign(t)+'成为首任执政官。'
  milestone(leader.uid,msg);dispatch(msg,'议事',true)
 }
 if(gov.agenda===3&&v.wood>=9&&gov.guard<8){v.wood-=4;gov.guard++}
 let hungry=v.food<pop.length*2,war=warAt(t)
 if(gov.agenda===0&&v.food>pop.length){
  for(let p of pop)if(p.hunger<60&&v.food>0){v.food--;p.hunger=Math.min(100,p.hunger+25)}
 }
 let happiness=pop.reduce((s,p)=>s+mood(p),0)/pop.length
 let delta=clamp(round((happiness-60)/5),-6,4)+(hungry?-11:1)-(war?7:0)-(weather()==='drought'?5:0)
 gov.approval=clamp(gov.approval+delta,0,100)
 if(gov.approval<29&&S.time-gov.voted>=1440){
  for(let o of pop)memory(o,'参加了广场上的罢免表决。')
  elect(t,'罢免')
 }
}
function startWar(l){
 let a=l.a,b=l.b
 l.war={start:S.time,rounds:0,front:0,loss:[0,0],last:'哨兵刚刚抵达边界。'}
 l.pact=false
 let msg=pairName(l)+'因边界争端开战，商路中断。'+l.reason
 dispatch(msg,'战事',true)
 for(let t of [a,b]){
  for(let o of locals(t)){o.joy=0;memory(o,'边界传来了战鼓声，商人们不再过来。')}
  if(chieftain(t))milestone(chieftain(t).uid,msg)
 }
}
function peace(l,byTalk){
 let w=l.war,won=!byTalk&&Math.abs(w.front)>=2
 let winner=w.front>0?l.a:l.b,loser=winner===l.a?l.b:l.a
 let msg=pairName(l)+(byTalk?'接受调停，签下停战书。':'粮草损耗太大，决定撤回哨兵。')
 if(won){
  let wood=Math.min(14,ledger(loser).wood)
  ledger(winner).wood+=wood;ledger(loser).wood-=wood
  government(winner).renown++;government(loser).losses++
  government(loser).approval=Math.max(0,government(loser).approval-24)
  l.wins[winner===l.a?0:1]++
  msg=titles(winner)+'赢下边界之争，'+titles(loser)+'交付 '+wood+' 份木材，双方停战。'
 }
 l.war=null;l.truce=S.time+5*1440;l.score=byTalk?7:-15;l.reason=msg
 for(let t of [l.a,l.b]){
  for(let p of locals(t)){p.joy+=4;memory(p,'边境恢复了通行。')}
  if(chieftain(t))milestone(chieftain(t).uid,msg)
 }
 dispatch(msg+'双方五日内不再交战。','战事',true)
}
function skirmish(l){
 let w=l.war
 if(!w||S.time-w.start<700)return
 let strength=[l.a,l.b].map((t,i)=>{
  let v=ledger(t),gov=government(t),pop=locals(t),food=Math.min(v.food,pop.length),wood=Math.min(v.wood,5)
  v.food-=food;v.wood-=wood;w.loss[i]+=food+wood
  let friend=3-l.a-l.b,donor=ledger(friend)
  let aid=neighbor(t,friend).pact&&donor.food>=20
  if(aid)donor.food-=4
  let p=choose(pop)
  p.energy=Math.max(0,p.energy-35);p.joy=0
  memory(p,'轮到我去守夜。'+(aid?titles(friend)+'送来了干粮。':'风里都是尘土。'))
  let result=food*.7+wood*.5+gov.guard+gov.approval/15+v.level+(aid?4:0)+random()*17
  gov.guard=Math.max(0,gov.guard-1)
  return result
 })
 let victor=strength[0]>strength[1]?l.a:l.b
 w.front+=victor===l.a?1:-1;w.rounds++
 w.last=titles(victor)+'占据上风。第 '+w.rounds+' 次交锋后，双方累计消耗 '+(w.loss[0]+w.loss[1])+' 份物资。'
 dispatch(pairName(l)+'在边境对峙，'+w.last,'战事')
 if(Math.abs(w.front)>=2||w.rounds>=4)peace(l,false)
}
function diplomacy(){
 let pol=S.politics
 for(let l of pol.links){
  if(l.war){skirmish(l);continue}
  let {a,b}=l
  if(!chieftain(a)||!chieftain(b))continue
  let rivalry=(S.tone===3?.37:0)+(S.tone===1?.11:0)+(policy(a)===3||policy(b)===3?.11:0)
  let strain=weather()==='drought'||ledger(a).food<12||ledger(b).food<12
  let odds=clamp((.28+rivalry+(strain?.18:0))*Math.sqrt(S.laws.conflict)-(S.divine.vow==='kin'?.13:0),.04,.93)
  let friends=borderFriends(l)
  odds=Math.max(.025,odds-Math.min(.17,friends.length*.04))
  let incident=random()
  if(incident<odds){
   let why=choose(['猎人越过了界碑。','两地为上游的水渠归属起了争执。','边境的木材被人连夜运走。','有人谎报邻村囤积粮食。'])
   if(friends.length&&random()<.32){
    let [p,o]=choose(friends)
    why=names[p.id]+'给老友'+names[o.id]+'捎去家书，两地暂时放下争议。'
    memory(p,why);memory(o,why);borderShift(l,4,why);dispatch(why);continue
   }
   borderShift(l,-(11+Math.floor(random()*10)),why)
   if(l.score<0)dispatch(pairName(l)+'关系转冷。'+why)
  }else{
   let bonus=(policy(a)===2||policy(b)===2?4:0)+(S.tone===2?2:0)
   borderShift(l,5+bonus+Math.floor(random()*5),'使者带着家书和礼物回到村庄。')
  }
  if(l.truce>S.time)continue
  if(!l.pact&&l.score>=48){
   l.pact=true
   dispatch(pairName(l)+'在桥头交换盟旗，承诺守望相助。','邦交',true)
   for(let t of [a,b])milestone(chieftain(t).uid,'参与签订了与'+titles(t===a?b:a)+'的盟约。')
  }
  if(l.score<=-40&&!warAt(a)&&!warAt(b))startWar(l)
 }
 checkAccord()
 if(pol.accord)for(let t=0;t<3;t++)ledger(t).lore+=3
}
function checkAccord(){
 let pol=S.politics
 let unity=pol.links.every(l=>l.pact)&&pol.councils.every(c=>c.charter)
 if(unity!==pol.accord){
  pol.accord=unity
  dispatch(unity?'三邦在篝火边缔结山谷联邦，共享学舍的知识。':'一纸盟约作废，山谷联邦宣告解散。','邦交',true)
 }

}
function appeal(l,k){
 let pol=S.politics,cost=messages[k][2]
 if(pol.lock>S.time||pol.pending||S.divine.mana<cost||!chieftain(l.a)||!chieftain(l.b))return
 S.divine.mana-=cost;pol.lock=S.time+1440
 pol.pending={link:pol.links.indexOf(l),k,at:S.time+90}
 save();toast(S.rate?'梦已送出，90 个谷中分钟后会有回音。':'梦已送出，恢复时间后才会显迹。')
}
function hearAppeal(){
 let pol=S.politics,{link,k}=pol.pending,l=pol.links[link]
 pol.pending=null
 let yes=0,words=messages[k][1]
 for(let t of [l.a,l.b]){
  let p=chieftain(t)
  if(!p)continue
  let chance=.51+p.belief/250+(p.trait===7?-.18:0)+(p.rebel?-.42:0)+(k===2?(policy(t)===3?.19:-.17):policy(t)===3?-.13:.11)
  let accept=random()<chance
  if(accept)yes++
  remember(p,'梦中听到：“'+words+'”'+(accept?'我要带到议事会上去。':'我不能只凭一个梦做决定。'))
 }
 let msg=pairName(l)+'的领袖梦见了'+messages[k][0]+'。'+['两人都不愿采信。','只有一人愿意听从。','两人都把梦带到了议事会。'][yes]
 dispatch(msg,'神迹',true)
 let d=S.divine;d.last=S.time;d[k===2?'bad':'good']++;identity()
 if(!yes)return
 if(l.war){
  if(k===0&&yes===2)peace(l,true)
  else if(k===2)for(let t of [l.a,l.b])government(t).guard=Math.min(8,government(t).guard+yes)
  else for(let t of [l.a,l.b])government(t).approval=Math.min(100,government(t).approval+4)
 }else{borderShift(l,(k===2?-21:k===1?16:12)*yes,msg);checkAccord()}
}
function politicsTick(){
 const pol=S.politics
 for(let t=0;t<3;t++){
  let c=government(t)
  if(c.until<=S.time||c.uid&&!chieftain(t))elect(t,!c.uid?'首选':!chieftain(t)?'补选':'换届')
 }
 if(pol.pending&&pol.pending.at<=S.time)hearAppeal()
 if(S.time%1440===420)for(let t=0;t<3;t++)publicMood(t)
 if(S.time%1440===1020)diplomacy()
}

const standardX=t=>t?37:36,standardY=t=>t?-3:26
function standard(x,y,t,clock,small=false){
 let w=small?10:19,h=small?7:13,L=small?21:37
 shadow(x,y,6,2);rect(x-1,y-L,3,L,brown);rect(x,y-L,1,L,oak)
 if(!small){stone(x,y,4);oval(x,y-L-1,2,2,brown);rect(x-1,y-L-2,3,2,'#ffd05e')}
 for(let i=0;i<w;i++){
  let v=y-L+3+round(sin(clock*2-i*.34)*i/w*1.7),s=i>w*.75?round((i-w*.75)*.7):0
  rect(x+2+i,v+s,1,h-s*2,'#442e30')
  rect(x+2+i,v+s+1,1,h-s*2-2,banners[t])
  dot(x+2+i,v+s+1,oak)
  if(!small){
   let j=i-7
   if(Math.abs(j)<4){
    let m=t===1?3-Math.abs(j):t===2?Math.abs(j)%3+1:3-Math.abs(j)
    rect(x+2+i,v+6-m,1,t===1?m+3:2*m+1,cream)
   }
  }
 }
}
function borderPosition(l){
 if(l.a===0)return l.b===1?[-332,18]:[349,-2]
 return [-13,183]
}
function politicalArt(t){
 for(let i=0;i<3;i++){
  let x=centers[i]+standardX(i),y=standardY(i)
  if(x<ox-40||x>ox+viewW+10)continue
  standard(x,y,i,t)
  if(warAt(i)){
   fire(x-10,y-2,t)
   rect(x-12,y-18+sin(t*4),4,8,'#ffecd1');rect(x-12,y-8+sin(t*4),4,3,'#ffecd1')
  }
 }
 for(let l of S.politics.links){
  if(!l.war)continue
  let [x,y]=borderPosition(l),dir=l.b===1?-1:1
  if(x<ox-80||x>ox+viewW+80)continue
  oval(x,y,52,17,'#77562f45');oval(x,y-2,51,16,'#bb9257')
  oval(x,y-2,48,14,'#d8b472')
  for(let j=0;j<26;j++)rect(x-38+(j*29)%76,y-11+(j*9)%20,3,1,j%2?'#eecd89':'#b98b57')
  for(let v of [-1,1]){
   line(x-8,y-19,x+8,y-19,navy,2)
   line(x-6*v,y-16,x+6*v,y-28,navy,3)
   line(x-5*v,y-17,x+6*v,y-28,'#f7f6cc',1)
  }
  for(let i of [-1,1]){
   let n=i<0?l.a:l.b,u=x+i*dir*34
   standard(u,y-7,n,t,true)
   for(let j=0;j<3;j++){
    let z=u-i*dir*(j*7+5+round(5*sin(t*2+j))),v=y+j*5-3
    shadow(z,v,6,2);rect(z-4,v-10,9,11,brown);rect(z-3,v-9,7,8,banners[n])
    rect(z-4,v-16,9,9,brown);rect(z-3,v-14,7,5,'#ffd393');rect(z-i*dir*2,v-13,1,2,navy)
    rect(z-5,v-17,11,4,navy);rect(z-3,v-19,7,4,'#94a7aa');rect(z-2,v-19,2,2,'#e2e7d6')
    oval(z-i*dir*4,v-5,4,4,brown);oval(z-i*dir*4,v-5,3,3,banners[n]);rect(z-i*dir*4-1,v-6,3,3,oak)
   }
  }
  for(let i=0;i<9;i++)oval(x+sin(t*3+i*8)*9,y+2-(i*4+t*8)%15,3,2,'#f6d89d99')
 }
}
function realmHUD(){
 let pol=S.politics
 let title=pol.links.some(l=>l.war)?'边境战事':pol.accord?'山谷联邦':'山谷诸邦'
 let count=pol.unread>0?`<em>${Math.min(pol.unread,99)}</em>`:''
 $('realm').classList.toggle('danger',title==='边境战事')
 setHTML($('realm'),pic('flag',27)+title+count)
}
function politicsClick(d){
 if(d.council){councilTab=d.council;refreshPage()}
 if(d.government!=null){
  if(view!=='realm')openPanel('realm')
  townTab=+d.government;councilTab='vote';refreshPage()
 }
 if(d.pair!=null){pairTab=+d.pair;councilTab='relations';refreshPage()}
 if(d.appeal!=null){appeal(S.politics.links[pairTab],+d.appeal);refreshPage()}
 if(d.front!=null){
  let [x,y]=borderPosition(S.politics.links[+d.front]);openPanel('');zoom=1.28;resize();cx=x;cy=y
 }
}
function diplomaticStatus(l){
 return l.war?'war':l.pact?'ally':l.truce>S.time?'rest':l.score<0?'rival':'regular'
}
function statusBadge(l){return `<b class="seal ${diplomaticStatus(l)}">${stateOf(l)}</b>`}
function relationshipRow(l,i){
 return `<button class="treaty" data-pair="${i}"><span>${titles(l.a)}　·　${titles(l.b)}</span>${statusBadge(l)}<b>${l.score>0?'+':''}${l.score}</b> ›</button>`
}
function flagsMap(){
 let pol=S.politics
 let arcs=pol.links.map((l,i)=>`<path d="${['M60 81 L155 39','M166 39 L261 81','M60 87 Q160 132 261 87'][i]}" stroke="${l.war?'#b32b20':l.pact?'#227462':l.score<0?'#a05235':'#876735'}" stroke-width="${l.war||l.pact?4:2.5}" stroke-dasharray="${l.pact?'0':'6,4'}" fill="none"/>`).join('')
 return `<div class="politicalMap">
 <svg viewBox="0 0 320 155" preserveAspectRatio="none" width="100%" height="100%">
 <path fill="#acbf78" d="M0 0H120L100 43L122 90L101 155H0Z"/><path fill="#e5bd81" d="M320 0H216L225 53L196 88L214 155H320Z"/>
 <path d="M197 -8Q182 7 206 44T194 106T205 166" fill="none" stroke="#68b4ba" stroke-width="11"/>
 <path d="M197 -8Q182 7 206 44T194 106T205 166" fill="none" stroke="#a9dfd9" stroke-width="3"/>
 ${Array.from({length:35},(_,i)=>`<path d="M${(53*i+4)%310} ${(i*37+8)%146}l5 -10 5 10z" fill="#526d42" opacity=".43"/>`).join('')}
 ${arcs}</svg>
 ${[1,0,2].map(t=>`<button data-government="${t}" class="townFlag f${t}" style="--flag:${banners[t]}">${pic('village',40)}<span>${republic(t)}</span></button>`).join('')}
 <small>第 ${day()} 天</small></div>`
}
function stateOverview(){
 let pol=S.politics
 return flagsMap()+`<div class="split realmLabel"><b>${pol.accord?'山谷联邦 · 共享知识':'三地议事厅'}</b><small>点击村庄查看选票</small></div>`+
 [0,1,2].map(t=>{
  let c=government(t),p=chieftain(t)
  return `<button class="councilRow" data-government="${t}" style="--flag:${banners[t]}">
   ${p?portrait(life(p),43):pic('book',39)}
   <span><b>${titles(t)} · ${sovereign(t)}</b><small>${p?platforms[c.agenda][0]+' · 民心 '+c.approval:'首选倒计时 '+(c.until-S.time)+' 分钟'}</small></span>
   ${warAt(t)?'<b class="seal war">交战</b>':'›'}</button>`
 }).join('')+
 '<h3>外交关系</h3>'+pol.links.map(relationshipRow).join('')+
 '<p>集市落成后，村庄可立邦。三邦全部结盟时，山谷将成立联邦。</p>'
}
function votePage(){
 let t=townTab,c=government(t),p=chieftain(t)
 let header=`<div class="filters stateTabs">${[1,0,2].map(i=>`<button data-government="${i}" class="${t===i?'on':''}">${titles(i)}</button>`).join('')}</div>`
 if(!p)return header+`<div class="notice">距离第一次投票还有 ${c.until-S.time} 个谷中分钟。每位成年居民有一票，候选人正在准备演说。</div>`
 return header+`<div class="coat" style="--flag:${banners[t]}"><div class="bio">${portrait(life(p),63)}<div><strong>${sovereign(t)}</strong>　${rankName(t)}<br>${republic(t)} · 第 ${c.term} 届</div></div>
 <b>${platforms[c.agenda][0]}</b>　${platforms[c.agenda][1]}</div>
 ${stat('民心',c.approval)}<div class="split"><small>防御 ${c.guard}/8 · 胜 ${c.renown} 负 ${c.losses}</small><small>换届还需 ${durationLeft(c.until)}</small></div>
 <div class="split"><button class="action" data-id="${p.id}">查看领袖</button><button class="action ink" data-dream="${p.id}">托梦给领袖</button></div>
 <h3>选举记录 · 第 ${day(c.voted)} 天</h3>
 <small>${c.lastReason} · 每届 6 天，最多连任一次。${c.tied?'本届最高票相同，由抽签决出。':''}</small>
 ${c.ballots.map(b=>`<button class="ballot" data-bio="${b.uid}"><span>${S.album[b.uid].name} · ${platforms[b.policy][0]}<b>${b.support.length} 票</b></span><small>${b.support.length?'支持者　'+b.support.map(id=>S.album[id].name).join('、'):'未获选票'}</small></button>`).join('')}
 <button class="action" data-town="${t}">前往${titles(t)}</button>`
}
function borderPage(){
 let pol=S.politics,l=pol.links[pairTab],w=l.war
 let blocked=pol.lock>S.time||!chieftain(l.a)||!chieftain(l.b)
 return `<button class="back" data-council="map">‹ 全部邦交</button>
 <div class="split"><b>${pairName(l)}</b>${statusBadge(l)}</div>
 <div class="relationBar"><div style="left:${(100+l.score)/2}%"></div></div><div class="split"><small>敌对</small><b>关系 ${l.score}</b><small>友好</small></div>
 <p>${l.reason}</p><small>互市 ${l.trade} 次 · 商路${tradeAllowed(l.a,l.b)?'通行':'封锁'}${l.truce>S.time?' · 休战还剩 '+durationLeft(l.truce):''}</small>
 ${w?`<div class="notice"><b>边境交锋 · 第 ${day()-day(w.start)+1} 天</b><br>${w.last}<br>${titles(l.a)}消耗 ${w.loss[0]} 份物资<br>${titles(l.b)}消耗 ${w.loss[1]} 份物资<button class="action" data-front="${pairTab}">查看边境</button></div>`:l.pact?'<div class="notice">双方承诺在对方遭到袭击时提供粮食。</div>':''}
 ${borderFriends(l).length?'<div class="notice">两地有 '+borderFriends(l).length+' 对朋友。他们有时会捎信平息争端。</div>':''}
 <h3>双城托梦</h3><p>两地领袖将在 90 个谷中分钟后收到同一个梦。是否听从，由他们自己决定。</p>
 ${pol.pending?`<div class="notice">${pairName(pol.links[pol.pending.link])} · 等待回音</div>`:pol.lock>S.time?`<div class="notice">还需等待 ${durationLeft(pol.lock)}</div>`:blocked?'<p>请等两地选出领袖。</p>':''}
 ${messages.map(([title,words,cost],k)=>`<button class="ballot" data-appeal="${k}" ${blocked||S.divine.mana<cost?'disabled':''}><span>${title}<b>✦ ${cost}</b></span><small>${words}<br>${(w?['双方都愿意听从时，可促成停战。','鼓舞双方民心。','双方将加固边防。']:['平息争端，缓解敌意。','增进信任，争取缔结盟约。','引发猜忌，可能破坏盟约。'])[k]}</small></button>`).join('')}
 <small>当前神力 ${S.divine.mana} · 每个谷中日限一次</small>`
}
function assembly(){
 let pol=S.politics
 return `<div class="filters stateTabs">${[['map','局势'],['vote','选举'],['events','史册']].map(([k,label])=>`<button data-council="${k}" class="${councilTab===k||k==='map'&&councilTab==='relations'?'on':''}">${label}</button>`).join('')}</div>`+
 (councilTab==='vote'?votePage():councilTab==='relations'?borderPage():councilTab==='map'?stateOverview():
 pol.ledger.map(e=>`<div class="story"><small><b>${e.tag}</b>第 ${day(e.time)} 天 · ${clockText(e.time)}</small><br>${e.msg}</div>`).join('')||'<p>第一次选举将在不久后举行。</p>')
}

function borderFriends(l){
 let friends=[]
 for(let p of locals(l.a))for(let [id,value] of Object.entries(p.friends)){
  let o=S.people[id]
  if(value>=40&&o?.town===l.b)friends.push([p,o])
 }
 return friends
}

