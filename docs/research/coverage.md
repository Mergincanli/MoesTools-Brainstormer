<!-- Generated from the JSON in data/ by scripts/build-coverage.mjs. Edit the JSON, not this file. -->

# Coverage report

What the research covers so far, and where it is thin. Every number is counted from the data by `npm run coverage`.

## TL;DR

- **Units:** 307 from 19 games of 11 franchises. 12 games on the list have no units yet.
- **Patterns:** 123, without the 3 that were merged or rejected. 100 of them are known from five or more franchises, and 1 from one only.
- **Thinnest classes:** Naval (research only) (5 units), Drone / support (9 units) and Hovercraft (13 units).
- **No tier:** 20 units. **No price:** 9 units.
- **Rule breaks:** 149, on 97 units. These are real units that do something our rules call unusual.
- **Vocabulary gaps:** 354 notes on 205 units. The most are on roles (101), body plans (41) and mobility types (39). In 263 of them the word lists have no such term; in the other 91 they have it, and the field rules chose another.

## 1. Games by class

How many units of each class were researched in each game.

| Game | Infantry | Tank / ground vehicle | Walker / mech | Hovercraft | Aircraft | Drone / support | Naval (research only) | All |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Command & Conquer: Red Alert | 3 | 5 |  |  | 1 |  | 1 | 10 |
| Command & Conquer: Red Alert 2 | 3 | 3 |  | 1 | 1 | 1 |  | 9 |
| Command & Conquer: Red Alert 3 | 1 | 2 | 1 | 2 | 2 | 1 |  | 9 |
| Command & Conquer (Tiberian Dawn) | 3 | 4 |  |  | 1 |  |  | 8 |
| Command & Conquer 3: Tiberium Wars | 3 | 2 | 3 | 2 | 1 |  |  | 11 |
| Command & Conquer 4: Tiberian Twilight | 4 | 4 | 1 |  | 2 |  |  | 11 |
| Command & Conquer: Renegade | 7 | 4 |  |  |  |  |  | 11 |
| Command & Conquer: Generals | 3 | 3 |  |  | 2 | 1 |  | 9 |
| Tempest Rising | 3 | 3 |  | 1 | 2 |  |  | 9 |
| Iron Harvest | 4 | 1 | 4 |  |  |  |  | 9 |
| Company of Heroes | 39 | 56 |  |  |  | 2 |  | 97 |
| Supreme Commander |  |  | 4 |  | 2 |  | 4 | 10 |
| Planetary Annihilation |  | 2 | 4 | 1 | 1 | 1 |  | 9 |
| StarCraft II | 14 | 3 | 9 | 1 | 19 | 3 |  | 49 |
| Halo Wars | 3 | 1 | 1 | 2 | 2 |  |  | 9 |
| Halo Wars 2 | 2 | 2 | 4 |  | 1 |  |  | 9 |
| Warhammer 40,000: Dawn of War | 4 | 1 | 2 | 2 | 1 |  |  | 10 |
| MechWarrior / BattleTech | 1 |  | 8 |  |  |  |  | 9 |
| Universe at War: Earth Assault | 3 |  | 3 | 1 | 2 |  |  | 9 |
| **All games** | **100** | **96** | **44** | **13** | **40** | **9** | **5** | **307** |

No units yet: Command & Conquer: Tiberian Sun, Company of Heroes 2, Company of Heroes 3, World in Conflict, Wargame, Broken Arrow, Warhammer 40,000: Dawn of War II, Battlefield, PlanetSide 2, Foxhole, WARDOGS and ARC Raiders.

## 2. Units per franchise

| Franchise | Games with units | Units | Share |
|---|---|---:|---:|
| Company of Heroes | Company of Heroes | 97 | 32% |
| Command & Conquer | Command & Conquer: Red Alert, Command & Conquer: Red Alert 2, Command & Conquer: Red Alert 3, Command & Conquer (Tiberian Dawn), Command & Conquer 3: Tiberium Wars, Command & Conquer 4: Tiberian Twilight, Command & Conquer: Renegade and Command & Conquer: Generals | 78 | 25% |
| StarCraft | StarCraft II | 49 | 16% |
| Halo | Halo Wars and Halo Wars 2 | 18 | 6% |
| Supreme Commander | Supreme Commander | 10 | 3% |
| Warhammer 40,000 | Warhammer 40,000: Dawn of War | 10 | 3% |
| BattleTech | MechWarrior / BattleTech | 9 | 3% |
| Iron Harvest | Iron Harvest | 9 | 3% |
| Planetary Annihilation | Planetary Annihilation | 9 | 3% |
| Tempest Rising | Tempest Rising | 9 | 3% |
| Universe at War | Universe at War: Earth Assault | 9 | 3% |

## 3. Patterns per category

Each pattern counts once, under its main category. "Also in" counts the patterns that name the category as a second one.
A unit counts once in a category, however many of its patterns it uses.

| Category | Patterns | Also in | Units that use one |
|---|---:|---:|---:|
| Support | 22 | 20 | 67 |
| Weapon behaviour | 17 | 13 | 69 |
| Control | 14 | 10 | 35 |
| Defence | 14 | 12 | 39 |
| Area | 10 | 10 | 65 |
| Conversion | 8 | 4 | 16 |
| Mobility | 8 | 9 | 52 |
| Summon | 7 | 3 | 36 |
| Stealth and deception | 6 | 2 | 50 |
| Transport and garrison | 6 | 2 | 32 |
| Mode change | 4 | 6 | 65 |
| Progression | 4 | 3 | 83 |
| Infiltration | 3 | 2 | 14 |

In the registry without a pattern file: Fire countermeasures (`fire-countermeasures`). No researched unit needs it yet, so it is not counted.

## 4. Patterns by how many franchises use them

Counted in two ways. *Researched* counts the franchises whose units in this database use the pattern. *Known* adds the
games that the pattern file names as examples, so it says how far the idea has spread.

| Franchises | Patterns, researched | Patterns, known |
|---:|---:|---:|
| 1 | 51 | 1 |
| 2 | 24 | 2 |
| 3 | 19 | 6 |
| 4 | 8 | 14 |
| 5 | 8 | 24 |
| 6 | 8 | 24 |
| 7 | 4 | 14 |
| 8 |  | 8 |
| 9 | 1 | 10 |
| 10 |  | 9 |
| 11 |  | 6 |
| 12 |  | 1 |
| 14 |  | 3 |
| 17 |  | 1 |

51 patterns rest on units of one franchise. Each pattern, the most widespread first:

