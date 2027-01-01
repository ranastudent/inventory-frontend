"""Makes the voice-over of both videos with Kokoro, an open TTS model (Apache 2.0).

    pip install kokoro-onnx soundfile
    # model files: https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
    KOKORO_DIR=/path/to/models python3 scripts/video/tts.py

Writes one WAV per beat and timing.json (every sentence's start and end inside
its beat) to video-build/<video>/audio/. The recorder and the captions read it.
"""
import json, os, re, subprocess, sys
import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
VOICE = os.environ.get("VOICE", "am_michael")  # natural US English male voice
SPEED = float(os.environ.get("SPEED", "1.0"))
GAP = 0.28  # silence between sentences of one beat, seconds
PAD = 0.15  # silence at the start and end of each beat

def spoken(text):
    # Spelling hints for the voice only; captions keep the real words.
    text = text.replace("StockSathi", "Stock Saathi")
    return re.sub(r"\s+", " ", text).strip()

def main():
    d = os.environ.get("KOKORO_DIR", ".")
    tts = Kokoro(os.path.join(d, "kokoro-v1.0.onnx"), os.path.join(d, "voices-v1.0.bin"))
    narration = json.loads(subprocess.check_output(
        ["node", "-e", "import('./scripts/video/narration.mjs').then(m=>console.log(JSON.stringify({guide:m.guide,promo:m.promo})))"],
        cwd=ROOT))
    only = sys.argv[1:]
    for video, beats in narration.items():
        if only and video not in only:
            continue
        out = os.path.join(ROOT, "video-build", video, "audio")
        os.makedirs(out, exist_ok=True)
        timing = {}
        for beat in beats:
            assert len(beat["en"]) == len(beat["bn"]), beat["id"]
            say = beat.get("say") or beat["en"]
            sr = 24000
            parts, sentences, t = [np.zeros(int(PAD * sr), dtype=np.float32)], [], PAD
            for i, line in enumerate(say):
                samples, sr = tts.create(spoken(line), voice=VOICE, speed=SPEED, lang="en-us")
                samples = np.trim_zeros(samples.astype(np.float32), "fb")
                dur = len(samples) / sr
                sentences.append({"start": round(t, 3), "end": round(t + dur, 3), "en": beat["en"][i], "bn": beat["bn"][i]})
                parts += [samples, np.zeros(int((GAP if i < len(say) - 1 else PAD) * sr), dtype=np.float32)]
                t += dur + (GAP if i < len(say) - 1 else PAD)
            audio = np.concatenate(parts)
            sf.write(os.path.join(out, beat["id"] + ".wav"), audio, sr)
            timing[beat["id"]] = {"duration": round(len(audio) / sr, 3), "sentences": sentences}
            print(f"{video}/{beat['id']}: {timing[beat['id']]['duration']:.1f}s")
        with open(os.path.join(out, "timing.json"), "w") as f:
            json.dump(timing, f, indent=1, ensure_ascii=False)
        print(video, "total", round(sum(b["duration"] for b in timing.values()), 1), "s")

main()
