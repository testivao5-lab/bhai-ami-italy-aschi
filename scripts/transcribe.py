"""Transcribe the master audio with word-level timestamps (faster-whisper).

The result (data/whisper.json) is used ONLY to verify / correct the audio-first
timeline (scripts/build-timeline.mjs). No timestamp is guessed.
"""
import json
import sys

from faster_whisper import WhisperModel

SRC = "assets/source/audio.wav"
OUT = "data/whisper.json"

model = WhisperModel("medium", device="cpu", compute_type="int8", cpu_threads=4)
segments, info = model.transcribe(
    SRC,
    language="bn",
    beam_size=5,
    word_timestamps=True,
    vad_filter=False,
    condition_on_previous_text=False,
)

out = []
for s in segments:
    out.append(
        {
            "start": round(s.start, 3),
            "end": round(s.end, 3),
            "text": s.text.strip(),
            "words": [
                {"w": w.word, "s": round(w.start, 3), "e": round(w.end, 3)}
                for w in (s.words or [])
            ],
        }
    )
    print(f"[{s.start:7.2f} -> {s.end:7.2f}] {s.text.strip()}", file=sys.stderr)

with open(OUT, "w", encoding="utf-8") as f:
    json.dump(out, f, ensure_ascii=False, indent=1)
print("segments:", len(out))
