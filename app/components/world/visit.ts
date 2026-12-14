import { useSyncExternalStore } from "react";
import {
  ABOUT_STATION,
  PROJECTS_STATION,
  PORTAL_STATION,
  WORK_STATION,
  CERTS_STATION,
  CONTACT_STATION,
  TREE_STATION,
  BOARD_POSITION,
  SOFA_POSITION,
  FOUNTAIN,
  GROUND_Y,
  AVATAR_BODY,
  DECK,
  metres,
} from "../../constants/world.constants";
import { PROJECTS } from "../../constants/portfolio.constants";
import { clearEmote } from "../controls/emoteState";
import { release } from "./interactables";
export const sites = {
  fountain: { position: [0, GROUND_Y, 0] as [number, number, number], facing: 0 },
  projects: PROJECTS_STATION,
  about: ABOUT_STATION,
  contact: CONTACT_STATION,
  certificates: CERTS_STATION,
  portal: PORTAL_STATION,
  experience: WORK_STATION,
  skillTree: TREE_STATION,
};
export type Site = keyof typeof sites;
type Point = { x: number; z: number };
type State = {
  site: Site | null;
  phase: "idle" | "walking" | "here" | "blocked";
  index: number;
};
const initial: State = { site: null, phase: "idle", index: 0 };
let state = initial;
const subs = new Set<() => void>();
const subscribe = (fn: () => void) => {
  subs.add(fn);
  return () => {
    subs.delete(fn);
  };
};
function update(p: Partial<State>) {
  state = { ...state, ...p };
  subs.forEach((fn) => fn());
}
export const visit = () => state;
export const useVisit = () =>
  useSyncExternalStore(subscribe, visit, () => initial);
export const selectProject = (index: number) =>
  update({ index: (index + PROJECTS.length) % PROJECTS.length });
export function intent(q: string) {
  const destinationCommand =
    /\b(go|take me|walk|move|head|bring me|show me|visit|navigate)\b/i.test(q);
  if (/\bfountain\b|\bwater feature\b/i.test(q) && destinationCommand)
    return { site: "fountain" as Site, index: state.index };
  const match = [
    /health\s*copilot/i,
    /link\s*bin|hackathon|recycl/i,
    /rubik|cube/i,
    /signature\s*id/i,
    /actor.*class/i,
    /machine learning projects|ml projects/i,
  ].findIndex((r) => r.test(q));
  let site: Site | null = null;
  let index = state.index;
  if (match >= 0) {
    index = match;
    site = "projects";
  } else if (
    /\b(next|another|previous|back one)\b|^yes[.! ]*$/i.test(q) &&
    state.site === "projects"
  ) {
    site = "projects";
    index += /previous|back one/i.test(q) ? -1 : 1;
  } else if (/certif|credential|course|badge/i.test(q)) site = "certificates";
  else if (
    /contact|email|linkedin|whatsapp|phone|reach you|hire you|github profile/i.test(
      q,
    )
  )
    site = "contact";
  else if (/project|built|portfolio demo|show.*demo|your work\b/i.test(q))
    site = "projects";
  else if (
    /educat|college|universit|degree|studied|experience|career|employ|jsw|job|skcet/i.test(
      q,
    )
  )
    site = /experience|career|employ|jsw|job/i.test(q)
      ? "experience"
      : "portal";
  else if (/skill|stack|technolog|language|python|framework/i.test(q))
    site = "skillTree";
  else if (
    /who are you|yourself|about you\b|your name|monishwar|your background|^about$/i.test(
      q,
    )
  )
    site = "about";
  return { site, index: (index + PROJECTS.length) % PROJECTS.length };
}
export function point(site: Site, right: number, forward: number) {
  const {
    facing: f,
    position: [x, , z],
  } = sites[site];
  return {
    x: x + metres(right * Math.cos(f) + forward * Math.sin(f)),
    z: z + metres(forward * Math.cos(f) - right * Math.sin(f)),
  };
}
export const destination = (id: Site) =>
  id === "fountain"
    ? point(id, 0, FOUNTAIN.collision / metres(1) + AVATAR_BODY.radius / metres(1) + 0.28)
    : point(
    id,
    id === "projects" ? 2.25 : id === "certificates" ? 0 : -1.65,
    id === "projects" ? 5.65 : id === "skillTree" ? 5.4 : 4.4,
  );
