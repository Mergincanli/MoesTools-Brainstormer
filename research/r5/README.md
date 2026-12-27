# Batch R5: Supreme Commander, Dawn of War and Universe at War

R5 is a research batch after the six steps of the plan were done. Mustafa picked the three games on 26 December 2026. It ran by [docs/research-runbook.md](../../docs/research-runbook.md) in the night to 27 December. Batch R2 (Tiberian Dawn and Command & Conquer 4) ran beside it. The units follow word lists 1.3.0.

## TL;DR

- **29 new units:** Supreme Commander 10, Dawn of War 10 and Universe at War 9. The library had 140 units. With these and the 19 of batch R2 it has 188.
- **12 new ability patterns,** each with its own file. The generator, the workshop and the top 30 know them. With the ten of batch R2 there are 115.
- **The word lists did not change.** No field rule changed either. One version each of two new abilities stuns, so those two joined the generator's list of stuns.
- **The sample check passed for every game.** It read 683 fields again at their sources. 3 were wrong or not backed by a source (0.4%), all three in patterns. The limit per game is 15%. All 3 are corrected.
- **The final review found 40 points.** 38 held and are fixed. A second look at the fixes and at the join with batch R2 found 29 more, some of them twice; 28 held and are fixed.
- **Rule problems:** 46 are written down for you, each with a proposed wording. Three matter most. Nothing has to be decided now.
- **An old fault in remixes is fixed.** At a low spice, an ability from one of your sources could come in a wilder version than it had to.

## How it ran

