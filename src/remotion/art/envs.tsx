import React from "react";
import { clamp, hash, wob } from "./utils";

export type EnvId = "street" | "kitchen" | "apartment" | "teaStall" | "rafiRoom" | "motherRoom";
export type SlotName = "L" | "C" | "R";
export type Slot = { x: number; y: number; s: number };
export type EP = { frame: number; night?: boolean };

const W = 1920, H = 1080;

/* ---------- shared bits ---------- */
const Steam: React.FC<{ x: number; y: number; frame: number; n?: number; h?: number; w?: number; o?: number; seed?: number }> = ({ x, y, frame, n = 6, h = 160, w = 30, o = 0.35, seed = 0 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const p = ((frame * 1.1 + i * (h / n) * 1.0 + hash(i + seed) * 40) % h) / h;
      return <ellipse key={i} cx={x + wob(frame / 22 + i, i + seed) * w * p} cy={y - p * h} rx={14 + p * 36} ry={10 + p * 22} fill="#fff" opacity={o * (1 - p) * Math.min(1, p * 6)} />;
    })}
  </g>
);

const Fan: React.FC<{ x: number; y: number; r: number; frame: number; speed?: number }> = ({ x, y, r, frame, speed = 0.33 }) => (
  <g transform={`translate(${x},${y})`}>
    <circle r={r * 1.05} fill="none" stroke="#6b6f6f" strokeWidth={3} opacity={0.5} />
    <g transform={`rotate(${(frame * speed * 57.3) % 360})`}>
      {[0, 120, 240].map((a) => (
        <path key={a} transform={`rotate(${a})`} d={`M 0,0 C ${r * 0.2},${-r * 0.2} ${r * 0.5},${-r * 0.35} ${r * 0.95},${-r * 0.15} C ${r * 0.8},${r * 0.15} ${r * 0.3},${r * 0.1} 0,0 Z`} fill="#c9c6bb" stroke="#8b887d" strokeWidth={2} />
      ))}
    </g>
    <circle r={r * 0.12} fill="#4a4d4d" />
  </g>
);

const Glow: React.FC<{ x: number; y: number; r: number; c: string; o?: number; id: string }> = ({ x, y, r, c, o = 0.6, id }) => (
  <g>
    <defs><radialGradient id={id}><stop offset="0" stopColor={c} stopOpacity={o} /><stop offset="1" stopColor={c} stopOpacity={0} /></radialGradient></defs>
    <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
  </g>
);

const Vignette: React.FC<{ o?: number }> = ({ o = 0.45 }) => (
  <g>
    <defs><radialGradient id="vg" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={o} /></radialGradient></defs>
    <rect width={W} height={H} fill="url(#vg)" />
  </g>
);

const Grad: React.FC<{ id: string; a: string; b: string; vertical?: boolean }> = ({ id, a, b, vertical = true }) => (
  <defs><linearGradient id={id} x1="0" y1="0" x2={vertical ? 0 : 1} y2={vertical ? 1 : 0}><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
);

