import type { FigureDef, Limb, Pose, Vec } from './engine';

// Simplified movements for each card, keyed by card number. Drawn from each
// card's set-up and steps; they show the motion, not exact positions.
// Side views face right; `b` is the near limb. Floor is at y = 270.

const to = (x: number, y: number, bend = 1, s?: [number, number]): Limb => ({ to: [x, y] as Vec, bend, s });
const ang = (upper: number, lower: number, s?: [number, number]): Limb => ({ a: [upper, lower], s });

// Standing legs, side view.
const standSide = (x: number): Pick<Pose, 'aLeg' | 'bLeg'> => ({ aLeg: to(x - 4, 266, -1), bLeg: to(x + 4, 266, -1) });
// Standing legs, front view.
const standFront = (x = 200): Pick<Pose, 'aLeg' | 'bLeg'> => ({ aLeg: to(x - 14, 266, 1), bLeg: to(x + 14, 266, -1) });
// Lying on the back, head to the left, hands behind the head.
const behindHead = (hx: number, hy: number): Pick<Pose, 'aArm' | 'bArm'> => ({ aArm: to(hx - 2, hy - 2, 1), bArm: to(hx, hy, 1) });
const mat = { k: 'rect' as const, x: 30, y: 262, w: 340, h: 8, tone: 'mat' as const };

