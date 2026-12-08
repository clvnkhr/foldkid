#!/usr/bin/env python3
"""Generate offline speech sprites using eSpeak NG and FFmpeg."""

import argparse
from array import array
from concurrent.futures import ThreadPoolExecutor
import hashlib
import io
import json
import os
from pathlib import Path
import re
import subprocess
import sys
from tempfile import TemporaryDirectory
from typing import TypedDict
import unicodedata
import wave


# App locale tags and eSpeak NG voice identifiers differ for Chinese.
VOICES = {
    "en": "en-us",
    "zh": "cmn",
    "fr": "fr",
    "de": "de",
    "fa": "fa",
    "ms": "ms",
    "zh-HK": "yue",
    "ja": "ja",
}
SAMPLE_RATE = 22050
BYTES_PER_SAMPLE = 2
MAX_PACK_SECONDS = 42
MAX_PACK_BYTES = MAX_PACK_SECONDS * SAMPLE_RATE * BYTES_PER_SAMPLE
# Leave space on each side so a platform's MP3 decoder delay stays inaudible.
GUARD = bytes(round(0.075 * SAMPLE_RATE) * BYTES_PER_SAMPLE)
GENERATED_MP3 = re.compile(r"^(?:en|zh|fr|de|fa|ms|zh-HK|ja)-[0-9]+(?:-[a-f0-9]{8})?\.mp3$")
BIANG = {"biáng", "𰻝", "𰻞"}
MANDARIN_RADICALS = {
    "⺀": "点", "⺈": "刀", "⺊": "卜", "⺌": "小", "⺍": "小",
    "⺗": "心", "⺧": "牛", "⺮": "竹", "⺳": "网", "⺶": "羊",
    "⺷": "羊", "⺼": "肉",
}
MANDARIN_STARTER = "零一二三四五六七八九十人口大小日月木水火土心手目山女子"


class SpeechPack(TypedDict):
    files: list[str]
    clips: dict[str, list[int]]


def synthesize(executable: str, voice: str, phrase: str) -> bytes | None:
    result = subprocess.run(
        [executable, "-v", voice, "-b", "1", "-s", "155", "-z", "--stdout", "--stdin"],
        input=(phrase + "\n").encode("utf-8"),
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        check=True,
    )
    with wave.open(io.BytesIO(result.stdout), "rb") as output:
        if (output.getnchannels(), output.getsampwidth(), output.getframerate()) != (
            1, BYTES_PER_SAMPLE, SAMPLE_RATE
        ):
            raise ValueError(f"Unexpected samples from voice {voice}")
        samples = output.readframes(output.getnframes())
    pcm = array("h")
    pcm.frombytes(samples)
    if not pcm or max(pcm) - min(pcm) < 32:
        return None
    return GUARD + samples + GUARD


def write_sprite(directory: Path, locale: str, pack: int, samples: bytearray) -> str:
    with TemporaryDirectory(dir=directory) as staging:
        path = Path(staging) / "sprite.mp3"
        subprocess.run(
            [
                "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
                "-f", "s16le", "-ar", str(SAMPLE_RATE), "-ac", "1", "-i", "pipe:0",
                "-c:a", "libmp3lame", "-b:a", "24k", str(path),
            ],
            input=samples,
            check=True,
        )
        digest = hashlib.sha256(path.read_bytes()).hexdigest()[:8]
        filename = f"{locale}-{pack}-{digest}.mp3"
        path.replace(directory / filename)
    return filename


def milliseconds(byte_length: int) -> int:
    return round(byte_length * 1000 / (BYTES_PER_SAMPLE * SAMPLE_RATE))


