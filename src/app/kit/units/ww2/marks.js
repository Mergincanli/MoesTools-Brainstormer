// The marks an army paints on its vehicles. They lie flat on a surface: Y points out of it, +Z is up on the vehicle.
import { star } from '../../shape.js'
import { begin } from './armour.js'

/**
 * White for the star and the edge of the cross: paint.accent. Red for the Soviet star: paint.trim.
 * It is paint: faces without a rim, a finger's breadth over the plate so that they also lie free on one that is not quite flat. Wrap it in painted() of rolling.js, then it gets no ink line.
 */
export function mark(k, army, r = .8) {
  const bars = (m, w, y) => { begin(k, m); for (const turn of [0, 1]) { const p = (a, b) => (turn ? [b, y, -a] : [a, y, b]); k.quad(p(-w, r), p(w, r), p(w, -r), p(-w, -r), [0, 1, 0]) } }
  k.one(() => {
    if (army === 'de' || army === 'dak') { bars('accent', r * .37, .034); bars('ink', r * .2, .042); return } // the plain beam cross: white corners around black beams, nothing else ever
    begin(k, army === 'su' ? 'trim' : 'accent'); const S = star(r), at = i => [S[i % 10][0], .034, S[i % 10][1]]
    for (let i = 0; i < 10; i++) k.tri([0, .034, 0], at(i), at(i + 1), [0, 1, 0])
  })
}