| Pattern | Category | Units | Researched | Known |
|---|---|---:|---:|---:|
| Deploy a turret (`deploy-turret`) | Summon | 11 | 6 | 17 |
| Repair and heal allies (`repair-allies`) | Support | 24 | 9 | 14 |
| Cloak (`cloak`) | Stealth and deception | 33 | 6 | 14 |
| Launch drones (`launch-drones`) | Summon | 8 | 4 | 14 |
| Build cover (`build-cover`) | Area | 17 | 5 | 12 |
| Fire a power shot (`fire-power-shot`) | Weapon behaviour | 13 | 7 | 11 |
| Garrison or transport (`carry-passengers`) | Transport and garrison | 12 | 7 | 11 |
| Dash (`dash`) | Mobility | 12 | 5 | 11 |
| Heal yourself (`heal-self`) | Defence | 13 | 3 | 11 |
| Strike back when hit (`retaliate-on-hit`) | Defence | 4 | 3 | 11 |
| Set up the big hit (`freeze-and-shatter`) | Control | 2 | 2 | 11 |
| Execute one kind of target (`execute-target`) | Weapon behaviour | 7 | 7 | 10 |
| Upgrade in the field (`upgrade-in-field`) | Progression | 71 | 6 | 10 |
| Produce a unit in the field (`produce-unit-in-field`) | Summon | 10 | 6 | 10 |
| Reinforce a squad (`reinforce-squad`) | Summon | 10 | 4 | 10 |
| Gather resources (`gather-resources`) | Support | 6 | 4 | 10 |
| Become invulnerable (`become-invulnerable`) | Defence | 4 | 4 | 10 |
| Take control (`mind-control`) | Conversion | 4 | 4 | 10 |
| Resupply allies (`resupply-allies`) | Support | 4 | 3 | 10 |
| Build linked exits (`build-linked-exits`) | Transport and garrison | 3 | 3 | 10 |
| Bombard an area (`bombard-area`) | Area | 24 | 7 | 9 |
| Overclock yourself (`overclock-self`) | Mode change | 19 | 6 | 9 |
| Rally allies (`rally-allies`) | Support | 16 | 6 | 9 |
| Disable a machine (`disable-machine`) | Control | 10 | 6 | 9 |
| Leave a hazard zone (`leave-hazard-zone`) | Area | 14 | 5 | 9 |
| Leap (`leap`) | Mobility | 13 | 5 | 9 |
| Drop in from above (`drop-in-from-above`) | Mobility | 4 | 3 | 9 |
| Host a spawn point (`host-spawn-point`) | Transport and garrison | 3 | 3 | 9 |
| Leech the weapon of what you destroy (`leech-weapon-on-kill`) | Conversion | 3 | 1 | 9 |
| The unit that must not die (`lose-match-on-death`) | Support | 1 | 1 | 9 |
| Lay mines (`lay-mines`) | Area | 19 | 4 | 8 |
| Burrow or submerge (`burrow`) | Mobility | 12 | 3 | 8 |
| Earn income while you live (`earn-while-active`) | Support | 6 | 3 | 8 |
| Shoot down shots aimed at allies (`intercept-for-allies`) | Defence | 4 | 3 | 8 |
| Jam sensors (`jam-sensors`) | Stealth and deception | 3 | 3 | 8 |
| Ride on a teammate's unit (`ride-on-ally`) | Transport and garrison | 3 | 3 | 8 |
| Earn veterancy (`earn-veterancy`) | Progression | 12 | 2 | 8 |
| Draw fire (`draw-fire`) | Defence | 1 | 1 | 8 |
| Self-destruct (`self-destruct`) | Weapon behaviour | 7 | 6 | 7 |
| Deploy into siege mode (`deploy-siege-mode`) | Mode change | 33 | 5 | 7 |
| Throw an explosive (`throw-explosive`) | Weapon behaviour | 20 | 5 | 7 |
| Lay smoke (`lay-smoke`) | Stealth and deception | 13 | 3 | 7 |
| A weapon that changes with the passenger (`passenger-sets-weapon`) | Transport and garrison | 11 | 3 | 7 |
| Teleport (`teleport`) | Mobility | 8 | 3 | 7 |
| Slam the ground (`ground-slam`) | Weapon behaviour | 3 | 3 | 7 |
| Infest a vehicle (`infest-vehicle`) | Infiltration | 3 | 3 | 7 |
| Depend on a relay (`depend-on-relay`) | Support | 2 | 2 | 7 |
| Mark a target (`mark-target`) | Support | 2 | 2 | 7 |
| Burn energy (`burn-energy`) | Control | 2 | 1 | 7 |
| Command a companion (`command-companion`) | Summon | 2 | 1 | 7 |
| Drain health (`drain-health`) | Conversion | 1 | 1 | 7 |
| Prime, then set it off (`prime-and-detonate`) | Area | 1 | 1 | 7 |
| Transform between two forms (`transform`) | Mode change | 13 | 5 | 6 |
| Switch weapon mode (`switch-weapon-mode`) | Weapon behaviour | 7 | 5 | 6 |
| Build a structure (`build-structure`) | Support | 10 | 4 | 6 |
| Pull a target (`pull-target`) | Control | 5 | 4 | 6 |
| Reveal an area (`reveal-area`) | Support | 7 | 3 | 6 |
| Steer a delayed blast (`steer-delayed-blast`) | Weapon behaviour | 3 | 3 | 6 |
| Raise the team's unit cap (`raise-team-cap`) | Support | 5 | 2 | 6 |
| Unpack into a base (`unpack-into-base`) | Support | 4 | 2 | 6 |
| Strip effects (`strip-effects`) | Support | 3 | 2 | 6 |
| Raise from remains (`raise-from-remains`) | Summon | 2 | 2 | 6 |
| A shield that absorbs damage (`raise-shield`) | Defence | 2 | 2 | 6 |
| Rise again (`rise-again`) | Defence | 2 | 2 | 6 |
| Spot for artillery (`spot-for-artillery`) | Support | 2 | 2 | 6 |
| Spread an infection (`spread-infection`) | Weapon behaviour | 2 | 2 | 6 |
| Clear obstacles (`clear-obstacles`) | Area | 6 | 1 | 6 |
| Spread favoured ground (`spread-favoured-ground`) | Support | 2 | 1 | 6 |
| Block abilities (`block-abilities`) | Control | 1 | 1 | 6 |
| Crush to reload (`crush-to-reload`) | Conversion | 1 | 1 | 6 |
| A weapon that runs on energy (`fuel-weapon-with-energy`) | Weapon behaviour | 1 | 1 | 6 |
| Grab and hold (`grab-and-hold`) | Control | 1 | 1 | 6 |
| Grow segments (`grow-segments`) | Progression | 1 | 1 | 6 |
| Rage when wounded (`rage-when-wounded`) | Weapon behaviour | 1 | 1 | 6 |
| Shed weapons for speed (`shed-weapons-for-speed`) | Weapon behaviour | 1 | 1 | 6 |
| Steer a beam from orbit (`steer-orbital-beam`) | Area | 1 | 1 | 6 |
| Capture or sabotage a structure (`capture-structure`) | Infiltration | 7 | 3 | 5 |
| Generate income in place (`generate-income`) | Support | 6 | 2 | 5 |
| Disguise (`disguise`) | Stealth and deception | 3 | 2 | 5 |
| Recover a wreck (`recover-wreck`) | Conversion | 3 | 2 | 5 |
| Boost a production building (`boost-production`) | Support | 2 | 2 | 5 |
| Deal damage as a share of health (`deal-percent-damage`) | Weapon behaviour | 2 | 2 | 5 |
| Live on a clock (`live-on-a-clock`) | Defence | 2 | 2 | 5 |
| Lock in stasis (`lock-in-stasis`) | Control | 2 | 2 | 5 |
| Sap enemy fire (`sap-enemy-fire`) | Control | 2 | 2 | 5 |
| Convert the fallen (`convert-on-kill`) | Conversion | 2 | 1 | 5 |
| Bond with one partner (`bond-with-partner`) | Support | 1 | 1 | 5 |
| Borrow enemy sight (`borrow-enemy-sight`) | Support | 1 | 1 | 5 |
| Brace (`brace`) | Defence | 1 | 1 | 5 |
| Chain leap (`chain-leap`) | Mobility | 1 | 1 | 5 |
| Hold a beam that builds up (`channel-ramping-damage`) | Weapon behaviour | 1 | 1 | 5 |
| Feed to grow (`feed-to-grow`) | Progression | 1 | 1 | 5 |
| Heal from a harmful effect (`heal-from-debuff`) | Conversion | 1 | 1 | 5 |
| Phase through walls (`phase-through-walls`) | Mobility | 1 | 1 | 5 |
| Retreat to base (`retreat-to-base`) | Mobility | 1 | 1 | 5 |
| Sacrifice for allies (`sacrifice-for-allies`) | Support | 1 | 1 | 5 |
| Shrug off control (`shrug-off-control`) | Defence | 1 | 1 | 5 |
| Spawn a decoy (`spawn-decoy`) | Stealth and deception | 1 | 1 | 5 |
| Tether your guns to a target (`tether-to-target`) | Weapon behaviour | 1 | 1 | 5 |
| Web between allies (`web-between-allies`) | Area | 1 | 1 | 5 |
| Suppress with fire (`suppress-with-fire`) | Control | 6 | 2 | 4 |
| Deny an income point (`deny-income-point`) | Area | 3 | 1 | 4 |
| Cover an area with fire (`cover-area-with-fire`) | Area | 2 | 1 | 4 |
| Fortify on death (`fortify-on-death`) | Defence | 2 | 1 | 4 |
| Merge two units into one (`merge-into-unit`) | Mode change | 2 | 1 | 4 |
| Relay a shot off an ally (`relay-off-ally`) | Weapon behaviour | 2 | 1 | 4 |
| Return artillery fire (`return-artillery-fire`) | Weapon behaviour | 2 | 1 | 4 |
| Unleash on death (`unleash-on-death`) | Summon | 2 | 1 | 4 |
| Confuse enemies (`confuse-enemies`) | Control | 1 | 1 | 4 |
| Crawl on after death (`crawl-on-after-death`) | Defence | 1 | 1 | 4 |
| Fire twice and risk a jam (`double-tap-jam`) | Weapon behaviour | 1 | 1 | 4 |
| Expose the core (`expose-core`) | Defence | 1 | 1 | 4 |
| Rewind yourself (`rewind-self`) | Defence | 1 | 1 | 4 |
| Shrink a target (`shrink-target`) | Control | 1 | 1 | 4 |
| Dampen missile fire (`dampen-missile-fire`) | Control | 2 | 2 | 3 |
| Join an ally's crew (`join-ally-crew`) | Transport and garrison | 2 | 2 | 3 |
| Call a ceasefire (`call-ceasefire`) | Control | 1 | 1 | 3 |
| Refill when an ally buffs you (`refill-on-ally-buff`) | Support | 1 | 1 | 3 |
| Shroud an area (`shroud-area`) | Stealth and deception | 1 | 1 | 3 |
| Snare an area (`snare-in-area`) | Control | 1 | 1 | 3 |
| Hijack a vehicle (`hijack-vehicle`) | Infiltration | 5 | 2 | 2 |
| Band together (`band-together`) | Support | 2 | 1 | 2 |
| Feed on your own side (`consume-ally-for-energy`) | Conversion | 1 | 1 | 1 |

## 5. Units without tiers or prices

| Game | Units | No tier | No price |
|---|---|---:|---:|
| Command & Conquer: Renegade | Havoc, Raveshaw, Mobius, Hotwire, Rocket Soldier Officer, Black Hand Stealth Soldier, Shotgun Trooper, Flame Tank, Mobile Artillery, Mobile Rocket Launcher System, Armored Personnel Carrier | 11 | 0 |
| MechWarrior / BattleTech | Raven RVN-3L, Catapult CPLT-C1, Firestarter FS9-H, Hatchetman HCT-3F, Phoenix Hawk LAM PHX-HK2, Elemental, Executioner (Gladiator), Dire Wolf (Daishi), Atlas AS7-D | 9 | 9 |

