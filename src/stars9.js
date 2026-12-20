// Standalone terrain kernel also runs inside a local Blob worker.
function kernel9(o){
 let {seed:s,width:w,count:n,water}=o,h=w*9/16,N=w*h
 function rand(){s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}
 let cols=Math.min(n,Math.round(Math.sqrt(n*1.8))),rows=Math.ceil(n/cols)
 let sites=[]
 for(let i=0;i<n;i++){
  let best=-1,point
  for(let t=0;t<42;t++){
   let x=w*(.1+rand()*.8),y=h*(.12+rand()*.76)
   if(n===1){x=w/2;y=h/2}
   let gap=sites.reduce((v,[a,b])=>Math.min(v,Math.hypot(a-x,b-y)),w)
   let score=gap*(.65+.35*rand())
   if(score>best){best=score;point=[x,y,.77+.49*rand()]}
  }
  sites.push(point)
 }
 let z=new Float32Array(N),a=rand()*37,b=rand()*39,d=w/150
 for(let i=0;i<N;i++){
  let x=i%w,y=Math.floor(i/w),u=x/d,v=y/d
  let X=x+d*(Math.sin(v*.22+a)*2+Math.sin(u*.62+v*.24)*1.3),Y=y+d*(Math.cos(u*.36+b)*2+Math.cos(v*.52-u*.4))
  let low=1e8,second=1e8
  for(let [cx,cy,r] of sites){
   let dist=Math.hypot((cx-X)*cols/w,(cy-Y)*rows/h)/r
   if(dist<low){second=low;low=dist}else if(dist<second)second=dist
  }
  z[i]=Math.min(.57-low+.095*Math.sin(u*.31+v*.09+a)+.062*Math.cos(v*.43+u*.19+b),(second-low)*1.8-.08,Math.min(x,y,w-x,h-y)/w*6-.04)+.04*Math.sin(.8*u+.44*v+b)+.024*rand()
 }
 let threshold=z.slice().sort()[Math.floor(N*water/100)],land=[]
 for(let i=0;i<N;i++){
  let l=z[i]-threshold
  land.push(l<0?l<-.16?0:1:l<.034?2:l>.39?6:l>.28?5:rand()>.55?4:3)
 }
 return land
}
function terrain9(o){
 return new Promise(resolve=>{
  let url,worker,done=false
  function finish(v){if(done)return;done=true;worker?.terminate();if(url)URL.revokeObjectURL(url);resolve(v||kernel9(o))}
  try{
   url=URL.createObjectURL(new Blob(['onmessage=e=>postMessage(('+kernel9.toString()+')(e.data))'],{type:'text/javascript'}))
   worker=new Worker(url);worker.onmessage=e=>finish(e.data);worker.onerror=()=>finish();worker.postMessage(o);setTimeout(()=>finish(),8000)
  }catch{finish()}
 })
}
const starCache9=new WeakMap()
function encode9(arr){
 let s=''
 for(let i=0;i<arr.length;i+=8192)s+=String.fromCharCode(...arr.slice(i,i+8192))
 return btoa(s)
}
function cells9(p){
 let m=starCache9.get(p)
 if(!m){
  m={land:Uint8Array.from(atob(p.land),c=>c.charCodeAt(0)),own:Uint8Array.from(atob(p.own),c=>c.charCodeAt(0))}
  starCache9.set(p,m)
 }
 return m
}
function flush9(p){
 let m=cells9(p);m.redraw=null;p.own=encode9(m.own);p.land=encode9(m.land)
}
function rng9(p,n){p.rng=(Math.imul(p.rng,1664525)+1013904223)>>>0;return Math.floor(p.rng*n/4294967296)}
function event9(p,msg){p.log.unshift('第 '+day()+' 天　'+msg);if(p.log.length>40)p.log.pop()}
function found9(p,i,origin=-1){
 let m=cells9(p)
 if(m.land[i]<2||m.own[i])return false
 let j=p.tribes.findIndex(t=>!t.pop)
 if(j<0)j=p.tribes.length
 if(j>=200)return false
 let k=p.mode===0?8:p.initial
 let name=origin>=0?countryName(origin)+'殖民地':('星月寒苍北青雪焰墨金海南岚玉赤银'[j%16]+'云风松岛竹羽沙川鹿光陇丘霜'[Math.floor(j/16)]+'国')
 if(p.tribes.some(t=>t.pop&&t.name===name))name=name.slice(0,10)+(j+1)
 p.tribes[j]={name,pop:origin>=0?120:k,capital:i,color:'#'+[0,2,4].map(a=>Math.floor(152+86*cos(j*2.4+a+p.seed)).toString(16)).join(''),race:origin>=0?0:rng9(p,4),tech:origin>=0?15:p.mode===0?0:p.tech,age:0,origin,area:1,stock:0,wins:0}
 m.own[i]=j+1
 return true
}
function randomSite9(p){
 let {land,own}=cells9(p)
 for(let i=0;i<500;i++){let u=rng9(p,land.length);if(!own[u]&&land[u]>=2)return u}
 return land.findIndex((l,i)=>l>=2&&!own[i])
}
function advanceStar9(p,w){
 let m=cells9(p),{land,own}=m,W=p.width,tiles=p.tribes.map(()=>[])
 for(let i=0;i<own.length;i++)if(own[i])tiles[own[i]-1].push(i)
 p.animals=p.animals.map(i=>{let v=i+[1,-1,W,-W][rng9(p,4)];if(own[i])p.tribes[own[i]-1].stock++;return land[v]>=2?v:i}).filter(i=>land[i]>=2)
 let alive=0
 for(let j=0;j<p.tribes.length;j++){
  let t=p.tribes[j],arr=tiles[j]
  if(!t.pop)continue
  t.area=arr.length
  if(!arr.some(i=>own[i]===j+1)){t.area=0;event9(p,t.name+'失去了最后一座聚落。');t.pop=0;continue}
  if(own[t.capital]!==j+1)t.capital=arr[0]
  alive++;t.age++
  let growth=(p.winter>0?-.075:.017+(p.climate===2?-.006:0))+(t.race===1?.005:0)
  t.pop=Math.max(0,Math.min(t.pop+Math.ceil(t.pop*growth),Math.max(500,p.initial)+arr.length*620))
  t.stock=Math.min(100,t.stock+p.rich+(t.race===2?1:0))
  if(t.stock>=30&&t.tech<19){t.tech++;t.stock=0}
  if(t.origin>=0){
   let n=nation(t.origin)
   if(n.capital<0||t.age>=40&&n.stability<55||t.age>120){
    t.origin=-1;t.name=t.name.replace('殖民地','自由邦');event9(p,t.name+'宣布独立。')
   }else{n.gold+=Math.ceil(t.pop/50);if(n.grain>15){n.grain-=15;t.pop+=5}}
  }
  let tries=Math.min(56,arr.length*2+5),budget=2+Math.floor(t.tech/2)
  while(tries--&&budget>0){
   let i=arr[rng9(p,arr.length)]
   if(own[i]!==j+1)continue
   let dx=[1,-1,W,-W][rng9(p,4)],v=i+dx
   if(v<0||v>=own.length||Math.abs(v%W-i%W)>1)continue
   if(land[v]<2&&t.tech>=6&&rng9(p,7)===0)v=randomSite9(p)
   if(v<0||land[v]<2||own[v]===j+1)continue
   if(own[v]){
    let enemy=p.tribes[own[v]-1]
    if(rng9(p,100)>=p.conflict||rng9(p,12)+t.tech<enemy.tech+5)continue
    if(enemy.capital===v){event9(p,t.name+'攻陷了'+enemy.name+'的都城。');t.wins++}
    enemy.pop=Math.max(1,Math.floor(enemy.pop*.96))
   }
   if(land[v]===7){t.tech=Math.min(19,t.tech+1);land[v]=3;event9(p,t.name+'发掘旧文明遗址，重获失落技术。')}
   own[v]=j+1;budget--
  }
 }
 for(let j=0;j<p.tribes.length;j++){
  let t=p.tribes[j]
  if(t.pop&&own[t.capital]!==j+1){
   t.capital=own.indexOf(j+1)
   if(t.capital<0){t.pop=0;t.area=0;event9(p,t.name+'失去了最后一座聚落。')}
  }
 }
 if(p.winter>0)p.winter--
 if(!alive&&p.rebirth>0&&--p.rebirth===0){
  let site=randomSite9(p)
  if(site<0)p.rebirth=1
  if(site>=0&&found9(p,site)){p.cycle++;event9(p,'寒冬过去，幸存者建立第 '+p.cycle+' 纪文明。')}
 }
 if(day()%8===0&&p.tribes.length<200){
  let n=w.states.find(t=>t.capital>=0&&t.culture>=16&&t.orbit>=4&&t.gold>=2500&&seat(t.id).urban>1300&&!p.visitors.includes(t.id))
  if(n&&p.rebirth===0&&found9(p,randomSite9(p),n.id)){
   if(w.clans)trace12(seat(n.id),19,120,p.name)
   seat(n.id).urban-=120;n.gold-=1700;p.visitors.push(n.id)
   event9(p,countryName(n.id)+'抵达，建立跨星商路。');news7('星港',countryName(n.id)+'的移民在'+p.name+'定居。',seat(n.id))
  }
 }
 flush9(p)
}
let star9=null,tool9=0,pick9=-1,mag9=1,cam9=[.5,.5],starBusy9=false,starPaint9=''
const tools9=['查看','陆地','海洋','森林','山脊','投放文明','陨石','野生动物']
function starIndex9(i){
 let dialog=$('system9'),a=S.continent.nine
 openPanel('')
 if(!dialog.open)dialog.showModal()
 starIdx17=i;star9=a.stars[i]||null;tool9=0;pick9=-1;mag9=1;cam9=[.5,.5]
 let top=`<header><b>✧　${star9?star9.name:'星海 · 自由创世'}</b><div>${star9?'<button data-cosmos="-1">星图</button>':''}<button data-exit9>返回母星 ×</button></div></header>`
 if(!star9){
  dialog.innerHTML=top+`<div class="systemGrid9"><section class="sky9"><h2>${S.title} 恒星系</h2><p>母星与远星共享时间。母星国家发射四次后可向远星派出移民。</p>
  <div class="sun9"></div>${a.stars.map((p,j)=>`<button class="orb9" data-cosmos="${j}" style="--h:${p.seed%360}deg"><i></i>${p.name}<small>第 ${p.cycle} 纪 · ${p.tribes.filter(t=>t.pop).length} 国</small></button>`).join('')||'<p>创建第一颗行星，或选择空白星球亲手绘制陆地。</p>'}</section>
  <section class="form9"><h2>塑造新星球　${a.stars.length} / 24</h2>
  <div class="args9">${[
   ['name','星球名称','<input maxlength="12" value="'+(stars8[a.stars.length]||'远星 '+(a.stars.length+1))+'">'],
   ['seed','种子','<input type="number" value="'+((S.origin+1753*(a.stars.length+1))>>>0)+'">'],
   ['mode','演化模式',['自然演化','帝国时代','创世沙盒 · 免费绘制'],1],
   ['width','地图规模',['小型','中型','大型','巨型','超巨型'],2],
   ['count','大陆核心 · 1 至 20',7],['water','海洋百分比 · 15 至 95',59],['n','初始文明 · 0 至 200',16],['initial','每国人口 · 8 至 5000',400],
   ['tech','初始科技',stages,2],['climate','气候',['温带','寒带','干热'],0],['rich','资源',['稀少','标准','丰饶'],1],['conflict','冲突',['和平','偶发','频繁'],1]
  ].map(([key,title,value,def])=>`<label>${title}${(Array.isArray(value)?'<select>'+options(value.map((v,i)=>[i,v]),def)+'</select>':typeof value==='number'?'<input type="number" value="'+value+'">':value).replace(/^<(input|select)/,'<$1 id="s9'+key+'"')}</label>`).join('')}</div>
  <p>大陆可能因海面升降连接或分离。自然演化从每族八人、石器时代开始。沙盒可免费改造本星球。</p>
  <button data-create9="normal" ${a.stars.length>=24?'disabled':''}>✦　生成新世界</button> <button data-create9="blank" ${a.stars.length>=24?'disabled':''}>空白海洋</button><p id="errors9"></p></section></div>`
  return
 }
 dialog.innerHTML=top+`<div class="surface9"><div class="view9"><canvas id="planet9"></canvas><div class="brush9">${tools9.map((v,j)=>`<button data-pencil="${j}">${v}</button>`).join('')}<button data-zoom9="1.5">＋</button><button data-zoom9=".66667">−</button></div></div><section class="detail9"><div id="clock9"></div>
 <div class="controls9" ${net14?'style="display:none"':''}>${[0,1,10,50].map(r=>`<button data-rate9="${r}">${r?r+'×':'暂停'}</button>`).join('')}<button data-next9>一天 ›</button></div>
 <p id="hint9"></p><div id="status9"></div><div id="edit9" hidden><input id="title9" maxlength="14"><input type="color" id="flag9"><select id="race9">${options(race9.map((s,i)=>[i,s]),0)}</select><button data-rename9>保存国名、旗色与族群</button></div>
 <button ${net14&&!net14.host?"hidden":""} data-reset9>☄　文明覆灭与重生</button><div id="events9"></div></section></div>`
 bindStar9();drawStar9()
}
async function makeStar9(blank){
 let a=S.continent.nine
 if(a.stars.length>=24||starBusy9)return
 let val=k=>$('s9'+k).value,num=(k,l=0,h=200)=>clamp(Math.trunc(+val(k)||0),l,h)
 let p={parent:-1,name:safeText(val('name'),12)||'新星',seed:num('seed',0,4294967295),count:num('count',1,20),width:[96,128,192,256,320][num('width')],water:num('water',15,95),initial:num('initial',8,5000),tech:num('tech'),mode:blank?2:num('mode'),climate:num('climate'),rich:num('rich')+1,conflict:[0,10,45][num('conflict')],tribes:[],visitors:[],animals:[],log:[],winter:0,rebirth:0,cycle:1}
 let count=blank?0:num('n')
 starBusy9=true;$('errors9').textContent='正在绘制海岸与山脉…'
 try{
  let grid=blank?new Uint8Array(p.width*p.width*9/16):await terrain9(p)
  p.land=encode9(grid);p.own=encode9(new Uint8Array(grid.length));p.rng=p.seed
  for(let j=0;j<count;j++)found9(p,randomSite9(p))
  event9(p,p.name+'形成，'+p.tribes.length+' 支文明点燃篝火。')
  flush9(p);a.stars.push(p);if(net14?.host)publish14();save();starIndex9(a.stars.length-1)
 }finally{starBusy9=false}
}

