let selectedZone=-1,selectedLane=-1,watchShip=-1,lightCity=-1,hoverLane=-1,hoverZone=-1
let pastCrown=[],worldLabels=[],motion=null,seaCache=new Map()
const pocketAtlas=()=>innerHeight>=670&&innerWidth/innerHeight<=.8
const atlasFit=()=>{
 let inset=pocketAtlas()?(innerWidth<620?496:390):innerWidth<=720&&innerHeight>550?182:121
 return Math.max(.04,Math.min((innerWidth-14)/CW,(innerHeight-inset)/CH))
}
const wideAtlas=()=>mag<.445
const mapPoint=(x,y,r=0)=>mapX(x)>-r&&mapX(x)<innerWidth+r&&mapY(y)>-r&&mapY(y)<innerHeight+r
const royal=c=>epochIndex>=0?pastCrown[c.id]:c.capital
function centerGlobe(){
 planetMode=false;battleView=-1
 motion=null;focusEmpire=-1;watchShip=selectedLane=selectedZone=lightCity=-1
 atlasZoom=1;ax=CW/2;ay=CH/2;dirty=true;hoverLane=hoverProvince=hoverZone=-1
}
function flyTo(x,y,z,snap=false){
 planetMode=false;battleView=-1
 cityScene=-1;watchShip=-1;hoverZone=hoverProvince=hoverLane=-1
 $('mapTip').hidden=true;dirty=true
 let target=clamp(z/atlasFit(),1,6.2/atlasFit())
 if(snap||matchMedia('(prefers-reduced-motion: reduce)').matches){
  motion=null;ax=x;ay=y;atlasZoom=target
 }else motion={x,y,target,t:performance.now(),x0:ax,y0:ay,start:atlasZoom}
}
function glide(now){
 if(!motion)return
 let a=motion,t=clamp((now-a.t)/450,0,1),u=t*t*(3-2*t)
 atlasZoom=a.start*Math.pow(a.target/a.start,u)
 ax=a.x0+(a.x-a.x0)*u;ay=a.y0+(a.y-a.y0)*u
 if(t>=1)motion=null
 dirty=true
}
function visitZone(id){
 focusEmpire=-1
 let r=regions[id],[l,t,rr,b]=r.box
 selectedZone=id;selectedLane=lightCity=-1;openPanel('')
 let z=Math.min((innerWidth-62)/(rr-l),(innerHeight-143)/(b-t))
 flyTo((l+rr)/2,(b+t)/2,clamp(z*1.06,.49,1.1))
}
function visitCity(id,close=true){
 let c=province(id)
 if(focusDistrict18>=0&&focusEmpire>=0)focusEmpire=-1
 lightCity=id;selectedZone=c.region;selectedLane=-1
 if(close)openPanel('')
 flyTo(c.x,c.y,Math.min(2.25,innerWidth/418))
}
function visitLane(id,follow=false){
 focusEmpire=-1
 let r=activeRoute(id),xs=r.track.map(v=>v[0]),ys=r.track.map(v=>v[1])
 let x1=Math.min(...xs),y1=Math.min(...ys),x2=Math.max(...xs),y2=Math.max(...ys)
 selectedLane=id;selectedZone=lightCity=-1;terrainMode=false;navMode=true;openPanel('')
 let p=r.ship?shipLocation(r,r.ship):routePosition(r,.5)
 if(follow){
  flyTo(p.x,p.y,1.28,true);watchShip=id
 }else flyTo((x1+x2)/2,(y1+y2)/2,Math.min(innerWidth/(x2-x1+330),(innerHeight-120)/(y2-y1+335),1.55))
}
function cameraBox(){
 mag=atlasFit()*atlasZoom
 let hw=innerWidth/mag/2,hh=innerHeight/mag/2
 if(watchShip>=0){
  let r=activeRoute(watchShip)
  if(r.ship){let p=shipLocation(r,r.ship);ax=p.x;ay=p.y}
 }
 ax=hw>=CW/2?CW/2:clamp(ax,hw-52/mag,CW+52/mag-hw)
 ay=hh>=CH/2?CH/2:clamp(ay,hh-102/mag,CH+91/mag-hh)
 px=ax-hw;py=ay-hh
}
function shipArt(color,war=false){
 let key=color+(war?'b':'')
 if(seaCache.has(key))return seaCache.get(key)
 let c=layer(48,42),old=g;g=c.getContext('2d')
 const ink='#302b32'
 oval(23,36,21,4,'#103a4c90')
 rect(3,36,40,2,'#b1e9d6');rect(7,38,20,1,'#88cfc1')
 for(let j=0;j<7;j++){
  rect(4+j,29+j,40-j*2,1,ink)
  if(j>0&&j<6){rect(5+j,29+j,37-j*2,1,j%2===0?'#965336':'#ca7f45');rect(8+j,29+j,10,1,'#f5bb66')}
 }
 rect(4,26,8,4,ink);rect(5,27,6,2,'#dca563')
 line(35,30,45,25,ink,2)
 for(let [x,y,h] of [[12,13,12],[25,6,18],[36,16,10]]){
  rect(x-1,y-2,2,32-y,ink);rect(x,y,1,29-y,oak)
  for(let j=0;j<h;j++){
   let l=x-Math.floor(h*.32)+round(sin(j/h*3.1)*2),w=round(h*.67+sin(j/h*3.1)*1.6)
   rect(l-1,y+j,w+2,1,ink)
   if(j&&j!==h-1){
    rect(l,y+j,w,1,war?'#df6052':'#fff6d4')
    rect(l,y+j,2,1,war?'#9f3533':'#ecd29b')
    if(Math.abs(j-h*.5)<h*.18)rect(l+3,y+j,w-5,1,color)
   }
  }
 }
 rect(24,1,2,6,ink);rect(25,1,9,5,ink);rect(26,2,7,3,color)
 g=old;seaCache.set(key,c);return c
}
function drawBoat(ctx,x,y,s,flag,dir,war=false){
 let art=shipArt(war?'#ffce6a':dynasties[flag][4],war)
 ctx.save();ctx.translate(round(x),round(y)+round(sin(anim*1.9+x/130)*1.2));ctx.scale(dir,1)
 ctx.drawImage(art,-24*s,-32*s,48*s,42*s)
 ctx.restore()
}
function ring(ctx,x,y,r,hue='#ffdf79'){
 ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2)
 ctx.lineWidth=5;ctx.strokeStyle='#352721ce';ctx.stroke()
 ctx.strokeStyle=hue;ctx.lineWidth=2.6;ctx.stroke()
}
function drawTrack(ctx,r,red=false){
 let focus=r.id===selectedLane||r.id===hoverLane,storm=r.storm>S.time&&r.calm<=S.time
 ctx.save();ctx.beginPath()
 pathAtSea(ctx,r,(x,y)=>[mapX(x),mapY(y)])
 if(focus||red){ctx.lineWidth=5;ctx.strokeStyle=red?'#a72e29':'#16425a';ctx.stroke()}
 ctx.strokeStyle=red?'#fff1b5':focus?'#ffe189':storm?'#e89176':r.calm>S.time?'#a1f8ff':navMode?'#ffecc2cd':'#c1ffff8c'
 ctx.setLineDash(focus||red?[7,5]:[3,5]);ctx.lineDashOffset=-anim*(focus||red?6:1.4)
 ctx.lineWidth=focus||red?2.5:navMode?1.9:1.15;ctx.stroke();ctx.restore()
}
function drawRoutes(ctx){
 let w=S.continent
 if(terrainMode||epochIndex>=0)return
 for(let r of w.lanes)if(showLane(r))drawTrack(ctx,r)
 for(let r of w.lanes){
  if(!showLane(r)||!r.ship||mag<.125&&!navMode&&r.id%2)continue
  let pos=shipLocation(r,r.ship),x=mapX(pos.x),y=mapY(pos.y)
  if(!mapPoint(pos.x,pos.y,75))continue
  let selected=r.id===selectedLane||hoverLane===r.id
  let sc=clamp(mag*.9,mag<.14?(navMode?.34:.195):navMode?.62:.435,1.12)*(selected?1.32:1)
  if(selected)ring(ctx,x,y-5,sc*27)
  drawBoat(ctx,x,y,sc,r.ship.flag,pos.dir)
  if(navMode&&mag>.51||selected)mapText(ctx,x,y-36*sc-6,fleetTitles[r.id]+'号',13,'#ffffd8','#103447',3)
  if(navMode&&mag>1.22||selected&&mag>.49)mapText(ctx,x,y+23,r.ship.goods+' × '+r.ship.load,12,'#ffdf97','#103447',3)
 }
 for(let r of w.lanes){
  if(showLane(r)&&r.storm>S.time&&r.calm<=S.time){
   let p=routePosition(r,.5),x=mapX(p.x),y=mapY(p.y)
   if(!mapPoint(p.x,p.y,66))continue
   let a=anim*.9
   ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.strokeStyle='#a6daf1d6';ctx.lineWidth=2
   for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(-3,0,8,-.8,2);ctx.stroke();ctx.rotate(2.094)}
   ctx.restore();mapText(ctx,x,y+4,'ϟ',15,'#ffdb5a','#38506d',2)
  }
 }
 if(mag>.4||navMode&&mag>.135)for(let [id,dock] of geo.ports){
  if(focusEmpire>=0&&province(id).owner!==focusEmpire)continue
  let [x,y]=dock.point
  if(!mapPoint(x,y,32))continue
  let a=mapX(x),b=mapY(y),c=province(id)
  ctx.save();ctx.strokeStyle='#ffeab189';ctx.lineWidth=1.5
  ctx.setLineDash([2,4]);ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(mapX(c.x),mapY(c.y));ctx.stroke();ctx.restore()
  if(mag>.67||navMode){
   ctx.beginPath();ctx.arc(a,b,mag>.64?8:4,0,Math.PI*2);ctx.fillStyle='#13374c';ctx.fill();ctx.strokeStyle='#ffda81';ctx.lineWidth=1.3;ctx.stroke()
   if(mag>.64)mapText(ctx,a,b+5,'⚓︎',13,'#ceffff','#18394a',1)
  }
 }
}
function drawAtlasPlaces(ctx){
 const w=S.continent,scale=clamp(mag,.49,1.43),wide=wideAtlas()
 for(let c of w.cities){
  if(c.outpost||!mapPoint(c.x,c.y,130))continue
  let x=mapX(c.x),y=mapY(c.y),a=displayOwner(c),port=geo.ports.has(c.id)
  if(!wide&&mag>1.31)for(let v of c.hamlets)if(fieldAt(v.x,v.y)>0){
   let sz=clamp(mag*.65,.85,2)
   ctx.drawImage(stronghold(0,a),mapX(v.x)-36*sz,mapY(v.y)-64*sz,72*sz,76*sz)
   if(mag>3.0)mapText(ctx,mapX(v.x),mapY(v.y)+16,v.name,11)
  }
  if(royal(c))continue
  if(wide){
   if(mag>.169||a===focusEmpire){
    ctx.fillStyle='#46311ca0';ctx.fillRect(x-1,y-2,3,3)
    ctx.fillStyle='#ffeeb5';ctx.fillRect(x,y-2,1.5,1.5)
   }
   continue
  }
  let u=scale*(port?.88:.75)
  if(hoverProvince===c.id)u*=1.25
  if(lightCity===c.id&&epochIndex<0)ring(ctx,x,y-5,21)
  ctx.drawImage(stronghold(1,a),x-36*u,y-64*u,72*u,76*u)
  if(mag>1.2||focusEmpire===a&&mag>.78||hoverProvince===c.id||lightCity===c.id||navMode&&port)mapText(ctx,x,y+16,c.name,13,port?'#b9fafa':'#fff3c8')
 }
 for(let c of w.cities){
  if(!royal(c)||!mapPoint(c.x,c.y,135))continue
  let i=displayOwner(c),x=mapX(c.x),y=mapY(c.y)
  let u=wide?clamp(mag*1.38,.155,.49):scale*.96
  if(i===focusEmpire||w.watch.includes(i)&&epochIndex<0)ring(ctx,x,y-14*u,u*34+5)
  if(c.id===lightCity&&!wide&&epochIndex<0)ring(ctx,x,y-16*u,u*36+3)
  ctx.drawImage(stronghold(2,i),x-36*u,y-64*u,72*u,76*u)
  if(!wide||i===focusEmpire){
   if(mag>1.13||focusEmpire>=0||lens8||epochIndex>=0)mapText(ctx,x,y+round(23*scale),countryName(i),clamp(round(20*scale),13,25),'#fff6cd','#352e28',4)
   if(epochIndex<0&&mag>1.14)mapText(ctx,x,y+round(22*scale)+18,c.name+' · '+fullNumber(c.urban),12)
  }
 }
 if(epochIndex<0&&mag>.69)for(let c of w.cities)if(c.wonder!=null&&mapPoint(c.x,c.y,65)){
  mapText(ctx,mapX(c.x)+22,mapY(c.y)-11,'✦',19,'#ffdd73')
  if(mag>1.92)mapText(ctx,mapX(c.x),mapY(c.y)+52,monuments[c.wonder],12)
 }
}
function drawFronts(ctx){
 let w=S.continent
 if(epochIndex>0){
  let c=province(w.changes[epochIndex-1].id),x=mapX(c.x),y=mapY(c.y)
  ring(ctx,x,y,22);mapText(ctx,x,y-31,c.name,15);return
 }
 if(epochIndex>=0||terrainMode||mag<.12)return
 for(let e of w.edges)if(e.war){
  if(focusEmpire>=0&&e.a!==focusEmpire&&e.b!==focusEmpire)continue
  let q=e.war,a=province(q.from),b=province(q.to),f=shipProgress(q),x,y,sea=q.lane>=0,small=wideAtlas()
  if(sea){
   let r=activeRoute(q.lane),p=shipLocation(r,q)
   drawTrack(ctx,r,true);x=mapX(p.x);y=mapY(p.y)
   drawBoat(ctx,x,y,small?.57:.85,q.attacker,p.dir,true)
  }else{
   x=mapX(a.x+(b.x-a.x)*f);y=mapY(a.y+(b.y-a.y)*f)
   ctx.save();ctx.beginPath();ctx.moveTo(mapX(a.x),mapY(a.y));ctx.lineTo(mapX(b.x),mapY(b.y))
   ctx.strokeStyle='#90241e';ctx.lineWidth=small?2:4;ctx.stroke();ctx.setLineDash([6,6]);ctx.lineDashOffset=-anim*6;ctx.lineWidth=small?1:2;ctx.strokeStyle='#ffe1a1';ctx.stroke();ctx.restore()
   ctx.fillStyle='#5f291e';ctx.fillRect(x-3,y-12,3,17);ctx.fillStyle='#db3820';ctx.fillRect(x,y-12,small?9:13,small?6:9)
  }
  ctx.beginPath();ctx.arc(mapX(b.x),mapY(b.y),(small?6:15)+2*sin(anim*3),0,Math.PI*2);ctx.strokeStyle='#b33320';ctx.lineWidth=2;ctx.stroke()
  if(!small)mapText(ctx,x,y-(sea?37:16),'⚔ '+fullNumber(q.count),13,'#ffebb0','#792a23')
 }
}