MechWarrior / BattleTech has no tiers and no prices during a fight, so its units have none here either.
Command & Conquer: Renegade has no tiers, so its units have none here either.

## 6. Rule breaks

A combination rule says which parts normally go together. A real unit may break one, and then its file records it. Rules that
many units break may be too strict.

| What the unit has | Units | Which |
|---|---:|---|
| Wreck (on death): excluded.classes infantry | 16 | 17 Pounder AT Gun (Company of Heroes), 25 Pounder Gun Howitzer (Company of Heroes), Bofors 40mm Cannon (Company of Heroes), HMG Commandos (Company of Heroes), Mortar Commandos (Company of Heroes), 88mm Flak 36 AT/AA (Company of Heroes, Panzer Elite), Flakvierling 38 20mm AA (Company of Heroes), Heavy Machine Gun Team (Company of Heroes), M1 57mm Anti Tank Gun (Company of Heroes), M2 105mm Howitzer (Company of Heroes), Mortar Team (Company of Heroes), 150mm Nebelwerfer Rocket Battery (Company of Heroes), 88mm Flak 36 AT/AA (Company of Heroes, Wehrmacht), Gr. 34 8cm Mortar Team (Company of Heroes), MG42 Heavy Machine Gun Team (Company of Heroes), Pak 38 50mm Anti Tank Gun (Company of Heroes) |
| Wreck (on death): excluded.nature organic | 16 | 17 Pounder AT Gun (Company of Heroes), 25 Pounder Gun Howitzer (Company of Heroes), Bofors 40mm Cannon (Company of Heroes), HMG Commandos (Company of Heroes), Mortar Commandos (Company of Heroes), 88mm Flak 36 AT/AA (Company of Heroes, Panzer Elite), Flakvierling 38 20mm AA (Company of Heroes), Heavy Machine Gun Team (Company of Heroes), M1 57mm Anti Tank Gun (Company of Heroes), M2 105mm Howitzer (Company of Heroes), Mortar Team (Company of Heroes), 150mm Nebelwerfer Rocket Battery (Company of Heroes), 88mm Flak 36 AT/AA (Company of Heroes, Wehrmacht), Gr. 34 8cm Mortar Team (Company of Heroes), MG42 Heavy Machine Gun Team (Company of Heroes), Pak 38 50mm Anti Tank Gun (Company of Heroes) |
| On foot (mobility types) with Very slow (speed bands) | 11 | Saboteur (Command & Conquer 3: Tiberium Wars), 17 Pounder AT Gun (Company of Heroes), 25 Pounder Gun Howitzer (Company of Heroes), Bofors 40mm Cannon (Company of Heroes), 88mm Flak 36 AT/AA (Company of Heroes, Panzer Elite), Flakvierling 38 20mm AA (Company of Heroes), M2 105mm Howitzer (Company of Heroes), 88mm Flak 36 AT/AA (Company of Heroes, Wehrmacht), William Mason (Iron Harvest), Elemental (MechWarrior / BattleTech), Queen (StarCraft II) |
| Disabler / control (roles) without any of these: weapon-trait "Stun", weapon-trait "Root / pin", weapon-trait "Silence / disarm", weapon-trait "Slow", damage "Cryo", damage "EMP", category "Control", pattern "Take control" | 9 | Knight's Cross Holders (Company of Heroes), Officer (Company of Heroes), Talos (Warhammer 40,000: Dawn of War), Harlequin (Warhammer 40,000: Dawn of War), Kroot Carnivores (Warhammer 40,000: Dawn of War), Jerome-092 (Halo Wars 2), Colossus (Halo Wars 2), Sickle (Command & Conquer: Red Alert 3), Mothership (StarCraft II) |
| Anti-armour (roles) without any of these: damage "Armour-piercing", damage "Energy", damage "Electric", damage "EMP", pattern "Infest a vehicle" | 7 | Fallschirmjäger Squad (Company of Heroes), Infantry Halftrack (Company of Heroes), Heavy Machine Gun Team (Company of Heroes), Sherman Calliope (Company of Heroes), Knight's Cross Holders (Company of Heroes), Battle Bus (Command & Conquer: Generals), Engineers (Iron Harvest) |
| Artillery / siege (roles) without any of these: delivery "Lobbed", delivery "Drop", range "Long" or more | 7 | Hotchkiss Light Tank (Company of Heroes), Sherman Calliope (Company of Heroes), 150mm Nebelwerfer Rocket Battery (Company of Heroes), Sdkfz 251 Halftrack (Company of Heroes), M.A.D. Tank (Command & Conquer: Red Alert), Ravager (StarCraft II), Swarm Host (StarCraft II) |
| Unique (availability) below T2 | 6 | Jerome-092 (Halo Wars 2), Kinsano's Cyclops (Halo Wars 2), Hunter Captain (Halo Wars 2), Anna Kos (Iron Harvest), Olga Morozova (Iron Harvest), Commander (Planetary Annihilation) |
| Fixed-gun hull (body plans) with Free aim (aim / mount) | 4 | Priest Self-Propelled Artillery (Company of Heroes), Hetzer (Company of Heroes), Jagdpanther (Company of Heroes), Flame Tank (Command & Conquer: Renegade) |
| Cannon (weapon families) with Kinetic (damage types) | 3 | Technical (Command & Conquer: Generals), Hatchetman HCT-3F (MechWarrior / BattleTech), Atlas AS7-D (MechWarrior / BattleTech) |
| Penetration check (armour models) with Light (armour classes) | 3 | Armor Command Truck (Company of Heroes), Field Support Truck (Company of Heroes), Headquarters Command Truck (Company of Heroes) |
| Rotorcraft (body plans) with Huge (sizes) | 3 | Battlecruiser (StarCraft II), Tempest (StarCraft II), Carrier (StarCraft II) |
| Sniper (weapon families) with Structures (target types) | 3 | Jarmen Kell (Command & Conquer: Generals), Anna Kos (Iron Harvest), Havoc (Command & Conquer: Renegade) |
| Cannon (weapon families) with Lobbed (weapon delivery) | 2 | PIAT Commandos (Company of Heroes), Sappers (Company of Heroes) |
| Creature (body plans) with Hover (mobility types) | 2 | Talos (Warhammer 40,000: Dawn of War), Archon (StarCraft II) |
| Disc (body plans) with Huge (sizes) | 2 | Mothership (StarCraft II), Vimana (Tempest Rising) |
| Huge (sizes) below T3 | 2 | Kaiju (Planetary Annihilation), Habitat Walker (Universe at War: Earth Assault) |
| Humanoid (body plans) with Auto-target (aim / mount) | 2 | Anna Kos (Iron Harvest), Drone Operator (Tempest Rising) |
| Melee weapon (weapon families) with Kinetic (damage types) | 2 | Buzzers (Command & Conquer 3: Tiberium Wars), Enlightened (Tempest Rising) |
| Open mount (body plans) with Body aim (aim / mount) | 2 | Bren Carrier (Company of Heroes), Prophet of Regret (Halo Wars) |
| Stun (weapon traits) below T2 | 2 | Anna Kos (Iron Harvest), Multigunner IFV (Command & Conquer: Red Alert 3) |
| Torpedoes (weapon families) on the class Walker / mech | 2 | Commander (Planetary Annihilation), Monkeylord (Supreme Commander) |
| Unarmoured (armour classes) with Medium (sizes) | 2 | Hydralisk (StarCraft II), Mutalisk (StarCraft II) |
| Zonal damage (armour models): excluded.sizes tiny | 2 | Goliath Tracked Mine (Company of Heroes), Goliath (Company of Heroes) |
| Anti-air (roles) without any of these: target "High air" | 1 | Viper (StarCraft II) |
| Creature (body plans) on the class Hovercraft | 1 | Talos (Warhammer 40,000: Dawn of War) |
| Creature (body plans) with Auto-target (aim / mount) | 1 | Brood Lord (StarCraft II) |
| Drone launcher (weapon families) with Armour-piercing (damage types) | 1 | Drone Operator (Tempest Rising) |
| Heavy (armour classes) with Small (sizes) | 1 | Hunter Captain (Halo Wars 2) |
| Hover (mobility types) on the class Walker / mech | 1 | Archon (StarCraft II) |
| Hover (mobility types) with Slow (speed bands) | 1 | Devourer Tank (Command & Conquer 3: Tiberium Wars) |
| Hover (mobility types) with Very slow (speed bands) | 1 | Kaiju (Planetary Annihilation) |
| Humanoid mech (body plans) on the class Aircraft | 1 | Sky Lord (Universe at War: Earth Assault) |
| Humanoid mech (body plans) on the class Hovercraft | 1 | Mecha Tengu (Command & Conquer: Red Alert 3) |
| Humanoid mech (body plans) with Hover (mobility types) | 1 | Mecha Tengu (Command & Conquer: Red Alert 3) |
| Humanoid mech (body plans) with Hovering flight (mobility types) | 1 | Sky Lord (Universe at War: Earth Assault) |
| Laser (weapon families) with Armour-piercing (damage types) | 1 | Hunter (Halo Wars) |
| Laser (weapon families) with Kinetic (damage types) | 1 | Multigunner IFV (Command & Conquer: Red Alert 3) |
| Launcher rack (body plans) with Radial (aim / mount) | 1 | Manhattan (Planetary Annihilation) |
| Magnetic (weapon families) with Infantry (target types) | 1 | Galactic Colossus (Supreme Commander) |
| Magnetic (weapon families) with Structures (target types) | 1 | Magnetron (Command & Conquer: Red Alert 2) |
| Melee weapon (weapon families) with Explosive (damage types) | 1 | Tempest Sphere (Tempest Rising) |
| Melee weapon (weapon families) with High air (target types) | 1 | Arbiter (Halo Wars) |
| Melee weapon (weapon families) with Low air (target types) | 1 | Arbiter (Halo Wars) |
| Melee weapon (weapon families) with Ram / kamikaze (weapon delivery) | 1 | Tempest Sphere (Tempest Rising) |
| Multi-turret giant (body plans) below T3 | 1 | Kaiju (Planetary Annihilation) |
| Multi-turret giant (body plans) on the class Hovercraft | 1 | Kaiju (Planetary Annihilation) |
| Multi-turret giant (body plans) with Hover (mobility types) | 1 | Kaiju (Planetary Annihilation) |
| On foot (mobility types) with Very fast (speed bands) | 1 | Chrono Legionnaire (Command & Conquer: Red Alert 2) |
| Pilot eject (on death) on the class Infantry | 1 | William Mason (Iron Harvest) |
| Raider / flanker (roles) without any of these: speed "Fast" or more, pattern "Cloak", pattern "Teleport", target "Low air", target "High air" | 1 | Zergling (StarCraft II) |
| Railgun / gauss (weapon families) with Energy (damage types) | 1 | Raveshaw (Command & Conquer: Renegade) |
| Railgun / gauss (weapon families) with Projectile (weapon delivery) | 1 | Executioner (Gladiator) (MechWarrior / BattleTech) |
| Repair tool (weapon families) with Hitscan (weapon delivery) | 1 | Field Mechanic (Command & Conquer: Red Alert) |
| Spider frame (body plans) on the class Hovercraft | 1 | Tomb Spyder (Warhammer 40,000: Dawn of War) |
| Spider frame (body plans) on the class Tank / ground vehicle | 1 | Spider Tank (Command & Conquer 4: Tiberian Twilight) |
| Spider frame (body plans) with Hover (mobility types) | 1 | Tomb Spyder (Warhammer 40,000: Dawn of War) |
| Spider frame (body plans) with Wheels (mobility types) | 1 | Spider Tank (Command & Conquer 4: Tiberian Twilight) |
| Super-heavy (armour classes) below T3 | 1 | Habitat Walker (Universe at War: Earth Assault) |
| Tesla / electric (weapon families) with Armour-piercing (damage types) | 1 | Voltaic Tank (Tempest Rising) |
| Tesla / electric (weapon families) with Energy (damage types) | 1 | Mobius (Command & Conquer: Renegade) |
| Wheels (mobility types) with Very slow (speed bands) | 1 | SHM-68 "Nakovalnya" (Iron Harvest) |

