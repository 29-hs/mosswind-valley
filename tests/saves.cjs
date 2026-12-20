const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const url=require('node:url').pathToFileURL(require('node:path').resolve('docs/index.html')).href
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await b.newPage()
  p.setDefaultTimeout(10000)
  p.on('dialog',d=>d.accept())
  await p.goto(url)
  await p.click('[data-ritual=quick]')
  await p.evaluate(()=>{
   S.rate=0;S.title='一号';save()
   localStorage.setItem(storageKey(2),'broken')
   localStorage.setItem(storageKey(3),localStorage.getItem(storageKey(1)))
   Storage.prototype.setItem=()=>{throw new DOMException('Quota','QuotaExceededError')}
   S.title='扩展存储';save()
  })
  await p.waitForFunction(()=>!writes12&&saved&&vaultMode12)
  await p.reload()
  await p.waitForFunction(()=>typeof S!=='undefined'&&S?.title==='扩展存储')
  assert.deepEqual(await p.evaluate(()=>[slot,freeSlot18(),slotLabel(2),JSON.parse(readSlot(3)).title]),[1,4,'无法读取','一号'])
  await p.evaluate(async()=>{
   open17(7)
   let copy
   window.fetch=async(url,options)=>{
    if(options.method==='POST'){copy=options.body;return new Response(null,{status:201})}
    return new Response(copy,{headers:{'X-Turns':'[0,[]]'}})
   }
   await storeAction17('cloud')
   await storeAction17('fetch')
   if(cloudCopy17?.title!=='扩展存储')throw Error($('note17').textContent)
  })
  const download=p.waitForEvent('download')
  await p.click('[data-hub="store/download"]')
  assert.equal(JSON.parse(require('node:fs').readFileSync(await (await download).path(),'utf8')).title,'扩展存储')
  await p.fill('#pass17','changed')
  assert.ok(await p.evaluate(()=>!cloudCopy17&&$('restore17').hidden))
  const loaded=p.waitForEvent('load')
  await p.evaluate(()=>{
   open17(7)
   cloudCopy17=JSON.parse(JSON.stringify(S));cloudCopy17.title='四号'
   void storeAction17('solo')
  })
  await loaded
  await p.waitForFunction(()=>typeof S!=='undefined'&&S?.title==='四号')
  assert.deepEqual(await p.evaluate(()=>[slot,JSON.parse(readSlot(1)).title,readSlot(2)]),[4,'扩展存储','broken'])
  await p.evaluate(()=>switchSlot(9))
  await p.fill('#worldTitle','九号')
  await p.click('[data-ritual=next]')
  await p.click('[data-ritual=dry]')
  await p.waitForFunction(()=>!writes12&&slot===9)
  await p.reload()
  await p.waitForFunction(()=>typeof S!=='undefined'&&S?.title==='九号')
  assert.equal(await p.evaluate(()=>slot),9)
  const q=await b.newPage()
  await q.goto(url)
  await q.waitForSelector('[data-ritual=quick]')
  await q.evaluate(()=>localStorage.setItem(storageKey(1),'bad json'))
  await q.reload()
  await q.click('[data-ritual=quick]')
  assert.deepEqual(await q.evaluate(()=>[slot,readSlot(1)]),[2,'bad json'])
  const broken=await b.newPage()
  await broken.goto(url)
  await broken.click('[data-ritual=quick]')
  const preserved=await broken.evaluate(()=>{
   S.rate=0;save()
   const current=S,copy=JSON.parse(JSON.stringify(S))
   copy.people[0].mem=[null]
   const raw=JSON.stringify(copy)
   localStorage.setItem(storageKey(2),packWorld(raw))
   localStorage.setItem(storageKey(3),'')
   localStorage.setItem(storageKey(4),'{"time":125,"people":[]}')
   switchSlot(2);switchSlot(3);switchSlot(4)
   return [S===current,slot,freeSlot18(),readSlot(2)===raw,...[2,3,4].map(slotLabel)]
  })
  assert.deepEqual(preserved,[true,1,5,true,'无法读取','无法读取','无法读取'])
  await broken.addInitScript(()=>localStorage.setItem('mosswind-v1-active','4'))
  await broken.reload()
  await broken.click('[data-ritual=quick]')
  assert.deepEqual(await broken.evaluate(()=>[slot,readSlot(4)]),[5,'{"time":125,"people":[]}'])
  await broken.close()
  console.log('Incomplete records, empty data and interrupted slot changes preserved')
  const expected=await q.evaluate(async()=>{
   S.rate=0;summaryMode=true
   for(let i=0;i<1440*100;i++)tick()
   summaryMode=false
   for(let i=0;i<6;i++){S.title='大世界'+i;save()}
   while(writes12)await new Promise(r=>setTimeout(r,10))
   if(!vaultMode12||!saved)throw Error('Large save did not commit')
   const data=await new Promise((ok,no)=>{
    const req=database18.transaction('worlds').objectStore('worlds').get(132)
    req.onsuccess=()=>ok(req.result.raw);req.onerror=()=>no(req.error)
   })
   if(data!==JSON.stringify(S))throw Error('Database write out of order')
   return [S.title,S.time,S.continent.rand]
  })
  await q.reload()
  await q.waitForFunction(()=>typeof S!=='undefined'&&S?.created)
  assert.deepEqual(await q.evaluate(()=>[S.title,S.time,S.continent.rand]),expected)
  console.log('Large save commit, write ordering and reload passed')
  console.log('Quota fallback, damaged save protection, cloud import and slot 9 reload passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
