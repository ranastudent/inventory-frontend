// Turns the recorded frames and the narration into the finished guide video.
//
//   node scripts/video/build-guide.mjs
//
// Writes public/videos/stocksathi-guide.mp4 (+ .en.vtt, .bn.vtt, poster .jpg)
// and video-build/guide/StockSathi-Guide-captioned.mp4 with burned-in English
// captions, for sharing where the player has no caption tracks.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { chromium } from "playwright";
import { ROOT, loadTiming } from "./lib.mjs";
import { buildCues, toVtt, toAss } from "./captions.mjs";

const dir = path.join(ROOT, "video-build", "guide");
const clip = path.join(dir, "main");
const pub = path.join(ROOT, "public", "videos");
fs.mkdirSync(pub, { recursive: true });
const ff = (...args) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], { stdio: "inherit" });

const rec = JSON.parse(fs.readFileSync(path.join(clip, "frames.json"), "utf8"));
const marks = JSON.parse(fs.readFileSync(path.join(clip, "marks.json"), "utf8"));
const timing = loadTiming("guide");

// Optional cuts.json next to the recording: [[from, to], ...] in seconds of the
// recording, or [{ beat, from, to }] relative to a beat's start. Removes dead
// air (e.g. waiting for the network); narration is placed after the cut.
const cutsFile = path.join(clip, "cuts.json");
const cuts = (fs.existsSync(cutsFile) ? JSON.parse(fs.readFileSync(cutsFile, "utf8")) : [])
  .map((c) => (Array.isArray(c) ? c : [marks.find((m) => m.id === c.beat).t + c.from, marks.find((m) => m.id === c.beat).t + c.to]))
  .sort((a, b) => b[0] - a[0]);
let rel = rec.frames.map((f) => ({ file: f.file, t: Math.max(0, f.t - rec.t0) }));
let end = rec.end - rec.t0;
for (const [a, b] of cuts) {
  const before = rel.filter((f) => f.t < a);
  const shown = rel.filter((f) => f.t < b).pop();
  const after = rel.filter((f) => f.t >= b).map((f) => ({ ...f, t: f.t - (b - a) }));
  rel = [...before, ...(shown ? [{ ...shown, t: a }] : []), ...after];
  for (const m of marks) if (m.t >= b) m.t -= b - a;
  end -= b - a;
}
const t0 = 0;
const frames = rel;
const duration = end;

// 1. Frames (sent only when the page changes) -> constant 30 fps picture.
const list = [];
frames.forEach((f, i) => {
  const from = i === 0 ? t0 : f.t;
  const to = i + 1 < frames.length ? frames[i + 1].t : end;
  list.push(`file 'frames/${f.file}'`, `duration ${Math.max(0.001, to - from).toFixed(4)}`);
});
list.push(`file 'frames/${frames[frames.length - 1].file}'`);
fs.writeFileSync(path.join(clip, "frames.txt"), list.join("\n"));
const silent = path.join(dir, "picture.mp4");
ff("-f", "concat", "-safe", "0", "-i", path.join(clip, "frames.txt"), "-vf", "fps=30,scale=1920:1080:flags=lanczos,format=yuv420p", "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-t", duration.toFixed(3), silent);

// 2. Narration: each beat's audio starts where its beat started on screen.
const spoken = marks.filter((m) => m.duration > 0);
const inputs = spoken.flatMap((m) => ["-i", path.join(dir, "audio", `${m.id}.wav`)]);
const delays = spoken.map((m, i) => `[${i}]adelay=${Math.round(m.t * 1000)}:all=1[a${i}]`).join(";");
const mix = `${delays};${spoken.map((_, i) => `[a${i}]`).join("")}amix=inputs=${spoken.length}:normalize=0,apad,atrim=0:${duration.toFixed(3)},loudnorm=I=-16:TP=-1.5:LRA=11[out]`;
const voice = path.join(dir, "voice.m4a");
ff(...inputs, "-filter_complex", mix, "-map", "[out]", "-ar", "48000", "-c:a", "aac", "-b:a", "128k", voice);

// 3. Captions.
const cues = buildCues(marks, timing);
fs.writeFileSync(path.join(pub, "stocksathi-guide.en.vtt"), toVtt(cues, "en"));
fs.writeFileSync(path.join(pub, "stocksathi-guide.bn.vtt"), toVtt(cues, "bn"));
fs.writeFileSync(path.join(dir, "guide.en.ass"), toAss(cues, "en", { width: 1920, height: 1080, size: 44, marginV: 46, bold: false, font: "Inter SemiBold" }));

