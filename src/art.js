const $=id=>document.getElementById(id)
const svg=(d,size=22)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>'
// All artwork uses the same low-resolution pixel grid.
const map=document.querySelector('#map'), screenCtx=map.getContext('2d')
let g, seed=1812
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function ri(n){return Math.floor(rnd()*n)}
const pick=a=>a[ri(a.length)], round=Math.round, sin=Math.sin, cos=Math.cos, clamp=(v,a,b)=>Math.max(a,Math.min(v,b))
function layer(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))}
function dot(x,y,c){rect(x,y,1,1,c)}
function line(x,y,X,Y,c,w=1){
 const n=Math.max(Math.abs(X-x),Math.abs(Y-y),1)
 for(let i=0;i<=n;i++)rect(x+i*(X-x)/n,y+i*(Y-y)/n,w,w,c)
}
function oval(x,y,w,h,c){
 for(let j=-h;j<=h;j++){let k=round(w*Math.sqrt(1-j*j/(h+.45)**2));rect(x-k,y+j,2*k+1,1,c)}
}
function shadow(x,y,w,h){oval(x,y,w,h,'#21453745')}
const brown='#533b35',bark='#885036',wood='#bd7843',oak='#eca957',cream='#ffe5a3',navy='#303b46'
function stone(x,y,r){
 oval(x,y,r,r*.6|0,'#475754');oval(x,y-1,r-1,r*.6|0,'#84938a');oval(x-1,y-2,r-2,r*.35|0,'#b7b8a0');rect(x-1,y-2,2,1,'#e3d6af')
}
function flower(x,y,c){
 rect(x,y,1,3,'#508642');rect(x-1,y+2,3,1,'#639039')
 rect(x-1,y,3,1,c);rect(x,y-1,1,3,c);dot(x,y,'#ffb731')
}
function tuft(x,y,col='#6da13f'){
 rect(x,y,1,3,col);rect(x-2,y+1,1,1,col);rect(x-1,y+2,3,1,col);rect(x+2,y,1,2,col)
}
const leaf=[
 ['#275647','#36774b','#529442','#7db544','#a5d34e','#d5e96a'],
 ['#235248','#2c6e50','#3b8a52','#5aae55','#89cc58','#b3e26e'],
 ['#854e59','#bb606a','#de7b84','#f69d9d','#ffbfb2','#ffe4cb'],
 ['#215047','#24604c','#307857','#439356','#67ad52','#94c457'],
 ['#704631','#ab532e','#ce7229','#ea9235','#ffba42','#ffe275'],
 ['#385768','#5e8390','#99b7ba','#cbe2dd','#ebf8ed','#ffffff']
]
let season=0
function tree(x,y,s=1,type=0){
 let pine=type===3, p=leaf[season===3?5:season===2&&!pine?4:type]
 g.save();g.translate(round(x),round(y))
 let h=round(15*s), r=round((pine?12:16)*s)
 shadow(2,0,r,5);shadow(0,0,7,3)
 rect(-4,-h,9,h,brown);rect(-3,-h,6,h-1,bark);rect(-3,-h,2,h-2,wood)
 line(-3,-4,-6,0,brown,2);line(3,-4,5,-1,brown,2)
 for(let d of [-1,1])line(d*2,-6,d*10,-18,brown,3)
 function clump(a,b,u,v,i){
   oval(a,b,u,v,p[0]);oval(a,b-1,u-1,v-1,p[i])
   oval(a-1,b-3,u-2,v-3,p[i+1])
   for(let k=0;k<u*1.5;k++){
     let m=ri(u*2-3)-u+2,n=ri(v+1)-v
     if(m*m/u/u+n*n/v/v>.89)continue
     let c=p[i+(n+m*.35<-v*.65?2:ri(2))]
     rect(a+m,b+n,2+ri(3),2,c);rect(a+m+1,b+n-1,2,1,c)
   }
 }
 if(pine){
   for(let t=0;t<3;t++){
    let R=r-t*2,B=-8-round(t*10*s)
    for(let j=0;j<R*2;j++){
     let u=Math.floor(j*.53),a=B-R*2+j
     rect(-u,a,u*2+1,2,p[0]);rect(-u+1,a,2*u-1,1,p[1]);rect(-u+1,a,Math.max(1,round(u*1.3)),1,p[2])
     if(j%4===2){rect(-u,a,3,2,p[3]);rect(-u+1,a,2,1,p[4]);rect(1,a+1,3,1,p[3])}
    }
    for(let l=-R+2;l<R;l+=4){let n=B-ri(4);rect(l,n,3,3,p[1]);rect(l,n,2,2,p[2]);rect(l-1,n-2,3,2,p[3])}
   }
 }else{
   let a=round(r*.62)
   clump(0,-h-1,r-1,a,1)
   clump(-r+a-2,-h-4,a,a,2);clump(r-a+2,-h-5,a,a,1)
   clump(2,-h-a,r-3,a+2,2);clump(-4,-h-a-4,a,a,3)
   for(let i=0;i<14;i++){
    let u=ri(r*2)-r,v=-h-ri(a*2)+2
    rect(u,v,2,2,p[ri(3)+2]);rect(u+1,v-1,2,1,p[4])
   }
   if(type===0&&s>1&&season!==3)for(let i=0;i<5;i++){
    let u=ri(21)-10,v=-h-ri(14)+1;oval(u,v,1,1,'#b6412e');rect(u-1,v-1,2,2,'#f76338');dot(u-1,v-1,'#ffbc60')
   }
 }
 g.restore()
}
function shrub(x,y,r=6){
 let p=leaf[season===3?5:season===2?4:0]
 oval(x,y-2,r,4,p[1]);oval(x,y-4,r-1,4,p[2])
 for(let j=0;j<r*2;j++)rect(x+ri(r*2-3)-r+1,y-ri(5)-5,3,2,p[ri(3)+2])
}
function fence(x,y,n){
 for(let i of [4,8]){
   rect(x,y-i,n*10,3,brown);rect(x,y-i,n*10,2,wood);rect(x,y-i,n*10,1,oak)
 }
 for(let i=0;i<=n;i++,x+=10){
   rect(x-2,y-11,5,12,brown);rect(x-1,y-10,3,10,wood);rect(x-1,y-10,1,9,oak)
   rect(x-1,y-11,3,2,cream);dot(x,y-6,bark)
 }
}
function farm(x,y,w,h){
 shadow(x+w/2,y+h-1,w/2,4)
 rect(x-1,y,w+2,h,'#966035');rect(x,y,w,h-1,'#c68646')
 for(let i=0;i<w*h/9;i++)rect(x+ri(w),y+ri(h),2,1,pick(['#d49b56','#af6937']))
 for(let j=6;j<h;j+=9){
  rect(x+1,y+j-2,w-2,3,'#99542e');rect(x+1,y+j+1,w-2,1,'#eaae64')
  for(let i=4;i<w-1;i+=7){
    let u=x+i,v=y+j,t=ri(4)
    rect(u-2,v,5,1,'#733f26');rect(u,v-6,1,6,'#527731')
    if(season===3){oval(u,v-2,3,2,'#ecf3ed');continue}
    if(j>h*.55){
     oval(u,v-2,3,2,'#477532');oval(u-1,v-3,2,2,'#87bd3d');rect(u,v-4,3,2,'#bcdc50')
     if(t<2){oval(u,v-2,1,1,'#eb6533');dot(u,v-3,'#ffbb3f')}
    }else for(let l=-1;l<=1;l++){
      let z=v-5-t+Math.abs(l)*2;line(u,v-1,u+l*2,z,'#8e8a24');rect(u+l*2-1,z-2,2,4,'#db9227');rect(u+l*2-1,z-2,1,3,'#ffdf4e');dot(u+l*2,z-3,'#fff399')
    }
  }
 }
 fence(x-2,y,Math.ceil(w/10));fence(x-2,y+h+3,Math.floor(w/10))
}
const roofs=[
 ['#672f2d','#983830','#c44b30','#e46434','#fa8a45','#ffb65e'],
 ['#303649','#385068','#427083','#57919a','#7fc0ba','#9bd6c3'],
 ['#71392a','#a65226','#d57b23','#f5a730','#ffcb49','#ffe789']
]
function house(x,y,t=0,mill=false){
 g.save();g.translate(x,y)
 let p=roofs[t],a=mill?16:23,b=mill?45:25
 shadow(3,0,a+8,6)
 rect(-a,-b,2*a,27+(b-25),brown);rect(-a+2,-b+2,2*a-4,b-4,'#e8a466')
 for(let i=0;i<b-5;i+=4){
  rect(-a+2,-b+2+i,a*2-4,3,'#ffda91');rect(-a+2,-b+3+i,a*2-4,2,'#f5bf78')
 }
 rect(-a+2,-b,2*a-4,6,'#aa5738')
 for(let i=-a;i<a;i+=a*2-4){
   rect(i,-b,4,b,brown);rect(i+1,-b,2,b-2,wood)
 }
 rect(-a,-3,a*2,4,brown)
 for(let i=-a+1;i<a-2;i+=6)rect(i,-2,5,2,'#9e8370')
 rect(-6,-16,13,17,brown);rect(-5,-15,11,15,bark)
 for(let i=-4;i<=4;i+=3)rect(i,-14,2,14,wood)
 rect(-3,-13,7,6,brown);rect(-2,-12,5,4,'#ffc948');rect(3,-6,2,2,'#ffda59')
 rect(-8,1,17,3,bark);rect(-8,1,17,1,oak);rect(-10,4,21,2,wood)
 for(let i of mill?[0]:[-14,14]){
  let j=mill?-30:-12
  rect(i-5,j-5,11,11,brown);rect(i-4,j-4,9,9,'#ffdb65');rect(i-4,j-4,9,2,'#f69932')
  rect(i,j-4,1,9,bark);rect(i-4,j,9,1,bark);rect(i-6,j+5,13,2,wood)
  if(!mill){rect(i-5,j+6,11,2,'#6d9237');for(let k of [-4,0,4])flower(i+k,j+4,k?'#fa6252':'#fffdd9')}
 }
 if(!mill){
  rect(10,-51,9,21,brown);rect(11,-50,7,19,'#b16c4d')
  for(let i=0;i<4;i++)rect(11,-49+3*i,7,1,'#df9f72')
  rect(9,-52,11,4,brown);rect(10,-51,9,2,'#d28f60')
 }
 let H=mill?17:21
 for(let i=0;i<H;i++){
  let u=mill?round(3+i*1.1):16+Math.floor(i*.65),v=-b-H+i
  rect(-u-2,v,u*2+5,4,brown);rect(-u,v,u*2+1,1,p[2])
  for(let j=-u;j<u;j++){
    let n=(j+300+(i>>2)%2*3)%6
    dot(j,v,p[i%4===3?1:n===0?2:i%4===0?4:3])
  }
  rect(-u,v,2,1,p[5]);rect(u-1,v,2,1,p[1])
  if(season===3&&i<12)rect(-u,v,u*2,1,'#f6f9ed')
 }
 rect(-a-6,-b,2*a+13,2,p[1]);rect(-a-6,-b,2*a+13,1,p[4])
 if(!mill){
  rect(-18,-b-H-2,37,4,brown);rect(-17,-b-H-1,35,2,p[4]);rect(-16,-b-H-1,33,1,p[5])
  for(let j=0;j<12;j++){
   rect(-j,-36+j,2*j+1,13-j,'#ffd78b')
   for(let k of [-1,1]){rect(k*j-2,-39+j,5,4,brown);rect(k*j-1,-39+j,3,2,p[4])}
  }
  oval(0,-29,4,4,brown);oval(0,-29,2,2,'#ffad38');rect(-2,-29,5,1,cream);rect(0,-31,1,5,cream)
  shrub(-a-2,1);shrub(a,2,5)
 }
 g.restore()
}
function rotor(x,y,t){
 for(let k=0;k<4;k++){
  let a=t*.42+k*Math.PI/2,dx=cos(a),dy=sin(a)
  for(let i=1;i<33;i++){
    let u=x+i*dx,v=y+i*dy
    if(i>9)line(u,v,u-6*dy,v+6*dx,i%7===3?wood:'#fff2c2',2)
    rect(u,v,2,2,bark)
  }
 }
 oval(x,y,4,4,brown);oval(x,y,3,3,wood);rect(x-1,y-1,2,2,cream)
}
const W=960,H=640,ground=layer(W,H),houses=[[-129,-48,0],[-34,-88,2],[64,-56,1],[238,-34,0,true],[19,132,0],[-257,115,1]]
const river=y=>round(145+26*sin(y/49)-8*sin(y/19)+10*sin(y/92))
const widthAt=y=>round(29+4*sin(y/16)+3*cos(y/10))
const bridges=[12,-174,183]
const roads=[
 [[-480,15],[-314,17],[-255,28],[-187,25],[-127,6],[-78,0],[-25,10],[10,13],[59,5],[124,12],[190,12],[250,13],[340,-2],[480,4]],
 [[-129,-48],[-130,-23],[-127,6],[-116,44],[-94,77],[-92,137],[-125,180],[-133,320]],
 [[-34,-320],[-68,-180],[-74,-107],[-74,-51],[-55,-15],[-25,10],[-8,51],[23,83],[19,132],[1,186],[2,320]],
 [[-34,-88],[-35,-58],[-74,-51]],
 [[64,-56],[63,-25],[59,5],[65,36],[23,83]],
 [[238,-34],[234,13],[208,47],[216,126],[215,183],[250,320]],
 [[-480,185],[-125,180],[3,183],[214,183],[480,135]],
 [[-480,-165],[-68,-180],[72,-174],[232,-174],[345,-139],[480,-176]],
 [[-257,115],[-257,142],[-125,180]]
]
let scenery=[],ripples=[]
function bridge(y){
 let x=river(y)
 for(let d of [-1,1]){rect(x-40,y+d*10,80,4,brown);rect(x-40,y+d*10,80,2,wood)}
 for(let i=-40;i<40;i+=5){
  let u=x+i
  rect(u,y-10,5,21,bark);rect(u,y-10,4,20,pick([oak,'#d88e48','#e0984d']));rect(u,y-10,1,19,'#efb567')
  rect(u+1,y+ri(10)-6,1,ri(7)+2,'#c17c44')
  for(let h of [-8,8])dot(u+2,y+h,brown)
 }
 for(let d of [-11,11]){
  rect(x-41,y+d-4,83,3,brown);rect(x-40,y+d-4,81,1,oak)
  for(let i=-40;i<=40;i+=20){
   rect(x+i-2,y+d-7,5,10,brown);rect(x+i-1,y+d-6,3,8,wood);rect(x+i-1,y+d-6,3,2,cream)
  }
 }
}
function roadDist(x,y){
 let d=Infinity
 for(let r of roads)for(let j=1;j<r.length;j++){
  const [u,v]=r[j-1],a=r[j][0]-u,b=r[j][1]-v,f=clamp(((x-u)*a+(y-v)*b)/(a*a+b*b),0,1)
  d=Math.min(d,(x-u-f*a)**2+(y-v-f*b)**2)
 }
 return Math.sqrt(d)
}
function sign(x,y){
 rect(x-2,y-15,4,16,brown);rect(x-1,y-13,2,13,wood)
 rect(x-8,y-14,16,8,brown);rect(x-7,y-13,15,6,oak)
 rect(x-5,y-11,10,1,bark);line(x+3,y-13,x+6,y-10,bark);line(x+3,y-8,x+6,y-11,bark)
}
function pile(x,y){
 for(let i=0;i<5;i++){
  let u=x+(i<3?i*6:3+(i-3)*6),v=y-(i<3?0:5)
  rect(u,v-3,9,6,brown);rect(u,v-2,8,4,wood);oval(u,v,3,3,brown);oval(u,v,2,2,oak);dot(u,v,bark)
 }
}
function drawGround(s){
 outerMaps.length=0
 season=s;seed=8925;scenery=[];ripples=[]
 g=ground.getContext('2d');g.setTransform(1,0,0,1,W/2,H/2)
 let grass=[['#9bca56','#a5cf59','#91bf50','#b1d85e','#80b650'],['#88be4e','#95c955','#7fb849','#a2ce51','#71ad43'],['#d9b44b','#e5c155','#c4a546','#ecd164','#ba973f'],['#dcebe7','#e4f1ec','#ccdfdf','#f7fcf3','#bcdbda']][s]
 rect(-480,-320,W,H,grass[0])
 for(let i=0;i<2300;i++){
   let x=ri(W)-480,y=ri(H)-320,c=pick(grass.slice(0,3))
   for(let j=0;j<6;j++)oval(x+ri(21),y+ri(11),ri(14)+4,ri(7)+3,c)
 }
 for(let i=0;i<15800;i++){
   let x=ri(W)-480,y=ri(H)-320
   if(ri(8)===0)tuft(x,y,pick(grass.slice(2)));else rect(x,y,ri(4)+1,ri(2)+1,pick(grass))
 }
 for(let i=0;i<560;i++){
  let x=ri(W)-480,y=ri(H)-320,c=pick(['#fffbe0','#fff7dd','#ffd84a','#ff9563','#ffe04e'])
  for(let j=0;j<ri(5)+1;j++)flower(x+ri(17),y+ri(10),c)
 }
 for(let z=0;z<2;z++){
  for(let r of roads)for(let j=1;j<r.length;j++){
    let [x,y]=r[j-1], [u,v]=r[j],n=Math.ceil(Math.hypot(x-u,y-v)/2)
    for(let k=0;k<n;k++){
      let a=x+(u-x)*k/n,b=y+(v-y)*k/n,R=(r===roads[0]?9:6)+ri(3)-z*2
      oval(a,b,R,R,z?'#f3d083':'#d9b15f')
    }
  }
  oval(-5,10,40-z*3,27-z*2,z?'#f3d083':'#d9b15f')
 }
 for(let i=0;i<7000;i++){
  let x=ri(880)-440,y=ri(560)-280
  if(roadDist(x,y)<8||(x/38)**2+((y-10)/24)**2<1)rect(x,y,ri(4)+1,ri(2)+1,pick(['#e3b96c','#f8db92','#eebf75','#ffdf9b']))
 }
 for(let y=-320;y<320;y++){
   let x=river(y),w=widthAt(y)
   for(let [i,c] of [[8,grass[4]],[5,'#759539'],[4,'#936038'],[2,'#d6944b'],[0,'#f9cd78'],[-1,'#fff4bb'],[-2,'#78dccc'],[-5,'#4ecac8'],[-9,'#3cb8c5'],[-15,'#33aabd']]){
     let m=w+i+(i<-2?ri(4):ri(2))
     rect(x-m,y,2*m+1,1,c)
   }
   for(let j=0;j<3;j++)rect(x+ri(w*2-14)-w+5,y,ri(7)+1,1,pick(['#64d4d0','#47c0c7','#37afbe']))
   if(ri(4)===0)ripples.push([x+ri(w*2-14)-w+5,y,ri(6)])
   if(ri(8)===0){
    let a=x+(ri(2)?1:-1)*(w+ri(8))
    if(ri(3))tuft(a,y);else stone(a,y,ri(3)+3)
   }
   if(ri(17)===0){
    let a=x+(ri(2)?1:-1)*(w-8)
    oval(a,y,4,2,'#266f64');oval(a,y-1,4,2,'#77bc55');rect(a,y-1,3,1,'#44c2c6')
    if(ri(2))flower(a-1,y-3,'#ffbad0')
   }
 }
 bridges.forEach(bridge)
 farm(-246,-39,64,48);farm(254,39,69,48)
 for(let [x,y,n] of [[-175,-72,3],[-100,-69,2],[9,-73,3],[85,-68,2],[191,-47,2],[-64,87,5],[54,112,3],[-205,73,5]])fence(x,y,n)
 pile(-105,-40);pile(211,-21);sign(95,-4);sign(-146,3);sign(193,33)
 for(let a of [-1,1]){
  let x=a*21-5;shadow(x+1,14,5,8)
  rect(x-3,5,7,15,brown);rect(x-2,5,5,14,wood);rect(x-2,5,2,14,oak)
  for(let y of [5,19]){oval(x,y,3,2,brown);oval(x,y-1,2,1,oak);dot(x,y-1,bark)}
 }
 for(let i=0;i<11;i++)stone(-5+10*cos(i*.571),11+6*sin(i*.571),3)
 for(let i of [-1,1]){line(-5+i*6,13,-5-i*6,8,brown,3);line(-5+i*6,13,-5-i*6,8,wood)}
 const add=(x,y,draw)=>scenery.push({x,y,draw})
 const clear=(x,y)=>Math.abs(x-river(y))<widthAt(y)+11||roadDist(x,y)<17||
 houses.some(([a,b])=>Math.abs(a-x)<38&&y>b-57&&y<b+32)||
 (x>-265&&x<-170&&y>-66&&y<57)||(x>240&&x<340&&y>15&&y<130)||
 (x>-170&&x<143&&y>-107&&y<115)||(x>151&&x<263&&y>-87&&y<100)||
 projects.some(([name,a,b])=>Math.abs(x-a)<36&&Math.abs(y-b)<49)
 for(let j=-318;j<344;j+=16)for(let i=-480;i<500;i+=19){
   let x=i+ri(15),y=j+ri(12)
   if(clear(x,y))continue
   if(ri(5)===0){shrub(x,y,7);continue}
   let type=pick([3,3,0,1,0,3,1,1]),size=.8+rnd()*.6
   add(x,y,()=>tree(x,y,size,type))
 }
 for(let [x,y,t,k] of [[-166,-41,0,1.25],[-89,-67,1,1],[-191,68,0,1.15],[-165,78,3,1.2],[-111,94,1,1.3],[-65,118,2,1.25],[73,98,0,1.1],[97,111,3,1.2],[83,79,1,.8],[7,-79,2,1.15],[94,-73,3,1.1],[197,-44,1,1.2],[280,-28,0,1.1],[240,112,2,1.15],[-276,-27,2,1.14],[-55,-125,0,.95]]){
   add(x,y,()=>tree(x,y,k,t))
 }
 for(let [x,y] of [[-166,55],[-170,-20],[-87,-57],[87,-43],[81,-41],[-66,69],[-49,70],[48,106],[197,5],[-220,62],[17,-53],[11,-51]]){
  shrub(x,y,7);stone(x-7,y+2,4);flower(x+6,y-4,'#ffefe8')
 }
 houses.forEach(h=>add(h[0],h[1],()=>house(...h)))
 scenery.sort((a,b)=>a.y-b.y)
 // Cache each prop separately so that villagers can pass behind it.
 for(let p of scenery){
   let c=layer(80,80);g=c.getContext('2d');g.translate(40-p.x,70-p.y);p.draw();p.img=c;delete p.draw
 }
}

