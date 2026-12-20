// Seat shares are recalculated from occupations, wealth, education and unrest.
// Each law's five preference weights are independent of the ruling coalition.
const groups13=['乡土派','工人会','工商会','学社','军务派']
const groupColors13=['#9fc484','#e78473','#f3c36c','#70bed7','#ab9fea']
const groupAim13=['粮价稳定、乡村有活干','提高工资和劳动保障','低税、低成本、扩大通商','办学、识字和研究','足额军费与军需']
const laws13=[
 ['劳工制度',[
  ['自由雇佣','用工成本低，工人的保障较少。',[1,-2,2,-1,0]],
  ['工时保障','工薪生活提高，削减罢工压力，财政每日承担劳动保障金。',[-1,3,-2,1,-1]]]],
 ['教育制度',[
  ['私塾教育','维持现有教育支出。',[2,-1,1,-2,0]],
  ['公共教育','识字增长加快 80%，增加学堂经费。',[-2,2,-1,3,0]]]],
 ['关税制度',[
  ['自由贸易','民间进口免税，更容易获得低价原料。',[-2,0,2,2,-1]],
  ['平衡关税','民间进口征收 7.5% 关税。',[0,0,0,0,0]],
  ['保护关税','民间进口征收 16% 关税，保护本国生产。',[2,1,-1,-2,2]]]],
 ['社会保障',[
  ['宗族互助','只保留预算中的临时救济。',[2,-2,1,-1,0]],
  ['济困公金','提高居民生活和抗冲击能力，增加固定支出。',[-1,3,-2,2,-1]]]],
 ['征税制度',[
  ['比例税','保留更多企业盈余，可用于民间投资。',[0,-1,2,0,1]],
  ['累进税','增加 11.5% 税收，减慢私人投资积累，减轻社会不满。',[0,3,-3,2,-1]]]]
]
const docket13=[
 ['面包铺前的长队','粮价又涨了。街坊要求王廷开仓，农庄主担心贱卖伤农。','开仓赈济','由商人调剂','拨 600 军粮补入市场；不满下降 6。','工商会好感上升，居民不满上升 3。'],
 ['轮班的争议','织工想缩短夜班，商会说一笔外地订单就要交货。','补贴轮休','赶工交货','支出 320 金；工人好感上升，不满下降 5。','收到 220 金；工人好感下降，不满上升 6。'],
 ['工艺夜校','学徒准备在仓库办夜校，几位师傅愿意义务授课。','购置教材','由行会出资','支出 280 金；识字率增加 3，当前研究推进 5 点。','工商会好感增加 6，民间投资增加 100 金。'],
 ['穿过麦田的铁轨','测量员把木桩钉进麦田，佃户要求补偿，货主要求尽快通车。','安置佃户','先运货物','支出 260 金；乡土派好感增加 9，不满下降 4。','获得 4 批工具；乡土派好感下降 7。'],
 ['烟囱下的白床单','河岸的住户联名递交了沾满煤灰的布，要求工坊承担清洁费用。','安装滤网','暂缓治理','支出 390 金，所有本土城市污染下降 14。','实业投资增加 140 金，居民不满上升 5。'],
 ['前线的靴子','军需官想征用纺织厂的一批成衣，冬天却快到了。','按市价征购','留给街坊','支出 180 金与 3 批成衣，增援 120 名士兵。','不满下降 3，军务派好感下降 5。']
]
function shares13(arr,total=100){
 let sum=arr.reduce((a,b)=>a+b,0)||1,real=arr.map(v=>v/sum*total),base=real.map(Math.floor)
 let order=real.map((v,i)=>i).sort((a,b)=>real[b]-base[b]-(real[a]-base[a]))
 let left=total-base.reduce((a,b)=>a+b,0)
 for(let i=0;i<left;i++)base[order[i%order.length]]++
 return base
}
function coalition13(m){
 let clout=m.bloc.reduce((v,g)=>v+m.seats[g],0),split=0
 for(let i of m.bloc)for(let j of m.bloc)if(i<j&&((i===1&&j===2)||(i===0&&j===3)))split+=12
 m.legit=round(clamp(clout*1.15+9-m.anger*.14-split,1,100))
}
function amend13(n,i){
 let m=n.cab
 if(!here13(n)||m.power<8||!groups13[i]||m.bill)return
 if(m.bloc.includes(i)){if(m.bloc.length<=1)return;m.bloc=m.bloc.filter(v=>v!==i)}
 else{if(m.bloc.length>=3)return;m.bloc.push(i)}
 m.power-=8;coalition13(m)
 post13(n,'组阁','新内阁由'+m.bloc.map(k=>groups13[k]).join('、')+'组成，正当性 '+m.legit+'。')
}
function division13(m,k,j,heard=[]){
 let choices=laws13[k][1],now=choices[m.politics[k]],next=choices[j]
 return m.seats.map((seats,g)=>{
  let affinity=(next[2][g]-now[2][g])*.099
  let base=.41+(m.mood[g]-50)*.003+(m.bloc.includes(g)?.085:-.03)+(m.legit-50)*.0013
  return round(seats*clamp(base+affinity+(heard.includes(g)?.36:0),.02,.99))
 })
}
const countVotes13=arr=>arr.reduce((a,b)=>a+b,0)
function propose13(n,k,j){
 let m=n.cab
 if(m.bill||m.cool>day()||m.power<15||!laws13[k]?.[1][j]||m.politics[k]===j)return
 m.bill={k,j,at:day(),end:day()+(m.legit>=55?5:7),heard:[]}
 m.power-=15
 post13(n,'提案','「'+laws13[k][1][j][0]+'」进入议程，第 '+m.bill.end+' 天表决。')
}
function lobby13(n,g){
 let m=n.cab,b=m.bill
 if(!b||!groups13[g]||b.heard.includes(g)||b.heard.length>=2||m.power<12||n.gold<120)return
 b.heard.push(g);m.power-=12;pay13(n,-120,2)
 post13(n,'听证',groups13[g]+'出席了公开听证会，部分议员改变了态度。')
}
function finishBill13(n){
 let m=n.cab,b=m.bill,k=b.k,j=b.j,goal=laws13[k][1][j]
 let votes=countVotes13(division13(m,k,j,b.heard))
 if(votes>=51){
  m.politics[k]=j;m.passed++
  for(let i=0;i<5;i++)m.mood[i]=clamp(m.mood[i]+goal[2][i]*5,0,100)
  m.anger=clamp(m.anger+(goal[2][1]<0?4:-3),0,100)
  if(here13(n)){
   let towns=landsOf(n.id).filter(c=>c.capital||tracked12(c))
   for(let c of towns)trace12(c,28,'街口贴出了「'+goal[0]+'」的告示。'+['铺子里的人重新排起了轮班表。','孩子们在打听学堂何时开门。','商人又拨起了算盘。','邻居拿来了新抄的救济名录。','家里重新算了一遍账。'][k])
  }
 }else{m.anger=clamp(m.anger+3,0,100);m.power=Math.max(0,m.power-4)}
 m.vote=[day(),k,j,votes];m.cool=day()+3;m.bill=null
 post13(n,'表决','「'+goal[0]+'」以 '+votes+' 票赞成、'+(100-votes)+' 票反对'+(votes>=51?'通过。':'未获通过。'),true)
}
function petitionCost13(k){return [0,320,280,260,390,180][k]}
function affordPetition13(n,k){
 return n.gold>=petitionCost13(k)&&(k!==0||n.grain>=600)&&(k!==5||n.cab.stock[7]>=3)
}
function respond13(n,answer,late=false){
 let m=n.cab,p=m.petition
 if(!p)return
 let k=p.k,d=docket13[k],yes=answer===0
 if(yes&&!affordPetition13(n,k))return
 if(yes)pay13(n,-petitionCost13(k),2)
 let anger=(yes?[-6,-5,0,-4,-2,0]:[3,6,0,2,5,-3])[k]
 if(k===0){if(yes){n.grain-=600;m.stock[0]+=45}else m.mood[2]+=5}
 if(k===1){if(!yes)pay13(n,220,2);m.mood[1]+=yes?10:-9}
 if(k===2){
  if(yes){m.literacy=Math.min(98,m.literacy+3);if(m.topic>=0)m.science+=5}
  else{m.mood[2]+=6;m.private+=100}
 }
 if(k===3){m.mood[0]+=yes?9:-7;if(!yes)m.stock[5]+=4}
 if(k===4){if(yes){for(let c of landsOf(n.id))c.eco.smog=Math.max(0,c.eco.smog-14)}else m.private+=140}
 if(k===5){if(yes){m.stock[7]-=3;n.reserve+=120}else m.mood[4]-=5}
 m.mood=m.mood.map(v=>clamp(v,0,100));m.anger=clamp(m.anger+anger,0,100)
 let c=province(p.city),msg=(late?'限期已过，内阁决定':'内阁决定')+'「'+d[2+answer]+'」。'
 if(c.owner===n.id)trace12(c,28,'我们递交了关于「'+d[0]+'」的请愿。'+msg)
 post13(n,'请愿',c.name+' · '+d[0]+'。'+msg,false,c.id)
 m.petition=null;m.next=day()+7+n.id%4
}
function meet13(n,towns){
 let m=n.cab
 if(m.petition&&province(m.petition.city).owner!==n.id){m.petition=null;m.next=day()+2}
 if(m.petition&&m.petition.end<=day())respond13(n,1,true)
 if(!here13(n)||m.petition||day()<m.next)return
 let k=m.cover[0]<80?0:m.war?5:m.pollution>40?4:1+(day()+n.id*7)%4
 if(k===m.lastIssue)k=(k+2)%docket13.length
 let c=towns.find(c=>tracked12(c))||towns[(day()+n.id)%towns.length]
 m.lastIssue=k;m.petition={city:c.id,name:witnessName(c),k,end:day()+5}
 post13(n,'请愿',c.name+'的'+witnessName(c)+'送来请愿书「'+docket13[k][0]+'」。',true,c.id)
}
function assembly13(n,towns,initial){
 let m=n.cab,labor=m.jobs/(m.pop*.47)
 let workers=clamp(.1+labor*.45,.11,.6),scholars=.034+m.literacy*.0015,army=clamp(m.troops/m.pop,.035,.17)
 let merchants=.047+labor*.06
 m.groups=shares13([Math.max(.11,1-workers-scholars-army-merchants),workers,merchants,scholars,army],m.pop)
 for(let g=0;g<5;g++){
  let law=m.politics.reduce((sum,j,k)=>sum+laws13[k][1][j][2][g],0)
  let target=51+(m.solGroup[g]-15)*1.36+law*2.4+(m.bloc.includes(g)?6:0)-m.short*.24
  target+=[(m.price[0]-5)*2,(m.relief-1)*6,(2-m.tax)*7,(m.edu-1)*7,(m.arms-1)*9+(m.cover[9]-100)*.14][g]
  m.mood[g]=round(clamp(initial?target:m.mood[g]*.87+target*.13,3,98))
 }
 let seatWeights=m.groups.map((v,i)=>v*[.78,.75+m.literacy*.004,3.9,1.5+m.literacy*.009,2.5][i]*(.72+m.mood[i]/180))
 let fresh=shares13(seatWeights)
 let avg=m.groups.reduce((sum,q,i)=>sum+m.mood[i]*q,0)/m.pop
 if(initial||!m.voted||day()-m.voted>=14){
  m.change=fresh.map((s,g)=>initial?0:s-m.seats[g]);m.seats=fresh;m.voted=day()
  if(!initial&&!here13(n)&&!m.bill){
   let allies=charters13[n.nature][2]
   let weight=i=>m.seats[i]+(allies.includes(i)?6:0)+m.mood[i]*.05
   let ranking=[0,1,2,3,4].sort((a,b)=>weight(b)-weight(a))
   m.bloc=ranking.slice(0,2)
   if(m.bloc.reduce((s,g)=>s+m.seats[g],0)<46)m.bloc.push(ranking[2])
  }
  if(!initial&&here13(n))post13(n,'议会','议席重选，'+groups13[m.seats.indexOf(Math.max(...m.seats))]+'成为第一大派。')
 }
 coalition13(m)
 if(initial)return
 let pressure=25+(16-m.sol)*3.4+(55-avg)*.76+(55-m.legit)*.27+(m.war?8:0)+(m.tax-2)*5+(m.defaulted?20:0)+m.short*.33-(m.politics[0]?5:0)-(m.politics[4]?4:0)
 m.anger=round(clamp(m.anger*.85+pressure*.15,0,100))
 m.power=Math.min(100,m.power+Math.max(1,round(m.legit/23)))
 if(m.anger>=58&&m.strike+6<day()){
  m.strike=day()+4;n.stability=Math.max(0,n.stability-7)
  post13(n,'罢工','工坊停工抗议，四天内有效出勤下降 40%。',true)
 }else if(m.strike===day())post13(n,'复工','工坊恢复生产。')
 if(m.bill&&day()>=m.bill.end)finishBill13(n)
 meet13(n,towns)
}
function cabinetAI13(n,towns){
 let m=n.cab
 if(m.topic<0){
  let can=science13.map((v,i)=>i).filter(i=>!m.tech.includes(i)&&science13[i][2].every(j=>m.tech.includes(j)))
  if(can.length)m.topic=can[(n.id+day())%can.length]
 }
 if((day()+n.id)%7===0){
  m.tax=m.defaulted?4:n.gold<1300?3:m.anger>42&&n.gold>3800?1:2
  m.relief=m.anger>45&&n.gold>1100?2:1
  m.arms=m.war?2:m.defaulted||n.gold<500?0:1
  m.edu=m.defaulted?0:m.literacy<60&&n.gold>9800?2:1
  if(n.gold>3200&&!m.queues.length&&m.idle>14)invest13(n,towns,false)
  let k=(day()+n.id*3)%10
  if(m.tech.includes(0)&&m.stock[8]>3&&m.stock[3]>5&&m.price[k]>prices13[k]*1.1)m.method[k]=m.tech.includes(6)?2:1
  else if(m.price[8]>prices13[8]*1.45)m.method[k]=0
  if(m.credit>0&&n.gold>4500){let value=Math.min(600,m.credit);pay13(n,-value,1);m.credit-=value}
 }
 if(!m.bill&&m.power>=40&&day()>=m.cool&&(day()+n.id)%13===0){
  let k=(n.id+Math.floor(day()/13))%5,options=laws13[k][1]
  let desired=charters13[n.nature][1][k]
  if(k===0&&m.anger>35||k===1&&m.literacy<45&&n.gold>5500||k===3&&m.sol<13&&n.gold>3000||k===4&&m.credit>2200)desired=1
  let j=options.map((_,v)=>v).find(v=>v===desired&&v!==m.politics[k]&&countVotes13(division13(m,k,v))>=43)
  if(j!=null){
   propose13(n,k,j)
   if(m.bill&&n.gold>1000&&countVotes13(division13(m,k,j))<52){
    let before=division13(m,k,j),after=division13(m,k,j,[0,1,2,3,4])
    let swing=after.map((v,g)=>v-before[g])
    lobby13(n,swing.indexOf(Math.max(...swing)))
   }
  }
 }
}
function milestones13(m){
 let b=m.term
 return [['竣工一项工程',m.built>b.built],['完成一项研究',m.tech.length>b.tech||m.tech.length===8],['通过一项法案',m.passed>b.passed],['生产总值增长 8%',m.gdp>=b.gdp*1.08],['生活提高 1 点或达到 19',m.sol>=Math.min(19,b.sol+1)],['不满度低于 32',m.anger<32]]
}
function mandate13(n){
 let m=n.cab
 if(!m.term||day()-m.term.at<28)return
 let base=m.term,done=milestones13(m).filter(v=>v[1]).length
 m.prev=[day(),done,round((m.gdp/base.gdp-1)*100),fix13(m.sol-base.sol),m.jobs-base.jobs,m.passed-base.passed]
 m.score++;m.term=promise13(n)
 post13(n,'施政报告','第 '+m.score+' 期达成 '+done+'/6 项。生产总值 '+sign13(m.prev[2])+'%，生活水平 '+sign13(m.prev[3])+'。',true)
}

