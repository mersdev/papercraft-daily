"""Render Papercraft narration using only approved MOSS-TTS-Nano voices.

Use one voice per language. Render each scene as a coherent spoken passage, then
align the original caption cues to actual speech with local Whisper word times.
Do not publish a result until the transcript/voice and all timings are reviewed.
"""
import argparse
from difflib import SequenceMatcher
from itertools import groupby
import json
import os
import re
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
import unicodedata
import wave

VOICES = ("HsiaoChen", "JunHao")
DURATION_PROFILES = {'short': (25, 35), 'control': (45, 60)}
MIN_SECONDS, MAX_SECONDS = DURATION_PROFILES['control']

def validate_duration(seconds, profile, stage):
    minimum, maximum = DURATION_PROFILES[profile]
    if not minimum <= seconds <= maximum:
        raise ValueError(f'{stage}: {seconds:.2f}s outside {minimum}–{maximum}s ({profile}). Edit useful narration including natural pauses; do not accelerate or pad.')
ZH_SENTENCE_PAUSE = 1.0


def letters(text):
    return "".join(c for c in unicodedata.normalize("NFKC", text).casefold() if c.isalnum())


def duration(path):
    return float(subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)
    ]))


def checked_path(value, label):
    if not value or not Path(value).expanduser().exists():
        raise SystemExit(f"Configure {label} with a valid local path before rendering.")
    return Path(value).expanduser().resolve()


def synthesize(text, voice, path, seed):
    repo = checked_path(os.environ.get("MOSS_TTS_NANO_DIR"), "MOSS_TTS_NANO_DIR")
    engine = checked_path(repo / "infer_onnx.py", "MOSS-TTS-Nano official infer_onnx.py")
    cmd = [os.environ.get("MOSS_TTS_NANO_PYTHON", sys.executable), str(engine),
           "--text", text, "--output-audio-path", str(path.resolve()), "--cpu-threads", "4",
           "--disable-wetext-processing", "--voice-clone-max-text-tokens", "27",
           "--max-new-frames", "260", "--sample-mode", "fixed", "--seed", str(seed)]
    if voice == "HsiaoChen":
        ref = checked_path(os.environ.get("MOSS_HSIAOCHEN_REFERENCE"), "MOSS_HSIAOCHEN_REFERENCE (48 kHz stereo WAV)")
        cmd += ["--prompt-audio-path", str(ref)]
    elif voice == "JunHao":
        cmd += ["--voice", "Junhao"]  # Exact upstream preset ID is case-sensitive.
    else:
        raise ValueError("Unapproved voice")
    env = os.environ.copy()
    if os.environ.get("MOSS_TTS_NANO_PYTHONPATH"):
        env["PYTHONPATH"] = os.environ["MOSS_TTS_NANO_PYTHONPATH"]
    subprocess.run(cmd, cwd=repo, env=env, check=True)


def align(cues, wav, lang, asr):
    import numpy as np
    pcm = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(wav),
                                   "-ar", "16000", "-ac", "1", "-f", "f32le", "-"])
    segments, _ = asr.transcribe(np.frombuffer(pcm, dtype=np.float32), language=lang,
                                 word_timestamps=True, beam_size=5, condition_on_previous_text=False)
    observed, timings = [], []
    for seg in segments:
        for word in seg.words or []:
            norm = letters(word.word)
            observed.extend(norm)
            timings.extend(word.start + (word.end-word.start)*i/max(len(norm),1) for i in range(len(norm)))
    expected = [letters(c[1]) for c in cues]
    if any(not s for s in expected):
        raise ValueError("Each cue must have spoken text")
    target = "".join(expected)
    if not observed:
        raise ValueError("No speech detected")
    matches = SequenceMatcher(None, target, "".join(observed), autojunk=False).get_matching_blocks()
    coverage = sum(m.size for m in matches)/len(target)
    # Chinese homophones and numeric transcription can reduce character overlap.
    # Do not treat this as proof of verbatim speech: manual transcript QC remains mandatory.
    if coverage < (0.72 if lang == "en" else 0.60):
        raise ValueError(f"Low transcript match {coverage:.0%}; re-render and review")
    anchors = [(0, 0.0)]
    for m in matches:
        anchors.extend((m.a+i, timings[m.b+i]) for i in range(m.size))
    anchors.append((len(target), duration(wav)))
    xs, ys = zip(*anchors)
    pointer = 0
    result = []
    for s in expected:
        result.append(float(np.interp(pointer, xs, ys)) if pointer else 0.0)
        pointer += len(s)
    if any(b-a < 0.12 for a,b in zip(result,result[1:])) or result[-1] >= duration(wav):
        raise ValueError("Caption boundaries collapsed; revise scene copy")
    print(f"{lang} transcript match {coverage:.0%}: {''.join(observed)}", flush=True)
    return result


