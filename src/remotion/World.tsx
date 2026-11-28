import React from "react";
import { Character, CharId, Pose } from "./art/Character";
import { ENVS, Slot } from "./art/envs";
import { clamp, easeInOut, lerp, wob } from "./art/utils";
import { emotionAt, energyAt, mouthAt } from "./perf";
import { WorldSpec, ZOOM } from "./spec";

type Props = {
  spec: WorldSpec; gf: number; start: number; dur: number; talker: CharId | null; uid: string;
  pipOn?: boolean; videoCall?: boolean;
};

const SCALE: Record<CharId, number> = { anwar: 1, rafi: 0.97, mother: 0.92, naim: 1.02, sohel: 0.96, manager: 1.07 };
const TALK_POSES: Pose[] = ["idle", "handsLap", "hang"];

export const World: React.FC<Props> = ({ spec, gf, start, dur, talker, uid, pipOn = true, videoCall }) => {
  const env = ENVS[spec.env];
  const local = Math.max(0, gf - start);
  const placed = spec.cast.map((c) => {
    const s: Slot = env.slots[c.slot];
    return { c, x: s.x, y: s.y, s: s.s * SCALE[c.id] };
  });
  const speakerNow = talker !== null;
  const voiceE = energyAt(gf);

  // ---------- camera ----------
  const headOf = (id: CharId | "env", z: number) => {
    const p = placed.find((q) => q.c.id === id);
    if (!p) return { x: 960, y: 540 };
    const k = z < 1.7 ? 330 : z < 2.8 ? 400 : 428;
    return { x: p.x, y: p.y - k * p.s };
  };
  let nBeats = dur > 330 ? Math.round(dur / 250) : 1;
  if (spec.path) nBeats = 1;
  const beatLen = dur / nBeats;
  const k = Math.min(nBeats - 1, Math.floor(local / beatLen));
  const bp = clamp((local - k * beatLen) / beatLen);
  let cx: number, cy: number, z: number;
  if (spec.path) {
    const n = spec.path.length - 1;
    const pp = clamp(local / dur) * n;
    const i = Math.min(n - 1, Math.floor(pp));
    const t = easeInOut(pp - i);
    const a = spec.path[i], b = spec.path[i + 1];
    cx = lerp(a[0], b[0], t); cy = lerp(a[1], b[1], t); z = lerp(a[2], b[2], t);
  } else {
    let z0 = ZOOM[spec.cam[0]], z1 = ZOOM[spec.cam[1]];
    if (k > 0) {
      const base = lerp(z0, z1, 0.5);
      const alt = [[1, 1.14], [1.22, 1.06], [0.88, 1.0]][k % 3];
      z0 = Math.max(1, base * alt[0]); z1 = Math.max(1, base * alt[1]);
      if (spec.cam[0] === "wide" && spec.cam[1] === "wide") { z0 = 1; z1 = 1.08; }
    }
    z = lerp(z0, z1, easeInOut(bp));
    const h = headOf(spec.focus, z);
    cx = h.x + (k % 2 ? 60 : k > 0 ? -60 : 0);
    cy = h.y;
  }
  z *= 1 + wob(gf / 90, 3) * 0.004;
  cx += wob(gf / 70, 1) * 3; cy += wob(gf / 83, 2) * 2.4;
  cx = clamp(cx, 960 / z, 1920 - 960 / z); cy = clamp(cy, 540 / z, 1080 - 540 / z);
  const blur = clamp((z - 1.8) * 0.8, 0, 3);

  // ---------- performances ----------
  const chars = placed.map(({ c, x, y, s }) => {
    const other = placed.find((q) => q.c.id !== c.id);
    const dir = other ? (other.x > x ? 1 : -1) : 0;
    const isTalker = talker === c.id;
    let pose: Pose = c.pose;
    if (isTalker && TALK_POSES.includes(pose)) pose = "gesture";
    const down = pose === "phoneChest" || pose === "chestHold" || pose === "wash";
    const gz = down
      ? { x: wob(gf / 60, 7) * 0.2, y: videoCall && pose === "phoneChest" ? 0.25 : 0.85 }
      : other
        ? { x: dir * 0.9 + wob(gf / 50, 4) * 0.3, y: wob(gf / 65, 5) * 0.2 }
        : { x: wob(gf / 55, 4) * 0.35, y: 0.05 + wob(gf / 70, 5) * 0.2 };
    const turn = other ? dir * 0.62 : wob(gf / 120, 8) * 0.12;
    let reach: { x: number; y: number } | undefined;
    if (c.reachTo) {
      const t = placed.find((q) => q.c.id === c.reachTo);
      if (t) reach = { x: (t.x - x) / s, y: (t.y - 520 * t.s - y) / s };
    }
    return (
      <Character
        key={c.id} id={c.id} uid={`${uid}-${c.id}`} frame={gf} emo={emotionAt(c.id, gf)} pose={pose}
        talk={isTalker ? mouthAt(gf) : 0} energy={isTalker ? voiceE : speakerNow ? voiceE * 0.14 : 0}
        gaze={gz} turn={turn} x={x} y={y} scale={s} outfit={c.outfit} prop={c.prop} seed={c.id.length * 3 + c.id.charCodeAt(0) % 7} reach={reach}
      />
    );
  });

  const night = !!spec.night;
  const rafiNight = spec.env === "rafiRoom" && night;
  const pip = spec.pip && pipOn ? spec.pip : null;
  const pipPlaced = pip ? pip : null;

  return (
    <g>
      <defs><filter id={`bb-${uid}`}><feGaussianBlur stdDeviation={blur} /></filter></defs>
      <g transform={`translate(960,540) scale(${z}) translate(${-cx},${-cy})`}>
        <g filter={blur > 0.05 ? `url(#bb-${uid})` : undefined}><env.Back frame={gf} night={night} /></g>
        {chars}
        <env.Front frame={gf} night={night} />
        {rafiNight && (
          <g>
            <rect width={1920} height={1080} fill="#5a67a8" style={{ mixBlendMode: "multiply" }} opacity={0.92} />
            <radialGradient id={`lamp-${uid}`}><stop offset="0" stopColor="#ffc46a" stopOpacity={0.55} /><stop offset="1" stopColor="#ffc46a" stopOpacity={0} /></radialGradient>
            <circle cx={placed[0]?.x ?? 960} cy={640} r={620} fill={`url(#lamp-${uid})`} style={{ mixBlendMode: "screen" }} />
          </g>
        )}
      </g>
      {pipPlaced && (
        <g>
          <clipPath id={`pipc-${uid}`}><rect x={1388} y={52} width={480} height={270} rx={20} /></clipPath>
          <rect x={1380} y={44} width={496} height={286} rx={26} fill="#0b0d12" opacity={0.85} />
          <g clipPath={`url(#pipc-${uid})`}>
            <svg x={1388} y={52} width={480} height={270} viewBox="0 0 1920 1080">
              <World
                spec={{ ...pipPlaced, cam: ["cu", "cu"], focus: pipPlaced.focus } as WorldSpec}
                gf={gf} start={start} dur={dur} talker={null} uid={`${uid}p`} pipOn={false}
              />
            </svg>
          </g>
          <rect x={1388} y={52} width={480} height={270} rx={20} fill="none" stroke="#fff" strokeWidth={3} opacity={0.75} />
          <circle cx={1414} cy={78} r={7} fill="#5bd36d" opacity={0.5 + 0.5 * Math.abs(Math.sin(gf / 15))} />
        </g>
      )}
      {spec.overlay === "viewfinder" && <Viewfinder p={clamp(local / dur)} gf={gf} />}
    </g>
  );
};

const Viewfinder: React.FC<{ p: number; gf: number }> = ({ p, gf }) => {
  const fl = Math.max(0, 1 - Math.abs(p - 0.72) / 0.035);
  const m = 110, L = 90;
  return (
    <g>
      {[[m, m, 1, 1], [1920 - m, m, -1, 1], [m, 1080 - m, 1, -1], [1920 - m, 1080 - m, -1, -1]].map(([x, y, sx, sy], i) => (
        <path key={i} d={`M ${x},${y + sy * L} L ${x},${y} L ${x + sx * L},${y}`} stroke="#fff" strokeWidth={6} fill="none" opacity={0.9} />
      ))}
      <circle cx={960} cy={540} r={34} fill="none" stroke="#ffe066" strokeWidth={4} opacity={p < 0.7 ? 0.9 : 0} />
      <circle cx={1760} cy={170} r={11} fill="#e0463c" opacity={0.5 + 0.5 * Math.sin(gf / 8)} />
      <rect width={1920} height={1080} fill="#fff" opacity={fl} />
    </g>
  );
};
