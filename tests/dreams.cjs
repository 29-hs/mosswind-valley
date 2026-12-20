const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const url=require('node:url').pathToFileURL(require('node:path').resolve('docs/index.html')).href
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await b.newPage({viewport:{width:390,height:830}})
  p.setDefaultTimeout(9000)
  await p.goto(url)
  await p.click('[data-ritual=quick]')
  await p.evaluate(()=>{S.rate=0;openPanel('powers')})
  await p.click('[data-miracle=dream]')
  await p.fill('#whisper','沿着河床找星星')
  await p.click('#cast')
  await p.evaluate(()=>openPanel('notes'))
  await p.click('[data-filter=dreams]')
  assert.match(await p.textContent('#content'),/梦还在路上/)
  await p.evaluate(()=>{
   const start=S.time
   if(S.divine.mana!==6)throw Error('Unexpected mana')
   summaryMode=true
   while(S.divine.queue.length&&S.time-start<90)tick()
   const [a,b]=S.people
   if(!a.vision.shared)divineTalk(a,b)
   for(const p of S.people)if(p.vision)divineResult(p,p.vision.task)
   for(let i=0;i<1440*9;i++)tick()
   summaryMode=false
   checkWorld(S);save()
  })
  await p.reload()
  await p.waitForFunction(()=>typeof S!=='undefined'&&S?.divine?.oracles===1)
  await p.evaluate(()=>openPanel('notes'))
  await p.click('[data-filter=dreams]')
  const content=await p.textContent('#content')
  for(const word of ['沿着河床找星星','入梦','转述','传说'])assert.ok(content.includes(word),word)
  assert.equal(await p.locator('.dream18').first().locator('b').textContent(),'入梦')
  await p.click('.dream18 [data-id]')
  assert.equal(await p.evaluate(()=>view),'profile')
  console.log('Dream cost, delayed arrival, retelling, legend, mobile timeline, profile and reload passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
