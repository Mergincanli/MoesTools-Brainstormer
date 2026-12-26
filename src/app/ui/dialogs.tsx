// The windows of the board: units side by side, one card by hand, and export and import.
import { useMemo, useState } from 'preact/hooks'
import { hintsOf } from '../../core/hints.ts'
import { partsOf } from '../../core/render-card.ts'
import { cleanTags, edited, editsOf, readBoard, unitFrom, writeBoard, type Board, type BoardCard, type Edits } from '../board.ts'
import { boardText, canShow, compareRows, unitPrice } from '../card-view.ts'
import { choicesOf, type AppData } from '../data.ts'
import { unitOf } from '../drawing/draw.ts'
import { APP_VERSION, brokenBoard } from '../store.ts'
import { Close, CopyButton, focusOn, Modal, UnitPicture } from './bits.tsx'

export function Compare({ app, cards, onClose }: { app: AppData; cards: BoardCard[]; onClose: () => void }) {
  const rows = useMemo(() => compareRows(app, cards.map(c => unitFrom(c.card))), [cards])
  return (
    <Modal title="Side by side" onClose={onClose}><div class="sheetin">
      <Close onClick={onClose} /><h2>Side by side</h2>
      <div class="scroll"><table class="cmp" style={{ '--units': cards.length }}>
        <thead><tr><td />{cards.map(({ card }) => <th key={card.id} scope="col" data-side={partsOf(card).flavour}><UnitPicture unit={unitOf(card, card.build, app.shop.words)} />{card.text.name}</th>)}</tr></thead>
        <tbody>{rows.map(r => (
          <tr key={r.name} class={r.same ? 'eq' : ''}><th scope="row">{r.name}</th>
            {r.values.map((lines, i) => <td key={i}>{r.of10 ? <span class="bar"><i style={{ width: `${(r.of10[i] ?? 0) * 10}%` }} /></span> : null}{r.name === 'Signature' ? <><b>{lines[0]}</b><br />{lines[1]}</> : lines.map((x, n) => <span key={n} class="line">{x}</span>)}</td>)}
          </tr>
        ))}</tbody>
      </table></div>
      <p class="soft">Rows in grey are the same on all of them.</p>
    </div></Modal>
  )
}

export interface CardChange { edits: Edits; tags: string[]; notes: string }
/** One card by hand: the words are yours, and the balance check says what a changed part does. */
export function EditCard({ app, saved, onSave, onCopy, onRemove, onClose }: { app: AppData; saved: BoardCard; onSave: (c: CardChange) => void; onCopy: (c: CardChange) => void; onRemove: () => void; onClose: () => void }) {
  const [e, setE] = useState<Edits>(() => editsOf(saved.card)), [tags, setTags] = useState(saved.tags.join(', ')), [notes, setNotes] = useState(saved.notes)
  const card = useMemo(() => edited(app.gen, saved.card, e), [saved, e]), hints = useMemo(() => hintsOf(app.gen, card), [card])
  const text = (k: keyof Edits) => ({ value: e[k], onInput: (x: { currentTarget: HTMLInputElement | HTMLTextAreaElement }) => setE({ ...e, [k]: x.currentTarget.value }) })
  const all = (): CardChange => ({ edits: e, tags: cleanTags(tags.split(',')), notes: notes.trim() })
  // Closing with something changed asks first.
  const [asking, ask] = useState(false), first = useMemo(() => JSON.stringify(all()), [])
  const leave = (): void => { if (JSON.stringify(all()) === first) onClose(); else { ask(true); focusOn('.asking .main') } }
  const Part = (k: 'tier' | 'speed' | 'armour', name: string, list: string) => (
    <label>{name}<select value={e[k]} onChange={x => setE({ ...e, [k]: x.currentTarget.value })}>{choicesOf(app, list).map(o => <option key={o.id} value={o.id}>{o.label}</option>)}</select></label>
  )
  return (
    <Modal title="Edit by hand" onClose={onClose} leave={leave} back={[`[data-id="${CSS.escape(saved.card.id)}"] .edit`, '.told-low button']}><div class="sheetin">
      <Close onClick={leave} /><h2>Edit by hand</h2>
      <form onSubmit={x => { x.preventDefault(); onSave(all()) }}>
        <label>Name<input type="text" maxLength={60} {...text('name')} /></label>
        <label>In one line<textarea rows={3} minLength={10} {...text('pitch')} /></label>
        <label>How you play it<textarea rows={5} {...text('asUser')} /></label>
        <div class="three">{Part('tier', 'Tier', 'tiers')}{Part('speed', 'Speed', 'speed-bands')}{Part('armour', 'Armour', 'armour-classes')}</div>
        <label>Tags, with a comma between them<input type="text" value={tags} onInput={x => setTags(x.currentTarget.value)} /></label>
        <label>Your note<textarea rows={3} value={notes} onInput={x => setNotes(x.currentTarget.value)} /></label>
        <div class="check" role="status">
          <b>Balance check.</b> Power {card.build.power} of 10, {unitPrice(app, unitFrom(card)).toLowerCase()} price, complexity {hints.complexity} of 10, {hints.keys} key{hints.keys === 1 ? '' : 's'}.
          {hints.flags.length ? <ul>{hints.flags.map((f, i) => <li key={i} class={f.severity}>{f.severity === 'block' ? 'Must change: ' : 'Look at this: '}{f.reason.replace(/\bT([123])\b/g, 'tier $1')}</li>)}</ul> : ' Nothing to fix.'}
        </div>
        {asking ? (
          <div class="asking" role="alertdialog" aria-label="You changed something. Save it?"><b>You changed something. Save it?</b>
            <button type="submit" class="btn main">Save</button><button type="button" class="btn quiet" onClick={onClose}>Do not save</button><button type="button" class="btn quiet" onClick={() => ask(false)}>Keep editing</button></div>
        ) : null}
        <div class="acts"><button type="submit" class="btn main">Save</button><button type="button" class="btn quiet" onClick={() => onCopy(all())}>Save and make a copy</button><button type="button" class="btn quiet" onClick={onRemove}>Remove from the board</button></div>
      </form>
    </div></Modal>
  )
}

