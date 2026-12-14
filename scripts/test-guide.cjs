const ts = require("typescript");
const fs = require("node:fs");
const assert = require("node:assert/strict");
require.extensions[".ts"] = (mod, path) =>
  mod._compile(
    ts.transpileModule(fs.readFileSync(path, "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    }).outputText,
    path,
  );
const { POST } = require("../app/api/guide/route.ts");
const ask = (question) =>
  POST(
    new Request("http://localhost/api/guide", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, history: ["Visitor: Projects"] }),
    }),
  );
(async () => {
  for (const key of ["GROQ_API_KEYS","GEMINI_API_KEYS","GROQ_API_KEY","GROQ_MODEL","GUIDE_PROVIDER","OLLAMA_MODEL","GEMINI_API_KEY","GEMMA_API_KEY","GEMINI_MODEL","GEMMA_MODEL","GEMINI_FALLBACK_MODEL"]) delete process.env[key];
  assert.equal((await ask(" ")).status, 400);
  assert.equal((await ask("x".repeat(401))).status, 400);
  assert.match((await (await ask("Education")).json()).answer, /8.14/);
  assert.match((await (await ask("Projects")).json()).answer, /LinkBin/);
  assert.match((await (await ask("Tell me about the fountain")).json()).answer, /center of my island/i);
  process.env.GEMINI_API_KEY = "test-only";
  global.fetch = async (url, options) => {
    assert.equal(options.headers["x-goog-api-key"], "test-only");
    assert.match(options.body, /Visitor: Projects/);
    assert.match(options.body, /Health Copilot/);
    return Response.json({
      candidates: [
        {
          content: {
            parts: [{ thought: true, text: "internal" }, { text: "Reply" }],
          },
        },
      ],
    });
  };
  assert.deepEqual(await (await ask("What else?")).json(), {
    answer: "Reply",
    source: "Gemini",
  });
  const success = global.fetch;
  for (const [statuses,source] of [
    [[503], "Gemini"], [[503,503], "Gemma"], [[503,503,503], "Local tour"],
    [[403],"Local tour"], [[429],"Local tour"], [[404],"Gemma"]
  ]) {
    const urls = [];
    process.env.GEMINI_API_KEY="test-only-"+statuses.join("-");
    global.fetch = async (url, options) => {
      urls.push(url);
      const status = statuses[urls.length-1];
      return status ? new Response(null,{status}) : success(url,{...options,headers:{"x-goog-api-key":"test-only"}});
    };
    const data = await (await ask("What else did you build?")).json();
    assert.equal(data.source,source);
    assert.equal(urls.length,statuses.length+Number(source!=="Local tour"));
    assert.match(urls[0], /gemini-3.1-flash-lite/);
    if (source==="Gemma") assert.match(urls.at(-1),/gemma-4-26b/);
  }
  process.env.GEMINI_API_KEY="test-only";
  const calls = [], logs = [];
  const warn = console.warn;
  console.warn = (...args) => logs.push(args.join(" "));
  process.env.GROQ_API_KEY = "groq-test";
  global.fetch = async (url, options) => {
    calls.push({url,options});
    if (url.startsWith("https://generativelanguage.")) return Response.json({
      error:{status:"INVALID_ARGUMENT",message:"API key not valid. test-only",
        details:[{reason:"API_KEY_INVALID"}]}
    }, {status:400});
    if (url.startsWith("http://127.0.0.1:11434/"))
      return Response.json({message:{content:"Local generation"}});
    return Response.json({choices:[{message:{content:"Alternate generation"}}]});
  };
  const run = async () => (await ask("How did you build LinkBin?")).json();
  assert.deepEqual(await run(), {source:"Groq",answer:"Alternate generation"});
  assert.equal(calls.length,2);
  assert.match(calls[1].url,/^https:\/\/api.groq.com\/openai\/v1\/chat\/completions$/);
  assert.equal(calls[1].options.headers.Authorization,"Bearer groq-test");
  assert.ok(!JSON.stringify(calls[1]).includes("test-only"));
  assert.match(logs.join(" "), /API_KEY_INVALID/);
  assert.doesNotMatch(logs.join(" "), /test-only|groq-test/);
  process.env.GUIDE_PROVIDER = "ollama";
  assert.equal((await run()).source,"Ollama");
  assert.equal(calls.length,3);
  assert.doesNotMatch(JSON.stringify(calls[2]),/test-only|groq-test/);
  process.env.GUIDE_PROVIDER = "groq";
  assert.equal((await run()).source,"Groq");
  assert.equal(calls.length,4);
  delete process.env.GROQ_API_KEY;
  assert.equal((await run()).source,"Local tour");
  assert.equal(calls.length,4);
  process.env.GROQ_API_KEYS='["bad","busy","working","working"]';
  const tried=[];
  global.fetch=async (url,options)=>{
    const token=options.headers.Authorization.split(" ")[1];
    tried.push(token);
    if(token==="working")return Response.json({choices:[{message:{content:"I build AI tools."}}]});
    return new Response(null,{status:token==="bad"?401:429});
  };
  assert.equal((await run()).source,"Groq");
  assert.equal((await run()).source,"Groq");
  assert.deepEqual(tried,["bad","busy","working","working"]);
  console.warn=warn;
  console.log("Guide tests passed, including Google 400, Groq failover, local Ollama and credential isolation.");
})();
