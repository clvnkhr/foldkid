// Prepended to the browser worker by pack-voice.mjs. Keep decoding off the
// game thread and avoid retaining a second model-sized buffer in WASM memory.
let decoder;
const loadDecoder = () => decoder ??= import('./brotli_dec_wasm.js').then(async module => {
  await module.default();
  return module;
}).catch(error => {
  decoder = undefined;
  throw error;
});

const readVoiceBinary = async name => {
  const [response, { DecompressStream, BrotliStreamResultCode: codes }] = await Promise.all([
    fetchLocal(name + '.br.bin'), loadDecoder(),
  ]);
  const output = new Uint8Array(voiceSizes[name]);
  const stream = new DecompressStream();
  const reader = response.body.getReader();
  let written = 0;
  let code = codes.NeedsMoreInput;
  try {
    while (code !== codes.ResultSuccess) {
      const { value, done } = await reader.read();
      if (done) throw new Error('Truncated speech asset: ' + name);
      let offset = 0;
      do {
        // A cached response can arrive in one large chunk.
        const input = value.subarray(offset, offset + 65536);
        const result = stream.decompress(input, 256 * 1024);
        try {
          const bytes = result.buf;
          output.set(bytes, written);
          written += bytes.length;
          offset += result.input_offset;
          code = result.code;
          if (code !== codes.NeedsMoreInput && code !== codes.NeedsMoreOutput && code !== codes.ResultSuccess) {
            throw new Error('Invalid speech asset: ' + name);
          }
        } finally { result.free(); }
      } while (code === codes.NeedsMoreOutput || (code === codes.NeedsMoreInput && offset < value.length));
    }
    if (written !== output.length) throw new Error('Speech asset size mismatch: ' + name);
    return output.buffer;
  } finally {
    stream.free();
    await reader.cancel().catch(() => {});
  }
};

// ONNX Runtime loads WASM by URL. Release the URL after initialization.
const configureVoiceRuntime = async () => {
  const wasm = self.ort.env.wasm;
  wasm.simd = voiceSimd;
  const bytes = await fetchBytes(voiceWasm);
  const url = URL.createObjectURL(new Blob([bytes], { type: 'application/wasm' }));
  wasm.wasmPaths = { [voiceWasm]: url };
  return url;
};
