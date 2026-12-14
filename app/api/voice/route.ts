import { Worker } from "node:worker_threads";
import path from "node:path";
import { validReply, voiceKey } from "./sign";
export const runtime = "nodejs";
export const maxDuration = 60;

function sentences(text: string) {
  const clean = text.normalize("NFKD")
    .replace(/https?:\/\/\S+/g,"the project link")
    .replace(/[‘’]/g,"'").replace(/[—–]/g,", ").replace(/[^\x20-\x7e]/g," ")
    .replace(/[*#_`]/g,"").replace(/\bJSW\b/g,"Jay Ess Double You")
    .replace(/\bAI\b/g,"A I").replace(/\bML\b/g,"M L")
    .replace(/LinkBin/gi,"Link Bin").replace(/FastAPI/g,"Fast A P I")
    .replace(/3D/g,"three D").replace(/8\.14/g,"eight point one four")
    .replace(/\bM C\b/g,"Em See").replace(/\s+/g," ").trim();
  const lines:string[]=[];
  for (const sentence of clean.split(/(?<=[.!?])\s+/)) {
    let line="";
    for(const word of sentence.split(" ")) {
      if(line && line.length + word.length > 109) { lines.push(line); line=""; }
      line += (line?" ":"")+word.slice(0,110);
    }
    if (line) lines.push(line);
  }
  return lines;
}
let active=0;
export async function POST(req: Request) {
  if (!req.headers.get("content-type")?.startsWith("application/json") ||
      Number(req.headers.get("content-length"))>6000) return new Response(null,{status:400});
  const data=await req.json().catch(()=>null);
  if (typeof data?.text!=="string" || data.text.length>900 ||
      typeof data.ticket!=="string" || !validReply(data.text,data.ticket))
    return new Response(null,{status:403});
  if (active>=2) return new Response(null,{status:503});
  const lines=sentences(data.text);
  if(!lines.length || lines.length>15) return new Response(null,{status:422});
  const worker=new Worker(path.join(process.cwd(),"server-voice/engine.cjs"),{
    workerData:{lines,key:voiceKey()},env:{}
  });
  active++;
  let end: (success?:boolean)=>void=()=>{};
  const stream=new ReadableStream<Uint8Array>({
    start(controller){
      let closed=false;
      const timer=setTimeout(()=>end(),55000);
      const abort=()=>end();
      end=(success=false)=>{
        if(closed)return;
        closed=true;
        active--;
        clearTimeout(timer);
        req.signal.removeEventListener("abort",abort);
        void worker.terminate();
        if(success)controller.close();
        else controller.error(new Error("Voice interrupted"));
      };
      worker.on("message",(pcm:Float32Array|"done")=>{
        if(closed)return;
        if(pcm==="done"){end(true);return;}
        const bytes=new Uint8Array(4+pcm.byteLength);
        new DataView(bytes.buffer).setUint32(0,pcm.byteLength,true);
        bytes.set(new Uint8Array(pcm.buffer,pcm.byteOffset,pcm.byteLength),4);
        controller.enqueue(bytes);
      });
      worker.on("exit",abort);
      worker.on("error",abort);
      req.signal.addEventListener("abort",abort,{once:true});
      if(req.signal.aborted)abort();
    },
    cancel(){end();}
  });
  return new Response(stream,{headers:{
    "Content-Type":"application/octet-stream","Cache-Control":"private, no-store",
    "X-Content-Type-Options":"nosniff"
  }});
}
