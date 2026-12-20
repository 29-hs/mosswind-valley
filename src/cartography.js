function peak(x,y,h,snow){
 shadow(x,y,h*.8|0,3)
 for(let j=0;j<h;j++){
  let u=round(j*.81+sin(j)*.5)
  rect(x-u,y-h+j,u*2+1,1,'#4d574c')
  if(!u)continue
  let ridge=round(sin(j*.66)*1.4)
  rect(x-u+1,y-h+j,u+ridge,1,snow&&j<h*.43?'#fff5d9':'#ccaf80')
  rect(x+ridge,y-h+j,u-ridge,1,snow&&j<h*.35?'#beccc0':'#7d7367')
 }
}
const tokenCache={}
function stronghold(kind,t){
 let era=nation(t)?.culture??0
 let key=kind+'-'+t+'-'+era
 if(tokenCache[key])return tokenCache[key]
 let old=g,c=layer(72,76);g=c.getContext('2d')
 let col=dynasties[t][4],dark='#423134'
 function spire(x,y,w,h,spire){
  rect(x-w,y-h,2*w+1,h+1,dark);rect(x-w+1,y-h+1,w*2-1,h-1,'#ffdf9d');rect(x+1,y-h+1,w-1,h-1,'#bb8160')
  for(let j=0;j<h-3;j+=5){rect(x-2,y-h+j+2,2,3,navy);rect(x+2,y-h+j+2,1,3,bark)}
  if(spire){
   for(let j=0;j<=w+2;j++){rect(x-j,y-h-(w+2-j)*2,2*j+1,3,dark);rect(x-j+1,y-h-(w+2-j)*2,Math.max(1,j*2-1),2,col);dot(x-j,y-h-(w+2-j)*2,cream)}
  }else for(let i=-w;i<w;i+=4)rect(x+i,y-h-2,3,4,dark)
 }
 if(kind&&(era<4||era>=7))landmark16(era,kind===2,col)
 else if(kind===2){
  shadow(36,64,32,8)
  spire(36,60,9,29,true);spire(23,58,5,18,true);spire(49,58,5,18,true)
  rect(13,53,47,12,dark);rect(14,54,45,9,'#e6bc83')
  for(let u=14;u<60;u+=5){rect(u,50,3,4,dark);rect(u,51,2,2,cream)}
  for(let u of [14,58])spire(u,65,5,13,false)
  spire(36,66,7,13,true);oval(36,62,3,4,dark);rect(33,62,7,5,dark)
  rect(36,3,1,12,dark);rect(37,3,12,7,dark);rect(37,4,11,5,col);rect(38,5,3,3,'#fff3ac')
  detailToken(t)
  if(era===5){oval(36,26,10,9,dark);oval(36,26,8,7,'#59a099');rect(35,15,3,12,cream)}
  if(era===6){rect(4,65,62,4,'#529cac');rect(4,59,23,6,brown);rect(13,35,2,26,dark);for(let j=0;j<17;j++)rect(15,37+j,2+Math.floor(j*.72),1,cream)}
 }else if(kind===1){
  shadow(36,64,14,4);spire(32,64,5,11,true);spire(42,65,4,8,false)
 }else{
  shadow(36,64,8,2);rect(31,58,11,7,brown);rect(32,59,9,5,cream);rect(35,60,3,4,bark)
  for(let i=0;i<6;i++)rect(36-i,53+i,2*i+1,2,i%2?wood:'#ab552f')
 }
 g=old;return tokenCache[key]=c
}
function mapText(ctx,x,y,text,size,color='#fff8d1',outline='#392e28',beta=3){
 ctx.font='900 '+size+'px "Microsoft YaHei",sans-serif';ctx.textAlign='center';ctx.lineJoin='round'
 ctx.lineWidth=beta;ctx.strokeStyle=outline;ctx.strokeText(text,x,y)
 ctx.fillStyle=color;ctx.fillText(text,x,y)
}
const mapX=x=>round((x-px)*mag),mapY=y=>round((y-py)*mag)
let urbanZoom=1,urbanX=550,urbanY=350,urbanMag=1,ux=0,uy=0,urbanKey=''
const metro=layer(1100,700),plaza=layer(1100,700)
function cityPlan(c){
 let old=g,oldSeason=season
 seed=(S.continent.seed+c.id*719)>>>0;season=phase()
 let t=c.owner,snow=c.region===1||season===3&&![3,6,7].includes(c.region)
 if(snow)season=3
 else if(season===3)season=0
 let brush=snow?'#d7e6db':season===2&&c.region!==3?'#c7a749':cityGround[c.region]
 g=metro.getContext('2d');g.imageSmoothingEnabled=false;rect(0,0,1100,700,brush)
 for(let j=0;j<4500;j++){
  let x=ri(1100),y=ri(700)
  oval(x,y,ri(14)+2,ri(7)+1,pick(['#42612d18','#f7e59e22','#a2ce5a24']))
  if(ri(4)===0)flower(x,y,pick(['#ffd356','#fff8ed','#ffa0a1']))
 }
 for(let y=5;y<730;y+=22)for(let x=0;x<1100;x+=22){
  if(y<112||y>638||x<90||x>1003)urbanTree(c,x+ri(15),y+ri(15),.7+rnd()*.65)
 }
 for(let j=0;j<4;j++)for(let x of [100,917])farm(x,145+j*115,76,83)
 for(let j=0;j<700;j++){
  let x=189+round(21*sin(j/57))
  for(let [k,color] of [[27,'#775537'],[25,'#ffda8f'],[21,'#98e2cf'],[18,'#52bace'],[11,'#3796b4']])rect(x-k,j,2*k,1,color)
  rect(x+ri(30)-17,j,ri(6)+1,1,'#7cd4d4')
 }
 let large=c.capital||c.urban>13000
 let streets=[213,315,419,526],cols=[320,430,550,672,780]
 rect(252,135,600,420,snow?'#eeeae2':large?'#c7ac80':'#b8bf71')
 for(let y of streets){
  rect(0,y-14,1100,28,'#9d7647');rect(0,y-11,1100,22,'#eed083')
  for(let x=132;x<250;x+=6){rect(x,y-12,6,25,brown);rect(x,y-11,5,23,wood);rect(x,y-10,2,20,oak)}
 }
 for(let x of cols){rect(x-12,0,24,700,'#b68d59');rect(x-10,0,20,700,'#f2ce83')}
 for(let i=0;i<6000;i++)rect(253+ri(599),135+ri(420),ri(4)+1,1,pick(['#fff4cd4a','#4c351532']))
 for(let x of [245,850])for(let y=124;y<580;y+=6){
  if(streets.some(a=>Math.abs(a-y)<16))continue
  rect(x-7,y,16,7,navy);rect(x-6,y,14,5,'#929590');rect(x-6,y,5,5,'#c1bfaa')
 }
 function curtain(y){
  if(nation(t).culture<2)return
  for(let x=239;x<=850;x+=9){
   if(cols.some(a=>Math.abs(a-x)<17))continue
   rect(x,y-21,10,25,navy)
   for(let j=0;j<4;j++)rect(x+1,y-21+j*6,8,5,j===0?'#c6c3ad':'#979790')
   rect(x+1,y-25,6,7,navy);rect(x+2,y-25,4,5,'#b5b6a0')
  }
  for(let x of [246,550,850])g.drawImage(stronghold(1,t),x-72,y-124,144,152)
 }
 curtain(127)
 for(let y of [192,291,395,504,561])for(let x of [278,375,482,611,724,819]){
  if((x===482||x===611)&&y<500)continue
  if(!large&&ri(5)===0){urbanTree(c,x,y,1.24);continue}
  if(ri(6)===0)projectArt(c.product%2?1:4,x,y,0)
  else if(nation(t).culture<2)reedHut(x,y,1)
  else urbanHouse(c,x,y)
  if(x===724||x===375){shrub(x+29,y+2);flower(x+31,y-5,'#ff9f8d')}
 }
 for(let i=0;i<20;i++){let x=456+ri(186),y=142+ri(243);if(Math.abs(x-550)>64)urbanTree(c,x,y,.7,true)}
 oval(550,269,85,33,'#976848');oval(550,265,82,32,'#fae2a1')
 if(geo.ports.has(c.id))harbour(c)
 if(nation(t).culture<2)reedHut(550,264,2)
 else palace(c)
 for(let x of [473,625])projectArt(t%2?1:4,x,376,0)
 oval(550,369,41,26,'#76523d');oval(550,367,38,24,'#ead19e');oval(550,365,32,20,'#53b8c1')
 if(c.wonder!=null)wonderArt(c);else projectArt(5,550,364,0)
 for(let x of [441,657]){urbanTree(c,x,379,1.3,true);urbanTree(c,x,205,1.22,true)}
 curtain(590);cityDecor(c)
 for(let u of [370,717]){house(u,673,t%3,true)}
 g=old;season=oldSeason
}
function urbanFrame(){
 let c=province(cityScene),k=[c.id,c.owner,nation(c.owner).culture,c.capital,c.urban>13000,c.wonder,phase(),S.origin].join('/')
 if(urbanKey!==k){urbanKey=k;cityPlan(c)}
 let old=g;g=plaza.getContext('2d');g.drawImage(metro,0,0)
 if(geo.ports.has(c.id))portLife(c)
 let night=hour()<6||hour()>19
 for(let j=0;j<(night?14:Math.min(100,round(c.urban/350)+28));j++){
  metropolitanWalker(j,anim,c)
 }
 cityGrowth(c);urbanWorks13(c)
 if(nation(c.owner).culture>=11)g.drawImage(stronghold(2,c.owner),875,105,180,190)
 drawWitness(c)
 for(let x of [370,717])rotor(x,621,anim)
 if(night){
  rect(0,0,1100,700,'#17235094')
  for(let x of [320,550,780])for(let y of [213,315,419,526])light(x,y,52)
  if(geo.ports.has(c.id)){light(208,94,72);light(150,413,56)}
 }
 g=old
 urbanMag=Math.max(innerWidth/1100,innerHeight/700)*urbanZoom
 let a=innerWidth/urbanMag/2,b=innerHeight/urbanMag/2
 urbanX=clamp(urbanX,a,1100-a);urbanY=clamp(urbanY,b,700-b)
 ux=urbanX-a;uy=urbanY-b
 screenCtx.drawImage(plaza,round(-ux*urbanMag),round(-uy*urbanMag),round(1100*urbanMag),round(700*urbanMag))
 showWitness(c)
 if(c.wonder!=null)mapText(screenCtx,(550-ux)*urbanMag,(285-uy)*urbanMag,monuments[c.wonder],14,'#ffdc7a')
 mapText(screenCtx,(550-ux)*urbanMag,(c.capital?79:120)*urbanMag,c.name+' · '+(c.capital?'首都':geo.ports.has(c.id)?'通商港':'郡城'),19,'#fff4cb','#372a25',5)
}
function atlasRender(){
 if(planetMode){globeFrame();return}
 if(battleView>=0){
  let q=battleAt()
  if(q){battleFrame(q);return}
  let c=province(battleView);battleView=-1;cityScene=c.id;urbanX=550;urbanY=350;urbanZoom=1
 }
 if(cityScene>=0)urbanFrame();else mapFrame()
}
