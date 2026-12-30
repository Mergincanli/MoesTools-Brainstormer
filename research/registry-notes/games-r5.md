> **Working notes from step 1** (filling the games registry). They explain choices and give tips for this batch's research agents. They were written before the fact-check, so where they and `data/games.json` differ, the registry wins; the fact-check fixes are listed in the step-1 pull request.

# Games registry, batch r5: notes

Entries written to `games_r5.json`: `supcom` (Supreme Commander with Forged Alliance), `pa` (Planetary Annihilation with TITANS), `sc2` (StarCraft II: Wings of Liberty with Heart of the Swarm and Legacy of the Void), `hw2` (Halo Wars 2 with Awakening the Nightmare), `dow1` (Dawn of War with Winter Assault, Dark Crusade and Soulstorm) and `dow2` (Dawn of War II with Chaos Rising and Retribution). `check_games.py` prints OK. A six-word copy-check of every string against all the pages I downloaded finds only page and game titles.

**Moved on 11 November 2026.** The notes on `pa`, `sc2` and `hw2` are now in [games-r4.md](games-r4.md), the notes of the new batch R4 (plan change of 24 October 2026). This file keeps Supreme Commander and both Dawn of War games.

**Batch R5, 26 December 2026.** Mustafa picked Supreme Commander, Dawn of War and Universe at War for research. This file is now that batch's note. The sections with the official role lines, the game-wide mechanics and the research notes of `supcom`, `dow1` and `uaw` were written before any of their units was coded; a second agent checked every claim, and an editor applied its corrections. Where they and the older notes of step 1 differ, the new sections win. Dawn of War II stays shelved.

Every cited page was checked:
- Fandom wikis (Supreme Commander, StarCraft and Dawn of War): through the MediaWiki API. Each page exists under exactly the cited title, with no redirect. Plain downloads return 403, as expected.
- Halopedia and PA Lobby pages: they return 200 directly.
- The two Liquipedia pages: fetched through the API before the block described below.

## For the orchestrator (affects other batches)

- **Faction tags on tier gates.**
  - The entries here leave gates untagged. Their gates are either shared by every faction (SupCom factories) or generic levels (`Tier 1` to `Tier 3` in both Dawn of War games). This follows the r2 and r3 finding that a tagged gate rejects subfaction and `shared` units.
- **Franchise names.**
  - Both Dawn of War games use "Warhammer 40,000", the umbrella brand, in the same way that "Command & Conquer" covers Red Alert.
  - Supreme Commander and Planetary Annihilation are separate franchises, although both descend from Total Annihilation. If design lineage should count, note that they are related.

## Tiers that were hard to map, and how I decided

- **Supreme Commander.**
  - The game has four levels: tech 1 to 3 factory upgrades, plus experimentals, which the wiki calls an unofficial tech 4.
  - Experimentals are built by tech 3 engineers, support commanders or an upgraded commander. They map to t3 under the gate `Experimental`, and support commanders map to t3 under `Quantum Gateway`.
- **Dawn of War.** Nine races step up in different ways, so the gates are generic: `Tier 1`, `Tier 2` and `Tier 3`.
  - Relic units (Land Raider, Baneblade, Avatar, Squiggoth and so on) count as Tier 3.
  - The step of each race: see the table under Research notes, Dawn of War.
  - Orks also have Waaagh! banner population thresholds (Wartrukk 50, Killa Kan 60, Squiggoth 70). Note them on the unit; they are not a tier.
  - Eldar aspect stones unlock single units and are not a tier.
- **Dawn of War II.** Tiers are explicit. Each HQ has Level 2 and Level 3 upgrades, and every Retribution unit page states its tier. Heroes are picked at the start, so they are t1.

## Prices

Method for all six: price as stated in each basis, anchor on the main battle tank, thresholds at about 0.5, 0.9, 1.4 and 2 times the anchor. The checks below use the wiki values I saw; values marked "about" are from memory and may differ by patch.

- **Supreme Commander: mass + energy ÷ 150, anchor about 205 (Pillar and Rhino); thresholds 100, 180, 290 and 410.**
  - The divisor is the Forged Alliance tech 2 mass fabricator's exchange rate. Energy then adds only a few per cent, so this is close to mass alone.
  - Very low: Mech Marine 36, Striker 58, Cyclone interceptor 65 (50 mass but 2,250 energy).
  - Medium: Pillar and Rhino 205.
  - High: Obsidian and Seraphim Ilshavoh 372.
  - Very high: Titan 516, the Wasp air-superiority fighter 533, Percival 1,373, Monkeylord about 20,700, Fatboy about 26,650.
  - Air units pay mostly in energy (the interceptor 2,250 energy for 50 mass), so the formula makes them look cheap. Mention energy-heavy units in their notes.
- **Dawn of War II: requisition + power at par, anchor about 570 (Predator and Chaos Predator 575, Leman Russ 625, Looted Tank 500); thresholds 290, 510, 800 and 1,140.**
  - Very low: Scouts 210, Guardsmen 230, Shoota Boyz 270.
  - Low: Tactical Marines 450, Looted Tank 500.
  - Medium: Predator 575, Leman Russ 625, Carnifex 760.
  - The global "red" resource pays for global abilities, not units. Globals that call in units, such as deep-striking Terminators, are not unit prices.
  - The DoW2 economy page gives income figures, but their units (per minute or per tick) are unclear, so I did not use them to weight power.

## Speed

- **SupCom:** ratio = speed / 4.
  - Very slow: Percival 2 (0.5), Monkeylord 2.5 (0.63), Fatboy 1.75 (0.44).
  - Slow: Striker and Pillar 3.3 (0.83).
  - Medium: Titan 4 (1.0).
  - Very fast: interceptors 15 (3.75).
- **DoW1:** ratio = speed / 16.
  - Very slow: Necron Warriors 10 (0.63).
  - Slow: Terminators 12 (0.75).
  - Medium: Predator 24 (1.5), at the medium/fast boundary.
  - Fast: Falcon and Land Speeder 36 (2.25).
  - Very fast: Dark Eldar Raider 42 (2.6).
- **DoW2:** ratio = speed / 5.
  - Slow: Carnifex 4.5 (0.9).
  - Medium: Leman Russ 6 (1.2), Predator and Scouts 6.5 (1.3).

## Damage and armour maps

- **DoW2 damage.** The keys are the multiplayer (pvp) damage-type names from the wiki's Damage types page. The map binds: when a weapon's sources give it one damage type the map lists, step 4 under armament[].damage uses the mapped type. Checked for the research run against the wiki's Damage types, Weapon families and weapon pages (October 2026).
  - Rockets, missiles, melta and anti-vehicle shots map to armour-piercing (RA3 also maps rockets to armour-piercing). The type explosive_pvp belongs to the missile and rocket families, which aim at vehicles, and also to the tank-cannon family (autocannon_tank_pvp).
  - Autocannon, suppression, piercing and sniper fire map to kinetic.
  - Left out, because they are unclear or special: barbed_strangler, venom_cannon_pvp, spore, rending, judge_shot_av and boss_cover. Use step 5 under armament[].damage for those weapons.
  - **Where the type comes from.** A weapon page (the RtWeaponData box) names the weapon's family, not its damage type. The Damage types page says the family sets the type, and the Weapon families table gives the type of each family. Step 4 needs both pages among the sources (cited, or named in an uncertain entry). The unit's own Weapons tab, read rendered, shows each weapon's damage type next to its family and can stand in for both. The two names often differ: bolter_pvp deals piercing_pvp, heavy_bolter_pvp deals suppression_pvp, lascannon_pvp and brightlance_pvp deal armor_piercing_pvp, missile_pvp and pvp/rocket deal explosive_pvp, sword_pvp deals melee_pvp. Some weapon pages drop the table's `pvp/` prefix (melta, sniper, plasma_cannon, grenade_launcher, melee_heavy); read them as that table entry. A page that says only `rocket` fits either pvp/rocket or rocket_pvp; both map to armour-piercing, so step 4 gives the same answer.
  - **The game's family does not follow the look of the weapon.** Lasguns, hellguns (hot-shot lasguns), laspistols, multi-lasers and scatter lasers are all in the bolter family; lascannons, brightlances and Tyranid venom cannons share the brightlance family; one sonic blaster page gives the flamer family. Step 4 still follows the type, apart from the exceptions below.
  - **Step 3 exceptions** (record these kinds of weapon as the type named, whatever their category):
    - A weapon coded in our laser or plasma family is energy. This covers lascannons, brightlances and the heat weapons (meltaguns, multi-meltas, fusion guns, inferno pistols), whose types (armor_piercing_pvp, melta) those families do not allow. It replaces the earlier wording, "laser or heat weapons", which also caught the lasguns.
    - A sonic weapon (our sonic family) is sonic.
    - Not an exception: lasguns, hellguns, laspistols, multi-lasers and scatter lasers. The game treats them as small-arms fire, so code their family by how they fire (small arms or machine gun) and let step 4 give kinetic, as the PlanetSide 2 note does for VS guns.
  - **Check:** the Damage types page's row for rocket_pvp hurts heavy infantry far more than vehicles, unlike explosive_pvp, so mapping it to armour-piercing may be wrong. No weapon page I read names rocket_pvp, so no unit depends on it yet.
- **DoW2 armour.** The armour type is the `armor` field of the wiki's unit boxes, taken from the game data. A unit's tooltip gives the same type in words: Relic's patch notes of 19 July 2011 change that wording for two units.
  - Step 1 (the armour_map): infantry and infantry_fire_resist map to unarmoured, heavy_infantry to light, super_heavy_infantry to medium. A few units carry an infantry type that does not match their body (a walker, or a monster); step 1 still decides for them, and then checks A and B apply.
  - Not mapped, so set per unit: commander (heroes), vehicle (walkers, transports, tanks, artillery and monstrous creatures alike) and the building types.
  - Step 2: nothing for dow2. The game's armour words are the types above. The infantry types are settled by step 1, and vehicle and commander hold no light, medium or heavy. "Light" and "heavy" in role fields and descriptions (light infantry, heavy battle tank) name a job or a size, not an armour type, so they are not step 2 words.
  - Step 3: the four tanks averaged in the cost anchor (Predator, Chaos Predator, Leman Russ, Looted Tank) are heavy. Other vehicles go by kind (step 4) or by comparison (step 5). Only check A makes a unit super-heavy.
  - Heroes (commander): the Damage types table shows the type losing less than infantry to small arms and ordinary melee. So a hero who is a soldier is light by the soldier rule, or medium in a suit bigger than a soldier. A hero who is a monster goes on to steps 4 and 5.
  - This note names no body armour for the soldier rule. A soldier the game gives a plain infantry type stays unarmoured, whatever its health or its armour in the fiction. Cover, the fall-back bonus, veterancy and the melee resistance aura never lift the class (see Game-wide mechanics); mention them in armour.notes.
- **DoW1 armour.** These are the infobox names.
  - Infantry Low, Medium and High map to unarmoured.
  - Infantry Heavy Medium (power armour) maps to light.
  - Infantry Heavy High (Terminators, Obliterators) maps to medium.
  - Vehicle Low and Vehicle Air map to light.
  - Vehicle High (Land Raider, Killa Kan, Baneblade, Restored Monolith) maps to heavy. Lift the Baneblade and Restored Monolith to super-heavy by size.
  - DoW1 has no named damage types: each weapon lists damage per armour type, so there is no damage_map.
- **No map for SupCom.** The Heavy Electron Bolter is family `plasma` on every unit that carries it: it joins another plasma gun's entry when both sit on one seat and fire on one order, and otherwise has its own.

