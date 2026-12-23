// Builds docs/cards.md, the page of sample cards: twelve whole units from fixed seeds, cards with the parts of the workshop
// on them, rendered by scripts/lib/render-card.mjs (the same renderer as `npm run roll`).
//
//   node scripts/build-cards.mjs [--check]
//
// --check builds the page in memory and exits 1 when the file on disk differs (byte for byte, line endings included);
// without it the page is written.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadGeneratorData, loadWorkshopData, REPO_ROOT } from './lib/generator-data.mjs'
import { renderCard } from './lib/render-card.mjs'
import { GENERATOR_VERSION } from '../src/core/card.ts'
import { forge, withBuild } from '../src/core/workshop.ts'

export const PAGE = 'docs/cards.md'

/** The cards of the page: the three flavours at T1, T2 and T3 (class and role left to the dice), then one card per
 *  flavour at spice 5, each with other choices in the workshop. The seeds were picked so that the nine show six classes, and
 *  the twelve no role, name word, signature noun or main weapon twice. */
export const SAMPLES = [
  { seed: 'soviet-t1-6', spice: 2, inputs: { flavour: 'soviet', tier: 't1' } },
  { seed: 'soviet-t2-26', spice: 3, inputs: { flavour: 'soviet', tier: 't2' } },
  { seed: 'soviet-t3-37', spice: 3, inputs: { flavour: 'soviet', tier: 't3' } },
  { seed: 'allied-t1-7', spice: 2, inputs: { flavour: 'allied', tier: 't1' } },
  { seed: 'allied-t2-33', spice: 3, inputs: { flavour: 'allied', tier: 't2' } },
  { seed: 'allied-t3-17', spice: 3, inputs: { flavour: 'allied', tier: 't3' } },
  { seed: 'empire-t1-6', spice: 2, inputs: { flavour: 'empire', tier: 't1' } },
  { seed: 'empire-t2-35', spice: 3, inputs: { flavour: 'empire', tier: 't2' } },
  { seed: 'empire-t3-26', spice: 3, inputs: { flavour: 'empire', tier: 't3' } },
  { seed: 'soviet-wild-7', spice: 5, inputs: { flavour: 'soviet' }, workshop: { parts: 8 } },
  { seed: 'allied-wild-38', spice: 5, inputs: { flavour: 'allied' }, workshop: { parts: 6, guns: 3, self: 1 } },
  { seed: 'empire-wild-23', spice: 5, inputs: { flavour: 'empire' }, workshop: { parts: 7, fit: 'best' } },
]

/** The page's text. */
export function buildCards(data = loadGeneratorData(), shop = loadWorkshopData()) {
  const cards = SAMPLES.map(s => {
    const r = forge(data, shop, s, s.workshop)
    if (!r.ok) throw new Error(`the sample card for seed ${s.seed} is unavailable: ${r.reason}`)
    return withBuild(r.card, r.build, s.workshop)
  })
  const steering = '`--flavour soviet`, `--tier t2`, `--class walker`, `--role scout`, `--spice 4` or `--parts 8`'
  const lines = [
    '# Sample cards',
    '',
    'Twelve units, straight out of the card generator: nothing on them was put together by hand. Each one is what the',
    'rules make of one seed: a card, with the parts of the [workshop](workshop-rules.md) on it. Read them to judge whether',
    'the units feel right.',
    '',
    'Every weight, count and point behind these cards is a starting value. They will change as the rules are tuned,',
    'and so will the units.',
    '',
    `Roll your own: \`npm run roll -- --seed <any text>\`. Add ${steering} to steer it,`,
    'and `--count 5` for five at once.',
    '',
    `Rolled on data version \`${data.dataVersion}\` with generator version ${GENERATOR_VERSION}.`,
    '',
    'Spice runs from 1 (grounded: common parts that fit the flavour) to 5 (wild: rare mixes).',
    '',
    '## The three flavours at each tier',
    '',
    'Spice 2 at tier 1 and spice 3 at tiers 2 and 3. The flavour and the tier were chosen; the dice chose the rest. Each unit',
    'has five extra parts, as many as it gets when nobody chooses.',
    '',
  ]
  cards.slice(0, 9).forEach(c => lines.push(renderCard(c, data, { level: 3 }), ''))
  lines.push('## One wild card per flavour', '', 'Spice 5. The flavour was chosen, and something in the workshop: the first has eight parts, the second three extra guns',
    'of which you fire two yourself, and the third seven parts that match as well as they can.', '')
  cards.slice(9).forEach(c => lines.push(renderCard(c, data, { level: 3 }), ''))
  return `${lines.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd()}\n`
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  const bad = args.find(a => a !== '--check')
  if (bad) {
    console.error(`unknown argument: ${bad}\nusage: node scripts/build-cards.mjs [--check]`)
    process.exit(2)
  }
  const text = buildCards()
  const file = path.join(REPO_ROOT, PAGE)
  if (args.includes('--check')) {
    let same = false
    try {
      same = fs.readFileSync(file).equals(Buffer.from(text, 'utf8'))
    } catch {
      same = false
    }
    console.log(same ? `${PAGE} is up to date` : `out of date: ${PAGE}; run npm run cards`)
    process.exitCode = same ? 0 : 1
  } else {
    fs.writeFileSync(file, text, 'utf8')
    console.log(`${PAGE} written`)
  }
}
