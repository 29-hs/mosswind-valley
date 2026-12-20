// Game time is measured in valley minutes. All simulation randomness uses the save's seed.
const firstNames=names.slice(),tones=['丰饶','严酷','多情','好战','神秘']
const toneText=['沃土藏着种子，春雨更容易带来好收成。','土地贫瘠，人们要靠彼此熬过荒年。','容易与人交心，聚会和约定也更多。','火气旺盛的山谷，争执比平日更频繁。','村民更愿意相信梦境，更常传唱神迹。']
const vows={
 free:['随心而活','不立诫命，让居民自行选择。'],
 river:['让河流休养','远离渔获，以耕种为荣。'],
 kin:['与人为善','鼓励交心，争吵者会失去祝福。'],
 grove:['敬畏树木','鼓励求知，伐木可能招来厄运。']
}
const miracles={
 rain:['甘霖',3,300,6,'雨水滋润田地，持续半日。','rain'],
 crop:['丰收',5,720,35,'让下一轮收成更加丰厚。','wheat'],
 heal:['治愈',4,360,18,'为一位居民抚平病痛与恐惧。','heart',1],
 spark:['灵感',4,360,24,'让一位居民瞥见失传的技艺。','star',1],
 dream:['托梦',6,480,40,'留下一句话，让梦中人自行理解。','moon',1],
 drought:['旱灾',8,1200,65,'两日少雨，庄稼可能颗粒无收。','sun'],
 plague:['瘟疫',10,1440,90,'病痛会在相遇的人之间蔓延。','sprout'],
 quake:['地震',11,1800,58,'震毁木材和在建工程，惊动全村。','village'],
 bolt:['雷击',9,1200,16,'雷霆落在一人身边，可能招致怨恨。','bolt',1]
}
const ideas={farm:'把种子留给明天',chat:'去听听故人的心事',learn:'寻找星光背后的秘密',wood:'替后来的人筑一间屋',fish:'河水记得每个名字',walk:'沿着花瓣走到林间'}
const defaults={length:7,yield:1,conflict:1,arrival:1,life:56,birth:1}
const lawOptions={length:['每季天数',[3,7,14],['3 天','7 天','14 天']],yield:['土地收成',[.6,1,1.5],['贫瘠','平常','丰沃']],conflict:['冲突倾向',[.35,1,2.4],['平和','平常','激烈']],arrival:['来客频率',[0,1,3],['闭谷','每日','每三日']],life:['居民寿命',[28,56,112,0],['28 天','56 天','112 天','不老']],birth:['子嗣降生',[0,.35,1],['停息','稀少','寻常']]}
let summaryMode=false,genesis=false,archiveFilter='all',readCount=0
function initSoul(p){
 p.trait??=p.id;p.belief??=35+(p.id%4)*7;p.fear??=0;p.bored??=0
 p.born??=S.time-(p.id<8?1440*(2+p.id):0);p.generation??=1;p.sick??=0
}
function awaken(){
 if(auto17&&auto17!==S){auto17=null;nextThought17=0}
 if(request18&&request18.world!==S)cancel18()
 if(!Number.isSafeInteger(S.turn18)||S.turn18<0)S.turn18=0
 for(const p of S.people)p.moments18=Array.isArray(p.moments18)?p.moments18.slice(0,5).map(v=>safeText(v,46)):[]
 S.title??='苔风谷';S.origin??=S.seed;S.tone??=-1
 S.laws??={...defaults}
 S.calendar??={at:day(),season:Math.floor((day()-1)/7),offset:(day()-1)%7}
 S.divine??={mana:12,limit:24,queue:[],cool:{},history:[],prayers:[],since:S.time,last:S.time,
  good:0,bad:0,mood:'未显迹',name:'',temple:false,worship:0,vow:'free',weather:'clear',until:0,bless:0,unread:0,legends:[],oracles:0}
 S.children??=[];S.names??=firstNames.slice();S.retired??=0
 names.splice(0,names.length,...S.names)
 for(let p of S.people)initSoul(p)
 populate();founding();newContinent()
}
function seasonNumber(){
 let a=S.calendar
 return a?a.season+Math.floor((a.offset+day()-a.at)/S.laws.length):Math.floor((day()-1)/7)
}
function seasonDay(){return (day()-S.calendar.at+S.calendar.offset)%S.laws.length}
function record(msg,tag='回声',id=-1,important=false,dream=0,step=''){
 let d=S.divine,row={time:S.time,msg,tag,id}
 if(dream){row.dream18=dream;row.step18=step}
 d.history.unshift(row)
 if(d.history.length>720){
  let i=d.history.findLastIndex(e=>['祈祷','回声','信仰','神约'].includes(e.tag))
  d.history.splice(i<0?d.history.length-1:i,1)
 }
 if(tag!=='祈祷')news(msg,tag==='神迹'?'star':tag==='传说'?'book':'moon',id)
 if(important){
  if(view!=='notes'||summaryMode)d.unread++
  if(!summaryMode)toast(msg)
 }
}
function power(n){let d=S.divine;d.mana=Math.min(d.limit,d.mana+n)}
function remember(p,msg){memory(p,msg,S.time,{holy:true});p.testimony=msg}
function weather(){let d=S.divine;return d.until>S.time?d.weather:'clear'}
function godMood(){
 let d=S.divine
 if(S.time-d.last>=4320)return '沉默'
 if(d.good+d.bad===0)return '未显迹'
 if(Math.min(d.good,d.bad)>=1&&Math.max(d.good,d.bad)<=Math.min(d.good,d.bad)*3)return '喜怒无常'
 return d.good>=d.bad?'仁慈':'严酷'
}
const divineTitles={'仁慈':'护芽者','严酷':'断枝之主','喜怒无常':'双面星君','沉默':'远山的守望者'}
function identity(){
 let d=S.divine,m=godMood()
 if(d.mood===m)return
 d.mood=m;d.name=divineTitles[m]||''
 if(!d.name)return
 let p=choose(S.people)
 let line=m==='沉默'?'神是不是已经抛弃我们了？':'以后就叫祂「'+d.name+'」吧。'
 remember(p,line)
 record(names[p.id]+'在篝火旁说：“'+line+'”','信仰',p.id,true)
}
function canCast(k){
 let d=S.divine,[,cost]=miracles[k]
 if(d.mana<cost)return '神力不足'
 if(d.cool[k]>S.time)return '冷却中'
 if(d.queue.length>=3)return '静候显迹'
 return ''
}
function cast(k,id=0,idea='chat',text=''){
 const d=S.divine,[title,cost,cool,delay]=miracles[k]
 if(canCast(k))return false
 d.mana-=cost;d.cool[k]=S.time+cool;d.taught=true
 d.queue.push({k,id,uid:S.people[id]?.uid,idea,text:text||ideas[idea],who:names[id],at:S.time+delay+(k==='rain'?0:Math.floor(random()*delay*.6))})
 return true
}
function omen(p,k,harsh){
 const believer=p.belief>52||[0,3,6,9].includes(p.trait)
 if(harsh)return p.fear>=55?'如果这就是神，我愿拔剑向天。':p.trait===7?'我们得靠自己，别再向天低头。':'是我们做错了什么吗？'
 if(k==='rain')return ['快把水缸搬出来，分给大家。','云怎么知道我们缺水？','这下种子能活了！','雨是天上写给我们的诗。','明天的木料记得盖好。','我想叫大家来踩水！','树苗终于能喘口气了。','只是季风罢了。','把降雨的时辰记下来。','去河边看彩虹吧！','再等一阵，土就湿透了。','这声音真好听。'][p.trait]
 return believer?'我听见了神的脚步。':'大概是巧合。'
}
function deliver(q){
 let d=S.divine,k=q.k,m=miracles[k],p=S.people[q.id],name=names[q.id],dark=m[1]>=8
 if(m[6]&&(name!==q.who||q.uid!=null&&p.uid!==q.uid)){record('原本要去往'+q.who+'的神迹散在风中。','神迹',-1,true);return}
 d.last=S.time;d[dark?'bad':'good']++;d.flash={at:S.time,k,id:q.id}
 let event=''
 if(k==='dream'){
  d.oracles=(d.oracles||0)+1
  let doubt=(p.trait===7?.46:.09)+(p.fear>50?.22:0)-(S.tone===4?.08:0)
  let r=random(),mode=r<doubt?'doubt':r<doubt+.19?'twist':'heed'
  let task=mode==='twist'?choose(Object.keys(ideas).filter(x=>x!==q.idea)):q.idea
  let line=mode==='doubt'?'一场梦而已，我想走自己的路。':mode==='twist'?'难道是要我'+verb[task]+'？':['也许有人需要我。','这背后一定藏着线索。','等手上的活干完就去。','像一首没有结尾的诗。','先看看能不能办到。','我得告诉大家！','听起来像一个请求。','真的是我的想法吗？','先记在纸上。','好想试试看。','慢慢来，总会明白的。','先让我想一想。'][p.trait]
  p.vision={dream18:d.oracles,text:q.text,task,mode,until:S.time+2160,shared:false,done:false,depth:0}
  remember(p,'梦见有人说“'+q.text+'”。'+line)
  event=name+'梦见“'+q.text+'”，醒来后说：“'+line+'”'
 }else{
  if(k==='rain'||k==='drought'){
   d.weather=k;d.until=S.time+(dark?2880:720)
   event=dark?'河床露出白石，田埂开始龟裂。':'雨落在西田，卷曲的幼苗舒展开来。'
  }
  if(k==='crop'){d.bless=S.time+1440;event='麦穗一夜垂头，村民奔向金黄的田野。'}
  if(k==='heal'){p.sick=0;p.fear=Math.max(0,p.fear-50);p.energy=100;p.joy=20;p.rebel=false;event=name+'醒来时，苦痛像雾一般散去。'}
  if(k==='spark'){p.insight=S.time+1440;event=name+'在水面看见了一整幅星图。'}
  if(k==='plague'){for(let o of S.people)if(random()<.38||o===p)o.sick=S.time+2160;event='村里有人发起高烧，咳嗽声接连响起。'}
  if(k==='quake'){for(let v of [S,...S.towns]){v.wood=Math.floor(.58*v.wood);v.work=0}event='一阵地动压垮了木料堆，工地只剩断桩。'}
  if(k==='bolt'){p.energy=3;p.sick=S.time+600;event='雷霆擦过'+name+'的肩头，草叶焦黑。'}
  let witnesses=m[6]?[p]:S.people
  for(let o of witnesses){
   o.belief=clamp(o.belief+(o.trait===7?-5:dark?4:11),0,100)
   o.fear=clamp(o.fear+(dark?(k==='bolt'?62:28):-8),0,100)
   if(o.fear>=55)o.rebel=true
   let line=omen(o,k,dark)
   remember(o,event+line)
   o.whisper={line,until:S.time+1440}
  }
  let witness=m[6]?p:choose(witnesses)
  if(!dark&&witness.belief>=50){power(1);d.worship++}
  event+=names[witness.id]+'说：“'+witness.whisper.line+'”'
 }
 const dream=k==='dream'?d.oracles:0
 record(event,'神迹',m[6]?p.id:-1,true,dream,'入梦')
 d.legends.push({at:S.time,k,dream18:dream,name:m[6]?name:'',text:k==='dream'?q.text:''})
 if(d.legends.length>24)d.legends.shift()
 identity()
}
function divineMotive(p,score){
 let d=S.divine,v=p.vision
 if(v&&v.until>S.time&&!v.done&&v.mode!=='doubt')score[v.task]+=p.rebel?4:v.depth?15:35
 if(p.insight>S.time)score.learn+=42
 if(p.sick>S.time)score.rest+=23
 if(p.bored>60){score.walk+=15;score.chat+=14}
 if(S.tone===2)score.chat+=8
 if(p.rebel)score.learn+=10
 if(d.vow!=='free'&&!p.rebel&&p.trait!==7){
  let key={river:'farm',kin:'chat',grove:'learn'}[d.vow]
  score[key]+=9
  if(d.vow==='river')score.fish-=18
  if(d.vow==='grove')score.wood-=15
 }
}
function divineTalk(p,o){
 let d=S.divine
 for(let [a,b] of [[p,o],[o,p]]){
  if(a.sick>S.time&&b.sick<S.time&&random()<.27)b.sick=S.time+900
  let v=a.vision
  if(v&&!v.shared&&v.until>S.time&&v.depth<2&&(!b.vision||b.vision.until<S.time)){
   v.shared=true
   let task=random()<.4?choose(Object.keys(ideas)):v.task
   let text=task!==v.task?ideas[task]:v.text
   b.vision={...v,text,task,depth:v.depth+1,shared:false,done:false,mode:b.trait===7?'doubt':'rumor'}
   remember(b,names[a.id]+'说，有人听到天上在讲“'+text+'”。')
   record(names[a.id]+'悄悄告诉'+names[b.id]+'：“听说神的意思是，'+text+'。”','回声',b.id,true,v.dream18,'转述')
   return
  }
  if(a.whisper&&a.whisper.until>S.time&&random()<.55){
   let line=a.whisper.line;a.whisper=null
   remember(b,'听'+names[a.id]+'谈起天意：“'+line+'”')
   record(names[a.id]+'对'+names[b.id]+'说：“'+line+'”','信仰',a.id)
   return
  }
 }
}
function covenant(p,task){
 const d=S.divine,k=d.vow
 if(k==='free'||p.judged===day())return
 let good=task==={kin:'chat',grove:'learn',river:'farm'}[k]
 if(!good&&task!=={kin:'fight',grove:'wood',river:'fish'}[k])return
 p.judged=day()
 let text=''
 if(good){p.joy+=6;p.energy=Math.min(100,p.energy+10);text='守约后感到脚步轻快。';d.kept++}
 else{p.energy=Math.max(0,p.energy-18);p.joy=0;d.broken++;text='违背神约，被一阵冷风吹得发抖。'}
 remember(p,text)
 if(d.kept+d.broken<4||!good)record(names[p.id]+text,'神约',p.id)
}
function divineResult(p,a){
 let v=p.vision
 if(v&&!v.done&&v.until>S.time&&v.task===a&&v.mode!=='doubt'){
  v.done=true
  let str='去'+verb[a]+'时又想起那句“'+v.text+'”。'
  remember(p,str);record(names[p.id]+str,'回声',p.id,true,v.dream18,'想起')
  if(!p.rebel){power(1);S.divine.worship++}
 }
 if(a==='learn'&&p.insight>S.time){p.insight=0;ledger(p.town).lore+=9;record(names[p.id]+'照着脑海中的星图画出了新的历法。','回声',p.id,true)}
 if(a!=='chat')covenant(p,a)
 if(a==='chat'||a==='walk')p.bored=0
}

