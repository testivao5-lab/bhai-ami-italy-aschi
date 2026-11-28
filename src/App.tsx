import { useMemo, useRef, useState } from "react";
import { Player, PlayerRef } from "@remotion/player";
import { MainStory, TOTAL_FRAMES } from "./remotion/MainStory";
import { TL } from "./remotion/perf";

const REPO = "testivao5-lab/bhai-ami-italy-aschi";
const REPO_URL = `https://github.com/${REPO}`;
const AUDIO_URL = `https://raw.githubusercontent.com/${REPO}/main/public/audio/narration.mp3`;

const SCENES = [
  { n: 1, title: "যে ফোনটা আনোয়ার ধরতে চায় না", color: "#d9863a" },
  { n: 2, title: "ছবির বাইরের জীবন", color: "#7aa2c4" },
  { n: 3, title: "রাফির স্বপ্ন", color: "#7fb069" },
  { n: 4, title: "মায়ের সামনে সত্য", color: "#c9a574" },
  { n: 5, title: "দুই ভাইয়ের মুখোমুখি", color: "#b86a8a" },
  { n: 6, title: "যে স্বপ্নটা থেমে গেল", color: "#8f8fd0" },
  { n: 7, title: "প্রথম সত্যিকারের ছবি", color: "#e0b84a" },
  { n: 8, title: "শেষ কথা", color: "#5f8fd0" },
];

const SPEAKER_BN: Record<string, string> = {
  narrator: "বর্ণনা", anwar: "আনোয়ার", rafi: "রাফি", mother: "মা", naim: "নাঈম", sohel: "সোহেল", manager: "ম্যানেজার",
  "msg:unknown": "মেসেজ", "msg:rafi": "মেসেজ", "msg:anwar": "মেসেজ", "msg:mother": "মেসেজ",
};

