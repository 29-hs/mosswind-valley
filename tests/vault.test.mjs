import test from 'node:test'
import assert from 'node:assert/strict'
import {vaultFetch,vaultAlarm,job,govern} from '../worker/vault.mjs'
test('clock limits and validates each economy',()=>{
 assert.throws(()=>job([[9,-3,0]],0,1))
 let v=job(Array.from({length:64},()=>[10,10,2]),0,123)
 govern(v,3600000);assert.equal(v.turn,1)
 govern(v,3600000);assert.equal(v.turn,1)
 govern(v,720*3600000);assert.equal(v.turn,168)
 assert.ok(v.board[0][5]>0)
})
test('vault splits and restores opaque bytes, refuses overwrite and supports deletion',async()=>{
 const m=new Map()
 const db={get:k=>Array.isArray(k)?new Map(k.map(t=>[t,m.get(t)])):m.get(k),put:values=>Object.entries(values).forEach(([k,v])=>m.set(k,v)),deleteAll:()=>m.clear(),deleteAlarm(){},setAlarm(){}}
 const body=new Uint8Array(220100);body[200001]=124
 const req=method=>new Request('https://server/vault17',{method,...(method==='POST'?{body,headers:{'Content-Length':body.length}}:{})})
 assert.equal((await vaultFetch(db,req('POST'))).status,201)
 assert.equal((await vaultFetch(db,req('POST'))).status,409)
 assert.deepEqual(new Uint8Array(await (await vaultFetch(db,req('GET'))).arrayBuffer()),body)
 await vaultFetch(db,req('DELETE'));assert.equal(m.size,0)
})
