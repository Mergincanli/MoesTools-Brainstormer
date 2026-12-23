# The parts workshop

What is fitted on a rolled card, so that a unit is more than a gun on a body. Built on 23 December 2026, after Mustafa tried the roll page: "Idk why this feels cheap ... when I do tank and then 4 are parts: it only creates tanks with 2 weapon parts and such". He asked to be ambitious with it.

**Status: a try-out on top of the approved generator.** The rule sheet ([generator-rules.md](generator-rules.md)), the word lists and the schemas are not changed, and `npm run roll`, the sample page and the checker do not use the workshop. A card stays a valid card. The build stands beside it. Whether it becomes the official way to make units is Mustafa's choice.

## Why the cards felt cheap

Measured on 2,000 rolled tanks:

- 70 to 73% have exactly two weapons, 25 to 29% have one, and about 2% have more. The rule sheet and the card schema stop at two.
- A weapon is only a family, a damage type and a range. How it fires was not said.
- The parts are picked apart from each other, so nothing ties a gun to a signature or to the armour.

## What it adds

| Piece | How many | What it is |
|---|---|---|
| How the main weapon fires | 50 | At least three ways for each weapon family: hold to charge, bounce off walls, burst where you point |
| Extra guns | 19 | They shoot by themselves, by a rule of their own ("shoots drones and aircraft", "watches your back"), so they need no key |
| Gear | 137 | For the front, the sides, the rear, the roof, the running gear and the inside, by class |
| Rule-breakers | 24 | From spice 3 on: one thing that no other unit may do |

Every piece says what it does and what it costs you ("But: ..."). The texts are our own ideas, not research, so they quote no game and need no source.

## The rules

1. **A few cards, one taken.** `forge()` rolls six cards on one seed and takes the one whose own parts belong together best. A signature that suits the class counts for it, and one that does not (a tank in disguise) counts against it.
2. **How many parts.** 2 to 8, on top of the card's own; 5 when nobody asks. Each place holds one part, and the inside holds two.
3. **How many guns.** From 4 parts on an armed unit gets one extra gun, from 6 two and from 8 three. Infantry gets one from 5 and two from 8.
4. **No new keys.** Extra guns and gear work by themselves or by how you move. So the key count of the rule sheet (decision 1B) holds.
5. **Parts that work together.** Every piece has tags for what it gives and what it wants, such as `slow` and `aim`. Each round takes the part that makes the most pairs with what is there, plus some luck. Every pair can become a sentence, and a unit shows at most four: "The freeze ray slows them down just enough for the mortar to hit."
6. **Rule-breakers by spice.** None at spice 1 and 2, 40% at 3, 70% at 4, always at 5.
7. **The rest of the page.** A fight in four steps, two parts to choose from at the first rank, and at most three weak points, all read from the same tags.
8. **Same request, same unit.** Everything comes from the card's seed. Kept and swapped parts count as part of the request.
9. **Power and cost** go up with the parts: a point of power for two extra guns, for four parts and for a rule-breaker, and a step of cost at five parts and another at seven. These are starting values.

## Where it is

- `src/core/workshop.ts`: `forge()` for a new unit, and `fitOut()` for a card that is there, with parts to keep and places to swap.
- `data/workshop/rules.json` holds the numbers, `parts.json` the pieces, and `words.json` the tags of the weapons and abilities and the sentences.
- `tests/workshop.test.mjs` checks the data and 90 built units: places, counts, whole sentences, no real names, keep and swap.
- The roll page uses it. It is not in this repository.

## Known limits

- A build is not in the card schema, so the checker and the validator do not read it.
- Nothing is balanced yet. The numbers wait for the game's own values.
- The tags are ours. A pair of parts can fit on paper and still be dull to play.
