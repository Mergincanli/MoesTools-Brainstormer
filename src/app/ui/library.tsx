// The library: every researched unit and every ability on a card, with search and filters, and one of them open beside it.
import type { ComponentChildren } from 'preact'
import { memo } from 'preact/compat'
import { useEffect, useMemo, useRef, useState } from 'preact/hooks'
import type { AppData, Library as Lib, LibraryAbility, LibraryUnit, Reason, Ref } from '../data.ts'
import { shapeOf, sideOf } from '../drawing/picture.ts'
import { filtersOf, find, gameTitle, kindLabel, type Shelf, type Wanted } from '../library.ts'
import { Close, focusOn, Pips, UnitPicture, useMedia } from './bits.tsx'
import { Glyph } from './glyphs.tsx'

/** Opens a card of the library by its ref, or closes the one that is open. */
export type Open = (ref: Ref | null) => void

const UnitCard = memo(({ app, unit: u, current, open }: { app: AppData; unit: LibraryUnit; current: boolean; open: Open }) => (
  <article class={`icard${current ? ' cur' : ''}`} data-side={sideOf(u)} data-ref={`unit:${u.id}`}>
    <button type="button" onClick={() => open(`unit:${u.id}`)}>
      <UnitPicture unit={shapeOf(u, app.shop.words)} />
      <h3>{u.name}</h3>
      <p>{app.words.label('classes', u.class)}, {app.words.label('roles', u.role).toLowerCase()}{u.tier ? `, tier\u00a0${u.tier.slice(1)}` : ''}</p>
      <p class="soft">{gameTitle(app, u.game)}</p>
    </button>
  </article>
))
const AbilityCard = memo(({ app, ability: a, current, open }: { app: AppData; ability: LibraryAbility; current: boolean; open: Open }) => (
  <article class={`icard pat${current ? ' cur' : ''}`} data-ref={`pattern:${a.id}`}>
    <button type="button" onClick={() => open(`pattern:${a.id}`)}>
      <Glyph kind={a.kind} />
      <h3>{a.name}</h3>
      <p>{kindLabel(app, a.kind)}</p>
      <p class="soft">Seen on {a.units.length} unit{a.units.length === 1 ? '' : 's'} <Pips n={a.fit.score} /></p>
    </button>
  </article>
))

