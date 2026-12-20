const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const url=require('node:url').pathToFileURL(require('node:path').resolve('docs/index.html')).href
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await b.newPage()
  p.setDefaultTimeout(11000)
  await p.goto(url)
  await p.click('[data-ritual=quick]')
  const duration=await p.evaluate(()=>{
   S.rate=1;S.away=true
   const time=S.time
   S.last=Date.now()-86400000
   catchUp()
   S.rate=0
   return S.time-time
  })
  assert.equal(duration,14*1440)
  await p.evaluate(()=>startSkip(2))
  await p.waitForFunction(()=>!skipRun)
  await p.click('[data-edition="1"]')
  assert.match(await p.textContent('#content'),/谷中已过 14 天/)
  await p.click('[data-edition="0"]')
  assert.match(await p.textContent('#content'),/推演 2 天/)
  await p.evaluate(()=>{
   const w=S.continent
   for(let i=0;i<9;i++){
    const before=sample11(w)
    S.time+=60
    worldLine('奇观','第'+i+'座水渠',0)
    record('第'+i+'次传说','传说')
    w.journey='归档'+i
    recap11(w,before,'推演回顾')
   }
   checkWorld(S);save()
  })
  await p.waitForFunction(()=>saved&&!writes12)
  await p.reload()
  await p.waitForFunction(()=>typeof S!=='undefined'&&S?.continent?.annals?.previous18)
  assert.deepEqual(await p.evaluate(()=>{
   const a=S.continent.annals
   return [a.previous18.length,a.previous18.at(-1).summary18,a.brief.moments18.some(e=>e.msg==='第8次传说')]
  }),[7,'归档1',true])
  console.log('14-day offline cap, skip summary, archive navigation, retention and reload passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
