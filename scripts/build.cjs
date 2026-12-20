const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const root=path.resolve(__dirname,'..')
const get=file=>fs.readFileSync(path.join(root,'src',file),'utf8').replace(/^\uFEFF/,'').replaceAll('\r\n','\n')
let js=[]
let body=get('index.html').replace('<!--manual16-->',()=>require('./manual.cjs'))
 .replace(/<link rel="stylesheet" href="([\w.-]+)">/g,(_,name)=>'<style>\n'+get(name)+'\n</style>')
 .replace(/<script src="([\w.-]+)"><\/script>/g,(_,name)=>{
  let source=get(name)
  if(/<\/script/i.test(source))throw Error('Unexpected script terminator in '+name)
  js.push(source)
  return '<script>\n'+source+'\n</script>'
 })
new vm.Script(js.join('\n;\n'))
if(/<script src=|<link rel="stylesheet"/.test(body))throw Error('Unbundled resources')
fs.mkdirSync(path.join(root,'docs'),{recursive:true})
fs.writeFileSync(path.join(root,'docs','index.html'),body)
fs.writeFileSync(path.join(root,'docs','.nojekyll'),'')
console.log(js.length+' source scripts, '+Buffer.byteLength(body)+' bytes, docs/index.html')
