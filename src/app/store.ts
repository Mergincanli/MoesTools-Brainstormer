// What the app keeps in the browser: the board, the choices of the Forge, and how the page looks. Every reader copes
// with a browser that keeps nothing, and with something unreadable in the store.
import { emptyBoard, readBoard, writeBoard, type Board } from './board.ts'
import type { Picks } from './bench.ts'

export const APP_VERSION = '1.0.0'
const KEY = { board: 'unit-forge.board', broken: 'unit-forge.board-unreadable', picks: 'unit-forge.picks', settings: 'unit-forge.settings' }
export const BOARD_KEY = KEY.board

export type Look = 'cork' | 'yard'
export type Theme = 'light' | 'dark'
/** theme left out: the page follows the device. */
export interface Settings { look: Look; theme?: Theme }

function get(key: string): string | null { try { return localStorage.getItem(key) } catch { return null } }
function set(key: string, text: string): boolean { try { localStorage.setItem(key, text); return true } catch { return false } }
function json(key: string): Record<string, unknown> { try { const x: unknown = JSON.parse(get(key) ?? '{}'); return typeof x === 'object' && x ? x as Record<string, unknown> : {} } catch { return {} } }

/** The saved board, with something to tell when it could not all be read. An unreadable board is put aside, not lost. */
export function loadBoard(): { board: Board; said: string } {
  const at = new Date().toISOString(), text = get(KEY.board)
  if (!text) return { board: emptyBoard(at), said: '' }
  const r = readBoard(text, at)
  if (r.ok && !r.lost) return { board: r.board, said: '' }
  set(KEY.broken, text)
  if (r.ok) return { board: r.board, said: `${r.lost} card${r.lost === 1 ? '' : 's'} of your board could not be read. A copy of the old board is kept in this browser.` }
  return { board: emptyBoard(at), said: r.problem === 'newer' ? 'Your board was saved by a newer version of Unit Forge. Reload the page to get that version. A copy of the board is kept.' : 'Your saved board could not be read, so this one is empty. A copy of the old one is kept in this browser.' }
}
/** False when the browser did not save it. */
export const saveBoard = (b: Board): boolean => set(KEY.board, writeBoard(b, APP_VERSION))

/** The saved choices of the Forge, as far as they still have the right shape. */
export function loadPicks(first: Picks): Partial<Picks> {
  const saved = json(KEY.picks), out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(first)) {
    const s = saved[k]
    if (k === 'mix' ? Array.isArray(s) && s.length === first.mix.length && s.every(l => typeof l?.text === 'string' && typeof l?.gives === 'string')
      : k === 'guns' || k === 'self' ? s === null || typeof s === 'number' : typeof s === typeof v) out[k] = s
  }
  return out as Partial<Picks>
}
export const savePicks = (p: Picks): boolean => set(KEY.picks, JSON.stringify(p))

export function loadSettings(): Settings {
  const s = json(KEY.settings)
  return { look: s.look === 'yard' ? 'yard' : 'cork', ...(s.theme === 'light' || s.theme === 'dark' ? { theme: s.theme } : {}) }
}
export const saveSettings = (s: Settings): boolean => set(KEY.settings, JSON.stringify(s))

/** A short seed that is easy to read out: eight letters and digits. */
export const newSeed = (): string => Array.from(crypto.getRandomValues(new Uint8Array(4)), b => b.toString(16).padStart(2, '0')).join('')
