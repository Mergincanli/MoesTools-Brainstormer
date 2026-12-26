// The whole app: which screen is open, what is on the bench and on the board, and what is saved.
import { useCallback, useEffect, useMemo, useRef, useState } from 'preact/hooks'
import { partsOf } from '../../core/render-card.ts'
import { emptyMix, loadUnit, mixOf, newBench, rollUnit, firstPicks, toggleMix, undo, type Bench } from '../bench.ts'
import { addBoard, cardOf, change, duplicate, edit, onBoard, pin, remove, rightNow, unitFrom, type Board as Saved } from '../board.ts'
import { nameOf, type AppData, type Library as Lib, type Ref } from '../data.ts'
import { BOARD_KEY, loadBoard, loadPicks, loadSettings, newSeed, saveBoard, savePicks, saveSettings, type Look } from '../store.ts'
import { Board } from './board.tsx'
import { Compare, EditCard, Exchange, type CardChange } from './dialogs.tsx'
import { Forge } from './forge.tsx'
import { Library } from './library.tsx'

const VIEWS = ['forge', 'library', 'board'] as const
type View = (typeof VIEWS)[number]
const NAMES: Record<View, string> = { forge: 'Forge', library: 'Library', board: 'Board' }
const LOOKS: [Look, string][] = [['cork', 'Corkboard'], ['yard', 'Motor pool']]

/** The address after the #: the screen, and in the library the card that is open. */
function place(): { view: View; opened: Ref | null } {
  const [view, ...rest] = decodeURIComponent(location.hash.slice(1)).split('/'), ref = rest.join('/')
  return { view: VIEWS.find(v => v === view) ?? 'forge', opened: /^(unit|pattern):/.test(ref) ? ref as Ref : null }
}
type Window = { kind: 'edit'; id: string } | { kind: 'compare'; ids: string[] } | { kind: 'exchange' } | null
/** Something to tell for a moment. back: the board as it was, when that can be undone. */
interface Told { text: string; back?: Saved }

/** The first unit: on the saved choices, or on plain ones when those give nothing. */
function firstBench(app: AppData): Bench {
  const saved = newBench(app, loadPicks(firstPicks(app))), b = rollUnit(app, saved, newSeed())
  return b.now ? b : { ...rollUnit(app, newBench(app), newSeed()), picks: saved.picks }
}

