import assert from 'node:assert/strict'
import {test} from 'node:test'
import {readFileSync} from 'node:fs'
import {Script} from 'node:vm'
import {normalizeTargets22,trackTargetError22,simOwnerKey22,restoredTargets22} from '../ui12/track-sim.mjs'

const names={A:'A',B:'B',C:'C',D:'D'},p={id:'p',tracks:['A','B']}
test('트랙 한쪽 또는 양쪽 변경과 순서 교체를 허용한다',()=>{
 for(const pair of [['C','B'],['A','D'],['C','D'],['B','A']])assert.equal(trackTargetError22(p.tracks,pair,names),'')
 assert.deepEqual(p.tracks,['A','B'])
})
test('중복 트랙, 변경 없음, 미확인 트랙 및 빈 선택은 거부한다',()=>{
 for(const pair of [['A','B'],['C','C'],['C','Z'],[null,'B'],[],null])assert.ok(trackTargetError22(p.tracks,pair,names))
 assert.deepEqual(normalizeTargets22(p.tracks,['C','Z'],names),['C','B'])
})
test('이전 단일 트랙 초안과 두 트랙 초안 및 비교 결과를 복원한다',()=>{
 assert.deepEqual(restoredTargets22(p,{active:'p',simType:'track',simSlot:0,simTrack:'C'},names,'stamp'),['C','B'])
 assert.deepEqual(restoredTargets22(p,{active:'p',simType:'track',simTrack:'D'},names,'stamp'),['A','D'])
 assert.deepEqual(restoredTargets22(p,{active:'p',simType:'track',simResult:{tracks:['C','D'],simStamp:'stamp'}},names,'stamp'),['C','D'])
 assert.deepEqual(restoredTargets22(p,{active:'p',simOwner22:simOwnerKey22(p),simChoices22:['D','C']},names,'stamp'),['D','C'])
 assert.deepEqual(restoredTargets22({...p,id:'q'},{active:'p',simOwner22:simOwnerKey22(p),simChoices22:['D','C']},names,'stamp'),['A','B'])
 assert.deepEqual(restoredTargets22(p,{active:'p',simType:'track',simResult:{tracks:['C','D'],simStamp:'other'}},names,'stamp'),['A','B'])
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
