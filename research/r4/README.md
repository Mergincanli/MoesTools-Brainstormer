# Batch R4: StarCraft II, Halo Wars 1 and 2, Planetary Annihilation and MechWarrior (step 3 of the plan)

R4 is the last research batch of step 3 before the rule-fix round ([docs/proposal.md](../../docs/proposal.md), section 2.2). It ran by [docs/research-runbook.md](../../docs/research-runbook.md). The prep is from 11 November 2026. Mustafa started the batch on 23 December 2026 at 21:01, and it ran through the night to 24 December, in two halves side by side: StarCraft II (49 units) and the four other games (36 units). The units follow word lists 1.1.0.

## TL;DR

- **85 new units.** StarCraft II 49, and nine each for Halo Wars, Halo Wars 2, Planetary Annihilation and MechWarrior. The library now has 140 units.
- **27 new pattern files.** 21 of them are for mechanics that had no id. There are 96 pattern files now, and every pattern that a new unit links has one.
- **The word lists did not change.** No field rule changed either.
- **The sample check passed for every game.** It read 1,630 fields again at their sources. 13 were wrong or not backed by a source (0.8%). The limit per game is 15%. All 13 are corrected.
- **The final review** found 38 real faults in the units and patterns. 34 are corrected. Three are one question for you: which look-alike patterns to keep off the same card (rule problem 170). One is a small gap in the generator's sentences.
- **Rule problems:** 76 new ones are for you, and R4 adds cases to 36 of R3's. They are in one list, with a proposed fix for each, and 14 of them matter most. The other 47 open ones of R3 stay in R3's list. All wait for the one rule-fix round after this batch, as you decided on 24 October 2026.
- **Roles:** 40 of the 85 units come out as "assault". Many of them do not lead pushes. The rules send every armed unit there that no earlier step claims, unless it is fast and lightly armoured. This is the biggest thing for the rule-fix round to repair.

## How it ran

