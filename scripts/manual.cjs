const fs=require('node:fs'),path=require('node:path')
const lines=fs.readFileSync(path.join(__dirname,'..','README.md'),'utf8').trim().split(/\r?\n/)
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const inline=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g,'<a href="$2" rel="noopener noreferrer" target="_blank">$1</a>')
const headings=lines.filter(s=>s.startsWith('## '))
let out='',code=false,list='',i=0
for(const s of lines){
 const kind=code?'':s.startsWith('- ')?'ul':/^\d+\. /.test(s)?'ol':''
 if(list!==kind){if(list)out+='</'+list+'>';if(kind)out+='<'+kind+'>';list=kind}
 if(s.startsWith('```')){out+=code?'</pre>':'<pre>';code=!code}
 else if(code)out+=esc(s)+'\n'
 else if(kind)out+='<li>'+inline(s.replace(/^(-|\d+\.) /,''))+'</li>'
 else if(s.startsWith('## '))out+='<h2 id="manualPart'+i+++'">'+inline(s.slice(3))+'</h2>'
 else if(s.startsWith('# '))out+='<h1>'+inline(s.slice(2))+'</h1><nav>'+headings.map((v,j)=>'<a href="#manualPart'+j+'">'+esc(v.slice(3))+'</a>').join('')+'</nav>'
 else if(s)out+='<p>'+inline(s)+'</p>'
}
module.exports=out+(list?'</'+list+'>':'')
