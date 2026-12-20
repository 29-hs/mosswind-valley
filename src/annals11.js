const fields11=['领土','人口','兵力','国库','稳定','厌战'],units11=[' 城',' 人',' 人',' 金','%','%']
let zoom11=true,box11
let id11=0,peer11=-1,col11=0,index11=0,run11=false,step11=0,frames11=[],raster11=null
function sample11(w){
 let data=w.states.map(n=>[0,0,n.capital<0?0:n.reserve,n.capital<0?0:n.gold,n.stability,n.fatigue,n.capital,n.culture,n.era,n.king||'议会'])
 for(let c of w.cities){let v=data[c.owner];if(!c.outpost&&w.states[c.owner].dev?.born!==0)v[0]++;v[1]+=ppl(c);v[2]+=c.guard}
 for(let e of w.edges)if(e.war)data[e.war.attacker][2]+=e.war.count
 return {t:S.time,data,land:btoa(String.fromCharCode(...w.cities.map(c=>c.owner)))}
}
function daily11(w){
 let f=w.annals.frames
 if(f.at(-1)?.t===S.time)return
 f.push(sample11(w))
 if(f.length>144){
  // Keep both endpoints and daily detail for the most recent two months.
  let k=1,span=Infinity
  for(let j=1;j<f.length-65;j++){
   let delta=f[j+1].t-f[j-1].t
   if(delta<span){span=delta;k=j}
  }
  f.splice(k,1)
 }
}
function check11(w,fail){
 let a=w.annals
 if(!a)return
 if(!Array.isArray(a.frames)||!a.frames.length||a.frames.length>144)fail()
 if(a.previous18&&(!Array.isArray(a.previous18)||a.previous18.length>7))fail()
 for(const b of [a.brief,...(a.previous18||[])].filter(Boolean)){
  if(!Array.isArray(b.ids)||!Array.isArray(b.msg)||b.ids.some(i=>!Number.isInteger(i)||!w.states[i])||b.ids.length!==b.msg.length)fail()
  if(b.people18&&(!Array.isArray(b.people18)||b.people18.length>4||b.people18.some(e=>
   !Number.isSafeInteger(e.time)||typeof e.msg!=='string'||e.msg.length>150||
   (e.uid!=null?!Number.isSafeInteger(e.uid)||e.city!=null:!Number.isInteger(e.city)||!w.cities[e.city]||!Number.isSafeInteger(e.num)))))fail()
  if(b.moments18&&(!Array.isArray(b.moments18)||b.moments18.length>4||b.moments18.some(e=>!Number.isSafeInteger(e.time)||typeof e.msg!=='string'||typeof e.tag!=='string')))fail()
 }
 for(let r of a.frames){
  if(!Number.isInteger(r.t)||!Array.isArray(r.data)||r.data.length!==w.states.length||typeof r.land!=='string'||r.land.length>1000)fail()
  let ids=atob(r.land)
  if(ids.length!==w.cities.length||Array.from(ids).some(i=>i.charCodeAt(0)>=w.states.length))fail()
  for(let v of r.data)if(!Array.isArray(v)||v.length!==10||!v.slice(0,9).every(Number.isFinite)||typeof v[9]!=='string'||v[6]!==-1&&!w.cities[v[6]]||!stages[v[7]])fail()
 }
}
function signed11(v){return (v>0?'+':'')+fullNumber(v)}
function story11(i,a,b){
 let u=a.data[i],v=b.data[i],msg=[]
 if(!v[0]&&v[6]>=0)return '仍是氏族营地，人口变动 '+signed11(v[1]-u[1])+' 人'
 if(!u[0]&&v[0]&&u[6]>=0)msg.push('从氏族立国，定都'+province(v[6]).name+'，现有 '+v[0]+' 城')
 else if(!u[0]&&v[0])msg.push('重新立国，定都'+province(v[6]).name)
 else if(u[0]&&!v[0])msg.push('失去最后的领土，王廷覆亡')
 else if(!v[0])return '两次记录时均无领地'
 else{
  if(u[6]!==v[6])msg.push('从'+province(u[6]).name+'迁都至'+province(v[6]).name)
  if(u[0]!==v[0])msg.push((v[0]>u[0]?'净增':'净失')+Math.abs(v[0]-u[0])+' 城')
  if(u[9]!==v[9])msg.push(v[9]+'接替'+u[9])
  if(u[7]!==v[7])msg.push('进入'+stages[v[7]])
  if(v[5]>=60&&u[5]<60)msg.push('厌战升至 '+v[5]+'%')
  if(!msg.length)msg.push('疆域未变，人口变动 '+signed11(v[1]-u[1])+' 人')
 }
 return msg.join('，')
}
function personalBrief18(w,since){
 const local=[],remote=[]
 for(const p of S.people){
  const plan=p.plans18?.find(v=>v.end>since&&v.end<=S.time&&['finished','other'].includes(v.stage)&&(!v.autonomous||p.priority18))
  if(plan)local.push({time:plan.end,uid:p.uid,msg:safeText(names[p.id]+' · '+planText18(plan),150)})
 }
 for(const f of w.plus?.pins||[]){
  const event=f.dispatch18
  if(!event||event.time<=since||event.time>S.time)continue
  const city=province(f.city),name=person17(city,f.id).name
  remote.push({time:event.time,city:f.city,num:f.id,msg:safeText(city.name+' · '+name+' · '+event.msg,150)})
 }
 const recent=(a,b)=>b.time-a.time
 local.sort(recent);remote.sort(recent)
 const result=[]
 if(local.length)result.push(local.shift())
 if(remote.length)result.push(remote.shift())
 for(const e of [...local,...remote].sort(recent)){
  if(result.length>=4)break
  if(e.city==null||!result.some(v=>v.city===e.city))result.push(e)
 }
 return result.sort((a,b)=>a.time-b.time)
}
function peopleLinks18(w,brief){
 if(!brief.people18?.length)return ''
 return '<h3>牵挂的人</h3>'+brief.people18.map(e=>{
  const label=(e.uid!=null?'':'第 '+day(e.time)+' 天 · ')+esc14(e.msg)
  if(e.uid!=null&&lookup(e.uid))return cta('hub','conversation/'+e.uid,label+' ›')
  if(e.city!=null&&w.plus.pins.some(f=>f.city===e.city&&f.id===e.num))return cta('hub','visit/'+e.city+'/'+e.num,label+' ›')
  return '<div class="story">'+label+'</div>'
 }).join('')
}
function moments18(w,since){
 const rows=[],seen=new Set()
 const add=e=>{
  if(!e||e.time<=since||seen.has(e.msg))return
  seen.add(e.msg)
  rows.push({time:e.time,msg:safeText(e.msg,130),tag:safeText(e.type||e.tag,10)})
 }
 const posts=w.highlights.filter(e=>e.time>since)
 add(posts.find(e=>['覆亡','复国','迁都','分裂'].includes(e.type)))
 add(posts.find(e=>['奇观','纪元','新法'].includes(e.type)))
 const personal=S.divine.history.filter(e=>e.time>since)
 add(personal.find(e=>e.dream18||e.tag==='传说'))
 add(personal.find(e=>['世代','姻缘'].includes(e.tag)))
 for(const e of posts){
  if(rows.length>=4)break
  if(!rows.some(r=>r.tag===e.type))add(e)
 }
 return rows.sort((a,b)=>a.time-b.time)
}
function recap11(w,start,label){
 const end=sample11(w)
 const rank=w.states.map(({id})=>{
  const a=start.data[id],b=end.data[id]
  const score=Number(!!a[0]!==!!b[0])*1000+Number(a[6]!==b[6])*100+Math.abs(b[0]-a[0])*10+
   Number(a[7]!==b[7])*8+Number(a[9]!==b[9])*4+Number(b[5]>=60&&a[5]<60)*2+Math.min(1,Math.abs(b[1]-a[1])/Math.max(1,a[1]))
  return {id,score}
 }).sort((a,b)=>b.score-a.score).map(r=>r.id)
 let ids=Array.from(new Set([...w.watch.slice(0,4),...rank.slice(0,2)]))
 let msg=ids.map(i=>countryName(i)+'　'+story11(i,start,end)+'。')
 let recent=catchReport13(w,start.t)
 if(recent){
  const index=ids.indexOf(w.market.player)
  if(index>=0){ids.splice(index,1);msg.splice(index,1)}
  ids.unshift(w.market.player);msg.unshift(recent)
 }
 const a=w.annals
 if(a.brief){
  a.previous18=[a.brief,...(a.previous18||[])].slice(0,7)
 }
 const title=label+' · 第 '+day(start.t)+' 天'+(day(start.t)===day()?' '+clockText(start.t)+' 至 '+clockText(S.time):' 至第 '+day()+' 天')
 a.brief={from:start.t,to:S.time,title,ids,msg,summary18:label==='推演回顾'?w.journey:w.returned,people18:personalBrief18(w,start.t),moments18:moments18(w,start.t)}
 edition18=0
}
let edition18=0
function brief11(w){
 const a=w.annals,issues=[a.brief,...(a.previous18||[])].filter(Boolean)
 const link=cta('annals',w.watch[0]??0,'列国兴衰 · 对比与回放',true)
 if(!issues.length)return link
 if(edition18>=issues.length)edition18=0
 const b=issues[edition18]
 const nav=issues.length===1?'':'<div class="split">'+(edition18?cta('edition',edition18-1,'‹ 较新'):'')+'<small>'+(edition18+1)+' / '+issues.length+'</small>'+(edition18+1<issues.length?cta('edition',edition18+1,'较早 ›'):'')+'</div>'
 const moments=(b.moments18||[]).map(e=>'<div class="story"><small><b>'+esc14(e.tag)+'</b>第 '+day(e.time)+' 天</small><br>'+esc14(e.msg)+'</div>').join('')
 const summary=b.summary18||(!edition18&&(w.returned||w.journey))
 return '<h3>'+esc14(b.title)+'</h3>'+nav+(summary?'<div class="notice">'+esc14(summary)+'</div>':'')+peopleLinks18(w,b)+moments+b.msg.map((msg,j)=>cta('annals',b.ids[j],esc14(msg))).join('')+
  (!edition18&&b.from!=null&&w.clans?highlights12(w,b.from):'')+link
}
function open11(i){
 let w=S.continent,dlg=$('annals11')
 id11=i;peer11=w.watch.find(k=>k!==i)??-1;col11=0;run11=false
 frames11=w.annals.frames.slice()
 if(frames11.at(-1).t!==S.time)frames11.push(sample11(w))
 else frames11[frames11.length-1]=sample11(w)
 index11=frames11.length-1
 if(!dlg.open)dlg.showModal()
 const nations=w.states.map(n=>[n.id,countryName(n.id)])
 dlg.innerHTML=`<header><div><small>七洲档案馆　/　18.0　·　世界暂停</small><h2>列国兴衰</h2></div><div><button data-a11="download">保存年鉴 ↓</button> <button data-a11="close">返回 ×</button></div></header>
 <main><section><div class="pick11"><select aria-label="主国家" id="first11">${options(nations,id11)}</select><span>对比</span><select aria-label="对比国家" id="second11">${options([[-1,'不对比'],...nations],peer11)}</select><button data-a11="pin" id="pin11"></button></div>
 <div class="atlas11"><canvas id="map11" width="960" height="540"></canvas><button id="zoom11" data-a11="zoom"></button></div>
 <div class="time11"><button data-a11="play" id="play11">▶ 回放</button><input id="range11" aria-label="历史记录" type="range" min="0" max="${index11}" value="${index11}"><b id="date11"></b></div>
 <div id="metric11">${fields11.map((name,k)=>`<button data-col11="${k}">${name}</button>`).join('')}</div>
 <canvas id="chart11" width="960" height="198"></canvas>
 <small>点曲线或拖动时间轴查看记录。近 65 天按日保留，较早记录逐步合并。旧存档从升级时起算。</small></section>
 <aside><div id="read11"></div><h3>历史转折</h3><div id="turn11"></div></aside></main>`
 $('first11').onchange=e=>{id11=+e.target.value;refresh11()}
 $('second11').onchange=e=>{peer11=+e.target.value;if(peer11===id11)peer11=-1;refresh11()}
 $('range11').oninput=e=>{run11=false;index11=+e.target.value;paint11()}
 $('chart11').onclick=e=>{
  let rect=e.target.getBoundingClientRect(),f=clamp(((e.clientX-rect.left)/rect.width*960-90)/840,0,1)
  let t=frames11[0].t+f*(frames11.at(-1).t-frames11[0].t)
  index11=frames11.reduce((best,r,j)=>Math.abs(r.t-t)<Math.abs(frames11[best].t-t)?j:best,0);run11=false;paint11()
 }
 let terrain=layer(960,540),ctx=terrain.getContext('2d');prepareLand();ctx.drawImage(baseLand,0,0,960,540)
 let ids=new Int16Array(960*540)
 for(let j=0;j<ids.length;j++)ids[j]=geo.ownership[cellAt((j%960)*6,Math.floor(j/960)*6)]
 raster11={ids,terrain}
 $('map11').onclick=e=>{
  let c=e.target,r=c.getBoundingClientRect(),scale=Math.min(r.width/960,r.height/540)
  let x=(e.clientX-r.left-r.width/2)/scale/box11.z+box11.cx,y=(e.clientY-r.top-r.height/2)/scale/box11.z+box11.cy
  if(x<0||x>=CW||y<0||y>=CH)return
  let j=geo.ownership[cellAt(x,y)]
  if(j<0)return
  let v=atob(frames11[index11].land).charCodeAt(j)
  if(v===peer11)peer11=id11
  $('first11').value=id11=v;refresh11()
 }
 refresh11()
}
function refresh11(){
 if(peer11===id11)peer11=-1
 $('second11').value=peer11
 for(let opt of $('second11').options)opt.disabled=+opt.value===id11
 let turns=[]
 frames11.forEach((f,j)=>{
  let a=frames11[j-1],v=f.data[id11],u=a?.data[id11]
  if(!u||u[0]!==v[0]||u[6]!==v[6]||u[9]!==v[9]||u[7]!==v[7])
   turns.unshift(`<button data-day11="${j}"><small>第 ${day(f.t)} 天</small>${u?story11(id11,a,f):'首次记录 · '+v[0]+' 城'}</button>`)
 })
 $('turn11').innerHTML=turns.join('');paint11()
}
const inks11=['#ffcb68','#68eed7']
function mapFrame11(f){
 let g=$('map11').getContext('2d'),{terrain}=raster11,owners=atob(f.land),targets=[id11,peer11]
 let z=1/6,cx=CW/2,cy=CH/2,ids=raster11.ids
 let towns=S.continent.cities.filter(c=>targets.includes(owners.charCodeAt(c.id)))
 if(zoom11&&towns.length){
  let xs=towns.map(c=>c.x),ys=towns.map(c=>c.y),x1=Math.min(...xs),x2=Math.max(...xs),y1=Math.min(...ys),y2=Math.max(...ys)
  z=Math.max(z,Math.min(.95,790/(x2-x1+190),392/(y2-y1+175)))
  cx=clamp((x1+x2)/2,480/z,CW-480/z);cy=clamp((y1+y2)/2,270/z,CH-270/z)
 }
 let X=x=>(x-cx)*z+480,Y=y=>(y-cy)*z+270
 box11={z,cx,cy};$('zoom11').textContent=zoom11?'七洲全图':'聚焦疆域'
 if(z>1/6){
  ids=new Int16Array(960*540)
  for(let j=0;j<ids.length;j++)ids[j]=geo.ownership[cellAt(cx+(j%960-480)/z,cy+(Math.floor(j/960)-270)/z)]
  g.drawImage(baseLand,X(0),Y(0),CW*z,CH*z)
 }else g.drawImage(terrain,0,0)
 let im=g.getImageData(0,0,960,540),p=im.data
 let pal=dynasties.map((d,i)=>i===id11?[249,173,54]:i===peer11?[33,220,192]:[54,76,88])
 let prev=new Int16Array(960).fill(-1)
 for(let j=0;j<ids.length;j++){
  let x=j%960,o=ids[j]<0?-1:owners.charCodeAt(ids[j]),left=x&&ids[j-1]>=0?owners.charCodeAt(ids[j-1]):-1
  if(o>=0){
   let edge=left!==o||prev[x]!==o,rgb=pal[o],chosen=targets.includes(o),amount=chosen?.85:.72
   for(let k=0;k<3;k++)p[j*4+k]=edge?(chosen?244:47):p[j*4+k]*(1-amount)+rgb[k]*amount
  }
  prev[x]=o
 }
 g.putImageData(im,0,0)
 f.data.forEach((v,i)=>{
  if(v[6]<0||targets.includes(i))return
  let c=province(v[6]);g.fillStyle='#fff3c088';g.fillRect(X(c.x),Y(c.y),3,3)
 })
 if(z>.35)for(let c of towns){
  let i=owners.charCodeAt(c.id),x=X(c.x),y=Y(c.y)
  if(f.data[i][6]===c.id)continue
  g.drawImage(stronghold(1,i),x-12,y-20,24,26)
  if(z>.64&&towns.length<23)mapText(g,x,y+17,c.name,12)
 }
 let last=null
 for(let [k,i] of targets.entries()){
  if(i<0||f.data[i][6]<0)continue
  let c=province(f.data[i][6]),x=X(c.x),y=Y(c.y),ty=y<70?y+46:y-32
  if(last&&Math.abs(last.x-x)<168&&Math.abs(last.ty-ty)<36)ty=y+46
  last={x,ty}
  g.strokeStyle=inks11[k];g.lineWidth=2;g.beginPath();g.arc(x,y,12,0,tau);g.stroke();g.fillStyle=inks11[k];g.fillRect(x-4,y-4,8,8)
  mapText(g,clamp(x,92,868),ty,countryName(i)+' · '+f.data[i][0]+' 城',19,inks11[k],'#142533',5)
 }
}
function chart11(){
 let g=$('chart11').getContext('2d'),targets=[id11,peer11].filter(i=>i>=0),f=frames11
 g.fillStyle='#102c3a';g.fillRect(0,0,960,198)
 let max=Math.max(1,...targets.flatMap(i=>f.map(r=>r.data[i][col11])))
 let x=r=>90+840*(r.t-f[0].t)/Math.max(1,f.at(-1).t-f[0].t),y=(r,i)=>155-127*r.data[i][col11]/max
 g.font='16px Microsoft YaHei';g.fillStyle='#bed5d5'
 for(let j=0;j<=2;j++){g.fillText(miniNumber(round(max*j/2)),7,160-j*63,78);g.fillStyle='#43606b';g.fillRect(90,155-j*63,840,1);g.fillStyle='#bed5d5'}
 g.fillText('第 '+day(f[0].t)+' 天',90,184);g.fillText('第 '+day(f.at(-1).t)+' 天',820,184)
 g.fillStyle='#ede6cc88';g.fillRect(x(f[index11]),15,2,143)
 for(let [k,i] of targets.entries()){
  g.beginPath();for(let r of f)g.lineTo(x(r),y(r,i))
  g.strokeStyle=inks11[k];g.lineWidth=3;g.stroke();g.fillStyle=inks11[k];g.beginPath();g.arc(x(f[index11]),y(f[index11],i),6,0,tau);g.fill()
 }
 if(f.length<2)mapText(g,485,95,'继续推演一天，查看变化曲线',22)
}

