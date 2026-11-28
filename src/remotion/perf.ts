// Performance layer: emotions over time + lip-sync from the real audio envelope.
import timeline from "./data/timeline.json";
import envelope from "./data/envelope.json";
import { EMO, EmotionName, lerpEmo, Emo } from "./art/emotions";
import { CharId } from "./art/Character";
import { clamp, easeInOut } from "./art/utils";

export const TL = timeline as unknown as {
  fps: number; width: number; height: number; durationInFrames: number; durationSec: number;
  lines: { i: number; text: string; start: number; end: number; startFrame: number; endFrame: number; speaker: string; shot: string; extra?: boolean }[];
  shots: { id: string; scene: number; speaker: string; camera: string; movement: string; startFrame: number; endFrame: number; lines: number[]; text: string }[];
};
const ENV = envelope as number[];

const shotStart: Record<string, number> = {};
TL.shots.forEach((s) => (shotStart[s.id] = s.startFrame));

// emotion keyframes: [first shot id where the emotion applies, emotion]
const KF: Record<CharId, [string, EmotionName][]> = {
  anwar: [["01.01", "tired"], ["01.06", "curious"], ["01.08", "shocked"], ["01.10", "worried"], ["01.14", "worried"], ["01.16", "distressed"], ["02.01", "tired"], ["02.07", "neutral"], ["02.09", "tired"], ["02.15", "guilty"], ["02.19", "distressed"], ["04.01", "tired"], ["04.03", "worried"], ["04.05", "guilty"], ["04.13", "sad"], ["04.15", "sad"], ["05.01", "worried"], ["05.03", "guilty"], ["05.10", "hurt"], ["05.12", "worried"], ["05.14", "firm"], ["05.17", "guilty"], ["07.01", "tired"], ["07.05", "soft"], ["07.08", "proud"], ["07.12", "relieved"], ["08.01", "soft"], ["08.07", "tired"], ["08.09", "relieved"], ["08.10", "proud"], ["08.12", "soft"], ["08.16", "relieved"], ["08.17", "soft"], ["08.18", "relieved"]],
  rafi: [["01.01", "happy"], ["01.05", "excited"], ["01.10", "excited"], ["01.15", "happy"], ["03.01", "happy"], ["03.06", "happy"], ["03.08", "soft"], ["03.09", "worried"], ["03.14", "soft"], ["03.15", "worried"], ["05.02", "curious"], ["05.06", "hurt"], ["05.09", "sad"], ["05.11", "guilty"], ["05.13", "worried"], ["05.16", "hurt"], ["06.01", "sad"], ["06.05", "worried"], ["06.07", "hurt"], ["06.10", "firm"], ["06.11", "soft"], ["08.11", "soft"]],
  mother: [["04.02", "happy"], ["04.07", "curious"], ["04.09", "worried"], ["04.11", "hurt"], ["04.14", "sad"], ["04.17", "soft"], ["06.03", "soft"], ["06.09", "worried"], ["06.11", "soft"]],
  naim: [["02.01", "neutral"], ["02.10", "curious"], ["02.18", "worried"]],
  sohel: [["03.01", "neutral"], ["03.03", "happy"], ["03.05", "excited"], ["03.11", "curious"], ["03.14", "worried"]],
  manager: [["01.01", "firm"], ["01.17", "firm"]],
};

const KFS = Object.fromEntries(
  (Object.keys(KF) as CharId[]).map((c) => [c, KF[c].map(([id, e]) => ({ f: shotStart[id] ?? 0, e })).sort((a, b) => a.f - b.f)])
) as Record<CharId, { f: number; e: EmotionName }[]>;

export const emotionAt = (c: CharId, gf: number): Emo => {
  const ks = KFS[c];
  let idx = -1;
  for (let i = 0; i < ks.length; i++) if (ks[i].f <= gf) idx = i;
  if (idx < 0) return EMO[ks[0]?.e ?? "neutral"];
  const cur = EMO[ks[idx].e];
  if (idx === 0) return cur;
  const t = easeInOut(clamp((gf - ks[idx].f) / 16));
  return lerpEmo(EMO[ks[idx - 1].e], cur, t);
};

export const voiceAt = (gf: number) => ENV[clamp(gf, 0, ENV.length - 1) | 0] ?? 0;
/** mouth opening: 3-tap smoothing, scaled & gated so silence = closed mouth */
export const mouthAt = (gf: number) => {
  const v = (voiceAt(gf - 1) * 0.25 + voiceAt(gf) * 0.5 + voiceAt(gf + 1) * 0.25);
  return v < 0.05 ? 0 : clamp(v * 1.15, 0, 1);
};
/** speaking energy for gestures (trailing average ~0.4s) */
export const energyAt = (gf: number) => {
  let s = 0;
  for (let k = 0; k < 12; k++) s += voiceAt(gf - k);
  return clamp(s / 12 / 0.45, 0, 1);
};

export const lineAt = (gf: number) => TL.lines.find((l) => gf >= l.startFrame - 2 && gf <= l.endFrame + 8) ?? null;
