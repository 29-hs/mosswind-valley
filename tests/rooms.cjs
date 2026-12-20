const {chromium}=require('playwright-core')
;(async()=>{
const assert=require('node:assert/strict')
const selfTest=process.argv[2]==='--local'
if(selfTest)process.env.PORT='0'
const local=selfTest?await import('../scripts/local.mjs'):null
let b=await chromium.launch({channel:'chrome',headless:true}),p=await b.newPage(),q=await b.newPage(),url=local?.url||process.argv[2]||'http://127.0.0.1:8787/'
for(let a of [p,q]){
a.setDefaultTimeout(18000)
a.on('pageerror',e=>{console.error(e.stack.slice(0,350));process.exitCode=1})
let err=0
a.on('console',m=>{if(m.type()==='error'&&err++<2)console.log(m.text().slice(0,310))})
}
try{
await p.goto(url)
if(local)await p.evaluate(()=>relay14.socket='ws://'+location.host)
await p.click('#birth [data-net=open]')
await p.selectOption('#hostEra15','19');await p.click('[data-net=create]')
await p.waitForFunction(()=>net14?.active)
await p.waitForFunction(()=>!!localCopy17&&!net14.scheduled)
assert.equal(await p.evaluate(()=>net14.rev),0)
console.log('Host saved locally with no guest traffic')
await q.goto(url+'#join='+await p.evaluate(()=>net14.code))
if(local)await q.evaluate(()=>relay14.socket='ws://'+location.host)
await q.click('[data-net=join]')
await q.waitForFunction(()=>net14?.active)
const initialRev=await q.evaluate(()=>net14.received)
await q.click('#retry18')
await q.waitForFunction(rev=>net14.received>rev,initialRev)
assert.match(await q.textContent('#sync18'),/已接收/)
console.log('Guest joined and manually resynced')
await q.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}))
await q.click('[data-net=copy]')
assert.match(await q.inputValue('#invite14'),/#join=/)
await q.fill('#say14','Hello')
assert.equal(await q.evaluate(()=>{
 const field=$('say14')
 field.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',isComposing:true,bubbles:true}))
 return field.value
}),'Hello')
await q.click('[data-net=chat]')
await p.waitForFunction(()=>net14.chat.some(x=>x.includes('Hello')))
await q.click('[data-net=hide]')
await q.click('#worldDock [data-world=states]')
await q.click('#content [data-nation="0"]')
await q.click('#content [data-district="-1"]')
const provinces=()=>districtStats18(S.continent,0).map(g=>[g.id,g.population,g.villages,g.guards])
assert.deepEqual(await p.evaluate(provinces),await q.evaluate(provinces))
await q.locator('#content [data-district]').first().click()
assert.ok(await q.locator('#content [data-city]').count()>0)
await q.click('#content [data-mapdistrict]')
await q.waitForFunction(()=>!motion&&landMode.includes(':district'))
await q.click('[data-districtback]')
assert.equal(await q.evaluate(()=>worldTab),'districts')
await q.evaluate(()=>{openPanel('');open14()})
console.log('Guest and host district populations and defenses match')
if(local){
 const rev=await p.evaluate(async()=>{
  const r=net14
  r.frame18={json:'谷'.repeat(5400000),sentDay:day()}
  r.timer=setInterval(()=>{},10000)
  await flushFrame18(r)
  if(!r.limit18?.includes('16 MB')||r.timer)throw Error('Raw snapshot limit')
  return r.rev
 })
 await q.waitForFunction(()=>net14.limit18?.includes('16 MB'))
 await p.evaluate(async()=>{
  const r=net14
  const chunks=[]
  for(let i=0;i<88;i++)chunks.push(btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(64000)))))
  r.frame18={json:chunks.join(''),sentDay:day()}
  await flushFrame18(r)
  if(!r.limit18?.includes('5 MiB'))throw Error('Wire limit')
 })
 await q.waitForFunction(()=>net14.limit18?.includes('5 MiB'))
 assert.equal(await p.evaluate(()=>net14.rev),rev)
 await p.evaluate(()=>publish14())
 await q.waitForFunction(rev=>!net14.limit18&&net14.received>rev,rev)
 console.log('Oversize snapshots paused, guest notified, smaller snapshot recovered')
 const weight=await p.evaluate(async()=>{
  const sample=JSON.parse(JSON.stringify(S))
  const line='在河岸边和朋友一起看了今年的第一场雪。'
  for(let i=1;i<=6500;i++){
   sample.album[10000+i]={name:'行者'+i,born:i,parents:[],children:[],events:Array.from({length:32},(_,j)=>({time:i+j,msg:line+j}))}
  }
  const raw=JSON.stringify({world:sample,offers:net14.offers})
  const compact=compactRoom18(raw)
  const frame=JSON.parse(await compact.text())
  if(JSON.stringify(expandRoom18(frame))!==raw)throw Error('History round trip mismatch')
  const r=net14
  r.frame18={json:raw,sentDay:day()}
  await flushFrame18(r)
  return [new Blob([raw]).size,compact.size,r.rev,r.transfer18]
 })
 assert.ok(weight[0]>16000000&&weight[1]<16000000)
 await q.waitForFunction(rev=>net14.received===rev,weight[2])
 assert.deepEqual(await q.evaluate(()=>[S.album[16500].events.at(-1),$('sync18').textContent.includes('家谱已还原')]),[{time:6531,msg:'在河岸边和朋友一起看了今年的第一场雪。31'},true])
 assert.ok(await q.evaluate(()=>{
  try{expandRoom18({world:{album:{1:{events:[0,9]}}},lifeText18:['x']});return false}catch{return true}
 }))
 console.log('Large family archive transferred losslessly',weight)
 await p.evaluate(()=>publish14())
 await q.waitForFunction(()=>!S.album[16500])
}
for(let [i,a] of [p,q].entries()){
await a.click('[data-net=desk]')
if(i===1){
 await q.fill('#filter13','松')
 const rev=await q.evaluate(()=>net14.received)
 await p.evaluate(()=>publish14())
 await q.waitForFunction(rev=>net14.received>rev,rev)
 assert.ok(await q.evaluate(()=>document.activeElement===$('filter13')&&$('filter13').value==='松'))
 await q.fill('#filter13','')
}
await a.click('[data-m13="pick/'+i+'"]')
await a.click('[data-m13=take]')
await a.waitForFunction(()=>desk13&&!desk13.menu)
console.log('seat',await a.evaluate(()=>[mySeat14().country,nation(0).culture,S.time]))
}
await q.click('.nav13 [data-m13="tab/6"]')
await q.click('[data-m13="civil/4"]')
await q.click('[data-m13="civil/5"]')
await p.waitForFunction(()=>nation(1).culture===19&&nation(1).civ.branch===4&&nation(1).civ.mission===1)
let t=await p.evaluate(()=>S.time)
await p.click('[data-m13="step/7"]')
await q.waitForFunction(t=>S.time>=t+10080&&S.continent.nine.stars.length>0&&!nation(1).civ.mission,t)
console.log('sync',await q.evaluate(()=>[S.time,S.continent.nine.stars.map(s=>s.name),nation(1).civ.branch,stages[nation(1).culture]]))

