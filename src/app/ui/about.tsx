// The full card of a unit, in a window: how it plays, one fight with it, what it is good and bad at, and its body.
import { useEffect, useMemo, useRef, useState } from 'preact/hooks'
import { keepLock, rollUnit, takeChoice, type Bench, type Unit } from '../bench.ts'
import { aboardText, bodyRows, costText, kindText, lower, mixText, realUnitsOf, tilesOf, unitText } from '../card-view.ts'
import type { AppData } from '../data.ts'
import { unitOf } from '../drawing/draw.ts'
import { Close, CopyButton, Icon, Modal, Pic } from './bits.tsx'
import type { SetBench } from './forge.tsx'

const Lines = ({ title, list, none }: { title: string; list: preact.ComponentChildren[]; none?: string }) => <div><h3>{title}</h3><ul>{list.length ? list.map((x, i) => <li key={i}>{x}</li>) : <li>{none}</li>}</ul></div>

function Plays({ app, unit }: { app: AppData; unit: Unit }) {
  const t = unit.card.text, h = t.how_it_plays, seats = new Set(h.controls.map(c => c.seat)).size > 1, [open, setOpen] = useState(false), layer = useRef<HTMLDivElement>(null)
  useEffect(() => { if (open) layer.current?.scrollIntoView({ block: 'nearest' }) }, [open])
  const real = useMemo(() => realUnitsOf(app, unit), [unit])
  const texts: [string, string][] = [['You play it', h.as_user], ['You face it', h.as_target], ['It is on your team', h.teammates], ['What everyone sees', h.tells], [`Team play: ${lower(app.words.label('team-play-hooks', t.team_play_hook.hook))}`, t.team_play_hook.text]]
  return (
    <>
      <ul class="keys">{h.controls.map((c, i) => <li key={i}><kbd class={c.input.length > 2 ? 'long' : ''}>{c.input}</kbd>{c.action}{seats ? ` (${lower(app.words.label('seat-roles', c.seat)).split(' /')[0]})` : ''}</li>)}</ul>
      <div class="cols3">{texts.map(([title, text]) => <div key={title}><h3>{title}</h3><p>{text}</p></div>)}</div>
      <div class={`real${open ? ' open' : ''}`} onMouseLeave={() => setOpen(false)}>
        <button type="button" class="btn quiet" aria-describedby="real-units" onClick={() => setOpen(!open)}>Real units behind this one</button>
        <div class="layer" id="real-units" role="tooltip" ref={layer}>
          {real.length ? real.map(r => <div key={r.title}><h4>{r.title}</h4><ul>{r.units.map(u => <li key={u}>{u}</li>)}</ul></div>) : <h4>No real unit is recorded for this one.</h4>}
        </div>
      </div>
    </>
  )
}

function Fight({ app, unit, setBench }: { app: AppData; unit: Unit; setBench: SetBench }) {
  const { build } = unit, tiles = useMemo(() => tilesOf(app, unit), [unit]), name = (at: string): string => tiles.find(t => t.at === at)?.name ?? ''
  return (
    <>
      <div class="cols2">
        <div><h3>One fight</h3><ol class="steps">{build.fight.map((f, i) => <li key={i}>{f.text}</li>)}</ol></div>
        <Lines title="How the parts work together" none="These parts each do their own job. Swap one to look for a match." list={build.links.map(l => <>{l.text}<small>{name(l.from)} + {name(l.to)}</small></>)} />
      </div>
      {build.choice.length ? <h3>At the first rank, the player picks one of these</h3> : null}
      <div class="cols2">{build.choice.map((p, i) => (
        <article class="choice" key={p.id}>
          <Pic of={unitOf(unit.card, { parts: [...build.parts.filter(x => x.at !== p.at), p] }, app.shop.words)} at={p.at} size={150} />
          <div><strong>{p.name}</strong><small>{p.where}. {costText(p.cost)}</small><p>{p.does}</p><p class="soft">In a fight: {lower(p.drawback)}</p><button type="button" class="btn quiet" aria-label={`Put it on now: ${p.name}`} onClick={() => setBench(b => takeChoice(app, b, i))}>Put it on now</button></div>
        </article>
      ))}</div>
    </>
  )
}

