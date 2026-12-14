// Run the actual R3F frame callback with a Three.js camera, without WebGL.
const ts = require("typescript"), fs = require("node:fs");
const assert = require("node:assert/strict"), T = require("three");
const js = path => ts.transpileModule(fs.readFileSync(path,"utf8"),{
  compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}
}).outputText;
require.extensions[".ts"]=(mod,path)=>mod._compile(js(path),path);
const world=require("../app/constants/world.constants.ts");
const {sites}=require("../app/components/world/visit.ts");
const camera=new T.PerspectiveCamera(52,1,.001,50);
const size={width:1440,height:900};
let frame,engaged,zoom=0,x=0,y=0;
const deps={
  "../audio/voice":{voice:{portrait:false}},
  "three":T,
  "react":{useRef:current=>({current}),useEffect:()=>{}},
  "@react-three/fiber":{useFrame:f=>frame=f,useThree:f=>f({camera,size})},
  "@/app/constants/world.constants":world,
  "@/app/constants/controls.constants":{FOLLOW_CAMERA:{lookSensitivity:.005,maxDistance:3}},
  "../world/visit":{sites,visit:()=>({phase:"idle"})},
  "../world/interactables":{getInteractionState:()=>({engaged})},
  "../settings/settings":{useSettings:()=>({lookSensitivity:1,cameraSmoothing:1})},
  "../contexts/SessionContext":{useSession:()=>({overlay:"none"})},
  "../contexts/MonishwarContext":{useMonishwar:()=>({ref:{current:new T.Group()}})},
  "../physics/useCameraClearance":{useCameraClearance:()=>({})},
  "../controls/inputState":{consumeZoom:()=>zoom,consumeLook:()=>({x,y})},
  "../controls/heading":{publishHeading:()=>{}}
};
const component={};
new Function("require","exports",js("app/components/scene/FollowCamera.tsx"))(id=>deps[id],component);
component.default();
const tick=()=>{frame({camera},1/60);camera.updateMatrixWorld();};
for(const lens of [50,60,69,75,90,100]) for(const [width,height] of [[1440,900],[390,844]]) {
  camera.fov=lens;
  Object.assign(size,{width,height});
  for(engaged of Object.keys(sites)) {
    x=y=zoom=0;tick();
    const start=camera.position.clone(),fov=camera.getEffectiveFOV();
    const radius = start.distanceTo(new T.Vector3(...sites[engaged].position));
    // Compare the measured vertical span at the pivot to the previous E view.
    const [w,h,base] = {projects:[17,11,17],certificates:[16,10,15],skillTree:[16,13,16],
      contact:[10,10,11],about:[9.4,6.6,11],portal:[9,7,11],experience:[9,7,11]}[engaged];
    const right=width>=720?Math.min(.38,395/width):0,bottom=width>=720?0:.41;
    const oldSpan=Math.max(h/(1-bottom),w/((width/height)*(1-right)))*1.09*Math.tan(T.MathUtils.degToRad(lens/2))**2/.83;
    const target=new T.Vector3(...sites[engaged].position);
    target.y+=world.metres(h*.46);
    if(engaged==="certificates")target.addScaledVector(new T.Vector3(Math.sin(sites[engaged].facing),0,Math.cos(sites[engaged].facing)),world.metres(3));
    const span=2*start.distanceTo(target)*Math.tan(T.MathUtils.degToRad(fov/2))/world.metres(1);
    const halfDepth=engaged==="projects"?4.2:engaged==="certificates"?4.3:1;
    for(const i of [-1,1]) for(const j of [-1,1]) for(const k of [-1,1]){
      const corner=new T.Vector3(i*w/2,j*h/2,k*halfDepth).multiplyScalar(world.metres(1));
      corner.applyAxisAngle(new T.Vector3(0,1,0),sites[engaged].facing).add(target).project(camera);
      assert.ok(corner.x>=-1 && corner.x<=1-2*right && corner.y>=-1+2*bottom && corner.y<=1,
        JSON.stringify({engaged,width,lens,corner,right,bottom}));
    }
    assert.ok(radius>world.metres(base),engaged);
    if (lens === 69) assert.ok(span/oldSpan>1.4,engaged);
    zoom=.13;tick();
    assert.ok(camera.position.distanceTo(start)>.05);
    const far=camera.position.clone();
    zoom=-.26;tick();
    assert.ok(camera.position.distanceTo(far)>.15);
    zoom=.13;tick();
    assert.ok(camera.position.distanceTo(start)<.0001);
    assert.ok(Math.abs(camera.getEffectiveFOV()-fov)<.001);
    zoom=0;x=2*Math.PI/(72*.005);
    for(let n=0;n<72;n++){
      tick();
      assert.ok(camera.position.y>world.GROUND_Y);
      assert.ok(camera.projectionMatrix.elements.every(Number.isFinite));
      if(n===35)assert.ok(camera.position.distanceTo(start)>.9);
    }
    assert.ok(camera.position.distanceTo(start)<.0001);
    x=0;y=-800;tick();
    assert.ok(camera.position.y>world.GROUND_Y);
  }
}
console.log("Zoom, full orbit and ground limits passed for seven exhibits on desktop and portrait.");

const {beamVertices}=require("../app/components/world/props/beam.ts");
const screen=world.STAGE_RIG.screen;
const edges = new Set();
for(let n=0;n<36;n+=9){
  assert.ok(Math.abs(beamVertices[n+2]+.85)<1e-5);
  const x=beamVertices[n+3],y=beamVertices[n+4]+8,z=beamVertices[n+5]+6.63;
  assert.ok(Math.abs(Math.abs(x)-screen.width/2)<1e-5);
  assert.ok(Math.abs(z-.05)<1e-5);
  const dy=y-screen.lift-world.STAGE_DECK.height;
  assert.ok(Math.min(Math.abs(dy),Math.abs(dy-screen.height))<1e-5);
  edges.add([Math.sign(x),Number(dy>1)].join(","));
}
assert.equal(edges.size,4);
console.log("Projector covers the full four-corner screen. Default inspection span increased at least 40%.");
