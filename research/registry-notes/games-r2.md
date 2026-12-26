> **Working notes from step 1** (filling the games registry). They explain choices and give tips for this batch's research agents. They were written before the fact-check, so where they and `data/games.json` differ, the registry wins; the fact-check fixes are listed in the step-1 pull request.

# Games registry, batch r2: notes

Entries: `cnc-td`, `cnc-ts`, `cnc3`, `renegade` in `games_r2.json`. `check_games.py` prints OK. Every cited URL was checked: the wiki pages through the MediaWiki API (they exist under exactly the cited title, with no redirect), and the EA source file returns 200.

## One thing for the orchestrator (affects other batches)

- **No faction tags on tier gates.** The validator accepts a unit's gate only if the tier_map entry has no faction or the same faction as the unit. Tagging gates with `gdi` or `nod` would reject every `shared` unit (TD and TS Minigunner/Light infantry, Engineer, Harvester, TD MRLS and Commando) and every Kane's Wrath subfaction unit (a Steel Talons Titan built at the War Factory). So none of the four entries tag gates. The gate names are still specific to one side, apart from shared names such as "War Factory", "Radar" and "Tech Center", which mean the same tier for both sides. Generals (Zero Hour generals) and any other game with subfactions will hit the same problem.
- Gate strings are bare building names, because units must copy them exactly. When a unit needs two gates, it records the higher one (for example, the TW Commando needs the Armory and the Tech Center, so it records "Tech Center").

## Hard-to-map tiers and how I decided

- **Tiberian Dawn.** The gates come from the released source code (UDATA.CPP and HOUSE.CPP) and the wiki's Tier page.
  - The Mammoth tank needs only the Repair Facility, and the Stealth tank only the Communications Center. Both are therefore **t2**, even though their wiki infoboxes say tier 3. This follows the strict gating used for the RA3 Hammer tank.
  - In the 2020 source, the Temple of Nod counts as the Advanced Communications Center. So the MRLS, the Commando and the MCV are both sides' units ("shared") at t3.
  - The Remastered balance patch made the APC need the Repair Facility. Under the original rules the APC is t1 (Barracks); under the Remastered rules it would be t2. The entry describes the original rules.
- **Tiberian Sun.** The wiki's war factory pages list production by tier, together with each requirement. Besides Radar (t2), the two Tech Centers and the Upgrade Center or the Temple of Nod (t3), there are special gates:
  - Electromagnetic Pulse Cannon (t2, for the Mobile EMP)
  - Stealth Generator (t3, for the Mobile Stealth Generator)
  - Tiberium Waste Facility (t3, for the Weed Eater)
  - Helipad (t2; it needs Radar)

  The wiki contradicts itself on the Fist of Nod. The war factory page says it needs the Upgrade Center (a GDI building); the Temple page says the Temple. Check this.
- **Tiberium Wars / Kane's Wrath.** The wiki's "tier 4" buildings (Signal Transmitter) and the epic-unit buildings (Reclamator Hub, Redeemer Engineering Facility, Warp Chasm) all map to t3. The Armory, Secret Shrine and Stasis Chamber need only a basic production building, but the units they unlock are listed as tier 2 and count one extra building, so they are t2. Aircraft buildings (Airfield, Air Tower, Gravity Stabilizer) need the t2 building, so they are t2.
- **Renegade.** `has_tiers: false`. Characters are grouped by price (free, class 1, class 2, hero), and everything is buyable from the start. Losing the Barracks or factory removes purchases, but that is loss, not tech gating. The cost bands carry the progression.

## Prices

- **TD and Renegade:** the anchor is 700, the mean of the GDI Medium Tank (800) and the Nod Light Tank (600). The Light Tank therefore falls in "low", and the Mammoth (1,500) in "very high".
- **TS:** the anchor is 800 (Titan and Tick tank).
- **TW:** the anchor is 1,100 (the Predator). The mean of the three main battle tanks is about the same: Scorpion 700, Devourer 1,600, the latter needing the Nerve Center. Thresholds are rounded to the nearest 50. The Devourer's 1,600 comes from the wiki only; I did not cross-check it.
- **Renegade price errors on the wiki:**
  - The Airstrip page swaps the Light Tank and Flame Tank prices, and the Apache and Transport helicopter prices. The unit pages give Light 600, Flame 800 and Apache 900.
  - The Transport helicopter is 700 on the Weapons factory page but 900 on its own page.
  - The Barracks page lists the Grenadier as free but says in its text that the Rocket Soldier stays free.
