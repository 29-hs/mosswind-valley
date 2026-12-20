// A small vignette of the household. The art RNG is isolated from both simulation streams.
let art12=null,artNext12=0
function scene12(c,p,chapter=-1,motif=-1){
 let bg=layer(416,131),old=g,oldSeed=seed,oldSeason=season
 try{
  g=bg.getContext('2d');seed=(S.continent.seed+c.id*99973+p.gen*383)>>>0
  let ice=c.region===1,desert=c.region===3,sea=geo.ports.has(c.id),color=c.region%3,theme=c.id%4
  season=ice?3:desert?2:theme===0?0:theme===3?2:1
  let wet=chapter===1,warm=chapter===2
  if(wet&&!ice)season=2
  if(warm&&!ice)season=0
  let grad=g.createLinearGradient(0,0,0,85)
  grad.addColorStop(0,wet?'#142740':warm?'#4579a8':ice?'#142952':'#273459')
  grad.addColorStop(.36,wet?'#3b566f':warm?'#87bbcc':ice?'#476e9e':theme===2?'#665691':'#805b81')
  grad.addColorStop(.75,wet?'#647784':warm?'#ffd79a':ice?'#89b5c2':desert?'#fc8846':'#ed956b')
  grad.addColorStop(1,wet?'#919898':warm?'#fff9d5':ice?'#fff1c4':'#ffd278')
  rect(0,0,416,132,grad)
  for(let j=0;j<(wet||warm?0:96);j++){
   let x=ri(416),y=ri(54)
   rect(x,y,1,1,j%2?'#ffe7ab':'#afc4ff')
   if(j%13===0){rect(x-1,y,3,1,'#f9e5bd');rect(x,y-1,1,3,'#f9e5bd')}
  }
  let moon=warm?107:295+ri(48)
  if(!wet){
  for(let j of [24,19,14,11])oval(moon,26,j,j,j===11?'#ffefb4':'#ffce7923')
  if(!warm){oval(moon-3,24,3,3,'#f8d797');oval(moon+4,29,2,2,'#fbdc97')}
  }else for(let j=0;j<74;j++)oval(ri(416),ri(27)-4,14+ri(45),4+ri(8),j%2?'#101e3244':'#56738a40')
  for(let j=0;j<15;j++){
   let x=ri(416),y=25+ri(43),b=10+ri(42)
   rect(x,y,b,1,'#ffbf894d');rect(x+8,y-1,b/2,1,'#ffc68f36')
  }
  for(let k=0;k<3;k++){
   let prev=0
   for(let x=0;x<416;x++){
    let top=round(57+10*k+8*sin(x/21+c.id+2*k)+7*sin(x/40+k*.5)+5*sin(x/9+k)+1.6*sin(x/3)+ri(3))
    rect(x,top,1,116-top,(wet?['#536984','#34475f','#26384c']:warm?['#da986d','#a77f71','#607475']:['#985e70','#654c68','#3f4261'])[k])
    if(k===0&&(top<44||ice))rect(x,top,1,Math.max(1,46-top),ice?'#bed9e1':'#ffc8aa')
    if(k===2&&x%3===0){let h=ri(6)+1;rect(x,top-h,1,h+2,'#403e58');rect(x-1,top-h/2,3,h+2,'#403e58')}
    prev=top
   }
  }
  rect(0,79,416,25,sea?'#476383':'#384d60')
  for(let i=0;i<140;i++)rect(ri(416),80+ri(23),2+ri(13),1,sea?'#fab28658':'#a7adaa20')
  for(let j=0;j<30;j++){
   let x=ri(416),y=76+ri(12),h=ri(16)+5
   if(sea&&x>225)continue
   rect(x,y-h,8,h,'#374158')
   for(let k=0;k<5;k++)rect(x+3-k,y-h-4+k,k*2+2,1,'#2c3649')
   for(let k=0;k<h-2;k+=4)if(ri(2))rect(x+2+ri(4),y-h+1+k,2,2,'#ffca79')
  }
  if(chapter>=0&&motif===2&&p.act===0)ramparts12()
  for(let x=0;x<416;x++){
   let y=round(91+sin(x*.042)*3+sin(x/11)*2)
   rect(x,y,1,132-y,ice?'#8eabb7':desert?'#a96749':'#4b6752')
   rect(x,y,1,3,ice?'#dae0cb':'#a99d57')
  }
  for(let j=0;j<700;j++)rect(ri(416),94+ri(38),1+ri(5),1,j%3?'#11283e35':'#f6ed9a32')
  for(let y=94;y<=130;y++){
   let x=174+sin(y*.14)*19,w=13+(y-94)*1.1
   rect(x-w,y,2*w,1,ice?'#dac0a2':'#ba8452')
   rect(x-w+ri(w*2),y,ri(6),1,'#ffd69885')
  }
  for(let x of [4,19,48,135,145,307,327,356,381,404])tree(x,95+ri(7),.71+ri(10)*.06,ice?3:ri(4))
  fence(103,102,6);fence(263,103,6)
  if(!ice&&!sea)farm(320,93,44,17)
  house(82,99,color);house(373,99,2)
  g.save();g.translate(246,94);g.scale(1.17,1.17);house(0,0,(c.id+1)%3);g.restore()
  rect(228,43,5,11,bark);rect(227,42,7,3,brown);rect(228,42,5,1,'#bf9168')
  for(let i=0;i<14;i++){let x=86+ri(58);shrub(x,103+ri(15),4+ri(4))}
  pile(277,107)
  for(let i=0;i<16;i++){
   let x=ri(416)
   if(x<138||x>287)flower(x,105+ri(26),pick(['#ffe68f','#ffb394','#ff9a78']))
  }
  rect(0,60,416,72,warm?'#ffd07c21':wet?'#132d536b':'#16264438')
  for(let [x,y] of [[229,80],[263,80],[68,87],[96,87],[359,87],[387,87]]){
   halo12(x,y,20);rect(x-4,y-3,9,7,'#ffc951');rect(x-4,y-3,9,2,'#fff392');rect(x-4,y,9,1,bark);rect(x,y-3,1,7,bark)
  }
  for(let [x,y] of [[131,108],[303,110]]){
   rect(x,y-29,2,30,brown);rect(x-1,y-29,11,2,brown);rect(x+6,y-28,1,7,bark)
   rect(x+3,y-23,7,9,brown);rect(x+4,y-22,5,7,'#ff973e');rect(x+5,y-21,3,5,'#ffe994');halo12(x+6,y-19,17)
  }
  g.save();g.translate(0,4)
  for(let [x,t] of [[9,2],[34,3],[396,1],[415,3]])tree(x,126,1.6,t)
  g.restore()
  for(let j=0;j<30;j++){
   let x=ri(416);if(x>138&&x<280)continue
   shrub(x,133-ri(7),5+ri(5))
  }
  rect(0,115,416,16,'#1125302e')
  return {bg,moon,ice,c,p,sea,chapter,motif}
 }finally{g=old;seed=oldSeed;season=oldSeason}
}
function halo12(x,y,r){
 let glow=g.createRadialGradient(x,y,1,x,y,r)
 glow.addColorStop(0,'#ffdd805f');glow.addColorStop(1,'#ffad4100')
 rect(x-r,y-r,2*r,2*r,glow)
}
function vignette12(frame,cn,t){
 if(!frame||!cn)return
 let old=g,oldSeed=seed
 try{
  let {c,p,bg,moon,ice,sea,chapter,motif}=frame
  g=cn.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(bg,0,0)
  for(let i=0;i<10;i++){
   let h=(t*6+i*4)%39
   rect(229+sin(h/8)*3+h/6,40-h,3+Math.floor(h/6),3,'#efdcca30')
  }
  for(let i=0;i<8;i++){
   let x=168+sin(t*.5+i*2)*120,y=15+i*3+sin(t*.65+i*7)*3
   rect(x,y,1,1,'#ffebbc')
  }
  if(sea)for(let j=0;j<5;j++)rect(moon+sin(t+j)*10,79+j*2,6+sin(t)*2,1,'#ffca8090')
  let index=(c.id+p.gen)%8,shirt=(p.owner+p.job)%8
  person(168+round(sin(t*.8)),111,index,0,1,false,shirt)
  if(p.spouse)person(212,110,(index+3)%8,0,-1,false,(shirt+5)%8)
  else chicken(214+sin(t*.8)*3,109,t,-1)
  if(p.child&&!(p.gen===c.soul.gen&&c.soul.family.school&&!c.soul.family.school.back)){
   let x=228+round(11*sin(t*.8))
   g.save();g.translate(x,120);g.scale(.72,.72)
   person(0,0,(index+1)%8,Math.floor(t*5)%3,cos(t*.8)>0?1:-1,false,(shirt+4)%8)
   g.restore()
  }
  halo12(190,108,34);fire(190,115,t);chicken(275+sin(t*.62)*11,116,t,cos(t*.62)>0?1:-1)
  if(chapter>=0)storyProps12(frame)
  for(let j=0;j<(ice?120:24);j++){
   let x=(j*89+3*sin(t*.4+j))%416,y=ice?(j*231+t*12)%131:91+sin(j*3.4+t)*14
   rect(x,y,1,1,ice?'#fffee2b5':sin(t*2+j)>.3?'#fff18a':'#fff18a57')
  }
 }finally{g=old;seed=oldSeed}
}
function stamp12(k,size=44){
 let src=pics['stamp12'+k]
 if(!src){
  let old=g,cv=layer(24,24)
  try{
   g=cv.getContext('2d')
   if(k===0){
    for(let j=0;j<3;j++){line(5+j,19,14+j,10,['#563626','#fff6ba','#df9b39'][j],2)}
    for(let i of [8,11])line(i,24-i,i+3,27-i,'#ffdf79',2)
    for(let [r,h] of [[6,'#533c30'],[5,'#ffa72d'],[4,'#ffde78'],[3,'#885a3d'],[2,'#fff6bd']])oval(16,7,r,r,h)
   }else if(k===1){
    for(let [r,h] of [[10,'#563d30'],[9,'#e99634'],[8,'#ffe099'],[7,'#1d5660'],[5,'#317780']])oval(12,12,r,r,h)
    line(12,4,12,20,'#b8e2c7');line(4,12,20,12,'#b8e2c7')
    line(12,12,17,6,'#ff895c',2);line(12,12,7,18,'#fff4c6',2);oval(12,12,2,2,'#ffde74')
   }else{
    oval(12,5,4,4,'#dd9954');oval(12,5,2,2,'#453348')
    rect(5,6,15,15,brown);rect(7,7,11,12,'#cf5e32');rect(8,9,9,9,'#ff9a38');rect(10,11,5,6,'#ffec73');rect(11,12,3,4,'#fffcd7')
    rect(4,6,17,2,oak);rect(4,19,17,2,oak);rect(7,4,11,2,wood);rect(7,21,11,2,wood)
   }
   src=pics['stamp12'+k]=cv.toDataURL()
  }finally{g=old}
 }
 return `<img width="${size}" height="${size}" src="${src}" alt="">`
}


