import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {test} from 'node:test'

const js=readFileSync(new URL('../ui12/semester-grid.js',import.meta.url),'utf8')
const css=readFileSync(new URL('../ui12/hexa.css',import.meta.url),'utf8')
const marker=' workspaceViews.road=()=>{'
assert.ok(js.includes(marker))
function fixture(){
 const ctx={workspaceViews:{road:()=>''},document:{addEventListener(){}},
  catalog:{A:{name:'<과목>',cr:3},B:{name:'활동',cr:0,pt:50}},roadAttemptState:e=>({key:e.key}),status:e=>e.actual,
  roadUnit:c=>c.cr?c.cr+'학점':c.pt+'pt',unconfirmedEntry109:m=>m.unconfirmed,
  creditPlacement12:p=>p||{kind:'전기',credits:3},
  esc:s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 runInNewContext(js.replace(marker,'globalThis.stateView129={display129,legend129,tile};\n'+marker),ctx)
 return ctx.stateView129
}
test('로드맵 범례는 계획과 미이수를 독립적으로 표시한다',()=>{
 const {legend129}=fixture()
 const html=legend129(new Set())
 assert.match(html,/data-hx-legend="planned"[^>]*>.*수강 계획/)
 assert.match(html,/data-hx-legend="failed"[^>]*>.*미이수/)
 assert.equal((html.match(/data-hx-legend=/g)||[]).length,4)
 assert.doesNotMatch(html,/계획·미이수|data-hx-legend="review"|data-hx-legend="cancelled"/)
})
test('검증 보류·미확정은 미이수가 아니며 수강 취소도 분리한다',()=>{
 const {display129,legend129,tile}=fixture()
 const seen=new Set()
 for(const [key,actual,state,label] of [
  ['done','done','done','이수 완료'],['doing','doing','doing','수강 중'],
  ['planned','planned','planned','수강 계획'],['failed','failed','failed','미이수'],
  ['held','planned','review','검증 보류'],['pending','planned','review','결과 확인 필요'],
  ['failed','cancelled','cancelled','수강 취소']
 ]){
  assert.equal(display129(key,actual),state)
  const e={code:'A',id:'e',term:1,key,actual},before=JSON.stringify(e)
  const html=tile(e,{},seen)
  assert.ok(html.includes('data-hx-state="'+state+'"'))
  assert.ok(html.includes(label))
  assert.match(html,/&lt;과목&gt;/)
  assert.equal(JSON.stringify(e),before)
 }
 const legend=legend129(seen)
 assert.equal((legend.match(/data-hx-legend=/g)||[]).length,6)
 assert.match(legend,/data-hx-legend="review"/)
 assert.match(legend,/data-hx-legend="cancelled"/)
})
test('일반 과목에는 선택 계획의 이수구분과 인정 학점을 표시하고 주의 상태와 활동은 유지한다',()=>{
 const {tile}=fixture(),seen=new Set()
 const course=(key,p,extra={})=>tile({code:'A',key,actual:key,term:5,id:'a'},{...extra},seen,p)
 const p={kind:'전필',credits:3}
 assert.match(course('planned',p),/◇<\/span> 전필 · 3학점/)
 assert.match(course('doing',{kind:'전선',credits:2}),/◐<\/span> 전선 · 2학점/)
 assert.match(course('done',{kind:'교양필수',credits:2}),/✓<\/span> 교필 · 2학점/)
 assert.match(course('done',{...p,outside:true}),/일선 · 3학점/)
 assert.match(course('planned',p,{outsideElectives:[{code:'A'}]}),/일선 · 3학점/)
 assert.match(course('planned',p,{unconfirmed:true}),/전필 · 3학점<\/small><small>개설 미확정/)
 assert.doesNotMatch(course('held',p),/전필/)
 assert.doesNotMatch(course('failed',p),/전필/)
 const activity=tile({code:'B',key:'planned',term:5,id:'b'},{},seen,p)
 assert.match(activity,/수강 계획 · 50pt/)
})
test('범례와 실제 과목 카드가 동일한 상태 스타일을 공유한다',()=>{
 assert.match(css,/:is\(\.hxKey-mark,\.hxTile\)\[data-hx-state\]\{background:var\(--state-wash\);color:var\(--state-ink\);border:var\(--state-border\)/)
 for(const state of ['done','doing','planned','failed','review','cancelled']){
  const rule=css.match(new RegExp('\\[data-hx-state="'+state+'"\\]\\{([^}]+)\\}'))?.[1]
  assert.ok(rule)
  assert.match(rule,/--state-wash:/)
  assert.match(rule,/--state-edge:/)
 }
 assert.match(css,/\[data-hx-state="planned"\]\{[^}]*#fff;[^}]*dashed/)
 assert.match(css,/\[data-hx-state="failed"\]\{[^}]*#fff3f1;[^}]*#b9463b/)
})
test('운영 번들에 새 범례와 공통 상태 색상이 포함된다',()=>{
 const {files}=JSON.parse(readFileSync(new URL('../dist/portal-web.json',import.meta.url),'utf8'))
 assert.ok(files['src/home.js'].includes('function legend129(seen)'))
 assert.ok(files['src/home.js'].includes('data-hx-legend='))
 assert.ok(files['src/home.css'].includes('.hxKey-mark'))
})

test('큰 숫자는 인정 학점과 일치하고 활동·미이수·보류·취소에는 표시하지 않는다',()=>{
 const {tile}=fixture()
 const render=(key,credits,code='A',actual=key)=>tile({code,key,actual,term:1,id:'x'},{},new Set(),{kind:'전필',credits})
 for(const key of ['done','doing','planned']){
  assert.match(render(key,2),/class="hxCreditMark" aria-hidden="true">2<\/i>.*전필 · 2학점/)
 }
 for(const html of [render('done',0),render('planned',null),render('done',3,'B'),render('failed',3),render('held',3),render('pending',3),render('failed',3,'A','cancelled')]){
  assert.doesNotMatch(html,/hxCreditMark/)
 }
})
