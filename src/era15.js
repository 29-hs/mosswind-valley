// Dawn rules apply only to new worlds that chose a starting era.
const starts15=[
 ['打制石器','采集野果、围猎，围着火堆传授打制石器的手艺。','采集与狩猎','磨制石斧'],
 ['驯化谷物','沿河垦田，修渠灌溉，储存过冬的谷物。','开垦农田','烧制陶器'],
 ['铸造青铜','冶炼铜锡，用青铜农具和战斧巩固城邦。','兴修水渠','铸造铜器'],
 ['领地与城堡','依靠庄园供养骑兵，让城堡守卫领地。','经营庄园','建造水磨'],
 ['远洋航行','测绘海图，依托港口和商船积累财富。','扩建渔港','开辟商路'],
 ['蒸汽动力','直接从工厂和市场起步，执政后开放完整工业内阁。']
]
function eraPicker15(id,index){
 return '<div class="start15"><label for="'+id+'">开场时代</label><select id="'+id+'">'+options(starts15.map(([s],i)=>[i,stages[i]+' · '+s]),index)+'</select><p>'+starts15[index][1]+'</p></div>'
}
function bindEra15(id){
 const el=$(id)
 if(el)el.onchange=()=>{el.nextElementSibling.textContent=starts15[+el.value][1];if(id==='era15')ritual.era=+el.value}
}
function beginEra15(k){
 const w=S.continent
 if(!Number.isInteger(k)||!starts15[k])k=0
 w.dawn=k
 for(const n of w.states){
  n.culture=k;n.insight=techCost[k];n.path15=0
  n.grain=round(n.grain*(.55+.09*k));n.gold=round(n.gold*(.36+.128*k))
 }
 if(w.annals)w.annals.frames=[sample11(w)]
 w.milestones=[]
 worldLine('纪元',S.title+'从'+stages[k]+'启程。各地已经掌握'+starts15[k][0]+'。',-1)
}
const early15=n=>S.continent.dawn!=null&&n.culture<5
function ways15(n){
 return [[starts15[n.culture][2],'每日额外收获 '+(120+n.culture*40)+' 粮'],[starts15[n.culture][3],'每日额外获得 '+(55+n.culture*25)+' 金'],['传授技艺','每日加快 60% 研究进度']]
}
function path15(n,i){
 if(!early15(n)||!Number.isInteger(i)||i<0||i>2)return false
 n.path15=i
 return true
}
function harvest15(n){
 const i=n.path15
 if(i===0)n.grain=Math.min(60000,n.grain+120+n.culture*40)
 if(i===1)n.gold+=55+n.culture*25
}
function nextEra15(n,owned){
 if(S.continent.dawn==null)return
 if(n.culture===5&&n.cab){
  let m=n.cab
  owned.forEach((c,j)=>seedWorks15(c,j))
  seedStock15(n)
  m.next=day()+4;m.privateAt=day()+8;m.since=day()
  if(m.term)m.term=promise13(n)
 }
 const msg='迈入'+stages[n.culture]+'，建成'+discoveries[n.culture]+'。'
 if(n.cab)post13(n,'纪元',msg,true)
 if(here13(n)&&!summaryMode)toast(countryName(n.id)+msg)
}
function council15(n){
 const k=n.culture
 const pc=clamp(Math.floor(100*(n.insight-techCost[k])/(techCost[k+1]-techCost[k])),0,99)
 let timeline=starts15.map((v,i)=>'<span class="'+(i===k?'now':i<k?'past':'')+'">'+stages[i]+'</span>').join('')
 let paths=ways15(n).map(([name,s],i)=>btn13('path/'+i,'<b>'+name+'</b><small>'+s+'</small>',n.path15===i?'picked13':'')).join('')
 let events=n.cab.news.filter(a=>a[1]==='纪元').slice(0,4).map(a=>tip13('第 '+a[0]+' 天　'+a[2])).join('')
 return '<div class="top13">'+btn13('choose',flag13(n.id,40)+'<span><small>更换国家　⌄</small><b>'+countryName(n.id)+'</b></span>','brand13',false)+
 '<strong>'+stages[k]+'</strong>'+btn13('close','返回世界 ×','exit13')+'</div>'+
 '<div id="sheet13" class="council15"><div class="camp15"><div class="trail15">'+timeline+'</div>'+
 '<h2>'+seat(n.id).name+' · '+discoveries[k]+'</h2><p>'+starts15[k][1]+'</p>'+
 '<div class="two13">'+section13('领地近况',pair13('人口',fullNumber(inhabitants(n.id)))+pair13('储粮',fullNumber(n.grain))+pair13('国库',fullNumber(n.gold)+' 金')+pair13('军备',arms8[k])+pair13('民心',n.stability+'%'))+
 section13('下一步 · '+stages[k+1],pair13(discoveries[k+1],pc+'%')+bar13(pc)+tip13('各国独立积累知识。盟友的先进技术也能加速研究。进入工业时代后开放工厂、市场和议会。')+events)+'</div>'+
 section13('发展重心','<div class="ways15">'+paths+'</div>','择一持续生效，每日结算')+'</div></div>'+footer13(n)
}
