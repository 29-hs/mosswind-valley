import {chromium} from 'playwright-core'
import {mkdir,readFile,writeFile,rename} from 'node:fs/promises'
import {homedir} from 'node:os'
import {join} from 'node:path'
const folder=join(process.env.MOSSWIND_DATA_DIR||homedir(),'.mosswind-valley'),file=join(folder,'host17.json')
let browser,page,interval,busy=false
async function snapshot(){
 if(!page)return
 const data=await page.evaluate(()=>net14?.active&&net14.host?JSON.stringify(S):null)
 if(!data)return
 await mkdir(folder,{recursive:true,mode:0o700})
 await writeFile(file+'.tmp',data,{mode:0o600})
 await rename(file+'.tmp',file)
}
async function stop(){
 clearInterval(interval)
 try{await snapshot();await page?.evaluate(()=>{if(net14?.host)send14({type:'close'})})}
 finally{await browser?.close();browser=page=null}
}
async function info(){
 const state=await page?.evaluate(()=>net14?.active&&net14.host?{url:relay14.page+'#join='+net14.code,day:day(),online:net14.online,users:net14.peers.length-1}:null)
 return state||{online:false}
}
async function start(era,seconds,resume){
 if(!Number.isInteger(era)||era<0||era>19||!Number.isInteger(seconds)||seconds<10||seconds>86400)throw Error('请选择时代和 10 至 86400 秒的回合间隔。')
 let save=null
 try{save=await readFile(file,'utf8')}catch(e){if(e.code!=='ENOENT')throw e}
 if(resume&&!save)throw Error('未找到托管进度。')
 try{
  browser=await chromium.launch({channel:'chrome',headless:true})
  page=await browser.newPage()
  await page.goto(new URL('../docs/index.html',import.meta.url).href)
  await page.waitForSelector('#birth[open]')
  await page.evaluate(([era,raw])=>{
   open14();$('nick14').value='世界守望者';$('hostEra15').value=String(era)
   if(raw)resume17=validateCopy17(JSON.parse(raw))
   enter14(true)
  },[era,resume?save:null])
  await page.waitForFunction(()=>net14?.online&&net14.active&&net14.host)
  if(save&&!resume)await rename(file,join(folder,'previous-'+Date.now()+'.json'))
  await snapshot()
  interval=setInterval(async()=>{
   if(busy)return
   busy=true
   try{
    await page.evaluate(()=>{if(net14?.host&&net14.online)advance14(1)})
    await snapshot()
   }catch(e){console.error('托管回合未完成',e.message)}
   finally{busy=false}
  },seconds*1000)
 }catch(e){await browser?.close();browser=page=null;throw e}
}
export async function control({action,era,seconds}){
 if(busy)throw Error('托管正在结算，请稍后再试。')
 busy=true
 try{
  if(action==='stop')await stop()
  else if(action==='start'||action==='resume'){
   if(browser)throw Error('已有房间运行，请先停止。')
   await start(era,seconds,action==='resume')
  }
  return await info()
 }finally{busy=false}
}
process.once('SIGINT',async()=>{await stop();process.exit()})
