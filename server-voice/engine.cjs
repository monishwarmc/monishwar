// Pocket TTS, same tokenizer and graph state as the browser worker.
const {parentPort,workerData}=require("node:worker_threads");
const {readFileSync}=require("node:fs");
const path=require("node:path");
const {createDecipheriv}=require("node:crypto");
const dir=path.join(__dirname,"../public/pocket");
const file=name=>new Uint8Array(readFileSync(path.join(dir,name)));
const json=name=>JSON.parse(readFileSync(path.join(dir,name),"utf8"));
const ort=require(path.join(dir,"ort.wasm.min.js"));
ort.env.wasm.numThreads=1;
ort.env.wasm.wasmPaths=dir+path.sep;
ort.env.wasm.wasmBinary=file("ort-wasm-simd-threaded.wasm");
const bytes=readFileSync(path.join(__dirname,"profile.enc"));
const decipher=createDecipheriv("aes-256-gcm",Buffer.from(workerData.key,"hex"),bytes.subarray(0,12));
decipher.setAuthTag(bytes.subarray(-16));
const profile=new Uint8Array(Buffer.concat([decipher.update(bytes.subarray(12,-16)),decipher.final()])).buffer;
const F = (dims, data) =>
  new ort.Tensor(
    "float32",
    data || new Float32Array(dims.reduce((a, b) => a * b, 1)),
    dims,
  );
function state(graph, capacity = 0) {
  return Object.fromEntries(
    graph.states.map((s) => {
      const dims = s.shape.map((n) => (n < 0 ? capacity : n));
      return [
        s.name,
        s.dtype === "int64"
          ? new ort.Tensor("int64", BigInt64Array.of(0n), dims)
          : F(dims),
      ];
    }),
  );
}
// SentencePiece unigram path for normalized English text.
function tokenize(text, dict) {
  const s =
    "▁" +
    text.normalize("NFKC").replace(/[’‘]/g, "'").trim().replace(/\s+/g, "▁");
  const best = Array(s.length + 1).fill(-Infinity),
    links = [];
  best[0] = 0;
  for (let i = 0; i < s.length; i++) {
    for (let j = i + 1; j <= Math.min(i + 48, s.length); j++) {
      const piece = dict.get(s.slice(i, j));
      if (!piece && j !== i + 1) continue;
      const [id, score] = piece || [0, -100];
      if (best[i] + score > best[j]) {
        best[j] = best[i] + score;
        links[j] = [i, id];
      }
    }
  }
  const ids = [];
  for (let j = s.length; j > 0; j = links[j][0]) ids.push(BigInt(links[j][1]));
  return new ort.Tensor("int64", BigInt64Array.from(ids.reverse()), [
    1,
    ids.length,
  ]);
}
async function setup(profile) {
  const session = (name) =>
    ort.InferenceSession.create(file(name + ".onnx"), {
      executionProviders: ["wasm"],
    });
  const [cfg, vocab, voice, lm, flow, dec, txt] = await Promise.all([
    json("bundle.json"),
    json("vocab.json"),
    profile,
    ...[
      "flow_lm_main_int8",
      "flow_lm_flow",
      "mimi_decoder",
      "text_conditioner",
    ].map(session),
  ]);
  return {
    cfg,
    dict: new Map(vocab.map(([s, v], i) => [s, [i, v]])),
    voice: new Float32Array(voice),
    lm,
    flow,
    dec,
    txt,
  };
}
async function render(line, { cfg, dict, voice, lm, flow, dec, txt }) {
  const { embeddings } = await txt.run({ token_ids: tokenize(line, dict) });
  const data = new Float32Array(voice.length + embeddings.data.length);
  data.set(voice);
  data.set(embeddings.data, voice.length);
  const n = data.length / 512,
    limit = Math.min(310, line.length * 2 + 50);
  const g = cfg.graphs;
  const h = state(g.flow_lm_main, n + limit);
  async function step(sequence, text_embeddings) {
    const out = await lm.run({ sequence, text_embeddings, ...h });
    for (const s of g.flow_lm_main.states) h[s.name] = out[s.output];
    return out;
  }
  await step(F([1, 0, 32]), F([1, n, 512], data));
  let seq = F([1, 1, 32], new Float32Array(32).fill(NaN)),
    stop = limit;
  const frames = [],
    empty = F([1, 0, 512]);
  for (let i = 0; i < limit; i++) {
    const o = await step(seq, empty);
    if (i >= 6 && o.eos_logit.data[0] > -1)
      stop = Math.min(stop, i + (line.split(/\s+/).length <= 4 ? 5 : 3));
    if (i >= stop) break;
    const noise = Float32Array.from(
      { length: 32 },
      () =>
        Math.sqrt(-0.6 * Math.log(1 - Math.random())) *
        Math.cos(2 * Math.PI * Math.random()),
    );
    const { latent } = await flow.run({
      c: o.conditioning,
      x: F([1, 32], noise),
    });
    frames.push(...latent.data);
    seq = F([1, 1, 32], latent.data);
  }
  const { audio } = await dec.run({
    latent: F([1, frames.length / 32, 32], Float32Array.from(frames)),
    ...state(g.mimi_decoder),
  });
  return audio.data.slice();
}

(async()=>{
  const models=await setup(profile);
  for(const line of workerData.lines){
    const pcm=await render(line,models);
    parentPort.postMessage(pcm,[pcm.buffer]);
  }
  parentPort.postMessage("done");
})().catch(e=>{console.error("[Pocket]",e.message?.slice(0,190));process.exitCode=1;});
