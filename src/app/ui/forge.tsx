// The Forge: the choices, the unit on the test range, and everything that is on it.
import { useEffect, useMemo, useRef, useState } from 'preact/hooks'
import { partsOf } from '../../core/render-card.ts'
import type { Fit } from '../../core/workshop.ts'
import {
  emptyMix, isOwn, keepLock, keepPart, letGo, refit, rollUnit, ruledOut, setGuns, setHand, setParts, setSelf, strip, surpriseMix, swapOwn, takeCard, takeChoice, thingIn, undo,
  type Bench, type Lock, type MixLine, type Picks, type Unit,
} from '../bench.ts'
import { aboardText, bodyRows, costText, emptyPlaces, kindText, lower, mixText, numbersOf, partTile, realUnitsOf, tilesOf, totalText, unitText, type Tile } from '../card-view.ts'
import { choicesOf, type AppData } from '../data.ts'
import { drawPart, unitOf } from '../drawing/draw.ts'
import { works } from '../drawing/gear.ts'
import { makeRange, type Range } from '../drawing/range.ts'
import type { DrawnUnit } from '../drawing/types.ts'
import { newSeed, type Look } from '../store.ts'
import { Canvas, CopyButton, focusOn } from './bits.tsx'
import { Picker } from './picker.tsx'

/** Changes the bench: with a new one, or with what makes one of the bench as it is. */
export type SetBench = (next: Bench | ((b: Bench) => Bench)) => void

const WILD = ['', '1, plain', '2, mostly plain', '3, surprises', '4, rare parts', '5, no limits']
const GIVES: [string, string][] = [['', 'Anything'], ['body', 'Its body'], ['weapon', 'Its main gun'], ['ability', 'One ability'], ['body+weapon', 'Body and main gun'], ['body+ability', 'Body and one ability'], ['weapon+ability', 'Main gun and one ability']]
const NTH = ['Unit or ability 1', 'Unit or ability 2', 'Unit or ability 3']

