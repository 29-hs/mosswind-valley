// Small synchronous LZW blocks for localStorage. Exports remain ordinary UTF-8 JSON.
// Dictionary values stay below the UTF-16 surrogate range; resets are implicit.
const packedPrefix='MW6:',packLimit=55000
function packWorld(raw){
 const bytes=new TextEncoder().encode(raw)
 if(bytes.length<120000)return raw
 let table=new Map(),next=256,code=bytes[0],chunks=[],part=[]
 function push(x){
  part.push(x)
  if(part.length===8192){chunks.push(String.fromCharCode(...part));part=[]}
 }
 for(let i=1;i<bytes.length;i++){
  let b=bytes[i],key=code*256+b,v=table.get(key)
  if(v!=null){code=v;continue}
  push(code);code=b
  if(next<packLimit)table.set(key,next++)
  else{next=256;table.clear()}
 }
 push(code)
 return packedPrefix+bytes.length+':'+chunks.join('')+String.fromCharCode(...part)
}
function unpackWorld(str){
 if(!str?.startsWith(packedPrefix))return str
 let begin=str.indexOf(':',packedPrefix.length),length=+str.slice(packedPrefix.length,begin)
 if(!Number.isSafeInteger(length)||length<1||length>64000000)throw Error('无效的存档长度')
 let data=new Uint8Array(length),prefix=new Uint16Array(packLimit),tail=new Uint8Array(packLimit)
 let prev=-1,first=0,next=256,out=0
 for(let i=begin+1;i<str.length;i++){
  let code=str.charCodeAt(i),v=code
  if(v>next||v>=packLimit||prev<0&&v>=256)throw Error('无法展开存档')
  let start=out
  if(v===next){data[out++]=first;v=prev}
  while(v>=256){
   data[out++]=tail[v];v=prefix[v]
  }
  first=v;data[out++]=first
  if(out>length)throw Error('存档损坏')
  for(let j=out-1;start<j;j--,start++){
   let b=data[j];data[j]=data[start];data[start]=b
  }
  if(prev!==-1){prefix[next]=prev;tail[next++]=first}
  prev=code
  if(next===packLimit){next=256;prev=-1}
 }
 if(out!==length)throw Error('存档不完整')
 return new TextDecoder('utf-8',{fatal:true}).decode(data)
}

// When earlier versions or several large worlds use up Web Storage, keep each
// old key untouched and put v13 saves in a separate transactional local database.
const slots18=Array.from({length:9},(_,i)=>i+1)
function freeSlot18(){
 return slots18.find(i=>{try{return !readSlot(i)}catch{return false}})
}
const vaultFlag12='mosswind-v12-large',vaultRows12=new Map(),vaultLegacy13=new Map()
let vaultDB12,vaultMode12=false,vaultActive12=0,vaultBlocked12=false,writes12=0
function vaultOpen12(){
 return vaultDB12??=new Promise((ok,no)=>{
  let req=indexedDB.open('mosswind-saves-12',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('worlds',{keyPath:'id'})
  req.onsuccess=()=>ok(req.result)
  req.onblocked=req.onerror=()=>no(new Error('无法打开本地存档'))
 })
}
function vaultBoot12(start){
 let expected=false
 try{
  expected=localStorage.getItem(vaultFlag12)==='1'
  if(!expected)localStorage.setItem(vaultFlag12,'0')
 }catch{expected=true}
 // The browser may have refused the localStorage flag after a successful database write.
 vaultOpen12().then(db=>new Promise((ok,no)=>{
  let tx=db.transaction('worlds'),req=tx.objectStore('worlds').getAll(IDBKeyRange.upperBound(130+slots18.length))
  tx.oncomplete=()=>ok(req.result)
  tx.onabort=()=>no(tx.error)
 })).then(rows=>{
  if(!expected&&!rows.some(row=>row.id===130))return
  vaultMode12=true
  // IDs 0–3 belong to 12.0. Preserve them as read-only fallbacks.
  for(let t of rows)if(t.id===0)vaultActive12=t.active;else if(t.id<=3)vaultLegacy13.set(t.id,t.raw)
  for(let t of rows)if(t.id===130)vaultActive12=t.active;else if(t.id>130&&t.id<=130+slots18.length)vaultRows12.set(t.id-130,t.raw)
 },()=>{vaultBlocked12=expected}).then(()=>{
  start()
  if(vaultBlocked12)toast('无法打开扩展存储，自动保存已暂停。请先导出当前存档。')
 })
}
function failSave12(){
 if(saved)toast('浏览器无法保存，请在设置里导出存档')
 saved=false
}
function writeVault12(db,id,raw){
 let tx=db.transaction('worlds','readwrite')
 tx.oncomplete=()=>{writes12--;saved=true}
 tx.onabort=()=>{writes12--;failSave12()}
 tx.objectStore('worlds').put({id:id+130,raw})
 tx.objectStore('worlds').put({id:130,active:id})
}
function writeGame12(id,raw){
 if(vaultBlocked12){saved=false;return}
 try{localStorage.setItem(key+'-active',id)}catch{}
 if(!vaultMode12){
  try{localStorage.setItem(storageKey(id),packWorld(raw));saved=true;return}catch{}
 }
 vaultMode12=true
 try{localStorage.setItem(vaultFlag12,'1')}catch{}
 vaultActive12=id;vaultRows12.set(id,raw);writes12++
 vaultOpen12().then(db=>writeVault12(db,id,raw)).catch(()=>{writes12--;failSave12()})
}