- Free Renegade characters: record `raw` 0, which gives "very low".

## Speeds

- **TS:** Light infantry 5 comes from the wiki infobox only. I could not reach a copy of rules.ini to check it.
- **TW:** patch 1.05 made all infantry about 20% faster, and the infoboxes may mix values from before and after it. The Rifleman squad is 57 and the Militant squad 43, which looks inconsistent. Compare only values the page ties to one version, and lower confidence otherwise.
- **Renegade:** no source gives speeds as numbers. The archived renegadewiki.com, linked from the unit pages, could not be reached from here.

## Damage and armour maps

- **TW:** lasers (Avatar, Obelisk, Tripod), the Shatterer's sonic beam and the Devourer's shot are all of type "Cannon", and flamethrowers are "Grenade". Lasers (Avatar, Obelisk, Tripod) are energy, the Shatterer's beam is sonic and flamethrowers are fire, whatever their category. Named exception (step 3 under armament[].damage).
- **TS:** the warhead names are rules.ini names shown in the infoboxes. RailShot and RailShot2 are mapped to armour-piercing as a judgement call. Warheads I could not match to a clear meaning were left out: Super (the Obelisk), TankOGas, Organic, Shard, Slimer, RPG and Fire2.
- **Renegade:** "Steel" is left out. It covers both bullets (chaingun, ramjet) and explosives (rockets, grenades), and the guide's multipliers make it look anti-infantry. The armour map uses the strategy guide's categories. Unit infoboxes show internal names instead (SkinFlesh, CNCVehicleHeavy), and the Light Tank counts as a heavy vehicle.
- **No armour_map for TD, TS or TW.** Their categories cut across our classes:
  - TD's Steel covers the Light tank, APC, Orca, Apache and Mammoth.
  - TS's Light covers the Tick tank, Cyborgs and the Banshee.
  - TW gives each unit its own armour percentages.

  Set the armour class per unit with the armour-class order. The tanks averaged in each cost anchor are heavy, so the Nod Light Tank (TD) and the Tick tank (TS) are heavy, as Renegade's map already has it.

## Flavour affinity (a proposal, not a sourced fact)

- **Given:**
  - Steel Talons: soviet (walkers and firepower).
  - Black Hand: soviet (flame weapons, heavy infantry, no stealth).
  - Traveler-59: empire (speed and mind control). This one is the weakest fit.
- **Left out because they are mixed:**
  - GDI: heavy armour, but also air power, sonic weapons and railguns.
  - Nod: stealth and lasers, but also speed, flame and fanatics.
  - Scrin, ZOCOM and Marked of Kane.
  - Reaper-17: heavy armour, but Scrin shields are on the Soviet avoid list.

## Notes for the r2 research agents

- **Wiki access.** Use the Command & Conquer Wiki through its API (`action=parse&prop=wikitext`). Useful infobox fields are `tier`, `cost`, `landspeed`, `req`, `armortype`, and `groundattack` with the damage type in brackets.
- **Factory pages.** For TS and TW, the war factory, barracks and air building pages list production by tier, with requirements and subfaction availability ("(Steel Talons only)").
- **TD wiki tier labels.** These sometimes disagree with the gates (Mammoth, Stealth tank). Take the band from the tier_map and mention the wiki label in the basis.
- **Covert Operations.** It adds missions and maps only. The dinosaurs belong to a hidden mode; skip them or mark them atypical.
- **Kane's Wrath.** Patch 1.02 changed several costs and upgrades. Check each unit's changelog section.
- **Citing.** Cite the resolved page title, not the redirect. For example, 'Medium Tank (Tiberian Dawn)' has a capital T, and 'Radar station' redirects to 'Radar (Tiberian Sun)'.
- **Extra pages for unit-level gates and prices** (not cited in the registry because of the four-source limit):
  - Helipad (Tiberian Sun)
  - GDI war factory (Tiberian Sun)
  - Barracks (Tiberium Wars), Hand of Nod (Tiberium Wars), Portal
  - Airfield (Tiberium Wars), Air tower, Gravity stabilizer
  - Damage Calculation (Tiberian Dawn), for the TD damage names
  - Cyborg (Tiberian Sun), which lists most TS warhead names

