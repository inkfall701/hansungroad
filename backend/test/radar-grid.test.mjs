import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import {runInNewContext} from 'node:vm'

const read=path=>readFileSync(new URL(path,import.meta.url),'utf8')
const source=read('../ui11/views.js'),css=read('../ui11/style.css')
test('육각형 100% 경계, 내부 20% 간격 눈금 및 여섯 축을 구분한다',()=>{
 const start=source.indexOf('function radar(model){')
 const end=source.indexOf("document.addEventListener('submit'",start)
 assert.ok(start>=0&&end>start)
 const labels=['교양필수','선필교','제1트랙','제2트랙','일선·일교','비교과 포인트']
 const rows=labels.map((_,i)=>({earned:Math.min(10,i*2),expected:Math.min(10,i*2+1),target:10}))
 const before=JSON.stringify(rows)
 const radar=runInNewContext(source.slice(start,end)+'\nradar',{labels,values:()=>rows,hexHint110:()=>''})
 const markup=radar(null),grid=markup.match(/<g class="radar-grid132"[^>]*>(.*?)<\/g>/s)?.[1]||''
 const rings=[...grid.matchAll(/<polygon class="(radar-\w+132)" points="([^"]+)"/g)]
 assert.equal(rings.length,5)
 assert.equal(rings.filter(x=>x[1]==='radar-boundary132').length,1)
 assert.equal(rings.filter(x=>x[1]==='radar-ring132').length,4)
 assert.ok(rings.every(x=>x[2].split(' ').length===6))
 assert.equal((grid.match(/class="radar-axis132"/g)||[]).length,6)
 assert.match(markup,/<g class="earned"><polygon/)
 assert.match(markup,/<g class="expected"><polygon/)
 assert.equal(JSON.stringify(rows),before)
})
test('외곽선은 배경과 3:1 이상의 대비를 유지하고 작은 화면에서 가늘어지지 않는다',()=>{
 const luminance=hex=>{
  const v=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4)
  return .2126*v[0]+.7152*v[1]+.0722*v[2]
 }
 const ratio=(a,b)=>(Math.max(luminance(a),luminance(b))+.05)/(Math.min(luminance(a),luminance(b))+.05)
 const color=cls=>css.match(new RegExp('\\.'+cls+'\\{stroke:(#[0-9a-f]{6});'))?.[1]
 const outer=color('radar-boundary132'),inner=color('radar-ring132')
 for(const bg of ['#dee7f2','#dde7f1','#ffffff']){
  assert.ok(ratio(outer,bg)>=3)
  assert.ok(ratio(outer,bg)>ratio(inner,bg))
 }
 assert.match(css,/vector-effect:non-scaling-stroke/)
 assert.match(css,/radar-boundary132\{stroke:#607895;stroke-width:1\.8\}/)
 assert.match(css,/forced-colors:active/)
})
test('운영 번들에 육각형 경계와 눈금 스타일이 포함된다',()=>{
 const {files}=JSON.parse(read('../dist/portal-web.json'))
 assert.match(files['src/home.js'],/radar-boundary132/)
 assert.match(files['src/home.css'],/\.radar11 \.radar-boundary132/)
})
