// Dedicated module worker. Only public runtime/model files are fetched.
let generator,LogitsProcessorList,phase='runtime'
async function loadModel(){
 const runtime=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js')
 const {pipeline,env}=runtime
 LogitsProcessorList=runtime.LogitsProcessorList
 env.allowLocalModels=false
 env.useBrowserCache=true
 env.backends.onnx.wasm.numThreads=1
 env.backends.onnx.wasm.proxy=false
 phase='weights'
 let last=0
 return pipeline('text-generation','onnx-community/Qwen3-0.6B-ONNX',{
  device:'wasm',dtype:'q8',
  progress_callback:item=>{
   if(item.status!=='progress'||!item.file.endsWith('.onnx')||Date.now()-last<800)return
   last=Date.now()
   postMessage({loaded:Math.round(item.loaded/1000000)})
  }
 })
}
self.onmessage=async({data})=>{
 try{
  if(!generator){
   generator=await loadModel()
   phase='generate'
   postMessage({ready:true})
   return
  }
  // Roadmap comparisons pick three grounded actions per plan. The existing
  // five-year generator uses the separate 15-token grammar below.
  const limits=data.roadmapLimits
  if(limits&&(!Array.isArray(limits)||limits.length!==9||!limits.every(n=>Number.isInteger(n)&&n>0&&n<=7)))throw Error('limits')
  // Constrained decoding. Generate exactly five (project, method, check)
  // triples. The vocabulary is fixed, not the sequence or the year's brief.
  const prompt='<|im_start|>user\n'+data.prompt+' /no_think<|im_end|>\n<|im_start|>assistant\n<think>\n\n</think>\n\n'
  const {tokenizer,model}=generator
  const inputs=tokenizer(prompt)
  const digits=[1,2,3,4,5,6,7].map(i=>Number(tokenizer.encode(String(i),{add_special_tokens:false})[0]))
  const decode=id=>digits.indexOf(Number(id))+1
  const processors=new LogitsProcessorList()
  const start=inputs.input_ids.dims[1]
  processors.push((ids,scores)=>{
   const prefix=Array.from(ids[0].slice(start),decode)
   const step=prefix.length,year=Math.floor(step/3),column=step%3
   const limit=[2,7,7][column]
   if(limits){
    const allowed=digits.slice(0,limits[step]).map(id=>[id,scores.data[id]]).filter(([,v])=>Number.isFinite(v))
    if(!allowed.length)throw Error('vocabulary')
    scores.data.fill(-Infinity)
    for(const [id,value] of allowed)scores.data[id]=value
    return scores
   }
   const changed=data.previous.slice(0,year).filter((row,k)=>row&&row[0]!==prefix[k*3]).length
   const previous=data.previous[year]
   const keep=[]
   for(let i=1;i<=limit;i++){
    if(column!==0&&(prefix.some((v,k)=>k%3===column&&v===i)||i===previous?.[column]))continue
    if(column===0&&previous?.[0]===i&&5-year<=2-changed)continue
    const id=digits[i-1]
    const value=scores.data[id]-(column===0&&previous?.[0]===i?2:0)
    if(Number.isFinite(value))keep.push([id,value])
   }
   if(!keep.length)throw Error('vocabulary')
   scores.data.fill(-Infinity)
   for(const [id,value] of keep)scores.data[id]=value
   if(column===0)postMessage({year:year+1})
   return scores
  })
  const output=await model.generate({...inputs,logits_processor:processors,max_new_tokens:limits?limits.length:15,
   do_sample:true,temperature:1.05,top_p:1,top_k:7,repetition_penalty:1})
  postMessage({answer:output.tolist()[0].slice(start).map(decode)})
 }catch{postMessage({error:phase})}
}
