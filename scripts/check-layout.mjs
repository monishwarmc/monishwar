// Check radial clearance of the redesigned stations against the circular deck.
// Dimensions describe conservative floor rectangles in local metres.
import assert from "node:assert/strict";
import * as W from "../app/constants/world.constants.ts";
const { STAGE_RIG, STAGE_DECK, BOARD, DECK, metres } = W;
assert.equal(STAGE_RIG.riser.width, STAGE_DECK.halfWidth * 2);
assert.equal(STAGE_RIG.riser.depth, STAGE_DECK.halfDepth * 2);
const boardDistance = Math.hypot(W.BOARD_POSITION[0], W.BOARD_POSITION[2]);
for (const [name, distance, halfWidth, back] of [
  [
    "Cinema",
    W.PROJECTS_STATION.distance,
    STAGE_DECK.halfWidth,
    STAGE_DECK.halfDepth,
  ],
  ["About", W.ABOUT_STATION.distance, 4.4, 2.4],
  ["Contact", W.CONTACT_STATION.distance, 3.3, 1.8],
  ["Education", W.PORTAL_STATION.distance, 4.9, 0.8],
  ["Experience", W.WORK_STATION.distance, 4.9, 0.8],
  ["Certificate museum", W.CERTS_STATION.distance, 6.4, 0.65],
  ["Controls", boardDistance, BOARD.panel.width / 2, BOARD.footing.depth / 2],
  ["Skill orbit", W.TREE_STATION.distance, 2.4, 2.4],
]) {
  const edge = Math.hypot(distance + metres(back), metres(halfWidth));
  assert.ok(edge < DECK.walkRadius, name + " exceeds walkable deck");
  console.log(
    name,
    ((DECK.walkRadius - edge) / metres(1)).toFixed(2),
    "m of radial clearance",
  );
}

const a=W.PORTAL_STATION.position, b=W.WORK_STATION.position;
const gap=Math.hypot(a[0]-b[0],a[2]-b[2])/metres(1)-2*Math.hypot(4.34,.8);
assert.ok(gap>3);
console.log("Timeline clearance at least",gap.toFixed(2),"m");
