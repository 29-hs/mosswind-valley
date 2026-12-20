// City streets retain the local building tradition even if the palace changes hands.
const cityGround=['#95bf56','#c6d8d6','#81b65d','#e5bc71','#a1bd55','#99bd6c','#c2a85e','#87c88d']
function urbanTree(c,x,y,s,central=false){
 const z=c.region
 if(z===3||z===7){
  shadow(x,y,10,3)
  const h=round(29*s)
  for(let j=0;j<h;j+=3){
   let u=x+round(sin(j/19)*5)
   rect(u-2,y-j-4,6,5,brown);rect(u-1,y-j-3,4,3,wood);rect(u-1,y-j-3,2,3,oak)
  }
  let a=x+round(sin(h/19)*5),b=y-h
  for(let d of [-1,1])for(let k=0;k<3;k++){
   for(let i=0;i<=16;i++){
    let yy=b+round((k-1)*i*.75+i*i*.044-1.2*i),u=a+d*i
    rect(u,yy,3,5,'#245f43');rect(u,yy,2,3,k===2?'#90be46':'#599944')
    if(i%3===0)rect(u+1,yy+4,1,3,'#35683f')
   }
  }
  oval(a-3,b,3,4,'#784425');oval(a+1,b+1,2,3,'#915026')
 }else if(z===6&&!central){
  stone(x,y,8+ri(10));if(ri(4)===0)tuft(x+6,y-2,'#cad65a')
 }else tree(x,y,s,z===1?3:z===2?pick([0,1,3,3]):z===5?pick([2,2,1]):central?2:pick([0,1,2]))
}
function urbanHouse(c,x,y){
 let z=c.region,t=c.home
 if(z===0||z===2||z===7||z===1){
  house(x,y,z===1?1:z===2?pick([0,2]):ri(3)===0?ri(3):t%3)
  if(z===1){
   for(let j=0;j<21;j++){
    let w=j+5
    rect(x-w,y-50+j,2*w+1,2,j%4===3?'#bcd8e3':'#ebfcfa')
   }
   for(let i=-24;i<=24;i+=4)rect(x+i,y-30,3,ri(6)+1,'#d6eaf2')
  }
  if(z===7){for(let d of [-1,1])rect(x+d*20,y-20,3,20,'#317576')}
  return
 }
 shadow(x,y,24,5)
 let stone=z===6,flat=z===3,shade=stone?'#9f8881':flat?'#f4c580':'#f2d99b'
 rect(x-22,y-30,44,31,navy);rect(x-20,y-28,40,27,shade)
 rect(x+10,y-26,10,25,stone?'#795f54':flat?'#ce824d':'#c68a5b')
 for(let k=0;k<6;k++)rect(x-20,y-26+k*4,40,1,'#6b423538')
 rect(x-5,y-16,11,16,brown);rect(x-3,y-14,7,13,'#463438');dot(x+2,y-7,oak)
 for(let d of [-13,13]){
  rect(x+d-4,y-22,8,9,brown);rect(x+d-3,y-21,6,6,'#fcbe50');rect(x+d-2,y-20,3,4,'#fff6ab')
  rect(x+d,y-21,1,7,brown)
 }
 if(flat){
  rect(x-23,y-33,46,5,brown);rect(x-22,y-33,44,3,'#fff1b8')
  if(ri(3)){
   rect(x-13,y-42,26,11,'#d8945b');rect(x-12,y-41,21,9,'#ffd895')
   if(ri(2))cupola(x,y-40,11,t)
   else{rect(x-15,y-44,30,4,bark);rect(x-14,y-44,28,2,cream)}
  }
  for(let j=-22;j<22;j+=6)rect(x+j,y-35,4,4,'#ffefbd')
  rect(x-12,y-13,25,3,'#984420')
  for(let j=0;j<6;j++)rect(x-12+j*4,y-14,4,4,j%2?'#38a89e':cream)
 }else if(stone){
  rect(x-25,y-31,50,5,'#4d4040')
  for(let j=0;j<17;j++){
   rect(x-j-9,y-47+j,18+2*j,2,'#48393c')
   rect(x-j-7,y-47+j,14+2*j,1,j%4?'#b4523e':'#ff9c4d')
  }
  rect(x-20,y-51,6,15,navy);rect(x-19,y-50,3,13,'#9c9091')
  rect(x-22,y-53,10,4,'#4e3933')
 }else{
  for(let d of [-20,-7,7,20]){
   rect(x+d-1,y-28,3,28,'#913328')
   rect(x+d-2,y-3,5,3,'#644532')
  }
  regionalRoof(x,y-27,26,19,t)
  rect(x-8,y-46,17,3,brown);rect(x-8,y-47,17,1,cream)
  for(let u of [-16,16]){oval(x+u,y-22,3,5,'#b42529');rect(x+u-2,y-26,3,6,'#ff8036');rect(x+u,y-18,1,4,oak)}
 }
}
function coastalY(y){return 188+round(13*sin(y/41)+7*cos(y/72))}
function harbour(c){
 rect(0,0,236,700,cityGround[c.region])
 for(let y=0;y<700;y++){
  let x=coastalY(y)
  for(let [u,hue] of [[19,'#82512f'],[17,'#f7d888'],[8,'#e2f5b2'],[5,'#92d8be'],[0,'#50bbb6'],[-16,'#359da9'],[-49,'#247d9a'],[-123,'#22698d']])rect(0,y,x+u,1,hue)
  rect(ri(x-24),y,ri(10)+1,1,pick(['#b1f7f077','#00305336']))
 }
 for(let [j,y] of [213,315,419,526].entries()){
  let x=84+(j%2)*37
  shadow((x+206)/2,y,72,21)
  for(let i=x;i<233;i+=6){
   rect(i,y-14,6,30,brown);rect(i+1,y-12,5,26,j%2?'#ce8a49':'#ac6538');rect(i+1,y-12,2,24,oak)
   if((i-x)%18===0)for(let d of [-14,14]){
    oval(i,y+d,3,3,brown);rect(i-2,y+d-5,5,7,'#663d27');oval(i,y+d-5,3,2,oak)
   }
  }
  for(let u=0;u<3;u++)crate(x+20+u*12,y-5)
  pile(174,y+7);pennant(x+3,y-40,c.owner,14)
 }
 for(let y of [151,268,377,484]){
  if(y===151){lighthouse(208,155,c.owner);continue}
  if(y===377){
   rect(201,y-55,6,55,brown);rect(203,y-55,2,51,oak)
   line(202,y-26,173,y-56,bark,4);rect(151,y-57,64,5,brown);rect(151,y-57,64,2,oak)
   line(204,y-70,151,y-56,brown);rect(202,y-70,4,15,bark)
   rect(154,y-56,1,37,brown);crate(154,y-19);pile(212,y+2)
  }else{
   for(let j=0;j<2;j++)for(let i=0;i<3;i++)crate(199+i*11,y+j*10)
  }
 }
 for(let y of [87,610,659])urbanTree(c,222,y,.87)
}
function crate(x,y){
 rect(x-6,y-9,12,11,brown);rect(x-5,y-8,10,8,'#c7763f')
 rect(x-5,y-8,10,2,oak);rect(x-4,y-7,2,8,'#ffce7a');rect(x+2,y-7,2,8,'#ffce7a')
 line(x-5,y-1,x+4,y-8,bark)
}
function lighthouse(x,y,t){
 shadow(x,y,19,6)
 for(let j=0;j<53;j++){
  let w=7+Math.floor(j*.13)
  rect(x-w-1,y-53+j,w*2+3,2,navy)
  rect(x-w,y-53+j,w*2+1,1,j%20<11?'#fcebc7':'#cc4933')
  rect(x+3,y-53+j,w-2,1,'#54332940')
 }
 rect(x-12,y-55,25,5,navy);rect(x-7,y-67,15,13,brown);rect(x-5,y-65,11,9,'#ffba38');rect(x-3,y-64,5,7,'#fff9bc')
 for(let j=0;j<10;j++){rect(x-j,y-76+j,2*j+1,2,navy);rect(x-j+1,y-76+j,j,1,'#b63a2b')}
 for(let j=0;j<3;j++)rect(x-2,y-13-j*13,4,7,navy)
 pennant(x,y-97,t,12)
}
function portLife(c){
 let dock=geo.ports.get(c.id)
 let r=activeRoute(dock.routes[0]),q=r.ship
 for(let j=0;j<125;j++){
  let x=(j*114.2+anim*4)%157,y=(j*153.7+7)%686
  if([213,315,419,526].some(k=>Math.abs(y-k)<20))continue
  let n=sin(anim*2+j)*4+5
  rect(x,y,n,1,'#93e0de');rect(x+2,y-1,n*.42,1,'#d7f9d7')
 }
 for(let j=0;j<4;j++){
  let y=[212,315,418,527][j],a=j*3.7+anim*.32
  if(j===1&&!q)continue
  let pos=j===1&&q?shipProgress(q):0
  let x=j===1?76-114*clamp((q.from===c.id?pos:1-pos)*2,0,1):44+(j%2)*38+sin(a)*5
  drawBoat(g,x,y+sin(a*2)*3,j===1?1.76:1.28,j===1?q.flag:c.owner,j%2?-1:1)
  for(let i=0;i<2;i++){
   let d=(anim*15+j*34+i*61)%174
   person(130+Math.min(d,174-d),y+4*i,c.id+i+j,Math.floor(anim*6+j)%3,d>=87?-1:1,false,j+c.owner)
  }
 }
 for(let j=0;j<9;j++){
  let x=(217+j*29-anim*9%217)%217,y=119+j*58+sin(anim+j)*20
  for(let d of [-1,1])line(x,y,x+d*6,y-2-3*sin(anim*4+j),'#fffce2',2)
 }
}

