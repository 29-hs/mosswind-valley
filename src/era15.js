const starts15=eras16.map(a=>[a[1],a[4],a[5],a[6]])
function eraPicker15(id,index){
 return '<div class="start15"><label for="'+id+'">开场时代</label><select id="'+id+'">'+options(starts15.map(([s],i)=>[i,stages[i]+' · '+s]),index)+'</select><p>'+starts15[index][1]+'</p><label '+(index?'hidden':'')+'><input type="checkbox" '+(id==='era15'&&ritual?.tribal?'checked':'')+' id="'+id+'Tribe"> 氏族开局 · 从营地逐步立国</label></div>'
}
function bindEra15(id){
 const el=$(id)
 if(el)el.onchange=()=>{el.nextElementSibling.nextElementSibling.hidden=+el.value!==0;el.nextElementSibling.textContent=starts15[+el.value][1];if(id==='era15')ritual.era=+el.value}
}
function beginEra15(k){
 const w=S.continent
 if(!Number.isInteger(k)||!starts15[k])k=0
 w.dawn=k
 for(const n of w.states){
  n.culture=k;n.insight=techCost[k];n.path15=0;n.civ=newCivil16(n)
  n.grain=round(n.grain*(.55+.45*Math.min(1,k/7)));n.gold=round(n.gold*(.36+.64*Math.min(1,k/7)))
 }
 if(w.annals)w.annals.frames=[sample11(w)]
 w.milestones=[]
 worldLine('纪元',S.title+'从'+stages[k]+'启程。各地已经掌握'+starts15[k][0]+'。',-1)
}
const early15=n=>S.continent.dawn!=null&&n.culture<7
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
 if(n.culture===7&&n.cab&&n.civ.peak<7){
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
function founding18(n){
 if(!S.continent.plus.tribes)return ''
 const c=seat(n.id)
 if(!n.dev.born){
  const pending=[]
  if(n.culture<1)pending.push('进入农业时代')
  if(c.urban<740)pending.push('营地再增加 '+(740-c.urban)+' 人')
  if(n.grain<100)pending.push('再储备 '+(100-n.grain)+' 粮')
  return section13('氏族立国',pair13('营地人口',c.urban+' / 740')+pair13('立国储粮',n.grain+' / 100')+tip13(pending.length?'还需'+pending.join('、')+'。':'条件已满足，将在下一次日结时检查立国。'))
 }
 const sites=landsOf(n.id),next=sites.find(c=>c.outpost)
 return section13('第 '+n.dev.born+' 天立国',pair13('定居城市',cities18(sites)+' / '+sites.length)+tip13(next?'下一个定居点是'+next.name+'，需要 70 粮，每天至多开拓一地。':'境内所有地区均已定居。'))
}
function council15(n){
 const k=n.culture
 const pc=clamp(Math.floor(100*(n.insight-techCost[k])/(techCost[k+1]-techCost[k])),0,99)
 let timeline=starts15.slice(0,8).map((v,i)=>'<span class="'+(i===k?'now':i<k?'past':'')+'">'+stages[i]+'</span>').join('')
 let paths=ways15(n).map(([name,s],i)=>btn13('path/'+i,'<b>'+name+'</b><small>'+s+'</small>',n.path15===i?'picked13':'')).join('')
 let events=n.cab.news.filter(a=>a[1]==='纪元').slice(0,4).map(a=>tip13('第 '+a[0]+' 天　'+a[2])).join('')
 return '<div class="top13">'+btn13('choose',flag13(n.id,40)+'<span><small>更换国家　⌄</small><b>'+countryName(n.id)+'</b></span>','brand13',false)+
 '<strong>'+stages[k]+'</strong>'+btn13('close','返回世界 ×','exit13')+'</div>'+
 '<div id="sheet13" class="council15"><div class="camp15"><button data-hub="open/0">世界中心 · 居民与发展</button><div class="trail15">'+timeline+'</div>'+
 '<h2>'+seat(n.id).name+' · '+discoveries[k]+'</h2><p>'+starts15[k][1]+'</p>'+founding18(n)+
 '<div class="two13">'+section13('领地近况',pair13('人口',fullNumber(inhabitants(n.id)))+pair13('储粮',fullNumber(n.grain))+pair13('国库',fullNumber(n.gold)+' 金')+pair13('军备',arms8[k])+pair13('民心',n.stability+'%'))+
 section13('下一步 · '+stages[k+1],pair13(discoveries[k+1],pc+'%')+bar13(pc)+tip13('各国独立积累知识。盟友的先进技术也能加速研究。进入蒸汽时代后开放工厂、市场和议会。')+events)+'</div>'+
 section13('发展重心','<div class="ways15">'+paths+'</div>','择一持续生效，每日结算')+panel16(n)+'</div></div>'+footer13(n)
}
