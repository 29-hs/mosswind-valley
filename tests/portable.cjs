const {chromium}=require('playwright-core')
const {gunzipSync}=require('node:zlib')
const assert=require('node:assert/strict')
const url=require('node:url').pathToFileURL(require('node:path').resolve('docs/index.html')).href
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await b.newPage()
  await p.goto(url)
  await p.selectOption('#era15','19')
  await p.click('[data-ritual=quick]')
  const expected=await p.evaluate(()=>{
   S.rate=0;summaryMode=true
   for(let i=0;i<1440*50;i++)tick()
   summaryMode=false
   S.title='山谷的回忆'
   open17(7)
   return [S.title,S.time,S.continent.rand,S.people[0].uid]
  })
  const download=p.waitForEvent('download')
  await p.click('[data-hub="store/zip"]')
  const result=await download
  assert.match(result.suggestedFilename(),/\.json\.gz$/)
  const buffer=require('node:fs').readFileSync(await result.path())
  const json=gunzipSync(buffer)
  assert.ok(buffer.length<json.length)
  const q=await b.newPage()
  q.setDefaultTimeout(10000)
  await q.goto(url)
  async function load(bytes){
   const pick=q.waitForEvent('filechooser')
   await q.click('[data-ritual=import]')
   await (await pick).setFiles({name:'世界.json.gz',mimeType:'application/gzip',buffer:bytes})
  }
  await load(buffer.subarray(0,100))
  await q.waitForFunction(()=>$('toneDesc')?.textContent.includes('无法读取'))
  assert.equal(await q.evaluate(()=>genesis),true)
  await load(buffer)
  await q.waitForFunction(()=>!genesis)
  assert.deepEqual(await q.evaluate(()=>[S.title,S.time,S.continent.rand,S.people[0].uid]),expected)
  console.log('Portable file round trip and truncated backup rejection passed',json.length,'->',buffer.length)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
