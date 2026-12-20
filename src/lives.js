// A resident's slot is used for movement. A soul id stays with a life across generations.
const centers=[0,-830,830], regionWidth=700
const titles=t=>[S.title,'松岚村','花汐村'][t]
const ledger=t=>t?S.towns[t-1]:S
const locals=t=>S.people.filter(p=>p.town===t)
const role=p=>jobs[p.role],gift=p=>talents[p.role],life=p=>S.album[p.uid]
const lookup=uid=>S.people.find(p=>p.uid===uid)
const age=p=>Math.max(0,Math.floor((S.time-p.born)/1440))
const localProjects=[[-80,65],[78,70],[-196,96],[178,-55],[204,103],[-25,151]]
const buildings=[[-134,-46],[-35,-100],[78,-54],[143,126],[-138,151],[19,112]]
const villageSpots={farm:[[-210,-35],[-244,-10],[-210,-15]],wood:[[-165,15],[124,-72],[7,80],[-100,-103]],fish:[[225,-2],[236,28],[230,-60]],learn:[[-54,-33],[44,48],[86,-38]],walk:[[-99,89],[103,8],[-38,85],[-170,107]],rest:[[57,-44],[117,69],[-111,-18]],eat:[[-18,21],[12,19],[14,1]],market:[[78,81],[93,83]]}
function townHome(p){
 let slot=p.house
 let [x,y]=p.town?buildings[slot]:houses[slot]
 return [x+centers[p.town]+(p.id%2?7:-7),y+9]
}
function initLife(p,t,roleIndex,houseSlot,uid){
 p.town=t;p.role=roleIndex;p.house=houseSlot;p.uid=uid||++S.serial
 p.partner=0;p.married=false;p.since=0;p.strain=0
 p.trait=traits[p.trait]?p.trait:roleIndex
 p.wish=wishes[p.wish]?p.wish:gift(p)
 p.look=p.id%8;p.shirt=(p.id+2*t)%8
 if(!life(p))S.album[p.uid]={name:names[p.id],born:p.born,town:t,parents:[],children:[],events:[],generation:p.generation}
 if(!uid)Object.assign(life(p),{trait:p.trait,role:p.role,look:p.look,shirt:p.shirt})
}
function milestone(uid,msg,at=S.time){
 let a=S.album[uid];if(!a)return
 a.events.unshift({time:at,msg})
 if(a.events.length>32)a.events.splice(30,1)
 let p=lookup(uid);if(p)memory(p,msg,at)
}
function addAdult(t,name,roleIndex,slot,child){
 let id=S.people.length,[x,y]=t?buildings[slot]:houses[slot]
 let p=makePerson(id,centers[t]+x,y+10,'walk',20+id%7*5)
 names[id]=S.names[id]=name;S.people.push(p);initSoul(p)
 p.trait=roleIndex;p.wish=talents[roleIndex];p.born=S.time
 initLife(p,t,roleIndex,slot,child?.uid)
 if(child)inherit(p,child)
 else milestone(p.uid,'在'+titles(t)+'安了家。')
 return p
}
function populate(){
 if(S.album)return
 S.album={};S.serial=0;S.towns=[{wood:42,food:22,level:0,work:0,lore:3},{wood:16,food:55,level:0,work:0,lore:11}]
 S.immigrants=S.people.length-8
 for(let p of S.people){
  initLife(p,0,p.id,[0,2,1,4,0,4,3,2,1,5,5,3][p.id])
  life(p).events=p.mem.slice(0,8).map(({time,msg})=>({time,msg}))
 }
 S.names.length=names.length=S.people.length
 for(let t of [1,2]){
  let base=S.people.length
  let village=t===1?['松墨','白榆','闻秋','阿竹','岚音','鹿鸣']:['海棠','沐风','南星','晚霞','溪月','云舟']
  for(let i=0;i<6;i++){
   let p=addAdult(t,village[i],(t===1?[4,10,1,0,8,9]:[2,6,7,3,5,11])[i],i)
   p.x=centers[t]+[-121,-52,-85,96,118,25][i];p.y=[-15,9,56,-21,45,71][i]
   p.born=life(p).born=S.time-i*1440
   if(i%2){let o=S.people[base+i-1];p.friends[o.id]=o.friends[p.id]=46-i*2}
  }
 }
 for(let c of S.children){
  let p=S.people.find(p=>names[p.id]===c.parent)||S.people[0]
  c.town=0;c.uid=++S.serial;c.adult=false
  S.album[c.uid]={name:c.name,parents:[p.uid],born:c.born,children:[],events:[],trait:c.trait,role:p.role,look:p.look,shirt:p.shirt,generation:p.generation+1,town:0}
  life(p).children.push(c.uid);milestone(c.uid,'在山谷出生。',c.born)
 }
}
function kin(a,b){
 let ancestors=p=>[p.uid,...life(p).parents,...life(p).parents.flatMap(i=>S.album[i]?.parents||[])]
 let group=new Set(ancestors(a));return ancestors(b).some(id=>group.has(id))
}
function coupleEvent(a,b,verb){
 let text=names[a.id]+'和'+names[b.id]+verb+'。'
 milestone(a.uid,text);milestone(b.uid,text)
 record(text,'姻缘',a.id,true)
}
function separate(a,b){
 coupleEvent(a,b,'决定分开，仍一起照看家人')
 for(let p of [a,b]){
  p.partner=0;p.married=false;p.strain=0;p.waitUntil=S.time+2880;p.house=p.id%6
 }
}
function bond(a,b,fight=false){
 if(a.partner===b.uid){
  if(fight){
   a.strain=b.strain=a.strain+1
   if(a.strain>=3||a.strain===2&&a.friends[b.id]<55)separate(a,b)
  }else{
   if(a.strain&&random()<.55)a.strain=b.strain=a.strain-1
   if(!a.married&&S.time-a.since>=900&&a.friends[b.id]>=66){
    a.married=b.married=true;b.house=a.house
    a.since=b.since=S.time;coupleEvent(a,b,'在篝火旁结为伴侣，搬到了一起')
   }
  }
  return
 }
 if(fight||a.partner||b.partner||a.waitUntil>S.time||b.waitUntil>S.time||a.friends[b.id]<47||kin(a,b))return
 let chance=S.tone===2?.86:[3,5,6].includes(a.trait)?.7:.46
 if(random()>chance)return
 a.partner=b.uid;b.partner=a.uid;a.since=b.since=S.time
 coupleEvent(a,b,'在回家的路上牵起了手')
}
function newborn(a,b){
 let used=new Set([...firstNames,...Object.values(S.album).map(c=>c.name)]),name
 for(let j=0;j<24;j++){
  name=choose([names[a.id][0],names[b.id][0],...[...'林岚松月小山春新晚初星江']])+choose([...'禾白溪鹿宁雪照竹芽桐野夏舟歌霜青语'])
  if(!used.has(name))break
 }
 if(used.has(name))name='小禾'+S.serial
 let child={name,uid:++S.serial,parent:names[a.id],born:S.time,town:a.town}
 let skill=choose([a,b]),temper=choose([a,b])
 S.album[child.uid]={name,town:a.town,parents:[a.uid,b.uid],born:S.time,children:[],events:[],generation:Math.max(a.generation,b.generation)+1,
  role:skill.role,trait:temper.trait,look:a.look,shirt:b.shirt,lesson:skill.testimony?.slice(-56)||skill.mem.find(m=>m.promised)?.msg||''}
 S.children.push(child)
 for(let p of [a,b]){life(p).children.push(child.uid);p.lastBaby=S.time;milestone(p.uid,'家里迎来了孩子'+name+'。')}
 milestone(child.uid,'在'+titles(a.town)+'出生，父母是'+names[a.id]+'和'+names[b.id]+'。')
 record(names[a.id]+'和'+names[b.id]+'给孩子取名为'+name+'。','世代',a.id,true)
}
function inherit(p,c){
 let bio=life(p)
 Object.assign(p,{born:c.born,generation:bio.generation,role:bio.role,trait:bio.trait,look:bio.look,shirt:bio.shirt})
 p.wish=gift(p);p.skills[p.wish]=3
 for(let uid of bio.parents){
  let parent=lookup(uid)
  if(parent){parent.friends[p.id]=p.friends[parent.id]=72;parent.encounters[p.id]=p.encounters[parent.id]=S.time}
 }
 if(bio.lesson)milestone(p.uid,'还记得长辈讲过：“'+bio.lesson+'”')
 milestone(p.uid,'继承了家里的手艺，成为'+role(p)+'。')
}
function succeed(elder,c){
 let id=elder.id,t=elder.town,old=names[id],a=life(elder),mate=lookup(elder.partner)
 if(mate){mate.partner=0;mate.married=false;mate.waitUntil=S.time+2880;milestone(mate.uid,'送别了心爱的人'+old+'。')}
 a.died=S.time;milestone(elder.uid,'在'+titles(t)+'安然离世。')
 for(let o of S.people){
  if(o.friends[id])memory(o,'和'+old+'告别了。')
  // The next generation will reuse this movement slot. Keep the old memory
  // without transferring promises or disputes to the successor.
  for(const m of o.mem)if(m.withId===id){
   m.former=old
   delete m.withId
  }
  delete o.friends[id];delete o.encounters[id]
  if(o.met===id){o.met=-1;if(o.task==='chat'){o.task='walk';o.left=10}}
 }
 for(let e of [...S.log,...S.divine.history])if(e.id===id)e.id=-1
 let p=makePerson(id,...townHome(elder),'walk',12)
 S.people[id]=p;names[id]=S.names[id]=c?.name||travellerName()
 initSoul(p);p.born=S.time;initLife(p,t,elder.role,elder.house,c?.uid)
 if(c)inherit(p,c)
 milestone(p.uid,'接过了'+old+'的家业。')
 record(old+'在睡梦中离世。'+names[id]+'接过了家业。','世代',id,true)
 if(selected===id&&view==='profile'){follow=false;selected=-1;bioID=elder.uid;openPanel('life')}
}
function generations(){
 const l=S.laws
 for(let t=0;t<3;t++){
  let town=ledger(t),people=locals(t)
  for(let p of people){
   let b=lookup(p.partner)
   if(b&&p.id<b.id){
    if(S.time-(p.encounters[b.id]||p.since)>1440&&random()>.24){
     let quarrel=random()<.06*l.conflict*(S.tone===3?2:1)
     p.encounters[b.id]=b.encounters[p.id]=S.time
     p.friends[b.id]=b.friends[p.id]=clamp((p.friends[b.id]||0)+(quarrel?-18:11),1,100)
     if(quarrel)coupleEvent(p,b,'为了家务起了争执')
     bond(p,b,quarrel)
    }
    if(p.married&&S.time-p.since>=1000&&(!p.lastBaby||S.time-p.lastBaby>5760)&&town.food>=10&&life(p).children.length<3&&life(b).children.length<3&&S.children.filter(c=>c.town===t).length<5&&random()<l.birth*.43){
     town.food-=3;newborn(p,b)
    }
   }
  }
  for(let c of S.children.filter(c=>c.town===t)){
   if(age(c)>=7&&!c.adult){c.adult=true;milestone(c.uid,'举行了成人礼。');record(c.name+'在'+titles(t)+'举行了成人礼。','世代')}
  }
  let next=S.children.find(c=>c.town===t&&c.adult)
  let elder=l.life&&people.filter(p=>age(p)>=l.life).sort((a,b)=>a.born-b.born)[0]
  if(elder&&(next||l.arrival))succeed(elder,next)
  else if(next&&people.length<12)addAdult(t,next.name,S.album[next.uid].role,people.length%6,next)
  else continue
  if(next)S.children.splice(S.children.indexOf(next),1)
 }
}

