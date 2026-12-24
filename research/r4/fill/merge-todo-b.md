# Batch R4, second half: what the merge pass has to know and decide

The 36 units of Halo Wars, Halo Wars 2, Planetary Annihilation and MechWarrior. The evidence for each line is in the job's `report.json` and `check.json`. The full list of doubts is in `hesitations-b.md`.

**Settled on 24 December 2026.** The check in [../merge/README-b.md](../merge/README-b.md) decided every point below, and [../merge/consistency-b.json](../merge/consistency-b.json) says how. This list is kept as it was written.

## Which files are final

- **Halo Wars (9):** `b01-hw1` to `b05-hw1`, each `hw1.json`.
- **Halo Wars 2 (9):** `b21-hw2/hw2.json` holds all nine. It replaces the unit files of `b06-hw2` to `b10-hw2`, which stay as the record of the first round.
- **Planetary Annihilation (9):** `b11-pa` to `b15-pa`, each `pa.json`.
- **MechWarrior (9):** `b22-mechwarrior/mechwarrior.json` holds all nine. It replaces the unit files of `b16-mechwarrior` to `b20-mechwarrior`.

Nothing was written to `data/units/`. After the join, the docs, the cards, the manifest and the patterns' `source_units` have to be generated again.

## Changes outside the fill folder

