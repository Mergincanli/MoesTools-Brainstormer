// The right side of the Forge: a tile for everything on the unit, and the list for the place that is open.
import { useEffect, useMemo, useRef, useState } from 'preact/hooks'
import { keepLock, keepPart, letGo, refit, setHand, strip, type Bench } from '../bench.ts'
import { costText, lower, totalText, unitPrice } from '../card-view.ts'
import type { AppData } from '../data.ts'
import { unitOf } from '../drawing/draw.ts'
import type { DrawnUnit } from '../drawing/types.ts'
import { emptySlots, optionsFor, slotsOf, sorted, wayOf, type Option, type Slot, type Sort } from '../slots.ts'
import { newSeed } from '../store.ts'
import { focusOn, Icon, Pic } from './bits.tsx'
import type { SetBench } from './forge.tsx'

/** The name of a place in the drawing. */
const pictured = (at: string): string => (at === 'primary' ? 'action' : at)
/** A signature, a way to fire and a rule-breaker cannot be seen on the unit. */
const seen = (at: string): boolean => at !== 'signature' && at !== 'action' && at !== 'twist'
const keep = (s: Slot) => (b: Bench): Bench => (s.lock ? keepLock(b, s.lock) : keepPart(b, s.at))

export function KeepButton({ slot: s, setBench }: { slot: Slot; setBench: SetBench }) {
  return <button type="button" class="keep" aria-pressed={s.kept} aria-label={`Keep ${s.name}`} title={s.kept ? 'It stays. Press to let the next roll change it' : 'Keep it for the next roll'} onClick={() => setBench(keep(s))}><Icon n={s.kept ? 'lock' : 'open'} s={18} /></button>
}

interface TileProps { slot: Slot; drawn: DrawnUnit; big?: boolean; busy: boolean; setBench: SetBench; onOpen: (at: string) => void; onDice: (at: string) => void; light: (tag: string | null) => void }
function Tile({ slot: s, drawn, big = false, busy, setBench, onOpen, onDice, light }: TileProps) {
  const gun = s.part?.kind === 'gun'
  return (
    <div class={`tile${big ? ' big' : ''}${s.kept ? ' kept' : ''}${busy ? ' busy' : ''}`} data-at={s.at} onPointerEnter={() => light(s.tag)} onPointerLeave={() => light(null)}>
      <button type="button" class="face" aria-label={`${s.where}: ${s.name}. Choose another`} onClick={() => onOpen(s.at)}>
        {seen(s.at) ? <Pic of={drawn} at={pictured(s.at)} size={big ? 220 : 150} /> : <span class="pic none" aria-hidden="true">!</span>}
        <small>{s.where}</small><strong>{s.name}</strong>
        {s.cost ? <em>{costText(s.cost)}</em> : null}
      </button>
      {gun ? <span class="who-fires" title={s.part?.hand ? 'You fire it' : 'It fires by itself'}><Icon n={s.part?.hand ? 'hand' : 'auto'} s={16} /></span> : null}
      <KeepButton slot={s} setBench={setBench} />
      <button type="button" class="die" title="Another one, by the dice" aria-label={`Another ${lower(s.where)}, by the dice`} onClick={() => onDice(s.at)}><Icon n="die" s={18} /></button>
    </div>
  )
}

/** How much another part changes. */
function Change({ now, then }: { now: { power: number; price: string }; then: Option }) {
  const d = then.power - now.power
  return (
    <span class="diff">
      {then.cost ? <em>{costText(then.cost)}</em> : null}
      {d ? <em class={d > 0 ? 'up' : 'down'}>{d > 0 ? '▲' : '▼'} {Math.abs(d)} power</em> : null}
      {then.price !== now.price ? <em>{then.price} price</em> : null}
      {then.pairs ? <em>Works with {then.pairs} part{then.pairs === 1 ? '' : 's'}</em> : null}
    </span>
  )
}