function starBox9(){
 let c=$('planet9'),width=c.clientWidth,height=c.clientHeight,W=star9.width,H=W*9/16
 let scale=Math.min(width/W,height/H)*mag9
 cam9=cam9.map(v=>clamp(v,.5/mag9,1-.5/mag9))
 return {c,width,height,W,H,scale,x:width/2-cam9[0]*W*scale,y:height/2-cam9[1]*H*scale}
}
function select9(j){
 pick9=j;let t=star9.tribes[j];$('edit9').hidden=!t
 if(t){$('title9').value=t.name;$('flag9').value=t.color;$('race9').value=t.race}
}
function drawStar9(){
 let p=star9
 if(!p||!$('system9').open)return
 let {c,width,height,W,H,scale,x,y}=starBox9(),g=c.getContext('2d'),m=cells9(p)
 c.width=width;c.height=height
 let pal=['#113451','#1f6a84','#edcc88','#72af69','#387c5c','#998368','#dfdfd2','#683b3b']
 if(p.climate===1||p.winter)pal.splice(2,3,'#8ec7c8','#cce4e6','#79a4a2')
 else if(p.climate===2)pal.splice(2,3,'#f5c87d','#d19a59','#ae773f')
 let mini=m.raster??=layer(W,H),s=mini.getContext('2d')
 if(m.redraw!==pick9||m.winter!==p.winter){
 m.redraw=pick9;m.winter=p.winter
 for(let i=0;i<W*H;i++){
  let j=m.own[i],u=i%W,v=Math.floor(i/W)
  s.fillStyle=pal[m.land[i]];s.fillRect(u,v,1,1)
  if(j){s.globalAlpha=pick9===j-1?.95:.66;s.fillStyle=p.tribes[j-1].color;s.fillRect(u,v,1,1);s.globalAlpha=1}
  else if(m.land[i]>=2&&i*331%53<9){s.fillStyle='#fff4cc27';s.fillRect(u,v,1,1)}
 }
 }
 g.imageSmoothingEnabled=false;g.drawImage(mini,x,y,W*scale,H*scale)
 let pos=i=>[x+(i%W+.5)*scale,y+(Math.floor(i/W)+.5)*scale]
 for(let i of p.animals){let [u,v]=pos(i);mapText(g,u,v,'♞',12)}
 let tags=[]
 for(let t of p.tribes.filter(t=>t.pop).sort((a,b)=>b.pop-a.pop)){
  let [u,v]=pos(t.capital)
  g.fillStyle='#152531';g.fillRect(u-4,v-5,9,10);g.fillStyle=t.color;g.fillRect(u-3,v-4,7,8);g.fillStyle='#fff9cc';g.fillRect(u-1,v-3,3,5)
  if(tags.every(([a,b])=>Math.abs(a-u)>84||Math.abs(b-v)>25)){
   mapText(g,u,v-11,t.name,13);tags.push([u,v])
  }
 }
 let t=p.tribes[pick9]
 setHTML($('clock9'),`<b>第 ${day()} 天 · ${p.tribes.filter(t=>t.pop).length} 国 · ${S.rate?S.rate+'×':'暂停'}</b>`)
 setHTML($('hint9'),tools9[tool9]+' · '+(p.mode===2?'自由沙盒':'神力 '+S.divine.mana+' ✦ 每笔 1 点')+' · 第 '+p.cycle+' 纪'+(p.winter?' · 寒冬 '+p.winter+' 天':''))
 setHTML($('status9'),t?`<h2 style="color:${t.color}">⚑ ${t.name}</h2><p>${race9[t.race]} · ${stages[t.tech]}<br>${fullNumber(t.pop)} 人 · ${t.area} 格 · 攻城 ${t.wins} 次<br>${t.origin>=0?'母国 · '+countryName(t.origin):'自主文明'}</p>`:'<p>点旗帜查看国家，拖动平移，滚轮缩放。绘制时按住拖动可连续落笔。</p>')
 setHTML($('events9'),p.log.slice(0,14).map(v=>'<p>'+v+'</p>').join(''))
 document.querySelectorAll('[data-pencil]').forEach(b=>b.classList.toggle('on9',+b.dataset.pencil===tool9))
}
function bindStar9(){
 let c=$('planet9'),drag=null,prev=-1
 function act(e){
  let {x,y,scale,W,H}=starBox9(),r=c.getBoundingClientRect(),u=Math.floor((e.clientX-r.left-x)/scale),v=Math.floor((e.clientY-r.top-y)/scale),i=v*W+u,p=star9,m=cells9(p)
  if(u<0||v<0||u>=W||v>=H||prev===i)return
  prev=i
  if(!tool9){let id=p.tribes.findIndex(t=>t.pop&&Math.hypot(t.capital%W-u,Math.floor(t.capital/W)-v)*scale<7);select9(id<0?m.own[i]-1:id);drawStar9();return}
  if(net14&&!net14.host){
   if(!S.continent.plus.edit||!clientNation17())return tell14('共同绘制需要执政席位和房主授权。')
   if(performance.now()-(net14.brushAt||0)<240)return
   net14.brushAt=performance.now()
   return order14('set',[settings13.length+2,10,starIdx17,i,tool9])
  }
  if(p.mode!==2&&S.divine.mana<1)return
  if(tool9===5){
   if(!found9(p,i)){setHTML($('hint9'),'请选择空闲陆地，最多容纳 200 个文明');return}
   select9(m.own[i]-1);event9(p,p.tribes[pick9].name+'在荒野建国。')
  }else if(tool9===7){
   if(m.land[i]<2||p.animals.length>=120)return
   p.animals.push(i)
  }else{
   let radius=tool9===6?4:2
   for(let a=-radius;a<=radius;a++)for(let b=-radius;b<=radius;b++){
    let j=i+a+W*b
    if(u+a<0||u+a>=W||j<0||j>=m.land.length||a*a+b*b>radius*radius)continue
    m.land[j]=[0,3,1,4,6,0,7][tool9]
    if(tool9===2||tool9===6)m.own[j]=0
   }
  }
  if(p.mode!==2)S.divine.mana--
  flush9(p);if(net14?.host)publish14();drawStar9()
 }
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,...cam9];prev=-1;if(tool9)act(e)}
 c.onpointermove=e=>{
  if(!drag)return
  if(tool9){if(tool9!==5&&tool9!==7)act(e);return}
  let {scale,W,H}=starBox9()
  cam9=[drag[2]-(e.clientX-drag[0])/scale/W,drag[3]-(e.clientY-drag[1])/scale/H];drawStar9()
 }
 c.onpointerup=e=>{if(drag&&!tool9&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<5)act(e);drag=null}
 c.onpointercancel=()=>drag=null
 c.onwheel=e=>{e.preventDefault();mag9=clamp(mag9*(e.deltaY>0?.8:1.25),1,12);drawStar9()}
}
function starClick9(d){
 let p=star9
 if(starBusy9)return
 if(d.exit9!=null){$('system9').close();star9=null;save();dirty=true;return}
 if(d.cosmos!=null)return starIndex9(+d.cosmos)
 if(d.create9)return makeStar9(d.create9==='blank')
 if(!p)return
 if(d.zoom9)mag9=clamp(mag9*+d.zoom9,1,12)
 if(net14?.host&&(d.rename9!=null||d.reset9!=null))publish14()
 if(d.rate9!=null)S.rate=+d.rate9
 if(d.next9!=null){S.rate=0;for(let i=0;i<1440;i++)tick();save()}
 if(d.pencil!=null)tool9=+d.pencil
 if(d.rename9!=null){
  let t=p.tribes[pick9];t.name=safeText($('title9').value,14)||t.name;t.color=$('flag9').value;t.race=+$('race9').value;cells9(p).redraw=null;save()
 }
 if(d.reset9!=null&&confirm('覆灭这颗行星上的全部文明？废墟将在十天寒冬后迎来新文明。')){
  let m=cells9(p)
  for(let i=0;i<m.own.length;i++)if(m.own[i]){m.own[i]=0;m.land[i]=7}
  p.tribes=[];p.winter=p.rebirth=10;p.animals=[];select9(-1);flush9(p);event9(p,'天空被火山灰笼罩，旧文明消逝。');save()
 }
 drawStar9()
}
function check9(w,bad){
 let a=w.nine
 if(!a)return
 if(!Array.isArray(a.stars)||a.stars.length>24||!Array.isArray(a.log)||!Array.isArray(a.signs))bad()
 for(let e of w.edges)if(e.war&&(!Number.isInteger(e.war.unit)||e.war.unit<0||e.war.unit>2))bad()
 for(let n of w.states)if(!n.plan||!Array.isArray(n.legions)||n.legions.length!==3||n.plan.to>=w.states.length)bad()
 for(let p of a.stars){
  if(![96,128,192,256,320].includes(p.width)||p.tribes.length>200||!Array.isArray(p.log)||!Array.isArray(p.animals)||!Array.isArray(p.visitors))bad()
  let m=cells9(p)
  if(m.own.length!==p.width*p.width*9/16||m.land.length!==m.own.length||m.own.some(i=>i>p.tribes.length)||m.land.some(i=>i>7))bad()
  if(!Array.isArray(p.tribes)||p.animals.length>120||typeof p.name!=="string"||!Number.isFinite(p.seed+p.rng+p.mode+p.climate+p.cycle+p.winter+p.rebirth+p.rich))bad()
  for(let t of p.tribes)if(!/^#[0-9a-f]{6}$/i.test(t.color)||t.origin>=w.states.length||!Number.isFinite(t.capital+t.pop+t.tech))bad()
 }
}