/* ---------- 1. Naples street at night ---------- */
const StreetBack: React.FC<EP> = ({ frame }) => {
  const cars = [0, 1, 2].map((i) => {
    const speed = 5 + i * 1.6, dir = i % 2 ? -1 : 1;
    const period = 2600 + i * 400;
    const px = ((frame * speed * dir + i * 900) % period + period) % period - 350;
    return { x: dir > 0 ? px : W - px, dir, i };
  });
  return (
    <g>
      <Grad id="sky" a="#0b1630" b="#33305a" />
      <rect width={W} height={H} fill="url(#sky)" />
      {Array.from({ length: 40 }).map((_, i) => <circle key={i} cx={hash(i) * W} cy={hash(i + 9) * 260} r={1 + hash(i + 3) * 1.6} fill="#fff" opacity={0.3 + 0.5 * Math.abs(Math.sin(frame / 40 + i))} />)}
      {/* far buildings */}
      {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={i * 230 - 40} y={230 + hash(i) * 120} width={210} height={500} fill="#1b2140" />)}
      {/* near facades */}
      {Array.from({ length: 6 }).map((_, i) => {
        const bx = i * 340 - 60, by = 120 + hash(i + 2) * 90;
        return (
          <g key={i}>
            <rect x={bx} y={by} width={320} height={760 - by} fill={["#8b5a46", "#a47a55", "#6f5a68", "#9a6d4f", "#7b6a5a", "#8a4f4a"][i]} />
            <rect x={bx} y={by} width={320} height={14} fill="#00000044" />
            {[0, 1, 2].map((r) => [0, 1].map((c) => {
              const lit = hash(i * 7 + r * 3 + c) > 0.35 || (i === 2);
              const fl = 0.85 + 0.15 * Math.sin(frame / 8 + i + r);
              return (
                <g key={`${r}${c}`}>
                  <rect x={bx + 50 + c * 150} y={by + 50 + r * 150} width={80} height={100} fill={lit ? "#ffcf7a" : "#1a1d33"} opacity={lit ? fl : 1} stroke="#2d2220" strokeWidth={5} />
                  {lit && <path d={`M ${bx + 50 + c * 150},${by + 100 + r * 150} h80`} stroke="#2d2220" strokeWidth={3} />}
                </g>
              );
            }))}
          </g>
        );
      })}
      {/* the restaurant */}
      <g>
        <rect x={720} y={420} width={620} height={340} fill="#5a3a2c" />
        <rect x={720} y={400} width={620} height={46} fill="#7b2e2e" />
        <text x={1030} y={436} textAnchor="middle" fontSize={34} fontFamily="Georgia,serif" fill="#ffe7b0" letterSpacing={8}>TRATTORIA NAPOLI</text>
        <rect x={760} y={470} width={540} height={250} fill="#ffcf86" opacity={0.95} />
        {[0, 1, 2].map((i) => <rect key={i} x={760 + i * 180} y={470} width={4} height={250} fill="#5a3a2c" />)}
        {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={830 + i * 130 + wob(frame / 30 + i, i) * 14} cy={640 + wob(frame / 25 + i, i + 4) * 5} rx={26} ry={34} fill="#6b3a2a" opacity={0.7} />)}
        <Glow x={1030} y={620} r={520} c="#ffb55a" o={0.35} id="rg" />
        <path d="M 700,470 L 1360,470 L 1320,520 L 740,520 Z" fill="#a0302e" opacity={0.0} />
      </g>
      {/* street lamps */}
      {[260, 1560].map((lx, i) => (
        <g key={i}>
          <rect x={lx} y={340} width={10} height={420} fill="#14161f" />
          <rect x={lx - 30} y={332} width={70} height={14} rx={6} fill="#14161f" />
          <Glow x={lx + 5} y={352} r={190} c="#ffd58a" o={0.55 + 0.05 * Math.sin(frame / 6 + i * 3)} id={`lamp${i}`} />
          <circle cx={lx + 5} cy={352} r={9} fill="#fff1c7" />
        </g>
      ))}
      {/* road */}
      <rect y={760} width={W} height={320} fill="#262833" />
      <rect y={760} width={W} height={26} fill="#4a4a52" />
      {Array.from({ length: 14 }).map((_, i) => <rect key={i} x={i * 160 - ((frame * 2) % 160) * 0} y={900} width={100} height={8} fill="#cfc8a8" opacity={0.5} />)}
      <ellipse cx={1030} cy={860} rx={520} ry={40} fill="#ffcc80" opacity={0.12} />
      {cars.map((c) => (
        <g key={c.i} transform={`translate(${c.x},${c.i === 1 ? 940 : 830}) scale(${c.dir},1)`}>
          <rect x={0} y={0} width={260} height={64} rx={22} fill={["#a63a3a", "#d9d6cf", "#3e5f8a"][c.i]} />
          <path d="M 50,0 Q 70,-44 120,-44 L 180,-44 Q 215,-40 225,0 Z" fill={["#8a2d2d", "#bcb9b2", "#31507a"][c.i]} />
          <path d="M 70,-4 Q 84,-36 118,-36 L 176,-36 Q 202,-32 210,-4 Z" fill="#162033" />
          <circle cx={248} cy={34} r={11} fill="#fff2b8" /><Glow x={300} y={36} r={110} c="#fff2b8" o={0.4} id={`hl${c.i}`} />
          <circle cx={60} cy={66} r={22} fill="#111" /><circle cx={200} cy={66} r={22} fill="#111" />
        </g>
      ))}
      {[0, 1, 2, 3].map((i) => {
        const px = ((frame * (0.9 + i * 0.25) + i * 500) % 2300) - 150;
        const swing = Math.sin(frame / 7 + i) * 8;
        return (
          <g key={i} transform={`translate(${i % 2 ? W - px : px},${772 + (i % 2) * 8}) scale(${0.7 + (i % 3) * 0.1})`} opacity={0.85}>
            <ellipse cx={0} cy={-90} rx={14} ry={16} fill="#0c0e18" />
            <path d="M -18,-72 Q 0,-82 18,-72 L 14,-10 L -14,-10 Z" fill="#0c0e18" />
            <path d={`M -8,-10 L ${-8 + swing},40 M 8,-10 L ${8 - swing},40`} stroke="#0c0e18" strokeWidth={10} strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  );
};
const StreetFront: React.FC<EP> = () => <g><Vignette o={0.55} /></g>;

/* ---------- 2. restaurant kitchen ---------- */
const KitchenBack: React.FC<EP> = ({ frame }) => (
  <g>
    <Grad id="kwall" a="#3a2a23" b="#5b4132" />
    <rect width={W} height={H} fill="url(#kwall)" />
    {/* tiles */}
    <rect y={330} width={W} height={440} fill="#d8cdb5" />
    {Array.from({ length: 22 }).map((_, i) => <line key={`v${i}`} x1={i * 90} y1={330} x2={i * 90} y2={770} stroke="#b8ac93" strokeWidth={3} />)}
    {Array.from({ length: 6 }).map((_, i) => <line key={`h${i}`} x1={0} y1={330 + i * 90} x2={W} y2={330 + i * 90} stroke="#b8ac93" strokeWidth={3} />)}
    <rect y={330} width={W} height={440} fill="#7a4a20" opacity={0.13} />
    {/* upper shelf with pots */}
    <rect x={0} y={250} width={W} height={14} fill="#8b8f92" />
    {[120, 360, 640, 1180, 1500, 1760].map((px, i) => (
      <g key={px}><rect x={px - 55} y={168 + (i % 2) * 8} width={110} height={82 - (i % 2) * 8} rx={8} fill="#b4b8ba" stroke="#7d8183" strokeWidth={3} /><rect x={px - 62} y={160 + (i % 2) * 8} width={124} height={12} rx={5} fill="#9a9ea0" /></g>
    ))}
    {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M ${820 + i * 36},262 v${54 + (i % 3) * 14}`} stroke="#c8c8c0" strokeWidth={6} strokeLinecap="round" />)}
    {/* stove (right) with simmering pot */}
    <rect x={1260} y={560} width={420} height={210} fill="#8d9296" stroke="#5e6266" strokeWidth={4} />
    <rect x={1290} y={500} width={150} height={64} rx={8} fill="#a0a5a8" stroke="#666" strokeWidth={3} />
    <rect x={1480} y={520} width={150} height={44} rx={8} fill="#a0a5a8" stroke="#666" strokeWidth={3} />
    {[1320, 1400].map((fx) => <ellipse key={fx} cx={fx} cy={620} rx={22} ry={8} fill="#ff8a2a" opacity={0.55 + 0.25 * Math.sin(frame / 3 + fx)} />)}
    <Steam x={1365} y={500} frame={frame} n={7} h={230} w={50} o={0.45} seed={1} />
    <Steam x={1555} y={520} frame={frame + 20} n={6} h={200} w={40} o={0.35} seed={4} />
    {/* background cooks */}
    {[{ x: 420, sd: 1 }, { x: 1010, sd: 2 }].map((c) => {
      const mv = Math.sin(frame / 12 + c.sd * 3) * 18, bob = Math.sin(frame / 9 + c.sd) * 4;
      return (
        <g key={c.x} transform={`translate(${c.x + wob(frame / 70, c.sd) * 60},${640 + bob}) scale(0.62)`} opacity={0.82}>
          <path d="M -120,200 L -112,-40 Q -100,-120 -50,-130 L 50,-130 Q 100,-120 112,-40 L 120,200 Z" fill="#e8e4da" />
          <rect x={-26} y={-170} width={52} height={50} fill="#d3a07a" />
          <ellipse cx={0} cy={-230} rx={64} ry={74} fill="#c99068" />
          <path d="M -70,-250 Q -60,-340 0,-345 Q 60,-340 70,-250 Q 0,-280 -70,-250 Z" fill="#f1eee6" />
          <path d={`M 90,-60 L ${150 + mv},40`} stroke="#e8e4da" strokeWidth={46} strokeLinecap="round" />
          <circle cx={150 + mv} cy={44} r={24} fill="#c99068" />
        </g>
      );
    })}
    <Glow x={700} y={90} r={520} c="#ffbf6a" o={0.55} id="kl1" />
    <Glow x={1400} y={90} r={520} c="#ffbf6a" o={0.45} id="kl2" />
    {[700, 1400].map((lx) => <g key={lx}><rect x={lx - 3} y={0} width={6} height={60} fill="#222" /><path d={`M ${lx - 46},96 L ${lx - 22},58 L ${lx + 22},58 L ${lx + 46},96 Z`} fill="#2a2a2a" /><ellipse cx={lx} cy={96} rx={30} ry={7} fill="#fff1c0" /></g>)}
    {/* hot-pipe steam haze */}
    <rect y={0} width={W} height={H} fill="#ffcc88" opacity={0.05 + 0.02 * Math.sin(frame / 20)} />
  </g>
);
const KitchenFront: React.FC<EP> = ({ frame }) => {
  const dash = -(frame * 26);
  return (
    <g>
      {/* counter */}
      <Grad id="steel" a="#c9cfd2" b="#8c9296" />
      <rect y={925} width={W} height={160} fill="url(#steel)" />
      <rect y={918} width={W} height={14} fill="#e5e9ea" />
      <rect y={925} width={W} height={5} fill="#fff" opacity={0.7} />
      {/* sink basin */}
      <rect x={760} y={940} width={440} height={96} rx={12} fill="#6c7276" opacity={0.85} />
      <rect x={780} y={950} width={400} height={70} rx={10} fill="#4d5357" opacity={0.7} />
      {/* faucet + water */}
      <path d="M 1130,926 L 1130,800 Q 1130,770 1100,770 L 1060,770" stroke="#d7dcde" strokeWidth={22} fill="none" strokeLinecap="round" />
      <rect x={1050} y={766} width={30} height={14} fill="#b0b6b8" />
      <path d="M 1062,790 L 1062,950" stroke="#bfe6ff" strokeWidth={8} strokeLinecap="round" strokeDasharray="22 14" strokeDashoffset={dash} opacity={0.8} />
      <ellipse cx={1062} cy={952} rx={26 + Math.sin(frame / 2) * 4} ry={7} fill="#cdeaff" opacity={0.5} />
      {/* plate stack (left) + dirty plates */}
      {Array.from({ length: 9 }).map((_, i) => <g key={i}><ellipse cx={380} cy={912 - i * 14} rx={118} ry={22} fill={i % 2 ? "#f1f1ec" : "#e6e7e2"} stroke="#aaa" strokeWidth={2} /><ellipse cx={380} cy={910 - i * 14} rx={78} ry={11} fill="#d6d8d3" opacity={0.6} /></g>)}
      {Array.from({ length: 5 }).map((_, i) => <g key={i}><ellipse cx={1500} cy={914 - i * 14} rx={104} ry={20} fill="#efeeea" stroke="#aaa" strokeWidth={2} /><ellipse cx={1500} cy={912 - i * 14} rx={64} ry={9} fill="#b8754a" opacity={0.35} /></g>)}
      <rect x={560} y={900} width={80} height={22} rx={8} fill="#e4c64a" transform="rotate(-8,600,910)" />
      <Vignette o={0.5} />
    </g>
  );
};

/* ---------- 3. shared apartment in Naples ---------- */
const ApartmentBack: React.FC<EP> = ({ frame, night }) => {
  const curtain = (i: number) => wob(frame / 40 + i, i + 3) * 12;
  return (
    <g>
      <Grad id="awall" a={night ? "#3c4252" : "#d9cfbf"} b={night ? "#2c3040" : "#bfb3a0"} />
      <rect width={W} height={H} fill="url(#awall)" />
      <rect y={820} width={W} height={260} fill={night ? "#3a2f28" : "#8a6b4f"} />
      <rect y={812} width={W} height={12} fill={night ? "#25201c" : "#6a5037"} />
      {/* kitchenette */}
      <g>
        <rect x={40} y={430} width={310} height={110} fill={night ? "#4a3f36" : "#a6896a"} stroke="#00000033" strokeWidth={3} />
        <rect x={40} y={560} width={310} height={262} fill={night ? "#59606a" : "#c9ccd0"} stroke="#00000033" strokeWidth={3} />
        <rect x={40} y={548} width={310} height={16} fill={night ? "#3b3e44" : "#8a8f94"} />
        <rect x={110} y={510} width={110} height={40} rx={6} fill="#aeb3b6" /><path d="M 120,510 q 40,-60 90,0" fill="#9aa0a4" />
        <Steam x={165} y={500} frame={frame} n={4} h={90} w={14} o={night ? 0.2 : 0.3} seed={7} />
      </g>
      {/* beds */}
      {[0, 1].map((b) => (
        <g key={b}>
          <rect x={420 + b * 520} y={600} width={470} height={230} rx={14} fill="#6a4a34" />
          <rect x={430 + b * 520} y={560} width={450} height={190} rx={22} fill={b ? "#bcc8d3" : "#d7b690"} />
          <rect x={430 + b * 520} y={560} width={450} height={60} rx={22} fill={b ? "#e8eef3" : "#f2e9db"} />
          <path d={`M ${430 + b * 520},700 Q ${650 + b * 520},${730 + (b ? -4 : 4)} ${880 + b * 520},700 L ${880 + b * 520},760 L ${430 + b * 520},760 Z`} fill={b ? "#9aaab8" : "#a9764d"} opacity={0.5} />
        </g>
      ))}
      {/* window with the neighbour's wall right outside */}
      <g>
        <rect x={1500} y={150} width={330} height={500} fill="#efe9dd" />
        <rect x={1514} y={164} width={302} height={472} fill={night ? "#10162b" : "#b8a58c"} />
        {!night && Array.from({ length: 9 }).map((_, r) => Array.from({ length: 5 }).map((__, c) => <rect key={`${r}-${c}`} x={1516 + c * 60 + (r % 2) * 28 - 20} y={168 + r * 54} width={56} height={50} fill={(r + c) % 3 ? "#c9b196" : "#bda389"} stroke="#9f8a70" strokeWidth={2} />))}
        {night && Array.from({ length: 9 }).map((_, i) => <rect key={i} x={1530 + (i % 3) * 90} y={190 + Math.floor(i / 3) * 130} width={50} height={70} fill={hash(i) > 0.4 ? "#ffd27a" : "#1a2038"} opacity={0.9} />)}
        {night && <rect x={1514} y={164} width={302} height={472} fill="#0b1630" opacity={0.25} />}
        <rect x={1660} y={150} width={8} height={500} fill="#efe9dd" /><rect x={1500} y={380} width={330} height={8} fill="#efe9dd" />
        {/* curtains */}
        <path d={`M 1480,130 L 1580,130 Q ${1560 + curtain(0)},300 ${1590 + curtain(1)},460 Q ${1560 + curtain(2)},560 ${1575 + curtain(3)},670 L 1480,670 Z`} fill={night ? "#6f5a52" : "#d6a26a"} opacity={0.95} />
        <path d={`M 1850,130 L 1760,130 Q ${1780 + curtain(4)},300 ${1750 + curtain(5)},460 Q ${1780 + curtain(6)},560 ${1765 + curtain(7)},670 L 1850,670 Z`} fill={night ? "#6f5a52" : "#d6a26a"} opacity={0.95} />
        <rect x={1470} y={118} width={400} height={14} rx={6} fill="#4a3a2c" />
        {!night && <path d="M 1514,170 L 1000,520 L 1100,820 L 1816,640 Z" fill="#fff6d8" opacity={0.12 + 0.03 * Math.sin(frame / 50)} />}
      </g>
      {/* lamp + posters */}
      <rect x={1120} y={200} width={260} height={180} fill="#cfc2a8" stroke="#6a5037" strokeWidth={8} />
      <path d="M 1140,360 L 1220,280 L 1280,330 L 1340,250 L 1360,360 Z" fill="#6f8f6a" />
      {night ? <><Glow x={900} y={520} r={420} c="#ffb15a" o={0.5} id="alamp" /><rect x={885} y={500} width={30} height={60} fill="#e8d4a4" /></> : null}
      {night && <rect width={W} height={H} fill="#10204a" opacity={0.22} />}
    </g>
  );
};
const ApartmentFront: React.FC<EP> = ({ night }) => (
  <g>
    <rect y={960} width={W} height={130} fill={night ? "#2a211b" : "#7a5a40"} />
    <rect y={956} width={W} height={10} fill={night ? "#18120e" : "#5a412c"} />
    <Vignette o={night ? 0.6 : 0.35} />
  </g>
);

/* ---------- 4. Bangladesh tea stall (afternoon) ---------- */
const TeaBack: React.FC<EP> = ({ frame }) => {
  const rick = ((frame * 4.2) % 2600) - 400;
  return (
    <g>
      <Grad id="tsky" a="#9fd0e8" b="#f2e3b8" />
      <rect width={W} height={H} fill="url(#tsky)" />
      {/* distant bazaar */}
      {Array.from({ length: 8 }).map((_, i) => <rect key={i} x={i * 260 - 30} y={300 + hash(i) * 70} width={240} height={380} fill={["#c9a77f", "#b8c1a4", "#d7b9a0", "#a9b7c0"][i % 4]} stroke="#00000022" strokeWidth={3} />)}
      {Array.from({ length: 5 }).map((_, i) => <g key={i}><rect x={i * 420 + 90} y={470} width={90} height={170} fill="#5f4a38" opacity={0.7} /></g>)}
      {/* trees */}
      {[160, 1780].map((tx) => <g key={tx}><rect x={tx - 16} y={300} width={32} height={420} fill="#5d4630" /><circle cx={tx + wob(frame / 50, tx) * 6} cy={280} r={140} fill="#4d7f3e" /><circle cx={tx - 70 + wob(frame / 45, tx + 1) * 6} cy={340} r={100} fill="#5f9446" /><circle cx={tx + 80} cy={350} r={90} fill="#44732f" /></g>)}
      {/* road + rickshaw */}
      <rect y={660} width={W} height={420} fill="#9b8c76" />
      <rect y={660} width={W} height={14} fill="#756650" />
      <g transform={`translate(${rick},590)`}>
        <ellipse cx={120} cy={170} rx={150} ry={10} fill="#000" opacity={0.15} />
        <circle cx={30} cy={150} r={44} fill="none" stroke="#222" strokeWidth={7} /><circle cx={210} cy={150} r={44} fill="none" stroke="#222" strokeWidth={7} />
        <path d="M 30,150 L 120,70 L 210,150" stroke="#222" strokeWidth={6} fill="none" />
        <path d="M 120,70 Q 120,-20 200,-30 L 260,-10 L 250,70 Z" fill="#d9a22c" stroke="#7a5a10" strokeWidth={3} />
        <path d="M 40,-40 Q 150,-120 280,-50 L 260,-10 Q 150,-70 60,-4 Z" fill="#c24a3a" />
        <ellipse cx={120} cy={-70} rx={20} ry={22} fill="#7a4a30" opacity={0.0} />
      </g>
      {/* the stall */}
      <g>
        <path d="M 360,300 L 1620,300 L 1700,400 L 280,400 Z" fill="#8a6a44" stroke="#4a3220" strokeWidth={5} />
        {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M ${340 + i * 110},302 L ${300 + i * 118},400`} stroke="#6a4c2e" strokeWidth={3} opacity={0.6} />)}
        <rect x={360} y={400} width={1260} height={420} fill="#4a3727" />
        <rect x={380} y={420} width={1220} height={330} fill="#6a5238" />
        {/* shelves & jars */}
        {[470, 600].map((sy) => <rect key={sy} x={390} y={sy} width={1200} height={10} fill="#3b2a1c" />)}
        {Array.from({ length: 9 }).map((_, i) => <g key={i}><rect x={420 + i * 130} y={420} width={78} height={50} rx={8} fill={["#d8a06a", "#e9d38a", "#cf6a5a", "#a9c47a"][i % 4]} opacity={0.9} /><rect x={414 + i * 130} y={412} width={90} height={12} rx={4} fill="#c43" /></g>)}
        {Array.from({ length: 7 }).map((_, i) => <rect key={i} x={430 + i * 160} y={540} width={86} height={62} rx={6} fill={["#e7c15a", "#d95a4a", "#5aa0d9"][i % 3]} opacity={0.85} />)}
        {/* hanging biscuit packs */}
        {Array.from({ length: 14 }).map((_, i) => { const sw = Math.sin(frame / 30 + i) * 3; return <g key={i} transform={`translate(${400 + i * 90 + sw},400)`}><path d="M 0,0 L 0,34" stroke="#444" /><rect x={-16} y={34} width={32} height={50} rx={4} fill={["#d33", "#3a7", "#e9b", "#37c", "#ec3"][i % 5]} /></g>; })}
        <Fan x={960} y={350} r={90} frame={frame} speed={0.28} />
        {/* kettle on clay stove */}
        <g transform="translate(1440,640)">
          <path d="M -60,100 L -45,20 L 45,20 L 60,100 Z" fill="#9a5a3a" stroke="#5a3220" strokeWidth={3} />
          <path d="M -70,20 L -40,-50 L 40,-50 L 70,20 Z" fill="#d6d6d0" stroke="#777" strokeWidth={3} />
          <path d="M 70,-10 Q 130,-40 120,-80" stroke="#999" strokeWidth={10} fill="none" />
          <ellipse cx={0} cy={110} rx={50} ry={10} fill="#ff7a2a" opacity={0.5 + 0.3 * Math.sin(frame / 4)} />
        </g>
        <Steam x={1560} y={560} frame={frame} n={7} h={200} w={34} o={0.45} seed={9} />
      </g>
      {/* people passing in the background */}
      {[0, 1, 2].map((i) => {
        const px = ((frame * (1.1 + i * 0.35) + i * 700) % 2400) - 200, sw = Math.sin(frame / 6 + i) * 8;
        return (
          <g key={i} transform={`translate(${i % 2 ? W - px : px},690) scale(${0.62 - i * 0.04})`} opacity={0.82}>
            <ellipse cx={0} cy={-100} rx={18} ry={22} fill="#6a4a38" /><path d="M -26,-80 Q 0,-92 26,-80 L 22,10 L -22,10 Z" fill={["#d8d1bd", "#7a96b3", "#b36a5a"][i]} />
            <path d={`M -10,10 L ${-10 + sw},80 M 10,10 L ${10 - sw},80`} stroke="#4a3a2c" strokeWidth={12} strokeLinecap="round" />
          </g>
        );
      })}
      <path d="M 1100,0 L 1560,0 L 900,800 L 560,800 Z" fill="#fff1c0" opacity={0.1 + 0.03 * Math.sin(frame / 55)} />
    </g>
  );
};
const TeaFront: React.FC<EP> = ({ frame }) => (
  <g>
    <rect y={940} width={W} height={150} fill="#7b5532" />
    <rect y={934} width={W} height={14} fill="#a67a4a" />
    <rect y={948} width={W} height={4} fill="#00000033" />
    {[620, 1260].map((cx, i) => (
      <g key={cx}>
        <ellipse cx={cx} cy={936} rx={46} ry={10} fill="#00000033" />
        <path d={`M ${cx - 36},884 L ${cx - 28},934 L ${cx + 28},934 L ${cx + 36},884 Z`} fill="#f4f1e9" stroke="#bbb" strokeWidth={2} />
        <ellipse cx={cx} cy={884} rx={36} ry={9} fill="#b57a45" />
        <Steam x={cx} y={880} frame={frame + i * 17} n={4} h={90} w={12} o={0.4} seed={i} />
      </g>
    ))}
    <Vignette o={0.3} />
  </g>
);

