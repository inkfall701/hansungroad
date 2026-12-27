// Only the publicly linked registrar timetable. No account, cookie jar or redirects.
const origin='https://info.hansung.ac.kr'
const page='/jsp_21/student/kyomu/siganpyo_aui.jsp'
const agent='HSUHEXA'
async function request(path,options={}){
 const u=new URL(path,origin)
 if(u.origin!==origin||u.username||u.password)throw Error('origin')
 const response=await fetch(u,{...options,redirect:'manual',credentials:'omit',signal:AbortSignal.timeout(16000),
  headers:{'User-Agent':agent+'/1.0 (+https://hansungroad-api.onrender.com/)',...options.headers}})
 if(path==='/robots.txt'&&[404,410].includes(response.status))return ''
 if(!response.ok||response.status!==200)throw Error((path==='/robots.txt'?'robots ':'source ')+response.status)
 const buffers=[]
 let size=0
 for await(const chunk of response.body){
  if((size+=chunk.length)>5000000)throw Error('limit')
  buffers.push(chunk)
 }
 const bytes=Buffer.concat(buffers)
 let encoding=/euc-kr|ks_c_5601|cp949/i.test(response.headers.get('content-type'))?'euc-kr':'utf-8'
 try{return new TextDecoder(encoding,{fatal:true}).decode(bytes)}
 catch{return new TextDecoder('euc-kr',{fatal:true}).decode(bytes)}
}
export function permitted(rules,path){
 let apply=false,group=false,weight=-1,ok=true
 if(/<html|<!doctype/i.test(rules))return false
 for(const line of rules.split(/\r?\n/)){
  const pair=/^\s*([\w-]+)\s*:\s*(.*?)\s*$/.exec(line.split('#')[0])
  if(!pair)continue
  const key=pair[1].toLowerCase(),val=pair[2]
  if(key==='user-agent'){
   if(!group)apply=false
   group=true
   if(val==='*'||agent.toLowerCase().includes(val.toLowerCase()))apply=true
   continue
  }
  group=false
  if(!apply||!val||!['allow','disallow'].includes(key))continue
  const pattern=val.replace(/\$$/,'').split('*').map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('.*')
  if(new RegExp('^'+pattern+(val.endsWith('$')?'$':'')).test(path)&&val.length>=weight){
   ok=key==='allow'
   weight=val.length
  }
 }
 return ok
}
export async function inspectRegistrar(){
 const rules=await request('/robots.txt')
 if(!permitted(rules,page))throw Error('robots: restricted')
 const form=await request(page)
 if(/type=["']?password/i.test(form)||!/시간표/.test(form))throw Error('no public timetable')
 // Report the public form schema only, never content, cookies or input values.
 const fields=[...form.matchAll(/<(?:select|input|form)\b[^>]*(?:id|name)\s*=\s*['"]?([a-z0-9_]+)/gi)].map(m=>m[1])
 const columns=[...form.matchAll(/dataField\s*:\s*['"]([A-Za-z0-9_]+)['"]/g)].map(m=>m[1])
 const actions=[...new Set([...form.matchAll(/["']([./a-z0-9_-]+\.(?:jsp|do|json))\b/gi)].map(m=>m[1]))]
 const bindings=form.split(/\r?\n/).filter(l=>/\b(?:url|data|method|type|action)\s*[:=]|\.serialize\(|\.post\(|\.getJSON\(|\.load\(|\.ajax\(/.test(l)&&!/password|token|session|auth|key|secret/i.test(l)).map(l=>l.trim().replace(/[a-z0-9_-]{32,}/gi,'…').slice(0,130)).slice(-30)
 console.info('Registrar form',JSON.stringify({size:form.length,fields,actions,columns,bindings}).slice(0,3200))
}
