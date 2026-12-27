# Batch R2: Command & Conquer: Tiberian Dawn and Command & Conquer 4

R2 was paused on 24 October 2026, during its prep. On 26 December 2026 Mustafa asked for more games, and the batch went on. This is the report of its first part: Tiberian Dawn (8 units) and Command & Conquer 4: Tiberian Twilight (11 units). It ran on 26 and 27 December 2026 by [the runbook](../../docs/research-runbook.md), under word lists 1.3.0. Two more parts follow: Renegade, then Kane's Wrath.

## TL;DR

- **19 new units.** The library now has 159 units from 13 games.
- **10 new patterns.** The library now has 103 live ones. The generator can use all ten, on cards and in the app's unit builder.
- **The word lists and the field rules did not change.**
- **The sample check passed.** It read 281 unit fields again at their sources, and 2 were wrong (0.7%). In the four sampled patterns 21 of 238 fields were wrong (8.8%). The limit is 15%. All are corrected.
- **The final review** made 23 remarks. 21 were real. 20 are corrected, and one is a question for Mustafa.
- **Rule questions:** 18 new ones, and 5 of them matter most ([rule-problems.md](rule-problems.md)).
- **One thing to know:** until this batch, our page reader told every website the name of this project. It now uses a neutral name (see [What went wrong](#what-went-wrong)).

## How it ran

1. **Prep.** Tiberian Dawn had notes from October. Command & Conquer 4 had nothing, so it got new notes. An editor worked in the skeptic's corrections, and a trim picked 19 units ([prep/trim.json](prep/trim.json)).
2. **Opening check.** The rules had changed since the last check, so two coders coded the same two units apart from each other: the Stealth Tank and the Cyborg Commando. 53 of 56 fields reached the 80% line. Three did not: second roles (50%), all roles together (67%) and the cooldown of abilities (50%). The rules themselves are unclear there, so the batch coded on by the current rules, and those points are rule problems 230, 232 and 237. Details: [opening/agreement.md](opening/agreement.md).
3. **Fill.** Nine jobs of one or two units each. One agent researched and coded the units. A second agent, of another model family, read the whole job again at the sources. Every doubt is in [fill/hesitations.md](fill/hesitations.md).
4. **Merge pass.** The 19 units were compared with each other. 12 of 13 findings were confirmed. They came down to 9 separate problems, all corrected ([merge/README.md](merge/README.md)).
5. **Patterns.** Three groups, each with a writer, a skeptic and a fix round. The skeptics confirmed 67 corrections ([patterns/README.md](patterns/README.md)).
6. **Sample check.** The seed was committed before the draw (9bff45a). See [Sample check](#sample-check).
7. **Final review.** Four reviewers read what the sample had left out: one for each game, one for the patterns and one for the tools. A skeptic tested each remark. All are in [review/findings.json](review/findings.json).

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
- **New in the library:** a truck that becomes a base, a soldier who crawls on after his death and steals a tank, a tank that grabs its victim, a walker that throws its guns away to run, and tanks that link up by a laser web.
- **Few "assault" units this time:** one of 19 has it as main role, against 40 of 85 in batch R4.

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

The two texts of the older patterns `dampen-missile-fire` and `rally-allies` were widened a little, so that they are true for the new units as well.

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

- **Units:** small things, such as a reason that did not match its tag. A separate check of the rule questions found something bigger. Three units had a trait, "the shot goes through", from a guide page that they did not cite, which our rules forbid. The Refractor and the Scorpion Tank now rest on a cited page. The Cyborg Commando lost the trait.
- **Patterns:** most remarks were about cards. A card gave false advice, for example that an ability gets you out of a fight when it does the opposite. The app's unit builder can now give one version of a pattern its own advice. This also took a wrong line off many cards of older patterns: a card told the player to use an ability that works by itself.
- **Tools:** an earlier fix of this batch in the app (swapping the only part for a place) forgot who fires the gun. That is corrected, with two new tests.

## Copied wording

The rule: never six or more words in a row from a page.

- **While the batch ran,** each agent compared its own file with the pages it had read.
- **The full comparison** of 27 December 2026 took all units and patterns, this whole record and the game notes. (Its counts are filled in when the run over the wiki ends.)
- **The two manuals are PDF files**, which the tool can't read. They were compared by hand with a six-word check: no shared runs.

## What went wrong

- **The project's name went out.** Our page reader and our copy-check named this project ("UnitForge") in every request to a website. No name of a person and no address was in it. Both now send a neutral name (commit 92945d4). Requests already made cannot be taken back.
- **Some pages were out of reach.** CNCNZ answers some class pages with a bot check, and the wiki refused some picture files. They were left alone. Liquipedia and the web archive were asked for nothing.
- **The copy-check says "checked" for a PDF, but it can't read one.** So the manuals were compared by hand.
- The full list is in [tool-problems.md](tool-problems.md).

## Decisions

**Left for Mustafa.** Until he answers, the current rules hold, and nothing waits for it.

1. **Make one pattern of two?** `build-structure` has a version where a unit drives out and becomes a building for good. That is nearly the same as the new `unpack-into-base`. Advice: make them one pattern.
2. **Two pairs that should never share a card?** Stealing a vehicle while crawling with `hijack-vehicle`, and two abilities that both clean friends. Advice: yes to both.
3. **Who holds the retreat key** on a vehicle with a separate driver? Now the pattern is kept off such vehicles. Advice: the driver.
4. **Abilities that use up the unit**, such as blowing yourself up or becoming a building for good, still get a cooldown on a card, which makes no sense. Advice: give them "once per life" instead.
5. **The 18 rule questions**, with one piece of advice for each. Advice: take them in one round after the last game of this batch, with the older open ones.

**Taken in the batch** (each can be reversed):
- No separate pattern for "makes enemy fire worse": two older patterns were widened instead.
- A stun for `grab-and-hold` and a latch for one version of `crawl-on-after-death` in the generator, by the rule on hard control that Mustafa approved earlier (5B).

## Left open

- **Notes for researchers show up in the app.** A unit's text can say "see uncertain" or "modes/0", which points at another field of its record. Older units have this too. The app could leave such pointers out.

## Kept for later

Each file is one game's result from [`research/workflows/prep.js`](../workflows/prep.js), run on 24 and 25 October 2026. It holds a researcher's notes, a skeptic's check of every claim, the points the notes missed, and the candidate units with what each one teaches.

| Game | File | Registry findings | Claims checked | Corrected | Missing points | Candidates |
|---|---|---|---|---|---|---|
| Tiberian Sun (`cnc-ts`) | [prep-cnc-ts.json](prep/prep-cnc-ts.json) | 3 | 69 | 14 | 21 | 13 |
| Tiberium Wars with Kane's Wrath (`cnc3`) | [prep-cnc3.json](prep/prep-cnc3.json) | 5 | 64 | 26 | 12 | 14 |

These are drafts: no editor has worked in the skeptic's corrections. The candidates were picked when only batch R1's units existed, so check them against the library first. The notes were written under word lists 1.1.0.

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