/* ---------- 5. Rafi's room ---------- */
const RafiBack: React.FC<EP> = ({ frame }) => (
  <g>
    <Grad id="rwall" a="#9fbfae" b="#86a794" />
    <rect width={W} height={H} fill="url(#rwall)" />
    <rect y={880} width={W} height={200} fill="#8a7f72" />
    {Array.from({ length: 24 }).map((_, i) => <ellipse key={i} cx={hash(i) * W} cy={60 + hash(i + 5) * 700} rx={40 + hash(i + 2) * 70} ry={20 + hash(i) * 40} fill="#6f8f7d" opacity={0.18} />)}
    {/* window with grill + afternoon light */}
    <g>
      <rect x={160} y={150} width={360} height={440} fill="#7b5f44" />
      <rect x={176} y={166} width={328} height={408} fill="#ffe9a8" />
      <Glow x={340} y={360} r={260} c="#fff4c0" o={0.8} id="rwin" />
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={206 + i * 66} y={166} width={8} height={408} fill="#4b3a2b" />)}
      <rect x={176} y={330} width={328} height={8} fill="#4b3a2b" />
      <path d="M 176,166 L 504,166 L 1100,880 L 560,880 Z" fill="#fff0b8" opacity={0.17 + 0.03 * Math.sin(frame / 45)} />
    </g>
    {/* wall fan */}
    <Fan x={1380} y={260} r={110} frame={frame} speed={0.36} />
    <rect x={1368} y={260} width={24} height={110} fill="#6b6f6f" />
    {/* calendar, clothes line */}
    <rect x={800} y={170} width={150} height={200} fill="#f1ead8" stroke="#7a6a52" strokeWidth={4} /><rect x={800} y={170} width={150} height={52} fill="#b04a3a" />
    {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={812 + (i % 4) * 34} y={240 + Math.floor(i / 4) * 34} width={24} height={20} fill="#6b6354" opacity={0.7} />)}
    <path d="M 560,120 Q 1000,170 1200,110" stroke="#5b4a3a" strokeWidth={4} fill="none" />
    {[{ x: 700, c: "#c9a04a" }, { x: 900, c: "#6f8fb0" }, { x: 1080, c: "#c46a5a" }].map((g, i) => {
      const sw = wob(frame / 36 + i, i) * 4;
      return <g key={i} transform={`translate(${g.x},138) rotate(${sw})`}><path d="M 0,0 L 0,4 L 56,4 L 70,40 L 52,50 L 44,34 L 44,140 L -44,140 L -44,34 L -52,50 L -70,40 L -56,4 Z" fill={g.c} opacity={0.92} /></g>;
    })}
    {/* steel almirah + table */}
    <rect x={1560} y={300} width={260} height={580} fill="#8b97a1" stroke="#5e6870" strokeWidth={5} /><rect x={1690} y={300} width={4} height={580} fill="#5e6870" />
    <circle cx={1676} cy={600} r={7} fill="#d9dde0" /><circle cx={1708} cy={600} r={7} fill="#d9dde0" />
    <rect x={560} y={600} width={300} height={20} fill="#6a4a30" /><rect x={580} y={620} width={14} height={260} fill="#6a4a30" /><rect x={826} y={620} width={14} height={260} fill="#6a4a30" />
    <rect x={600} y={560} width={110} height={40} fill="#e8e2d0" /><rect x={720} y={580} width={70} height={20} fill="#d2c4a0" />
    <rect width={W} height={H} fill="#ffe08a" opacity={0.07} />
  </g>
);
const RafiFront: React.FC<EP> = () => (
  <g>
    {/* wooden cot, in front */}
    <rect x={0} y={960} width={W} height={140} fill="#6d4a2e" />
    <rect x={0} y={950} width={W} height={20} fill="#8a6038" />
    <path d="M 0,950 Q 400,920 900,945 Q 1400,925 1920,950 L 1920,975 L 0,975 Z" fill="#d9c8a6" />
    <path d="M 0,975 L 1920,975 L 1920,1000 Q 1000,985 0,1000 Z" fill="#b6a07a" opacity={0.7} />
    <Vignette o={0.35} />
  </g>
);

