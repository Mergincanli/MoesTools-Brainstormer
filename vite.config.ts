// The app is a static site: index.html, the code in src/app and src/core, and three data files made from data/.
import { createHash } from 'node:crypto'
import { defineConfig, type Plugin } from 'vite'
import { generatorFile, libraryFile, realismFile } from './scripts/lib/app-data.mjs'

const FILES: Record<string, () => unknown> = { 'data/generator.json': generatorFile, 'data/library.json': libraryFile, 'data/realism.json': realismFile }
/** Changes with every change of the data. */
const version = createHash('sha256').update(Object.values(FILES).map(make => JSON.stringify(make())).join('\n')).digest('hex').slice(0, 12)

/** Makes the data files: into the site when it is built, on each request while it is served. */
function appData(): Plugin {
  return {
    name: 'app-data',
    generateBundle() {
      for (const [fileName, make] of Object.entries(FILES)) this.emitFile({ type: 'asset', fileName, source: JSON.stringify(make()) })
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const make = FILES[(req.url ?? '').split('?')[0]?.slice(1) ?? '']
        if (!make) return next()
        res.setHeader('content-type', 'application/json')
        res.end(JSON.stringify(make()))
      })
    },
  }
}

export default defineConfig({
  // GitHub Pages serves the site from a folder, so every address in it is relative.
  base: './',
  plugins: [appData()],
  oxc: { jsx: { runtime: 'automatic', importSource: 'preact' } },
  define: { __DATA_VERSION__: JSON.stringify(version) },
  build: { target: 'es2023', outDir: 'dist', assetsInlineLimit: 0 },
})
