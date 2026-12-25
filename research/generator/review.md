# First generator (plan step 3b): the two review passes of 22 December 2026

Three reviewers, each with its own area, read the generator and the checker against the rule sheet ([docs/generator-rules.md](../../docs/generator-rules.md)) and rolled some thousands of cards to measure what they suspected. Two areas made up the first pass (A: the module's rules and locks; C: the checker, the cross-check and the tests), and one the second (B: how the cards read). Every finding was then tried again before anything was changed.

**Result: 38 findings, 38 confirmed, 0 rejected.** 35 are fixed, 2 needed new wording in the patterns (done later the same day, see the end), and 1 stays as a known gap. How each rule is read since then is in section 18 of the rule sheet, "Settled by the two review passes".

"Cards" below are the figures from before the fixes.

## A: the module

| | Finding | How often | Now |
|---|---|---|---|
| A-1 | With a locked weapon on the gunner's seat, its key was counted on the driver, so a good card was refused | a card with four keys on two seats | fixed |
| A-2 | A support unit you ask for got a repair tool above the spice gate, although an ability within it served as well | 66 of 168 tier 1 support cards at spice 1 | fixed |
| A-3 | A locked weapon that aims with the body landed on the gunner's seat | 27 of 40 | fixed |
| A-4 | "No secondary weapon" as a lock still gave a crew with a gunner | 45 of 150 | fixed |
| A-5 | A locked adaptive weapon, resource or conditional weapon came without the pattern it needs | 28 of 30 | fixed |
| A-6 | Locks that only a signature can satisfy worked by luck, after many seconds, or not at all | most seeds at low spice | fixed |
| A-7 | What a locked signature needs was held to the spice gate, so the card was refused | the seeds tried at spice 1 and 3 | fixed |
| A-8 | A locked extra ability that brings another pattern with it was refused with a wrong reason | vehicle and walker, tier 2 | fixed |
| A-9 | The armour model "crew casualties" never came with a one-player vehicle that carries passengers | 0 of 60 cards | fixed |
| A-10 | A lock in the wrong shape was ignored, or crashed the roll | each kind tried | fixed: refused with the reason |
| A-11 | A locked part could break a hard rule (no armour model, a trait twice, a wrong range) | each kind tried | fixed: refused with the reason |
| A-12 | Locks that can never fit took up to 13 seconds, or gave no reason | each kind tried | fixed: at once, with the reason |
| A-13 | With the extra abilities locked to their own values, a weapon can get other traits | 3 of 1,751 cards | known gap; the card is valid |

## B: how the cards read

| | Finding | How often | Now |
|---|---|---|---|
| B-1 | A real name in short form stood on the card ("a Yamato blast") | 464 of 4,002 cards | fixed: 0 |
| B-2 | A sentence about "you buy a ..." did not fit the card (squad, unarmed, seats) | about 1 card in 11 | fixed |
| B-3 | A summary told of a key on an ability that is always on | some variants | fixed |
| B-4 | Three other lines state a fact that is false for some cards ("Unarmed and rooted while it earns") | 307 cards | reworded later that day |
| B-5 | An ability without a key did not take the line that says so | some patterns | fixed |
| B-6 | The pitch was cut in an odd place, or ended on a loose word | some cards | fixed |
| B-7 | Single wordings that read oddly on a card | see below | reworded later that day |

## C: the flags, the checker and the tests

| | Finding | Now |
|---|---|---|
| C-1 | The off-flavour flag did not read a second form's weapon (9 of 435 Allied cards with a second form) | fixed |
| C-2 | Cards with locks were never cross-checked, and the checker gave false alarms on them | fixed: `npm run cross-check -- t6` |
| C-3 to C-10 | The checker let faults pass: primary fire where it is not allowed, a second form's weapon, a word used in both names, wrong keys in the controls, the order of the matchup links, the cut of the pitch, doubles, and terms that are for research only | fixed |
| C-11 | Faults planted in the module that no test caught (a locked name ignored, the odds of eight parts, the name check, the number of attempts) | fixed: `tests/core-measured.test.mjs`; eleven faults planted again, all caught |
| C-12, C-13 | The cross-check and the data check said "passed" when they had checked nothing | fixed |
| C-14 to C-16 | Tests that passed by luck, broke with every new unit, or could not fail | fixed |
| C-17 | Test T5 of the rule sheet did not exist | fixed: all 49 links |
| C-18 | The checker accepted a missing counterplay line too easily | fixed |

## Found after that

The checker, now exact, was run on new cards. It found four more differences, all settled: the pitch was cut back although its last clause was whole; "the key" in one summary; a second form on the ground with a weapon only a flier can drop (2 of about 6,000 cards); and a variant above the spice gate that a lock had made necessary (the checker was wrong there). A longer run with random locks (`t6`, about 18,000 cards with locks) found one more on 10 cards. On 9 of them a part that was rolled freely had taken the place or the key that a locked role needed, so the role got an ability from a higher spice. Such a card is now rolled again (section 18 of the rule sheet, "Nothing left within the gate"). On the tenth the checker was too strict: it did not see that the passenger seats needed that ability. After both fixes those cards pass, and so does the rest of that run.

## For step 4 (the rule-fix round)

**Lines to reword (B-4, B-7) and lines that never show (T-b): done** on 22 December 2026, after Mustafa's answer on the sample cards ("look for solutions and fix the text problems"). The rounds and the counts are in [log.md](log.md); how such a line is written now is in section 18 of the rule sheet, "Settled when the pattern lines were reworded".

**What wording alone could not solve: done** on 25 December 2026 (step 4), but for the last line. How each one is solved:

| What was wrong | How it is solved |
|---|---|
| command-companion, helper-machine: the enemy is told to kill a companion that enemy weapons do not aim at. | Its text now says that weapons that aim by themselves pass it over. A player can still shoot it, so the advice holds. It has its own weakness and matchup reasons. |
| ace-driver: its card gets the takeover advice of the pattern. | The advice was right and the text left something out: it takes the vehicle first, and then drives it better. The text says so now. |
| deploy-into-structure: "hit the site before it finishes" is printed also where nothing is built first. | The line speaks about a building that is still going up, which holds for both. The twist has its own weakness and "countered by" reasons. |
| overload-past-cap together with the hack-machine variant of mind-control: a machine without a crew can be taken after all. | hack-machine excludes the overload, so no card has both. So does lasting-link, which holds one victim at a time and can never overload. hack-machine also has its own strength. |
| reveal-area, global-class-ping: takes the pattern's general "strong against" reasons. | Its own reasons: it finds one kind of enemy, anywhere on the map. |
| block-abilities, break-passives: shared matchup reasons that are true only with "can". | break-passives has its own reasons, about auras, self-repair and stealth. The shared ones now speak about abilities on a key, and are true for the rest without "can". |
| heal-from-debuff, home-field and own-fire: the same. | Each has its own reasons. So have three other twists that the shared reasons did not fit: thrive-on-poison, absorb-shots and borrowed-time. |
| dampen-missile-fire, moving-field: can be rolled as a deployed ability, although the field moves with the unit. | It is passive only. |
| "Two to four seats" passes on a card without passenger seats. No line uses it now. | "seats" is a unit word: such a line needs room for passengers. |

A second reader, from the other model family, judged the 42 new lines: 17 to sharpen, and 8 older lines on the same cards that were wrong for the twist too. All are reworded, but for one that is taken out: being thrown out of its own hazard does not stop own-fire, because its example heals on outside the fire.

- **Still open:** player-translation lines per variant, as the matchup reasons have them in `overrides`. That changes the schema, so it needs Mustafa's approval.

**Questions of rule, not faults.** Mustafa answered them on 25 December 2026: the first stays as it is; for the other three, "Yes, build all three".

- leech-weapon-on-kill requires a gun, and the weapon it steals can count as that gun. Should it need one of its own?
- May the commander hold the movement key? Today the ability that brings it can sit on the commander's seat.
- The same link can stand under "strong against" and "countered by" (508 of 4,002 cards). Is that wanted?
- transform, ground-and-air: the second form need not fly. Should it?
