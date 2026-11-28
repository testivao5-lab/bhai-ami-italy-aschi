// Shot plans: which location, who is in frame, which pose, which camera.
// Dialogue shots follow rules (speaker -> location); narration shots follow the
// storyboard's visual notes (table below).
import { CharId, Pose } from "./art/Character";
import { EnvId, SlotName } from "./art/envs";
import { InsertSpec } from "./art/inserts";
import { TL } from "./perf";

export type CamKey = "wide" | "med" | "mcu" | "cu" | "xcu";
export const ZOOM: Record<CamKey, number> = { wide: 1, med: 1.45, mcu: 1.9, cu: 2.5, xcu: 3.4 };

export type CastMember = { id: CharId; slot: SlotName; pose: Pose; outfit?: "work" | "home"; prop?: "plate" | "none"; reachTo?: CharId };
export type WorldSpec = {
  env: EnvId; night?: boolean; cast: CastMember[]; focus: CharId | "env"; cam: [CamKey, CamKey];
  path?: number[][]; pip?: Omit<WorldSpec, "pip" | "cam" | "path">; overlay?: "viewfinder";
};
export type ShotPlan =
  | { kind: "world"; world: WorldSpec }
  | { kind: "split"; left: WorldSpec; right: WorldSpec; speakerSide: "left" | "right" | null }
  | { kind: "insert"; insert: InsertSpec; tone: string };

const mk = (id: CharId) => (slot: SlotName, pose: Pose = "idle", o: Partial<CastMember> = {}): CastMember => ({ id, slot, pose, ...o });
const an = mk("anwar"), rf = mk("rafi"), mo = mk("mother"), na = mk("naim"), so = mk("sohel"), mg = mk("manager");
const W = (w: Partial<WorldSpec> & Pick<WorldSpec, "env" | "cast">): ShotPlan => ({
  kind: "world",
  world: { focus: w.cast[0]?.id ?? "env", cam: ["med", "mcu"], ...w } as WorldSpec,
});
const work = { outfit: "work" as const };

const RAFI_PIP = { env: "rafiRoom" as EnvId, night: true, cast: [rf("C", "phoneEar")], focus: "rafi" as CharId };
const ANWAR_PIP_K = { env: "kitchen" as EnvId, cast: [an("C", "phoneEar", work)], focus: "anwar" as CharId };
const ANWAR_PIP_N = { env: "apartment" as EnvId, night: true, cast: [an("C", "phoneEar")], focus: "anwar" as CharId };
const MOTHER_PIP = { env: "motherRoom" as EnvId, cast: [mo("C", "phoneEar")], focus: "mother" as CharId };

const dialogue = (sc: number, sp: CharId, id: string): ShotPlan => {
  switch (sc) {
    case 1:
      if (sp === "anwar") return W({ env: "kitchen", cast: [an("C", "phoneEar", work)], focus: "anwar", cam: ["mcu", "cu"], pip: RAFI_PIP });
      if (sp === "rafi") return W({ env: "rafiRoom", night: true, cast: [rf("C", "phoneEar")], focus: "rafi", cam: ["mcu", "cu"], pip: ANWAR_PIP_K });
      return W({ env: "kitchen", cast: [an("L", "phoneEar", work), mg("R", "gesture")], focus: "manager", cam: ["med", "mcu"] });
    case 2:
      return W({ env: "apartment", cast: [an("L", "idle"), na("R", "idle")], focus: sp, cam: ["med", "mcu"] });
    case 3:
      return W({ env: "teaStall", cast: [rf("L", "cup"), so("R", "cup")], focus: sp, cam: ["med", "mcu"] });
    case 4:
      return sp === "mother"
        ? W({ env: "motherRoom", cast: [mo("C", "phoneEar")], focus: "mother", cam: ["mcu", "cu"], pip: ANWAR_PIP_N })
        : W({ env: "apartment", night: true, cast: [an("C", "phoneEar")], focus: "anwar", cam: ["mcu", "cu"], pip: MOTHER_PIP });
    case 5:
      return {
        kind: "split", speakerSide: sp === "anwar" ? "left" : "right",
        left: { env: "apartment", night: true, cast: [an("C", "phoneChest")], focus: "anwar", cam: ["mcu", "mcu"] },
        right: { env: "rafiRoom", cast: [rf("C", "phoneChest")], focus: "rafi", cam: ["mcu", "mcu"] },
      };
    case 6:
      return W({ env: "rafiRoom", cast: [rf("L", "handsLap"), mo("R", "handsLap")], focus: sp, cam: ["med", "mcu"] });
    case 8:
      return sp === "rafi"
        ? W({ env: "rafiRoom", night: true, cast: [rf("C", "phoneEar")], focus: "rafi", cam: ["mcu", "cu"], pip: ANWAR_PIP_N })
        : W({ env: "apartment", night: true, cast: [an("C", "phoneEar")], focus: "anwar", cam: ["mcu", "cu"], pip: RAFI_PIP });
    default:
      return W({ env: "apartment", cast: [an("C", "idle")], focus: "anwar" });
  }
  void id;
};

