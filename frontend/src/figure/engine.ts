// A simple jointed figure for the exercise animations.
//
// Angles are in degrees on screen: 0 = pointing down, 90 = right, 180 = up,
// -90 = left. A limb is posed either by joint angles (`a`) or by a target
// point for the hand/foot (`to`), solved with two-bone IK so planted hands
// and feet stay put while the body moves.
//
// Limb names: in a side view `a` is the far limb (drawn lighter) and `b` the
// near one; the figure faces right. In a front view `a` is screen-left.

export type Vec = [number, number];

export interface Limb {
  to?: Vec; // hand/foot target
  bend?: number; // +1 / -1: which side of the line the elbow/knee goes
  a?: [number, number]; // absolute angles of upper and lower segment
  s?: [number, number]; // length scales (foreshortening)
}

export interface Pose {
  hip: Vec;
  torso: number;
  head?: number; // head angle relative to torso
  ts?: number; // torso length scale
  sw?: number; // shoulder/hip width scale (front view: body turning)
  look?: number; // front view: -1 looks screen-left, 1 screen-right
  aArm: Limb;
  bArm: Limb;
  aLeg: Limb;
  bLeg: Limb;
}

type Tone = 'wood' | 'wall' | 'mat' | 'door';
export type PointName = 'aHand' | 'bHand' | 'aShoulder' | 'bShoulder' | 'neck' | 'hip';

export type Prop =
  | { k: 'rect'; x: number; y: number; w: number; h: number; tone: Tone }
  | { k: 'table'; x: number; y: number; w: number }
  | { k: 'stool'; x: number; y: number; w?: number }
  | { k: 'stick' }
  | { k: 'stickEnd'; hand: 'a' | 'b' }
  | { k: 'towel'; from: PointName; to: PointName }
  | { k: 'ball'; t: number; off: number };

export type Part = 'aArm' | 'bArm' | 'aLeg' | 'bLeg' | 'torso' | 'head';

export interface FigureDef {
  view: 'front' | 'side';
  mode: 'hold' | 'cycle'; // hold: move to the last frame and stay; cycle: loop the frames
  frames: Pose[];
  props?: Prop[];
  focus?: Part[];
  move?: number; // seconds per frame-to-frame move
  noFloor?: boolean;
}

export type Shape =
  | { t: 'line'; x1: number; y1: number; x2: number; y2: number; w: number; c: string; o?: number }
  | { t: 'circle'; cx: number; cy: number; r: number; c: string; o?: number; stroke?: string }
  | { t: 'rect'; x: number; y: number; w: number; h: number; c: string; o?: number; stroke?: string; r?: number };

export const W = 400;
export const H = 300;
export const FLOOR = 270;

const L = { torso: 72, neck: 7, head: 14, ua: 42, fa: 40, th: 50, sh: 48 };

export const COLORS = {
  ink: '#3B5258',
  far: '#9DB0B2',
  accent: '#1F7A72',
  accentFar: '#8CC3BC',
  floor: '#B9CBCB',
  wood: '#E9CDA6',
  woodEdge: '#C9A57A',
  wall: '#E1EAE9',
  wallEdge: '#C5D3D2',
  mat: '#CFE4DF',
  door: '#DCC4A2',
  stick: '#3A78C2',
  towel: '#4E8FD6',
  ball: '#E3CF3E',
};

const rad = (d: number) => (d * Math.PI) / 180;
const dir = (d: number): Vec => [Math.sin(rad(d)), Math.cos(rad(d))];
const add = (a: Vec, b: Vec): Vec => [a[0] + b[0], a[1] + b[1]];
const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1]];
const mul = (a: Vec, k: number): Vec => [a[0] * k, a[1] * k];
const len = (a: Vec) => Math.hypot(a[0], a[1]);
const angleOf = (v: Vec) => (Math.atan2(v[0], v[1]) * 180) / Math.PI;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpV = (a: Vec, b: Vec, t: number): Vec => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const lerpAngle = (a: number, b: number, t: number) => {
  const d = ((((b - a) % 360) + 540) % 360) - 180;
  return a + d * t;
};
export const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

interface Segs {
  root: Vec;
  joint: Vec;
  end: Vec;
}

