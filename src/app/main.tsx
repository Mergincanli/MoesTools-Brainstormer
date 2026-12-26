// Starts the app: gets the data, shows the Forge as soon as a unit can be rolled, and then the library.
import '@fontsource/saira-stencil-one/latin-400.css'
import '@fontsource/saira/latin-400.css'
import '@fontsource/saira/latin-600.css'
import '@fontsource/saira/latin-700.css'
import '@fontsource/kalam/latin-400.css'
import './style.css'
import { render } from 'preact'
import { appData, type GeneratorFile, type Library } from './data.ts'
import { App } from './ui/app.tsx'

/** A data file. Its address has the version of the data in it, so a browser never mixes old data with a new app. */
async function load<T>(name: string): Promise<T> {
  const r = await fetch(`./data/${name}.json?v=${__DATA_VERSION__}`)
  if (!r.ok) throw new Error(`${name}: ${r.status}`)
  return await r.json() as T
}

const root = document.getElementById('app') as HTMLElement
const failed = (text: string): void => { render(<p class="msg" role="alert">{text} <button type="button" onClick={() => location.reload()}>Try again</button></p>, root) }

const library = load<Library>('library').catch((e: unknown) => { console.error(e); return false as const })
try {
  const app = appData(await load<GeneratorFile>('generator'))
  root.textContent = ''
  render(<App app={app} lib={null} />, root)
  render(<App app={app} lib={await library} />, root)
} catch (e) {
  console.error(e)
  failed('Unit Forge did not start. Check your connection.')
}
