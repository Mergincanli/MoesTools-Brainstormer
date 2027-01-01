// The realism section: the real tanks, vehicles, guns and soldiers behind the units of realistic war games, by country and family.
import { memo } from 'preact/compat'
import { useEffect, useMemo, useRef, useState } from 'preact/hooks'
import type { Family, Realism as Real, Ref, Variant } from '../data.ts'
import { realOf } from '../drawing/picture.ts'
import type { DrawnUnit } from '../drawing/types.ts'
import { models } from '../kit/units/index.js'
import type { Wanted } from '../library.ts'
import { armiesOf, byCountry, coloursOf, factsOf, filtersOf, find, gameOf, gamesOf, kindOf, labelOf, modelOf, pageOf, shortName, sideOf, type Country, type Found } from '../realism.ts'
import { isBare, studio, withModel } from '../studio.ts'
import { Close, focusOn, Later, UnitPicture, useMedia, useOpenCard } from './bits.tsx'

type Open = (id: string | null) => void
const variants = (n: number): string => `${n}\u00a0variant${n === 1 ? '' : 's'}`

const VariantCard = memo(({ real, family: f, variant: v, current, open }: { real: Real; family: Family; variant: Variant; current: boolean; open: Open }) => (
  <article class={`icard${current ? ' cur' : ''}`} data-ref={v.id}>
    <button type="button" onClick={() => open(v.id)}>
      <UnitPicture unit={realOf(modelOf(f, v), armiesOf(real, f, v)[0] ?? f.nation)} />
      <h4>{shortName(f, v)}</h4>
      <p class="soft">{v.from}</p>
      <p class="tags">{gamesOf(real, v).map(g => <span key={g.id} title={g.name}>{g.tag}</span>)}</p>
    </button>
  </article>
))
const FamilyBox = ({ real, found: { family: f, variants: list }, opened, open }: { real: Real; found: Found; opened: string | null; open: Open }) => (
  <section class="family" id={`f-${f.id}`} style={{ '--n': list.length }} aria-label={f.name}>
    <header><h3 tabIndex={-1}>{f.name}</h3><p class="soft">{labelOf(real.nations, f.nation)}, {labelOf(real.kinds, f.kind).toLowerCase()}. {list.length < f.variants.length ? `${list.length} of ` : ''}{variants(f.variants.length)}</p><p>{f.about}</p></header>
    <div class="of">{list.map(v => <VariantCard key={v.id} real={real} family={f} variant={v} current={v.id === opened} open={open} />)}</div>
  </section>
)

/** Brings the start of a country or of a family to the top of the screen. */
const jump = (at: string): void => { document.getElementById(at)?.scrollIntoView(); focusOn(`#${at} h2`, `#${at} h3`) }
/** Links to every country, or on a small screen one list with every country and kind. */
const Jumps = ({ countries, small }: { countries: Country[]; small: boolean }) => (
  <nav class="jumps" aria-label="Go to">{small
    ? <select aria-label="Go to" value="" onChange={e => { const at = e.currentTarget.value; e.currentTarget.value = ''; jump(at) }}><option value="">Go to a country or a kind</option>{countries.map(c => (
        <optgroup key={c.nation.id} label={c.nation.name}>{c.kinds.map(k => <option key={k.id} value={`f-${k.at}`}>{c.nation.name}: {k.name.toLowerCase()}</option>)}</optgroup>
      ))}</select>
    : countries.map(c => <button key={c.nation.id} type="button" class="ref" onClick={() => jump(`c-${c.nation.id}`)}>{c.nation.name}</button>)}</nav>
)

/** The big picture. You can turn it: it stands on the stage of the Forge, which comes over as long as the card is open. */
function Turntable({ unit, label }: { unit: DrawnUnit; label: string }) {
  const box = useRef<HTMLDivElement>(null), [bare, setBare] = useState(false)
  useEffect(() => {
    let on = true, back: (() => void) | undefined
    // A frame later the test range has given the stage back, if the Forge was in use.
    withModel(unit, () => requestAnimationFrame(() => {
      if (!on || !box.current) return
      if (isBare(unit)) setBare(true); else back = studio.stage?.visit(box.current, unit)
    }))
    return () => { on = false; back?.() }
  }, [unit.army])
  return bare ? <Later /> : <div class="turn" ref={box} role="img" aria-label={`${label}. Drag to turn it.`} />
}

interface DetailProps { real: Real; family: Family; variant: Variant; active: boolean; open: Open; openUnit: (ref: Ref) => void }
function Detail({ real, family: f, variant: v, active, open, openUnit }: DetailProps) {
  const armies = armiesOf(real, f, v), [army, setArmy] = useState(armies[0] ?? f.nation), [, looked] = useState(false), model = modelOf(f, v), unit = realOf(model, army)
  // Which colours there are to choose from is known once its model is in.
  useEffect(() => { let on = true; withModel(unit, () => { if (on) looked(true) }); return () => { on = false } }, [])
  const colours = models[model] ? coloursOf(armies, models[model].paints) : [], also = real.families.find(x => x.id === v.also), others = f.variants.filter(x => x !== v)
  return (
    <>
      <div class="dhead">{active ? <Turntable unit={unit} label={v.name} /> : <span class="pic" />}<Close onClick={() => open(null)} label="Close this card" /></div>
      {colours.length > 1 ? <div class="seg army" role="group" aria-label="Colours of">{colours.map(a => <button key={a} type="button" aria-pressed={a === army} onClick={() => setArmy(a)}>{real.armies[a] ?? a}</button>)}</div> : null}
      <h2>{v.name}</h2>
      <p class="soft">{labelOf(real.nations, f.nation)}, {v.from}. {labelOf(real.kinds, kindOf(f, v))}</p>
      <h4>How you know it</h4><p>{v.look}</p>
      <h4>Facts</h4><ul class="short">{factsOf(v.facts).map((x, i) => <li key={i}>{x}</li>)}</ul>
      <h4>Colours</h4><p>{v.colours}</p>
      {others.length || also ? <><h4>Its family: {f.name}</h4><p class="chips2">{others.map(x => <button key={x.id} type="button" class="ref" onClick={() => open(x.id)}>{shortName(f, x)}</button>)}
        {also?.variants[0] ? <button type="button" class="ref" onClick={() => open(also.variants[0]?.id ?? null)}>See also: {also.name}</button> : null}</p></> : null}
      <h4>In the games</h4>
      <ul>{v.units.map(u => <li key={u.id}><b>{u.known ? <button type="button" class="ref" onClick={() => openUnit(`unit:${u.id}`)}>{u.name}</button> : u.name}</b><span class="soft line">{labelOf(real.games, gameOf(u.id))}, {real.sides[sideOf(u.id)]?.name ?? ''}</span></li>)}</ul>
      <details><summary>Where this comes from</summary><ul>{v.refs.map(url => <li key={url}><a href={url} target="_blank" rel="noopener noreferrer">{pageOf(url)}</a></li>)}</ul></details>
    </>
  )
}