function readSlot(i){
 return vaultRows12.get(+i)??unpackWorld(localStorage.getItem(storageKey(i)))??vaultLegacy13.get(+i)??unpackWorld(localStorage.getItem('mosswind-v12-slot'+i))??unpackWorld(localStorage.getItem("mosswind-v11-slot"+i))??unpackWorld(localStorage.getItem("mosswind-v10-slot"+i))??unpackWorld(localStorage.getItem("mosswind-v9-slot"+i))??unpackWorld(localStorage.getItem("mosswind-v8-slot"+i))??unpackWorld(localStorage.getItem("mosswind-v7-slot"+i))??unpackWorld(localStorage.getItem('mosswind-v6-slot'+i))??localStorage.getItem('mosswind-v5-slot'+i)??localStorage.getItem('mosswind-v4-slot'+i)??localStorage.getItem('mosswind-v3-slot'+i)??localStorage.getItem('mosswind-v2-slot'+i)??(i===1?localStorage.getItem(key):null)
}
function exchange(){
 if(day()%2||!S.laws.arrival)return
 const [west,east]=S.towns
 let supplier=[0,1,2].sort((a,b)=>ledger(b).food-ledger(a).food)[0]
 let recipient=[0,1,2].filter(t=>t!==supplier&&tradeAllowed(supplier,t)).sort((a,b)=>ledger(b).wood-ledger(a).wood)[0]
 if(recipient==null)return
 let a=ledger(supplier),b=ledger(recipient)
 if(a.food>=18&&b.wood>=12){
  tradeCredit(supplier,recipient);a.food-=8;b.food+=8;b.wood-=6;a.wood+=6;S.caravan={date:day(),from:supplier,to:recipient}
  let one=choose(locals(supplier)),other=choose(locals(recipient))
  one.friends[other.id]=other.friends[one.id]=Math.min(100,(one.friends[other.id]||0)+21)
  one.encounters[other.id]=other.encounters[one.id]=S.time
  let msg=names[one.id]+'带着'+titles(supplier)+'的八份食物，从'+titles(recipient)+'的'+names[other.id]+'手中换回六份木材。'
  memory(one,msg);memory(other,msg);record(msg,'往来',one.id)
 }
}
const outerMaps=[],lakeEdge=y=>241+round(8*sin(y/17))
function outerPassable(x,y){
 const u=x-centers[x<0?1:2]
 return Math.abs(u)<=279&&Math.abs(y)<=190&&!(u>lakeEdge(y)-4&&y>-142&&y<48)&&!buildings.some(([a,b])=>Math.abs(u-a)<26&&y>b-35&&y<b+5)
}
function paintOuter(t){
 let old=g,c=layer(regionWidth,640)
 g=c.getContext('2d');g.translate(350,320);seed=t*261
 let pink=t===2,green=season===3?'#daeae5':season===2?'#dfb553':pink?'#b4d661':'#85bc5b'
 rect(-350,-320,700,640,green)
 for(let j=0;j<4700;j++){
  let x=ri(700)-350,y=ri(640)-320
  oval(x,y,ri(11)+1,ri(6)+1,pick(['#427c4416','#fff4811b','#59884219']))
  if(ri(2))tuft(x,y,season===3?'#b6cfc7':'#618c405c')
  if(ri(7)===1)flower(x,y,pink?pick(['#fff5e8','#fc858c','#ffa9c0']):pick(['#fff5d7','#ffda5a','#d9c9fd']))
 }
 for(let i=0;i<4;i++){
  let y=-289+i*178
  for(let x=-340;x<=340;x+=13){
   if(i===1||i===2)continue
   let v=y+16*sin(x/55)
   stone(x,v,8+ri(5));shrub(x+4,v+4)
  }
 }
 for(let j=-317;j<345;j+=17)for(let i=-346;i<355;i+=19){
  let x=i+ri(9),y=j+ri(12)
  if((Math.abs(x)<285&&y>-164&&y<222)||Math.abs(y-12)<32||Math.abs(x)<22)continue
  tree(x,y,.85+rnd()*.45,pick(pink?[2,1,2,0]:[3,3,1,0]))
 }
 const paths=[[[-350,t===1?4:15],[-168,12],[-28,6],[37,21],[162,12],[350,t===1?15:4]],[[-134,-43],[-136,11],[-98,74],[-139,157]],[[78,-53],[76,81],[143,134]],[[-35,-320],[-35,5],[19,117],[-25,152],[0,320]],[[-142,156],[2,160],[141,136]]]
 for(let z=0;z<2;z++){
  for(let path of paths)for(let k=1;k<path.length;k++){
   let [x,y]=path[k-1],[X,Y]=path[k],n=Math.hypot(X-x,Y-y)
   for(let i=0;i<n;i+=3)oval(x+(X-x)*i/n,y+(Y-y)*i/n,9-2*z+ri(2),8-2*z,z?'#f2cf88':'#d7a962')
  }
  oval(0,10,34-z,23-z,z?'#f1ca7b':'#d7a962')
 }
 for(let y=-144;y<52;y++){
  let x=lakeEdge(y),w=75+round(6*cos(y/13))
  for(let [k,col] of [[0,'#956442'],[2,'#ffd28a'],[4,'#a1e8d3'],[7,'#56cacc'],[13,'#35aebb']]){
   let r=Math.min(y+144,51-y)
   if(r<k)continue
   let inset=Math.max(0,12-r)*2
   rect(x+k+inset,y,w-2*k-2*inset,1,col)
  }
  if(y>-120&&y<39)rect(x+ri(43)+11,y,ri(10)+2,1,'#86dcd3')
  if(ri(6)===2)stone(x,y,3)
 }
 // Carry the main road over the inlet.
 for(let x=219;x<328;x+=5){
  rect(x,2,5,24,brown);rect(x,3,4,21,pick([oak,wood,'#d7974d']))
  for(let y of [4,21])dot(x+2,y,bark)
 }
 for(let y of [1,23]){
  rect(218,y-3,110,3,brown);rect(218,y-3,110,1,oak)
  for(let x=218;x<330;x+=18){
   rect(x-2,y-6,5,10,brown);rect(x-1,y-5,3,8,wood);rect(x-1,y-5,3,2,cream)
  }
 }
 farm(-249,-56,56,48)
 if(pink)farm(-251,121,63,46);else for(let y=120;y<162;y+=10)pile(-240,y)
 for(let [x,y,n] of [[-251,-86,6],[122,99,4],[-190,172,6],[-141,-91,5],[114,-100,6],[-72,132,4]])fence(x,y,n)
 for(let [x,y] of [[-180,-54],[-88,-79],[14,-77],[140,-66],[65,145],[-174,143],[-166,52],[171,80],[-65,169],[5,-135],[-254,83],[203,-93]]){
  tree(x,y,1.24,pink?pick([2,0,2]):pick([1,3,3]));shrub(x+14,y+3)
 }
 for(let [x,y] of buildings)house(x,y,pink?2:1)
 for(let i=0;i<11;i++)stone(10*cos(i*.571),10+6*sin(i*.571),3)
 sign(-188,7);sign(203,29)
 if(pink){
  for(let i=0;i<50;i++)flower(-144+ri(58),-37+ri(19),pick(['#fc898c','#fff5fc']))
 }else{pile(118,-64);pile(-170,5);pile(-121,-27)}
 landmark(t)
 for(let i=0;i<300;i++)rect(ri(490)-278,ri(10)+7,ri(3)+1,1,pick(['#fbe3a0','#e6b86e']))
 outerMaps[t]=c;g=old
}
function paintTowns(t){
 for(let n of [1,2]){
  let base=centers[n]
  if(base+350<ox||base-350>ox+viewW)continue
  if(!outerMaps[n])paintOuter(n)
  g.drawImage(outerMaps[n],base-350,-320)
  fire(base,11,t)
  for(let i=0;i<ledger(n).level;i++){
   let [x,y]=localProjects[i];seed=389+i;projectArt(i,x+base,y,t)
  }
  for(let i=0;i<3;i++)chicken(base+58+sin(t*.35+3*i)*22,63+i*6,t,i===2?1:-1)
  if(S.caravan?.date===day()&&[S.caravan.from,S.caravan.to].includes(n)&&hour()>6&&hour()<17){
   let x=base+round((hour()-11)*45),y=11
   rect(x-11,y-8,22,8,bark);rect(x-10,y-10,20,7,oak)
   for(let i of [-7,7]){oval(x+i,y,3,3,brown);dot(x+i,y,cream)}
   person(x+15,y,4,1,1)
  }
 }
}
function childrenArt(t){
 for(let c of S.children){
  let a=S.album[c.uid],p=lookup(a.parents[0])||lookup(a.parents[1])
  let [u,v]=p?home(p):[centers[c.town],42],daytime=hour()>=6&&hour()<21
  if(!daytime)continue
  let x=u+round(16*sin(t*.37+c.uid)),y=v+9+round(5*cos(t*.6+c.uid))
  c.x=x;c.y=y
  g.save();g.translate(x,y);let k=c.adult?1:.55+age(c)*.045;g.scale(k,k)
  person(0,0,a.look,round(t*5)%3,1,false,a.shirt);g.restore()
 }
}

