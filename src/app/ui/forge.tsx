// The Forge: on the left what the unit is, on the right what it is made of, at the bottom the next roll, and the unit itself in the middle.
import { useEffect, useMemo, useRef, useState } from 'preact/hooks'
import { partsOf } from '../../core/render-card.ts'
import { loadUnit, undo, type Bench, type Unit } from '../bench.ts'
import { gaugesOf, kindText, mixText, type Gauge } from '../card-view.ts'
import type { AppData } from '../data.ts'
import { Field } from '../field/field.ts'
import { unitOf } from '../drawing/draw.ts'
import { drawWhole } from '../drawing/picture.ts'
import { makeRange, type Range } from '../drawing/range.ts'
import type { DrawnUnit } from '../drawing/types.ts'
import { placeOf, slotsOf, swapAt, tagOf, type Option, type Slot } from '../slots.ts'
import type { View } from '../stage.ts'
import { newSeed } from '../store.ts'
import { studio } from '../studio.ts'
import { About } from './about.tsx'
import { focusOn, Icon, keysWait, useMedia } from './bits.tsx'
import { Dock, type Panel } from './dock.tsx'
import { KeepButton, Parts } from './parts.tsx'

/** Changes the bench: with a new one, or with what makes one of the bench as it is. */
export type SetBench = (next: Bench | ((b: Bench) => Bench)) => void

/** What became another one, for the stage: the whole unit, or one part of it. */
function changed(old: Unit | null, now: Unit, was: DrawnUnit | null, is: DrawnUnit): { how: 'roll' | 'swap' | 'none'; tag?: string } {
  if (!old || !was || old.card.text.name !== now.card.text.name) return { how: 'roll' }
  const part = (u: DrawnUnit, at: string): string => { const p = u.parts.find(x => x.at === at); return p ? `${p.draw} ${p.id} ${p.barrel}` : '' }
  const tag = was.plan !== is.plan ? 'body' : was.base !== is.base ? 'drive' : was.main !== is.main ? 'main' : was.second !== is.second ? 'secondary' : is.parts.find(p => part(was, p.at) !== part(is, p.at))?.at
  return tag ? { how: 'swap', tag } : { how: 'none' }
}

/** The room that the panels take, so that the unit stands in the middle of what is left. */
const PADS = { phone: { left: 0, right: 0, top: 70, bottom: 74 }, small: { left: 250, right: 270, top: 60, bottom: 176 }, wide: { left: 330, right: 360, top: 60, bottom: 176 } }
/** The lines of the blueprint, by side: on the dark table and on the light one. */
const LINES: Record<string, { dark: string; light: string }> = { soviet: { dark: '#ffcf9a', light: '#a8392a' }, allied: { dark: '#bcd4ff', light: '#234fc4' }, empire: { dark: '#f3c9e6', light: '#86337f' } }

interface TableProps { app: AppData; unit: Unit; open: string | null; dark: boolean; blueprint: boolean; pad: keyof typeof PADS; rolling: boolean; onPart: (at: string) => void }
/** The table with the unit on it. */
function Table({ app, unit, open, dark, blueprint, pad, rolling, onPart }: TableProps) {
  const box = useRef<HTMLDivElement>(null), { stage } = studio, drawn = useMemo(() => unitOf(unit.card, unit.build, app.shop.words), [unit]), shown = useRef<{ unit: Unit; drawn: DrawnUnit } | null>(null)
  const press = useRef(onPart)
  press.current = onPart
  useEffect(() => {
    if (!stage || !box.current) return
    stage.hands = { onPart: tag => press.current(placeOf(tag)), onHover: tag => stage.light(tag) }
    return stage.attach(box.current)
  }, [])
  useEffect(() => stage?.setPad(PADS[pad]), [pad])
  useEffect(() => {
    if (shown.current?.unit === unit) return
    const c = changed(shown.current?.unit ?? null, unit, shown.current?.drawn ?? null, drawn)
    stage?.show(drawn, c.how, c.tag)
    if (!stage && box.current) {
      const flat = Object.assign(document.createElement('canvas'), { width: 900, height: 640 })
      drawWhole(flat, drawn)
      box.current.replaceChildren(flat)
    }
    shown.current = { unit, drawn }
  }, [unit])
  useEffect(() => { if (rolling) stage?.scatter(); else stage?.gather() }, [rolling])
  useEffect(() => stage?.near(open ? tagOf(open) : null), [open])
  const line = blueprint ? LINES[drawn.side]?.[dark ? 'dark' : 'light'] ?? null : null
  useEffect(() => stage?.blueprint(line, dark ? .62 : .7), [line, dark])
  return <div class={`table${stage ? '' : ' flat'}`} ref={box} role="img" aria-label={`${unit.card.text.name}. Drag to turn it, press a part to change it.`} />
}