## 7. Vocabulary gaps

Places where the term a unit got is not the term its researcher wanted. There are two kinds:

- **No such term:** the word list has nothing for it. These feed the next version of the word lists.
- **Another term won:** the list has the term, but the field rules gave the unit another one.

| Where | Notes | No such term | Another term won |
|---|---:|---:|---:|
| Roles | 101 | 16 | 85 |
| Body plans | 41 | 41 |  |
| Mobility types | 39 | 39 |  |
| Damage types | 13 | 9 | 4 |
| Mechanics without a pattern of their own | 30 | 30 |  |
| Weapon families | 10 | 10 |  |
| Weapon traits | 15 | 15 |  |
| Unit classes | 7 | 7 |  |
| What happens on death | 6 | 6 |  |
| Armour models and classes | 10 | 9 | 1 |
| Everything else | 82 | 81 | 1 |

### Roles

| Unit | Got | Wanted |
|---|---|---|
| Black Hand (Command & Conquer 4: Tiberian Twilight) | Frontline assault, Anti-infantry, Area denial | an anti-structure (base-breaking) role |
| Goliath Tracked Mine (Company of Heroes) | Anti-infantry | anti-armour or a suicide-charge role |
| Goliath (Company of Heroes) | Anti-infantry | anti-armour or a suicide-charge role |
| Bloodthirster (Warhammer 40,000: Dawn of War) | Frontline assault | a role for a building breaker that fights up close |
| Scarab (Halo Wars 2) | Anti-infantry, Anti-armour, Anti-air | an anti-structure role |
| Kinsano's Cyclops (Halo Wars 2) | Anti-infantry, Frontline assault, Area denial | an anti-structure (anti-building) role |
| Bluehawk (Planetary Annihilation) | Frontline assault | skirmisher |
| Manhattan (Planetary Annihilation) | Frontline assault | mobile bomb (or siege) |
| Submarine (Command & Conquer: Red Alert) | Frontline assault | an anti-ship role |
| Carrier (StarCraft II) | Frontline assault | Assault is written as a short to medium range brawler; this is a long-reach capital ship that fights through drones, and no role names that job. |
| Warp Prism (StarCraft II) | Transport | a role for a unit that is itself a spawn point |
| Overlord (StarCraft II) | Logistics | a role for units that hold up the team's unit cap |
| Mercy (Supreme Commander) | Raider / flanker | one-way strike |
| Salem Class (Supreme Commander) | Artillery / siege | an anti-ship role |
| Uashavoh (Supreme Commander) | Frontline assault | an anti-ship or anti-submarine role |
| Tempest Sphere (Tempest Rising) | Anti-infantry, Frontline assault | a base-breaking (anti-structure) role |
| Beam Cannon (Command & Conquer 3: Tiberium Wars) | Artillery / siege | Anti-air *(another term won)* |
| Zone Shatterer (Command & Conquer 3: Tiberium Wars) | Anti-infantry | Anti-armour *(another term won)* |
| Spartan (Command & Conquer 4: Tiberian Twilight) | Anti-armour, Frontline assault | Area denial *(another term won)* |
| Spider Tank (Command & Conquer 4: Tiberian Twilight) | Anti-armour | Raider / flanker *(another term won)* |
| Armor Command Truck (Company of Heroes) | Logistics | Support *(another term won)* |
| Bren Carrier (Company of Heroes) | Frontline assault | Transport *(another term won)* |
| Churchill AVRE (Company of Heroes) | Frontline assault | Artillery / siege *(another term won)* |
| Field Support Truck (Company of Heroes) | Logistics | Support *(another term won)* |
| Headquarters Command Truck (Company of Heroes) | Logistics | Support *(another term won)* |
| HMG Commandos (Company of Heroes) | Raider / flanker | Anti-infantry *(another term won)* |
| Tetrarch Tank (Company of Heroes) | Frontline assault | Raider / flanker *(another term won)* |
| Armored Car (Company of Heroes) | Anti-infantry, Anti-air | Anti-armour *(another term won)* |
| Assault Grenadier Heavy Infantry (Company of Heroes) | Support, Engineer / builder | Anti-infantry *(another term won)* |
| Fallschirmjäger Squad (Company of Heroes) | Raider / flanker | Infiltrator / saboteur *(another term won)* |
| Fallschirmjäger Squad (Company of Heroes) | Anti-armour, Area denial | Anti-infantry *(another term won)* |
| Flakvierling 38 20mm AA (Company of Heroes) | Anti-air, Anti-infantry | Anti-armour *(another term won)* |
| Infantry Halftrack (Company of Heroes) | Transport | Support *(another term won)* |
| Jagdpanther (Company of Heroes) | Frontline assault | Anti-armour *(another term won)* |
| Panther (Company of Heroes, Panzer Elite) | Frontline assault | Anti-armour *(another term won)* |
| Tank Buster Heavy Infantry (Company of Heroes) | Frontline assault | Anti-armour *(another term won)* |
| Tank Buster Heavy Infantry (Company of Heroes) | Support, Engineer / builder | Anti-armour *(another term won)* |
| Heavy Machine Gun Team (Company of Heroes) | Anti-armour | Disabler / control *(another term won)* |
| M3 Halftrack (Company of Heroes) | Transport, Anti-infantry, Anti-air | Support *(another term won)* |
| Sniper (Company of Heroes, United States Army) | Raider / flanker | Marksman / overwatch *(another term won)* |
| Geschützwagen (Company of Heroes) | Frontline assault | Anti-armour *(another term won)* |
| MG42 Heavy Machine Gun Team (Company of Heroes) | Anti-infantry | Disabler / control *(another term won)* |
| Officer (Company of Heroes) | Frontline assault | Artillery / siege *(another term won)* |
| Officer (Company of Heroes) | Frontline assault | Disabler / control *(another term won)* |
| Ostwind Flakpanzer (Company of Heroes) | Anti-air | Anti-infantry *(another term won)* |
| Sniper (Company of Heroes, Wehrmacht) | Raider / flanker | Marksman / overwatch *(another term won)* |
| Tiger Tank "205" (Company of Heroes) | Frontline assault | Anti-armour *(another term won)* |
| Bloodthirster (Warhammer 40,000: Dawn of War) | Frontline assault | Anti-armour *(another term won)* |
| Tomb Spyder (Warhammer 40,000: Dawn of War) | anti-infantry, with anti-air and engineer | Support *(another term won)* |
| Squiggoth (Warhammer 40,000: Dawn of War) | Transport | Artillery / siege *(another term won)* |
| Living Saint (Warhammer 40,000: Dawn of War) | Frontline assault | Raider / flanker *(another term won)* |
| Battle Bus (Command & Conquer: Generals) | Transport, Anti-infantry, Anti-armour | Area denial *(another term won)* |
| Brute Chieftain (Halo Wars) | Frontline assault, Disabler / control, Anti-infantry | Anti-armour *(another term won)* |
| Cyclops (Halo Wars) | Frontline assault | Artillery / siege *(another term won)* |
| Skitterer (Halo Wars 2) | Buffer / aura, Anti-infantry | Scout / recon *(another term won)* |
| Jackrabbit (Halo Wars 2) | Scout / recon, Raider / flanker | Anti-armour *(another term won)* |
| Anna Kos (Iron Harvest) | Anti-infantry, Support, Disabler / control | Marksman / overwatch *(another term won)* |
| Anna Kos (Iron Harvest) | Anti-infantry, Support, Disabler / control | Scout / recon *(another term won)* |
| Olga Morozova (Iron Harvest) | Anti-infantry, Scout / recon | Anti-armour *(another term won)* |
| M-22 "Stark" (Iron Harvest) | Frontline assault, Anti-infantry | Anti-armour *(another term won)* |
| Firestarter FS9-H (MechWarrior / BattleTech) | Anti-infantry | Scout / recon *(another term won)* |
| Phoenix Hawk LAM PHX-HK2 (MechWarrior / BattleTech) | Frontline assault, Anti-infantry | Raider / flanker *(another term won)* |
| Locusts (Planetary Annihilation) | Frontline assault | Raider / flanker *(another term won)* |
| Minelayer (Command & Conquer: Red Alert, Allied Forces) | area-denial alone | Anti-armour *(another term won)* |
| M.A.D. Tank (Command & Conquer: Red Alert) | Artillery / siege | Anti-armour *(another term won)* |
| Robot Tank (Command & Conquer: Red Alert 2) | Anti-armour, Frontline assault | Raider / flanker *(another term won)* |
| Magnetron (Command & Conquer: Red Alert 2) | Artillery / siege, Disabler / control | Anti-armour *(another term won)* |
| Mastermind (Command & Conquer: Red Alert 2) | Anti-infantry, Disabler / control, Frontline assault | Anti-armour *(another term won)* |
| Kirov Airship (Command & Conquer: Red Alert 3) | Artillery / siege | Anti-armour *(another term won)* |
| Havoc (Command & Conquer: Renegade) | Anti-infantry | Anti-air *(another term won)* |
| Hotwire (Command & Conquer: Renegade) | Anti-infantry, Area denial | Anti-armour *(another term won)* |
| Mobile Rocket Launcher System (Command & Conquer: Renegade) | Artillery / siege, Anti-armour | Anti-air *(another term won)* |
| Flame Tank (Command & Conquer: Renegade) | Anti-infantry | Anti-armour *(another term won)* |
| Rocket Soldier Officer (Command & Conquer: Renegade) | Anti-armour, Anti-infantry | Anti-air *(another term won)* |
| Adept (StarCraft II) | Anti-infantry, Raider / flanker | Scout / recon *(another term won)* |
| Archon (StarCraft II) | Frontline assault, Anti-infantry | Anti-air *(another term won)* |
| Disruptor (StarCraft II) | Anti-infantry | Artillery / siege *(another term won)* |
| High Templar (StarCraft II) | Disabler / control, Area denial | Anti-infantry *(another term won)* |
| Sentry (StarCraft II) | Area denial, Buffer / aura | Scout / recon *(another term won)* |
| Stalker (StarCraft II) | Anti-armour, Frontline assault | Anti-air *(another term won)* |
| Stalker (StarCraft II) | Anti-armour, Frontline assault | Raider / flanker *(another term won)* |
| Battlecruiser (StarCraft II) | Frontline assault, Anti-air | Raider / flanker *(another term won)* |
| Cyclone (StarCraft II) | Frontline assault | Raider / flanker *(another term won)* |
| Ghost (StarCraft II) | Anti-infantry, Disabler / control, Raider / flanker | Marksman / overwatch *(another term won)* |
| Ghost (StarCraft II) | Anti-infantry, Disabler / control, Raider / flanker | Artillery / siege *(another term won)* |
| Liberator (StarCraft II) | Anti-air | Artillery / siege *(another term won)* |
| Liberator (StarCraft II) | Anti-air | Anti-armour *(another term won)* |
| Raven (StarCraft II) | Scout / recon, Area denial, Disabler / control | Support *(another term won)* |
| Viking (StarCraft II) | Anti-air | Raider / flanker *(another term won)* |
| Baneling (StarCraft II) | Anti-infantry, Area denial | Raider / flanker *(another term won)* |
| Baneling (StarCraft II) | Anti-infantry, Area denial | Artillery / siege *(another term won)* |
| Corruptor (StarCraft II) | Anti-air | Artillery / siege *(another term won)* |
| Hydralisk (StarCraft II) | none | Anti-air *(another term won)* |
| Overlord (StarCraft II) | Logistics, Buffer / aura, Transport | Scout / recon *(another term won)* |
| Overseer (StarCraft II) | Scout / recon, Infiltrator / saboteur | Disabler / control *(another term won)* |
| Ravager (StarCraft II) | Frontline assault | Artillery / siege *(another term won)* |
| Roach (StarCraft II) | Frontline assault | Raider / flanker *(another term won)* |
| Viper (StarCraft II) | Disabler / control, Anti-air | Area denial *(another term won)* |
| Tempest Sphere (Tempest Rising) | Anti-infantry, Frontline assault | Anti-armour *(another term won)* |
| Drone Operator (Tempest Rising) | Anti-armour, Anti-air | Scout / recon *(another term won)* |
| The Founder (Universe at War: Earth Assault) | Frontline assault, Engineer / builder | Transport *(another term won)* |

