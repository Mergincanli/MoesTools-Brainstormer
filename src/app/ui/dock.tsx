// The dock at the bottom of the Forge: what the next roll may do, and the button that rolls.
import { useState } from 'preact/hooks'
import type { Fit } from '../../core/workshop.ts'
import { emptyMix, letGo, rollUnit, ruledOut, setGuns, setParts, setSelf, surpriseMix, thingIn, type Bench, type MixLine, type Picks, type Unit } from '../bench.ts'
import allied from '../badges/allied.webp'
import empire from '../badges/empire.webp'
import soviet from '../badges/soviet.webp'
import { choicesOf, type AppData } from '../data.ts'
import { unitOf } from '../drawing/draw.ts'
import { newSeed } from '../store.ts'
import { Icon, Pic } from './bits.tsx'
import type { SetBench } from './forge.tsx'

const WILD = ['', 'By the book', 'A twist', 'Surprises', 'Strange', 'Anything goes']
const GIVES: [string, string][] = [['', 'Anything'], ['body', 'Its body'], ['weapon', 'Its main gun'], ['ability', 'One ability'], ['body+weapon', 'Body and main gun'], ['body+ability', 'Body and one ability'], ['weapon+ability', 'Main gun and one ability']]
const NTH = ['First', 'Second', 'Third']
const BADGES: Record<string, string> = { soviet, allied, empire }

interface Item { id: string; label: string; off?: boolean }
/** A choice that is small enough for the dock. any: the word for no choice. */
function Chip({ name, value, items, onChange, any }: { name: string; value: string; items: Item[]; onChange: (v: string) => void; any?: string }) {
  return (
    <label class={`chip${value ? ' set' : ''}`}><span>{name}</span>
      <select value={value} onChange={e => onChange(e.currentTarget.value)}>{any === undefined ? null : <option value="">{any}</option>}{items.map(o => <option key={o.id} value={o.id} disabled={!!o.off}>{o.label}</option>)}</select>
    </label>
  )
}

interface PanelProps { app: AppData; bench: Bench; setBench: SetBench }
/** Every choice for the next roll. */
function Choices({ app, bench, setBench, chips }: PanelProps & { chips: preact.ComponentChildren }) {
  const { picks } = bench, { min, max } = app.shop.rules.parts
  const pick = (more: Partial<Picks>): void => setBench(b => ({ ...b, picks: { ...b.picks, ...more } }))
  const number = (x: string): number | null => (x === '' ? null : Number(x))
  return (
    <>
      <label class="slide"><span>How wild <b>{WILD[picks.spice]}</b></span><input type="range" min="1" max="5" value={picks.spice} onInput={e => pick({ spice: Number(e.currentTarget.value) })} /></label>
      <label class="slide"><span>Extra parts <b>{picks.parts}</b></span><input type="range" min={min} max={max} value={picks.parts} onInput={e => { const n = Number(e.currentTarget.value); setBench(b => setParts(app, b, n)) }} /></label>
      <div class="row2">
        {chips}
        <Chip name="Role" any="Any" value={picks.role} items={choicesOf(app, 'roles').map(o => ({ ...o, off: ruledOut(app, picks, 'role', o.id) }))} onChange={role => pick({ role })} />
        <Chip name="Extra guns" any="Any" value={picks.guns === null ? '' : String(picks.guns)} items={[0, 1, 2, 3, 4].map(n => ({ id: String(n), label: n ? String(n) : 'None' }))} onChange={x => { const n = number(x); setBench(b => setGuns(app, b, n)) }} />
        <Chip name="Fire alone" value={picks.self === null ? '' : String(picks.self)} items={[{ id: '', label: 'All' }, ...[3, 2, 1].map(n => ({ id: String(n), label: String(n) })), { id: '0', label: 'None' }]} onChange={x => { const n = number(x); setBench(b => setSelf(app, b, n)) }} />
        <Chip name="Parts match" value={picks.fit} items={[{ id: 'best', label: 'All' }, { id: 'mixed', label: 'Some' }, { id: 'free', label: 'No need' }]} onChange={fit => pick({ fit: fit as Fit })} />
        <Chip name="Team leader" value={picks.leader ? 'on' : ''} items={[{ id: '', label: 'No' }, { id: 'on', label: picks.tier === 't1' ? 'From tier 2' : 'Yes', off: ruledOut(app, picks, 'leader', 'on') }]} onChange={x => pick({ leader: x === 'on' })} />
      </div>
    </>
  )
}