interface PickerProps {
  app: AppData; bench: Bench; slot: Slot; drawn: DrawnUnit; setBench: SetBench
  onOpen: (at: string) => void; onClose: () => void; onDice: (at: string) => void
  onPreview: (o: Option | null) => void
  onTake: (o: Option) => void
}
function Picker({ app, bench, slot: s, setBench, onOpen, onClose, onDice, onPreview, onTake }: PickerProps) {
  const [list, setList] = useState<Option[]>([]), [looking, setLooking] = useState(true), [round, setRound] = useState(1)
  const [words, setWords] = useState(''), [kind, setKind] = useState(''), [sort, setSort] = useState<Sort>('pairs')
  const met = useRef(new Set<string>()), box = useRef<HTMLDivElement>(null), start = useRef(bench)
  const byDice = !!s.lock, gun = s.part?.kind === 'gun' ? s.part : null, way = s.at === 'primary' || s.at === 'action' ? wayOf(bench) : null
  const unit = bench.now, now = useMemo(() => { const u = unit?.build; return { power: u?.power ?? 0, price: unit ? unitPrice(app, unit) : '' } }, [unit])
  // The dice look a few milliseconds at a time, so that the page stays quick.
  useEffect(() => {
    let on = true
    if (start.current.now !== bench.now) { met.current.clear(); setList([]) }
    start.current = bench
    const next = optionsFor(app, bench, s.at, { newSeed, met: met.current })
    const look = async (): Promise<void> => {
      setLooking(true)
      for (let done = false; on && !done;) {
        const end = performance.now() + 12, found: Option[] = []
        while (!done && performance.now() < end) { const r = next.next(); if (r.done) done = true; else if (r.value) found.push(r.value) }
        if (on && found.length) setList(l => [...l, ...found])
        await new Promise(r => setTimeout(r, 4))
      }
      if (on) setLooking(false)
    }
    void look()
    return () => { on = false }
  }, [round, bench.now, s.at])
  useEffect(() => { if (matchMedia('(min-width: 1001px)').matches) focusOn('.picker header button') }, [])
  const shown = useMemo(() => sorted(list, { words, kind, sort }), [list, words, kind, sort]), mixed = new Set(list.map(o => o.kind)).size > 1
  const price = useMemo(() => (unit ? totalText(app, unit) : null), [unit])
  return (
    <div class="picker">
      <header><button type="button" class="round" aria-label="Back to all parts" onClick={onClose}><Icon n="left" /></button><div><small>{s.where}</small><h2>{s.name}</h2></div>{s.empty || s.at === 'action' ? null : <KeepButton slot={s} setBench={setBench} />}</header>
      {way ? <div class="seg" role="group" aria-label="The main gun"><button type="button" aria-pressed={s.at === 'primary'} onClick={() => onOpen('primary')}>Which gun</button><button type="button" aria-pressed={s.at === 'action'} onClick={() => onOpen('action')}>How it fires</button></div> : null}
      {gun ? <div class="seg" role="group" aria-label="Who fires it"><button type="button" aria-pressed={!gun.hand} onClick={() => setBench(b => setHand(app, b, s.at, false))}>It fires itself</button><button type="button" aria-pressed={!!gun.hand} onClick={() => setBench(b => setHand(app, b, s.at, true))}>You fire it</button></div> : null}
      <div class="about"><p>{s.text}</p>{s.but ? <p>In a fight: {lower(s.but)}</p> : null}{s.more ? <p>{s.more}</p> : null}{s.cost ? <p><b>{costText(s.cost)}</b>{price ? `. ${price.cost}` : ''}</p> : null}</div>
      {byDice || s.empty && s.group === 'core' || list.length < 6 ? null : (
        <div class="find">
          <input type="search" autocomplete="off" aria-label="Find a part" placeholder="Find a part" value={words} onInput={e => { setWords(e.currentTarget.value); box.current?.scrollTo(0, 0) }} />
          {mixed ? <select aria-label="What to show" value={kind} onChange={e => setKind(e.currentTarget.value)}><option value="">All</option><option value="gun">Guns</option><option value="gear">Gear</option></select> : null}
          <select aria-label="What comes first" value={sort} onChange={e => setSort(e.currentTarget.value as Sort)}><option value="pairs">Best match</option><option value="price">Cheapest</option><option value="name">By name</option></select>
        </div>
      )}
      <div class="options" ref={box} onPointerLeave={() => onPreview(null)}>
        {shown.map(o => {
          const { now: u } = o.next
          return (
            <button key={o.key} type="button" class="option" onPointerEnter={e => { if (e.pointerType === 'mouse') onPreview(o) }} onFocus={e => { if (e.currentTarget.matches(':focus-visible')) onPreview(o) }} onBlur={() => onPreview(null)} onClick={() => onTake(o)}>
              {seen(s.at) && u && o.key !== 'nothing' ? <Pic of={unitOf(u.card, u.build, app.shop.words)} at={pictured(s.at)} size={150} /> : null}
              <span class="what"><strong>{o.name}</strong><span class="does">{o.text}</span>{o.but ? <span class="does but">{o.but}</span> : null}{o.more ? <span class="does">{o.more}</span> : null}<Change now={now} then={o} /></span>
            </button>
          )
        })}
        {looking ? <p class="soft" role="status">Looking for what fits…</p> : shown.length ? null : <p class="soft" role="status">{list.length ? 'Nothing here has that in it.' : 'Nothing else fits here on this unit.'}</p>}
        {(byDice || s.group === 'core') && s.at !== 'action' && !looking ? <button type="button" class="btn quiet" onClick={() => setRound(round + 1)}>Look for more</button> : null}
      </div>
      <footer>
        <button type="button" class="btn main" onClick={() => onDice(s.at)}><Icon n="die" /> Let the dice pick</button>
        {s.part && s.at !== 'action' ? <button type="button" class="btn quiet" onClick={() => { onClose(); setBench(b => refit(app, b, s.at, null)) }}>Take it off</button> : null}
      </footer>
    </div>
  )
}