function setLaws(laws,vow){
 let d=S.divine,old=d.vow
 if(d.lock>S.time)return
 let a=seasonNumber(),progress=seasonDay()/S.laws.length
 S.calendar={at:day(),season:a,offset:Math.floor(progress*laws.length)}
 const changed=Object.keys(laws).filter(k=>laws[k]!==S.laws[k]).map(k=>lawOptions[k][0]+'变为'+lawOptions[k][2][lawOptions[k][1].indexOf(laws[k])])
 S.laws=laws;d.lock=S.time+720
 if(old!==vow){
  d.vow=vow;d.kept=d.broken=0
  changed.unshift('立下神约「'+vows[vow][0]+'」')
  for(let p of S.people){
   p.judged=0
   let line=vow==='free'?'以后由我们自己决定。':p.trait===7||p.rebel?'凭什么要我们照做？':'愿我们守得住这条约定。'
   remember(p,'听见了“'+vows[vow][0]+'”。'+line)
   p.whisper={line:vows[vow][0]+'？'+line,until:S.time+1440}
  }
 }
 record(changed.join('，')+'。','神约',-1,true)
}
function prayer(){
 let d=S.divine,p=choose(S.people.filter(o=>!o.rebel).length?S.people.filter(o=>!o.rebel):S.people)
 let line=p.rebel?'我们自己救自己。':p.sick>S.time?'求您让病人好起来。':weather()==='drought'?'请再让河水流动吧。':S.food<15?'能让麦穗再重些吗？':({
  '未显迹':'天上有人在听吗？','沉默':'您还记得这片山谷吗？','仁慈':'请把温暖也分给我牵挂的人。','严酷':'请息怒，放过这片庄稼。','喜怒无常':'今晚是雷声，还是好梦？'
 })[godMood()]
 let msg=names[p.id]+'在篝火旁低语：“'+line+'”'
 if(!p.rebel){power(1);d.worship++}
 remember(p,line)
 d.prayers.unshift({time:S.time,msg,id:p.id});d.prayers.length=Math.min(6,d.prayers.length)
 record(msg,'祈祷',p.id)
}
function dawn(){
 let d=S.divine
 power(2);identity()
 for(let p of S.people){p.fear=Math.max(0,p.fear-6);p.belief=clamp(p.belief-(d.mood==='沉默'?4:0),0,100)}
 if(!d.temple&&d.worship>=5&&S.wood>=12&&d.good+d.bad>0){
  S.wood-=12;d.temple=true
  record('居民捐出十二份木料，在溪畔为'+d.name+'建起小神庙。','信仰',-1,true)
 }
 if(d.temple&&S.food>24){S.food-=2;power(1);d.worship++
  news('居民向神庙献上食物，神力恢复。','star')
 }
 if(seasonDay()===0&&d.name){
  let custom={仁慈:'分面包的谢恩宴',严酷:'不许敲鼓的禳灾祭',沉默:'无人应答的守夜礼',喜怒无常:'一半戴笑脸、一半戴哭脸的面具节'}[d.mood]
  record('换季时，村民为'+d.name+'办了一场'+custom+'。','信仰',-1,true)
  power(3)
 }
 let past=d.legends.find(e=>!e.told&&S.time-e.at>=7*1440)
 if(past){
  past.told=true
  let line=past.k==='dream'?'老人说，'+past.name+'曾把“'+past.text+'”从星海带回来。':'孩子们唱起《'+miracles[past.k][0]+'之歌》，说那天'+(past.name||'山谷')+'曾与神说话。'
  record(line,'传说',-1,true,past.dream18,'传说')
  remember(choose(S.people),line)
 }
 if(weather()==='clear'&&random()<.32){d.weather=phase()===3?'snow':'rain';d.until=S.time+240}
 familyDay()
 if(S.level>=2&&day()%3===0&&S.laws.arrival!==0){
  let msg='南坡商队带来邻村的消息。'
  if(S.food>26){S.food-=8;S.wood+=12;msg='村民用八份食物换来南坡商队的十二份木材。'}
  else if(S.wood>=20){S.wood-=6;S.food+=12;msg='南坡商队用十二份食物换走六份木材。'}
  record(msg,'往来')
 }
}
function familyDay(){generations();exchange()}
function divineTick(){
 petitionTick()
 if(S.time%1440===0&&phase()===0&&seasonDay()===0)S.yearStart=S.time
 let d=S.divine
 if(d.queue.length)for(let i=d.queue.length-1;i>=0;i--)if(S.time>=d.queue[i].at)deliver(d.queue.splice(i,1)[0])
 if(S.time%1440===360)dawn()
 if(S.time%1440===615||S.time%1440===1110)prayer()
 if(S.time%60===0)identity()
}
function awayStory(start){
 let d=S.divine,events=d.history.filter(e=>e.time>start),civil=S.records.filter(e=>e.time>start)
 let newLife=S.log.filter(e=>e.time>start&&/挚友|朋友|拌了嘴|和好|和解/.test(e.msg))
 let stories=[]
 for(let choices of [events.filter(e=>['战事','邦交','议事'].includes(e.tag)),events.filter(e=>e.tag==='神迹'),events.filter(e=>e.tag==='回声'),civil,events.filter(e=>e.tag==='世代'),events.filter(e=>['信仰','传说','神约'].includes(e.tag)),newLife,events.filter(e=>e.tag==='祈祷'),S.log.filter(e=>e.time>start)]){
  let e=choices.find(e=>!stories.some(s=>s.msg===e.msg));if(e&&stories.length<6)stories.push(e)
 }
 let hours=Math.floor((S.time-start)/60)
 let intro='谷中已过 '+(hours>=24?Math.floor(hours/24)+' 天':'')+(hours%24?' '+(hours%24)+' 小时':'')+'。'
 let result=stories.sort((a,b)=>a.time-b.time).map((r,i,list)=>(day(r.time)!==day(list[i-1]?.time??start)?'第 '+day(r.time)+' 天，':'')+r.msg+(/[。！？”]$/.test(r.msg)?'':'。')).join('')
 d.returned={time:S.time,msg:intro+(result||'山谷静静地度过了一段时光。')}
 d.unread++
 let w=S.continent
 let changes=w.changes.filter(c=>c.time>start),posts=w.highlights.filter(e=>e.time>start)
 let voyages=w.ocean.arrivals-(w.lastFleet??w.ocean.arrivals)
 w.returned='离开期间，'+intro+(changes.length?'有 '+changes.length+' 次城池易主。':'各国疆界未变。')+(voyages>0?voyages+' 艘货船靠港。':'')
 toast('第 '+day()+' 天 · '+(atlasMode?(posts[0]?.msg||'七海有了新的消息。')+' 查看史册':(stories[0]?.msg||'山谷安好')+'　查看神之笔记'))
}
function divineArt(t){
 let d=S.divine,w=weather()
 if(w==='drought')rect(ox,oy,scene.width,scene.height,'#ff9c2738')
 if(w==='rain'||w==='snow'){
  if(w==='rain')rect(ox,oy,scene.width,scene.height,'#36548239')
  for(let i=0;i<480;i++){
   let x=ox+480+(i*67.7+960-(t*(w==='rain'?38:7))%960)%960-480
   let y=(i*91.4+t*(w==='rain'?168:24))%640-320
   if(w==='snow')rect(x+3*sin(t+i),y,2,2,'#fffef9e8')
   else line(x,y,x-1,y+4,'#c3ebffbf')
  }
 }
 let f=d.flash
 if(f&&S.time-f.at<26){
  let p=S.people[f.id],k=f.k,u=miracles[k][6]?p.x:-5,v=miracles[k][6]?p.y-10:4
  if(k==='bolt'&&S.time-f.at<7){line(u-25,oy,u+7,v-40,'#fff384',3);line(u+7,v-40,u-8,v-40,'#fff',3);line(u-8,v-40,u,v,'#ffffff',3)}
  if(k==='quake')rect(ox,oy,scene.width,scene.height,'#d4854544')
  light(u,v,40)
  for(let i=0;i<18;i++)rect(u+22*sin(t+i*4),v-(i*5+t*12)%38,2,2,'#fff49c')
 }
}
function shrine(){
 let x=92,y=52
 shadow(x,y,18,4)
 for(let i=0;i<3;i++){rect(x-15+i*2,y-i*3,31-i*4,3,'#4e3c44');rect(x-14+i*2,y-i*3,29-i*4,2,'#bca38d')}
 rect(x-11,y-24,23,18,'#4c3440')
 for(let k of [-10,9]){rect(x+k,y-23,3,17,'#bf5740');rect(x+k,y-21,1,14,oak)}
 for(let j=0;j<13;j++){rect(x-j-3,y-36+j,7+j*2,3,navy);rect(x-j-3,y-36+j,7+j*2,1,j%3?'#667596':'#9babc1')}
 rect(x-16,y-23,33,2,oak);iconArt('star',x,y-15);iconArt('star',x,y-38)
}



