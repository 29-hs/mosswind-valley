const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const url=process.argv[2]||require('node:url').pathToFileURL(require('node:path').resolve('docs/index.html')).href
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 const errors=[]
 async function blank(width){
  const p=await b.newPage({viewport:{width,height:830}})
  p.on('pageerror',e=>errors.push(e.stack))
  p.on('dialog',d=>d.accept())
  p.setDefaultTimeout(9000)
  await p.goto(url)
  return p
 }
 try{
  const p=await blank(1350)
  await p.selectOption('#era15','19')
  await p.click('[data-ritual=quick]')
  await p.evaluate(()=>{S.rate=0;openGov13(0);nation(0).gold=60000;nation(0).reserve=4000})
  await p.click('[data-m13=take]')
  await p.click('#cabinet13 [data-hub]')
  const click=a=>p.click('[data-hub="'+a+'"]')
  const prediction=await p.evaluate(()=>{
   const n=structuredClone(nation(0)),d=n.dev
   d.stores.fill(0);d.mills.fill(0);d.mills[1]=2
   const before=JSON.stringify(d),first=forecast18(n,[])
   if(before!==JSON.stringify(d))throw Error('Production preview mutated the economy')
   d.mills[0]=1;d.mills[1]=5
   const after=forecast18(n,[])
   market17(n,[])
   return [first[1].run,first[1].missing,after[1].run,after[1].missing,after[1].output,d.stores[1],after.reduce((s,r)=>s+r.net,0)===d.revenue]
  })
  assert.deepEqual(prediction,[0,[[0,4]],4,[[0,2]],20,19,true])
  const gold=await p.evaluate(()=>{
   const n=nation(0)
   n.dev.mills[1]=1
   for(const id of [1,2]){
    const edge=ensureEdge(0,id)
    edge.border=true;edge.embargo=0;edge.war=null
    nation(id).dev.stores[0]=9;nation(id).dev.prices[0]=10-id
   }
   open17(1,true)
   return n.gold
  })
  await click('source/0/2')
  assert.equal(await p.inputValue('#peer17'),'2')
  assert.equal(await p.evaluate(()=>nation(0).gold),gold)
  await p.evaluate(()=>{nation(2).dev.prices[0]++})
  await click('trade/0')
  assert.equal(await p.evaluate(()=>nation(0).gold),gold)
  assert.match(await p.textContent('#note17'),/报价已变化/)
  assert.match(await p.textContent('[data-hub="trade/0"]'),/27/)
  await click('trade/0')
  assert.deepEqual(await p.evaluate(()=>[nation(0).gold,nation(0).dev.stores[0],nation(2).dev.stores[0]]),[gold-27,3,6])
  await click('act/0/0')
  await click('rail')
  await click('page/2')
  await click('act/4/1')
  await click('act/5/2')
  await click('page/3')
  await click('act/1/6')
  await click('act/2/2')
  await click('page/6')
  await p.fill('#science17','150')
  await click('apply')
  await click('close')
  let results=await p.evaluate(()=>{
   let n=nation(0),w=S.continent,d=n.dev
   summaryMode=true
   for(let i=0;i<8640;i++)tick()
   summaryMode=false
   checkWorld(S)
   const star=seedPlanet16(n,true)
   star.tribes[0].tech=19
   const target=w.nine.stars.indexOf(star)
   const ok=act17(n,[6,target,1])[0]&&act17(n,[7,target])[0]
   checkWorld(S);save()
   return [d.mills[0],w.plus.rails.length,d.rights,d.units[6],d.formation,w.plus.mod.science,d.poll,ok,w.nine.stars.at(-1).parent===target]
  })
  assert.deepEqual(results,[1,1,2,1,2,150,0,true,true])
  await p.reload()
  await p.waitForFunction(()=>S?.continent?.plus?.mod.science===150)
  await p.evaluate(()=>checkWorld(S))
  console.log('Economy, rail, vote, forces, mods, star treaty, nested world, reload passed')
  const q=await blank(390)
  await q.check('#era15Tribe')
  await q.click('[data-ritual=quick]')
  await q.evaluate(()=>{S.rate=0})
  assert.equal(await q.evaluate(()=>territoryCount()),0)
  assert.ok(await q.evaluate(()=>{
   const w=S.continent
   if(!founding18(nation(0)).includes('农业时代'))return false
   w.nextSeason=seasonNumber()
   recordEra()
   return w.chapters[0].states===0&&cities18(w.cities)===0&&sample11(w).data.every(v=>!v[0])&&rankings(w).includes('0 座城')
  }))
  await q.click('#eraTools [data-hub]')
  await q.click('[data-hub=pin]')
  await q.click('[data-hub=rule]')
  assert.match(await q.textContent('#answer17'),/规则/)
  await q.click('[data-hub=close]')
  assert.ok(await q.evaluate(()=>{
   summaryMode=true
   for(let i=0;i<1440*17;i++)tick()
   checkWorld(S)
   const w=S.continent,f=sample11(w),first=w.annals.frames[0],id=w.states.findIndex(n=>n.dev.born&&n.capital>=0)
   return id>=0&&story11(id,first,f).includes('立国')&&f.data.reduce((sum,v)=>sum+v[0],0)===cities18(w.cities)&&w.plus.pins[0].log.length>1
  }))
  assert.deepEqual(errors,[])
  console.log('Mobile, tribes, resident actions and world validation passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
