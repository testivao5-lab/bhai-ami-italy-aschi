import React from "react";
import { Character } from "./Character";
import { EMO } from "./emotions";
import { ENVS } from "./envs";
import { clamp, easeInOut, easeOut, wob } from "./utils";

export const FONT = "'Noto Sans Bengali','Hind Siliguri','Noto Sans',sans-serif";
const W = 1920, H = 1080;

export type InsertSpec =
  | { type: "call"; name: string }
  | { type: "fb"; caption: string; zoomTo?: "photo" | "caption" }
  | { type: "ledger" }
  | { type: "message"; from: string; text: string; me?: boolean; thumb?: "kids" | "work" }
  | { type: "oldphoto" };

const Bokeh: React.FC<{ frame: number; tone: string }> = ({ frame, tone }) => (
  <g>
    <defs><linearGradient id="insbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={tone} /><stop offset="1" stopColor="#07080d" /></linearGradient></defs>
    <rect width={W} height={H} fill="url(#insbg)" />
    {Array.from({ length: 16 }).map((_, i) => (
      <circle key={i} cx={(i * 197) % W + wob(frame / 80 + i, i) * 30} cy={(i * 331) % H + wob(frame / 90 + i, i + 4) * 30} r={40 + (i % 5) * 26} fill="#ffd9a0" opacity={0.045 + (i % 3) * 0.015} />
    ))}
  </g>
);

const PhoneShell: React.FC<{ children: React.ReactNode; scale?: number; rot?: number; tx?: number; ty?: number }> = ({ children, scale = 1, rot = 0, tx = 0, ty = 0 }) => (
  <g transform={`translate(${960 + tx},${540 + ty}) rotate(${rot}) scale(${scale}) translate(-260,-500)`}>
    <rect x={-10} y={-10} width={540} height={1020} rx={70} fill="#06070a" />
    <rect x={0} y={0} width={520} height={1000} rx={58} fill="#15171e" stroke="#2b2f3a" strokeWidth={4} />
    <clipPath id="scr"><rect x={16} y={16} width={488} height={968} rx={44} /></clipPath>
    <g clipPath="url(#scr)">{children}</g>
    <rect x={190} y={26} width={140} height={30} rx={15} fill="#06070a" />
  </g>
);

const wrap = (t: string, n: number) => {
  const words = t.split(" "), out: string[] = []; let cur = "";
  for (const w of words) { if ((cur + " " + w).trim().length > n) { out.push(cur.trim()); cur = w; } else cur += " " + w; }
  if (cur.trim()) out.push(cur.trim());
  return out;
};

/* ---- incoming call ---- */
const Call: React.FC<{ frame: number; name: string }> = ({ frame, name }) => {
  const ph = (frame % 45) / 45, buzz = Math.sin(frame * 1.7) * 2.5 * (frame % 60 < 40 ? 1 : 0);
  return (
    <PhoneShell rot={buzz * 0.4} tx={buzz}>
      <rect width={520} height={1000} fill="#101a2b" />
      <rect width={520} height={1000} fill="url(#callg)" />
      <defs><linearGradient id="callg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#274a73" /><stop offset="1" stopColor="#0b1220" /></linearGradient></defs>
      <text x={260} y={190} textAnchor="middle" fill="#cfe1f5" fontSize={30} fontFamily={FONT}>Incoming call</text>
      {[0, 0.33, 0.66].map((o, i) => { const pp = (ph + o) % 1; return <circle key={i} cx={260} cy={430} r={90 + pp * 150} fill="none" stroke="#7fb4ff" strokeWidth={4} opacity={(1 - pp) * 0.6} />; })}
      <circle cx={260} cy={430} r={92} fill="#3b6fa8" /><circle cx={260} cy={405} r={34} fill="#dbe8f7" /><path d="M 190,500 Q 260,420 330,500 Q 260,520 190,500 Z" fill="#dbe8f7" />
      <text x={260} y={640} textAnchor="middle" fill="#fff" fontSize={72} fontWeight={700} fontFamily={FONT} letterSpacing={6}>{name}</text>
      <text x={260} y={690} textAnchor="middle" fill="#9fb4cc" fontSize={28} fontFamily={FONT}>mobile • WhatsApp</text>
      <circle cx={130} cy={860} r={58} fill="#e0463c" /><path d="M 100,872 Q 130,846 160,872" stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" />
      <circle cx={390} cy={860} r={58 + Math.sin(frame / 5) * 4} fill="#38c96a" /><path d="M 372,846 q 8,30 36,36 l 10,-12 -14,-10 -8,6 q -10,-4 -16,-16 l 6,-8 -10,-14 Z" fill="#fff" />
    </PhoneShell>
  );
};

