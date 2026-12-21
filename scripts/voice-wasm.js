// Shared by the speech and offline workers. Match the pinned ONNX Runtime's
// SIMD probe so the device caches exactly the binary it will initialize.
const voiceSimd = typeof WebAssembly !== 'undefined' && WebAssembly.validate(new Uint8Array([
  0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,10,30,1,28,0,65,0,253,15,253,12,
  0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,253,186,1,26,11,
]));
const voiceWasm = voiceSimd ? 'ort-wasm-simd.wasm' : 'ort-wasm.wasm';