// ---------- narration shots (storyboard visual notes) ----------
const N: Record<string, ShotPlan> = {
  "01.01": W({ env: "street", cast: [], focus: "env", cam: ["wide", "med"], path: [[960, 540, 1], [1010, 560, 1.35]] }),
  "01.02": W({ env: "kitchen", cast: [an("C", "wash", { ...work, prop: "plate" })], cam: ["wide", "med"] }),
  "01.03": W({ env: "kitchen", cast: [an("C", "phoneChest", work)], cam: ["med", "cu"] }),
  "01.04": { kind: "insert", insert: { type: "call", name: "RAFI" }, tone: "#3b2a1c" },
  "01.08": W({ env: "kitchen", cast: [an("C", "phoneEar", work)], cam: ["cu", "mcu"] }),
  "01.11": W({ env: "kitchen", cast: [an("L", "phoneEar", work), mg("R", "idle")], focus: "anwar", cam: ["mcu", "cu"] }),
  "01.13": W({ env: "kitchen", cast: [an("C", "phoneEar", work)], cam: ["med", "cu"] }),
  "01.16": W({ env: "kitchen", cast: [an("C", "phoneEar", work)], cam: ["cu", "xcu"] }),
  "01.18": W({ env: "kitchen", cast: [an("C", "phoneEar", work)], cam: ["mcu", "xcu"] }),
  "02.01": W({ env: "apartment", cast: [], focus: "env", cam: ["wide", "med"], path: [[1500, 420, 1.1], [1180, 520, 1.25]] }),
  "02.02": W({ env: "apartment", cast: [an("L", "handsLap")], cam: ["wide", "med"] }),
  "02.03": W({ env: "apartment", cast: [an("L", "idle")], focus: "env", cam: ["wide", "wide"], path: [[300, 540, 1.35], [900, 600, 1.2], [1500, 440, 1.4]] }),
  "02.04": W({ env: "apartment", cast: [an("L", "phoneChest")], cam: ["med", "mcu"] }),
  "02.05": { kind: "insert", insert: { type: "fb", caption: "নিজের জায়গায় নিজের মতো করে কাজ করার আনন্দই আলাদা।" }, tone: "#2a3550" },
  "02.06": { kind: "insert", insert: { type: "fb", caption: "নিজের জায়গায় নিজের মতো করে কাজ করার আনন্দই আলাদা।", zoomTo: "caption" }, tone: "#2a3550" },
  "02.07": W({ env: "apartment", cast: [an("L", "phoneChest")], cam: ["mcu", "cu"] }),
  "02.08": W({ env: "street", cast: [], focus: "env", cam: ["med", "wide"], path: [[1030, 560, 1.5], [1030, 540, 1.0]] }),
  "02.09": W({ env: "kitchen", cast: [an("C", "wash", { ...work, prop: "plate" })], cam: ["mcu", "wide"] }),
  "02.19": W({ env: "apartment", cast: [an("L", "idle"), na("R", "idle")], focus: "anwar", cam: ["mcu", "cu"] }),
  "03.01": W({ env: "rafiRoom", cast: [rf("C", "gesture")], cam: ["wide", "med"] }),
  "03.02": W({ env: "teaStall", cast: [rf("L", "cup"), so("R", "cup")], focus: "env", cam: ["wide", "med"] }),
  "03.06": W({ env: "teaStall", cast: [rf("L", "cup"), so("R", "cup")], focus: "rafi", cam: ["mcu", "cu"] }),
  "03.07": W({ env: "teaStall", cast: [rf("L", "phoneChest"), so("R", "cup")], focus: "rafi", cam: ["med", "cu"] }),
  "03.08": { kind: "insert", insert: { type: "message", from: "এজেন্ট", text: "" }, tone: "#243a30" },
  "03.09": W({ env: "teaStall", cast: [rf("L", "phoneChest"), so("R", "cup")], focus: "rafi", cam: ["cu", "xcu"] }),
  "03.10": { kind: "insert", insert: { type: "ledger" }, tone: "#3b2a1c" },
  "03.15": W({ env: "teaStall", cast: [rf("L", "cup"), so("R", "cup")], focus: "rafi", cam: ["mcu", "wide"] }),
  "04.01": W({ env: "apartment", night: true, cast: [an("C", "phoneChest")], cam: ["wide", "med"] }),
  "04.05": W({ env: "apartment", night: true, cast: [an("C", "phoneEar")], cam: ["cu", "xcu"] }),
  "04.11": W({ env: "motherRoom", cast: [mo("C", "phoneEar")], cam: ["cu", "xcu"] }),
  "04.15": W({ env: "apartment", night: true, cast: [an("C", "phoneEar")], cam: ["cu", "xcu"] }),
  "05.01": W({ env: "apartment", night: true, cast: [an("C", "phoneChest")], cam: ["wide", "med"] }),
  "05.06": W({ env: "rafiRoom", cast: [rf("C", "phoneChest")], cam: ["mcu", "xcu"] }),
  "05.14": W({ env: "apartment", night: true, cast: [an("C", "phoneChest")], cam: ["cu", "xcu"] }),
  "05.17": { kind: "split", speakerSide: null, left: { env: "apartment", night: true, cast: [an("C", "phoneChest")], focus: "anwar", cam: ["mcu", "mcu"] }, right: { env: "rafiRoom", cast: [rf("C", "phoneChest")], focus: "rafi", cam: ["mcu", "mcu"] } },
  "06.01": W({ env: "rafiRoom", cast: [rf("C", "handsLap")], cam: ["wide", "med"] }),
  "06.02": W({ env: "rafiRoom", cast: [rf("C", "handsLap")], cam: ["med", "cu"] }),
  "06.03": W({ env: "rafiRoom", cast: [rf("L", "handsLap"), mo("R", "handsLap")], focus: "mother", cam: ["med", "mcu"] }),
  "06.08": W({ env: "rafiRoom", cast: [rf("L", "gesture"), mo("R", "handsLap")], focus: "rafi", cam: ["med", "mcu"] }),
  "06.11": W({ env: "rafiRoom", cast: [rf("L", "handsLap"), mo("C", "reach", { reachTo: "rafi" })], focus: "rafi", cam: ["mcu", "cu"] }),
  "07.01": W({ env: "kitchen", cast: [an("C", "wash", { ...work, prop: "plate" })], cam: ["wide", "med"] }),
  "07.02": W({ env: "kitchen", cast: [an("C", "wash", { ...work, prop: "plate" })], cam: ["med", "mcu"] }),
  "07.03": W({ env: "kitchen", cast: [an("C", "phoneChest", work)], cam: ["med", "cu"] }),
  "07.05": W({ env: "kitchen", cast: [an("C", "phoneChest", work)], cam: ["cu", "mcu"] }),
  "07.06": W({ env: "kitchen", cast: [an("C", "wash", { ...work, prop: "plate" })], cam: ["med", "med"], overlay: "viewfinder" }),
  "07.07": W({ env: "kitchen", cast: [an("C", "idle", work)], cam: ["wide", "med"] }),
  "07.08": W({ env: "kitchen", cast: [an("C", "wash", { ...work, prop: "plate" })], cam: ["mcu", "xcu"], path: [[960, 760, 1.8], [960, 840, 2.8]] }),
  "07.09": { kind: "insert", insert: { type: "message", from: "রাফি", text: "", me: true, thumb: "work" }, tone: "#243a30" },
  "07.12": W({ env: "kitchen", cast: [an("C", "chestHold", work)], cam: ["mcu", "xcu"] }),
  "08.01": W({ env: "apartment", night: true, cast: [an("C", "idle")], cam: ["wide", "med"] }),
  "08.02": W({ env: "street", cast: [], focus: "env", cam: ["wide", "wide"], path: [[900, 520, 1.5], [1120, 540, 1.05]] }),
  "08.03": W({ env: "apartment", night: true, cast: [an("C", "phoneChest")], cam: ["med", "cu"] }),
  "08.04": { kind: "insert", insert: { type: "oldphoto" }, tone: "#2c2418" },
  "08.06": W({ env: "apartment", night: true, cast: [an("C", "phoneChest")], cam: ["mcu", "cu"] }),
  "08.07": W({ env: "apartment", night: true, cast: [an("C", "idle")], cam: ["med", "mcu"] }),
  "08.08": W({ env: "apartment", night: true, cast: [an("C", "idle")], focus: "env", cam: ["wide", "wide"], path: [[960, 600, 1.2], [1500, 420, 1.6]] }),
  "08.09": W({ env: "apartment", night: true, cast: [an("C", "idle")], cam: ["mcu", "cu"] }),
  "08.10": W({ env: "apartment", night: true, cast: [an("C", "idle")], cam: ["cu", "xcu"] }),
  "08.15": W({ env: "apartment", night: true, cast: [an("C", "phoneChest")], cam: ["cu", "med"] }),
  "08.16": W({ env: "apartment", night: true, cast: [an("C", "cup")], cam: ["med", "mcu"] }),
  "08.17": W({ env: "apartment", night: true, cast: [an("C", "cup")], cam: ["mcu", "cu"] }),
  "08.18": W({ env: "apartment", night: true, cast: [an("C", "cup")], cam: ["cu", "wide"] }),
  "08.19": W({ env: "apartment", night: true, cast: [an("C", "idle")], cam: ["wide", "wide"] }),
};

const MSG_FROM: Record<string, { from: string; me?: boolean; thumb?: "kids" | "work" }> = {
  "msg:unknown": { from: "এজেন্ট" }, "msg:rafi": { from: "রাফি" }, "msg:anwar": { from: "রাফি", me: true, thumb: "work" }, "msg:mother": { from: "মা", thumb: "kids" },
};

export const planFor = (shotId: string): ShotPlan => {
  const shot = TL.shots.find((s) => s.id === shotId)!;
  if (shot.speaker.startsWith("msg:")) {
    const m = MSG_FROM[shot.speaker];
    const text = shot.lines.map((i) => TL.lines[i].text).join(" ");
    return { kind: "insert", insert: { type: "message", from: m.from, text, me: m.me, thumb: m.thumb }, tone: "#243a30" };
  }
  if (shot.speaker !== "narrator") return dialogue(shot.scene, shot.speaker as CharId, shotId);
  const p = N[shotId];
  if (!p) {
    console.warn("no narration plan for", shotId);
    return W({ env: "apartment", cast: [an("C", "idle")] });
  }
  return p;
};
