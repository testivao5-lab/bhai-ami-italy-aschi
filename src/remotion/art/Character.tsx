import React from "react";
import { Emo } from "./emotions";
import { blinkAmt, clamp, wob } from "./utils";

export type CharId = "anwar" | "rafi" | "mother" | "naim" | "sohel" | "manager";
export type Pose =
  | "idle" | "gesture" | "phoneEar" | "phoneChest" | "handsLap" | "wash" | "reach" | "cup" | "hang" | "chestHold";

type Design = {
  skin: string; shade: string; hair: string; hairStyle: "short" | "side" | "messy" | "bun" | "neat";
  top: string; top2: string; headRx: number; headRy: number; half: number; brow: string;
  outfit: "tee" | "shirt" | "sari" | "jacket" | "vest"; stubble?: boolean; mustache?: boolean; age?: number;
};

export const DESIGNS: Record<CharId, Design> = {
  anwar:   { skin: "#c68b5e", shade: "#a86f47", hair: "#16110e", hairStyle: "short", top: "#2d3340", top2: "#1c1c22", headRx: 92, headRy: 108, half: 160, brow: "#16110e", outfit: "tee", stubble: true },
  rafi:    { skin: "#cf9b70", shade: "#b07f55", hair: "#14100d", hairStyle: "side", top: "#7ba2c7", top2: "#5f87ad", headRx: 88, headRy: 106, half: 150, brow: "#14100d", outfit: "shirt" },
  mother:  { skin: "#b9805a", shade: "#9a6643", hair: "#6a6a6a", hairStyle: "bun", top: "#9d3f4c", top2: "#d9b25a", headRx: 88, headRy: 104, half: 156, brow: "#4a3f3a", outfit: "sari", age: 1 },
  naim:    { skin: "#bf8860", shade: "#a06c47", hair: "#221913", hairStyle: "short", top: "#5d6b50", top2: "#3f4a37", headRx: 94, headRy: 108, half: 165, brow: "#221913", outfit: "jacket", stubble: true },
  sohel:   { skin: "#c48c60", shade: "#a47049", hair: "#1a1410", hairStyle: "messy", top: "#d8d1bd", top2: "#8aa0b4", headRx: 86, headRy: 104, half: 148, brow: "#1a1410", outfit: "shirt" },
  manager: { skin: "#dfb08b", shade: "#c0906b", hair: "#4a3a30", hairStyle: "neat", top: "#f1efe9", top2: "#26262c", headRx: 100, headRy: 112, half: 180, brow: "#4a3a30", outfit: "vest", mustache: true, age: 1 },
};

const U = 138, F = 134; // upper arm / forearm length
const ik = (sx: number, sy: number, tx: number, ty: number, sign: 1 | -1) => {
  const dx = tx - sx, dy = ty - sy;
  const d = Math.min(Math.hypot(dx, dy), U + F - 2);
  const a = Math.atan2(dy, dx);
  const A = Math.acos(clamp((U * U + d * d - F * F) / (2 * U * d), -1, 1));
  const ang = a + sign * A;
  return { ex: sx + Math.cos(ang) * U, ey: sy + Math.sin(ang) * U, hx: sx + Math.cos(a) * d, hy: sy + Math.sin(a) * d };
};

export type CharProps = {
  id: CharId; uid: string; frame: number; emo: Emo; pose: Pose;
  talk: number; energy: number; gaze: { x: number; y: number };
  turn: number; x: number; y: number; scale: number; flip?: boolean;
  outfit?: "work" | "home"; prop?: "plate" | "none"; seed: number; reach?: { x: number; y: number };
};

