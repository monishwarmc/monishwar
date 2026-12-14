import { STAGE_DECK, STAGE_RIG } from "../../../constants/world.constants";

// In projector coordinates the lens sits 0.85 m in front of its housing.
// The four sides end at the actual iframe plane, just above the poster.
const { width, height, lift } = STAGE_RIG.screen;
const bottom = STAGE_DECK.height + lift - 8;
const z = .05 - 6.63;
const corners = [
  [-width/2,bottom,z], [width/2,bottom,z],
  [width/2,bottom+height,z], [-width/2,bottom+height,z],
];
export const beamVertices = new Float32Array(corners.flatMap((corner,i) =>
  [0,0,-.85,...corner,...corners[(i+1)%4]]
));
