importScripts("./ort.wasm.min.js");
ort.env.wasm.numThreads = 1;
ort.env.wasm.wasmPaths = new URL("./", self.location.href).href;
const json = async (url) => (await fetch(url)).json();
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
    ort.InferenceSession.create("./" + name + ".onnx", {
      executionProviders: ["wasm"],
    });
  const [cfg, vocab, voice, lm, flow, dec, txt] = await Promise.all([
    json("bundle.json"),
    json("vocab.json"),
    profile ?? fetch("profile.bin").then((r) => {
      if (!r.ok) throw Error("missing profile");
      return r.arrayBuffer();
    }),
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
let ready;
self.onmessage = async ({ data }) => {
  try {
    const models = await (ready ??= setup(data.profile));
    const lines =
      (data.text ?? data)
        .replace(/\bJSW\b/g, "Jay Ess Double You")
        .replace(/\bAI\b/g, "A I")
        .replace(/M C\./g, "Em See.")
        .replace(/LinkBin/g, "Link Bin")
        .replace(/3D/g, "three D")
        .replace(/8\.14/g, "eight point one four")
        .replace(/DeepLearning\.A I/g, "Deep Learning dot A I")
        .replace(/FastAPI/g, "Fast A P I")
        .replace(/XDC/g, "X D C")
        .replace(/CGPA/g, "C G P A")
        .replace(/2024/g, "twenty twenty four")
        .replace(/2020/g, "twenty twenty")
        .match(/[^.!?]+[.!?]*\s*/g) || [];
    for (const line of lines) {
      let chunk = "";
      for (const word of line.trim().split(/\s+/)) {
        if (chunk.length + word.length > 115 && chunk) {
          const pcm = await render(chunk, models);
          self.postMessage({ pcm }, [pcm.buffer]);
          chunk = "";
        }
        chunk += (chunk ? " " : "") + word.slice(0, 115);
      }
      if (chunk) {
        const pcm = await render(chunk, models);
        self.postMessage({ pcm }, [pcm.buffer]);
      }
    }
    self.postMessage({ done: true });
  } catch (e) {
    self.postMessage({ error: String(e) });
  }
};
