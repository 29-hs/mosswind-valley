import {chromium} from 'playwright-core'
import {mkdir,readFile,writeFile,rename,copyFile} from 'node:fs/promises'
import {homedir} from 'node:os'
import {join} from 'node:path'
export function createHost({folder,launcher=chromium,local=null}){
 const file=join(folder,'host17.json')
 let browser,page,interval,busy=false,paused=false,writeFailed=false,reason='',savedDay=null
 async function release(){
  clearInterval(interval)
  const instance=browser
  browser=page=null
  await instance?.close()
 }
 async function snapshot(){
  if(!page)return
  const data=await page.evaluate(()=>net14?.active&&net14.host?{raw:JSON.stringify(S),day:day()}:null)
  if(!data)return
  try{
   await mkdir(folder,{recursive:true,mode:0o700})
   await writeFile(file+'.tmp',data.raw,{mode:0o600})
   await rename(file+'.tmp',file)
   savedDay=data.day;writeFailed=false
  }catch{
   writeFailed=true
   throw Error('存档写入失败，自动推进已暂停。请检查磁盘空间，主机会重试。')
  }
 }
 async function info(){
  if(!page)return {online:false,reason}
  if(!page.isClosed()){
   const state=await page.evaluate(()=>net14?.active&&net14.host?{url:relay14.page+'#join='+net14.code,day:day(),syncWarning:net14.limit18||'',online:net14.online,users:net14.peers.filter(p=>!p.host&&p.online).length}:null)
   if(state)return {...state,paused,writeFailed,savedDay}
  }
  reason='本机已不再主持该房间。请确认原房间是否仍在运行，再决定是否续开。'
  await release()
  return {online:false,reason}
 }
 async function stop(){
  if((await info()).url){
   // A failed final save leaves the host available for another attempt.
   await snapshot()
   await page.evaluate(()=>{if(net14?.host)send14({type:'close'})})
   reason='已保存至第 '+savedDay+' 天。'
   await release()
  }
 }
 async function turn(){
  if(busy)return
  busy=true
  try{
   const state=await info()
   if(!state.url)return
   if(writeFailed){await snapshot();return}
   if(paused||!state.online||state.syncWarning&&state.users)return
   await page.evaluate(()=>{if(net14?.host&&net14.online)advance14(1)})
   await snapshot()
  }catch(e){console.error('托管回合未完成',e.message)}
  finally{busy=false}
 }
 async function start(era,seconds,resume){
  if(!Number.isInteger(era)||era<0||era>19||!Number.isInteger(seconds)||seconds<10||seconds>86400)throw Error('请选择时代和 10 至 86400 秒的回合间隔。')
  let save=null
  try{save=await readFile(file,'utf8')}catch(e){if(e.code!=='ENOENT')throw e}
  if(resume&&!save)throw Error('未找到托管进度。')
  try{
   browser=await launcher.launch({channel:'chrome',headless:true})
   const instance=browser
   browser.on('disconnected',()=>{
    if(browser===instance){
     clearInterval(interval);browser=page=null
     reason='托管进程已断开。可以从上次成功存档的进度续开。'
    }
   })
   page=await browser.newPage()
   await page.goto(new URL('../docs/index.html',import.meta.url).href)
   await page.waitForSelector('#birth[open]')
   await page.evaluate(([era,raw,local])=>{
    if(local){relay14.socket=local.replace('http:','ws:').replace(/\/$/,'');relay14.page=local}
    open14();$('nick14').value='世界守望者';$('hostEra15').value=String(era)
    if(raw)resume17=validateCopy17(JSON.parse(raw))
    enter14(true)
   },[era,resume?save:null,local])
   await page.waitForFunction(()=>net14?.online&&net14.active&&net14.host)
   if(save&&!resume)await copyFile(file,join(folder,'previous-'+Date.now()+'.json'))
   paused=false;writeFailed=false;reason=''
   await snapshot()
   interval=setInterval(turn,seconds*1000)
  }catch(e){await release();throw e}
 }
 return async function control({action,era,seconds}){
  if(busy)throw Error('托管正在结算，请稍后再试。')
  busy=true
  try{
   if(action==='stop')await stop()
   else if(action==='start'||action==='resume'){
    if((await info()).url)throw Error('已有房间运行，请先停止。')
    await start(era,seconds,action==='resume')
   }else if(action==='pause'||action==='continue'){
    if(!(await info()).url)throw Error('托管未运行。')
    if(action==='pause')paused=true
    await snapshot()
    if(action==='continue')paused=false
   }
   return await info()
  }finally{busy=false}
 }
}
export const control=createHost({folder:join(process.env.MOSSWIND_DATA_DIR||homedir(),'.mosswind-valley')})
process.once('SIGINT',async()=>{
 try{await control({action:'stop'});process.exit()}
 catch(e){console.error(e.message)}
})
