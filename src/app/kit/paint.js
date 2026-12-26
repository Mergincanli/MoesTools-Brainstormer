// The paint of each faction, taken from its badge. Every surface has a lit colour; the shade is worked out from it.
import { SLOTS } from './shape.js'
export const PAINTS = {
  soviet: { main: '#b81c2e', frame: '#4a3a33', trim: '#e8b02e', panel: '#7d1226', metal: '#a39a8c', rubber: '#37302c', glow: '#ffb52e', accent: '#f6e6bd', ink: '#120d0c', glass: '#ffe9a0' },
  allied: { main: '#1c4fd6', frame: '#4b4542', trim: '#ffe126', panel: '#0d2f8f', metal: '#a9b2bd', rubber: '#322f30', glow: '#7ff0ff', accent: '#f2f5f8', ink: '#0b0d14', glass: '#9fe4ff' },
  empire: { main: '#f4e7c8', frame: '#74196b', trim: '#ee1b1b', panel: '#a02a93', metal: '#b9a9b0', rubber: '#352838', glow: '#ff6f8f', accent: '#ffffff', ink: '#160a16', glass: '#ffc2d0' },
  sand: { main: '#c9b48a', frame: '#5d5346', trim: '#e9dcb8', panel: '#9c8659', metal: '#a5a097', rubber: '#3a3631', glow: '#ffc54a', accent: '#fff6df', ink: '#14110d', glass: '#dff3f5' },
}
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255)
const mix = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k)
/** The shade is darker and leans to a cool violet, never to grey. */
const shadeOf = c => { const k = mix(c.map(x => x * .5), [.16, .08, .26], .22); const l = .3 * c[0] + .59 * c[1] + .11 * c[2]; return l > .7 ? mix(c.map(x => x * .68), [.42, .3, .5], .22) : k }
const lightOf = c => mix(c, [1, .97, .86], .42)
/** The three colour lists the shader wants, for a paint. */
export function coats(paint) {
  const p = typeof paint === 'string' ? PAINTS[paint] : paint, all = SLOTS.map(s => rgb(p[s]))
  return { lit: all.flat(), shade: all.map((c, i) => (SLOTS[i] === 'glow' ? c : SLOTS[i] === 'ink' ? c : shadeOf(c))).flat(), light: all.map((c, i) => (SLOTS[i] === 'ink' ? c : lightOf(c))).flat() }
}
