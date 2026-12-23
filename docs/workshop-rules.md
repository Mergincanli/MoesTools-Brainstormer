# The parts workshop

What is fitted on a rolled card, so that a unit is more than a gun on a body. Built on 23 December 2026, after Mustafa tried the roll page: "Idk why this feels cheap ... when I do tank and then 4 are parts: it only creates tanks with 2 weapon parts and such". He asked to be ambitious with it.

**Status: on top of the approved generator, and on its way to become official.** On 23 December 2026 Mustafa chose "Merge, then make it the official rules". He then read the rules in plain words and asked for changes: what was a rule becomes a choice of the player, because "it makes it more sandboxy and enables creativity (which is the intention of this tool)". This page has those changes. The exact wording for the rule sheet ([generator-rules.md](generator-rules.md)) and the card schema goes to him for approval first. Until then the rule sheet, the word lists and the schemas are not changed, and `npm run roll`, the sample page and the checker do not use the workshop. A card stays a valid card. The build stands beside it.

## Why the cards felt cheap

Measured on 2,000 rolled tanks:

- 70 to 73% have exactly two weapons, 25 to 29% have one, and about 2% have more. The rule sheet and the card schema stop at two.
- A weapon is only a family, a damage type and a range. How it fires was not said.
- The parts are picked apart from each other, so nothing ties a gun to a signature or to the armour.

## What it adds

| Piece | How many | What it is |
|---|---|---|
| How the main weapon fires | 50 | At least three ways for each weapon family: hold to charge, bounce off walls, burst where you point |
| Extra guns | 19 | They shoot by themselves, by a rule of their own ("shoots drones and aircraft", "watches your back"), or along with the player's fire button |
| Gear | 152 | For the front, the sides, the rear, the roof, the running gear and the inside, by class and by body |
| Rule-breakers | 24 | From spice 3 on: one thing that no other unit may do |

Every piece says what it does and what it costs. The texts are our own ideas, not research, so they quote no game and need no source.

## What the player chooses

| Choice | Values | When nobody chooses |
|---|---|---|
| How many extra parts | 0 to 8 | 5 |
| How many of them are guns | 0 to 4 | From 4 parts on an armed unit gets one, from 6 two, from 8 three. Infantry gets one from 5 and two from 8 |
| How many of those guns shoot by themselves | None to all | All |
| How much the parts have to match | Not at all, some of them, as well as they can | Some of them |
| What sits on a place | Any part that suits the unit's class and body, or nothing | Rolled |
| What stays for the next roll | Any part | Nothing |

## The rules

1. **No new keys.** An extra gun shoots by itself, or it goes along with the fire button the unit already has. Gear works by itself or by how the unit moves. So the key count of the rule sheet (decision 1B) holds.
2. **One part for each place.** The inside holds two.
3. **How much the parts match.** Every piece has tags for what it gives and what it wants, such as `slow` and `aim`. A pick that looks at them goes to the part that makes the most pairs with what is there, plus some luck. With "not at all" no pick looks, with "some of them" half of them do, and with "as well as they can" all do. In the last two settings `forge()` also rolls more than one card on the seed (3 and 6) and takes the one whose own parts belong together best. On 60 units with five parts the number of pairs was 12, 18 and 25.
4. **What a pair says.** Every pair can become a sentence, and a unit shows at most four: "The freeze ray slows them down just enough for the mortar to hit." A low setting has fewer pairs, but nearly every unit still has four sentences.
5. **What a part costs.** Three things, each written on the part:
   - **price**: how many per cent the unit gets dearer (0 to 20);
   - **speed**: how many per cent slower it moves (0 to 10);
   - **in a fight**: what goes wrong because of it, in one sentence.

   A way to fire has only the last one. The per cents are added up over all parts.
6. **What the price does.** From 35% on top the unit costs one cost band more than its card says, and from 55% two. With 3, 5, 7 and 8 parts the average is about 23%, 41%, 56% and 68%.
7. **Power.** One point more for two extra guns, for four parts and for a rule-breaker, up to 10.
8. **A part suits the body.** Tracks go on tracks and wings on wings, and a beast gets horns and claws instead of boots and hatches.
9. **A name suits its unit.** A name does not say something wrong about it: a slow unit is no "Hare", and a flamethrower does not throw "Hail". Wrong words are drawn again from the approved name lists, so no word is new (`names` in `words.json`).
10. **Rule-breakers by spice.** None at spice 1 and 2, 40% at 3, 70% at 4, always at 5. The player can also pick one, or take it off.
11. **The rest of the page.** A fight in four steps, two parts to choose from at the first rank, and at most three weak points, all read from the same tags.
12. **Same request, same unit.** Everything comes from the card's seed. Every choice above counts as part of the request.

The numbers are starting values, until the game has its own.

## Where it is

- `src/core/workshop.ts`: `forge()` for a new unit, `fitOut()` for a card that is there, with parts to keep and places to swap, and `optionsAt()` for everything that fits on one place, for a player who picks by hand.
- `data/workshop/rules.json` holds the numbers, `parts.json` the pieces, and `words.json` the tags of the weapons and abilities and the sentences.
- `tests/workshop.test.mjs` checks the data and 90 built units: places, counts, whole sentences, no real names, keep and swap, and every choice of the player. It also gives 40 renamed cards to the generator's own checker.
- The roll page uses it. It is not in this repository.

## Known limits

- A build is not in the card schema, so the checker and the validator do not read it.
- Nothing is balanced yet. The numbers wait for the game's own values.
- The tags are ours. A pair of parts can fit on paper and still be dull to play.