def pack_locale(
    locale: str, phrases: list[str], output_dir: Path, executable: str, jobs: int,
    pronunciation: dict[str, str],
) -> tuple[SpeechPack, list[str]]:
    clips: dict[str, list[int]] = {}
    files: list[str] = []
    skipped: list[str] = []
    matching_audio: dict[bytes, list[int]] = {}
    samples = bytearray()
    voice = VOICES[locale]

    def generate(phrase: str) -> bytes | None:
        if locale == "zh" and phrase in BIANG:
            return synthesize(executable, "cmn-latn-pinyin", "biang2")
        if locale == "ja" and phrase not in pronunciation and re.search("[\u3400-\u9fff]", phrase):
            return None
        spoken = pronunciation.get(phrase, phrase)
        if locale == "zh":
            spoken = MANDARIN_RADICALS.get(spoken, spoken)
        return synthesize(executable, voice, spoken)

    with ThreadPoolExecutor(max_workers=jobs) as executor:
        for phrase, clip in zip(phrases, executor.map(generate, phrases), strict=True):
            if clip is None:
                skipped.append(phrase)
                continue
            if len(clip) > MAX_PACK_BYTES:
                raise ValueError(
                    f"Speech clip for {locale} exceeds {MAX_PACK_SECONDS} seconds: {phrase!r}"
                )
            # Chinese homophones and other aliases often have identical PCM.
            digest = hashlib.sha256(clip).digest()
            match = matching_audio.get(digest)
            if match is not None:
                clips[phrase] = match
                continue
            if len(samples) + len(clip) > MAX_PACK_BYTES:
                files.append(write_sprite(output_dir, locale, len(files), samples))
                samples.clear()
            position = [len(files), milliseconds(len(samples)), milliseconds(len(clip))]
            clips[phrase] = position
            matching_audio[digest] = position
            samples.extend(clip)

    if samples:
        files.append(write_sprite(output_dir, locale, len(files), samples))
    print(f"{locale}: {len(clips)} clips, {len(files)} files, {len(skipped)} skipped", file=sys.stderr)
    return {"files": files, "clips": clips}, skipped


def read_catalogue(source: Path | None) -> dict[str, list[str]]:
    data = json.loads(source.read_text(encoding="utf-8")) if source else json.load(sys.stdin)
    if not isinstance(data, dict):
        raise ValueError("Expected an object of locale tags and phrase arrays")
    catalogue = {}
    for locale, phrases in data.items():
        if locale not in VOICES or not isinstance(phrases, list) or any(
            not isinstance(phrase, str) for phrase in phrases
        ):
            raise ValueError(f"Expected text phrases for a supported locale, received {locale!r}")
        normalized = (unicodedata.normalize("NFC", phrase).strip() for phrase in phrases)
        unique = dict.fromkeys(filter(None, normalized))
        # Keep the first Mandarin numbers and common characters in the same pack.
        first = (character for character in MANDARIN_STARTER if character in unique) if locale == "zh" else ()
        catalogue[locale] = list(dict.fromkeys((*first, *unique)))
    return catalogue


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", type=Path, help="Phrase catalogue JSON (defaults to stdin)")
    parser.add_argument("--output-dir", type=Path, required=True, help="Directory for the MP3 sprites")
    parser.add_argument("--index", type=Path, required=True, help="Output path for the JSON clip index")
    parser.add_argument("--espeak", default="espeak-ng", help="Path to the eSpeak NG executable")
    parser.add_argument("--jobs", type=int, default=min(os.cpu_count() or 1, 8))
    parser.add_argument("--pronunciations", type=Path, help="Optional JSON of locale and text overrides")
    parser.add_argument("--skipped", type=Path, help="Optional JSON report of skipped phrases")
    parser.add_argument("--prune", action="store_true", help="Remove old generated MP3s in the output directory")
    args = parser.parse_args()
    if args.jobs < 1:
        parser.error("--jobs must be positive")

    catalogue = read_catalogue(args.input)
    pronunciation = json.loads(args.pronunciations.read_text(encoding="utf-8")) if args.pronunciations else {}
    args.output_dir.mkdir(parents=True, exist_ok=True)
    args.index.parent.mkdir(parents=True, exist_ok=True)
    index: dict[str, SpeechPack] = {}
    skipped: dict[str, list[str]] = {}
    for locale, phrases in catalogue.items():
        if phrases:
            index[locale], skipped[locale] = pack_locale(
                locale, phrases, args.output_dir, args.espeak, args.jobs, pronunciation.get(locale, {})
            )
    args.index.write_text(
        json.dumps(index, ensure_ascii=False, separators=(",", ":")) + "\n",
        encoding="utf-8",
    )
    if args.skipped:
        args.skipped.write_text(json.dumps(skipped, ensure_ascii=False) + "\n", encoding="utf-8")
    if args.prune:
        keep = {filename for pack in index.values() for filename in pack["files"]}
        for path in args.output_dir.iterdir():
            if GENERATED_MP3.fullmatch(path.name) and path.name not in keep:
                path.unlink()


if __name__ == "__main__":
    main()
