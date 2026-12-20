const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const url=require('node:url').pathToFileURL(require('node:path').resolve('docs/index.html')).href
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await b.newPage({viewport:{width:375,height:740}})
  p.setDefaultTimeout(7000)
  p.on('pageerror',e=>console.error(e.message))
  await p.goto(url)
  await p.selectOption('#era15','14')
  await p.click('[data-ritual=quick]')
  const district=await p.evaluate(()=>{
   S.rate=0
   const w=S.continent
   const check=()=>{
    const groups=w.states.flatMap(n=>districtStats18(w,n.id))
    const towns=w.cities.filter(settled18)
    if(groups.some(g=>g.rows.length>5))throw Error('District too large')
    if(new Set(groups.flatMap(g=>g.rows.map(r=>r.c.id))).size!==towns.length)throw Error('Missing city')
    if(groups.reduce((s,g)=>s+g.population,0)!==peopleOf(towns))throw Error('Population mismatch')
    if(groups.reduce((s,g)=>s+g.guards,0)!==towns.reduce((s,c)=>s+c.guard,0))throw Error('Guard mismatch')
   }
   check()
   const c=w.cities.find(c=>!c.capital&&c.owner!==0&&!c.outpost)
   const root=districts18(w)[c.id]
   annex(c,0);c.loyalty=19;c.supply=27
   check()
   const group=districtStats18(w,0).find(g=>g.id===root)
   if(group.unstable!==1||group.short!==1)throw Error('Missing local warnings')
   worldTab='country';chosenCountry=0;openPanel('world')
   return {root,city:c.id}
  })
  await p.click('#content [data-district="-1"]')
  await p.click('#content [data-district="'+district.root+'"]')
  assert.match(await p.textContent('#content'),/补给短缺 · 可能回归/)
  assert.ok(await p.evaluate(()=>$('content').scrollWidth<=$('content').clientWidth+1))
  await p.click('#content [data-city="'+district.city+'"]')
  await p.click('#content [data-district]')
  assert.equal(await p.evaluate(()=>worldTab),'districts')
  await p.click('#content [data-mapdistrict]')
  await p.waitForFunction(()=>!motion&&landMode.includes(':district'))
  assert.equal(await p.evaluate(()=>focusDistrict18),district.root)
  if(process.env.MOSSWIND_SCREENSHOT)await p.screenshot({path:'district.local.png'})
  await p.click('[data-districtback]')
  await p.evaluate(id=>{const c=province(id);annex(c,c.home);updateUI()},district.city)
  assert.equal(await p.locator('#content [data-city="'+district.city+'"]').count(),0)
  console.log('District totals, transfer, warnings, mobile navigation and return passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
