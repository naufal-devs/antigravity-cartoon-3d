// Set props at REAL scale (metres; a character is 1.6–1.9 m): chunky, toy-like, painted textures, a light bevel cap on
// top edges, no brands. Every prop stands on y = 0 at its origin, faces +z, and exports its footprint (w × d) in
// PROP_SIZE so sets/layout.ts can place it against walls and check overlaps. Pure functions of their props (and t).
//   <Sofa p={[0, 0, -1.6]} color="#c8645a" />   <Bookshelf p={[1.8, 0, -2.2]} yaw={-0.2} seed={3} />
import React from "react";
import { boxG, coreMat, cylG, sphG, coneG, torG, M } from "../core/kit";
import type { V3 } from "../types";

type P = { p: V3; yaw?: number; s?: number };
const G: React.FC<P & { children: React.ReactNode }> = ({ p, yaw = 0, s = 1, children }) => (
  <group position={p} rotation={[0, yaw, 0]} scale={s}>
    {children}
  </group>
);
/** deterministic 0..1 from a seed and an index (never Math.random) */
export const hash = (seed: number, i: number) => {
  const x = Math.sin(seed * 127.1 + i * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const PAL = ["#c8645a", "#e0a84a", "#5a8ac8", "#6aa86a", "#b87ab8", "#e8d8b0", "#4a6a8a", "#d87a4a"];
/** a box with a slightly lighter bevel cap: the toy sheen on top edges */
const Bev: React.FC<{ w: number; h: number; d: number; c: string; p: V3; tex?: "wood" | "planks" | "fabric" | "metal" | "plaster" | "stone" | "paper"; cap?: string }> = ({ w, h, d, c, p, tex, cap }) => (
  <group position={p}>
    <M g={boxG(w, h, d)} c={c} tex={tex} />
    <M g={boxG(w + 0.012, 0.018, d + 0.012)} c={cap ?? c} tex={tex} p={[0, h / 2 - 0.006, 0]} />
  </group>
);

/** footprints (w along x, d along z) for layout and overlap checks */
export const PROP_SIZE = {
  table: [1.2, 0.75], coffeeTable: [1.0, 0.55], chair: [0.48, 0.5], sofa: [2.0, 0.9], armchair: [0.9, 0.85], bed: [1.5, 2.1],
  bookshelf: [0.9, 0.35], desk: [1.3, 0.65], tvStand: [1.4, 0.45], fridge: [0.75, 0.7], counter: [1.8, 0.62], cabinet: [0.8, 0.45],
  floorLamp: [0.4, 0.4], plant: [0.5, 0.5], rug: [2.2, 1.5], wardrobe: [1.2, 0.6], bench: [1.6, 0.45], tree: [1.6, 1.6], bush: [0.9, 0.8],
  trashBin: [0.45, 0.45], streetLamp: [0.4, 0.4], mailbox: [0.4, 0.4], stall: [2.4, 1.4], fence: [2.0, 0.1], car: [3.8, 1.75],
} as const;
export type PropKind = keyof typeof PROP_SIZE;

// ------------------------------------------------------------------ furniture
export const Table: React.FC<P & { color?: string; w?: number; d?: number }> = ({ color = "#b07a48", w = 1.2, d = 0.75, ...g }) => (
  <G {...g}>
    <Bev w={w} h={0.05} d={d} c={color} tex="wood" p={[0, 0.725, 0]} />
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], i) => (
      <M key={i} g={boxG(0.06, 0.7, 0.06)} c={color} tex="wood" p={[x * (w / 2 - 0.07), 0.35, z * (d / 2 - 0.07)]} />
    ))}
  </G>
);
export const CoffeeTable: React.FC<P & { color?: string }> = ({ color = "#8a5a3a", ...g }) => (
  <G {...g}>
    <Bev w={1.0} h={0.06} d={0.55} c={color} tex="wood" p={[0, 0.42, 0]} />
    <M g={boxG(0.9, 0.03, 0.45)} c={color} tex="wood" p={[0, 0.12, 0]} />
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], i) => <M key={i} g={cylG(0.025, 0.02, 0.4, 10)} c="#3a2a22" p={[x * 0.44, 0.2, z * 0.22]} />)}
  </G>
);
export const Chair: React.FC<P & { color?: string; seat?: string }> = ({ color = "#9a6a42", seat = "#c8645a", ...g }) => (
  <G {...g}>
    <Bev w={0.46} h={0.05} d={0.46} c={color} tex="wood" p={[0, 0.45, 0]} />
    <M g={boxG(0.42, 0.04, 0.42)} c={seat} tex="fabric" p={[0, 0.485, 0]} />
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], i) => <M key={i} g={boxG(0.045, 0.45, 0.045)} c={color} tex="wood" p={[x * 0.19, 0.225, z * 0.19]} />)}
    <Bev w={0.46} h={0.42} d={0.05} c={color} tex="wood" p={[0, 0.69, -0.205]} />
  </G>
);
export const Sofa: React.FC<P & { color?: string; w?: number }> = ({ color = "#c8645a", w = 2.0, ...g }) => (
  <G {...g}>
    <M g={boxG(w, 0.26, 0.86)} c={color} tex="fabric" p={[0, 0.2, 0]} />
    {[-1, 1].map((s) => <M key={s} g={boxG((w - 0.36) / 2 - 0.02, 0.16, 0.7)} c={color} tex="fabric" p={[(s * (w - 0.36)) / 4, 0.41, 0.06]} />)}
    <M g={boxG(w, 0.5, 0.2)} c={color} tex="fabric" p={[0, 0.55, -0.33]} />
    {[-1, 1].map((s) => <M key={s} g={boxG(0.18, 0.46, 0.86)} c={color} tex="fabric" p={[s * (w / 2 - 0.09), 0.43, 0]} />)}
    {[-1, 1].map((s) => <M key={s} g={boxG(0.38, 0.3, 0.12)} c={s < 0 ? "#e8d8b0" : "#e0a84a"} tex="fabric" p={[s * (w / 2 - 0.42), 0.62, -0.18]} r={[0.2, s * 0.25, 0]} />)}
    {[-1, 1].map((s) => <M key={s} g={cylG(0.03, 0.025, 0.08, 8)} c="#3a2a22" p={[s * (w / 2 - 0.1), 0.04, 0.3]} />)}
  </G>
);
export const Armchair: React.FC<P & { color?: string }> = ({ color = "#5a8ac8", ...g }) => <Sofa {...g} color={color} w={0.9} />;
export const Bed: React.FC<P & { color?: string; blanket?: string }> = ({ color = "#9a6a42", blanket = "#5a8ac8", ...g }) => (
  <G {...g}>
    <M g={boxG(1.5, 0.3, 2.0)} c={color} tex="wood" p={[0, 0.2, 0]} />
    <M g={boxG(1.44, 0.18, 1.94)} c="#f4efe4" tex="fabric" p={[0, 0.44, 0]} />
    <M g={boxG(1.48, 0.1, 1.35)} c={blanket} tex="fabric" p={[0, 0.56, 0.3]} />
    {[-1, 1].map((s) => <M key={s} g={boxG(0.6, 0.14, 0.36)} c="#ffffff" tex="fabric" p={[s * 0.36, 0.6, -0.72]} />)}
    <Bev w={1.56} h={0.95} d={0.08} c={color} tex="wood" p={[0, 0.48, -1.02]} />
  </G>
);
/** a bookshelf filled with books, binders and an object or two (seed varies the fill) */
export const Bookshelf: React.FC<P & { color?: string; seed?: number; h?: number }> = ({ color = "#8a5a3a", seed = 1, h = 1.8, ...g }) => {
  const rows = Math.round(h / 0.38);
  return (
    <G {...g}>
      <M g={boxG(0.9, h, 0.04)} c={color} tex="wood" p={[0, h / 2, -0.155]} />
      {[-1, 1].map((s) => <Bev key={s} w={0.04} h={h} d={0.34} c={color} tex="wood" p={[s * 0.43, h / 2, 0]} />)}
      {Array.from({ length: rows + 1 }, (_, r) => <M key={r} g={boxG(0.86, 0.03, 0.33)} c={color} tex="wood" p={[0, 0.03 + (r * (h - 0.06)) / rows, 0]} />)}
      {Array.from({ length: rows }, (_, r) => {
        let x = -0.38;
        const items: React.ReactNode[] = [];
        for (let i = 0; i < 14 && x < 0.36; i++) {
          const k = hash(seed + r * 7, i);
          const bw = 0.03 + k * 0.035;
          const bh = 0.2 + hash(seed, i + r * 13) * 0.1;
          if (k > 0.86 && i > 2) {
            items.push(<M key={i} g={sphG(0.06, 12)} c={PAL[(i + r) % PAL.length]} p={[x + 0.06, 0.05 + (r * (h - 0.06)) / rows + 0.06, 0.02]} />);
            x += 0.15;
            continue;
          }
          items.push(<M key={i} g={boxG(bw, bh, 0.22)} c={PAL[Math.floor(k * 97) % PAL.length]} tex="paper" p={[x + bw / 2, 0.045 + (r * (h - 0.06)) / rows + bh / 2, 0]} r={[0, 0, k > 0.8 ? 0.18 : 0]} />);
          x += bw + 0.004;
        }
        return <group key={r}>{items}</group>;
      })}
    </G>
  );
};
export const Desk: React.FC<P & { color?: string; laptop?: boolean }> = ({ color = "#d8b888", laptop = true, ...g }) => (
  <G {...g}>
    <Bev w={1.3} h={0.04} d={0.65} c={color} tex="wood" p={[0, 0.74, 0]} />
    <M g={boxG(0.42, 0.6, 0.6)} c={color} tex="wood" p={[0.42, 0.42, 0]} />
    {[0.25, 0.5].map((y) => <M key={y} g={boxG(0.06, 0.02, 0.01)} c="#5a4a3a" p={[0.42, y, 0.305]} />)}
    {[[-1, -1], [-1, 1]].map(([x, z], i) => <M key={i} g={boxG(0.05, 0.72, 0.05)} c={color} tex="wood" p={[x * 0.6, 0.36, z * 0.27]} />)}
    {laptop ? <Laptop p={[-0.15, 0.76, 0.02]} /> : null}
    <M g={cylG(0.04, 0.035, 0.1, 14)} c="#e8d8b0" p={[0.45, 0.81, 0.12]} />
    <M g={boxG(0.22, 0.02, 0.3)} c="#f4efe4" tex="paper" p={[0.3, 0.77, -0.08]} r={[0, 0.3, 0]} />
  </G>
);
/** a generic laptop (no brand mark); open = screen angle 0..1 */
export const Laptop: React.FC<P & { open?: number; screen?: string; glow?: number }> = ({ open = 1, screen = "#9fd0f0", glow = 0.9, ...g }) => (
  <G {...g}>
    <M g={boxG(0.34, 0.018, 0.24)} c="#b8bec8" tex="metal" p={[0, 0.009, 0]} />
    <group position={[0, 0.018, -0.115]} rotation={[-1.75 * open + 0.0, 0, 0]}>
      <M g={boxG(0.34, 0.012, 0.23)} c="#b8bec8" tex="metal" p={[0, 0, 0.115]} />
      <mesh geometry={boxG(0.31, 0.002, 0.2)} material={coreMat(screen, glow)} position={[0, -0.007, 0.115]} />
    </group>
  </G>
);
export const TVStand: React.FC<P & { color?: string; screen?: string; on?: boolean }> = ({ color = "#6a4a3a", screen = "#3a6a9a", on = true, ...g }) => (
  <G {...g}>
    <Bev w={1.4} h={0.45} d={0.42} c={color} tex="wood" p={[0, 0.25, 0]} />
    {[-1, 1].map((s) => <M key={s} g={boxG(0.6, 0.3, 0.01)} c={color} tex="wood" p={[s * 0.33, 0.25, 0.212]} />)}
    <M g={boxG(1.1, 0.64, 0.05)} c="#1e2028" p={[0, 0.88, -0.05]} />
    <mesh geometry={boxG(1.04, 0.58, 0.01)} material={coreMat(on ? screen : "#15161c", on ? 0.9 : 1)} position={[0, 0.88, -0.02]} />
    <M g={boxG(0.3, 0.03, 0.18)} c="#1e2028" p={[0, 0.49, -0.05]} />
  </G>
);
export const Fridge: React.FC<P & { color?: string }> = ({ color = "#e8eef2", ...g }) => (
  <G {...g}>
    <Bev w={0.72} h={1.8} d={0.68} c={color} tex="metal" p={[0, 0.9, 0]} />
    <M g={boxG(0.72, 0.012, 0.01)} c="#9aa4b0" p={[0, 1.2, 0.342]} />
    {[1.45, 0.75].map((y) => <M key={y} g={boxG(0.03, 0.3, 0.04)} c="#9aa4b0" tex="metal" p={[0.28, y, 0.36]} />)}
    {[0, 1, 2].map((i) => <M key={i} g={boxG(0.07, 0.07, 0.012)} c={PAL[i * 2]} p={[-0.15 + i * 0.1, 1.5 - i * 0.12, 0.346]} />)}
  </G>
);
export const Counter: React.FC<P & { color?: string; top?: string; w?: number }> = ({ color = "#e8d8b0", top = "#9aa4b0", w = 1.8, ...g }) => (
  <G {...g}>
    <M g={boxG(w, 0.86, 0.6)} c={color} tex="wood" p={[0, 0.43, 0]} />
    <Bev w={w + 0.04} h={0.05} d={0.64} c={top} tex="stone" p={[0, 0.885, 0.01]} />
    {Array.from({ length: Math.round(w / 0.6) }, (_, i) => <M key={i} g={boxG(0.12, 0.02, 0.02)} c="#7a6a5a" p={[-w / 2 + 0.3 + i * 0.6, 0.72, 0.305]} />)}
    <M g={cylG(0.09, 0.07, 0.12, 14)} c="#c8645a" p={[-w / 2 + 0.35, 0.97, 0]} />
    <M g={boxG(0.3, 0.02, 0.2)} c="#c8945a" tex="wood" p={[0.2, 0.92, 0.05]} />
  </G>
);
export const Wardrobe: React.FC<P & { color?: string }> = ({ color = "#a87a52", ...g }) => (
  <G {...g}>
    <Bev w={1.2} h={2.0} d={0.58} c={color} tex="wood" p={[0, 1.0, 0]} />
    <M g={boxG(0.01, 1.8, 0.01)} c="#5a3a2a" p={[0, 1.0, 0.296]} />
    {[-1, 1].map((s) => <M key={s} g={cylG(0.012, 0.012, 0.12, 8)} c="#e0c070" p={[s * 0.06, 1.05, 0.31]} />)}
  </G>
);
export const Cabinet: React.FC<P & { color?: string }> = ({ color = "#c89a6a", ...g }) => (
  <G {...g}>
    <Bev w={0.8} h={0.8} d={0.44} c={color} tex="wood" p={[0, 0.4, 0]} />
    {[0.25, 0.55].map((y) => <M key={y} g={boxG(0.12, 0.02, 0.02)} c="#5a4a3a" p={[0, y, 0.225]} />)}
    <M g={cylG(0.07, 0.09, 0.18, 14)} c="#5a8ac8" p={[-0.22, 0.89, 0]} />
    <M g={sphG(0.12, 12)} c="#6aa86a" p={[-0.22, 1.05, 0]} />
    <M g={boxG(0.22, 0.28, 0.04)} c="#e8d8b0" p={[0.2, 0.94, -0.1]} r={[-0.15, 0, 0]} />
  </G>
);
export const Rug: React.FC<P & { color?: string; w?: number; d?: number }> = ({ color = "#b87a5a", w = 2.2, d = 1.5, ...g }) => (
  <G {...g}>
    <M g={boxG(w, 0.012, d)} c={color} tex="fabric" p={[0, 0.006, 0]} cast={false} />
    <M g={boxG(w - 0.3, 0.014, d - 0.3)} c="#e8d8b0" tex="fabric" p={[0, 0.007, 0]} cast={false} />
    <M g={boxG(w - 0.42, 0.016, d - 0.42)} c={color} tex="fabric" p={[0, 0.008, 0]} cast={false} />
  </G>
);
// ------------------------------------------------------------------ lights, plants, small things
export const FloorLamp: React.FC<P & { on?: number; shade?: string }> = ({ on = 1, shade = "#f4e2b8", ...g }) => (
  <G {...g}>
    <M g={cylG(0.16, 0.18, 0.04, 18)} c="#3a3a42" tex="metal" p={[0, 0.02, 0]} />
    <M g={cylG(0.018, 0.018, 1.45, 10)} c="#3a3a42" tex="metal" p={[0, 0.74, 0]} />
    <M g={cylG(0.14, 0.22, 0.3, 20, true)} c={shade} tex="fabric" p={[0, 1.52, 0]} side={2} />
    <mesh geometry={sphG(0.06, 12)} material={coreMat("#ffe0a0", 0.6 + 0.6 * on)} position={[0, 1.45, 0]} />
    {on > 0 ? <pointLight position={[0, 1.4, 0.1]} color="#ffc070" intensity={3.5 * on} distance={5} decay={2} /> : null}
  </G>
);
export const Plant: React.FC<P & { pot?: string; h?: number; seed?: number }> = ({ pot = "#c8645a", h = 0.9, seed = 2, ...g }) => (
  <G {...g}>
    <M g={cylG(0.2, 0.15, 0.34, 18)} c={pot} p={[0, 0.17, 0]} />
    <M g={cylG(0.21, 0.21, 0.04, 18)} c={pot} p={[0, 0.34, 0]} />
    {Array.from({ length: 7 }, (_, i) => {
      const a = (i / 7) * Math.PI * 2 + hash(seed, i);
      const l = h * (0.45 + 0.35 * hash(seed, i + 9));
      return (
        <group key={i} position={[0, 0.34, 0]} rotation={[Math.cos(a) * 0.55, a, Math.sin(a) * 0.55]}>
          <M g={sphG(0.11, 12)} c={i % 2 ? "#4a9a5a" : "#5aae5a"} p={[0, l * 0.6, 0]} s={[0.55, 1.6, 0.35]} />
        </group>
      );
    })}
  </G>
);
export const WallClock: React.FC<P & { t?: number }> = ({ t = 0, ...g }) => (
  <G {...g}>
    <M g={cylG(0.17, 0.17, 0.04, 28)} c="#fffaf0" p={[0, 0, 0.02]} r={[Math.PI / 2, 0, 0]} />
    <M g={torG(0.17, 0.02)} c="#3a2a22" p={[0, 0, 0.04]} />
    <M g={boxG(0.012, 0.11, 0.01)} c="#2a2a2a" p={[0, 0.05, 0.05]} r={[0, 0, -t * 0.1]} />
    <M g={boxG(0.016, 0.07, 0.01)} c="#2a2a2a" p={[0, 0.03, 0.052]} r={[0, 0, -t * 0.01 - 1]} />
  </G>
);
export const Frame: React.FC<P & { w?: number; h?: number; art?: string; seed?: number }> = ({ w = 0.5, h = 0.4, art, seed = 1, ...g }) => (
  <G {...g}>
    <M g={boxG(w, h, 0.03)} c="#3a2a22" tex="wood" p={[0, 0, 0.015]} />
    <M g={boxG(w - 0.08, h - 0.08, 0.01)} c={art ?? PAL[Math.floor(hash(seed, 1) * PAL.length)]} tex="paper" p={[0, 0, 0.032]} />
    <M g={sphG(Math.min(w, h) * 0.14, 10)} c="#f4e2b8" p={[(hash(seed, 2) - 0.5) * w * 0.4, h * 0.12, 0.04]} s={[1, 1, 0.2]} />
  </G>
);
export const TrashBin: React.FC<P & { color?: string }> = ({ color = "#5a8a6a", ...g }) => (
  <G {...g}>
    <M g={cylG(0.2, 0.17, 0.6, 18)} c={color} tex="metal" p={[0, 0.3, 0]} />
    <M g={cylG(0.215, 0.215, 0.05, 18)} c={color} p={[0, 0.62, 0]} />
  </G>
);
// ------------------------------------------------------------------ outdoor
export const Tree: React.FC<P & { h?: number; seed?: number; leaf?: string }> = ({ h = 3.6, seed = 1, leaf = "#5aa04a", ...g }) => (
  <G {...g}>
    <M g={cylG(0.11, 0.17, h * 0.5, 12)} c="#7a5236" tex="wood" p={[0, h * 0.25, 0]} />
    {Array.from({ length: 6 }, (_, i) => {
      const a = (i / 6) * Math.PI * 2 + hash(seed, i);
      const r = 0.45 + 0.25 * hash(seed, i + 3);
      return <M key={i} g={sphG(r, 14)} c={i % 2 ? leaf : "#4a8a3e"} p={[Math.cos(a) * 0.45, h * 0.62 + hash(seed, i + 7) * 0.5, Math.sin(a) * 0.45]} />;
    })}
    <M g={sphG(0.62, 16)} c={leaf} p={[0, h * 0.82, 0]} />
  </G>
);
export const Bush: React.FC<P & { seed?: number }> = ({ seed = 1, ...g }) => (
  <G {...g}>
    {Array.from({ length: 4 }, (_, i) => <M key={i} g={sphG(0.28 + 0.1 * hash(seed, i), 12)} c={i % 2 ? "#4a8a3e" : "#5aa04a"} p={[(i - 1.5) * 0.22, 0.28 + 0.06 * hash(seed, i + 4), (hash(seed, i + 8) - 0.5) * 0.2]} />)}
  </G>
);
export const Bench: React.FC<P & { color?: string }> = ({ color = "#b07a48", ...g }) => (
  <G {...g}>
    {[0, 1, 2].map((i) => <Bev key={i} w={1.6} h={0.04} d={0.12} c={color} tex="wood" p={[0, 0.45, -0.15 + i * 0.14]} />)}
    {[0, 1].map((i) => <Bev key={i} w={1.6} h={0.12} d={0.04} c={color} tex="wood" p={[0, 0.7 + i * 0.16, -0.24]} />)}
    {[-1, 1].map((s) => <M key={s} g={boxG(0.06, 0.45, 0.4)} c="#3a3a42" tex="metal" p={[s * 0.68, 0.225, 0]} />)}
    {[-1, 1].map((s) => <M key={s} g={boxG(0.05, 0.5, 0.05)} c="#3a3a42" tex="metal" p={[s * 0.68, 0.7, -0.24]} />)}
  </G>
);
export const StreetLamp: React.FC<P & { on?: number }> = ({ on = 1, ...g }) => (
  <G {...g}>
    <M g={cylG(0.06, 0.08, 3.6, 12)} c="#2a3238" tex="metal" p={[0, 1.8, 0]} />
    <M g={boxG(0.06, 0.06, 0.5)} c="#2a3238" tex="metal" p={[0, 3.55, 0.22]} />
    <M g={coneG(0.2, 0.18, 14)} c="#2a3238" p={[0, 3.5, 0.45]} />
    <mesh geometry={sphG(0.09, 12)} material={coreMat("#ffd890", 0.6 + 0.6 * on)} position={[0, 3.4, 0.45]} />
    {on > 0 ? <pointLight position={[0, 3.3, 0.45]} color="#ffb860" intensity={6 * on} distance={7} decay={2} /> : null}
  </G>
);
export const Mailbox: React.FC<P & { color?: string }> = ({ color = "#c83a3a", ...g }) => (
  <G {...g}>
    <M g={boxG(0.08, 1.0, 0.08)} c="#5a4a3a" tex="wood" p={[0, 0.5, 0]} />
    <M g={boxG(0.3, 0.26, 0.45)} c={color} tex="metal" p={[0, 1.13, 0]} />
    <M g={cylG(0.15, 0.15, 0.45, 16, false, 0, Math.PI)} c={color} tex="metal" p={[0, 1.26, 0]} r={[Math.PI / 2, 0, Math.PI / 2]} />
  </G>
);
export const Fence: React.FC<P & { w?: number; color?: string }> = ({ w = 2.0, color = "#f4efe4", ...g }) => (
  <G {...g}>
    {Array.from({ length: Math.round(w / 0.2) }, (_, i) => <Bev key={i} w={0.1} h={0.9} d={0.04} c={color} tex="wood" p={[-w / 2 + 0.1 + i * 0.2, 0.45, 0]} />)}
    {[0.25, 0.65].map((y) => <M key={y} g={boxG(w, 0.08, 0.03)} c={color} tex="wood" p={[0, y, -0.035]} />)}
  </G>
);
/** a market stall with a striped awning and goods on the counter */
export const Stall: React.FC<P & { color?: string; seed?: number }> = ({ color = "#c83a3a", seed = 4, ...g }) => (
  <G {...g}>
    <M g={boxG(2.4, 0.9, 0.8)} c="#b07a48" tex="planks" p={[0, 0.45, 0.2]} />
    <Bev w={2.5} h={0.05} d={0.9} c="#8a5a3a" tex="wood" p={[0, 0.92, 0.2]} />
    {[-1, 1].map((s) => <M key={s} g={boxG(0.08, 2.3, 0.08)} c="#6a4a3a" tex="wood" p={[s * 1.18, 1.15, -0.4]} />)}
    {Array.from({ length: 8 }, (_, i) => <M key={i} g={boxG(0.32, 0.04, 1.3)} c={i % 2 ? "#f4ead6" : color} tex="fabric" p={[-1.12 + i * 0.32, 2.3, 0.15]} r={[0.28, 0, 0]} />)}
    {Array.from({ length: 9 }, (_, i) => <M key={i} g={sphG(0.08, 10)} c={PAL[Math.floor(hash(seed, i) * PAL.length)]} p={[-1.0 + i * 0.25, 1.02, 0.2 + (i % 2) * 0.15]} />)}
  </G>
);
/** a chunky toy car (no brand) */
export const Car: React.FC<P & { color?: string }> = ({ color = "#5a8ac8", ...g }) => (
  <G {...g}>
    <M g={boxG(1.7, 0.55, 3.7)} c={color} tex="metal" p={[0, 0.55, 0]} />
    <M g={boxG(1.5, 0.5, 1.9)} c={color} tex="metal" p={[0, 1.07, -0.2]} />
    <mesh geometry={boxG(1.52, 0.38, 1.7)} material={coreMat("#bfe6ff", 0.6)} position={[0, 1.08, -0.2]} />
    {[[-1, 1.2], [1, 1.2], [-1, -1.2], [1, -1.2]].map(([x, z], i) => <M key={i} g={cylG(0.33, 0.33, 0.24, 18)} c="#22222a" p={[x * 0.8, 0.33, z]} r={[0, 0, Math.PI / 2]} />)}
    {[-1, 1].map((s) => <mesh key={s} geometry={sphG(0.1, 10)} material={coreMat("#fff4c0", 0.9)} position={[s * 0.55, 0.62, 1.86]} />)}
  </G>
);
