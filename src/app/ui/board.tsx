// The board: four columns of index cards. A card moves by dragging it, or with the list and the arrows on it.
import { memo } from 'preact/compat'
import { useMemo, useRef, useState } from 'preact/hooks'
import { change, COLUMNS, inColumn, move, tagsOf, unitFrom, type Board as Saved, type BoardCard, type Column } from '../board.ts'
import { COLUMN_NAMES, unitPrice, upper } from '../card-view.ts'
import type { AppData } from '../data.ts'
import { unitOf } from '../drawing/draw.ts'
import { partsOf } from '../../core/render-card.ts'
import { UnitPicture } from './bits.tsx'

export type SetBoard = (next: (b: Saved) => Saved) => void
const COMPARE = 3
/** Where a held card would land: above a card, or at the end of the column. */
interface Spot { column: Column; before?: string | undefined }
const now = (): string => new Date().toISOString()

function Stars({ of, set }: { of: number; set: (n: number) => void }) {
  return (
    <span class="stars" role="group" aria-label="Stars">
      {[1, 2, 3, 4, 5].map(n => <button key={n} type="button" aria-pressed={n <= of} aria-label={`${n} star${n > 1 ? 's' : ''}`} onClick={() => set(of === n ? 0 : n)}>★</button>)}
    </span>
  )
}

interface CardProps {
  app: AppData; saved: BoardCard; first: boolean; last: boolean; compared: boolean
  /** The card that is held would land above this one. */
  under: boolean
  setBoard: SetBoard; open: (id: string) => void; edit: (id: string) => void; compare: (id: string) => void; step: (id: string, by: -1 | 1) => void
}
const PinnedCard = memo(({ app, saved, first, last, compared, under, setBoard, open, edit, compare, step }: CardProps) => {
  const { card } = saved, { id } = card, p = partsOf(card), unit = useMemo(() => unitFrom(card), [card]), { name } = card.text
  return (
    <article class={`icard pin${under ? ' under' : ''}`} draggable data-id={id} data-side={p.flavour}>
      <button type="button" aria-label={`Open ${name} in the Forge`} onClick={() => open(id)}>
        <UnitPicture unit={unitOf(card, card.build, app.shop.words)} of={card} />
        <h3>{name}</h3>
        <p>{upper(card.build.noun)}, tier{'\u00a0'}{p.tier.slice(1)}</p>
      </button>
      <p class="soft">Power {card.build.power}, {unitPrice(app, unit).toLowerCase()} price</p>
      <Stars of={saved.stars} set={stars => setBoard(b => change(b, id, { stars }, now()))} />
      {saved.tags.length ? <p class="tags">{saved.tags.map(t => <span key={t}>{t}</span>)}</p> : null}
      {saved.notes ? <p class="note">{saved.notes}</p> : null}
      <div class="tools">
        <label>Column<select value={saved.column} onChange={e => { const to = e.currentTarget.value as Column; setBoard(b => move(b, id, to, undefined, now())) }}>{COLUMNS.map(c => <option key={c} value={c}>{COLUMN_NAMES[c]}</option>)}</select></label>
        <button type="button" aria-label={`Edit ${name}`} onClick={() => edit(id)}>Edit</button>
        <button type="button" aria-label={`Compare ${name}`} aria-pressed={compared} onClick={() => compare(id)}>Compare</button>
        <button type="button" class="arrow" aria-label={`Move ${name} up`} disabled={first} onClick={() => step(id, -1)}>↑</button>
        <button type="button" class="arrow" aria-label={`Move ${name} down`} disabled={last} onClick={() => step(id, 1)}>↓</button>
      </div>
    </article>
  )
})

