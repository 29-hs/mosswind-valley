import { createServer } from 'node:http'
import { WebSocketServer } from 'ws'
import { readFile } from 'node:fs/promises'
import { checkOrigin,Session } from '../worker/session.mjs'
const rooms=new Map(),sockets=new Set()
const port=Number(process.env.PORT||8787)
const address='127.0.0.1'
const site=await readFile(new URL('../docs/index.html',import.meta.url))
const http=createServer((req,res)=>{
 if(req.url==='/health'){
  res.writeHead(200,{'content-type':'application/json'}).end(JSON.stringify({ok:true,protocol:14,private:!!process.env.CREATE_KEY}))
 }else if(req.url==='/'||req.url==='/index.html'||req.url==='/mosswind-valley/'){
  res.writeHead(200,{'content-type':'text/html;charset=utf-8','cache-control':'no-store'}).end(site)
 }else res.writeHead(404).end()
})
const wss=new WebSocketServer({noServer:true,maxPayload:5*1024*1024,perMessageDeflate:false})
http.on('upgrade',(req,socket,head)=>{
 let code=/^\/v14\/([A-HJ-NP-Z2-9]{10})$/.exec(req.url)?.[1]
 if(!code||!checkOrigin(req.headers.origin,'https://29-hs.github.io'))return socket.destroy()
 wss.handleUpgrade(req,socket,head,s=>{
  let state=rooms.get(code)
  if(!state){
   const session=new Session({
    creationKey:process.env.CREATE_KEY||'',
    sockets:()=>Array.from(sockets).filter(v=>v.room===code),
    get:s=>s.meta,set:(s,m)=>s.meta=m,
    save:async d=>{if(!d)rooms.delete(code)},
    alarm:async t=>{clearTimeout(state.timer);state.timer=setTimeout(()=>session.tidy(),Math.max(30,t-Date.now()));state.timer.unref()}
   })
   rooms.set(code,state={session,timer:null,chain:Promise.resolve()})
  }
  s.room=code;sockets.add(s)
  s.binaryType='arraybuffer'
  const queue=fn=>{state.chain=state.chain.then(fn).catch(e=>{console.error(e);s.close(1011,'error')})}
  queue(()=>state.session.attach(s))
  s.on('message',(data,binary)=>{
   if(!binary&&data.toString()==='ping'){s.send('pong');return}
   queue(()=>state.session.handle(s,binary?data:data.toString()))
  })
  s.on('error',()=>{})
  s.on('close',()=>queue(async()=>{
   sockets.delete(s);await state.session.drop(s)
   if(!state.session.data&&!state.session.io.sockets().length)rooms.delete(code)
  }))
 })
})
await new Promise((resolve,reject)=>{
 http.once('error',reject)
 http.listen(port,address,resolve)
})
export const url='http://'+address+':'+http.address().port+'/'
export function closeLocal(){
 for(const socket of sockets)socket.close()
 for(const room of rooms.values())clearTimeout(room.timer)
 wss.close()
 http.close()
}
console.log('Local room test server on '+url)
