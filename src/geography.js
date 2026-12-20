
// The same raster drives shorelines, province hit testing, land borders and sea navigation.
const cellSize=4,colsMap=CW/cellSize,rowsMap=CH/cellSize,totalMap=colsMap*rowsMap
const cellAt=(x,y)=>Math.floor(x/cellSize)+colsMap*Math.floor(y/cellSize)
let geo
function generateTerrain(w){
 if(geo?.world===w)return
 let s=w.seed,heights=new Float32Array(totalMap),regionsAt=new Int8Array(totalMap)
 heights.fill(-1);regionsAt.fill(-1)
 geo={world:w,heights,regionsAt,ownership:new Int16Array(totalMap),bounds:[],coast:[],neighbors:[],paths:[]}
 for(let r of regions){
  let [l,t,rr,b]=r.box
  for(let y=Math.ceil(t/cellSize)*cellSize;y<b;y+=cellSize){
   let id=cellAt(0,y)
   for(let i=Math.ceil(l/cellSize);i<rr/cellSize;i++){
    let x=i*cellSize,warp=w.wild&&r.id&&!r.islands
    let h=warp?landform(x+noise(x,y,365,s+77)*109,y+noise(x,y,310,s+54)*84,s,r):landform(x,y,s,r),p=id+i
    if(warp){
     let edge=Math.min(x-l,rr-x,y-t,b-y)
     h=Math.min(h,(edge-22+noise(x,y,81,s+59)*26)/90)
     for(let k of r.crowns){let a=dynasties[k],dd=(x-a[2])**2+(y-a[3])**2;if(dd<8100)h=Math.max(h,.3-Math.sqrt(dd)*.004)}
    }
    if(h<=heights[p])continue
    heights[p]=h;regionsAt[p]=r.id
   }
  }
 }
 // Offshore volcanic chains, following the shelves rather than a rectangular island grid.
 for(let [zone,a,b,u,v,n] of [[1,1494,205,5,42,6],[1,3347,860,77,19,6],[1,2137,801,-31,38,5],
 [2,170,1420,67,19,7],[2,1295,178,38,27,4],[2,1120,1548,19,37,5],[3,246,1919,-7,62,6],[3,569,2641,-33,44,7],
 [3,2024,2354,-11,51,5],[4,2213,2381,45,33,5],[4,3840,3038,-64,13,7],[4,3726,2310,48,-42,6],
 [5,4072,284,-20,62,5],[5,5052,1523,48,28,8],[5,5675,1025,-10,-52,4],[6,4323,3013,47,-10,8],
 [6,5421,2780,43,37,5],[6,4511,1866,45,13,5],[0,3820,1196,23,52,8],[0,3919,1728,-31,46,6],
 [0,2461,2177,56,4,6],[0,2881,986,68,13,5],[7,1611,881,48,14,3],[7,1937,1823,42,29,4]]){
  for(let j=0;j<n;j++){
   let x0=round(a+u*j+scramble(a,j,s)*46),y0=round(b+v*j+scramble(j,b,s)*37),rad=24+scramble(x0,y0,s)*18
   for(let y=y0-72;y<=y0+72;y+=cellSize)for(let x=x0-72;x<=x0+72;x+=cellSize){
    if(x<24||x>CW-24||y<24||y>CH-24)continue
    let p=cellAt(x,y),h=(rad-Math.hypot(x-x0,y-y0))*.006+.08*noise(x,y,16,s+72)+.027*scramble(x,y,s)
    if(h>heights[p]){heights[p]=h;regionsAt[p]=zone}
   }
  }
 }
}
const fieldAt=(x,y)=>geo.heights[cellAt(x,y)]
const locArea=c=>regions[c.region]
function colonize(w){
 let taken=new Set([...w.cities.map(c=>c.name),...dynasties.map(a=>a[1])])
 const syllables=['','霜雪凛寒银冰冬北','树绿杉林木苔翠叶','金沙铜石日赤橙玉','莲荷秋桃潮玉月桂','天雾竹云青龙鸟鹿','炎赤黑岩火鸟星苍','鲸螺歌海月星屿雁']
 const roots='湖海镜林松湾川竹原岩川鹿角江星原石鹤塔山丘木泉鹭藤湾杉海琴山羽泉石水岭河谷风沙湖云'
 let nameFor=(r,end)=>{
  for(let i=0;i<100;i++){
   let name=wp(syllables[r])+wp(roots)+wp(end)
   if(!taken.has(name)){taken.add(name);return name}
  }
  return '新垦'+taken.size+end[0]
 }
 for(let r of regions.slice(1)){
  let sites=[]
  function town(x,y,t,capital=false){
   let id=w.cities.length,c={id,x,y,region:r.id,home:t,owner:t,capital,
    name:capital?dynasties[t][1]:nameFor(r.id,'城郡邑堡关镇府岭原渡'),
    urban:capital?33000+wr(36000):3700+wr(14500),hamlets:[],walls:capital?6:1+wr(4),
    supply:70+wr(30),loyalty:66+wr(30),guard:capital?1300+wr(1100):270+wr(600),product:wr(6),trade:0,events:[]}
   for(let j=0,k=2+wr(3);j<k;j++){
    let a=6.28*j/k+wr(9)/10,d=20+wr(15),u,v
    do{u=round(x+cos(a)*d);v=round(y+sin(a)*d);d-=4}while(fieldAt(u,v)<.02&&d>6)
    c.hamlets.push({name:nameFor(r.id,'村庄屯乡寨'),x:u,y:v,n:260+wr(1310)})
   }
   w.cities.push(c);sites.push(c)
   return id
  }
  for(let i of r.crowns){
   let [,name,x,y]=dynasties[i],id=town(x,y,i,true)
   w.states.push({id:i,king:rulerNames[i],birthright:id,capital:id,era:1,ascended:day(),rulerAge:10+wr(28),focus:founderFocus[i],gold:6100+wr(9100),grain:8800+wr(8400),reserve:2300+wr(2800),glory:0,stability:67+wr(24),income:0,edict:0})
  }
  const [l,t,rr,b]=r.box
  // Allocate coast towns as well as the interior, with increasingly permissive spacing on small islands.
  for(let tries=0;sites.length<r.count&&tries<60000;tries++){
   let x=l+wr(rr-l),y=t+wr(b-t),p=cellAt(x,y)
   if(geo.regionsAt[p]!==r.id||geo.heights[p]<.04)continue
   let distance=(r.islands?55:79)*(tries<2600?1:tries<7800?.81:tries<18000?.66:.48)
   if(sites.some(c=>(c.x-x)**2+(c.y-y)**2<distance**2))continue
   let near=-1,best=Infinity
   for(let i of r.crowns){
    let d=dynasties[i],cost=(x-d[2])**2+(y-d[3])**2
    if(cost<best){near=i;best=cost}
   }
   town(x,y,near)
  }
 }
}
function keepStraits(w){
 const {heights,regionsAt}=geo,straits=[]
 for(let k=colsMap;k<totalMap-colsMap;k++){
  if(heights[k]<.015)continue
  if(heights[k-1]>=.015&&regionsAt[k]!==regionsAt[k-1]||heights[k-colsMap]>=.015&&regionsAt[k]!==regionsAt[k-colsMap])straits.push(k)
 }
 for(let k of straits){
  for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){
   let p=k+i+j*colsMap
   heights[p]=Math.min(heights[p],-.07)
  }
 }
 // Imported 5.0 coast towns were sampled at twice the resolution of this chart.
 for(let c of w.cities){
  let k=cellAt(c.x,c.y)
  if(regionsAt[k]!==c.region||heights[k]<.015){
   for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
    let p=k+i+j*colsMap
    if(heights[p]<.015){heights[p]=.052;regionsAt[p]=c.region}
   }
   regionsAt[k]=c.region
  }
 }
}
function locateProvinces(w){
 keepStraits(w)
 let {ownership,neighbors,heights,regionsAt}=geo
 ownership.fill(-1)
 geo.bounds=w.cities.map(()=>[CW,CH,0,0]);geo.neighbors=neighbors=w.cities.map(()=>[])
 geo.areas=regions.map(r=>w.cities.filter(c=>c.region===r.id))
 const bins=new Map()
 for(let j=0;j<rowsMap;j++){
  for(let i=0;i<colsMap;i++){
   let p=j*colsMap+i
   if(heights[p]<.015)continue
   let x=i*cellSize,y=j*cellSize,r=regionsAt[p],index=(i>>5)+(j>>5)*64+r*4096
   let list=bins.get(index)
   if(!list){
    let a=128*(i>>5)+64,b=128*(j>>5)+64
    list=geo.areas[r].map(c=>[c,(c.x-a)**2+(c.y-b)**2]).sort((a,b)=>a[1]-b[1]).slice(0,12).map(v=>v[0])
    bins.set(index,list)
   }
   let best=1e10,n=-1,u=x+noise(x,y,35,w.seed+6)*15+noise(x,y,9,w.seed+8)*5,v=y+noise(x,y,43,w.seed+7)*16+noise(x,y,10,w.seed+1)*5
   for(let c of list){
    let d=(c.x-u)**2+(c.y-v)**2
    if(Math.abs(c.x-x)<5&&Math.abs(c.y-y)<5){n=c.id;break}
    if(d<best){best=d;n=c.id}
   }
   ownership[p]=n
   let box=geo.bounds[n];box[0]=Math.min(i,box[0]);box[1]=Math.min(j,box[1]);box[2]=Math.max(i,box[2]);box[3]=Math.max(j,box[3])
   for(let k of [p-1,p-colsMap]){
    let m=ownership[k]
    if(m<0||m===n||m===undefined||neighbors[n].includes(m)||regionsAt[k]!==r)continue
    let a=province(n),b=province(m)
    if((a.x-b.x)**2+(a.y-b.y)**2>245**2)continue
    neighbors[n].push(m);neighbors[m].push(n)
   }
  }
 }
}
function ensureEdge(i,j,sea=false){
 if(i===j||i<0||j<0)return null
 let e=pairOf(i,j)
 if(!e){
  e={a:Math.min(i,j),b:Math.max(i,j),trust:wr(76)-36,war:null,until:0,pact:false,trade:0,sea}
  S.continent.edges.push(e)
 }
 return e
}
function expandMap(w){
 let old=w.cities.length
 for(let n of w.states){n.capital=n.birthright=n.id}
 for(let c of w.cities){
  c.region=0;c.x+=originX;c.y+=originY
  for(let v of c.hamlets){v.x+=originX;v.y+=originY}
 }
 const oldRng=w.rand;w.rand=(w.seed^3293707)>>>0
 colonize(w)
 for(let n of w.states){
  n.falls=0;n.rebirth=0;n.peak=landsOf(n.id).length;n.merchants=0;n.honour=0
 }
 w.rand=oldRng;w.sphere=6;w.expanded=S.time;w.origCities=old
 w.lanes=[];w.portLog=[];w.ocean={arrivals:0,losses:0,profit:0,raids:0,storms:0,settled:0}
 w.watch=[];w.chapters=[];w.fables=[];w.highlights=[];w.milestones=[];w.nextSeason=seasonNumber()+1
 w.seaLaw='free';w.climate='ordinary'
}
function newContinent(){
 let original=!!S.continent
 birthHeartland()
 let w=S.continent,upgrade=!w.sphere
 if(!original)w.wild=true
 generateTerrain(w)
 if(upgrade)expandMap(w)
 locateProvinces(w)
 if(upgrade){
  for(let c of w.cities)for(let k of geo.neighbors[c.id])if(c.owner!==province(k).owner)ensureEdge(c.owner,province(k).owner)
 }
 buildShipping(w,upgrade);activeFrontiers();awakenWitnesses(w);awakenAges(w);upgrade16(w);if(typeof awaken8==="function")awaken8(w);if(typeof init9==="function")init9(w);if(typeof init10==="function")init10(w)
 if(typeof daily11==="function"&&!w.annals){w.annals={frames:[]};daily11(w)}
 if(typeof setup12==="function")setup12(w)
 init17(w)
 if(upgrade){
  worldLine('开海','七洲与星环群岛互通海图，'+w.states.length+' 国、'+w.cities.length+' 座城迎来远航纪元。')
 }
}

