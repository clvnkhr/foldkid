# Sound Swap speech clips

The 37 clips use the English [Piper LJSpeech medium voice](https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_US/ljspeech/medium/MODEL_CARD), trained on the [public-domain LJ Speech dataset](https://keithito.com/LJ-Speech-Dataset/). All were synthesized locally with the same US English speaker.

The source model was `.voice-model-assets/fp32/en.onnx` (SHA-256 `6f52a751e2349abe7a76735eb09dc1875298c77ea2342ffd2fef79ff81b87f22`). The offline render used the project's voice worker and English phoneme ID table with explicit IPA input. The app only needs these finished MP3s for individual sounds.

## Editing

For replacements, render a few different syllables containing the sound at a slow pace. Listen for a clean vowel center, consonant onset or nasal ending. For example, isolate the vowel of /ɪt/ for `i`, the onset of /ʃʌt/ for `sh`, or the ending of /θɪŋ/ for `ng`. Keep enough release to distinguish the stops and trim before the following vowel develops. Each take needs its own cut points.

Fade the edges, balance the clips by ear with softer levels for sibilants, then export 22,050 Hz mono MP3 at 80 kb/s with libmp3lame. Check both the individual sounds and a word chain like *cot → dot → shot → shop → ship → zip*.

## Sound key

The file stems correspond to the sound IDs in `src/games/soundSwapDomain.ts`. Multiple spellings can share one clip.

- `a e i o u` as in *cat, bed, sit, hot, cup*.
- `ai ee oa oo` as in *rain, feet, boat, moon*.
- `ar or er ou oi igh` as in *car, fork, her, out, coin, light*.
- `g j y` as in *go, jam, yes*. `th` is unvoiced as in *thin*.
- `sh ch ng` as in *ship, chin, sing*.
