import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
const source=readFileSync(new URL('../src/era15.js',import.meta.url),'utf8')
test('era presets, subsistence policies and legacy saves',()=>{
 const n={grain:1000,gold:1000},w={states:[n]}
 const game={S:{continent:w,title:'苔风谷'},techCost:[0,32,84,159,265,418],stages:[],round:Math.round,worldLine(){}}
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
 game.beginEra15(5)
 assert.equal(n.insight,418)
 assert.equal(game.early(n),false)
 assert.equal(game.path15(n,1),false)
})
