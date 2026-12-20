import test from 'node:test'
import assert from 'node:assert/strict'
import {Session,checkOrigin,validOperation} from '../worker/session.mjs'

test('allowed origins and command format',()=>{
 const page='https://29-hs.github.io'
 assert.ok(checkOrigin(page,page))
 assert.ok(!checkOrigin(page+'.example.com',page))
 assert.ok(validOperation({op:'set',args:[0,3]}))
 assert.ok(!validOperation({op:'claim',args:[0]}))
 assert.ok(!validOperation({op:'set',args:['a',1]}))
})

test('seats, order routing, duplicate commands, room lock and snapshots',async()=>{
 const sockets=[]
 const room=new Session({get:s=>s.info,set:(s,v)=>s.info=v,sockets:()=>sockets,save:async()=>{},alarm:async()=>{}})
 const emit=(s,data)=>room.handle(s,JSON.stringify(data))
 async function join(i,pass='ABCDEFGHJK'){
  const s={readyState:1,events:[],send(v){this.events.push(typeof v==='string'?JSON.parse(v):v)},close(){this.readyState=3}}
  sockets.push(s)
  await room.attach(s)
  await emit(s,{type:'hello',mode:i?'join':'create',v:14,token:i.toString(16).padStart(48,'0'),name:'旅人'+i,pass})
  return s
 }
 const host=await join(0),guest=await join(1),heir=await join(4)
 assert.equal((await join(2,'ZZZZZZZZZZ')).readyState,3)
 await emit(host,{type:'claim',country:0})
 await emit(guest,{type:'claim',country:0})
 assert.equal(room.identity(guest).country,-1)
 await emit(guest,{type:'claim',country:1})
 const order={type:'order',op:'set',args:[0,3],seq:1,country:1}
 await emit(guest,{...order,country:0})
 await emit(guest,order)
 await emit(guest,order)
 assert.deepEqual(host.events.filter(e=>e.type==='order'),[{...order,id:room.identity(guest).id}])
 await emit(host,{type:'lock',locked:true})
 assert.equal((await join(3)).readyState,3)
 const frame=new Uint8Array([14,0,0,0,1,0,0,0]).buffer
 await room.handle(host,frame)
 assert.equal(guest.events.at(-1),frame)
 await room.handle(guest,frame)
 assert.equal(guest.readyState,3)
 await emit(heir,{type:'standby',rev:1})
 await room.drop(host)
 assert.equal(room.identity(heir).host,true)
 assert.ok(heir.events.some(e=>e.type==='promote'&&e.rev===1))
 await emit(heir,{type:'close'})
 assert.equal(room.data,null)
})