/* ---- facebook-style post ---- */
export const PostPhoto: React.FC<{ frame: number; w: number }> = ({ frame, w }) => {
  const h = (w * 440) / 780;
  const Back = ENVS.street.Back;
  return (
    <svg x={0} y={0} width={w} height={h} viewBox="640 330 780 440">
      <Back frame={0} />
      <rect x={640} y={330} width={780} height={440} fill="#ffcf86" opacity={0.08} />
      <Character id="anwar" uid="post" frame={frame} emo={EMO.happy} pose="hang" talk={0} energy={0} gaze={{ x: 0, y: 0 }} turn={0} x={1030} y={820} scale={0.62} seed={2} outfit="home" />
      <rect x={640} y={730} width={780} height={60} fill="#262833" opacity={0} />
    </svg>
  );
};

const Fb: React.FC<{ frame: number; p: number; caption: string; zoomTo?: "photo" | "caption" }> = ({ frame, p, caption, zoomTo }) => {
  const sc = 1 + easeInOut(clamp(p * 1.1)) * (zoomTo === "caption" ? 0.55 : 0.28);
  const sy = zoomTo === "caption" ? -easeInOut(clamp(p * 1.1)) * 120 : -easeInOut(clamp(p * 1.1)) * 20;
  const lines = wrap(caption, 24);
  return (
    <PhoneShell scale={sc} ty={sy}>
      <rect width={520} height={1000} fill="#e9ebee" />
      <rect width={520} height={118} fill="#1877f2" />
      <text x={36} y={96} fill="#fff" fontSize={42} fontWeight={800} fontFamily="Arial,sans-serif">facebook</text>
      <g transform={`translate(0,${-easeOut(clamp(p * 2)) * 20 + 20})`}>
        <rect x={0} y={132} width={520} height={820} fill="#fff" />
        <circle cx={58} cy={190} r={30} fill="#caa57c" /><circle cx={58} cy={182} r={11} fill="#4a3426" />
        <text x={102} y={186} fontSize={26} fontWeight={700} fill="#1c1e21" fontFamily={FONT}>Anwar</text>
        <text x={102} y={216} fontSize={20} fill="#65676b" fontFamily={FONT}>2 h · Naples, Italy</text>
        {lines.map((l, i) => <text key={i} x={30} y={270 + i * 40} fontSize={29} fill="#1c1e21" fontFamily={FONT}>{l}</text>)}
        <g transform={`translate(40,${290 + lines.length * 40})`}><PostPhoto frame={frame} w={440} /></g>
        <g transform={`translate(0,${290 + lines.length * 40 + 262})`}>
          <rect x={0} y={0} width={520} height={2} fill="#dcdee1" />
          <text x={40} y={44} fontSize={22} fill="#65676b" fontFamily={FONT}>241 likes · 38 comments</text>
          <rect x={0} y={60} width={520} height={2} fill="#dcdee1" />
          {["Like", "Comment", "Share"].map((t, i) => <text key={t} x={90 + i * 170} y={104} textAnchor="middle" fontSize={24} fontWeight={600} fill="#65676b" fontFamily={FONT}>{t}</text>)}
        </g>
      </g>
    </PhoneShell>
  );
};

