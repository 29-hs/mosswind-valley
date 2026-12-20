// Only the host applies validated cabinet orders. The relay supplies the acting seat.
function occupant14(country){return net14?.peers.find(p=>p.country===country&&country>=0)}
function mySeat14(){return net14?.peers.find(p=>p.id===net14.id)}
function human14(n){
 if(net14?.active&&net14.authority)return !!occupant14(n.id)
 return S.continent.market?.player===n.id
}
function asAuthority14(fn){
 const room=net14
 room.authority=true
 try{return fn()}finally{room.authority=false}
}
const orders14=new Set(['build','first','yescancel','private','method','aid','deal','stopDeal','set','loan','repay','answer','coalition','bill','hear','research','gift','treaty','ban','armistice','pressure','play','shut'])
function submitDesk14(action){
 let h=desk13,r=net14,actor=mySeat14(),[op,s,t]=action.split('/'),a=+s,b=+t
 if(op==='resume'){if(actor?.country>=0)openGov13(actor.country);return true}
 if(op==='take'||op==='release'){
  if(!r.online||!r.active)return tell14('请等待同步完成。'),true
  const country=op==='take'?h.pick:-1
  if(country===actor?.country){if(country>=0)openGov13(country);return true}
  if(country>=0&&occupant14(country)){tell14('这个国家已有执政者。');return true}
  r.enter=country
  send14({type:'claim',country})
  return true
 }
 if(['step','auto','stop'].includes(op)){advance14(op==='step'?a:op==='auto'?-1:0);return true}
 if(!orders14.has(op))return false
 let n=nation(h.pick),m=n.cab
 if(h.pick!==actor?.country)return true
 let args
 switch(op){
  case 'build':case 'shut':
   if(op==='shut'&&h.shut!==h.city*12+h.plant)return true
   args=[h.city,h.plant];h.shut=-1;break
  case 'first':case 'yescancel':{
   let q=m.queues[a];if(!q)return true
   args=[a,q.id,q.k];h.cancel=-1;break
  }
  case 'method':args=[h.plant,a];break
  case 'aid':args=[h.plant,1-m.aid[h.plant]];break
  case 'private':args=[Number(!m.auto)];break
  case 'deal':args=[h.peer,h.good,h.qty,Number(h.buy)];break
  case 'set':args=[settings13.findIndex(([key])=>key===s),b];break
  case 'loan':case 'repay':args=[];break
  case 'answer':args=[a,m.petition?.end];break
  case 'bill':args=[a,b];break
  case 'gift':case 'treaty':case 'ban':case 'armistice':args=[h.target];break
  case 'pressure':args=[h.target,a];break
  case 'play':args=[s==='peace'?0:1,playFor13(n.id)?.no];break
  default:args=[a]
 }
 order14(op,args)
 return true
}
function order14(op,args){
 let r=net14,actor=mySeat14()
 if(!r?.online||!r.active||!r.peers.some(p=>p.host&&p.online))return tell14('连接中断，指令未发送。')
 if(!actor||actor.country<0||args.some(x=>!Number.isInteger(x)))return tell14('请先选择执政国并检查条件。')
 send14({type:'order',op,args,country:actor.country,seq:++r.seq})
}
function proposal14(n,other,op,args){
 let r=net14,m=n.cab
 if(!occupant14(other.id)?.online)return [false,'对方尚未重连。']
 if(r.offers.some(p=>p.from===n.id&&p.to===other.id&&p.op===op))return [false,'已经发送提议，等候对方回应。']
 if(r.offers.filter(p=>p.from===n.id).length>=4)return [false,'最多同时提出四项提议。']
 let text=op==='deal'?countryName(n.id)+'希望每天向你'+(args[3]?'购买':'出售')+args[2]+' 批'+goods13[args[1]]+'，按两国均价结算。':countryName(n.id)+'提议互免关税 28 天。'
 r.offers.push({id:++r.serial,from:n.id,to:other.id,op,args,text,end:day()+5})
 return [true,'提议已发送，对方同意后生效。']
}
function cleanOffers14(){
 let r=net14
 r.offers=r.offers.filter(p=>p.end>day()&&occupant14(p.from)&&occupant14(p.to)&&nation(p.from).capital>=0&&nation(p.to).capital>=0)
}
function enact14(n,op,args,agreed=false){
 const fail=[false,'条件已变化，请重新检查资金、席位和物资。']
 if(!n||n.capital<0||!occupant14(n.id)||!Array.isArray(args)||!args.every(Number.isSafeInteger))return fail
 let r=net14,m=n.cab,[i,j,k,z]=args,ok=message=>[true,message],valid=(v,l)=>Number.isInteger(v)&&v>=0&&v<l,updated=m.news[0]
 let other=valid(i,64)?nation(i):null,partner=other&&other!==n&&other.capital>=0&&peers13(n).includes(i)
 if(!here13(n))return fail
 if(op==='set'&&i===settings13.length+2){
  if(j===10)return paintStar17(...args.slice(2))
  const out=act17(n,args.slice(1));if(out[0])achieve17(S.continent);return out
 }
 if(op==='set'&&i===settings13.length+1)return command16(n,j)
 if(early15(n))return op==='set'&&i===settings13.length&&path15(n,j)?ok('发展重心已调整。'):fail
 switch(op){
  case 'build':
   if(!valid(i,S.continent.cities.length)||!valid(j,12)||!addPlant13(n,province(i),j))return fail
   break
  case 'shut':
   if(!valid(i,S.continent.cities.length)||!valid(j,12)||!retireWorks13(n,province(i),j))return fail
   break
  case 'first':case 'yescancel':
   if(!m.queues[i]||m.queues[i].id!==j||m.queues[i].k!==k)return fail
   if(op==='first'){m.queues.unshift(...m.queues.splice(i,1));return ok('施工顺序已更新。')}
   cancelPlant13(n,i);break
  case 'private':
   if(!valid(i,2))return fail
   m.auto=!!i;return ok(i?'已开放民间投资。':'已暂停民间投资。')
  case 'method':
   if(!valid(i,10)||!valid(j,3)||j&&!m.tech.includes(j===1?0:6))return fail
   m.method[i]=j;return ok('下个结算日调整生产方式。')
  case 'aid':
   if(!valid(i,10)||!valid(j,2))return fail
   m.aid[i]=j;return ok(j?'开始补贴企业。':'补贴已停止。')
  case 'set':{
   let lever=settings13[i]
   if(!lever||!valid(j,lever[2].length))return fail
   m[lever[0]]=j;return ok(lever[1]+'调整为'+lever[2][j]+'。')
  }
  case 'loan':
   if(m.credit+1000>borrowLimit13(m))return fail
   m.credit+=1000;pay13(n,1000,1);return ok('发行 1,000 金国债。')
  case 'repay':{
   let sum=Math.min(1000,m.credit)
   if(!sum||n.gold<sum)return fail
   m.credit-=sum;pay13(n,-sum,1);return ok('已偿还 '+sum+' 金。')
  }
  case 'answer':
   if(!valid(i,2)||m.petition?.end!==j||!m.petition)return fail
   respond13(n,i);break
  case 'coalition':
   if(!valid(i,5))return fail
   amend13(n,i);break
  case 'bill':
   if(!valid(i,5)||!valid(j,laws13[i][1].length))return fail
   propose13(n,i,j);break
  case 'hear':
   if(!valid(i,5))return fail
   lobby13(n,i);break
  case 'research':
   if(!valid(i,8)||m.tech.includes(i)||!science13[i][2].every(v=>m.tech.includes(v)))return fail
   m.studies??=empty13(8)
   if(m.topic>=0)m.studies[m.topic]=m.science
   m.science=m.studies[i];m.topic=i
   return ok('正在研究「'+science13[i][0]+'」。')
  case 'stopDeal':
   if(!myDeals13(n.id).some(q=>q.no===i))return fail
   endDeal13(n,i);break
  case 'deal':case 'treaty':
   if(!partner||!canPass13(passage13(n.id,i)))return fail
   if(op==='deal'&&(!valid(j,10)||![3,8,16].includes(k)||!valid(z,2)||myDeals13(n.id).length>=m.capacity||myDeals13(i).length>=other.cab.capacity))return fail
   if(op==='treaty'&&(compact13(n.id,i)||pairOf(n.id,i).trust<15||m.power<15))return fail
   if(!agreed&&occupant14(i))return proposal14(n,other,op,args)
   if(op==='deal'){
    if(!signDeal13(n.id,i,j,k,!!z))return fail
   }else diplomats13(n,i,'treaty')
   if(agreed)post13(other,'签约',countryName(n.id)+'与我国签订了'+(op==='deal'?goods13[j]+'贸易合同。':'互市协定。'),true)
   break
  case 'respond':{
   let offer=r.offers.find(v=>v.id===i&&v.to===n.id&&day()<v.end)
   if(!offer||!valid(j,2))return fail
   let first=nation(offer.from)
   r.offers=r.offers.filter(v=>v!==offer)
   let accepted=j&&enact14(first,offer.op,offer.args,true)[0]
   let line=countryName(n.id)+(accepted?'同意了提议。':j?'同意时条件已变化，提议作废。':'婉拒了提议。')
   post13(first,'回函',line)
   return ok(accepted?'协定已生效。':j?'条件已变化，提议作废。':'已婉拒。')
  }
  case 'gift':if(!partner)return fail;diplomats13(n,i,op);break
  case 'armistice':case 'ban':if(!partner)return fail;warDecision13(n,i,op);break
  case 'pressure':if(!partner||![1,2].includes(j)||!contest13(n,other,j))return fail;break
  case 'play':{
   let q=playFor13(n.id)
   if(!q||!valid(i,2)||q.no!==j||i===1&&n.id!==q.from)return fail
   settlePlay13(q,i?'withdraw':'peace',n);break
  }
  default:return fail
 }
 return m.news[0]===updated?fail:ok(m.news[0][2])
}
