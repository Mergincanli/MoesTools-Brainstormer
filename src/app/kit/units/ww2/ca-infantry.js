// Canadian infantry in Italy: battledress of the Canadian make, a little greener than the British one, the red patch of the 1st Division on both sleeves. The dress itself is in uk-dress.js, the helmet in uk-dress-desert.js, the PIAT in uk-commandos.js.
import { soldier, face, dyed, hang, around, BELT } from './people.js'
import { kneeling } from './su-partisans.js'
import { piat } from './uk-commandos.js'
import { held } from './de-dress.js'
import * as D from './uk-dress.js'
import * as T from './uk-dress-desert.js'
export const models = {}

/** The signs of a man of the 1st Canadian Division on one sleeve: the title CANADA, light letters on khaki cloth, and below it the plain red oblong, 7.6 by 5 cm. For blouse({ badges }). text: what the title says, ground, red: the slots. */
export const oldRedPatch = (k, S, s, { text = 'CANADA', ground = 'main', red = 'rubber' } = {}) => dyed(k, { glow: ['trim', true] }, () => { D.title(k, S, s, { text, m: ground, letters: 'glow', w: 7.4, high: 1.3 }); D.redPatch(k, S, s, { m: red }) })

// A private of the Loyal Edmonton Regiment, 1st Canadian Infantry Division, in the streets of Ortona, December 1943: on one knee behind the corner of a house he has the PIAT in the shoulder and looks along its sights, a bomb lies in the trough. Battledress buttoned up to the neck, title and red patch, the flat helmet under its net, web belt and braces with the two pouches, the water bottle behind the right hip, the bayonet on the left, web anklets.
const KNEEL = kneeling({ foot: [.76, 2.0], bones: { chest: .42, bow: .16, neck: 2.07, headZ: .44 } })
models['ca-inf-shock-section'] = {
  family: 'ca-infantry', real: true,
  paint: { main: '#686044', panel: '#4f4f38', trim: '#a69c74', frame: '#5d3d28', metal: '#38393a', rubber: '#b22a2c', glow: '#ffffff', accent: '#cf9a78', ink: '#15120f', glass: '#8d7a42' },
  build: (rig, u) => soldier(rig, u, {
    pose: { butt: [-.83, 2.1, .63], rot: [.02, .31, .01], right: [-.84, -.53, .07], left: [.77, -.62, .11] }, bones: KNEEL.bones, look: .28, more: KNEEL.more,
    gun: held(piat, { bar: [-.25, .97, -.03], back: [-.84, -.2, .5], fixed: true }, { at: [0, -3.4, 16], bar: [.22, -.09, .97], back: [-.4, -.92, 0], fixed: true }), gunOptions: { m: 'panel', shell: 'frame', band: 'glass' },
    coat: KNEEL.coat(D.blouse({ neck: 'closed', badges: (k, S, s) => oldRedPatch(k, S, s) })), legs: KNEEL.legs(D.serge(), { m: 'main' }),
    // the head leans over to the sights
    head(k) { k.at(0, 0, 0, () => { face(k, { who: 'b', beard: .7, tired: .7, hair: 'frame', look: 0 }); k.at(0, 0, -.01, () => T.dish(k, { net: 'main' }), [-.02, 0, 0]) }, [0, 0, .2]) },
    belt(k, S) { D.belt37(k, S); D.braceEnds(k, S); hang(k, S, BELT, around(S, BELT, .24), () => D.frog37(k), { off: 1.2 }); hang(k, S, BELT, around(S, BELT, -.33), () => D.bottle37(k, { m: 'panel' }), { off: 1 }) },
    chest(k, S) { D.straps37(k, S, { pack: false }); for (const s of [1, -1]) hang(k, S, .74, s * .56, () => D.pouch37(k), { off: .3 }) },
  }),
}
