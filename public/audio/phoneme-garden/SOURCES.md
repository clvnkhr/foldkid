# Phoneme Garden speech clips

These two clips supplement the [Sound Swap recordings](../sound-swap/SOURCES.md) using the same US English speaker, [Piper LJSpeech medium](https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_US/ljspeech/medium/MODEL_CARD), trained on the [public-domain LJ Speech dataset](https://keithito.com/LJ-Speech-Dataset/).

- `aw.mp3` is /ɔ/ as in *saw* and *paw*. The vowel was isolated from /ɔːl/ before the final consonant.
- `voiced-th.mp3` is /ð/ as in *this* and *feather*. The onset was isolated from /ðɪ/ and lengthened with FFmpeg's pitch-preserving `atempo=0.64` filter.

Both clips were synthesized locally from IPA, trimmed by ear, faded at the edges and exported as 22,050 Hz mono MP3s at 80 kb/s.