// The central square commemorates the host region's civilization milestone.
function wonderArt(c){
 const z=c.wonder,t=c.owner,trim='#fff3c3',gold='#ffc94f',o='#433745',ash='#73808a'
 g.save();g.translate(550,373)
 function pillar(x,y,h,s=4){
  rect(x-s-1,y-h,2*s+2,h,o);rect(x-s,y-h+1,2*s,h-2,'#cb9672');rect(x-s,y-h+1,s,h-2,cream)
  for(let k of [y-h,y-4]){rect(x-s-2,k,2*s+4,5,o);rect(x-s-1,k,2*s+2,3,trim)}
 }
 function star(x,y,n){
  for(let d=-n;d<=n;d++){
   let w=Math.floor((n-Math.abs(d))**2/n)
   rect(x-w-1,y+d,w*2+3,1,bark);rect(x-w,y+d,w*2+1,1,gold)
  }
  rect(x,y-n+2,1,n*2-4,trim)
 }
 function steps(){
  shadow(0,0,35,5)
  for(let i=0;i<3;i++){
   let w=31-i*5;rect(-w,-i*4,2*w,5,o);rect(-w+1,-i*4,2*w-2,3,'#e4b578');rect(-w+1,-i*4,2*w-2,1,trim)
  }
 }
 if(z===0){
  for(let i=-2;i<=2;i++)pillar(i*17,-4,31)
  for(let i=-2;i<2;i++){
   let u=i*17+8
   for(let j=-3;j<=3;j++){let y=round(Math.sqrt(9-j*j));rect(u+j,-31,1,7-y,oak)}
   rect(u,-33,2,30,'#8ed7df');oval(u,-3,6,2,'#ccf4e8')
  }
  rect(-42,-41,84,8,brown);rect(-41,-40,82,6,oak);rect(-41,-39,82,3,'#57bacd')
  for(let i of [-1,1]){pennant(i*36,-64,t,11);star(i*29,-47,5)}
 }else if(z===1){
  steps();pillar(0,-8,43,8)
  for(let j=0;j<30;j++){let w=round(j*.37);rect(-w,-79+j,w*2+1,1,'#285574');rect(-w,-79+j,w,1,'#9be1de')}
  for(let x of [-17,17]){pillar(x,-6,24,4);star(x,-36,6)}
  star(0,-76,10);rect(-4,-42,8,22,'#4a7494');rect(-2,-42,3,20,'#90e3e0')
 }else if(z===2){
  steps()
  for(let x of [-32,32])tree(x,2,1.12,3)
  rect(-23,-35,46,28,brown)
  for(let j=0;j<5;j++){
   for(let i=0;i<10;i++)rect(-19+i*4,-33+j*5,3,4,['#f6cb76','#c96346','#98c270','#8ac1c8'][(i+j)%4])
  }
  for(let x of [-24,0,24])pillar(x,-6,34,3)
  regionalRoof(0,-39,31,20,t);star(0,-58,6)
 }else if(z===3){
  steps()
  for(let d of [-1,1])pillar(d*21,-6,41,6)
  for(let j=-26;j<=26;j++){
   let y=round(Math.sqrt(26**2-j**2))
   rect(j,-44-y,1,9,o);rect(j,-43-y,1,6,oak);rect(j,-42-y,1,2,trim)
  }
  oval(0,-43,16,16,bark);oval(0,-43,14,14,'#e2782b');oval(0,-43,11,11,gold);star(0,-43,9)
 }else if(z===4){
  for(let j=-39;j<=39;j++){
   let y=round(-22+21*(j/39)**2)
   rect(j,y,1,8,brown);rect(j,y+1,1,5,'#c44a38');rect(j,y,1,1,cream)
   if((j+40)%8===0){rect(j,y-9,2,12,brown);dot(j,y-10,cream)}
   rect(j,y-7,1,2,'#e88b45')
  }
  for(let d of [-1,1]){pillar(27*d,-10,28,3);oval(27*d,-42,5,6,'#b0392c');oval(27*d,-43,3,5,'#ffab41')}
  oval(0,-45,14,14,trim);oval(4,-49,12,12,'#9b774b')
 }else if(z===5){
  steps()
  for(let j=0;j<3;j++){
   let y=-8-j*18,w=25-j*5
   rect(-w,y-13,w*2,14,'#9d392e')
   for(let x=-w+2;x<w;x+=6)rect(x,y-10,3,8,cream)
   regionalRoof(0,y-13,w+7,14,t)
  }
  star(0,-73,5)
 }else if(z===6){
  steps()
  for(let d of [-1,1]){
   rect(d*8-6,-30,12,23,o);rect(d*8-5,-30,6,20,ash)
   rect(d*17-6,-49,12,29,navy);rect(d*17-5,-47,6,23,ash);rect(d*17-6,-30,12,4,gold)
  }
  rect(-15,-54,30,31,o);rect(-13,-52,18,27,ash);rect(-11,-69,22,19,navy);rect(-10,-68,12,15,ash)
  for(let x of [-6,6])rect(x-2,-61,4,3,gold)
  rect(-13,-69,26,4,gold);star(0,-39,9)
 }else{
  steps();lighthouse(0,-9,t)
  for(let j=0;j<7;j++)rect(-9,-22-j*5,18,4,['#e36b4f','#ea9749','#edcb57','#73bb65','#57cace','#5b96d4','#c47eb0'][j])
 }
 g.restore()
}
