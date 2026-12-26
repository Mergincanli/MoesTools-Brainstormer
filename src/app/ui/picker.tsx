// The list to pick a part from. Gear, guns, ways to fire and rule-breakers come from the workshop at once. Main guns,
// second guns and signatures belong to the card's own rules: the page rolls until it has seen enough of them.
import { useEffect, useMemo, useRef, useState } from 'preact/hooks'
import type { Card } from '../../core/card.ts'
import { partsOf } from '../../core/render-card.ts'
import { optionsAt, placeName, type BuiltPart, type Cost } from '../../core/workshop.ts'
import { extraGuns, isOwn, ownId, rollsFor, type Own, type Unit } from '../bench.ts'
import { costText, lower, weaponText } from '../card-view.ts'
import type { AppData } from '../data.ts'
import { drawPart, unitOf } from '../drawing/draw.ts'
import type { DrawnUnit } from '../drawing/types.ts'
import { newSeed } from '../store.ts'
import { Canvas, Close, Modal } from './bits.tsx'

export type Picked = { at: Own; card: Card } | { part: BuiltPart }
interface Option {
  key: string; name: string; does: string; kind: string
  but?: string; more?: string; cost?: Cost; pairs: number
  /** What is drawn of it: nothing for what cannot be seen. */
  drawn?: DrawnUnit
  now: boolean
  pick: Picked
}
const LOOKS = 72
const TITLE: Record<Own, string> = { primary: 'Main gun', secondary: 'Second gun', signature: 'Signature' }

/** What the workshop has for a place. Another gun is fired by whoever fires the one that is there. */
function partOptions(app: AppData, { card, build }: Unit, at: string, selfFires: boolean): Option[] {
  const was = extraGuns(build).find(p => p.at === at)?.hand
  return optionsAt(app.shop, card, build, at).map(o => {
    const part: BuiltPart = { ...o, ...(o.kind === 'gun' ? { hand: was ?? !selfFires } : {}) }
    return {
      key: `${o.id} ${o.family ?? ''}`, name: o.name, does: o.does, but: o.drawback, kind: o.kind, pairs: o.pairs, ...(o.kind === 'action' ? {} : { cost: o.cost }),
      ...(o.kind === 'action' ? {} : { drawn: unitOf(card, { parts: [...build.parts.filter(p => p.at !== at), part] }, app.shop.words) }),
      now: build.parts.some(p => p.at === at && p.id === o.id && p.family === o.family), pick: { part },
    }
  })
}
/** A card that differs only there, as an option. */
function cardOption(app: AppData, unit: Unit, at: Own, card: Card): Option {
  const id = ownId(at, card), base = { key: id, kind: 'own', pairs: 0, now: id === ownId(at, unit.card), pick: { at, card } }
  if (at === 'signature') return { ...base, name: card.text.signature.name, does: card.text.signature.effect, more: app.words.pattern(partsOf(card).signature.pattern) }
  const w = partsOf(card).armament[at]
  return w ? { ...base, name: app.words.label('weapon-families', w.family), does: weaponText(app, w), drawn: unitOf(card, { parts: [] }, app.shop.words) } : { ...base, name: 'Nothing there', does: 'The unit goes without it.' }
}

