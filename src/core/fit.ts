// Which of a pattern's lines fit a card, and how they read on it (T-c). A pattern's lines are written for the pattern
// as a whole; a line goes on a card only when it fits that card, and otherwise the pattern's next line is taken
// (text.ts). Two parts:
//   - every line: the notes about where a reason comes from are left out (a bracketed part that names a real thing, and
//     the word that says a matchup was reasoned), before the text check (T-b) reads the line;
//   - the lines for the player who drives the unit (as_user) and the variants' summaries: keys, and in the as_user
//     lines also the words that say what unit you buy, below.
import type { Index } from './data.ts'
import { isKeyKind } from './keys.ts'
import { matchLink, weaponsOf } from './links.ts'
import { realNameInLine } from './names.ts'
import { tellsOfKey } from './patterns.ts'
import type { DraftParts } from './types.ts'

/** The line without the notes about its source: the bracketed parts that name a real thing ("... with use (Battlefield
 *  repair tool)") or say how a reason was reasoned, and "Reasoned:" at the start. */
export function withoutNotes(ix: Index, line: string): string {
  return line
    .replace(/\s*\([^()]*\)/gu, part => (/^\s*\(reasoned\b/iu.test(part) || realNameInLine(ix, part.trim()) !== undefined ? '' : part))
    .replace(/^\s*Reasoned:\s*(\p{L})/u, (_: string, first: string) => first.toUpperCase())
    .trim()
}

/** The words that name the ability's own key: Q and Space as the patterns write them, "the key", or the mouse button of a tool.
 *  E, F, G and X are keys every unit has (enter, shake off, evict, bail out), so a line may name them on any card. */
const NAMED_KEY = /\b(press|pressing|hold|holding|tap|with) (?:Q|Space|left mouse|the key)\b/giu
const TELLS_KEY = /\b(?:press|pressing|hold|holding|tap|with) (?:Q|Space|left mouse)\b|\bthe key\b|^Press\b/iu
export const TELLS_NO_KEY = /\bno key\b/iu

/** Words of a sentence about the unit you buy that need a card without a weapon, or one with a weapon. No typed link says
 *  that a card is unarmed, so these stand here and not in the data (section 18). */
const UNARMED = /\bno (?:real )?(?:gun|weapon)\b|\bunarmed\b/iu
const ARMED = /\bas well as a weapon\b|\b(?:modest|main|default) weapon\b/iu

/** What the fit is judged by: the card's parts, its cost band, and the ability with the input it is bound to. */
export interface FitContext {
  parts: DraftParts
  band: string
  kind: string | undefined
  input: string | undefined
}

/** Does every unit word of the sentences that say what unit you buy fit the card? Words after "such as" are examples. */
function unitWordsFit(ix: Index, line: string, c: FitContext): boolean {
  const table = Object.entries(ix.data.texts.unit_words).sort(([a], [b]) => b.length - a.length)
  for (const sentence of line.match(/[^.!?]+[.!?]*/gu) ?? []) {
    if (!/\byou buy an?\b/iu.test(sentence)) continue
    let own = sentence.replace(/\bsuch as\b.*$/su, '')
    const armed = weaponsOf(c.parts).weapons.length > 0
    if (armed ? UNARMED.test(own) : ARMED.test(own)) return false
    for (const [word, links] of table) {
      const re = new RegExp(`\\b${word}\\b`, 'gu')
      if (!re.test(own)) continue
      if (!links.some(l => matchLink(ix, c.parts, l, c.band) === 'yes')) return false
      own = own.replace(re, ' ') // a longer entry ("T2 or T3") is not read again as a shorter one
    }
  }
  return true
}

/** A variant's summary as it reads on a card whose ability is bound to `input` ("On a key, ..." becomes "On R, ..."), or
 *  undefined when the summary tells of a key and the ability has none. */
export function summaryFor(ix: Index, summary: string, input: string | undefined): string | undefined {
  const line = withoutNotes(ix, summary)
  if (!tellsOfKey(line)) return line
  return input === undefined ? undefined : line.replace(/\bQ\b/gu, input).replace(/\b(?:the|a) key\b/giu, input)
}

const named = (line: string, input: string): string => line.replace(NAMED_KEY, (_: string, verb: string) => `${verb} ${input}`)

/** An as_user line as it reads on this card, with the key the card uses; or undefined when it does not fit. */
export function userLineFor(ix: Index, line: string, c: FitContext): string | undefined {
  const onKey = isKeyKind(ix, c.kind) && c.input !== undefined
  if (onKey ? TELLS_NO_KEY.test(line) : TELLS_KEY.test(line)) return undefined
  if (!unitWordsFit(ix, line, c)) return undefined
  return onKey ? named(line, c.input as string) : line
}