// 4. Web video: H.264 + AAC, moov atom first so it starts playing at once.
const web = path.join(pub, "stocksathi-guide.mp4");
ff("-i", silent, "-i", voice, "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "slow", "-crf", "24", "-maxrate", "2M", "-bufsize", "4M", "-pix_fmt", "yuv420p", "-profile:v", "high", "-c:a", "copy", "-movflags", "+faststart", "-shortest", web);

// 5. The same with English captions burned in.
const burned = path.join(dir, "StockSathi-Guide-captioned.mp4");
ff("-i", silent, "-i", voice, "-map", "0:v", "-map", "1:a", "-vf", `ass=${path.join(dir, "guide.en.ass")}:fontsdir=/usr/share/fonts/opentype/inter`, "-c:v", "libx264", "-preset", "slow", "-crf", "24", "-maxrate", "2M", "-bufsize", "4M", "-pix_fmt", "yuv420p", "-c:a", "copy", "-movflags", "+faststart", "-shortest", burned);

// 6. Poster: a frame of the dashboard with the title over it.
const dash = marks.find((m) => m.id === "dashboard");
const still = path.join(dir, "poster-frame.jpg");
ff("-ss", String(dash.t + 2.5), "-i", silent, "-frames:v", "1", "-q:v", "2", still);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const bg = "data:image/jpeg;base64," + fs.readFileSync(still).toString("base64");
const icon = "data:image/png;base64," + fs.readFileSync(path.join(ROOT, "public", "icons", "icon-192.png")).toString("base64");
await page.setContent(`<!doctype html><html><body style="margin:0">
<div style="position:relative;width:1280px;height:720px;background:url(${bg}) center/cover;font-family:Inter,sans-serif;overflow:hidden">
  <div style="position:absolute;inset:0;background:linear-gradient(100deg,rgba(4,60,46,.97) 0%,rgba(4,60,46,.93) 48%,rgba(4,60,46,.35) 78%,rgba(4,60,46,.2) 100%)"></div>
  <div style="position:absolute;left:72px;top:150px;color:#fff;max-width:640px">
    <img src="${icon}" style="width:88px;height:88px;border-radius:22px;box-shadow:0 10px 30px rgba(0,0,0,.3)">
    <div style="margin-top:26px;font-size:22px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:#a7f3d0">Video guide · ${Math.round(duration / 60)} minutes</div>
    <div style="margin-top:10px;font-size:64px;font-weight:800;line-height:1.05">How to use StockSathi</div>
    <div style="margin-top:18px;font-size:26px;color:#d1fae5">Stock, sales, purchases and dues, step by step. English voice, English and Bangla captions.</div>
  </div>
  <div style="position:absolute;right:170px;top:280px;width:150px;height:150px;border-radius:50%;background:rgba(255,255,255,.95);box-shadow:0 20px 50px rgba(0,0,0,.35);display:grid;place-items:center">
    <div style="margin-left:14px;width:0;height:0;border-top:34px solid transparent;border-bottom:34px solid transparent;border-left:56px solid #047857"></div>
  </div>
</div></body></html>`);
await page.waitForTimeout(300);
await page.screenshot({ path: path.join(pub, "stocksathi-guide-poster.jpg"), type: "jpeg", quality: 85 });
await browser.close();

// 7. Chapters for the landing page player.
const CHAPTERS = {
  intro: "What StockSathi is",
  register: "Create an account or open the demo",
  language: "Language and theme",
  category: "Add a category and a product",
  purchase: "Record a purchase",
  pos: "Sell at the POS",
  invoice: "Print or share the invoice",
  credit: "Credit sale and taking payment",
  dashboard: "Dashboard and reports",
  lowstock: "Low stock and AI",
  warehouses: "Warehouses and expiry",
  help: "Help and the mobile app"
};
const chapters = marks.filter((m) => CHAPTERS[m.id]).map((m) => ({ start: m.id === "intro" ? 0 : Math.max(0, Math.round((m.t - 0.3) * 10) / 10), title: CHAPTERS[m.id] }));
fs.writeFileSync(
  path.join(ROOT, "src", "components", "landing", "guide-chapters.ts"),
  `// Written by scripts/video/build-guide.mjs from the recording: the start of\n// each part of public/videos/stocksathi-guide.mp4, in seconds.\nexport const GUIDE_CHAPTERS: { start: number; title: string }[] = ${JSON.stringify(chapters, null, 2).replace(/"(start|title)"/g, "$1")};\nexport const GUIDE_MINUTES = ${Math.round(duration / 60)};\n`
);

for (const f of [web, burned]) console.log(path.relative(ROOT, f), (fs.statSync(f).size / 1e6).toFixed(1), "MB");
console.log("duration", duration.toFixed(1), "s;", cues.length, "cues");
