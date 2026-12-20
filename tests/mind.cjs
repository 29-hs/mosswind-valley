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
    if(url.endsWith('tags'))return Response.json({models:[{name:'qwen2.5:0.5b'},{name:'larger',size:2500000000},{name:'remote',remote_host:'example'}]})
    const id=++sends
    if(id<=2)await new Promise(resolve=>opts.signal.addEventListener('abort',resolve,{once:true}))
    const data=JSON.parse(opts.body)
    if(!data.system||data.prompt.length>80||data.options.num_ctx!==1024)throw Error('Context exceeded')
    window.lastOptions=data
    return Response.json({prompt_eval_count:407,eval_count:35,response:id%2?'今天的任务编号'+id+' farm':JSON.stringify({reply:'今天的任务编号'+id+'。重复一句。',task:'farm'})})
   }
  })
  await p.click('[data-hub=probe]')
  await p.waitForFunction(()=>$('model18').options.length===3)
  assert.equal(await p.evaluate(()=>sends),0)
  await p.selectOption('#model18','larger')
  assert.ok((await p.textContent('#localState18')).includes('2500 MB'))
  await p.selectOption('#model18','')
  await p.click('#runtime18 summary')
  await p.selectOption('#threads18','1')
  await p.selectOption('#retention18','0')
  await p.selectOption('#interval18','300')
  await p.fill('#talk17','今天想吃什么？')
  for(let i=0;i<2;i++)await p.click('[data-hub=autoAI]')
  assert.equal(await p.inputValue('#talk17'),'今天想吃什么？')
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
  assert.deepEqual(state,[5,4,true,14])
  assert.deepEqual(await p.evaluate(()=>[lastOptions.keep_alive,lastOptions.options.num_thread,lastOptions.options.num_gpu]),[0,1,0])
  assert.match(await p.textContent('#localState18'),/输入 407 .*输出 35/)
  assert.match(await p.evaluate(()=>tokenStats18({prompt_eval_count:935,eval_count:30})),/接近上下文上限/)
  assert.equal(await p.locator('#recall18 li').count(),5)
  await p.evaluate(()=>updateUI())
  assert.equal(await p.locator('#plans18 li').count(),5)
  assert.match(await p.textContent('#plans18'),/又有了新打算/)
  assert.ok(await p.evaluate(()=>nextThought17-Date.now()>280000))
  await p.reload()
  await p.waitForFunction(()=>S?.turn18===4)
  assert.equal(await p.evaluate(()=>S.people[1].moments18.length),5)
  assert.equal(await p.evaluate(()=>parseReply18('{"reply":"今天去钓鱼。别的话。","task":"fish"}').reply),'今天去钓鱼。')
  assert.ok(await p.evaluate(()=>{try{parseReply18('明天一起去钓鱼吗？ fish','明天一起去钓鱼吗');return false}catch{return true}}))
  await p.evaluate(()=>{S.rate=0;open17(0)})
  for(let i of [6,7,8]){
   await p.selectOption('#talkWho17',String(i))
   await p.click('#priority18')
  }
  await p.selectOption('#talkWho17','0')
  assert.equal(await p.isDisabled('#priority18'),true)
  const rotation=await p.evaluate(()=>{
   const picks=Array.from({length:6},()=>nextResident18().id)
   const saved=S.people.map(p=>p.idea17)
   for(const p of S.people)p.idea17='learn'
   const empty=nextResident18()
   S.people.forEach((p,i)=>{if(saved[i])p.idea17=saved[i];else delete p.idea17})
   save()
   return [picks,!empty]
  })
  assert.deepEqual(rotation,[[8,4,6,5,7,9],true])
  await p.reload()
  await p.waitForFunction(()=>S?.people?.[8]?.priority18)
  assert.equal(await p.evaluate(()=>{succeed(S.people[8]);return !!S.people[8].priority18}),false)
  console.log('Priority rotation, pending plan protection and succession passed')
  const follow=await p.evaluate(()=>{
   S.rate=0;open17(0)
   const p=S.people[0]
   p.energy=p.hunger=p.social=100
   p.task='walk';p.trait=2;p.wish='farm'
   S.time=700
   plan(p)
   const before=p.plans18[0].stage
   complete(p)
   updateUI()
   const result=$('plans18').textContent
   addPlan18(p,'fish',false)
   p.energy=100;p.hunger=0;p.social=100
   plan(p);updateUI()
   checkWorld(S)
   return [before,result,p.plans18[0].stage,$('plans18').textContent]
  })
  assert.equal(follow[0],'acting')
  assert.match(follow[1],/收获了 .*份蔬菜/)
  assert.equal(follow[2],'other')
  assert.match(follow[3],/先去吃点东西/)
  const review=await p.evaluate(async()=>{
   const p=S.people[0]
   $('talk17').value='上次种菜怎么样了？'
   addPlan18(p,'learn',false)
   const before=JSON.stringify(p.plans18)
   const prompt=prompt18(p,$('talk17').value)
   await ask17(false)
   const harvest=$('answer17').textContent
   $('talk17').value='上次钓鱼怎么样了？'
   await ask17(false)
   const result=$('answer17').textContent
   const fetch=window.fetch
   let attempted=false
   window.fetch=()=>{attempted=true;throw Error('unexpected local call')}
   await ask17(true)
   window.fetch=fetch
   if(attempted||result!==$('answer17').textContent)throw Error('Retelling changed a recorded outcome')
   return [prompt.includes('收获了'),harvest,result,before===JSON.stringify(p.plans18),p.idea17,!!followup18(p,'明天钓鱼之后做什么？')]
  })
  assert.equal(review[0],true)
  assert.match(review[1],/收获了.*回顾/)
  assert.match(review[2],/先去吃点东西/)
  assert.deepEqual(review.slice(3),[true,'learn',false])
  console.log('Outcome recall preserves existing plans in both dialogue modes')
  console.log('Resident action results, urgent needs and retained plan history passed')
  const recall=await p.evaluate(async()=>{
   S.rate=0;open17(0)
   const who=S.people[0],friend=S.people[4],old=names[4]
   who.friends[4]=90
   memory(who,'和'+old+'约好一起去钓鱼。',S.time,{withId:4,promised:'fish'})
   for(let i=0;i<5;i++)memory(who,'刚才在散步'+i)
   const q='你和'+old+'最近怎么样？'
   $('talk17').value=q
   preview18()
   const preview=$('context18').textContent
   const prompt=prompt18(who,q)
   await ask17(false)
   const reply=$('answer17').textContent
   succeed(friend)
   who.task='fish';complete(who)
   const promise=who.mem.find(m=>m.msg.includes('想起了和'))
   return [preview.includes(old)&&preview.includes('钓鱼'),prompt.includes('挚友'),reply.includes('钓鱼'),promise?.msg.includes(old),!!social18(who,names[4]).memory]
  })
  assert.deepEqual(recall,[true,true,true,true,false])
  await p.evaluate(()=>{
   for(let i=0;i<2;i++){
    const person=S.people[i]
    memory(person,'梦见山谷里的钟声'+i,S.time,{holy:true})
    for(let j=0;j<7;j++)memory(person,'去河边散步'+j)
    memory(person,'与旅人交谈：我梦见了别的事。')
   }
  })
  await p.fill('#talk17','昨天的梦还记得吗？')
  await p.selectOption('#talkWho17','1')
  assert.match(await p.textContent('#context18'),/钟声1/)
  await p.click('[data-hub=rule]')
  assert.match(await p.innerText('#answer17'),/钟声1/)
  const result=await p.evaluate(async()=>{
   let attempts=0,aborted=false
   window.fetch=async (url,opts)=>{
    attempts++
    await new Promise(r=>opts.signal.addEventListener('abort',()=>{aborted=true;r()},{once:true}))
    throw opts.signal.reason
   }
   auto17=S;summaryMode=true;nextThought17=0
   const turn=S.turn18
   think17()
   const during=[attempts,S.turn18===turn]
   summaryMode=false
   S.time=(day()*1440)-1
   think17()
   tick()
   while(thinking17)await new Promise(r=>setTimeout(r,5))
   window.fetch=async()=>Response.json({models:[]})
   nextThought17=0;think17()
   while(thinking17)await new Promise(r=>setTimeout(r,5))
   return [during,attempts,aborted,auto17===null,document.querySelector('[data-hub=autoAI]').textContent]
  })
  assert.deepEqual(result,[[0,true],1,true,true,'开启本机自主思考'])
  console.log('Topic recall, preview refresh, time skip, day boundary and inference failure passed')
  console.log('Relationship recall and inherited slot separation passed')
  console.log('Request cancellation, deduplication, rotation and bounded recall passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