const tc = (f: number) => {
  const s = f / TL.fps;
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${(s % 60).toFixed(1).padStart(4, "0")}`;
};

const Card = ({ k, v, sub }: { k: string; v: string; sub?: string }) => (
  <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
    <div className="text-xs uppercase tracking-widest text-amber-200/60">{k}</div>
    <div className="mt-2 text-3xl font-semibold text-amber-50">{v}</div>
    {sub && <div className="mt-1 text-sm text-white/50">{sub}</div>}
  </div>
);

export default function App() {
  const ref = useRef<PlayerRef>(null);
  const [scene, setScene] = useState<number | null>(null);
  const [sound, setSound] = useState(true);
  const [cur, setCur] = useState(0);

  const sceneRanges = useMemo(
    () => SCENES.map((s) => {
      const sh = TL.shots.filter((x) => x.scene === s.n);
      return { ...s, start: sh[0].startFrame, end: sh[sh.length - 1].endFrame, shots: sh.length };
    }),
    []
  );
  const shots = TL.shots.filter((s) => scene === null || s.scene === scene);
  const seek = (f: number) => { ref.current?.seekTo(f); ref.current?.play(); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const inputProps = useMemo(() => (sound ? { audioSrc: AUDIO_URL } : { withAudio: false }), [sound]);

  return (
    <div className="min-h-screen bg-[#0b0a0d] text-white" style={{ fontFamily: "'Noto Sans Bengali','Hind Siliguri',system-ui,sans-serif" }}>
      <header className="border-b border-white/10 bg-gradient-to-b from-[#1a1410] to-transparent">
        <div className="mx-auto max-w-6xl px-6 py-10">
          <div className="text-xs uppercase tracking-[0.35em] text-amber-300/70">Code-based 2D animation · Remotion · GitHub Actions</div>
          <h1 className="mt-3 text-4xl font-bold leading-tight text-amber-50 md:text-6xl">ভাই, আমি ইতালি আসতেছি!</h1>
          <p className="mt-3 max-w-2xl text-lg text-white/60">
            নেপলসের রান্নাঘর থেকে বাংলাদেশের চায়ের দোকান — একটা মিথ্যা ছবির আড়ালের সত্যি গল্প। অডিও-ফার্স্ট টাইমলাইন, ফ্রেম-ড্রিভেন ক্যারেক্টার অ্যানিমেশন, ১১ মিনিট ২ সেকেন্ড।
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-10 px-6 py-8">
        {/* PLAYER */}
        <section>
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-black shadow-2xl shadow-black/60">
            <Player
              ref={ref}
              component={MainStory}
              inputProps={inputProps}
              durationInFrames={TOTAL_FRAMES}
              fps={TL.fps}
              compositionWidth={1920}
              compositionHeight={1080}
              controls
              clickToPlay
              acknowledgeRemotionLicense
              style={{ width: "100%", aspectRatio: "16/9" }}
              initiallyMuted={false}
              numberOfSharedAudioTags={2}
              renderPoster={undefined}
              {...({ onTimeUpdate: undefined } as object)}
            />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-white/60">
            <button onClick={() => setSound((s) => !s)} className="rounded-full border border-white/15 px-4 py-1.5 hover:bg-white/10">
              অডিও: {sound ? "চালু" : "বন্ধ"}
            </button>
            <button onClick={() => { const f = ref.current?.getCurrentFrame() ?? 0; setCur(f); }} className="rounded-full border border-white/15 px-4 py-1.5 hover:bg-white/10">
              বর্তমান টাইম: {tc(cur)}
            </button>
            <span>লাইভ প্রিভিউ ব্রাউজারে চলে — ফাইনাল ১০৮০p ভিডিও GitHub Actions-এ ২০টা মেশিনে প্যারালালি রেন্ডার হয়।</span>
          </div>
        </section>

        {/* STATS */}
        <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <Card k="Runtime" v="11:02" sub={`${TL.durationInFrames.toLocaleString()} ফ্রেম · ${TL.fps} fps`} />
          <Card k="Shots" v={String(TL.shots.length)} sub="storyboard অনুযায়ী" />
          <Card k="Audio lines" v={String(TL.lines.length)} sub="প্রতিটার সময় অডিও থেকে মাপা" />
          <Card k="Render" v="20×" sub="parallel GitHub runners" />
        </section>

        {/* SCENE TIMELINE */}
        <section>
          <h2 className="mb-3 text-xl font-semibold text-amber-50">সিন টাইমলাইন</h2>
          <div className="flex h-14 w-full overflow-hidden rounded-xl border border-white/10">
            {sceneRanges.map((s) => (
              <button
                key={s.n}
                title={`Scene ${s.n}: ${s.title}`}
                onClick={() => seek(s.start)}
                style={{ width: `${((s.end - s.start) / TL.durationInFrames) * 100}%`, background: s.color, opacity: scene === null || scene === s.n ? 1 : 0.35 }}
                className="relative flex items-end justify-start px-2 pb-1 text-xs font-bold text-black/70 transition hover:brightness-110"
              >
                {s.n}
              </button>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button onClick={() => setScene(null)} className={`rounded-full px-4 py-1.5 text-sm ${scene === null ? "bg-amber-200 text-black" : "border border-white/15 text-white/70 hover:bg-white/10"}`}>সব সিন</button>
            {sceneRanges.map((s) => (
              <button key={s.n} onClick={() => setScene(s.n)} className={`rounded-full px-4 py-1.5 text-sm ${scene === s.n ? "bg-amber-200 text-black" : "border border-white/15 text-white/70 hover:bg-white/10"}`}>
                <span className="mr-2 inline-block h-2 w-2 rounded-full" style={{ background: s.color }} />
                সিন {s.n} · {s.title}
              </button>
            ))}
          </div>
        </section>

        {/* SHOT LIST */}
        <section>
          <h2 className="mb-3 text-xl font-semibold text-amber-50">শট লিস্ট <span className="text-sm font-normal text-white/40">({shots.length}) — ক্লিক করলে সেই শটে চলে যাবে</span></h2>
          <div className="max-h-[560px] overflow-auto rounded-2xl border border-white/10">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-[#15121a] text-xs uppercase tracking-wider text-white/50">
                <tr><th className="px-4 py-3">Shot</th><th className="px-4 py-3">Time</th><th className="px-4 py-3">Dur</th><th className="px-4 py-3">Speaker</th><th className="px-4 py-3">Audio cue</th></tr>
              </thead>
              <tbody>
                {shots.map((s) => (
                  <tr key={s.id} onClick={() => seek(s.startFrame)} className="cursor-pointer border-t border-white/5 hover:bg-white/[0.06]">
                    <td className="px-4 py-2.5 font-mono text-amber-200">{s.id}</td>
                    <td className="px-4 py-2.5 font-mono text-white/60">{tc(s.startFrame)}</td>
                    <td className="px-4 py-2.5 font-mono text-white/40">{((s.endFrame - s.startFrame) / TL.fps).toFixed(1)}s</td>
                    <td className="px-4 py-2.5 text-white/80">{SPEAKER_BN[s.speaker] ?? s.speaker}</td>
                    <td className="px-4 py-2.5 text-white/70">{s.text.length > 90 ? s.text.slice(0, 90) + "…" : s.text}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* PIPELINE */}
        <section className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
            <h3 className="text-lg font-semibold text-amber-50">Drive থেকে ingest করা ফাইল</h3>
            <ul className="mt-3 space-y-1.5 text-sm text-white/70">
              {["AUDIO-FIRST SCREENPLAY & CINEMATIC STORYBOARD.md", "Script.md", "Generated Audio (30 MB, 24 kHz wav)", "Bangla_Story_Worlds_ULTIMATE_Master_Bible_FINAL.md", "illusion_of_life_animation_bible.md", "Italy_Probashi_Series_AI_Blueprint.md"].map((f) => (
                <li key={f} className="flex gap-2"><span className="text-emerald-400">✓</span>{f}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
            <h3 className="text-lg font-semibold text-amber-50">GitHub পাইপলাইন</h3>
            <p className="mt-3 text-sm text-white/70">পাবলিক রিপো → ফ্রি রানারে ৪ vCPU / ১৬ GB RAM, একসাথে ২০টা জব। ভিডিওটা ২০ টুকরোয় রেন্ডার হয়ে জোড়া লাগে, তারপর আসল অডিও মিশে Release-এ আসে।</p>
            <div className="mt-4 flex flex-wrap gap-2 text-sm">
              <a className="rounded-full bg-amber-200 px-4 py-1.5 font-medium text-black hover:bg-amber-100" href={REPO_URL} target="_blank" rel="noreferrer">Repository</a>
              <a className="rounded-full border border-white/20 px-4 py-1.5 hover:bg-white/10" href={`${REPO_URL}/actions/workflows/render.yml`} target="_blank" rel="noreferrer">Render workflow</a>
              <a className="rounded-full border border-white/20 px-4 py-1.5 hover:bg-white/10" href={`${REPO_URL}/releases`} target="_blank" rel="noreferrer">Releases (final MP4)</a>
            </div>
          </div>
        </section>
      </main>
      <footer className="border-t border-white/10 py-8 text-center text-sm text-white/40">Remotion · React · SVG · every frame is a pure function of the frame number</footer>
    </div>
  );
}
