/* Runs only in the experimental voice-model build, away from the game thread. */
const base = new URL('.', self.location.href).href;
let initialize;
let phonemizer;
let createPhonemizer;
let argumentBytes = 0;
let printed = [];
let activeVoice;
let runtimeReady = false;
let queue = Promise.resolve();

const trace = (event, detail = '') => self.postMessage({ type: 'trace', event, detail });
const fetchLocal = async name => {
  trace('fetch', name);
  const result = await fetch(new URL(name, base));
  if (!result.ok) throw new Error(`Speech asset ${name}: ${result.status}`);
  return result;
};

const fetchBytes = async name => {
  // The build renderer reads verified local sources. The browser loader
  // expands the same bytes from the compressed distribution.
  const bytes = await readVoiceBinary(name);
  trace('loaded', `${name} ${(bytes.byteLength / 1e6).toFixed(2)} MB`);
  return bytes;
};

const initializeRuntime = () => {
  initialize ??= (async () => {
    trace('runtime.importScripts');
    importScripts(`${base}ort.wasm.min.js`, `${base}piper_phonemize.js`);
    self.ort.env.wasm.numThreads = 1;
    self.ort.env.wasm.proxy = false;
    self.ort.env.wasm.wasmPaths = base;
    // Emscripten's default XHR loader only logs .data failures, leaving its
    // startup promise pending forever. Fetch explicitly so we can retry.
    const [data, wasmBinary] = await Promise.all([
      fetchBytes('piper_phonemize.data'), fetchBytes('piper_phonemize.wasm'),
    ]);
    trace('phonemizer.init');
    createPhonemizer = () => self.createPiperPhonemize({
      getPreloadedPackage: () => data,
      wasmBinary,
      noInitialRun: true,
      print: line => printed.push(JSON.parse(line)),
      printErr: line => trace('phonemizer.warn', line),
      locateFile: name => new URL(name, base).href,
    });
    phonemizer = await createPhonemizer();
    trace('phonemizer.ready');
  })().catch(error => {
    initialize = undefined;
    throw error;
  });
  return initialize;
};

const loadVoice = async language => {
  await initializeRuntime();
  if (activeVoice?.language === language) return activeVoice;
  const oldVoice = activeVoice;
  activeVoice = undefined;
  if (oldVoice) await oldVoice.session.release();
  const config = await (await fetchLocal(`${language}.onnx.json`)).json();
  const runtimeUrl = runtimeReady ? undefined : await configureVoiceRuntime();
  try {
    const weights = await fetchBytes(`${language}.onnx`);
    trace('onnx.init', language);
    const session = await self.ort.InferenceSession.create(
      new Uint8Array(weights),
      { executionProviders: ['wasm'] },
    );
    runtimeReady = true;
    activeVoice = { language, config, session };
  } finally {
    if (runtimeUrl) URL.revokeObjectURL(runtimeUrl);
  }
  trace('onnx.ready', language);
  return activeVoice;
};

const phonemeIds = (phonemes, config) => {
  // Use the voice's actual vocabulary. Older Piper voices have a smaller
  // vocabulary than the default IDs produced by the current phonemizer.
  const map = config.phoneme_id_map;
  const result = [...map['^'], ...map['_']];
  for (const phoneme of phonemes) {
    const ids = map[phoneme];
    if (ids) result.push(...ids, ...map['_']);
  }
  if (result.length === map['^'].length + map['_'].length) return [];
  result.push(...map['$']);
  return result;
};

const toWav = (segments, sampleRate) => {
  const gap = Math.round(sampleRate * 0.08);
  const samples = segments.reduce((total, segment) => total + segment.length, 0) + gap * (segments.length - 1);
  const output = new ArrayBuffer(44 + samples * 2);
  const view = new DataView(output);
  const header = (offset, value) => {
    for (let i = 0; i < value.length; i++) view.setUint8(offset + i, value.charCodeAt(i));
  };
  header(0, 'RIFF'); view.setUint32(4, output.byteLength - 8, true);
  header(8, 'WAVE'); header(12, 'fmt '); view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true); view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true); view.setUint16(34, 16, true);
  header(36, 'data'); view.setUint32(40, samples * 2, true);
  let position = 44;
  for (const segment of segments) {
    for (const sample of segment) {
      const value = Math.max(-1, Math.min(1, sample));
      view.setInt16(position, value < 0 ? value * 32768 : value * 32767, true);
      position += 2;
    }
    position += gap * 2;
  }
  return output;
};

const synthesize = async (language, text, rate, spacePair) => {
  const { config, session } = await loadVoice(language);
  printed = [];
  const args = [
    '-l', config.espeak.voice,
    '--input', JSON.stringify([{ text }]),
    '--espeak_data', '/espeak-ng-data',
  ];
  // This Emscripten build allocates argv on the stack on every callMain
  // without restoring it. Recreate just the small phonemizer from cached
  // bytes before it overflows, keeping the loaded ONNX session intact.
  const bytes = 192 + new TextEncoder().encode(args.join('')).byteLength;
  if (bytes > 8192) throw new Error('Speech input too long');
  if (argumentBytes + bytes > 8192) {
    trace('phonemizer.recycle');
    phonemizer = await createPhonemizer();
    argumentBytes = 0;
  }
  argumentBytes += bytes;
  const status = phonemizer.callMain(args);
  if (status !== 0) throw new Error('Speech phonemization failed');
  // The Mandarin frontend treats standalone m2 (呣) as English "m two"
  // and me5 (么) as mo5. Use the voice's syllabic nasal and schwa here.
  if (language === 'zh' && text === 'm2') printed = [{ phonemes: [...'ˈm-ɜ'] }];
  if (language === 'zh' && text === 'me5') printed = [{ phonemes: [...'mˈə1'] }];
  const segments = [];
  for (const sentence of printed) {
    const ids = phonemeIds(sentence.phonemes, config);
    trace('phonemes', sentence.phonemes.join('').slice(0, 80));
    if (!ids.length) continue;
    const { noise_scale, length_scale, noise_w } = config.inference;
    const result = await session.run({
      input: new self.ort.Tensor('int64', BigInt64Array.from(ids, BigInt), [1, ids.length]),
      input_lengths: new self.ort.Tensor('int64', BigInt64Array.of(BigInt(ids.length)), [1]),
      scales: new self.ort.Tensor('float32', Float32Array.of(noise_scale, length_scale / rate, noise_w), [3]),
    });
    // Only the offline renderer passes a timing callback for Sequence Words.
    const pcm = spacePair ? spacePair(result, sentence.phonemes, config) : result.output.data;
    trace('pcm', `${pcm.length} @ ${config.audio.sample_rate} Hz`);
    if (pcm.length) segments.push(pcm);
  }
  if (!segments.length) throw new Error('Speech model returned no audio');
  return toWav(segments, config.audio.sample_rate);
};

self.addEventListener('message', event => {
  const { id, type, language, text, rate } = event.data;
  queue = queue.then(async () => {
    try {
      if (language !== 'en' && language !== 'zh') throw new Error('Unsupported speech model');
      if (type === 'prepare') {
        await loadVoice(language);
        self.postMessage({ id, type: 'prepared' });
      } else if (type === 'synthesize' && typeof text === 'string' && text.trim()) {
        const wav = await synthesize(language, text.trim(), Math.min(3, Math.max(0.3, rate || 1)));
        self.postMessage({ id, type: 'audio', wav }, [wav]);
      } else {
        throw new Error('Invalid speech request');
      }
    } catch (error) {
      self.postMessage({ id, type: 'error', error: error instanceof Error ? error.message : String(error) });
    }
  });
});