let bioID=0,clanTab='married',familyTown=-1
const region=()=>cx< -480?1:cx>480?2:0
const partners=()=>S.people.filter(p=>p.partner>p.uid&&lookup(p.partner))
function regionHUD(){
 setHTML($('regionName'),pic('village',29)+titles(region())+' ▾')
 setHTML($('clan'),pic('heart',23)+' 家族')
}
function openBio(uid){
 bioID=uid;openPanel('life')
}
function familyClick(d){
 if(d.bio)openBio(+d.bio)
 if(d.clan){clanTab=d.clan;refreshPage()}
 if(d.town!=null){
  let t=+d.town;openPanel('');zoom=1;cx=centers[t];cy=0;resize();regionHUD()
  toast(titles(t)+' · '+locals(t).length+' 位居民')
 }
 if(d.census!=null){familyTown=+d.census;clanTab='all';openPanel('family')}
}
function bioButton(p){
 let b=lookup(p.partner)
 return `<button class="action kin" data-bio="${p.uid}">${pic('book',24)} 一生与家谱　›</button>${b?`<button class="pair" data-id="${b.id}">${pic(b.id,40)} ${p.married?'伴侣':'恋人'} · ${names[b.id]}<b>相伴 ${Math.floor((S.time-p.since)/1440)+1} 天</b></button>`:''}`
}
function portrait(a,n=45){
 let src=pics['look'+a.look+'-'+a.shirt]??=icon(a.look,n,a.shirt)
 return '<span class="portrait" style="width:'+n+'px;height:'+n+'px">'+src+'</span>'
}
function linkSoul(id){
 let a=S.album[id]
 if(!a)return ''
 return `<button class="soul" data-bio="${id}">${portrait(a,42)}<span>${a.name}${a.died?' †':''}</span></button>`
}
function familyPanel(){
 if(view==='atlas')return `<div class="atlas">${[1,0,2].map(t=>`<button data-town="${t}" class="${region()===t?'here':''}">${pic('village',44)}<span>${titles(t)}</span></button>`).join('')}</div><p>沿东西两条路拖动地图，或点击村庄直接前往。各村独立生产、建设，也会彼此交易。</p>`+
 [0,1,2].map(t=>{
  let v=ledger(t),n=locals(t).length,j=projects[v.level]
  return `<section class="vcard"><div class="split"><b>${titles(t)}</b><small>${['中部 · 河谷','西境 · 林业村','东境 · 农耕村'][t]}</small></div>
  <div class="split">${pic('wheat',22)} ${v.food} ${pic('log',22)} ${v.wood} ${pic('book',22)} ${v.lore}</div>
  <small>${j?'筹建'+j[0]+' · 木材 '+v.wood+'/'+j[3]+' · 知识 '+v.lore+'/'+j[4]:'六项公共建筑已落成'}</small>
  <div class="split"><button data-census="${t}">${n} 位居民 ›</button><button class="on" data-town="${t}">前往村庄</button></div></section>`
 }).join('')+'<h3>商路见闻</h3>'+S.divine.history.filter(e=>e.msg.includes('换回')).slice(0,4).map(e=>`<p>${e.msg}</p>`).join('')
 if(view==='life'){
  let a=S.album[bioID],p=lookup(bioID),b=p&&lookup(p.partner)
  if(!a)return '<button data-open="family">返回家族</button>'
  return `<div class="bio">${portrait(a,74)}<div><strong>${a.name}</strong>　${traits[a.trait]}<small>${titles(a.town)} · 第 ${a.generation} 代 · ${a.died?'已故 · 享年 '+Math.floor((a.died-a.born)/1440)+' 天':p?jobs[a.role]+' · '+age(a)+' 天':age(a)>=7?'已成年':'成长中'}</small></div></div>
  ${p?`<button class="action primary" data-id="${p.id}">去看${a.name}的生活</button>`:''}
  <h3>家谱</h3><div class="treebox">
  ${a.parents.length?`<small>父母</small><div class="kinrow">${a.parents.map(linkSoul).join('')}</div><div class="branch"></div>`:''}
  <div class="kinrow">${linkSoul(bioID)}${b?pic('heart',24)+linkSoul(b.uid):''}</div>
  ${a.children.length?`<div class="branch"></div><div class="kinrow">${a.children.map(linkSoul).join('')}</div><small>子女</small>`:''}</div>
  ${a.parents.length?`<p>发色随${S.album[a.parents[0]].name}，${traits[a.trait]}的性格随${a.parents.map(id=>S.album[id]).find(o=>o.trait===a.trait)?.name||'长辈'}。擅长${verb[talents[a.role]]}。</p>`:''}
  <h3>人生足迹</h3>${a.events.map(e=>`<div class="story"><small>第 ${day(e.time)} 天 · ${clockText(e.time)}</small><br>${e.msg}</div>`).join('')}
  <button class="action" data-open="family">查看其他家族</button>`
 }
 let pairs=partners()
 let rows=`<div class="filters">${[['married','姻缘'],['young','后代'],['all','众生'],['past','故人']].map(([k,n])=>`<button data-clan="${k}" class="${clanTab===k?'on':''}">${n}</button>`).join('')}</div>`
 if(clanTab==='married'){
  rows+=`<p>相知久了，有人会相爱、成家。性格、相处与争执都会改变感情。</p>`+pairs.map(p=>`<div class="kinrow vcard">${linkSoul(p.uid)}<center>${pic('heart',24)}<br><small>${p.married?'已成家':'相恋中'} · ${1+Math.floor((S.time-p.since)/1440)} 天</small></center>${linkSoul(p.partner)}</div>`).join('')
  if(!pairs.length)rows+='<div class="notice">还没有人牵起对方的手。看看哪些朋友会先动心吧。</div>'
  rows+='<h3>山谷情书</h3>'+S.divine.history.filter(e=>e.tag==='姻缘'||e.tag==='世代').slice(0,20).map(e=>`<p><small>第 ${day(e.time)} 天</small><br>${e.msg}</p>`).join('')
 }else{
  if(clanTab==='all')rows+=`<div class="filters villages">${[-1,0,1,2].map(t=>`<button data-census="${t}" class="${familyTown===t?'on':''}">${t<0?'全部':titles(t)}</button>`).join('')}</div>`
  let list=Object.entries(S.album).reverse().filter(([id,a])=>clanTab==='past'?a.died:clanTab==='young'?a.parents.length&&!a.died:!a.died&&(familyTown<0||a.town===familyTown))
  rows+=list.map(([id,a])=>`<button class="row" data-bio="${id}">${portrait(a)}<span>${a.name} · 第 ${a.generation} 代<small>${titles(a.town)} · ${a.died?'第 '+day(a.died)+' 天离世':lookup(+id)?jobs[a.role]:age(a)<7?'成长中 · '+age(a)+' 天':'等待接手家业'}</small></span><b>›</b></button>`).join('')||'<p>这一页还在等待第一段故事。</p>'
 }
 return rows
}

