const pics={}
function pic(key,size=26){
 if(typeof key==='number'&&!genesis&&S?.people[key]){
  let p=S.people[key];return pics['look'+p.look+'-'+p.shirt]??=icon(p.look,size,p.shirt)
 }
 return pics[key+'-'+size]??=icon(key,size)}
const key='mosswind-v1'
let saved=true,offline=0
function save(){
 if(net14)return
 if(genesis||!S?.created)return
 try{S.last=Date.now();writeGame12(+slot,JSON.stringify(film?{...S,rate:film.prev}:S))}
 catch{failSave12()}
}
function loadGame(){
 let active=vaultActive12
 try{active||=Number(localStorage.getItem(key+'-active'))}catch{}
 slot=slots18.includes(active)?active:1
 try{
  const raw=readSlot(slot)
  S=JSON.parse(raw)
  if(raw&&(!Array.isArray(S?.people)||!Number.isSafeInteger(S.time)))throw Error()
  if(S?.people&&!S.divine)try{
   if(!localStorage.getItem(key+'-legacy'))localStorage.setItem(key+'-legacy',raw)
  }catch{}
 }catch{
  const failed=slot
  S=null
  slot=freeSlot18()
  if(!slot){slot=failed;vaultBlocked12=true;saved=false}
  setTimeout(()=>toast('槽位 '+failed+' 无法读取，已保护原存档。'+(vaultBlocked12?'自动保存已暂停。':'新世界将写入槽位 '+slot+'。')),500)
 }
 if(!S?.people){newWorld();awaken();drawGround(phase());beginWorld(slot);return}
 S.created=true;awaken();drawGround(phase());catchUp()
}
function catchUp(){
 if(net14)return
 if($("cabinet13").open||$("family12").open||$("annals11").open||$("war10").open||genesis||!S.rate||!S.away||epochIndex>=0)return
 const elapsed=Math.min(14*1440,Math.floor((Date.now()-S.last)*.003))
 if(elapsed<3)return
 let prior=sample11(S.continent),start=S.time;S.continent.lastFleet=S.continent.ocean.arrivals;summaryMode=true
 try{for(let j=0;j<elapsed;j++)tick()}finally{summaryMode=false}
 if(elapsed>=60){awayStory(start);recap11(S.continent,prior,"离开期间")}
 save()
}
let toastTimer
function toast(str){$('toast').textContent=str;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,4200)}
let view='',selected=-1,follow=false,zoom=1,cx=-14,cy=0,scale=2,prevRate=1,anim=0,accum=0,dirty=true
const scene=layer(1,1)
let viewW,viewH,ox,oy
function resize(){
 map.width=innerWidth;map.height=innerHeight
 scale=Math.max(innerWidth/654,innerHeight/406,1.6)*zoom
 scale=Math.max(scale,innerWidth/2358,innerHeight/636)
 viewW=innerWidth/scale;viewH=innerHeight/scale
 scene.width=Math.ceil(viewW);scene.height=Math.ceil(viewH)
 screenCtx.imageSmoothingEnabled=false
 if(innerWidth<=720&&cx===-14)cx=-32
 dirty=true
}
function zoomBy(v,x=innerWidth/2,y=innerHeight/2){
 if(atlasMode){zoomAtlas(v,x,y);return}
 let old=scale;zoom=clamp(zoom*v,.15,3.8);resize()
 cx+=(x-innerWidth/2)*(1/old-1/scale);cy+=(y-innerHeight/2)*(1/old-1/scale)
}
function focus(p){
 cx=p.x+(innerWidth>720&&view?165/scale:0)
 cy=p.y+(innerWidth<=720&&view?innerHeight*.23/scale:0)-12;dirty=true
}
function light(x,y,r){
 let a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,'#ffb42e91');a.addColorStop(1,'#ff8d2900');g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2)
}
function paint(){
 if(atlasMode){atlasRender();return}
 if(phase()!==season)drawGround(phase())
 if(follow&&selected>=0)focus(S.people[selected])
 let t=anim
 cx=clamp(cx,-1180+viewW/2,1180-viewW/2);cy=clamp(cy,-320+viewH/2,320-viewH/2)
 ox=round(cx-viewW/2);oy=round(cy-viewH/2)
 g=scene.getContext('2d');g.setTransform(1,0,0,1,-ox,-oy)
 g.drawImage(ground,-480,-320);paintTowns(t);childrenArt(t)
 for(let [x,y,r] of ripples){
   if(bridges.some(b=>Math.abs(y-b)<21))continue
   let a=sin(t*1.9+r+y)
   if(a>0)rect(x+3*a,y,2+4*a,1,'#bbf9e6')
   if(a>.91)rect(x+2,y-1,1,3,'#effff3')
 }
 fire(-5,11,t)
 let objects=scenery.filter(p=>p.x>ox-40&&p.x<ox+viewW+40&&p.y>oy-10&&p.y<oy+viewH+75)
 if(S.divine.temple)objects.push({x:92,y:52,shrine:true})
 for(let i=0;i<S.level;i++)objects.push({x:projects[i][1],y:projects[i][2],site:i})
 if(S.work){let [,x,y]=projects[S.level];fence(x-17,y,3);pile(x-13,y-4)}
 for(let j=0;j<5;j++){
  let u=j<3?-178:39,v=j<3?43:94
  chicken(u+sin(j*8+t*.49)*12+j*4,v+cos(t*.38+j*8)*5,t+j,cos(j*8+t*.49)>0?1:-1)
 }
 for(let p of S.people){
  p.vx=p.x;p.vy=p.y
  if(p.path.length){
   let [x,y]=p.path[p.path.length-1],f=Math.min(1,2.65*accum/Math.hypot(x-p.x,y-p.y))
   p.vx+=f*(x-p.x);p.vy+=f*(y-p.y)
  }
  objects.push(p)
 }
 objects.sort((a,b)=>a.y-b.y)
 for(let p of objects){
  if(p.shrine){shrine();continue}
  if(p.img){
   if(S.people.some(o=>Math.abs(o.vx-p.x)<18&&o.vy<p.y&&o.vy>p.y-38))g.globalAlpha=.48
   g.drawImage(p.img,p.x-40,p.y-70);g.globalAlpha=1;continue
  }
  if(p.site!=null){projectArt(p.site,p.x,p.y,t);continue}
  let x=round(p.vx),y=round(p.vy)
  if(p.id===selected){oval(x,y-1,11,4,'#fff4aa');oval(x,y-1,9,3,'#dbac44')}
  let walk=p.path.length?Math.floor(t*8)%4:0
  if(!p.path.length&&p.task==='fish'){
   let d=p.town||x<river(y)?1:-1
   p.direction=d;line(x+d*4,y-8,x+d*17,y-21,brown);line(x+d*17,y-20,x+d*24,y+1,'#fffbd0')
   rect(x+d*24-1,y+sin(t*4),3,2,'#e85232')
  }
  person(x,y,p.look,walk,p.direction,false,p.shirt)
  if(p.partner&&p.task==='chat'&&p.met>=0&&S.people[p.met].uid===p.partner&&!p.path.length)iconArt('heart',x+9,y-21)
 }
 rotor(238,-86,t);politicalArt(t)
 for(let [x,y,,,] of houses){
  if(x===238)continue
  for(let j=0;j<4;j++){
   let h=(j*7+t*6+x+480)%28
   oval(x+14+h*.42+sin(t+h*.25)*2,y-54-h,2+Math.floor(h/9),2+Math.floor(h/12),'rgba(255,250,219,'+(.55-h*.019)+')')
  }
 }
 let darkness=clamp((Math.abs(hour()-12.25)-4.6)/2.6,0,1)
 if(darkness>0){
  rect(ox,oy,scene.width,scene.height,'rgba(243,116,45,'+sin(darkness*Math.PI)*.23+')')
  rect(ox,oy,scene.width,scene.height,'rgba(21,29,79,'+darkness*.61+')')
  g.globalAlpha=darkness
  for(let [x,y,,,] of houses){light(x,y-10,35);if(x!==238)for(let k of [-14,14])rect(x+k-4,y-16,9,9,'#ffc542a6')}
  for(let n of [1,2]){light(centers[n],10,52);for(let [x,y] of buildings)light(x+centers[n],y-11,35)}
  light(-5,9,56+sin(t*5)*3);fire(-5,11,t)
  g.globalAlpha=1
 }
 for(let i=0;i<56;i++){
  let x=ox+(i*143.5+t*5)%960,y=(i*47.8+t*3+sin(t+i)*6)%640-320
  rect(x,y,2,1,darkness>.8?'#ffef86':season===0?'#ffe4bc':'#fff6dc')
 }
 divineArt(t)
 screenCtx.drawImage(scene,0,0,scene.width*scale,scene.height*scale)
 drawLabels()
}
function drawLabels(){
 let used=[]
 for(let p of S.people){
  let node=$('n'+p.id)
  if(!node){node=document.createElement('div');node.className='tag';node.id='n'+p.id;$('labels').append(node)}
  node.hidden=!S.labels&&selected!==p.id
  if(node.hidden)continue
  let x=round((p.vx-ox)*scale),y=round((p.vy-oy-24)*scale)
  while(used.some(([a,b])=>Math.abs(a-x)<53&&Math.abs(b-y)<24))y-=25
  used.push([x,y])
  node.style.left=x+'px';node.style.top=y+'px';node.classList.toggle('chosen',p.id===selected)
  let k=p.path.length?'':({fish:'fish',farm:'wheat',sleep:'zz',chat:'heart',build:'log',learn:'book'}[p.task]|| (p.id===0?'heart':''))
  let mark=k&&((p.id%3===0)||['chat','sleep','farm','build'].includes(p.task))?k:''
  if(government(p.town).uid===p.uid)mark='crown'
  if(p.vision&&p.vision.until>S.time&&!p.vision.done)mark='moon'
  if(p.rebel)mark='bolt'
  if(node.dataset.who!==names[p.id]||node.dataset.mark!==mark){node.dataset.who=names[p.id];node.dataset.mark=mark;node.innerHTML=names[p.id]+(mark?'<span class="bubble">'+(mark==='zz'?'Zz':pic(mark,22))+'</span>':'')}
 }
}
let drag,points=new Map(),distance=()=>Math.hypot(...['clientX','clientY'].map(k=>Array.from(points.values())[0][k]-Array.from(points.values())[1][k]))
map.onpointerdown=e=>{
 map.setPointerCapture(e.pointerId);points.set(e.pointerId,e)
 $('mapTip').hidden=true
 drag={x:e.clientX,y:e.clientY,cx,cy,ax,ay,urbanX,urbanY,moved:points.size>1}
}
map.onpointermove=e=>{
 if(!drag||!points.has(e.pointerId)){
  if(atlasMode&&!view&&e.pointerType==='mouse'){
   if(cityScene>=0){let [u,v]=streetLight12();if(Math.hypot(u-e.clientX,v-e.clientY)>=18){$('mapTip').hidden=true;map.style.cursor='grab';return}}
   if(epochIndex<0&&!planetMode&&battleView<0)atlasPointer(e.clientX,e.clientY)
  }
  return
 }
 if(points.size===2){let d=distance();points.set(e.pointerId,e);if(d)zoomBy(distance()/d);return}
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(drag.moved||Math.abs(dx)+Math.abs(dy)>4){motion=null;watchShip=-1;drag.moved=true;follow=false
 if(atlasMode){
  if(planetMode){turnGlobe(dx,dy);drag.x=e.clientX;drag.y=e.clientY;return}
  if(cityScene>=0){urbanX=drag.urbanX-dx/urbanMag;urbanY=drag.urbanY-dy/urbanMag}
  else{ax=drag.ax-dx/mag;ay=drag.ay-dy/mag}
  dirty=true;return
 }
 cx=drag.cx-dx/scale;cy=drag.cy-dy/scale;dirty=true}
}
map.onpointerup=e=>{
 points.delete(e.pointerId)
 if(drag&&!drag.moved){
  if(atlasMode){drag=null;if(epochIndex>=0)return;chooseLand(e.clientX,e.clientY);return}
  let hit=S.people.find(p=>{
   let b=$('n'+p.id).getBoundingClientRect()
   return (Math.abs(p.vx-ox-e.clientX/scale)<10&&Math.abs(p.vy-oy-e.clientY/scale-10)<14)||(b.left<=e.clientX&&b.right>=e.clientX&&b.top<=e.clientY&&b.bottom>=e.clientY)
  })
  let child=S.children.find(c=>hour()>=6&&hour()<21&&Math.abs(c.x-ox-e.clientX/scale)<8&&Math.abs(c.y-oy-e.clientY/scale-7)<10)
  let council=centers.findIndex((c,i)=>Math.abs(c+standardX(i)-ox-e.clientX/scale)<12&&Math.abs(standardY(i)-oy-e.clientY/scale-27)<18)
  if(hit)openPanel('profile',hit.id)
  else if(council>=0){openPanel('realm');townTab=council;councilTab='vote';refreshPage()}
  else if(child)openBio(child.uid)
  else if(view)openPanel('')
 }
 drag=null
}
map.onpointercancel=e=>{points.delete(e.pointerId);drag=null}
map.onpointerleave=()=>{$('mapTip').hidden=true;hoverZone=hoverLane=hoverProvince=-1;dirty=true}
map.onwheel=e=>{e.preventDefault();zoomBy(e.deltaY>0?.89:1.12,e.clientX,e.clientY)}
window.onresize=resize
const sections={world:['七洲舆图','crown'],realm:['山谷诸邦','flag'],atlas:['山谷地图','village'],family:['家族与姻缘','heart'],life:['一生与家谱','book'],powers:['神迹与神谕','star'],laws:['世界法则','book'],faith:['信仰与神格','moon'],notes:['神之笔记','book'],slots:['平行世界','village'],people:['居民','people'],social:['关系','heart'],civil:['文明','village'],history:['世界见闻','book'],settings:['世界设置','sprout'],profile:['居民档案','people'],reset:['重新开始','village']}
function initUI(){
 $('crest').innerHTML=pic('village',52);$('book').innerHTML=pic('book',26)
 $('fold').innerHTML=svg('M6 9l6 6 6-6',18)
 $('center').innerHTML=svg('M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 1v5M12 18v5M1 12h5M18 12h5M12 11v2',25)
 $('gear').innerHTML=svg('M10 2h4l.6 2.6 2 .9L19 4.3l2.2 3.5-1.9 1.8.3 2.2 2.4 1.3-1 4-2.8-.1-1.5 1.6.3 2.5-4 1.1-1.3-2.3-2.3-.4-1.9 1.8-3.4-2.4 1-2.6-1-2L2 14v-4l2.5-.7 1-2.1-1-2.1 3.7-2 1.8 1.4z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',25)
 $('dock').innerHTML=['people','social','civil'].map(k=>'<button data-open="'+k+'">'+pic(sections[k][1],38)+sections[k][0]+'</button>').join('<i></i>')
}
const action=(id,str,primary=false)=>'<button class="action '+(primary?'primary':'')+'" data-do="'+id+'">'+str+'</button>'
const stat=(name,val)=>'<div class="stat">'+name+'<meter max="100" value="'+val+'"></meter><b>'+round(val)+'</b></div>'
const face=id=>'<button data-id="'+id+'">'+pic(id,38)+names[id]+'</button>'
function eventRow(e,full){
 const when=(full?'第'+day(e.time)+'天 ':'')+clockText(e.time)
 let m=e.msg.replace(/小满|阿澈|麦子|铃兰|岩松|桃枝|青禾|星野|冬青|小夏|谷雨|云川/g,'<strong>$&</strong>')
 let a=e.id>=0?'button':'div'
 return '<'+a+' class="event" '+(e.id>=0?'data-id="'+e.id+'"':'')+'><span class="stamp">'+when+'</span>'+pic(e.kind,20)+'<span>'+m+'</span></'+a+'>'
}
function openPanel(v,id=-1){
 $('mapTip').hidden=true
 if(v==='realm'){councilTab='map';townTab=region();S.politics.unread=0}
 view=v;chosen='';follow=false;selected=id;godNav()
 if(v==='notes'){S.divine.unread=0;archiveFilter='all'}
 $('content')._html=null;$('drawer').hidden=!v
 if(view){
  $('heading').innerHTML=pic(sections[v][1],28)+sections[v][0]
  $('content').scrollTop=0
  if(id>=0)focus(S.people[id])
 }
 document.querySelectorAll('#dock button').forEach(b=>b.classList.toggle('on',b.dataset.open===v))
 dirty=true;updateUI()
}
function panelContent(){
 if(view==='world')return worldPanel()
 if(view==='realm')return assembly()
 if(['atlas','family','life'].includes(view))return familyPanel()
 if(godPages[view]||view==='slots')return godContent()
 if(view==='history')return S.log.map(e=>eventRow(e,true)).join('')
 if(view==='people')return '<button class="action kin" data-census="-1">家谱与人生足迹</button><div class="muted">'+S.people.length+' 位居民 · 点击头像，看看他们的生活</div>'+S.people.slice().sort((a,b)=>(b.town===region())-(a.town===region())).map(p=>'<button class="row" data-id="'+p.id+'">'+pic(p.id,48)+'<span>'+names[p.id]+' · '+role(p)+'<small>'+titles(p.town)+' · '+status(p)+'</small></span><b>'+pic('heart',20)+' '+mood(p)+'</b></button>').join('')
 if(view==='profile'){
  let p=S.people[selected],i=p.id
  let friends=Object.entries(p.friends).sort((a,b)=>b[1]-a[1])
  return '<div class="bio">'+pic(i,72)+'<div><strong>'+names[i]+'</strong>　'+traits[p.trait]+' · '+role(p)+'<small>'+titles(p.town)+' · '+status(p)+'</small></div></div>'+(government(p.town).uid===p.uid?'<button class="action" data-government="'+p.town+'">'+pic('crown',25)+republic(p.town)+' · '+rankName(p.town)+' ›</button>':'')+bioButton(p)+
  '<div class="notice">心愿　'+wishes[p.wish]+'<br>已经实现了 '+p.finished+' 个心愿</div>'+
  '<p>'+attitude(p)+' · 第 '+p.generation+' 代'+(p.sick>S.time?' · 生病中':'')+'</p>'+(p.testimony?'<div class="notice">'+p.testimony+'</div>':'')+'<button class="action ink" data-dream="'+i+'">'+pic('moon',24)+'托梦给'+names[i]+'</button>'+stat('心情',mood(p))+stat('饱腹',p.hunger)+stat('精力',p.energy)+stat('社交',p.social)+stat('无聊',p.bored)+
  action('follow',follow?'停止跟随':'跟随'+names[i],true)+'<h3>人际关系</h3>'+
  (friends.map(([o,v])=>'<div class="pair">'+face(+o)+'<b>'+relation(v)+' · '+v+'</b></div>').join('')||'<small>还没有结识新朋友</small>')+
  '<h3>记忆</h3>'+p.mem.map(m=>'<p><small>第 '+day(m.time)+' 天　'+clockText(m.time)+'</small><br>'+m.msg+'</p>').join('')+'<button class="action" data-open="people">查看所有居民</button>'
 }
 if(view==='social'){
  let list=[]
  for(let p of S.people)for(let [id,val] of Object.entries(p.friends))if(p.id<+id)list.push([p.id,+id,val])
  return '<button class="action ink" data-open="family">查看姻缘与家族</button><p>山谷里有 '+list.filter(x=>x[2]>=40).length+' 对朋友。亲密度达到 40 成为朋友，达到 80 成为挚友。</p>'+list.sort((a,b)=>b[2]-a[2]).map(([a,b,v])=>'<div class="pair">'+face(a)+pic('heart',19)+face(b)+'<b>'+relation(v)+' '+v+'</b></div>').join('')
 }
 if(view==='civil'){
  let town=region(),village=ledger(town),next=projects[village.level]
  return '<button class="action kin" data-government="'+town+'">'+pic('flag',24)+republic(town)+' · '+sovereign(town)+' ›</button><p></p><b>'+titles(town)+' · '+['初生聚落','农耕村落','集市小镇','求知之乡','工匠之城','繁荣城镇','星光之城'][village.level]+'　·　第 '+(Math.floor(seasonNumber()/4)+1)+' 年</b><p>'+locals(town).length+' 位居民　'+village.food+' 食物　'+village.wood+' 木材　'+village.lore+' 知识</p>'+
  (next?'<div class="notice">下一项建设　<b>'+next[0]+'</b><br>木材 '+village.wood+' / '+next[3]+'　知识 '+village.lore+' / '+next[4]+'<br>已出工 '+village.work+' / '+(3+village.level)+' 次<br><small>'+(village.wood<next[3]?'还缺 '+(next[3]-village.wood)+' 份木材。':'')+(village.lore<next[4]?'还需 '+(next[4]-village.lore)+' 点知识。':'')+'物资齐备后，居民会自行开工。</small></div>':'<p>所有公共建筑已经落成。每年春天，居民都会庆祝观星节。</p>')+
  projects.map(([name,x,y,w,l,info],i)=>'<button class="row" data-site="'+i+'">'+pic(i<village.level?'village':'log',38)+'<span>'+name+' · '+(i<village.level?'已落成':i===village.level?'筹建中':'规划中')+'<small>'+info+'</small></span></button>').join('')+
  '<h3>山谷大事记</h3>'+S.records.slice().reverse().map(e=>'<p>第 '+day(e.time)+' 天　'+e.msg+'</p>').join('')+'<p>第 1 天　八位居民建立了'+S.title+'</p>'+(S.children.some(c=>c.town===town)?'<h3>下一代</h3>'+S.children.filter(c=>c.town===town).map(c=>'<p>'+c.parent+'家的'+c.name+' · '+(c.adult?'已成年':'成长中')+'</p>').join(''):'')
 }
 if(view==='settings')return '<button data-hub="open/7" class="action">世界中心 · 云存档</button><button class="action" data-manual="open">游戏说明 · README</button>'+(atlasMode?cta('world','guide','七洲地图 · 游玩指南',true):'')+'<button class="action ink" data-open="slots">平行世界 · 切换或创世</button>'+action('music','四季音乐　'+(S.volume?'开启':'关闭'))+'<p></p><b>观察山谷</b><p>拖动地图平移，滚轮或双指缩放。点击居民可以查看记忆。按空格键暂停或继续，Esc 关闭面板。</p><p>每 '+S.laws.length+' 天换季。常速下，现实 1 秒等于谷中 3 分钟。居民根据性格、需求、心愿与关系自主行动。</p>'+action('labels','居民姓名　'+(S.labels?'显示':'隐藏'))+action('away','离开期间演化　'+(S.away?'开启':'关闭'))+'<p>离开后按常速推演，最多补算 14 个谷中日。暂停时世界会停在原地。</p><h3>本地存档</h3><p>'+(saved?(vaultMode12?'已启用浏览器扩展存储，旧版存档保留。':'自动保存在此浏览器。')+'移动网页或清理数据前请导出。':'浏览器存储不可用，请手动导出。')+'</p>'+action('export','导出存档')+action('zip','下载压缩备份')+action('import','导入存档')+'<button class="action" data-open="reset">重新开始</button>'
 if(view==='reset')return '<p>将清除本地的当前世界，重新开始第一天。可以先导出存档。</p>'+action('export','导出当前存档')+action('new','确认重新开始')+'<button class="action" data-open="settings">取消</button>'
 return ''
}