### Body plans

| Unit | Got | Wanted |
|---|---|---|
| Recon Bike (Command & Conquer (Tiberian Dawn)) | Fixed-gun hull | open motorcycle frame with fixed launchers |
| Mobile Construction Vehicle (Command & Conquer (Tiberian Dawn)) | Troop carrier | an enclosed utility or cargo hull with no troop compartment |
| Buzzers (Command & Conquer 3: Tiberium Wars) | Creature | a swarm body plan |
| Scorpion Tank (Command & Conquer 4: Tiberian Twilight) | Hull with turret | a tail-mounted gun on a tracked hull with grappling arms |
| Armor Command Truck (Company of Heroes) | Troop carrier | box-bodied lorry |
| Field Support Truck (Company of Heroes) | Troop carrier | box-bodied lorry |
| Headquarters Command Truck (Company of Heroes) | Troop carrier | box-bodied lorry |
| Kangaroo Carrier (Company of Heroes) | Troop carrier | The compartment is open on top and some riders lean out to fire, which sits between a closed troop carrier and an open mount. |
| Kettenkrad (Company of Heroes) | Open mount | unarmed motorbike |
| Munitions Halftrack (Company of Heroes) | Troop carrier | supply truck |
| Schwimmwagen Type 128 (Company of Heroes) | Open mount | open unarmed car |
| Talos (Warhammer 40,000: Dawn of War) | Creature | a floating war engine with claws and a tail |
| Tomb Spyder (Warhammer 40,000: Dawn of War) | Spider frame | a floating construct with hanging limbs |
| Ghost (Halo Wars) | Fixed-gun hull | open bike frame with fixed guns |
| Elephant (Halo Wars) | Troop carrier | It is a mobile troop factory rather than a carrier; no body plan describes a vehicle that unfolds into a building. |
| Anna Kos (Iron Harvest) | Humanoid | a soldier with an animal partner (a humanoid body plus a beast) |
| Phoenix Hawk LAM PHX-HK2 (MechWarrior / BattleTech) | Fixed-wing | a winged 'Mech, half fighter and half walker |
| Kaiju (Planetary Annihilation) | Multi-turret giant | hover warship hull |
| Locusts (Planetary Annihilation) | Micro-bot | swarm cloud |
| Manhattan (Planetary Annihilation) | Launcher rack | a bomb carrier hull |
| Minelayer (Command & Conquer: Red Alert, Allied Forces) | Troop carrier | an enclosed utility or cargo hull with no troop compartment |
| M.A.D. Tank (Command & Conquer: Red Alert) | Launcher rack | a heavy tank hull carrying a device instead of a gun, with no turret |
| Minelayer (Command & Conquer: Red Alert, Soviet Union) | Troop carrier | an enclosed utility or cargo hull with no troop compartment |
| Mastermind (Command & Conquer: Red Alert 2) | Hull with turret | a tracked hull carrying an emitter dome and no gun |
| Slave Miner (Command & Conquer: Red Alert 2) | Hull with turret | a body plan for a large hauler or mobile refinery |
| Archon (StarCraft II) | Creature | a floating energy figure |
| Carrier (StarCraft II) | Rotorcraft | a body plan for a hovering capital warship |
| Disruptor (StarCraft II) | Disc | a floating sphere |
| Mothership (StarCraft II) | Disc | a body plan for a hovering capital warship |
| Oracle (StarCraft II) | Rotorcraft | a body plan for a small hovering spacecraft |
| Phoenix (StarCraft II) | Rotorcraft | a body plan for a small hovering spacecraft |
| Tempest (StarCraft II) | Rotorcraft | a body plan for a hovering capital warship |
| Void Ray (StarCraft II) | Rotorcraft | a body plan for a hovering warship |
| Warp Prism (StarCraft II) | Rotorcraft | a body plan for a small hovering spacecraft |
| Battlecruiser (StarCraft II) | Rotorcraft | a body plan for a hovering capital warship |
| Hellion (StarCraft II) | Open mount | a light enclosed buggy with a weapon on its frame |
| Tempest Sphere (Tempest Rising) | Fixed-gun hull | a sphere body: an armoured ball whose whole hull is the weapon |
| Sentinel (Tempest Rising) | Open mount | a scout car or armoured car body with one gun mount |
| Thunderhead (Tempest Rising) | Rotorcraft | a body plan for a floating alien hull with no rotors or wings |
| Vimana (Tempest Rising) | Disc | a body plan for a huge flying pyramid or floating fortress |
| Sky Lord (Universe at War: Earth Assault) | Humanoid mech | flying humanoid mech |