function Choices({ app, bench, setBench, roll }: { app: AppData; bench: Bench; setBench: SetBench; roll: () => void }) {
  const { picks } = bench, [wide] = useState(() => matchMedia('(min-width: 901px)').matches), [mixing] = useState(() => wide || picks.mix.some(l => l.text))
  // On a small screen the choices are a panel over the page, which this opens.
  const [open, setOpen] = useState(false)
  const pick = (more: Partial<Picks>): void => setBench(b => ({ ...b, picks: { ...b.picks, ...more } }))
  const mix = (i: number, more: Partial<MixLine>): void => setBench(b => ({ ...b, picks: { ...b.picks, mix: b.picks.mix.map((l, n) => (n === i ? { ...l, ...more } : l)) } }))
  const Choice = ({ of, name, list, any, full = false }: { of: 'tier' | 'class' | 'role'; name: string; list: string; any: string; full?: boolean }) => (
    <label class={full ? 'full' : ''}>{name}
      <select value={picks[of]} onChange={e => pick({ [of]: e.currentTarget.value })}>
        <option value="">{any}</option>{choicesOf(app, list).map(o => <option key={o.id} value={o.id} disabled={ruledOut(app, picks, of, o.id)}>{o.label}</option>)}
      </select>
    </label>
  )
  const number = (x: string): number | null => (x === '' ? null : Number(x))
  return (
    <form class={`slip${open ? ' open' : ''}`} onSubmit={e => { e.preventDefault(); roll(); if (open) scrollTo(0, 0) }}>
      <div class="rollrow">
        <button class="roll" type="submit" title="Key: R">Roll</button>
        <button type="button" class="choices" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Close' : 'Choices'}</button>
        <button type="button" disabled={!bench.past.length} title="Key: U" onClick={() => setBench(undo)}>Previous</button>
      </div>
      <fieldset class="sides"><legend>Side</legend><div>
        {[{ id: '', label: 'Any' }, ...choicesOf(app, 'faction-flavours')].map(s => (
          <button key={s.id} type="button" data-side={s.id} aria-pressed={picks.flavour === s.id} onClick={() => pick({ flavour: s.id })}>{s.label}</button>
        ))}
      </div></fieldset>
      <div class="pair">
        {Choice({ of: 'tier', name: 'Tier', list: 'tiers', any: 'Any tier' })}
        {Choice({ of: 'class', name: 'Class', list: 'classes', any: 'Any class' })}
        {Choice({ of: 'role', name: 'Role', list: 'roles', any: 'Any role', full: true })}
        <label class="full">How wild: <b>{WILD[picks.spice]}</b><input type="range" min="1" max="5" value={picks.spice} onInput={e => pick({ spice: Number(e.currentTarget.value) })} /></label>
      </div>
      <details open={wide}><summary>Workshop</summary><div class="pair">
        <label class="full">Extra parts: <b>{picks.parts}</b>
          <input type="range" min={app.shop.rules.parts.min} max={app.shop.rules.parts.max} value={picks.parts} onInput={e => { const n = Number(e.currentTarget.value); setBench(b => setParts(app, b, n)) }} />
        </label>
        <label>Extra guns
          <select value={picks.guns ?? ''} onChange={e => { const n = number(e.currentTarget.value); setBench(b => setGuns(app, b, n)) }}>
            <option value="">Any</option><option value="0">None</option>{[1, 2, 3, 4].map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
        <label>Who fires them
          <select value={picks.self ?? ''} onChange={e => { const n = number(e.currentTarget.value); setBench(b => setSelf(app, b, n)) }}>
            <option value="">They fire alone</option><option value="3">3 fire alone</option><option value="2">2 fire alone</option><option value="1">1 fires alone</option><option value="0">You fire them</option>
          </select>
        </label>
        <label>Parts match
          <select value={picks.fit} onChange={e => pick({ fit: e.currentTarget.value as Fit })}><option value="free">Not needed</option><option value="mixed">Some of them</option><option value="best">All of them</option></select>
        </label>
        <label>Team leader
          <select value={picks.leader ? 'on' : ''} onChange={e => pick({ leader: e.currentTarget.value === 'on' })}><option value="">No</option><option value="on" disabled={ruledOut(app, picks, 'leader', 'on')}>{picks.tier === 't1' ? 'From tier 2' : 'Yes'}</option></select>
        </label>
      </div></details>
      <details open={mixing}><summary>Remix</summary>
        {picks.mix.map((l, i) => {
          const fixed = thingIn(app, l)?.startsWith('pattern:')
          return (
            <div class="src" key={i}>
              <label>{NTH[i]}<input type="search" list="things" autocomplete="off" placeholder={i < 2 ? 'Type a name' : 'Not needed'} value={l.text} onInput={e => mix(i, { text: e.currentTarget.value })} /></label>
              <label>Take from it<select aria-label={`Take from ${l.text || NTH[i]}`} value={fixed ? '' : l.gives} disabled={!!fixed} onChange={e => mix(i, { gives: e.currentTarget.value })}>{GIVES.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
            </div>
          )
        })}
        <div class="mixdo">
          <button type="button" onClick={() => setBench(b => rollUnit(app, surpriseMix(app, b), newSeed()))}>Random remix</button>
          <button type="button" onClick={() => setBench(emptyMix)}>Clear</button>
        </div>
        <datalist id="things">{app.things.map(t => <option key={t.ref} value={t.name} />)}</datalist>
      </details>
      <p class="hotkeys"><kbd>R</kbd> rolls, <kbd>U</kbd> goes back, <kbd>P</kbd> pins it to the board, <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> switch screens.</p>
    </form>
  )
}

/** The unit on the test range. It stops driving itself when you take over. */
function Stage({ app, unit, drawn, look, active, rangeRef }: { app: AppData; unit: Unit; drawn: DrawnUnit; look: Look; active: boolean; rangeRef: { current: Range | null } }) {
  const canvas = useRef<HTMLCanvasElement>(null), [auto, setAuto] = useState(true)
  const { card, build } = unit, { primary, secondary } = partsOf(card).armament
  useEffect(() => {
    if (!canvas.current) return
    const r = rangeRef.current = makeRange(canvas.current)
    r.onmode = setAuto
    return () => r.stop()
  }, [])
  useEffect(() => {
    const way = build.parts.find(p => p.at === 'action'), kind = app.gen.patterns.find(p => p.id === partsOf(card).signature.pattern)?.category
    rangeRef.current?.set(drawn, { main: primary?.family, second: secondary?.family, fire: way?.fire, action: way?.id, reach: primary?.range, reach2: secondary?.range, signature: kind, signatureName: card.text.signature.name, slower: build.cost.speed })
  }, [drawn])
  useEffect(() => { if (!active && rangeRef.current && !rangeRef.current.auto) rangeRef.current.mode(true) }, [active])
  // In one look the slab lies over the range: then the unit keeps to what is free.
  useEffect(() => {
    const slab = canvas.current?.closest('.folder')?.querySelector<HTMLElement>('.slab')
    if (!slab) return
    const side = (): void => { if (rangeRef.current) rangeRef.current.left = getComputedStyle(slab).position === 'absolute' ? slab.offsetWidth - 30 : 0 }
    side()
    const o = new ResizeObserver(side)
    o.observe(slab)
    return () => o.disconnect()
  }, [look])
  const touch = useMemo(() => matchMedia('(pointer: coarse)').matches, [])
  return (
    <div class="stage">
      <canvas ref={canvas} tabIndex={0} aria-label="Test range: the unit seen from above. Click to drive it. W, A, S and D drive, the mouse aims, the left button fires, the right button fires the second gun, Q uses the signature, Escape stops." />
      <div class={`drive${auto ? '' : ' on'}`}>
        <p>{auto ? 'It drives itself.' : touch ? 'Press to aim and fire. Press far away to drive there.' : `WASD drives, mouse aims, left fires${secondary ? ', right: second gun' : ''}. Esc stops.`}</p>
        <button type="button" onClick={() => rangeRef.current?.sig()}>Q: {card.text.signature.name}</button>
        <button type="button" class="main" onClick={() => rangeRef.current?.mode(!rangeRef.current.auto)}>{auto ? 'Drive it' : 'Let it drive itself'}</button>
      </div>
    </div>
  )
}

/** One thing on the unit, with what can be done to it. */
function PartTile({ tile: t, drawn, children, kept = false }: { tile: Tile; drawn: DrawnUnit; children: preact.ComponentChildren; kept?: boolean }) {
  return (
    <article class={`part${t.at === 'twist' ? ' twist' : ''}${kept ? ' kept' : ''}`} data-at={t.at}>
      <div class="pic">
        {t.big ? <div class="big" aria-hidden="true">{t.big}</div> : <Canvas of={drawn} draw={c => drawPart(c, drawn, t.at)} width={580} height={256} />}
        <span class="where">{t.where}</span>{t.part && works(t.part) ? <span class="live">Works on the range</span> : null}
      </div>
      <div class="txt">
        <h4>{t.name}</h4>
        {t.cost ? <p class="cost">{costText(t.cost)}</p> : null}
        <p>{t.does}</p>
        {t.but ? <p class="but"><b>In a fight:</b> {lower(t.but)}</p> : null}
        {t.more ? <p class="but">{t.more}</p> : null}
      </div>
      <div class="acts2">{children}</div>
    </article>
  )
}

function Parts({ app, bench, unit, drawn, setBench, openPicker }: { app: AppData; bench: Bench; unit: Unit; drawn: DrawnUnit; setBench: SetBench; openPicker: (at: string) => void }) {
  const tiles = useMemo(() => tilesOf(app, unit), [unit]), empty = useMemo(() => emptyPlaces(app, unit), [unit]), total = totalText(app, unit)
  const isKept = (t: Tile): boolean => (t.lock ? bench.locked.includes(t.lock) : bench.kept.includes(t.at))
  const loose = unit.build.parts.some(p => p.at !== 'action' && !bench.kept.includes(p.at))
  const buttons = (t: Tile) => {
    const keep = <button type="button" aria-pressed={isKept(t)} aria-label={`Keep: ${t.name}`} onClick={() => setBench(b => (t.lock ? keepLock(b, t.lock) : keepPart(b, t.at)))}>{isKept(t) ? 'Kept' : 'Keep'}</button>
    const pick = (at: string, what = t.name) => <button type="button" aria-label={`Pick: ${what}`} onClick={() => openPicker(at)}>Pick</button>
    const swap = (at: string, what = t.name) => <button type="button" aria-label={`Swap: ${what}`} onClick={() => setBench(b => (isOwn(at) ? swapOwn(app, b, at, newSeed) : refit(app, b, at)))}>Swap</button>
    if (t.own) return (
      <>
        <div class="do">{t.fires ? <span>Gun</span> : null}{pick(t.own)}{swap(t.own)}{keep}</div>
        {t.fires ? <div class="do"><span>Fires</span>{pick('action', 'how it fires')}{swap('action', 'how it fires')}</div> : null}
      </>
    )
    if (!t.part) return <div class="do">{keep}</div>
    const hand = !!t.part.hand
    return (
      <>
        {t.part.kind === 'gun' ? (
          <div class="who" role="group" aria-label="Who fires it">
            <button type="button" aria-pressed={!hand} onClick={() => setBench(b => setHand(app, b, t.at, false))}>It fires itself</button>
            <button type="button" aria-pressed={hand} onClick={() => setBench(b => setHand(app, b, t.at, true))}>You fire it</button>
          </div>
        ) : null}
        <div class="do">{pick(t.at)}{swap(t.at)}{keep}<button type="button" class="off" aria-label={`Take off: ${t.name}`} onClick={e => { const el = e.currentTarget.closest('.part'); focusOn(el?.nextElementSibling?.querySelector('.off'), el?.previousElementSibling?.querySelector('.off'), '.empty button'); setBench(b => refit(app, b, t.at, null)) }}>✕</button></div>
      </>
    )
  }
  return (
    <>
      <div class="lead">Pick a part from the list, swap it for a surprise, or take it off. Keep the ones you like, then roll: they stay and the rest is new.{' '}
        {bench.locked.length || bench.kept.length ? <button type="button" class="lock" onClick={() => setBench(letGo)}>Stop keeping them</button> : null}{' '}
        <button type="button" class="lock" disabled={!loose} onClick={() => setBench(b => strip(app, b))}>Take all parts off</button>
      </div>
      <p class="total"><b>{total.cost}</b> {total.price}</p>
      <div class="bench">{tiles.map(t => <PartTile key={t.at} tile={t} drawn={drawn} kept={isKept(t)}>{buttons(t)}</PartTile>)}</div>
      <div class="empty">
        <span>{empty.length ? 'Still empty:' : 'Every place on this unit is taken.'}</span>
        {empty.map(p => <button key={p.at} type="button" onClick={() => openPicker(p.at)}>+ {p.name}</button>)}
      </div>
    </>
  )
}

function Fight({ app, unit, drawn, setBench }: { app: AppData; unit: Unit; drawn: DrawnUnit; setBench: SetBench }) {
  const { build } = unit, tiles = useMemo(() => tilesOf(app, unit), [unit])
  const name = (at: string): string => tiles.find(t => t.at === at)?.name ?? ''
  return (
    <>
      <div class="duo">
        <div><h3>One fight</h3><ol class="fight">{build.fight.map((f, i) => <li key={i}><span>{f.text}</span></li>)}</ol></div>
        <div><h3>How it fits together</h3><ul class="links">
          {build.links.map((l, i) => <li key={i} data-from={l.from}>{l.text}<small>{name(l.from)} + {name(l.to)}</small></li>)}
          {build.links.length ? null : <li>These parts each do their own job. Swap one to look for a match.</li>}
        </ul></div>
      </div>
      {build.choice.length ? <h3>At the first rank, pick one</h3> : null}
      <div class="pickone">{build.choice.map((p, i) => {
        const u = unitOf(unit.card, { parts: [...build.parts.filter(x => x.at !== p.at), p] }, app.shop.words)
        return <PartTile key={p.id} tile={partTile(p)} drawn={u}><div class="do"><button type="button" aria-label={`Fit it now: ${p.name}`} onClick={() => setBench(b => takeChoice(app, b, i))}>Fit it now</button></div></PartTile>
      })}</div>
    </>
  )
}

function Matchups({ app, unit: { card, build } }: { app: AppData; unit: Unit }) {
  const lines = (xs: readonly { ref: string; why: string }[]) => xs.map((x, i) => <li key={i}><b>{app.words.link(x.ref)}.</b> {x.why}</li>)
  return (
    <div class="trio">
      <div><h3>Good at</h3><ul class="beat">{card.matchups.strengths.length ? lines(card.matchups.strengths) : <li>Nothing stands out.</li>}</ul></div>
      <div><h3>Bad at</h3><ul class="beat">{lines(card.matchups.weaknesses)}</ul></div>
      <div><h3>How to beat it</h3><ul class="beat">{[...build.holes, ...card.matchups.counterplay].map((x, i) => <li key={i}>{x}</li>)}{lines(card.matchups.countered_by)}</ul></div>
    </div>
  )
}

function Plays({ app, unit }: { app: AppData; unit: Unit }) {
  const t = unit.card.text, h = t.how_it_plays, seats = new Set(h.controls.map(c => c.seat)).size > 1, [open, setOpen] = useState(false), layer = useRef<HTMLDivElement>(null)
  useEffect(() => { if (open) layer.current?.scrollIntoView({ block: 'nearest' }) }, [open])
  const real = useMemo(() => realUnitsOf(app, unit), [unit])
  const texts: [string, string][] = [['You play it', h.as_user], ['You face it', h.as_target], ['Your teammates', h.teammates], ['What everyone sees', h.tells], [`Team play: ${app.words.label('team-play-hooks', t.team_play_hook.hook).toLowerCase()}`, t.team_play_hook.text]]
  return (
    <>
      <ul class="keys">{h.controls.map((c, i) => <li key={i}><kbd>{c.input}</kbd>{c.action}{seats ? ` (${app.words.label('seat-roles', c.seat).toLowerCase().split(' /')[0]})` : ''}</li>)}</ul>
      <div class="plays">{texts.map(([title, text]) => <p key={title}><b>{title}</b>{text}</p>)}</div>
      <div class={`real${open ? ' open' : ''}`} onMouseLeave={() => setOpen(false)}>
        <button type="button" aria-describedby="real-units" onClick={() => setOpen(!open)}>Real units behind this one</button>
        <div class="layer" id="real-units" role="tooltip" ref={layer}>
          {real.length ? real.map(r => <div key={r.title}><h4>{r.title}</h4><ul>{r.units.map(u => <li key={u}>{u}</li>)}</ul></div>) : <h4>No real unit is recorded for this one.</h4>}
        </div>
      </div>
    </>
  )
}

function Body({ app, bench, unit, setBench }: { app: AppData; bench: Bench; unit: Unit; setBench: SetBench }) {
  const [seed, setSeed] = useState(unit.seed)
  useEffect(() => setSeed(unit.seed), [unit])
  const keep = (lock: Lock, name: string) => <button type="button" class="lock" aria-label={`Keep: ${name}`} aria-pressed={bench.locked.includes(lock)} onClick={() => setBench(b => keepLock(b, lock))}>{bench.locked.includes(lock) ? 'Kept' : 'Keep'}</button>
  return (
    <>
      <dl class="rows">{bodyRows(app, unit).map((r, i) => (
        <div class="row" key={i}><dt>{r.name}</dt><dd><b>{r.value}</b>{r.more.map(m => <small key={m}>{m}</small>)}</dd>{r.lock ? keep(r.lock, r.name) : <i />}</div>
      ))}</dl>
      <form class="seed" onSubmit={e => { e.preventDefault(); const s = seed.trim(); if (s) setBench(b => rollUnit(app, b, s, { fresh: true })) }}>
        <label>Get an exact unit back with its seed and the same choices<input type="text" autocomplete="off" maxLength={80} value={seed} onInput={e => setSeed(e.currentTarget.value)} /></label>
        <button type="submit">Roll this seed</button>
      </form>
    </>
  )
}

const TABS = [['parts', 'Parts'], ['fight', 'One fight'], ['match', 'Good and bad'], ['play', 'How it plays'], ['body', 'Body and seed']] as const
type Tab = (typeof TABS)[number][0]

export interface ForgeProps {
  app: AppData; bench: Bench; setBench: SetBench; look: Look; active: boolean
  roll: () => void
  pinned: boolean
  onPin: () => void
  onEdit: () => void
}
export function Forge({ app, bench, setBench, look, active, roll, pinned, onPin, onEdit }: ForgeProps) {
  const [tab, setTab] = useState<Tab>('parts'), [picking, setPicking] = useState<string | null>(null)
  const range = useRef<Range | null>(null), unit = bench.now
  // Another screen, by the back button: the list must not stay open where nobody can see it.
  useEffect(() => { if (!active) setPicking(null) }, [active])
  const drawn = useMemo(() => (unit ? unitOf(unit.card, unit.build, app.shop.words) : null), [unit])
  /** The part under the pointer, or with the focus, lights up on the range. */
  const light = (e: Event): void => { const el = (e.target as Element).closest<HTMLElement>('[data-at], [data-from]'); if (range.current) range.current.only = el?.dataset.at ?? el?.dataset.from ?? null }
  const step = (e: KeyboardEvent): void => {
    const by = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0, i = TABS.findIndex(t => t[0] === tab)
    const next = TABS[(i + by + TABS.length) % TABS.length]
    if (by && next) { setTab(next[0]); document.getElementById(`tab-${next[0]}`)?.focus() }
  }
  return (
    <section class="view forge" aria-label="Forge" hidden={!active}>
      <Choices app={app} bench={bench} setBench={setBench} roll={roll} />
      {unit && drawn ? (
        <div class="unit">
          <div class="folder">
            <Stage app={app} unit={unit} drawn={drawn} look={look} active={active} rangeRef={range} />
            <div class="slab">
              <p class="kind">{kindText(app, unit)}</p>
              <h2>{unit.card.text.name}</h2>
              <p>{unit.build.pitch}</p>
              <p>{aboardText(unit) || 'Nothing added yet. Pick parts below.'}</p>
              {mixText(app, unit) ? <p>{mixText(app, unit)}</p> : null}
              <dl class="nums">{numbersOf(app, unit).map(n => <div key={n.of}><dt>{n.of}</dt><dd>{n.value}</dd></div>)}</dl>
              <div class="acts">
                <button type="button" class="main" title="Key: P" disabled={pinned} onClick={onPin}>{pinned ? 'On your board' : 'Pin to the board'}</button>
                <button type="button" onClick={onEdit}>Edit by hand</button>
                <CopyButton text={() => unitText(app, unit)}>Copy as text</CopyButton>
              </div>
            </div>
          </div>
          <div class="tabs" role="tablist" aria-label="About this unit" onKeyDown={step}>
            {TABS.map(([id, name]) => <button key={id} id={`tab-${id}`} type="button" role="tab" aria-selected={tab === id} aria-controls="tab-sheet" tabIndex={tab === id ? 0 : -1} onClick={() => setTab(id)}>{name}</button>)}
          </div>
          <div class="sheet" id="tab-sheet" role="tabpanel" aria-labelledby={`tab-${tab}`} onPointerOver={light} onFocusIn={light} onPointerLeave={() => { if (range.current) range.current.only = null }}>
            {tab === 'parts' ? <Parts app={app} bench={bench} unit={unit} drawn={drawn} setBench={setBench} openPicker={setPicking} />
              : tab === 'fight' ? <Fight app={app} unit={unit} drawn={drawn} setBench={setBench} />
              : tab === 'match' ? <Matchups app={app} unit={unit} />
              : tab === 'play' ? <Plays app={app} unit={unit} />
              : <Body app={app} bench={bench} unit={unit} setBench={setBench} />}
          </div>
          {picking && active ? <Picker key={picking} app={app} unit={unit} at={picking} selfFires={bench.picks.self !== 0} onClose={() => setPicking(null)}
            onPick={p => { setPicking(null); setBench(b => ('card' in p ? takeCard(app, b, p.at, p.card) : refit(app, b, picking, p.part))) }} /> : null}
        </div>
      ) : null}
    </section>
  )
}
