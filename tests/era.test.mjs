import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
const source=readFileSync(new URL('../src/civil16.js',import.meta.url),'utf8')+'\n'+readFileSync(new URL('../src/era15.js',import.meta.url),'utf8')
test('era presets, subsistence policies and legacy saves',()=>{
 const n={grain:1000,gold:1000},w={states:[n]}
 const game={S:{continent:w,title:'苔风谷'},round:Math.round,worldLine(){}}
 vm.runInNewContext(source+'\nthis.early=early15',game)
 assert.equal(game.early(n),false)
 game.beginEra15(0)
 assert.equal(game.early(n),true)
 assert.equal(n.culture,0)
 game.harvest15(n)
 assert.equal(n.grain,670)
 assert.equal(game.path15(n,4),false)
 assert.equal(game.path15(n,1),true)
 game.harvest15(n)
 assert.equal(n.gold,415)
 game.beginEra15(7)
 assert.equal(n.insight,518)
 assert.equal(game.early(n),false)
 assert.equal(game.path15(n,1),false)
})
test('migrates saved countries, history and other planets only once',()=>{
 const game={clamp:(x,a,b)=>Math.min(b,Math.max(x,a))}
 vm.runInNewContext(source,game)
 const w={dawn:5,states:[{culture:5,insight:527}],milestones:[{level:7}],annals:{frames:[{data:[[0,0,0,0,0,0,0,8]]}]},nine:{stars:[{tech:3,tribes:[{tech:6}]}]}}
 game.upgrade16(w);game.upgrade16(w)
 assert.equal(w.dawn,7)
 assert.equal(w.states[0].culture,7)
 assert.equal(w.states[0].insight,586.5)
 assert.equal(w.milestones[0].level,11)
 assert.equal(w.annals.frames[0].data[0][7],15)
 assert.equal(w.nine.stars[0].tribes[0].tech,8)
})
test('20 playable eras, research paths and expeditions',()=>{
 const game={S:{continent:{nine:{stars:[]}}},day:()=>1}
 vm.runInNewContext(source+'\nthis.names=stages',game)
 assert.equal(new Set(game.names).size,20)
 const n={culture:14,gold:6000,capital:1}
 n.civ=game.newCivil16(n)
 assert.equal(game.command16(n,5)[0],false)
 assert.equal(game.command16(n,4)[0],true)
 assert.equal(n.civ.branch,4)
 n.culture=19
 assert.equal(game.command16(n,7)[0],true)
 assert.equal(n.gold,1000)
 assert.equal(n.civ.end,6)
 assert.equal(game.command16(n,7)[0],false)
})