### Mobility types

| Unit | Got | Wanted |
|---|---|---|
| Buzzers (Command & Conquer 3: Tiberium Wars) | On foot | a low floating swarm that moves like infantry |
| Zone Shatterer (Command & Conquer 3: Tiberium Wars) | Hover | a hover drive that stays on land |
| Funkwagen 'Vampire' Halftrack (Company of Heroes) | Tracks | half-track |
| Infantry Halftrack (Company of Heroes) | Tracks | half-track |
| Kettenkrad (Company of Heroes) | Tracks | half-track |
| Light AT Halftrack (Company of Heroes) | Tracks | half-track |
| Mortar Halftrack (Company of Heroes) | Tracks | half-track |
| Munitions Halftrack (Company of Heroes) | Tracks | half-track |
| M3 Halftrack (Company of Heroes) | Tracks | half-track |
| Sdkfz 251 Halftrack (Company of Heroes) | Tracks | half-track |
| SHM-68 "Nakovalnya" (Iron Harvest) | Wheels | a wheel-and-leg drive: big wheels shoved along by small legs |
| Phoenix Hawk LAM PHX-HK2 (MechWarrior / BattleTech) | Hovering flight | low flight in ground effect |
| Icarus (Planetary Annihilation) | Hovering flight | a single air layer for games that do not split fliers |
| Chrono Legionnaire (Command & Conquer: Red Alert 2) | On foot | teleport-only movement (no walking) |
| Mecha Tengu (Command & Conquer: Red Alert 3) | Jet | a fixed-wing flight type that can also hover in place (a VTOL fighter) |
| Carrier (StarCraft II) | Hovering flight | The game's fliers hover, yet only weapons marked for Air reach them, so they do not behave as low fliers that most direct-fire weapons can hit. |
| Colossus (StarCraft II) | Many legs | a ground unit that anti-air weapons can also hit |
| Mothership (StarCraft II) | Hovering flight | a hovering flier that only anti-air weapons reach |
| Observer (StarCraft II) | Hovering flight | a hovering flier that only anti-air weapons reach |
| Oracle (StarCraft II) | Hovering flight | a hovering flier that only anti-air weapons reach |
| Phoenix (StarCraft II) | Hovering flight | a hovering flier that only anti-air weapons reach |
| Tempest (StarCraft II) | Hovering flight | The game's fliers hover, yet only weapons marked for Air reach them, so they do not behave as low fliers that most direct-fire weapons can hit. |
| Void Ray (StarCraft II) | Hovering flight | a hovering flier that only anti-air weapons reach |
| Warp Prism (StarCraft II) | Hovering flight | a hovering flier that only anti-air weapons reach |
| Banshee (StarCraft II) | Hovering flight | a hovering flier that only anti-air weapons reach |
| Battlecruiser (StarCraft II) | Hovering flight | The game's fliers hover, yet only weapons marked for Air reach them, so they do not behave as low fliers that most direct-fire weapons can hit. |
| Liberator (StarCraft II) | Hovering flight | a flier that hovers but that only anti-air weapons can reach |
| Medivac (StarCraft II) | Hovering flight | a hovering flier that only anti-air weapons reach |
| Raven (StarCraft II) | Hovering flight | The game's fliers hover, yet only weapons marked for Air reach them, unlike the low fliers this term describes. The game has one air layer. |
| Viking (StarCraft II) | Hovering flight | a flier that hovers but that only anti-air weapons can reach |
| Brood Lord (StarCraft II) | Hovering flight | The game's fliers hover, yet only weapons marked for Air reach them, so they do not behave as low fliers that most direct-fire weapons can hit. |
| Corruptor (StarCraft II) | Hovering flight | a flier that hovers but that only anti-air weapons can reach |
| Mutalisk (StarCraft II) | Hovering flight | a flier that hovers but that only anti-air weapons can reach |
| Overlord (StarCraft II) | Hovering flight | a floating or gasbag flight type below t3 |
| Overseer (StarCraft II) | Hovering flight | The game's fliers hover, yet only weapons marked for Air reach them, unlike the low fliers this term describes. The game has one air layer. |
| Viper (StarCraft II) | Hovering flight | The fliers of this game hover, yet only weapons marked for Air reach them, unlike the low fliers this term describes. The game has one air layer. |
| Salem Class (Supreme Commander) | naval-surface with the amphibious trait | a second way of moving (many legs) while ashore |
| Tempest Sphere (Tempest Rising) | Wheels | a rolling-ball (sphere) mobility type |
| Vertigo (Universe at War: Earth Assault) | Hovering flight | a hovering flier that only weapons made for air can reach |

### Damage types

