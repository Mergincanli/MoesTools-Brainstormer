// Starts the app: gets the data, shows the Forge as soon as a unit can be rolled, and then the library. The realism section gets its data when it is opened.
import '@fontsource/barlow-semi-condensed/latin-500.css'
import '@fontsource/barlow-semi-condensed/latin-600.css'
import '@fontsource/barlow-semi-condensed/latin-700.css'
import '@fontsource/barlow-condensed/latin-900.css'
import '@fontsource/russo-one/latin-400.css'
import '@fontsource/chakra-petch/latin-700-italic.css'
import '@fontsource/dela-gothic-one/latin-400.css'
import './style.css'
import { render } from 'preact'
import { appData, type GeneratorFile, type Library, type Realism } from './data.ts'
import { startClean } from './store.ts'
import { studio } from './studio.ts'
import { App } from './ui/app.tsx'

/** A data file. Its address has the version of the data in it, so a browser never mixes old data with a new app. */
async function load<T>(name: string): Promise<T> {
  const r = await fetch(`./data/${name}.json?v=${__DATA_VERSION__}`)
  if (!r.ok) throw new Error(`${name}: ${r.status}`)
  return await r.json() as T
}

const root = document.getElementById('app') as HTMLElement
const failed = (text: string): void => { render(<p class="msg" role="alert">{text} <button type="button" class="btn" onClick={() => location.reload()}>Try again</button></p>, root) }

/** The page got its data, but what this browser has saved stops it. */
const stuck = (): void => { render(<p class="msg" role="alert">Something that this browser has saved stops Unit Forge. <button type="button" class="btn" onClick={() => { startClean(); location.reload() }}>Start with an empty board</button> Your old board is kept, and you can download it.</p>, root) }

let ready = false
// The drawings are the biggest part of the app. They come in beside the data, and the app also works without them.
const drawings = import('./stage.ts').then(m => m.openStage()).catch((e: unknown) => { console.error(e); return null })
const orFalse = (e: unknown): false => { console.error(e); return false }
const library = load<Library>('library').catch(orFalse)
const realism = (): Promise<Realism | false> => load<Realism>('realism').catch(orFalse)
try {
  const app = appData(await load<GeneratorFile>('generator'))
  studio.stage = await drawings
  root.textContent = ''
  ready = true
  render(<App app={app} lib={null} realism={realism} />, root)
  render(<App app={app} lib={await library} realism={realism} />, root)
} catch (e) {
  console.error(e)
  if (ready) stuck(); else failed('Unit Forge did not start. Check your connection.')
}