const outfits=[
 ['#83402b','#bd5c2d','#f5903c','#b53030','#ff5c45'],
 ['#273447','#354359','#556a7a','#2267a4','#5ab9f5'],
 ['#603127','#92472b','#bf7340','#337e4c','#71c351'],
 ['#904827','#eb922b','#ffd161','#894f99','#d38ade'],
 ['#473334','#624338','#a26136','#cd7225','#ffb633'],
 ['#4a3453','#785278','#b77496','#a03f60','#f77a95'],
 ['#524335','#89735e','#d7af7a','#26756b','#49c5aa'],
 ['#5d3829','#a06234','#ec9b46','#584594','#9883df']
]
function pixels(rows,pal,x,y){
 rows.forEach((row,j)=>[...row].forEach((v,i)=>{if(pal[v])dot(x+i,y+j,pal[v])}))
}
function person(x,y,id,walk=0,dir=1,portrait=false,shirt=id){
 let [a,b,c]=outfits[id%8],[,,,d,e]=outfits[shirt%8],pal={o:'#432c2a',a,b,c,d,e,s:'#ffc88b',f:'#ffe2ab',p:'#f48e68',w:'#fff8dd',k:'#47332d',h:'#fcbd35',t:'#ac5925'}
 g.save();g.translate(round(x),round(y));g.scale(dir,1)
 if(!portrait)shadow(0,-1,8,2)
 rect(-4,-4,4,4-(walk===1),pal.o);rect(1,-4,4,4-(walk===2),pal.o)
 rect(-3,-3,2,2,bark);rect(2,-3,2,2,bark)
 g.translate(0,walk===1?-1:0)
 if([0,3,5,7].includes(id%8)){
  for(let i of [-6,6]){oval(i,-11,3,5,pal.o);oval(i,-11,2,4,b);dot(i,-13,c)}
 }
 pixels(['...ooooooo...','..oacccbbbo..','.oacccbbbbbo.','.ocbbbbbbbbo.','oabbbbbabbbao','oabaaasfaabao','oaaffffffsfao','oafokfffokfao','osfokfffokfso','.ospfffffpso.','..ossssssss o.'.replace(' ',''),'...ooooooo...','..oddewweddo.','.oedeewweedeo','.osdeeeeeedso','.ooddddddddoo','...ooooooo...'],pal,-6,-20)
 if([2,6].includes(id%8))pixels(['.....ooooooo.....','....ohwwhhhho....','...ohhhhhhhhho...','...ottttttttto...','.oohhhhhhhhhhhoo.','ohhhhhhhhhhhhhhho','.ooooooooooooooo.'],pal,-8,-24)
 if(id%8===0||id%8===5)flower(-5,-18,id%8===0?'#ffe682':'#fff9f0')
 if(id%8===4)pixels(['....ooooooo....','..oohhhhhhooo..','.ohhwwwhhhhhho.','.ottttttttttto.','oeeeeeeeeeeeeeo','.ooooooooooooo.'],pal,-7,-22)
 if(id%8===7){rect(-6,-14,13,2,d);rect(3,-14,3,2,e)}
 g.restore()
}
function chicken(x,y,t,d=1){
 g.save();g.translate(round(x),round(y));g.scale(d,1);shadow(0,0,5,1)
 pixels(['......rr..','....rooor.','o...owwwo.','owoowwoko.','owwwwwwwhh','.owwwwwwr.','..oggwwo..','...oooo...','....h.h...'],{o:brown,w:'#fffae0',k:'#1b232b',r:'#ed4130',g:'#eac09a',h:oak},-5,-9+(sin(t*6)>0?1:0))
 g.restore()
}
function fire(x,y,t,n){
 oval(x,y-1,7,4,'#8c3424')
 for(let i=0;i<6;i++){
  let h=5+round(3*sin(t*7+i*4))+i%3,u=x-5+i*2
  oval(u,y-h/2,2,h/2|0,'#ec4922');oval(u,y+1-h/2,1,h/2|0,'#ff9a23')
 }
 oval(x,y,4,2,'#ffdd3d');oval(x+1,y-2,2,3,'#fff796')
 for(let i=0;i<4;i++)rect(x+4*sin(t+i*9),y-(t*10+i*7)%22,1,2,cream)
}
function projectArt(i,x,y,t){
 if(i===0){
  shadow(x,y,17,4)
  for(let j=0;j<3;j++)for(let k=0;k<5;k++){rect(x-12+k*5,y-4-j*4,6,5,navy);rect(x-11+k*5,y-3-j*4,5,3,'#9baba1')}
  oval(x,y-12,12,4,'#c7c8ad');oval(x,y-12,9,3,'#305966')
  for(let d of [-10,10])rect(x+d,y-29,3,19,bark)
  rect(x,y-26,1,16,brown)
  for(let j=0;j<11;j++){rect(x-5-j,y-37+j,12+j*2,2,brown);rect(x-4-j,y-37+j,10+j*2,1,roofs[1][j%3+2])}
 }else if(i===1||i===4){
  shadow(x,y,22,4)
  for(let d of [-16,14])rect(x+d,y-25,3,25,bark)
  for(let j=0;j<7;j++)rect(x-21+j*6,y-29,6,14+(j%2),j%2?cream:i===1?'#dd5332':'#529272')
  rect(x-19,y-7,38,8,bark);rect(x-19,y-7,38,2,oak)
  for(let k=0;k<10;k++)oval(x-16+k*3.5,y-9,2,2,['#db5127','#87ae30','#efa821'][k%3])
 }else if(i===5){
  for(let k=0;k<3;k++){rect(x-20+k*4,y-k*5-4,40-k*8,5,navy);rect(x-19+k*4,y-k*5-4,38-k*8,4,'#b7aa96')}
  rect(x-8,y-45,16,32,'#766864');rect(x-6,y-45,10,32,'#d6c6a1')
  oval(x,y-47,8,8,bark);oval(x,y-47,6,6,oak);oval(x-1,y-48,4,4,cream)
 }else house(x,y,i%3)
}
const icons={
 crown:['o....o....o','ho..oho..oh','hhoohwhoohh','ohhhhhh hhho'.replace(' ',''),'ohhrhhhh rho'.replace(' ',''),'ohhhhhhhhho','.ottttttto.','.ohhhhhhh o.'.replace(' ',''),'.ooooooooo.'],
 flag:['.oo.........','.ooooooooo..','.ohrrrrrrroo','.ohrrwwrrro.','.ohrwwwwro..','.ohrrwwrrro.','.ohrrrrrrroo','.ooooooooo..','.oh.........','.oh.........','.oh.........','ooo.........'],
 moon:['....ooo.....','..ohhho..h..','.ohhho..hhh.','.ohwho...h..','ohwhho......','ohhhho......','ohhhhho....o','.ohhhhhoooho','.ohhhhhhhho.','..oohhhhho..','....ooooo...'],
 bolt:['......ooooo.','.....ohhho..','....ohwho...','...ohwho....','..ohhhhoooo.','.ohhhhhhhho.','ooooohhhho..','....ohhho...','...ohhho....','..ohho......','.oho........','.oo.........'],
 rain:['....oooo....','...owwwwo...','..owwwwwwo..','.owwwwwwwwo.','owwwwwwwwwwo','obbbbbbbbbbo','.oooooooooo.','..b..b...b..','.b..b...b...','...b..b...b.','..b..b...b..'],
 heart:['.oo...oo.','orro.orr o'.replace(' ',''),'rwrr rrrrr'.replace(' ',''),'rrrrrrrrr','.rrrrrrr.','..rrrrr..','...rrr...','....r....'],
 sun:['.....h.....','.h...h...h.','...ttttt...','..thhhhht..','..thwwhht..','h.thwhhht.h','..thhhhht..','..thhhhht..','...ttttt...','.h...h...h.','.....h.....'],
 wheat:['.........oo.','........ohho','.....o.ohhho','....ohoohho.','....ohhtoo.o','.o..ohtohhho','oho.otohhho.','ohhootoooo..','ohhtoohhho..','.ottohhho...','..otoooo....','.oto........','oto.........'],
 log:['......oooo..','....ootttto.','..oohhhhhtto','.ottttttttto','.ooooootttto','othhhhtottto','ohottohottto','ohoththotto.','ohttthhot o..'.replace(' ',''),'.ohhhhto....','..ooooo.....'],
 book:['.ooooo.ooooo.','owwwwwowwwwwo','owwwwwowwwwwo','owttwwowtttwo','owwwwwowwwwwo','owtttwowttwwo','owwwwwowwwwwo','owwwwwowwwwwo','ohhhhhh hhhhho'.replace(' ',''),'ooooootoooooo','.....ooo.....'],
 sprout:['........oooo','..ooo..oggg o'.replace(' ',''),'.ogggookllgo.','oglllgooogo.','oggglgoo....','.ooooo o.....'.replace(' ',''),'......o.....','....oot oo...'.replace(' ',''),'..oottthtoo.','.otthhttttto','oooooooooooo'],
 fish:['....ooooo...','...obbwwbo.o','..obbbwbboo b'.replace(' ',''),'.obobbbbbbb o'.replace(' ',''),'..owwwwbboo b'.replace(' ',''),'...oooooo..o'],
 star:['.....h.....','....hhh....','....hwh....','hhhhhwhhhhh','.hhwwwwwhh.','..hhhhhhh..','..hhhhh h h..'.replaceAll(' ',''),'..hh...hh..','.h.......h.']
}
function iconArt(name,x,y){
 let rows=icons[name]||icons.star
 pixels(rows,{o:'#56372c',t:'#b4642e',h:'#ffbe32',r:'#ee4741',w:'#fff4c4',g:'#71ac45',k:'#345a39',l:'#b5db53',b:'#54b3c4'},x-(rows[0].length>>1),y-(rows.length>>1))
}
function icon(name,size=24,shirt=name){
 let c=layer(32,32),old=g;g=c.getContext('2d')
 if(typeof name==='number')person(16,28,name,0,1,true,shirt)
 else if(name==='village'){g.scale(.5,.5);seed=78;tree(14,54,1,3);house(37,54,0)}
 else if(name==='people'){g.scale(.83,.83);person(11,31,1,0,1,true);person(26,31,0,0,1,true)}
 else if(name==='link'){g.scale(2,2);iconArt('heart',8,8)}
 else {g.scale(2,2);iconArt(name,8,8)}
 g=old;return '<img aria-hidden="true" width="'+size+'" height="'+size+'" src="'+c.toDataURL()+'">'
}
