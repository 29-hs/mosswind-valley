let skipRun=null,playPast=false,nextHistoryStep=0
function timePanel(w){
 let n=S.laws.length
 return `<div class="stateHero" style="--hue:#ffcc80"><strong>第 ${Math.floor(seasonNumber()/4)+1} 年 · ${seasons[phase()]}季</strong><br>第 ${day()} 天 · 本季第 ${seasonDay()+1} 天　${ageTitle()}</div>
 ${cta("world","fork","完整时间节点与平行世界")}
 <h3>让世界自行演化</h3><p>推演时居民照常生活，国家继续征战，未回应的祈祷会随时间过去。你可以随时停下。结束后世界会自动保存，并暂停供你查看变化。</p>
 ${cta('skip',n-seasonDay(),'推演至下季 · '+(n-seasonDay())+' 天',true)}
 ${cta('skip',4*n,'推演一年 · '+4*n+' 天')}
 ${cta('skip',20*n,'推演五年 · '+20*n+' 天')}
 ${action('export','先导出一份存档')}
 <h3>回看历史</h3><p>已有 ${w.changes.length} 次城池易主可供回看。可拖动时间轴，也可以按播放键重演国界变化。</p>
 ${cta('world','epochs','回放国界与迁都')}
 ${w.journey?'<div class="notice">'+w.journey+'</div>':''}`
}
function startSkip(days){
 if(skipRun||epochIndex>=0||!Number.isInteger(days)||days<1||days>280)return
 let w=S.continent
 cancelAmbient18()
 if(S.rate)prevRate=S.rate
 S.rate=0;motion=null;watchShip=-1;accum=0;openPanel('');save()
 skipRun={prior:sample11(w),at:S.time,days,end:S.time+days*1440,pop:peopleOf(w.cities),rev:w.revision,ships:w.ocean.arrivals,states:territoryCount(),stopping:false}
 summaryMode=true;$('timeveil').hidden=false;$('toast').hidden=true
 $('flightHint').textContent='即将推演 '+days+' 天';$('flightBar').value=0;$('flashStory').textContent=''
 requestAnimationFrame(runDays)
}
function runDays(){
 let a=skipRun,w=S.continent
 if(!a)return
 let t=performance.now()
 try{
  while(S.time<a.end&&!a.stopping&&performance.now()-t<28){
   let limit=Math.min(S.time+180,a.end)
   while(S.time<limit)tick()
  }
 }catch(err){a.stopping=true;console.error(err)}
 $('flightHint').textContent='第 '+day()+' 天　·　'+seasons[phase()]+'季　·　'+territoryCount()+' 国'
 $('flightBar').value=(S.time-a.at)/(a.end-a.at)
 $('flashStory').textContent=w.history[0]?.msg||''
 if(S.time<a.end&&!a.stopping){requestAnimationFrame(runDays);return}
 let delta=peopleOf(w.cities)-a.pop,elapsed=round((S.time-a.at)/1440*10)/10
 w.journey='从第 '+day(a.at)+' 天起推演 '+elapsed+' 天。有 '+(w.revision-a.rev)+' 次城池易主，'+fullNumber(w.ocean.arrivals-a.ships)+' 支船队抵港。现存 '+territoryCount()+' 国，世界人口'+(delta>=0?'增加 ':'减少 ')+fullNumber(Math.abs(delta))+' 人。'
 recap11(w,a.prior,'推演回顾')
 w.returned=''
 summaryMode=false;skipRun=null;worldTab='history';logMode='大事'
 last=performance.now();dirty=true;save();$('timeveil').hidden=true;if(a.hearth!=null)open12(a.hearth);else openPanel('world')
}
function toggleHistory(){
 let n=S.continent.changes.length
 if(!n)return
 if(!playPast&&epochIndex===n)reviewEpoch(0)
 playPast=!playPast;nextHistoryStep=performance.now()+400
 $('playPast').textContent=playPast?'Ⅱ':'▶'
}
function streamHistory(now){
 if(!playPast||epochIndex<0||now<nextHistoryStep)return
 let steps=S.continent.changes.length
 reviewEpoch(Math.min(steps,epochIndex+1))
 nextHistoryStep=now+clamp(18000/steps,115,750)
 if(epochIndex>=steps)toggleHistory()
}