## Official role lines

### Command & Conquer (Tiberian Dawn) (`cnc-td`)

Written in the batch R2 preparation, before any unit of this game was coded, and checked against the sources by a second researcher. Code files named in capitals are at https://raw.githubusercontent.com/electronicarts/CnC_Tiberian_Dawn/main/<FILE>.

- **Official text: the manual, and nothing else.** The original game has no role text: hovering over a sidebar icon shows a name and a price (SIDEBAR.CPP). The manual gives each unit a few stat lines, a Weapon line and a short paragraph. A star marks a unit that only multiplayer can build.
  - Scan of the Gold edition: https://static.wikia.nocookie.net/cnc_gamepedia_en/images/e/e9/CC-Manual.pdf/revision/latest. GDI units are on printed pages 35 to 40, Nod units on 52 to 58. The tech charts and levels are on 42 and 60, the prerequisite tables on 43 and 61. Cite it as kind official. It is the publisher's manual, not a page of the wiki that hosts it, so it never counts toward the sources rule's third page of the same site. The copy-check cannot read a PDF: check paraphrases by hand against its `pdftotext` output.
  - Transcript: https://cnc.fandom.com/wiki/Command_%26_Conquer_(1995)_manual. It has every unit paragraph, but not the tables or the multiplayer pages. Some of its stat lines are mistyped (the GDI Engineer's cost, the GDI Rocket Soldier's build time and range, the Nod Rocket Soldier's cost), so take those from the scan. Every unit page but the Medium Tank's repeats the paragraph in a quote box. Cite the transcript or a unit page as kind wiki, with a note that it copies the manual.
