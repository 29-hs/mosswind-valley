let desk13=null
const tabs13=['总览','工业','市场','财政','民生','议会','科技','外交','国报']
const note13=['一天的生产与开支','工厂、铁路与学堂','物价、库存与跨国合同','预算与政府债务','人口、生活与诉求','组阁与立法','研究与生产方式','邻国、通商与争端','任期成绩与大事记']
const btn13=(op,text,cls='',disabled=false,title='')=>`<button type="button" data-m13="${op}" class="${cls}" ${disabled?'disabled':''} ${title?'title="'+title+'"':''}>${text}</button>`
const select13=(name,v,opts,label)=>`<select data-field13="${name}" aria-label="${label}">${opts.map(([i,text])=>`<option value="${i}" ${i==v?'selected':''}>${text}</option>`).join('')}</select>`
const tag13=(s,style='')=>`<span class="tag13 ${style}">${s}</span>`
const tone13=q=>q<0?'red13':q>0?'up13':''
const bar13=(r,c='#65c6ac')=>`<div class="meter13"><div style="width:${clamp(r,0,100)}%;background:${c}"></div></div>`
const pair13=(name,value,cls='')=>`<div class="line13"><span>${name}</span><b class="${cls}">${value}</b></div>`
const intro13=(heading,note='')=>`<div class="heading13"><h3>${heading}</h3>${note?'<small>'+note+'</small>':''}</div>`
const tip13=s=>`<p class="tip13">${s}</p>`
const section13=(title,body,info='',css='')=>`<section class="card13 ${css}">${title?intro13(title,info):''}${body}</section>`
const today13=()=>`第 ${day()} 天　${seasons[phase()]}季`
function flag13(id,r=48){
 let d=dynasties[id]
 return `<svg width="${r}" height="${r}" viewBox="0 0 52 54" aria-hidden="true"><path d="M3 5L26 1L49 5V31Q47 44 26 53Q4 44 3 31Z" fill="#112631" stroke="#edc582" stroke-width="1.8"/><path d="M7 9L26 5L45 9V30Q44 41 26 48Q8 41 7 30Z" fill="${d[4]}"/><path d="M8 9L26 6V47Q9 40 8 30Z" fill="#ffffff29"/><path d="M9 9L44 30V35L8 15Z" fill="#1a2d383b"/><text x="26" y="34" fill="#fff3ca" font-weight="bold" font-size="23" text-anchor="middle" stroke="#1e333c" stroke-width="2" paint-order="stroke">${d[6][0]}</text></svg>`
}
function spark13(data,ink='#66d2b6',large=false){
 let seq=data.length>1?data:[data[0]||0,data[0]||0]
 let min=Math.min(...seq),span=Math.max(...seq)-min,w=large?560:114,h=large?115:26
 let pts=seq.map((v,i)=>[round(w*i/(seq.length-1)),span?round(h-3-(v-min)*(h-6)/span):h/2])
 let d=pts.map(([x,y],i)=>(i?'L':'M')+x+' '+y).join('')
 return `<svg viewBox="-4 -4 ${w+8} ${h+9}" class="${large?'plot13':'spark13'}" preserveAspectRatio="none" aria-label="趋势图">
 ${large?[.2,.5,.8].map(p=>`<path d="M0 ${h*p}H${w}" stroke="#91bcc326" stroke-dasharray="6 5"/>`).join(''):''}
 <path d="${d}V${h}H0Z" fill="${ink}" fill-opacity=".12"/>
 <path d="${d}" stroke="${ink}" stroke-width="${large?3:2}" fill="none" stroke-linejoin="round"/><circle cx="${w}" cy="${pts.at(-1)[1]}" r="${large?4:2.7}" fill="${ink}"/></svg>`
}
function trend13(m,col,name,ink){
 let a=m.record
 if(a.length<2)return tip13('推进一天后，这里会出现'+name+'的走势。')
 let values=a.map(r=>r[col]),start=values[0],end=values.at(-1)
 return `<div class="plotwrap13"><div class="line13"><small>${name}　${fmt13(start)} → ${fmt13(end)}</small><b style="color:${ink}">${sign13(end-start)}</b></div>
 ${spark13(values,ink,true)}<div class="line13"><small>第 ${a[0][0]} 天</small><small>第 ${a.at(-1)[0]} 天</small></div></div>`
}
function header13(n){
 let m=n.cab,cells=[
  ['生产总值',short13(m.gdp),1,'#eec273',0],['国库',short13(n.gold)+' 金',3,'#f6ca7f',3],
  ['每日收支',sign13(m.balance),0,m.balance>=0?'#82ddb3':'#ff9981',3],
  ['生活水平',fmt13(m.sol),2,'#82d4c5',4],['不满度',m.anger+'%',4,m.anger>=50?'#ff9981':'#f1ba83',4],
  ['政治力',m.power+' / 100',0,'#b7c5fa',5]]
 return `<div class="top13">
 ${btn13('choose',flag13(n.id,42)+'<span><small>'+stages[n.culture]+'　⌄</small><b>'+countryName(n.id)+'</b></span>','brand13',false,'选择其他国家或交还内阁')}
 <div class="stats13">${cells.map(([label,value,col,ink,tab])=>btn13('tab/'+tab,'<small>'+label+'</small><strong style="color:'+ink+'">'+value+'</strong>'+(col?spark13(m.record.slice(-14).map(row=>row[col]),ink):''),'kpi13')).join('')}</div>
 ${btn13('close','<span>返回世界</span> ×','exit13',false,'返回世界')}</div>`
}
function navigation13(n){
 let m=n.cab
 return `<nav class="nav13" aria-label="内阁部门">${tabs13.map((t,i)=>btn13('tab/'+i,glyph13(i)+'<span>'+t+'</span>'+((i===4&&m.petition||i===7&&playFor13(n.id)||i===5&&m.bill||i===6&&m.topic<0&&m.tech.length<8)?'<em></em>':''),desk13.tab===i?'picked13':'',false,note13[i])).join('')}</nav>`
}
function footer13(n){
 if(net14?.active)return footer14(n)
 let h=desk13
 return `<div class="bottom13">
 <div class="cal13"><b>${today13()}</b><small>${h.remaining?'推演中':'世界暂停'} · 每日 08:00 结算</small></div>
 <div id="status13" role="status">${h.hint||'整个世界一起前进，重要消息会记入国报。'}</div>
 <div class="row13 time13">${h.remaining?btn13('stop','Ⅱ 停下 · '+(h.auto?'连续推演':'剩 '+h.remaining+' 天'),'gold13'):btn13('step/1','一天')+btn13('step/7','七天')+btn13('step/28','四周')+btn13('auto','▶ 连续','gold13')}</div>
 </div>`
}
function picker13(){
 const w=S.continent,h=desk13,n=nation(h.pick),m=n.cab,live=w.market?.player??-1,c=seat(n.id),towns=landsOf(n.id)
 let pop=inhabitants(n.id),principle=charters13[n.nature]
 return `<div class="chooseTop13"><div>${glyph13(3,31)}<div><small>苔风谷　/　17.0</small><h2>${stages[n.culture]}</h2></div></div>
 <div class="row13">${live>=0?btn13('resume','继续执政','gold13'):''}${btn13('close','返回世界 ×','exit13')}</div></div>
 <div class="picker13">
 <div class="county13"><div class="heading13"><h3>选择执政国</h3><small>${territoryCount()} 国 · ${w.states.filter(n=>!n.dev.born).length} 氏族</small></div>
 <input type="search" maxlength="20" id="filter13" placeholder="找国家或首都" aria-label="搜索国家或首都">
 <div class="row13">${select13('region',h.region,[[-1,'全部大洲'],...regions.map(r=>[r.id,r.name])],'按洲筛选') +select13('sort',h.sort,[[0,'默认排序'],[1,'人口'],[2,'国库'],[3,'领土'],[6,'安稳开局'],...(w.market?[[4,'产值'],[5,'生活水平']]:[])],'国家排序')}</div>
 <div id="countryList13"></div></div>
 <div class="pickBody13">
 <div class="pickerMap13"><canvas width="960" height="540" id="chart13" aria-label="点地图选择国家"></canvas>${btn13('zoom',h.zoom?'七洲全图':'聚焦本国','zoom13')}<div class="mapBadge13">${tag13(locArea(c).name+' · '+countryName(n.id))}</div></div>
 <section class="countryCard13"><div class="nation13">${flag13(n.id,58)}<div><h2>${countryName(n.id)}</h2><small>${c.name} · ${n.regime||dynasties[n.id][5]} · ${relationsFor(n.id).some(e=>e.war)?'<b class="red13">交战中</b>':geo.ports.has(c.id)?'海港首都':cultures[n.nature]+'传统'}</small></div>
 ${btn13('take',occupant14(n.id)&&live!==n.id?'已有人执政':live===n.id?'返回内阁':live>=0?'转任此国 →':'开始执政 →','gold13 large13',n.capital<0||!!occupant14(n.id)&&live!==n.id)}</div>
 <div class="profile13">${[['国民',short13(pop)+' 人'],['疆域',holdings18(n.id)],['国库',short13(n.gold)+' 金'],early15(n)?['时代',stages[n.culture]]:[m?'生产总值':'首项研究',m?fullNumber(m.gdp):science13[principle[3]][0]],['稳定',n.stability+'%']].map(([k,v])=>'<div><small>'+k+'</small><b>'+v+'</b></div>').join('')}</div>
 <p>${early15(n)?starts15[n.culture][1]+' 下一时代 · '+stages[n.culture+1]:m?'<b class="goldText13">'+m.bloc.map(i=>groups13[i]).join('、')+'执政</b>　生活水平 '+fmt13(m.sol)+'，不满度 '+m.anger+'%。转任后，原国家恢复自治。':'<b class="goldText13">'+principle[0]+'</b>　'+principle[4]+'<br>首次就任后七洲同步开启工业经济，交还内阁后仍会继续演化。'}</p>
 ${live>=0?btn13('release','交还'+countryName(live)+'内阁，转为旁观','quiet13'):''}
 </section></div></div>`
}
function countries13(){
 let w=S.continent,h=desk13
 let conflict=new Set(w.edges.flatMap(e=>e.war?[e.a,e.b]:[]))
 let stats=w.states.map(n=>({n,c:seat(n.id),pop:0,count:0,atWar:conflict.has(n.id)}))
 for(let c of w.cities){let item=stats[c.owner];if(settled18(c))item.count++;item.pop+=ppl(c)}
 let filtered=stats.filter(({n,c})=>n.capital>=0&&(h.region<0||c.region===h.region)&&[countryName(n.id),c.name,crownName(n.id),locArea(c).name].join('/').includes(h.query.trim()))
 let score=p=>[w.market?.player===p.n.id?1e9:-p.n.id,p.pop,p.n.gold,p.count,p.n.cab?.gdp||0,p.n.cab?.sol||0,(p.atWar?-10000:0)+p.n.stability+Math.min(120,p.n.gold/190)+p.count*3+(p.n.cab?.sol||0)*2-(p.n.cab?.anger||0)][h.sort]
 filtered.sort((a,b)=>score(b)-score(a))
 $('countryList13').innerHTML=filtered.map(({n,c,pop,atWar})=>btn13('pick/'+n.id,flag13(n.id,34)+'<div><b>'+countryName(n.id)+(n.dev.born?"":"氏族")+(occupant14(n.id)?' · '+esc14(occupant14(n.id).name):'')+(w.market?.player===n.id?' · 执政中':'')+(atWar?' <span class="red13">交战</span>':'')+'</b><small>'+c.name+' · '+stages[n.culture]+'　'+short13(pop)+'人</small></div><span>›</span>','pick13 '+(n.id===h.pick?'picked13':''))).join('')||tip13('找不到这个国家。试试城名或切换大洲。')
}
function drawPicker13(){
 let h=desk13,w=S.continent,n=nation(h.pick),filter=landsOf(n.id)
 let canvas=$('chart13'),ctx=canvas.getContext('2d')
 prepareLand()
 let xs=filter.map(c=>c.x),ys=filter.map(c=>c.y),x1=Math.min(...xs),x2=Math.max(...xs),y1=Math.min(...ys),y2=Math.max(...ys)
 let z=h.zoom?Math.max(1/6,Math.min(1.3,820/(x2-x1+240),420/(y2-y1+185))):1/6
 let cx=clamp((x1+x2)/2,480/z,CW-480/z),cy=clamp((y1+y2)/2,270/z,CH-270/z)
 let X=x=>round((x-cx)*z+480),Y=y=>round((y-cy)*z+270)
 ctx.fillStyle='#113344';ctx.fillRect(0,0,960,540)
 ctx.drawImage(baseLand,X(0),Y(0),round(CW*z),round(CH*z))
 let im=ctx.getImageData(0,0,960,540),pix=im.data,prev=new Int16Array(960).fill(-1)
 let pal=dynasties.map(d=>[1,3,5].map(j=>parseInt(d[4].slice(j,j+2),16)))
 for(let y=0;y<540;y++){
  let last=-1
  for(let x=0;x<960;x++){
   let id=geo.ownership[cellAt(cx+(x-480)/z,cy+(y-270)/z)],o=w.cities[id]?.owner??-1
   let edge=o!==last||prev[x]!==o,selected=o===h.pick
   if(o>=0){
    let rgb=selected?(edge?[255,243,166]:[250,173,67]):edge?[30,45,48]:pal[o],a=selected?.86:.54
    for(let i=0;i<3;i++){let j=(y*960+x)*4+i;pix[j]=pix[j]*(1-a)+rgb[i]*a}
   }
   prev[x]=o;last=o
  }
 }
 ctx.putImageData(im,0,0)
 if(!h.zoom){
  for(let region of regions){
   let [l,t,r,b]=region.box
   mapText(ctx,X((l+r)/2),Y((t+b)/2),region.name,16,'#fff3c9','#28333d',4)
  }
 }else{
  for(let c of filter)if(!c.capital){
   ctx.fillStyle='#2f3439';ctx.fillRect(X(c.x)-3,Y(c.y)-3,7,7)
   ctx.fillStyle='#fff1a3';ctx.fillRect(X(c.x)-2,Y(c.y)-2,5,5)
   if(z>.58)mapText(ctx,X(c.x),Y(c.y)+17,c.name,12,'#fff5cd','#47312c',3)
  }
 }
 let cap=seat(h.pick),x=X(cap.x),y=Y(cap.y)
 ctx.imageSmoothingEnabled=false;ctx.drawImage(stronghold(2,n.id),x-27,y-46,54,57)
 mapText(ctx,clamp(x,104,856),clamp(y+29,32,520),countryName(n.id),21,'#ffde8e','#26343e',5)
 canvas.onclick=e=>{
  let r=canvas.getBoundingClientRect(),scale=Math.min(r.width/960,r.height/540)
  let x=(e.clientX-r.left-r.width/2)/scale,y=(e.clientY-r.top-r.height/2)/scale
  if(Math.abs(x)>480||Math.abs(y)>270)return
  let u=cx+x/z,v=cy+y/z
  let id=geo.ownership[cellAt(u,v)],c=w.cities[id]
  if(c){h.region=-1;h.query='';h.pick=c.owner;renderDesk13();$('countryList13').querySelector('.picked13')?.scrollIntoView({block:'nearest'})}
 }
}
