const {chromium}=require('playwright-core')
;(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true})
try{
const assert=require('node:assert/strict')
const p=await b.newPage({hasTouch:true})
p.setDefaultTimeout(10000)
await p.goto(require('url').pathToFileURL(require('path').resolve('docs/index.html')).href)
await p.selectOption('#era15','19')
await p.fill('#worldTitle','金穗共和国的山谷诸邦')
await p.click('[data-ritual=quick]')
await p.evaluate(()=>{S.rate=0;updateUI()})
let failures=[]
for(const landscape of [false,true])for(const width of [320,360,390,420,568,590,600,667,720,768,820,920,1024,1051,1100,1150,1200,1280,1366,1440,1600]){
 await p.setViewportSize({width,height:landscape&&width>=520&&width<=1024?390:844})
 const result=await p.evaluate(()=>{
  resize();updateUI()
  const ids=['brand','roomHud14','speed','gear','storage','mapStyle','eraTools','pocketHead','miniMap']
  const rect=id=>$(id).getBoundingClientRect()
  let bad=[]
  for(const [idx,id] of ids.entries()){
   const a=rect(id)
   if(!a.width)continue
   if(a.left<0||a.right>innerWidth)bad.push(id+' out')
   for(const other of ids.slice(idx+1)){
    const c=rect(other)
    const overlap=Math.min(a.right,c.right)-Math.max(a.left,c.left)
    if(overlap>0&&Math.min(a.bottom,c.bottom)>Math.max(a.top,c.top))bad.push(id+'+'+other+' '+Math.round(overlap))
   }
  }
  return bad
 })
 if(result.length)failures.push({width,landscape,result})
}
assert.deepEqual(failures,[])
console.log('Atlas controls fit phone, tablet and desktop layouts')
await p.setViewportSize({width:320,height:568})
await p.tap('[data-gov13="-1"]')
await p.tap('[data-m13=take]')
await p.tap('#cabinet13 [data-hub]')
const card=p.locator('.production18 tr').nth(1)
assert.equal(await card.evaluate(el=>getComputedStyle(el).display),'grid')
assert.ok(await p.evaluate(()=>$('paper17').scrollWidth<=$('paper17').clientWidth))
await p.tap('[data-hub="act/0/0"]')
assert.equal(await p.evaluate(()=>clientNation17().dev.mills[0]),1)
for(const tab of await p.locator('#tabs17 button').all()){
 const box=await tab.boundingBox()
 assert.ok(box.x>=0&&box.x+box.width<=320)
}
console.log('Touch construction and world centre tabs fit a narrow screen')
}finally{await b.close()}
})()
