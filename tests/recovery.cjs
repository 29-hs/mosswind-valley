const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const url=require('node:url').pathToFileURL(require('node:path').resolve('docs/index.html')).href
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await b.newPage()
  p.setDefaultTimeout(10000)
  await p.addInitScript(()=>Object.defineProperty(window,'sessionStorage',{get(){throw new Error('Session storage unavailable')}}))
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
     if(typeof raw!=='string'){window.sentFrame=raw;return}
     if(JSON.parse(raw).mode==='create')this.onmessage({data:JSON.stringify({type:'welcome',host:true,id:'test',title:'山谷'})})
    }
    close(){}
   }
  })
  await p.click('#birth [data-net=open]')
  await p.click('[data-net=create]')
  await p.waitForFunction(()=>!!localCopy17)
  assert.equal(await p.evaluate(()=>attempts),2)
  await p.evaluate(()=>{
   net14.peers.push({host:false,online:true,id:'guest'})
   net14.ws.bufferedAmount=200000
   S.title='等待发送'
   publish14()
  })
  await p.waitForFunction(()=>!!net14.frame18)
  await p.evaluate(()=>{S.title='最新一帧';publish14()})
  await p.waitForFunction(()=>!net14.scheduled)
  await p.evaluate(()=>flushBackup18())
  assert.deepEqual(await p.evaluate(()=>[net14.rev,JSON.parse(localCopy17).world.title]),[0,'最新一帧'])
  await p.evaluate(()=>{net14.ws.bufferedAmount=0})
  await p.waitForFunction(()=>!!window.sentFrame)
  assert.deepEqual(await p.evaluate(async()=>[net14.rev,JSON.parse(await unpackSnapshot18(sentFrame.slice(5),16000000)).world.title]),[1,'最新一帧'])
  assert.equal(await p.evaluate(()=>{
   net14.online=false
   $('say14').value='未发送的消息'
   action14('chat')
   net14.online=true
   return $('say14').value
  }),'未发送的消息')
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
