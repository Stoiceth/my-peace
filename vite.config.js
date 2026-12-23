import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

function listFiles(dir, prefix = '') {
  if (!existsSync(dir)) return []
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name
    return entry.isDirectory()
      ? listFiles(join(dir, entry.name), relative)
      : [relative]
  })
}

// Bake the current build's asset URLs into dist/sw.js so the first online
// visit caches the whole app shell for offline use.
function precacheServiceWorker() {
  let root = ''
  let outDir = ''
  return {
    name: 'my-peace-precache-service-worker',
    apply: 'build',
    configResolved(config) {
      root = config.root
      outDir = config.build.outDir
    },
    closeBundle() {
      const output = resolve(root, outDir)
      const swPath = join(output, 'sw.js')
      if (!existsSync(swPath)) return
      const assets = listFiles(join(output, 'assets'))
        .map((file) => `/assets/${file}`)
        .sort()
      const source = readFileSync(swPath, 'utf8')
      const marker = 'self.__PRECACHE_ASSETS__'
      if (!source.includes(marker)) {
        throw new Error('Service worker precache placeholder is missing')
      }
      writeFileSync(swPath, source.replace(marker, JSON.stringify(assets)))
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), precacheServiceWorker()],
})