function solveLimb(root: Vec, limb: Limb, l1: number, l2: number): Segs {
  const s1 = l1 * (limb.s?.[0] ?? 1);
  const s2 = l2 * (limb.s?.[1] ?? 1);
  if (limb.to) {
    const v = sub(limb.to, root);
    const raw = Math.max(len(v), 0.001);
    const d = Math.min(Math.max(raw, Math.abs(s1 - s2) + 0.5), s1 + s2 - 0.01);
    const u = mul(v, 1 / raw);
    const a = (s1 * s1 - s2 * s2 + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, s1 * s1 - a * a));
    const perp: Vec = [-u[1], u[0]];
    const joint = add(add(root, mul(u, a)), mul(perp, h * (limb.bend ?? 1)));
    return { root, joint, end: add(root, mul(u, d)) };
  }
  const [a1, a2] = limb.a ?? [0, 0];
  const joint = add(root, mul(dir(a1), s1));
  return { root, joint, end: add(joint, mul(dir(a2), s2)) };
}

export interface Body {
  hip: Vec;
  neck: Vec;
  head: Vec;
  headAngle: number;
  aShoulder: Vec;
  bShoulder: Vec;
  aArm: Segs;
  bArm: Segs;
  aLeg: Segs;
  bLeg: Segs;
  torsoDir: Vec;
  perp: Vec;
}

export function solve(pose: Pose, view: 'front' | 'side'): Body {
  const d = dir(pose.torso);
  const hip = pose.hip;
  const neck = add(hip, mul(d, L.torso * (pose.ts ?? 1)));
  const perp: Vec = [-d[1], d[0]];
  const w = view === 'front' ? 17 * (pose.sw ?? 1) : 0;
  const hw = view === 'front' ? 10 * (pose.sw ?? 1) : 0;
  const base = sub(neck, mul(d, 7));
  const aShoulder = sub(base, mul(perp, w));
  const bShoulder = add(base, mul(perp, w));
  const headAngle = pose.torso + (pose.head ?? 0);
  const head = add(neck, mul(dir(headAngle), L.neck + L.head));
  return {
    hip,
    neck,
    head,
    headAngle,
    aShoulder,
    bShoulder,
    aArm: solveLimb(aShoulder, pose.aArm, L.ua, L.fa),
    bArm: solveLimb(bShoulder, pose.bArm, L.ua, L.fa),
    aLeg: solveLimb(sub(hip, mul(perp, hw)), pose.aLeg, L.th, L.sh),
    bLeg: solveLimb(add(hip, mul(perp, hw)), pose.bLeg, L.th, L.sh),
    torsoDir: d,
    perp,
  };
}

function limbAngles(s: Segs): [number, number] {
  return [angleOf(sub(s.joint, s.root)), angleOf(sub(s.end, s.joint))];
}

function lerpLimb(A: Limb, B: Limb, segA: Segs, segB: Segs, t: number): Limb {
  const s: [number, number] = [lerp(A.s?.[0] ?? 1, B.s?.[0] ?? 1, t), lerp(A.s?.[1] ?? 1, B.s?.[1] ?? 1, t)];
  if (A.to && B.to) {
    const bend = A.bend === B.bend ? A.bend : t < 0.5 ? A.bend : B.bend;
    return { to: lerpV(A.to, B.to, t), bend, s };
  }
  const a = A.a ?? limbAngles(segA);
  const b = B.a ?? limbAngles(segB);
  return { a: [lerpAngle(a[0], b[0], t), lerpAngle(a[1], b[1], t)], s: [1, 1] };
}

export function lerpPose(A: Pose, B: Pose, t: number, view: 'front' | 'side'): Pose {
  const ba = solve(A, view);
  const bb = solve(B, view);
  return {
    hip: lerpV(A.hip, B.hip, t),
    torso: lerpAngle(A.torso, B.torso, t),
    head: lerp(A.head ?? 0, B.head ?? 0, t),
    ts: lerp(A.ts ?? 1, B.ts ?? 1, t),
    sw: lerp(A.sw ?? 1, B.sw ?? 1, t),
    look: lerp(A.look ?? 0, B.look ?? 0, t),
    aArm: lerpLimb(A.aArm, B.aArm, ba.aArm, bb.aArm, t),
    bArm: lerpLimb(A.bArm, B.bArm, ba.bArm, bb.bArm, t),
    aLeg: lerpLimb(A.aLeg, B.aLeg, ba.aLeg, bb.aLeg, t),
    bLeg: lerpLimb(A.bLeg, B.bLeg, ba.bLeg, bb.bLeg, t),
  };
}