export function App({ app, lib }: { app: AppData; lib: Lib | null | false }) {
  const [bench, setBench] = useState(() => firstBench(app))
  const first = useMemo(loadBoard, []), [board, setSaved] = useState(first.board), [told, tell] = useState<Told | null>(first.said ? { text: first.said } : null)
  const [settings, setSettings] = useState(loadSettings), [{ view, opened }, setPlace] = useState(place), [win, setWin] = useState<Window>(null)
  const unit = bench.now, mix = useMemo(() => mixOf(app, bench.picks), [bench.picks]), pinned = useMemo(() => !!unit && !!onBoard(board, unit), [board, unit])

  // ---- saving
  const saved = useRef(board)
  const setBoard = useCallback((next: (b: Saved) => Saved): void => {
    const b = next(saved.current)
    if (b === saved.current) return
    saved.current = b
    setSaved(b)
    if (!saveBoard(b)) tell({ text: 'This browser did not save your board. Export it before you close the page.' })
  }, [])
  useEffect(() => { savePicks(bench.picks) }, [bench.picks])
  useEffect(() => {
    const d = document.documentElement
    d.dataset.look = settings.look
    if (settings.theme) d.dataset.theme = settings.theme; else delete d.dataset.theme
    saveSettings(settings)
  }, [settings])
  // Another tab changed the board: show that one.
  useEffect(() => {
    const other = (e: StorageEvent): void => { if (e.key === BOARD_KEY) { const b = loadBoard().board; saved.current = b; setSaved(b) } }
    addEventListener('storage', other)
    return () => removeEventListener('storage', other)
  }, [])
  useEffect(() => { if (!told) return; const t = setTimeout(() => tell(null), told.back ? 9000 : 6000); return () => clearTimeout(t) }, [told])

  // ---- where you are
  const go = useCallback((v: View, ref?: Ref | null): void => { location.hash = ref ? `${v}/${ref}` : v }, [])
  useEffect(() => {
    const moved = (): void => setPlace(old => { const next = place(); if (next.view !== old.view) scrollTo(0, 0); return next })
    addEventListener('hashchange', moved)
    return () => removeEventListener('hashchange', moved)
  }, [])
  useEffect(() => { document.title = view === 'forge' && unit ? `${unit.card.text.name}, Unit Forge` : `${NAMES[view]}, Unit Forge` }, [view, unit])
  const flavour = unit ? partsOf(unit.card).flavour : 'dummy'
  useEffect(() => { document.body.dataset.side = flavour }, [flavour])

  // ---- what the buttons do
  const roll = useCallback(() => setBench(b => rollUnit(app, b, newSeed())), [])
  const pinNow = useCallback(() => { if (unit) setBoard(b => pin(b, unit, rightNow())) }, [unit])
  const open = useCallback((ref: Ref | null) => go('library', ref), [])
  const openCard = useCallback((id: string) => { const c = cardOf(saved.current, id); if (c) { setBench(b => loadUnit(b, unitFrom(c.card))); go('forge') } }, [])
  const editCard = useCallback((id: string) => setWin({ kind: 'edit', id }), [])
  const editUnit = (): void => {
    if (!unit) return
    if (!pinned) { pinNow(); tell({ text: 'It is on your board now, so that your changes are kept.' }) }
    const c = onBoard(saved.current, unit)
    if (c) editCard(c.card.id)
  }
  const toggle = useCallback((ref: Ref) => setBench(b => {
    const next = toggleMix(app, b, ref)
    if (!next) tell({ text: 'Three things is the most for a remix. Take one out first.' })
    return next || b
  }), [])
  const mixNow = (): void => { setBench(b => rollUnit(app, b, newSeed(), { fresh: true })); go('forge') }
  /** Saves a card that was edited. The unit on the bench follows when it is that card. */
  const keep = (id: string, c: CardChange, copy: boolean): void => {
    const mine = unit && onBoard(saved.current, unit)?.card.id === id, at = new Date().toISOString()
    setBoard(b => { const next = change(edit(app.gen, b, id, c.edits, at), id, { tags: c.tags, notes: c.notes }, at); return copy ? duplicate(next, id, rightNow()) : next })
    const now = cardOf(saved.current, id)
    if (mine && now) setBench(b => ({ ...b, now: unitFrom(now.card) }))
    setWin(null)
    if (copy) tell({ text: 'The copy is right under the card on your board.' })
  }
  const takeOff = (id: string): void => {
    const back = saved.current, name = cardOf(back, id)?.card.text.name ?? ''
    setBoard(b => remove(b, id, new Date().toISOString()))
    setWin(null)
    tell({ text: `${name} is off your board.`, back })
  }

  // ---- keys
  const keys = useRef<Record<string, () => void>>({})
  keys.current = {
    1: () => go('forge'), 2: () => go('library', opened), 3: () => go('board'),
    ...(view === 'forge' ? { r: roll, u: () => setBench(undo), p: pinNow } : {}),
  }
  useEffect(() => {
    const press = (e: KeyboardEvent): void => {
      const el = document.activeElement
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || (el && /^(INPUT|SELECT|TEXTAREA|CANVAS)$/.test(el.tagName) && (el as HTMLInputElement).type !== 'range') || document.querySelector('dialog[open]')) return
      keys.current[e.key.toLowerCase()]?.()
    }
    addEventListener('keydown', press)
    return () => removeEventListener('keydown', press)
  }, [])

  const dark = settings.theme ? settings.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches
  const editing = win?.kind === 'edit' ? cardOf(board, win.id) : undefined
  return (
    <>
      <header class="top">
        <h1>Unit Forge</h1>
        <nav aria-label="Screens">{VIEWS.map((v, i) => <button key={v} type="button" aria-current={view === v ? 'page' : undefined} title={`Key: ${i + 1}`} onClick={() => go(v, v === 'library' ? opened : null)}>{NAMES[v]}{v === 'board' && board.cards.length ? <span> {board.cards.length}</span> : null}</button>)}</nav>
        <div class="looks" role="group" aria-label="Look">
          {LOOKS.map(([look, name]) => <button key={look} type="button" aria-pressed={settings.look === look} onClick={() => setSettings({ ...settings, look })}>{name}</button>)}
        </div>
        <button type="button" class="theme" aria-label={dark ? 'Light mode' : 'Dark mode'} onClick={() => setSettings({ ...settings, theme: dark ? 'light' : 'dark' })}>
          <svg viewBox="0 0 18 18" aria-hidden="true"><path d="M9 0a9 9 0 100 18A9 9 0 009 0zm0 2.5v13a6.5 6.5 0 010-13z" /></svg><span>{dark ? 'Light mode' : 'Dark mode'}</span>
        </button>
      </header>
      {bench.said && view === 'forge' ? <p class="msg" role="alert">{bench.said}</p> : null}
      <main>
        <Forge app={app} bench={bench} setBench={setBench} look={settings.look} active={view === 'forge'} roll={roll} pinned={pinned} onPin={pinNow} onEdit={editUnit} />
        <Library app={app} lib={lib} active={view === 'library'} opened={opened} open={open} mix={mix} onMix={toggle} />
        <Board app={app} board={board} setBoard={setBoard} active={view === 'board'} open={openCard} edit={editCard} compare={ids => setWin({ kind: 'compare', ids })} onExport={() => setWin({ kind: 'exchange' })} onForge={() => go('forge')} />
      </main>
      <div class="low">
        {told ? <p class="told-low" role="status">{told.text}{told.back ? <button type="button" onClick={() => { const b = told.back; if (b) setBoard(() => b); tell(null) }}>Undo</button> : null}</p> : null}
        {mix.length && view === 'library' ? (
          <div class="tray"><p><b>Remix:</b> {mix.map(r => nameOf(app, r)).join(' + ')}{mix.length < 2 ? '. Pick one more.' : ''}</p>
            <button type="button" class="main" disabled={mix.length < 2} onClick={mixNow}>Mix them</button><button type="button" onClick={() => setBench(emptyMix)}>Empty</button></div>
        ) : null}
      </div>
      {editing ? <EditCard key={editing.card.id} app={app} saved={editing} onClose={() => setWin(null)} onSave={c => keep(editing.card.id, c, false)} onCopy={c => keep(editing.card.id, c, true)} onRemove={() => takeOff(editing.card.id)} /> : null}
      {win?.kind === 'compare' ? <Compare app={app} cards={win.ids.flatMap(id => cardOf(board, id) ?? [])} onClose={() => setWin(null)} /> : null}
      {win?.kind === 'exchange' ? <Exchange app={app} board={board} onClose={() => setWin(null)} onImport={other => {
        const r = addBoard(saved.current, other, new Date().toISOString())
        setBoard(() => r.board)
        return `${r.added} card${r.added === 1 ? '' : 's'} added.${r.known ? ` ${r.known} already on your board.` : ''}`
      }} /> : null}
    </>
  )
}
