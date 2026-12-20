const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
  let before
  for(const file of [process.argv[5],'docs/index.html'].filter(Boolean)){
   const p=await b.newPage()
   await p.addInitScript(()=>{Date.now=()=>1800000000000;Math.random=()=>.42;crypto.randomUUID=()=>'a'.repeat(32)})
   await p.goto(require('url').pathToFileURL(require('path').resolve(file)).href)
   await p.evaluate(()=>{window.requestAnimationFrame=()=>0})
   await p.waitForTimeout(120)
   await p.fill('#worldSeed',process.argv[3]||'25578125')
   await p.selectOption('#era15',process.argv[4]||'14');await p.click('[data-ritual=quick]')
   const {data,ms,days}=await p.evaluate(duration=>{
    S.rate=0;summaryMode=true
    const t=performance.now()
    for(let i=0;i<1440*duration;i++)tick()
    let ms=performance.now()-t
    checkWorld(S)
    for(const {id} of S.continent.states){
     const w=S.continent
     if(JSON.stringify(landsOf(id))!==JSON.stringify(w.cities.filter(c=>c.owner===id)))throw Error('City index drift')
     if(JSON.stringify(relationsFor(id))!==JSON.stringify(w.edges.filter(e=>e.a===id||e.b===id)))throw Error('Diplomacy index drift')
    }
    return {ms,days:day(),data:JSON.stringify(S)}
   },Number(process.argv[2]||90))
   console.log(file,days,ms,data.length)
   if(before){
    let i=0
    while(i<data.length&&before[i]===data[i])i++
    if(before!==data)console.log(before.slice(Math.max(0,i-40),i+80),data.slice(Math.max(0,i-40),i+80))
    assert.ok(before===data)
   }
   before=data
   await p.close()
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,160));process.exitCode=1})