/* ---- ledger on a table ---- */
const Ledger: React.FC<{ frame: number; p: number }> = ({ frame, p }) => {
  const rows = [["প্রথম কিস্তি", "৫০,০০০"], ["দ্বিতীয় কিস্তি", "৫০,০০০"], ["ধার (বন্ধু/আত্মীয়)", "৫০,০০০"]];
  return (
    <g>
      <rect y={0} width={W} height={H} fill="#5b3f27" />
      {Array.from({ length: 10 }).map((_, i) => <rect key={i} y={i * 112} width={W} height={4} fill="#00000022" />)}
      <g transform={`translate(960,540) rotate(${-3 + wob(frame / 90, 1) * 0.6}) scale(${1 + p * 0.1})`}>
        <rect x={-470} y={-400} width={940} height={800} fill="#00000040" transform="translate(14,18)" />
        <rect x={-470} y={-400} width={940} height={800} fill="#f4efe0" />
        {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={-440} x2={440} y1={-250 + i * 58} y2={-250 + i * 58} stroke="#9bb3d0" strokeWidth={2} />)}
        <line x1={-340} x2={-340} y1={-400} y2={400} stroke="#d77" strokeWidth={3} />
        <text x={-300} y={-290} fontSize={60} fontWeight={700} fill="#26364f" fontFamily={FONT}>ধারের হিসাব</text>
        {rows.map((r, i) => {
          const a = clamp(p * 4 - i * 0.6);
          return (
            <g key={i} opacity={a}>
              <text x={-300} y={-170 + i * 116} fontSize={48} fill="#26364f" fontFamily={FONT}>{r[0]}</text>
              <text x={330} y={-170 + i * 116} textAnchor="end" fontSize={52} fontWeight={700} fill="#26364f" fontFamily={FONT}>{r[1]}</text>
            </g>
          );
        })}
        <g opacity={clamp(p * 4 - 2.1)}>
          <line x1={-300} x2={340} y1={110} y2={110} stroke="#26364f" strokeWidth={5} />
          <text x={-300} y={200} fontSize={56} fontWeight={700} fill="#b02a2a" fontFamily={FONT}>মোট ধার</text>
          <text x={330} y={200} textAnchor="end" fontSize={64} fontWeight={800} fill="#b02a2a" fontFamily={FONT}>১,৫০,০০০</text>
          <path d="M 120,222 Q 220,246 330,218" stroke="#b02a2a" strokeWidth={6} fill="none" strokeLinecap="round" />
        </g>
      </g>
      <g transform={`translate(${1250 + p * 20},${300 + Math.sin(frame / 10) * 4}) rotate(35)`}><rect width={16} height={420} rx={8} fill="#2a4fa8" /><path d="M 0,420 L 8,470 L 16,420 Z" fill="#222" /></g>
    </g>
  );
};

/* ---- chat message ---- */
const Kids: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={w * 0.75} viewBox="0 0 400 300">
    <rect width={400} height={300} fill="#c9b389" /><rect y={200} width={400} height={100} fill="#8a7352" />
    <rect x={20} y={30} width={110} height={170} fill="#7d6a4c" opacity={0.5} />
    {[{ x: 150, s: 1, c: "#3f78b5", h: 0 }, { x: 250, s: 0.74, c: "#c24a3f", h: 1 }].map((k, i) => (
      <g key={i} transform={`translate(${k.x},${268}) scale(${k.s})`}>
        <path d="M -36,0 L -30,-100 Q 0,-120 30,-100 L 36,0 Z" fill={k.c} />
        <rect x={-10} y={-120} width={20} height={20} fill="#b98258" />
        <circle cx={0} cy={-158} r={44} fill="#c58f63" /><path d="M -46,-166 Q -40,-210 0,-208 Q 40,-210 46,-166 Q 0,-188 -46,-166 Z" fill="#1c140f" />
        <circle cx={-16} cy={-156} r={5} fill="#1c140f" /><circle cx={16} cy={-156} r={5} fill="#1c140f" /><path d="M -14,-138 Q 0,-124 14,-138" stroke="#7a3028" strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d={i ? "M -30,-90 L -80,-50" : "M 30,-90 L 74,-52"} stroke={k.c} strokeWidth={22} strokeLinecap="round" />
      </g>
    ))}
    <rect width={400} height={300} fill="#d8b06a" opacity={0.18} />
  </svg>
);