| Unit | Got | Wanted |
|---|---|---|
| Chrono Legionnaire (Command & Conquer: Red Alert 2) | Energy | a damage type that erases regardless of armour |
| Boris (Command & Conquer: Red Alert 2) | Energy | explosive, from the called-in jets' bombs |
| Magnetron (Command & Conquer: Red Alert 2) | Kinetic | no damage against vehicles (a pure move effect), shaking damage against buildings |
| Hammer Tank (Command & Conquer: Red Alert 3) | Energy | a damage type that ignores armour |
| Terror Drone (Command & Conquer: Red Alert 3) | Melee | explosive (against vehicles) or kinetic (against infantry) |
| Terror Drone (Command & Conquer: Red Alert 3) | EMP | The beam only immobilises: the target can't move, transform or deploy, but its weapons keep working (the Allied aircraft carrier is the one exception). The emp damage type stands for a full shutdown. |
| Sentinel (Tempest Rising) | Kinetic | a damage type that ignores armour (the game's Omni) |
| Vimana (Tempest Rising) | Energy | a damage type that ignores every resistance and armour (the game's Omni) |
| Habitat Walker (Universe at War: Earth Assault) | Electric | damage as a share of health |
| Arbiter (Halo Wars) | Melee | Energy *(another term won)* |
| Carrier (StarCraft II) | Explosive | Energy *(another term won)* |
| Siege Tank (StarCraft II) | Explosive | Armour-piercing *(another term won)* |
| Phase Tank (Universe at War: Earth Assault) | Energy | Armour-piercing *(another term won)* |

### Mechanics without a pattern of their own

| Unit | Got | Wanted |
|---|---|---|
| MARV (Command & Conquer 3: Tiberium Wars) | gather-resources | harvest on the move with no drop-off |
| Saboteur (Command & Conquer 3: Tiberium Wars) | no pattern | a restore-structure pattern: give up the unit, or send it, to mend a friendly building or bridge at once |
| Devourer Tank (Command & Conquer 3: Tiberium Wars) | overclock-self | charge the weapon from a resource field |
| Refractor (Command & Conquer 4: Tiberian Twilight) | retaliate-on-hit | a reflect pattern at any range: a held front shield that turns shots back while the unit does not fire |
| Engineer (Command & Conquer 4: Tiberian Twilight) | no pattern | a clear-mines pattern: find and destroy or defuse enemy mines |
| Captain (Company of Heroes) | host-spawn-point | retreat-point |
| Funkwagen 'Vampire' Halftrack (Company of Heroes) | generate-income | siphon-enemy-income |
| Scout Car (Company of Heroes) | deploy-siege-mode, generate-income, suppress-with-fire, upgrade-in-field | lock-resource-point |
| Officer (Company of Heroes) | none | force an enemy to retreat |
| Bloodthirster (Warhammer 40,000: Dawn of War) | empty | arrive-by-sacrifice |
| Talos (Warhammer 40,000: Dawn of War) | ground-slam | a random burst of blasts all round |
| Hunter (Halo Wars) | upgrade-in-field | deflect-shots |
| Prophet of Regret (Halo Wars) | upgrade-in-field | A bought, permanent change of form with no button. transform is a key that switches back and forth, so the upgrade pattern, which allows a whole new form, fits better. |
| Jackrabbit (Halo Wars 2) | no pattern | a pattern for neutralising or taking map control points |
| Jackrabbit (Halo Wars 2) | no pattern | a pattern for neutralising or taking map control points |
| Elemental (MechWarrior / BattleTech) | none | drop-spent-weapon: throw away a heavy weapon to move better |
| Executioner (Gladiator) (MechWarrior / BattleTech) | (no pattern) | volatile-weapon (a weapon trait or pattern) |
| Raven RVN-3L (MechWarrior / BattleTech) | no pattern | a pattern for sensing moving enemies nearby |
| Commander (Planetary Annihilation) | mind-control, capture-structure | capture by a beam that must match the target's remaining health |
| Hotwire (Command & Conquer: Renegade) | repair-allies | disarm-charges |
| Observer (StarCraft II) | deploy-siege-mode | a variant of it for planting to see farther at the price of the cloak |
| Baneling (StarCraft II) | none | allow-building-targets |
| Overseer (StarCraft II) | deploy-siege-mode | a sight-only deploy variant |
| Loyalist (Supreme Commander) | intercept-for-allies | a deflect-back pattern or variant |
| Vimana (Tempest Rising) | depend-on-relay | The home-pad variant fits except for the pad and its reload: it ties an aircraft to a landing pad where it rearms, while the Vimana never returns to its Gate and has no ammunition to reload there. Losing the relay destroys the Vimana outright, and only one Vimana may lean on each Gate. |
| Queen Altea (Universe at War: Earth Assault) | none | a pattern that dooms every enemy in a spot to lose health over time wherever it goes, and pays the enemy side back for its losses |
| Seer (Universe at War: Earth Assault) | upgrade-in-field | a pattern for being ignored by enemy units unless ordered |
| Sky Lord (Universe at War: Earth Assault) | upgrade-in-field | repel-fliers |
| Sky Lord (Universe at War: Earth Assault) | transform | side-wide form switch |
| Field Inverter (Universe at War: Earth Assault) | raise-shield | a shield traded for the weapon that stays up as long as its mode |

### Weapon families

| Unit | Got | Wanted |
|---|---|---|
| Vampire (Halo Wars) | Autocannon | needle-launcher |
| Scarab (Halo Wars 2) | Laser | a held plasma beam |
| Raven RVN-3L (MechWarrior / BattleTech) | Laser | a designator that is not counted as one of the lasers |
| Chrono Legionnaire (Command & Conquer: Red Alert 2) | Laser | a temporal or erasing beam family |
| Sentry (StarCraft II) | Laser | an energy beam that is not light |
| Lurker (StarCraft II) | Small arms | a spike line that erupts from the ground |
| Galactic Colossus (Supreme Commander) | Magnetic | a gravity or tractor grab that destroys what it pulls in |
| Tempest Sphere (Tempest Rising) | Melee weapon | a ram family: the vehicle's own hull as the weapon |
| Orlok the Eternal (Universe at War: Earth Assault) | Melee weapon | a crushing arm or tractor claw |
| Sky Lord (Universe at War: Earth Assault) | Plasma / energy bolt | line attack of dark energy |

### Weapon traits

| Unit | Got | Wanted |
|---|---|---|
| Grenadier (Command & Conquer (Tiberian Dawn)) | Splash | breaks walls |
| Firehawk (Command & Conquer 4: Tiberian Twilight) | Splash | a trait for a reload that speeds up near a friendly base |
| Black Hand (Command & Conquer 4: Tiberian Twilight) | Lingering zone | a term for fires that join: two flames on one spot build a much stronger firestorm |
| Marder III Tank Hunter (Company of Heroes) | summary text | a trait for shots that still do part damage when they fail to pierce |
| Geschützwagen (Company of Heroes) | summary text | a trait for guns that only fire while standing still |
| Geschützwagen (Company of Heroes) | summary text | a trait for shots that still do part damage when they fail to pierce |
| Arbiter (Halo Wars) | Splash | a trait or pattern for healing on a kill |
| Chrono Legionnaire (Command & Conquer: Red Alert 2) | Root / pin, Silence / disarm | a stasis trait: the target can't act and can't be hurt while held |
| Boris (Command & Conquer: Red Alert 2) | none | a designator trait: holding the beam calls a strike that lands only while the beam stays on |
| Cryocopter (Command & Conquer: Red Alert 3) | Slow, Root / pin, Silence / disarm | freeze |
| Havoc (Command & Conquer: Renegade) | none; the drawback hangs on weapon:sniper in the weaknesses | a weapon trait for a shot that shows where it was fired from |
| Mobile Artillery (Command & Conquer: Renegade) | Splash | a blast that shakes the view and spoils the aim of those nearby |
| Colossus (StarCraft II) | Splash | a line swept across the front |
| Tempest Sphere (Tempest Rising) | none | a vulnerability trait: hits make the target take extra damage from every source for a time |
| Voltaic Tank (Tempest Rising) | none for the wind-up | a trait for an automatic wind-up before every shot |

### Unit classes

| Unit | Got | Wanted |
|---|---|---|
| 17 Pounder AT Gun (Company of Heroes) | Infantry | fixed gun emplacement |
| 25 Pounder Gun Howitzer (Company of Heroes) | Infantry | fixed gun emplacement |
| Bofors 40mm Cannon (Company of Heroes) | Infantry | fixed gun emplacement |
| Archon (StarCraft II) | Walker / mech | a floating energy being |
| Disruptor (StarCraft II) | Hovercraft | a floating robot bigger than a drone |
| Infestor (StarCraft II) | Infantry | a creature bigger than a soldier |
| Roach (StarCraft II) | Infantry | a medium-sized war creature |

### What happens on death

| Unit | Got | Wanted |
|---|---|---|
| Spartan (Command & Conquer 4: Tiberian Twilight) | bail-out (proposal) | a second-life outcome: the first deadly blow leaves a fixed gun with its own health that fights until it falls too |
| Cyborg Commando (Command & Conquer 4: Tiberian Twilight) | respawn (proposal) | a second-life outcome: the first deadly blow leaves a crippled form that fights on until it falls too |
| Battle Bus (Command & Conquer: Generals) | bail-out (proposal) | a second-life outcome: the lethal hit turns the hull into a static bunker with fresh health whose riders survive hurt and keep fighting until it falls |
| M.A.D. Tank (Command & Conquer: Red Alert) | Bail out | crew that leave when a self-destruct starts |
| Slave Miner (Command & Conquer: Red Alert 2) | Bail out | minions defect to the killer |
| Ythotha (Supreme Commander) | Bail out, Death blast | an outcome for a fighting thing let loose on death, with room for the wreck too |

### Armour models and classes

| Unit | Got | Wanted |
|---|---|---|
| Spartan (Command & Conquer 4: Tiberian Twilight) | Directional armour | a second-life armour model: a deadly hit starts another, smaller health bar in a new form |
| Cyborg Commando (Command & Conquer 4: Tiberian Twilight) | Directional armour, Self-repair | a second-life armour model: a deadly hit starts another health bar in a new form |
| Armor Command Truck (Company of Heroes) | Light | Light by kind as a truck, yet the game makes it far tougher than other light machines, near a heavy tank. |
| Field Support Truck (Company of Heroes) | Light | Light by kind as a truck, yet the game makes it far tougher than other light machines, near a heavy tank. |
| Headquarters Command Truck (Company of Heroes) | Light | Light by kind as a truck, yet the game makes it far tougher than other light machines, near a heavy tank. |
| Battle Bus (Command & Conquer: Generals) | Single health bar | a second-life armour model: a lethal hit starts one more, larger health pool in a new form |
| William Mason (Iron Harvest) | Downed, revivable | an outer shell with its own health over a pilot who fights on when it breaks |
| Mammoth Tank (Command & Conquer: Red Alert) | Self-repair | self-repair that stops at a health threshold |
| Habitat Walker (Universe at War: Earth Assault) | Zonal damage | a core that cannot be hit until outer parts are gone |
| Commander (Planetary Annihilation) | Heavy | Super-heavy *(another term won)* |

### Everything else

| Field | Unit | Got | Wanted |
|---|---|---|---|
| `abilities` | Beam Cannon (Command & Conquer 3: Tiberium Wars) | (none) | a pattern for calling an airlift for yourself |
| `abilities` | Saboteur (Command & Conquer 3: Tiberium Wars) | (none) | a pattern for calling an airlift for yourself |
| `abilities` | Zone Shatterer (Command & Conquer 3: Tiberium Wars) | (none) | a pattern for calling an airlift for yourself |
| `abilities` | Commandos (Company of Heroes) | none | arrives by glider |
| `abilities` | Tetrarch Tank (Company of Heroes) | none | arrives by glider |
| `abilities` | Fallschirmjäger Squad (Company of Heroes) | not listed | infiltrate-via-building |
| `abilities` | Sdkfz 251 Halftrack (Company of Heroes) | upgrade ability | a field for what an upgrade takes away |
| `abilities` | Vertigo (Universe at War: Earth Assault) | mind-control | a pattern for spreading an infection that opens targets to later abilities |
| `abilities/source` | Avatar (Command & Conquer 3: Tiberium Wars) | upgrade | a source for gear taken in play from another unit |
| `armament` | 150mm Nebelwerfer Rocket Battery (Company of Heroes) | none for the rockets | weapon traits (friendly fire, lingering zone) and a family for a volley fired only from a button |
| `armament` | Methane Wagon (Halo Wars 2) | no weapon | the wagon's weak plain attack |
| `armament/can_target` | Bluehawk (Planetary Annihilation) | infantry, ground vehicles, structures, naval | an orbital target kind |
| `armament/mount` | Stuart Light Tank (Company of Heroes) | Free aim | The hull gun covers only what is ahead, but the rules give a fixed gun on a gunner seat free aim. |
| `armament/mount` | Atlas AS7-D (MechWarrior / BattleTech) | Limited arc | a way to record a rear-facing mount |
| `armament/mount` | Firestarter FS9-H (MechWarrior / BattleTech) | Limited arc | rear-facing arc |
| `armament/mount` | Sickle (Command & Conquer: Red Alert 3) | Limited arc | split arcs: several mounts that together cover the whole circle, with only some able to bear on one target |
| `armament/slot` | Shieldmaiden (Tempest Rising) | acquired | a way to mark a weapon change that a commander power (a doctrine) adds |
| `body` | Mobile Construction Vehicle (Command & Conquer (Tiberian Dawn)) | box-carrier at size huge | a structure class and body for a deployed building form |
| `body/size` | Raveshaw (Command & Conquer: Renegade) | small | a way to record a choice of looks with a different hitbox |
| `combos` | Hacker (Command & Conquer: Generals) | no link for the Internet Center | a link kind for a friendly building that a unit works with |
| `cost_band/band` | Enlightened (Tempest Rising) | Very low | a free value, or null allowed for a unit that is never bought in a game with costs |
| `countered_by` | Atlas (Planetary Annihilation) | class:aircraft | an orbital target or class |
| `countered_by` | Boris (Command & Conquer: Red Alert 2) | unit link alone | a term for a vehicle that crushes heroes, vehicles and walls (the Yuri's Revenge omni-crusher) |
| `counters` | Queen Altea (Universe at War: Earth Assault) | pattern:bombard-area | a link for superweapon strikes |
| `crew/model` | Robot Tank (Command & Conquer: Red Alert 2) | Remote operator | remote control from a structure rather than a parked soldier |
| `crew/passengers/kind` | Atlantis (Supreme Commander) | passenger-cargo | a hangar place for docked aircraft |
| `crew/passengers/kind` | Stinger (Supreme Commander) | passenger-firing | a rider slung outside who keeps firing |
| `crew/passengers/kind` | Thunderhead (Tempest Rising) | passenger-cargo | a seat kind for riders housed in a separate structure that the unit places and recalls |
| `mobility` | The Founder (Universe at War: Earth Assault) | foot | amphibious as a trait of one mode only |
| `mobility/handling` | Mechapede (Command & Conquer 3: Tiberium Wars) | Pivot (tank controls) | walks forward and turns freely but has no reverse |
| `mobility/handling` | Submarine (Command & Conquer: Red Alert) | Steer | a default handling for naval-submerged |
| `mobility/handling` | Plan B (Supreme Commander) | Steer | a default handling for the naval mobility types |
| `mobility/handling` | Salem Class (Supreme Commander) | Steer | a default handling for naval-surface |
| `mobility/handling` | Uashavoh (Supreme Commander) | Steer | a default handling for naval mobility |
| `mobility/handling` | Atlantis (Supreme Commander) | Steer | a default handling for the naval mobility types |
| `mobility/speed` | 17 Pounder AT Gun (Company of Heroes) | Very slow | does not move |
| `mobility/speed` | 25 Pounder Gun Howitzer (Company of Heroes) | Very slow | does not move |
| `mobility/speed` | Bofors 40mm Cannon (Company of Heroes) | Very slow | does not move |
| `mobility/speed` | 88mm Flak 36 AT/AA (Company of Heroes, Panzer Elite) | Very slow | does not move |
| `mobility/speed` | Flakvierling 38 20mm AA (Company of Heroes) | Very slow | does not move |
| `mobility/speed` | M2 105mm Howitzer (Company of Heroes) | Very slow | does not move |
| `mobility/speed` | 88mm Flak 36 AT/AA (Company of Heroes, Wehrmacht) | Very slow | does not move |
| `mobility/speed` | Queen (StarCraft II) | Very slow | a speed that depends on the ground |
| `mobility/traits` | SSM Launcher (Command & Conquer (Tiberian Dawn)) | none | automatic set-up delay after halting |
| `mobility/traits` | Mobile Construction Vehicle (Command & Conquer (Tiberian Dawn)) | none | a one-way unpack that never packs up |
| `mobility/traits` | Sentry Drone (Command & Conquer: Generals) | none | an automatic deploy step: the unit stops and unpacks before its weapon can fire and packs up before it moves, with no button |
| `mobility/traits` | Mammoth Tank (Command & Conquer: Red Alert) | Crush | crush that runs over infantry only |
| `mobility/traits` | Submarine (Command & Conquer: Red Alert) | none | burrow, as an automatic dive |
| `mobility/traits` | Salem Class (Supreme Commander) | Amphibious | It also steps over wall sections on its legs. The climb trait is not used: this is stepping over a low obstacle, not scaling walls or cliffs. |
| `mobility/traits` | Atlantis (Supreme Commander) | Burrow / submerge | a mark for a job done only while standing still |
| `mobility/traits` | Phase Tank (Universe at War: Earth Assault) | none | a trait for passing through walls |
| `modes` | Spartan (Command & Conquer 4: Tiberian Twilight) | no class or body change | a structure class and body plan for a vehicle's fixed gun form |
| `modes` | HMG Commandos (Company of Heroes) | none | set-up before firing |
| `modes` | Mortar Commandos (Company of Heroes) | none | set-up before firing |
| `modes` | Heavy Machine Gun Team (Company of Heroes) | none | set-up before firing |
| `modes` | M1 57mm Anti Tank Gun (Company of Heroes) | none | set-up before firing |
| `modes` | Mortar Team (Company of Heroes) | none | set-up before firing |
| `modes` | 150mm Nebelwerfer Rocket Battery (Company of Heroes) | none | set-up before firing |
| `modes` | Gr. 34 8cm Mortar Team (Company of Heroes) | none | set-up before firing |
| `modes` | MG42 Heavy Machine Gun Team (Company of Heroes) | none | set-up before firing |
| `modes` | Pak 38 50mm Anti Tank Gun (Company of Heroes) | none | set-up before firing |
| `modes` | Battle Bus (Command & Conquer: Generals) | no class or body change | a structure class and body plan for a vehicle's static bunker form |
| `modes` | Skitterer (Halo Wars 2) | (none) | an attached mode |
| `modes` | Slave Miner (Command & Conquer: Red Alert 2) | no class or body change | a structure class and body for a deployed building form |
| `nature` | Cyborg Commando (Command & Conquer 4: Tiberian Twilight) | Organic | a cyborg term: a living mind in a mostly mechanical body |
| `nature` | Hijacker (Command & Conquer 4: Tiberian Twilight) | Organic | a cyborg term: a person partly made of machine |
| `nature` | Archon (StarCraft II) | Organic | a being of energy |
| `nature` | Hellion (StarCraft II) | Crewed machine | a mode that adds a nature |
| `resources` | Devourer Tank (Command & Conquer 3: Tiberium Wars) | (none) | a stock of charged shots refilled from the map |
| `resources` | Phoenix Hawk LAM PHX-HK2 (MechWarrior / BattleTech) | Shared heat, Fuel | limited-ammo as a third |
| `resources` | Enlightened (Tempest Rising) | none | a way to record that the unit is itself its side's second resource |
| `sensors/traits` | Mobile Gap Generator (Command & Conquer: Red Alert) | none | an always-on area shroud for the enemy, if shroud-area gets a sensor-trait twin |
| `sensors/traits` | Colossus (StarCraft II) | none | sees up onto higher ground |
| `sensors/traits` | Monkeylord (Supreme Commander) | Radar | sonar (finds only things in water) |
| `sensors/traits` | Plan B (Supreme Commander) | Radar | sonar |
| `sensors/traits` | Atlantis (Supreme Commander) | Radar | sonar |
| `strengths` | Chem Warrior (Command & Conquer (Tiberian Dawn)) | immune:toxic | immunity to a harmful ground resource |
| `strengths` | Mobius (Command & Conquer: Renegade) | armour-model:charge-shield | a link for a large health pool |
| `strengths` | Thor (StarCraft II) | size:huge | an immune link that can name a weapon trait such as slow |
| `strengths` | Ultralisk (StarCraft II) | pattern:shrug-off-control | an immune link that can name a weapon trait such as slow or stun |
| `strengths` | Queen Altea (Universe at War: Earth Assault) | immune:mind-control, immune:toxic, immune:crush | an immune link that can name a weapon trait such as slow |
| `nature` | Prophet of Regret (Halo Wars) | Crewed machine | Organic *(another term won)* |
