// usage: node scripts/still-frames.mjs "01.02,01.05" 0.5   -> prints "<shot-id> <frame>" lines
import fs from "fs";
const tl = JSON.parse(fs.readFileSync("src/remotion/data/timeline.json", "utf8"));
const ids = (process.argv[2] || "").split(",").map((s) => s.trim()).filter(Boolean);
const off = parseFloat(process.argv[3] || "0.5");
for (const id of ids) {
  const s = tl.shots.find((x) => x.id === id);
  if (!s) { console.error("unknown shot", id); continue; }
  console.log(id, Math.round(s.startFrame + (s.endFrame - s.startFrame) * off));
}
