# First generator (plan step 3b): where the work stands, and Mustafa's decisions

Written on 13 November 2026, when Mustafa paused the work; updated on 22 December 2026, when he let it go on. A later session continues from this page, [docs/handoff.md](../../docs/handoff.md) and the log next to it ([log.md](log.md)).

## Where the work stands

Done by the pause of 13 November 2026, on branch `claude/quirky-cray-tih1w4`:

- The rule sheet, approved ([docs/generator-rules.md](../../docs/generator-rules.md)); its section 18 lists every reading settled while the work was built and cross-checked.
- The rules as data (`data/generator/`, approval P1), the key count in the validator (P2), the card schema line (P4), the separate rolled-card checker `scripts/check-cards.mjs` (P3).
- The module `src/core/` (four build jobs, two fix rounds), `npm run roll`, `npm run cards` with `docs/cards.md`, and `npm run cross-check`.
- The cross-check with random requests (`npm run cross-check -- t3`): 10,000 rolls, 9,943 cards, none with a problem.

Done on 22 December 2026, on branch `claude/project-thread-8av437`, which starts from the last commit of the branch above:

- His five answers below are built in, one commit each, with his approval in the commit message.
- Two faults with locked extra abilities, found while the answers were built in, are fixed (rule sheet, section 18, "Settled about locks").
- Pull request #10. The checks pass on Windows and Linux.
- The cross-check over every combination of inputs (`t4`, in four parts: `node scripts/cross-check.mjs t4 --seeds 20 --shard 0/4 --out <file>`, then `1/4`, `2/4` and `3/4`), before the review fixes and again after them: each time 190,400 rolls and 187,200 cards, none with a problem.
- Two review passes and their fixes: [review.md](review.md).

He approved the merge to `main`. Batch R4 does not start before he says so.

No decision is open. The questions kept for step 4 are at the end of [review.md](review.md).

Kept for step 4 (the rule-fix round), from the builder's and the checker's notes:

- 215 of the 2,719 pattern lines a card can show name a real game or unit. 115 of them are shown without the bracket that holds the name; for the other 100, all counterplay or player-translation lines, a card takes the next line. (Before the rewording of 22 December 2026: 227 of 2,713, and 145 never showed.)
- The lines and questions the review passes left for it: the end of [review.md](review.md).
- The research marker "Reasoned:" stays in the data; since 22 December 2026 a card leaves it out.
- The rule that body-aim weapons sit on the driver's seat is only prose in the aim-models word list.
- A card has no text for what an extra ability does; the sample page reads it from the pattern.
- Points and weights are starting values: T3 cards sit at the top of the power and complexity scales, and the cost-outside-tier warning hardly ever shows.

## The five decisions

The first four were shown to Mustafa with this wording on 13 November 2026, and TEXT-FIT on 22 December 2026. He answered all five on 22 December 2026; each answer stands under its heading.

### K2-WORDING: the card property for answer K2 A

**Mustafa, 22 December 2026: "approved as written". Built in.** Readings made while building it are in section 18 of the rule sheet.

He answered K2 with A (a signature that is the primary weapon, fired with primary fire, is not a key) and asked to see the exact wording first.

- New optional property on `$defs.abilityPart` in `schemas/concept-card.schema.json`:
  `"primary_fire": { "description": "True when this ability is the card's primary weapon and is fired with primary fire: it then uses no key. Only the signature may set it, and only on a card that has a primary weapon. Left out means false.", "type": "boolean" }`
- New sentence in the validator's header: "A signature that is the card's primary weapon and is fired with primary fire is not a key."
- The validator does not count such a signature as a key, and reports two new errors: "primary_fire is set on an extra ability: only the signature can be the card's primary weapon" and "primary_fire is set, but the card has no primary weapon".
- The example card's signature gets `"primary_fire": true` and its key count goes from 2 to 1; the docs are rebuilt.
- Then: the flag `SIGNATURE_ON_PRIMARY_FIRE_IS_KEY` in `src/core/keys.ts` and `countKeys` in `scripts/check-cards.mjs` follow, with tests.

### DUP-LIST: which pairs of patterns count as one mechanic under two names

**Mustafa, 22 December 2026: "B". Built in:** the 35 entries are in `data/generator/rules.json`.

The list is [duplicates/pairs.md](duplicates/pairs.md): 18 pairs the same mechanic, 18 mostly a repeat, 9 real second tools, 1 rejected, 3 already kept apart by the patterns themselves.

- A: mark the 18 "same" pairs.
- B (recommended): mark the 18 "same" and the 18 "mostly a repeat" pairs.
- C: mark none.

The proposed entries for B are in [duplicates/same-mechanic-proposed.json](duplicates/same-mechanic-proposed.json) (35 entries: 17 same and 18 repeat; the eighteenth "same" pair, X-01, sits inside the widened repeat entry L2-30). For answer A, add X-01 (disguised-bomb with wolf-in-the-column) as its own entry. Nothing is merged or renamed either way.

### DUP-WORDING: the list must be able to name variants

**Mustafa, 22 December 2026: "approved as written". Built in.** The last line below was not right: the checker's `sameMechanicPairs` dropped entries of the new shape without a word. It now reads them, and an entry it cannot read is an error.

All but 3 of the pairs hold between variants, not whole patterns. The approved shape of `same_mechanic` holds pattern ids only.