const obstacles: [number, number, number][] = [];
function add(p: Point, r: number) {
  obstacles.push([p.x, p.z, metres(r + 0.53)]);
}
add({ x: 0, z: 0 }, FOUNTAIN.collision / metres(1));
for (const [x, , z] of [BOARD_POSITION, SOFA_POSITION]) add({ x, z }, 1.7);
for (const [id, r] of [
  ["about", 2.3],
  ["contact", 2.36],
  ["skillTree", 1.58],
] as const)
  add(point(id, 0, 0), r);
for (const i of [-1, 1]) {
  for (const x of [3.02,5.87]) add(point("certificates",i*x,6.75),.82);
  add(point("certificates", i*4.32,6.19),1);
  for(const z of [-1.42,.43,2.28])add(point("projects",i*4.95,z),.73);
  for (const id of ["portal", "experience"] as const)
    add(point(id, i * 1.8, 0), 2.05);
  for (let z = 1; z <= 6; z++) {
    add(point("certificates", i * 6.15, z), 0.42);
    add(point("projects", i * 6.9, z - 3.6), 0.46);
  }
}
for (let i = -6; i <= 6; i++) {
  add(point("projects", i, -3.6), 0.82);
  add(point("certificates", i, Math.max(0, Math.abs(i) - 2) * 0.29), 0.67);
}
// Grid search around the fountain, furniture and exhibit footprints. Rapier
// remains responsible for the actual movement, including climbing stairs.
export function route(start: Point, id: Site) {
  const goal = destination(id),
    step = metres(0.48);
  const queue = [{ x: start.x, z: start.z, parent: -1, gx: 0, gz: 0 }],
    seen = new Set([0]);
  for (let i = 0; i < queue.length; i++) {
    const p = queue[i];
    if (Math.hypot(p.x - goal.x, p.z - goal.z) < step) {
      const path: Point[] = [goal];
      for (let j = i; j > 0; j = queue[j].parent) path.unshift(queue[j]);
      return path;
    }
    for (let a = -1; a <= 1; a++)
      for (let b = -1; b <= 1; b++) {
        const gx = p.gx + a,
          gz = p.gz + b,
          k = gx * 500 + gz;
        if (seen.has(k)) continue;
        const x = start.x + gx * step,
          z = start.z + gz * step;
        if (Math.hypot(x, z) > DECK.walkRadius - 0.025) continue;
        if (
          obstacles.some(([ox, oz, r]) => {
            const d = Math.hypot(x - ox, z - oz);
            return d < r && d <= Math.hypot(p.x - ox, p.z - oz);
          })
        )
          continue;
        seen.add(k);
        queue.push({ x, z, gx, gz, parent: i });
      }
  }
  return [];
}
let path: Point[] | null = null,
  resolve: ((ok: boolean) => void) | null = null,
  elapsed = 0;
export function cancelVisit() {
  resolve?.(false);
  resolve = null;
  path = null;
  clearEmote();
  update({ site: null, phase: "idle" });
}
export function walkTo(id: Site) {
  cancelVisit();
  release();
  elapsed = 0;
  update({ site: id, phase: "walking" });
  return new Promise<boolean>((done) => {
    resolve = done;
  });
}
export function steer(p: Point, dt: number) {
  const id = state.site;
  if (!id || state.phase !== "walking") return null;
  path ??= route(p, id);
  elapsed += dt;
  while (
    path.length &&
    Math.hypot(path[0].x - p.x, path[0].z - p.z) < metres(0.38)
  )
    path.shift();
  if (!path.length || elapsed > 19) {
    const goal = destination(id),
      ok = Math.hypot(p.x - goal.x, p.z - goal.z) < metres(0.8);
    update({ phase: ok ? "here" : "blocked" });
    resolve?.(ok);
    resolve = null;
    return null;
  }
  return path[0];
}