1. **Prep** (11 November 2026). The game notes, the candidate units and the unit list. You answered its nine questions on 23 December ([prep/README.md](prep/README.md)).
2. **No opening check.** The rules had not changed since R3's check.
3. **Fill.** There were 45 jobs of one or two units. In each, one agent researched and coded the units. A second agent, of another model family, then read the whole job again at the sources and gave a ruling on every point the first one doubted. What stayed open went to the merge pass and to the list of rule problems. Two more jobs read all nine units of one game again and made them alike (Halo Wars 2 and MechWarrior). Each job has its report and its check in `fill/<job>/`. The doubts, gaps and unclear rules are in [fill/hesitations.md](fill/hesitations.md) and [fill/hesitations-b.md](fill/hesitations-b.md).
4. **Merge pass.** The units were compared with each other, per half, on four subjects: registry and notes, links, conventions and repeated facts. Of 67 findings the skeptics confirmed 58. [merge/README.md](merge/README.md) and [merge/README-b.md](merge/README-b.md) say what changed.
5. **Patterns.** Nine groups, each with a writer, a skeptic and a fix round. The skeptics confirmed 163 corrections ([patterns/README.md](patterns/README.md)).
6. **Sample check.** The seed was committed before the draw (f6df542). See [Sample check](#sample-check).
7. **Final review.** Seven reviewers for the units and patterns that the sample had left out, each followed by a skeptic: 41 findings, 38 confirmed. Then the tools (6 findings), the record with this report (18) and all the corrections (6) were reviewed too. All 30 held and are corrected. All findings are in [review/findings.json](review/findings.json).

## The units

**StarCraft II** (49 units, in `data/units/sc2.json`)

| Unit | Side | Class | Main role | Tier | Price |
|---|---|---|---|---|---|
| Marine (`sc2.terran.marine`) | Terran | infantry | assault | t1 | very-low |
| Marauder (`sc2.terran.marauder`) | Terran | infantry | anti-armour | t1 | very-low |
| Reaper (`sc2.terran.reaper`) | Terran | infantry | raider | t1 | very-low |
| Hellion (`sc2.terran.hellion`) | Terran | vehicle | raider | t2 | very-low |
| Ghost (`sc2.terran.ghost`) | Terran | infantry | infiltrator | t2 | medium |
| Raven (`sc2.terran.raven`) | Terran | aircraft | scout | t2 | medium |
| Widow Mine (`sc2.terran.widow-mine`) | Terran | drone | assault | t2 | very-low |
| Siege Tank (`sc2.terran.siege-tank`) | Terran | vehicle | siege | t2 | medium |
| Cyclone (`sc2.terran.cyclone`) | Terran | vehicle | assault | t2 | low |
| Thor (`sc2.terran.thor`) | Terran | walker | assault | t3 | high |
| Viking (`sc2.terran.viking`) | Terran | aircraft | anti-air | t2 | low |
| Liberator (`sc2.terran.liberator`) | Terran | aircraft | anti-air | t2 | medium |
| Medivac (`sc2.terran.medivac`) | Terran | aircraft | support | t2 | low |
| Banshee (`sc2.terran.banshee`) | Terran | aircraft | assault | t2 | low |
| Battlecruiser (`sc2.terran.battlecruiser`) | Terran | aircraft | assault | t3 | very-high |
| Zergling (`sc2.zerg.zergling`) | Zerg | infantry | assault | t1 | very-low |
| Baneling (`sc2.zerg.baneling`) | Zerg | infantry | anti-infantry | t1 | very-low |
| Roach (`sc2.zerg.roach`) | Zerg | infantry | assault | t1 | very-low |
| Ravager (`sc2.zerg.ravager`) | Zerg | walker | assault | t1 | low |
| Hydralisk (`sc2.zerg.hydralisk`) | Zerg | infantry | assault | t2 | very-low |
| Lurker (`sc2.zerg.lurker`) | Zerg | walker | siege | t2 | medium |
| Queen (`sc2.zerg.queen`) | Zerg | infantry | assault | t1 | very-low |
| Overlord (`sc2.zerg.overlord`) | Zerg | aircraft | logistics | t1 | very-low |
| Infestor (`sc2.zerg.infestor`) | Zerg | infantry | disabler | t2 | medium |
| Viper (`sc2.zerg.viper`) | Zerg | aircraft | disabler | t3 | medium |
| Overseer (`sc2.zerg.overseer`) | Zerg | aircraft | scout | t2 | low |
| Swarm Host (`sc2.zerg.swarm-host`) | Zerg | walker | area-denial | t2 | low |
| Mutalisk (`sc2.zerg.mutalisk`) | Zerg | aircraft | raider | t2 | low |
| Corruptor (`sc2.zerg.corruptor`) | Zerg | aircraft | anti-air | t2 | low |
| Brood Lord (`sc2.zerg.brood-lord`) | Zerg | aircraft | assault | t3 | very-high |
| Ultralisk (`sc2.zerg.ultralisk`) | Zerg | walker | assault | t3 | high |
| Zealot (`sc2.protoss.zealot`) | Protoss | infantry | assault | t1 | very-low |
| Adept (`sc2.protoss.adept`) | Protoss | infantry | anti-infantry | t1 | very-low |
| Stalker (`sc2.protoss.stalker`) | Protoss | walker | anti-armour | t1 | low |
| Dark Templar (`sc2.protoss.dark-templar`) | Protoss | infantry | assault | t3 | medium |
| Sentry (`sc2.protoss.sentry`) | Protoss | drone | assault | t1 | low |
| High Templar (`sc2.protoss.high-templar`) | Protoss | infantry | assault | t3 | medium |
| Archon (`sc2.protoss.archon`) | Protoss | walker | assault | t3 | high |
| Immortal (`sc2.protoss.immortal`) | Protoss | walker | anti-armour | t2 | medium |
| Observer (`sc2.protoss.observer`) | Protoss | drone | scout | t2 | very-low |
| Warp Prism (`sc2.protoss.warp-prism`) | Protoss | aircraft | transport | t2 | very-low |
| Colossus (`sc2.protoss.colossus`) | Protoss | walker | anti-infantry | t3 | high |
| Disruptor (`sc2.protoss.disruptor`) | Protoss | hover | anti-infantry | t3 | medium |
| Phoenix (`sc2.protoss.phoenix`) | Protoss | aircraft | raider | t2 | low |
| Void Ray (`sc2.protoss.void-ray`) | Protoss | aircraft | anti-armour | t2 | medium |
| Oracle (`sc2.protoss.oracle`) | Protoss | aircraft | anti-infantry | t2 | medium |
| Mothership (`sc2.protoss.mothership`) | Protoss | aircraft | assault | t3 | very-high |
| Tempest (`sc2.protoss.tempest`) | Protoss | aircraft | assault | t3 | high |
| Carrier (`sc2.protoss.carrier`) | Protoss | aircraft | assault | t3 | very-high |

**Halo Wars** (9 units, in `data/units/hw1.json`)

| Unit | Side | Class | Main role | Tier | Price |
|---|---|---|---|---|---|
| Elephant (`hw1.cutter.elephant`) | Captain Cutter (UNSC leader) | vehicle | assault | t1 | medium |
| Cyclops (`hw1.forge.cyclops`) | Sergeant Forge (UNSC leader) | walker | assault | t2 | very-low |
| Arbiter (`hw1.arbiter.arbiter`) | The Arbiter (Covenant leader) | infantry | assault | t2 | medium |
| Brute Chieftain (`hw1.brute-chieftain.brute-chieftain`) | Brute Chieftain (Covenant leader) | infantry | assault | t2 | medium |
| Prophet of Regret (`hw1.prophet-of-regret.prophet-of-regret`) | Prophet of Regret (Covenant leader) | hover | anti-infantry | t2 | medium |
| Vampire (`hw1.covenant.vampire`) | The Covenant | aircraft | anti-air | t2 | low |
| Banshee (`hw1.covenant.banshee`) | The Covenant | aircraft | anti-air | t2 | very-low |
| Hunter (`hw1.covenant.hunter`) | The Covenant | infantry | anti-armour | t2 | low |
| Ghost (`hw1.covenant.ghost`) | The Covenant | hover | scout | t1 | very-low |

**Halo Wars 2** (9 units, in `data/units/hw2.json`)

| Unit | Side | Class | Main role | Tier | Price |
|---|---|---|---|---|---|
| Jerome-092 (`hw2.cutter.jerome-092`) | Captain Cutter (UNSC leader) | infantry | anti-infantry | t1 | medium |
| Kinsano's Cyclops (`hw2.kinsano.kinsanos-cyclops`) | Kinsano (UNSC leader) | walker | anti-infantry | t1 | medium |
| Jackrabbit (`hw2.unsc.jackrabbit`) | UNSC (United Nations Space Command) | vehicle | scout | t1 | very-low |
| Colossus (`hw2.johnson.colossus`) | Sergeant Johnson (UNSC leader) | walker | anti-armour | t3 | medium |
| Scarab (`hw2.banished.scarab`) | The Banished | walker | anti-infantry | t3 | very-high |
| Skitterer (`hw2.colony.skitterer`) | Colony (Banished leader) | walker | assault | t1 | very-low |
| Hunter Captain (`hw2.colony.hunter-captain`) | Colony (Banished leader) | infantry | assault | t1 | medium |
| Shroud (`hw2.banished.shroud`) | The Banished | aircraft | buffer | t2 | low |
| Methane Wagon (`hw2.yapyap.methane-wagon`) | Yapyap the Destroyer (Banished leader) | vehicle | buffer | t1 | low |

**Planetary Annihilation** (9 units, in `data/units/pa.json`)

| Unit | Side | Class | Main role | Tier | Price |
|---|---|---|---|---|---|
| Commander (`pa.shared.commander`) | Shared (no factions: every player has the same units) | walker | assault | t1 | very-high |
| Bluehawk (`pa.shared.bluehawk`) | Shared (no factions: every player has the same units) | walker | assault | t2 | low |
| Gil-E (`pa.shared.gil-e`) | Shared (no factions: every player has the same units) | walker | marksman | t2 | medium |
| Atlas (`pa.shared.atlas`) | Shared (no factions: every player has the same units) | walker | assault | t3 | very-high |
| Manhattan (`pa.shared.manhattan`) | Shared (no factions: every player has the same units) | vehicle | assault | t2 | very-high |
| Icarus (`pa.shared.icarus`) | Shared (no factions: every player has the same units) | aircraft | anti-air | t1 | very-low |
| Nyx (`pa.shared.nyx`) | Shared (no factions: every player has the same units) | vehicle | scout | t2 | low |
| Locusts (`pa.shared.locusts`) | Shared (no factions: every player has the same units) | drone | assault | t2 | low |
| Kaiju (`pa.shared.kaiju`) | Shared (no factions: every player has the same units) | hover | assault | t2 | high |

**MechWarrior** (9 units, in `data/units/mechwarrior.json`)

| Unit | Side | Class | Main role | Tier | Price |
|---|---|---|---|---|---|
| Raven RVN-3L (`mechwarrior.liao.raven`) | House Liao (Capellan Confederation) | walker | assault | none | none |
| Catapult CPLT-C1 (`mechwarrior.liao.catapult`) | House Liao (Capellan Confederation) | walker | assault | none | none |
| Firestarter FS9-H (`mechwarrior.inner-sphere.firestarter`) | Inner Sphere (the Great Houses and mercenaries) | walker | anti-infantry | none | none |
| Hatchetman HCT-3F (`mechwarrior.steiner.hatchetman`) | House Steiner (Lyran Commonwealth) | walker | assault | none | none |
| Phoenix Hawk LAM PHX-HK2 (`mechwarrior.inner-sphere.phoenix-hawk-lam`) | Inner Sphere (the Great Houses and mercenaries) | walker | assault | none | none |
| Elemental (`mechwarrior.clan.elemental`) | Clans | infantry | anti-armour | none | none |
| Executioner (Gladiator) (`mechwarrior.clan.executioner`) | Clans | walker | assault | none | none |
| Dire Wolf (Daishi) (`mechwarrior.clan.dire-wolf`) | Clans | walker | assault | none | none |
| Atlas AS7-D (`mechwarrior.inner-sphere.atlas`) | Inner Sphere (the Great Houses and mercenaries) | walker | assault | none | none |

53 units are coded with high confidence and 32 with medium.

## Coverage gained

| Class | StarCraft II | Halo Wars | Halo Wars 2 | Planetary Annihilation | MechWarrior |
|---|---|---|---|---|---|
| infantry | 14 | 3 | 2 | 0 | 1 |
| vehicle | 3 | 1 | 2 | 2 | 0 |
| walker | 9 | 1 | 4 | 4 | 8 |
| hover | 1 | 2 | 0 | 1 | 0 |
| aircraft | 19 | 2 | 1 | 1 | 0 |
| drone | 3 | 0 | 0 | 1 | 0 |
| naval | 0 | 0 | 0 | 0 | 0 |

- **Main roles:** assault 40, anti-infantry 10, anti-armour 7, scout 6, anti-air 6, raider 4, siege 2, disabler 2, buffer 2, and one each of infiltrator, support, logistics, area denial, transport and marksman. No unit has engineer as its main role.
- **Tiers:** t1 23, t2 37, t3 16. MechWarrior's nine units have no tier, because the game has no tech tree.
- **What is new in the library:** living war machines and living fliers (the Zerg), capital ships, titans, 'Mechs with many weapons at once, and a commander whose loss ends the match.
- **Still thin:** ships. StarCraft II and the two Halo Wars games build none. Planetary Annihilation has them, but the prep's unit list took none, because they repeat other units.

## The new patterns

All 27 are `proposed`: you approve them in the pattern review (plan step 4).

| Pattern | What it is | Units |
|---|---|---|
| `burn-energy` | your hit empties the enemy's stored energy | High Templar, Ghost |
| `fuel-weapon-with-energy` | the weapon runs on your energy bar | Oracle |
| `consume-ally-for-energy` | feed on your own side to refill your bar | Viper |
| `raise-shield` | an extra layer that takes the hits for a while | Immortal |
| `shrug-off-control` | stuns and slows do not hold you | Ultralisk |
| `snare-in-area` | a hit on an area that slows or holds everybody in it | Infestor |
| `tether-to-target` | a line to one enemy that you must keep up | Cyclone |
| `channel-ramping-damage` | a held beam that gets stronger | Corruptor |
| `steer-delayed-blast` | you drive a bomb that goes off after a while | Disruptor |
| `spread-favoured-ground` | ground that helps your side | Queen, Overlord |
| `boost-production` | your base builds faster for a while | Queen |
| `raise-team-cap` | your team may field more units while you live | Overlord, Overseer |
| `merge-into-unit` | two players become one bigger unit | Dark Templar, High Templar |
| `spawn-decoy` | false copies that draw fire | Sentry |
| `mark-target` | a marked enemy takes more from the whole team | Raven (StarCraft II) |
| `drain-team-funds` | a power that burns the team's money while it is on | Arbiter, Prophet of Regret, Brute Chieftain |
| `earn-while-active` | you earn money while you do your job | Commander, Icarus |
| `lose-match-on-death` | your death costs the team the round | Commander |
| `ride-on-ally` | you cling to a teammate and fight from there | Skitterer, Elemental |
| `bond-with-partner` | you and a partner are stronger together | Hunter |
| `intercept-for-allies` | you shoot down shots aimed at teammates | Shroud, Gil-E |
| `ground-slam` | a blow on the ground that hits all round | Colossus (Halo Wars 2), Atlas (Planetary Annihilation) |
| `steer-orbital-beam` | a beam from orbit that you walk over the field | Prophet of Regret |
| `double-tap-jam` | fire faster, and risk a jam | Dire Wolf |
| `drain-health` | what you take from the enemy heals you | Vampire |
| `draw-fire` | you make the enemy shoot at you | Hunter Captain |
| `jam-sensors` | you blind the enemy's sensors | Raven (MechWarrior) |

The last three, and `raise-shield`, `spawn-decoy` and `mark-target`, had an id before R4 but no file.

## Units that break rules, and gaps

**44 recorded breaks of a combination rule, on 31 units.** Each has a note on the unit.
- **Movement (12):** mostly units that are slower than their movement type allows, such as the Battlecruiser, the Overlord and the Bluehawk. One is the Archon, which floats but counts as a walker.
- **Body (11):** capital ships that no body plan holds, the Kaiju (a hovercraft with four turrets), and four odd shapes, such as the Manhattan, which is a bomb on wheels.
- **Weapons (10):** for example a grenade launcher that fires straight, and blades that reach aircraft.
- **Others (11):** three creatures or heroes whose armour class does not fit their size, three second roles that rest on an upgrade or an ability, four single units and heroes at tier 1, and one size.

**161 fit notes, on 77 units.** A fit note says that no word fitted. The largest groups:
- **Roles (59):** more than half ask for raider, siege, scout or disabler. About half of all 59 sit on units that came out as assault.
- **Movement (22):** most ask for a flier that hovers but that only anti-air weapons can reach.
- **Bodies (17):** a hovering warship and a small hovering spacecraft are missing.
- **Patterns (16):** mechanics that have no pattern, or a version that no pattern covers. The most repeated is capturing (3).
- **Weapon families (12):** living ammunition, such as spines and acid, is missing.

## Rule problems

[rule-problems.md](rule-problems.md) has R4's items and the 36 items of R3 that R4 adds to. The other 47 open items of R3 are in [R3's list](../r3/rule-problems.md). Three agents drew 195 items from both halves, a skeptic tested every claim, and the text was corrected in 25 places.
- **76 are new and for you** (items 132 to 207). 36 of R3's items gained new cases.
- **14 matter most.** They stand in one table at the top. 13 have my advice, and one waits for a source.
- **10 are left for the batch.** They touch notes, pattern texts and units, but no rule. Four wait for a source or for you (208, 212, 220 and 222). Six are not done yet (210, 211, 213, 214, 218 and 219). Some of the six would change units that have been checked, so they go in with the rule-fix round, which checks its units again.
- **10 were settled** during the batch.