const More = ({ title, children }: { title: string; children: ComponentChildren }) => <details><summary>{title}</summary>{children}</details>
const Lines = ({ title, list }: { title?: string; list: string[] }) => (list.length ? <>{title ? <h4>{title}</h4> : null}<ul>{list.map((x, i) => <li key={i}>{x}</li>)}</ul></> : null)
const Facts = ({ list }: { list: [string, ComponentChildren][] }) => <dl class="facts">{list.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>

interface DetailProps { app: AppData; lib: Lib; open: Open; mix: ComponentChildren }
function UnitDetail({ app, lib, open, mix, unit: u }: DetailProps & { unit: LibraryUnit }) {
  const w = app.words, low = (list: string, id: string): string => w.label(list, id).toLowerCase(), armour = low('armour-classes', u.armour)
  const link = (ref: string): ComponentChildren => {
    const other = ref.startsWith('unit:') ? lib.units.find(x => `unit:${x.id}` === ref) : lib.abilities.find(x => `pattern:${x.id}` === ref)
    if (other) return <button type="button" class="ref" onClick={() => open(ref as Ref)}>{other.name}</button>
    return ref.startsWith('unit:') ? (ref.split('.').at(-1) ?? ref).replace(/-/g, ' ') : w.link(ref)
  }
  const reasons = (title: string, list: Reason[]): ComponentChildren => (list.length ? <><h4>{title}</h4><ul>{list.map((r, i) => <li key={i}><b>{link(r.ref)}.</b> {r.why}</li>)}</ul></> : null)
  return (
    <>
      <div class="dhead" data-side={sideOf(u)}><UnitPicture unit={shapeOf(u, app.shop.words)} big label={`${u.name}, drawn from its class, body, size and guns`} /><Close onClick={() => open(null)} label="Close this card" /></div>
      <h2>{u.name}</h2>
      <p class="soft">{gameTitle(app, u.game)}, {u.faction}</p>
      <p class="say">{u.memorable}</p>
      <div class="acts">{mix}</div>
      <h4>As one player</h4><p>{u.asPlayer}</p>
      <Facts list={[
        ['Role', [u.role, ...u.also].map(r => w.label('roles', r)).join(', ')], ['Moves', `${w.label('mobility', u.base)}, ${low('speed-bands', u.speed)}`],
        ['Body', `${w.label('sizes', u.size)}, ${armour}${armour.includes('armour') ? '' : ' armour'}`], ['Crew', w.label('crew-models', u.crew)], ['Price', u.cost ? w.label('cost-bands', u.cost) : 'Not known'],
      ]} />
      <h4>Abilities</h4>
      {u.abilities.length ? <ul>{u.abilities.map((a, i) => (
        <li key={i}><b>{a.name}.</b> {a.text}{a.patterns.length ? <span class="chips2">{a.patterns.map(p => <span key={p}>{link(`pattern:${p}`)}</span>)}</span> : null}</li>
      ))}</ul> : <p>None of its own.</p>}
      <More title="Guns"><ul>{u.guns.map((g, i) => <li key={i}><b>{w.label('weapon-families', g.family)}.</b> {g.text}</li>)}</ul></More>
      <More title="Good and bad">{reasons('Good at', u.good)}{reasons('Bad at', u.bad)}</More>
      <More title="Who beats whom">{reasons('Beaten by', u.beatenBy)}{reasons('Beats', u.beats)}{reasons('Goes well with', u.goesWith)}</More>
      <More title="Where this comes from"><ul>{u.sources.map(s => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a></li>)}</ul></More>
    </>
  )
}
function AbilityDetail({ app, lib, open, mix, ability: a }: DetailProps & { ability: LibraryAbility }) {
  const chips = (refs: [Ref, string | undefined][]): ComponentChildren => <p class="chips2">{refs.map(([ref, name]) => (name ? <button key={ref} type="button" class="ref" onClick={() => open(ref)}>{name}</button> : null))}</p>
  const capital = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1)
  return (
    <>
      <div class="dhead"><Glyph kind={a.kind} /><Close onClick={() => open(null)} label="Close this card" /></div>
      <h2>{a.name}</h2>
      <p class="soft">{kindLabel(app, a.kind)}</p>
      <p class="say">{a.short}</p>
      <div class="acts">{mix}</div>
      <Facts list={[['Fun in a shooter', <Pips key="p" n={a.fit.score} />], ['Team play', capital(a.team.level)], ['Hard to build', capital(a.build)], ['How common', capital(a.rarity)]]} />
      <p class="gap">{a.fit.why}</p>
      <Lines title="You use it" list={a.asUser} />
      <More title="You face it"><Lines list={a.asTarget} /><Lines title="How to stop it" list={a.counterplay} /></More>
      <More title="Team play"><p>{a.team.text}</p></More>
      <More title={`${a.versions.length} version${a.versions.length === 1 ? '' : 's'}`}><ul>{a.versions.map(v => <li key={v.name}><b>{v.name}.</b> {v.text}</li>)}</ul></More>
      <h4>Seen on</h4>
      {a.units.length ? chips(a.units.map(id => [`unit:${id}`, lib.units.find(u => u.id === id)?.name])) : <p>No unit in the library.</p>}
      {a.related.length ? <><h4>Close to</h4>{chips(a.related.map(id => [`pattern:${id}`, lib.abilities.find(x => x.id === id)?.name]))}</> : null}
    </>
  )
}