- **`data/games.json`, only these four games:** the 16 leader subfactions of Halo Wars 2, the versions researched, and a source entry for HaloWars2.com. Halo Wars 2 now has its three reference figures (the Marines' speed 11, line of sight 65, reach 40), because that site turned out to give them. The nine units were read again with them in job b21.
- **`research/registry-notes/games-r4.md`, only these four games:** the Halo Wars 2 leaders and the paragraph on speed, sight and reach; the Planetary Annihilation lines; and for MechWarrior the manual's web address, heat, ammunition crates and repair bays, the jump jets' wait, and a list of readings that keep the 'Mechs alike.

## Proposed patterns

No unit links an unregistered pattern. Each proposal stands in the unit's `fit_notes`, with the summary and the counterplay in the report's `new_mechanics`. The last column is this thread's own view.

| Proposal | Units | View |
|---|---|---|
| `drain-team-funds` | Brute Chieftain, Arbiter, Prophet of Regret | Keep. Three units, and it plays differently from a cooldown or a gauge. |
| `ground-slam` | Colossus, Atlas (Planetary Annihilation) | Keep. Two games, one of them as the only weapon. |
| `ride-on-ally` | Skitterer, Elemental | Keep. Two games, and it suits a team shooter. The Skitterer never lets go, the Elemental does. |
| `earn-while-active` | Commander, Icarus | Keep one id for both; the Icarus report calls it `generate-income-while-mobile`. If the registered `generate-income` is widened to units that do not stop, drop it. |
| `bond-with-partner` | Hunter | Keep. `band-together` says that no single unit gives the bonus, and here one partner does. |
| `lose-match-on-death` | Commander | Keep, if a game-mode rule may be a pattern. |
| `intercept-for-allies` | Shroud | Keep. The interceptor armour model covers only the carrier. |
| `double-tap-jam` | Dire Wolf | Keep. A clear gamble on one key. |
| `counter-jamming` | Raven | Keep, or fold into `jam-sensors` as a second mode. |
| `detonate-victim` | Vampire | Keep, low priority: only a bought upgrade does it. |
| `steer-orbital-beam` | Prophet of Regret | Compare with `steer-delayed-blast`. That one is a steered charge with a delay; this one burns all the time while it is steered. Merge the two if the summary can hold both. |
| `detonate-on-release` | Brute Chieftain | Low priority. It could be a line in the summary of `leave-hazard-zone`. |
| `volatile-weapon` | Executioner | Low priority. It is a weakness of a gun more than an action, so a weapon trait may suit it better. |
| `contest-control-point` | Jackrabbit, twice | Drop, unless Shamble Frontlines has control points: it is a game-mode rule. |
| `buff-and-curse-aura` | Methane Wagon | Drop. `rally-allies` covers the half that matters, and the summary tells the rest. |
| `deflect-shots` | Hunter | Drop. No page says how it works or what gets through. |
| `drop-spent-weapon` | Elemental | Drop. A small trade that only the tabletop shows. |
| `throw-wreckage` | Cyclops | Drop. `fire-power-shot` covers it, and the unit links that. |

`shoot-down-drops`, named in the prep, has no unit here: the current Bluehawk no longer does it.

None of the twelve ids that the StarCraft II half registered is a full match for a unit here. The registry line of Halo Wars lists `host-spawn-point` because of the Elephant, but the unit links `produce-unit-in-field`.

## Lines of the prep's `units.json` that the pages did not bear out

- **Cyclops (Halo Wars):** the brief says that only hidden text mentions the thrown debris. The manual and two wikis do.
- **Vampire:** the brief says that a Spartan cannot take it over. A Spartan can; the game notes were right.
- **Hatchetman:** the brief asks for `pilot-eject`. The written rules give `respawn`, as for every other piloted 'Mech.
- **Phoenix Hawk LAM:** the limit of one mode in the brief is a rule for the cards, not for the unit files.
- **Icarus:** the brief lists energy as a resource. The game notes leave it out, since it is a shared stock.

## Questions for all four games

- **A word against a figure:** three Halo Wars 2 units (Kinsano's Cyclops, Scarab, Skitterer) keep high confidence although a game word and a figure give different bands. The notes settle which one wins; whether that still counts as sources that contradict each other is open.
- **Two wikis that lean on each other:** the MechWarrior Online Wiki names BattleTechWiki as its reference on several chassis pages (Firestarter, Executioner). High confidence there counts them as two sites.
- **Lineage:** the Cyclops of the two Halo games (same name, another job), the Spartans of the two Halo games (Jerome-092 is a hero of both), and the Atlas of Planetary Annihilation against the Atlas of MechWarrior (same name, no shared design).
- **Hero upgrades (Halo Wars 2):** whether they link `upgrade-in-field`. The pages show it for Jerome-092 only.
- **Hunters:** one line on size and armour for both Halo games. The Hunter of Halo Wars is coded small and light; the Hunter Captain of Halo Wars 2 is small with heavy armour, which is recorded as atypical.

## Halo Wars

- **Elephant, armament/0/slot and mode:** whether the machine guns also fire while it drives. If they do, they become the primary weapon and anti-air the primary role.
- **Elephant, roles/primary:** assault (coded) or engineer, for a mobile barracks whose guns only guard it.
- **Cyclops, class:** walker (coded) or infantry. The game's own data treats it as infantry.
- **Brute Chieftain, roles/secondary:** whether area denial needs something that stays put.
- **Prophet of Regret, class and armour:** hover, crewed machine and heavy (coded), or infantry, organic and light.
- **Prophet of Regret, abilities/0/patterns:** empty (coded) or `bombard-area`, which speaks of a warning that no page shows.
- **Banshee, roles/primary:** anti-air by the steps, although the game's text sets it against vehicles. This is the result that looks most wrong.
- **Vampire, armament/0/family:** autocannon with homing (coded) or guided missiles. A weakness link hangs on it.
- **Hunter, abilities/0:** Bonded Shield as a passive ability as well as a line in the armour notes. Jackals would need the same answer.
- **Ghost, body/plan:** casemate (coded) or open mount for a bike with fixed guns.

## Halo Wars 2

- **Hunter Captain, armament/0/traits:** HaloWars2.com says that each hit slows. If the site's weapon text counts, the slow trait is missing and disabler becomes the first secondary role.
- **Hunter Captain, roles/primary:** the same page gives a small bonus against vehicles, which would make it anti-armour.
- **Methane Wagon, armament:** the figures show a small weapon that no page names. It is coded as unarmed. With a weapon the primary role becomes assault.
- **Skitterer, roles/primary:** assault by the steps, although the game presents it as a scout.
- **Shroud, abilities/0:** whether it has to stand still while the cloak runs. No page says so.
- **Scarab, armament/0/range:** medium (coded, from the text on its stronger version) or long (from the row that names no weapon).
- **Scarab, armament/2:** the stomp rests on one line of a patch note.
- **Colossus, armour/models:** two flavour lines mention shielding, and no gameplay page does.
- **Jackrabbit, armament:** the gun of its Support Drone stands only in the drone ability.
- **Jerome-092, abilities:** whether the takeover and boarding a friendly vehicle are one button.

## Planetary Annihilation

- **Cost anchor:** the Leveler, until Musti picks another.
- **Commander, cost_band:** very high (coded) although it cannot be bought, because the validator rejects an empty band in a game with prices.
- **Commander, armament/0/family:** machine gun (coded, from the bullet base in the game data) or autocannon, from the word cannon.
- **Bluehawk, roles/primary:** assault (coded) or siege. **body/size:** medium (coded) or large.
- **Gil-E, armament/0/can_target:** whether a priority list that names buildings counts as a source.
- **Atlas, mobility/base:** the number of legs is assumed.
- **Manhattan, body:** large (coded) or huge; launcher rack or casemate for a hull that is itself the warhead.
- **Icarus, roles/secondary:** raider by the steps for a flier that hits only fliers. **body/size:** large (coded) or huge.
- **Locusts, crew/model:** solo (coded) or squad. The game's data has one body and no members.
- **Kaiju, armour/class:** heavy (coded) or light, if a hover destroyer counts as a boat.

## MechWarrior

- **Master Unit List:** not read for any of the nine, because the site refuses the page reader. The first step of the role rule stays open for all of them.
- **Rear armour:** the directional armour model stands only on the Phoenix Hawk LAM. It is the only one of the nine whose armour table could be read.
- **LRM, can_target:** ground vehicles and ships (coded on the Catapult, the Dire Wolf and the Atlas). The manual ties the lock to any enemy unit, so fliers and infantry may belong. One answer is needed for every LRM, the older units' too.
- **LRM, minimum range:** set on the Catapult and the Atlas, not on the Dire Wolf's Clan racks.
- **Phoenix Hawk LAM, on_death:** bail-out as a proposal (coded), while the other 'Mechs respawn. It appears in no piloted title.
- **Dire Wolf, body/plan:** chicken walker, from one uncited page. **Executioner, body/plan:** humanoid by default.
- **Firestarter, roles/secondary:** disabler, if the heat that its flamers add counts as control.
- **Raven, abilities/0/patterns:** empty (coded) or `jam-sensors`.
- **Hatchetman, armament/2:** the hatchet is kept as a weapon from the tabletop design. The newest title shows it as a part without an attack.
- **Elemental, availability:** limited (from the newest title) or open.
