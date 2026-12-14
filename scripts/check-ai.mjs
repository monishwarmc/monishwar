// Test the running app without reading, printing or forwarding an API key.
const port=Number(process.argv[2] || 3000);
if (!Number.isInteger(port) || port<1 || port>65535) throw Error("Expected a port number");
try {
  const result=await fetch("http://127.0.0.1:"+port+"/api/guide",{
    method:"POST",redirect:"error", headers:{"Content-Type":"application/json"},
    body: JSON.stringify({question:"How does my LinkBin project use blockchain?"}),
    signal:AbortSignal.timeout(55000)
  });
  if(!result.ok) throw Error("Guide route returned HTTP "+result.status);
  const data=await result.json();
  console.log("Answer source:",data.source);
  if(data.reason) console.log("Reason:",data.reason);
  if(!["Gemini","Gemma","Groq","Ollama"].includes(data.source) || !data.answer?.trim()) {
    console.error("No generated reply. Check the server terminal for the provider error.");
    process.exitCode=1;
  } else {
    console.log(data.answer);
    if(process.argv.includes("--voice")){
      const ticket=result.headers.get("X-Voice-Ticket");
      if(!ticket)throw Error("Missing voice configuration");
      const r=await fetch("http://127.0.0.1:"+port+"/api/voice",{
        method:"POST",redirect:"error",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({text:data.answer,ticket}),signal:AbortSignal.timeout(60000)
      });
      if(!r.ok)throw Error("Voice returned HTTP "+r.status);
      const bytes=Buffer.from(await r.arrayBuffer());
      let pos=0,seconds=0;
      while(pos<bytes.length){
        const n=bytes.readUInt32LE(pos);
        if(!n||n%4||pos+n+4>bytes.length)throw Error("Malformed PCM");
        seconds+=n/96000;pos+=4+n;
      }
      if(!seconds)throw Error("Empty audio");
      console.log("Speech generated:",seconds.toFixed(2),"seconds");
    }
  }
} catch (error) {
  console.error(error.message);
  console.error("Could not test the guide. Start pnpm dev and specify its port, for example node scripts/check-ai.mjs 3000.");
  process.exitCode=1;
}
