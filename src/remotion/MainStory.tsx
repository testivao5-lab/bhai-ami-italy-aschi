import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate } from "remotion";
import { loadFont } from "@remotion/google-fonts/NotoSansBengali";
import { CharId } from "./art/Character";
import { InsertScene, FONT } from "./art/inserts";
import { clamp } from "./art/utils";
import { lineAt, TL } from "./perf";
import { planFor, ShotPlan, WorldSpec } from "./spec";
import { World } from "./World";

loadFont("normal", { weights: ["400", "700"], subsets: ["bengali", "latin"] });

export const TAIL = 75; // closing card after the audio ends
export const TOTAL_FRAMES = TL.durationInFrames + TAIL;

const ShotView: React.FC<{ shotId: string; start: number; dur: number }> = ({ shotId, start, dur }) => {
  const local = useCurrentFrame();
  const gf = start + local;
  const plan: ShotPlan = React.useMemo(() => planFor(shotId), [shotId]);
  const shot = TL.shots.find((s) => s.id === shotId)!;
  const talker: CharId | null = ["anwar", "rafi", "mother", "naim", "sohel", "manager"].includes(shot.speaker) ? (shot.speaker as CharId) : null;
  const first = TL.lines[shot.lines[0]], last = TL.lines[shot.lines[shot.lines.length - 1]];
  const reveal = clamp((gf - first.startFrame) / Math.max(1, last.endFrame - first.startFrame) * 1.05);
  const p = clamp(local / Math.max(1, dur));

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ display: "block" }}>
        {plan.kind === "world" && <World spec={plan.world} gf={gf} start={start} dur={dur} talker={talker} uid={`s${shotId}`} />}
        {plan.kind === "insert" && <InsertScene spec={plan.insert} frame={gf} p={p} reveal={reveal} tone={plan.tone} />}
        {plan.kind === "split" && <Split plan={plan} gf={gf} start={start} dur={dur} talker={talker} uid={`s${shotId}`} />}
      </svg>
    </AbsoluteFill>
  );
};

const Split: React.FC<{ plan: Extract<ShotPlan, { kind: "split" }>; gf: number; start: number; dur: number; talker: CharId | null; uid: string }> = ({ plan, gf, start, dur, talker, uid }) => {
  const side = (spec: WorldSpec, active: boolean, x: number) => {
    const s: WorldSpec = { ...spec, cam: active ? ["mcu", "cu"] : ["mcu", "mcu"] };
    return (
      <g>
        <clipPath id={`sp-${uid}-${x}`}><rect x={x} y={0} width={958} height={1080} /></clipPath>
        <g clipPath={`url(#sp-${uid}-${x})`}>
          <svg x={x} y={0} width={958} height={1080} viewBox="480 0 960 1080" preserveAspectRatio="xMidYMid slice">
            <World spec={s} gf={gf} start={start} dur={dur} talker={active ? talker : null} uid={`${uid}${x}`} videoCall />
          </svg>
        </g>
        {!active && plan.speakerSide && <rect x={x} y={0} width={958} height={1080} fill="#000" opacity={0.28} />}
      </g>
    );
  };
  return (
    <g>
      {side(plan.left, plan.speakerSide === "left", 0)}
      {side(plan.right, plan.speakerSide === "right", 962)}
      <rect x={958} y={0} width={4} height={1080} fill="#0b0d12" />
      <text x={30} y={60} fill="#fff" opacity={0.85} fontSize={30} fontFamily={FONT}>আনোয়ার · নেপলস</text>
      <text x={992} y={60} fill="#fff" opacity={0.85} fontSize={30} fontFamily={FONT}>রাফি · বাংলাদেশ</text>
    </g>
  );
};

const Subtitles: React.FC = () => {
  const f = useCurrentFrame();
  const l = lineAt(f);
  if (!l) return null;
  const a = clamp(Math.min((f - (l.startFrame - 2)) / 4, (l.endFrame + 8 - f) / 5));
  const words = l.text.split(" ");
  const rows: string[] = []; let cur = "";
  for (const w of words) { if ((cur + " " + w).trim().length > 46) { rows.push(cur.trim()); cur = w; } else cur += " " + w; }
  if (cur.trim()) rows.push(cur.trim());
  const italian = l.speaker === "manager";
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 46, opacity: a }}>
      <div style={{ background: "rgba(8,8,12,0.62)", borderRadius: 18, padding: "10px 28px", maxWidth: 1560, textAlign: "center", fontFamily: FONT, fontSize: 46, lineHeight: 1.32, color: italian ? "#ffd27a" : "#fff", fontStyle: italian ? "italic" : "normal", textShadow: "0 2px 6px rgba(0,0,0,0.6)" }}>
        {rows.map((r, i) => <div key={i}>{r}</div>)}
      </div>
    </AbsoluteFill>
  );
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = TL.durationInFrames - 20;
  const black = interpolate(f, [t0, TL.durationInFrames + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const txt = interpolate(f, [TL.durationInFrames - 4, TL.durationInFrames + 26, TOTAL_FRAMES - 12, TOTAL_FRAMES], [0, 1, 1, 0.85], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (black <= 0) return null;
  return (
    <AbsoluteFill style={{ background: `rgba(0,0,0,${black})`, justifyContent: "center", alignItems: "center", fontFamily: FONT }}>
      <div style={{ opacity: txt, textAlign: "center", color: "#f3e7cf" }}>
        <div style={{ fontSize: 96, fontWeight: 700, letterSpacing: 2 }}>সমাপ্ত</div>
        <div style={{ fontSize: 34, marginTop: 18, opacity: 0.75 }}>ভাই, আমি ইতালি আসতেছি!</div>
      </div>
    </AbsoluteFill>
  );
};

export const MainStory: React.FC<{ audioSrc?: string; withAudio?: boolean; subtitles?: boolean }> = ({ audioSrc, withAudio = true, subtitles = true }) => {
  const shots = TL.shots;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {shots.map((s, k) => {
        const next = shots[k + 1];
        const fadeNext = next ? (next.scene !== s.scene ? 14 : 6) : 0;
        const fadeIn = k === 0 ? 10 : s.scene !== shots[k - 1].scene ? 14 : 6;
        const dur = s.endFrame - s.startFrame;
        return (
          <Sequence key={s.id} from={s.startFrame} durationInFrames={dur + fadeNext} layout="none">
            <FadeIn len={fadeIn} first={k === 0}>
              <ShotView shotId={s.id} start={s.startFrame} dur={dur} />
            </FadeIn>
          </Sequence>
        );
      })}
      {subtitles && <Subtitles />}
      <EndCard />
      {withAudio && <Audio src={audioSrc ?? staticFile("audio/narration.mp3")} />}
    </AbsoluteFill>
  );
};

const FadeIn: React.FC<{ len: number; first: boolean; children: React.ReactNode }> = ({ len, first, children }) => {
  const f = useCurrentFrame();
  const o = first || len > 0 ? interpolate(f, [0, len], [0, 1], { extrapolateRight: "clamp" }) : 1;
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};
