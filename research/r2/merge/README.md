# R2 merge pass

The record of the merge pass of batch R2 (runbook, section 4). Parts 1 and 2 are about Tiberian Dawn and Command & Conquer 4, part 3 about Renegade and part 4 about Kane's Wrath.

## Part 1: joining the 19 units

The checked jobs of `research/r2/fill/` and the two opening-check units of `research/r2/opening/final/` are joined in `data/units/cnc-td.json` (8 units) and `data/units/cnc4.json` (11 units). [fixes.json](fixes.json) lists the changes made on the way, each with the old and the new text. The ones that change a coded value:

| Unit | Change | Why |
|---|---|---|
| Mobile Construction Vehicle | loses the trait deploy-anchor | it unpacks once and never packs up again |
| Stealth Tank | weakness body:casemate becomes mount:body-aim | the reason speaks of turning the whole tank to aim |
| Hijacker | its aura links rally-allies | it protects the friends inside a ring |

## Part 2: the consistency check

Two finders read all 19 units side by side. One had the notes, the registry and the facts that several units repeat. The other had the links and the habits of coding. A skeptic of the other model family then tried to refute every finding.

- 13 findings were judged: 12 confirmed, 1 rejected. Three of the 12 name a problem that another one also names, so there were 9 separate problems. All 9 are fixed. The skeptic found one more, a wrong page number, also fixed.
- [consistency.json](consistency.json) holds the findings, the verdicts and the exact edits.

What changed in coded values:

| Unit | Change |
|---|---|
| Cyborg Commando | gains buildings among its targets: lasers do badly only against reinforced ones, and its profile sends it at them |
| Chem Warrior | gains the weakness mobility:foot: like every soldier in the game he can't spray while he walks |
| Refractor | gains the weakness weapon:laser: it has to halt to shoot, like the game's other laser units |
| Spanner | System Restore links strip-effects alone (settled with the pattern) |

The other fixes are words and notes. One habit is now written down for the whole game: a link that rests on Command & Conquer 4's counter table follows the registry's armour map, so Medium ground is `armour-class:medium` and Heavy is `armour-class:>=heavy`. The battle tanks wear the word Medium but are coded heavy by an earlier decision, so both links miss their mark for those four tanks, and an uncertain entry says so wherever it matters.

## Part 3: Renegade

The five checked jobs `j10-renegade` to `j14-renegade` are joined in `data/units/renegade.json` (11 units). What changed in coded values on the way:

| Unit | Change | Why |
|---|---|---|
| Mobile Rocket Launcher System | guided missiles with lock-on become rockets, projectile, homing | the released code has no hold step and no warning, and the tie-break for piloted games makes that homing |
| Shotgun Trooper | anti-infantry becomes assault, with anti-infantry second | the official words on his gun name no kind of target |
| Hotwire, Rocket Soldier Officer | confidence high becomes medium | the guides beside the wiki are first drafts, and no official text is about these two units |

One finder then read the 11 units side by side, with the notes, the pages and like units of other games: 2 findings, both about notes and both fixed ([consistency-renegade.json](consistency-renegade.json)). No new pattern was needed: the five links of the game go to patterns that exist, and the wish for a pattern that disarms charges is covered by variants of `repair-allies` and `throw-explosive`.

## Part 4: Kane's Wrath

The five checked jobs `j15-cnc3` to `j19-cnc3` are joined in `data/units/cnc3.json` (11 units). The Mammoth Armored Reclamation Vehicle has the short id `cnc3.gdi.marv`, because the manual heads its entry so; the prep and trim records still use the long one. What changed in coded values on the way:

| Unit | Change | Why |
|---|---|---|
| Mechapede, Devourer Tank, Venom | the lasers' delivery: beam becomes hitscan | in the game data each shot lands at once and does its harm in one lump; the Avatar's checker had read it so, and the same reading now holds for the whole game |
| Avatar | countered_by: weapon:explosives becomes pattern:execute-target | a Commando's charge is an ability with its own button, and grenades barely scratch the walker (consistency check) |

One finder then read the 11 units side by side, with the notes, the pages, the released game data and like units of other games: 4 findings, all put in after a look at the game data ([consistency-cnc3.json](consistency-cnc3.json)). One of them (KW-04) was wrong: a second data file limits a Beam Cannon's charge to its owner's Obelisks. The sample check found it, and the old text is back ([checker/result.json](../checker/result.json)). Besides the link above, the other two are facts in notes: what the Avatar can run over, and which donors outrun it.