export const FIGURES: Record<number, FigureDef> = {
  // 1 Towel Stretch: seated, towel over one shoulder, roll the head away.
  1: {
    view: 'front', mode: 'hold', focus: ['head'],
    props: [{ k: 'towel', from: 'bShoulder', to: 'aHand' }],
    frames: [
      { hip: [200, 246], torso: 180, head: 0, aLeg: ang(-75, 82), bLeg: ang(75, -82), aArm: to(197, 222, 1, [0.8, 0.8]), bArm: to(203, 222, -1, [0.8, 0.8]) },
      { hip: [200, 246], torso: 181, head: 26, aLeg: ang(-75, 82), bLeg: ang(75, -82), aArm: to(197, 224, 1, [0.8, 0.8]), bArm: to(203, 224, -1, [0.8, 0.8]) },
    ],
  },
  // 2 Teres Minor: back against a wall, ball in a sock behind the shoulder, roll on it.
  2: {
    view: 'side', mode: 'cycle', move: 1.3,
    props: [{ k: 'rect', x: 132, y: 30, w: 22, h: 240, tone: 'wall' }, { k: 'ball', t: 0.78, off: -15 }],
    frames: [
      { hip: [178, 170], torso: 182, aArm: to(206, 118, 1), bArm: to(210, 122, 1), aLeg: to(188, 266, -1), bLeg: to(196, 266, -1) },
      { hip: [178, 184], torso: 182, aArm: to(206, 132, 1), bArm: to(210, 136, 1), aLeg: to(188, 266, -1), bLeg: to(196, 266, -1) },
    ],
  },
  // 3 External Rotation (table): forearm on a table at the side, bend forward.
  3: {
    view: 'front', mode: 'hold', focus: ['aArm'],
    props: [{ k: 'table', x: 24, y: 152, w: 112 }, { k: 'stool', x: 200, y: 206, w: 60 }],
    frames: [
      { hip: [200, 204], torso: 180, aArm: to(118, 148, 1, [1, 0.45]), bArm: to(224, 196, -1), aLeg: to(184, 266, 1, [0.5, 1]), bLeg: to(216, 266, -1, [0.5, 1]) },
      { hip: [200, 204], torso: 180, ts: 0.7, head: 0, aArm: to(118, 148, 1, [1, 0.45]), bArm: to(224, 200, -1), aLeg: to(184, 266, 1, [0.5, 1]), bLeg: to(216, 266, -1, [0.5, 1]) },
    ],
  },
  // 4 Forward Shoulder Flexion: hands on a table, slide forward bending at the waist.
  4: {
    view: 'side', mode: 'hold', focus: ['aArm', 'bArm'],
    props: [{ k: 'table', x: 236, y: 194, w: 150 }, { k: 'stool', x: 168, y: 224, w: 50 }],
    frames: [
      { hip: [170, 222], torso: 168, aArm: to(246, 191, 1), bArm: to(252, 191, 1), aLeg: to(216, 266, -1), bLeg: to(224, 266, -1) },
      { hip: [170, 222], torso: 128, head: -8, aArm: to(312, 189, 1), bArm: to(320, 189, 1), aLeg: to(216, 266, -1), bLeg: to(224, 266, -1) },
    ],
  },
  // 5 Posterior Capsule Stretch: bring one arm across the body, the other hand at the elbow.
  5: {
    view: 'front', mode: 'hold', focus: ['bArm'],
    frames: [
      { hip: [200, 170], torso: 180, aArm: ang(-6, -4), bArm: ang(6, 4), ...standFront() },
      { hip: [200, 170], torso: 180, aArm: ang(8, 172, [1, 0.95]), bArm: to(146, 110, -1), ...standFront() },
    ],
  },
  // 6 Shoulder Extension: stick behind the back, lift the arms away from the hips.
  6: {
    view: 'side', mode: 'hold', focus: ['aArm', 'bArm'],
    props: [{ k: 'stickEnd', hand: 'b' }],
    frames: [
      { hip: [200, 170], torso: 178, aArm: ang(-8, -4), bArm: ang(-10, -6), ...standSide(200) },
      { hip: [200, 170], torso: 176, aArm: ang(-36, -34), bArm: ang(-40, -38), ...standSide(200) },
    ],
  },
  // 7 Internal Rotation: towel behind the back, top hand pulls the bottom hand up.
  7: {
    view: 'front', mode: 'hold', focus: ['bArm'],
    props: [{ k: 'towel', from: 'aHand', to: 'bHand' }],
    frames: [
      { hip: [200, 170], torso: 180, aArm: to(196, 94, -1), bArm: to(204, 146, -1), ...standFront() },
      { hip: [200, 170], torso: 180, aArm: to(200, 66, -1), bArm: to(204, 122, -1), ...standFront() },
    ],
  },
  // 8 External Rotation (doorway): elbow at the side, palm on the frame, turn the body away.
  8: {
    view: 'front', mode: 'hold', focus: ['bArm'],
    props: [{ k: 'rect', x: 252, y: 34, w: 16, h: 236, tone: 'door' }],
    frames: [
      { hip: [200, 170], torso: 180, aArm: ang(-6, -4), bArm: to(250, 140, 1), ...standFront(200) },
      { hip: [186, 170], torso: 180, sw: 0.6, aArm: ang(-4, -2), bArm: to(250, 140, 1), ...standFront(188) },
    ],
  },
  // 9 Corner Stretch: hands on the walls at shoulder height, lean in.
  9: {
    view: 'side', mode: 'hold', focus: ['aArm', 'bArm'],
    props: [{ k: 'rect', x: 300, y: 30, w: 22, h: 240, tone: 'wall' }],
    frames: [
      { hip: [220, 170], torso: 180, aArm: to(296, 106, 1), bArm: to(298, 110, 1), aLeg: to(214, 266, -1), bLeg: to(222, 266, -1) },
      { hip: [232, 172], torso: 160, aArm: to(296, 106, 1), bArm: to(298, 110, 1), aLeg: to(214, 266, -1), bLeg: to(222, 266, -1) },
    ],
  },
  // 10 Inferior Capsule: elbow up beside the ear, other hand eases the elbow over.
  10: {
    view: 'front', mode: 'hold', focus: ['bArm'],
    frames: [
      { hip: [200, 170], torso: 180, aArm: to(222, 62, -1), bArm: to(194, 88, 1), ...standFront() },
      { hip: [200, 170], torso: 184, aArm: to(210, 58, -1), bArm: to(184, 92, 1), ...standFront() },
    ],
  },
  // 11 Anterior Capsule: hands on the door frame behind, lunge and lean forward.
  11: {
    view: 'side', mode: 'hold', focus: ['aArm', 'bArm'],
    props: [{ k: 'rect', x: 162, y: 34, w: 16, h: 236, tone: 'door' }],
    frames: [
      { hip: [204, 170], torso: 180, aArm: to(180, 108, 1), bArm: to(178, 110, 1), aLeg: to(200, 266, -1), bLeg: to(208, 266, -1) },
      { hip: [238, 180], torso: 166, aArm: to(180, 108, 1), bArm: to(178, 110, 1), aLeg: to(196, 266, -1), bLeg: to(282, 266, -1) },
    ],
  },
  // 12 Bicep Stretch: grip a table behind you, palms up, stand taller and lean forward.
  12: {
    view: 'side', mode: 'hold', focus: ['aArm', 'bArm'],
    props: [{ k: 'table', x: 56, y: 176, w: 124 }],
    frames: [
      { hip: [196, 172], torso: 180, aArm: to(174, 176, 1), bArm: to(176, 176, 1), ...standSide(198) },
      { hip: [210, 168], torso: 170, aArm: to(174, 176, 1), bArm: to(176, 176, 1), aLeg: to(194, 266, -1), bLeg: to(202, 266, -1) },
    ],
  },
  // 13 Shoulder Flexion: lying on the back, lift the stick overhead, not past the ears.
  13: {
    view: 'side', mode: 'hold', focus: ['bArm', 'aArm'],
    props: [mat, { k: 'stickEnd', hand: 'b' }],
    frames: [
      { hip: [160, 254], torso: 90, aArm: ang(197, 197), bArm: ang(195, 195), aLeg: ang(-90, -90), bLeg: ang(-92, -92) },
      { hip: [160, 254], torso: 90, aArm: ang(114, 114), bArm: ang(112, 112), aLeg: ang(-90, -90), bLeg: ang(-92, -92) },
    ],
  },
  // 14 Abduction & Horizontal Adduction: lying (seen from above), push the stick to one side, then the other.
  14: {
    view: 'front', mode: 'cycle', move: 1.6, noFloor: true, focus: ['aArm', 'bArm'],
    props: [{ k: 'rect', x: 110, y: 18, w: 180, h: 268, tone: 'mat' }, { k: 'stick' }],
    frames: [
      { hip: [200, 180], torso: 180, aArm: to(186, 132, 1, [0.55, 0.55]), bArm: to(214, 132, -1, [0.55, 0.55]), aLeg: to(190, 276, 1), bLeg: to(210, 276, -1) },
      { hip: [200, 180], torso: 180, aArm: to(232, 104, 1, [0.8, 0.8]), bArm: to(286, 70, -1), aLeg: to(190, 276, 1), bLeg: to(210, 276, -1) },
      { hip: [200, 180], torso: 180, aArm: to(186, 132, 1, [0.55, 0.55]), bArm: to(214, 132, -1, [0.55, 0.55]), aLeg: to(190, 276, 1), bLeg: to(210, 276, -1) },
      { hip: [200, 180], torso: 180, aArm: to(114, 70, 1), bArm: to(168, 104, -1, [0.8, 0.8]), aLeg: to(190, 276, 1), bLeg: to(210, 276, -1) },
    ],
  },
  // 15 Plank on Elbows & Toes: from forearms and knees, lift into a straight plank.
  15: {
    view: 'side', mode: 'hold', focus: ['torso'],
    props: [mat],
    frames: [
      { hip: [170, 250], torso: 97, aArm: to(266, 262, 1), bArm: to(272, 262, 1), aLeg: to(80, 264, -1), bLeg: to(76, 264, -1) },
      { hip: [170, 234], torso: 94, aArm: to(266, 262, 1), bArm: to(272, 262, 1), aLeg: to(76, 262, -1), bLeg: to(72, 262, -1) },
    ],
  },
  // 16 Abdominal Curls with Heel Push: knees bent, heels pressed down, curl the upper body up.
  16: {
    view: 'side', mode: 'hold', focus: ['torso'],
    props: [mat],
    frames: [
      { hip: [190, 256], torso: -90, ...behindHead(100, 250), aLeg: to(256, 266, -1), bLeg: to(262, 266, -1) },
      { hip: [190, 256], torso: -122, ...behindHead(114, 204), aLeg: to(256, 266, -1), bLeg: to(262, 266, -1) },
    ],
  },
  // 17 Reverse Crunch: knees at 90 degrees, lift the hips slightly off the floor.
  17: {
    view: 'side', mode: 'hold', focus: ['torso', 'bLeg'],
    props: [mat],
    frames: [
      { hip: [190, 256], torso: -90, aArm: to(174, 264, -1), bArm: to(178, 264, -1), aLeg: ang(178, 92), bLeg: ang(180, 90) },
      { hip: [196, 246], torso: -98, aArm: to(174, 264, -1), bArm: to(178, 264, -1), aLeg: ang(203, 117), bLeg: ang(205, 115) },
    ],
  },
  // 18 Vertical Leg Crunch: legs straight up, lift the shoulder blades toward the thighs.
  18: {
    view: 'side', mode: 'hold', focus: ['torso'],
    props: [mat],
    frames: [
      { hip: [190, 256], torso: -90, ...behindHead(100, 250), aLeg: ang(178, 178), bLeg: ang(180, 180) },
      { hip: [190, 256], torso: -112, ...behindHead(106, 216), aLeg: ang(193, 193), bLeg: ang(195, 195) },
    ],
  },
  // 19 Bicycle: upper body lifted, legs pedal, elbow toward the opposite knee.
  19: {
    view: 'side', mode: 'cycle', move: 1.0, focus: ['bLeg'],
    props: [mat],
    frames: [
      { hip: [190, 256], torso: -115, ...behindHead(109, 212), aLeg: ang(118, 118), bLeg: ang(150, 70) },
      { hip: [190, 256], torso: -115, ...behindHead(109, 212), aLeg: ang(150, 70), bLeg: ang(118, 118) },
    ],
  },
  // 20 Crab Walk: hips raised, walk forward and back on hands and feet.
  20: {
    view: 'side', mode: 'cycle', move: 0.55, focus: ['aArm', 'bArm'],
    frames: [160, 175, 190, 205, 220, 205, 190, 175].map((x, i): Pose => {
      const liftB = i === 1 || i === 5;
      const liftA = i === 3 || i === 7;
      return {
        hip: [x, 214], torso: -118,
        aArm: to(x - 86, liftA ? 252 : 264, 1), bArm: to(x - 80, liftB ? 252 : 264, 1),
        aLeg: to(x + 62, liftA ? 254 : 266, -1), bLeg: to(x + 70 + (liftB ? 6 : 0), liftB ? 254 : 266, -1),
      };
    }),
  },
  // 21 Wall Glides: back on the wall, arms in a goal post, slide them up overhead.
  21: {
    view: 'front', mode: 'hold', focus: ['aArm', 'bArm'],
    props: [{ k: 'rect', x: 104, y: 26, w: 192, h: 244, tone: 'wall' }],
    frames: [
      { hip: [200, 170], torso: 180, aArm: to(142, 62, -1), bArm: to(258, 62, 1), ...standFront() },
      { hip: [200, 170], torso: 180, aArm: to(190, 24, -1), bArm: to(210, 24, 1), ...standFront() },
    ],
  },
  // 22 Spinal Rotation: lying on the side (seen from above), open the top arm to the other side.
  22: {
    view: 'side', mode: 'hold', move: 1.5, noFloor: true, focus: ['bArm'],
    props: [{ k: 'rect', x: 60, y: 40, w: 280, h: 240, tone: 'mat' }],
    frames: [
      { hip: [200, 196], torso: 180, aArm: ang(90, 90), bArm: ang(88, 88), aLeg: ang(88, 2), bLeg: ang(90, 0) },
      { hip: [200, 196], torso: 180, aArm: ang(90, 90), bArm: ang(30, 30, [0.25, 0.25]), aLeg: ang(88, 2), bLeg: ang(90, 0) },
      { hip: [200, 196], torso: 180, head: -14, aArm: ang(90, 90), bArm: ang(-88, -88), aLeg: ang(88, 2), bLeg: ang(90, 0) },
    ],
  },
  // 23 Back Extension: lying face down, lift the head and chest slightly.
  23: {
    view: 'side', mode: 'hold', focus: ['torso'],
    props: [mat],
    frames: [
      { hip: [170, 256], torso: 90, aArm: to(160, 262, 1), bArm: to(164, 262, 1), aLeg: ang(-91, -91), bLeg: ang(-90, -90) },
      { hip: [170, 256], torso: 104, aArm: to(166, 254, 1), bArm: to(170, 254, 1), aLeg: ang(-91, -91), bLeg: ang(-90, -90) },
    ],
  },
  // 24 Sitting Floor Twist: one knee up, elbow outside it, twist and look over the shoulder.
  24: {
    view: 'front', mode: 'hold', focus: ['torso', 'head'],
    frames: [
      { hip: [200, 250], torso: 180, aArm: to(240, 212, 1), bArm: to(270, 263, -1), aLeg: ang(-78, -86), bLeg: ang(160, 14, [0.8, 0.85]) },
      { hip: [200, 250], torso: 180, sw: 0.55, look: 1, aArm: to(250, 216, 1), bArm: to(284, 264, -1), aLeg: ang(-78, -86), bLeg: ang(160, 14, [0.8, 0.85]) },
    ],
  },
};