export function Picker({ app, unit, at, selfFires, onPick, onClose }: { app: AppData; unit: Unit; at: string; selfFires: boolean; onPick: (p: Picked) => void; onClose: () => void }) {
  const own = isOwn(at) ? at : null
  const [list, setList] = useState<Option[]>(() => (own ? [] : partOptions(app, unit, at, selfFires)))
  const [round, setRound] = useState(1), [busy, setBusy] = useState(!!own)
  const [words, setWords] = useState(''), [kind, setKind] = useState(''), [sort, setSort] = useState('pairs')
  const met = useRef(new Set<string>()), box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!own) return
    let on = true
    const next = rollsFor(app, unit.card, own, newSeed)
    const look = async (): Promise<void> => {
      setBusy(true)
      for (let i = 0; i < LOOKS && on; i++) {
        const card = next(), id = card && ownId(own, card)
        if (card && id !== undefined && !met.current.has(id)) { met.current.add(id); setList(l => [...l, cardOption(app, unit, own, card)]) }
        if (i % 3 === 2) await new Promise(r => setTimeout(r))
      }
      if (on) setBusy(false)
    }
    void look()
    return () => { on = false }
  }, [round])

  const shown = useMemo(() => {
    const q = words.trim().toLowerCase()
    const found = list.filter(o => (!kind || o.kind === kind) && (!q || `${o.name} ${o.does} ${o.but ?? ''}`.toLowerCase().includes(q)))
    if (own) return found
    const price = (o: Option): number => (o.cost ? o.cost.price + o.cost.speed : 0)
    return found.sort((a, b) => (sort === 'price' ? price(a) - price(b) : sort === 'name' ? 0 : b.pairs - a.pairs) || a.name.localeCompare(b.name, 'en'))
  }, [list, words, kind, sort])
  const mixed = new Set(list.map(o => o.kind)).size > 1
  const title = own ? TITLE[own] : at === 'action' ? 'How the main gun fires' : at === 'twist' ? 'A rule-breaker' : placeName(app.shop, unit.card, at)
  const lead = own ? (busy ? 'Looking for what fits the rest of this unit.' : list.every(o => o.now) ? 'Nothing else fits the role, the class and the side of this unit.' : `${list.length} found. The unit's role, class and side rule out the others.`)
    : at === 'action' ? 'A way to fire is free. It only changes how the gun feels.' : at === 'twist' ? 'It breaks one rule of the game, and you pay for it.' : `${list.length} parts fit here.`
  return (
    <Modal title={title} name="picker" onClose={onClose} back={[`.part[data-at="${at === 'primary' ? 'action' : at}"] button`, '.empty button']}>
      <div class="phead">
        <h3>{title}</h3><Close onClick={onClose} label="Close the list" /><p role="status">{lead}</p>
        <label>Find<input type="search" autocomplete="off" value={words} onInput={e => { setWords(e.currentTarget.value); box.current?.scrollTo(0, 0) }} /></label>
        {mixed ? <label>Show<select value={kind} onChange={e => setKind(e.currentTarget.value)}><option value="">Guns and gear</option><option value="gun">Guns</option><option value="fitting">Gear</option></select></label> : null}
        {own || at === 'action' ? null : <label>First<select value={sort} onChange={e => setSort(e.currentTarget.value)}><option value="pairs">Works with most parts</option><option value="price">Costs least</option><option value="name">By name</option></select></label>}
      </div>
      <div class="options" ref={box}>
        {shown.map(o => (
          <button key={o.key} type="button" class="opt" aria-current={o.now ? 'true' : undefined} onClick={() => onPick(o.pick)}>
            {o.drawn ? <Canvas of={o.key} draw={c => { if (o.drawn) drawPart(c, o.drawn, at === 'primary' ? 'action' : at) }} width={300} height={150} /> : null}
            <span class="what">
              <b>{o.name}</b>{o.now ? <i>On it now</i> : null}
              <span>{o.does}</span>
              {o.but ? <span class="but">In a fight: {lower(o.but)}</span> : null}
              {o.more ? <span class="but">{o.more}</span> : null}
              {o.cost || o.pairs ? <span class="cost">{[o.cost ? costText(o.cost) : '', o.pairs ? `Works with ${o.pairs} of your parts` : ''].filter(Boolean).join('. ')}</span> : null}
            </span>
          </button>
        ))}
        {shown.length ? null : <p class="lead">{busy ? 'Looking…' : 'Nothing here has that in it. Try another word.'}</p>}
      </div>
      {own && !busy ? <button type="button" class="more" onClick={() => setRound(round + 1)}>Look for more</button> : null}
    </Modal>
  )
}
