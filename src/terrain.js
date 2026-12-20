let atlasMode=true,atlasZoom=1,ax=CW/2,ay=CH/2,mag=1,px=0,py=0,terrainMode=false,navMode=false
let focusEmpire=-1,focusDistrict18=-1
let cartSeed=null,baseLand,politicalLand,landRevision=-1,landMode='',mapInset=null
let cityScene=-1,chosenCountry=0,chosenCity=0,worldTab='country',hoverProvince=-1
const seaTones=[[13,47,73],[15,58,82],[16,68,91],[19,80,103],[22,93,113],[28,113,131],[36,137,149],[57,159,159],[107,192,182],[181,230,200],[242,217,155]]
const climates=[
 [[104,150,94],[150,183,104],[189,194,115]],
 [[142,174,175],[185,205,202],[216,224,215]],
 [[68,141,105],[95,165,104],[151,186,113]],
 [[181,119,70],[219,169,94],[236,203,137]],
 [[110,151,89],[170,188,103],[220,193,121]],
 [[108,149,118],[155,182,123],[187,194,145]],
 [[155,122,83],[190,159,83],[188,184,102]],
 [[71,151,111],[113,180,110],[188,211,118]]
]
function depthField(){
 const levels=new Float32Array(totalMap),own=geo.ownership
 // Two sweeps approximate distance to a beach even across very jagged coastlines.
 let c=colsMap
 for(let p=0;p<totalMap;p++){
  if(own[p]<0)levels[p]=Math.min(p>=c?levels[p-c]+1:500,p%c?levels[p-1]+1:500,p>c&&p%c?levels[p-c-1]+1.41:500,p>=c?levels[p-c+1]+1.41:500)
 }
 for(let p=totalMap-1-c;p>=0;p--)if(own[p]<0)levels[p]=Math.min(levels[p],levels[p+1]+1,levels[p+c]+1,levels[p+c+1]+1.41||500,levels[p+c-1]+1.41)
 return levels
}
function prepareLand(){
 let w=S.continent
 if(cartSeed===w)return
 cartSeed=w;landRevision=-1;urbanKey=''
 const s=w.seed,own=geo.ownership,heights=geo.heights,dist=geo.depth=depthField()
 const tiny=layer(colsMap,rowsMap),ctx=tiny.getContext('2d'),bitmap=ctx.createImageData(colsMap,rowsMap),data=bitmap.data
 for(let j=0;j<rowsMap;j++)for(let i=0;i<colsMap;i++){
  let x=4*i,y=4*j,id=j*colsMap+i,f=noise(x,y,62,s+3),b=noise(x,y,167,s+9),grain=scramble(x,y,s),rgb,shade
  if(own[id]<0){
   let d=dist[id]*(1+.18*f+.16*b)
   let band=d>61?0:d>43?1:d>28?2:d>18?3:d>12?4:d>7?5:d>4.7?6:d>2.5?7:d>1.45?8:9
   rgb=seaTones[band];shade=3*f+2*grain+4*b+1.8*sin(j*.58+i*.07)
   let edge=Math.min(i,j,colsMap-1-i,rowsMap-1-j)
   for(let k=0;k<3;k++){
    let ch=rgb[k]+shade,z=clamp(edge/30,0,1)
    data[id*4+k]=seaTones[0][k]+(ch-seaTones[0][k])*z
   }
  }else{
   let area=geo.regionsAt[id],zone=climates[area],biome=b+f*.36
   if(area===0&&y>1745&&x>2690&&x<3160)zone=climates[3]
   if((area===0&&y<1270+biome*37)||(area===5&&y<374+biome*77))zone=climates[1]
   rgb=zone[biome<-.24?0:biome<.3?1:2]
   if(own[id-1]<0||own[id+1]<0||own[id+colsMap]<0||own[id-colsMap]<0)rgb=area===1?[240,246,230]:seaTones[10]
   shade=10*f+grain*5+7*noise(x,y,19,s+19)+clamp((heights[id+colsMap+1]-heights[id-colsMap-1])*115,-15,15)
   for(let k=0;k<3;k++)data[id*4+k]=rgb[k]+shade
  }
  data[id*4+3]=255
 }
 ctx.putImageData(bitmap,0,0)
 baseLand=layer(CW/2,CH/2)
 let old=g,rng=seed;g=baseLand.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(tiny,0,0,CW/2,CH/2)
 seed=s;g.scale(.5,.5)
 for(let k=0;k<67000;k++){
  let x=ri(CW),y=ri(CH),d=dist[cellAt(x,y)]
  if(d>1){
   rect(x,y,ri(18)+3,2,pick(['#b6f3df32','#92e8ff1e','#012c4a36']))
   if(d<6&&ri(5)===0)rect(x+6,y-2,6,2,'#e2f5ce92')
  }else if(d===0)rect(x,y,ri(9)+3,2,pick(['#38502928','#fbefa535']))
 }
 // Run streams down the local gradient with a little meander.
 for(let c of w.cities){
  if(!c.capital&&ri(10)!==0||c.region===7)continue
  let x=c.x+ri(50)-25,y=c.y+ri(38)-19,r=locArea(c),heading=Math.atan2(y-r.y,x-r.x)
  let flow=[]
  for(let j=0;j<210;j++){
   if(fieldAt(x,y)<.005)break
   let dx=fieldAt(x-20,y)-fieldAt(x+20,y),dy=fieldAt(x,y-20)-fieldAt(x,y+20)
   let a=Math.atan2(sin(heading)*.32+dy,cos(heading)*.32+dx)+noise(x,y,48,s+7)*.86+sin(j*.27)*.36
   flow.push([x,y]);x+=cos(a)*4;y+=sin(a)*4
  }
  if(flow.length<7)continue
  for(let [wd,hue] of [[7,'#506d5c98'],[4,'#4fafc0'],[1,'#a6dacb']]){
   g.beginPath();g.lineJoin='round';g.lineWidth=wd;g.strokeStyle=hue
   for(let p of flow)g.lineTo(...p)
   g.stroke()
  }
 }
 for(let j=0;j<95000;j++){
  let x=ri(CW),y=ri(CH),p=cellAt(x,y),zone=geo.regionsAt[p]
  if(heights[p]<.04||noise(x,y,46,s+17)<.13||zone===3&&ri(6)||zone===6&&ri(3))continue
  let h=7+ri(10)
  oval(x+1,y,5,2,'#213b3269')
  let snow=zone===1||zone===5&&y<410||zone===0&&y<1270
  if(zone===7||zone===3){
   line(x,y,x+2,y-h,bark,2)
   for(let d of [-1,1]){line(x,y-h,x+d*7,y-h-4,'#45753b',3);line(x,y-h,x+d*6,y-h+2,'#356835',3)}
  }else if(zone===4||zone===5&&ri(3)===1){
   rect(x-1,y-9,3,9,brown)
   oval(x,y-h+3,7,6,'#446346');oval(x,y-h+1,6,5,zone===5?'#dc9595':'#83a042');oval(x-2,y-h,4,3,zone===5?'#ffe0bd':'#bcd258')
  }else{
   for(let k=0;k<h;k+=2){
    let wid=round(k*.42)
    rect(x-wid,y-h+k,2*wid+2,2,snow?'#567279':'#275a3b')
    rect(x-wid,y-h+k,wid+2,2,snow?'#d4e4dc':k<h*.5?'#84af52':'#5c8b41')
   }
  }
 }
 for(let y=28;y<CH-28;y+=10)for(let x=26;x<CW-26;x+=16){
  let u=x+ri(14),v=y+ri(12),p=cellAt(u,v),area=geo.regionsAt[p]
  if(heights[p]<.054||Math.abs(noise(u,v,129,s+37))>.095||noise(u,v,225,s+35)<-.24||ri(4)===0)continue
  let c=province(own[p])
  if(!c||Math.hypot(c.x-u,c.y-v)<25)continue
  if(area===3){
   oval(u,v,16,4,'#9d603a99')
   for(let k=0;k<14;k+=2){rect(u-8-k/2,v-12+k,17+k,2,k===0?'#ffcf76':k===10?'#954832':'#b8683c');rect(u-8-k/2,v-12+k,8+k/2,2,'#e89657')}
  }else{
   let h=17+ri(23)
   peak(u,v,h,area===1||area===5||area!==6&&h>31)
   if(area===6){oval(u,v-h+5,5,3,'#5d3529');rect(u-4,v-h+4,9,2,'#ff9940')}
  }
 }
 g.save();g.lineWidth=2;g.strokeStyle='#753d257c';g.setLineDash([5,5])
 for(let c of w.cities)for(let k of geo.neighbors[c.id]){
  if(k<=c.id)continue
  let o=province(k)
  if(Math.hypot(c.x-o.x,c.y-o.y)>165||!landPass(c,o))continue
  g.beginPath();g.moveTo(c.x,c.y);g.quadraticCurveTo((c.x+o.x)/2+sin(k)*7,(c.y+o.y)/2+cos(k)*7,o.x,o.y);g.stroke()
 }
 g.restore();g=old;seed=rng
}
function landPass(a,b){
 for(let i=1;i<14;i++)if(fieldAt(a.x+i*(b.x-a.x)/14,a.y+i*(b.y-a.y)/14)<.01)return false
 return true
}
function territorialMap(){
 let w=S.continent,lens=focusEmpire>=0
 let allies=lens?relationsFor(focusEmpire).filter(e=>e.pact&&!e.war).map(e=>warSide(e,focusEmpire)):[]
 let enemies=lens?relationsFor(focusEmpire).filter(e=>e.war).map(e=>warSide(e,focusEmpire)):[]
 let mode=lens?'focus'+focusEmpire+'-'+allies.join(',')+'/'+enemies.join(','):terrainMode?'terrain':navMode?'sea':'rule'
 const district=lens&&focusDistrict18>=0&&epochIndex<0?districts18(w):null
 if(district)mode+=':district'+focusDistrict18
 let special=!lens&&epochIndex<0&&(lens8>=2&&lens8<=6||w.market&&lens8>=8)
 mode+=':'+w.ages.level+':'+lens8+(special?':'+day()+':'+(lens8>=8?atlasGood13+'-'+w.market?.latest:''):'')
 if(w.revision===landRevision&&mode===landMode)return
 let palette=special?shade8(w):null
 let c=politicalLand??=layer(colsMap,rowsMap),ctx=c.getContext('2d'),im=ctx.createImageData(colsMap,rowsMap),d=im.data
 let colors=dynasties.map(a=>[1,3,5].map(i=>parseInt(a[4].slice(i,i+2),16))),owners=w.cities.map(displayOwner)
 if(lens)colors=colors.map((v,i)=>i===focusEmpire?[250,181,60]:enemies.includes(i)?[206,70,62]:allies.includes(i)?[48,178,146]:[37,56,69])
 const inside=district&&w.cities.map(c=>district[c.id]===focusDistrict18&&c.owner===focusEmpire)
 if(district)colors=colors.map((v,i)=>i===focusEmpire?[51,181,149]:[37,56,69])
 let own=geo.ownership
 for(let i=0;i<totalMap;i++){
  let k=own[i];if(k<0){
   if(w.ages.level<0&&geo.depth[i]<1.5){d[i*4]=234;d[i*4+1]=214;d[i*4+2]=148;d[i*4+3]=177}
   continue
  }
  if(w.ages.level>0&&geo.heights[i]<.047){d[i*4]=56;d[i*4+1]=168;d[i*4+2]=176;d[i*4+3]=200;continue}
  let t=owners[k],edge=0
  for(let j of [i-colsMap,i-1,i+1,i+colsMap]){
   if(own[j]<0)edge=Math.max(edge,2)
   else if(own[j]!==k)edge=Math.max(edge,owners[own[j]]===t&&(!inside||inside[k]===inside[own[j]])?1:j<i?3:4)
  }
  let rgb=edge>=3?edge===4?[77,50,34]:[255,236,169]:inside?.[k]?[255,187,59]:special?palette[k]:colors[t]
  for(let j=0;j<3;j++)d[i*4+j]=rgb[j]
  d[i*4+3]=lens?(edge>=3?222:t===focusEmpire?179:185):terrainMode?0:special?205:edge>=3?(navMode?85:213):edge===2?30:edge===1?67:navMode?57:136
 }
 ctx.putImageData(im,0,0)
 if(epochIndex<0)landMarks8(ctx)
 landRevision=w.revision;landMode=mode
 mapInset=layer(336,189)
 let f=mapInset.getContext('2d')
 f.drawImage(baseLand,0,0,336,189);f.drawImage(politicalLand,0,0,336,189)
}
