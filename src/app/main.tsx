// Starts the app: gets the data, shows the Forge as soon as a unit can be rolled, and then the library.
import '@fontsource/saira-stencil-one/latin-400.css'
import '@fontsource/saira/latin-400.css'
import '@fontsource/saira/latin-600.css'
import '@fontsource/saira/latin-700.css'
import '@fontsource/kalam/latin-400.css'
import './style.css'
import { render } from 'preact'
import { appData, type GeneratorFile, type Library } from './data.ts'
import { startClean } from './store.ts'
import { App } from './ui/app.tsx'

/** A data file. Its address has the version of the data in it, so a browser never mixes old data with a new app. */
async function load<T>(name: string): Promise<T> {
  const r = await fetch(`./data/${name}.json?v=${__DATA_VERSION__}`)
  if (!r.ok) throw new Error(`${name}: ${r.status}`)
  return await r.json() as T
}

const root = document.getElementById('app') as HTMLElement
const failed = (text: string): void => { render(<p class="msg" role="alert">{text} <button type="button" onClick={() => location.reload()}>Try again</button></p>, root) }

/** The page got its data, but what this browser has saved stops it. */
const stuck = (): void => { render(<p class="msg" role="alert">Something that this browser has saved stops Unit Forge. <button type="button" onClick={() => { startClean(); location.reload() }}>Start with an empty board</button> Your old board is kept, and you can download it.</p>, root) }

let ready = false
const library = load<Library>('library').catch((e: unknown) => { console.error(e); return false as const })
try {
  const app = appData(await load<GeneratorFile>('generator'))
  root.textContent = ''
  ready = true
  render(<App app={app} lib={null} />, root)
  render(<App app={app} lib={await library} />, root)
} catch (e) {
  console.error(e)
  if (ready) stuck(); else failed('Unit Forge did not start. Check your connection.')
}
