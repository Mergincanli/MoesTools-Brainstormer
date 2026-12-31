// The whole app: which screen is open, what is on the bench and on the board, and what is saved.
import { useCallback, useEffect, useMemo, useRef, useState } from 'preact/hooks'
import { partsOf } from '../../core/render-card.ts'
import { emptyMix, loadUnit, mixOf, newBench, rollUnit, firstPicks, toggleMix, undo, type Bench } from '../bench.ts'
import { addBoard, cardOf, change, duplicate, edit, onBoard, pin, putBack, remove, rightNow, unitFrom, type Board as Saved, type BoardCard } from '../board.ts'
import { canShow } from '../card-view.ts'
import { nameOf, type AppData, type Library as Lib, type Realism as Real, type Ref } from '../data.ts'
import { BOARD_KEY, loadBoard, loadPicks, loadSettings, NEWER, newSeed, saveBoard, savePicks, saveSettings, type Loaded } from '../store.ts'
import { studio } from '../studio.ts'
import { focusOn, Icon, keysWait, useMedia } from './bits.tsx'
import { Board } from './board.tsx'
import { Compare, EditCard, Exchange, type CardChange } from './dialogs.tsx'
import { Forge } from './forge.tsx'
import { Library } from './library.tsx'
import { Realism } from './realism.tsx'

const VIEWS = ['forge', 'library', 'realism', 'board'] as const
type View = (typeof VIEWS)[number]
const NAMES: Record<View, string> = { forge: 'Forge', library: 'Library', realism: 'Realism', board: 'Board' }

/** The address after the #: the screen, and the card that is open in the library or in the realism section. */
function place(): { view: View; opened: Ref | null; thing: string | null } {
  let at = location.hash.slice(1)
  try { at = decodeURIComponent(at) } catch { /* an address that was cut off */ }
  const [view, ...rest] = at.split('/'), ref = rest.join('/')
  return { view: VIEWS.find(v => v === view) ?? 'forge', opened: /^(unit|pattern):/.test(ref) ? ref as Ref : null, thing: view === 'realism' && ref ? ref : null }
}
type Window = { kind: 'edit'; id: string } | { kind: 'compare'; ids: string[] } | { kind: 'exchange' } | null
/** Something to tell for a moment. back: the card that was taken off, which can go back. */
interface Told { text: string; back?: BoardCard }
const NOT_SAVED = 'This browser did not save your board. Export it before you close the page.'
const COMPARE = 3

const calm = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches

/** The first unit: on the saved choices, or on plain ones when those give nothing. */
function firstBench(app: AppData): Bench {
  const saved = newBench(app, loadPicks(firstPicks(app))), b = rollUnit(app, saved, newSeed())
  return b.now ? b : { ...rollUnit(app, newBench(app), newSeed()), picks: saved.picks }
}