// Residents settle questions themselves when the player remains silent.
const petitions={
 seeds:['春播','邻村送来一包陌生的种子，该如何处置？',['播种','留给学舍'],'春苗发芽，田里多出几排新绿。','学者从种子里辨出一种耐寒的作物。'],
 flood:['夏汛','河水冲进仓房。村民只来得及守住一处。',['护粮仓','护木场'],'村民保住了粮食，木料随水漂走。','木场保住了，粮仓却进了水。'],
 feast:['秋宴','丰收宴上，旅人请村民用粮食换一本旧书。',['交换','开宴'],'旅人留下了一本绘着河道的旧书。','居民与邻村来客分享食物，整晚歌声不断。'],
 snow:['雪夜','大雪封了山路，有人在村口敲门。',['点灯留宿','送粮引路'],'旅人留下过夜，清晨教会居民编雪鞋。','旅人带着食物回到了南坡，留下干柴。'],
 lost:['失物','星野在溪边捡到一块刻字的铜牌。',['挂在桥头','研究文字'],'一位商人认回铜牌，送来了木材。','刻痕里藏着一张古老的星图。'],
 trader:['神秘商人','戴面具的商人愿以一张图纸换走一篮麦子。',['接受','婉拒'],'新图纸让学者眼前一亮。','商人走了，居民把麦子磨成面粉。']
}
function petitionTick(){
 let d=S.divine
 if(d.question&&S.time>=d.question.until)answerQuestion(-1)
 if(S.time%1440!==780||d.question)return
 let key=seasonDay()===0?['seeds','flood','feast','snow'][phase()]:day()%4===0?choose(['lost','trader']):''
 if(!key)return
 let who=choose(S.people)
 d.question={key,until:S.time+540,who:who.id,answer:null}
 record(names[who.id]+'在等神的指引。'+petitions[key][1].replace('星野',names[who.id]),'祈愿',who.id,true)
}
function answerQuestion(i){
 let d=S.divine,q=d.question
 if(!q)return
 if(i>=0){
  if(d.mana<2||q.answer!==null)return
  d.mana-=2;q.answer=i;q.until=S.time+20;save();toast('微光已经落下，村民还在商议。');return
 }
 let p=S.people[q.who],k=q.key
 let response=q.answer===null?Math.floor(random()*2):random()<(p.trait===7?.52:.12)?1-q.answer:q.answer
 let first=response===0
 if(k==='seeds'){if(first)d.bless=S.time+1440;else S.lore+=6}
 if(k==='flood'){if(first)S.wood=Math.max(0,S.wood-7);else S.food=Math.max(0,S.food-8)}
 if(k==='lost'){if(first)S.wood+=8;else S.lore+=8}
 if(k==='feast'||k==='trader'){
  if(first){S.food=Math.max(0,S.food-5);S.lore+=9}
  else for(let o of S.people){o.joy+=6;o.social=100}
 }
 if(k==='snow'){if(first)S.lore+=6;else{S.food=Math.max(0,S.food-4);S.wood+=10}}
 let msg=petitions[k][response+3]
 remember(p,msg);d.question=null
 record(msg,'往来',p.id,true)
}
function mediate(a,b){
 let peacemaker=S.people.find(o=>o.id!==a.id&&o.id!==b.id&&o.friends[a.id]>15&&o.friends[b.id]>15)
 if(!peacemaker||random()>.45)return
 a.friends[b.id]=b.friends[a.id]=Math.min(100,a.friends[b.id]+14)
 for(let [p,o] of [[a,b],[b,a]])memory(p,names[peacemaker.id]+'劝我和'+names[o.id]+'握手言和。',S.time,{withId:o.id})
 record(names[peacemaker.id]+'劝和了'+names[a.id]+'与'+names[b.id]+'。','往来',peacemaker.id)
}

