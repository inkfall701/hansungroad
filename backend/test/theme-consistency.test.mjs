import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const css=readFileSync(new URL('../ui12/hexa.css',import.meta.url),'utf8')
const marker='/* Shared, high-legibility surfaces.'
const theme=css.slice(css.indexOf(marker))
const color=name=>{
 const match=theme.match(new RegExp('--'+name+':(#[0-9a-f]{6})\\b','i'))
 assert.ok(match,'Missing colour '+name)
 return match[1]
}
const luminance=hex=>{
 const values=hex.slice(1).match(/../g).map(n=>parseInt(n,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
 return values[0]*.2126+values[1]*.7152+values[2]*.0722
}
const ratio=(a,b)=>(Math.max(luminance(a),luminance(b))+.05)/(Math.min(luminance(a),luminance(b))+.05)

test('공통 카드와 본문 색상은 밝은 배경에서도 충분한 대비를 유지한다',()=>{
 assert.ok(css.includes(marker))
 assert.equal(color('hx-surface-edge'),'#e8edf4')
 assert.equal(color('hx-surface-light'),'#f7f9fc')
 assert.match(theme,/--hx-surface:linear-gradient\(180deg,var\(--hx-surface-edge\) 0%,var\(--hx-surface-light\) 50%,var\(--hx-surface-edge\) 100%\)/)
 for(const surface of [color('hx-surface-edge'),color('hx-surface-light')])
  for(const ink of ['#0b1b3c',color('hx-copy'),color('hx-secondary'),'#9b3030','#214b91'])
   assert.ok(ratio(ink,surface)>=4.5,ink+' on '+surface)
 assert.ok(luminance(color('hx-surface-light'))>.85)
 assert.match(theme,/--grey87:var\(--hx-secondary\)/)
 assert.match(theme,/--my66-muted:var\(--hx-secondary\)/)
 assert.doesNotMatch(theme,/#94c0ff/i)
})

test('졸업학점 진행 막대와 범례의 세 색상은 같고 상태를 구분한다',()=>{
 const states=['earned','ongoing','planned']
 assert.equal(new Set(states.map(color)).size,3)
 for(const s of states)assert.ok(ratio(color(s),'#e1e9f4')>=3)
 assert.match(theme,/:is\(\.hub-bar i,\.hub-key i\)\{background:var\(--earned\)\}/)
 assert.match(theme,/\.hub-key span:nth-child\(2\) i\)\{background:var\(--ongoing\)\}/)
 assert.match(theme,/\.hub-key span:nth-child\(3\) i\)\{background:var\(--planned\)\}/)
})

test('블루 그레이 그라데이션은 네 가지 핵심 요약 카드에만 적용한다',()=>{
 const gradients=[...theme.matchAll(/([^{}]+)\{([^{}]+)\}/g)].filter(m=>/background(?:-image)?:var\(--hx-surface\)/.test(m[2])).map(m=>m[1].trim().replace(/\/\*[\s\S]*?\*\//g,'').trim())
 assert.deepEqual(gradients,['#main .hub .hub-credit','#main .program-summary','#main .credit-summary.grad-credit53','#main #simpreview>.sim-summary'])
 assert.equal([...theme.matchAll(/linear-gradient\(/g)].length,1)
 assert.match(theme,/@media screen and \(forced-colors:none\)/)
 assert.match(theme,/@media screen and \(forced-colors:active\)/)
 assert.doesNotMatch(theme,/\.w29-block|\.program-badge61|\.hxTile\.planned|\.hxTile\.doing/)
})

test('운영용 CSS 번들에 공통 테마가 포함된다',()=>{
 const {files}=JSON.parse(readFileSync(new URL('../dist/portal-web.json',import.meta.url),'utf8'))
 assert.ok(files['src/home.css'].includes(marker))
 assert.ok(files['src/home.css'].includes('--hx-surface-edge:'+color('hx-surface-edge')))
 assert.ok(files['src/home.css'].includes('--hx-surface-light:'+color('hx-surface-light')))
})