export interface BoardProps {
  app: AppData; board: Saved; setBoard: SetBoard; active: boolean
  open: (id: string) => void
  edit: (id: string) => void
  compare: (ids: string[]) => void
  onExport: () => void
  onForge: () => void
}
export function Board({ app, board, setBoard, active, open, edit, compare, onExport, onForge }: BoardProps) {
  const [tag, setTag] = useState(''), [picked, setPicked] = useState<string[]>([]), [over, setOver] = useState<Spot | null>(null)
  const touch = useMemo(() => matchMedia('(pointer: coarse)').matches, [])
  const held = useRef<string | null>(null), tags = useMemo(() => tagsOf(board), [board])
  const chosen = tags.includes(tag) ? tag : '', two = picked.filter(id => board.cards.some(c => c.card.id === id))
  const pick = (id: string): void => setPicked(two.includes(id) ? two.filter(x => x !== id) : [...two, id].slice(-COMPARE))
  const step = (id: string, by: -1 | 1): void => setBoard(b => {
    const me = b.cards.find(c => c.card.id === id)
    if (!me) return b
    const list = inColumn(b, me.column), i = list.indexOf(me)
    return move(b, id, me.column, list[by < 0 ? i - 1 : i + 2]?.card.id, now())
  })
  /** Above the card under the pointer, or under it when the pointer is on its lower half. */
  const spot = (e: DragEvent, column: Column): Spot => {
    const card = (e.target as Element).closest<HTMLElement>('[data-id]')
    if (!card) return { column }
    const box = card.getBoundingClientRect(), low = e.clientY > box.top + box.height / 2
    return { column, before: low ? card.nextElementSibling?.getAttribute('data-id') ?? undefined : card.dataset.id }
  }
  const hover = (e: DragEvent, column: Column): void => {
    if (!held.current) return
    e.preventDefault()
    const at = spot(e, column)
    if (at.column !== over?.column || at.before !== over.before) setOver(at)
  }
  const drop = (e: DragEvent, column: Column): void => {
    e.preventDefault()
    const id = held.current, { before } = spot(e, column)
    setOver(null)
    if (id && before !== id) setBoard(b => move(b, id, column, before, now()))
  }
  return (
    <section class="view board" data-side="dummy" hidden={!active} aria-label="Board">
      <div class="finder boardbar">
        <p>{board.cards.length ? `${touch ? 'Move a card with the list on it.' : 'Drag a card to another column, or use the list on the card.'} Everything is saved in this browser.` : 'Your board is empty. Roll a unit in the Forge and pin it: then it shows up here.'}</p>
        {tags.length ? <label>Tag<select value={chosen} onChange={e => setTag(e.currentTarget.value)}><option value="">All tags</option>{tags.map(t => <option key={t}>{t}</option>)}</select></label> : null}
        {board.cards.length ? <button type="button" disabled={two.length < 2} onClick={() => compare(two)}>{two.length ? `Compare ${two.length}` : 'Compare'}</button> : <button type="button" class="main" onClick={onForge}>Go to the Forge</button>}
        <button type="button" onClick={onExport}>Export or import</button>
      </div>
      <div class="cols" onDragStart={e => { const el = (e.target as Element).closest<HTMLElement>('[data-id]'); held.current = el?.dataset.id ?? null; if (e.dataTransfer && held.current) { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', held.current) } el?.classList.add('held') }}
        onDragEnd={e => { held.current = null; setOver(null); (e.target as Element).closest('[data-id]')?.classList.remove('held') }}>
        {COLUMNS.map(k => {
          const list = inColumn(board, k), shown = list.filter(c => !chosen || c.tags.includes(chosen))
          return (
            <section key={k} class={`col${over?.column === k ? ' over' : ''}`} data-col={k} aria-label={COLUMN_NAMES[k]}
              onDragOver={e => hover(e, k)} onDrop={e => drop(e, k)}>
              <h2>{COLUMN_NAMES[k]} <span>{shown.length}</span></h2>
              {shown.map(c => <PinnedCard key={c.card.id} app={app} saved={c} first={c === list[0]} last={c === list.at(-1)} compared={two.includes(c.card.id)} under={over?.before === c.card.id} setBoard={setBoard} open={open} edit={edit} compare={pick} step={step} />)}
              {shown.length ? null : <p class="soft drop">{touch ? 'No cards yet.' : 'Drop a card here.'}</p>}
            </section>
          )
        })}
      </div>
    </section>
  )
}