// Pose at a continuous progress p (0 = first frame, n-1 = last; cycle wraps).
export function poseAt(def: FigureDef, p: number): Pose {
  const n = def.frames.length;
  if (n === 1) return def.frames[0];
  if (def.mode === 'cycle') {
    const q = ((p % n) + n) % n;
    const i = Math.floor(q);
    return lerpPose(def.frames[i], def.frames[(i + 1) % n], ease(q - i), def.view);
  }
  const q = Math.min(Math.max(p, 0), n - 1);
  const i = Math.min(Math.floor(q), n - 2);
  return lerpPose(def.frames[i], def.frames[i + 1], ease(q - i), def.view);
}

function point(b: Body, name: PointName): Vec {
  switch (name) {
    case 'aHand': return b.aArm.end;
    case 'bHand': return b.bArm.end;
    case 'aShoulder': return b.aShoulder;
    case 'bShoulder': return b.bShoulder;
    case 'neck': return b.neck;
    default: return b.hip;
  }
}

function staticProp(p: Prop, out: Shape[]) {
  if (p.k === 'rect') {
    const fill = { wood: COLORS.wood, wall: COLORS.wall, mat: COLORS.mat, door: COLORS.door }[p.tone];
    const stroke = p.tone === 'wall' ? COLORS.wallEdge : p.tone === 'mat' ? undefined : COLORS.woodEdge;
    out.push({ t: 'rect', x: p.x, y: p.y, w: p.w, h: p.h, c: fill, stroke, r: p.tone === 'mat' ? 4 : 2 });
  } else if (p.k === 'table') {
    out.push({ t: 'rect', x: p.x + 8, y: p.y + 8, w: 8, h: FLOOR - p.y - 8, c: COLORS.woodEdge });
    out.push({ t: 'rect', x: p.x + p.w - 16, y: p.y + 8, w: 8, h: FLOOR - p.y - 8, c: COLORS.woodEdge });
    out.push({ t: 'rect', x: p.x, y: p.y, w: p.w, h: 10, c: COLORS.wood, stroke: COLORS.woodEdge, r: 2 });
  } else if (p.k === 'stool') {
    const w = p.w ?? 52;
    out.push({ t: 'line', x1: p.x - w / 2 + 6, y1: p.y + 6, x2: p.x - w / 2 - 2, y2: FLOOR, w: 5, c: COLORS.woodEdge });
    out.push({ t: 'line', x1: p.x + w / 2 - 6, y1: p.y + 6, x2: p.x + w / 2 + 2, y2: FLOOR, w: 5, c: COLORS.woodEdge });
    out.push({ t: 'rect', x: p.x - w / 2, y: p.y, w, h: 8, c: COLORS.wood, stroke: COLORS.woodEdge, r: 3 });
  }
}

function dynamicProp(p: Prop, b: Body, out: Shape[]) {
  if (p.k === 'stick') {
    const A = b.aArm.end, B = b.bArm.end;
    const v = sub(B, A), l = Math.max(len(v), 1), u = mul(v, 1 / l);
    const e1 = sub(A, mul(u, 16)), e2 = add(B, mul(u, 16));
    out.push({ t: 'line', x1: e1[0], y1: e1[1], x2: e2[0], y2: e2[1], w: 6, c: COLORS.stick });
  } else if (p.k === 'stickEnd') {
    const h = p.hand === 'a' ? b.aArm.end : b.bArm.end;
    out.push({ t: 'circle', cx: h[0], cy: h[1], r: 7, c: COLORS.stick });
  } else if (p.k === 'towel') {
    const A = point(b, p.from), B = point(b, p.to);
    out.push({ t: 'line', x1: A[0], y1: A[1], x2: B[0], y2: B[1], w: 8, c: COLORS.towel });
  } else if (p.k === 'ball') {
    const at = add(add(b.hip, mul(sub(b.neck, b.hip), p.t)), mul(b.perp, p.off));
    out.push({ t: 'circle', cx: at[0], cy: at[1], r: 9, c: COLORS.ball, stroke: '#B9A52A' });
  }
}

