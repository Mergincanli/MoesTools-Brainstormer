// What the app keeps in the browser: the board, the choices of the Forge, and how the page looks. Every reader copes
// with a browser that keeps nothing, and with something unreadable in the store.
import { emptyBoard, readBoard, writeBoard, type Board, type BoardCard } from './board.ts'
import type { Picks } from './bench.ts'

export const APP_VERSION = '1.0.0'
const KEY = { board: 'unit-forge.board', broken: 'unit-forge.board-unreadable', picks: 'unit-forge.picks', settings: 'unit-forge.settings' }
export const BOARD_KEY = KEY.board

export type Theme = 'light' | 'dark'
/** theme left out: the page follows the device. blueprint: the unit stands on a blueprint. */
export interface Settings { theme?: Theme; blueprint: boolean }

function get(key: string): string | null { try { return localStorage.getItem(key) } catch { return null } }
function set(key: string, text: string): boolean { try { localStorage.setItem(key, text); return true } catch { return false } }
function json(key: string): Record<string, unknown> { try { const x: unknown = JSON.parse(get(key) ?? '{}'); return typeof x === 'object' && x ? x as Record<string, unknown> : {} } catch { return {} } }

export const NEWER = 'Your board was saved by a newer version of Unit Forge. Reload the page to get that version. Until then nothing is saved here.'
/** newer: a newer version of the app saved this board, so this one must leave it alone. */
export interface Loaded { board: Board; said: string; newer?: boolean }
/** The saved board, with something to tell when it could not all be read. An unreadable board is put aside, not lost. */
export function loadBoard(shows?: (c: BoardCard) => boolean): Loaded {
  const at = new Date().toISOString(), text = get(KEY.board)
  if (!text) return { board: emptyBoard(at), said: '' }
  const r = readBoard(text, at, shows)
  if (r.ok && !r.lost) return { board: r.board, said: '' }
  if (!r.ok && r.problem === 'newer') return { board: emptyBoard(at), said: NEWER, newer: true }
  set(KEY.broken, text)
  if (r.ok) return { board: r.board, said: `${r.lost} card${r.lost === 1 ? '' : 's'} of your board could not be read. The old board is kept: you can download it under "Export or import" on the board.` }
  return { board: emptyBoard(at), said: 'Your saved board could not be read, so this one is empty. The old one is kept: you can download it under "Export or import" on the board.' }
}
/** The board that could not be read, as it was. */
export const brokenBoard = (): string | null => get(KEY.broken)
/** Puts the saved board aside and forgets the choices, so that the app can start again. */
export function startClean(): void {
  const text = get(KEY.board)
  if (text) set(KEY.broken, text)
  for (const k of [KEY.board, KEY.picks]) try { localStorage.removeItem(k) } catch { /* nothing was kept */ }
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
  return { blueprint: s.blueprint === true, ...(s.theme === 'light' || s.theme === 'dark' ? { theme: s.theme } : {}) }
}
export const saveSettings = (s: Settings): boolean => set(KEY.settings, JSON.stringify(s))

/** A short seed that is easy to read out: eight letters and digits. */
export const newSeed = (): string => Array.from(crypto.getRandomValues(new Uint8Array(4)), b => b.toString(16).padStart(2, '0')).join('')
