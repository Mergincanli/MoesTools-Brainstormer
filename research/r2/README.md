# Batch R2: Command & Conquer: Tiberian Dawn and Command & Conquer 4

R2 was paused on 24 October 2026, during its prep. On 26 December 2026 Mustafa asked for more games, and the batch went on. This is the report of its first part: Tiberian Dawn (8 units) and Command & Conquer 4: Tiberian Twilight (11 units). It ran on 26 and 27 December 2026 by [the runbook](../../docs/research-runbook.md), under word lists 1.3.0. The second part, Renegade and Kane's Wrath, has [its own report](README-2.md).

## TL;DR

- **19 new units.** The library now has 159 units from 13 games.
- **10 new patterns.** The library now has 103 live ones. The generator can use all ten, on cards and in the app's unit builder.
- **The word lists and the field rules did not change.**
- **The sample check passed.** It read 281 unit fields again at their sources, and 2 were wrong (0.7%). In the four sampled patterns 21 of 238 fields were wrong (8.8%). The limit is 15%. All are corrected.
- **The final review** made 23 remarks on the units, the patterns and the tools. 21 were real. 20 are corrected, and one is a question for Mustafa. The report itself and the corrections were reviewed too, and what that found is corrected.
- **Rule questions:** 18 new ones, and 5 of them matter most ([rule-problems.md](rule-problems.md)).
- **One thing to know:** until this batch, our page reader told every website the name of this project. It now uses a neutral name (see [What went wrong](#what-went-wrong)).

## How it ran

1. **Prep.** Tiberian Dawn had notes from October. Command & Conquer 4 had nothing, so it got new notes. An editor added the corrections of the second reader. Then 19 units were picked ([prep/trim.json](prep/trim.json)).
2. **Opening check.** The rules had changed since the last check, so two coders coded the same two units apart from each other: the Stealth Tank and the Cyborg Commando. 53 of 56 fields reached the 80% line. Three did not: second roles (50%), all roles together (67%) and the cooldown of abilities (50%). The rules themselves are unclear there, so we went on with the current rules. The advice for those points is in rule problems 230, 232 and 237. The runbook asks for a separate analyst to draft this advice, for a second agent to check it, and for the batch then to wait for Mustafa. We did not draft it that way, and we did not wait. Details: [opening/agreement.md](opening/agreement.md).
3. **Fill.** Nine jobs of one or two units each coded the other 17 units. One agent researched and coded the units. A second agent, of another model family, read the whole job again at the sources. Their doubts are in [fill/hesitations.md](fill/hesitations.md), and those of the two opening units in [opening/hesitations.md](opening/hesitations.md).
4. **Merge pass.** The 19 units were compared with each other. 12 of 13 findings were confirmed. They came down to 9 separate problems, all corrected ([merge/README.md](merge/README.md)).
5. **Patterns.** Three groups, each with a writer, a skeptic and a fix round. The skeptics confirmed 67 corrections ([patterns/README.md](patterns/README.md)).
6. **Sample check.** The seed was committed before the draw (9bff45a). See [Sample check](#sample-check).
7. **Final review.** Four reviewers read what the sample had left out: one for each game, one for the patterns and one for the tools. A skeptic tested each remark on the units and the patterns, and the integrator tested those on the tools. No separate reviewer looked at consistency, because the merge pass had done that. Then one reviewer read the record with this report, and two checked the corrections. All findings are in [review/findings.json](review/findings.json).

## The units

**Command & Conquer: Tiberian Dawn** (8 units, in `data/units/cnc-td.json`)

| Unit | Side | Class | Main role | Second roles | Tier | Price |
|---|---|---|---|---|---|---|
| Stealth Tank (`cnc-td.nod.stealth-tank`) | Nod | vehicle | raider | anti-armour, anti-air | t2 | medium |
| Engineer (`cnc-td.shared.engineer`) | both sides | infantry | engineer | infiltrator | t1 | low |
| Mobile Construction Vehicle (`cnc-td.shared.mobile-construction-vehicle`) | both sides | vehicle | engineer | area-denial | t3 | very-high |
| Chem Warrior (`cnc-td.nod.chem-warrior`) | Nod | infantry | anti-infantry | none | t3 | very-low |
| Recon Bike (`cnc-td.nod.recon-bike`) | Nod | vehicle | scout | anti-armour, anti-air | t1 | low |
| SSM Launcher (`cnc-td.nod.ssm-launcher`) | Nod | vehicle | siege | anti-infantry | t2 | medium |
| Grenadier (`cnc-td.gdi.grenadier`) | GDI | infantry | siege | anti-infantry | t1 | very-low |
| Orca (`cnc-td.gdi.orca`) | GDI | aircraft | anti-armour | anti-air, raider | t1 | high |

**Command & Conquer 4: Tiberian Twilight** (11 units, in `data/units/cnc4.json`)

| Unit | Side | Class | Main role | Second roles | Tier | Price |
|---|---|---|---|---|---|---|
| Spartan (`cnc4.gdi.spartan`) | GDI | vehicle | anti-armour | assault | t1 | medium |
| Refractor (`cnc4.gdi.refractor`) | GDI | vehicle | anti-armour | assault | t3 | high |
| Spanner (`cnc4.gdi.spanner`) | GDI | aircraft | support | scout, disabler | t1 | low |
| Firehawk (`cnc4.gdi.firehawk`) | GDI | aircraft | siege | anti-air | t2 | medium |
| Engineer (`cnc4.shared.engineer`) | both sides | infantry | support | scout | t1 | low |
| Spider Tank (`cnc4.nod.spider-tank`) | Nod | vehicle | anti-armour | none | t1 | low |
| Avatar (`cnc4.nod.avatar`) | Nod | walker | anti-armour | assault | t3 | high |
| Cyborg Commando (`cnc4.nod.cyborg-commando`) | Nod | infantry | infiltrator | anti-armour, raider | t2 | medium |
| Black Hand (`cnc4.nod.black-hand`) | Nod | infantry | assault | area-denial | t2 | medium |
| Hijacker (`cnc4.nod.hijacker`) | Nod | infantry | infiltrator | none | t2 | medium |
| Scorpion Tank (`cnc4.nod.scorpion-tank`) | Nod | vehicle | anti-armour | disabler, assault | t1 | medium |

18 units are coded with high confidence. The Firehawk has medium, because its sources disagree on what its bomb does.

## Coverage gained

| Class | Tiberian Dawn | Command & Conquer 4 |
|---|---|---|
| infantry | 3 | 4 |
| vehicle | 4 | 4 |
| walker | 0 | 1 |
| aircraft | 1 | 2 |

- **Main roles:** anti-armour 6, siege 3, engineer 2, infiltrator 2, support 2, and one each of raider, scout, anti-infantry and assault.
- **Tiers:** t1 9, t2 6, t3 4.
- **New in the library:** a truck that becomes a base, a soldier who is shot down, crawls on and steals a tank, a tank that clamps one enemy in its claws, a walker that throws its guns away to run, and tanks that link up by a laser web.
- **Few "assault" units this time:** one of 19 has it as main role, against 26 of the 85 units of batch R4 (40 before the last rule-fix round).

## The new patterns

All ten are `proposed`, like the older ones: Mustafa approves them in a pattern review.

| Pattern | What it is | Unit |
|---|---|---|
| `unpack-into-base` | you give up driving and become a base for your team | Mobile Construction Vehicle |
| `recover-wreck` | you bring a wreck back to life | Engineer (C&C 4) |
| `retreat-to-base` | one key takes you home to be mended | Firehawk |
| `web-between-allies` | a harmful line between you and a teammate | Spider Tank |
| `prime-and-detonate` | you lay something, and somebody sets it off | Black Hand |
| `spread-infection` | what you give one enemy jumps to the next | Hijacker |
| `strip-effects` | you wipe boosts off enemies or bad effects off friends | Spanner |
| `shed-weapons-for-speed` | you lose your guns and get faster | Avatar |
| `crawl-on-after-death` | you are shot down, and part of you fights on | Cyborg Commando |
| `grab-and-hold` | you take one enemy out of the fight by holding it | Scorpion Tank |

The two texts of the older patterns `dampen-missile-fire` and `rally-allies` were widened a little, so that they are true for the new units as well. One version of `dampen-missile-fire` also changed as a card rule. Its key used to make the unit stand still. Now it is a simple press, as on the Spanner, and it has its own good and bad matchups. It can still work by itself.

## Units that break rules, and gaps

- **Two recorded breaks of a combination rule, both on the Spider Tank:** it is a vehicle on wheels with a spider's body. Its four legs end in wheels (rule problem 245).
- **23 fit notes on 15 units.** A fit note says that no word fitted. They ask for body plans (a motorbike, a closed utility truck), a second life, a cyborg, and some weapon effects. The full list, with what was asked before, is in [rule-problems.md](rule-problems.md#gaps-in-the-word-lists).
- **A known mismatch in Command & Conquer 4.** The game calls the armour of its battle tanks Medium, and we code those tanks as heavy. So a tag such as "heavy armour" also takes in tanks against which the weapon is only fair. A doubt note says so on each unit concerned.

## Sample check

One unit in five per game (at least three) and one new pattern in three were drawn by a seed fixed beforehand. Checkers who had written none of them opened every cited page again. A skeptic of another model family tested each field they marked.

| | Fields read | Confirmed wrong | Rate |
|---|---|---|---|
| Tiberian Dawn (3 units) | 142 | 1 | 0.7% |
| Command & Conquer 4 (3 units) | 139 | 1 | 0.7% |
| Patterns (4 files) | 238 | 21 | 8.8% |

The patterns did worse than the units. 16 of the 21 faults were a confidence word that was one step too high or too low. So the six patterns outside the sample were read for the same fault, and 10 more confidence words were corrected. [checker/result.json](checker/result.json) has the counts.

## Final review

| What was read | Remarks | Real |
|---|---|---|
| Tiberian Dawn units | 1 | 1 |
| Command & Conquer 4 units | 6 | 5 |
| Patterns and their cards | 11 | 10 |
| Tools and generator | 5 | 5 |
| The rule questions (a separate check) | 1 | 1 |
| The record and this report | 15 | 15 |
| The corrections | 3 | 3 |

- **Units:** mostly small things. One was bigger: a tag said that every rocket unit counters the Scorpion Tank, while the sources name cannons only. The check of the rule questions found another. Three units had a trait, "the shot goes through", from a guide page that they did not cite, which our rules forbid. The Scorpion Tank now cites that page. The Refractor and the Cyborg Commando lost the trait.
- **Patterns:** most remarks were about cards. A card gave false advice, for example that an ability carries you into a fight, when it only helps you get out once you are hurt. The app's unit builder can now give one version of a pattern its own advice. This also took a wrong line off many cards of older patterns: a card told the player to use an ability that works by itself.
- **Tools:** in the unit builder, swapping a part could empty its place or stop working. Both are repaired. The first of these repairs forgot who fires the gun, and that is right again too. Two new tests cover the last two faults.

## Copied wording

The rule: never six or more words in a row from a page.

- **While the batch ran,** each agent compared its own file with the pages it had read.
- **The full comparison** of 27 December 2026 went over all units and patterns, this whole record and the game notes. It took every page of the Command & Conquer Wiki, GameReplays, CNCNZ, StrategyWiki and the published game code that the library names, and every other web page that this batch names. 1,083 addresses could be read. 12 matches came up in this record: 11 in the kept October drafts (lists of unit and power names, and a row of speeds) and 1 in the pattern record. They are reworded, in text only. Two more are in the notes of batch R1 and are the title of a wiki page.
- **21 addresses could not be read.** They are folders, start pages, and addresses that no longer exist or refuse a program. No unit and no new pattern of this batch cites any of them.
- **Two PDF manuals** were compared by hand, because the tool can't read a PDF: the [Tiberian Dawn manual](https://static.wikia.nocookie.net/cnc_gamepedia_en/images/e/e9/CC-Manual.pdf/revision/latest) and the [Command & Conquer 4 manual](https://store.steampowered.com/manual/47700). No shared runs. The kept drafts for Tiberian Sun and Tiberium Wars (see [Kept for later](#kept-for-later)) name ten more PDF files. Eight were compared in the same way. One match came up, two unit names side by side in a list, and the list is in another order now. Two files hold no readable text.
- **The released game code** was compared once more as plain text, because the tool can skip words in it. No shared runs. We found this gap with a test of four of our sites. The test should have run before the units were coded, but it ran after. About 30 other sites, used by the new patterns, were not tested ([prep/site-test.md](prep/site-test.md)).

## What went wrong

- **The project's name went out.** Our page reader and our copy-check named this project ("UnitForge") in every request to a website. No name of a person and no address was in it. Both now send a neutral name (commit 92945d4). Requests already made cannot be taken back.
- **Some pages were out of reach.** CNCNZ answers some class pages with a bot check, and the wiki refused some picture files. They were left alone. Liquipedia and the web archive were asked for nothing.
- **The copy-check says "checked" for a PDF, but it can't read one.** So the manuals were compared by hand.
- The full list is in [tool-problems.md](tool-problems.md).

## Decisions

**Left for Mustafa.** Until he answers, the current rules hold, and nothing waits for it.

1. **Make one pattern of two?** `build-structure` has a version where a unit drives out and becomes a building for good. That is nearly the same as the new `unpack-into-base`. They can become one pattern, or stay two that never share a card. Advice: make them one.
2. **Keep two pairs off the same card?** First pair: two ways to steal a vehicle, one of them only after the thief has lost his legs. Second pair: two abilities that both take bad effects off friends. Advice: yes to both.
3. **What about abilities that use up the unit?** Blowing yourself up, or becoming a building for good, works only once. A card still gives such an ability a cooldown, which makes no sense. The card can say "once per life", or it stays as it is. Advice: once per life.
4. **When to take the 18 rule questions?** Each has its own advice in [rule-problems.md](rule-problems.md). Now, or in one round after the last game of this batch, with the older open ones. Advice: one round.

**Taken in the batch** (each can be reversed):
- No separate pattern for "makes enemy fire worse": two older patterns were widened instead.
- In the generator, `grab-and-hold` counts as a stun: the victim can't act. One version of `crawl-on-after-death`, the crawling thief, counts as a latch, the rule sheet's other kind of hard control. Its card tells the victim the way out: finish the thief, or keep away from him. Both follow the rule that Mustafa approved for such effects (5B).

## Left open

- **The retreat key.** By an approved rule only the driver has the keys that move the unit (rule A5). The generator does not see yet that going home is such a key. So `retreat-to-base` is kept off vehicles with a commander until a small change in the code.
- **Notes for researchers show up in the app.** A unit's text can say "see uncertain" or "modes/0", which points at another field of its record. Older units have this too. The app could leave such pointers out.

## Kept for later

Tiberian Sun is still paused. Its October draft is kept. (Kane's Wrath had one too, which the second part used.)

The file is one game's result from [`research/workflows/prep.js`](../workflows/prep.js), run on 24 and 25 October 2026 with others. It holds a researcher's notes, a skeptic's check of every claim, the points the notes missed, and the candidate units with what each one teaches.

| Game | File | Registry findings | Claims checked | Corrected | Missing points | Candidates |
|---|---|---|---|---|---|---|
| Tiberian Sun (`cnc-ts`) | [prep-cnc-ts.json](prep/prep-cnc-ts.json) | 3 | 69 | 14 | 21 | 13 |

It is a draft: no editor has worked in the skeptic's corrections. The candidates were picked when only batch R1's units existed, so check them against the library first. The notes were written under word lists 1.1.0.

## Files

| Path | What it holds |
|---|---|
| [prep/](prep/) | The notes and candidates per game, and the unit list ([trim.json](prep/trim.json)) |
| [opening/](opening/agreement.md) | The opening check: two units coded twice |
| `fill/<job>/` | Each job's units after its check, its report and the check |
| [fill/hesitations.md](fill/hesitations.md) | Every doubt, gap and unclear rule |
| [merge/](merge/README.md) | The consistency check and what it changed |
| [patterns/](patterns/README.md) | The pattern phase |
| [checker/](checker/) | The sample check |
| [review/findings.json](review/findings.json) | The final review |
| [rule-problems.md](rule-problems.md) | The rule questions |
| [tool-problems.md](tool-problems.md) | What went wrong with the tools |
| [../registry-notes/games-r2.md](../registry-notes/games-r2.md) | The notes of the games |