function travellerName(){
 const used=new Set(Object.values(S.album).map(a=>a.name))
 const a=[...'柳白沈辛苏方姜钱石田于莫陆罗林燕'],b=[...'星云初遥南沐海溪澄鹿西禾雨夏秋竹书兰江风松晚之野舟棠']
 for(let i=0;i<60;i++){
  let n=choose(a)+choose(b)
  if(!used.has(n))return n
 }
 return choose(a)+choose(b)+choose(b)
}
function landmark(t){
 if(t===1){
  // A timber watchtower at the western logging camp.
  shadow(-204,135,27,7)
  for(let x of [-220,-192]){
   rect(x,73,6,64,brown);rect(x+1,73,3,62,wood);rect(x+1,76,1,59,oak)
  }
  for(let i=0;i<2;i++){
   let y=87+i*21
   line(-216,y,-193,y+19,bark,3);line(-216,y+19,-193,y,bark,3)
   rect(-220,y+19,32,3,brown)
  }
  rect(-229,61,47,27,brown);rect(-227,62,43,23,'#98533a')
  for(let x=-224;x<-184;x+=13){
   rect(x,63,10,16,navy);rect(x+1,65,8,12,'#ffb238');rect(x+2,65,3,12,'#ffdd62')
  }
  fence(-230,87,5)
  for(let i=0;i<22;i++){
   let w=5+i
   rect(-205-w,40+i,2*w,3,navy);rect(-205-w,40+i,2*w,1,roofs[1][i%4===0?5:3])
  }
  rect(-206,21,2,22,brown);rect(-204,22,16,9,'#bc412d');rect(-204,22,14,2,'#fc9650')
  iconArt('star',-197,27)
 }else{
  // Flower garden and vine arch on the eastern common.
  for(let k=0;k<75;k++){
   let x=-182+ri(50),y=54+ri(36)
   flower(x,y,pick(['#fff4d8','#ffa6bb','#e46773','#e9b1ee']))
  }
  for(let x of [-158,-121]){
   rect(x,36,5,45,brown);rect(x+1,36,3,45,oak)
  }
  for(let i=0;i<=40;i++){
   let y=38-12*sin(i/40*Math.PI),x=-158+i
   rect(x,y,3,8,bark);rect(x,y,3,5,'#528242')
   if(i%3===0){shrub(x,y+3,5);flower(x,y-4,i%2?'#fff3ec':'#ff8ca2')}
  }
  for(let x of [-158,-121])for(let y=40;y<81;y+=6){flower(x+ri(5),y,'#ffb7c4');tuft(x+1,y+3)}
 }
}