1. **Prep.** One agent per game wrote the notes and a list of candidates. A second agent tested the notes, an editor corrected them, and one agent picked the units ([prep/trim.json](prep/trim.json) says why each is in or out).
2. **No opening check of its own.** The word lists had changed since batch R4 (1.2.0 and 1.3.0), so a check was due. Batch R2, which ran beside this one, did it that night on the same word lists. The prep had picked the Uashavoh and the Librarian for one here; they were not coded twice.
3. **Fill.** 15 jobs of one or two units. In each, one agent researched and coded the units. A second agent, of another model family, read the whole job again at the sources. The second agents made 231 edits and gave a verdict on all 448 doubts of the first ([fill/hesitations.md](fill/hesitations.md)).
4. **Merge pass.** The 29 units were compared with each other. 89 points were decided; in 28 of them the value stays for want of a source or a rule. 151 edits followed: 124 in 27 units, 24 in the game notes and 3 in the pattern registry ([merge/README.md](merge/README.md)).
5. **Patterns.** Four groups, each with a writer, a skeptic and a fix round. 98 corrections ([patterns/README.md](patterns/README.md)).
6. **Sample check.** The seed was committed before the draw (40ee1fd). See [Sample check](#sample-check).
7. **Final review.** See [Final review](#final-review).
8. **The join with batch R2.** That batch was ready first, so its branch was merged into this one (99b78f3). Two of its patterns got a twist for units of this batch.

## The units

**Supreme Commander** (10 units, in `data/units/supcom.json`)

| Unit | Side | Class | Main role | Tier | Price |
|---|---|---|---|---|---|
| Galactic Colossus (`supcom.aeon.galactic-colossus`) | Aeon Illuminate | walker | assault | t3 | very-high |
| Mercy (`supcom.aeon.mercy`) | Aeon Illuminate | aircraft | raider | t2 | high |
| Loyalist (`supcom.cybran.loyalist`) | Cybran Nation | walker | siege | t3 | very-high |
| Monkeylord (`supcom.cybran.monkeylord`) | Cybran Nation | walker | assault | t3 | very-high |
| Plan B (`supcom.cybran.plan-b`) | Cybran Nation | naval | siege | t3 | very-high |
| Salem Class (`supcom.cybran.salem`) | Cybran Nation | naval | siege | t2 | very-high |
| Uashavoh (`supcom.seraphim.uashavoh`) | Seraphim | naval | assault | t2 | very-high |
| Ythotha (`supcom.seraphim.ythotha`) | Seraphim | walker | assault | t3 | very-high |
| Atlantis (`supcom.uef.atlantis`) | United Earth Federation | naval | transport | t3 | very-high |
| Stinger (`supcom.uef.stinger`) | United Earth Federation | aircraft | raider | t2 | high |

**Warhammer 40,000: Dawn of War** (10 units, in `data/units/dow1.json`)

| Unit | Side | Class | Main role | Tier | Price |
|---|---|---|---|---|---|
| Bloodthirster (`dow1.chaos.bloodthirster`) | Chaos Space Marines | walker | assault | t3 | high |
| Hell Talon (`dow1.chaos.hell-talon`) | Chaos Space Marines | aircraft | siege | t2 | low |
| Talos (`dow1.dark-eldar.talos`) | Dark Eldar | hover | logistics | t2 | medium |
| Harlequin (`dow1.eldar.harlequin`) | Eldar | infantry | anti-infantry | t2 | low |
| Basilisk (`dow1.imperial-guard.basilisk`) | Imperial Guard | vehicle | siege | t2 | low |
| Tomb Spyder (`dow1.necrons.tomb-spyder`) | Necrons | hover | anti-infantry | t2 | low |
| Squiggoth (`dow1.orks.squiggoth`) | Orks | walker | transport | t3 | high |
| Living Saint (`dow1.sisters-of-battle.living-saint`) | Sisters of Battle | infantry | assault | t3 | high |
| Librarian (`dow1.space-marines.librarian`) | Space Marines | infantry | anti-infantry | t2 | low |
| Kroot Carnivores (`dow1.tau.kroot-carnivores`) | Tau Empire | infantry | anti-infantry | t1 | very-low |

**Universe at War: Earth Assault** (9 units, in `data/units/uaw.json`)

| Unit | Side | Class | Main role | Tier | Price |
|---|---|---|---|---|---|
| Habitat Walker (`uaw.hierarchy.habitat-walker`) | Hierarchy | walker | engineer | t1 | very-high |
| Orlok the Eternal (`uaw.hierarchy.orlok-the-eternal`) | Hierarchy | walker | assault | t2 | very-high |
| Phase Tank (`uaw.hierarchy.phase-tank`) | Hierarchy | hover | anti-armour | t2 | medium |
| Queen Altea (`uaw.masari.queen-altea`) | Masari | infantry | support | t2 | high |
| Seer (`uaw.masari.seer`) | Masari | infantry | scout | t2 | low |
| Sky Lord (`uaw.masari.sky-lord`) | Masari | aircraft | raider | t3 | very-high |
| Field Inverter (`uaw.novus.field-inverter`) | Novus | walker | anti-armour | t3 | high |
| The Founder (`uaw.novus.the-founder`) | Novus | infantry | assault | t2 | very-high |
| Vertigo (`uaw.novus.vertigo`) | Novus | aircraft | raider | t2 | very-high |

18 units are coded with high confidence and 11 with medium.

## Coverage gained

| Class | Supreme Commander | Dawn of War | Universe at War |
|---|---|---|---|
| infantry | 0 | 4 | 3 |
| vehicle | 0 | 1 | 0 |
| walker | 4 | 2 | 3 |
| hover | 0 | 2 | 1 |
| aircraft | 2 | 1 | 2 |
| drone | 0 | 0 | 0 |
| naval | 4 | 0 | 0 |

- **Main roles:** assault 8, siege 5, raider 4, anti-infantry 4, transport 2, anti-armour 2, and one each of logistics, engineer, support and scout.
- **Tiers:** t1 2, t2 16, t3 11. The three games were searched for odd units, and those come late in a match.
- **What is new in the library:** warships that change (one walks ashore, three dive, and one of those is a carrier), giant walking factories with parts that you shoot off, living saints and daemons, floating torture engines, and a side whose units all switch between light and dark.
- **Still thin:** plain early units. Only the Kroot and the Habitat Walker stand at the first tier.

The four ships are research only: no card can be a ship.

## The new patterns

All 12 are `proposed` until Mustafa has seen them.

| Pattern | What it is | Units |
|---|---|---|
| `rise-again` | you stand up again where you fell | Living Saint, Sky Lord |
| `unleash-on-death` | something breaks loose where you die | Loyalist, Ythotha |
| `live-on-a-clock` | your life runs down, and only one thing holds it off: fighting for one unit, landing for the other | Bloodthirster, Mercy |
| `feed-to-grow` | you eat the fallen and get tougher | Kroot Carnivores |
| `raise-from-remains` | you make helpers from bodies and wrecks | Tomb Spyder, The Founder |
| `expose-core` | your core can only be hit when outer parts are gone | Habitat Walker |
| `phase-through-walls` | you turn ghostly and drift through walls | Phase Tank |
| `chain-leap` | you jump from enemy to enemy | Harlequin |
| `crush-to-reload` | your big gun fires only what you grind up at close range | Orlok the Eternal |
| `borrow-enemy-sight` | you see what a chosen enemy sees | Seer |
| `call-ceasefire` | nobody in a field can shoot or be hurt for a moment | Queen Altea |
| `sap-enemy-fire` | enemies near you or on a spot fight worse for a while | Librarian, Methane Wagon (Halo Wars 2) |

One planned pattern, `pay-for-each-shot`, was dropped, because the cleanup of 25 December 2026 settled that a price is no pattern. Three units also use two patterns of batch R2: `strip-effects` (the Seer and Queen Altea) and `spread-infection` (the Hell Talon). Each of the two got a twist for them: Cleansing aura, which is always on and helps friends only, and Catching plague, which passes to whoever stands near, friends too.

## Units that break rules, and gaps

**27 recorded breaks of a combination rule, on 11 units.** Each has a note on the unit. More than half are ships: the word lists leave ships out of most lists, because no card can be one. The rest are floating machines whose shape no body plan fits (Talos, Tomb Spyder), a walking factory that is huge at the first tier, a flying machine shaped like a man (Sky Lord), and three about weapons.

**51 fit notes, on 26 units.** A fit note says that no word fitted, or that the word exists but its rule kept it out. The largest groups:
- **Roles:** a job against ships and a unit that protects its friends have no word. Disabler exists, but its rule left out three units (R5 item 234).
- **Ships:** sonar, and a way of steering for ships.
- **Patterns:** four mechanics have one unit each and no pattern: appearing in the place of a leader who is used up (Bloodthirster), a doom on an area with a refund (Queen Altea), not being fired on without an order (Seer) and pushing fliers away (Sky Lord).
- **Bodies:** a floating war machine. That is R5 item 280.

## Rule problems

[rule-problems.md](rule-problems.md) has 46 problems (229 to 281, with gaps). A second reader tested 52 entries, corrected 31 and took out 7. Number 281 came later, from the sample check. Batch R2 uses some of the same numbers for other problems, so name the batch with the number. The three that matter most:
- **280:** there is no body plan for a floating machine.
- **230:** a plain gun counts as off-screen when it reaches past what its own unit sees.
- **234:** a button that stops or takes over enemies gives no disabler job.

## Sample check

One unit in five per game (at least three) and one new pattern in three were drawn by a seed fixed beforehand: 9 units and 4 patterns. Checkers who had written none of them opened the cited pages again. A skeptic of another model family tested the fields that they marked.

| | Fields read | Marked | Confirmed | Refuted | Rate |
|---|---|---|---|---|---|
| Supreme Commander (3 units) | 191 | 1 | 0 | 1 | 0% |
| Dawn of War (3 units) | 174 | 0 | 0 | 0 | 0% |
| Universe at War (3 units) | 187 | 0 | 0 | 0 | 0% |
| Patterns (4 files) | 131 | 6 | 3 | 3 | 2.3% |

The three faults: `crush-to-reload` stood in the wrong category and gave a wiki's description as an ability's name, and `expose-core` called one walker bigger than another, which no page says. [checker/result.json](checker/result.json) has the counts, and [checker/checks.json](checker/checks.json) has every field.

## Final review

Eight fresh agents read the batch: one per game, one for the units side by side, two for the patterns, one for the record and one for the tools. They wrote 40 points. A second reader of another model family tried to refute each one.

| | Points | Held | Refuted |
|---|---|---|---|
| Units | 12 | 11 | 1 |
| Patterns | 13 | 13 | 0 |
| Record and report | 11 | 10 | 1 |
| Tools | 4 | 4 | 0 |

All 38 that held are fixed. What changed in the data:
- **The Librarian's** other second job, beside scout, is anti-armour now, not buffer. Anti-armour and buffer tie, and the order of the roles list decides.
- **Plan B and the Galactic Colossus** went from high to medium confidence, because pages disagree on a point that decides how a weapon is coded.
- **Three workshop tags** of new abilities made the app say false things, such as that chain leap holds ground. They are corrected.
- **`live-on-a-clock`** no longer shares a card with eating the fallen.

Then three more agents checked that every fix had landed, looked for new faults, and read the join with batch R2. They found 29 points, some of them twice. 28 held and are fixed. [review/findings.json](review/findings.json) has every point with its verdict.

## Copied wording

Nothing in the batch shares six words in a row with a page that it was compared with, apart from titles and page names.
- **The pages:** the copy-check compared the units, the patterns and this whole folder with about 2,300 saved pages. Before the last edits it found 16 shared runs, all of them everyday phrases. They were reworded, and the check was run again.
- **The manuals:** four PDF manuals (one for Supreme Commander, three for Dawn of War) were compared separately, because the copy-check cannot read a PDF. Two more everyday phrases were reworded. What is left is the full title of Dawn of War.
- **Units of other batches:** 16 everyday phrases in them also stand on pages of this batch: 12 in older units and 4 in the units of batch R2. Those units cite none of these pages, so the phrases were left as they are.
- **Not compared:** 83 addresses, for want of a saved copy. 35 are Liquipedia, which was asked for nothing, and 10 are on web.archive.org, which cannot be reached from here. The rest are addresses with a part missing, names of pages that do not exist, sites that refuse a program or do not answer, and two Steam posts without text.

## Pages that could not be used

- **The manual of Universe at War** was not found anywhere. The Supreme Commander manuals came from the publisher's own site, and the Dawn of War manuals from Steam.
- **The old official Dawn of War site** is only on web.archive.org, which cannot be reached from here.
- **A fan guide to Universe at War** refuses a program (HTTP 403). It was read only second-hand. No value of a unit rests on it; the registry quotes one exchange rate from it, for a map that we do not use.
- **Liquipedia** was asked for nothing.
- The other sites that refused are in [tool-problems.md](tool-problems.md).

## Decisions

**Taken in the batch** (each can be reversed):
1. **Dawn of War is coded as Soulstorm 1.2,** the last version of the old game. The Definitive Edition of 2025 changed many numbers. Its patch notes were used to undo those changes, and to back a few points that are no figures: that the Kroot have a rifle, a charge and a limit on what they gain by feeding, and a bug of the Living Saint. None of its new figures is coded.
2. **Morale damage** stands in the weapon's summary. It gets a fit note only where a source makes it the weapon's main job.
3. **`pay-for-each-shot` was dropped,** and `sap-enemy-fire` was kept and widened to breaking morale.
4. **The armed pulse.** A unit that stuns everybody around it when it dies would break the rule that a stun needs a key. So on a card the pulse must be armed first. The wild dance of `chain-leap` is on the same list of stuns.
5. **`crush-to-reload` is a conversion** by the order of the categories, and `raise-from-remains` stays a summon.

**Left for you:** they are the "Decisions needed" of pull request 25.

## Files

| Where | What |
|---|---|
| `prep/` | the notes' drafts with their checks, and the choice of units |
| `fill/<job>/` | each job's units, the coder's report and the check |
| `merge/` | the comparison of the units and the edits it led to |
| `patterns/` | the writers' and skeptics' answers on the 12 patterns |
| `checker/` | the sample check |
| `review/` | the final review |
| `rule-problems.md`, `tool-problems.md` | what the rules and the tools could not do |
| [../registry-notes/games-r5.md](../registry-notes/games-r5.md) | the notes on the three games |
