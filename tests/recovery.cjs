const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const url=require('node:url').pathToFileURL(require('node:path').resolve('docs/index.html')).href
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await b.newPage()
  p.setDefaultTimeout(10000)
  await p.goto(url)
  await p.evaluate(()=>{
   window.attempts=0
   window.WebSocket=class {
    constructor(){
     this.readyState=1
     if(++attempts===1)setTimeout(()=>this.onclose({code:1006}),1)
     else setTimeout(()=>this.onopen(),1)
    }
    send(raw){
     if(typeof raw!=='string')return
     if(JSON.parse(raw).mode==='create')this.onmessage({data:JSON.stringify({type:'welcome',host:true,id:'test',title:'山谷'})})
    }
    close(){}
   }
  })
  await p.click('#birth [data-net=open]')
  await p.click('[data-net=create]')
  await p.waitForFunction(()=>!!localCopy17)
  assert.equal(await p.evaluate(()=>attempts),2)
  const reload=p.waitForEvent("load")
  await p.evaluate(()=>{
   for(let i=0;i<20;i++)scheduleBackup18('pending'+i)
   if(pending18!=='pending19'||localCopy17.startsWith('pending'))throw Error('queue')
   S.title='退出前的最后修改'
   void leave14()
  })
  await reload
  assert.equal(await p.evaluate(async()=>JSON.parse(await lastBackup17()).world.title),'退出前的最后修改')
  console.log('Transient handshake retry, coalesced writes and final room backup passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
