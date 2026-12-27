# Batch R2, second part: Renegade and Kane's Wrath

This is the report on the last two games of the batch, with 11 units each: Renegade and Kane's Wrath. It ran on 27 December 2026 by [the runbook](../../docs/research-runbook.md), under word lists 1.3.0. The first part, Tiberian Dawn and Command & Conquer 4, has [its own report](README.md).

Kane's Wrath is the entry `cnc3` in the games list. It covers Tiberium Wars too, as Mustafa asked: there is no separate Tiberium Wars.

## TL;DR

- **22 new units.** With the first part the library has 181 units from 15 games.
- **4 new patterns,** all from Kane's Wrath. The library has 107 live ones. Cards and the app's unit builder use them.
- **The word lists and the field rules did not change.**
- **The sample check passed.** Renegade: 137 fields read again, none wrong. Kane's Wrath: 170 fields, 1 wrong. Three of the four patterns: 119 fields, 1 wrong. The limit is 15%. Both are corrected.
- **The final review** made 5 remarks on the units and the patterns. 4 were real, and all are corrected. A reader of this report and the record then found 9 more faults in the texts, also corrected.
- **Rule questions:** 19 new ones, and 5 of them matter most ([rule-problems-2.md](rule-problems-2.md)).

## How it ran

1. **Prep.** Kane's Wrath had notes from October. Renegade had none, so it got new notes. An editor worked in the corrections of the second reader. Then 11 units per game were picked ([trim-renegade.json](prep/trim-renegade.json), [trim-cnc3.json](prep/trim-cnc3.json)). There was no new opening check: the rules had not changed since the first part.
2. **Fill.** Ten jobs of two or three units. One agent researched and coded the units. A second agent, of another model family, read the job again at the sources. Their doubts are in [fill/hesitations.md](fill/hesitations.md), jobs j10 to j19.
3. **Settling.** After each game's first round, the questions that its agents shared were settled once for the whole game and written in [the game notes](../registry-notes/games-r2.md).
4. **Merge pass.** The 11 units of each game were compared with each other. Renegade gave 2 findings and Kane's Wrath 4 ([merge/README.md](merge/README.md), parts 3 and 4).
5. **Patterns.** Two groups, each with a writer and a skeptic, who confirmed 10 corrections ([patterns/README.md](patterns/README.md#kanes-wrath)).
6. **Sample check.** The same seed as in the first part, written down before any draw. [checker/result.json](checker/result.json) has the counts.
7. **Final review.** One reviewer for the units, one for the patterns. The integrator, who is of another model family, tested each remark ([review/findings-2.json](review/findings-2.json)). Then this report and the record were read once more.

## The units

**Command & Conquer: Renegade** (11 units, in `data/units/renegade.json`). It is a shooter: each player is one soldier and can board vehicles for two. That makes it the closest game in the library to Shamble Frontlines. It has no tiers, because everything can be bought from the start while its building stands.

| Unit | Side | Class | Main role | Second roles | Price |
|---|---|---|---|---|---|
| Havoc (`renegade.gdi.havoc`) | GDI | infantry | marksman | anti-infantry | high |
| Raveshaw (`renegade.nod.raveshaw`) | Nod | infantry | anti-armour | anti-infantry | high |
| Mobius (`renegade.gdi.mobius`) | GDI | infantry | assault | none | high |
| Hotwire (`renegade.gdi.hotwire`) | GDI | infantry | support | anti-infantry, area-denial | low |
| Rocket Soldier Officer (`renegade.shared.rocket-soldier-officer`) | both sides | infantry | anti-armour | anti-infantry | very-low |
| Black Hand Stealth Soldier (`renegade.nod.black-hand-stealth-soldier`) | Nod | infantry | infiltrator | scout, raider | low |
| Shotgun Trooper (`renegade.shared.shotgun-trooper`) | both sides | infantry | assault | anti-infantry | very-low |
| Flame Tank (`renegade.nod.flame-tank`) | Nod | vehicle | anti-infantry | assault | medium |
| Mobile Artillery (`renegade.nod.mobile-artillery`) | Nod | vehicle | siege | anti-infantry | low |
| Mobile Rocket Launcher System (`renegade.gdi.mobile-rocket-launcher-system`) | GDI | vehicle | siege | anti-armour | low |
| Armored Personnel Carrier (`renegade.gdi.armored-personnel-carrier`) | GDI | vehicle | transport | anti-infantry, assault | low |

**Command & Conquer 3: Kane's Wrath** (11 units, in `data/units/cnc3.json`)

| Unit | Side | Class | Main role | Second roles | Tier | Price |
|---|---|---|---|---|---|---|
| Titan (`cnc3.steel-talons.titan`) | Steel Talons (GDI) | walker | assault | anti-armour | t1 | medium |
| Mechapede (`cnc3.scrin.mechapede`) | Scrin | walker | assault | anti-armour, anti-air | t3 | medium |
| Beam Cannon (`cnc3.nod.beam-cannon`) | Nod | vehicle | siege | buffer | t2 | medium |
| MARV (`cnc3.gdi.marv`) | GDI | vehicle | logistics | assault, anti-infantry | t3 | very-high |
| Avatar (`cnc3.nod.avatar`) | Nod | walker | anti-armour | assault, anti-infantry | t3 | very-high |
| Shadow Team (`cnc3.nod.shadow`) | Nod | infantry | infiltrator | scout, anti-infantry | t2 | low |
| Zone Shatterer (`cnc3.zocom.zone-shatterer`) | ZOCOM (GDI) | hover | anti-infantry | none | t2 | high |
| Buzzers (`cnc3.scrin.buzzers`) | Scrin | infantry | anti-infantry | none | t1 | very-low |
| Saboteur (`cnc3.nod.saboteur`) | Nod | infantry | infiltrator | engineer, area-denial | t1 | very-low |
| Devourer Tank (`cnc3.scrin.devourer-tank`) | Scrin | hover | assault | none | t2 | high |
| Venom (`cnc3.nod.venom`) | Nod | aircraft | anti-infantry | scout, anti-air | t2 | low |

All units of Kane's Wrath are coded with high confidence, because the makers released its game data. Of the Renegade units, the four vehicles and the Black Hand Stealth Soldier have high. The other six have medium: one wiki and guides by single players describe them, and no official text says more.

## Coverage gained

| Class | Renegade | Kane's Wrath |
|---|---|---|
| infantry | 7 | 3 |
| vehicle | 4 | 2 |
| walker | 0 | 3 |
| hover | 0 | 2 |
| aircraft | 0 | 1 |

- **Main roles:** assault 5, anti-infantry 4, anti-armour 3, siege 3, infiltrator 3, and one each of marksman, support, transport and logistics.
- **New in the library:** a worm that buys itself new body parts, a tank that charges its gun at a resource field, a walker that tears parts off its own side's vehicles, a beam that bounces off a friendly aircraft, a team that plants a marker for far guns, and soldiers as a player really plays them in a shooter.

## The new patterns

All four are `proposed`, like the older ones: Mustafa approves them in a pattern review.

| Pattern | What it is | Unit |
|---|---|---|
| `relay-off-ally` | your shot bends off a teammate who holds still, and flies on past your own reach | Beam Cannon, Venom |
| `spot-for-artillery` | you mark a place, and a teammate's far gun can shell it | Shadow Team |
| `grow-segments` | you buy body parts one by one, and a lost one takes all behind it | Mechapede |
| `brace` | you take less harm for a moment and pay for it in speed or fire | Titan |

`brace` was planned since the start and had no example until now. It is a plain mechanic, so it stays out of the top 30. That list holds the same patterns as before, and places 3 and 4 swapped. Renegade needed no new pattern.

## Units that break rules, and gaps

- **8 recorded breaks of a combination rule,** one each on Havoc, Raveshaw, Mobius, the Flame Tank, the Shadow Team, the Buzzers, the Saboteur and the Devourer Tank. Four of them come from how the game files a weapon's damage, two from a slow speed, one from a target and one from fixed guns that a second player fires.
- **24 fit notes on 16 units.** A fit note says that no word fitted. Three units ask for the same new pattern: calling an airlift for yourself. The full list is in [rule-problems-2.md](rule-problems-2.md#gaps-in-the-word-lists).
- **One odd result to know:** the MARV, the biggest tank of Kane's Wrath, is coded as logistics, because the manual's line says that it can harvest. The rule was followed as written (item 300).

## Copied wording

The rule: never six or more words in a row from a page.

- **The full comparison** of 27 December 2026 went over all units, all patterns, this record and the game notes. It took every page of the Command & Conquer Wiki, GameReplays, CNCNZ, StrategyWiki, Steam, W3D Hub and the published game code that the library names, and the pages that the four new patterns cite: about 1,350 addresses. No unit and no pattern shares a run of words with them. About a dozen short matches came up in the record, such as lists of unit names. They are reworded, in text only.
- **11 addresses could not be read:** folders, misspelt addresses in the record, a page that answered with an error, and two that asked us to slow down. No unit and no new pattern of this part cites any of them.
- **The manuals** were compared by hand, because the tool can't read a PDF: one for Renegade and three for Kane's Wrath and Tiberium Wars. The only shared run is the name of a game. The scan of the 2007 manual has some garbled words, so that comparison is weaker.

## What went wrong

- **A wrong correction was put in and taken out again.** The comparison of the Kane's Wrath units said that a Beam Cannon can charge a teammate's Obelisk. The integrator checked one data file and agreed. The sample check found a second file that limits it to the owner's. The text is right again.
- **Lasers were first coded in two ways.** The coders took the word list's usual answer for a laser, a held beam. One checker read the game data and saw that each shot lands at once. The whole game now follows the data.
- **Some pages were out of reach.** CNCNZ answers some pages with a bot check. They were left alone. Liquipedia and the web archive were asked for nothing.
- **Our page reader drops the tags of the makers' data files,** so agents read those files as plain text instead.
- **Who checked the final review.** The runbook wants a separate skeptic. With 5 remarks the integrator did it alone.

## Decisions

**Left for Mustafa.** Until he answers, the current rules hold, and nothing waits for it.

1. **When to take the 19 rule questions?** Each has its own advice in [rule-problems-2.md](rule-problems-2.md). Advice: one round for the whole batch, together with the 18 of the first part and those of batch R5.
2. **What does a mark do when nobody on the team has a far gun?** It only shows the ground, or the card is offered only beside such a gun. Advice: it only shows the ground.
3. **Whose shots bend off a mirror?** Any teammate's, or only those of a player who has the ability. Advice: only that player's, which is easier to balance. Questions 2 and 3 can wait until such a card is built into the game.

The first part left three more questions about patterns. They are in [its report](README.md#decisions).

**Taken in the batch** (each can be reversed):
- A weapon or a button that only one subfaction has is told on the main side's unit.
- What a unit gains from riders, donor vehicles or bought parts is told in notes, and the unit is coded as it is bought.

## Left open

- `tether-to-target` (an older pattern) says in one version that it beats fast raiders and that fast enemies beat it. `brace` had the same fault, and it is corrected there.
- MechWarrior's Raven marks targets for far missiles. It could link `spot-for-artillery` too.
- `band-together` could get a version for guns that join their fire, as Beam Cannons do.

## Files

| Path | What it holds |
|---|---|
| [prep/](prep/) | Notes, edits and unit lists: `prep-`, `edit-` and `trim-` for `renegade` and `cnc3` |
| `fill/j10-renegade` to `fill/j19-cnc3` | Each job's units after its check, its report and the check |
| [merge/](merge/README.md) | The comparison of the units (parts 3 and 4) |
| [patterns/result-cnc3.json](patterns/result-cnc3.json) | The pattern phase of Kane's Wrath |
| [checker/](checker/) | The sample check |
| [review/findings-2.json](review/findings-2.json) | The final review |
| [rule-problems-2.md](rule-problems-2.md) | The rule questions |