- **Roles step 1 reads the paragraph.** Units have no designation, so the paragraph is the official one-line description. The unit's name counts when it names the job.
  - These name a role: APC (transport, and scout); Chinook (transport); Recon Bike (scout, by its name and its text); Nod Buggy (raider: hit and run); Mobile Artillery (siege); Engineer (engineer); Harvester (logistics).
  - The APC's two roles have no target, so step 1 goes on. Step 2 gives transport, its seats being its job, and scout waits for roles.secondary step 1.
  - The MCV is engineer: its text is about building a base, and step 2 gives the same role from its deploy order.
  - These name none: support unit (Rocket Soldier; it means firepower), all-purpose (Grenadier), all around vehicle (Medium Tank), versatile attack unit (Mammoth Tank), attack vehicle (Humvee), Elite Forces (Commando), and every Weapon line (a sniper rifle names a weapon, not the Commando's job).
- **Step 3 comes before step 4**, and the rifle's reach is short, so most guns are long (see Range bands in the research notes). It settles these units before their strong-against text is read:
  - Rocket Launcher and SSM Launcher: siege. They fire far at the ground, their pages call them artillery, and the manual keeps the first behind other units.
  - Commando: marksman (a sniper rifle that reaches long).
  - Grenadier: siege, because its grenade is lobbed (BBDATA.CPP; the manual has it clear walls) and just reaches long. This looks odd for an all-purpose soldier: see the last bullet.
- **Roles step 4 and the roles.secondary drop rule read the same paragraph.** There are no separate strong-against or weak-against lines.
  - Strong: the unit is useful, effective or good at destroying a kind of target; it is used mainly against it; it kills, tears through, mows through or shines against it, or makes it suffer; or its major advantage is attacking it. A limit such as en masse or in packs keeps the target. When one sentence names two targets, the first wins a tie.
  - Weak: the unit dies against a kind of target, is vulnerable to it, or can be taken down or easily crushed by it.
  - Tanks, armor, armored units, vehicles and harvesters mean armour. Infantry, troops, humans, personnel and engineers mean infantry. Aircraft and airborne or aerial units, threats and assaults mean air.
  - No anti role: structures, base defences, walls, armament, weaponry, lone units, lightly armored targets, just about everything, a named unit (the Humvee against Attack Cycles) and a kind of weapon (explosives, flame).
  - What each paragraph gives, read literally:
    - Armour: Minigunner (en masse; weak: large tanks crush it), Rocket Soldier (then air), Medium Tank (weak: infantry in groups, aircraft), Orca, Recon Bike (harvesters, in packs; then air).
    - Infantry: Commando, Humvee, Flamethrower Infantry, Chem Warrior, Nod Buggy (weak: armour), Light Tank, Flame Tank, SSM Launcher, Apache (then armour, en masse).
    - Air: Rocket Launcher.
    - None: Grenadier, Engineer, Mobile Artillery, Mammoth Tank, Stealth Tank, Chinook, MCV.
  - The Stealth Tank's text says infantry and Guard Towers reveal it up close. That limits its cloak and is no weak point for the drop rule. Use it in countered_by.
  - The APC and the Harvester are good at crushing infantry. Both have their primary role before step 4, and no step of roles.secondary reads crushing. Put it in strengths. The APC's anti-infantry comes from its machine gun.
  - The Mammoth Tank's paragraph says it can shoot at aircraft in guard mode. That is an ability to hit, not a strong-against line, and it names no weapon. Only its missiles reach aircraft (CONST.CPP, BBDATA.CPP), and the [Mammoth tank](https://cnc.fandom.com/wiki/Mammoth_tank_(Tiberian_Dawn)) page labels them anti-infantry and anti-aircraft. That label, not the manual, gives those two roles at roles.secondary step 3. Step 5 makes the tank assault.
- **No step 4 bonus from the game data.** No warhead does more than full damage to any armour type (CONST.CPP, Warheads; the [damage table](https://cnc.fandom.com/wiki/Damage_Calculation_(Tiberian_Dawn))). The code doubles high-explosive damage to aircraft (COMBAT.CPP) but halves all damage to an aircraft in flight (AIRCRAFT.CPP), so the two cancel out and no weapon gets an anti-air bonus from them.
- **Shared units.** A paragraph printed for one side only counts for the shared entry (the APC, printed under GDI). Where both sides print the unit in different words (Minigunner, Engineer, Commando, Rocket Launcher), only what both say counts. The targets above are in both versions.
- **The stat lines are not band data.** The Armor and Range words often clash with the code. Take speed, sight and range from the code, and the armour class from the armour-class steps (research notes).
- **Not official.**
  - The wiki's `role` and `useguns` fields and its prose. A label they put on a weapon still counts at roles.secondary and can_target step 3.
  - StrategyWiki's unit pages (https://strategywiki.org/wiki/Command_%26_Conquer/GDI_units and https://strategywiki.org/wiki/Command_%26_Conquer/Nod_units). Most units there have a Strong vs. line, with no source given, and the build times are the Remastered Collection's. Cite them as kind guide; step 4 and the drop rule never read them. For the sources rule, StrategyWiki is the other established site.
- **When the literal reading looks wrong.**
  - Minigunner: its only strong-against target is armour, and its rifle fails anti-armour's requires. A unit never claims a role whose requires it fails. So leave anti-armour out, add a fit_note at roles that wants it, and go on to step 5 (assault).
  - Light Tank (anti-infantry, though its shells do little to soldiers) and Grenadier (siege): keep the result, add an uncertain entry at roles/primary, and report it as a rule problem.

## Game-wide mechanics

### Command & Conquer (Tiberian Dawn) (`cnc-td`)

Written in the batch R2 preparation, before any unit of this game was coded, and checked by a second researcher. Sources: EA's code for the original game (files in capitals are at https://raw.githubusercontent.com/electronicarts/CnC_Tiberian_Dawn/main/<FILE>), the Gold manual (scan and printed pages as under Official role lines) and the wiki pages linked below. All of it is about multiplayer, with or without AI players: the original has no skirmish mode ([Skirmish](https://cnc.fandom.com/wiki/Skirmish)).

- **Basic orders** (no pattern): every unit. Move, attack, stop, guard, force fire, force move, scatter, follow and team keys (manual, pages 32 to 34). There is no attack-move, patrol, stance, retreat or reinforce order. Two exceptions go in the unit's notes, never in abilities:
  - A player's Stealth Tank picks no target by itself while it stands idle. Under the guard key it does (FOOT.CPP, Greatest_Threat).
  - A player's Commando picks no target by himself, idle or on guard: he shoots only what the player points at (INFANTRY.CPP, Greatest_Threat).
- **No veterancy:** nothing ranks up ([Veterancy](https://cnc.fandom.com/wiki/Veterancy) starts with Tiberian Sun). No `earn-veterancy`, and no ability has source veterancy.
- **No garrisons** ([Garrisoning](https://cnc.fandom.com/wiki/Garrisoning) starts with Red Alert 2). Infantry go into buildings only for one-shot actions of their own, the Engineer's capture and the Commando's C4: record each on its unit.
- **Transports** (`carry-passengers` on the carrier, never on the riders): the APC and the Chinook, with five seats apiece for infantry of the same side (TECHNO.CPP; manual). Nobody fires out, so the seats are passenger-cargo. Each carrier has one passive for its seats (Paired entries).
  - When the APC dies, its riders get out if there is room (UNIT.CPP): on_death bail-out, basis in-game.
  - A destroyed Chinook takes its riders with it (AIRCRAFT.CPP): say so in on_death.notes.
  - An Engineer can take an empty enemy Chinook ([Engineer](https://cnc.fandom.com/wiki/Engineer_(Tiberian_Dawn)); INFANTRY.CPP). It is part of his capture ability and a weakness of the Chinook. In the original code the Commando can do it too, and is used up; the 2020 code took that away.
- **Crew survivors** (on_death, not an ability): when a crewed vehicle dies, one crewman gets out half the time, badly hurt: a Minigunner from an armed vehicle, a civilian technician from an unarmed one (UNIT.CPP, Take_Damage; the crew flags are in UDATA.CPP).
  - Every buildable vehicle has the flag except the APC. Code bail-out, basis in-game, cite the two files (or name them in an uncertain entry when the five slots are full), and say in on_death.notes that it happens only by chance.
  - Aircraft and infantry never leave a survivor, so they take the default from decision 3C, basis proposal.
- **Death blasts** (`death-blast`, basis in-game), on these units only:
  - Flame Tank: a big fire blast, next to its bail-out (UNIT.CPP).
  - Grenadier (small), Flamethrower Infantry and Chem Warrior: they always blow up when killed, but not when a vehicle crushes them (INFANTRY.CPP; DRIVE.CPP).
  - Not the SSM Launcher: with a missile loaded its explosion only looks bigger (UNIT.CPP; ADATA.CPP).
- **Every hit is a small blast** (COMBAT.CPP, Explosion_Damage). One routine spreads each hit over the cells around it and weakens it with distance: bullets fade almost at once, fire hardly at all within a cell. It spares only the shooter, not the shooter's side.
  - This is game-wide, so it gives no weapon the splash trait by itself. Set `splash` where the manual or a page says the weapon hurts an area: the Grenadier, Artillery, Rocket Launcher, Flamethrower Infantry and Flame Tank ([Minigunner](https://cnc.fandom.com/wiki/Minigunner_(Tiberian_Dawn)) page, on what splash kills him), the Chem Warrior and the SSM Launcher (manual). Leave it off guns, tank cannons and Dragon rockets, and off the Mammoth Tank's missiles and the Apache's gun unless a page you read says it.
  - A weapon with `splash` gets `friendly-fire` too.
- **Shots that stray** (no trait; use it in summaries and matchups). Armour-piercing shells, rockets, flames and gas scatter when aimed at a soldier. The Artillery's shell, the grenade, the Mammoth Tank's missiles and the Rocket Launcher's rockets always do (BULLET.CPP, Unlimbo; BBDATA.CPP). So tank guns and anti-tank rockets are poor against soldiers twice over: they often miss, and do a quarter of their damage.
- **Halting to fire** (no pattern). Infantry cannot shoot while walking (INFANTRY.CPP, Can_Fire), and a vehicle's shots stray while it drives (TECHNO.CPP, Fire_At). The Rocket Launcher, Artillery and SSM Launcher must also wait a while after each halt before they can fire (UNIT.CPP, Per_Cell_Process). That set-up runs by itself, so it is no deploy-anchor: record it in a fit_note at mobility/traits on those three.
- **Aircraft.**
  - In flight they take half damage (AIRCRAFT.CPP, Take_Damage). No pattern and no armour model: mention it in armour.notes of every aircraft.
  - Only a shot flagged anti-aircraft can be fired at a flying aircraft; any weapon can hit one on the ground (TECHNO.CPP, Can_Fire; flags in BBDATA.CPP). Flagged: the Dragon rockets (Rocket Soldier, Recon Bike, Stealth Tank, Orca), the Mammoth Tank's missiles, the Rocket Launcher's rockets, the Advanced Guard Tower's missiles and the SAM Site. The game does not split its fliers, so a flagged weapon lists low air and high air, and every other weapon lists neither.
  - The Orca and the Apache carry a fixed load and rearm only on a Helipad (AADATA.CPP; manual): resource `limited-ammo`, with the trip home left off. The Orca has six rockets in the code; the manual says five.
- **Repair at buildings** (no pattern; leave it off): the Repair Facility mends vehicles for credits ([Repair facility](https://cnc.fandom.com/wiki/Repair_facility)), and nothing buildable heals infantry. Only the Mammoth Tank mends itself, and only up to half (UNIT.CPP; manual): armour model self-repair on it alone.
- **Crushing** (mobility trait `crush`, not an ability): the crusher flags are in UDATA.CPP.
  - Crushers: the Light, Medium, Mammoth, Flame and Stealth Tanks, APC, Harvester and MCV. Not crushers: the Humvee, Buggy, Recon Bike, Artillery, Rocket Launcher and SSM Launcher.
  - Every enemy soldier can be crushed, the Commando included (IDATA.CPP). Force move orders it. The trait never decides a size.
  - In the original code crushers also run over the Recon Bike. The 2020 code turned that off, and the manual says vehicles cannot overrun each other. The original code counts: name it as a weakness of the bike, with an uncertain entry marked sources_disagree.
- **Going prone** (no pattern, no armour model): frightened infantry lie down once they stop. They then take half damage, and crawl if they move on (INFANTRY.CPP). Mention it in armour.notes only where it matters. Never code damage-reduction or evasive for it.
- **Tiberium fields** (no pattern): they slowly hurt every soldier who walks through, but not vehicles (INFANTRY.CPP). Only the Chem Warrior is spared: strengths, `immune:toxic`. It is not immune to fire, although the code books the harm as fire.
- **Damaged vehicles slow down** (no pattern): below half health they move at three quarters of their speed (DRIVE.CPP, Start_Of_Move). Leave it off; bands use full health.
- **Shroud and sight** (no pattern): there is no fog of war. A black shroud covers unexplored ground and never comes back once lifted ([Fog of war](https://cnc.fandom.com/wiki/Fog_of_war); SPECIAL.H has no option for it).
  - Every sight band is medium, basis proposal (registry sight_reference). Say in sensors.notes, in words, how far the unit lifts the shroud compared with the Minigunner. Aircraft lift none in flight and only a little when landed (AADATA.CPP, AIRCRAFT.CPP).
  - Scout can therefore never rest on long sight.
  - No weapon is off-screen through its unit's sight figure. The artillery tie-break cannot use that figure either: a gun is artillery only when a source shows it lobbing over cover.
  - The minimap needs a powered Communications Center or Advanced Communications Center (manual), so no unit has the radar trait.
- **Cloaking and detection.**
  - Only the Stealth Tank cloaks: `cloak`, a passive. It uncloaks to fire and when it crushes a soldier. Nothing can shoot at it while it is fully hidden. When nearly dead it recloaks only now and then (TECHNO.CPP; DRIVE.CPP; manual, page 55).
  - Every soldier, the Communications Center, the Turret, both guard towers and the Obelisk of Light make a cloaked enemy flicker into view when it moves into a cell beside them (FOOT.CPP, Per_Cell_Process; IDATA.CPP, BDATA.CPP). This is game-wide, so no unit gets the detector trait. The [Stealth](https://cnc.fandom.com/wiki/Stealth) page says base defences see it as far as they can shoot. Where the tank's counters rest on that distance, add an uncertain entry marked sources_disagree.
- **Capturing buildings** (`capture-structure`): the Engineer only. He takes a building outright, whatever its health, and is used up (INFANTRY.CPP; manual). He cannot take defences, walls or the Temple of Nod (BDATA.CPP). A vehicle or aircraft docked at the building goes with it. Say this in his ability summary.
- **Side-wide powers** (leave them off): the Ion Cannon and the Nuclear Strike, and the air strike, which multiplayer gives only through a crate. No power gives a unit a button, so no ability has source commander-power.
- **Leave off too:** crates (a unit that only a crate cloaks has no cloak), selling, Capture the Flag, the Visceroid that can turn up at the highest tech level, delivery by cargo plane, and the free Harvester or helicopter that comes with a Refinery or Helipad.

## Research notes

### Command & Conquer (Tiberian Dawn) (`cnc-td`)

Written in the batch R2 preparation, before any unit of this game was coded.

- **Which code decides.** EA has released two copies. The original game's code decides: https://raw.githubusercontent.com/electronicarts/CnC_Tiberian_Dawn/main/<FILE> (file names in capitals). Cite it as kind official. The 2020 Remastered copy is at https://raw.githubusercontent.com/electronicarts/CnC_Remastered_Collection/master/TIBERIANDAWN/<FILE>. Use it only for these differences, and name both versions in the unit's notes:
  - Only in the original: crushing vehicles run over the Recon Bike; the Chem Warrior runs from danger; the Commando can take an empty enemy Chinook; the Advanced Communications Center can be captured.
  - The Nuke Tank is only an example mod in the 2020 copy. It is not a unit of the game.
- **Research multiplayer at build level 7.** The host picks a level from 1 to 7, and it starts at 3 (NETDLG.CPP, DEFINES.H, GLOBALS.CPP). A unit needs its own level and its buildings (HOUSE.CPP, Can_Build). At 7 only the buildings gate. Name the unit's level in tier.basis, from IDATA.CPP, UDATA.CPP or AADATA.CPP. The manual's levels agree except for the Nod Buggy (manual 3, code 4).
- **The 24 units a player can build in multiplayer.**
  - Shared, nine: Minigunner, Rocket Soldier, Engineer, Commando, APC, Harvester, MCV, Rocket Launcher (the manual's MRLS), Chinook.
  - GDI, five: Grenadier, Humvee, Medium Tank, Mammoth Tank, Orca.
  - Nod, ten: Flamethrower Infantry, Chem Warrior, Recon Bike, Buggy, Light Tank, Flame Tank, Stealth Tank, Artillery, SSM Launcher, Apache.
  - Do not research: A-10, Cargo Plane, Gunboat, Hovercraft, Mobile Headquarters, Visceroid, civilians, dinosaurs.
- **What does not make a unit shared.** Faction follows what a side can build from its own buildings.
  - A captured factory goes on building its first owner's units (HOUSE.CPP, BUILDING.CPP). Say so in tier.basis, as for Red Alert 1.
  - Starting units ignore the sides: a GDI player can start with an SSM Launcher. Crates ignore them too.
- **Gates.**
  - Orca, Apache and Chinook: gate Helipad, t1. The pad needs only the Barracks or the Hand of Nod (BDATA.CPP, HOUSE.CPP), and it is the aircraft factory itself. In tier.basis, mention that the wiki labels it tier 2, that its lobby level is 6, and that the manual's tables (pages 43 and 61) also ask for the vehicle factory, which the code does not.
  - SSM Launcher: gate Obelisk of Light, t2. Nod builds it in multiplayer only. UDATA.CPP asks for the Advanced Guard Tower, and HOUSE.CPP lets an Obelisk count as one. The manual's table on page 61 names the Temple of Nod by mistake; its chart on page 60 and the [SSM Launcher](https://cnc.fandom.com/wiki/SSM_Launcher_(Tiberian_Dawn)) page name the Obelisk.
  - Shared units with a gate on each side: record the GDI building and name Nod's in tier.basis. The APC and the Harvester record the factory they come out of (Weapons Factory), not the Barracks or the Refinery.
  - Level 98 or 99 in the code's single-player column keeps a unit out of the campaign's build lists. It says nothing about multiplayer.
- **Two names are swapped in the code.** The SSM Launcher is UNIT_MSAM, data UnitSAM, INI name MLRS. The Rocket Launcher is UNIT_MLRS, data UnitMLRS, INI name MSAM. The wiki's internalname field repeats the INI names. Check a figure against the unit's weapon before you use it: the Honest John belongs to the SSM Launcher.
  - Other codes: E1 Minigunner, E2 Grenadier, E3 Rocket Soldier, E4 Flamethrower Infantry, E5 Chem Warrior, E6 Engineer (data object E7), RMBO Commando, JEEP Humvee, BGGY Buggy, BIKE Recon Bike, LTNK Light Tank, MTNK Medium Tank, HTNK Mammoth Tank, FTNK Flame Tank, STNK Stealth Tank, ARTY Artillery, HARV Harvester, ORCA Orca, HELI Apache, TRAN Chinook.
- **Armour class.** This game has no armour_map, so step 2 is skipped. The code's armour type (UDATA.CPP) and the manual's Armor word never decide it alone. Most infoboxes leave `armortype` blank. What the steps give:
  - Unarmoured: every soldier (no armour type in IDATA.CPP).
  - Light: Humvee, Buggy, Recon Bike, Orca, Apache and Chinook (step 4). Stealth Tank, Artillery, Rocket Launcher and SSM Launcher (step 5: less health than the Humvee, with the same armour type).
  - Medium: APC (step 4).
  - Heavy: Medium Tank and Light Tank (step 3). Mammoth Tank (step 4; it is t2, so not super-heavy). Flame Tank (step 5: the Light Tank's health and armour type). Harvester and MCV (step 5: half again the Medium Tank's health behind a softer armour type).
  - A light body with a cloak makes the Stealth Tank a raider at roles step 5.
  - The Recon Bike's armour type is the one buildings use, so fire hurts it at full strength. Record that as a weakness.
- **Damage types.** The bracket in the infobox and the warhead in the code are the same thing: SA is Small Arms, HE High Explosive, AP Armor Piercing. Map them with the damage_map, with these points:
  - **Named exception (step 3 under armament[].damage): the Chem Warrior's spray is toxic**, although its category is HE. The manual (page 53) calls it a Tiberium gas, and the chemical family allows only toxic.
  - The Apache's chain gun is HE, so it is explosive. Record the break with the machine-gun family in atypical.
  - The SSM Launcher's Honest John is fire.
- **Weapon families** (flags in BBDATA.CPP).
  - These home in: the Dragon rocket, the Mammoth Tank's missiles and the Rocket Launcher's rockets. Code guided-missiles with lock-on delivery.
  - The Honest John does not: rockets, projectile delivery.
  - The Artillery's shell and the grenade fly over walls: lobbed delivery.
  - The SSM Launcher's two missiles come back by themselves, but only while it stands still (UNIT.CPP). That is `magazine`, never limited-ammo.
- **Range bands.** The M16 reaches only two cells. So the M16, both flame weapons and the chem spray are medium, every other weapon is long, and none is short or off-screen unless a source says so. This is expected, not an error.
- **Rocket Launcher, minimum range.** Its wiki page claims one, and the manual says it cannot fight up close. The code's weapon table has none; its rockets only need a moment to arm (CONST.CPP, BBDATA.CPP). Leave the min-range trait off and add an uncertain entry marked sources_disagree.
- **Flamethrower Infantry.** Each hit that does not kill him does a little extra damage (INFANTRY.CPP, Take_Damage). Record it as a weakness.
- **Prices.** cost_band.raw is the list price. The free Harvester or helicopter that comes with a building does not change it.
- **StrategyWiki trap.** It says an Engineer can repair friendly buildings. The code has no such action (INFANTRY.CPP). Leave it out.
- **Page titles on the Command & Conquer Wiki.** Most are the unit's name with capitals, then (Tiberian Dawn). Exceptions:
  - Longer names: Armored Personnel Carrier, Chemical Warrior, Mobile Construction Vehicle, each with the suffix.
  - Small second word: Flame tank, Mammoth tank, Stealth tank, Communications center, each with the suffix.
  - No suffix: Repair facility.