## Flavour affinity (a proposal, not a sourced fact)

- **Given:**
  - DoW1 and DoW2 orks: soviet (salvage and looted tanks, cheap numbers, crude walkers).
  - DoW1 and DoW2 imperial-guard: soviet (masses of infantry, heavy tanks, artillery, super-heavy Baneblade).
  - DoW1 tau: allied (markerlight lock-on, stealth suits, drones and shields, hover tanks, battlesuits).
- **Left out because they are mixed:**
  - SupCom: UEF leans soviet (durable, slow, artillery), Aeon allied (hover, shields, long range) and Cybran empire (agile, stealth, a transforming destroyer, self-repair). None is clear.
  - Eldar: Empire's blades, psionics and discipline, but also Allied prism weapons, hover tanks and teleporting.
  - Dark Eldar: Empire's speed and blades, but also soul-draining.
  - Space Marines, Chaos, Necrons, Sisters of Battle and Tyranids.

## Game-wide mechanics

Mechanics that belong to the game, not the unit (see Shared mechanics and universal keys in the Conventions). Leave them off every unit's weapons and abilities. A unit that does one of them better or worse than the rest says so in its strengths or weaknesses.

### Dawn of War II (`dow2`)

Written before any dow2 unit is coded, from the Dawn of War Wiki's Dawn of War II combat and Dawn of War II economy pages, its Retribution ability, global, hero and building pages, and the multiplayer parts of the Retribution manual. Everything here is multiplayer (pvp); the campaign and The Last Stand work differently.

