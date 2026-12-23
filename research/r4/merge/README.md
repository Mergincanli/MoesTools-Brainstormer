# R4 merge pass

The record of the merge pass for batch R4 (runbook, section 4). Part 1 joins the checked jobs and settles the points that the coders and the second agents left open ([merge-todo.md](../fill/merge-todo.md)). Part 2 is the consistency check.

## Part 1: StarCraft II, 49 units

The 25 checked jobs of `research/r4/fill/` are joined in `data/units/sc2.json`, in the order Terran, Zerg, Protoss. Nothing else was in that file. These are the changes made on the way. Each can be reversed.

**The game's own words were found.** The second agent on the Carrier and the Tempest found that the StarCraft Wiki's Skins page copies, for every unit, the text the game shows in its skin collection. The notes file now says how to read it. It was read for all 49 units, and it changes three main roles:

| Unit    | Main role before | Now         | Other roles now         |
| ------- | ---------------- | ----------- | ----------------------- |
| Hellion | anti-infantry    | raider      | assault, anti-infantry  |
| Ghost   | anti-infantry    | infiltrator | disabler, anti-infantry |
| Phoenix | anti-air         | raider      | disabler, anti-air      |

The Phoenix also gains the Empire flavour, which follows from its new role and its weapon. The other units keep their roles; their uncertain entry at `roles/primary` says what the line names.

**Coded values that changed for one habit across the game:**

| Unit                                                            | Change                              | Why                                                                              |
| --------------------------------------------------------------- | ----------------------------------- | -------------------------------------------------------------------------------- |
| Infestor                                                        | main role anti-infantry to disabler | its area snare now has a pattern under control                                   |
| High Templar                                                    | gains disabler as a second role     | Feedback now has a pattern under control                                         |
| Reaper                                                          | loses anti-infantry                 | no rifle of this game does little to vehicles                                    |
| Warp Prism                                                      | loses engineer                      | it builds no structure, like the Vimana                                          |
| Hydralisk                                                       | gains the boost trait               | a researched button that moves the unit brings its trait, as Blink and Charge do |
| Overseer, Infestor, Brood Lord, Archon, Hellion, Ghost, Phoenix | confidence medium to high           | a cited page copies official text on the unit                                    |
| Marine                                                          | confidence high to medium           | the 2012 guide does not count toward high                                        |
| Queen, Overlord, Zergling, Viper                                | path of a recorded rule break       | the path names the term that holds the rule                                      |

**Twelve new pattern ids** are in the registry and linked: `burn-energy`, `tether-to-target`, `steer-delayed-blast`, `fuel-weapon-with-energy`, `spread-favoured-ground`, `boost-production`, `raise-team-cap`, `snare-in-area`, `consume-ally-for-energy`, `merge-into-unit`, `channel-ramping-damage` and `shrug-off-control`. The matchups that named a High Templar, a Ghost or an Infestor alone, for want of a pattern, now have the pattern link beside the unit.

**Asked for and not made:**

- `stall-structure`: `capture-structure` already covers a sabotaged building.
- `rebuild-drones`: `launch-drones` already covers bought replacements.
- `allow-building-targets` (the Baneling's switch): it only changes what the unit picks by itself, and a player picks their own targets. The fit note stays.

**Left as coded, with its uncertain entry:** the families for living ammunition (acid, spines, glaives, spores), the Ghost's rifle (small arms), the Thor's cannon, the Viking's gatling, the mounts (proposals), the Archon as a floating walker, the Medivac as support first, the Adept's speed without a figure, and the Force Field's wait. The rule questions behind them go to the report.

## Part 1, second half: the 36 other units

The second half of the batch was filled on a branch of its own and joined here with a merge commit. Its final files ([merge-todo-b.md](../fill/merge-todo-b.md) names them) are joined in `data/units/hw1.json`, `hw2.json`, `pa.json` and `mechwarrior.json`, nine units each, unchanged. What was settled on them after that, and which of the eighteen proposed patterns were made, is in [README-b.md](README-b.md).
