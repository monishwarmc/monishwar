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
const V = require("../app/components/world/visit.ts");
const targets = Object.keys(V.sites);
const spawn = { x: 0, z: 0.42 };
const starts = [spawn, ...targets.map(V.destination)];
const tests = {
  "Who are you?": "about",
  email: "contact",
  Projects: "projects",
  "Skill tree": "skillTree",
  Certificates: "certificates",
  Education: "portal",
  experience: "experience",
  "show me LinkBin": "projects",
  "take me to the fountain": "fountain",
  "walk to the fountain": "fountain",
  "tell me about the fountain": null,
};
for (const [q, id] of Object.entries(tests)) {
  assert.equal(V.intent(q).site, id ?? null);
}
async function check() {
  for (const start of starts)
    for (const id of targets) {
      let p = { ...start },
        vx = 0,
        vz = 0;
      const arrived = V.walkTo(id);
      for (let i = 0; i < 1200 && V.visit().phase === "walking"; i++) {
        const t = V.steer(p, 1 / 60);
        if (!t) break;
        const ratio = 0.24 / Math.hypot(t.x - p.x, t.z - p.z);
        vx += ((t.x - p.x) * ratio - vx) * 0.2;
        vz += ((t.z - p.z) * ratio - vz) * 0.2;
        p.x += vx / 60;
        p.z += vz / 60;
      }
      assert.equal(V.visit().phase, "here", JSON.stringify({ start, id, p }));
      assert.ok(await arrived);
    }
  const interrupted = V.walkTo("projects");
  V.cancelVisit();
  assert.equal(await interrupted, false);
  console.log(starts.length * targets.length, "destination routes and interruption passed");
}
check().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