def rms_windows(path):
    """Decode for a silence-only boundary inspection (10 ms bins)."""
    import numpy as np
    pcm = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(path),
                                   "-ar", "16000", "-ac", "1", "-f", "f32le", "-"])
    a = np.frombuffer(pcm, dtype=np.float32)
    a = a[:len(a)//160*160]
    if len(a) == 0:
        raise ValueError("Empty audio")
    rms = np.sqrt(np.mean(a.reshape(-1,160)**2, axis=1))
    threshold = max(.0015, float(rms.max())*.025)
    return rms, threshold


def silence_edges(path):
    import numpy as np
    rms, threshold = rms_windows(path)
    speech = np.flatnonzero(rms >= threshold)
    if len(speech) == 0:
        raise ValueError("No speech detected in scene")
    return int(speech[0])*.01, max(0.0, duration(path)-(int(speech[-1])+1)*.01)


def write_silence(path, seconds):
    """Insert only verified missing inter-sentence silence, never slow speech."""
    frames = round(seconds*48000)
    with wave.open(str(path), "wb") as f:
        f.setparams((2,2,48000,0,"NONE","not compressed"))
        f.writeframes(b"\0"*(frames*4))
    return frames/48000


def verify_sentence_gaps(path, midpoints):
    rms, threshold = rms_windows(path)
    gaps = []
    for t in midpoints:
        ix = min(len(rms)-1, max(0, round(t/.01)))
        lo = hi = ix
        if rms[ix] >= threshold:
            raise ValueError(f"Mandarin sentence transition at {t:.2f}s has no measurable pause")
        while lo > 0 and rms[lo-1] < threshold:
            lo -= 1
        while hi+1 < len(rms) and rms[hi+1] < threshold:
            hi += 1
        gap = (hi-lo+1)*.01
        if not .85 <= gap <= 1.15:
            raise ValueError(f"Mandarin sentence pause {gap:.2f}s at {t:.2f}s; expected ~1s")
        gaps.append(gap)
    print("Measured Mandarin sentence pauses:", ", ".join(f"{g:.2f}s" for g in gaps), flush=True)


def narrate(cues, path, voice, lang, asr, duration_profile='control'):
    # Render one coherent scene at a time, avoiding artificial word-by-word speech.
    tempdir = path.parent / f"{lang}-scenes"
    tempdir.mkdir()
    parts, total, pause_midpoints, previous_tail = [], 0.0, [], None
    sep = " " if lang == "en" else ""
    for i, (_, grouped) in enumerate(groupby(cues, key=lambda c:c[2])):
        scene = list(grouped)
        text = sep.join(c[1] for c in scene)
        if lang == "zh":
            sentence = text.rstrip("”」』’\"' ")
            # A comma-separated sentence can span subtitle cues; do not insert pauses at cue breaks.
            if not re.fullmatch(r"[^。！？!?]+[。！？!?]", sentence):
                raise ValueError(f"Mandarin scene {i} must contain exactly one complete sentence; split multiple sentences into distinct passages.")
        wav = tempdir / f"{i:03}.wav"
        for attempt in range(3):
            try:
                synthesize(text, voice, wav, 2027+attempt)
                starts = align(scene, wav, lang, asr)
                break
            except (ValueError, subprocess.CalledProcessError) as e:
                print(f"Scene {i}: {e}", file=sys.stderr, flush=True)
                if attempt == 2:
                    raise
        scene_duration = duration(wav)
        if lang == "zh":
            lead, tail = silence_edges(wav)
            if previous_tail is not None:
                existing = previous_tail+lead
                if existing > ZH_SENTENCE_PAUSE+.10:
                    raise ValueError(f"Scene {i}: natural sentence gap {existing:.2f}s is too long; regenerate without compressing speech")
                padding = max(0.0, ZH_SENTENCE_PAUSE-existing)
                if padding > 0:
                    gap_path = tempdir / f"gap-{i:03}.wav"
                    padding = write_silence(gap_path, padding)
                    parts.append(gap_path)
                pause_midpoints.append(total-previous_tail+(existing+padding)/2)
                total += padding
            previous_tail = tail
        if scene_duration > 10:
            raise ValueError(f"Scene {i}: {scene_duration:.3f}s > 10s. Shorten the passage without accelerating speech.")
        for cue, start in zip(scene, starts, strict=True):
            cue[0] = round(total+start, 3)
        total += scene_duration
        parts.append(wav)
    scene_starts = [list(group)[0][0] for _, group in groupby(cues,key=lambda cue:cue[2])]
    if any(end-start > 10.001 for start,end in zip(scene_starts,scene_starts[1:]+[total])):
        raise ValueError("A visual including its natural pause exceeds 10 seconds; shorten its spoken passage.")
    validate_duration(total, duration_profile, f"{voice}/{lang} assembled audio")
    concat = tempdir / 'concat.txt'
    concat.write_text(''.join(f"file '{p.name}'\n" for p in parts))
    subprocess.run(["ffmpeg", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(concat),
                    "-af", "loudnorm=I=-16.5:TP=-2.5:LRA=11", "-ar", "48000", "-ac", "2", "-b:a", "160k", str(path)], check=True)
    final = duration(path)
    validate_duration(final, duration_profile, "Mastered audio")
    if lang == "zh":
        verify_sentence_gaps(path, pause_midpoints)
    print(f"{voice}/{lang}: {final:.3f}s", flush=True)
    return final


def rows(cues):
    return "[\n" + ",\n".join(json.dumps(c, ensure_ascii=False,separators=(",",":")) for c in cues) + "\n]"


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("topic", type=Path)
    p.add_argument("--en-voice", choices=VOICES, default="HsiaoChen")
    p.add_argument("--zh-voice", choices=VOICES, default="HsiaoChen")
    p.add_argument("--duration-profile", choices=tuple(DURATION_PROFILES), default="control", help="Use short (25–35s) or control (45–60s); control is legacy default. Both languages use the chosen profile.")
    args = p.parse_args()
    from faster_whisper import WhisperModel
    model = checked_path(os.environ.get("MOSS_ASR_MODEL"), "MOSS_ASR_MODEL (local multilingual faster-whisper model)")
    asr = WhisperModel(str(model), device="cpu", compute_type="int8", cpu_threads=2, local_files_only=True)
    topic = args.topic.resolve()
    sheet = topic / "reel-cues.js"
    source = sheet.read_text()
    prefix, rest = source.split("const timelines =",1)
    data, rest = rest.split("const lengths",1)
    suffix = rest.split(";",1)[1]
    en, zh = json.loads(data.strip().removesuffix(";"))
    audio = topic / "audio"
    audio.mkdir(exist_ok=True)
    with TemporaryDirectory(dir=audio) as tmp:
        root = Path(tmp)
        lengths = [narrate(cues, root / f"reel-{lang}.mp3", voice, lang, asr, args.duration_profile)
                   for cues, lang, voice in [(en,"en",args.en_voice),(zh,"zh",args.zh_voice)]]
        # Both must succeed; do not replace one track or captions with mismatched audio.
        updated = root / sheet.name
        updated.write_text(f"{prefix}const timelines = [\n{rows(en)},\n{rows(zh)}\n];\nconst lengths={json.dumps(lengths)};{suffix}")
        for path in root.glob("*.mp3"):
            path.replace(audio / path.name)
        updated.replace(sheet)
    print("Inspect every cue, voice and scene duration before export/publish.")


if __name__ == "__main__":
    main()