/** Two or three real units or abilities that the next roll mixes into one. */
function Remix({ app, bench, setBench, onRoll }: PanelProps & { onRoll: () => void }) {
  const { mix } = bench.picks, used = mix.filter(l => thingIn(app, l)).length
  const set = (i: number, more: Partial<MixLine>): void => setBench(b => ({ ...b, picks: { ...b.picks, mix: b.picks.mix.map((l, n) => (n === i ? { ...l, ...more } : l)) } }))
  return (
    <>
      <p class="soft">Pick two or three real units or abilities. The roll makes one new unit of them.</p>
      {mix.map((l, i) => {
        const ability = thingIn(app, l)?.startsWith('pattern:')
        return (
          <div class="src" key={i}>
            <label>{NTH[i]}<input type="search" list="things" autocomplete="off" placeholder={i < 2 ? 'Type a name' : 'Not needed'} value={l.text} onInput={e => set(i, { text: e.currentTarget.value })} /></label>
            <label>Take from it<select aria-label={`Take from ${l.text || NTH[i]}`} value={ability ? '' : l.gives} disabled={!!ability} onChange={e => set(i, { gives: e.currentTarget.value })}>{GIVES.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
          </div>
        )
      })}
      <div class="acts">
        <button type="button" class="btn main" disabled={used < 2} onClick={onRoll}>Mix them</button>
        <button type="button" class="btn quiet" onClick={() => setBench(b => rollUnit(app, surpriseMix(app, b), newSeed()))}>Surprise me</button>
        <button type="button" class="btn quiet" disabled={!mix.some(l => l.text)} onClick={() => setBench(emptyMix)}>Clear</button>
      </div>
      <datalist id="things">{app.things.map(t => <option key={t.ref} value={t.name} />)}</datalist>
    </>
  )
}

export interface DockProps extends PanelProps {
  rolling: boolean; phone: boolean
  roll: () => void
  /** Back to a unit from before. */
  onBack: () => void
  onOpen: (u: Unit) => void
  /** Which panel is open. */
  panel: Panel; setPanel: (p: Panel) => void
}
export type Panel = 'choices' | 'mix' | null
const LAST = 4
export function Dock({ app, bench, setBench, rolling, phone, roll, onBack, onOpen, panel, setPanel }: DockProps) {
  const { picks } = bench, sides = choicesOf(app, 'faction-flavours'), [tab, setTab] = useState<Exclude<Panel, null>>('choices')
  const pick = (more: Partial<Picks>): void => setBench(b => ({ ...b, picks: { ...b.picks, ...more } }))
  const held = bench.locked.length + bench.kept.filter(at => at !== 'action').length, mixed = picks.mix.filter(l => l.text.trim()).length
  const side = sides.find(s => s.id === picks.flavour)
  const chips = (
    <>
      <Chip name="Class" any="Any" value={picks.class} items={choicesOf(app, 'classes').map(o => ({ id: o.id, label: o.label.split(' / ')[0] ?? o.label, off: ruledOut(app, picks, 'class', o.id) }))} onChange={x => pick({ class: x })} />
      <Chip name="Tier" any="Any" value={picks.tier} items={choicesOf(app, 'tiers').map(o => ({ id: o.id, label: o.label.replace('Tier ', ''), off: ruledOut(app, picks, 'tier', o.id) }))} onChange={tier => pick({ tier })} />
    </>
  )
  // One picture for each unit: a change by hand is not another roll.
  const past: Unit[] = []
  for (const u of bench.past.toReversed()) if (past.length < LAST && u.card.text.name !== bench.now?.card.text.name && !past.some(x => x.card.text.name === u.card.text.name)) past.push(u)
  const show = (p: Exclude<Panel, null>): void => { setTab(p); setPanel(p) }
  return (
    <footer class="dock">
      <div class="next">
        <div class="badges" role="group" aria-label="Side of the next roll">
          {sides.map(s => {
            const on = picks.flavour === s.id
            return <button key={s.id} type="button" class={picks.flavour && !on ? 'dim' : ''} aria-pressed={on} title={on ? `Only ${s.label}. Press again for any side` : `Only ${s.label}`} onClick={() => pick({ flavour: on ? '' : s.id })}><img src={BADGES[s.id]} alt={s.label} width="66" height="66" /></button>
          })}
        </div>
        {phone ? null : <div class="chips">{chips}</div>}
      </div>
      <button type="button" class="roll" data-pick={picks.flavour} title="Key: R" aria-busy={rolling} onClick={roll}>
        <span>Roll</span><small>{mixed ? `mixes ${mixed} thing${mixed === 1 ? '' : 's'}` : held ? `${held} part${held === 1 ? '' : 's'} stay${held === 1 ? 's' : ''}` : side ? side.label : 'any side'}</small>
      </button>
      <div class="last">
        <button type="button" class="more" aria-expanded={!!panel} aria-label="Choices for the next roll" onClick={() => (panel ? setPanel(null) : show(mixed ? 'mix' : tab))}><Icon n={mixed ? 'mix' : 'more'} /><span><small>{mixed ? 'Remix' : 'How wild'}</small><b>{mixed ? `${mixed} thing${mixed === 1 ? '' : 's'}` : WILD[picks.spice]}</b></span></button>
        <button type="button" class="round undo" disabled={!bench.past.length} title="Back to how it was. Key: U" aria-label="Back to how it was" onClick={onBack}><Icon n="back" /></button>
        <div class="past" role="group" aria-label="Your last rolls">{past.map(u => <button key={u.seed} type="button" title={`Back to ${u.card.text.name}`} aria-label={`Back to ${u.card.text.name}`} onClick={() => onOpen(u)}><Pic of={unitOf(u.card, u.build, app.shop.words)} /></button>)}</div>
      </div>
      {panel ? (
        <section class="pop" aria-label="Choices for the next roll">
          <div class="seg" role="group" aria-label="What to choose"><button type="button" aria-pressed={panel === 'choices'} onClick={() => show('choices')}>The next roll</button><button type="button" aria-pressed={panel === 'mix'} onClick={() => show('mix')}>Remix</button></div>
          <button type="button" class="round" aria-label="Close the choices" onClick={() => setPanel(null)}><Icon n="close" /></button>
          {panel === 'choices' ? <Choices app={app} bench={bench} setBench={setBench} chips={phone ? chips : null} /> : <Remix app={app} bench={bench} setBench={setBench} onRoll={() => { setPanel(null); roll() }} />}
          {held ? <button type="button" class="btn quiet" onClick={() => setBench(letGo)}>Let go of {held === 1 ? 'the part that stays' : `the ${held} parts that stay`}</button> : null}
        </section>
      ) : null}
    </footer>
  )
}
