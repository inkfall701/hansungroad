// Draw the selected week's data directly, so scroll position and viewport size
// cannot crop an exported timetable. No remote renderer or third-party assets.
function weeklyCanvas144(snapshot){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 if(!ctx)throw Error('이 브라우저에서는 시간표 이미지를 만들 수 없어요.')
 const width=1400,pad=32,rail=76,dayWidth=(width-pad*2-rail)/7,hour=64
 const palette=snapshot.palette,days=['월','화','수','목','금','토','일']
 const timed=snapshot.rows.filter(r=>r.start!=null),min=Math.floor(Math.min(540,...timed.map(r=>r.start))/60)*60
 const max=Math.ceil(Math.max(1380,...timed.map(r=>r.end))/60)*60,gridHeight=(max-min)/60*hour
 const font=snapshot.font||'sans-serif',setFont=(size=14,bold=false)=>{ctx.font=(bold?'600 ':'400 ')+size+'px '+font}
 const wrap=(value,maxWidth,size=14,bold=false)=>{
  setFont(size,bold)
  const result=[]
  for(const paragraph of String(value??'').split(/\r?\n/)){
   let line=''
   for(const char of Array.from(paragraph)){
    if(line&&ctx.measureText(line+char).width>maxWidth){result.push(line);line=char}
    else line+=char
   }
   result.push(line)
  }
  return result
 }
 const ellipsis=(value,maxWidth,size=14,bold=false)=>{
  setFont(size,bold);let chars=Array.from(String(value))
  if(ctx.measureText(chars.join('')).width<=maxWidth)return chars.join('')
  while(chars.length&&ctx.measureText(chars.join('')+'…').width>maxWidth)chars.pop()
  return chars.length?chars.join('')+'…':''
 }
 const planLines=wrap(snapshot.name,width-pad*2,17,true)
 const gridTop=130+planLines.length*23,headerHeight=46,bodyTop=gridTop+headerHeight
 const when=r=>r.date?r.date.replaceAll('-','.')+' ('+days[snapshot.dates.indexOf(r.date)]+')':
  r.termLabel||(r.from&&r.to?r.from.replaceAll('-','.')+' ~ '+r.to.replaceAll('-','.'):'일정 미정')
 const details=r=>[r.place||r.detail,r.section?r.section+'분반':''].filter(Boolean).join(' · ')
 const shortRows=[],blocks=[]
 for(let day=0;day<7;day++){
  for(const item of lanes29(timed.filter(r=>r.date===snapshot.dates[day]))){
   const r=item.row,laneWidth=dayWidth/item.count,gap=Math.min(2,laneWidth/8)
   const x=pad+rail+day*dayWidth+item.lane*laneWidth+gap
   const y=bodyTop+(r.start-min)/60*hour+1,w=laneWidth-gap*2,h=Math.max(1,(r.end-r.start)/60*hour-2)
   const title=wrap(r.title,Math.max(1,w-16),14,true),extra=details(r),info=extra?wrap(extra,Math.max(1,w-16),12):[]
   const required=12+title.length*18+info.length*16+17
   if(required>h||w<60)shortRows.push(r)
   blocks.push({...item,x,y,w,h,title,info})
  }
 }
 const notes=snapshot.pending.map(r=>({label:when(r)+' · '+r.kind+' · '+r.time,title:r.title,detail:details(r)}))
 const clipped=shortRows.map(r=>({label:when(r)+' · '+hm29(r.start)+'~'+hm29(r.end)+' · '+r.kind+(r.conflict?' · 시간 겹침':''),title:r.title,detail:details(r)}))
 const sections=[]
 function section(title,items){
  if(!items.length)return
  const rows=items.map(r=>({label:wrap(r.label,width-pad*2-32,12),title:wrap(r.title,width-pad*2-32,15,true),detail:r.detail?wrap(r.detail,width-pad*2-32,13):[]}))
  const height=rows.reduce((sum,r)=>sum+18+r.label.length*17+r.title.length*21+r.detail.length*18,38)
  sections.push({title,rows,height})
 }
 section('교시·시간 미정 일정',notes)
 section('작은 칸의 일정 상세',clipped)
 const warning=snapshot.missing?'시간이 확인되지 않은 수업 '+snapshot.missing+'개가 있어요. 수강 중 과목에서 확인해 주세요.':''
 const height=Math.ceil(bodyTop+gridHeight+64+sections.reduce((sum,s)=>sum+s.height+18,0)+(warning?32:0)+pad)
 // Keep memory bounded on phones; fail explicitly rather than silently crop.
 const scale=Math.min(2,8192/height,Math.sqrt(12000000/(width*height)))
 if(scale<1)throw Error('일정이 많아 한 장에 담기 어려워요. 이 주의 전체 내역은 엑셀로 다운로드해 주세요.')
 canvas.width=Math.floor(width*scale);canvas.height=Math.floor(height*scale);ctx.scale(scale,scale)
 ctx.textBaseline='top'
 const rect=(x,y,w,h,fill,stroke)=>{
  ctx.fillStyle=fill;ctx.fillRect(x,y,w,h)
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.strokeRect(x+.5,y+.5,w-1,h-1)}
 }
 const text=(value,x,y,size=14,bold=false,color=palette.text)=>{setFont(size,bold);ctx.fillStyle=color;ctx.fillText(value,x,y)}
 const line=(x,y,x2,y2,color=palette.line)=>{ctx.strokeStyle=color;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke()}
 rect(0,0,width,height,palette.background)
 text('HSU HEXA',pad,28,13,true,palette.accent)
 text('주간 시간표',pad,51,28,true)
 planLines.forEach((s,i)=>text(s,pad,91+i*23,17,true))
 text(snapshot.dates[0].replaceAll('-','.')+' ~ '+snapshot.dates[6].replaceAll('-','.'),pad,96+planLines.length*23,14,false,palette.muted)
 rect(pad,gridTop,width-pad*2,headerHeight,palette.raised,palette.line)
 text('시간',pad+20,gridTop+15,14,true)
 for(let i=0;i<7;i++){
  const x=pad+rail+i*dayWidth,today=snapshot.dates[i]===snapshot.today
  if(today)rect(x,gridTop,dayWidth,headerHeight,palette.inset)
  text(days[i]+'  '+snapshot.dates[i].slice(5).replace('-','.')+(today?' · 오늘':''),x+12,gridTop+15,14,true,today?palette.accent:palette.text)
  rect(x,bodyTop,dayWidth,gridHeight,i>=5?palette.inset:palette.paper)
 }
 rect(pad,bodyTop,rail,gridHeight,palette.inset)
 for(let i=0;i<=(max-min)/60;i++){
  const y=bodyTop+i*hour
  line(pad,y,pad+rail+dayWidth*7,y)
  if(i<(max-min)/60)text(hm29(min+i*60),pad+14,y+8,12,false,palette.muted)
 }
 for(let i=0;i<=7;i++)line(pad+rail+i*dayWidth,gridTop,pad+rail+i*dayWidth,bodyTop+gridHeight)
 for(const {row:r,x,y,w,h,title,info,overlaps} of blocks){
  const color=r.color
  rect(x,y,w,Math.max(1,h),color.fill)
  rect(x,y,Math.min(3,w),Math.max(1,h),color.accent)
  ctx.save();ctx.beginPath();ctx.rect(x+5,y+2,Math.max(0,w-10),Math.max(0,h-4));ctx.clip()
  let cursor=y+6,remaining=h-12
  for(const s of title){if(remaining<16)break;text(ellipsis(s,w-16,14,true),x+8,cursor,14,true,color.text);cursor+=18;remaining-=18}
  if(remaining>=17){
   text(ellipsis(hm29(r.start)+'~'+hm29(r.end),w-16,12),x+8,cursor,12,false,color.text);cursor+=17;remaining-=17
  }
  for(const s of info){if(remaining<15)break;text(ellipsis(s,w-16,12),x+8,cursor,12,false,color.text);cursor+=16;remaining-=16}
  ctx.restore()
  for(const o of overlaps){
   ctx.strokeStyle=palette.conflict;ctx.lineWidth=2
   ctx.strokeRect(x+1,bodyTop+(o.start-min)/60*hour+1,Math.max(1,w-2),Math.max(1,(o.end-o.start)/60*hour-2))
  }
 }
 let y=bodyTop+gridHeight+18
 text('한 칸 = 1시간 · 빨간 테두리 = 시간 겹침',pad,y,12,false,palette.muted);y+=24
 if(!timed.length){text('이 주에 시간이 정해진 일정이 없어요.',pad,y,14,false,palette.muted);y+=24}
 if(warning){text(warning,pad,y,13,false,palette.muted);y+=32}
 // Use the same allocated gap whether the grid is empty or populated.
 y=Math.max(y,bodyTop+gridHeight+64+(warning?32:0))
 for(const s of sections){
  text(s.title,pad,y,17,true);y+=32
  for(const r of s.rows){
   const rowHeight=18+r.label.length*17+r.title.length*21+r.detail.length*18
   rect(pad,y,width-pad*2,rowHeight,palette.paper,palette.line)
   let top=y+9
   for(const value of r.label){text(value,pad+16,top,12,false,palette.muted);top+=17}
   for(const value of r.title){text(value,pad+16,top,15,true);top+=21}
   for(const value of r.detail){text(value,pad+16,top,13,false,palette.muted);top+=18}
   y+=rowHeight
  }
  y+=24
 }
 return canvas
}

async function downloadWeeklyImage144(snapshot,format){
 if(!['png','jpg'].includes(format))throw Error('지원하지 않는 이미지 형식이에요.')
 if(document.fonts?.ready)await document.fonts.ready
 const canvas=weeklyCanvas144(snapshot),type=format==='jpg'?'image/jpeg':'image/png'
 let blob
 try{blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('이미지 생성에 실패했어요. 다시 시도해 주세요.')),type,.94))}
 finally{canvas.width=0;canvas.height=0}
 if(blob.type!==type)throw Error('이 브라우저에서 선택한 이미지 형식을 지원하지 않아요.')
 const url=URL.createObjectURL(blob),a=document.createElement('a')
 try{
  a.href=url;a.download='HSU_HEXA_주간시간표_'+snapshot.dates[0]+'.'+format
  document.body.append(a);a.click()
 }finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000)}
}
