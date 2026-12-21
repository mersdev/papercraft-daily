"""Generate both Papercraft voices and retime the existing caption/scene pairs."""
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory

import edge_tts

VOICES = [
    ("en", "en-SG-LunaNeural", "-5%", " "),
    ("zh", "zh-CN-XiaoxiaoNeural", "+0%", ""),
]


def letters(text):
    return "".join(c for c in text.casefold() if c.isalnum())


def master(data, path):
    subprocess.run([
        "ffmpeg", "-v", "error", "-i", "pipe:0", "-af", "loudnorm=I=-16.5:TP=-2.5:LRA=11",
        "-ar", "48000", "-b:a", "160k", path
    ], input=data, check=True)
    return float(subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path
    ]))


def narrate(cues, path, voice, rate, separator):
    text = separator.join(cue[1] for cue in cues)
    speech = edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary")
    offsets = []
    words = []
    audio = bytearray()
    for chunk in speech.stream_sync():
        if chunk["type"] == "audio":
            audio.extend(chunk["data"])
        elif chunk["type"] == "WordBoundary":
            word = letters(chunk["text"])
            words.append(word)
            offsets.extend([round(chunk["offset"] / 10_000_000, 3)] * len(word))
    if not offsets or "".join(words) != letters(text):
        raise ValueError(f"{voice} timing mismatch. Spell out numbers and abbreviations in the cues.")
    pos = 0
    for cue in cues:
        if not letters(cue[1]):
            raise ValueError("Each cue needs spoken text")
        cue[0] = offsets[pos] if pos else 0
        pos += len(letters(cue[1]))
    if any(a[0] >= b[0] for a, b in zip(cues, cues[1:])):
        raise ValueError(f"Split {voice} captions at word boundaries")
    seconds = master(audio, path)
    print(f"{voice} {seconds:.3f}s", flush=True)
    if seconds < 120:
        raise ValueError(f"Expand {voice} narration to at least 120 seconds at the same pace")
    if seconds > 180:
        raise ValueError(f"Shorten {voice} narration to at most 180 seconds")
    return seconds


def rows(cues):
    lines = (json.dumps(c, ensure_ascii=False, separators=(",", ":")) for c in cues)
    return "[\n" + ",\n".join(lines) + "\n]"


def main(topic):
    sheet = topic / "reel-cues.js"
    source = sheet.read_text()
    prefix, rest = source.split("const timelines =", 1)
    data, rest = rest.split("const lengths", 1)
    suffix = rest.split(";", 1)[1]
    en, zh = json.loads(data.strip().removesuffix(";"))
    audio = topic / "audio"
    audio.mkdir(exist_ok=True)
    with TemporaryDirectory(dir=audio) as tmp:
        lengths = []
        for cues, (lang, voice, rate, separator) in zip([en, zh], VOICES, strict=True):
            path = Path(tmp) / f"reel-{lang}.mp3"
            lengths.append(narrate(cues, path, voice, rate, separator))
        updated = Path(tmp) / sheet.name
        updated.write_text(
            f"{prefix}const timelines = [\n{rows(en)},\n{rows(zh)}\n];\n"
            f"const lengths={json.dumps(lengths)};{suffix}"
        )
        for path in Path(tmp).glob("*.mp3"):
            path.replace(audio / path.name)
        updated.replace(sheet)


if __name__ == "__main__":
    main(Path(sys.argv[1]))
