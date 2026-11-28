// Emotion model: continuous face/body parameters, interpolated over time.
import { lerp } from "./utils";

export type EmotionName =
  | "neutral" | "tired" | "happy" | "excited" | "shocked" | "worried" | "distressed"
  | "guilty" | "sad" | "hurt" | "firm" | "soft" | "relieved" | "proud" | "curious";

export type Emo = {
  browRaise: number; // -1 low .. 1 high
  browWorry: number; // 0..1 inner ends up (sad/worried)
  browAngry: number; // 0..1 inner ends down
  eyeOpen: number;   // 0.35 .. 1.3
  mouthCurve: number; // -1 frown .. 1 smile
  headTilt: number;  // degrees
  headDrop: number;  // px, chin down
  slump: number;     // px shoulders drop
  tear: number;      // 0..1
  blush: number;
};

export const EMO: Record<EmotionName, Emo> = {
  neutral:    { browRaise: 0,    browWorry: 0,    browAngry: 0,   eyeOpen: 1,    mouthCurve: 0.05, headTilt: 0,  headDrop: 0,  slump: 0,  tear: 0, blush: 0 },
  tired:      { browRaise: -0.2, browWorry: 0.25, browAngry: 0,   eyeOpen: 0.68, mouthCurve: -0.15, headTilt: 2,  headDrop: 8,  slump: 10, tear: 0, blush: 0 },
  happy:      { browRaise: 0.3,  browWorry: 0,    browAngry: 0,   eyeOpen: 0.95, mouthCurve: 0.8,  headTilt: -3, headDrop: 0,  slump: -4, tear: 0, blush: 0.4 },
  excited:    { browRaise: 0.7,  browWorry: 0,    browAngry: 0,   eyeOpen: 1.2,  mouthCurve: 1,    headTilt: -4, headDrop: -4, slump: -8, tear: 0, blush: 0.6 },
  shocked:    { browRaise: 0.95, browWorry: 0.3,  browAngry: 0,   eyeOpen: 1.3,  mouthCurve: -0.1, headTilt: 0,  headDrop: -6, slump: -6, tear: 0, blush: 0 },
  worried:    { browRaise: 0.15, browWorry: 0.85, browAngry: 0,   eyeOpen: 1.05, mouthCurve: -0.35, headTilt: 3, headDrop: 4,  slump: 4,  tear: 0, blush: 0 },
  distressed: { browRaise: 0.2,  browWorry: 1,    browAngry: 0,   eyeOpen: 1.1,  mouthCurve: -0.6, headTilt: 5,  headDrop: 8,  slump: 10, tear: 0, blush: 0.1 },
  guilty:     { browRaise: -0.1, browWorry: 0.75, browAngry: 0,   eyeOpen: 0.8,  mouthCurve: -0.4, headTilt: 5,  headDrop: 16, slump: 14, tear: 0, blush: 0.2 },
  sad:        { browRaise: -0.1, browWorry: 0.9,  browAngry: 0,   eyeOpen: 0.75, mouthCurve: -0.7, headTilt: 5,  headDrop: 14, slump: 14, tear: 0.5, blush: 0.2 },
  hurt:       { browRaise: 0,    browWorry: 0.8,  browAngry: 0.1, eyeOpen: 0.85, mouthCurve: -0.55, headTilt: 3, headDrop: 12, slump: 12, tear: 0.35, blush: 0.15 },
  firm:       { browRaise: -0.25, browWorry: 0,   browAngry: 0.55, eyeOpen: 0.95, mouthCurve: -0.15, headTilt: 0, headDrop: 0, slump: -2, tear: 0, blush: 0 },
  soft:       { browRaise: 0.1,  browWorry: 0.35, browAngry: 0,   eyeOpen: 0.85, mouthCurve: 0.45, headTilt: 3,  headDrop: 4,  slump: 2,  tear: 0, blush: 0.15 },
  relieved:   { browRaise: 0.15, browWorry: 0.2,  browAngry: 0,   eyeOpen: 0.82, mouthCurve: 0.6,  headTilt: 2,  headDrop: 5,  slump: 0,  tear: 0, blush: 0.2 },
  proud:      { browRaise: 0.2,  browWorry: 0,    browAngry: 0,   eyeOpen: 0.95, mouthCurve: 0.55, headTilt: -2, headDrop: -3, slump: -6, tear: 0, blush: 0.2 },
  curious:    { browRaise: 0.45, browWorry: 0.1,  browAngry: 0,   eyeOpen: 1.1,  mouthCurve: 0.1,  headTilt: -5, headDrop: 0,  slump: 0,  tear: 0, blush: 0 },
};

export const lerpEmo = (a: Emo, b: Emo, t: number): Emo => {
  const o = {} as Emo;
  (Object.keys(a) as (keyof Emo)[]).forEach((k) => (o[k] = lerp(a[k], b[k], t)));
  return o;
};
