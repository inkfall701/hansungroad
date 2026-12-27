// Same normalization in training and serving. Keep course-title families together
// when evaluating. Track affiliations are weak labels for relevance, not jobs.
export const family69=name=>name.normalize('NFKC').toLowerCase()
 .replace(/[\s·&()\-.]/g,'').replace(/(?:및실습|[0-9]+|i{1,3}|[ab])$/,'')
export function courseMatcher69(examples){
 const grams=name=>{
  const s=family69(name),keys=new Set()
  for(let n=2;n<=4;n++)for(let i=0;i+n<=s.length;i++)keys.add(s.slice(i,i+n))
  return keys
 }
 const index=new Map(),idf=new Map()
 const rows=examples.map(([name,fields])=>({keys:grams(name),fields}))
 for(const r of rows)for(const k of r.keys){
  if(!index.has(k))index.set(k,[])
  index.get(k).push(r)
 }
 for(const [k,items] of index)idf.set(k,Math.log((rows.length+1)/items.length)**2)
 const norm=keys=>Math.sqrt([...keys].reduce((s,k)=>s+(idf.get(k)||0),0))
 for(const r of rows)r.norm=norm(r.keys)
 return name=>{
  const t=grams(name),len=norm(t),matches=new Map()
  if(!len)return []
  for(const k of t)for(const r of index.get(k)||[])matches.set(r,(matches.get(r)||0)+idf.get(k))
  const neighbors=[...matches].map(([r,n])=>[r.fields,n/(len*r.norm)])
   .filter(([,score])=>score>=0.18).sort((a,b)=>b[1]-a[1]).slice(0,5)
  const votes=new Map()
  for(const [keys,sim] of neighbors)for(const key of keys)votes.set(key,(votes.get(key)||0)+sim**2/Math.sqrt(keys.length))
  return [...votes].sort((a,b)=>b[1]-a[1]).slice(0,4).map(([k,s])=>[k,Number(s.toFixed(4))])
 }
}
// Logistic heads estimate preferences between feasible milestones. This is
// preference learning on explicitly authored cases, not a success probability.
export function pathInput69(course,activity,project,route){
 return [1,+!!course,+(course===2),+!!activity,+(activity===2),+!!project,+(project>=2),+(project===3),
  +(route==='research'),+(route==='startup'),+(course>0&&project>0),+(activity>0&&project>=2)]
}
