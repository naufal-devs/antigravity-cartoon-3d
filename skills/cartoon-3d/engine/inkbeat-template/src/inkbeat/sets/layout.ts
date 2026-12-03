// Layout: place props by rule, not by eye, and check the layout BEFORE rendering a storyboard still.
//  - againstWall(): a prop with its back on a wall of a Room, at real distance (no floating, no sinking)
//  - around(): chairs around a table, facing it
//  - scatter(): deterministic clutter (books, bottles, leaves...) that avoids what is already placed
//  - checkLayout(): overlaps between props / characters, things outside the room, walk paths that cross furniture
// All deterministic (no Math.random): the same input gives the same layout on every frame and every render.
//   const L = [ ...againstWall(room, "back", -1.6, "bookshelf"), place("sofa", [0, 0, -1.2]), charAt("mia", [0.6, 0, 0.4]) ];
//   const issues = checkLayout(L, { room, paths: [{ id: "mia", path: walk.path, radius: 0.25 }] });  // [] = clean
import { PROP_SIZE } from "./props";
import type { PropKind } from "./props";
import { onWallOf } from "./room";
import type { RoomSpec, WallSide } from "./room";
import type { V3 } from "../types";

export type Placed = { id: string; kind: string; p: V3; yaw: number; w: number; d: number };

let auto = 0;
const idOf = (kind: string, id?: string) => id ?? `${kind}#${auto++}`;

/** a prop at a position (its footprint comes from PROP_SIZE) */
export const place = (kind: PropKind, p: V3, yaw = 0, id?: string): Placed => ({ id: idOf(kind, id), kind, p, yaw, w: PROP_SIZE[kind][0], d: PROP_SIZE[kind][1] });
/** a standing character's footprint (shoulder width ~0.5 m) */
export const charAt = (id: string, p: V3, r = 0.26): Placed => ({ id, kind: "char", p, yaw: 0, w: r * 2, d: r * 2 });

/** a prop with its back against a wall, u = metres along the wall from its centre */
export const againstWall = (room: RoomSpec, wall: WallSide, u: number, kind: PropKind, gap = 0.02, id?: string): Placed => {
  const d = PROP_SIZE[kind][1];
  const o = onWallOf(room, wall, u, 0, d / 2 + gap);
  return place(kind, o.p, o.yaw, id);
};

/** n chairs around a table, each facing it (seat edge `dist` metres from the table centre) */
export const around = (center: V3, n: number, dist = 0.75, startYaw = 0): Placed[] =>
  Array.from({ length: n }, (_, i) => {
    const a = startYaw + (i / n) * Math.PI * 2;
    const p: V3 = [center[0] + Math.sin(a) * dist, 0, center[2] + Math.cos(a) * dist];
    return place("chair", p, a + Math.PI);
  });

/** deterministic 0..1 */
const rnd = (seed: number, i: number) => {
  const x = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/** n points in a rectangle, at least `gap` apart and outside every `avoid` footprint (deterministic) */
export const scatter = (seed: number, n: number, area: { x0: number; x1: number; z0: number; z1: number }, gap = 0.25, avoid: Placed[] = []): V3[] => {
  const out: V3[] = [];
  for (let i = 0; i < n * 40 && out.length < n; i++) {
    const p: V3 = [area.x0 + (area.x1 - area.x0) * rnd(seed, i * 2), 0, area.z0 + (area.z1 - area.z0) * rnd(seed, i * 2 + 1)];
    if (out.some((q) => Math.hypot(q[0] - p[0], q[2] - p[2]) < gap)) continue;
    if (avoid.some((a) => insideFootprint(a, p, gap / 2))) continue;
    out.push(p);
  }
  return out;
};

// ------------------------------------------------------------------ geometry of footprints
const corners = (a: Placed): [number, number][] => {
  const c = Math.cos(a.yaw);
  const s = Math.sin(a.yaw);
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => {
    const lx = (x * a.w) / 2;
    const lz = (z * a.d) / 2;
    // yaw rotates +z toward +x (three.js rotation about +y)
    return [a.p[0] + lx * c + lz * s, a.p[2] - lx * s + lz * c] as [number, number];
  });
};
const insideFootprint = (a: Placed, p: V3, margin = 0) => {
  const dx = p[0] - a.p[0];
  const dz = p[2] - a.p[2];
  const c = Math.cos(a.yaw);
  const s = Math.sin(a.yaw);
  const lx = dx * c - dz * s;
  const lz = dx * s + dz * c;
  return Math.abs(lx) <= a.w / 2 + margin && Math.abs(lz) <= a.d / 2 + margin;
};
/** separating-axis test of two rotated footprints, shrunk by `tol` metres (touching is fine) */
export const overlaps = (a: Placed, b: Placed, tol = 0.01) => {
  const A = corners(a);
  const B = corners(b);
  for (const poly of [A, B])
    for (let i = 0; i < 4; i++) {
      const [x1, z1] = poly[i];
      const [x2, z2] = poly[(i + 1) % 4];
      const nx = z2 - z1;
      const nz = x1 - x2;
      const L = Math.hypot(nx, nz) || 1;
      const pa = A.map(([x, z]) => (x * nx + z * nz) / L);
      const pb = B.map(([x, z]) => (x * nx + z * nz) / L);
      if (Math.max(...pa) - tol <= Math.min(...pb) || Math.max(...pb) - tol <= Math.min(...pa)) return false;
    }
  return true;
};