- New description of `same_mechanic` in `schemas/generator.schema.json`: "Pairs that are one mechanic under two names (rule A11). Each side names a pattern and, when the pair holds only for some of its variants, those variants; a side with no variants means every variant of the pattern. No card holds both sides of a pair. Nothing is merged or renamed. Each pair says whether the two are the same mechanic or mostly a repeat, and why."
- Entries: `{ "a": { "pattern": ..., "variants": [...] }, "b": { ... }, "verdict": "same" | "repeat", "note": ... }`.
- Rule A11 in the rule sheet gains: "A pair you confirm is listed in the rules file, with the variants it holds for, and no card holds both sides."
- The module (`mayJoin` in `src/core/patterns.ts`) and the checker (`sameMechanicPairs`) already read both shapes.

### DV: what the data version covers

**Mustafa, 22 December 2026: "A, approved with the line as written". Built in.**

The name check reads the real names (units, games) and the pattern registry, which the data version does not cover today.

- A (recommended): the data version also covers them. The line in `schemas/concept-card.schema.json` would read: "Content hash of the data the generator reads: the vocabularies, patterns, generator rules, pattern registry and the real names it checks against (data/manifest.json)."
- B: keep it as approved (word lists, patterns, generator rules).

## TEXT-FIT: three card texts that do not fit their card

**Mustafa, 22 December 2026: "A: all three fixes". Built in** as rule T-c.

He asked on 22 December 2026 for a proposal before anything is built. The three cards are three kinds of one fault: a pattern's lines are written for the pattern as a whole, and the generator puts them on a card without looking whether they fit it. Counted on 5,968 rolled cards (random inputs, all spices):

| Card | What is wrong | Cards with this fault |
|---|---|---|
| Icefall A5 | The signature's text gives an example tool from another game in brackets. The text check refuses the whole text for that name, so the card shows the placeholder. | 66 (1%) |
| Lucent E6 | The line says what unit you buy ("a cheap, fast chassis"), and this card is another unit. | 1,074 (18%) |
| Hare Current | The line says to press a key, and this disguise is always on. | 945 (16%) |
| (found on the way) | The line says "Press Q", and the ability sits on R, Shift or Space. | 1,242 (21%) |

**Proposed: a card shows a line only when the line fits the card. If not, it takes the pattern's next line, as it does today for a line that names a real game.** No pattern text changes.

1. **Brackets.** A bracketed part that names a real thing is left out, then the text is checked. This saves 65 of the 66 placeholder texts; the last one is reworded at step 4.
2. **Keys.** A line that tells the player to press a key is shown only for an ability on a key, and the key it names becomes the key the card uses.
3. **Unit words.** A sentence that says what unit you buy is shown only when its words fit the card: cheap = cost very low or low; fast or quick = speed fast or more; slow = speed slow or less; fragile or light = no or light armour; tough = medium armour or more; T1, T2 and T3 = that tier; soldier or infantry = the infantry class.

In a trial on the same 5,968 cards every ability still had a line that fits, so no card falls back to a placeholder there.

The three cards after the fix, as the player:

- **Icefall A5**, signature: "Hold a beam or tool on one ally to restore its health; some versions overheat with use."
- **Lucent E6** starts with: "Your power spikes when a teammate climbs into the specialist seat: their class decides whether you become anti-armour, anti-infantry, anti-air or a repair platform."
- **Hare Current** starts with: "Enemy turrets, drones and computer-driven units ignore you, your marker on their minimap is a friendly one, and enemy players see a teammate's name over your head."

What needs his approval is one new entry in `schemas/generator.schema.json`, for the word list of point 3 in `data/generator/texts.json`:

- `"unit_words"`: "Words in a pattern's line that say what unit you buy, each with the parts a card needs for it (any one of them is enough). A sentence with such a word goes on a card only when the card has such a part; otherwise the card takes the pattern's next line."

And one new rule in the rule sheet, T-c: "A pattern's line goes on a card only when it fits the card: a line that tells the player to press a key needs an ability on a key, and shows the key the card uses; a sentence that says what unit you buy needs a card its words fit. A bracketed part that names a real thing is left out before the text check."

- A (recommended): all three, as worded.
- B: only brackets and keys. No new entry in the schema. Lucent E6 stays as it is until step 4.
- C: none now. The lines are reworded in the patterns at step 4 (the rule-fix round).

## Tokens so far (new tokens: input, cache writes and output, from the agents' own records)

| Part | Estimate given (million) | Used (million) |
|---|---|---|
| Rule sheet, written and checked | 1.5 to 2.5 | 2.40 |
| Check for double patterns | 1.5 to 2.5 | 1.41 |
| Rules as data, text templates and name words | 1 to 1.5 | 0.74 |
| Separate card checker | 1.5 to 2.5 (with the big roll tests) | 1.73 |
| Module: four build jobs and two fix rounds | 5.5 to 8 | 5.15 |
| Review in two passes and fixes | 2 to 3 | about 1.7 to 3.5 (see below) |
| Agents together | | about 13 to 15 |

The review's figure is an estimate. For its five agents only the harness's own count is known: 1.28 million (three reviewers 0.85, two fixers 0.43). For the earlier agents the new tokens were 1.3 to 2.7 times that count.

The session's own work (estimate 3 to 5 million) is not in this table: its tokens are not measured by these records.
