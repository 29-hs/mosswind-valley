// Original miniature riverfront, drawn on a low-resolution canvas.
// It uses a separate visual seed and never advances the world's random stream.
const govIcons13=[
 'M3 10 12 3 21 10M5 9v11h14V9M9 20v-7h6v7',
 'M3 20V8l6 4V8l6 4V4h4l2 16ZM7 16h1m4 0h1m4 0h1',
 'M3 6h16m-4-4 4 4-4 4M21 18H5m4-4-4 4 4 4',
 'M3 8l9-5 9 5v2H3ZM6 13v5m6-5v5m6-5v5M3 21h18',
 'M16 20v-2c0-5-12-5-12 0v2m15-6c3 1 3 4 3 6M14 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0m3-3c4 1 4 6 0 7',
 'M12 3v17M4 7h16M9 21h6M6 7 2 15a5 5 0 0 0 8 0Zm12 0-4 8a5 5 0 0 0 8 0Z',
 'M8 3h8m-6 1v6L4 20h16l-6-10V4M7 15h10',
 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3q-8 9 0 18 8-9 0-18',
 'M4 4h13v14a2 2 0 0 0 4 0V8m-2 12H6a2 2 0 0 1-2-2ZM8 9h5m-5 5h5'
]
function glyph13(k,n=19){return svg(govIcons13[k],n)}
function stamp13(k,n=30){
 let name='trade'+k
 if(!pics[name]){
  let old=g,cv=layer(26,26),ink='#312d32'
  try{
   g=cv.getContext('2d')
   if(k===0){
    for(let j=0;j<3;j++){
     let x=6+j*6,y=j===1?2:6
     line(12,23,x,y,'#7e4321',3);line(13,23,x+1,y,'#ffc45b')
     for(let i=0;i<3;i++){
      rect(x-2,y+i*3,3,3,'#dc8933');rect(x+2,y+i*3,3,3,'#e79838')
      rect(x-2,y+i*3,2,2,'#ffde66');rect(x+2,y+i*3,2,2,'#fff198')
     }
    }
    rect(9,17,9,3,'#ad4833');rect(10,17,6,1,'#ff9373')
   }else if(k===1){
    for(let [x,y] of [[8,17],[17,18],[12,11]]){
     for(let j=5;j>=0;j--)oval(x+j,y-j,5,5,j===0?ink:j%2?'#6e4231':'#a8663c')
     oval(x,y,4,4,'#f1b169');oval(x,y,2,2,'#a95932');rect(x,y-1,1,2,'#f4bf82')
    }
   }else if(k===2){
    line(11,23,13,7,'#6b873b',3)
    for(let [x,y] of [[7,12],[17,13],[12,7],[12,14]]){
     oval(x,y,6,6,'#b89d92');oval(x-1,y-1,5,5,'#fff0da');oval(x,y-2,3,2,'#fffefb')
    }
    line(6,19,13,21,'#97b756',2);line(19,17,12,21,'#77ab5a',2)
   }else if(k===3||k===4){
    let c=k===3?['#2c2c3c','#4c5165','#8293ab']:['#7f3b30','#ca6542','#ffc19a']
    for(let [x,y] of [[8,17],[17,16],[12,11]]){
     for(let j=0;j<=8;j++){
      let len=j<3?j+4:7-(j===8?2:0)
      rect(x-len,y+j-4,len*2,1,ink);rect(x-len+1,y+j-5,len*2-2,1,j<3?c[2]:c[0]);rect(x-len+1,y+j-5,len-1,1,c[1])
     }
     rect(x-2,y-4,4,2,c[2])
    }
   }else if(k===5){
    for(let w of [5,3,1])line(4,20,17,7,[,cream,,'#c57e3b',,ink][w],w)
    for(let w of [6,4,2])line(10,3,18,11,w===6?ink:w===4?'#718391':'#dbe4dc',w)
   }else if(k===6){
    for(let [x,y] of [[2,15],[12,16],[7,9]]){
     for(let i=0;i<4;i++)rect(x+i,y-i,10,6,ink)
     rect(x+1,y,8,5,'#899fad');rect(x+2,y-2,9,2,'#d2e2e0');rect(x+9,y,2,3,'#4a5e73')
    }
   }else if(k===7){
    for(let row=0;row<18;row++){
     let a=row<7?10:6
     rect(13-a,4+row,a*2,1,ink);rect(14-a,5+row,a*2-2,1,row<8?'#71bcbc':'#3c899b')
    }
    rect(10,4,6,3,'#18455c');rect(12,8,2,13,'#f8d587');rect(8,18,10,1,'#bddabf')
   }else if(k===8){
    for(let i=0;i<8;i++)rect(11+10*cos(i*.785),11+10*sin(i*.785),5,5,'#dc9156')
    for(let [r,h] of [[10,ink],[9,'#d9974c'],[8,'#ffdb7a'],[6,'#a85435'],[4,'#5f4940'],[3,ink]])oval(13,13,r,r,h)
   }else if(k===9){
    line(4,20,20,4,ink,5);line(5,21,20,6,'#9b5532',3);line(12,12,21,3,'#b2bfbb',3)
    rect(9,13,4,3,'#efca85');rect(15,8,3,2,'#ffde7e')
   }else if(k===10){
    rect(3,8,16,12,ink);rect(5,10,12,7,'#b85f3d');rect(7,11,4,4,'#ffdf96');rect(16,13,8,6,'#437882')
    rect(17,7,4,7,ink);rect(16,6,6,3,'#b8864f');rect(2,7,12,3,'#cfa064')
    for(let x of [7,15,21]){oval(x,20,3,3,ink);oval(x,20,2,2,'#eec786')}
   }else{
    rect(2,6,22,16,ink);rect(3,6,10,14,'#f1bb6c');rect(14,6,9,14,'#e9a858')
    rect(4,5,8,14,'#ffe3a0');rect(14,5,8,14,'#fff0b4')
    for(let j=0;j<3;j++){rect(5,8+3*j,5,1,bark);rect(15,8+3*j,6,1,wood)}
   }
   pics[name]=cv.toDataURL()
  }finally{g=old}
 }
 return `<img src="${pics[name]}" width="${n}" height="${n}" alt="">`
}
function dock13(n){
 let cv=layer(560,159),old=g,was=seed,stacks=[]
 let m=n.cab,coal=m?.levels[3]||0,ice=phase()===3,night=hour()<6||hour()>19
 try{
  g=cv.getContext('2d');seed=(S.continent.seed*7+n.id*77)>>>0
  let grad=g.createLinearGradient(0,0,0,108)
  let skies=night?['#122840','#495779','#a67674','#f3bd7f']:ice?['#406888','#83acbb','#b6c9c7','#f6d590']:['#2c536b','#698e9d','#e6976b','#ffdc8f']
  skies.forEach((v,i)=>grad.addColorStop([0,.28,.68,1][i],v));rect(0,0,560,112,grad)
  let sun=345+n.id*53%81
  for(let r of [44,32,24,17])oval(sun,48,r,r,r===17?'#fff3bc':'#ffbd6624')
  for(let i=0;i<(night?95:36);i++){
   let x=ri(560),y=ri(72)
   if(night)rect(x,y,1,1,'#f5f1debd')
   else{rect(x,y,10+ri(48),1,'#f7e0cca3');rect(x+9,y+2,8+ri(27),1,'#f8c49c79')}
  }
  for(let j=0;j<3;j++)for(let x=0;x<560;x++){
   let y=round(56+j*14+sin(x/24+1.6*j)*9+4*sin(x/11)+5*cos(x/6)+ri(3))
   rect(x,y,1,115-y,['#946c6c','#6c5d63','#544b58'][j])
   if(y<49&&ice)rect(x,y,1,51-y,'#ecd7bd')
  }
  for(let j=0;j<100;j++){
   let x=ri(560),w=6+ri(10),h=7+ri(32)
   rect(x,103-h,w,h,'#334653');rect(x,103-h,w,2,'#67575a')
   if(j%6===0)rect(x+1,92-h,3,15,'#443d49')
   for(let i=0;i<h-4;i+=4)if(ri(2))rect(x+1+ri(3),106-h+i,2,2,'#eaa972')
  }
  let dark='#203441',shade='#482f34',copper='#a35639'
  function chimney(x,y,h){
   let top=y-h
   rect(x,top,9,h,shade);rect(x+2,top,5,h,'#b75d43');rect(x+2,top,1,h,'#ec9e5f')
   for(let j=0;j<3;j++)rect(x+1,top+4+10*j,7,4,'#efd29d')
   rect(x-2,top-2,13,4,dark);rect(x-1,top-1,11,1,oak)
   stacks.push([x+4,top-3])
  }
  function mill(x,y,w,h){
   rect(x,y-h,w,h,shade);rect(x+2,y-h+2,w-4,h-3,copper)
   for(let a=2;a<w-4;a+=7){rect(x+a,y-h,2,h,'#774036');rect(x+a,y-h,1,h,'#ce7750')}
   for(let j=6;j<h-3;j+=10)for(let i=5;i<w-4;i+=7){
    rect(x+i-1,y-h+j-1,5,7,dark);rect(x+i,y-h+j,3,4,pick(['#fbb553','#fbd890','#7a6656','#ffb969']))
    rect(x+i,y-h+j+2,3,1,bark)
   }
   rect(x-2,y-h,w+4,3,dark)
   for(let i=0;i<w-8;i+=14)for(let j=0;j<7;j++){
    rect(x+i+j*2,y-h-1-j,14-j*2,1,'#283b47')
    if(j<5)rect(x+i+3+j*2,y-h-1-j,9-j*2,1,'#52828a')
   }
   rect(x-1,y-3,w+2,4,'#263038')
  }
  chimney(61,92,58);chimney(83,94,71);chimney(207,96,54)
  if(coal>=3||!m)chimney(229,95,67)
  chimney(474,98,56);chimney(492,98,72)
  mill(-8,111,85,42);mill(68,108,57,31);mill(183,109,72,32);mill(439,107,70,31);mill(484,108,81,45)
  for(let x of [138,172,278,430]){
   let h=29+ri(22),y=106-h
   rect(x,y,13,h,dark);rect(x+2,y,8,h,'#704344')
   rect(x-2,y-3,17,4,dark);rect(x+4,y-12,4,10,dark)
   for(let j=0;j<3;j++)rect(x+4,y+4+j*7,3,3,'#ffc775')
   if(x===138){oval(x+6,y+7,7,7,'#172d3d');oval(x+6,y+7,5,5,'#ffdc95');line(x+6,y+7,x+6,y+3,shade);line(x+6,y+7,x+9,y+8,shade)}
  }
  // Travelling dock cranes.
  for(let [x,y,dir] of [[260,108,1],[413,106,-1]]){
   for(let j=0;j<2;j++)line(x-7+j*14,y,x,y-38,dark,2)
   line(x-8*dir,y-26,x+31*dir,y-46,dark,2);line(x-9*dir,y-29,x+30*dir,y-49,dark)
   line(x,y-45,x+30*dir,y-46,dark);line(x+29*dir,y-46,x+29*dir,y-22,dark)
   rect(x-5,y-37,12,9,shade);rect(x-3,y-36,7,4,'#f6b24f');rect(x+29*dir-3,y-22,7,5,bark)
  }
  rect(0,105,560,54,'#35586a')
  for(let j=0;j<780;j++){
   let x=ri(560),y=107+ri(52)
   rect(x,y,ri(13)+1,1,Math.abs(x-sun)<18+ri(25)?pick(['#ffdb83','#d49961','#93816a']):pick(['#234150','#4d7480','#465c73','#70848a']))
  }
  for(let x=0;x<560;x+=37){rect(x,105,31,4,dark);rect(x+6,108,3,7,dark)}
  for(let x=0;x<560;x+=70){
   rect(x,134,11,25,dark);rect(x-3,137,17,5,'#563c39');rect(x+1,142,2,17,'#926148')
   for(let j=0;j<4;j++){line(x+16*j,138,x+8+16*j,146,dark);line(x+8+16*j,146,x+16+16*j,138,dark)}
  }
  rect(0,134,560,4,'#162633');rect(0,133,560,1,'#d48349')
  for(let x=0;x<560;x+=40){rect(x+3,120,1,14,dark);rect(x+2,117,3,5,'#ffc268');halo12(x+3,120,7)}
  return {cv,stacks,night,ice,busy:m?.strike>day()?false:true,shade:m?.pollution||0}
 }finally{g=old;seed=was}
}
function cityArt13(frame,t,canvas=$('river13')){
 if(!canvas||!frame)return
 let old=g
 try{
  g=canvas.getContext('2d');g.drawImage(frame.cv,0,0)
  for(let [x,y] of frame.stacks)for(let i=0;i<9;i++){
   let h=(t*(frame.busy?8:3)+i*3.7+x)%34
   let r=round(2+h*.23)
   oval(x+h*1.25+sin(h*.36)*2,y-h,r,round(r*.6),frame.shade>55?'#39334144':'#f6e6cb4b')
  }
  let b=520-(t*6+46)%525
  for(let j=0;j<5;j++)rect(b+j,117+j,33-2*j,1,'#192e37')
  rect(b+9,111,18,7,'#ce7244');rect(b+12,112,10,3,cream);rect(b+22,106,4,9,navy);rect(b+18,109,10,2,dark13)
  for(let j=0;j<5;j++)rect(b+24+j*4,121+j%2,6,1,'#ffebbc')
  let x=(t*(frame.busy?40:14))%774-25
  for(let j=0;j<4;j++){
   let u=x-j*33
   rect(u-27,121,29,11,j?'#914836':'#253c41');rect(u-28,120,30,2,'#15232c')
   if(j)for(let k=0;k<4;k++)rect(u-24+k*6,123,3,4,j===2?'#f8c970':'#5a483d')
   else{
    rect(u-24,115,12,15,'#932f27');rect(u-26,113,16,3,dark13);rect(u-21,117,6,5,'#ffdc75')
    rect(u-6,114,4,9,dark13);rect(u-8,114,8,2,bark);rect(u,125,4,3,'#ffdd77');halo12(u+3,127,11)
    for(let k=0;k<9;k++){let a=(k+t*4)%9;oval(u-5-a*2,111-a*1.3,2+round(a*.36),2+round(a*.28),'#fbf0df66')}
   }
   rect(u-28,130,33,2,dark13)
   for(let k=0;k<3;k++){oval(u-23+k*10,131,3,3,'#121a23');dot(u-23+k*10,131,oak)}
  }
  for(let j=0;j<4;j++){
   let u=490-((t*5+j*10)%152),y=27+sin(t*.9+j)*7+j*3
   line(u-4,y,u,y+sin(t*4+j)*2+1,dark13);line(u+4,y,u,y+sin(t*4+j)*2+1,dark13)
  }
  if(frame.ice)for(let j=0;j<190;j++)rect((j*197+sin(t+j)*4)%560,(t*11+71*j)%159,1,1,'#fff4e1aa')
 }finally{g=old}
}
const dark13='#162935'