function checkWorld(data){
 if(![0,1,3,10,50].includes(data.rate)||!Number.isSafeInteger(data.time)||data.time<0||!projects[data.level]&&data.level!==6||!Array.isArray(data.log)||!Array.isArray(data.records)||!Array.isArray(data.people)||data.people.length<8||data.people.length>36)throw Error()
 for(let [i,p] of data.people.entries())if(p.id!==i||!Array.isArray(p.path)||!Array.isArray(p.mem)||!p.mem.every(m=>typeof m?.msg==='string')||!p.encounters||!p.skills||!p.friends||!Object.hasOwn(verb,p.task)||![p.x,p.y,p.left,p.energy,p.hunger,p.social].every(Number.isFinite))throw Error()
 if(data.people.filter(p=>p.priority18).length>3||data.people.some(p=>p.priority18!=null&&typeof p.priority18!=='boolean'))throw Error()
 for(const p of data.people)if(p.plans18!=null&&(!Array.isArray(p.plans18)||p.plans18.length>5||!p.plans18.every(v=>
  Number.isSafeInteger(v.at)&&Object.hasOwn(verb,v.task)&&['waiting','changed','acting','other','finished'].includes(v.stage)&&
  (v.actual==null||Object.hasOwn(verb,v.actual))&&(v.end==null||Number.isSafeInteger(v.end))&&
  (v.result==null||typeof v.result==='string'&&v.result.length<=64))))throw Error()
 if(data.continent)checkSeas(data.continent)
 if(data.album){
 if(!Array.isArray(data.towns)||data.towns.length!==2||data.people.some(p=>!data.album[p.uid]||!jobs[p.role]||![0,1,2].includes(p.town)))throw Error()
 for(let a of Object.values(data.album))if(!a.children||!a.parents||!a.events||[...a.parents,...a.children].some(id=>!data.album[id]))throw Error()
 }else if(data.people.length>12)throw Error()
 if(data.politics){
  let p=data.politics
  if(p.links?.length!==3||p.councils?.length!==3||!Array.isArray(p.ledger)||!data.album)throw Error()
  for(let [i,l] of p.links.entries())if(l.a!==fronts[i][0]||l.b!==fronts[i][1]||!Number.isFinite(l.score))throw Error()
  for(let c of p.councils)if(!Array.isArray(c.ballots)||!Number.isFinite(c.until)||c.uid&&!data.album[c.uid])throw Error()
 }
 if(!data.divine)return
 let d=data.divine
 if(!Array.isArray(data.names)||data.names.length!==(data.album?data.people.length:12)||!Array.isArray(data.children)||!Array.isArray(d.queue)||!Array.isArray(d.history)||!Array.isArray(d.legends)||!Array.isArray(d.prayers)||!d.cool||!Number.isFinite(d.mana)||!Object.hasOwn(vows,d.vow))throw Error()
 for(let [key,[,values]] of Object.entries(lawOptions))if(!values.includes(data.laws[key]))throw Error()
 if(!Number.isFinite(data.calendar.at+data.calendar.season+data.calendar.offset))throw Error()
 for(let q of d.queue)if(!Object.hasOwn(miracles,q.k)||!data.people[q.id]||!Number.isFinite(q.at))throw Error()
 if(d.question&&(!data.people[d.question.who]||!Object.hasOwn(petitions,d.question.key)))throw Error()
 for(let p of data.people)if(!traits[p.trait]||!p.path.every(a=>Array.isArray(a)&&Number.isFinite(a[0]+a[1])))throw Error()
}