function seg(s: Segs, w1: number, w2: number, c: string, o: number, out: Shape[], foot?: Vec) {
  out.push({ t: 'line', x1: s.root[0], y1: s.root[1], x2: s.joint[0], y2: s.joint[1], w: w1, c, o });
  out.push({ t: 'line', x1: s.joint[0], y1: s.joint[1], x2: s.end[0], y2: s.end[1], w: w2, c, o });
  if (foot) {
    const e = add(s.end, mul(foot, 11));
    out.push({ t: 'line', x1: s.end[0], y1: s.end[1], x2: e[0], y2: e[1], w: 9, c, o });
  }
}

function drawBody(def: FigureDef, pose: Pose, out: Shape[], ghost: boolean) {
  const b = solve(pose, def.view);
  const o = ghost ? 0.13 : 1;
  const focus = new Set(ghost ? [] : def.focus ?? []);
  const near = (part: Part) => (focus.has(part) ? COLORS.accent : COLORS.ink);
  const far = (part: Part) => (focus.has(part) ? COLORS.accentFar : COLORS.far);
  const footDir = (s: Segs): Vec => dir(angleOf(sub(s.end, s.joint)) + 90);
  const tw = def.view === 'front' ? 26 : 21;
  const torso = () => {
    const top = sub(b.neck, mul(b.torsoDir, 4));
    out.push({ t: 'line', x1: b.hip[0], y1: b.hip[1], x2: top[0], y2: top[1], w: tw, c: near('torso'), o });
  };
  const head = () => {
    out.push({ t: 'circle', cx: b.head[0], cy: b.head[1], r: L.head, c: near('head'), o });
    if (!ghost && def.view === 'side') {
      const n = add(b.head, mul(dir(b.headAngle - 90), L.head - 1));
      out.push({ t: 'circle', cx: n[0], cy: n[1], r: 3.5, c: near('head'), o });
    }
    if (!ghost && def.view === 'front' && Math.abs(pose.look ?? 0) > 0.05) {
      out.push({ t: 'circle', cx: b.head[0] + (pose.look ?? 0) * 11, cy: b.head[1] + 2, r: 3.2, c: '#FFFFFF', o: 0.85 });
    }
  };
  if (def.view === 'side') {
    seg(b.aLeg, 14, 12, ghost ? COLORS.ink : far('aLeg'), o, out, footDir(b.aLeg));
    seg(b.aArm, 11, 10, ghost ? COLORS.ink : far('aArm'), o, out);
    torso();
    head();
    seg(b.bLeg, 14, 12, near('bLeg'), o, out, footDir(b.bLeg));
    if (!ghost) for (const p of def.props ?? []) if (p.k === 'towel' || p.k === 'ball') dynamicProp(p, b, out);
    seg(b.bArm, 11, 10, near('bArm'), o, out);
  } else {
    seg(b.aLeg, 14, 12, near('aLeg'), o, out);
    seg(b.bLeg, 14, 12, near('bLeg'), o, out);
    torso();
    if (!ghost) for (const p of def.props ?? []) if (p.k === 'towel' || p.k === 'ball') dynamicProp(p, b, out);
    head();
    seg(b.aArm, 11, 10, near('aArm'), o, out);
    seg(b.bArm, 11, 10, near('bArm'), o, out);
  }
  if (!ghost) for (const p of def.props ?? []) if (p.k === 'stick' || p.k === 'stickEnd') dynamicProp(p, b, out);
}

// Everything to draw at progress p, back to front.
export function scene(def: FigureDef, p: number, opts: { ghost?: boolean } = {}): Shape[] {
  const out: Shape[] = [];
  for (const prop of def.props ?? []) staticProp(prop, out);
  if (!def.noFloor) out.push({ t: 'line', x1: 16, y1: FLOOR + 3, x2: W - 16, y2: FLOOR + 3, w: 3, c: COLORS.floor });
  const n = def.frames.length;
  if (opts.ghost && def.mode === 'hold' && p < n - 1.05) drawBody(def, def.frames[n - 1], out, true);
  drawBody(def, poseAt(def, p), out, false);
  return out;
}
