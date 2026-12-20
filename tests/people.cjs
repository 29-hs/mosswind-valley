const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const url=require('node:url').pathToFileURL(require('node:path').resolve('docs/index.html')).href
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await b.newPage({viewport:{width:375,height:730}})
  await p.goto(url)
  await p.click('[data-ritual=quick]')
  await p.evaluate(()=>{
   S.rate=0
   const c=S.continent.cities.find(c=>ppl(c)>4)
   resCity17=c.id;resId17=3;c.ruin=0;c.links17=0;c.supply=80
   open17(0)
  })
  const click=a=>p.click('[data-hub="'+a+'"]')
  await click('pin')
  const result=await p.evaluate(()=>{
   const f=S.continent.plus.pins[0],c=province(f.city)
   const step=()=>{S.time+=1440;watchResident18(f)}
   c.ruin=22
   for(let i=0;i<20;i++)step()
   const first=f.log.slice()
   c.ruin=0;c.links17=1;c.supply=10;step()
   c.supply=85;step()
   c.urban=0;c.hamlets.forEach(h=>h.n=0);step()
   const before=f.log.length
   step()
   resId17=0;open17(0)
   return {first,before,log:f.log,id:f.city}
  })
  assert.equal(result.first.length,2)
  assert.match(result.first[0],/避难/)
  assert.equal(result.before,result.log.length)
  assert.match(result.log[2],/回乡.*列车.*补给紧张/)
  assert.match(result.log[1],/补给好转/)
  await click('visit/'+result.id+'/3')
  assert.equal(await p.inputValue('#person17'),'4')
  assert.match(await p.innerText('#paper17 section'),/暂离户籍/)
  await p.evaluate(()=>{
   const f=S.continent.plus.pins[0],c=province(f.city)
   c.urban=5;watchResident18(f)
   if(!f.log[0].includes('重新出现'))throw Error('missing return')
   for(let i=0;i<17;i++){c.ruin=i%2;watchResident18(f)}
   c.urban=0;watchResident18(f);open17(0)
  })
  assert.equal(await p.evaluate(()=>S.continent.plus.pins[0].log.length),12)
  await click('pin')
  assert.equal(await p.evaluate(()=>S.continent.plus.pins.length),0)
  console.log('Resident tracking, disaster history, census changes and mobile unfollow passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