// Project the same icon in the political map and city view, using screen coordinates.
function houseLantern12(ctx,x,y,fresh,small=false){
 x=round(x);y=round(y)
 ctx.save();ctx.translate(x,y)
 if(small)ctx.scale(.46,.46)
 let glow=ctx.createRadialGradient(0,0,0,0,0,19)
 glow.addColorStop(0,'#ffd26fbf');glow.addColorStop(1,'#f68d2e00')
 ctx.fillStyle=glow;ctx.fillRect(-19,-19,38,38)
 ctx.fillStyle='#432e29';ctx.fillRect(-3,-13,6,4);ctx.fillRect(-9,-10,18,19);ctx.fillRect(-11,-7,22,13)
 ctx.fillStyle='#ffcf5c';ctx.fillRect(-6,-8,12,15);ctx.fillRect(-8,-5,16,10)
 ctx.fillStyle='#e87826';ctx.fillRect(-8,-6,3,11);ctx.fillRect(5,-6,3,11)
 ctx.fillStyle='#fff5b7';ctx.fillRect(-2,-5,4,10)
 ctx.fillStyle='#422f2a';ctx.fillRect(-4,8,8,3);ctx.fillRect(-2,10,4,5)
 ctx.fillStyle='#ffb058';ctx.fillRect(-1,9,2,5)
 if(fresh){
  ctx.fillStyle='#143848';ctx.fillRect(4,-13,10,10)
  ctx.fillStyle='#ff6443';ctx.fillRect(6,-11,6,6)
 }
 ctx.restore()
}
function mapHouses12(){
 let w=S.continent
 if(epochIndex>=0||film||!w.clans)return []
 let points=[],wide=wideAtlas(),marked=w.ages.trees
 if(lightCity>=0&&lightCity===w.clans.last&&!marked.includes(lightCity))marked=marked.concat(lightCity)
 for(let id of marked){
  let c=province(id)
  if(!mapPoint(c.x,c.y,80))continue
  let u=clamp(mag,.49,1.43)*(royal(c)?.96:.8)
  let x=mapX(c.x)+(wide?6:round(26*u)+11),y=mapY(c.y)-(wide?10:round(34*u))
  points.push({id,x,y})
 }
 return points
}
function lights12(ctx){
 let points=mapHouses12()
 if(!points.length)return
 let unread=new Set(S.continent.clans.inbox.filter(r=>!r.read).map(r=>r.id))
 for(let p of points)houseLantern12(ctx,p.x,p.y,unread.has(p.id),wideAtlas())
}
function streetLight12(){
 let [x,y]=witnessPosition(),dir=x<innerWidth-86?1:-1
 return [x+dir*58,y-round(urbanMag*24+13)]
}
function companions12(c,x,y){
 let s=c.soul,f=s.family,u=(c.id+s.gen)%8,t=(c.owner+s.job)%8,dir=cos(anim*.1)>0?1:-1
 let apprentices=0
 for(let other of S.continent.cities){
  let student=other.soul.family.school
  if(student?.city!==c.id||student.back)continue
  g.save();g.translate(round(x+(37+apprentices*13)*dir),y+3+apprentices*4);g.scale(.78,.78)
  person(0,0,(other.id+other.soul.gen+1)%8,Math.floor(anim*4)%3,dir,false,(other.owner+other.soul.job+4)%8);g.restore()
  if(++apprentices===3)break
 }
 if(s.spouse)person(x-22*dir,y+3,(u+3)%8,Math.floor(anim*4+.5)%3,dir,false,(t+5)%8)
 if(s.child&&(!f.school||f.school.back)){
  g.save();g.translate(round(x+dir*(17+sin(anim)*4)),y+7);g.scale(.72,.72)
  person(0,0,(u+1)%8,Math.floor(anim*5)%3,dir,false,(t+4)%8);g.restore()
 }
}


