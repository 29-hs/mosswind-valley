const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const url=process.argv[2]||require('node:url').pathToFileURL(require('node:path').resolve('docs/index.html')).href
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await b.newPage()
  p.setDefaultTimeout(10000)
  await p.goto(url)
  await p.click('[data-ritual=quick]')
  await p.evaluate(()=>{
   S.rate=0;open17(0)
   window.sends=0
   window.fetch=async (url,opts)=>{
    if(url.endsWith('tags'))return Response.json({models:[{name:'qwen2.5:0.5b'}]})
    const id=++sends
    if(id<=2)await new Promise(resolve=>opts.signal.addEventListener('abort',resolve,{once:true}))
    return Response.json({response:'今天的任务编号'+id+' farm'})
   }
  })
  await p.click('[data-hub=ask]')
  await p.click('[data-hub=ask]')
  assert.equal(await p.evaluate(()=>sends),1)
  await p.click('#stop18')
  await p.click('[data-hub=ask]')
  await p.waitForFunction(()=>sends===2)
  await p.selectOption('#talkWho17','1')
  assert.equal(await p.evaluate(()=>S.people[0].moments18.length),0)
  const state=await p.evaluate(async()=>{
   for(let i=0;i<9;i++)await ask17(true)
   let m=S.people[1].moments18
   auto17=S
   for(let i=0;i<3;i++){
    nextThought17=0;think17()
    while(thinking17)await new Promise(r=>setTimeout(r,5))
   }
   save()
   return [m.length,S.turn18,S.people.slice(0,3).every(p=>p.idea17==='farm'),sends]
  })
  assert.deepEqual(state,[5,3,true,14])
  await p.reload()
  await p.waitForFunction(()=>S?.turn18===3)
  assert.equal(await p.evaluate(()=>S.people[1].moments18.length),5)
  console.log('Request cancellation, deduplication, rotation and bounded recall passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
