# R5 merge pass

The record of the merge pass for batch R5 (runbook, section 4): 29 units of Supreme Commander, Dawn of War and Universe at War.

The fifteen checked jobs of `research/r5/fill/` are joined in `data/units/supcom.json` (10), `data/units/dow1.json` (10) and `data/units/uaw.json` (9), in the order of their ids. The three files are new.

## The comparison

The checkers left 71 points open, and 18 questions touched more than one unit. Five agents took them, one per subject, and compared all 29 units with each other, with the rules and with the notes. Then an agent of the other model family tried to refute every decision and every finding, and looked for what the first had missed.

| Subject | Points settled | Overturned by the second agent | Value kept, still open | Findings | Confirmed | Found by the second agent |
|---|---|---|---|---|---|---|
| Roles, seats, confidence | 26 | 1 (X-04) | 12 | 4 | 4 | 1 |
| Bodies, armour, weapons | 31 | 4 (OP-19, 31, 33, 40) | 10 | 1 | 1 | 1 |
| Links between units | 9 | 5 (OP-03, 07, 15, 49, 68) | 0 | 5 | 4 | 2 |
| Abilities and patterns | 22 | 0 | 6 | 4 | 4 | 4 |
| Repeated facts | 1 | 1 (X-07, in part) | 0 | 2 | 2 | 2 |
| Total | 89 | 11 | 28 | 16 | 15 | 10 |

[consistency.json](consistency.json) holds every point and finding with its verdict. [fixes.json](fixes.json) holds the edits as they were applied, with the old and the new value; they touch 27 units, the notes and the registry.

## Coded values that changed

| Unit | Change | Why |
|---|---|---|
| Librarian | other roles were set to scout, then buffer; the final review made the second one anti-armour | the morale boost he gives is passive, and only a button or a mode counts at that step; the researched Plasma Pistol and the researched Word of the Emperor then tie, and the order of the roles list puts anti-armour first |
| Seer | gains buffer as a second role | her researched field hides nearby friends, and other units with such a field have the role |
| Field Inverter | its shield state is a mode, by transforming | it silences the gun, slows the walker and shortens its sight; Orlok's Endure Mode, which also puts his guns away, is coded as a mode too |
| Monkeylord | its torpedo tubes aim with the body | no page puts them on a turret |
| Mercy | medium to large | no page gives a size, and jets are the nearest example |
| Kroot Carnivores | light to unarmoured, short sight to medium; the rifle can hit fliers | the wiki's box was copied from the Fire Warriors; the game's data gives other values |
| Tomb Spyder | its gun is a laser with a beam, not plasma | the game's data calls it a beam |
| Plan B | its free missiles are rockets, not guided missiles; the Loyalist's matchup follows | the expansion took homing from these missiles |
| Phase Tank, Orlok, Field Inverter, Vertigo, Sky Lord | leave a wreck | scrap of destroyed machines is gathered in the same match, as was already coded for the Habitat Walker |
| Harlequin | confidence medium to high | the Dark Crusade manual could be read after all |

Matchups changed on the Atlantis (the CZAR and land guns can hurt it), the Salem (it beats lighter ships), the Uashavoh, Orlok and Queen Altea.

## Readings for the whole batch

They are in `research/registry-notes/games-r5.md` now.

- **Supreme Commander:** any damage radius in the data counts as splash, however small, and the role anti-infantry that follows from it stands for small, light units. The missiles of launchers do not home. Riders of transports hang in the open and can be killed.
- **Dawn of War:** no melee weapon lists air targets, whatever its table shows. A weapon that wears down morale says so in its summary, and gets a fit note only where a source makes that its main job. Lines in a fan database that read like the game's own text are not official text.
- **Universe at War:** scrap counts as a wreck. Cleansing auras link `strip-effects`.

## Patterns

- **`pay-for-each-shot` is taken out of the registry.** It repeats an idea that the pattern cleanup of 25 December 2026 folded: a price is no pattern. The Basilisk and the Plan B keep `bombard-area`. The two edits that would have linked it on the older Commander and Ghost are not made.
- **`sap-enemy-fire` stays,** with a wider line: it covers breaking an enemy's morale. The Librarian has it, and three units are immune to it.
- **Four mechanics stay fit notes:** appearing in the place of a leader who is used up (Bloodthirster), a doom on an area with a refund (Queen Altea), not being fired on without an order (Seer) and pushing fliers away (Sky Lord). Each has one unit, and the first is close to `merge-into-unit`.
- **`expose-core` and `chain-leap` stay patterns of their own.**

## Rejected

- **LINK-03:** three fit notes pointed at a trait list that does not exist. The notes were taken out for another reason, so nothing is left to repair.

## Open, with the value kept

28 points hold for want of a source or a ruling. 25 are about one unit, and each of those has an uncertain entry there, except the Founder's confidence (OP-62), which has no field to hang one on. Three are about the whole batch (X-03, X-05, X-09). The ones that need a ruling are in the report's list of rule problems.