function ramparts12(){
 for(let j=0;j<5;j++)for(let x=81+(j%2)*4;x<330;x+=9){
  rect(x,72+j*4,9,4,'#32334b')
  rect(x+1,72+j*4,8,3,j%2?'#726978':'#655e6b')
 }
 for(let x=81;x<330;x+=12){rect(x,68,8,5,'#373348');rect(x,68,7,3,'#9e8380')}
 for(let x of [165,280]){
  rect(x-2,54,23,34,'#353243');rect(x,55,19,32,'#796d6c')
  for(let i=0;i<3;i++)rect(x-2+i*9,50,6,6,'#94817b')
  rect(x+7,60,4,7,'#373349');rect(x+8,61,2,4,'#ffc968')
  rect(x+8,35,2,20,brown);rect(x+10,37,14,8,'#9c3b33');rect(x+10,37,14,2,'#ffaf58')
 }
}
function storyProps12({p,chapter,motif,ice}){
 let action=p.act
 if(motif===2&&action===1){
  rect(240,76,13,19,brown);rect(241,77,11,17,'#ffb344')
  rect(243,78,6,16,'#ffeb92');halo12(246,91,30)
  for(let i=0;i<9;i++)rect(242-i,95+2*i,8+i*2,2,'#ffdf733a')
  person(255,101,5,0,-1,false,4);person(265,105,6,2,-1,false,1)
  if(chapter===2){
   sign(223,102)
   rect(221,88,3,8,'#ffed9e');rect(221,93,5,2,'#ffdf75');oval(222,88,3,3,'#f7cc54');oval(222,88,1,1,brown)
  }else{
   for(let [x,y,col] of [[255,81,'#bd4742'],[269,85,'#438597']]){
    rect(x,y,1,13,brown)
    for(let j=0;j<6;j++)rect(x-2-j*1.5,y+j,4+j*3,1,col)
    rect(x-10,y+6,21,1,brown);rect(x-4,y+3,6,1,'#ffda84')
   }
  }
 }else if(motif===2&&action===0){
  for(let [x,y] of [[216,110],[266,107],[290,113]]){
   person(x,y,5,0,-1,false,2)
   rect(x-9,y-22,2,20,bark);rect(x-11,y-21,6,3,brown)
   rect(x-10,y-25,4,5,'#ff7f32');rect(x-9,y-27,2,7,'#ffec80');halo12(x-8,y-23,13)
  }
 }else if(motif===2){
  for(let i=0;i<25;i++)flower(201+(i*37)%96,100+i*17%29,['#faf2bb','#fb8289','#e49afa'][i%3])
 }else if(motif===1){
  sign(251,108);person(230,110,2,1,-1,false,6)
  rect(216,97,13,9,brown);rect(217,98,11,7,'#fff4ca');line(217,98,223,102,oak);line(227,98,222,102,oak)
  if(action!==2)for(let j=0;j<6;j++){
   let x=110+j*15,y=25+round(sin(j)*8)
   line(x-4,y-1,x,y+2,'#fff2c5');line(x+5,y-2,x,y+2,'#fff4cb')
  }
 }else{
  for(let x of [221,258])rect(x,101,4,13,brown)
  rect(218,101,46,4,bark);rect(218,101,46,2,oak)
  for(let i=0;i<4;i++){
   oval(225+i*10,99,4,3,'#80462b');oval(225+i*10,98,4,2,action===2?'#b68a5f':'#fff0ad')
  }
  if(action!==2){person(269,109,4,1,-1,false,6);person(280,116,2,1,-1,false,2)}
 }
 if(chapter===1&&!ice){
  for(let j=0;j<490;j++){
   let x=(j*173+round(sin(j)*12))%416,y=(j*89+round(cos(j)*4))%131
   line(x,y,x-1,y+4,'#a7cbed4b')
  }
  for(let j=0;j<32;j++)rect((j*99)%416,99+j*13%31,3+j%5,1,'#acdbe958')
 }
 if(chapter===2)for(let j=0;j<64;j++)rect(j*147%416,j*71%123,2,1,'#ffe6aeb0')
}

