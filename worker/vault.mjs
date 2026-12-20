// Cloud snapshots are opaque. Only a coarse table for opt-in autonomous turns is visible.
const hour=3600000
export function govern(v,now){
 if(!v.board)return
 const until=Math.min(168,Math.floor((now-v.created)/hour))
 while(v.turn<until){
  v.turn++
  for(const row of v.board){
   const [towns,k,branch]=row
   if(!towns)continue
   v.rand=(Math.imul(v.rand,1664525)+1013904223)>>>0
   const shock=v.rand%13===0, poor=row[3]<60
   row[3]=Math.max(0,Math.min(1000,row[3]+towns*2+(branch===1?25:0)-(shock?95:12)))
   row[4]+=shock?-60:Math.floor((towns*3+k*2+(branch===3?36:0))*(poor?.5:1))
   row[5]+=poor?0:branch===2?3:1
   if(shock)row[6]++
  }
 }
}
export function job(rows,now,rand){
 if(rows&&(!Array.isArray(rows)||rows.length!==64||!rows.every(r=>Array.isArray(r)&&r.length===3&&r.every((n,i)=>Number.isInteger(n)&&n>=0&&n<=[640,19,4][i]))))throw Error('bad board')
 return {created:now,rand,turn:0,board:rows?.map(r=>[...r,200,0,0,0])||null}
}
export async function vaultFetch(store,request){
 const now=Date.now(),v=await store.get('meta')
 if(v&&now>=v.created+30*24*hour||request.method==='DELETE'){
  await store.deleteAll();await store.deleteAlarm()
  return new Response(null,{status:request.method==='DELETE'?204:410})
 }
 if(request.method==='POST'){
  if(v)return new Response(null,{status:409})
  let info
  try{info=job(JSON.parse(request.headers.get('X-Turns')||'null'),now,crypto.getRandomValues(new Uint32Array(1))[0])}catch{return new Response(null,{status:400})}
  const size=Number(request.headers.get('Content-Length'))
  if(!size||size>4*1024*1024)return new Response(null,{status:413})
  const buf=await request.arrayBuffer()
  if(buf.byteLength<32||buf.byteLength!==size)return new Response(null,{status:400})
  info.parts=0
  const batch={}
  for(let i=0;i<size;i+=100000)batch['p'+info.parts++]=buf.slice(i,i+100000)
  batch.meta=info
  await store.put(batch)
  await schedule(store,info)
  return new Response(null,{status:201})
 }
 if(!v)return new Response(null,{status:404})
 govern(v,now)
 const keys=Array.from({length:v.parts},(_,i)=>'p'+i)
 const chunks=await store.get(keys)
 return new Response(new Blob(keys.map(k=>chunks.get(k))),{headers:{'X-Turns':JSON.stringify([v.turn,v.board]),'Content-Type':'application/octet-stream'}})
}
async function schedule(store,v){
 await store.setAlarm(v.created+hour*(v.board&&v.turn<168?v.turn+1:720))
}
export async function vaultAlarm(store){
 const v=await store.get('meta')
 if(!v||Date.now()>=v.created+720*hour)return store.deleteAll()
 govern(v,Date.now());await store.put('meta',v);await schedule(store,v)
}