- **Basic orders** (move, attack, attack-move, facing, ranged or melee stance, forced melee): every unit. No pattern. The stance only picks which of the unit's weapons it attacks with; it is not a weapon swap, so it links no switch-weapon-mode.
- **Set-up weapons**: heavy weapons set themselves up when their squad stands still and then fire only within a fixed arc. That is how the weapon works, not a deploy ability or a mode. Describe the set-up time and the arc in the weapon's summary.
- **Fall back** (retreat-to-base): heroes and most infantry. The squad runs home to its HQ, or to a retreat point that some units and structures provide; it cannot be steered on the way, sheds suppression, speeds up after a moment and takes far less ranged but more melee damage. Vehicles and the heaviest infantry cannot fall back (the wiki gives Terminators as the example); such a unit says so in its weaknesses. Record on the unit only what goes beyond the order: a unit or structure others can fall back to (pattern wanted: a retreat point; until then leave patterns empty and add a fit_note), or an ability that stops a retreat or forces an enemy into one.
- **Reinforce** (reinforce-squad, recorded on what lets others reinforce, not on the squads): a squad that has lost members buys them back near a reinforcement point, either its HQ or a unit or structure whose description says nearby squads can reinforce (transports, a few monsters, relay beacons and bunkers, some globals). Retribution adds automatic reinforcing near such a point, switched on with a right-click on the reinforce button. Units of one model (vehicles, monsters, most heroes) have nothing to reinforce. A unit that lets other squads reinforce near it keeps one passive linking reinforce-squad. A squad that refills itself away from such points on a key records that ability. Squad leaders and extra members bought as upgrades are upgrades, not reinforcement.
- **Veterancy** (earn-veterancy): most units gain experience from kills and from reviving allied heroes, and squads close by get a share. Each level adds health, energy, regeneration, melee skill and damage. Ordinary units have four levels, heroes ten, and heroes level faster. The pages I read name no unit without it. An ability that only grows stronger with level stays innate (see the ability-sources tie-break); say how it grows in its summary. Army Level is a cosmetic account rank, not veterancy: ignore it.
- **Fallen heroes** (the revive would be repair-allies, revive variant): a hero at zero health is knocked out on the field instead of dying. Teammates can revive it there (the manual; the wiki lists the Resurrect ability on the heroes, and reviving earns experience), its owner can bring it back at base for requisition at a price that falls while it waits, and one Space Marine global revives all of them at once. Leave every revive off the units. Being knocked out is the hero's own: code the armour model downed-revive on a hero only where its sources show that the model fits (the pages I read say nothing of crawling or of enemies finishing a downed hero), and say so in armour.notes.
- **Garrison** (carry-passengers, recorded on the building, bunker or transport, not on the riders; a vehicle whose riders fire out of it links passenger-sets-weapon instead, as Paired entries says): infantry squads can go into garrisonable buildings and fire from the windows, with more protection than heavy cover. The pages describe only infantry doing it, and some massive heroes cannot; they crush cover instead (the wiki's Hive Tyrant strategy page names three). Entering and leaving are universal keys. A transport keeps one passive for its passenger seats (see Paired entries).
- **Cover** (no pattern): units in light or heavy cover, or inside a building, are hit less often and lose less to ranged fire. Cover helps only against fire from its side, flame does more against it, and some weapons ignore it. It comes from where the unit stands, so it is not an armour model; mention it in armour.notes where it matters. A unit that crushes cover or cannot use it says so in strengths or weaknesses. A unit that places cover on a key records that ability.
- **Suppression and knockback** (no pattern; the weapon traits suppress and knockback): suppressing fire drains a squad's courage until it slows right down and can hardly fight; falling back clears it. Knockback throws infantry to the ground for a moment. The game separates weapon knockback, which retreating squads and the heaviest infantry shrug off, from ability knockback, which hits them too. Vehicles and a few heavy heroes and squads cannot be suppressed. Immunity to suppression or to weapon knockback goes in strengths. An ability that breaks suppression or grants immunity is the unit's own.
- **Capturing points** (a game-mode rule, no pattern): infantry claim requisition points, power nodes and victory points (the economy page and the manual name no other claimers). A unit that captures faster, or a vehicle whose description says it can take points away, says so in strengths. Activating a power node and adding generators to it are bought at the node, not done by a unit (the manual; the wiki's generator pages name no builder).
- **Global abilities** (side-wide powers; source commander-power where one is recorded): each race earns a global resource ("red") by fighting, capturing, killing and losing units, and spends it from the global ability bar, not through any unit. Which globals a player has depends on the hero picked. Leave off every global that buffs all units of a class, buffs or hides one targeted squad of any type, strikes an area or builds a structure. A global that brings a named unit type onto a spot the player picks (deep strike, drop pod, Valkyrie drop, a squad spawned at a target point) is recorded on that unit as an ability with source commander-power, linking drop-in-from-above. One that only spawns the unit at the HQ or base adds no ability; say in notes how the unit is fielded. The global's cost is not the unit's price (see Prices).
- **HQ upgrades** (each HQ's Level 2 and Level 3): side-wide. They open the next tier and can make units already in the field stronger (the manual). Left off: bands use the stock unit, and what an HQ level adds to a unit goes in its notes. Squad and vehicle upgrades and hero wargear (a weapon, an armour and an accessory) are bought on the unit during the match, so they are the unit's own: ability source upgrade, and a weapon one of them adds links upgrade-in-field (see Paired entries).
- **Energy** (no pattern): a unit's abilities that cost energy draw on its own pool, which refills by itself; that pool is the resource energy where the field's rule fits. The race's global resource is the player's stock, not the unit's, and that includes the Ork Waaagh! that pays for many Ork unit abilities: say in the ability's summary that it draws on that stock.
- **Detection** (no pattern): every unit notices infiltrated enemies only when they come very close (the keen radius, 5 for most units). Detectors, marked by an eye on their decorator and described as detecting infiltrated units, see them much further off. A stock detector gets the sensor trait detector; one that gains it from an upgrade or a squad leader puts it in sensors.notes. Infiltrating is a unit's own ability (cloak), not game-wide.
- **Melee** (no pattern): infantry tied up in melee fight back in melee and cannot shoot, and special melee attacks come from comparing melee skill. Both belong in the melee weapon's summary, not in abilities. The melee resistance aura that every hero and most melee units carry takes a fixed share off melee damage. That is a cut by kind of damage, so it is neither an ability nor an armour model: mention it in armour.notes, and in strengths where it decides fights.
- **Health regeneration** (armour model self-repair): the infantry Leveling tabs checked in pilot round 2 (Tactical Marines, Guardsmen, Scouts, Shoota Boyz) list the same slow health regeneration rate, and veterancy raises it. It is part of the unit's own health, so code self-repair on each unit whose own Leveling tab lists a rate, as the armour-models rule asks for a model every unit of its kind shares, and say in armour.notes that it is slow and shared. A unit whose tab lists no rate, or that has no Leveling tab, gets no self-repair from this. Read the Leveling tab of every unit; no fit_note is needed.
- **Repair** (repair-allies): not game-wide. The wiki gives the Repair ability to various builder squads and heroes; record it on each unit that has it. Every HQ's healing aura is a base feature: leave it off.
- **Weapon pickups**: the pages I read describe none in multiplayer. Wargear that enemies drop for the player to pick up is a campaign feature (the manual), so nothing is recorded.

### Supreme Commander (`supcom`)

Written in the batch R5 preparation (26 December 2026), before any `supcom` unit is coded, and checked by a second researcher. Everything here is Forged Alliance skirmish and multiplayer. "Data" means the unit's Unitvalues template. "The table" is the wiki's [table of roles and abilities](https://supcom.fandom.com/wiki/Unit_roles_in_various_combat_theaters_%26_abilities), its own summary: check it against the unit's page and data.

- **Leave off every unit** (no ability, no pattern):
  - Basic orders: move, attack, attack ground, patrol, stop, assist, guard, fire stances, pause and queued orders ([manual](https://manuals.thqnordic.com/SupremeCommander/SupremeCommander_PC_Manual_EN.pdf), PDF page 8). Ctrl+K kills any unit of your own, so it never gives `self-destruct`.
  - Transport orders: load, unload, ferry, and lifting units straight from a factory ([Ferry](https://supcom.fandom.com/wiki/Ferry)).
  - Switches that only turn a shield, radar, field or jammer off to save energy. The exception is personal stealth (below).
  - Adjacency bonuses (between buildings only) and the victory modes Annihilation and Supremacy.
  - Garrisons, crates and side-wide powers: the game has none on any page read.
- **Veterancy** (`earn-veterancy`: leave it off, and give no ability the source veterancy). Kills alone raise a unit through five ranks: more health, faster regeneration and one heal, never more damage ([Veteran status](https://supcom.fandom.com/wiki/Veteran_status)). A unit whose `Veteran` field is blank shows no ranks.
- **Builders are not game-wide:** record their orders on each builder, as batch R4 did for Planetary Annihilation. Engineers, both commanders and the Sparky have all of them. Kinds as on that game's commander: menus are active; repair, reclaim and capture are channel.
  - Build menu: `build-structure` (factories, economy, shields, sensors), `deploy-turret` (defences), `build-cover` (walls).
  - Assisting a builder or a factory is part of `build-structure`: no entry of its own ([Assist](https://supcom.fandom.com/wiki/Assist)).
  - Repair: `repair-allies`. The Mantis and the Harbinger have it too, and their assisting is part of it. The Mantis can mend itself this way: say so there, not as the self-repair model ([Mantis](https://supcom.fandom.com/wiki/Cybran_T1_Assault_Bot)).
  - Reclaim: `gather-resources`. The Harbinger and the Megalith have it too. It also works on living units, enemies included, but never on an ACU: it eats their health and pays nothing. Say so in the summary ([Reclaim](https://supcom.fandom.com/wiki/Reclaim)).
  - Capture: one channel ability linking `mind-control` and `capture-structure`, with a fit_note for what they miss. It takes time and energy, and commanders are immune ([Capture](https://supcom.fandom.com/wiki/Capture)).
  - Sacrifice (Aeon engineers; Aeon support commanders once upgraded): an active ability linking `sacrifice-for-allies` and `boost-production` ([Sacrifice](https://supcom.fandom.com/wiki/Sacrifice)).
- **Units that build units:** one active ability linking `produce-unit-in-field` on the Fatboy, Megalith, CZAR, Atlantis, Tempest and the three tier 3 carriers. The Fatboy must stand still on land, and its ground guns are silent meanwhile (table, row Build; unit pages).
- **Carriers and landing pads.** The tier 3 carriers, CZAR, Atlantis, the Siren cruiser and the Fatboy repair and refuel aircraft that dock: one passive linking `repair-allies` and `resupply-allies`. All but the Siren and the Fatboy also store aircraft: passenger-cargo seats and one passive linking `carry-passengers`. Transports and the Mercy cannot dock (table; [Fuel](https://supcom.fandom.com/wiki/Fuel)).
- **Commanders** (the ACU and the support commander, one entry per faction).
  - They are the only units with a pilot: crewed-machine. Every other unit is an uncrewed-machine, the assault bots included (manual, PDF page 6; [Command unit](https://supcom.fandom.com/wiki/Command_unit)).
  - ACU only: a triggered, innate ability linking `lose-match-on-death`, for the Assassination mode.
  - ACU: Overcharge, one active ability linking `fire-power-shot`. It costs team energy, hits an area on land or water, and does little to commanders and buildings. The Seraphim support commander can buy it ([Overcharge Cannon](https://supcom.fandom.com/wiki/Overcharge_Cannon)).
  - Both make some mass and energy: a passive, innate, linking `earn-while-active`.
  - Bought parts have source upgrade and link `upgrade-in-field`, never commander-power. Each of the three places (back, left arm, right arm) holds one part at a time: give its choices one exclusive_group.
- **Team economy** (no resource on the unit). Mass and energy are the side's stock. Shields, fields, jammers, some weapons and built missiles draw on it: say so in the summary, armour.notes or sensors.notes. When energy runs out they cut out ([Energy stall](https://supcom.fandom.com/wiki/Energy_stall)).
  - Never link `drain-team-funds`: it is merged into `overclock-self`. The Cybran commanders' cloak, whose bill decides when it is used, links `cloak` (its paid-cloak variant). All upkeep stays in the text.
- **What a unit leaves behind** (on_death, basis in-game).
  - Wreck: destroyed units leave wreckage that builders turn into mass ([Reclaim](https://supcom.fandom.com/wiki/Reclaim)). So never add the respawn or bail-out default.
  - Commanders: death-blast alone. No page read says whether one leaves a wreck: add an uncertain entry.
  - Death-blast beside wreck: Monkeylord, Megalith, Fatboy, Galactic Colossus, and the CZAR, Ahwassa and Soul Ripper, whose crash is wide and heavy. The data files the [Air Crash](https://supcom.fandom.com/wiki/Air_Crash) of every aircraft under Death too: all others hurt only what they land on and do not count. The Tempest and the Atlantis have no blast.
  - Ythotha: bail-out and death-blast. Its death frees the Othuy, an energy being that cannot be hurt, fires for about half a minute and harms both sides. The Othuy is a triggered ability linking `unleash-on-death`. The list holds two outcomes, so name the wreck and the Othuy in on_death.notes ([Othuy](https://supcom.fandom.com/wiki/Seraphim_Unidentified_Residual_Energy_Signature)).
  - Loyalist: wreck, plus a triggered ability linking `unleash-on-death` and `disable-machine`. The pulse it gives off as it dies stuns and does next to no damage.
  - Fire Beetle and Mercy: blowing up is their attack, so `self-destruct`, not an outcome. A Beetle that is shot does not explode.
- **Transports.** Units hang from clamps: a tier 1 unit takes one, tier 2 two, tier 3 or a commander four. The Hoplite and the Fire Beetle take one ([Transport](https://supcom.fandom.com/wiki/Transport)).
  - crew.passengers.seats is the number of clamps; crew.notes says what fits.
  - Only the light assault bots (Mech Marine, Hunter, Flare) can fire while carried, not the Mantis ([Ghetto Gunship](https://supcom.fandom.com/wiki/Ghetto_Gunship)). Any transport can lift them, so its seats are passenger-firing, with one passive linking `passenger-sets-weapon` alone. Their guns give no weapon entries. Riders hang in the open and can be killed while the transport flies on, so its armour model is `crew-casualties` (a Continental's shield covers them while it holds).
  - The Stinger has one clamp: same passive, no transport role.
  - Riders die with the transport: on_death.notes. Tier 1 transports have no guns; tier 2 ones and the Continental do.
  - Sources disagree on whether a tier 1 transport can lift an ACU: say so in an uncertain entry.
- **Shields.**
  - Personal: armour model regen-shield (Titan, Obsidian, Harbinger Mark IV). A commander has to buy its shield, so it is no model there: say it in armour.notes.
  - Dome: one passive linking `raise-shield` (Parashield, Asylum, Athanah, Bulwark, Fatboy, Continental; the UEF commanders' bubble when bought). Its side fires out through it, enemies can walk in, and it comes back some time after it is drained. No mobile Cybran unit has a shield ([Shield](https://supcom.fandom.com/wiki/Shield)).
- **Armour class** (no armour map; the data has no armour type).
  - Step 2 never applies. Light, Medium and Heavy in type names, and lightly or heavily armoured in one-liners, belong to the job, as in Planetary Annihilation.
  - Step 3: the Pillar and the Rhino are heavy. Step 4: the other tanks go by kind, so a Medium or Heavy Tank is heavy and a Light Tank (Aurora) is medium.
  - The light assault bots stand where other games have basic infantry: light, by check B. Step 5 compares health and shield with the Pillar and with them.
  - Super-heavy: experimentals of body size huge (check A). The ACU stands at t1, so it is heavy with a fit_note, as Planetary Annihilation's commander.
- **Radar and omni** (sensor traits; [Intel](https://supcom.fandom.com/wiki/Intel)). A `RadarRadius` or `SonarRadius` gives radar. An `OmniRadius` gives detector, since omni beats stealth, cloak and jamming: both commanders, the spy planes and the Galactic Colossus. Water vision goes in sensors.notes.
- **Stealth** hides a unit from radar and sonar, not from the eye ([Stealth unit](https://supcom.fandom.com/wiki/Stealth_unit)). Our stealth trait also hides it from sight, so never give that trait.
  - Personal, with a switch and an energy cost (Monkeylord, Barracuda, Gemini, Revenant; the Cybran commanders when bought): one toggle linking `jam-sensors`, and a line in sensors.notes.
  - The Spook's is free and permanent, with nothing to switch: a line in sensors.notes and a fit_note at sensors/traits, as for RA2's NightHawk.
  - Fields over allies (Deceiver, Mermaid, the Flood XR sonar platform): sensor trait jammer, as for Planetary Annihilation's Nyx. The Deceiver's does not hide aircraft, but works while it is carried.
- **Cloak** (`cloak`: unseen by the eye, still on radar; omni reveals it; [Cloaking](https://supcom.fandom.com/wiki/Cloaking)).
  - Selen: a passive. It is hidden from eye and radar only while it stands still, at no cost.
  - Mole: a toggle, paid in energy. Its page, one-liner and data say cloak; the table and the manual (PDF page 19) say hidden from radar. Follow the data and add an uncertain entry.
  - Cybran commanders: a toggle, when bought.
- **Radar jamming** (`jam-sensors`, not the jammer trait): false blips on enemy radar; it hides nothing. One passive on the Thunderhead frigate, the Sparky and the Wailer, and on the UEF support commander when bought ([Radar Jamming](https://supcom.fandom.com/wiki/Radar_Jamming)).
- **Missiles.**
  - Tactical missiles are stopped by shields and by tactical missile defence, strategic ones only by the tier 3 defence building ([missile defence](https://supcom.fandom.com/wiki/Tactical_missile_defense_unit)).
  - Tactical missiles fired at the ground: family `rockets`, delivery projectile, unless the unit's own page says that its missile homes. The expansion took homing from the mobile launchers ([UEF launcher](https://supcom.fandom.com/wiki/UEF_T2_Mobile_Missile_Launcher)), though the [general page](https://supcom.fandom.com/wiki/Mobile_Missile_Launcher) still has it: add an uncertain entry. Missiles against aircraft home and stay `guided-missiles`.
  - A weapon of category Defense in the data shoots down missiles or torpedoes by itself: armour model interceptor, no weapon entry. Add a passive linking `intercept-for-allies` where it also covers others.
  - The Loyalist's missile deflector is on its page only, not in its data: code it the same way.
  - A missile built first and launched on its own order is an ability linking `bombard-area`: the missile submarines, the Hauthuum battleship and the commanders' launcher parts. Building it costs the side's stock.
- **Air.** Gunships and transports fly low; other aircraft count as high air. The guns of the Jester and the four tier 2 gunships reach only gunships and transports in the air: low-air without high-air. An anti-air weapon lists both (table).
  - Fuel: resource fuel on every aircraft with a `FuelUseTime`. An empty one crawls but still shoots, refills slowly on the ground and at once on a pad or carrier. Transports refill quickly on the ground. The Mercy has about a minute, cannot refuel and blows up when it runs dry, so it also gets a passive linking `live-on-a-clock` ([Mercy](https://supcom.fandom.com/wiki/Aeon_T2_Guided_Missile)).
- **Ships and water.** The data's `MotionType` decides.
  - Water: naval-surface. SurfacingSub: it can dive.
  - Submarines have the base form naval-submerged. The Uashavoh, Tempest and Atlantis have naval-surface, since their type names are those of surface ships. Each gets a toggle linking `burrow` and a mode with via `burrow` for the other form. Say in the mode which weapons and functions stop. No page says in which form a new one leaves the yard: add an uncertain entry ([Dive](https://supcom.fandom.com/wiki/Dive)).
  - The Sylph never surfaces, by the [T1 submarine page](https://supcom.fandom.com/wiki/T1_attack_submarine): naval-submerged, no toggle and no mode. The Dive page counts all submarines: add an uncertain entry.
  - Below the surface a unit is off radar and out of sight, though sonar finds it. Only torpedoes and depth charges can target it, and only torpedoes and tactical missiles fire from there ([Submerged](https://supcom.fandom.com/wiki/Submerged)). A gun that lists naval reaches surface ships only: say so in its summary.
  - Hover: mobility hover. Torpedoes cannot hit it.
  - Amphibious (walks on the sea bed) and AmphibiousFloating (the UEF and Cybran engineers, the Sparky): the trait amphibious. A walker on the sea bed is submerged but has no dive order, so no `burrow`. Torpedoes list naval; say that they also hit units on the sea bed.
  - The Salem is a destroyer that also walks ashore, slowly, on a plain move order: naval-surface with the trait amphibious and no mode.
- **Crushing** (trait crush): Galactic Colossus, Monkeylord, Megalith and Ythotha. They flatten walls and land units, but not commanders or experimentals. The [Massive](https://supcom.fandom.com/wiki/Massive) page leaves out only the Fatboy, so the Scathis is open. No ordinary vehicle crushes.
- **Regeneration** (armour model self-repair): only where the data's `RegenRate` is above zero (commanders and most experimentals).

### Universe at War (`uaw`)

Written in the batch R5 preparation (26 December 2026), before any `uaw` unit is coded, for a tactical battle (skirmish or multiplayer) at Patch 3, and checked against the pages by a second researcher. Pages named here are on the Universe at War Wiki (https://universeatwar.fandom.com/wiki/<Title>, with underscores for spaces).

**All sides**

- **Basic orders** (no pattern): move, move fast or focus fire with a double click, attack, guard, patrol (Quotes page, opening lines; [Patch 3](https://universeatwar.fandom.com/wiki/Patch_3)). Leave off every unit.
- **No veterancy, no garrisons:** no page read names ranks or experience, so no `earn-veterancy` and no ability with source veterancy. Garrisons were planned and cut (Civilian_Structures, Trivia).
- **Capturing neutral buildings** (no pattern; `capture-structure` needs an enemy building): Grunt, Ohm Robot and Disciple do it (their pages). Leave it off. The Hacker's takeover of an enemy turret is its own.
- **Population** (no pattern): leave it off. Three caps make a unit `limited`: walkers (three for a player, all kinds together, [Science Walker](https://universeatwar.fandom.com/wiki/Science_Walker), Production), Detection Drone (five) and Reaper Drone (seven). The caps on production buildings limit no unit.
- **Heroes:** `unique`, with an uncertain entry at availability, because no page states a limit of one. Vehicles cannot run them over (crush defence 99 in the hero stat boxes; the Peacebringer page says so too). Whether a dead hero comes back is a match setting (Skirmish page): no `downed-revive`, nothing on the unit.
- **Research** ([Tactical Dynamic](https://universeatwar.fandom.com/wiki/Tactical_Dynamic)): three trees of four suites for each side, six suites at most. Code the stock unit.
  - An effect for a whole side or class stays off: cheaper units, flow speed, Cleansing Energy, and the radioactive cloud that Volatile Reactors adds to a death (say that one in on_death.notes).
  - A button or a weapon for named units is recorded with source upgrade or slot acquired, linking `upgrade-in-field`.
  - Irradiated Shots adds burning radiation to the plasma guns of named units: one acquired entry on each. Quantum Ordnance only adds damage: never record it.
- **Crushing** (trait `crush`, by unit): a unit runs over whatever has less crush defence than it has crush power.
  - Yes: the three walkers, Orlok (light vehicles too), Mirabel and Viktor, Brute, Reaper Drone, Detection Drone, Field Inverter, Amplifier, Conqueror, Peacebringer, Humvee and M1A2 Battle Tank.
  - No: Phase Tank, Defiler, Glyph Carver, Antimatter Tank, Variant, Sentry, Figment and Sky Lord. Their power does not beat even the weakest soldier.
  - Grunts and Blade Troopers are too heavy for all but the walkers, Orlok and the Peacebringer.
- **Detection and cloaking:** by unit. No side detects for free.
- **Repair and healing** (`repair-allies`): by unit. Architect, Constructor, Saucer, Defiler (infantry only) and Queen Altea have it, each in its own way. The Glyph Carver cannot repair.
- **Cleansing auras** (Seer, Queen Altea): the cleansing links `strip-effects`; `repair-allies` only where the aura also heals (Queen Altea).
- **Harvesting** (`gather-resources`): Reaper Drone and Collector. The Masari earn from Matter Engine buildings, which is no unit's job.
- **Scrap** (on_death; [Collector](https://universeatwar.fandom.com/wiki/Collector), Info; [Hierarchy](https://universeatwar.fandom.com/wiki/Hierarchy), Strengths): Collectors live off the scrap that enemy units leave, and Reaper Drones take nearly anything, so a destroyed machine is worth resources in the same match. Code `wreck`, basis in-game, on every machine outside the infantry class, with an uncertain entry unless a page says it of that unit. Never on infantry or on anything organic.

**Hierarchy**

- **Walkers** ([Habitat](https://universeatwar.fandom.com/wiki/Habitat_Walker), [Assembly](https://universeatwar.fandom.com/wiki/Assembly_Walker), [Science](https://universeatwar.fandom.com/wiki/Science_Walker); Hardpoints sections):
  - Habitat: each crown socket shot off bares a coolant node, and losing two nodes kills it.
  - Assembly: the front panel covers the core and the two arm sockets cover shield generators. Both generators must go before the core can be hurt.
  - Science: the core is open to fire from the start, behind a shield that refills while a horn socket stands.
  - Models: `zonal` on all three (a lost leg socket slows the walker, and a lost socket takes its part with it), plus `ablative-plates` on Habitat and Assembly and `regen-shield` on Science. No `weak-point`: no page gives a spot that takes extra damage. The way to the core is one passive linking `expose-core` on Habitat and Assembly; the Science Walker's core is open from the start, so it gets none.
  - Armour is super-heavy by the armour map, at t1 and t2 too: record the break in atypical.
  - Parts bought for a socket link `upgrade-in-field`. A weapon among them is slot acquired and never decides roles.primary. Making units on the move is `produce-unit-in-field` (Habitat and Assembly).
  - All three crush, climb cliffs and cross water: traits `crush`, `climb`, `amphibious`.
- **Radiation** (Defiler, Science Walker and Monolith as stock; more by research):
  - It hurts over time (`damage-over-time`) and heals Hierarchy infantry. It hurts machines as well, so never call Novus robots immune to it, whatever our toxic damage type says.
  - A living enemy or neutral that it kills may rise as a Mutant Slave, by chance: `convert-on-kill` on a unit whose stock attack irradiates. Cite [Mutant Slaves](https://universeatwar.fandom.com/wiki/Mutant_Slaves) (Production) for every unit but the Defiler. Bodies that were already dead rise only after Mutagen suite 3: notes only.
  - Slaves are never bought. Do not code them as a unit: describe them on the unit that makes them, and say that their own kills nearly always make more.
  - It spares no ally from another side (Defiler page, tips): say so in the summary.
- **Phasing** (`become-invulnerable`; [Quantum Tech Tree](https://universeatwar.fandom.com/wiki/Quantum_Tech_Tree), suite 1): stock on the Phase Tank; on the Lost One and the Monolith by research, so source upgrade with `upgrade-in-field`.
  - For a short time nothing can hurt or block the unit, but it cannot fire or affect anything. If it turns solid inside an object, it dies.
  - A Detection Drone scan, a Hacker's purge and Queen Altea's Peace end it. Her aura takes it off her own side's units.
  - Nufai also phases while he clings to a vehicle and drains it (his page, Consumption): record that on him.
  - Walking through walls is `phase-through-walls`: link it beside `become-invulnerable` where the phased unit can pass through solid things, and say it in the summary.

**Novus**

- **Flow travel** ([Novus](https://universeatwar.fandom.com/wiki/Novus), Play style; [The Flow](https://universeatwar.fandom.com/wiki/The_Flow)): units ride a network of linked nodes across the map, and die on the way if the next node falls. The whole side shares it, so leave it off every unit and say it in mobility.notes.
  - From the start: infantry, the Constructor, the Collector and the Founder. After Signal suite 3: vehicles and aircraft. Never: Mirabel and Viktor, Vertigo, and the clones of the Blade Trooper.
  - The Flow page gives it at first only to Collectors and Constructors. The Novus page and the unit pages say infantry too: follow them.
  - `build-linked-exits` belongs to whoever makes nodes: the Constructor (Flow Conduits) and the Founder (Network Tap).
- **Patches** (Patches_(Novus) page): twelve powers for the whole side, one at a time, or two with a Science Center. Most help Novus and some strike infected enemies. Leave them off.
- **Virus** ([Novus Electronic Virus](https://universeatwar.fandom.com/wiki/Novus_Electronic_Virus)): an infected unit shows through the fog, moves and fires more slowly, takes far more from a Hacker's bomb and can be taken over by Vertigo. An infected building may lose the means to make upgrades.
  - It takes only machines and structures (Corruptor page, Corrupt). Every organic unit is safe from it, and so is the Corruptor. Only the fan FAQ says that heroes are safe too: uncertain entry if you use it.
  - Record it on the unit that spreads it (Corruptor) or lives off it (Vertigo: `mind-control`, infected victims only). Spread by a patch or by the EMP superweapon stays off. No pattern covers the infection as a whole: add a fit_note.
  - Hacker, Constructor and Architect cannot be mind controlled (their pages, General): `immune:mind-control` on each.
  - It is cleared by a Hacker's purge, a Detection Drone scan, the auras of Seer and Queen Altea, the Reboot patch and, after Signal suite 3, flow travel.

**Masari**

- **Light and Dark** ([Tactical Dynamic](https://universeatwar.fandom.com/wiki/Tactical_Dynamic), last section; [Masari](https://universeatwar.fandom.com/wiki/Masari), Play style): one switch puts the whole side in the other form, with a delay. Each unit page gives both forms.
  - **Base form: Light.** The first tip on the [Architect](https://universeatwar.fandom.com/wiki/Architect) page is to go Dark as the match opens, so a match begins in Light.
  - **The switch is no ability.** It is a side-wide power, which `abilities` leaves out. Leave the `transform` trait off too: the unit has no key for it.
  - **The Dark form is a mode** on every Masari unit, because it changes what the unit is: id `dark`, via `transform`. Write only what changes.
  - Armour in Dark: Dark Matter Armor, a layer over health. Add `regen-shield`. It starts empty, fills slowly and, in the stock game, not under fire ([Dark Tech Tree](https://universeatwar.fandom.com/wiki/Dark_Tech_Tree), suites 3 and 4). The Sky Lord's body also changes to Masari Vehicle Elite, which is heavy.
  - Movement in Dark: units on the ground get faster. The two fliers, Inquisitor and Sky Lord, come down, walk and are slower: give the mode its new mobility.
  - Weapons: the Light version is the primary, with `damage-over-time`. The Dark version is an alternate with mode `dark` and the trait `slow`, linking `transform`. It mostly reaches less far. The slow is slight: every page gives the same small figure, which the Disciple page alone calls a chance. The Sentry's page lists neither the burn nor the slow: give it neither trait, with an uncertain entry.
  - Sight and reach drop in Dark for most units, not all (the Peacebringer keeps both). Read each stat box.
  - The two pages named above say that Dark units fire faster. The stat boxes show it only for the Sky Lord (3 seconds between shots against 5): leave it out for the others.
- **Pilots** ([Avenger](https://universeatwar.fandom.com/wiki/Avenger)): a destroyed Masari vehicle or aircraft leaves its pilot on foot, an Avenger with a weak gun who fights on.
  - Code on_death `bail-out` and `wreck` (see Scrap), basis in-game, on every Masari vehicle and aircraft, and name the Avenger in on_death.notes. Not `pilot-eject`: the stock Avenger cannot take a new vehicle.
  - Rebuilding the vehicle around the pilot (Balanced suite 2) and fliers that re-form (Light suite 3) are research. The first belongs to the Architect. The second is a triggered ability on the Sky Lord and the Inquisitor, source upgrade, linking `rise-again` and `upgrade-in-field`; name it in their on_death.notes too.
  - The Avenger is never bought: do not code it as a unit.

### Warhammer 40,000: Dawn of War (`dow1`)

Written in the batch R5 preparation, before any `dow1` unit is coded, for skirmish and multiplayer at Soulstorm 1.2.0, and checked by a second researcher. Sources are the three manuals (Official role lines) and the unit pages of the Dawn of War Wiki, https://dow.fandom.com/wiki/Soulstorm/<Title>. Campaign features (honour guards, campaign wargear, territory bonuses) stay out.

- **Basic orders** (no pattern): move, attack, attack-move, attack ground, stop, queued orders (Shift), scuttle, load and unload, the stances for chasing and holding fire, and the ranged or assault stance (Soulstorm manual, hot key list). The ranged or assault stance only picks which stock weapon is used, so it is no switch-weapon-mode. Overwatch makes a building repeat its production.
- **What the game does not have:** a retreat order (no `retreat-to-base`), experience or ranks (no `earn-veterancy`; "veteran" in a name or in research is only a name), and crates.
- **Morale** (no pattern): infantry and commanders have a morale pool beside health. At zero the squad breaks until it recovers: it hits far less often and runs a little faster, and the player keeps control. Losing members or an attached commander costs morale too.
  - **Weapons.** Breaking morale is not the trait `suppress`: nobody is pinned or slowed. Say it in the weapon's summary. Where a source makes it a main job of the weapon (flamers, the Whirlwind), add a fit_note (wanted: a morale-damage trait). A morale figure or rating, or a remark that a hit can also break morale, does not make it a main job: the summary only.
  - **Real slowing fire** does get the trait: the Pathfinders' carbine (the Dark Crusade manual calls it suppression) and the Eldar Shuriken Cannon Platform (its page).
  - **Abilities.** A button whose main effect is to break enemy morale, or to keep it from coming back, links `sap-enemy-fire`, since a broken squad fights badly. One that restores or lifts the morale of others (a sergeant's rally, a commander's cry) links `rally-allies`.
  - **Immune units** say so in strengths, as `immune:sap-enemy-fire` with morale named in the reason: Khorne Berzerkers, Obliterators, Possessed, Grey Knights, Bloodthirster, Daemon Prince and Living Saint (box: immune); Flayed Ones, Pariahs, Wraith, Skull Probe and Confessor (box: not applicable); Harlequin and Avatar (no morale given). Read the box's Morale field. Vehicles have no morale; do not list that.
  - **Odd breaks** go in weaknesses: Horrors take more damage while broken, Warp Beasts run wild and attack friends.
- **Squads** (crew model squad, decision 7B): the box gives a starting and a full size. Code body.count and the price for the starting size; give the full size in notes. Most commanders, vehicles and relic units are single. Exceptions: Attack Scarabs and Drone Squad (vehicle armour), Seer Council and Mega Armored Nobz (commander armour), and a commander's retinue (the Archon's Incubi).
- **Reinforcing** (`reinforce-squad`, left off the squads): a squad in the field buys members one at a time. Buildings that shorten the wait (Slave Chamber, Obelisk) stay off. Record it only on a unit that speeds up others' reinforcing or gets bodies back free.
- **Leaders and special weapons** (`upgrade-in-field`): bought on a squad in the field, with a cap per squad. A weapon follows Paired entries. A leader's button is an ability with source upgrade; a leader's detection goes in sensors.notes. Research at a building that adds a button or a weapon to units in the field works the same way; research that only changes numbers stays off.
- **Attaching a commander to a squad** (no pattern): a game rule, left off. What the commander does for the squad is his own ability (`rally-allies`, or `repair-allies` for healing). Vehicles, the Bloodthirster, the Avatar, the Harlequin and the Vindicare Assassin cannot attach (first manual, squads section; the box's Attachable field).
- **Capturing points and relics** (no pattern; never `capture-structure`): infantry squads take every kind of point; vehicles and commanders do not (https://dow.fandom.com/wiki/Strategic_Point, https://dow.fandom.com/wiki/Relics). Only differences are recorded, in strengths or weaknesses: Builder Scarabs are the only Necrons that capture; Sentinel, Wraith and Reaver Jetbike can clear an enemy's point but not take it. Holding a relic opens the relic units (tier.basis).
- **Cover** (no pattern): it lowers ranged damage and slows most units, and it comes from the ground, so it is no armour model. Read the box's Cover field and use armour.notes only where a unit differs. Necron Warriors, Immortals, the Necron Lord and Builder Scarabs get no protection from it (a weakness). Jump troops and Dark Eldar infantry are not slowed. Most vehicles gain less than infantry; Imperial Guard vehicles gain as much.
- **Melee** (no pattern): a unit in hand-to-hand fighting takes less ranged damage. A charge in the assault stance goes in the melee weapon's summary. So does a Special Attack section (a stronger blow that comes by chance): no ability entry, and traits are read from the ordinary hit.
- **Hiding and detecting.** Infiltration is a unit's own (`cloak`): always on for XV15 Stealth Teams and the Devilfish, by button or research for others. Hidden units can attack without being shown (https://dow.fandom.com/wiki/Soulstorm/Scout_Marine_Squad).
  - Sight is written as two figures; the second is the detection radius, and none means no detection. Dow1UnitData boxes call it `keen`.
  - Sensor trait `detector` for a figure in the unit's own box: Skull Probe, Librarian, Chaos Sorcerer, Warboss, Big Mek, Mega Armored Nobz, Harlequin, Seer Council, Builder Scarabs, Wraith, Archon, Wych Squad, Missionary, Confessor, Death-Cult Assassin. Read each box.
  - Pathfinders: the box says none, but the page's text and the Dark Crusade manual say they detect. Code `detector` with an uncertain entry (sources_disagree).
  - Commanders notice mine fields (the race pages). That alone is not the trait.
- **Deep strike, teleport, jump:** recorded per unit (`drop-in-from-above`, `teleport`, `leap`), with one side-wide exception. The Orbital Relay drops any Space Marine infantry but Assault Marines, and Dreadnoughts (https://dow.fandom.com/wiki/Soulstorm/Orbital_Relay): leave it off them and name it in notes.
  - Terminators and Assault Terminators get a Teleport button from research at the Orbital Relay, Obliterators from research at the Daemon Pit: source upgrade.
  - Obliterators and Flayed Ones arrive by deep strike of their own. Necron Warriors and Flayed Ones can teleport to most Necron buildings (`teleport`; needs the Summoning Core).
- **Carriers** (Paired entries: one passive for the seats). A squad fills one place, so passengers.seats counts squads, as in Iron Harvest.
  - Two places, `carry-passengers`: the three Rhinos, Land Raider, Falcon, Wartrukk, Squiggoth and Devilfish (three in the Dark Crusade manual; follow the wiki's version 1.2 box page and add an uncertain entry). Who may not board, or takes both places, is in the page's Transport Vehicle section.
  - Two places, `passenger-sets-weapon`: Chimera (a squad inside mans its hull lasguns).
  - One place, `passenger-sets-weapon`: Raider (up to six riders fire their own weapons). One place is no transport role.
  - Imperial Guard buildings and Webway Gates take infantry: record nothing on the riders.
- **Repair** (`repair-allies`) and building (`build-structure`): not game-wide. Record both on each builder, and repair on any other unit whose page has the button (the Big Mek).
- **Slow healing** (armour model `self-repair`): code it on each unit whose own box gives a regeneration figure above zero (the second Hitpoints figure, or `health_regen`), and say in armour.notes that it is slow. Nearly all infantry and commanders have one. Most vehicles have none; Destroyers, Heavy Destroyers and the Restored Monolith do. The Bloodthirster loses health instead: a passive linking `live-on-a-clock`. Sisters vehicles show a very high figure: code it, with an uncertain entry.
- **Caps** (availability): the squad and vehicle caps are shared, so they do not count. A Limit on the unit's own box does: limited. Commander units allowed once are unique; when the validator prints `availability:unique min_tier t2` for one from the first tier, record that string in atypical. Relic units capped at one are limited; the manual's word unique there means one at a time.
- **Fliers** (Land Speeder Tempest, Hell Talon, Fighta-Bomma, Nightwing, Marauder Bomber, Lightning Fighter, Barracuda, Raven, Attack Scarabs: armour Vehicle Air). One air layer, which most guns reach and melee does not. Code hovering flight, with an uncertain entry: no page says whether they can stop in the air. Their body plan is then `rotorcraft` (a hovering airframe), winged ones included, since `fixed-wing` is only for jets. Falcons, jetbikes and the plain Land Speeder are ground skimmers (hover).
- **What a weapon can hit:** the weapon box has a column per armour type. A column above zero lists that kind of target, even where the manual labels the weapon by one target only. For a ranged weapon that shoots straight, the air column (VA) above zero gives low air and high air; zero or blank leaves air out. A melee weapon and a lobbed or dropped shot never list air, whatever the column shows: the figure is damage, and the game data (wiki.dawn-of-war.pro, weapon field canAttackAir) marks them as unable to attack air. A straight-shooting weapon's box with no air column is a gap: follow that field or the text, with an uncertain entry.
- **Knockback:** trait `knockback` when the weapon's own box has a Knock figure. Vehicles can shove or topple squads they drive into, but no page says it hurts, so no `crush` from that. The Squiggoth's charge is its own ability.
- **Set-up weapons:** a heavy weapon that must stand still before firing says so in its summary; it is no deploy ability. An entrench button is a mode (`deploy-siege-mode`).
- **Vehicle explosions** (on_death): many vehicle pages have a Death Explosion section. Code `death-blast`, basis in-game, only where it lists damage to health; it often comes by chance, so say that in on_death.notes. That is the three Rhinos, Land Raider, Falcon, Wartrukk, Killa Kan and Lightning Fighter. Where it only throws units or costs morale, keep the default outcome as a proposal and put the blast in on_death.notes. No section: say nothing.
- **Race-wide mechanics.**
  - **Ork mob bonus** (`band-together`): not left off. Each Ork infantry and commander page with a Waaagh! section gets one innate passive: members of a crowd recover faster and, in a big enough crowd, stop losing morale. The parts that need Pile O Gunz go in its summary. The Warboss's own power of the same name is a separate ability.
  - **Necrons that get up again** (`rise-again`): not left off. Units whose box has a Get Back Up chance (Necron Warriors, Immortals, Flayed Ones, Wraith) get one innate triggered ability linking `rise-again`. It is not `downed-revive`, which needs a teammate. The Necron Lord's orb raises the chance; his mass revive is his own (`repair-allies`, revive variant). He and the Tomb Spyder leave remains where they come back when bought again: on_death.notes.
  - **Sisters' faith:** a side stock, not a resources term. A unit that yields faith while it lives (Canoness, Seraphim, Living Saint) gets one passive linking `earn-while-active`. Acts of Faith are the unit's own buttons; say that they spend the side's faith.
  - **Dark Eldar soul essence:** a side stock too. Gathering it is recorded on Tortured Slaves and the Talos (`gather-resources`). The soul powers are cast from the side's bar: leave them off.
  - **Tau command posts:** a player builds the Mont'ka or the Kauyon post, never both. Name the one a unit needs in tier.basis. The Ethereal's boost for the whole army is its own passive (`rally-allies`).
  - **Ork population:** Waaagh! Banners raise it and some units need a set amount. Note that on the unit; it is no tier.
  - **Poison** field on Necron and Dark Eldar boxes: how a poisoned unit of that race suffers. It is the same for the whole race: leave it off.

## Notes for the r5 research agents

- **Supreme Commander.**
  - Use the Supreme Commander Wiki through its API.
  - Rendered stat boxes show energy first, then mass, then build time. Do not swap them.
  - The FAF unit database describes Forged Alliance Forever balance, which differs. Do not mix the two.
  - Interesting mechanics to look for: commander (ACU) enhancements, shields, transports that can fire (ghetto gunship), the Fatboy mobile factory, and the Cybran Salem destroyer, which walks onto land.
- **Dawn of War:** see Research notes below.
- **Dawn of War II.**
  - Use the `Retribution/` pages (RtUnitData: tier, requisition, power, population, speed, armor, role, version).
  - Avoid `Elite/` pages (a community balance mod), `Dawn of War III/` pages and campaign values. Campaign wargear and damage types differ from multiplayer (pvp).
  - **Official role lines.** Written before any dow2 unit is coded, from the wiki's unit, hero, template and Decorators pages, the Retribution manual and Relic's 2011 patch notes.
    - Official text: the `description` field of the Retribution unit and hero boxes (RtUnitData; the italic line at the foot of the box). It reads as the in-game help text. The Retribution manual (official; a PDF from https://store.steampowered.com/manual/56400) prints the same unit lines, often word for word, for the launch version, and the box's line is the later one (its data version is 3.17 to 3.19). So where the two differ, the box decides. The manual's multiplayer section (each race's heroes, units, vehicles, monsters or daemons, and globals) and Relic's patch notes (the Steam product updates of 2011, such as http://store.steampowered.com/news/5870/) are official text too. **Check:** no page says outright that the field copies the game; a look at the in-game tooltip would settle it.
    - Not official: the box's `role` field (a short line such as Basic ranged infantry, or Offense and Support for heroes) and its `type` field (Infantry, Vehicle, Monster and so on). The role field looks like game data, since a few entries are bare placeholders, but neither the manual nor any page I read shows it in the game. Until someone confirms it there, treat it as the wiki's own words. The same goes for the Effects text of ability, upgrade and wargear boxes and for all prose and Strategy pages.
    - Decorators, the icons over each squad, hint at its job (melee or ranged; against infantry, vehicles or everything). They are pictures, not words: their names are internal file names, and the meanings on the wiki's Decorators page are the wiki's words. They name no role.
    - Designation: the only type line the sources show on the tooltip is the armour type (see DoW2 armour). It names an armour, not a role, so roles step 1 reads the description as the unit's official one-line description. Skip its sentences about upgrades ("can be upgraded with", "upgrades grant"): upgrades never count for roles.
    - Strong-against and weak-against: no separate lines. The description says it inside its sentences, calling a unit effective, good or very damaging against a kind of target, or weak in melee, fragile or vulnerable to small arms. Read those phrases as the official strong-against text for roles step 4, and the weak ones for dropping secondary roles, when they name a kind of target (infantry, vehicles); a phrase about all targets names none. No unit in the wiki's Retribution lists flies (Valkyries appear only in globals), so no line names anti-air.
- **Squads (decision 7B).** The first two Dawn of War games sell squads. Record squad size in the notes; a squad source maps to the rare squad crew model.

## Uncertainties to check

The two-resource weights are judgement calls:
   - DoW1 and DoW2 count both resources at par;
   - SupCom counts energy at the mass-fabricator rate.

## Official role lines

### Supreme Commander (`supcom`)

Written in the batch R5 preparation (26 December 2026), before any `supcom` unit is coded, and checked by a second researcher.

- **Official text: the type name and the one-line description.** Each unit has a page `Template:Unitvalues <code>` (for example [UEL0201](https://supcom.fandom.com/wiki/Template:Unitvalues_UEL0201)). Its `Description` field is the type name (Medium Tank), `Description2` is the one-liner and `Nickname` is the name (Striker).
  - Commanders, the UEF, Cybran and Aeon engineers and the Aeon sonar platform have no nickname.
  - The one-liners closely match the unit entries of the official German manual, so read `Description2` as game text. Cite the template as kind wiki, with a note that it carries the game's text.
- **The manuals** (kind official; check paraphrases by hand against `pdftotext`).
  - The [English manual](https://manuals.thqnordic.com/SupremeCommander/SupremeCommander_PC_Manual_EN.pdf) of the first game has a short paragraph for each launch unit: UEF from PDF page 12, Cybran from 19, Aeon from 26. It has no Seraphim and no unit of the expansion.
  - The [Forged Alliance manual](https://manuals.thqnordic.com/SupremeCommander/SupremeCommanderFA_OnlineManual_DE.pdf) is in German and lists only Seraphim units, from PDF page 11. Cite it only for what it adds to the one-liner (Suthanus, Athanah).
  - Where the expansion replaced a unit (the Harbinger became the Harbinger Mark IV), the old paragraph describes the old unit.
  - The wiki's boxes marked as the vanilla description are not always the manual's words: the Mole's box says the opposite. Quote the manual from the PDF, and cite a box as kind wiki.
- **Roles step 1 reads `Description`.** It decides over the type line of the 2007 manual, which calls the Titan and the old Harbinger siege bots. The one-liner and the manual paragraph count at roles step 4 and for roles.secondary.
  - Anti-air: Mobile Anti-Air Gun, Mobile Anti-Air Cannon, Mobile AA Flak Artillery (artillery is only the kind of gun here) and AA Gunship.
  - Siege, where the stock weapon meets siege's coding rule: Mobile Light and Heavy Artillery, the Scathis (rapid-fire artillery), Attack, Strategic and Experimental Bomber, Fighter/Bomber, Siege Tank and Siege Assault Bot. The Janus and the Notha drop bombs; the Corsair fires missiles, so skip the role there.
  - Scout: Air Scout, Land Scout, Combat Scout. Marksman: Sniper Bot. Transport: Light Air, Air and Heavy Air Transport. Engineer: Engineer, Field Engineer.
  - Named but skipped: Spy Plane (it only watches; step 2 gives scout) and Torpedo Bomber (torpedoes against ships, no bombs on defences).
  - No role: every other type name. That includes Light, Medium and Heavy Tank, all Assault Bots without the word siege, Interceptor, the fighters, Gunship, Frigate, Destroyer, Submarine Hunter, Mobile Missile Launcher, Mobile Shield Generator, Mobile Bomb, Guided Missile and Shield Disruptor.
- **Commanders: engineer.** In Support Armored Command Unit, support marks the second commander, not healing. The one-liners describe builders: a barracks and headquarters in one for the ACU, a tier 3 engineer's work for the support commander. So step 2 gives engineer, as for Planetary Annihilation's commander.
- **The word support in a one-liner** (Mech Marine, Thunderhead, Wailer, Absolver) means firepower or help to a fleet. It never names our support role.
- **Roles step 4: no separate strong-against or weak-against lines, and no damage bonus by kind of target in the templates.** Read the one-liner and the manual paragraph for words that name a kind of target.
  - They count for step 4 and for dropping a secondary role. Examples: the Archer and Ia-istle (cheap aircraft), the Swift Wind (gunships and bombers), the Absolver (does little to units).
  - Ships, submarines, structures and experimentals match none of the three anti roles (Vesper, Percival). Low-end units names no kind (Mech Marine, Hunter).
- **Splash and anti-infantry.** The game has no soldiers, so anti-infantry from splash stands for small, light units. Any damage radius in the data counts as splash, however small, unless the sources say the weapon strikes a single target (the Colossus's beam). Splash then gives anti-infantry unless official text says the weapon is meant for other targets (the Uashavoh, for ships).

### Universe at War (`uaw`)

Written in the batch R5 preparation (26 December 2026), before any `uaw` unit is coded, and checked against the pages by a second researcher. Pages named here are on the Universe at War Wiki: https://universeatwar.fandom.com/wiki/<Title>, with underscores for spaces.

- **Official text: the game lines that some wiki pages quote.** No manual was found online. The wiki marks such a line with a footnote that names a tooltip or a loading screen. Only a line with that footnote is official. Cite the page as kind wiki and say in the source note that it copies the game's own line.
- **Roles step 1.** No page credits a type line to the game, so no unit has a designation. Step 1 reads the quoted line as the official one-line description. These pages have one:
  - [Prince Zessus](https://universeatwar.fandom.com/wiki/Prince_Zessus), loading screen: his teleport suits hit-and-run work. Names **raider**.
  - [Conqueror](https://universeatwar.fandom.com/wiki/Conqueror) (the side's main combat vehicle), [Inquisitor](https://universeatwar.fandom.com/wiki/Inquisitor) (a light attack flier), [Architect](https://universeatwar.fandom.com/wiki/Architect) (raises and speeds up buildings; step 2 settles it) and [Lord Charos](https://universeatwar.fandom.com/wiki/Lord_Charos) (his character): none of these words names a role.
  - Campaign units: [Marines](https://universeatwar.fandom.com/wiki/Marines), [Rocket Soldier](https://universeatwar.fandom.com/wiki/Rocket_Soldier), [Flamethrower Squad](https://universeatwar.fandom.com/wiki/Flamethrower_Squad), [M1A2 Battle Tank](https://universeatwar.fandom.com/wiki/M1A2_Battle_Tank), [Apache](https://universeatwar.fandom.com/wiki/Apache), [Randal Moore](https://universeatwar.fandom.com/wiki/Randal_Moore) and [Sergeant Woolard](https://universeatwar.fandom.com/wiki/Sergeant_Woolard). None names a role.
  - For every other unit step 1 finds nothing: go on to step 2.
- **Defiler, at step 2.** A footnote on [its page](https://universeatwar.fandom.com/wiki/Defiler) (General section) reports that the tooltips make the radiation the unit's main function. It reports the job and quotes no role word, so it is not step 1 text. But it gives the job through the radiation, not the beam gun: pick the role for Bleed Mode (test area-denial and support).
- **Strong-against text (step 4 and the anti roles):** only the Rocket Soldier (more damage to vehicles, and it can shoot at aircraft) and the Flamethrower Squad (very good against infantry). No official weak-against text was found.
- **Research texts.** The nine tech tree pages (such as [Assault Tech Tree](https://universeatwar.fandom.com/wiki/Assault_Tech_Tree)) copy the game's research tooltips. They describe upgrades, so they count for the acquired weapon they name and never for the stock unit's primary role: Grunt grenades against vehicles, the Arc Turret against aircraft, the Mass Driver mainly against structures.
- **Text from before the launch.** A [press text of 22 June 2007](https://worthplaying.com/article/2007/6/22/news/42990-universe-at-war-earth-assault-x360pc-heroes-of-the-hierarchy-screens) says how each Hierarchy hero is meant to be used. As in the Tempest Rising notes, it counts for roles.secondary step 1, strong and weak points and matchups, never for roles.primary step 1 and never for numbers.
  - Kamal Re'x: a support unit that fights from far back and is no front-line fighter against heavy units, so no assault for him. Support here means cover and removal of threats, not healing.
  - Nufai: a fast infiltration unit. Give infiltrator only if its description fits what he does.
  - Orlok: a medium-range fighter for the front line.
  - The game changed after it was written: check every ability on the wiki page.
- **Step 4 reads the Damage vs. Armor tables.** Only these 18 pages have one: Grunt, Lost One, Phase Tank, Saucer, Monolith, Ohm Robot, Blade Trooper, Antimatter Tank, Field Inverter, Variant, Corruptor, Dervish, Disciple, Conqueror, Sentry, Figment, Peacebringer, Inquisitor. The walkers, the heroes, Brute, Defiler, Amplifier, Sky Lord, Hacker, Seer and the human units have none: for them step 4 has only official text and what the main weapon can hit.
  - Each weapon has its own table. Base is full damage, and a row that is missing means full damage too.
  - A bonus is 1.25 or more. The Infantry rows stand for infantry, the Vehicle Light and Vehicle Heavy rows for armour, the Aircraft row for air. Count a kind when most of its rows reach 1.25.
  - These rows give no role: Structure, Hero, Hero Endure (Orlok's second armour), Reaper, Walker, Masari Vehicle Elite and Dark Matter Armor (a layer over health, not a kind of target). Use them for matchups.
  - An Aircraft row does not prove that the weapon can hit aircraft: the Sentry's beam hits only the ground and still has one. Count it only when a page says the weapon attacks air. No page says so for the Antimatter Tank.
  - Main-weapon bonuses in the tables. Infantry: Blade Trooper, Variant, Figment, Grunt, Ohm Robot, Corruptor, Inquisitor. Armour: Field Inverter, Disciple, Phase Tank. Air: Disciple and Monolith (about double), Dervish, Ohm Robot (a little above its infantry bonus). None: Lost One, Saucer, Conqueror, Peacebringer, Sentry.
  - The tables were added in April 2008, so they show Patch Two. The Patch 3 notes list no change to a modifier. Use them as they are.
- **Not official:** the Type row of the info and stat boxes (main battle tank, tank hunter, scout unit, siege unit and so on), the opening lines on what a unit is strong or weak against, the three hero classes of the Hero page, fan guides and the fan FAQ. The opening lines may still back a matchup.
- **Mod text, never to be used:** the tooltips quoted on Dragoon_MRV and Defender_APC, and the pages Human_Mod_Units and Jamming_vehicle.

### Warhammer 40,000: Dawn of War (`dow1`)

Written in the batch R5 preparation (26 December 2026), before any `dow1` unit is coded, and checked by a second researcher.

- **Official text: three manuals** (kind official). Each address leads to a PDF, which the page reader cannot print: read it with `pdftotext`. The manuals describe each title at its launch, so take role words and matchups from them and every figure from the wiki (Research notes).
  - https://store.steampowered.com/manual/4570: the 2004 game and, in a section of its own, Winter Assault (the Imperial Guard and that expansion's new units).
  - https://store.steampowered.com/manual/4580: Dark Crusade (Necrons, Tau and one new unit for each older race).
  - https://store.steampowered.com/manual/9450: Soulstorm (Sisters of Battle, Dark Eldar, the new fliers).
- **Roles step 1: which text to read.**
  - The Space Marine, Chaos, Ork and Eldar units of the first manual have a line headed Role. That is the designation. The unit type line under it (light tank, heavy infantry squad) names a kind of unit, not a job.
  - Every other unit (Imperial Guard, Necrons, Tau, Sisters, Dark Eldar and whatever an expansion added) has a paragraph only. All of it counts as the official one-line description.
- **How the Role words read.**
  - These name a role: Transport; Scout; Builder (engineer); Healer (support); Artillery and Siege (siege); Anti-Vehicle and Anti-Armor (anti-armour); Anti-Infantry.
  - These name none, so step 1 goes on: Basic troops, Elite troops, Versatile, Fast Attack, Close-Combat Specialists, Fire Support, Infantry Support, Troop Support, Heavy Support, HQ, Leader, Psyker, Powerful Character, Helper, and the lines of the Bloodthirster and the Avatar, which name no job.
  - Enhances Infantry (many leaders) names none either: it is neither the label nor an alias of buffer. A leader can get buffer from the buttons and auras on its page at roles.primary step 2. At roles.secondary step 2 only what every copy has counts: a button or mode, and, for buffer alone, an aura or field that is always on (no other passive gives a rank there, and a leader's boost to the squad he has joined is no aura); a researched button counts at step 5.
  - Anti-heavy weapons (Assault Marines, Raptors, Stormboyz) means squads that carry heavy weapons. It is not anti-armour.
  - Some lines name more than one role: Gretchin (builder, scout), Bonesinger (builder, support), Whirlwind (artillery, anti-infantry), Squiggoth (transport, siege), Land Raider (transport, anti-vehicle, siege). Settle them as step 1 says. Both builders come out as engineer.
  - Siege is used freely. The short-ranged siege of the Dreadnought, Killa Kan and Wraithlord fails the role's requires. The long-range siege note on the Predator, Chaos Predator, Looted Leman Russ, Fire Prism, Land Raider and Defiler counts only when the stock main weapon passes siege's coding rule and its range band.
  - Anti-infantry or Anti-vehicle in one line: on both Predators the second half comes from the lascannon upgrades, so only the stock guns count. The Looted Leman Russ (Looted Tank on the wiki) lists no upgrade, so both words count and step 1 picks between them.
- **Roles step 4 and the anti roles.**
  - Weapon entries in the first manual have a Role line too. It is official text about that weapon: on the unit's main weapon it counts at step 4, on any other weapon at roles.secondary step 3. Read the entry in the unit's own race chapter. Versatile and Anti-Everything name no target.
  - No manual has strong-against or weak-against lines. Read the paragraphs for targets.
  - The wiki's unit and weapon-upgrade sections have short bullets saying what something is effective or less effective against (for example https://dow.fandom.com/wiki/Soulstorm/Predator, Weapon Upgrades). They read like the in-game tooltips, but no page says so: cite them as kind wiki. The database at wiki.dawn-of-war.pro (kind database) prints such lines too, without saying where they come from, so they are not official text there either. Use them at step 4 and for the drop rule of roles.secondary only where the manual names no target, with an uncertain entry.
  - The `description` field of the wiki's Dow1UnitData boxes is an editor's summary, not official text.
  - The damage figures never give a bonus. The weapon boxes give the share of damage that gets through each armour type, and it stops at about full damage. They do show small arms that do little to vehicles (anti-infantry under roles.secondary).

## Research notes

### Supreme Commander (`supcom`)

Written in the batch R5 preparation (26 December 2026). The first three bullets replace step-1 lines above.

- **Commander: tier and price.** The ACU is not bought. Its gate is `Start of the match` (t1), availability unique. The validator wants a cost band: very-high, no raw price, the reason in cost_band.basis and an uncertain entry at cost_band, as for Planetary Annihilation's commander. The price in its data is nominal: never record it. Support commanders are open and priced like any unit.
- **Price bands by tech level.** Prices span three orders of magnitude. T1 land units are all very low, but T1 ships run from low to very high. T2 runs from very low (Deceiver) through medium (the tanks) to very high (the fighter/bombers and every ship). T3 and experimentals are very high, except the spy planes (medium). Anchoring on the T1 tank would push nearly all of T2 and T3 up into very high, which is worse.
- **Raw values** are on the `Template:Unitvalues <code>` pages: BuildCostMass, BuildCostEnergy, BuildTime, MaxSpeed and MaxHealth, plus weapon fields.
  - They are tagged SupComVersion 1.5.3599, except the T1 bombers Shimmer, Zeus and Sinnve (3603), which still show the 3599 price. Say so in an uncertain entry.
  - Patch 1.5.3603 never left beta, and its values are not used ([Changelog](https://supcom.fandom.com/wiki/Changelog)). Some pages quote its figures or those of Forged Alliance Forever in their prose (Overcharge Cannon, Shield). Take values from the template.
- **What the templates do not hold:** no abilities and no target layers. Work out can_target from `WeaponCategory`, the unit page and the table of roles and abilities.
  - Categories: Direct Fire (also Naval and Experimental), Anti Air, Anti Navy, Artillery, Bomb, Missile, Experimental (the Colossus's tractor claws), Defense and Death (blasts, but also every Air Crash).
  - Sensor fields: `RadarRadius`, `SonarRadius`, `OmniRadius`, `WaterVisionRadius`, `VisionRadius` (the sight band) and `StealthRadius` (Self, or a number for a field). Jamming has no field. `MaintenanceConsumptionPerSecondEnergy` is the upkeep.
- **Trap: commander templates mix stock and bought parts** (the Cybran commanders' stealth, the Cybran ACU's laser and torpedo, the UEF ACU's missiles). Check the unit page for what is stock before you code a weapon, sensor or armour model.
- **Unit codes and introduced_in.** UE is UEF, UR Cybran, UA Aeon, XS Seraphim; the third letter is L (land), A (air) or S (sea).
  - Codes that start with X came with the expansion: introduced_in `supcom-forged-alliance`. So did the Harbinger Mark IV, in spite of its code (UAL0303).
  - Codes that start with D (Mercy, Corsair, Janus, Mongoose, Hoplite, Absolver) came with 2007 patches of the first game: leave introduced_in empty.
- **Page names** are faction, tech level and type, as in [UEF T2 Gunship](https://supcom.fandom.com/wiki/UEF_T2_Gunship); experimentals drop the level ([Cybran Experimental Spiderbot](https://supcom.fandom.com/wiki/Cybran_Experimental_Spiderbot)). Some types share one page for all factions: [T1 attack submarine](https://supcom.fandom.com/wiki/T1_attack_submarine), [T2 amphibious tank](https://supcom.fandom.com/wiki/T2_amphibious_tank), [T2 heavy tank](https://supcom.fandom.com/wiki/T2_heavy_tank), [T3 sniper bot](https://supcom.fandom.com/wiki/T3_sniper_bot), [T3 strategic missile submarine](https://supcom.fandom.com/wiki/T3_strategic_missile_submarine). Check there that a sentence is about your unit.
- **Unit ids** come from the nickname, without a final Class (`salem`); units with no nickname take the type name (`armored-command-unit`).
- **Not bought, so never an entry of their own by default:** the Othuy, the UEF engineering drones and the Novax satellite. The satellite's crash is strong but narrow: no death-blast.

### Universe at War (`uaw`)

- **Where the figures come from.** Unit pages on the Universe at War Wiki, in the stat box of each page. Take the current page first. Two patches matter: [Patch Two](https://universeatwar.fandom.com/wiki/05-03-08_%28Patch_Two%29) (5 March 2008) and [Patch 3](https://universeatwar.fandom.com/wiki/Patch_3) (the last one). Check both lists before you use an older figure.
- **Reach is missing on many current pages.** Older revisions still show it. Add `?oldid=<number>` to the page address: the page reader and the copy-check open that revision (since 27 December 2026). Cite the address with its number.
  - Ohm Robot 4680: 150. Field Inverter 4682: 275 (sight 240). Phase Tank 4278: 215. Variant 4341: 165. Orlok 4296: gun 220. Nufai 4284: 40. Kamal 4285: 200. Grunt 4277: 100. Disciple 4338: 225 in Light, 160 in Dark. Blade Trooper 4395: 15 (melee). Habitat Walker 4891 and Assembly Walker 4889: 250.
  - Neither patch lists a change to these, but for the Ohm Robot (125 before Patch 3). Mirabel's current page shows her reach (225): use that one, not the older 200.
- **Range bands**, against the Ohm Robot's 150: short up to 104, medium 105 to 225, long above 225.
  - Long: Conqueror (240), the two production walkers (250), Vertigo (250), Inquisitor (255), Science Walker (270) and Sky Lord (280).
  - Past their own sight: Amplifier (280 against 270) and Field Inverter (275 against 240). The Field Inverter fires a straight gun, so it is long. The Amplifier's page speaks of others scouting for it: settle its band by the range rule when it is coded.
- **Speed bands**, against the Ohm Robot's 1.5: Blade Trooper and Mirabel list two speeds, and the higher one is for long trips only. Take the lower for the band (1.3 and 1.5) and put the other in mobility.notes. A Masari unit takes its Light speed.
- **Prices.** Take the price on the unit page: for the Hierarchy, the one before Cost Optimizers. Multiply a Masari price by ten and show the sum in cost_band.raw. Never use the price tables for the global map in the fan FAQ: other prices and another exchange rate.
- **Gates.**
  - Lost One waits for a Lost One Pod on a Habitat Walker, and Defiler for a Defiler Pod on an Assembly Walker. Neither pod needs research. One step past the basic production is t2, as for the Blade Trooper's plant upgrade.
  - Brute waits for Mutagen suite 2 and Phase Tank for Quantum suite 2, which open their pods.
  - Novus units that need both the Science Center and an assembly upgrade are two steps up: t3.
  - A building that itself needs the Knowledge Vault passes that gate on: the Flight Machina makes every Masari flier at least t2.
- **Armour.** The map in the registry uses the names in the info boxes. Four things it cannot settle:
  - Hero armours are not mapped. A hero who is a soldier is light by the soldier rule: the damage tables of Ohm Robot, Grunt, Variant and Inquisitor all give the hero row less than the infantry rows. A hero who is a machine or a huge body goes through the ordinary steps. So does Orlok's second armour (Alien Endure) in his Endure mode.
  - Conqueror: the map says light, but it is its side's main tank and one of the anchors for the price bands. Step it up to heavy and give the reason in armor.notes.
  - The M1A2 Battle Tank page shows two armour names. Both are heavy.
  - Walker pages put the word Armor after some names: drop it before you look in the map.
- **Crewed or not.** Novus soldiers and vehicles are robots with nobody inside. Mirabel is a human who drives the robot Viktor: crewed. Masari vehicles have a pilot (the Avenger).
- **Page traps.**
  - Kamal Re'x ([page](https://universeatwar.fandom.com/wiki/Kamal_Re%27x_the_Abductor)): health is 1000 now. The 900 in the older revision and in the patch note is the figure from before.
  - [The first patch](https://universeatwar.fandom.com/wiki/12-11-07_%28Day_One%29) changed rules too (Orlok heals in Endure mode, the Assembly Walker's core is covered): the unit pages already show it.
  - Knowledge Vault: its text about the Figment is older than Patch Two. Follow the Figment page.
  - [Sergeant Woolard](https://universeatwar.fandom.com/wiki/Sergeant_Woolard) is a man in a tank called the Thumper. Marine_Squad, M1A1_Battle_Tank, Flamethrower_Infantry and Colonel_Moore only redirect: cite the page they lead to.
  - The human units appear only in the campaign: their pages give campaign figures. Add an uncertain entry where a fact comes from one mission. The price boxes point to reductions that no page explains: take the listed price (Apache 850). Randal Moore and the President's ambulance have no producer and no price: do not pick them.
- **Not units to code:** the cut units on [List of earth assault units](https://universeatwar.fandom.com/wiki/List_of_earth_assault_units), anything from a mod, the Purifier, the Maverick Jet, turrets, the Avenger and the Mutant Slaves.
- **The fan FAQ could only be read second-hand** in the preparation (its site refuses a program). A fact that rests on it alone is uncertain, with that reason.

### Warhammer 40,000: Dawn of War (`dow1`)

- **Which page holds a Soulstorm 1.2.0 figure.** Most `Soulstorm/` unit pages on dow.fandom.com were filled in or updated between May and August 2026 with figures of the Definitive Edition's balance patches (2.8.0 of 27 April 2026, 2.9.0, 2.10.0), and they do not say so. Never take a figure from a page before checking which box it has. Go down this list and stop at the first that has the unit:
  1. A box on dow.fandom.com that states version 1.2 or 1.2.0 (template Dow1UnitData, from 2012): the Sisters and Tau pages, the Archon and the Kabal Fortress. Four builders have a box of 2021 that states no version but was never touched since (template DoWSSUnit): Heretic, Tortured Slave, Earth Caste Builder and Ecclesiarchal Servitor.
  2. The copy at `https://dawnofwar2.wiki.gg/wiki/Soulstorm/<Title>`, which the page reader and the copy-check can read. It has version 1.2 boxes for the Space Marine units, Chaos Lord, Chaos Sorcerer, Farseer, Harlequin and Guardsmen, and DoWSSUnit boxes for the Force Commander, Librarian, Chaplain, Servitor, Bonesinger, Techpriest Enginseer, Builder Scarabs, Big Mek and Warboss.
  3. The Fandom page as it stood on 26 April 2026: for the Avatar and for ten Chaos units (Chaos Space Marines, Raptors, Khorne Berzerkers, Cultists, Horrors, Possessed, Obliterators, Chaos Rhino, Defiler, Chaos Predator). Ask the wiki's API for the number of that revision, then read and cite the page address with `?oldid=<number>`: `https://dow.fandom.com/api.php?action=query&format=json&formatversion=2&prop=revisions&rvslots=main&rvprop=ids|timestamp|content&rvlimit=1&rvstart=2026-04-26T23:59:59Z&titles=Soulstorm/<Title>`.
  4. All others (nearly every Ork, Necron, Imperial Guard and Dark Eldar unit, most Eldar units, Hell Talon, Bloodthirster, Daemon Prince): today's Fandom page with the changes of 2.8.0, 2.9.0 and 2.10.0 undone, and an uncertain entry. The official notes give old and new figures side by side: print `https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=3556750&count=60&maxlength=0` with the page reader and search it for the unit, its weapons and its research. Do not undo 2.11.0 (December 2026), which came after the last wiki edits.
  - Shares of damage, reaches and area sizes on those pages moved too, not only prices and health. A figure the older box lacks may come from today's page when no note changes it.
  - When a source's figure is a Definitive Edition one, say so in the source's note. Never use `Definitive Edition/` pages, and do not use unprefixed or `Dawn of War/` pages for figures: they can hold 2004 values (https://dow.fandom.com/wiki/Daemon_Pit prices the Bloodthirster at more than twice its Soulstorm cost).
- **Known slips.**
  - Grey Knights: 180 + 90 in the version 1.2 box, 180 + 60 today, and no patch note explains it. Keep the older price, with an uncertain entry.
  - Terminator Squad: the version 1.2 box has speed 26 and sight 13, far from its Assault Terminator twin (12 and 30). Today's page gives 12 and 30, and no patch note changes them: use those, with an uncertain entry.
  - Pathfinders: the box says tier 1, but the Fire Warrior page ties them to the Path to Enlightenment. Write the building in tier.basis, with an uncertain entry.
  - Kroot Carnivores: the version 1.2 box still holds the armour, mass, speed and sight of the Fire Warriors, whose page it was made from. Take these from the game data (wiki.dawn-of-war.pro: armour type Infantry High; sight 25; speed 20), with uncertain entries.
  - The Guardsmen page names Kasrkin Quarters as a requirement, and the Chaos Predator and Defiler pages name none.
- **Boxes.**
  - Dow1UnitData (DoWSSUnit is much the same, with `detect` for `keen`): tier, requisition, power, squad_def and squad_max, health, health_regen, morale, speed, sight, keen (detection), mass, limit, version, and armour in short forms (infantry heavy med).
  - DoWUnitData: Requires, Building, Cost (requisition, power, squad or vehicle cap, Ork population), Limit, Size, Morale (maximum, recovery, restore level), MoraleDeath, Hitpoints (health and regeneration), Armour, Speed (fliers are marked), Sight (sight and detection), GetBackUp, Mob, Mass, Attachable, Cover, CloseCombat and Broken.
  - Weapon boxes (DoWWeaponData): IL to IHH infantry types, IC commander, VL to VH ground vehicles, VA air, B columns buildings, DM and DH daemons. The figures are shares of the damage in percent. Morale there is morale damage, STime the set-up time, Knock the throw force. The version 1.2 weapon tables give damage per second for each armour type instead: compare with base damage times accuracy divided by reload time.
- **Tier steps** (checked by name; replaces the table of step 1). DoWUnitData boxes give requirements instead of a tier: translate them with this table.

  | Race | Tier 2 step | Tier 3 step | Source |
  |---|---|---|---|
  | Space Marines | Monastery (HQ add-on) | Fortress Monastery | Stronghold page |
  | Chaos | Desecrated Fortress | Unholy Monastery | navigation box of https://dow.fandom.com/wiki/Daemon_Pit; first manual, Chaos buildings. Khorne Berzerkers and the Sorcerer need the first, Possessed and Obliterators the second |
  | Orks | Pile O Gunz! | Orky Fort (Settlement add-on) | Settlement page |
  | Eldar | Mobilize for War (Webway Assembly research, needs the Support Portal); the Soul Shrine page names its building instead, and the Harlequin follows that | Annihilate the Enemy (Soul Shrine research) | their pages |
  | Imperial Guard | Battle Command | Regimental Command | navigation box of https://dow.fandom.com/wiki/Soulstorm/Imperial_Guard |
  | Necrons | Awakened Monolith | Engaged Monolith | Necron Monolith page |
  | Tau | Path to Enlightenment | Mont'ka or Kauyon Command Post, then the Coalition Center (Ethereal, Greater Knarloc) | Dark Crusade manual, Tau buildings; the boxes' tier numbers agree |
  | Dark Eldar | Planetary Raid (Kabal Fortress add-on) | Planetary Strike (add-on) | Requires fields of the Raider and Raven pages |
  | Sisters of Battle | Ecclesiarchal Cathedral | Ecclesiarchal Citadel | Soulstorm manual, Sisters buildings |

- **Prices: requisition + power at par, anchor about 460 (Predator 465; Chaos Predator and Hammerhead 480; Leman Russ, Looted Tank and Ravager 450); thresholds 230, 410, 640 and 920.**
  - Very low: Necron Warriors 0, Scouts 100, Rhino 145, Guardsmen 160, Space Marine Squad 190, Land Speeder 215.
  - Low: Falcon 300, Necron Heavy Destroyer 300, Terminators 340.
  - Medium: Predator 465, Dreadnought 475, Talos 500.
  - High: relic units 800.
  - Very high: Restored Monolith 1,000.
  - **Hard to map.** Necron units cost power only, so with power counted at par they come out about a band cheaper than they feel. Say so in their notes. Necron Warriors are free to train and pay only for reinforcing.
  - Relic units sit at 1.75 times the anchor, so very high is almost empty, as in the Iron Harvest entry. Their weight shows in the relic requirement and the unit cap of 1.
- **Armour class** (the map is under Damage and armour maps, above).
  - Step 1, steps up: the registry maps Vehicle Medium to medium. The six tanks of the cost anchor go up to heavy: Predator, Chaos Predator, Leman Russ, Looted Tank, Ravager, Hammerhead. The Baneblade and the Restored Monolith go up to super-heavy.
  - Step 2: nothing. Low, Medium and High are grades inside each family of armour types, so Daemon Medium is not our medium.
  - Commander (not mapped): a commander the size of a soldier is light by the soldier rule; one in a suit bigger than a soldier is medium. Most weapons do less to this type than to any infantry type. Some units that are no commanders carry it too (Harlequin, Seer Council, Mad Dok, Techpriest Enginseer, Mega Armored Nobz).
  - Daemon Medium and High (not mapped): one the size of a soldier follows the soldier rule, except that this note steps the Living Saint up to medium, since her armour takes about as little from most weapons as a main battle tank's; a monster goes on to step 5. Most weapons hurt Daemon High about as little as they hurt a main battle tank. The Squiggoth has it too. Super-heavy only by check A.
- **Pages that are missing or thin on both wikis.** No unit page for the Tau Commander, XV8 Crisis, XV88 Broadside, Barracuda, Skyray, Drone Harbinger, Ethereal, Greater Knarloc, Vespid, Krootox, Kroot Shaper and Kroot Hound Pack, the Haemonculus, or the Imperial Guard's Command Squad and General. Use the manuals and the race page. The Commissar, Priest and Psyker have pages only under `Dark Crusade/`. Chaos and Imperial Guard buildings have no `Soulstorm/` page.
