import assert from 'node:assert/strict'
import {test} from 'node:test'
import {readFileSync} from 'node:fs'
import {Script,runInNewContext} from 'node:vm'
import {normalizeTargets22,trackTargetError22} from '../ui12/track-sim.mjs'

const names={A:'A',B:'B',C:'C',D:'D'},p={id:'p',tracks:['A','B']}
test('트랙 한쪽 또는 양쪽 변경과 순서 교체를 허용한다',()=>{
 for(const pair of [['C','B'],['A','D'],['C','D'],['B','A']])assert.equal(trackTargetError22(p.tracks,pair,names),'')
 assert.deepEqual(p.tracks,['A','B'])
})
test('중복 트랙, 변경 없음, 미확인 트랙 및 빈 선택은 거부한다',()=>{
 for(const pair of [['A','B'],['C','C'],['C','Z'],[null,'B'],[],null])assert.ok(trackTargetError22(p.tracks,pair,names))
 assert.deepEqual(normalizeTargets22(p.tracks,['C','Z'],names),['C','B'])
})
test('트랙 선택은 학생 정보로 시작하고 같은 화면에서만 수동 선택을 유지한다',()=>{
 const {files}=JSON.parse(readFileSync(new URL('../dist/portal-web.json',import.meta.url),'utf8'))
 const s=files['src/core.js']
 const state={profile:{track1:'A',track2:'B'},uiDraft:{active:p.id,simType:'track',simTrack:'D',simChoices22:['D','C'],simResult:{tracks:['D','C']}}}
 const ctx={state,simState22:null,simOwner22:null,simChoices22:null,trackNames:names,simResult:state.uiDraft.simResult,simType:'track',esc:String}
 runInNewContext(s.slice(s.indexOf('function normalizeTargets22('),s.indexOf("'use strict';",s.indexOf('function simFields22('))),ctx)
 const selected=plan=>Array.from(ctx.simFields22(plan).matchAll(/<option value="([^"]+)" selected/g),m=>m[1])
 assert.deepEqual(selected(p),['A','B'])
 assert.equal(ctx.simResult,null)
 ctx.simChoices22=['D','C']
 ctx.simResult={tracks:['D','C']}
 assert.deepEqual(selected(p),['D','C'])
 assert.ok(ctx.simResult)
 ctx.simOwner22=null
 assert.deepEqual(selected(p),['A','B'])
 assert.deepEqual(selected({id:'q',tracks:['C','D']}),['A','B'])
 state.profile={track1:'D',track2:'C'}
 assert.deepEqual(selected(p),['D','C'])
 state.profile={}
 assert.deepEqual(selected(p),['A','B'])
 ctx.trackNames={'글로컬역사':'글로컬역사','역사문화큐레이션':'역사문화큐레이션'}
 const history=ctx.simFields22({id:'history',tracks:['글로컬역사','역사문화큐레이션']})
 assert.match(history,/value="글로컬역사" selected>글로컬역사 \(모집 중지\)/)
 assert.match(history,/value="역사문화큐레이션" selected>역사문화큐레이션 \(구 글로컬역사\)/)
 assert.deepEqual(p.tracks,['A','B'])
 assert.doesNotMatch(s,/active:state\.active,simType,simChoices22/)
})
test('배포용 core에 독립 선택, 중복 검증, 원본 복제가 들어 있다',()=>{
 const {files}=JSON.parse(readFileSync(new URL('../dist/portal-web.json',import.meta.url),'utf8'))
 const s=files['src/core.js']
 new Script(s)
 assert.match(s,/function simFields22\(p\)/)
 assert.match(s,/\$\('simtrack1'\)\?\.value,\$\('simtrack2'\)\?\.value/)
 assert.match(s,/b\.tracks=\[\.\.\.chosen\]/)
 assert.ok(s.includes("if(simType==='track')")&&s.includes('trackTargetError22(p.tracks,chosen,trackNames)'))
 assert.ok(!s.includes('id="simslot"'))
})