/** The test range: the unit drives by itself until you take over. */
function Drive({ app, unit, onClose }: { app: AppData; unit: Unit; onClose: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null), range = useRef<Range | null>(null), [auto, setAuto] = useState(true)
  const { card, build } = unit, { primary, secondary } = partsOf(card).armament, touch = useMemo(() => matchMedia('(pointer: coarse)').matches, [])
  useEffect(() => {
    const box = canvas.current?.parentElement
    if (!canvas.current || !box) return
    const loan = studio.stage?.lend(box), field = loan && new Field(loan.ink), r = range.current = makeRange(canvas.current, field)
    r.onmode = setAuto
    return () => { r.stop(); field?.dispose(); loan?.back() }
  }, [])
  useEffect(() => {
    const way = build.parts.find(p => p.at === 'action'), kind = app.gen.patterns.find(p => p.id === partsOf(card).signature.pattern)?.category
    range.current?.set(unitOf(card, build, app.shop.words), { main: primary?.family, second: secondary?.family, fire: way?.fire, action: way?.id, reach: primary?.range, reach2: secondary?.range, signature: kind, signatureName: card.text.signature.name, slower: build.cost.speed })
  }, [unit])
  return (
    <div class="drive">
      <canvas ref={canvas} tabIndex={0} aria-label="Test range: the unit seen from above. Click to drive it. W, A, S and D drive, the mouse aims, the left button fires, the right button fires the second gun, Q uses the signature, Escape stops." />
      <div class="wheel">
        <p>{auto ? 'It drives itself.' : touch ? 'Press to aim and fire. Press far away to drive there.' : `WASD drives, the mouse aims, left fires${secondary ? ', right fires the second gun' : ''}. Esc stops.`}</p>
        <button type="button" class="btn quiet" onClick={() => range.current?.sig()}>Q: {card.text.signature.name}</button>
        <button type="button" class="btn main" onClick={() => range.current?.mode(!range.current.auto)}>{auto ? 'Drive it' : 'Let it drive itself'}</button>
        <button type="button" class="btn quiet leave" onClick={onClose}>Back to the table</button>
      </div>
    </div>
  )
}

/** was: how much it is without the part that is tried on. */
function Meter({ gauge: g, was }: { gauge: Gauge; was: number }) {
  return (
    <div class="gauge"><span>{g.name}</span>
      <span class="steps10" role="img" aria-label={`${g.at} of ${g.of}`}>{Array.from({ length: g.of }, (_, i) => <i key={i} class={i < Math.min(g.at, was) ? 'on' : i < g.at ? 'gain' : i < was ? 'loss' : ''} />)}</span><b>{g.word}</b></div>
  )
}

interface WhoProps { app: AppData; unit: Unit; tried: Unit | null; slots: Slot[]; setBench: SetBench; onOpen: (at: string) => void; pinned: boolean; onPin: () => void; onFull: () => void }
/** What the unit is: its name, how strong it is, and what it can do. */
function Who({ app, unit, tried, slots, setBench, onOpen, pinned, onPin, onFull }: WhoProps) {
  const now = gaugesOf(app, unit), then = tried ? gaugesOf(app, tried) : now, mixed = mixText(app, unit)
  return (
    <section class="who" key={unit.card.text.name} aria-label="This unit">
      <h1 class="named">{unit.card.text.name}</h1>
      <p class="kind">{kindText(app, unit)}</p>
      {mixed ? <p class="mixed">{mixed}</p> : null}
      <div class="gauges">{then.map((g, i) => <Meter key={g.name} gauge={g} was={now[i]?.at ?? g.at} />)}</div>
      <div class="abilities">{slots.filter(s => s.group === 'ability').map(s => (
        <div key={s.at} class={`ability${s.kept ? ' kept' : ''}${s.at === 'signature' ? ' first' : ''}`}>
          <kbd class={(s.big ?? '').length > 2 ? 'long' : ''}>{s.big}</kbd>
          <button type="button" class="txt" title={s.fixed ? 'Read more in the full card' : 'Choose another signature'} onClick={() => (s.fixed ? onFull() : onOpen(s.at))}><strong>{s.name}</strong><span>{s.text}</span></button>
          <KeepButton slot={s} setBench={setBench} />
        </div>
      ))}</div>
      <div class="acts">
        <button type="button" class={`btn${pinned ? ' on' : ''}`} title="Key: P" disabled={pinned} onClick={onPin}><Icon n={pinned ? 'check' : 'pin'} />{pinned ? 'On your board' : 'Pin to board'}</button>
        <button type="button" class="btn quiet full" onClick={onFull}>Full card</button>
      </div>
    </section>
  )
}

const LOOKS: [View, string, string][] = [['front', 'Front', 'From the front. Drag the unit to turn it'], ['top', 'Above', 'From above, as in the game'], ['apart', 'Apart', 'Pulled apart, part by part']]