await q.evaluate(()=>open17(1))
const selected=await q.evaluate(()=>{
 const a=$('from17'),b=$('to17')
 a.selectedIndex=1;b.selectedIndex=0
 return [a.value,b.value]
})
await q.click('[data-hub="act/0/0"]')
await p.waitForFunction(()=>nation(1).dev.mills[0]===1)
await q.waitForFunction(()=>nation(1).dev.mills[0]===1)
assert.deepEqual(await q.evaluate(()=>[$('from17').value,$('to17').value]),selected)
console.log('industry and rail selection')
await p.evaluate(()=>{S.continent.plus.edit=true;publish14()})
await q.waitForFunction(()=>S.continent.plus.edit)
await q.evaluate(()=>order14('set',[settings13.length+2,10,0,0,4]))
await p.waitForFunction(()=>cells9(S.continent.nine.stars[0]).land[0]===6)
await q.waitForFunction(()=>cells9(S.continent.nine.stars[0]).land[0]===6)
console.log('edit')
await p.close()
await q.waitForFunction(()=>net14.host)
await q.evaluate(()=>advance14(1))
await q.waitForFunction(()=>!!localCopy17)
console.log('promoted',await q.evaluate(()=>[mySeat14().country,JSON.parse(localCopy17).world.time]))
const endTime=await q.evaluate(()=>S.time)
await q.evaluate(()=>{void leave14()})
await q.waitForFunction(()=>!net14)
q.on('dialog',d=>d.accept())
if(local)await q.evaluate(()=>relay14.socket='ws://'+location.host)
await q.evaluate(()=>open17(7))
await q.click('[data-hub="store/resume"]')
await q.waitForFunction(()=>net14?.active)
assert.deepEqual(await q.evaluate(()=>[S.time,net14.host,nation(1).dev.mills[0]]),[endTime,true,1])
console.log('rehost passed')
await q.evaluate(()=>send14({type:'close'}))
}catch(e){console.log(e.stack.slice(0,450));process.exitCode=1}
finally{await b.close();local?.closeLocal()}
})()
