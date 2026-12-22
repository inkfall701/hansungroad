import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {makeRules} from '../school.mjs'
import {progress} from '../guide.mjs'
const rules=makeRules(2025)
const catalog={},real=new Map(),tracks=['A','B']
const p={id:'main',tracks,entries:[],leave:[]}
const state={timelineBase:2025,profile:{entry:2025,current:4},history:[],plans:[p],active:'main'}
const ctx={catalog,state,campusStore:{real,data:{rules:{2025:rules}}},hexaPct:(x,n)=>Math.min(100,100*x/n)}
runInNewContext(readFileSync(new URL('../ui12/rules.js',import.meta.url),'utf8'),ctx)
function course(base,cr,ts=[],area=''){
 const id='c'+real.size
 catalog[id]={id,base,cr,tracks:ts}
 real.set(id,{code:id,area,credits:cr,tracks:ts,catalogYear:2026,offeredTerms:['FALL'],kind:'COURSE'})
 return id
}
test('2025 cohort and distinct areas, track thresholds and shared course',()=>{
 assert.deepEqual([rules.minTotalCredits,rules.minBasic,rules.distribution,rules.minAreas,rules.trackMin,rules.majorBasic,rules.majorRequired,rules.minPoints],[130,13,15,4,39,3,15,800])
 const keys=[course('교필',13),course('선필교',6,[],'인문'),course('선필교',3,[],'사회'),course('선필교',3,[],'융합'),course('선필교',1,[],'예술'),course('전기',3,['A']),course('전선',12,['A']),course('전기',3,['B']),course('전선',6,['B']),course('전필',3,tracks)]
 const m={doneCodes:keys,codes:keys,audit:{done:new Map(keys.map(k=>[k,{term:4}])),accepted:new Map()}}
 const a=ctx.details12(p,m).now
 assert.deepEqual([a.basic,a.dist,a.areas.size,...a.tracks.map(t=>t.total)],[13,13,4,15,9])
 const rows=['general','track1','track2'].map(id=>({id,actualRatio:100,projectedRatio:100,target:39}))
 keys.push(course('전선',24,['A']),course('선필교',2,[],'예술'))
 ctx.adjust12({m,p,rows,basis:true})
 assert.equal(rows[1].earned,39);assert.equal(rows[1].subMissing,true);assert.equal(rows[1].actualRatio,100);assert.equal(rows[1].status,"부족")
 real.get(keys[4]).area='인문';real.get(keys.at(-1)).area='인문'
 ctx.adjust12({m,p,rows,basis:true})
 assert.equal(rows[0].status,"부족")
})
test('future year never inherits previous autumn confirmation',()=>{
 const id=course('전선',3,['A'])
 assert.equal(ctx.availability12(id,4),'')
 assert.equal(ctx.availability12(id,6),'개설 미확정')
 const input=structuredClone(state);input.plans[0].entries=[{code:id,term:6}]
 assert.equal(progress(input,[real.get(id)],rules).projected,0)
})