export function App({ app, lib, realism }: { app: AppData; lib: Lib | null | false; realism: () => Promise<Real | false> }) {
  const [bench, setBench] = useState(() => firstBench(app))
  const load = (): Loaded => loadBoard(c => canShow(app, c)), first = useMemo(load, []), [board, setSaved] = useState(first.board), [told, tell] = useState<Told | null>(first.said ? { text: first.said } : null)
  const [settings, setSettings] = useState(loadSettings), [{ view, opened, thing }, setPlace] = useState(place), [win, setWin] = useState<Window>(null)
  const unit = bench.now, mix = useMemo(() => mixOf(app, bench.picks), [bench.picks]), pinned = useMemo(() => !!unit && !!onBoard(board, unit), [board, unit])

  // ---- saving
  const saved = useRef(board), newer = useRef(!!first.newer)
  /** Changes the board and saves it. False, with something told, when it is not saved. */
  const setBoard = useCallback((next: (b: Saved) => Saved): boolean => {
    if (newer.current) { tell({ text: NEWER }); return false }
    const b = next(saved.current)
    if (b === saved.current) return true
    saved.current = b
    setSaved(b)
    const ok = saveBoard(b)
    if (!ok) tell({ text: NOT_SAVED })
    return ok
  }, [])
  useEffect(() => { savePicks(bench.picks) }, [bench.picks])
  useEffect(() => {
    const d = document.documentElement
    if (settings.theme) d.dataset.theme = settings.theme; else delete d.dataset.theme
    saveSettings(settings)
  }, [settings])
  // Another tab changed the board: show that one.
  useEffect(() => {
    const other = (e: StorageEvent): void => { if (e.key !== BOARD_KEY) return; const l = load(); newer.current = !!l.newer; if (!l.newer) { saved.current = l.board; setSaved(l.board) } if (l.said) tell({ text: l.said }) }
    addEventListener('storage', other)
    return () => removeEventListener('storage', other)
  }, [])
  useEffect(() => { if (!told) return; const t = setTimeout(() => tell(null), told.back ? 15000 : 7000); return () => clearTimeout(t) }, [told])

  // ---- where you are
  const go = useCallback((v: View, ref?: string | null): void => { location.hash = ref ? `${v}/${ref}` : v }, [])
  useEffect(() => {
    const moved = (): void => setPlace(old => { const next = place(); if (next.view !== old.view) scrollTo(0, 0); return next })
    addEventListener('hashchange', moved)
    return () => removeEventListener('hashchange', moved)
  }, [])
  useEffect(() => { document.title = view === 'forge' && unit ? `${unit.card.text.name}, Unit Forge` : `${NAMES[view]}, Unit Forge` }, [view, unit])
  // The side of the unit paints the Forge. The other screens are plain.
  const flavour = unit && view === 'forge' ? partsOf(unit.card).flavour : 'dummy'
  useEffect(() => { document.body.dataset.side = flavour }, [flavour])

  // ---- the realism section: undefined until it is opened, null while it loads, false when it did not load
  const [real, setReal] = useState<Real | null | false>()
  const getReal = (): void => { setReal(null); void realism().then(setReal) }
  useEffect(() => { if (view === 'realism' && real === undefined) getReal() }, [view])

  // ---- what the buttons do
  // The unit falls apart, and then the dice are thrown: that can take a moment.
  const [rolling, setRolling] = useState(false), thrown = useRef(false)
  const roll = useCallback(() => {
    if (thrown.current) return
    thrown.current = true
    setRolling(true)
    setTimeout(() => { setBench(b => rollUnit(app, b, newSeed())); setRolling(false); thrown.current = false }, calm() ? 0 : 130)
  }, [])
  useEffect(() => { if (bench.said) tell({ text: bench.said }) }, [bench])
  const pinNow = useCallback(() => { if (unit) setBoard(b => pin(b, unit, rightNow())) }, [unit])
  const open = useCallback((ref: Ref | null) => go('library', ref), [])
  const openThing = useCallback((id: string | null) => go('realism', id), [])
  const openCard = useCallback((id: string) => { const c = cardOf(saved.current, id); if (c) { setBench(b => loadUnit(b, unitFrom(c.card))); go('forge') } }, [])
  const editCard = useCallback((id: string) => setWin({ kind: 'edit', id }), [])
  const editUnit = (): void => {
    if (!unit) return
    if (!pinned && setBoard(b => pin(b, unit, rightNow()))) tell({ text: 'It is on your board now, so that your changes are kept.' })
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
    const ok = setBoard(b => { const next = change(edit(app.gen, b, id, c.edits, at), id, { tags: c.tags, notes: c.notes }, at); return copy ? duplicate(next, id, rightNow()) : next })
    const now = cardOf(saved.current, id)
    if (mine && now) setBench(b => ({ ...b, now: unitFrom(now.card) }))
    setWin(null)
    if (copy && ok) tell({ text: 'The copy is right under the card on your board.' })
  }
  const takeOff = (id: string): void => {
    const back = cardOf(saved.current, id)
    setWin(null)
    if (!back || newer.current) return
    const ok = setBoard(b => remove(b, id, new Date().toISOString()))
    tell({ text: `${back.card.text.name} is off your board.${ok ? '' : ` ${NOT_SAVED}`}`, back })
    focusOn('.told-low button')
  }

  /** The cards that are picked to compare. One that leaves the board is left out. */
  const [picked, setPicked] = useState<string[]>([]), side = picked.filter(id => cardOf(board, id))
  const pickSide = (id: string): void => {
    if (side.includes(id)) setPicked(side.filter(x => x !== id))
    else if (side.length < COMPARE) setPicked([...side, id])
    else tell({ text: 'Three is the most to compare. Take one out first.' })
  }

  const flipPrint = (): void => setSettings(s => ({ ...s, blueprint: !s.blueprint }))

  // ---- keys
  const keys = useRef<Record<string, () => void>>({})
  keys.current = {
    1: () => go('forge'), 2: () => go('library', opened), 3: () => go('realism', thing), 4: () => go('board'),
    ...(view === 'forge' ? { r: roll, u: () => setBench(undo), p: pinNow, b: flipPrint } : {}),
  }
  useEffect(() => {
    const press = (e: KeyboardEvent): void => {
      if (keysWait(e)) return
      keys.current[e.key.toLowerCase()]?.()
    }
    addEventListener('keydown', press)
    return () => removeEventListener('keydown', press)
  }, [])

  const device = useMedia('(prefers-color-scheme: dark)'), dark = settings.theme ? settings.theme === 'dark' : device
  const editing = win?.kind === 'edit' ? cardOf(board, win.id) : undefined
  return (
    <>
      <header class="top">
        <b class="logo">Unit Forge</b>
        <nav aria-label="Screens">{VIEWS.map((v, i) => <button key={v} type="button" aria-current={view === v ? 'page' : undefined} title={`Key: ${i + 1}`} onClick={() => go(v, v === 'library' ? opened : v === 'realism' ? thing : null)}>{NAMES[v]}{v === 'board' && board.cards.length ? <span class="n"> {board.cards.length}</span> : null}</button>)}</nav>
        {view === 'forge' && studio.stage ? <button type="button" class="print-on" aria-pressed={settings.blueprint} aria-label="Blueprint" title="A matte blueprint under the unit, on or off. Key: B" onClick={flipPrint}><Icon n="grid" /><span>Blueprint</span></button> : null}
        <button type="button" class="round theme" aria-label={dark ? 'Light mode' : 'Dark mode'} title={dark ? 'Light mode' : 'Dark mode'} onClick={() => setSettings({ ...settings, theme: dark ? 'light' : 'dark' })}><Icon n={dark ? 'sun' : 'moon'} /></button>
      </header>
      <main>
        <Forge app={app} bench={bench} setBench={setBench} active={view === 'forge'} dark={dark} blueprint={settings.blueprint} rolling={rolling} roll={roll} pinned={pinned} onPin={pinNow} onEdit={editUnit} />
        <Library app={app} lib={lib} active={view === 'library'} opened={opened} open={open} mix={mix} onMix={toggle} />
        {real === undefined ? null : <Realism real={real} active={view === 'realism'} opened={thing} open={openThing} openUnit={open} retry={getReal} />}
        <Board app={app} board={board} setBoard={setBoard} active={view === 'board'} open={openCard} edit={editCard} compared={side} compare={pickSide} onExport={() => setWin({ kind: 'exchange' })} onForge={() => go('forge')} />
      </main>
      <div class={`low${view === 'forge' ? ' up' : ''}`}>
        {told ? <p class="told-low" role="status">{told.text}{told.back ? <button type="button" class="btn quiet" onClick={() => { const { back } = told; tell(null); if (back) { setBoard(b => putBack(b, back, new Date().toISOString())); focusOn(`[data-id="${CSS.escape(back.card.id)}"] button`) } }}>Undo</button> : null}</p> : null}
        {mix.length && view === 'library' ? (
          <div class="tray"><p><b>Remix:</b> {mix.map(r => nameOf(app, r)).join(' + ')}{mix.length < 2 ? '. Pick one more.' : ''}</p>
            <button type="button" class="btn main" disabled={mix.length < 2} onClick={mixNow}>Mix them</button><button type="button" class="btn quiet" onClick={() => setBench(emptyMix)}>Clear</button></div>
        ) : null}
        {side.length && view === 'board' ? (
          <div class="tray"><p><b>Compare:</b> {side.map(id => cardOf(board, id)?.card.text.name).join(' + ')}{side.length < 2 ? '. Pick one more.' : ''}</p>
            <button type="button" class="btn main" disabled={side.length < 2} onClick={() => setWin({ kind: 'compare', ids: side })}>Compare them</button><button type="button" class="btn quiet" onClick={() => setPicked([])}>Clear</button></div>
        ) : null}
      </div>
      {editing ? <EditCard key={editing.card.id} app={app} saved={editing} onClose={() => setWin(null)} onSave={c => keep(editing.card.id, c, false)} onCopy={c => keep(editing.card.id, c, true)} onRemove={() => takeOff(editing.card.id)} /> : null}
      {win?.kind === 'compare' ? <Compare app={app} cards={win.ids.flatMap(id => cardOf(board, id) ?? [])} onClose={() => setWin(null)} /> : null}
      {win?.kind === 'exchange' ? <Exchange app={app} board={board} onClose={() => setWin(null)} onImport={other => {
        const r = addBoard(saved.current, other, new Date().toISOString())
        const ok = setBoard(() => r.board)
        return newer.current ? NEWER : `${r.added} card${r.added === 1 ? '' : 's'} added.${r.known ? ` ${r.known} already on your board.` : ''}${ok ? '' : ` ${NOT_SAVED}`}`
      }} /> : null}
    </>
  )
}
