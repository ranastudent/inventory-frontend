# Videos: the home-page guide and the LinkedIn promo

Both videos are recordings of the **live site** (https://stocksathi-web.onrender.com),
made with free and open tools only:

| Part | Tool | Licence |
| --- | --- | --- |
| Screen recording | Playwright + the Chrome DevTools screencast (sharp JPEG frames) | Apache 2.0 |
| Voice | [Kokoro](https://github.com/thewh1teagle/kokoro-onnx) 82M, voice `am_michael` (US English, male), offline | Apache 2.0 |
| Cutting, captions, encoding | ffmpeg (libx264, AAC, libass) | LGPL/GPL |

Kokoro was chosen over Piper because the good Piper male voices (`en_US-ryan-*`) are
trained on a non-commercial dataset; Kokoro's weights are Apache 2.0. No music is used.

## What comes out

| File | Where | What |
| --- | --- | --- |
| `stocksathi-guide.mp4` | `public/videos/` | ~4 min guide, 1920×1080, H.264/AAC, faststart. Shown on `/` |
| `stocksathi-guide.en.vtt`, `.bn.vtt` | `public/videos/` | English (default) and Bangla caption tracks |
| `stocksathi-guide-poster.jpg` | `public/videos/` | Poster and social preview image |
| `StockSathi-Guide-captioned.mp4` | Release `video-v1` | The guide with English captions burned in, for sharing |
| `StockSathi-LinkedIn.mp4`, `-cover.jpg` | Release `video-v1` | ~50 s promo, 1080×1350 (4:5), 30 fps, bold burned-in captions |
| `src/components/landing/guide-chapters.ts` | repo | Chapter times for the player, written by the build |

## How it works

- `scripts/video/narration.mjs` holds every spoken sentence and its Bangla translation,
  grouped in *beats* (one step on screen each).
- `scripts/video/tts.py` speaks each sentence and writes `video-build/<video>/audio/*.wav`
  plus `timing.json` (where each sentence starts and ends).
- `scripts/video/record-guide.mjs` / `record-promo.mjs` drive a real browser through the
  app. Each beat waits until its narration is over, so picture and voice stay together.
  A fake cursor with a halo, a click ripple and a spotlight are injected into the page
  (`lib.mjs`). The UI is rendered at 125% for readability.
- `scripts/video/build-guide.mjs` / `build-promo.mjs` turn the frames into 30 fps video,
  place each beat's audio at its start time, write the captions (VTT for the web player,
  ASS for burned-in captions) and encode the MP4s.

### Data shown

- Most of the guide runs in a **fresh demo shop** (`POST /api/demo`): invented shop,
  customers and sales, deleted after 24 hours. The backend allows only a few demos per
  network per hour.
- The demo has AI switched off, so the AI scenes use a **private test account** with
  invented data, filled by `scripts/video/seed-account.mjs`. Its email and password are
  passed in environment variables and never typed on screen. The free plan gives 10 AI
  requests a day; one full recording of both videos uses about 4.
- Never point these scripts at a real shop.

## Regenerate

Everything below runs in a cloud session or on Linux/macOS with Node 20+, Python 3.10+
and ffmpeg.

```bash
npm ci
python3 -m venv .venv && .venv/bin/pip install kokoro-onnx soundfile
mkdir -p .kokoro && cd .kokoro && curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin && cd ..
```

```bash
KOKORO_DIR=.kokoro .venv/bin/python scripts/video/tts.py
```

```bash
export VIDEO_EMAIL=your-test-account@example.com VIDEO_PASSWORD='a-password'
node scripts/video/seed-account.mjs
```

```bash
node scripts/video/record-guide.mjs && node scripts/video/build-guide.mjs
```

```bash
node scripts/video/record-promo.mjs && node scripts/video/build-promo.mjs
```

Useful while changing a scene:

- `--dry` takes a screenshot after each beat instead of recording (and does not spend
  AI requests), into `video-build/guide/main/`.
- `--from=<beat>` (guide only) skips the beats before it and reuses the last demo shop.

After a new guide recording, commit `public/videos/*` and `guide-chapters.ts`, and
upload the two release files:

```bash
gh release upload video-v1 video-build/guide/StockSathi-Guide-captioned.mp4 video-build/promo/StockSathi-LinkedIn.mp4 video-build/promo/StockSathi-LinkedIn-cover.jpg --clobber
```

`video-build/` (frames, audio, intermediate files) is git-ignored.

## Changing the words

Edit `narration.mjs` (keep `en` and `bn` the same length), run `tts.py` again, then record
and build. If the voice says a word oddly, add a `say` line with a spelling hint; captions
keep the real words. `StockSathi` is spoken as "Stock Saathi" everywhere.