function checkSeas(c){
 const fail=()=>{throw Error('舆图与存档不符')},large=c.sphere===6,sz=large?dynasties.length:11
 const valid=(i,n)=>Number.isInteger(i)&&i>=0&&i<n
 if(c.sphere&&!large||!Array.isArray(c.cities)||c.cities.length<sz||c.cities.length>(large?640:112)||!Array.isArray(c.states)||c.states.length!==sz)fail()
 if(!Array.isArray(c.edges)||!Array.isArray(c.history)||!Array.isArray(c.spells)||!Number.isInteger(c.rand)||!Number.isInteger(c.seed))fail()
 const city=k=>valid(k,c.cities.length),state=k=>valid(k,sz)
 for(let [i,a] of c.cities.entries()){
  if(a.id!==i||!state(a.owner)||!state(a.home)||!Array.isArray(a.hamlets)||!Array.isArray(a.events)||!Number.isFinite(a.x+a.y+a.urban+a.guard+a.supply+a.loyalty)||a.x<0||a.y<0||a.x>=(large?CW:1600)||a.y>=(large?CH:960)||typeof a.name!=='string')fail()
  if(large&&!valid(a.region,regions.length))fail()
  if(!a.hamlets.every(v=>Number.isFinite(v.x+v.y+v.n)))fail()
 }
 for(let [i,n] of c.states.entries()){
  if(n.id!==i||!Number.isFinite(n.reserve+n.gold+n.grain+n.stability))fail()
  if(!large)continue
  if(!city(n.birthright)||c.cities[n.birthright].home!==n.id)fail()
  let owned=c.cities.filter(a=>a.owner===i),crowns=owned.filter(a=>a.capital)
  if(owned.length?(crowns.length!==1||crowns[0].id!==n.capital):n.capital!==-1)fail()
 }
 for(let e of c.edges){
  if(!state(e.a)||!state(e.b)||e.a>=e.b||!Number.isFinite(e.trust))fail()
  let q=e.war
  if(q&&(!city(q.from)||!city(q.to)||!state(q.attacker)||!state(q.defender)||!Number.isFinite(q.end+q.at+q.count)||q.end<=q.at||q.lane>=0&&!valid(q.lane,c.lanes?.length)))fail()
 }
 if(c.changes&&(!Array.isArray(c.changes)||c.changes.some(m=>!city(m.id)||!state(m.old)||!state(m.next)||!Number.isFinite(m.time)||m.replaced>=0&&!city(m.replaced))))fail()
 if(c.spells.some(q=>!valid(q.k,large?6:3)||!Number.isFinite(q.at)||!(q.k===3||q.k===4?valid(q.id,c.lanes?.length):state(q.id))))fail()
 if(!large)return
 if(c.market)check13(c,fail,valid,city,state)
 if(c.clans)check12(c,fail,valid,city,state)
 validate16(c,fail,valid);check17(c,fail,valid)
 if(c.annals)check11(c,fail)
 if(c.archive)check10(c,fail)
 if(c.nine)check9(c,fail)
 if(c.fate)checkFate8(c,fail,valid,city,state)
 if(c.ages){
  let a=c.ages,z=a.congress
  for(let k of ['creeds','rites','trees','heroes','relics','crises','records','missions'])if(!Array.isArray(a[k]))fail()
  if(!valid(a.patron,7)||a.creeds.length!==regions.length||a.creeds.some((r,i)=>r.zone!==i||r.story&&!city(r.city)))fail()
  if(z&&(z.sides.length!==2||z.sides.some(ids=>!Array.isArray(ids)||ids.some(i=>!state(i)))||!city(z.cap)||z.prizes.some(i=>!city(i))))fail()
  if(c.states.some(n=>!valid(n.culture,c.v16?20:9)||!valid(n.sect,7)||!n.commander))fail()
 }
 for(let k of ['changes','lanes','watch','portLog','highlights','fables','chapters','milestones'])if(!Array.isArray(c[k]))fail()
 if(!c.ocean||!Number.isFinite(c.ocean.arrivals+c.ocean.raids)||c.lanes.length>fleetTitles.length||c.watch.some(i=>!state(i)))fail()
 for(let [i,l] of c.lanes.entries()){
  if(l.id!==i||!city(l.a)||!city(l.b)||l.a===l.b||!Array.isArray(l.track)||l.track.length<2||l.track.length>500)fail()
  if(l.track.some((p,k)=>!Array.isArray(p)||!valid(p[0],CW)||!valid(p[1],CH)||k&&p[0]===l.track[k-1][0]&&p[1]===l.track[k-1][1]))fail()
  let q=l.ship
  if(q&&(!state(q.flag)||!city(q.to)||!city(q.from)||!Number.isFinite(q.at+q.end+q.load+q.loss)||q.end<=q.at))fail()
 }
}
