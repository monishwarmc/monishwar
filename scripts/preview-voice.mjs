// Loopback-only audition. All model files and the supplied profile stay on this computer.
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
const voice = readFileSync(process.argv[2] || "Monishwar-Private-Voice.bin");
if (
  createHash("sha256").update(voice).digest("hex") !==
  "0c189d82070068bd300baa06a62af4deba468a0c305618c425701742032a63e7"
)
  throw Error("Select the matching Monishwar-Private-Voice.bin");
const html = `<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><title>Monishwar · Voice studio</title>
<style>body{color:#f8f9fe;background:#0c1522;font:18px system-ui;margin:10vh auto;padding:1rem;max-width:640px}small{color:#9ff6d8;letter-spacing:2px}textarea{display:block;box-sizing:border-box;width:100%;background:#152738;color:white;border:1px solid #35646e;border-radius:18px;padding:18px;font:inherit;margin:20px 0}button{border-radius:30px;padding:12px 24px;font:inherit;background:#a5ffe4;border:0;cursor:pointer}button:disabled{opacity:.6}audio{width:100%;margin-top:20px}</style>
<small>MONISHWAR M C &nbsp; / &nbsp; LOCAL PREVIEW</small><h1>Try my AI voice</h1>
<label for="words">English text</label><textarea rows="4" maxlength="240" id="words">Hi, I'm Monishwar. Welcome to my portfolio. Which project would you like to see?</textarea>
<button id="play">Generate speech</button> <button id="stop">Stop</button><p id="status" role="status">AI-generated speech · Runs on this computer</p><audio controls></audio>
<script>
const get=id=>document.getElementById(id),audio=document.querySelector('audio')
let worker,url
function reset(){worker?.terminate();audio.pause();get('play').disabled=false}
get('stop').onclick=()=>{reset();get('status').textContent='Stopped'}
get('play').onclick=()=>{
 const line=get('words').value.trim()
 if(!line)return
 reset();get('play').disabled=true;get('status').textContent='Generating locally…'
 const parts=[]
 worker=new Worker('/speak.js')
 worker.onerror=()=>{reset();get('status').textContent='Try a recent desktop browser.'}
 worker.onmessage=({data})=>{
 if(data.error){reset();get('status').textContent=data.error;return}
 if(data.pcm){parts.push(data.pcm,new Float32Array(3600));return}
 if(!data.done)return
 reset()
 const bytes=parts.reduce((n,p)=>n+p.length*2,0),out=new DataView(new ArrayBuffer(44+bytes))
 function tag(i,s){for(const c of s)out.setUint8(i++,c.charCodeAt(0))}
 tag(0,'RIFF');out.setUint32(4,36+bytes,true);tag(8,'WAVEfmt ');out.setUint32(16,16,true)
 out.setUint16(20,1,true);out.setUint16(22,1,true);out.setUint32(24,24000,true);out.setUint32(28,48000,true);out.setUint16(32,2,true);out.setUint16(34,16,true);tag(36,'data');out.setUint32(40,bytes,true)
 let i=44
 for(const p of parts)for(const x of p){out.setInt16(i,Math.max(-1,Math.min(1,x))*32767,true);i+=2}
 if(url)URL.revokeObjectURL(url)
 url=URL.createObjectURL(new Blob([out],{type:'audio/wav'}));audio.src=url
 get('status').textContent='AI-generated speech · Ready to play'
 audio.play().catch(()=>{})
 }
 worker.postMessage(line)
}
</script>`;
const host = "127.0.0.1:3417";
createServer((req, res) => {
  if (
    req.headers.host !== host ||
    req.method !== "GET" ||
    !/^\/[a-z0-9_.-]*$/i.test(req.url) ||
    req.url.includes("..")
  ) {
    res.writeHead(403).end();
    return;
  }
  try {
    const bytes =
      req.url === "/"
        ? html
        : req.url === "/profile.bin"
          ? voice
          : readFileSync("public/pocket" + req.url);
    res.writeHead(200, {
      "Content-Type":
        req.url === "/"
          ? "text/html;charset=utf-8"
          : req.url.endsWith("js")
            ? "text/javascript"
            : req.url.endsWith("wasm")
              ? "application/wasm"
              : "application/octet-stream",
      "Cache-Control": "no-store",
      "Cross-Origin-Resource-Policy": "same-origin",
      "X-Frame-Options": "DENY",
    });
    res.end(bytes);
  } catch {
    res.writeHead(404).end();
  }
}).listen(3417, "127.0.0.1", () =>
  console.log("Voice preview at http://" + host),
);