function paint11(){
 let f=frames11[index11],first=frames11[0],w=S.continent
 $('pin11').textContent=w.watch.includes(id11)?'★ 已关注':'☆ 关注'
 $('play11').textContent=run11?'Ⅱ 暂停':'▶ 回放';$('play11').disabled=frames11.length<2
 $('date11').textContent='第 '+day(f.t)+' 天';$('range11').value=index11
 for(let el of $('metric11').children)el.classList.toggle('active11',+el.dataset.col11===col11)
 $('read11').innerHTML=[id11,peer11].map((i,k)=>{
  if(i<0)return ''
  let v=f.data[i],delta=v[col11]-first.data[i][col11],peak=0
  for(let j=1;j<=index11;j++)if(frames11[j].data[i][col11]>frames11[peak].data[i][col11])peak=j
  return `<div class="country11" style="--ink:${inks11[k]}"><small>${v[6]>=0?province(v[6]).name+' · '+v[9]+' · '+stages[v[7]]:'已覆亡'}</small>
  <h2>${countryName(i)}</h2><strong>${fullNumber(v[col11])}${units11[col11]}</strong>　${signed11(delta)}
  <p>${index11?story11(i,first,f)+'。':'记录起点'}</p>
  <button data-day11="${peak}">区间最高 · 第 ${day(frames11[peak].t)} 天　${fullNumber(frames11[peak].data[i][col11])}</button></div>`
 }).join('')+`<button data-a11="court">今日王廷</button> <button data-a11="war">本国战史</button>`
 mapFrame11(f);chart11()
}
function act11(d){
 if(d.annals!=null){open11(+d.annals);return}
 let a=d.a11
 if(a==='close'||a==='court'||a==='war'){
  $('annals11').close();run11=false;raster11=null;frames11=[];last=performance.now();dirty=true
  if(a==='court')worldAction({nation:id11},{})
  if(a==='war')theater10(0,id11)
  return
 }
 if(a==='zoom'){zoom11=!zoom11;paint11()}
 if(a==='pin'){worldAction({watch:id11},{});paint11()}
 if(a==='play'){run11=!run11;if(index11===frames11.length-1)index11=0;step11=performance.now()+300;paint11()}
 if(d.col11!=null){col11=+d.col11;paint11()}
 if(d.day11!=null){run11=false;index11=+d.day11;paint11()}
 if(a==='download'){
  let cv=layer(1024,1030),g=cv.getContext('2d'),f=frames11[index11]
  g.fillStyle='#102534';g.fillRect(0,0,1024,1030)
  mapText(g,512,53,S.title+' · 第 '+day(f.t)+' 天 · '+fields11[col11]+'年鉴',28)
  g.drawImage($('map11'),32,82);g.drawImage($('chart11'),32,648)
  for(let [k,i] of [id11,peer11].entries())if(i>=0){
   mapText(g,512,893+k*55,countryName(i)+'　'+fullNumber(f.data[i][col11])+units11[col11]+'　·　较首次记录 '+signed11(f.data[i][col11]-frames11[0].data[i][col11]),22,inks11[k])
  }
  mapText(g,512,1000,'苔风谷　/　七洲档案馆　·　竖线标示所选日期',16)
  let link=document.createElement('a');link.download=countryName(id11)+'-第'+day(f.t)+'天.png';link.href=cv.toDataURL();link.click()
 }
}
function animate11(now){
 if(!run11||now<step11)return
 step11=now+clamp(16000/frames11.length,115,800)
 if(++index11>=frames11.length-1){run11=false;index11=frames11.length-1}
 paint11()
}

