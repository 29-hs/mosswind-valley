import {chromium} from 'playwright-core'
import {mkdtemp,readFile,mkdir,rmdir,unlink} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {createHost} from '../scripts/host.mjs'
process.env.PORT='0'
const local=await import('../scripts/local.mjs')
const folder=await mkdtemp(join(tmpdir(),'valley-host-'))
const save=join(folder,'host17.json')
let instance
const launcher={async launch(options){return instance=await chromium.launch(options)}}
const control=createHost({folder,launcher,local:local.url})
const run=action=>control({action,era:19,seconds:10})
try{
 const start=await run('start')
 assert.ok(start.online&&start.url.startsWith(local.url)&&start.savedDay===1)
 const pause=await run('pause')
 assert.ok(pause.paused&&pause.url===start.url)
 const page=instance.contexts()[0].pages()[0]
 await page.evaluate(()=>advance14(1))
 await mkdir(save+'.tmp')
 try{
  await assert.rejects(run('stop'),/存档写入失败/)
  assert.ok((await run('status')).writeFailed)
  assert.equal(JSON.parse(await readFile(save,'utf8')).time,500)
 }finally{await rmdir(save+'.tmp')}
 const resumed=await run('continue')
 assert.ok(!resumed.writeFailed&&!resumed.paused&&resumed.savedDay===2)
 await instance.close()
 assert.match((await run('status')).reason,/断开/)
 const fresh=await run('resume')
 assert.ok(fresh.day===2&&fresh.url!==start.url)
 assert.equal((await run('stop')).online,false)
 console.log('Host pause, interrupted final save, retry, disconnect cleanup and restore passed')
}finally{
 await instance?.close()
 local.closeLocal()
 await unlink(save).catch(()=>{})
 await rmdir(folder)
}
