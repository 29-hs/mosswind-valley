// Economic lenses share the map's province borders, camera and historical timeline.
let atlasGood13=0
function productionShade13(c){
 let m=nation(c.owner).cab
 let rgb=(a,b,q)=>a.map((v,i)=>round(v+(b[i]-v)*clamp(q,0,1)))
 let deep=[24,51,69],sun=[255,201,85],red=[221,75,49],jade=[95,224,169],pale=[238,224,167]
 if(lens8===8)return rgb(deep,sun,works13(c)/Math.max(5,space13(c)*.86))
 if(lens8===9)return m.sol<15?rgb(red,pale,(m.sol-8)/7):rgb(pale,jade,(m.sol-15)/6)
 let ratio=m.price[atlasGood13]/prices13[atlasGood13]
 return ratio<1?rgb([64,193,201],pale,(ratio-.5)*2):rgb(pale,red,(ratio-1)*1.6)
}
function industryInfo13(c){
 let m=nation(c.owner).cab
 if(lens8===8)return '工场 '+works13(c)+' 级 · 运力 '+round(access13(c)*100)+'%'
 if(lens8===9)return '生活 '+fmt13(m.sol)+' · 不满 '+m.anger+'%'
 return goods13[atlasGood13]+' '+fmt13(m.price[atlasGood13])+' 金 · 库存 '+fmt13(m.stock[atlasGood13])
}
function economicLegend13(){
 let h=goods13[atlasGood13],detail=lens8===10?`<button data-cargo13="-1" aria-label="上一种商品">‹</button> ${h} <button data-cargo13="1" aria-label="下一种商品">›</button> <span class="keyPrice13"></span> 低至高`:lens8===9?'生活水平 <span class="keySol13"></span> 低至高':'工场密度 <span class="keyJobs13"></span> 低至高'
 return `<span class="tools13">${[8,9,10].map((id,k)=>`<button data-lens="${id}" class="${lens8===id?'here13':''}">${['工业','民生','物价'][k]}</button>`).join('')}</span><span class="tools13">${detail}</span><span class="tools13"><button data-gov13="-1">${S.continent.market.player>=0?'回内阁':'执政'}</button><button data-lens="0">关闭</button></span>`
}
function economicLens13(layer,good=0){
 atlasGood13=good
 closeGov13()
 if(!atlasMode)setAtlas(true)
 centerGlobe();changeLens8(layer);updateUI()
}
function localEconomy13(c){
 const owner=nation(c.owner)
 if(early15(owner))return '<h3>'+stages[owner.culture]+' · '+discoveries[owner.culture]+'</h3><p>'+starts15[owner.culture][1]+'</p><button class="action" data-gov13="'+c.owner+'">发展重心 · '+countryName(c.owner)+'</button>'
 if(!S.continent.market)return ''
 let m=nation(c.owner).cab,staff=staff13(c,m)
 let details=c.works.map((q,k)=>q?plants13[k][0]+' ×'+q:'').filter(Boolean).join('　')
 let q=m.queues.find(v=>v.id===c.id)
 return `<h3>本城产业 · ${works13(c)} 级</h3><p>${details||'尚无大型工场。'}${q?'<br>在建　'+plants13[q.k][0]+' '+fmt13(q.work)+' / '+plants13[q.k][2]+' 天':''}</p>
 ${metrics([['运力',round(access13(c)*100)+'%'],['实际就业',fullNumber(c.hired||0)],['岗位上限',fullNumber(staff.need)]])}
 <p>全国生活水平 ${fmt13(m.sol)}　不满度 ${m.anger}%</p>
 <button class="action" data-gov13="${c.owner}" data-site13="${c.id}">${here13(nation(c.owner))?'查看本城工场与选址':'执政'+countryName(c.owner)+' ›'}</button>`
}
function mapFactory13(ctx,x,y,k,t,power=true){
 ctx.save();ctx.translate(round(x),round(y));ctx.scale(k,k)
 const block=(a,b,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(a,b,w,h)}
 const edge='#273239',brick='#aa5437'
 block(-2,-4,33,6,'#242d3252')
 for(let i of [0,1]){
  let u=i?20:4,v=i?-24:-30
  block(u,v,6,-v-6,edge);block(u+1,v+1,4,-v-6,brick);block(u+1,v+4,4,3,'#f1c78a')
  block(u-1,v-1,8,2,edge)
  if(power)for(let j=0;j<5;j++){
   let h=(j*4+t*7+i*5)%20,r=round(2+h/6)
   block(round(u+2+h*.62+sin(t+j)*1.9)-r,round(v-4-h),r*2,r+2,'#eee9de77')
  }
 }
 block(0,-12,30,13,edge);block(1,-11,28,10,brick)
 for(let j=0;j<3;j++){
  let u=j*9
  for(let i=0;i<9;i++){let n=Math.floor(i*.6);block(u+i,-13-n,1,n+3,edge);block(u+i,-12-n,1,n+1,'#547080')}
  block(u+3,-9,6,6,edge);block(u+4,-8,4,4,power?'#ffe191':'#60808b');block(u+5,-8,1,4,brick)
 }
 ctx.restore()
}
function mapIndustry13(ctx){
 let w=S.continent,a=w.market
 if(!a||epochIndex>=0||terrainMode||navMode||lens8>0&&lens8<8)return
 if(lens8===10)for(let order of a.deals){
  if(order.k!==atlasGood13)continue
  let x=seat(order.from),y=seat(order.to),x0=mapX(x.x),x1=mapX(y.x),y0=mapY(x.y),y1=mapY(y.y),midX=(x0+x1)*.5,midY=(y0+y1)*.5-Math.min(99,Math.abs(x1-x0)*.33+24)
  ctx.save();ctx.strokeStyle=order.moved?'#fff2a7':'#fa8461';ctx.lineWidth=3;ctx.setLineDash([7,4]);ctx.lineDashOffset=-anim*10
  ctx.beginPath();ctx.moveTo(x0,y0);ctx.quadraticCurveTo(midX,midY,x1,y1);ctx.stroke();ctx.restore()
 }
 if(mag<.64)return
 for(let c of w.cities){
  if(early15(nation(c.owner))||!mapPoint(c.x,c.y,120))continue
  let x=mapX(c.x),y=mapY(c.y),m=nation(c.owner).cab,level=c.works[5]+c.works[6]+c.works[7]+c.works[8]+c.works[9]
  if(lens8>=8){
   let show=c.id===hoverProvince||(c.capital?mag>1.6:mag>2.65)
   if(!show)continue
   let s=lens8===10?goods13[atlasGood13]+' '+fmt13(m.price[atlasGood13])+' 金':lens8===9?'生活 '+fmt13(m.sol):'工场 '+works13(c)+' 级'
   mapText(ctx,x,y-round((c.capital?63:52)*clamp(mag,.6,1.4))-9,s,13,'#fff5c1','#192d39',4)
  }
  if((lens8===0||lens8===8)&&level&&(mag>1.22||level>=2||lens8===8)){
   let k=clamp(mag*.68,.52,1.25)
   mapFactory13(ctx,x-(c.capital?58:48)*k,y+2,k,anim+c.id,m.strike<=day())
  }
 }
}
function urbanWorks13(c){
 if(early15(nation(c.owner)))return
 if(!S.continent.market)return
 let n=nation(c.owner),m=n.cab,industrial=c.works.slice(5,10).reduce((s,q)=>s+q,0)
 let buildings=Math.min(3,industrial)
 for(let i=0;i<buildings;i++){
  let x=[378,724,480][i],y=i===2?501:292
  mapFactory13(g,x-34,y,2.25,anim+2*i,m.strike<=day()&&c.works.some((q,k)=>q&&k>=5&&k<=9&&m.active[k]>.25))
 }
 if(!c.works[10])return
 for(let u=0;u<1100;u+=8)rect(u,600,4,19,'#563e34')
 for(let v of [603,614]){rect(0,v,1100,4,navy);rect(0,v,1100,2,'#afb3a6')}
 let x=c.trains>0?anim*63%1320-30:640
 for(let j=0;j<4;j++){
  let u=x-j*43
  rect(u-40,589,42,21,navy);rect(u-38,591,37,16,j?'#ab4d32':'#235062')
  if(!j){rect(u-10,575,6,20,navy);rect(u-13,574,12,4,navy);rect(u-39,578,17,17,'#8a452c');rect(u-36,581,11,9,cream);rect(u-3,593,4,4,'#fff391')}
  else for(let k=0;k<5;k++)rect(u-35+k*7,593,4,6,'#f4c57d')
  for(let k=0;k<3;k++){oval(u-32+k*12,610,5,5,navy);oval(u-32+k*12,610,2,2,oak)}
 }
}
