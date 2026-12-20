const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const url=require('node:url').pathToFileURL(require('node:path').resolve('docs/index.html')).href
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
  for(const large of [false,true]){
   const context=await browser.newContext()
   const first=await context.newPage(),second=await context.newPage()
   const settled=p=>p.waitForFunction(()=>typeof S!=='undefined'&&S?.created&&!writes12)
   await first.goto(url)
   await first.click('[data-ritual=quick]')
   await first.evaluate(big=>{
    saveTime=Infinity;S.rate=0;S.title='旧页'
    if(big)vaultMode12=true
    save()
   },large)
   await settled(first)
   await second.goto(url)
   await settled(second)
   assert.equal(await second.evaluate(()=>S.title),'旧页')
   await second.evaluate(()=>{S.title='新进度';save()})
   await settled(second)
   await first.evaluate(()=>{S.title='旧进度';save()})
   await settled(first)
   const name=await first.evaluate(async big=>{
    if(!big)return JSON.parse(unpackWorld(localStorage.getItem(storageKey(1)))).title
    return new Promise((ok,no)=>{
     const req=database18.transaction('worlds').objectStore('worlds').get(131)
     req.onsuccess=()=>ok(JSON.parse(req.result.raw).title);req.onerror=()=>no(req.error)
    })
   },large)
   assert.equal(name,'新进度')
   assert.equal(await first.evaluate(()=>saved),false)
   const download=first.waitForEvent('download')
   await first.click('#conflict18')
   const copy=JSON.parse(require('node:fs').readFileSync(await (await download).path(),'utf8'))
   assert.equal(copy.title,'旧进度')
   await first.reload()
   await settled(first)
   assert.equal(await first.evaluate(()=>S.title),'新进度')
   await second.close()
   await first.evaluate(()=>{S.title='刷新前最后一次修改'})
   await first.reload()
   await settled(first)
   assert.equal(await first.evaluate(()=>S.title),'刷新前最后一次修改')
   await context.close()
   console.log(large?'IndexedDB':'localStorage','stale tab write blocked')
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