/** Gives the browser a file to save. */
function download(name: string, type: string, text: string): void {
  const a = document.createElement('a'), url = URL.createObjectURL(new Blob([text], { type }))
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
const WRONG = { 'not-json': 'That is not a board from Unit Forge.', 'not-a-board': 'That is not a board from Unit Forge.', newer: 'That board is from a newer version of Unit Forge. Reload the page and try again.' }

export function Exchange({ app, board, onImport, onClose }: { app: AppData; board: Board; onImport: (b: Board) => string; onClose: () => void }) {
  const [pasted, setPasted] = useState(''), [said, say] = useState(''), broken = useMemo(brokenBoard, []), n = board.cards.length, day = new Date().toISOString().slice(0, 10)
  const text = useMemo(() => boardText(app, board), [board]), json = (): string => writeBoard(board, APP_VERSION)
  const bring = (from: string): void => {
    const r = readBoard(from, new Date().toISOString(), c => canShow(app, c))
    if (!r.ok) return say(WRONG[r.problem])
    say(`${onImport(r.board)}${r.lost ? ` ${r.lost} could not be read.` : ''}`)
    setPasted('')
  }
  return (
    <Modal title="Export or import" onClose={onClose}><div class="sheetin">
      <Close onClick={onClose} /><h2>Export or import</h2>
      <h4>As text, for your design document</h4>
      <p>Every card with your stars, tags and notes, in Markdown. It never names a real unit.</p>
      <div class="acts"><CopyButton main text={() => text}>Copy the text</CopyButton><button type="button" class="btn quiet" disabled={!n} onClick={() => download(`unit-board-${day}.md`, 'text/markdown', text)}>Download the text</button></div>
      <h4>As data, for another computer or for the game</h4>
      <p>The whole board as JSON. You can bring it back in below.</p>
      <div class="acts"><button type="button" class="btn quiet" disabled={!n} onClick={() => download(`unit-board-${day}.json`, 'application/json', json())}>Download the data</button><CopyButton text={json}>Copy the data</CopyButton></div>
      <h4>Bring a board in</h4>
      <p>Its cards are added to yours. Nothing on your board changes.</p>
      <label>A file<input type="file" accept=".json,application/json" onChange={e => { const f = e.currentTarget.files?.[0]; if (f) void f.text().then(bring) }} /></label>
      <label>Or paste the data<textarea rows={4} spellcheck={false} value={pasted} onInput={e => setPasted(e.currentTarget.value)} /></label>
      <div class="acts"><button type="button" class="btn quiet" disabled={!pasted.trim()} onClick={() => bring(pasted)}>Add these cards</button></div>
      <p role="status" class="told">{said}</p>
      {broken ? <p>An older board that could not be read is kept in this browser. <button type="button" class="btn quiet" onClick={() => download('unit-board-unreadable.json', 'application/json', broken)}>Download it</button></p> : null}
      {n ? <details><summary>See the text</summary><pre>{text}</pre></details> : null}
    </div></Modal>
  )
}
