// Builds StockSathi-LinkedIn.mp4 (1080x1350, 30 fps, H.264/AAC) with bold
// burned-in captions, and a cover image, from the promo recording.
//
//   node scripts/video/build-promo.mjs
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { ROOT, loadTiming } from "./lib.mjs";
import { buildCues, chunkCues, toAss } from "./captions.mjs";

const dir = path.join(ROOT, "video-build", "promo");
const clip = path.join(dir, "main");
const ff = (...args) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], { stdio: "inherit" });

const { t0, end, frames } = JSON.parse(fs.readFileSync(path.join(clip, "frames.json"), "utf8"));
const marks = JSON.parse(fs.readFileSync(path.join(clip, "marks.json"), "utf8"));
const timing = loadTiming("promo");
const duration = end - t0;

const list = [];
frames.forEach((f, i) => {
  const from = i === 0 ? t0 : f.t;
  const to = i + 1 < frames.length ? frames[i + 1].t : end;
  list.push(`file 'frames/${f.file}'`, `duration ${Math.max(0.001, to - from).toFixed(4)}`);
});
list.push(`file 'frames/${frames[frames.length - 1].file}'`);
fs.writeFileSync(path.join(clip, "frames.txt"), list.join("\n"));

const spoken = marks.filter((m) => m.duration > 0);
const inputs = spoken.flatMap((m) => ["-i", path.join(dir, "audio", `${m.id}.wav`)]);
const delays = spoken.map((m, i) => `[${i + 1}]adelay=${Math.round(m.t * 1000)}:all=1[a${i}]`).join(";");
const audio = `${delays};${spoken.map((_, i) => `[a${i}]`).join("")}amix=inputs=${spoken.length}:normalize=0,apad,atrim=0:${duration.toFixed(3)},loudnorm=I=-14:TP=-1.5:LRA=9[aout]`;

// Bold social captions: a few words at a time, upper third of the lower half.
const cues = chunkCues(buildCues(marks, timing), 4);
const ass = path.join(dir, "promo.ass");
fs.writeFileSync(ass, toAss(cues, "en", { width: 1080, height: 1350, font: "Inter ExtraBold", size: 66, marginV: 250, box: true, back: "&H18101826", upper: false }));

const out = path.join(dir, "StockSathi-LinkedIn.mp4");
ff(
  "-f", "concat", "-safe", "0", "-i", path.join(clip, "frames.txt"),
  ...inputs,
  "-filter_complex", `[0:v]fps=30,scale=1080:1350:flags=lanczos,ass=${ass}:fontsdir=/usr/share/fonts/opentype/inter,format=yuv420p[vout];${audio}`,
  "-map", "[vout]", "-map", "[aout]",
  "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-profile:v", "high", "-r", "30",
  "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-movflags", "+faststart", "-t", duration.toFixed(3), out
);

// Cover: the closing card, after the voice (and its captions) end.
const last = marks[marks.length - 1];
ff("-ss", String(last.t + last.duration + 1.2), "-i", path.join(dir, "StockSathi-LinkedIn.mp4"), "-frames:v", "1", "-q:v", "2", path.join(dir, "StockSathi-LinkedIn-cover.jpg"));
console.log(path.relative(ROOT, out), (fs.statSync(out).size / 1e6).toFixed(1), "MB,", duration.toFixed(1), "s");
