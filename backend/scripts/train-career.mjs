// node scripts/train-career.mjs [--write]
// Reads only the shared course catalog. Hand-labelled profiles below are
// synthetic curriculum design examples, never a student's account or résumé.
import {readFileSync,writeFileSync} from 'node:fs'
import {material,describe} from '../school.mjs'
import {family69,courseMatcher69,pathInput69} from '../ui12/career-model.mjs'
const fields={
 backend:/웹공학|정보시스템|소프트웨어학과|컴퓨터공학부/,
 full:/웹공학|모바일소프트웨어|소프트웨어학과|컴퓨터공학부|디지털콘텐츠·가상현실/,
 robot:/기계|로봇|모빌리티|스마트제조/,
 circuit:/회로|전자|반도체|사물인터넷|지능시스템/,
 security:/보안/,
 data:/빅데이터|데이터분석|데이터공학|AI응용|애널리틱스|기업·경제분석|지능시스템/,
 design:/디자인|회화|뷰티|동양화|서양화|패션크리/,
 marketing:/마케팅|패션산업|패션크리/,
 media:/영상|콘텐츠|엔터테인먼트|문학|예술|무용|발레/,
 finance:/경제|회계|세무|금융|재무/,
 global:/무역|물류|글로벌비즈니스|글로벌K비즈니스|영미언어/,
 public:/공공|행정|정책|도시|부동산/,
 education:/교육/,
 archive:/역사|문헌|지식정보문화|인문정보/,
 product:/경영|비즈니스|컨설팅|산업공학|창업/
}
const groups=new Map()
for(const item of material().map(describe)){
 if(item.kind!=='COURSE'||item.demo||item.titleMissing||item.legacy||!item.name)continue
 const name=family69(item.name)
 if(name.length<2)continue
 const keys=Object.keys(fields).filter(k=>item.tracks.some(t=>fields[k].test(t)))
 if(!keys.length)continue
 if(!groups.has(name))groups.set(name,new Set())
 for(const k of keys)groups.get(name).add(k)
}
const courses=[...groups].sort(([a],[b])=>a<b?-1:a>b?1:0).map(([n,keys])=>[n,[...keys].sort()])
const train=courses.filter((_,i)=>i%5!==2),test=courses.filter((_,i)=>i%5===2)
const predict=courseMatcher69(train)
let top=0,top3=0,covered=0
for(const [name,labels] of test){
 const scores=predict(name)
 if(scores.length)covered++
 if(labels.includes(scores[0]?.[0]))top++
 if(scores.slice(0,3).some(([key])=>labels.includes(key)))top3++
}
// Each key represents related study (0/1/2), activity (0/general/related),
// project (0/general/related/related with documented results). Each row
// provides independent work, research, startup preferences. E extends a project,
// A applies a class, C compares an existing prototype, S presents to peers.
// A dash prefers the normal milestone. E supersedes A in the actual planner.
const trainCases=[
 '000 - - -','001 - - -','002 EC C C','003 EC EC EC',
 '010 S - S','011 S S S','012 ECS CS CS','013 ECS ECS ECS',
 '020 S S S','021 S S S','023 ECS ECS ECS',
 '100 A - A','101 A A A','102 EC AC AC','103 EC EC EC',
 '110 AS A AS','112 ECS ACS ACS','113 ECS ECS ECS',
 '120 AS AS AS','121 AS AS AS','122 ECS ECS ACS',
 '200 A A A','201 A A A','202 EC AC AC','203 EC EC EC',
 '210 AS AS AS','211 AS AS AS','213 ECS ECS ECS',
 '220 AS AS AS','221 AS AS AS','222 ECS ECS ACS'
]
const checkCases=['022 ECS CS CS','111 AS AS AS','123 ECS ECS ECS','212 ECS ACS ACS','223 ECS ECS ECS']
const routes=['work','research','startup'],targets=['E','A','C','S']
function expand(data){
 return data.flatMap(row=>{
  const [key,...labels]=row.split(' ')
  const [course,activity,project]=key.split('').map(Number)
  return routes.map((route,i)=>({x:pathInput69(course,activity,project,route),y:targets.map(t=>+labels[i].includes(t))}))
 })
}
function fit(data){
 return targets.map((_,j)=>{
  const w=data[0].x.map(()=>0)
  for(let epoch=0;epoch<1600;epoch++){
   const grad=w.map(()=>0)
   for(const {x,y} of data){
    const diff=1/(1+Math.exp(-dot(x,w)))-y[j]
    x.forEach((v,i)=>grad[i]+=diff*v)
   }
   for(let i=0;i<w.length;i++)w[i]-=0.5*(grad[i]/data.length+0.002*w[i])
  }
  return w.map(n=>+n.toFixed(6))
 })
}
function dot(x,w){return x.reduce((s,v,i)=>s+v*w[i],0)}
const cases=expand(trainCases),holdout=expand(checkCases),weights=fit(cases)
const exact=holdout.filter(({x,y})=>weights.every((w,i)=>+(dot(x,w)>0)===y[i])).length
const stats={courseTrain:train.length,courseHoldout:test.length,covered,top,top3,profileTrain:cases.length,profileHoldout:holdout.length,exact}
console.log(JSON.stringify(stats))
if(groups.size<500||top3<test.length*0.50||exact<8)throw Error('Review held-out recommendations before shipping')
const out=new URL('../ui12/career-trained.json',import.meta.url)
const model=JSON.stringify({version:1,stats,weights,examples:train})+'\n'
if(process.argv.includes('--write'))writeFileSync(out,model)
else if(readFileSync(out,'utf8')!==model)throw Error('Run --write and review changes to the trained model')
