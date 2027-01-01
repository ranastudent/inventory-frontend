// Caption cues from the narration timing: WebVTT for the web player and ASS
// (styled, for burning into the picture with ffmpeg/libass).

const clock = (t, sep = ".") => {
  const ms = Math.max(0, Math.round(t * 1000));
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}${sep}${String(ms % 1000).padStart(3, "0")}`;
};

/** Splits text into `n` parts at commas near even lengths, or else at spaces. */
function splitText(text, n) {
  if (n <= 1) return [text];
  const parts = [];
  let rest = text;
  for (let k = n; k > 1; k--) {
    const target = rest.length / k;
    const cuts = [...rest.matchAll(/[,;:]\s/g)].map((m) => m.index + 1);
    const spaces = [...rest.matchAll(/\s/g)].map((m) => m.index);
    const near = (list) => list.reduce((best, i) => (Math.abs(i - target) < Math.abs(best - target) ? i : best), -1);
    let cut = near(cuts);
    if (cut < 0 || Math.abs(cut - target) > rest.length * 0.25) cut = near(spaces);
    if (cut <= 0) break;
    parts.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  parts.push(rest);
  return parts;
}

/**
 * One cue per sentence; sentences longer than `max` characters become two or
 * more cues, timed by their share of the characters.
 * marks: [{ id, t }] beat starts in the video; timing: from tts.py.
 */
export function buildCues(marks, timing, { max = 88, offset = 0 } = {}) {
  const cues = [];
  for (const mark of marks) {
    const info = timing[mark.id];
    if (!info || !mark.duration) continue;
    for (const s of info.sentences) {
      const n = Math.ceil(s.en.length / max);
      const en = splitText(s.en, n);
      const bn = splitText(s.bn, en.length);
      while (bn.length < en.length) bn.push("");
      const total = en.reduce((a, p) => a + p.length, 0);
      let t = offset + mark.t + s.start;
      const span = s.end - s.start;
      en.forEach((part, i) => {
        const d = (span * part.length) / total;
        cues.push({ start: t, end: t + d, en: part, bn: bn[i] || bn[bn.length - 1] });
        t += d;
      });
    }
  }
  return cues;
}

export function toVtt(cues, lang) {
  return "WEBVTT\n\n" + cues.map((c, i) => `${i + 1}\n${clock(c.start)} --> ${clock(c.end)}\n${c[lang]}\n`).join("\n");
}

/** Short, punchy chunks of a few words for social video. */
export function chunkCues(cues, words = 4) {
  const out = [];
  for (const c of cues) {
    const w = c.en.split(/\s+/);
    const groups = [];
    for (let i = 0; i < w.length; i += words) groups.push(w.slice(i, i + words));
    if (groups.length > 1 && groups[groups.length - 1].length === 1) groups[groups.length - 2].push(...groups.pop());
    const total = groups.reduce((a, g) => a + g.join(" ").length, 0);
    let t = c.start;
    for (const g of groups) {
      const text = g.join(" ");
      const d = ((c.end - c.start) * text.length) / total;
      out.push({ start: t, end: t + d, en: text });
      t += d;
    }
  }
  return out;
}

const assTime = (t) => {
  const cs = Math.max(0, Math.round(t * 100));
  const p = (n) => String(n).padStart(2, "0");
  return `${Math.floor(cs / 360000)}:${p(Math.floor((cs % 360000) / 6000))}:${p(Math.floor((cs % 6000) / 100))}.${p(cs % 100)}`;
};

/**
 * ASS subtitles. style: { width, height, font, size, marginV, box } .
 * `box` draws an opaque rounded-ish background (BorderStyle 3).
 */
export function toAss(cues, lang, { width, height, font = "Inter", size = 46, marginV = 60, bold = true, box = true, upper = false, primary = "&H00FFFFFF", back = "&HA0101826" }) {
  const head = `[Script Info]
ScriptType: v4.00+
PlayResX: ${width}
PlayResY: ${height}
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,${font},${size},${primary},&H000000FF,${box ? back : "&H00101826"},${back},${bold ? -1 : 0},0,0,0,100,100,0,0,${box ? 3 : 1},${box ? 14 : 5},0,2,${Math.round(width * 0.08)},${Math.round(width * 0.08)},${marginV},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;
  const esc = (s) => s.replace(/\{/g, "(").replace(/\}/g, ")").replace(/\n/g, "\\N");
  return head + cues.map((c) => `Dialogue: 0,${assTime(c.start)},${assTime(c.end)},Default,,0,0,0,,${esc(upper ? c[lang].toUpperCase() : c[lang])}`).join("\n") + "\n";
}