export interface RealismProps {
  /** null: still loading. false: it did not load. */
  real: Real | null | false
  active: boolean
  /** The variant whose card is open. */
  opened: string | null
  open: Open
  /** Opens a researched unit in the library. */
  openUnit: (ref: Ref) => void
  retry: () => void
}
export function Realism({ real, active, opened, open, openUnit, retry }: RealismProps) {
  const [era, setEra] = useState('ww2'), [words, setWords] = useState(''), [on, setOn] = useState<Wanted>({})
  const detail = useRef<HTMLElement>(null), over = useMedia('(max-width: 1000px)'), small = useMedia('(max-width: 620px)')
  const filters = useMemo(() => (real ? filtersOf(real, era) : []), [real, era])
  const found = useMemo(() => (real ? find(real, era, words, on) : []), [real, era, words, on]), countries = useMemo(() => (real ? byCountry(real, found) : []), [real, found])
  useOpenCard(detail, opened, active, !!real)
  // A card opened from a link or from a relative: the list goes to where it stands, unless you see it already.
  useEffect(() => {
    const card = real && active && opened ? document.querySelector(`.realism [data-ref="${CSS.escape(opened)}"]`) : null, at = card?.getBoundingClientRect()
    if (card && at && (at.bottom < 80 || at.top > innerHeight - 80)) card.scrollIntoView({ block: 'center' })
  }, [!!real, active, opened])
  if (!real) return <section class="view library" hidden={!active} aria-label="Realism">{real === false ? <p class="msg" role="alert">The realism section did not load. Everything else still works. <button type="button" class="btn" onClick={retry}>Try again</button></p> : <p class="msg" role="status">Loading the realism section…</p>}</section>
  const n = found.reduce((sum, x) => sum + x.variants.length, 0), all = real.families.reduce((sum, f) => sum + (f.era === era ? f.variants.length : 0), 0)
  const family = real.families.find(f => f.variants.some(v => v.id === opened)), variant = family?.variants.find(v => v.id === opened)
  /** On a small screen the open card lies over the list. */
  const covered = over && !!variant
  return (
    <section class="view library realism" data-side="dummy" hidden={!active} aria-label="Realism">
      <div class="finder" inert={covered}>
        <div class="era"><div class="seg kinds" role="group" aria-label="Era">{real.eras.map(e => <button key={e.id} type="button" aria-pressed={e.id === era} onClick={() => setEra(e.id)}>{e.name}</button>)}</div>{real.eras.length < 2 ? <span class="soft">More eras later</span> : null}</div>
        <label class="grow">Search<input type="search" autocomplete="off" placeholder="Name, gun, unit or word" value={words} onInput={e => setWords(e.currentTarget.value)} /></label>
        <div class="filters">{filters.map(f => (
          <label key={f.id}>{f.name}<select value={on[f.id] ?? ''} onChange={e => setOn({ ...on, [f.id]: e.currentTarget.value })}><option value="">All</option>{f.options.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}</select></label>
        ))}</div>
      </div>
      <div class="lib">
        <div class="shelf" inert={covered}>
          <p class="found" role="status">{n ? `${n} of ${all} variants, in ${found.length} ${found.length === 1 ? 'family' : 'families'}` : 'Nothing found. Try another word, or set the filters back to All.'}</p>
          {(small ? countries.flatMap(c => c.kinds) : countries).length > 1 ? <Jumps countries={countries} small={small} /> : null}
          {countries.map(c => (
            <section key={c.nation.id} id={`c-${c.nation.id}`} class="country" aria-label={c.nation.name}>
              <h2 tabIndex={-1}>{c.nation.name}</h2>
              {small || c.kinds.length < 2 ? null : <p class="chips2">{c.kinds.map(k => <button key={k.id} type="button" class="ref" onClick={() => jump(`f-${k.at}`)}>{k.name}</button>)}</p>}
              <div class="families">{c.found.map(x => <FamilyBox key={x.family.id} real={real} found={x} opened={opened} open={open} />)}</div>
            </section>
          ))}
          <p class="credit">Our own drawings of real history, from public pages, in our own words. The names of the games and their units belong to their owners.</p>
        </div>
        <aside class={`detail${variant ? ' on' : ''}`} ref={detail} tabIndex={-1} aria-label="The open card">
          {family && variant ? <Detail key={variant.id} real={real} family={family} variant={variant} active={active} open={open} openUnit={openUnit} /> : <p class="soft none">Pick a card to see it here.</p>}
        </aside>
      </div>
    </section>
  )
}