export const Character: React.FC<CharProps> = ({
  id, uid, frame, emo, pose, talk, energy, gaze, turn, x, y, scale, flip, outfit = "home", prop = "none", seed, reach,
}) => {
  const d = DESIGNS[id];
  const t = frame / 30;
  // ---- idle life: breathing, weight shift, head sway
  const breathe = Math.sin(t * 2.1 + seed) * 3.2;
  const sway = wob(t * 0.7, seed) * 1.4;
  const headBob = wob(t * 1.3, seed + 3) * 2 + talk * -3;
  const headYaw = wob(t * 0.9, seed + 5) * 2.5 + energy * wob(t * 3.1, seed + 9) * 4;
  const tilt = emo.headTilt + sway * 0.8 + energy * wob(t * 2.2, seed + 2) * 2.2;
  const blink = Math.max(blinkAmt(frame, seed), emo.eyeOpen < 0.7 ? 0.12 : 0);
  const slump = emo.slump;
  const shY = -270 + slump + breathe * 0.6;

  // ---- hand targets per pose
  const gs = energy;
  const gx = (k: number) => wob(t * 2.4 + k, seed + k) * (14 + 40 * gs);
  const gy = (k: number) => wob(t * 2.0 + k * 3, seed + k * 2) * (10 + 32 * gs);
  const r = { x: 150, y: -40 }, l = { x: -150, y: -40 };
  let phone: "ear" | "chest" | null = null;
  switch (pose) {
    case "gesture": r.x = 135 + gx(1); r.y = -150 + gy(1) - gs * 40; l.x = -135 + gx(2); l.y = -120 + gy(2); break;
    case "phoneEar": r.x = 118; r.y = -402 + breathe; l.x = -70; l.y = -70; phone = "ear"; break;
    case "phoneChest": r.x = 44; r.y = -178 + breathe; l.x = -44; l.y = -172 + breathe; phone = "chest"; break;
    case "chestHold": r.x = 34; r.y = -150 + breathe; l.x = -30; l.y = -140 + breathe; phone = "chest"; break;
    case "handsLap": r.x = 56; r.y = -52; l.x = -56; l.y = -48; break;
    case "wash": {
      const c = Math.cos(t * 5.5), s = Math.sin(t * 5.5);
      r.x = 52 + c * 26; r.y = -112 + s * 12; l.x = -50 - c * 24; l.y = -116 - s * 12; break;
    }
    case "reach": if (reach && reach.x < 0) { l.x = reach.x; l.y = reach.y + Math.sin(t * 2) * 4; r.x = 150; r.y = -60; } else { r.x = reach ? reach.x : 235; r.y = reach ? reach.y : -300 + Math.sin(t * 2) * 4; l.x = -150; l.y = -60; } break;
    case "cup": r.x = 70; r.y = -150 + gy(4) * 0.3; l.x = -90; l.y = -60; break;
    case "hang": r.x = 165 + sway * 2; r.y = -30; l.x = -165 - sway * 2; l.y = -30; break;
    default: r.x = 150 + sway * 2; r.y = -46 + breathe; l.x = -150 - sway * 2; l.y = -46 + breathe;
  }
  const aR = ik(d.half - 14, shY + 14, r.x, r.y, pose === "phoneEar" ? 1 : -1);
  const aL = ik(-(d.half - 14), shY + 14, l.x, l.y, 1);

  // ---- face
  const eyeY = -448 + emo.headDrop * 0.3;
  const fx = turn * 14 + gaze.x * 2; // facial feature shift (3/4 turn)
  const mouthY = -386 + emo.headDrop * 0.25;
  const open = clamp(talk, 0, 1);
  const mw = 29 + open * 5 + (1 - open) * 4 * wob(t * 6, seed);
  const mc = emo.mouthCurve;
  const cornerY = mouthY - mc * 10;
  const upCtrl = mouthY + mc * 10 - open * 3;
  const loCtrl = mouthY + mc * 10 + open * 52 + (open > 0.1 ? 4 : 0);
  const mouthPath = `M ${-mw + fx},${cornerY} Q ${fx},${upCtrl} ${mw + fx},${cornerY} Q ${fx},${loCtrl} ${-mw + fx},${cornerY} Z`;
  const eyeOpenAmt = clamp(emo.eyeOpen * (1 - blink * 0.95), 0.04, 1.35);
  const eyeX = 38, eyeRx = 19, eyeRy = 14;
  const browY = eyeY - 36 - emo.browRaise * 12;
  const browTilt = (side: number) => (emo.browWorry * 11 - emo.browAngry * 12) * (side > 0 ? 1 : 1);
  const lookX = gaze.x * 6, lookY = gaze.y * 4.5;
  const headTy = emo.headDrop + headBob;

  const Eye = (side: -1 | 1) => {
    const cx = side * eyeX + fx + (side > 0 ? turn * 3 : -turn * 3 * -1) * 0;
    return (
      <g key={side}>
        <ellipse cx={cx} cy={eyeY} rx={eyeRx} ry={eyeRy * eyeOpenAmt} fill="#fbf7ef" stroke="#2a1d17" strokeWidth={2.4} />
        <ellipse cx={cx + lookX} cy={eyeY + lookY * eyeOpenAmt} rx={9} ry={9 * Math.min(1, eyeOpenAmt * 1.1)} fill="#2b1a12" />
        <circle cx={cx + lookX + 3} cy={eyeY + lookY - 3} r={2.6 * Math.min(1, eyeOpenAmt)} fill="#fff" opacity={0.9} />
        <path d={`M ${cx - eyeRx - 2},${eyeY - 1} Q ${cx},${eyeY - eyeRy * eyeOpenAmt * 1.5 - 3} ${cx + eyeRx + 2},${eyeY - 1}`} stroke="#2a1d17" strokeWidth={3.4} fill="none" strokeLinecap="round" />
        {emo.eyeOpen < 0.8 && <path d={`M ${cx - eyeRx},${eyeY + 15} Q ${cx},${eyeY + 22} ${cx + eyeRx},${eyeY + 15}`} stroke={d.shade} strokeWidth={2.4} fill="none" opacity={0.55} />}
        {/* brow */}
        <path
          d={`M ${cx - side * 22},${browY - side * 0 + browTilt(side) * -0.9} Q ${cx},${browY - 7} ${cx + side * 26},${browY + browTilt(side) * 0.8 + 3}`}
          stroke={d.brow} strokeWidth={7} strokeLinecap="round" fill="none"
        />
        {emo.tear > 0.3 && (
          <ellipse cx={cx - side * 4} cy={eyeY + 18 + ((frame * 0.8) % 40) * emo.tear} rx={3.4} ry={5} fill="#bfe3ff" opacity={0.8 * (1 - ((frame * 0.8) % 40) / 50)} />
        )}
      </g>
    );
  };

  const Hair = () => {
    switch (d.hairStyle) {
      case "short":
        return <path d="M -98,-440 C -108,-590 108,-590 98,-440 C 94,-500 56,-535 0,-533 C -56,-535 -94,-500 -98,-440 Z" fill={d.hair} />;
      case "side":
        return (
          <g fill={d.hair}>
            <path d="M -98,-438 C -116,-596 112,-604 98,-442 C 92,-500 44,-524 -14,-516 C -66,-512 -88,-488 -98,-438 Z" />
            <path d="M -92,-500 Q -30,-548 70,-512 Q 10,-532 -92,-500 Z" />
          </g>
        );
      case "messy":
        return (
          <g fill={d.hair}>
            <path d="M -92,-440 C -104,-585 104,-585 92,-440 C 88,-495 50,-528 0,-526 C -50,-528 -88,-495 -92,-440 Z" />
            {[-70, -40, -8, 24, 56].map((px, i) => <path key={i} d={`M ${px - 14},-535 L ${px + 4},-${580 + (i % 2) * 14} L ${px + 20},-530 Z`} />)}
          </g>
        );
      case "bun":
        return (
          <g>
            <circle cx={-6} cy={-572} r={40} fill={d.hair} />
            <path d="M -92,-438 C -100,-560 100,-560 92,-438 C 90,-490 40,-514 0,-512 C -40,-514 -90,-490 -92,-438 Z" fill={d.hair} />
            <path d="M 0,-512 L 0,-540" stroke="#8a8a8a" strokeWidth={3} />
          </g>
        );
      default:
        return (
          <g fill={d.hair}>
            <path d="M -102,-440 C -110,-500 -100,-515 -84,-518 C -90,-490 -92,-465 -98,-440 Z" />
            <path d="M 102,-440 C 110,-500 100,-515 84,-518 C 90,-490 92,-465 98,-440 Z" />
            <path d="M -84,-520 Q 0,-545 84,-520 Q 0,-532 -84,-520 Z" />
          </g>
        );
    }
  };

  const Torso = () => {
    const h = d.half;
    const body = `M ${-h},10 L ${-h + 4},-190 Q ${-h + 6},-268 -80,${-296 + slump} L 80,${-296 + slump} Q ${h - 6},-268 ${h - 4},-190 L ${h},10 Z`;
    return (
      <g>
        <path d={body} fill={d.top} stroke="#1a1410" strokeWidth={3} strokeOpacity={0.55} />
        {d.outfit === "tee" && outfit === "work" && (
          <g>
            <path d={`M -95,${-248 + slump} L -95,10 L 95,10 L 95,${-248 + slump} Q 0,-210 -95,${-248 + slump} Z`} fill={d.top2} opacity={0.96} />
            <path d={`M -70,${-292 + slump} L -95,${-248 + slump} M 70,${-292 + slump} L 95,${-248 + slump}`} stroke={d.top2} strokeWidth={14} />
            <rect x={-58} y={-120} width={116} height={52} rx={8} fill="#2c2c34" />
          </g>
        )}
        {d.outfit === "tee" && <path d={`M -52,${-298 + slump} Q 0,-262 52,${-298 + slump}`} stroke={d.shade} strokeWidth={6} fill="none" />}
        {d.outfit === "shirt" && (
          <g>
            <path d={`M 0,${-282 + slump} L 0,10`} stroke={d.top2} strokeWidth={4} />
            <path d={`M -54,${-300 + slump} L 0,-238 L -14,-232 Z M 54,${-300 + slump} L 0,-238 L 14,-232 Z`} fill={d.top2} />
            {[-190, -130, -70].map((by) => <circle key={by} cx={9} cy={by} r={4} fill="#f4f1e8" />)}
            {id === "sohel" && [-230, -170, -110, -50].map((sy) => <path key={sy} d={`M ${-d.half + 6},${sy} L ${d.half - 6},${sy}`} stroke={d.top2} strokeWidth={9} opacity={0.5} />)}
          </g>
        )}
        {d.outfit === "jacket" && (
          <g>
            <path d={`M -48,${-300 + slump} L -30,10 L -150,10 L ${-d.half + 4},-190 Z`} fill={d.top2} opacity={0.9} />
            <path d={`M 48,${-300 + slump} L 30,10 L 150,10 L ${d.half - 4},-190 Z`} fill={d.top2} opacity={0.9} />
            <path d="M 0,-260 L 0,10" stroke="#c9c9c0" strokeWidth={5} />
            <path d={`M -48,${-298 + slump} Q 0,-250 48,${-298 + slump}`} fill="#cfcabd" />
          </g>
        )}
        {d.outfit === "vest" && (
          <g>
            <path d={`M -62,${-300 + slump} L 0,-170 L 62,${-300 + slump} Z`} fill="#fff" />
            <path d={`M -62,${-300 + slump} L -${h - 30},-200 L -${h - 10},10 L -40,10 L 0,-170 Z`} fill={d.top2} />
            <path d={`M 62,${-300 + slump} L ${h - 30},-200 L ${h - 10},10 L 40,10 L 0,-170 Z`} fill={d.top2} />
            <path d="M -9,-262 L 9,-262 L 14,-190 L 0,-176 L -14,-190 Z" fill="#9b2a2a" />
          </g>
        )}
        {d.outfit === "sari" && (
          <g>
            <path d={`M ${-h + 4},-200 Q -60,-150 ${h - 4},-250 L ${h},10 L ${-h},10 Z`} fill="#b24f5c" opacity={0.55} />
            <path d={`M -52,${-298 + slump} Q 0,-262 52,${-298 + slump}`} stroke={d.top2} strokeWidth={9} fill="none" />
            {/* pallu draped from the left shoulder */}
            <path d={`M -110,${-286 + slump} Q -20,-300 120,-140 L 150,10 L 60,10 Q 10,-150 -110,-232 Z`} fill={d.top} stroke={d.top2} strokeWidth={6} />
            <path d={`M -112,${-246 + slump} Q -10,-200 80,10`} stroke={d.top2} strokeWidth={5} fill="none" opacity={0.7} />
          </g>
        )}
      </g>
    );
  };

  const Arm = (a: { ex: number; ey: number; hx: number; hy: number }, sx: number, sy: number, showHand = true) => (
    <g>
      <path d={`M ${sx},${sy} L ${a.ex},${a.ey} L ${a.hx},${a.hy}`} stroke={d.top} strokeWidth={58} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={`M ${sx},${sy} L ${a.ex},${a.ey} L ${a.hx},${a.hy}`} stroke="#00000022" strokeWidth={58} strokeLinecap="round" strokeLinejoin="round" fill="none" transform="translate(4,6)" opacity={0.25} />
      <path d={`M ${a.ex + (a.hx - a.ex) * 0.55},${a.ey + (a.hy - a.ey) * 0.55} L ${a.hx},${a.hy}`} stroke={d.skin} strokeWidth={44} strokeLinecap="round" fill="none" />
      {showHand && <circle cx={a.hx} cy={a.hy} r={29} fill={d.skin} stroke="#00000030" strokeWidth={2} />}
    </g>
  );

  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -scale : scale},${scale}) rotate(${sway * 0.5})`}>
      <g transform={`translate(0,${breathe * 0.5})`}>
        {d.hairStyle === "bun" && <Hair />}
        {/* back arm drawn first for the left arm (far) */}
        {Arm(aL, -(d.half - 14), shY + 14)}
        <Torso />
        {/* neck */}
        <path d={`M -40,${-352 + headTy * 0.5} L -42,${-286 + slump} Q 0,-262 42,${-286 + slump} L 40,${-352 + headTy * 0.5} Z`} fill={d.shade} />
        {/* head group */}
        <g transform={`translate(${headYaw * 0.4},${headTy}) rotate(${tilt},0,-370)`}>
          {id === "mother" && <path d="M -110,-420 C -125,-580 125,-580 110,-420 C 112,-330 70,-300 0,-300 C -70,-300 -112,-330 -110,-420 Z" fill={d.top} stroke={d.top2} strokeWidth={6} />}
          <circle cx={-d.headRx + 2} cy={-436} r={18} fill={d.skin} stroke="#00000030" strokeWidth={2} />
          <circle cx={d.headRx - 2} cy={-436} r={18} fill={d.skin} stroke="#00000030" strokeWidth={2} />
          <defs>
            <clipPath id={`head-${uid}`}><ellipse cx={0} cy={-440} rx={d.headRx} ry={d.headRy} /></clipPath>
          </defs>
          <ellipse cx={0} cy={-440} rx={d.headRx} ry={d.headRy} fill={d.skin} stroke="#1a1410" strokeWidth={3} strokeOpacity={0.5} />
          <g clipPath={`url(#head-${uid})`}>
            <ellipse cx={0} cy={-340} rx={d.headRx} ry={60} fill={d.shade} opacity={0.28} />
            {d.stubble && <path d={`M ${-d.headRx},-410 Q 0,-300 ${d.headRx},-410 L ${d.headRx},-300 L ${-d.headRx},-300 Z`} fill="#1a120e" opacity={0.22} />}
            {emo.blush > 0 && (<g fill="#d9534f" opacity={emo.blush * 0.28}><ellipse cx={-52 + fx} cy={-400} rx={20} ry={11} /><ellipse cx={52 + fx} cy={-400} rx={20} ry={11} /></g>)}
            {phone === "chest" && <ellipse cx={0} cy={-390} rx={d.headRx} ry={80} fill="#cfe9ff" opacity={0.2} />}
            {d.age && <g stroke={d.shade} strokeWidth={2.4} opacity={0.5} fill="none"><path d={`M -60,-470 Q -40,-476 -20,-470`} /><path d="M -66,-392 Q -58,-380 -50,-392" /><path d="M 66,-392 Q 58,-380 50,-392" /></g>}
          </g>
          {/* nose */}
          <path d={`M ${fx - 2},-440 Q ${fx - 12 - turn * 2},-410 ${fx - 6},-405 Q ${fx + 4},-401 ${fx + 12},-406`} stroke={d.shade} strokeWidth={4.5} fill="none" strokeLinecap="round" />
          {Eye(-1)}{Eye(1)}
          {d.mustache && <path d={`M ${-32 + fx},${mouthY - 8} Q ${fx},${mouthY - 24} ${32 + fx},${mouthY - 8} Q ${fx},${mouthY - 12} ${-32 + fx},${mouthY - 8} Z`} fill={d.hair} />}
          <path d={mouthPath} fill={open > 0.06 ? "#5c2620" : "none"} stroke="#6a2f28" strokeWidth={open > 0.06 ? 3 : 4.2} strokeLinejoin="round" strokeLinecap="round" />
          {open > 0.45 && <ellipse cx={fx} cy={mouthY + open * 20} rx={mw * 0.45} ry={open * 7} fill="#c4574f" />}
          {d.hairStyle !== "bun" && <Hair />}
          {d.hairStyle === "bun" && <path d="M -92,-438 C -96,-520 -40,-530 0,-512 C 40,-530 96,-520 92,-438 C 70,-490 40,-500 0,-498 C -40,-500 -70,-490 -92,-438 Z" fill={d.hair} opacity={0.0} />}
          {id === "mother" && <path d="M -96,-455 C -90,-520 -30,-532 0,-516 C 30,-532 90,-520 96,-455 C 70,-500 30,-502 0,-492 C -30,-502 -70,-500 -96,-455 Z" fill={d.hair} />}
        </g>
        {Arm(aR, d.half - 14, shY + 14)}
        {prop === "plate" && (
          <g transform={`translate(${(aR.hx + aL.hx) / 2},${(aR.hy + aL.hy) / 2 - 10})`}>
            <ellipse cx={0} cy={0} rx={62} ry={16} fill="#f2f2ee" stroke="#b9bbb8" strokeWidth={3} />
            <ellipse cx={0} cy={-2} rx={44} ry={9} fill="#e3e5e4" />
          </g>
        )}
        {phone === "ear" && (
          <g transform={`translate(${aR.hx - 4},${aR.hy - 6}) rotate(8)`}>
            <rect x={-19} y={-48} width={38} height={96} rx={9} fill="#14161c" stroke="#3a3f4a" strokeWidth={2.5} />
            <rect x={-14} y={-42} width={28} height={84} rx={5} fill="#25324a" opacity={0.6} />
          </g>
        )}
        {phone === "chest" && (
          <g transform={`translate(${(aR.hx + aL.hx) / 2},${(aR.hy + aL.hy) / 2 - 24}) rotate(${-4 + sway})`}>
            <rect x={-36} y={-62} width={72} height={124} rx={11} fill="#14161c" stroke="#3a3f4a" strokeWidth={2.5} />
            <rect x={-30} y={-55} width={60} height={104} rx={6} fill="#9fd0ff" opacity={0.85} />
          </g>
        )}
        {phone === "chest" && <circle cx={aR.hx} cy={aR.hy} r={0} />}
      </g>
    </g>
  );
};