/**
 * Problems in a layout, as readable strings ([] = clean):
 *  - two footprints overlapping (rugs are allowed under furniture: kind "rug" is skipped)
 *  - a footprint outside the room walls
 *  - a walk path passing through furniture (except the walker itself)
 */
export const checkLayout = (items: Placed[], o: { room?: RoomSpec; paths?: { id: string; path: [number, number][]; radius?: number }[] } = {}): string[] => {
  const issues: string[] = [];
  const solid = items.filter((a) => a.kind !== "rug");
  for (let i = 0; i < solid.length; i++)
    for (let j = i + 1; j < solid.length; j++) if (overlaps(solid[i], solid[j])) issues.push(`overlap: ${solid[i].id} × ${solid[j].id}`);
  if (o.room) {
    const w = o.room.w ?? 6;
    const d = o.room.d ?? 5;
    for (const a of items) for (const [x, z] of corners(a)) if (Math.abs(x) > w / 2 + 0.005 || z < -d / 2 - 0.005) {
      issues.push(`outside the room: ${a.id}`);
      break;
    }
  }
  for (const pth of o.paths ?? []) {
    const r = pth.radius ?? 0.25;
    for (let k = 1; k < pth.path.length; k++) {
      const [x0, z0] = pth.path[k - 1];
      const [x1, z1] = pth.path[k];
      const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.1));
      for (let s = 0; s <= n; s++) {
        const p: V3 = [x0 + ((x1 - x0) * s) / n, 0, z0 + ((z1 - z0) * s) / n];
        const hit = solid.find((a) => a.id !== pth.id && a.kind !== "char" && insideFootprint(a, p, r));
        if (hit) {
          issues.push(`walk path of ${pth.id} crosses ${hit.id} near [${p[0].toFixed(2)}, ${p[2].toFixed(2)}]`);
          break;
        }
      }
    }
  }
  return issues;
};

/** where to put a character so it SITS on a seat: the knees end just past the seat's front edge, the hips on the
 *  cushion (a short cartoon thigh never reaches the back of a deep sofa, so it sits forward, like a kid on a couch).
 *  Returns position + yaw for <Character3D> and the seat height (metres) to pass as pose.sit. */
export const sitOn = (seat: Placed, height: number, o: { offset?: number; seatH?: number } = {}) => {
  const thigh = 0.2 * height * 1.02 * 0.96;
  const seatH = o.seatH ?? (seat.kind === "sofa" || seat.kind === "armchair" ? 0.5 : seat.kind === "bench" ? 0.47 : 0.5);
  const f = [Math.sin(seat.yaw), Math.cos(seat.yaw)];
  const r = [Math.cos(seat.yaw), -Math.sin(seat.yaw)];
  const along = o.offset ?? 0;
  const knee = seat.d / 2 + 0.04; // knee just past the front edge
  const kneePt = [seat.p[0] + r[0] * along + f[0] * knee, seat.p[2] + r[1] * along + f[1] * knee];
  // the feet stand below the knees (the character's position), the hips sit a thigh behind
  const position: V3 = [kneePt[0] + f[0] * 0.03 * height, 0, kneePt[1] + f[1] * 0.03 * height];
  void thigh;
  return { position, yaw: seat.yaw, sit: seatH };
};
