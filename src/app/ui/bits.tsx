// Small pieces that more than one screen uses.
import type { ComponentChildren } from 'preact'
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks'
import { drawWhole } from '../drawing/picture.ts'
import type { DrawnUnit } from '../drawing/types.ts'

/** Draws a canvas when it comes near the screen: a long list opens at once. */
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

/** A canvas that is drawn once for each `of`. Without a label it is decoration. */
export function Canvas({ of, draw, width, height, label }: { of: unknown; draw: (c: HTMLCanvasElement) => void; width: number; height: number; label?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => { const c = ref.current; return c ? whenNear(c, () => draw(c)) : undefined }, [of])
  return <canvas ref={ref} width={width} height={height} {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': 'true' })} />
}
/** A whole unit from above. */
export function UnitPicture({ unit, of = unit, big = false, label }: { unit: DrawnUnit; of?: unknown; big?: boolean; label?: string }) {
  return <Canvas of={of} draw={c => drawWhole(c, unit, big ? -.32 : -.4)} width={big ? 640 : 360} height={big ? 300 : 176} {...(label ? { label } : {})} />
}

/** A window over the page. Escape, the cross and a click beside it close it. */
export function Modal({ title, onClose, children, name = 'sheetbox' }: { title: string; onClose: () => void; children: ComponentChildren; name?: string }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal(); return () => { if (d?.open) d.close() } }, [])
  return (
    <dialog ref={ref} class={name} aria-label={title} onClose={onClose} onClick={e => { if (e.target === ref.current) onClose() }}>
      {children}
    </dialog>
  )
}
export const Close = ({ onClick, label = 'Close' }: { onClick: () => void; label?: string }) => <button type="button" class="shut" aria-label={label} onClick={onClick}>✕</button>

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
  return <button type="button" class={main ? 'main' : ''} onClick={copy}><span aria-live="polite">{said || children}</span></button>
}