function continentLabels(ctx){
 worldLabels=[]
 if(!wideAtlas()||epochIndex>=0||focusEmpire>=0)return
 for(let r of regions){
  let x=mapX(r.x),y=mapY(r.y),hot=r.id===hoverZone
  let size=clamp(round(mag*99),11,25)+(hot?2:0)
  if(!mapPoint(r.x,r.y,110))continue
  let name=mag>.17?r.name.split('').join(' '):r.name
  if(r.islands&&mag<.11)y+=11
  if(hot){
   let grad=ctx.createRadialGradient(x,y,4,x,y,size*3.6)
   grad.addColorStop(0,'#ffe095b3');grad.addColorStop(1,'#ffe09500')
   ctx.fillStyle=grad;ctx.fillRect(x-size*4,y-93,size*8,186)
  }
  ctx.save()
  ctx.shadowColor='#141d27ae';ctx.shadowBlur=6;ctx.shadowOffsetY=3
  mapText(ctx,x,y,name,size,hot?'#fff092':'#fff3c9','#243033',size>15?5:3)
  ctx.restore()
  if(mag>.15&&!navMode){
   let countries=new Set(geo.areas[r.id].map(c=>c.owner)).size
   mapText(ctx,x,y+18,countries+' 国 · '+geo.areas[r.id].length+' 城',12,r.tone,'#192f38',3)
  }
  worldLabels.push({x,y,w:size*(r.name.length+.5)/2,h:size,id:r.id})
 }
}
function compass(ctx,x,y,size){
 ctx.save();ctx.translate(x,y);ctx.scale(size,size);ctx.globalAlpha=.76
 for(let r of [25,28,34]){
  ctx.beginPath();ctx.arc(0,0,r,0,2*Math.PI);ctx.strokeStyle='#d6c185';ctx.lineWidth=.78;ctx.stroke()
 }
 for(let i=0;i<8;i++){
  ctx.rotate(Math.PI/4)
  let h=i%2?-43:-24
  ctx.fillStyle='#f9dca2';ctx.beginPath();ctx.moveTo(0,h);ctx.lineTo(5,-5);ctx.lineTo(0,0);ctx.fill()
  ctx.fillStyle='#8d7654';ctx.beginPath();ctx.moveTo(0,h);ctx.lineTo(-5,-5);ctx.lineTo(0,0);ctx.fill()
 }
 ctx.fillStyle='#ffdf93';ctx.beginPath();ctx.arc(0,0,4,0,2*Math.PI);ctx.fill()
 mapText(ctx,0,-47,'N',13,'#f2d393','#183946',2)
 ctx.restore()
}
function oceanDecor(ctx){
 const w=S.continent
 ctx.save()
 if(mag<.395){
  ctx.strokeStyle='#99ceca24';ctx.lineWidth=.75
  for(let x=0;x<=CW;x+=480){
   ctx.beginPath();ctx.moveTo(mapX(x),0);ctx.lineTo(mapX(x),innerHeight);ctx.stroke()
  }
  for(let y=180;y<=CH;y+=480){
   ctx.beginPath();ctx.moveTo(0,mapY(y));ctx.lineTo(innerWidth,mapY(y));ctx.stroke()
  }
 }
 if(mag>.13&&mag<.75){
  ctx.globalAlpha=.76
  for(let [x,y,txt] of [[1498,239,'白 鲸 海'],[3810,1444,'云 镜 洋'],[2148,2185,'落 日 海'],[926,1749,'西 风 海'],[3082,970,'雾 北 海'],[4148,1851,'翡 蓝 海'],[4775,1780,'流 火 洋'],[2067,2809,'长 帆 海']]){
   if(!mapPoint(x,y,60)||geo.depth[cellAt(x,y)]<12)continue
   mapText(ctx,mapX(x),mapY(y),txt,clamp(round(mag*57),12,17),'#b5e4de','#174663',2)
  }
 }
 ctx.restore()
 for(let j=0;j<480;j++){
  let x=(j*437.1+anim*1.9)%CW,y=(j*1187.9)%CH
  if(!mapPoint(x,y,50)||geo.depth[cellAt(x,y)]<6)continue
  let a=sin(anim*1.17+j*12),u=mapX(x),v=mapY(y),s=clamp(mag*.7,.48,1.3)
  if(a>.35){
   ctx.fillStyle='#abeee178';ctx.fillRect(u,v,round((a-.34)*19*s),1);ctx.fillRect(u+5,v-2,5*s,1)
  }
 }
 if(innerWidth>850&&atlasZoom<1.14)compass(ctx,innerWidth-84,innerHeight-246,.82)
}
function mapFrame(){
 prepareLand();territorialMap();cameraBox()
 const ctx=screenCtx
 ctx.fillStyle='#0d2f49';ctx.fillRect(0,0,innerWidth,innerHeight)
 ctx.imageSmoothingEnabled=mag<.5
 for(let c of [baseLand,politicalLand])ctx.drawImage(c,mapX(0),mapY(0),round(CW*mag),round(CH*mag))
 ctx.imageSmoothingEnabled=false
 oceanDecor(ctx);landscapes8(ctx);roads9(ctx);railMap17(ctx);drawAtlasPlaces(ctx);drawRoutes(ctx);drawFronts(ctx);lines8(ctx);skies9(ctx);mapIndustry13(ctx);lights12(ctx);continentLabels(ctx)
 paintMiniMap()
}
function paintMiniMap(){
 let nav=$('miniMap')
 if(!nav)return
 nav.hidden=atlasZoom<1.28||innerWidth<860&&!!view
 if(nav.hidden)return
 const ctx=nav.getContext('2d'),sc=nav.width/CW
 ctx.drawImage(mapInset,0,0,nav.width,nav.height)
 ctx.lineWidth=4;ctx.strokeStyle='#ffef97';ctx.strokeRect(px*sc,py*sc,innerWidth*sc/mag,innerHeight*sc/mag)
}
function zoomAtlas(f,x=innerWidth/2,y=innerHeight/2){
 if(battleView>=0)return
 if(planetMode){planetSize=clamp(planetSize*f,.65,2.15);dirty=true;if(planetSize>=2.12)clickPlanet(x,y);return}
 if(cityScene>=0&&urbanZoom===1&&f<1){visitCity(cityScene);return}
 if(cityScene<0&&mag>4.8&&f>1&&epochIndex<0){let i=atlasHit(x,y);if(i>=0){worldAction({enter:i},{});return}}
 motion=null;watchShip=-1;$('mapTip').hidden=true
 if(cityScene>=0){
  let last=urbanZoom;urbanZoom=clamp(last*f,1,3.5)
  urbanX+=(x-innerWidth/2)*(1-last/urbanZoom)/urbanMag;urbanY+=(y-innerHeight/2)*(1-last/urbanZoom)/urbanMag
 }else{
  let last=atlasZoom;atlasZoom=clamp(last*f,1,6.2/atlasFit())
  ax+=(x-innerWidth/2)*(1-last/atlasZoom)/mag;ay+=(y-innerHeight/2)*(1-last/atlasZoom)/mag
  if(atlasZoom===1&&focusEmpire<0)centerGlobe()
  else cameraBox()
 }
 dirty=true
}
function atlasHit(x,y){
 if(cityScene>=0)return cityScene
 let u=px+x/mag,v=py+y/mag
 if(!wideAtlas()||focusEmpire>=0){
  for(let c of S.continent.cities)if(royal(c)&&(!wideAtlas()||displayOwner(c)===focusEmpire)&&Math.abs(mapX(c.x)-x)<clamp(mag*46,24,60)&&y>mapY(c.y)-clamp(mag*64,32,91)&&y<mapY(c.y)+clamp(mag*28,15,42))return c.id
 }
 if(u<0||v<0||u>=CW||v>=CH)return -1
 return geo.ownership[cellAt(u,v)]
}
function hitMap(x,y){
 if(cityScene>=0){
  let [u,v]=streetLight12()
  return Math.hypot(u-x,v-y)<18?{house:cityScene}:{city:cityScene}
 }
 let w=S.continent
 let label=worldLabels.find(r=>Math.abs(r.x-x)<r.w&&Math.abs(y-r.y)<r.h)
 if(label)return {zone:label.id}
 if(!wideAtlas())for(let p of mapHouses12())if(Math.hypot(x-p.x,y-p.y)<16)return {house:p.id}
 if(!terrainMode&&epochIndex<0&&(navMode||mag>=.125)){
  for(let e of w.edges)if(e.war){
   let q=e.war,u=shipProgress(q),a=province(q.from),b=province(q.to),p=q.lane>=0?shipLocation(activeRoute(q.lane),q):{x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u}
   if(Math.hypot(x-mapX(p.x),y-mapY(p.y)+8)<(wideAtlas()?9:22))return {war:q.to}
  }
  for(let r of w.lanes)if(showLane(r)&&r.ship){
   let pos=shipLocation(r,r.ship)
   if(Math.hypot(x-mapX(pos.x),y-mapY(pos.y)+6)<(wideAtlas()?12:22))return {lane:r.id}
  }
  if(navMode||mag>.55)for(let [id,{point}] of geo.ports){
   if(Math.hypot(x-mapX(point[0]),y-mapY(point[1]))<12)return {city:id}
  }
 }
 if(epochIndex<0)for(let r of w.fate.edits)if(r.k===5&&Math.hypot(x-mapX(r.x),y-mapY(r.y))<Math.max(9,46*mag))return {city:r.city}
 let id=atlasHit(x,y)
 if(wideAtlas()&&id>=0&&focusEmpire<0)return {zone:province(id).region}
 return id>=0?{city:id}:{}
}
function atlasPointer(x,y){
 let h=hitMap(x,y),tip=$('mapTip'),msg=''
 hoverLane=h.lane??-1;hoverZone=h.zone??-1;hoverProvince=h.city??-1;dirty=true
 if(h.house!=null){
  let c=province(h.house)
  msg=c.name+' · '+witnessName(c)+'一家　翻阅家族志'
 }else if(h.zone!=null){
  let r=regions[h.zone]
  msg=r.name+' · '+r.tag+'　点击放大'
 }else if(h.city!=null){
  let c=province(h.city)
  msg=countryName(displayOwner(c))+' · '+c.name+(geo.ports.has(c.id)?' ⚓︎':'')+'　'+fullNumber(ppl(c))+' 人 · '+info8(c)
 }else if(h.lane!=null){
  let r=activeRoute(h.lane)
  msg=fleetTitles[r.id]+'号 · '+province(r.ship.from).name+' → '+province(r.ship.to).name
 }else if(h.war!=null)msg='查看战事 · '+province(h.war).name
 map.style.cursor=msg?'pointer':'grab'
 tip.hidden=!msg
 if(!msg)return
 tip.textContent=msg
 tip.style.left=clamp(x+18,4,innerWidth-tip.offsetWidth-8)+'px';tip.style.top=Math.max(4,y-44)+'px'
}
function chooseLand(x,y){
 if(brush8>=0&&epochIndex<0&&cityScene<0&&!planetMode&&battleView<0){shape8(x,y);return}
 if(planetMode){clickPlanet(x,y);return}
 if(battleView>=0){worldTab="wars";openPanel("world");return}
 if(cityScene>=0){
  let [mx,my]=streetLight12()
  if(Math.hypot(mx-x,my-y)<18)return open12(cityScene)
  let [u,v]=witnessPosition()
  if(Math.abs(x-u)<43&&y<v+12&&y>v-30-26*urbanMag){
   chosenCity=cityScene;worldTab='voice';openPanel('world');return
  }
 }
 let h=hitMap(x,y)
 if(h.house!=null){$('mapTip').hidden=true;open12(h.house);return}
 if(h.zone!=null){visitZone(h.zone);return}
 if(h.lane!=null){selectedLane=h.lane;worldTab='route';openPanel('world');return}
 if(h.war!=null){lightCity=h.war;worldTab='wars';openPanel('world');return}
 if(h.city==null){openPanel('');lightCity=selectedLane=-1;return}
 let c=province(h.city)
 chosenCity=c.id;chosenCountry=c.owner;worldTab=c.capital&&cityScene<0?'country':'town';openPanel('world')
}

function showLane(r){return focusEmpire<0||province(r.a).owner===focusEmpire||province(r.b).owner===focusEmpire}
function surveyEmpire(i,district=-1){
 let own=landsOf(i)
 if(district>=0){
  const ids=districts18(S.continent)
  own=own.filter(c=>ids[c.id]===district&&settled18(c))
  if(!own.length)return toast('此省已无本国辖城。')
 }
 focusDistrict18=district
 if(!own.length)own=[seat(i)]
 const xs=own.map(c=>c.x),ys=own.map(c=>c.y)
 let l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys)
 selectedZone=selectedLane=lightCity=-1;terrainMode=navMode=false
 focusEmpire=i;openPanel('')
 let z=district>=0?Math.min((innerWidth-60)/(r-l+110),Math.max(100,innerHeight-270)/(b-t+138),2.3):Math.min((innerWidth-55)/(r-l+295),(innerHeight-144)/(b-t+325),1.8)
 const offset=district>=0&&innerWidth<=520&&innerHeight>600?92:0
 flyTo(.5*(l+r),.5*(t+b)-offset/Math.max(z,atlasFit()),z)
}
