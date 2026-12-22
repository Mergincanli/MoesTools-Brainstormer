// Which of a pattern's lines fit a card, and how they read on it (T-c). A pattern's lines are written for the pattern
// as a whole; a line goes on a card only when it fits that card, and otherwise the pattern's next line is taken
// (text.ts). Two parts:
//   - every line: a bracketed part that names a real thing is left out, before the text check (T-b) reads the line;
//   - the lines for the player who drives the unit (as_user): keys and unit words, below.
import type { Index } from './data.ts'
import { isKeyKind } from './keys.ts'
import { matchLink } from './links.ts'
import { realNameIn } from './names.ts'
import type { DraftParts } from './types.ts'

/** The line without the bracketed parts that name a real thing ("... with use (Battlefield repair tool)"). */
export function withoutNamedBrackets(ix: Index, line: string): string {
  return line.replace(/\s*\([^()]*\)/gu, part => (realNameIn(ix, part.trim()) === undefined ? part : '')).trim()
}

/** The words that name the ability's own key: Q and Space as the patterns write them, or the mouse button of a tool.
 *  E, F, G and X are keys every unit has (enter, shake off, evict, bail out), so a line may name them on any card. */
const NAMED_KEY = /\b(press|pressing|hold|tap|with) (?:Q|Space|left mouse)\b/giu
const TELLS_KEY = /\b(?:press|pressing|hold|tap|with) (?:Q|Space|left mouse)\b|\bthe key\b|^Press\b/iu
const TELLS_NO_KEY = /\bno key\b/iu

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
    for (const [word, links] of table) {
      const re = new RegExp(`\\b${word}\\b`, 'gu')
      if (!re.test(own)) continue
      if (!links.some(l => matchLink(ix, c.parts, l, c.band) === 'yes')) return false
      own = own.replace(re, ' ') // a longer entry ("T2 or T3") is not read again as a shorter one
    }
  }
  return true
}

/** An as_user line as it reads on this card, with the key the card uses; or undefined when it does not fit. */
export function userLineFor(ix: Index, line: string, c: FitContext): string | undefined {
  const onKey = isKeyKind(ix, c.kind) && c.input !== undefined
  if (onKey ? TELLS_NO_KEY.test(line) : TELLS_KEY.test(line)) return undefined
  if (!unitWordsFit(ix, line, c)) return undefined
  return onKey ? line.replace(NAMED_KEY, (_: string, verb: string) => `${verb} ${c.input}`) : line
}
