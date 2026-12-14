const fs = require("node:fs");
const ts = require("typescript");
const THREE = require("three");
const assert = require("node:assert/strict");
const frames = {};
const body = new THREE.Group(),
  neck = new THREE.Bone(),
  head = new THREE.Bone();
neck.name = "Neck";
head.name = "Head";
body.add(neck);
neck.add(head);
const camera = new THREE.PerspectiveCamera();
let seated = false;
const deps = {
  "../audio/voice":{voice:{speaking:true}},
  "../world/interactables": { getInteractionState: () => ({engaged: null}) },
  three: THREE,
  react: { useRef: (current) => ({ current }) },
  "@react-three/fiber": {
    useFrame: (fn, p) => {
      frames[p] = fn;
    },
    useThree: (f) => f({ camera }),
  },
  "@/app/constants/controls.constants": { MOVEMENT: { runSpeed: 1 } },
  "../controls/sitState": { isSitting: () => seated },
  "../contexts/SessionContext": { useSession: () => ({ overlay: "talk" }) },
  "../contexts/MonishwarContext": {
    useMonishwar: () => ({ ref: { current: body } }),
  },
};
const code = ts.transpileModule(
  fs.readFileSync("app/components/scene/HeadTracking.tsx", "utf8"),
  {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  },
).outputText;
const out = {};
new Function("exports", "require", code)(out, (k) => deps[k]);
out.default();
const initial = head.quaternion.clone();
for (let i = 0; i < 1800; i++) {
  frames[-2]();
  assert.ok(initial.angleTo(head.quaternion) < 1e-6);
  const angle = i < 450 ? 0.74 : i / 45;
  camera.position.set(Math.sin(angle), 0.12, Math.cos(angle));
  camera.lookAt(0, 0, 0);
  frames[0.5]({}, i === 5 ? 0 : 1 / 60);
  assert.ok(initial.angleTo(head.quaternion) < 0.85);
  if (i === 400) assert.ok(head.rotation.y > 0.3);
}
seated = true;
frames[-2]();
frames[0.5]({}, 1 / 60);
assert.ok(initial.angleTo(head.quaternion) < 1e-6);
console.log("Gaze checks passed for 1,800 frames and sitting transition.");