function Matchups({ app, unit: { card, build } }: { app: AppData; unit: Unit }) {
  const lines = (xs: readonly { ref: string; why: string }[]) => xs.map(x => <><b>{app.words.link(x.ref)}.</b> {x.why}</>), m = card.matchups
  return (
    <div class="cols3">
      <Lines title="Good at" none="Nothing stands out." list={lines(m.strengths)} />
      <Lines title="Bad at" list={lines(m.weaknesses)} />
      <Lines title="How to beat it" list={[...build.holes, ...m.counterplay, ...lines(m.countered_by)]} />
    </div>
  )
}

function Body({ app, bench, unit, setBench }: { app: AppData; bench: Bench; unit: Unit; setBench: SetBench }) {
  const [seed, setSeed] = useState(unit.seed)
  useEffect(() => setSeed(unit.seed), [unit])
  return (
    <>
      <p class="soft">The lock keeps a line for the next roll.</p>
      <dl class="rows">{bodyRows(app, unit).map((r, i) => {
        const { lock } = r, on = !!lock && bench.locked.includes(lock)
        return <div key={i} class={on ? 'kept' : ''}><dt>{r.name}</dt><dd><b>{r.value}</b>{r.more.map(m => <small key={m}>{m}</small>)}</dd>{lock ? <button type="button" class="keep" aria-label={`Keep: ${r.name}`} aria-pressed={on} onClick={() => setBench(b => keepLock(b, lock))}><Icon n={on ? 'lock' : 'open'} s={18} /></button> : null}</div>
      })}</dl>
      <form class="seed" onSubmit={e => { e.preventDefault(); const s = seed.trim(); if (s) setBench(b => rollUnit(app, b, s, { fresh: true })) }}>
        <label>The seed gives you this exact unit back, with the same choices<input type="text" autocomplete="off" maxLength={80} value={seed} onInput={e => setSeed(e.currentTarget.value)} /></label>
        <button type="submit" class="btn">Roll this seed</button>
      </form>
    </>
  )
}

const TABS = [['play', 'How it plays'], ['fight', 'One fight'], ['match', 'Good and bad'], ['body', 'Body and seed']] as const
type Tab = (typeof TABS)[number][0]
export interface AboutProps { app: AppData; bench: Bench; unit: Unit; setBench: SetBench; onEdit: () => void; onClose: () => void }
export function About({ app, bench, unit, setBench, onEdit, onClose }: AboutProps) {
  const [tab, setTab] = useState<Tab>('play')
  const step = (e: KeyboardEvent): void => {
    const by = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0, next = TABS[(TABS.findIndex(t => t[0] === tab) + by + TABS.length) % TABS.length]
    if (by && next) { setTab(next[0]); document.getElementById(`tab-${next[0]}`)?.focus() }
  }
  const mixed = mixText(app, unit), aboard = aboardText(unit)
  return (
    <Modal title={`Everything about ${unit.card.text.name}`} name="sheetbox about-unit" onClose={onClose} back={['.who .full']}><div class="sheetin">
      <Close onClick={onClose} />
      <h2 class="named">{unit.card.text.name}</h2>
      <p class="kind">{kindText(app, unit)}</p>
      <p class="pitch">{unit.build.pitch}{aboard ? ` ${aboard}` : ''}{mixed ? ` ${mixed}` : ''}</p>
      <div class="acts"><button type="button" class="btn" onClick={onEdit}>Edit by hand</button><CopyButton text={() => unitText(app, unit)}>Copy as text</CopyButton></div>
      <div class="tabs" role="tablist" aria-label="About this unit" onKeyDown={step}>
        {TABS.map(([id, name]) => <button key={id} id={`tab-${id}`} type="button" role="tab" aria-selected={tab === id} aria-controls="tab-sheet" tabIndex={tab === id ? 0 : -1} onClick={() => setTab(id)}>{name}</button>)}
      </div>
      <div class="tabbed" id="tab-sheet" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {tab === 'play' ? <Plays app={app} unit={unit} /> : tab === 'fight' ? <Fight app={app} unit={unit} setBench={setBench} /> : tab === 'match' ? <Matchups app={app} unit={unit} /> : <Body app={app} bench={bench} unit={unit} setBench={setBench} />}
      </div>
    </div></Modal>
  )
}
