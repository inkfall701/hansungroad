// Dedicated module worker. Only public runtime/model files are fetched.
let generator,TextStreamer,phase='runtime'
async function loadModel(){
 const runtime=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js')
 const {pipeline,env}=runtime
 TextStreamer=runtime.TextStreamer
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
  // Suppress Qwen3's optional reasoning mode. Do not offer a tool or a URL.
  const prompt='<|im_start|>user\n'+data.prompt+' /no_think<|im_end|>\n<|im_start|>assistant\n<think>\n\n</think>\n\n'
  let chars=0
  const streamer=new TextStreamer(generator.tokenizer,{skip_prompt:true,callback_function:part=>{
   chars+=part.length
   postMessage({chars})
  }})
  const [answer]=await generator(prompt,{return_full_text:false,max_new_tokens:224,streamer,
   do_sample:true,temperature:0.68,top_p:0.85,top_k:24,repetition_penalty:1.09})
  postMessage({answer:answer.generated_text})
 }catch{postMessage({error:phase})}
}
