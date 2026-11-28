// Audio-first timeline builder.
//   docs/05_script.md  +  docs/01_*storyboard.md  +  assets/source/audio.wav
//   -> src/remotion/data/timeline.json   (lines, shots, frame numbers)
//   -> src/remotion/data/envelope.json   (per-frame voice energy for lip-sync)
//
// Every time comes from the real audio (silence analysis + DP alignment with
// the script, optionally corrected by data/alignment-overrides.json which is
// produced after verifying against the Whisper transcript).
import fs from "fs";

const FPS = 30;
const SCRIPT = "docs/05_script.md";
const BOARD = "docs/01_audio_first_screenplay_storyboard.md";
const WAV = "assets/source/audio.wav";
const OUT_DIR = "src/remotion/data";

const unesc = (s) => s.replace(/\\([!_.\-?()])/g, "$1").replace(/\*\*/g, "").trim();
const lines = fs.readFileSync(SCRIPT, "utf8").split("\n").map(unesc).filter(Boolean);

// ---------- 1. storyboard shots ----------
const md = fs.readFileSync(BOARD, "utf8").split("\n");
const shots = [];
let cur = null, sec = null;
for (const l of md) {
  let m;
  if (/^# \*\*PART 4/.test(l)) cur = null;
  if ((m = l.match(/^### \*\*SHOT (\d+)\.(\d+)\*\*/))) {
    cur = { id: `${m[1]}.${m[2]}`, scene: +m[1], audio: [], speakerLabel: null, camera: "", movement: "", visual: [] };
    shots.push(cur); sec = null; continue;
  }
  if (!cur) continue;
  if (/^\*\*Audio Cue/.test(l)) { sec = "audio"; cur.speakerLabel = unesc(l).replace(/^Audio Cue:?/, "").trim() || null; continue; }
  if (/^\*\*Visual/.test(l)) { sec = "visual"; continue; }
  if (/^\*\*Camera/.test(l)) { cur.camera = unesc(l).replace(/^Camera:\s*/, ""); sec = "x"; continue; }
  if (/^\*\*Movement/.test(l)) { cur.movement = unesc(l).replace(/^Movement:\s*/, ""); sec = "x"; continue; }
  if (/^\*\*/.test(l)) { sec = "x"; continue; }
  if (!l.trim()) continue;
  if (sec === "audio") cur.audio.push(unesc(l).replace(/^"|"$/g, ""));
  else if (sec === "visual") cur.visual.push(unesc(l));
}

const SPEAKER = {
  "রাফি": "rafi", "আনোয়ার": "anwar", "নাঈম": "naim", "সোহেল": "sohel", "মা": "mother", "ম্যানেজার": "manager",
  "মেসেজ": "msg:unknown", "রাফির মেসেজ": "msg:rafi", "আনোয়ারের মেসেজ": "msg:anwar", "মায়ের মেসেজ": "msg:mother",
};

const SPEAKER_N = Object.fromEntries(Object.entries(SPEAKER).map(([k, v]) => [k.normalize("NFC"), v]));

// ---------- 2. audio -> segments ----------
const wav = fs.readFileSync(WAV);
let p = 12, dOff = 0, dLen = 0, sr = 24000;
while (p < wav.length) {
  const id = wav.toString("ascii", p, p + 4), sz = wav.readUInt32LE(p + 4);
  if (id === "fmt ") sr = wav.readUInt32LE(p + 12);
  if (id === "data") { dOff = p + 8; dLen = Math.min(sz, wav.length - dOff); break; }
  p += 8 + sz;
}
const nSamples = Math.floor(dLen / 2);
const duration = nSamples / sr;
const hop = Math.round(sr / 100); // 10 ms
const nWin = Math.floor(nSamples / hop);
const rms = new Float32Array(nWin);
for (let i = 0; i < nWin; i++) {
  let s = 0;
  for (let k = 0; k < hop; k++) { const v = wav.readInt16LE(dOff + (i * hop + k) * 2) / 32768; s += v * v; }
  rms[i] = Math.sqrt(s / hop);
}

const THR = 0.004, MINGAP = 40;
const runs = []; let inSp = false, st = 0;
for (let k = 0; k < nWin; k++) {
  const sp = rms[k] >= THR;
  if (sp && !inSp) { st = k; inSp = true; } else if (!sp && inSp) { runs.push([st, k]); inSp = false; }
}
if (inSp) runs.push([st, nWin]);
let segs = [];
for (const r of runs) { const l = segs[segs.length - 1]; if (l && r[0] - l[1] < MINGAP) l[1] = r[1]; else segs.push([...r]); }
segs = segs.filter((s) => s[1] - s[0] >= 12);
const S = segs.length;
const gapBefore = segs.map((s, j) => (j === 0 ? s[0] / 100 + 1 : (s[0] - segs[j - 1][1]) / 100));
const chars = (l) => [...l].filter((c) => /[\p{L}\p{M}\p{N}]/u.test(c)).length;

// ---------- 3. DP alignment of script lines to speech segments ----------
const L = lines.length;
const rate = lines.reduce((a, l) => a + chars(l), 0) / (segs[S - 1][1] / 100 - segs[0][0] / 100 - (L - 1) * 0.9);
const MU = 1.2, INF = 1e18;
const dp = Array.from({ length: L + 1 }, () => new Float64Array(S + 1).fill(INF));
const bk = Array.from({ length: L + 1 }, () => new Int32Array(S + 1).fill(-1));
dp[0][0] = 0;
for (let k = 1; k <= L; k++) {
  const E = chars(lines[k - 1]) / rate;
  for (let b = 1; b <= S; b++) for (let a = Math.max(0, b - 10); a < b; a++) {
    if (dp[k - 1][a] >= INF) continue;
    const d = (segs[b - 1][1] - segs[a][0]) / 100;
    let c = ((d - E) / (E * 0.5 + 0.6)) ** 2;
    for (let q = a + 1; q < b; q++) c += MU * gapBefore[q] * 0.8;
    if (a > 0) c -= MU * Math.min(gapBefore[a], 1.6) * 0.8;
    const v = dp[k - 1][a] + c;
    if (v < dp[k][b]) { dp[k][b] = v; bk[k][b] = a; }
  }
}
const assign = []; { let b = S; for (let k = L; k >= 1; k--) { const a = bk[k][b]; assign[k - 1] = [a, b]; b = a; } }
const lineObjs = lines.map((text, i) => {
  const [a, b] = assign[i];
  return { i, text, start: segs[a][0] / 100, end: segs[b - 1][1] / 100 };
});

// manual corrections verified against the Whisper transcript (optional)
const OV = "data/alignment-overrides.json";
if (fs.existsSync(OV)) {
  const ov = JSON.parse(fs.readFileSync(OV, "utf8"));
  for (const [i, v] of Object.entries(ov.lines || {})) Object.assign(lineObjs[+i], v);
  console.log("applied overrides:", Object.keys(ov.lines || {}).length);
}

// ---------- 4. lines -> shots ----------
const norm = (s) => s.replace(/[\s"'“”‘’!?.,।\-—:;()*]/g, "");
let li = 0;
let prevShot = null;
for (const sh of shots) {
  const cue = norm(sh.audio.join(""));
  // script lines that the storyboard does not list (audio exists) stay on the previous shot
  while (li < lineObjs.length && !cue.startsWith(norm(lineObjs[li].text).slice(0, 10))) {
    if (!prevShot) break;
    console.log(`  note: line ${li} "${lineObjs[li].text.slice(0, 30)}…" is not in the storyboard -> extends shot ${prevShot.id}`);
    prevShot.lines.push(li);
    lineObjs[li].extra = true;
    lineObjs[li].speaker = "narrator";
    lineObjs[li].shot = prevShot.id;
    li++;
  }
  let acc = "";
  sh.lines = [];
  while (li < lineObjs.length && acc.length < cue.length) {
    acc += norm(lineObjs[li].text);
    sh.lines.push(li); li++;
  }
  if (acc !== cue) console.warn(`! shot ${sh.id}: cue/lines mismatch (${acc.length} vs ${cue.length})`);
  prevShot = sh;
  const spk = sh.speakerLabel ? SPEAKER_N[sh.speakerLabel.normalize("NFC")] || "narrator" : "narrator";
  if (sh.speakerLabel && spk === "narrator") console.warn("! unknown speaker label", sh.speakerLabel);
  sh.speaker = spk;
  for (const i of sh.lines) lineObjs[i].speaker = spk, lineObjs[i].shot = sh.id;
}
if (li !== lineObjs.length) console.warn(`! ${lineObjs.length - li} script lines left unassigned`);

// shot cut = midpoint of the pause before its first line (never cuts speech)
const total = Math.round(duration * FPS);
shots.forEach((sh, k) => {
  const first = lineObjs[sh.lines[0]];
  const prevEnd = k === 0 ? 0 : lineObjs[shots[k - 1].lines.at(-1)].end;
  sh.startFrame = k === 0 ? 0 : Math.round(((prevEnd + first.start) / 2) * FPS);
});
shots.forEach((sh, k) => { sh.endFrame = k === shots.length - 1 ? total : shots[k + 1].startFrame; });

// ---------- 5. per-frame voice envelope (lip-sync) ----------
const env = [];
for (let f = 0; f < total; f++) {
  const a = Math.floor((f / FPS) * 100), b = Math.min(nWin, Math.floor(((f + 1) / FPS) * 100));
  let m = 0; for (let k = a; k < b; k++) m = Math.max(m, rms[k]);
  const v = Math.min(1, Math.pow(Math.min(1, m / 0.16), 0.7));
  env.push(+v.toFixed(2));
}

fs.mkdirSync(OUT_DIR, { recursive: true });
const timeline = {
  fps: FPS, width: 1920, height: 1080, durationInFrames: total, durationSec: +duration.toFixed(3),
  lines: lineObjs.map((l) => ({ ...l, startFrame: Math.round(l.start * FPS), endFrame: Math.round(l.end * FPS) })),
  shots: shots.map(({ id, scene, speaker, camera, movement, startFrame, endFrame, lines: ls, audio }) => ({
    id, scene, speaker, camera, movement, startFrame, endFrame, lines: ls, text: audio.join(" "),
  })),
};
fs.writeFileSync(`${OUT_DIR}/timeline.json`, JSON.stringify(timeline));
fs.writeFileSync(`${OUT_DIR}/envelope.json`, JSON.stringify(env));
console.log(`shots ${shots.length}, lines ${L}, segments ${S}, frames ${total}, duration ${duration.toFixed(2)}s`);

if (process.argv.includes("--report")) {
  for (const l of timeline.lines) {
    const cps = (chars(l.text) / (l.end - l.start)).toFixed(1);
    console.log(String(l.i).padStart(3), l.start.toFixed(2).padStart(7), l.end.toFixed(2).padStart(7), `cps ${cps}`.padEnd(9), l.shot, l.speaker, l.text.slice(0, 28));
  }
}