/* ---------- 6. mother's room ---------- */
const MotherBack: React.FC<EP> = ({ frame }) => {
  const swing = Math.sin(frame / 55) * 1.6;
  return (
    <g>
      <Grad id="mwall" a="#cfa86a" b="#a9824a" />
      <rect width={W} height={H} fill="url(#mwall)" />
      <rect y={880} width={W} height={200} fill="#6f5a43" />
      {/* hanging bulb */}
      <g transform={`rotate(${swing},960,0)`}>
        <path d="M 960,0 L 960,150" stroke="#2a2018" strokeWidth={4} />
        <circle cx={960} cy={175} r={26} fill="#fff2c0" /><rect x={950} y={140} width={20} height={20} fill="#3a2a1a" />
        <Glow x={960} y={190} r={640} c="#ffd270" o={0.6} id="mbulb" />
      </g>
      {/* almirah, family photos, calendar */}
      <rect x={140} y={250} width={300} height={640} fill="#7b878f" stroke="#566067" strokeWidth={5} /><rect x={286} y={250} width={4} height={640} fill="#566067" />
      <rect x={560} y={210} width={170} height={130} fill="#3b2a1c" /><rect x={572} y={222} width={146} height={106} fill="#d8c9a8" />
      <circle cx={617} cy={266} r={20} fill="#8a6a50" /><circle cx={668} cy={270} r={17} fill="#7a5a45" /><path d="M 590,328 Q 617,290 650,328 Z M 645,328 Q 668,296 696,328 Z" fill="#6a5040" />
      <rect x={1380} y={210} width={150} height={200} fill="#f1ead8" stroke="#7a6a52" strokeWidth={4} /><rect x={1380} y={210} width={150} height={50} fill="#a94a3a" />
      {/* window + curtain */}
      <rect x={1560} y={200} width={300} height={420} fill="#7b5f44" /><rect x={1574} y={214} width={272} height={392} fill="#f4dfa0" />
      <path d={`M 1560,190 L 1640,190 Q ${1625 + wob(frame / 40, 1) * 10},400 ${1640 + wob(frame / 45, 2) * 10},620 L 1560,620 Z`} fill="#b86a4a" opacity={0.92} />
      {/* cot */}
      <rect x={500} y={650} width={900} height={250} fill="#5a3b24" /><rect x={520} y={610} width={860} height={90} fill="#c9a574" />
      {Array.from({ length: 8 }).map((_, i) => <circle key={i} cx={600 + i * 100} cy={655} r={22} fill="#b4506a" opacity={0.7} />)}
      <rect width={W} height={H} fill="#ffcf6a" opacity={0.08} />
    </g>
  );
};
const MotherFront: React.FC<EP> = () => (
  <g>
    <rect y={960} width={W} height={140} fill="#4f3924" />
    <rect y={950} width={W} height={18} fill="#7a5632" />
    <path d="M 0,950 Q 600,925 1200,945 Q 1600,930 1920,950 L 1920,975 L 0,975 Z" fill="#e0c9a0" />
    <Vignette o={0.5} />
  </g>
);

