const { Worker } = require("node:worker_threads");
const { readFileSync } = require("node:fs");
const assert = require("node:assert/strict");
const worker=new Worker("./server-voice/engine.cjs",{workerData:{
  key:process.env.PORTFOLIO_VOICE_KEY || readFileSync(".private/voice.key","utf8").trim(),
  lines:["Hi, I'm Monishwar.","I built Link Bin with my team."]
}});
let parts=0;
worker.on("message",msg=>{
  if(msg==="done"){assert.equal(parts,2); console.log("Both voice segments passed");worker.terminate();return;}
  assert.ok(msg instanceof Float32Array && msg.length>7000);
  assert.ok(msg.every(Number.isFinite) && msg.some(v=>Math.abs(v)>.01));
  console.log("Speech seconds",msg.length/24000);
  parts++;
});
worker.on("exit",()=>assert.equal(parts,2));