## Sample check

One unit in five per game (at least three) and one new pattern in three were drawn by a seed fixed beforehand: 22 units and 9 patterns. Checkers who had written none of them opened every cited page again. A skeptic of another model family tested the fields that they marked. For one field (the Queen's) the skeptic gave no verdict, and the integrator read the page and confirmed it.

| | Fields read | Marked | Confirmed | Refuted | Rate |
|---|---|---|---|---|---|
| StarCraft II (10 units) | 696 | 6 | 6 | 0 | 0.9% |
| Halo Wars (3 units) | 203 | 1 | 1 | 0 | 0.5% |
| Halo Wars 2 (3 units) | 148 | 0 | 0 | 0 | 0% |
| Planetary Annihilation (3 units) | 141 | 0 | 0 | 0 | 0% |
| MechWarrior (3 units) | 187 | 1 | 1 | 0 | 0.5% |
| Patterns (9 files) | 255 | 7 | 5 | 2 | 2.0% |

One of these faults, a source that stood at an old place after links had been put in another order, was then looked for in every StarCraft II unit. Six more units had it, and it is corrected there. [checker/result.json](checker/result.json) has the counts, and [checker/checks.json](checker/checks.json) has every field.

## Copied wording

The rule: never six or more words in a row from a page.

- **While the batch ran,** each agent compared its own file with the pages it had read.
- **The full comparison** of 24 December 2026 took all units and patterns, this whole record and the game notes. It read the pages from this machine's page cache, after each of them had been fetched. 2,274 addresses are cited or linked, and 2,181 of them could be read and compared. Two chance matches were left at the end, both in the record. They are reworded.
- **On the way there** about 45 matches came up, nearly all of them common phrases against pages that the text had not used. They are reworded, in text only. No coded value changed.
- **93 addresses could not be read.** No new unit and no new pattern cites any of them. 35 are Liquipedia pages, which older patterns and notes name. 10 are on web.archive.org, whose connections fail. 6 are news posts of Halo Waypoint and a rules page whose servers answer with an error (HTTP 500). 3 are Steam pages without a post. The rest are folders, start pages and addresses that no longer exist or refuse a program.
- **Three PDF files** were compared by hand, because the tool cannot read a PDF: the Halo Wars manual, its tech tree chart and the manual of MechWarrior 5: Clans. Three short matches came up and are reworded.
- **Known and left alone.** The new units and patterns were also compared with every page in the cache, cited or not. That gives some 55 matches of six or seven common words, against pages that those units do not use. The older batches have the same kind.

## Pages that could not be used

- **Liquipedia** was asked for nothing in this run. The prep asked it a few times on 11 November, before its terms were read. Its terms want a contact address in every request, and only you can name one. The build-menu descriptions of the StarCraft II units are still unread. Another text of the game stood in for them: the line on each unit's skin, which the StarCraft Wiki copies on its page on skins. It often names no role. The game's lists of what each unit is good and bad against are only on Liquipedia, and were not read.
- **The Master Unit List** refuses automated reading. It was asked once more on 24 December 2026, in the plain way, as you wished, and refused again (HTTP 403). Nobody worked around it. So the 'Mechs' main roles come from the later role steps.
- The other sites that refused are in [tool-problems.md](tool-problems.md) and [tool-problems-b.md](tool-problems-b.md).

## Decisions

**Taken in the batch** (each can be reversed):
1. The three StarCraft II units whose main role follows the game's own words: Hellion, Ghost and Phoenix ([merge/README.md](merge/README.md)).
2. The confirmed fixes of the two consistency checks, and which proposed patterns were made ([merge/README-b.md](merge/README-b.md)).
3. Planetary Annihilation's prices are measured against the Leveler until you pick another unit.
4. `raise-team-cap` can be an extra ability on a card, never a main one, because it works only in a game with a team cap.

**Left for you:** they are the "Decisions needed" of pull request 15. You answered them on 24 December 2026, all as advised. [The handoff](../../docs/handoff.md), section 4, has the list.

## Left open

- **Sentences about the team.** A card says that a unit does nothing for its team unless one of its pieces is tagged as mending teammates or keeping them close. So a card whose main ability speeds up, hides, shields or marks for teammates can still say it. About 2 in 100 freely rolled cards did (18 to 30 of 1,200, by how strictly you count). When you lock such an ability in, it is about one in four to one in two. It takes a small change in the workshop's code.
- **The paid cloak and a taunt.** A card can hold the paid cloak of `drain-team-funds` together with `draw-fire`. The pattern `cloak` forbids that pair, because an unseen unit draws no fire. A single variant cannot forbid a pattern yet.
- **Rear armour** of seven 'Mechs. One site has the figures. Most of the seven would probably get directional armour (rule problem 219).
- **The Methane Wagon** may have a weak plain attack that no page describes. Its main role hangs on that.
- **PDF manuals.** The copy-check counts them as read, although it cannot read them. They were compared by hand.

## Files

| Path | What it holds |
|---|---|
| [prep/](prep/README.md) | The prep: notes, candidates, the unit list ([units.json](prep/units.json)) and your answers |
| `fill/<job>/` | Each job's units after its check, its report and the check. For Halo Wars 2 and MechWarrior, `b21-hw2` and `b22-mechwarrior` hold the final ones |
| [fill/hesitations.md](fill/hesitations.md), [hesitations-b.md](fill/hesitations-b.md) | Every doubt, gap and unclear rule |
| [merge/](merge/README.md) | The consistency checks and what they changed |
| [patterns/](patterns/README.md) | The pattern phase |
| [checker/](checker/) | The sample check |
| [review/findings.json](review/findings.json) | The final review |
| [rule-problems.md](rule-problems.md) | R4's rule problems, and what R4 adds to R3's |
| [tool-problems.md](tool-problems.md), [tool-problems-b.md](tool-problems-b.md) | What went wrong with the tools |
| [../registry-notes/games-r4.md](../registry-notes/games-r4.md) | The notes of the five games |