function setHTML(el,data){if(el._html!==data){el.innerHTML=data;el._html=data}}
function updateUI(){
 legend8()
 regionHUD();realmHUD()
 dashboard()
 $('date').textContent=seasons[phase()]+'季 · 第 '+day()+' 天'
 $('time').textContent=clockText(S.time)
 setHTML($('weather'),weather()==='rain'?pic('rain',32):hour()>=6&&hour()<19?pic('sun',34):pic('star',32))
 if(!atlasMode)setHTML($('storage'),[['people',locals(region()).length,'人口'],['wheat',ledger(region()).food,'食物'],['log',ledger(region()).wood,'木材']].map(([k,v,n])=>'<span title="'+n+'">'+pic(k,k==='people'?32:26)+'<b>'+v+'</b></span>').join(''))
 setHTML($('latest'),S.log.slice(0,3).map(e=>eventRow(e,false)).join(''))
 const pause=document.querySelector('[data-do="pause"]')
 setHTML(pause,S.rate?'<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="4" width="5" height="16" rx="1"/><rect x="14" y="4" width="5" height="16" rx="1"/></svg>':'<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M6 3L21 12L6 21Z"/></svg>')
 pause.classList.toggle('active',!S.rate)
 document.querySelectorAll('[data-rate]').forEach(b=>b.classList.toggle('active',+b.dataset.rate===S.rate))
 $('zoom').style.visibility=view?'hidden':''
 if(view&&(!['powers','laws','slots'].includes(view)||$('content')._html==null))setHTML($('content'),panelContent())
 updateWorldHeader();if(atlasMode)atlasPanelUI()
 else{$('stage').classList.remove('global','streets');$('storage').dataset.open='civil';$('storage').title='查看文明与物资';$('center').title='回到村庄中心'}
 refreshGod()
}
function togglePause(){if(S.rate){prevRate=S.rate;S.rate=0}else S.rate=prevRate;dirty=true;save()}
function resetCamera(){if(atlasMode){urbanX=550;urbanY=350;urbanZoom=1;centerGlobe();return}follow=false;zoom=1;cx=-14;cy=0;resize()}
function importGame(){
 const input=document.createElement('input');input.type='file';input.accept='.json,.gz,application/json,application/gzip'
 input.onchange=async()=>{
  let candidate
  const old=S,originalSlot=slot,wasCreating=genesis,destination=creating
  try{
   let file=input.files[0];if(!file)return
   const data=JSON.parse(await readFile18(file))
   if(net14||S!==old||genesis!==wasCreating||slot!==originalSlot||creating!==destination)return
   validateTree18(data)
   if(![0,1,3,10,50].includes(data.rate)||!Number.isInteger(data.time)||!projects[data.level]&&data.level!==6||!Array.isArray(data.log)||!Array.isArray(data.records)||!Array.isArray(data.people)||data.people.length<8||data.people.length>36)throw Error()
   for(let [i,p] of data.people.entries())if(p.id!==i||!Array.isArray(p.path)||!Array.isArray(p.mem)||!p.encounters||!p.skills||!p.friends||!Object.hasOwn(verb,p.task)||!Number.isFinite(p.x+p.y+p.left+p.energy+p.hunger+p.social))throw Error()
   checkWorld(data)
   if(S.created&&(!genesis||creating===slot)&&!confirm('用这个存档替换当前山谷吗？'))return
   candidate=data;S=data;S.created=true;awaken()
   if(genesis){slot=creating;endRitual()}
   if(!S.volume)music()
   setAtlas(true);resetCamera();$('labels').replaceChildren();openPanel('');paint();save();toast('存档已恢复')
  }catch(err){
   if(S!==old&&S!==candidate)return
   if(S!==old){
    S=old;slot=originalSlot;awaken()
    if(wasCreating&&!genesis){genesis=true;$('birth').showModal()}
   }
   const message=err.message?.includes('超过 64 MB')?'存档超过 64 MB。':'无法读取，请选择完整的苔风谷 JSON 或压缩备份。'
   if(genesis&&$('toneDesc'))$('toneDesc').textContent=message
   else toast(message)
  }
 }
 input.click()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-manual],#manual16 nav a')
 if(!b)return
 e.preventDefault();e.stopPropagation()
 const dlg=$('manual16')
 if(b.hash){$(b.hash.slice(1)).scrollIntoView();return}
 if(dlg.open)dlg.close()
 else{dlg.showModal();dlg.scrollTop=0}
},true)
$('manual16').onkeydown=e=>e.stopPropagation()
document.onclick=e=>{
 let el=e.target.closest('button');if(!el)return
 let d=el.dataset
 if(d.net!=null){action14(d.net);return}
 if(net14&&$('system9').open){
  if(d.exit9!=null||d.cosmos!=null||d.zoom9!=null||d.pencil!=null||net14.host&&(d.create9||d.rename9!=null||d.reset9!=null))starClick9(d)
  return
 }
 if(net14&&!(net14.active&&(d.m13||d.gov13||d.lens||d.cargo13||d.city||d.nation||d.zone||d.enter||d.survey||d.locate||['political','earth','globe','water','states','back','country','town','globes','routes','land'].includes(d.world)||['in','out','close','resetCam'].includes(d.do))))return
 if(film&&d.cine==null)endFilm()
 if(skipRun){if(d.world==='stopjump')skipRun.stopping=true;return}
 if(genesis){ritualClick(d);return}
 if(d.cargo13!=null){atlasGood13=(atlasGood13+10+Number(d.cargo13))%10;landRevision=-1;dirty=true;legend8();return}
 if(d.gov13!=null){openGov13(+d.gov13,d.site13!=null?+d.site13:-1);return}
 if($('cabinet13').open){pressDesk13(d.m13);return}
 if(d.album12!=null||$('family12').open){press12(d);return}
 if(d.annals!=null||$('annals11').open){act11(d);return}
 if(d.front10!=null||d.report!=null||$('war10').open){click10(d);return}
 if(d.cosmos!=null||$('system9').open){starClick9(d);return}
 if(d.rivals!=null){let a=S.continent.nine;a.gods=!a.gods;save();refreshPage();return}
 if(pending8||eightAction(d))return
 worldAction(d,el);familyClick(d);godClick(d);politicsClick(d)
 if(d.id!=null)openPanel('profile',+d.id)
 if(d.open)openPanel(view===d.open?'':d.open)
 if(d.rate){S.rate=+d.rate;save()}
 if(d.site!=null){
  let town=region(),[name,x,y]=projects[d.site]
  if(town){[x,y]=localProjects[d.site];x+=centers[town]}
  openPanel('');cx=x;cy=y;toast(name+(+d.site<ledger(town).level?'':' · 规划用地'))
 }
 switch(d.do){
  case 'pause':togglePause();break
  case 'fold':$('feed').classList.toggle('folded');break
  case 'close':openPanel('');break
  case 'in':zoomBy(1.2);break
  case 'out':zoomBy(1/1.2);break
  case 'resetCam':resetCamera();break
  case 'follow':follow=!follow;break
  case 'labels':S.labels=!S.labels;save();break
  case 'away':S.away=!S.away;save();break
  case 'new':openPanel('');beginWorld(slot);break
  case 'zip':archiveFile18(S,toast).catch(()=>toast('无法压缩备份，请导出完整 JSON。'));break
  case 'export':{
   save();let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download=S.title+'-第'+day()+'天.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);break
  }
  case 'import':importGame();break
 }
 dirty=true;updateUI()
}
$('system9').oncancel=e=>{e.preventDefault();starClick9({exit9:1})}
$('war10').oncancel=e=>{e.preventDefault();exit10()}
$('annals11').oncancel=e=>{e.preventDefault();act11({a11:'close'})}
$('cabinet13').onchange=e=>deskField13(e.target)
$('cabinet13').oncancel=e=>{e.preventDefault();closeGov13()}
$('family12').oncancel=e=>{e.preventDefault();close12()}
window.onkeydown=e=>{
 if(net14||$("hub17").open||$("room14").open)return
 if($('cabinet13').open){if(e.code==='Space'&&!['INPUT','SELECT','BUTTON'].includes(e.target.tagName)&&!desk13.menu){e.preventDefault();if(!e.repeat)desk13.remaining?stopDeskTime13():startDeskTime13(1,true)}return}
 if($('family12').open)return
 if($('annals11').open)return
 if($('war10').open)return
 if($('system9').open)return
 if(skipRun){if(e.key==='Escape')skipRun.stopping=true;return}
 if(genesis)return
 if(e.key==='Escape'&&(e.target.tagName==='INPUT'||e.target.tagName==='SELECT'))e.target.blur()
 else if(['INPUT','SELECT'].includes(e.target.tagName))return
 if(e.code==='KeyH'||clean8&&e.key==='Escape'){quiet8();return}
 if(e.key==='Escape'&&brush8>=0){brush8=-1;updateUI();return}
 if(e.code==='KeyG'&&atlasMode){cityScene=-1;centerGlobe();openPanel('');return}
 if(e.key==='Escape'&&film){endFilm();return}
 if(e.key==='Escape'&&(planetMode||battleView>=0)&&!view){centerGlobe();updateUI();return}
 if(e.key==='Escape'){if(epochIndex>=0){reviewEpoch(-1);return}if(view)openPanel('');else if(atlasMode&&cityScene>=0)worldAction({world:'back'},{});else if(!atlasMode)setAtlas(true)}
 if(epochIndex<0&&e.code==='Space'){e.preventDefault();if(!e.repeat){togglePause();updateUI()}}
}
let last=performance.now(),frame=0,uiTime=0,saveTime=0
function loop(now){
 requestAnimationFrame(loop)
 if(document.hidden||genesis||skipRun)return
 let dt=Math.max(0,Math.min(2,(now-last)/1000));last=now
 if(net14&&!net14.active||$("room14").open||$("manual16").open||$("hub17").open)return
 if($("cabinet13").open){animate13(now);return}
 if($("family12").open){animate12(now);return}
 if($("annals11").open){animate11(now);return}
 if($("war10").open){animate10(now);return}
 glide(now);streamHistory(now);advanceFilm(now,dt)
 if(S.rate&&epochIndex<0){accum+=dt*3*S.rate;anim+=dt*Math.sqrt(S.rate)}
 while(accum>=1){accum--;tick();dirty=true}
 if($('system9').open){
  if(now-frame>250){drawStar9();frame=now}
 }else if(dirty||S.rate&&epochIndex<0&&now-frame>=32){paint();frame=now}
 if((dirty&&now-uiTime>140)||now-uiTime>500){updateUI();uiTime=now}
 if(now-saveTime>4500){save();saveTime=now}
 dirty=false
}
vaultBoot12(()=>{
document.addEventListener('pointerdown',()=>{if(S.volume&&!melody)music()})
loadGame();initUI();resize();updateUI();paint();save();boot14()
last=performance.now()
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)save()
 else{catchUp();last=performance.now();dirty=true}
})
window.addEventListener('pagehide',()=>{if(!document.hidden)save()})
requestAnimationFrame(loop)
})
