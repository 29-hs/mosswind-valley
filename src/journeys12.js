// Family travel uses the same ports, sea routes and terrain as the main atlas.
function routeBetween12(a,b){
 return S.continent.lanes.find(r=>r.a===a.id&&r.b===b.id||r.a===b.id&&r.b===a.id)
}
function detour12(c,p){
 let s=c.soul,away=p.log.find(e=>e[1]===15),back=p.log.find(e=>e[1]===16),study=s.family.school
 let live=p.gen===s.gen
 if(!live&&!away&&!back)return null
 let id=away?.[3]??back?.[3]??study?.city??s.friend,b=province(id)
 let route=routeBetween12(c,b),student=away?.[2]??back?.[2]
 let teacher=away?by12(b,away[4]):witnessName(b)
 let status=route?(route.storm>S.time&&route.calm<=S.time?'风暴封航':seaBlocked(route)?'战时封航':'海路畅通'):c.owner!==b.owner&&pairOf(c.owner,b.owner)?.war?'交战中':c.region===b.region?'陆路往来':'跨洲往来'
 let text=student?student+'前往'+b.name+(away?'，师从'+teacher:'')+(back?'。第 '+day(back[0])+' 天返乡。':'。'):witnessName(c)+'与'+teacher+'是笔友，情谊 '+s.bond+'。'
 return {a:c,b,route,text,status,student,live}
}
function journeyButton12(d){
 if(!d)return ''
 return `<button data-house="path" aria-pressed="false" class="trail12">⌖ ${d.student?'求学路':'两城往来'}</button>`
}
function itinerary12(d){
 if(!d)return ''
 let {a,b,route,text,status}=d
 return `<div id="trip12" hidden><canvas width="832" height="292" id="route12" aria-label="${a.name}到${b.name}的路线示意"></canvas>
 <div class="tripText12"><small>现今疆域　·　${status}${route?'　·　'+fleetTitles[route.id]+'号航线':''}</small>
 <b>${countryName(a.owner)} · ${a.name}　→　${countryName(b.owner)} · ${b.name}</b>
 <div>${text}</div>
 <button data-city12="${b.id}">去${b.name}看这一家 ›</button></div></div>`
}
function showRoute12(show){
 let h=hearth12,d=h.journey
 if(!d)return
 let button=$('paper12').querySelector('.trail12')
 $('scene12').hidden=show;$('trip12').hidden=!show
 button.setAttribute('aria-pressed',String(show))
 button.textContent=show?'‹ 回庭院':d.student?'⌖ 求学路':'⌖ 两城往来'
 if(show){
  let oldSeed=seed
  try{h.path=prepareTrip12(d)}finally{seed=oldSeed}
  paintTrip12(h.path,performance.now()/1000)
 }else h.path=null
}
function prepareTrip12({a,b,route}){
 prepareLand();territorialMap()
 let tile=layer(832,292),ctx=tile.getContext('2d'),pts=[[a.x,a.y]]
 if(route)pts.push(...(route.a===a.id?route.track:route.track.slice().reverse()))
 pts.push([b.x,b.y])
 let raw=pts.map(p=>[...p])
 if(route?.wrap)for(let j=1;j<pts.length;j++)raw[j][0]=raw[j-1][0]+worldDx(pts[j][0]-pts[j-1][0])
 let xs=raw.map(p=>p[0]),ys=raw.map(p=>p[1])
 let left=Math.min(...xs),top=Math.min(...ys),dx=Math.max(...xs)-left,dy=Math.max(...ys)-top
 let z=Math.min(606/Math.max(1,dx),142/Math.max(1,dy),4.5)
 let mapX=x=>round((x-left-dx/2)*z+416),mapY=y=>round((y-top-dy/2)*z+151)
 ctx.imageSmoothingEnabled=z<1
 ctx.fillStyle='#104058';ctx.fillRect(0,0,832,292)
 for(let shift of [-CW,0,CW]){
  let x=mapX(shift)
  if(x>=832||x+CW*z<0)continue
  for(let layer of [baseLand,politicalLand])ctx.drawImage(layer,x,mapY(0),round(CW*z),round(CH*z))
  for(let q of S.continent.cities){
   let xx=mapX(q.x+shift),yy=mapY(q.y)
   if(xx<0||xx>832||yy<0||yy>292)continue
   ctx.fillStyle='#203447';ctx.fillRect(xx-3,yy-3,7,7)
   ctx.fillStyle=dynasties[q.owner][4];ctx.fillRect(xx-2,yy-2,5,5)
  }
 }
 ctx.imageSmoothingEnabled=false
 ctx.fillStyle='#081e334d';ctx.fillRect(0,0,832,292)
 let points=raw.map(v=>[mapX(v[0]),mapY(v[1])]),d=[0]
 ctx.beginPath()
 for(let [i,[x,y]] of points.entries()){
  ctx.lineTo(x,y)
  if(i)d.push(d.at(-1)+Math.hypot(x-points[i-1][0],y-points[i-1][1]))
 }
 ctx.lineWidth=8;ctx.strokeStyle='#173849cc';ctx.lineJoin='round';ctx.stroke()
 ctx.lineWidth=4;ctx.strokeStyle='#ffdb79';ctx.setLineDash([12,7]);ctx.stroke();ctx.setLineDash([])
 return {tile,points,d,a,b,route}
}
function paintTrip12(frame,t){
 let {tile,points,d,a,b,route}=frame
 let el=$('route12')
 if(!el)return
 let ctx=el.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.drawImage(tile,0,0)
 let progress=d.at(-1)*((t*.12)%1),i=1
 while(i<d.length-1&&progress>d[i])i++
 let u=(progress-d[i-1])/(d[i]-d[i-1]||1),l=points[i-1],r=points[i]
 let x=round(l[0]+(r[0]-l[0])*u),y=round(l[1]+(r[1]-l[1])*u)
 if(route&&i>1&&i<points.length-1)drawBoat(ctx,x,y,1.08,a.owner,r[0]<l[0]?-1:1)
 else{
  ctx.fillStyle='#322c35';ctx.fillRect(x-12,y-8,25,18)
  ctx.fillStyle='#fff1bd';ctx.fillRect(x-10,y-6,21,14)
  ctx.strokeStyle='#cb8240';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-10,y-6);ctx.lineTo(x,y+2);ctx.lineTo(x+11,y-6);ctx.stroke()
 }
 for(let [j,c] of [a,b].entries()){
  let [x,y]=j?points.at(-1):points[0]
  let hue=j?'#9affdd':'#ffdc81'
  ctx.beginPath();ctx.arc(x,y-9,29,0,Math.PI*2);ctx.fillStyle='#1b3645c9';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=hue;ctx.stroke()
  ctx.drawImage(stronghold(c.capital?2:1,c.owner),x-31,y-45,62,65)
  let text=c.name,width=Math.min(198,28+text.length*26)
  let close=Math.abs(points[0][0]-points.at(-1)[0])<205
  let tx=close?x+(j?1:-1)*(width/2+38):x,ty=close?y-9:y+43
  tx=clamp(tx,width/2+5,827-width/2)
  ctx.fillStyle='#122a37f2';ctx.beginPath();ctx.roundRect(tx-width/2,ty-19,width,39,9);ctx.fill()
  ctx.fillStyle=hue;ctx.font='bold 26px Microsoft YaHei';ctx.textAlign='center';ctx.fillText(text,tx,ty+9,width-12)
 }
}