export interface LibraryProps {
  app: AppData
  /** null: still loading. false: it did not load. */
  lib: Lib | null | false
  active: boolean; opened: Ref | null; open: Open
  /** The things that are in the remix now. */
  mix: readonly Ref[]
  onMix: (ref: Ref) => void
}
export function Library({ app, lib, active, opened, open, mix, onMix }: LibraryProps) {
  const [shelf, setShelf] = useState<Shelf>(opened?.startsWith('pattern:') ? 'abilities' : 'units'), [words, setWords] = useState(''), [on, setOn] = useState<Wanted>({})
  const detail = useRef<HTMLElement>(null)
  const filters = useMemo(() => (lib ? filtersOf(app, lib, shelf) : []), [lib, shelf])
  const units = useMemo(() => (lib && shelf === 'units' ? find(app, lib, 'units', words, on) : []), [lib, shelf, words, on])
  const abilities = useMemo(() => (lib && shelf === 'abilities' ? find(app, lib, 'abilities', words, on) : []), [lib, shelf, words, on])
  // The card that opens gets the focus. When it closes, the focus goes back to where it was in the list.
  const last = useRef<Ref | null>(null), over = useMedia('(max-width: 900px)')
  useEffect(() => {
    detail.current?.scrollTo(0, 0)
    if (active && lib && opened) focusOn(detail.current)
    else if (active && last.current) focusOn(`[data-ref="${CSS.escape(last.current)}"] button`)
    last.current = opened
  }, [opened, !!lib])
  if (!lib) return <section class="view library" hidden={!active} aria-label="Library">{lib === false ? <p class="msg" role="alert">The library did not load. The Forge and your board still work. <button type="button" class="btn" onClick={() => location.reload()}>Try again</button></p> : <p class="msg" role="status">Loading the library…</p>}</section>
  const go = (s: Shelf): void => { setShelf(s); setWords(''); setOn({}) }
  const n = shelf === 'units' ? units.length : abilities.length, all = lib[shelf].length
  const unit = lib.units.find(u => `unit:${u.id}` === opened), ability = lib.abilities.find(a => `pattern:${a.id}` === opened)
  const canMix = opened && app.things.some(t => t.ref === opened), has = !!opened && mix.includes(opened)
  /** On a small screen the open card lies over the list. */
  const covered = over && !!(unit || ability)
  const props: DetailProps = { app, lib, open, mix: canMix ? <button type="button" class="btn main" aria-pressed={has} onClick={() => onMix(opened)}>{has ? 'In the remix' : 'Put in the remix'}</button> : null }
  return (
    <section class="view library" data-side="dummy" hidden={!active} aria-label="Library">
      <div class="finder" inert={covered}>
        <div class="seg kinds" role="group" aria-label="What to show">
          <button type="button" aria-pressed={shelf === 'units'} onClick={() => go('units')}>{lib.units.length} units</button>
          <button type="button" aria-pressed={shelf === 'abilities'} onClick={() => go('abilities')}>{lib.abilities.length} abilities</button>
        </div>
        <label class="grow">Search<input type="search" autocomplete="off" placeholder="Name, gun, ability or word" value={words} onInput={e => setWords(e.currentTarget.value)} /></label>
        <div class="filters">{filters.map(f => (
          <label key={`${shelf} ${f.id}`}>{f.name}<select value={on[f.id] ?? ''} onChange={e => setOn({ ...on, [f.id]: e.currentTarget.value })}><option value="">All</option>{f.options.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}</select></label>
        ))}</div>
      </div>
      <div class="lib">
        <div inert={covered}>
          <p class="found" role="status">{n ? `${n} of ${all} ${shelf}` : 'Nothing found. Try another word, or set the filters back to All.'}</p>
          <div class="cards">
            {units.map(u => <UnitCard key={u.id} app={app} unit={u} current={u === unit} open={open} />)}
            {abilities.map(a => <AbilityCard key={a.id} app={app} ability={a} current={a === ability} open={open} />)}
          </div>
          <p class="credit">Researched from public wikis, manuals and patch notes, in our own words. Each unit says where it comes from. The names of the games and their units belong to their owners.</p>
        </div>
        <aside class={`detail${unit || ability ? ' on' : ''}`} ref={detail} tabIndex={-1} aria-label="The open card">
          {unit ? <UnitDetail {...props} key={unit.id} unit={unit} /> : ability ? <AbilityDetail {...props} key={ability.id} ability={ability} /> : <p class="soft none">Pick a card to read it here.</p>}
        </aside>
      </div>
    </section>
  )
}
