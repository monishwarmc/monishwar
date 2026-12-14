import {getListener,resumeAudio} from "./listener";
import {voice} from "./voice";

// Each server frame contains one mono Float32 sentence at 24 kHz.
// Network chunk boundaries are unrelated to audio boundaries.
export function speakReply(text:string,ticket:string,volume:number,
  begin:()=>void,finish:()=>void,fail:()=>void) {
  const controller=new AbortController();
  const ctx=getListener().context;
  resumeAudio();
  const gain=ctx.createGain(), meter=ctx.createAnalyser();
  meter.fftSize=1024;
  const samples=new Float32Array(meter.fftSize);
  gain.gain.value=volume;
  meter.connect(gain).connect(ctx.destination);
  let closed=false,playing=false,done=false,end=0;
  const sources=new Set<AudioBufferSourceNode>();
  function energy(){
    meter.getFloatTimeDomainData(samples);
    let sum=0;
    for(const x of samples)sum+=x*x;
    return Math.min(1,Math.sqrt(sum/samples.length)*10);
  }
  function stop(){
    if(closed)return;
    closed=true;
    controller.abort();
    for(const source of sources){source.onended=null;source.stop();source.disconnect();}
    sources.clear();
    gain.disconnect();meter.disconnect();
    if(voice.energy===energy)voice.energy=null;
  }
  function complete(){
    if(!closed && done && !sources.size){stop();if(playing)finish();else fail();}
  }
  function schedule(bytes:Uint8Array){
    const buffer=ctx.createBuffer(1,bytes.byteLength/4,24000);
    buffer.getChannelData(0).set(new Float32Array(bytes.slice().buffer));
    const source=ctx.createBufferSource();
    source.buffer=buffer;
    source.connect(meter);
    sources.add(source);
    source.onended=()=>{sources.delete(source);source.disconnect();complete();};
    const at=Math.max(ctx.currentTime+.02,end);
    end=at+buffer.duration+.12;
    source.start(at);
    if(!playing){playing=true;voice.energy=energy;begin();}
  }
  async function run(){
    const response=await fetch("/api/voice",{method:"POST",signal:controller.signal,
      headers:{"Content-Type":"application/json"},body:JSON.stringify({text,ticket})});
    if(!response.ok||!response.body)throw Error("Voice unavailable");
    if(ctx.state!=="running")throw Error("Audio paused");
    const reader=response.body.getReader();
    let pending=new Uint8Array(0);
    while(!closed){
      const part=await reader.read();
      if(closed)return;
      if(part.done)break;
      const joined=new Uint8Array(pending.length+part.value.length);
      joined.set(pending);joined.set(part.value,pending.length);
      pending=joined;
      while(pending.length>=4){
        const n=new DataView(pending.buffer,pending.byteOffset,4).getUint32(0,true);
        if(n%4||!n||n>4000000)throw Error("Invalid audio frame");
        if(pending.length<n+4)break;
        schedule(pending.subarray(4,n+4));
        pending=pending.subarray(n+4);
      }
    }
    if(pending.length)throw Error("Incomplete audio");
    done=true;
    complete();
  }
  void run().catch(()=>{if(!closed){stop();fail();}});
  return stop;
}
