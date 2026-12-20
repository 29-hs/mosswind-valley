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
  const info=await p.evaluate(()=>{
   S.rate=0
   const w=S.continent,before=sample11(w),person=S.people[3]
   const city=w.cities.find(c=>ppl(c)>10)
   city.ruin=0
   const pin={city:city.id,id:4,log:[],mood:60,...register18(city,4)}
   w.plus.pins.push(pin)
   addPlan18(person,'fish',false)
   decidePlan18(person,'fish')
   S.time+=20;finishPlan18(person,'fish','钓到了 4 条鱼')
   S.time+=20;city.ruin=5;watchResident18(pin)
   recap11(w,before,'推演回顾')
   checkWorld(S)
   worldTab='history';openPanel('world')
   return [person.uid,names[3],city.id]
  })
  assert.match(await p.innerText('#content'),/钓到了 4 条鱼/)
  assert.match(await p.innerText('#content'),/临时营地避难/)
  await p.click('[data-hub="conversation/'+info[0]+'"]')
  assert.equal(await p.inputValue('#talkWho17'),'3')
  await p.keyboard.press('Escape')
  await p.click('[data-hub="visit/'+info[2]+'/4"]')
  assert.equal(await p.inputValue('#person17'),'5')
  await p.keyboard.press('Escape')
  await p.evaluate(()=>{
   succeed(S.people[3]);S.continent.plus.pins=[];save();updateUI()
  })
  await p.waitForFunction(()=>saved&&!writes12)
  await p.reload()
  await p.waitForFunction(()=>typeof S!=='undefined'&&S?.created)
  const history=await p.evaluate(()=>brief11(S.continent))
  assert.ok(history.includes(info[1])&&history.includes('钓到了 4 条鱼')&&!history.includes('conversation/')&&!history.includes('visit/'))
  console.log('Personal recap jumps, historical names and disconnected references passed')
  console.log('14-day offline cap, skip summary, archive navigation, retention and reload passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
