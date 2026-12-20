import { DurableObject } from 'cloudflare:workers'
import { Session, checkOrigin } from './session.mjs'

const response=(info,status=200)=>Response.json(info,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}})
export default {
 async fetch(request,env){
  const url=new URL(request.url)
  if(url.pathname==='/health')return response({ok:true,protocol:14,service:'mosswind',private:!!env.CREATE_KEY})
  if(request.method!=='GET'||request.headers.get('Upgrade')?.toLowerCase()!=='websocket')return response({error:'WebSocket required'},426)
  const route=/^\/v14\/([A-HJ-NP-Z2-9]{10})$/.exec(url.pathname)
  if(!route||url.search||!checkOrigin(request.headers.get('Origin'),env.PAGE_ORIGIN))return response({error:'Origin or path rejected'},403)
  if(env.JOIN_LIMIT){
   const result=await env.JOIN_LIMIT.limit({key:request.headers.get('CF-Connecting-IP')||'local'})
   if(!result.success)return response({error:'Too many connections'},429)
  }
  const id=env.ROOMS.idFromName(route[1])
  return env.ROOMS.get(id).fetch(request)
 }
}

export class ValleyRoom extends DurableObject {
 constructor(ctx,env){
  super(ctx,env)
  this.session=new Session({
   creationKey:env.CREATE_KEY||'',
   sockets:()=>ctx.getWebSockets(),
   get:s=>s.deserializeAttachment(),
   set:(s,v)=>s.serializeAttachment(v),
   save:async data=>{
    if(!data){await ctx.storage.deleteAll();await ctx.storage.deleteAlarm();return}
    await ctx.storage.put('room',data)
   },
   alarm:t=>ctx.storage.setAlarm(t)
  })
  ctx.blockConcurrencyWhile(async()=>{
   this.session.data=await ctx.storage.get('room')||null
  })
  ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping','pong'))
 }
 async fetch(){
  if(this.ctx.getWebSockets().length>=20)return response({error:'Room busy'},429)
  let pair=new WebSocketPair()
  this.ctx.acceptWebSocket(pair[1])
  await this.session.attach(pair[1])
  return new Response(null,{status:101,webSocket:pair[0]})
 }
 async webSocketMessage(s,data){await this.session.handle(s,data)}
 async webSocketClose(s,code){await this.session.drop(s);try{s.close(code===1000?1000:4000,'disconnected')}catch{}}
 async webSocketError(s){await this.session.drop(s)}
 async alarm(){await this.session.tidy()}
}