const std: Record<SlotName, Slot> = { L: { x: 660, y: 1010, s: 0.95 }, C: { x: 960, y: 1010, s: 0.95 }, R: { x: 1260, y: 1010, s: 0.95 } };

export const ENVS: Record<EnvId, { Back: React.FC<EP>; Front: React.FC<EP>; slots: Record<SlotName, Slot> }> = {
  street: { Back: StreetBack, Front: StreetFront, slots: std },
  kitchen: { Back: KitchenBack, Front: KitchenFront, slots: { L: { x: 640, y: 1000, s: 0.95 }, C: { x: 960, y: 1000, s: 0.95 }, R: { x: 1330, y: 1000, s: 0.95 } } },
  apartment: { Back: ApartmentBack, Front: ApartmentFront, slots: { L: { x: 700, y: 1010, s: 0.95 }, C: { x: 960, y: 1010, s: 0.95 }, R: { x: 1220, y: 1010, s: 0.95 } } },
  teaStall: { Back: TeaBack, Front: TeaFront, slots: { L: { x: 700, y: 1000, s: 0.95 }, C: { x: 960, y: 1000, s: 0.95 }, R: { x: 1240, y: 1000, s: 0.95 } } },
  rafiRoom: { Back: RafiBack, Front: RafiFront, slots: { L: { x: 740, y: 1010, s: 0.95 }, C: { x: 960, y: 1010, s: 0.95 }, R: { x: 1260, y: 1010, s: 0.95 } } },
  motherRoom: { Back: MotherBack, Front: MotherFront, slots: { L: { x: 740, y: 1010, s: 0.95 }, C: { x: 960, y: 1010, s: 0.95 }, R: { x: 1240, y: 1010, s: 0.95 } } },
};

export { clamp };
