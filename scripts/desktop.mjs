import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { spawn } from 'node:child_process'
const addr='127.0.0.1',port=8790,base='http://'+addr+':'+port+'/'
const file=new URL('../docs/index.html',import.meta.url)
function open(){
 if(process.platform==='win32'&&process.argv.includes('--open'))spawn('explorer.exe',[base],{windowsHide:true,detached:true,stdio:'ignore'}).unref()
}
const server=createServer(async(req,res)=>{
 if(req.method==='POST'&&req.url==='/host'&&req.headers.host===addr+':'+port&&req.headers.origin===base.slice(0,-1)&&req.headers['content-type']==='application/json'&&Number(req.headers['content-length'])<1024){
  res.setHeader('Content-Type','application/json')
  try{
   let raw=''
   for await(const chunk of req)raw+=chunk
   const {control}=await import('./host.mjs')
   return res.end(JSON.stringify(await control(JSON.parse(raw))))
  }catch(e){return res.end(JSON.stringify({error:e.message.slice(0,140)}))}
 }
 if(req.headers.host!==addr+':'+port||req.method!=='GET'||req.url.split('?')[0]!=='/')return res.writeHead(404).end()
 try{res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Frame-Options':'DENY'}).end(await readFile(file))}
 catch{res.destroy()}
})
server.on('error',e=>{if(e.code!=='EADDRINUSE')throw e;open()})
server.listen(port,addr,()=>{console.log(base);open()})
