import { foldkit } from '@foldkit/vite-plugin'
import { defineConfig } from 'vite'
import { compactGameData } from './scripts/compactGameData'
import { offlineAssets, runtimePublicAssets } from './scripts/offlineAssets'
import { voiceModelAssets } from './scripts/voiceModelAssets'

export default defineConfig(({ mode }) => {
  const iosBundle = mode === 'ios'
  const voiceModelBundle = mode === 'voice-model'
  return {
    base: iosBundle ? '/' : voiceModelBundle ? '/foldkid-voice/' : '/foldkid/',
    plugins: [
      foldkit(), compactGameData(), runtimePublicAssets(),
      ...(voiceModelBundle ? [voiceModelAssets()] : []),
      ...(iosBundle ? [] : [offlineAssets()]),
    ],
    build: { outDir: iosBundle ? 'dist-ios' : voiceModelBundle ? 'dist-voice' : 'dist' },
    optimizeDeps: { entries: ['src/**/*.ts'] },
  }
})
