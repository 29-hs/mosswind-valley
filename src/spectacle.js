let planetMode=false,battleView=-1,planetAngle=0,latitude=.12,planetSize=1,film=null,planetKey='',spherePixels,globeGrid,globeRaster,worldTexture,orbitStop=0
const tau=Math.PI*2
function resetSeven(){
 planetMode=false;battleView=-1;film=null;planetKey='';worldTexture=null
}
function worldDx(dx){return dx>CW/2?dx-CW:dx<-CW/2?dx+CW:dx}
function roundEarth(w){
 if(!geo.water)oceanMesh()
 for(let [i,j,band] of [[2,5,42],[3,6,126]]){
  const pickDock=(z,x)=>geo.coast.filter(p=>p.region===z&&!w.lanes.some(l=>l.a===p.id||l.b===p.id)).sort((a,b)=>Math.hypot(dockX(a.dock)-x,dockY(a.dock)-20*band)-Math.hypot(dockX(b.dock)-x,dockY(b.dock)-20*band))[0]
  let a=pickDock(i,0),b=pickDock(j,CW)
  if(!a||!b)continue
  let left=oceanPath(a.dock,band*seaW),right=oceanPath(b.dock,band*seaW+seaW-1)
  if(!left.length||!right.length)continue
  w.lanes.push({id:w.lanes.length,a:a.id,b:b.id,wrap:true,track:left.concat(right.reverse()),ship:null,ready:S.time,storm:0,calm:0,cycles:0,earn:0,last:'穿越日界线的航路已开通。'})
  ensureEdge(a.owner,b.owner,true)
 }
}
function pathAtSea(ctx,r,point){
 let lastX=null
 for(let [x,y] of r.track){
  let [a,b]=point(x,y)
  if(lastX===null||Math.abs(lastX-x)>CW/2)ctx.moveTo(a,b)
  else ctx.lineTo(a,b)
  lastX=x
 }
}
function sphereRadius(){return Math.max(90,Math.min(innerHeight-163,innerWidth-44)*.48)*planetSize}
function planetCoordinates(x,y){
 let u=(x-innerWidth/2)/sphereRadius(),v=(innerHeight/2-y)/sphereRadius(),d=1-u*u-v*v
 if(d<0)return null
 let z=Math.sqrt(d),a=atanWorld(u,z*cos(latitude)-v*sin(latitude))+planetAngle,b=Math.asin(clamp(v*cos(latitude)+z*sin(latitude),-1,1))
 return [((a/tau+.5)%1+1)%1*CW,clamp((.5-b/Math.PI)*CH,0,CH-1)]
}
const atanWorld=Math.atan2
function projectGlobe(x,y){
 let a=(x/CW-.5)*tau-planetAngle,b=(.5-y/CH)*Math.PI,u=sin(a)*cos(b),v=sin(b),z=cos(a)*cos(b)
 if(z*cos(latitude)+v*sin(latitude)<.06)return null
 return [innerWidth/2+u*sphereRadius(),innerHeight/2-(v*cos(latitude)-z*sin(latitude))*sphereRadius()]
}
function globeFrame(){
 prepareLand();territorialMap()
 let w=S.continent,ctx=screenCtx,cx=innerWidth/2,cy=innerHeight/2,r=sphereRadius()
 let key=[w.seed,w.revision,landMode].join('/')
 if(!worldTexture||planetKey!==key){
  const canvas=layer(colsMap,rowsMap),f=canvas.getContext('2d',{willReadFrequently:true})
  f.drawImage(baseLand,0,0,colsMap,rowsMap);f.drawImage(politicalLand,0,0)
  landMarks8(f)
  worldTexture=f.getImageData(0,0,colsMap,rowsMap).data;planetKey=key
 }
 let n=innerWidth<650?390:620
 if(globeRaster?.width!==n||globeGrid.tilt!==latitude){
  globeRaster=layer(n,n);spherePixels=globeRaster.getContext('2d').createImageData(n,n)
  globeGrid={tilt:latitude,grid:new Int32Array(n*n),lum:new Float32Array(n*n),haze:new Float32Array(n*n)}
  globeGrid.grid.fill(-1)
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   let u=(i+.5)*2/n-1,v=1-(j+.5)*2/n,d=1-u*u-v*v
   if(d<0)continue
   let z=Math.sqrt(d),x=atanWorld(u,z*cos(latitude)-v*sin(latitude))/tau+.5,y=.5-Math.asin(clamp(v*cos(latitude)+z*sin(latitude),-1,1))/Math.PI,k=j*n+i
   globeGrid.grid[k]=Math.floor(x*colsMap)%colsMap+Math.min(rowsMap-1,Math.floor(y*rowsMap))*colsMap
   globeGrid.lum[k]=clamp(.68+.4*z-.46*u+.28*v,.19,1.18);globeGrid.haze[k]=(1-z)**4
  }
 }
 let shift=((round(planetAngle/tau*colsMap)%colsMap)+colsMap)%colsMap,data=spherePixels.data
 for(let k=0;k<n*n;k++){
  let p=globeGrid.grid[k];if(p<0)continue
  let b=(p+shift-(p%colsMap+shift>=colsMap?colsMap:0))*4,l=globeGrid.lum[k],m=globeGrid.haze[k],i=k*4
  data[i]=worldTexture[b]*l+m*54;data[i+1]=worldTexture[b+1]*l+m*154;data[i+2]=worldTexture[b+2]*l+m*204;data[i+3]=255
 }
 globeRaster.getContext('2d').putImageData(spherePixels,0,0)
 let halo=ctx.createRadialGradient(cx,cy,r*.9,cx,cy,r*1.33)
 halo.addColorStop(0,'#4998bb');halo.addColorStop(.36,'#123957');halo.addColorStop(1,'#071426')
 ctx.fillStyle=halo;ctx.fillRect(0,0,innerWidth,innerHeight)
 for(let k=0;k<390;k++){ctx.fillStyle=k%4?'#8bb5cc99':'#ffeabd';ctx.fillRect((k*357.3)%innerWidth,(k*757.2+k*k)%innerHeight,k%6?1:2,1.4)}
 ctx.imageSmoothingEnabled=true;ctx.drawImage(globeRaster,cx-r,cy-r,2*r,2*r);ctx.imageSmoothingEnabled=false
 ctx.strokeStyle='#b4fbff96';ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy,r,0,tau);ctx.stroke()
 if(!terrainMode){
  for(let city of w.cities)if(city.capital){let p=projectGlobe(city.x,city.y);if(p){ctx.fillStyle='#ffe387';ctx.fillRect(p[0]-2,p[1]-2,4,4)}}
  for(let zone of regions){
   let p=projectGlobe(zone.x,zone.y)
   if(p&&Math.hypot(p[0]-cx,p[1]-cy)<.95*r)mapText(ctx,...p,zone.name,clamp(round(r*.055),12,22))
  }
 }
 for(let n of w.states)if(n.orbit&&n.capital>=0){
  let a=n.id*32+anim*.18
  ctx.fillStyle='#ffe493';ctx.fillRect(cx+r*1.09*cos(a),cy+r*1.09*sin(a),4,4)
 }
}
function turnGlobe(dx,dy){
 planetAngle-=dx/sphereRadius();latitude=clamp(latitude+dy/sphereRadius(),-1.47,1.47);orbitStop=performance.now()+4800;dirty=true
}
function clickPlanet(x,y){
 let p=planetCoordinates(x,y)
 if(!p)return
 let id=geo.ownership[cellAt(...p)]
 planetMode=false
 if(id>=0)visitZone(province(id).region)
 else{openPanel('');flyTo(...p,.6)}
}
function battleAt(){return S.continent.edges.find(e=>e.war?.to===battleView)?.war}
function battleFrame(q){
 let ctx=screenCtx,target=province(q.to),f=shipProgress(q),siege=f>=1,a=q.attacker,b=q.defender
 let scale=Math.min(innerWidth/1050,innerHeight/590),old=g
 ctx.save();g=ctx
 let bg=target.zone==='沙漠'?'#bf9459':q.weather==='大雪'?'#baccce':'#819959'
 ctx.fillStyle=bg;ctx.fillRect(0,0,innerWidth,innerHeight)
 ctx.translate(innerWidth/2,innerHeight/2);ctx.scale(scale,scale);ctx.translate(-525,-295)
 for(let j=0;j<1300;j++){let x=((j*137)%1881)-413,y=((j*j*53+17*j)%1303)-340;rect(x,y,6+j%13,2,j%2?'#ffe9a627':'#2b381927')}
 for(let j=0;j<50;j++){let x=j*33-230;peak(x,119+sin(j*1.34)*29,26+(j*47)%67,q.weather==='大雪')}
 for(let j=-480;j<830;j++){
  let x=j*2,y=312+22*sin(x/136)
  rect(x,y-38,2,78,'#b3905a85');rect(x,y-30,2,62,'#dfb5718a')
  rect(x,y+(j*j%43)-22,3,2,'#ffe29983')
 }
 for(let j=0;j<75;j++){
  let x=(j*157)%1247-444,y=(j%2?536:147)+sin(j*16)*27
  if(j%4===0||bg==='#bf9459')stone(x,y,7+j%5)
  else urbanTree(target,x,y,.8)
 }
 let naval=q.lane>=0
 if(naval){
  for(let j=-1050;j<1650;j++){
   let x=270+sin(j/70)*38+sin(j/27)*9
   rect(-520,j,530+x,1,'#ffde9e');rect(-520,j,520+x,1,'#56b6c2');rect(-520,j,480+x,1,'#237797')
   rect((j*j+anim*7)%192,j,10,1,'#95e8dc')
  }
  for(let j=0;j<5;j++)drawBoat(ctx,60+100*f+sin(j)*51,169+j*73+2*sin(anim+j),1.56,a,1,true)
 }
 for(let x=854;x<1450;x+=74)for(let y=146;y<606;y+=96)ctx.drawImage(stronghold(1,b),x-80,y-120,144,152)
 ctx.drawImage(stronghold(2,b),876,117,160,178)
 for(let y=115;y<521;y+=11){
  if(Math.abs(y-305)<42)continue
  rect(802,y,38,12,navy);rect(804,y,34,10,'#97968b');rect(804,y,8,10,'#c7bfa3')
 }
 for(let y of [164,283,369,499]){ctx.drawImage(stronghold(1,b),751,y-119,144,152);pennant(822,y-82,b,16)}
 let left=(naval?341:188)+f*(naval?190:332),right=713-f*110
 for(let side=0;side<2;side++){
  let t=side?b:a,dir=side?-1:1,total=side?clamp(round(target.guard/12),12,86):clamp(round(q.count/22),18,106)
  for(let i=0;i<total;i++){
   let row=i%11,col=Math.floor(i/11),x=(side?right:left)-dir*col*20+sin(i+anim*2)*4,y=194+row*24+cos(i*5)*4
   if(siege&&col===0)x+=dir*(25+11*sin(anim*3+row))
   if(i%14===0)pennant(x-5,y-39,t,13)
   if(!side&&col===2){oval(x,y+1,13,5,bark);rect(x+8,y-8,6,9,brown)}
   let color=dynasties[t][4],lift=sin(anim*7+i)*2
   oval(x,y,9,3,'#20241259')
   rect(x-4,y-8,3,8+lift,navy);rect(x+2,y-8,3,8-lift,navy)
   rect(x-6,y-15,12,11,navy);rect(x-5,y-14,10,8,color)
   rect(x-4,y-21,9,8,'#ffce93');rect(x-6,y-22,13,6,navy)
   rect(x-4,y-23,9,5,'#aab6bf');rect(x-6,y-19,13,2,cream);rect(x-1,y-26,4,4,color)
   if(col<3){
    let tip=x+dir*15
    line(x,y-5,tip,y-27+lift,brown,2);rect(tip-1,y-30+lift,3,6,cream)
    oval(x+dir*5,y-9,6,7,navy);oval(x+dir*5,y-9,5,6,color);rect(x+dir*5-1,y-12,2,6,cream)
   }else{
    let p=x+dir*6
    line(p,y-19,p+dir*4,y-12,oak,2);line(p,y-4,p+dir*4,y-12,oak,2);line(p,y-18,p,y-4,cream,1)
   }
  }
 }
 if(nation(a).culture>=9)industry8(ctx,q,left)
 else for(let j=0;j<3;j++){
  let x=left-122,y=236+j*83
  for(let d of [-10,10]){oval(x+d,y,6,6,brown);oval(x+d,y,4,4,oak)}
  rect(x-16,y-8,34,6,brown);line(x,y-8,x+sin(anim*2+j)*12,y-28,bark,4)
 }
 if(f>.58)for(let j=0;j<22;j++){
  let p=(j*.13+anim*.67)%1,x=left-85+(784-left)*p,y=197+j*11-260*p*(1-p)
  line(x,y,x+8,y+(p-.5)*10,'#492c22',2)
  if(p>.89&&j%3===0)fire(798,198+j*11,anim+j)
 }
 if(q.weather!=='晴朗')for(let i=0;i<560;i++)rect(i*321%1440-222,(i*139+anim*81)%810-105,2,q.weather==='暴雨'?9:3,'#e5f7ff99')
 ctx.restore();g=old
 mapText(ctx,innerWidth/2,innerHeight*.23,countryName(a)+'　⚔　'+countryName(b),innerWidth<600?16:23)
 mapText(ctx,innerWidth/2,innerHeight*.74,q.general+' · '+(siege?'攻城中':naval?'渡海登陆':'进军中')+' · '+target.name,16)
}
function cityGrowth(c){
 let n=nation(c.owner),k=[0,1,2,2,3,3,4,5,6,6,6,7,7,7,7,8,8,8,8,8][n.culture],port=geo.ports.has(c.id)
 if(!port&&c.river)for(let y=0;y<700;y++){
  let x=90+sin(y/90+c.river)*42;rect(x,y,16,1,'#50aec1')
 }
 let dens=clamp(Math.floor((c.urban/c.orig-1)*30)+(c.capital?3:0),0,14)
 for(let i=0;i<dens;i++){
  let x=901+(i%3)*62,y=195+Math.floor(i/3)*99
  if(i%3===1||i===0)rect(865,y-1,195,7,'#e0bc74')
  if(k<2)reedHut(x,y-4,1)
  else if(k<5||y>470&&k<8)urbanHouse(c,x,y-4)
 }
 if(k===0){for(let x of [365,732]){for(let j=0;j<28;j++)rect(x-j,349+j,2*j+1,1,j%5?'#bc8e51':brown);fire(x+24,378,anim)}}
 if(k>=2&&k<5)projectArt(3,922,482,0)
 if(k>=5){
  rect(896,78,177,k===8?521:339,'#85958b');for(let y of [171,218,375])rect(896,y,177,11,'#55666a')
  for(let x of [909,1059])for(let y of [191,206,393,405])shrub(x,y)
  for(let x of [908,933,958,983,1008,1033])for(let y of [176,223,380])rect(x,y,13,2,cream)
  if(k===8){rect(953,485,92,8,navy);rect(962,434,7,52,brown);rect(963,434,28,4,navy)}
  for(let y=0;y<712;y+=6)rect(876,y,22,3,brown)
  for(let x of [881,891])rect(x,0,2,700,'#6b747d')
  for(let j=0;j<4;j++){let y=((anim*32+j*31)%850)-65;rect(878,y,18,28,navy);rect(880,y+2,14,21,j?'#b85e37':'#263036');rect(882,y+4,9,4,cream)}
  for(let x of [961,1006]){
   rect(x,105,35,54,brown);rect(x+3,108,29,47,'#bb7950');rect(x+8,73,11,45,navy)
   for(let j=0;j<6;j++)oval(x+14+sin(j+anim)*4,72-(j*7+anim*6)%40,6,5,'#d2d9d494')
  }
 }
 if(k>=6){
  for(let j=0;j<4;j++){let x=(anim*47+j*320)%631+226,y=[219,321,425,531][j];rect(x,y-9,22,9,navy);rect(x+3,y-13,15,8,'#ca5234');rect(x+9,y-12,6,5,'#a6e8ee');for(let i of [4,17])oval(x+i,y,3,3,navy)}
  for(let x of [376,731]){rect(x,414,3,30,navy);oval(x+1,414,4,4,'#fff5a9');light(x,414,19)}
 }
 if(k>=7)for(let i=0;i<3;i++){
  let x=924+i*48;rect(x,247+i*12,38,117-i*12,navy)
  for(let j=0;j<7;j++)for(let u=0;u<3;u++)rect(x+4+u*11,253+i*12+j*11,8,8,(u+j)%3?'#7498ad':'#ffe598')
 }
 if(k>=8){
  let y=487-((anim*11)%560);rect(995,y-43,14,43,'#fff1ce')
  for(let j=0;j<9;j++)rect(1002-j,y-52+j,j*2,1,'#b84336')
  rect(995,y-17,14,6,'#df8340');oval(1002,y-29,4,5,navy);fire(1002,y+7,anim)
 }
 if(c.ruin>0)for(let i=0;i<4;i++){let x=277+i*98,y=503;rect(x-22,y-38,45,40,'#453728da');stone(x,y,13);fire(x,y-6,anim+i)}
 if(c.temple!=null){shrineIcon(550,520,c.temple)}
}
function shrineIcon(x,y,k){
 for(let j=0;j<3;j++)rect(x-26+j*4,y-5*j,52-j*8,5,'#9a7859')
 for(let d of [-1,1])rect(x+d*15-3,y-35,7,29,'#fff4c8')
 regionalRoof(x,y-35,25,18,k);oval(x,y-22,7,7,'#ffc366');light(x,y-22,22)
}
function reedHut(x,y,m){
 oval(x,y,27*m,7*m,'#48352052')
 rect(x-19*m,y-20*m,38*m,20*m,brown)
 for(let j=-17;j<=17;j+=5)rect(x+j*m,y-19*m,3*m,18*m,'#c18b4e')
 rect(x-4*m,y-13*m,9*m,13*m,navy)
 for(let j=0;j<23;j++)rect(x-(j+3)*m,y+(j-40)*m,(6+2*j)*m,m,j%5?'#e1b557':'#98612c')
}
