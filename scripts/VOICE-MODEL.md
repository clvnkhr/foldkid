# FoldKid offline speech engine

GitHub Pages publishes `npm run build:pages` from `master`. The command builds the voice-enabled app in `dist/` at `/foldkid/`. The workflow caches the build inputs and checks the prepared recordings before publishing. The lightweight `npm run build` and Capacitor `npm run build:ios` still use the device speech engine.

Use Node 22 and the project's npm dependencies. Run `npm run dev:voice -- --host 0.0.0.0 --port 5176` and open `/foldkid-voice/` on the development server. For a production-style test run `npm run build:voice` followed by `npm run preview:voice -- --host 0.0.0.0 --port 5176`. On a phone, use the computer's LAN address on the same Wi-Fi network.

The first preparation downloads about 393 MB of pinned, SHA-256-verified build inputs into the ignored `.voice-model-assets/` directory and spends a few minutes rendering common cues on the build machine. Later runs reuse verified files and packs. Run `npm run prepare:voice-model` after changing the catalogue or render code. Run `npm test -- src/voiceCatalogue.test.ts` to check the generated files. These tests skip when the local assets are absent.

## Playback and debugging

The separate preview uses `dist-voice/`, its own URL and its own service worker cache. Both voice builds share one Web Audio context between local speech and game effects. The build machine prepares about 14.9 MB of audio using up to four parallel renderers. The phone loads a 115 KB index and fetches small gzip packs as needed. Each pack holds up to 48 KiB of independently playable MP3s before gzip. The build encodes generated speech at its original 22.05 kHz sample rate with LAME at 56 kb/s mono. The native Mandarin MP3s retain their exact original bytes and metadata.

All speech assets together occupy about 45.3 MB. The build uses lossless Brotli compression at quality 11 for the model weights, phonemizer data and WebAssembly binaries. The worker decodes them incrementally with [brotli-dec-wasm](https://www.npmjs.com/package/brotli-dec-wasm), whose MIT license ships beside the decoder. Live synthesis and offline caching use the same SIMD check, so each device downloads only one ONNX runtime. The game thread handles just the small clip packs.

English and Mandarin game names, Counter from −20 to 100, every Character Lab and Chinese handwriting tile, and every colour and shape in both Bubbles games work while the live voice loads or if it fails. Both Bubbles games share 410 English and 440 Mandarin phrases. Each phrase, such as “green circle”, is rendered in one pass and cached as a single recording. Calculator, handwriting and block games also share Counter's whole-number recordings.

If a recording is missing or unusable, the local worker synthesizes the entire English or Mandarin phrase on the device. It runs on one CPU thread and retains one voice session. The player waits for a slow start and keeps the latest tap. Each clip download has an eight-second timeout, audio decoding has four seconds and each worker request has 30 seconds. If local synthesis or playback fails, the current request can use the browser's speech synthesizer. Late replies cannot repeat a fallback or replace a newer tap. French, German, Persian, Malay, Cantonese (`zh-HK`) and Japanese go directly to system speech. Voice availability depends on the device. iOS primes system speech with one silent utterance during a qualifying gesture.

The service worker preloads speech files in the background on localhost or HTTPS. Wait for the initial preload before going offline. The plain HTTP phone preview over Wi-Fi and the development server require network access to the computer.

Turn on **Settings → Sound → Voice log** to show four recent events. The log starts off. The app remembers the switch across launches, so you can turn it on and reload to trace startup. Tap **Voice log** to see up to 160 timestamped events, newest first. A warning badge marks the most recent failure and the expanded panel keeps it visible even after a successful fallback. Events stay in memory on that device. Switching the log off stops collection and discards its history.

- `warmAudio`, `ctx.state`, `ctx.resuming` and `ctx.resume` track audio activation. A persistent `suspended` or `interrupted` state indicates that the browser has not resumed playback.
- `speak` records the requested text, language, rate and pitch. `scope` includes the game and mute state. `cancel.scope` and `skip.replaced` protect against stale speech after navigation or rapid taps.
- `clips.fetch`, `clips.ready`, `clip yī` and `clip en “green cuboid”` show the prepared recording path. `fetch`, `loaded`, `phonemizer.ready`, `onnx.ready`, `phonemes` and `pcm` show progress through live synthesis. `worker.wait` marks five seconds without a result. After 30 seconds a stalled worker is terminated and a new request can retry.
- `system.language` identifies a language handled by the device. `fallback.system` marks a local playback failure or timeout. `system.request`, `system.start`, `system.ended` and `system.error` show how the browser responded.
- `decoded` shows sample rate and peak amplitude. `play.start` and `play.ended` confirm Web Audio scheduling and completion. They cannot detect a device's physical speaker output.

## Mandarin readings and credits

Isolated characters use the first `kMandarin` reading in [Unicode 17 Unihan](https://www.unicode.org/Public/17.0.0/ucd/) with its [Unicode license](https://github.com/clvnkhr/foldkid/blob/master/public/chinese-handwriting/UNICODE-LICENSE.txt). A polyphonic character has one standalone reading in the game. 地 and 卜 use dì and bǔ. Component forms ⺊ and ⺳ use bǔ and wǎng. Additional readings include [龺](https://www.zdic.net/hans/龺) zhuó, [呒](https://www.zdic.net/hans/呒) fǔ and 𰻝 biáng. For components without a suitable standalone syllable the cues describe 龶, 龹 and ⺀ as 青字头, 卷字头 and 两点. Phrases are spoken as units so these choices only apply to individual tiles.

The [Audio-CMN recordings](https://github.com/hugolpz/audio-cmn/tree/3b48e380c5eb5d23c1d3d815d52c182a812c81c8) are by Chen Wang, Yue Tan, Nicolas Vion and Hugo Pierre Lopez (2015), licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Selected 24k-abr MP3s are packed verbatim, shared across characters with identical readings, and played with quiet margins trimmed. Neutral syllables use individual word recordings to avoid multi-tone exercises. The current catalogue has recordings for 7,317 of 7,336 characters. The build renders the remaining 19 from pinyin or a component name with the local model.

## Speech models

FoldKid uses the [Piper WASM phonemizer](https://github.com/diffusionstudio/piper-wasm), based on eSpeak NG (GPL-3.0-or-later), and [ONNX Runtime Web 1.18.0](https://github.com/microsoft/onnxruntime) (MIT). English uses [Piper LJSpeech medium](https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_US/ljspeech/medium/MODEL_CARD), trained from scratch on the public-domain LJ Speech dataset. Mandarin uses [Piper Huayan medium](https://huggingface.co/rhasspy/piper-voices/blob/main/zh/zh_CN/huayan/medium/MODEL_CARD), which supports Mandarin tone IDs. Both use pinned [INT8 conversions](https://huggingface.co/IhorShevchuk/piper1-voices-fp16-quantized). Huayan's dataset license is listed as unknown and the model is fine-tuned from Lessac, whose dataset has research-use terms. The model cards are included beside the runtime files.

The [Piper build instructions](https://github.com/diffusionstudio/piper-wasm#readme) identify the source for [piper-phonemize](https://github.com/wide-video/piper-phonemize) and [eSpeak NG](https://github.com/rhasspy/espeak-ng). FoldKid keeps the English and Mandarin dictionaries and updates the package offsets in the loader. The original source archives stay on the build machine. The site includes the GPL text at `character-lab/GPL-3.0.txt` and the ONNX Runtime, Brotli and fflate licenses alongside the speech files.

See the [build scripts](https://github.com/clvnkhr/foldkid/tree/master/scripts) for exact source revisions, download URLs, checksums, and the code to reproduce these changes.
