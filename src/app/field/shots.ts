// The look of each weapon family on the test range, by its id in data/vocab. field.ts asks for them.
import { chip, explode, powder, V, type Look } from './blast.ts'
import { powders } from './looks-powder.ts'
import { heavies } from './looks-heavy.ts'
import { energies } from './looks-energy.ts'
import { rares } from './looks-rare.ts'

/** A family that has no look of its own yet. */
export const plain = (colour: string): Look => ({
  colour,
  flash: (s, at, to, size) => powder(s, at, to, size, colour),
  shot: (s, q) => s.solid('shell', q.at, .8 + q.size, colour, { to: q.to }),
  cloud: (s, q) => s.solid('puff', q.at, q.size * 1.6, colour, { shine: .5 }),
  beam: (s, a, b, wide) => s.strip(a, b, .5 * wide, colour),
  hit: (s, at, to, size) => chip(s, at, to, size, colour),
  blast: (s, at, r) => explode(s, at, r),
  wave: (s, at, r, k) => s.mark('ring', at.x, at.z, r * (.2 + .8 * k), colour, 1 - k * k, 0, .12),
  swing: (s, at, a, r, k) => {
    const n = 9, from = a - 1.25, to = from + 2.5 * Math.min(1, k * 1.5), p = (i: number) => { const d = from + (to - from) * i / n; return V(at.x + Math.cos(d) * r * .8, 2.6, at.z + Math.sin(d) * r * .8) }
    for (let i = 0; i < n; i++) { const w = r * .42 * (1 - k * .7); s.strip(p(i), p(i + 1), [w * i / n, w * (i + 1) / n], colour, .55) }
  },
})
const PLAIN = plain('#ffb52e')
export const LOOKS: Partial<Record<string, Look>> = { ...powders, ...heavies, ...energies, ...rares }
/** What a look leaves out comes from the plain one. */
const full = new Map<string, Required<Look>>()
export function lookOf(family: string): Look {
  let l = full.get(family)
  if (!l) { const own = LOOKS[family]; l = { trail: () => {}, ...PLAIN, ...(own ? { ...plain(own.colour), ...own } : {}) } as Required<Look>; full.set(family, l) }
  return l
}
