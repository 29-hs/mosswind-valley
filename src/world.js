const projects=[
 ['石井',-48,56,38,0,'农田增产，浇灌更省力'],
 ['集市',-144,54,64,12,'旅人会搬进村庄，居民可以交换食物'],
 ['学舍',-201,-83,96,38,'读书时能积累更多知识'],
 ['工坊',-50,146,135,84,'改良工具，伐木量增加'],
 ['花市',222,69,190,158,'居民在花市相聚时更容易成为朋友'],
 ['星辰塔',-150,137,230,260,'记录山谷的历史，开启每年的观星节']
]
const names=['小满','阿澈','麦子','铃兰','岩松','桃枝','青禾','星野','冬青','小夏','谷雨','云川']
const traits=['热心','好奇','勤劳','浪漫','踏实','开朗','温柔','独立','细心','活泼','耐心','沉静']
const jobs=['采集者','学者','农夫','诗人','木匠','园丁','渔夫','探险家','木匠','采集者','农夫','学者']
const verb={farm:'照料庄稼',fish:'河边钓鱼',wood:'收集木材',learn:'研究新技艺',chat:'找人聊天',eat:'吃点东西',rest:'休息',walk:'四处散步',build:'参与建造',sleep:'回家睡觉',market:'交换食物'}
const activity={farm:'在田里劳作',fish:'在河边钓鱼',wood:'在整理木材',learn:'在做研究',chat:'在聊天',eat:'在吃饭',rest:'在树下休息',walk:'在欣赏风景',build:'在忙着建造',sleep:'在睡觉',market:'在赶集'}
const wishes={farm:'收获一篮新鲜蔬菜',wood:'为村庄攒一批木材',fish:'钓一条大鱼',learn:'弄懂一个新问题',chat:'和朋友说说心里话',walk:'发现一处好风景',build:'给村子添一座新建筑',market:'交换些好吃的'}
const talents=['walk','learn','farm','learn','wood','chat','fish','walk','wood','chat','farm','learn']
const spots={farm:[[-217,-10],[-186,-24],[264,61],[-234,-24]],wood:[[-92,-35],[-153,-33],[208,-13],[-175,56],[75,74]],fish:[[120,35],[100,-30],[165,-30],[215,55],[140,70]],learn:[[-43,-46],[12,-43],[49,47],[-67,41]],walk:[[72,42],[-110,51],[-52,78],[11,-55],[199,39],[-157,-19],[90,-16]],rest:[[-82,65],[33,74],[-97,-30],[1,-59]],eat:[[-17,25],[14,6],[-30,14],[7,29]],market:[[-145,65],[-135,61]]}
let S
function random(){S.seed=(Math.imul(S.seed,1664525)+1013904223)>>>0;return S.seed/4294967296}
function choose(a){return a[Math.floor(random()*a.length)]}
const day=(n=S.time)=>Math.floor(n/1440)+1, hour=(n=S.time)=>n%1440/60
const clockText=n=>[Math.floor(n/60)%24,n%60].map(v=>String(v).padStart(2,'0')).join(':')
const seasons=['春','夏','秋','冬'],phase=()=>seasonNumber()%4
function news(msg,kind='star',id=-1,time=S.time){
 S.log.unshift({time,msg,kind,id});S.log.length=Math.min(S.log.length,180)
}
function memory(p,msg,time=S.time,details={}){p.mem.unshift({time,msg,...details});if(p.mem.length>24)p.mem.pop()}
function makePerson(id,x,y,task,duration){
 return {id,x,y,task,left:duration,path:[],direction:1,hunger:65+id%4*7,energy:82-id%3*6,social:62+id%4*6,wish:talents[id],friends:{},encounters:{},mem:[],skills:{},joy:8,met:-1,last:'',finished:0}
}
function newWorld(){
 S={time:500,seed:Date.now()>>>0,wood:28,food:46,lore:8,level:0,work:0,people:[],log:[],last:Date.now(),rate:1,labels:true,away:true,volume:false,records:[],fest:0}
 ;[[-51,4,'walk'],[45,-27,'learn'],[-205,-13,'farm'],[62,51,'walk'],[-114,-21,'wood'],[-87,36,'rest'],[120,35,'fish'],[196,10,'walk']].forEach(([x,y,a],i)=>{
  const p=makePerson(i,x,y,a,15+(i*13)%47)
  S.people.push(p);memory(p,'在苔风谷安下了家。',370+i)
 })
 for(let [a,b,val] of [[0,4,32],[1,7,26],[2,6,38],[3,5,45],[2,4,11],[0,5,17],[1,3,8]]){S.people[a].friends[b]=S.people[b].friends[a]=val}
 news('八位居民在苔风谷安下了家。','village',-1,370)
 news('铃兰和桃枝成为了朋友。','heart',3,457)
 memory(S.people[3],'桃枝喜欢我写的诗，我们成了朋友。',457);memory(S.people[5],'听铃兰念了一首春天的诗。',457)
 news('岩松为村子带回了 6 份木材。','log',4,476);memory(S.people[4],'找到了适合砌井架的木材。',476)
 news('麦子在西边的田里播下了种子。','sprout',2,495);memory(S.people[2],'播下了第一批种子，期待丰收。',495)
}
function mood(p){return clamp(round((p.energy+p.hunger+p.social)/3+p.joy),0,100)}
function relation(v){return v>=80?'挚友':v>=40?'朋友':'相识'}
function status(p){
 let a=p.task
 return p.path.length?'去'+verb[a]:a==='chat'&&p.met>=0?'和'+names[p.met]+'聊天':a==='build'?'在修建'+(projects[p.goal]?.[0]||'村庄'):activity[a]
}
function home(p){return townHome(p)}
// Pathfinding on a sparse grid. Banks are only connected at bridges.
const step=5,paths18=new Map()
// A five-unit grid covers the three villages, including the lake margins.
const nav18=new Int8Array(481*101),visited18=new Uint32Array(nav18.length)
let search18=0
function cell18(x,y){
 return Math.abs(x)<=1200&&Math.abs(y)<=250?(x/step+240)*101+y/step+50:-1
}
function passable(x,y,id=cell18(x,y)){
 if(id<0)return false
 if(nav18[id])return nav18[id]===1
 const ok=Math.abs(x)>480?outerPassable(x,y):Math.abs(x)<=295&&Math.abs(y)<=211&&
 (Math.abs(x-river(y))>widthAt(y)+3||bridges.some(b=>Math.abs(b-y)<=6))&&
 !houses.some(([a,b])=>Math.abs(x-a)<26&&y>b-37&&y<b+4)&&
 !scenery.some(o=>Math.abs(x-o.x)<8&&y>o.y-15&&y<o.y+2)
 nav18[id]=ok?1:-1;return ok
}
function route(p,x,y){
 const X=round(x/step)*step,Y=round(y/step)*step
 let start={x:round(p.x/step)*step,y:round(p.y/step)*step,d:0,f:0},queue=[start],seen=0,best=start,dist=Infinity
 // Village obstacles are static. Each traveller consumes their own stack with pop().
 const cacheKey=[start.x,start.y,X,Y].join(',')
 const cached=paths18.get(cacheKey)
 if(cached)return cached.slice()
 if(++search18>0xffffffff){visited18.fill(0);search18=1}
 while(queue.length&&seen<1600){
  let i=0
  for(let j=1;j<queue.length;j++)if(queue[j].f<queue[i].f)i=j
  let q=queue[i];queue[i]=queue[queue.length-1];queue.pop()
  let key=cell18(q.x,q.y)
  if(visited18[key]===search18)continue
  visited18[key]=search18;seen++
  let h=Math.hypot(q.x-X,q.y-Y)
  if(h<dist){best=q;dist=h}
  if(h===0||h<=5&&!passable(X,Y))break
  for(let a of [-5,0,5])for(let b of [-5,0,5]){
   let u=q.x+a,v=q.y+b
   const id=cell18(u,v)
   if(visited18[id]===search18||!passable(u,v,id))continue
   let d=q.d+(a*b?7:5)
   queue.push({x:u,y:v,d,f:d+1.25*Math.hypot(u-X,v-Y),prev:q})
  }
 }
 let path=[]
 while(best.prev){path.push([best.x,best.y]);best=best.prev}
 if(path.length<=100){
  if(paths18.size>=1536)paths18.delete(paths18.keys().next().value)
  paths18.set(cacheKey,path.slice())
 }
 return path
}
function plan(p){
 const village=ledger(p.town)
 let task='sleep',i=p.id,night=hour()>=22||hour()<6
 if(!night){
  let score={eat:90-p.hunger,rest:84-p.energy,chat:71-p.social,wood:10,farm:9,fish:7,learn:10,walk:9}
  if(village.food<locals(p.town).length*3){score.farm+=12;score.fish+=12}
  if(village.level>=2)score.market=6
  if(village.level<projects.length){
   const [,,,w,l]=projects[village.level]
   if(village.wood>=w&&village.lore>=l)score.build=34
   else if(village.wood<w)score.wood+=6
   else score.learn+=10
  }
  score[gift(p)]+=11
  // Personality and recollections modify competing motives.
  const tendency=[
   {chat:11,build:5},{learn:11,walk:6},{farm:9,rest:-5},{walk:10,chat:5},
   {wood:8,build:10},{chat:14,market:7},{chat:7,fish:7},{walk:14,chat:-10},
   {build:9,learn:7},{chat:10,walk:9},{fish:10,farm:5},{learn:10,chat:-6}
  ][p.trait]
  for(let [a,v] of Object.entries(tendency))if(a in score)score[a]+=v
  const promise=p.mem.find(m=>m.promised&&S.time-m.time<1000&&!m.kept)
  if(promise)score[promise.promised]+=22
  if(p.mem.some(m=>m.dispute&&S.time-m.time<200))score.walk+=12
  divineMotive(p,score);civicMotive(p,score)
  if(p.partner&&S.time-(p.encounters[lookup(p.partner)?.id]||0)>600)score.chat+=11
  if(p.town===1)score.wood+=5
  if(p.town===2)score.farm+=5
  if(p.wish in score)score[p.wish]+=11
  if(p.task in score)score[p.task]-=14
  if(p.idea17){if(p.hunger>=24&&p.energy>=16&&Object.hasOwn(score,p.idea17))score[p.idea17]+=65;delete p.idea17}
  if(p.hunger<24)score.eat=100
  if(p.energy<16)score.rest=110
  let high=-Infinity
  for(let a in score){
   let v=score[a]+random()*26
   if(v>high){high=v;task=a}
  }
 }
 let dest,partner
 if(task==='chat'){
  let candidates=locals(p.town).filter(o=>o.id!==i&&!o.path.length&&o.task!=='sleep'&&o.task!=='chat'&&o.left>5)
  let max=-Infinity
  for(let o of candidates){
   let past=p.mem.find(m=>m.withId===o.id&&S.time-m.time<1440)
   let v=(p.partner===o.uid?25:0)+random()*60+(past?.dispute?-48:past?9:0)+(p.friends[o.id]||0)*.32-Math.hypot(o.x-p.x,o.y-p.y)*.21-(o.id===p.met?34:0)
   if(v>max){max=v;partner=o}
  }
  if(partner){
   p.met=partner.id;dest=[partner.x+(partner.x>p.x?-15:15),partner.y+3]
  }else task=choose(['walk','farm','learn'])
 }
 if(task==='build'){let [,x,y]=projects[village.level];if(p.town){[x,y]=localProjects[village.level];x+=centers[p.town]}dest=[x+(i%3-1)*10,y+9];p.goal=village.level}
 if(task==='sleep')dest=home(p)
 if(!dest){
  let places=spots[task]
  if(task==='learn'&&village.level>=3&&random()<.65)places=[[-200,-73]]
  if(task==='market'&&village.level>=5&&random()<.5)places=[[226,74]]
  if(p.town)places=villageSpots[task].map(([x,y])=>[x+centers[p.town],y])
  const free=places.filter(([x,y])=>!S.people.some(o=>(o.x-x)**2+(o.y-y)**2<196))
  dest=choose(free.length?free:places)
 }
 if(!night&&p.plans18)decidePlan18(p,task)
 p.task=task;p.path=route(p,...dest);p.left=30+Math.floor(random()*38)
 if(partner)partner.left=Math.max(partner.left,Math.ceil(p.path.length*2.5)+10)
}
function socialize(p,o){
 let val=p.friends[o.id]||0,newVal=Math.min(100,val+12+Math.floor(random()*14)+(ledger(p.town).level>=5?6:0))
 p.encounters[o.id]=o.encounters[p.id]=S.time
 const dispute=val>=15&&random()<((p.trait===7||o.trait===7)?.15:.075)*S.laws.conflict*(S.tone===3?1.9:1)
 if(dispute){
  covenant(p,'fight');covenant(o,'fight')
  p.friends[o.id]=o.friends[p.id]=Math.max(1,val-16)
  p.social=Math.min(100,p.social+12);p.joy=0;o.joy=0
  let reason=choose(['为了谁先用农具拌了嘴','对新路该修在哪儿意见不合','为了钓鱼的位置起了争执'])
  news(names[p.id]+'和'+names[o.id]+reason+'。','people',p.id)
  for(let [a,b] of [[p,o],[o,p]])memory(a,'和'+names[b.id]+reason+'，想先静一静。',S.time,{withId:b.id,dispute:true})
  bond(p,o,true);mediate(p,o);return
 }
 covenant(p,'chat');covenant(o,'chat')
 divineTalk(p,o)
 p.friends[o.id]=o.friends[p.id]=newVal
 bond(p,o)
 if(val<80&&newVal>=80)for(let [a,b] of [[p,o],[o,p]])milestone(a.uid,'和'+names[b.id]+'成为挚友。')
 p.social=o.social=100;p.joy+=4;o.joy+=4
 const topic=choose(['聊起了小时候的梦想','约好一起去钓鱼','分享了刚烤好的面包','讨论了村子的未来','给对方讲了一个笑话','一起听了会儿风声','交换了种菜的诀窍'])
 let story=p.mem.find(m=>m.withId===o.id)?.dispute?'和解了':val<40&&newVal>=40?'成为了朋友':val<80&&newVal>=80?'成为了挚友':topic
 news(names[p.id]+'和'+names[o.id]+story+'。','heart',p.id)
 for(let [a,b] of [[p,o],[o,p]])memory(a,'和'+names[b.id]+story+'。',S.time,{withId:b.id,promised:story.includes('钓鱼')?'fish':story.includes('种菜')?'farm':''})
}
function complete(p){
 const village=ledger(p.town)
 let i=p.id,a=p.task,n=names[i],msg='',kind='star',amount=2+Math.floor(random()*3)+(p.skills[a]>=6?1:0)
 if(a==='sleep'){p.energy=100;return}
 if(a==='wood'){amount+=village.level>=4?3:0;village.wood+=amount;msg='采集了 '+amount+' 份木材';kind='log'}
 if(a==='farm'||a==='fish'){
  amount+=a==='farm'?(village.level>=1?2:1)+(phase()===2?2:phase()===3?-2:0):0
  if(a==='farm'){
   if(weather()==='rain')amount+=2
   if(weather()==='drought')amount=Math.max(0,amount-4)
   if(S.divine.bless>S.time)amount+=5
  }
  amount=Math.max(0,round(amount*S.laws.yield*(S.tone===0?1.22:S.tone===1?.75:1)))
  village.food+=amount;msg=(a==='farm'?'收获了 ':'钓到了 ')+amount+(a==='farm'?' 份蔬菜':' 条鱼');kind=a==='farm'?'wheat':'fish'
 }
 if(a==='market'){village.food+=2;msg='在集市换到了两块面包';kind='wheat'}
 if(a==='learn'){
  let k=(village.level>=3?4:2)+(policy(p.town)===1?1:0);village.lore+=k;msg=choose(['记录了星星的位置','画了一张河道图','研究了种子的萌发','改进了农具的设计','学会了辨认草药'])+'，知识 +'+k;kind='book'
 }
 if(a==='walk'){p.joy+=6;msg=choose(['找到了野生的莓果','看见松鼠在藏松果','在路边捡到漂亮的石头','发现了一条林间小径']);if(msg.includes('莓果'))village.food+=2;kind='sprout'}
 if(a==='rest'){p.energy=100;p.joy+=3}
 if(a==='eat'){let k=Math.min(2,village.food);p.hunger=Math.min(100,p.hunger+(k?40*k:35));village.food-=k;if(!k)msg='在林间找了些野果充饥'}
 if(a==='build'&&p.goal===village.level){
  const [name,,,w,l]=projects[village.level]
  if(village.wood<w||village.lore<l){finishPlan18(p,a,'材料或知识不足，未能开工');return}
  village.work++;msg='为'+name+'出了份力';kind='village'
  if(village.work>=3+village.level){
   village.level++;village.work=0;village.wood-=w
   S.records.push({time:S.time,msg:titles(p.town)+'的'+name+'落成'})
   milestone(p.uid,'参与了'+name+'的落成。')
   news(titles(p.town)+'的居民合力建成了'+name+'！','village',i)
   for(let o of locals(p.town)){memory(o,'亲眼见证了'+name+'落成！');o.joy+=10}
   msg=''
  }
 }
 if(p.plans18)finishPlan18(p,a,msg||(a==='chat'?'结束了交谈':a==='build'?'工程已完工':''))
 divineResult(p,a)
 let vow=p.mem.find(m=>m.promised===a&&!m.kept&&S.time-m.time<1000)
 if(vow){vow.kept=true;p.joy+=5;memory(p,'想起了和'+(vow.former||names[vow.withId])+'的约定，今天特地去'+verb[a]+'。')}
 if(a===p.wish){if(p.finished===0||p.finished%20===19)milestone(p.uid,'实现心愿 · '+wishes[a]);p.joy+=8;p.finished++;p.wish=choose(['farm','chat','learn','wood','fish','walk',gift(p)])}
 p.skills[a]=(p.skills[a]||0)+1
 if(msg){memory(p,msg+'。');if(random()<(p.town?.12:.65)||a==='build')news(n+msg+'。',kind,i)}
 p.joy=Math.min(23,p.joy)
}
function tick(){
 S.time++
 if(S.time%1440===0&&request18&&!request18.ans)cancelAmbient18()
 divineTick();politicsTick();continentalTick()
 if(S.time%1440===360){
  think17()
  for(let p of S.people)for(let [id,v] of Object.entries(p.friends)){
   if(+id<=p.id||S.time-(p.encounters[id]||0)<2880)continue
   let o=S.people[id],next=Math.max(1,v-3)
   p.friends[id]=o.friends[p.id]=next
   if(v>=40&&next<40)for(let [a,b] of [[p,o],[o,p]])memory(a,'好久没见到'+names[b.id]+'，有些疏远了。')
  }
  if(day()>1&&seasonDay()===0&&phase()===0){
   let bonds=[]
   for(let p of S.people)for(let [id,v] of Object.entries(p.friends))if(p.id<+id)bonds.push([p.id,+id,v])
   if(!bonds.length)bonds.push([0,1,0])
   let [a,b]=bonds.sort((a,b)=>b[2]-a[2]||((S.people[b[0]].encounters[b[1]]||0)-(S.people[a[0]].encounters[a[1]]||0)))[0]
   let custom=choose(['春日茶会','河灯会','松果集市','丰收宴','山谷诗会','花种交换会'])
   let msg=names[a]+'和'+names[b]+'发起了'+custom
   S.records.push({time:S.time,msg});news(msg+'。','heart',a)
   for(let p of S.people){memory(p,'参加了'+custom+'。');p.social=100}
  }
  news('第 '+day()+' 天，'+seasons[phase()]+'日的清晨到了。','sun')
  if(S.level>=2&&locals(0).length<12&&S.immigrants<4&&S.food>=15&&S.laws.arrival&&day()%S.laws.arrival===0){
   let i=S.people.length,r=8+S.immigrants++;addAdult(0,firstNames[r],r,[1,5,5,3][r-8]);S.food-=5;news('新居民'+names[i]+'搬进了山谷！','people',i);S.records.push({time:S.time,msg:names[i]+'来到山谷'})
  }
  if(S.level===6&&seasonDay()===0&&phase()===0){S.fest++;news('全村迎来了第 '+S.fest+' 届观星节！','star');for(let o of S.people){memory(o,'在星辰塔看了流星雨。');o.joy=22}}
 }
 for(let p of S.people){
  p.bored=Math.min(100,p.bored+.115)
  let asleep=p.task==='sleep'&&!p.path.length
  p.energy=clamp(p.energy+(asleep?.4:-.085),0,100);p.hunger=Math.max(0,p.hunger-(asleep?.04:.131));p.social=Math.max(0,p.social-(asleep?.01:.086));p.joy=Math.max(0,p.joy-.014)
  if(asleep){if(hour()>=6&&hour()<22){complete(p);plan(p)}continue}
  if(p.path.length){
   let [x,y]=p.path[p.path.length-1],d=Math.hypot(x-p.x,y-p.y),speed=p.sick>S.time?1.5:weather()==='snow'?1.95:2.65
   if(x!==p.x)p.direction=x>p.x?1:-1
   if(d<=speed){p.x=x;p.y=y;p.path.pop()}
   else{p.x+=(x-p.x)*speed/d;p.y+=(y-p.y)*speed/d}
   if(!p.path.length&&p.task==='chat'){
    let o=S.people[p.met]
    if(Math.hypot(o.x-p.x,o.y-p.y)<26&&o.task!=='sleep'){
     socialize(p,o);p.direction=p.x<o.x?1:-1;o.direction=-p.direction;o.left=Math.max(o.left,25);p.left=25
    }else p.task='walk'
   }
  }else if(--p.left<=0){complete(p);plan(p)}
 }
}
