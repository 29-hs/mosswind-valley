// Regional silhouettes and civic architecture. All sprites share the valley palette.
function regionalRoof(x,y,w,h,t){
 const tone=dynasties[t][4],edge='#482f2e'
 for(let j=0;j<h;j++){
  let ratio=j/h,extent=round(w*(.16+.84*ratio**1.65))
  rect(x-extent-1,y-h+j,extent*2+3,2,edge)
  rect(x-extent,y-h+j,extent*2+1,1,tone)
  rect(x-extent,y-h+j,Math.max(1,extent),1,'#fff5d02e')
  if(j%4===0)rect(x-extent,y-h+j,extent*2+1,1,'#5b402e82')
 }
 rect(x-w,y,2*w,3,edge);rect(x-w,y,w*2,1,oak)
 for(let d of [-1,1]){
  line(x+d*w,y,x+d*(w+3),y-4,edge,2);dot(x+d*(w+3),y-4,cream)
 }
 rect(x-3,y-h-2,7,2,edge);rect(x-2,y-h-2,5,1,cream)
}
function cupola(x,y,r,t){
 let shade=dynasties[t][4]
 for(let j=0;j<=r+2;j++){
  let m=round(r*Math.sqrt(1-((j-r)/r)**2))
  rect(x-m-1,y+j-r-2,2*m+3,2,'#4b3131');rect(x-m,y+j-r-2,m*2+1,1,shade)
  if(m>1)rect(x-m+1,y+j-r-2,m,1,'#fff9ae50')
  if(m>4)rect(x-3,y+j-r-2,1,1,cream)
 }
 rect(x-1,y-r-8,2,7,brown);oval(x,y-r-8,2,2,oak);rect(x-r-1,y,2*r+2,2,bark)
}
function eastern(t){return [2,5,9].includes(t)||[4,5].includes(regionOf[t])}
function desert(t){return [6,7,8].includes(t)||regionOf[t]===3}
function detailToken(t){
 if(eastern(t)){
  for(let i=0;i<3;i++){
   rect(24+i*2,48-i*10,25-i*4,8,bark)
   for(let j=0;j<3;j++)rect(28+i*2+j*(8-i*2),49-i*10,3,5,cream)
   regionalRoof(36,47-i*10,20-i*3,9,t)
  }
  for(let x of [14,58])regionalRoof(x,53,9,8,t)
 }else if(desert(t)){
  cupola(36,34,13,t)
  for(let x of [14,58]){rect(x-3,36,7,20,'#e8c795');rect(x-2,38,2,10,cream);cupola(x,37,5,t)}
 }else if([3,4,10].includes(t)||[1,6].includes(regionOf[t])){
  for(let x of [14,58]){rect(x-5,38,11,24,navy);rect(x-4,40,9,19,'#938f89');rect(x-3,40,4,19,'#e3dbb6');rect(x-1,44,2,5,navy)
   for(let j=-5;j<6;j+=4)rect(x+j,34,3,6,navy)}
 }
}
function pennant(x,y,t,w=17){
 let k=dynasties[t][4]
 rect(x-1,y-1,3,w*2,brown);rect(x,y,1,w*2,oak)
 rect(x+1,y,w,round(w*.66),navy);rect(x+1,y+1,w-1,round(w*.66)-2,k)
 let a=round(w*.32)
 for(let j=-a+2;j<=a-2;j++){
  let m=a-1-Math.abs(j)
  rect(x+a+2-m,y+a+j,m*2,1,cream)
 }
 oval(x,y-1,1,1,cream)
}
function palace(c){
 const t=c.owner,k=dynasties[t][4],full=c.capital
 function stoneHall(x,y,w,h){
  shadow(x,y,w+6,5);rect(x-w,y-h,w*2,h,brown)
  rect(x-w+2,y-h+2,w*2-4,h-4,'#caa383')
  for(let j=0;j<h-6;j+=5){
   rect(x-w+2,y-h+2+j,2*w-4,4,'#efd19c')
   for(let i=-w+7;i<w-4;i+=10)rect(x+i+(j%2)*4,y-h+2+j,1,4,'#ceac85')
  }
  for(let i=9-w;i<=w-7;i+=13){
   rect(x+i-3,y-h+8,6,13,brown);rect(x+i-2,y-h+9,4,11,navy);rect(x+i-2,y-h+11,1,8,oak)
  }
  for(let d of [-1,1]){
   let u=x+d*(w-6)
   rect(u-3,y-h+2,7,h-2,bark);rect(u-2,y-h+3,4,h-5,'#cf945d')
   rect(u-4,y-5,9,5,brown);rect(u-4,y-5,9,2,oak)
  }
  rect(x-w,y-3,w*2,3,navy)
 }
 function roof(x,y,w,tall){
  if(eastern(t))regionalRoof(x,y,w,tall,t)
  else if(desert(t))cupola(x,y,w-2,t)
  else{
   for(let j=0;j<tall;j++){
    let u=round((j+1)*w/tall)
    rect(x-u-1,y-tall+j,u*2+3,3,brown);rect(x-u,y-tall+j,2*u+1,1,k)
    rect(x-u,y-tall+j,u,1,'#ffcd7a45');if(j%5===0)rect(x-u,y-tall+j,2*u,1,'#4433448a')
   }
   rect(x-w,y,w*2,3,brown);rect(x-w,y,w*2,1,cream)
  }
 }
 stoneHall(550,257,56,54)
 for(let i of [-1,1]){
  let x=550+i*51
  stoneHall(x,268,15,full?68:46)
  roof(x,full?200:222,19,26)
  rect(x-6,231,12,22,brown);rect(x-5,232,10,19,k);rect(x-1,235,2,12,cream);rect(x-4,239,8,2,cream)
 }
 let top=full?167:196
 stoneHall(550,242,29,242-top)
 roof(550,top,34,full?36:25)
 if(eastern(t)&&full){stoneHall(550,159,19,27);roof(550,132,26,20)}
 stoneHall(550,271,24,42);roof(550,229,30,20)
 oval(550,255,10,12,brown);rect(540,255,21,16,brown);rect(543,253,15,17,navy)
 for(let j=0;j<4;j++)rect(544+j*4,254,1,15,bark)
 for(let j=0;j<3;j++){rect(537-j*3,271+j*3,27+j*6,3,'#866c62');rect(537-j*3,271+j*3,27+j*6,1,'#eddbb3')}
 pennant(550,eastern(t)&&full?90:top-52,t,21)
}
function metropolitanWalker(j,t,c){
 let n=(Math.imul(j+1,362437)+c.id*3449)>>>0
 let span=565+(j%5)*3,v=(t*(9+(j%13))+n%1171+j*j*7)%(span*2)
 let pos=v>span*1?2*span-v:v,dir=v>span?-1:1
 let x,y,offset=(j*23+c.id)%13-6
 if(j%4!==0){
  x=264+pos;y=[213,315,419,526][(j*7+Math.floor(j/5))%4]+offset
  if(y<245&&x>454&&x<650)return
 }else{
  x=[320,430,672,780][(j>>2)%4]+offset;y=142+pos*.748
 }
 person(x,y,(j+c.id)%8,Math.floor(t*6+j)%3,dir,false,(7*j+c.owner+Math.floor(j/4))%8)
}
function cityDecor(c){
 let t=c.owner
 if(eastern(t)){
  for(let x of [289,401,689,801])for(let y of [210,415]){
   rect(x,y-28,2,28,bark);rect(x-8,y-28,18,2,brown)
   for(let i of [-6,6]){oval(x+i,y-20,4,6,'#a33927');rect(x+i-2,y-24,3,7,'#ff9646');rect(x+i,y-14,1,4,oak)}
  }
 }else if(desert(t)){
  for(let x of [269,398,697,830])for(let y of [207,418,517]){
   line(x,y,x+4,y-25,bark,4)
   for(let i of [-1,1])for(let j=0;j<3;j++){
    line(x+5,y-25,x+5+i*(12-j*3),y-29+j*4,'#316342',3)
    line(x+5,y-26,x+5+i*(11-j*3),y-30+j*4,'#73a23b',2)
   }
  }
 }else{
  for(let x of [288,396,701,822])for(let y of [205,414])pennant(x,y-31,t)
 }
 for(let x of [246,850])for(let y of [127,590])pennant(x,y-67,t)
}