export interface PartsProps extends Omit<PickerProps, 'slot'> {
  /** The place that the list is open for. */
  open: string | null
  /** The place where the dice are looking now. */
  busyAt: string | null
  light: (tag: string | null) => void
}
/** Free places that show before "more places". */
const FREE = 2
export function Parts({ open, busyAt, light, ...p }: PartsProps) {
  const { app, bench, drawn, setBench, onOpen, onDice } = p, slots = useMemo(() => slotsOf(app, bench), [bench]), empty = useMemo(() => emptySlots(app, bench), [bench.now]), [all, setAll] = useState(false)
  const slot = open === 'action' ? wayOf(bench) : slots.find(s => s.at === open) ?? empty.find(s => s.at === open)
  if (slot) return <aside class="parts open" aria-label={slot.where}><Picker key={slot.at} {...p} slot={slot} /></aside>
  const extra = slots.filter(s => s.group === 'extra'), core = slots.filter(s => s.group === 'core'), total = bench.now ? totalText(app, bench.now) : null
  const held = slots.filter(s => s.kept).length, tile = (s: Slot, big = false) => <Tile key={s.at} slot={s} drawn={drawn} big={big} busy={busyAt === s.at} setBench={setBench} onOpen={onOpen} onDice={onDice} light={light} />
  const free = all ? empty : empty.slice(0, FREE), add = (s: Slot) => <button key={s.at} type="button" class="add" data-at={s.at} aria-label={`Add: ${lower(s.where)}`} onClick={() => onOpen(s.at)}><Icon n="plus" /><small>{s.where}</small></button>
  return (
    <aside class="parts" aria-label="Parts">
      <div class="core">{core.map(s => tile(s, true))}</div>
      <h2>Extra parts</h2>
      {total && extra.length ? <p class="total"><b>{total.cost}</b> {total.price}</p> : <p class="total">Every part you add has its price.</p>}
      <div class="extra">{extra.map(s => tile(s))}{free.map(add)}{empty.length > free.length ? <button type="button" class="add" onClick={() => setAll(true)}><b>{empty.length - free.length}</b><small>more free place{empty.length - free.length > 1 ? 's' : ''}</small></button> : null}</div>
      <div class="acts">
        {held ? <button type="button" class="btn quiet" onClick={() => setBench(letGo)}><Icon n="open" s={18} /> Let go of all</button> : null}
        {extra.some(s => !s.kept) ? <button type="button" class="btn quiet" onClick={() => setBench(b => strip(app, b))}>Take the extra parts off</button> : null}
      </div>
    </aside>
  )
}
