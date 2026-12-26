// Weekly timetable: Seoul dates, explicit teaching periods, and no inferred enrolment.
export function validDate29(s){
 if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s)||s<'1900-01-01'||s>'2200-12-31')return false
 const d=new Date(s+'T00:00:00Z')
 return Number.isFinite(+d)&&d.toISOString().slice(0,10)===s
}
export function shiftDay29(s,n){
 if(!validDate29(s)||!Number.isInteger(n))throw Error('Invalid day')
 return new Date(Date.parse(s+'T00:00:00Z')+n*86400000).toISOString().slice(0,10)
}
export function today29(now=Date.now()){return new Date(Number(now)+9*3600000).toISOString().slice(0,10)}
export function monday29(s){return shiftDay29(s,-((new Date(s+'T00:00:00Z').getUTCDay()+6)%7))}
export function clock29(s){
 if(typeof s!=='string'||!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(s))return null
 const [h,m]=s.split(':').map(Number);return h*60+m
}
// 한성대 2026 수강신청 안내, 강의시간 안내 p.8. M is part of the period ID.
// https://www.hansung.ac.kr/bbs/hansung/2127/60429/download.do#page=10
export function periods29(day){
 if(day<0||day>4)return []
 if(day===1||day===4){
  return [540,600,660,720,780,840,900,960,1020,1080,1135,1190,1245,1300]
   .map((start,i)=>({first:String(i+1),last:(i+1)+'M',start,end:start+50}))
 }
 return [540,630,720,810,900,990,1080,1165,1245].map((start,i)=>({
  first:['1','2M','4','5M','7','8M','10','11M','13'][i],
  last:['2','3M','5','6M','8','9M','11','12M','14'][i],start,end:start+75
 }))
}
export function hm29(minute){return [Math.floor(minute/60),minute%60].map(x=>String(x).padStart(2,'0')).join(':')}
// 2026 winter notice, including the three intensive sections and public holidays.
// https://hansung.ac.kr/bbs/hansung/2127/65041/download.do
export function intensive29(c){
 if(c.year!==2026||c.term!=='WINTER'||c.section!=='A'||c.source!=='school')return null
 const dates={Y070008:['2026-12-21','2026-12-28'],Y070010:['2026-12-29','2027-01-05'],
  Y070006:['2027-01-06','2027-01-12']}[c.code]
 return Array.isArray(dates)?{from:dates[0],to:dates[1]}:null
}
export function withClock29(slot,c){
 if(c.source!=='school'||c.year!==2026)return slot
 if(c.term==='WINTER'||c.term==='SUMMER'){
  if(slot.day>4||/온라인/.test(slot.place))return slot
  if(intensive29(c))return {...slot,start:540,end:1140,time:'09:00~19:00 · 점심시간 포함'}
  // Only convert known classroom blocks. Special summer programs use separate schedules.
  if(c.term==='SUMMER'&&['Y070004','Y070008','GEN1030','W080034'].includes(c.code))return slot
  const span={'1~2M':[540,660],'2~3M':[600,720],'2~4M':[600,780],'3~4':[660,750],
   '3~4M':[660,780],'5~6':[780,870],'5~7M':[780,960]}[slot.time.replace('교시','')]
  if(!span)return slot
  const [start,end]=span
  return {...slot,start,end,time:hm29(start)+'~'+hm29(end)}
 }
 if(!['SPRING','FALL'].includes(c.term))return slot
 const [a,b]=slot.time.replace('교시','').split(/[~-]/),list=periods29(slot.day)
 const first=list.find(p=>p.first===a),last=list.find(p=>p.last===b)
 if(!first||!last||last.end<=first.start)return slot
 return {...slot,start:first.start,end:last.end,time:hm29(first.start)+'~'+hm29(last.end)+' · '+slot.time}
}
// Reuse lanes once an event has ended. Size each connected group independently.
export function lanes29(rows){
 const placed=[]
 let group=[],until=0,ends=[]
 function finish(){
  for(const item of group)item.count=ends.length
  group=[];ends=[]
 }
 for(const row of rows){
  if(row.start==null)continue
  if(row.start>=until)finish()
  let lane=ends.findIndex(end=>end<=row.start)
  if(lane<0)lane=ends.length
  const item={row,lane,overlaps:[]}
  ends[lane]=row.end;until=Math.max(until,row.end)
  for(const prev of group){
   if(prev.row.end<=row.start)continue
   const end=Math.min(prev.row.end,row.end)
   for(const target of [prev,item]){
    const last=target.overlaps.at(-1)
    if(last&&last.end>=row.start)last.end=Math.max(end,last.end)
    else target.overlaps.push({start:row.start,end})
   }
  }
  group.push(item);placed.push(item)
 }
 finish()
 return placed
}
export function slots29(raw,source){
 const names='월화수목금토일',out=[]
 if(typeof raw!=='string')return null
 if(source==='manual'){
  const lines=raw.split(/\r?\n/).filter(x=>x.trim())
  if(!lines.length||lines.length>21)return null
  for(const line of lines){
   const m=line.trim().match(/^([월화수목금토일])(?:요일)?\s+(\d{2}:\d{2})\s*~\s*(\d{2}:\d{2})(?:\s*\/\s*(.{1,100}))?$/)
   if(!m||clock29(m[2])===null||clock29(m[3])===null||clock29(m[2])>=clock29(m[3]))return null
   out.push({day:names.indexOf(m[1]),time:m[2]+'~'+m[3],start:clock29(m[2]),end:clock29(m[3]),place:m[4]||''})
  }
 }else{
  const re=/([월화수목금토일])\s*(\d{1,2}M?(?:\s*[~\-]\s*\d{1,2}M?)?)(?=[,\s/)]|$)/g
  for(const part of raw.split(/[/\n]/)){
   let place='',offset=0
   for(const m of part.matchAll(re)){
    const prefix=part.slice(offset,m.index).replace(/^[,\s]+/,'').trim()
    if(prefix)place=prefix
    offset=m.index+m[0].length
    out.push({day:names.indexOf(m[1]),time:m[2].replace(/\s+/g,'')+'교시',start:null,end:null,place})
   }
  }
 }
 const seen=new Set()
 return out.filter(s=>{const k=JSON.stringify(s);if(seen.has(k))return false;seen.add(k);return true})
}
export function classSlots29(c){
 return (slots29(c.raw,c.source)||[]).map(s=>withClock29(s,c))
}
export function classKey29(c){return JSON.stringify([c.planId,c.year,c.term,c.code])}
export function validWeekly29(v){
 if(v===undefined)return true
 if(!v||!Array.isArray(v.classes)||!Array.isArray(v.events)||v.classes.length>600||v.events.length>600)return false
 const str=(x,n,required=false)=>typeof x==='string'&&x.length<=n&&(!required||x.trim().length>0)&&!/[^\u0009\u000a\u000d\u0020-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/u.test(x)
 const code=x=>typeof x==='string'&&/^[A-Za-z0-9._-]{1,60}$/.test(x)
 const unique=new Set()
 for(const x of v.classes){
  if(!x||!str(x.planId,100,true)||!Number.isInteger(x.year)||x.year<1900||x.year>2200||!['SPRING','SUMMER','FALL','WINTER'].includes(x.term)||!code(x.code)||
   !str(x.section,60)||!str(x.mode,20)||!str(x.raw,900,true)||!['school','manual'].includes(x.source)||
   !validDate29(x.from)||!validDate29(x.to)||x.from>x.to||Date.parse(x.to)-Date.parse(x.from)>370*86400000||
   (x.source==='manual'&&!slots29(x.raw,'manual')))return false
  const k=classKey29(x);if(unique.has(k))return false;unique.add(k)
 }
 unique.clear()
 for(const x of v.events){
  if(!x||!str(x.id,100,true)||!str(x.planId,100,true)||!['비교과','교외활동','개인 일정'].includes(x.kind)||!str(x.title,180,true)||!validDate29(x.date)||
   !str(x.note,300)||!str(x.programId,60)||x.programId&&!code(x.programId)||!str(x.start,5)||!str(x.end,5))return false
  if((x.start||x.end)&&(clock29(x.start)===null||clock29(x.end)===null||clock29(x.start)>=clock29(x.end)))return false
  if(unique.has(x.id))return false;unique.add(x.id)
 }
 return true
}
export function weeklyRows29(week,classes,events,programs){
 const dates=Array.from({length:7},(_,i)=>shiftDay29(week,i)),last=dates[6],rows=[],notes=[]
 for(const entry of classes){
  const intensive=intensive29(entry),c=intensive?{...entry,...intensive}:entry
  if(c.from>last||c.to<week)continue
  const slots=classSlots29(c),base={kind:'수업',year:c.year,term:c.term,title:c.title,code:c.code,section:[c.mode,c.section].filter(Boolean).join(' '),source:c.source==='school'?(intensive?'학교 집중수업 공지':'학교 분반'):'이전 입력 내역',detail:slots.length?'':c.raw,from:c.from,to:c.to}
  if(!slots.length){notes.push({...base,date:'',time:/온라인/.test(c.raw)?'온라인 · 시간 미지정':'요일·시간 미표기'});continue}
  for(const slot of slots){
   const date=dates[slot.day]
   if(date<c.from||date>c.to)continue
   if(c.source==='school'&&c.year===2026&&c.term==='WINTER'&&['2026-12-25','2027-01-01'].includes(date))continue
   if(c.source==='school'&&slot.start==null&&/온라인/.test(slot.place)){
    notes.push({...base,date,time:'온라인 · '+slot.time,detail:slot.place})
    continue
   }
   rows.push({...base,date,time:slot.time,start:slot.start,end:slot.end,place:slot.place,detail:slot.place||c.raw})
  }
 }
 for(const e of events){
  if(e.date<week||e.date>last)continue
  rows.push({id:e.id,date:e.date,kind:e.kind,title:e.title,code:e.programId,section:'',time:e.start?e.start+'~'+e.end:'시간 미정',start:clock29(e.start),end:clock29(e.end),source:'직접 등록',detail:e.note,from:e.date,to:e.date})
 }
 const seen=new Set()
 for(const p of programs){
  if(!p||seen.has(p.id))continue;seen.add(p.id)
  const from=typeof p.first==='string'?p.first.slice(0,10):'',to=typeof p.last==='string'?p.last.slice(0,10):''
  if(!validDate29(from)||!validDate29(to)||from>to||from>last||to<week)continue
  const base={kind:'비교과',title:p.name,code:p.id,section:'',source:'학교 공고 · 참여 여부 별도 확인',detail:'운영 '+from+' ~ '+to,from,to}
  if(from!==to){notes.push({...base,date:'',time:'운영 기간 · 세부 일정 확인'});continue}
  if(events.some(e=>e.programId===p.id&&e.date===from))continue
  const a=p.first.slice(11,16),b=p.last.slice(11,16),start=clock29(a),end=clock29(b)
  const timed=start!==null&&end!==null&&start>0&&end>start
  rows.push({...base,date:from,time:timed?a+'~'+b:'시간 미정',start:timed?start:null,end:timed?end:null})
 }
 rows.sort((a,b)=>a.date.localeCompare(b.date)||(a.start??9999)-(b.start??9999)||a.time.localeCompare(b.time,'ko',{numeric:true})||a.title.localeCompare(b.title,'ko'))
 for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length&&rows[i].date===rows[j].date;j++){
  const a=rows[i],b=rows[j]
  if(a.start!=null&&b.start!=null&&a.start<b.end&&b.start<a.end){a.conflict=true;b.conflict=true}
 }
 return {dates,rows,notes}
}
export function xml29(value){
 return String(value??'').replace(/[^\u0009\u000a\u000d\u0020-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/gu,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;')
}
export function xlsx29(sheets){
 const enc=new TextEncoder(),entries=[]
 const decl='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
 const ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main',rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships',pkg='http://schemas.openxmlformats.org/package/2006/relationships'
 const add=(name,body)=>entries.push([name,enc.encode(body)])
 add('[Content_Types].xml',decl+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'+sheets.map((_,i)=>'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('')+'</Types>')
 add('_rels/.rels',decl+'<Relationships xmlns="'+pkg+'"><Relationship Id="rId1" Type="'+rel+'/officeDocument" Target="xl/workbook.xml"/></Relationships>')
 add('xl/workbook.xml',decl+'<workbook xmlns="'+ns+'" xmlns:r="'+rel+'"><sheets>'+sheets.map((s,i)=>'<sheet name="'+xml29(s.name)+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+'</sheets></workbook>')
 add('xl/_rels/workbook.xml.rels',decl+'<Relationships xmlns="'+pkg+'">'+sheets.map((_,i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+rel+'/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>').join('')+'<Relationship Id="rId'+(sheets.length+1)+'" Type="'+rel+'/styles" Target="styles.xml"/></Relationships>')
 add('xl/styles.xml',decl+'<styleSheet xmlns="'+ns+'"><fonts count="2"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Arial"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF244B80"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>')
 sheets.forEach((s,i)=>{
  const width=Math.max(1,...s.rows.map(r=>r.length))
  const letter=n=>{let v='';for(n++;n;n=Math.floor((n-1)/26))v=String.fromCharCode(65+(n-1)%26)+v;return v}
  const data=s.rows.map((r,j)=>'<row r="'+(j+1)+'">'+r.map((v,k)=>'<c r="'+letter(k)+(j+1)+'" t="inlineStr" s="'+(j===0?1:0)+'"><is><t xml:space="preserve">'+xml29(v)+'</t></is></c>').join('')+'</row>').join('')
  add('xl/worksheets/sheet'+(i+1)+'.xml',decl+'<worksheet xmlns="'+ns+'"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="'+width+'" width="27" customWidth="1"/></cols><sheetData>'+data+'</sheetData></worksheet>')
 })
 // Standards-compatible, uncompressed ZIP (no third-party script or external data transfer).
 const crc=bytes=>{let c=0xffffffff;for(const b of bytes){c^=b;for(let n=0;n<8;n++)c=(c>>>1)^((c&1)?0xedb88320:0)}return (c^0xffffffff)>>>0}
 const local=[],central=[];let offset=0,centralSize=0
 for(const [name,data] of entries){
  const key=enc.encode(name),sum=crc(data),head=new Uint8Array(30+key.length),v=new DataView(head.buffer)
  v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x0800,true);v.setUint16(12,33,true);v.setUint32(14,sum,true);v.setUint32(18,data.length,true);v.setUint32(22,data.length,true);v.setUint16(26,key.length,true);head.set(key,30)
  const cd=new Uint8Array(46+key.length),c=new DataView(cd.buffer)
  c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint16(14,33,true);c.setUint32(16,sum,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);c.setUint16(28,key.length,true);c.setUint32(42,offset,true);cd.set(key,46)
  local.push(head,data);central.push(cd);offset+=head.length+data.length;centralSize+=cd.length
 }
 const end=new Uint8Array(22),d=new DataView(end.buffer);d.setUint32(0,0x06054b50,true);d.setUint16(8,entries.length,true);d.setUint16(10,entries.length,true);d.setUint32(12,centralSize,true);d.setUint32(16,offset,true)
 const result=new Uint8Array(offset+centralSize+end.length);let cursor=0
 for(const part of [...local,...central,end]){result.set(part,cursor);cursor+=part.length}
 return result
}
export const weeklyBrowser29=()=>[validDate29,shiftDay29,today29,monday29,clock29,periods29,hm29,intensive29,withClock29,lanes29,slots29,classSlots29,classKey29,validWeekly29,weeklyRows29,xml29,xlsx29].map(f=>f.toString()).join('\n')