export interface ForgeProps {
  app: AppData; bench: Bench; setBench: SetBench; active: boolean
  dark: boolean; blueprint: boolean
  rolling: boolean; roll: () => void
  pinned: boolean; onPin: () => void; onEdit: () => void
}
export function Forge({ app, bench, setBench, active, dark, blueprint, rolling, roll, pinned, onPin, onEdit }: ForgeProps) {
  const [open, setOpen] = useState<string | null>(null), [tried, setTried] = useState<Option | null>(null), [busyAt, setBusyAt] = useState<string | null>(null)
  const [view, setView] = useState<View>('front'), [driving, setDriving] = useState(false), [full, setFull] = useState(false), [panel, setPanel] = useState<Panel>(null)
  const phone = useMedia('(max-width: 1000px)'), small = useMedia('(max-width: 1180px)'), unit = bench.now, top = useRef<HTMLElement>(null)
  const slots = useMemo(() => slotsOf(app, bench), [bench]), { stage } = studio

  const look = (v: View): void => { setView(v); setDriving(false); stage?.look(v) }
  const shut = (): void => { const at = open; setOpen(null); setTried(null); if (at) focusOn(`.parts [data-at="${at === 'action' ? 'primary' : at}"] button`) }
  const openAt = (at: string): void => {
    setDriving(false)
    setTried(null)
    if (view !== 'front') look('front')
    setOpen(at)
    if (phone) document.querySelector('.forge')?.scrollIntoView({ behavior: 'smooth' })
  }
  // The dice can take a moment: the tile shakes first, and then they are thrown.
  const dice = (at: string): void => {
    shut()
    setBusyAt(at)
    setTimeout(() => { setBench(b => swapAt(app, b, at, newSeed)); setBusyAt(null) }, 60)
  }
  const take = (o: Option): void => {
    shut()
    setBench(b => ({ ...o.next, locked: b.locked, kept: b.kept.filter(at => o.next.now?.build.parts.some(p => p.at === at)) }))
  }
  // Another unit, or another screen: what was open for this one closes.
  useEffect(() => { setOpen(null); setTried(null); setPanel(p => (p === 'mix' ? p : null)) }, [unit?.card.text.name])
  useEffect(() => { if (!active) { setOpen(null); setTried(null); setPanel(null); setDriving(false) } }, [active])
  useEffect(() => { if (rolling && view !== 'front') { setView('front'); stage?.look('front') } }, [rolling])
  const fire = (): void => {
    if (!unit) return
    const { primary, secondary } = partsOf(unit.card).armament
    stage?.fire(primary?.family ?? secondary?.family, primary ? unit.build.parts.find(p => p.at === 'action')?.fire : undefined)
  }
  const keys = useRef<Record<string, () => void>>({})
  keys.current = { f: fire, escape: () => { if (panel) setPanel(null); else if (open) shut(); else setDriving(false) } }
  useEffect(() => {
    if (!active) return
    const press = (e: KeyboardEvent): void => { if (!keysWait(e)) keys.current[e.key.toLowerCase()]?.() }
    addEventListener('keydown', press)
    return () => removeEventListener('keydown', press)
  }, [active])

  const drawn = useMemo(() => (unit ? unitOf(unit.card, unit.build, app.shop.words) : null), [unit])
  if (!unit || !drawn) return <section class="view forge" hidden={!active} aria-label="Forge" />
  const lit = (tag: string | null): void => stage?.light(tag)
  return (
    <section class={`view forge${open ? ' picking' : ''}${rolling ? ' rolling' : ''}${blueprint ? ' print' : ''}${driving ? ' driving' : ''}`} aria-label="Forge" hidden={!active} ref={top}>
      <div class="field" />
      <Table app={app} unit={tried?.next.now ?? unit} open={open} dark={dark} blueprint={blueprint} pad={phone ? 'phone' : small ? 'small' : 'wide'} rolling={rolling} onPart={at => { if (slots.some(s => s.at === at)) openAt(at) }} />
      {driving ? <Drive app={app} unit={unit} onClose={() => setDriving(false)} /> : null}
      {stage || driving ? null : <p class="flatly">This browser cannot draw in 3D, so you see the flat drawings.</p>}
      <Who app={app} unit={unit} tried={tried?.next.now ?? null} slots={slots} setBench={setBench} onOpen={openAt} pinned={pinned} onPin={onPin} onFull={() => setFull(true)} />
      <div class="views" role="group" aria-label="Look at it">
        {(stage ? LOOKS : LOOKS.slice(0, 1)).map(([v, name, title]) => <button key={v} type="button" aria-pressed={view === v && !driving} title={title} onClick={() => look(v)}>{name}</button>)}
        <button type="button" aria-pressed={driving} title="Drive it on the test range" onClick={() => { shut(); setDriving(true) }}>Drive</button>
        {stage ? <button type="button" class="shot" title="Fire the gun. Key: F" onClick={() => { if (driving) setDriving(false); fire() }}><Icon n="fire" s={18} />Fire</button> : null}
      </div>
      <Parts app={app} bench={bench} drawn={drawn} setBench={setBench} open={open} busyAt={busyAt} light={lit} onOpen={openAt} onClose={shut} onDice={dice} onPreview={setTried} onTake={take} />
      <Dock app={app} bench={bench} setBench={setBench} rolling={rolling} phone={phone} roll={roll} onBack={() => setBench(undo)} onOpen={u => setBench(b => loadUnit(b, u))} panel={panel} setPanel={setPanel} />
      {full ? <About app={app} bench={bench} unit={unit} setBench={setBench} onEdit={() => { setFull(false); onEdit() }} onClose={() => setFull(false)} /> : null}
    </section>
  )
}
