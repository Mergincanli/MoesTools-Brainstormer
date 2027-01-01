// Small pieces that more than one screen uses.
import type { ComponentChildren, RefObject } from 'preact'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks'
import { drawPart } from '../drawing/draw.ts'
import { drawWhole } from '../drawing/picture.ts'
import type { DrawnUnit } from '../drawing/types.ts'
import { isBare, nameOf, studio, withModel, type What } from '../studio.ts'

/** Tells when a box comes near the screen: a long list opens at once. */
const waiting = new Map<Element, () => void>()
let watcher: IntersectionObserver | undefined
function whenNear(el: Element, draw: () => void): () => void {
  watcher ??= new IntersectionObserver(all => {
    for (const e of all) if (e.isIntersecting) { waiting.get(e.target)?.(); waiting.delete(e.target); watcher?.unobserve(e.target) }
  }, { rootMargin: '400px' })
  waiting.set(el, draw)
  watcher.observe(el)
  return () => { waiting.delete(el); watcher?.unobserve(el) }
}

/** Pictures are drawn one after another, a few milliseconds at a time, so that nothing waits for them. */
const line: (() => void)[] = []
let drawing = false
async function drawLine(): Promise<void> {
  if (drawing) return
  drawing = true
  while (line.length) {
    const end = performance.now() + 9
    while (line.length && performance.now() < end) try { line.shift()?.() } catch (e) { console.error(e) }
    await new Promise(r => setTimeout(r, 6))
  }
  drawing = false
}
/** The old flat drawing, for a browser that cannot draw in 3D. */
function flat({ of: u, at }: What, size: number): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = size
  c.height = Math.round(size * .7)
  if (!at) drawWhole(c, u)
  else if (at === 'body' || at === 'movement') drawWhole(c, { ...u, main: null, second: null, parts: [] })
  else drawPart(c, u, at)
  return c
}
/** What stands in for a real thing that cannot be shown: words, never a shape that is not its own. */
export const Later = ({ hidden = false }: { hidden?: boolean }) => <span class="pic later" aria-hidden={hidden ? 'true' : undefined}>{studio.stage ? 'Model to come' : 'No 3D in this browser'}</span>
/** A picture of a unit, or of one place on it. Without a label it is decoration. */
export function Pic({ of, at, size = 144, label }: What & { size?: number; label?: string }) {
  const box = useRef<HTMLSpanElement>(null), [bare, setBare] = useState(false)
  useLayoutEffect(() => {
    const el = box.current, { stage } = studio, what: What = { of, at }
    if (!el) return
    let on = true
    const put = (): void => { if (on) el.replaceChildren(stage ? stage.picture(what, size) : flat(what, size)) }
    if (stage?.has(what, size)) { put(); return }
    // The picture of the unit before this one goes: it would be wrong.
    el.replaceChildren()
    const off = whenNear(el, () => withModel(of, () => {
      if (isBare(of)) { if (on) setBare(true) } else { line.push(put); void drawLine() }
    }))
    return () => { on = false; off() }
  }, [nameOf({ of, at }), size])
  if (bare) return <Later hidden={!label} />
  return <span key="pic" class="pic" ref={box} {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': 'true' })} />
}
/** A whole unit. */
export const UnitPicture = ({ unit, big = false, label }: { unit: DrawnUnit; big?: boolean; label?: string }) => <Pic key={unit.model} of={unit} size={big ? 520 : 300} {...(label ? { label } : {})} />

const ICONS = {
  grid: 'M4 4h16v16H4zM4 9.3h16M4 14.7h16M9.3 4v16M14.7 4v16', sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M5 5l1.8 1.8M17.2 17.2 19 19M19 5l-1.8 1.8M6.8 17.2 5 19', moon: 'M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z',
  lock: 'M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5zM12 15v3', open: 'M7 11V7a5 5 0 0 1 9.6-2M5 11h14v10H5zM12 15v3', die: 'M12 2.5 20.5 7v10L12 21.5 3.5 17V7zM3.5 7 12 11.5 20.5 7M12 11.5v10', back: 'M9 5 3.5 10.5 9 16M4 10.5h10a6 6 0 0 1 0 12h-3',
  more: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5', mix: 'M3 6h4c6 0 6 12 12 12h2M3 18h4c2 0 3.4-1.3 4.5-3M14 8c1.3-1.3 2.7-2 5-2h2M18 3l3 3-3 3M18 15l3 3-3 3', pin: 'M8 3h8l-1 6 3.5 4h-13L9 9zM12 13v8', check: 'M4 12.5l5.5 5.5L20 6.5', plus: 'M12 4v16M4 12h16', left: 'M15 4l-8 8 8 8',
  fire: 'M3 12h9M12 12l3-5 1 3 5-2-3 4 3 4-5-2-1 3z', wheel: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M3.5 10.5 9.5 11.5M20.5 10.5l-6 1M12 14.5V21', auto: 'M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14M12 2v6M12 16v6M2 12h6M16 12h6', hand: 'M7 10a5 5 0 0 1 10 0v5a5 5 0 0 1-10 0zM12 5v6', close: 'M5 5l14 14M19 5 5 19',
} as const
export type IconName = keyof typeof ICONS
export const Icon = ({ n, s = 20 }: { n: IconName; s?: number }) => <svg class="i" width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={ICONS[n]} /></svg>

/** Is this true of the screen now? It follows a turned phone and a resized window. */
export function useMedia(query: string): boolean {
  const m = useMemo(() => matchMedia(query), [query]), [on, set] = useState(m.matches)
  useEffect(() => { const f = (): void => set(m.matches); f(); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, [m])
  return on
}
/** Do the keys of the app wait now? Somebody types, holds a key down with another one, or has a window open. */
export function keysWait(e: KeyboardEvent): boolean {
  const el = document.activeElement
  return e.ctrlKey || e.metaKey || e.altKey || e.repeat || !!(el && /^(INPUT|SELECT|TEXTAREA|CANVAS)$/.test(el.tagName) && (el as HTMLInputElement).type !== 'range') || !!document.querySelector('dialog[open]')
}
/** Is somebody using the keyboard to get around? */
export const byKeyboard = (): boolean => !!document.activeElement?.matches(':focus-visible')
/** Gives the focus, once the screen has changed, to the first of these that is there and can take it. */
export function focusOn(...places: (string | Element | null | undefined)[]): void {
  requestAnimationFrame(() => {
    for (const p of places) {
      const el = typeof p === 'string' ? document.querySelector(p) : p
      if (el instanceof HTMLElement && el.isConnected && el.getClientRects().length && !el.matches(':disabled')) return el.focus({ preventScroll: !el.closest('.columns') })
    }
  })
}

/** The card that opens beside a list gets the focus. When it closes, the focus goes back to where it was in the list. */
export function useOpenCard(detail: RefObject<HTMLElement | null>, opened: string | null, active: boolean, ready: boolean): void {
  const last = useRef<string | null>(null)
  useEffect(() => {
    detail.current?.scrollTo(0, 0)
    if (active && ready && opened) focusOn(detail.current)
    else if (active && last.current) focusOn(`[data-ref="${CSS.escape(last.current)}"] button`)
    last.current = opened
  }, [opened, ready])
}

/**
 * A window over the page. Escape, the cross and a click beside it close it; `leave` can ask something first. After
 * that the focus goes back to what opened it, or to `back` when that is gone.
 */
export function Modal({ title, onClose, leave = onClose, back = [], children, name = 'sheetbox' }: { title: string; onClose: () => void; leave?: () => void; back?: string[]; children: ComponentChildren; name?: string }) {
  const ref = useRef<HTMLDialogElement>(null), beside = useRef(false)
  const opener = useMemo(() => document.activeElement, [])
  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal(); return () => { if (d?.open) d.close(); focusOn(opener === document.body ? null : opener, ...back) } }, [])
  return (
    <dialog ref={ref} class={name} aria-label={title} onClose={onClose} onCancel={e => { if (e.target === ref.current) { e.preventDefault(); leave() } }}
      onPointerDown={e => { beside.current = e.target === ref.current }} onClick={e => { if (e.target === ref.current && beside.current) leave() }}>
      {children}
    </dialog>
  )
}
export const Close = ({ onClick, label = 'Close' }: { onClick: () => void; label?: string }) => <button type="button" class="round shut" aria-label={label} onClick={onClick}><Icon n="close" /></button>

/** So many out of five, as dots. */
export const Pips = ({ n }: { n: number }) => (
  <span class="pips" role="img" aria-label={`${n} of 5`}>{[1, 2, 3, 4, 5].map(i => <i key={i} class={i <= n ? 'on' : ''} />)}</span>
)

/** A button that says for a moment that something is on the clipboard, or that the browser does not allow it. */
export function CopyButton({ text, children, main = false, onBlocked }: { text: () => string; children: string; main?: boolean; onBlocked?: (text: string) => void }) {
  const [said, say] = useState('')
  useEffect(() => { if (!said) return; const t = setTimeout(() => say(''), 1800); return () => clearTimeout(t) }, [said])
  const copy = async (): Promise<void> => {
    const t = text()
    try { await navigator.clipboard.writeText(t); say('Copied') } catch { say('Copying is blocked here'); onBlocked?.(t) }
  }
  return <button type="button" class={`btn${main ? ' main' : ''}`} onClick={copy}><span aria-live="polite">{said || children}</span></button>
}
