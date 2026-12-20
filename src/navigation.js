// Flood from the ocean rim. A port must be within reach of open water, never just a lake.
const seaStep=20,seaW=CW/seaStep,seaH=CH/seaStep,seaTotal=seaW*seaH
const dockX=p=>(p%seaW)*seaStep+10,dockY=p=>Math.floor(p/seaW)*seaStep+10
const corridors=[
 [0,1,3],[0,2,1],[0,3,2],[0,4,3],[0,5,3],[0,6,2],[0,7,2],
 [1,2,2],[1,5,2],[1,7,1],[2,7,3],[2,3,3],[3,7,1],[3,4,2],[4,6,2],[5,6,3],[7,7,3]
]
const fleetTitles=['信风','青鸟','远星','南十字','逐日','长鲸','飞鱼','双桅','琉璃','望乡','晨曦','蓝月','星语','白浪','夜莺','银帆','回声','春潮','琥珀','晚霞','扬波','万里','雪雁','扬帆','新月','候鸟','归燕','龙骨','珊瑚','长夜','海萤','鱼鹰','珍珠','初雪','帆影','霞光','远望','逆风','鲸歌','寻梦']
function oceanMesh(){
 let water=new Uint8Array(seaTotal),queue=new Int32Array(seaTotal),tail=1
 for(let k=0;k<seaTotal;k++){
  let p=cellAt(dockX(k)-10,dockY(k)-10),ok=true
  for(let j=0;j<5&&ok;j++)for(let i=0;i<5;i++)if(geo.heights[p+i+colsMap*j]>=-.003){ok=false;break}
  if(ok)water[k]=1
 }
 water[0]=2
 for(let h=0;h<tail;h++){
  let k=queue[h]
  for(let n of [k-1,k+1,k-seaW,k+seaW]){
   if(water[n]!==1||Math.abs(k%seaW-n%seaW)>1)continue
   water[n]=2;queue[tail++]=n
  }
 }
 geo.water=water
 for(let c of S.continent.cities){
  let u=Math.floor(c.x/seaStep),v=Math.floor(c.y/seaStep),dist=125**2,dock=-1
  for(let j=v-6;j<=v+6;j++)for(let i=u-6;i<=u+6;i++){
   let p=i+seaW*j
   if(i<0||i>=seaW||water[p]!==2)continue
   let cost=(dockX(p)-c.x)**2+(dockY(p)-c.y)**2
   if(cost<dist){dock=p;dist=cost}
  }
  if(dock>=0)geo.coast.push({id:c.id,region:c.region,dock,dist:Math.sqrt(dist),used:0,owner:c.owner})
 }
}
function openPass(a,b,clearance=0){
 const dx=b[0]-a[0],dy=b[1]-a[1],n=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy)))||1
 for(let i=0;i<=n;i++){
  let x=a[0]+i*dx/n,y=a[1]+i*dy/n
  if(fieldAt(x,y)>=-.002||clearance&&(fieldAt(x+clearance,y)>=-.002||fieldAt(x-clearance,y)>=-.002||fieldAt(x,y-clearance)>=-.002||fieldAt(x,y+clearance)>=-.002))return false
 }
 return true
}
function oceanPath(a,b){
 let prev=new Int32Array(seaTotal),queue=new Int32Array(seaTotal),tail=1
 prev.fill(-1);queue[0]=prev[a]=a
 for(let h=0;h<tail&&prev[b]<0;h++){
  let p=queue[h],i=p%seaW
  for(let offset of [1,-1,seaW,-seaW,seaW+1,seaW-1,1-seaW,-1-seaW]){
   let n=p+offset
   if(geo.water[n]!==2||prev[n]!==-1||Math.abs(n%seaW-i)>1)continue
   if(Math.abs(offset)!==1&&Math.abs(offset)!==seaW&&(geo.water[p+n%seaW-i]!==2||geo.water[p+Math.sign(offset)*seaW]!==2))continue
   prev[n]=p;queue[tail++]=n
  }
 }
 if(prev[b]<0)return []
 let pts=[]
 for(let p=b;;p=prev[p]){
  pts.push([dockX(p),dockY(p)])
  if(p===a)break
 }
 pts.reverse()
 let result=[pts[0]]
 for(let i=0;i<pts.length-1;){
  let j=pts.length-1
  while(j>i+1&&!openPass(pts[i],pts[j],6))j--
  result.push(pts[j]);i=j
 }
 return result
}
function chartLanes(w){
 oceanMesh()
 let usedBy=new Uint16Array(w.states.length),pairs=new Set(),docks=new Map()
 for(let [i,j,total] of corridors){
  let choices=[]
  for(let a of geo.coast)if(a.region===i)for(let b of geo.coast)if(b.region===j&&a.owner!==b.owner){
   let d=Math.hypot(dockX(a.dock)-dockX(b.dock),dockY(a.dock)-dockY(b.dock))
   if(d<90)continue
   let key=Math.min(a.owner,b.owner)*100+Math.max(a.owner,b.owner)
   choices.push({a,b,key,cost:d+(a.dist+b.dist)*2.3})
  }
  for(let k=0;k<total;k++){
   let best=null,price=Infinity
   for(let opt of choices){
    let {a,b,key}=opt
    if(pairs.has(key)||docks.has(a.dock)&&docks.get(a.dock)!==a.id||docks.has(b.dock)&&docks.get(b.dock)!==b.id)continue
    let d=opt.cost+(a.used+b.used)*1100+(usedBy[a.owner]+usedBy[b.owner])*240
    if(d<price){price=d;best=opt}
   }
   if(!best)break
   let {a,b,key}=best,track=oceanPath(a.dock,b.dock)
   if(track.length<2)continue
   pairs.add(key);a.used++;b.used++;usedBy[a.owner]++;usedBy[b.owner]++
   docks.set(a.dock,a.id);docks.set(b.dock,b.id)
   let e=ensureEdge(a.owner,b.owner,true)
   e.trust=wr(51)+4
   let r={id:w.lanes.length,a:a.id,b:b.id,track,ship:null,ready:S.time,storm:0,calm:0,cycles:0,earn:0,last:'海图新绘，两港开始互市。'}
   w.lanes.push(r)
  }
 }
}
function buildShipping(w,upgrade){
 if(upgrade)chartLanes(w)
 if(!w.ages&&typeof roundEarth==='function')roundEarth(w)
 geo.ports=new Map()
 geo.paths=w.lanes.map(r=>{
  let d=[0],pts=r.track
  for(let i=1;i<pts.length;i++)d.push(d.at(-1)+Math.hypot(r.wrap?worldDx(pts[i][0]-pts[i-1][0]):pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]))
  for(let [id,point] of [[r.a,pts[0]],[r.b,pts.at(-1)]]){
   if(!geo.ports.has(id))geo.ports.set(id,{point,routes:[]})
   geo.ports.get(id).routes.push(r.id)
  }
  return d
 })
 if(upgrade){
  for(let r of w.lanes)sailOut(r,true)
  const r=w.lanes.find(l=>province(l.a).region===5&&province(l.b).region===6)
  if(r){let e=laneTreaty(r);e.trust=-61;mobilize(e,province(r.b).owner,r)}
 }
}
const laneLength=r=>geo.paths[r.id].at(-1)
const sailingTime=r=>round(670+laneLength(r)*1.45)
const activeRoute=id=>S.continent.lanes[id]
function laneTreaty(r){
 let a=province(r.a).owner,b=province(r.b).owner
 return a===b?null:pairOf(a,b)
}
function routePosition(r,f){
 let d=geo.paths[r.id],s=d.at(-1)*clamp(f,0,1),k=1
 while(k<d.length-1&&d[k]<s)k++
 let a=r.track[k-1],b=r.track[k],t=(s-d[k-1])/(d[k]-d[k-1]||1)
 let dx=r.wrap?worldDx(b[0]-a[0]):b[0]-a[0]
 return {x:(a[0]+dx*t+CW)%CW,y:a[1]+(b[1]-a[1])*t,dir:dx<0?-1:1}
}
const shipProgress=q=>clamp((S.time-q.at)/((q.arrive??q.end)-q.at),0,1)
function shipLocation(r,q){
 let f=shipProgress(q),forward=q.from===r.a,pos=routePosition(r,forward?f:1-f)
 if(!forward)pos.dir*=-1
 return pos
}
const seaBlocked=r=>laneTreaty(r)?.war||r.storm>S.time&&r.calm<=S.time
function shippingNews(r,msg,major=false){
 let w=S.continent
 r.last=msg;w.portLog.unshift({id:r.id,time:S.time,msg})
 if(w.portLog.length>48)w.portLog.pop()
 if(major)worldLine('航海',msg,r.b)
}
function sailOut(r,first=false){
 let c=province(r.a),d=province(r.b)
 if(c.owner!==d.owner)ensureEdge(c.owner,d.owner,true)
 if(seaBlocked(r)||laneTreaty(r)?.trust< -33)return
 let a=nation(c.owner),b=nation(d.owner)
 if((Math.abs(a.grain-b.grain)>4500?b.grain>a.grain:wr(2)))[c,d]=[d,c]
 a=nation(c.owner);b=nation(d.owner)
 let fast=r.calm>S.time||S.continent.seaLaw==='winds'
 let minutes=round(sailingTime(r)*(fast?.66:1)*(a.focus===1?.86:1)*(c.region===1&&phase()===3?1.27:1))
 let at=first?S.time-round(minutes*(.05+worldRandom()*.86)):S.time
 let grain=a.grain>4500&&b.grain<a.grain-2800?Math.min(1100,round(a.grain*.11)):0
 a.grain-=grain
 let goods=grain?'谷物':locArea(c).goods,load=grain||120+wr(140)
 r.ship={from:c.id,to:d.id,at,end:at+minutes,flag:a.id,captain:wp(['林','齐','白','黎','余','周','方','云','叶','苏','夏','洛'])+wp(['海','野','云','朗','川','望','晴','枫','风','影']),goods,load,grain,loss:0,tested:false}
}
function seaDay(){
 let w=S.continent
 for(let r of w.lanes){
  let a=province(r.a),b=province(r.b)
  if(a.owner!==b.owner)ensureEdge(a.owner,b.owner,true)
  let risk=(phase()===1?8:4)*(w.climate==='wild'?2:w.climate==='calm'?.3:1)
  if(r.storm<=S.time&&r.calm<=S.time&&wr(100)<risk){
   r.storm=S.time+670+wr(1060);w.ocean.storms++
   if(r.ship){
    let q=r.ship,frac=shipProgress(q)
    q.end+=round(510*(1-frac));q.at-=round(510*frac);q.loss=.15+worldRandom()*.43
    shippingNews(r,'「'+fleetTitles[r.id]+'号」遭遇风暴，'+q.captain+'下令减载避浪。')
   }
  }
 }
}
function shippingTick(){
 let w=S.continent
 for(let r of w.lanes){
  let q=r.ship
  if(!q){if(S.time>=r.ready)sailOut(r);continue}
  if(S.time<q.end)continue
  let src=province(q.from),dst=province(q.to),a=nation(q.flag),b=nation(dst.owner),e=laneTreaty(r)
  let loss=q.loss,profit=round((a.nature===1?1.55:1)*(135+Math.min(240,laneLength(r)*.15))*(a.focus===1?1.35:1)*(e?.pact?1.25:1)*(1-loss))
  if(e?.war||src.owner!==q.flag||a.capital<0){
   if(a.capital>=0)a.grain+=round(q.grain*(1-loss))
   w.ocean.losses++;shippingNews(r,'「'+fleetTitles[r.id]+'号」因战事中止交易，离开'+dst.name+'。')
  }else{
   a.gold+=profit;b.gold+=round(profit*.48);b.grain+=round(q.grain*(1-loss))
   dst.supply=Math.min(100,dst.supply+(q.grain?24:5));src.trade+=profit;dst.trade+=round(profit*.48)
   r.cycles++;r.earn+=profit;a.merchants++;w.ocean.arrivals++;w.ocean.profit+=profit
   if(e){e.trade+=profit;if(e.trust<78&&wr(3)===0)e.trust++}
   let report='「'+fleetTitles[r.id]+'号」从'+src.name+'运来 '+round(q.load*(1-loss))+' 份'+q.goods+'，在'+dst.name+'卸货。'
   if(dst.soul&&r.cycles%3===1)witnessMemory(dst,10,src.id)
   shippingNews(r,report,!!q.grain&&b.grain<1500&&wr(3)===0)
   if((a.id<3||b.id<3)&&wr(3)===0)harbourEcho(a.id<3?a.id:b.id,report,q)
  }
  r.ship=null;r.ready=S.time+150+wr(280)
 }
}
