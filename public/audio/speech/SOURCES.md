# Offline speech clips

FoldKid renders its own localized game phrases with eSpeak NG 1.52.0 and encodes the result as mono MP3 with FFmpeg 9.0.2 and libmp3lame. The eSpeak NG engine runs only when generating the assets. The app bundles the resulting audio. [eSpeak NG 1.52.0](https://github.com/espeak-ng/espeak-ng/releases/tag/1.52.0) · [FFmpeg](https://ffmpeg.org/)

The Japanese sprite generator converts written Japanese to kana with PyKakasi 2.3.0 and uses explicit readings for Counter’s numbers. Mandarin variants use the base radical’s reading. The biáng clip uses tone-two Pinyin. [PyKakasi 2.3.0](https://pypi.org/project/pykakasi/2.3.0/) · [Unicode radical names and variants](https://www.unicode.org/charts/PDF/U2E80.pdf)

Regenerate from the repository root after installing eSpeak NG 1.52.0, FFmpeg with libmp3lame, and PyKakasi 2.3.0 in a local Python environment.

```sh
node scripts/export-speech-phrases.mjs /tmp/foldkid-speech-phrases.json --compact
python3 scripts/export-speech-readings.py /tmp/foldkid-speech-phrases.json /tmp/foldkid-speech-readings.json
python3 scripts/generate-speech-audio.py \
  --input /tmp/foldkid-speech-phrases.json \
  --pronunciations /tmp/foldkid-speech-readings.json \
  --output-dir public/audio/speech \
  --index src/generatedSpeechClips.json \
  --skipped /tmp/foldkid-speech-skipped.json \
  --prune
```

The clip index stores each phrase’s sprite number, offset in milliseconds, and duration in milliseconds. Sprite filenames include audio content hashes so a cached sprite can only be used with matching clip offsets.