const Message: React.FC<{ frame: number; p: number; from: string; text: string; me?: boolean; thumb?: "kids" | "work" }> = ({ frame, p, from, text, me, thumb }) => {
  const n = Math.max(0, Math.floor(text.length * clamp(p)));
  const shown = text.slice(0, n);
  const lines = wrap(shown || " ", 22);
  const bh = 50 + lines.length * 42;
  const thumbH = thumb ? 300 : 0;
  const kitchen = ENVS.kitchen;
  return (
    <PhoneShell scale={1 + p * 0.04}>
      <rect width={520} height={1000} fill="#efe7dc" />
      {Array.from({ length: 20 }).map((_, i) => <circle key={i} cx={(i * 97) % 520} cy={(i * 211) % 1000} r={18} fill="#e1d6c6" opacity={0.6} />)}
      <rect width={520} height={130} fill="#1f6f5c" />
      <circle cx={70} cy={86} r={30} fill="#9ec9bd" /><circle cx={70} cy={78} r={11} fill="#2c5a4e" /><path d="M 48,108 Q 70,86 92,108 Z" fill="#2c5a4e" />
      <text x={122} y={80} fontSize={32} fontWeight={700} fill="#fff" fontFamily={FONT}>{from}</text>
      <text x={122} y={114} fontSize={21} fill="#cfeee5" fontFamily={FONT}>online</text>
      <g transform={`translate(${me ? 500 - 440 : 24},180)`}>
        <rect x={0} y={0} width={440} height={bh + thumbH} rx={22} fill={me ? "#d9fdd3" : "#fff"} />
        {thumb && (
          <g transform="translate(14,14)">
            <clipPath id="thc"><rect width={412} height={thumbH - 20} rx={14} /></clipPath>
            <g clipPath="url(#thc)">
              {thumb === "kids" ? <Kids w={412} /> : (
                <svg width={412} height={thumbH - 20} viewBox="500 250 900 560" preserveAspectRatio="xMidYMid slice">
                  <kitchen.Back frame={0} />
                  <Character id="anwar" uid="thumbw" frame={frame} emo={EMO.soft} pose="wash" talk={0} energy={0} gaze={{ x: 0, y: 0.8 }} turn={0} x={960} y={1000} scale={0.95} seed={2} outfit="work" prop="plate" />
                  <kitchen.Front frame={0} />
                </svg>
              )}
            </g>
          </g>
        )}
        {lines.map((l, i) => <text key={i} x={24} y={thumbH + 50 + i * 42} fontSize={32} fill="#1c1e21" fontFamily={FONT}>{l}</text>)}
        <text x={410} y={bh + thumbH - 12} textAnchor="end" fontSize={18} fill="#8a8f93" fontFamily={FONT}>{me ? "✓✓" : ""}</text>
      </g>
      <rect x={0} y={900} width={520} height={100} fill="#f6f1ea" /><rect x={24} y={920} width={390} height={60} rx={30} fill="#fff" />
      <circle cx={462} cy={950} r={30} fill="#1f6f5c" />
    </PhoneShell>
  );
};

/* ---- old photo ---- */
const OldPhoto: React.FC<{ frame: number; p: number }> = ({ frame, p }) => (
  <PhoneShell scale={1 + p * 0.08}>
    <rect width={520} height={1000} fill="#10141a" />
    <rect width={520} height={96} fill="#1f6f5c" />
    <text x={30} y={64} fontSize={32} fontWeight={700} fill="#fff" fontFamily={FONT}>মা</text>
    <g transform={`translate(30,200) rotate(${wob(frame / 100, 2) * 0.8},230,200)`}>
      <rect x={-12} y={-12} width={484} height={392} fill="#f5f0e3" />
      <Kids w={460} />
      <rect x={0} y={0} width={460} height={345} fill="#6b5330" opacity={0.2} />
    </g>
  </PhoneShell>
);

export const InsertScene: React.FC<{ spec: InsertSpec; frame: number; p: number; reveal: number; tone: string }> = ({ spec, frame, p, reveal, tone }) => (
  <g>
    {spec.type !== "ledger" && <Bokeh frame={frame} tone={tone} />}
    {spec.type === "call" && <Call frame={frame} name={spec.name} />}
    {spec.type === "fb" && <Fb frame={frame} p={p} caption={spec.caption} zoomTo={spec.zoomTo} />}
    {spec.type === "ledger" && <Ledger frame={frame} p={p} />}
    {spec.type === "message" && <Message frame={frame} p={reveal} from={spec.from} text={spec.text} me={spec.me} thumb={spec.thumb} />}
    {spec.type === "oldphoto" && <OldPhoto frame={frame} p={p} />}
  </g>
);
