// Deterministic helpers. Everything is a pure function of the frame number.
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/** smooth pseudo-random in [-1,1] built from incommensurate sines (deterministic) */
export const wob = (t: number, seed = 0) =>
  (Math.sin(t * 1.0 + seed * 12.9898) * 0.5 +
    Math.sin(t * 2.3 + seed * 78.233) * 0.3 +
    Math.sin(t * 4.1 + seed * 37.719) * 0.2);

export const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** blink amount 0 (open) .. 1 (closed); one blink every ~2-5 s */
export const blinkAmt = (frame: number, seed: number) => {
  const t = frame + seed * 53;
  const cyc = Math.floor(t / 100);
  const start = 14 + hash(cyc + seed * 7) * 70;
  const d = t - cyc * 100 - start;
  if (d < 0 || d > 6) return 0;
  return d < 3 ? d / 3 : (6 - d) / 3;
};

export const mix = (c1: string, c2: string, t: number) => {
  const p = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const a = p(c1), b = p(c2);
  const r = a.map((v, i) => Math.round(lerp(v, b[i], t)));
  return `#${r.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
};
