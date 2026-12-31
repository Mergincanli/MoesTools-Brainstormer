// The marks an army paints on its vehicles. They lie flat on a surface: Y points out of it, +Z is up on the vehicle.
import { rect, star } from '../../shape.js'

/** White for the star and the edge of the cross: paint.accent. Red for the Soviet star: paint.trim. */
export function mark(k, army, r = .8) {
  if (army === 'us' || army === 'uk' || army === 'ca' || army === 'fr') k.plate(star(r), .05, { m: 'accent', b: 0 })
  else if (army === 'su') k.plate(star(r), .05, { m: 'trim', b: 0 })
  else if (army === 'de' || army === 'dak') k.one(() => {
    // the plain beam cross: white corners around black beams, nothing else ever
    for (const turn of [0, Math.PI / 2]) k.at(0, 0, 0, () => { k.plate(rect(r * .74, r * 2), .04, { m: 'accent', b: 0 }) }, [0, turn, 0])
    for (const turn of [0, Math.PI / 2]) k.at(0, .03, 0, () => { k.plate(rect(r * .4, r * 2), .05, { m: 'ink', b: 0 }) }, [0, turn, 0])
  })
}
