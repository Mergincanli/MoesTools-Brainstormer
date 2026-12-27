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
- **Renegade price errors on the wiki:**
  - The Airstrip page swaps the Light Tank and Flame Tank prices, and the Apache and Transport helicopter prices. The unit pages give Light 600, Flame 800 and Apache 900.
  - The Transport helicopter is 700 on the Weapons factory page but 900 on its own page.
  - The Barracks page lists the Grenadier as free but says in its text that the Rocket Soldier stays free.
- Free Renegade characters: record `raw` 0, which gives "very low".

## Speeds

- **TS:** Light infantry 5 comes from the wiki infobox only. I could not reach a copy of rules.ini to check it.

## Damage and armour maps

- **TS:** the warhead names are rules.ini names shown in the infoboxes. RailShot and RailShot2 are mapped to armour-piercing as a judgement call. Warheads I could not match to a clear meaning were left out: Super (the Obelisk), TankOGas, Organic, Shard, Slimer, RPG and Fire2.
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
- **No step 4 bonus from the game data.** No warhead does more than full damage to any armour type (CONST.CPP, Warheads; the [damage table](https://cnc.fandom.com/wiki/Damage_Calculation_(Tiberian_Dawn))). A shot flagged anti-aircraft gains strength when it reaches an aircraft: a third for the Dragon rocket, half for the others (BULLET.CPP). But an aircraft in flight takes only half of any damage (AIRCRAFT.CPP), so the net stays under full and no weapon gets an anti-air bonus. The doubled high explosive in COMBAT.CPP belongs to blasts on the ground and only meets a landed aircraft.
- **Shared units.** A paragraph printed for one side only counts for the shared entry (the APC, printed under GDI). Where both sides print the unit in different words (Minigunner, Engineer, Commando, Rocket Launcher), only what both say counts. The targets above are in both versions.
- **The stat lines are not band data.** The Armor and Range words often clash with the code. Take speed, sight and range from the code, and the armour class from the armour-class steps (research notes).
- **Not official.**
  - The wiki's `role` and `useguns` fields and its prose. A label they put on a weapon still counts at roles.secondary and can_target step 3.
  - StrategyWiki's unit pages (https://strategywiki.org/wiki/Command_%26_Conquer/GDI_units and https://strategywiki.org/wiki/Command_%26_Conquer/Nod_units). Most units there have a Strong vs. line, with no source given, and the build times are the Remastered Collection's. Cite them as kind guide; step 4 and the drop rule never read them. For the sources rule, StrategyWiki is the other established site.
- **When the literal reading looks wrong.**
  - Minigunner: its only strong-against target is armour, and its rifle fails anti-armour's requires. A unit never claims a role whose requires it fails. So leave anti-armour out, add a fit_note at roles that wants it, and go on to step 5 (assault).
  - Light Tank (anti-infantry, though its shells do little to soldiers) and Grenadier (siege): keep the result, add an uncertain entry at roles/primary, and report it as a rule problem.

### Command & Conquer 4: Tiberian Twilight (`cnc4`)

Written in the batch R2 preparation, before any unit of this game was coded, and checked against the sources by a second researcher. The official profiles were found after that check. The batch codes 11 units: Spartan, Refractor, Spanner, Firehawk, Engineer, Spider Tank, Avatar, Cyborg Commando, Black Hand, Hijacker and Scorpion Tank. Lines about other units are short.

- **Official text sits in two places.** Read them in this order:
  1. *The official unit profile, where there is one.* EA's old site gave some units a page with Designation, Role, Type and Speed lines and then a story. The wiki keeps exact copies on pages that end in /Profile. Cite them as kind wiki, with a note that they copy EA's site.
     - In the batch: [Refractor](https://cnc.fandom.com/wiki/Refractor/Profile), [Avatar](https://cnc.fandom.com/wiki/Avatar_(Tiberian_Twilight)/Profile), [Scorpion Tank](https://cnc.fandom.com/wiki/Scorpion_tank_(Tiberian_Twilight)/Profile), [Cyborg Commando](https://cnc.fandom.com/wiki/Cyborg_Commando_(Tiberian_Twilight)/Profile). The other seven have none.
     - The full list is in [this box](https://cnc.fandom.com/wiki/Template:Tiberian_Twilight_unit_profiles). A unit page links its profile only inside its background text, so it is easy to miss.
  2. *The manual* (https://store.steampowered.com/manual/47700), one short paragraph for every unit, on printed pages 14 to 26. Upgrades are on 26 to 33 and support powers on 34 to 39. It is the publisher's PDF: cite it as kind official. The copy-check cannot read a PDF, so check paraphrases by hand against its `pdftotext` output.
- **Roles step 1.**
  - With a profile, its Role and Type lines are the designation. The Cyborg Commando's Role line only says that it is secret, so treat him as having none.
  - Without a designation, the manual's paragraph is the official one-line description.
  - Either way, both texts count for roles step 4 and for roles.secondary.
- **Roles step 4: the counter table counts.** The manual rates each weapon category against each armour type (page 14). A Good rating for the main weapon's category is official text that calls the unit strong against that kind of target. Halo Wars 2's tooltip grades are read the same way.
  - Good ratings: Gun against Light; Cannon against Medium ground; Rocket against Medium air; Laser against Heavy and the Crawler; Blast against Reinforced.
  - Read the armour types as kinds of target: Light is infantry, Medium ground and Heavy are armour, Medium air is air. Reinforced (structures) and the Crawler name no kind, so Blast gives no anti role.
  - Poor marks a weak point for the drop rule of roles.secondary. Laser is Poor against Light, so a laser unit never gets anti-infantry. Gun is Poor against Heavy, so a gun unit never gets anti-armour from the table. Neutral does neither. The table's poor grade for lasers and cannons against buildings is for the Reinforced type only: basic gun turrets and the GDI bunker are Heavy until a bought upgrade reinforces them ([counter guide](https://www.gamereplays.org/commandandconquer4/portals.php?show=page&name=cnc4-counter-system-1)), so lasers beat those.
  - A target that the unit's own profile or paragraph names comes before the table.
  - The category of each unit's weapon is on the GameReplays class tabs (research notes). Their lines saying which weapon beats the unit's armour name a weapon, not a target, so they never drop a role.
  - The wiki's [damage types](https://cnc.fandom.com/wiki/Tiberian_Twilight_damage_types) page has Blast as strong and Cannon as poor against Light. That contradicts the manual's table. The table wins.
- **What this gives for the 11 units:**
  - Spartan: anti-armour. Its paragraph names no role; a cannon is Good against Medium ground (step 4).
  - Refractor: anti-armour. The Role line Anti-Heavy is no label or alias, but it is a strong-against line for armour (step 4). The profile only says that it can also fill in against aircraft. That is a hedge and gives no anti-air.
  - Spanner: support, for its repair beam (step 1).
  - Firehawk: siege. The manual has it carpet-bomb, a form of bomber (step 1), and bombs dropped from the air give the same at step 3. Anti-air is secondary, from the missiles.
  - Engineer: support, for his repairs (step 1). Skip the engineer role although he bears its name: he builds and takes over no structure, and a husk is a wrecked unit. No logistics either: every ground unit can carry crystals.
  - Spider Tank: anti-armour, from its laser (step 4).
  - Avatar: anti-armour, from the words anti-tank in its Role line (step 1).
  - Cyborg Commando: infiltrator, because the manual says he hijacks vehicles (step 1). Anti-armour is secondary, from the laser.
  - Black Hand: assault (step 5). No text names a role, and the flame gun is Blast. Holy Water bombs name a weapon that an upgrade adds, so they count for nothing at the primary role. Weigh anti-infantry (splash) and area-denial (burning ground) as secondary roles.
  - Hijacker: infiltrator, by name and by text (step 1).
  - Scorpion Tank: anti-armour. Multi-Role names no role; the laser decides (step 4). Disabler is secondary, for the claw grab.
- **Other units, if they are ever coded.** Sheppard: the manual's support means its dodge aura, so weigh buffer. Dozer, Slave, Scalpel, Conductor, Archangel and Medusa: support, for repairs. Rhino: siege, since the manual calls its deployed form artillery. The Falcon MLRS is a structure.
- **Not official:**
  - The wiki's `role` and `useguns` fields and its prose.
  - The GameReplays tabs. They look like copies of the in-game tooltips but do not say so. Cite them as kind guide.
  - The CNCNZ class pages. They repeat most manual paragraphs, but not all. Cite the manual instead.

### Command & Conquer: Renegade (`renegade`)

Written in the batch R2 preparation, before any unit of this game was coded, and checked by a second researcher.

- **Play names no jobs.** A buy button carries just a name, a price and a picture ([buy screen code](https://raw.githubusercontent.com/electronicarts/CnC_Renegade/main/Code/Commando/dlgcncpurchasemenu.cpp)).
- **Official text sits in three places.**
  1. The official website's entries, kept on [Renegade Files](https://cnc.fandom.com/wiki/Renegade_Files). Cite as kind wiki and note that it copies the official site. Only part of the roster has one.
  2. The [manual scan](https://static.wikia.nocookie.net/cnc_gamepedia_en/images/c/cd/Renegade_-_English.pdf/revision/latest), kind official. It has no entry per unit, but its weapon pages (PDF pages 10 and 11) give some weapons a use. The copy-check cannot read it: check by hand with `pdftotext`.
  3. The in-game EVA Data Link. No page read prints it. The wiki retells three entries: Hotwire as a tactical engineer for repair, capture and demolition ([Shai Aviv](https://cnc.fandom.com/wiki/Shai_Aviv)), Deadeye as a field sniper ([Dariel MacInnis](https://cnc.fandom.com/wiki/Dariel_MacInnis)), and only Patch's past ([Erich Wulfe](https://cnc.fandom.com/wiki/Erich_Wulfe)). Cite the wiki page and say it retells the in-game entry.
- **Manual class names** (PDF page 7): class lines called Engineers, Heavy Weapons, Minigunner and Specialists, and ranks called Boss, Special Forces, Officer and Enlisted. None gives a role: an Engineer here builds and takes over nothing.
- **Roles step 1** reads a unit's website entry as its official description. The entries, in our words (still apply the role tests):
  - Humvee: clears out soldiers and thinly armoured targets; explosives are its danger.
  - Buggy: a quick hit-and-run car against soldiers and thinly armoured targets.
  - MRLS: rockets from far off that wear down any unit; helpless up close; needs friends near.
  - Mammoth Tank: soaks almost anything and keeps firing at both dug-in and unarmoured foes; slow.
  - Flame Tank: burns through armour; soldiers and light vehicles have no chance; fixed guns. Its blowing up is likened to a small nuke, but nothing says it hurts others: no `death-blast`.
  - Stealth Tank: ambushes passing columns; up close the cloak shows flaws.
  - Engineer: disarms, sabotages and above all repairs. Repair is `support`. `engineer` needs structures built or taken over, which he never does.
  - Stealth Soldier: sets C4 unseen, or shoots an unwary sniper from behind.
  - Gunner: a life story that calls him a rocket soldier. Chem Trooper: carries the Tiberium sprayer and names no target.
  - Rocket Soldier: the fastest answer to a Flame Tank inside the base; short of ammunition. This is the campaign soldier. Multiplayer sells the Rocket Soldier Officer instead, who has no entry of his own.
  - Havoc, Mendoza, Mobius, Raveshaw and Sakura: life stories that name none of our roles. Sakura's stealth is background; her unit has no cloak. Sydney appears only inside Mobius's story.
  - A shared backstory of the Dead-6 squad calls Deadeye a sniper and marksman, Hotwire an electronics expert and Patch a grenadier. Patch is sold with a flechette gun, so read nothing into grenadier.
  - No entry of their own: Apache, Orca, Transport Helicopter, the APCs, Medium and Light Tanks, Artillery, the free classes, officers, Sydney, Deadeye, Hotwire, Patch, the Black Hand sniper and laser chaingunner, and the Technician.
- **Roles step 4** treats a use named for a unit's main weapon, on the website or in the manual, as official strong-against text.
  - Website: the rocket launcher fires anti-tank rounds; the chemical sprayer suits bunched troops; the shotgun, lone foes up close (no kind of target is named, so it gives no role at step 4); the sniper rifle thins base guards and gathers intelligence. The ion cannon and chaingun entries name no target.
  - Manual: the railgun (called Mass Driver there) against vehicles; the ramjet against material; flamethrower and chemical sprayer against people; remote C4 for structures; proximity C4 for moving targets; shotgun and Tiberium rifle good close up. The repair gun mends vehicles and base defences and also disarms.
- **Chemical sprayer on vehicles:** [its page](https://cnc.fandom.com/wiki/Venom_chemical_sprayer) says the in-game database rates it almost useless; the resist table and the character guide rate it usable. Record the disagreement on the Chem Warrior.
- **Not official:** the wiki's infobox role field and prose, and player guides. Some weapon pages reprint Westwood lore (Gizmo repair gun): say so in the source note.

### Command & Conquer 3: Tiberium Wars (`cnc3`)

Written in the batch R2 preparation, before any unit of this game was coded, and checked by a second researcher.

- **No type line.** A unit's in-game type and description sit in a string file EA did not release (the XML holds only `Type:` and `Desc:` keys). So roles step 1 reads the unit's manual paragraph.
- **Official text.** The manuals are kind official. The copy-check cannot read a PDF, so check those paraphrases by hand.
  1. [Kane's Wrath manual](https://static.wikia.nocookie.net/cnc_gamepedia_en/images/1/19/CC3KWpcMANfinal.pdf/revision/latest), with a text layer: the units new in Kane's Wrath, PDF pages 8 to 17, all but the Rocket Harvester.
  2. [Tiberium Wars manual](https://static.wikia.nocookie.net/cnc_gamepedia_en/images/5/51/Command_and_Conquer_3_Tiberium_Wars_Manual.pdf/revision/latest), an image scan: GDI units on PDF pages 16 and 17, Nod on 20 and 21, Scrin on 24 and 25. The [transcript](https://cnc.fandom.com/wiki/Command_%26_Conquer_3:_Tiberium_Wars_manual) stops after the GDI infantry.
  3. [Ultimate Collection manual](https://static.wikia.nocookie.net/cnc_gamepedia_en/images/8/8b/CCUC-CNC3-pcMANOLeUS.pdf/revision/latest): both games with a text layer, so the easiest to search. It never shipped, rewrites a few paragraphs (the Seeker's) and gets some requirements wrong (Annihilator Tripod, Devastator).
  4. [Intelligence Database](https://cnc.fandom.com/wiki/Intelligence_Database), kind wiki (note that it copies the in-game database): longer entries for most GDI and Nod units of Tiberium Wars and most Kane's Wrath additions. It has none for Titan, Wolverine, Mobile Repair Transport, Zone Shatterer, ZOCOM Orca, Reckoner, Mantis, Ravager or Mechapede, and of the Scrin units of Tiberium Wars it covers only the Mastermind and the Annihilator Tripod.
- **What each step reads.** Step 1 reads the manual paragraph. Step 4, roles.secondary and the drop rule read the manual and the database: the database often adds a target (the Stealth Tank's and Avatar's entries name armour).
- **Not official:** the wiki's infobox `role`, `useguns` and `usearmor` fields and its prose (a label on a weapon still counts at roles.secondary and can_target step 3), StrategyWiki, CNCNZ, and voice lines.
- **Step 1 names** (still apply each role's requires):
  - scout: Pitbull and Attack Bike (both detect stealth), Orca, Seeker (the 2007 manual only says it seems built for scouting, the reprint calls it well suited: keep scout and note both in uncertain).
  - Sniper Team: its name gives marksman and its reconnaissance training gives scout. Neither has a target, so step 3 decides: marksman.
  - Wolverine: called a scout, but speed 70 and sight 500 are both medium and it detects nothing, so scout's requires fail.
  - siege: Juggernaut, Specter, Behemoth, Vertigo (its name says bomber).
  - anti-armour: Missile Squad. anti-air: Mantis.
  - Shard Walker: names infantry and air defence; its air bonus picks anti-air.
  - raider: the Ravager is named, but 75 against 57 is only medium, so skip it.
  - transport: the GDI APC's paragraph names no role, and one squad seat fails transport anyway. The Reckoner is called an APC, which is no alias, but step 2 gives it transport (its gun is a dummy).
  - engineer: Engineer, Combat Engineer. infiltrator: Saboteur. logistics: harvesters.
  - Repairing buildings (Engineer, Saboteur, Assimilator) is not support, whose requires ask for repairing vehicles or soldiers.
  - The Rig's "heavy support" does not say repair or firepower: read no role from it. The mobile Rig has no weapon and no repair (commented out in `GDIRig.xml`); guns, repair drones and detector belong to its deployed Battle Base.
- **Database labels for roles.secondary step 1**, in our words: Venom, a scout; Zone Raider, a scouting unit; Beam Cannon, artillery; Flame Tank, anti-infantry; Slingshot, anti-air only. The 2007 manual's Mortars upgrade text (PDF page 19) gives the Pitbull scouting and anti-air.
- **Reading strong and weak text.** Infantry, squads, humans, flesh and enemy Engineers mean infantry. Vehicles, armour and walkers mean armour. Structures name no role, and neither does light armour (as for Tiberian Dawn).
- **Data bonuses** (XML `DamageScalar` lines on a stock main weapon):
  - Air: Gun Walker, Shard Walker and Raider Buggy guns (200%); Pitbull, Stealth Tank and Mantis rockets (150%).
  - Armour: Ravager shards (225%).
  - Not stock: the Attack Bike's 200% against air needs Tiberium Core Missiles; Mechapede segments and epic-unit hardpoints are added. Flame's 150% is against buildings only.
  - Extra damage written on the target's side (`GlobalData/Armor.xml`) hits particular units, such as rocket soldiers or the sonic tanks, not a kind of target: no step 4 role. Use it in matchups.
- **Text against data.** Stealth Tank: text names armour, only the data shows air, so anti-armour, then anti-air. Raider Buggy: text names infantry, so anti-infantry, then anti-air. Gun Walker: text names infantry and air, the bonus is air, so anti-air.
- **Subfaction copies** differ. A base paragraph counts for a copy only as far as the copy keeps what it describes (the Black Hand Commando has no stealth, its Specter no cloak). Compare the XML files too: of the three Raider Buggies, only the two subfaction ones detect stealth.

## Game-wide mechanics

### Command & Conquer (Tiberian Dawn) (`cnc-td`)

Written in the batch R2 preparation, before any unit of this game was coded, and checked by a second researcher. Sources: EA's code for the original game (files in capitals are at https://raw.githubusercontent.com/electronicarts/CnC_Tiberian_Dawn/main/<FILE>), the Gold manual (scan and printed pages as under Official role lines) and the wiki pages linked below. All of it is about multiplayer, with or without AI players: the original has no skirmish mode ([Skirmish](https://cnc.fandom.com/wiki/Skirmish)).

- **Basic orders** (no pattern): every unit. Move, attack, stop, guard, force fire, force move, scatter, follow and team keys (manual, pages 32 to 34). There is no attack-move, patrol, stance, retreat or reinforce order. Exceptions go in the weapon's summary, never in abilities (armed aircraft are a third one, see Aircraft):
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
- **Halting to fire** (no pattern). Infantry cannot shoot while walking (INFANTRY.CPP, Can_Fire). Nor can a vehicle that has no turret, or whose turret locks for the drive, while it is under a move order (TURRET.CPP, Can_Fire; flags in UDATA.CPP): the APC, the Recon Bike, the Stealth Tank, the Flame Tank, the Artillery, the Rocket Launcher and the SSM Launcher. The other armed vehicles fire on the move, but their shots stray while they drive (TECHNO.CPP, Fire_At). The Rocket Launcher, Artillery and SSM Launcher must also wait a while after each halt before they can fire (UNIT.CPP, Per_Cell_Process). That set-up runs by itself, so it is no deploy-anchor: record it in a fit_note at mobility/traits on those three.
- **Aircraft.**
  - In flight they take half damage (AIRCRAFT.CPP, Take_Damage). No pattern and no armour model: mention it in armour.notes of every aircraft.
  - Only a shot flagged anti-aircraft can be fired at a flying aircraft; any weapon can hit one on the ground (TECHNO.CPP, Can_Fire; flags in BBDATA.CPP). Flagged: the Dragon rockets (Rocket Soldier, Recon Bike, Stealth Tank, Orca), the Mammoth Tank's missiles, the Rocket Launcher's rockets, the Advanced Guard Tower's missiles and the SAM Site. The game does not split its fliers, so a flagged weapon lists low air and high air, and every other weapon lists neither.
  - None of them shows on the minimap at flight height: a flier leaves its cell (AIRCRAFT.CPP, AI) and the minimap draws only what stands in one (RADAR.CPP). Landed, or low in the climb or descent, it does show. The flag in AADATA.CPP that calls them invisible to radar is read nowhere. This is game-wide and they are plain to see on the screen, so no stealth trait: say it in sensors.notes.
  - An armed aircraft of a human player never picks a target by itself, and after a move order it lands where it was sent, where every ground weapon can reach it (AIRCRAFT.CPP). The first goes in the weapon's summary, the second in mobility.notes.
  - Speed ratios with the rounding of the flight code: Orca and Apache 5.38, Chinook 4.02.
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

### Command & Conquer 4: Tiberian Twilight (`cnc4`)

Written in the batch R2 preparation, before any unit of this game was coded, and checked by a second researcher. Sources: the manual (https://store.steampowered.com/manual/47700, printed pages), the wiki pages linked below and the GameReplays tabs (addresses in the research notes).

- **Leave off every unit** (no ability, no pattern):
  - Basic orders, control groups, guard and reverse move (manual, pages 10 to 12). A repair unit set to guard follows its charge and mends it.
  - Command points. They come back when a unit is lost or scrapped. Scrapping has its own key, which every unit shares.
  - The Crawler, each player's moving base: it builds the units and mends those close to it.
  - Capturing nodes, towers and huts by standing near them. Only ground units can.
  - Entering and leaving bunkers, buildings and carriers, the Eject All button included.
  - Support powers (manual, pages 34 to 39). None gives a unit a button.
  - The four common boosts (Range, Speed, Refire, Accuracy). They reach most Tier 1 units and a few Tier 2 ones, the Hijacker among them.
  - Random crates, an option of custom matches.
- **Carrying crystals** (universal pick-up key, no pattern): any ground unit can carry a Tiberium crystal home for upgrade points. The load slows it, weakens it, and stops its abilities, cliff jumps and burrowing ([GameReplays](https://www.gamereplays.org/commandandconquer4/portals.php?show=index&name=cnc4-gameinfo&tab=7138726)). The carrier can blow the crystal up and die with it: never code `self-destruct` for this. The Engineer is singled out as a good carrier: a strength.
- **Veterancy** (no `earn-veterancy`): every unit ranks up, and every rank toughens it. No self-repair armour model from rank. The sources disagree on when self-healing starts: Heroic in the manual (page 11), Elite in a developer's answer on the [game's page](https://cnc.fandom.com/wiki/Command_%26_Conquer_4:_Tiberian_Twilight).
  - Exception in the batch: a vehicle that the Cyborg Commando takes has top rank at once. Say so in his hijack ability.
- **Green and blue cores** (dropped by destroyed units). A green core gives a rank: leave it off. A blue core shows up only for the Offense class and gives each type its own change ([Blue Tiberium core](https://cnc.fandom.com/wiki/Blue_Tiberium_core)). Follow the Generals salvage rule:
  - A change of numbers goes in notes or in the weapon's summary. More barrels of the same gun count as numbers.
  - A new weapon, or one of another family, is an acquired weapon plus one triggered ability, both linking `leech-weapon-on-kill`.
  - In the batch every change is numbers: Refractor (damage, chance to reflect), Spider Tank (damage), Cyborg Commando (fire rate), Avatar (two more cannons), Scorpion Tank (damage). The other six get nothing special.
  - The Scorpion's sources disagree. The core page has the tail beam split to hit several enemies, which would be the prism family. The unit's own page and [GameReplays](https://www.gamereplays.org/commandandconquer4/portals.php?show=index&name=cnc4-gameinfo&tab=7013236) list only more damage. Follow those two, record no acquired weapon, and name the split in an uncertain entry marked sources_disagree.
  - Keep cores out of on_death.notes.
- **Directional armour** (armour model `directional`): every unit, soldiers and aircraft included. The manual says so for all units (page 12, Reverse Move box): hits from the side hurt more, and hits from behind most. Say in armour.notes that it is a rule of the game. The one source with figures is a GameReplays comparison of the Spartan and the Centurion ([Tip of the Week 23](https://www.gamereplays.org/commandandconquer4/portals.php?show=page&name=cnc-4-tip-of-the-week-23-spartan-centurion-unit-comparison)): there a shot from the side does a quarter more and one from behind half as much again.
  - Up to three models fit. Avatar: directional and zonal. Cyborg Commando: directional and self-repair (GameReplays, wiki). The other nine: directional alone.
- **No crushing.** A developer's answer on the game's page says vehicles do not run soldiers over. So no `crush` trait, and no immunity to it as a strength.
- **Cliffs.** Units with jump jets or hover gear cross cliffs on a plain move order (manual, page 11).
  - Jump jets (soldiers): mobility trait `leap` plus one passive ability that links `leap`, as for the StarCraft II Reaper. The pattern's ledge-hop variant is this case. A jump is never `climb`: that trait's coding rule says so.
  - In the batch: the Engineer only. His mobility is `foot`, not jetpack: the suit only takes him over cliffs, and he does what only ground units can do (capture, carry crystals).
  - Hover vehicles (none in the batch): `climb`, whose coding rule names hover thrust, with the break recorded in atypical.
  - Burrowed units cross cliffs too. Put that in the burrow summary, with no `leap` or `climb`.
- **Burrowing** (`burrow`): Spider Tank and Scorpion Tank. Each gets the mobility trait, one toggle ability and a burrowed mode. A burrowed unit is unseen unless detected, takes less damage and moves slower (manual, page 11). It must surface to attack ([Tip of the Week 15](https://www.gamereplays.org/commandandconquer4/portals.php?show=page&name=cnc-4-tip-of-the-week-15-one-percenters-21-30), point 24): say in the mode's summary that its weapon is silent below. No page read says whether the Laser Web holds from below: leave that open in an uncertain entry.
- **Stealth** (`cloak`): in the batch only the Cyborg Commando, and only after the Infiltration Module is bought: a passive, source upgrade. Stealthed units show when they fire. Cloak gives no stealth sensor trait.
- **Detection** (sensor trait `detector`): the Engineer and the Spanner. Inside a building the Engineer stops detecting ([stealth guide](https://www.gamereplays.org/commandandconquer4/portals.php?show=page&name=cnc-4-guide-stealth-guide-part-one-stealth-detection&st=2)): sensors.notes.
- **Husks.** Six units leave a wreck that an Engineer can claim ([Husk](https://cnc.fandom.com/wiki/Husk)): Mammoth, Mastodon, Rhino, Avatar, Widow and Aftershock. On_death wreck, basis in-game. In the batch: the Avatar only. The Refractor leaves none.
  - The Engineer's claim is `recover-wreck`, an active ability, source innate.
  - The bought Backup Systems upgrade lets a husk mend itself and stand up again. It is bought for the whole side, so it goes in the Avatar's on_death.notes, not in outcomes or abilities. The husk stands up once it has mended completely (manual, the Avatar's page, GameReplays). Only the [upgrade's page](https://cnc.fandom.com/wiki/Backup_systems) says how healthy the risen unit is: half. The pages do not clash. The husk can be destroyed or claimed before that.
- **Default deaths.** Everything else follows decision 3C. A falling aircraft hurts what it lands on, but that is not `death-blast`.
- **Fire on the ground.** Flames leave burning ground, and flames that cross make a firestorm (manual, page 10). Give the Black Hand's flame gun the `zone` trait and put the firestorm in the summary.
- **Halting and missing** (no trait, no note): laser units must stop to fire ([Scorpion Tank](https://cnc.fandom.com/wiki/Scorpion_tank_(Tiberian_Twilight)), Game unit). Cannons often miss while the shooter or the target moves; rockets miss moving targets. Accuracy Boost cures this at Tier 1 only, so the Avatar keeps missing. Use it in weaknesses and matchups.
- **Repairing** (`repair-allies`): Engineer and Spanner in the batch. The Engineer cannot mend aircraft; the Spanner mends air and ground. Medical Training heals soldiers inside a vehicle or building: name it in the Black Hand's armour.notes.
- **Friendly fire:** none as a rule. Set the trait only where a page says that a weapon hurts its own side.
- **Bought class upgrades** (source upgrade) that add a button, a weapon or a cloak are recorded on the unit.
  - In the batch: Mirror Plating (Refractor), Weapon Dampeners (Spanner), Infiltration Module (Cyborg Commando), Dark Armaments (Black Hand), Data Worm (Hijacker).
  - No page says whether units already on the field get them. As for Halo Wars 2, do not link `upgrade-in-field`; add an uncertain entry at the ability instead.

### Command & Conquer: Renegade (`renegade`)

Written in the batch R2 preparation, before any unit of this game was coded, and checked by a second researcher. All of it is multiplayer C&C mode at default server settings. Sources: the manual and the wiki, the [character guide](https://steamcommunity.com/sharedfiles/filedetails/?id=3185233799) and [vehicle guide](https://steamcommunity.com/sharedfiles/filedetails/?id=3182484495) (one author, so one witness), and EA's released code (file paths below are under https://raw.githubusercontent.com/electronicarts/CnC_Renegade/main/Code/).

**Leave off every unit** (no weapon, no ability):

- **Moving and using** (no pattern): walking, running, crouching, jumping, ladders, and the use key for vehicles and terminals (manual).
- **Automatic pistol** (no pattern) **and one timed C4** (`throw-explosive`): every character has both (character guide; unit infoboxes).
  - Hotwire and Technician carry a second timed C4: name it in strengths. Sources split: two in the guide, on the [Technician](https://cnc.fandom.com/wiki/Technician_(Renegade)) page and in the Hotwire page's multiplayer text; one in the Hotwire infobox and on both infantry buildings' pages. Use two and record it.
- **Superweapon beacon** (`bombard-area`): any character can buy one and keeps it after changing class. Arming needs standing still, and a broken-off arming gives it back. Only repair guns disarm it. It wrecks nearby buildings, and on the enemy pedestal it wins the match, a server option that is on by default (Combat/beacongameobj.cpp; manual; [C&C mode](https://cnc.fandom.com/wiki/Command_%26_Conquer_mode)). Sources differ on the countdown: quote none.
- **Buying and refills** (no pattern): terminals sell characters, vehicles and beacons, even in a wrecked building, and refill a soldier's health, armour and ammunition free. Never a vehicle's (Commando/vendor.cpp).
- **Pick-ups and crates** (no pattern): health and armour pick-ups serve the soldier who touches them. Touched by a vehicle, they fill the driver's own bars (Combat/powerup.cpp).
- **No veterancy, garrisons or side-wide powers.** No `earn-veterancy`; a rank name such as Officer is a class.

**Code on the units:**

- **Other charges are weapons, not abilities.** They are picked with the number keys and used with the fire button (manual, PDF pages 10 and 11).
  - Engineer: 2 remote C4, a secondary weapon, family explosives, delivery place, `throw-explosive` (as Red Alert 3's Tanya).
  - Hotwire and Technician: the same entry, and 6 proximity C4 as a second entry with `lay-mines`.
- **Repair** (`repair-allies`): Engineer, Hotwire and Technician only. The repair gun is a repair-tool weapon, their primary. It mends soldiers, vehicles and buildings and defuses C4 and beacons (say so in its summary). Hotwire's and the Technician's works twice as fast and reaches further.
  - Roles: `support` for all three; their charges do not make them fighters. The Engineer gets it at step 1. For Hotwire and Technician it is step 2 (the job is the repair gun's), with an uncertain entry, since step 2 speaks of a tool as the only weapon.
- **Armour bar: `charge-shield`** on every character and vehicle with armour above 0. It is a second gauge beside health (manual, PDF page 9). It takes a share of each hit until empty and does not fill by itself; an item or a station fills it (Combat/damage.cpp). That is what the model's words ask, so `flat-pool` (only when nothing else fits) is out. The bar never lifts the armour class.
  - Soldiers refill it from vests, terminals and friendly repair guns.
  - Vehicles refill it only from repair guns (health first, then armour) and from the repair facility on some maps ([StrategyWiki](https://strategywiki.org/wiki/Command_%26_Conquer:_Renegade/Multiplayer)).
  - Add `self-repair` to the Mammoth Tank. It restores health, never armour ([Mammoth Tank](https://cnc.fandom.com/wiki/Mammoth_tank_(Renegade))), and by the vehicle guide it starts below half health.
- **Head hits: `weak-point`** on every character, on no vehicle. The guides report far more damage from a head hit, and the coding rule asks for a spot the shooter must aim at. Say in armour.notes that every soldier has it, and cite a guide. The Chem Warrior's big domed helmet is easier to hit: a weakness.
- **When a unit dies** (`on_death`, basis in-game):
  - Characters: `respawn`.
  - Vehicles: `pilot-eject`. The driver or pilot comes out of the wreck unhurt as the fighter they bought and can take another vehicle, which is what that word's coding rule describes.
  - APCs and Transport Helicopter: also `bail-out`, for the riders, who are other people.
  - on_death.notes: everyone aboard gets out unhurt, from aircraft too (Combat/vehicle.cpp; Combat/soldier.cpp).
  - Chem Warrior: `respawn` and `death-blast`. The wiki says the Tiberium supply blows up and hurts those near ([Chemical warrior](https://cnc.fandom.com/wiki/Chemical_warrior_(Renegade))). One sentence only: add an uncertain entry. No other page read gives a unit a death blast.
- **Running over** (trait `crush`, not an ability): a vehicle moving fast enough kills enemy soldiers it hits, never friends (Combat/soldier.cpp). Code `crush` on ground vehicles of medium size or bigger.
- **Cloaking** (`cloak`, passive): the Black Hand stealth soldier and the Stealth Tank only. No `stealth` sensor trait. They are unseen until someone is close. Firing shows them for 5 seconds, damage makes them shimmer, and badly hurt ones flicker (below a quarter health in the code). Enemy radar does not show them while cloaked. GDI's towers see through it: the Advanced Guard Tower while it has power, and the small [guard tower](https://cnc.fandom.com/wiki/GDI_guard_tower_(Renegade)) without a power plant ([Stealth soldier](https://cnc.fandom.com/wiki/Stealth_soldier_(Black_Hand)); Combat/smartgameobj.cpp, radar.cpp). No unit for sale is a detector. The Stealth Tank still leaves tracks and engine noise ([its page](https://cnc.fandom.com/wiki/Stealth_tank_(Renegade))): a weakness.
- **Friendly fire** is off by default: no weapon takes `friendly-fire`.
- **Tiberium and suits** (resist table on [Renegade weapons](https://cnc.fandom.com/wiki/Renegade_weapons)):
  - Tiberium fields hurt soldiers who walk in them. The Chem Warrior is unharmed there and takes very little from Tiberium weapons: strength `immune:toxic`.
  - The Flamethrower's fire suit takes a tenth of flame damage: strength `immune:fire`.
  - The Chem Warrior's page calls him weak to fire, but the table gives flame its normal effect on his suit. Code no fire weakness and add an uncertain entry.

**Vehicles:**

- **Boarding and theft** (no pattern): any soldier boards a vehicle that holds no enemy. An empty one belongs to nobody, so no `hijack-vehicle` (Combat/vehicle.cpp). A new one is locked to its buyer for about half a minute. An empty Stealth Tank is visible. Nobody takes over a building in multiplayer: no `capture-structure`, although Hotwire's retold entry speaks of capturing.
- **Seats** (vehicle guide, infoboxes):
  - One (`solo`): Apache, Orca, Stealth Tank.
  - Two (`driver-gunner`): every car, tank and artillery vehicle.
  - APCs: driver, gunner and 2 riders (`driver-gunner`).
  - Transport Helicopter: pilot and 3 riders, no gun (`solo`).
- **Who fires:** put the gun on seat `gunner`, solo fallback `full-control`, because docs/fields.md and docs/vocabularies.md name Renegade as the case of a gun that passes to the driver only when the gunner seat is empty; the manual (PDF page 9) says the same. Say in crew.notes that the released code, by default, lets the driver keep the gun until they allow a second player to take it: a server option (DriverIsAlwaysGunner, Commando/gamedata.cpp; Q key since [patch 1.012](https://cnc.fandom.com/wiki/Renegade_patch_1.012)).
- **Riders** cannot shoot: passenger-cargo seats and one `carry-passengers` on the carrier (manual, PDF page 9).

**Also:**

- **Radar** (no trait): by default every player's radar shows nearby units of both sides, cloaked enemies aside. No unit takes `radar`.
- **Buildings:** every gun does at least a little damage from outside, so can_target includes structures. The Master Control Terminal inside takes far more, and C4 works best there (manual; Combat/building.cpp). By the character guide, grenades hurt the outer walls more than the terminal, and the Grenadier is the one free soldier able to bring a building down alone.
- **Money and caps:** the team shares harvester income, and players earn from damage, kills and repairs (no bought unit takes `gather-resources`). A server option caps a team's vehicles (8 by default, harvester aside). No type has a cap of its own: availability `open`, heroes included.

### Command & Conquer 3: Tiberium Wars (`cnc3`)

Written in the batch R2 preparation, before any unit of this game was coded, and checked by a second researcher. It covers Kane's Wrath 1.02 skirmish and multiplayer. "XML" is EA's released data (research notes).

- **Basic orders** (no pattern): move, attack, attack move, assault move, reverse, force move, force attack, formation move, stop, scatter, waypoints, rally points, four stances ([Stance](https://cnc.fandom.com/wiki/Stance)) and Return to Airfield. None is an ability. There is no retreat or reinforce order. A unit's other buttons are its own abilities.
- **Veterancy** (`earn-veterancy`): units gain three ranks from the damage they deal, or from crates ([Veterancy](https://cnc.fandom.com/wiki/Veterancy)).
  - Never rank (XML `GlobalData/ExperienceLevels.xml`): Nod and Scrin harvesters, all MCVs, Surveyor, Emissary, Explorer, GDI and ZOCOM Engineers, Assimilator, Fanatics, Cultists, Ox, Carryall. GDI-side harvesters do rank. Fanatics and Cultists say so in weaknesses, unarmed units in notes.
  - Rank effects stay off; bands use the unranked unit. Elite is +25% damage and +40% health. Heroic adds health, double fire rate and self-healing, but in the data no damage over elite (the manual says it hits harder: data wins). Leave out the extra speed and range the wiki claims.
  - Black Hand flame units arrive veteran and Black Hand Commandos heroic: say so in notes.
- **Suppression** (no pattern, not an armour model): human infantry under heavy fire go prone, slower and harder to hurt ([Infantry Suppression](https://cnc.fandom.com/wiki/Infantry_Suppression)). Never suppressed in the data: Zone Troopers, Zone Raiders, Awakened, Enlightened, Scrin infantry, Confessors and the Confessor Cabal. The manual and page add Fanatics, but the data lets them be suppressed (as hard as Grenadiers): uncertain. Cover near objects is also off. Mention in armour.notes where it matters. The Confessor Cabal and Purifier suppress enemies and steady allies: record that on them.
- **Garrisons** (`carry-passengers` on the building, which is not researched; nothing on the riders): up to three squads fire out of a civilian building ([Garrisoning](https://cnc.fandom.com/wiki/Garrisoning)). Zone Troopers, Zone Raiders, Shock Troopers, Disintegrators and Ravagers cannot (XML `BaseObjects/BaseCivilianStructure.xml`). The page also bars Mastermind, Prodigy and Assimilator: uncertain.
  - A weapon that clears a garrison says so in its summary (flame weapons, Grenadier grenades and the like).
- **Transports** (enter, leave and unload are universal keys). One transport slot holds one squad, so count seats in squads and give the soldier number in crew.notes. A one-squad carrier never gets the transport role.
  - APC, Hammerhead, Mobile Repair Transport, Heavy Harvester, Behemoth: one squad, firing from inside: `passenger-sets-weapon`, no passenger weapon entries. Riders die with the carrier.
  - Reckoner: two squads, three once deployed; riders fire only when deployed: `passenger-sets-weapon`. It deploys by button, or once when it takes a killing blow. The XML lets riders out alive when it dies, the wiki says they die: XML wins, uncertain.
  - Epic units (MARV four, Redeemer two, Eradicator three): infantry go in for good and become turrets: `passenger-sets-weapon`.
- **Call for transport** (off; pattern wanted: call an airlift for yourself): for a fee, most infantry and lighter vehicles on the GDI side, and Nod's and its Marked subfaction's, can summon a V-35 Ox or Carryall ([Call for transport](https://cnc.fandom.com/wiki/Call_for_transport)). Black Hand, Scrin, heavy units, harvesters, MCVs and aircraft cannot; `GlobalData/LogicCommandSet.xml` shows who has the button. Manuals list it for the Shadow Team and Heavy Harvester, the XML does not. The two carriers come only this way and are not researched.
- **Repair and rearming** (no pattern): repair drones from vehicle and air buildings, and other healing buildings, stay off and are never self-repair. The Mobile Repair Transport and the Rig's Battle Base carry their own: `repair-allies`. Orca, ZOCOM Orca, Firehawk and Vertigo fly home to reload (`limited-ammo`); the Hammerhead does not.
- **Husks** (on_death `wreck`): Juggernaut, Behemoth, Avatar (Marked of Kane's too), Purifier and both Scrin tripods (Annihilator, Reaper) leave one. It decays, and heavy or epic units can crush it ([Husk](https://cnc.fandom.com/wiki/Husk)). Titan, Gun Walker, Redeemer, Eradicator and Mechapede leave none.
- **Engineers** (not game-wide): Engineer, Combat Engineer, Saboteur and Assimilator take enemy buildings (`capture-structure`) and husks (`recover-wreck`), and repair friendly buildings and bridges. Record it on each.
- **Crushing** (mobility trait `crush`): a unit runs over any whose crushable level is below its own crusher level (XML `CrusherInfo`). Most ground vehicles crush basic infantry.
  - No trait: APC, Pitbull, Wolverine, Mobile Repair Transport, Attack Bike, Raider Buggy, Beam Cannon, Seeker, Explorer, Scrin harvester. Mechapede: its parts and body disagree; leave it off, uncertain.
  - Heavy crushers (Mammoth, Juggernaut, Behemoth, Titan, Avatar, Purifier, both tripods) also flatten ordinary vehicles, main tanks included, and heavy infantry. Titans slow while doing so and cannot crush each other. Epic units flatten all but epics. Dozer Blades raise the Scorpion and Reckoner one level: notes.
  - Heavy infantry (Zone Troopers, Zone Raiders, Enlightened, Shock Troopers, Ravagers) are safe from ordinary vehicles: say so in armour.notes.
  - Only epic units can crush Commandos, Mastermind, Prodigy, Buzzers, Scrin harvesters and the Drone Ship: strength `immune:crush`, with that exception in the reason (as Generals).
  - A crusher smaller than medium still gets the trait, with the size break in atypical.
- **Armour facing** (armour model `directional`): read the unit's armour set in XML `GlobalData/Armor.xml`. Side 110% and rear 150% (Titan 110 and 120, MARV 100 and 125) means directional, walkers included. No side or rear lines: harvesters, Attack Bike, Seeker, Corrupter, Wolverine, Nod MCV, Emissary, Drone Ship, all aircraft. The Nod-side Commando and Saboteur have them although the manual speaks of vehicles: code it, uncertain. Mechapede: none in the XML, 110 and 150 in the infobox: XML wins, uncertain.
- **Tiberium** (off): fields hurt infantry except Scrin, Zone Raiders, Zone Troopers and Tiberium Troopers: strength `immune:toxic` on those. Protection from an upgrade is notes. Healing that Scrin get from Tiberium goes in armour.notes, not self-repair.
- **Upgrades**: bought at a building, one reaches every unit of its type at once, fielded ones too: `upgrade-in-field` (Paired entries). An upgrade that only changes numbers is notes.
- **Support powers** (off; none gives a unit a new button, so never source commander-power). Call-ins add no unit to research. That includes the Scrin Mothership, which is summoned at the Signal Transmitter, not built ([Mothership](https://cnc.fandom.com/wiki/Mothership)). A power that only changes numbers, such as the [Railgun accelerator](https://cnc.fandom.com/wiki/Railgun_accelerator), is named in the weapon's summary.
- **Stealth and detection** (per unit): `cloak`, and the stealth and detector traits. Cover from a Cloaking Field or Disruption Tower is no cloak of the unit's. A cloak bought by upgrade (the Vertigo's pods) is an upgrade ability.
- **EMP** (per unit): each EMP weapon or button links `disable-machine`: Grenadier EMP grenades (upgrade), the Raider Buggy's EMP Burst (upgrade), the EMP Blast of the Awakened and Enlightened. Shields against EMP from upgrades are notes.
- **Mind control**: since patch 1.02 it cannot take epic units or Commandos ([patch 1.02](https://cnc.fandom.com/wiki/Kane%27s_Wrath_patch_1.02)): strength `immune:mind-control`.
- **Build limits**: availability unique for the GDI Commando, the Nod and Marked of Kane Commandos, the Mastermind and the Prodigy; limited for the Black Hand Commando (two) and the epic units (XML `MaxSimultaneousOfType`).
- **Fog and sight**: skirmish has fog of war, so sight bands come from figures. Nothing depends on power or a relay. Crates are off.

## Research notes

### Command & Conquer (Tiberian Dawn) (`cnc-td`)

Written in the batch R2 preparation, before any unit of this game was coded.

- **Which code decides.** EA has released two copies. The original game's code decides: https://raw.githubusercontent.com/electronicarts/CnC_Tiberian_Dawn/main/<FILE> (file names in capitals). Cite it as kind official. The 2020 Remastered copy is at https://raw.githubusercontent.com/electronicarts/CnC_Remastered_Collection/master/TIBERIANDAWN/<FILE>. Use it only for these differences, and name both versions in the unit's notes:
  - Only in the original: crushing vehicles run over the Recon Bike; the Chem Warrior of a computer player runs from danger (for a human player's soldier the code cancels the run unless a hidden setting is on, so record no ability); the Commando can take an empty enemy Chinook; the Advanced Communications Center can be captured.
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
- **Settled after the opening check and the first four jobs** (27 December 2026). They hold for every unit of this game.
  - **Wording in EA's code is wording in a source**, so it can label a weapon (can_target step 3 counts any wording in any source). DEFINES.H describes the TOW missile that the Dragon launcher fires as anti-vehicle, BULLET.CPP speaks of anti-tank missiles, and TECHNO.CPP calls every weapon with the aircraft flag anti-aircraft. So the Dragon rockets support anti-armour and then anti-air at step 3 of roles.secondary, on every unit that carries them. Add an uncertain entry at roles/secondary that names the files. A flag alone, with no such wording, only says what a weapon can hit.
  - **Naval:** the game has boats, the Gunboat and the Hovercraft, though only in campaign missions. The coding rule of naval makes no exception for that, so every weapon that lists ground vehicles lists naval too. Say in an uncertain entry at can_target that no multiplayer side builds a boat.
  - **Soldiers do not resist high explosive or fire.** Both do seven eighths of their damage to a soldier, more than to most vehicle armour, and the comments beside the table call high explosive good against infantry (CONST.CPP). So their splash gives anti-infantry.
  - **The deployed MCV** follows the Planetary Annihilation Commander and the Iron Harvest Engineer: its build menu is three abilities, one each for buildings, defences and walls, and the last two give area-denial at step 2, as buttons that every copy has once it is deployed. It never packs up again, so it does not take deploy-anchor (that trait expects packing up and the pattern deploy-siege-mode): a fit_note says so. Its unpacking takes cooldown per-life.
  - **A weapon in the primary slot that cannot fire on the move** has no trait for it: put it in the weapon's summary and in weaknesses. There it hangs on mobility:foot for soldiers and on the weapon's mount for vehicles and aircraft.

### Command & Conquer 4: Tiberian Twilight (`cnc4`)

Written in the batch R2 preparation, before any unit of this game was coded.

- **Which version.** Patch 1.03. The manual is launch text, and the patch notes are incomplete (1.02 changed the Reckoner's riders without saying much else). Read each unit's own page for patch remarks.
- **Pages to use.**
  - Wiki titles: [Spartan tank](https://cnc.fandom.com/wiki/Spartan_tank), [Refractor](https://cnc.fandom.com/wiki/Refractor), [Spanner](https://cnc.fandom.com/wiki/Spanner), [Firehawk](https://cnc.fandom.com/wiki/Firehawk_(Tiberian_Twilight)), [Engineer](https://cnc.fandom.com/wiki/Engineer_(Tiberian_Twilight)), [Spider tank](https://cnc.fandom.com/wiki/Spider_tank), [Avatar](https://cnc.fandom.com/wiki/Avatar_(Tiberian_Twilight)), [Cyborg Commando](https://cnc.fandom.com/wiki/Cyborg_Commando_(Tiberian_Twilight)), [Black Hand](https://cnc.fandom.com/wiki/Black_Hand_(Tiberian_Twilight)), [Hijacker](https://cnc.fandom.com/wiki/Hijacker_(Tiberian_Twilight)), [Scorpion tank](https://cnc.fandom.com/wiki/Scorpion_tank_(Tiberian_Twilight)). The Spanner and Hijacker pages are stubs.
  - Upgrades with a page: [Weapon dampeners](https://cnc.fandom.com/wiki/Weapon_dampeners), [Data worm](https://cnc.fandom.com/wiki/Data_worm), [Backup systems](https://cnc.fandom.com/wiki/Backup_systems). Supersonic Thrusters, Mirror plating and Mirror coat have none.
  - GameReplays tabs, one address with a number at the end: https://www.gamereplays.org/commandandconquer4/portals.php?show=index&name=cnc4-gameinfo&tab=7012792 is GDI Offense. The others: 7012822 GDI Defense, 7012839 GDI Support, 7013236 Nod Offense, 7013270 Nod Defense, 7013298 Nod Support, 7013561 upgrades, 7133222 prices and tiers. They give price, tier, health, armour word, weapon category and buttons, but never speed, sight or range.
  - CNCNZ's GDI Support and Nod Offense pages answer with a bot check. Leave them alone.
  - Do not cite the wiki's Tiberium core page: it is about Kane's Wrath.
- **Tier and price.**
  - Take the tier from the unit's Tier number. The wiki's Rank is the player's account level: name it in tier.basis only.
  - In command points: 3 is low, 6 medium, 10 high.
  - Availability: the Cyborg Commando is unique (one alive per player). The rest are open.
- **Armour class.**
  - The armour_map reads the armour word on the GameReplays tabs. Light: Spanner, Engineer, Spider Tank, Cyborg Commando, Black Hand, Hijacker. Medium: Scorpion Tank. Medium Aircraft, which is light: Firehawk. Heavy: Refractor, Avatar.
  - **Named step up to heavy:** the four Medium battle tanks, Hunter, Avenger, Sheppard and Spartan. The first two set the price anchor; the wiki calls the other two main battle tanks as well.
  - Refractor and Avatar are Tier 3, so check A (body size) can still make them super-heavy.
- **Armour words in matchups** (settled in the merge pass, 27 December 2026). A link that rests on the counter table follows the armour_map, and its reason names the game's word: Medium ground is `armour-class:medium`, Heavy is `armour-class:>=heavy`. Medium air stays `class:aircraft`, as on the Firehawk: its armour class here is light, which soldiers share.
  - The named step up parts the four battle tanks from their word. The first link misses them; the second takes them in, although a laser is only middling against them. Keep the link and say so in an uncertain entry at it.
  - `class:vehicle` stands only where a page names tanks or vehicles in general as the unit's prey: the Avatar, by its profile. The Spartan keeps `armour-class:medium`: the other battle tanks are in its countered_by, and matchups rule 6 lets the same enemy stand in both lists only for different situations.
- **Damage types.** The damage_map covers the categories. **Named exceptions (step 3 under armament[].damage):**
  - Fire: flame weapons and fire bombs (Black Hand, Flame Tank, Salamander, Vertigo, Leviathan, the Slave's mines).
  - Sonic: Shockwave, Rhino, Mastodon and the Zone Raider's bombs. Electric: High Confessor, the Conductor's electrolysis. Toxic: Marauder, the Tiberium clouds of Specter and Aftershock. Emp: the Conductor's grenades, the Dozer's mines, the Medusa's rocket.
  - The Firehawk's bombs are not on this list: they stay explosive. Its wiki infobox calls them incendiary, but the text of the same page gives fire bombs to the Vertigo as a difference, and GameReplays lists them on the Vertigo only. Add an uncertain entry marked sources_disagree.
  - Rocket maps to armour-piercing, yet here it is the anti-aircraft category. Never read it as proof of anti-armour.
- **What a weapon can hit.** GameReplays marks the Spartan, Avatar and Black Hand as able to attack ground units only: leave air out. The lasers (Refractor, Spider Tank, Cyborg Commando, Scorpion Tank) and the Firehawk's missiles reach aircraft. The game does not split its fliers, so list low air and high air.
- **Lasers pierce.** A GameReplays tip says that a laser also hurts every enemy on the straight line between the shooter and its target ([Tip of the Week 15](https://www.gamereplays.org/commandandconquer4/portals.php?show=page&name=cnc-4-tip-of-the-week-15-one-percenters-21-30), point 27; found in the opening check). That is the coding rule of `pierce`. A guide must be cited to count, so a unit has the trait only when it cites this page or another that says it: the Spider Tank and the Scorpion Tank cite the tip and have it. The Refractor and the Cyborg Commando do without: no page they cite speaks of the line.
- **A second life that comes once** (Spartan, Cyborg Commando): the triggered ability takes cooldown per-life, as on the Generals Battle Bus.
- **Speed.** Follow the plain division: the figure divided by the Zone Trooper's 5.
  - Only six units have a figure. In the batch that is the Firehawk (air speed 10): twice the reference, fast.
  - The other ten have words at most: Fast (Engineer), Medium (Avatar, Scorpion Tank), Medium-Slow (Refractor), Medium-Fast (Cyborg Commando), and fast, slow or quick in the wiki's prose. The registry does not adopt this game's speed words, so the Speed bands rule puts them in mobility.notes.
  - Judge those ten from neighbours. The Raider's figure is just under the edge of fast, and its page says only the Attack Bike outruns it. The Mammoth, whose chassis the Refractor uses, is medium by its figure. That leaves all ten at medium, each with an uncertain entry at mobility/speed.
  - Useful comparisons for that entry: the Hijacker is slower than the Cyborg Commando, and the Engineer usually outruns the fighting units.
  - Where a figure clashes with the page's words (Mammoth, Raider, Mastodon), the band follows the figure and gets an uncertain entry.
- **Sight and range.** Only the Engineer has words in the batch: Medium for both, and the range is his repair beam's. For the others, sight is medium with basis proposal, and range follows the family's default unless a source compares.
- **Health figures that disagree** (wiki, then GameReplays): Spartan 450 plus 200 as a turret, or 600; Spanner 200 or 120; Firehawk 1,000 or 500. Name the clash in armour.notes in words, with an uncertain entry marked sources_disagree. Refractor, Engineer, Avatar and Scorpion Tank agree.
- **A timed race.** A GameReplays guide timed the GDI Offense class over one stretch of a map ([Titan guide](https://www.gamereplays.org/commandandconquer4/portals.php?show=page&name=tip-of-the-week-16-titan)): the Mammoth took 50 seconds and the Refractor 54. The Mammoth's figure is 6, so the Refractor comes out near 5.6, just over the Zone Trooper: medium. The same page has Tier 1 units take about 32 seconds. Use it in mobility.notes and in the uncertain entry at mobility/speed; the times are no figure for speed_raw.
- **Magazines** (corrected by the sample check, 27 December 2026). The Firehawk carries one bomb and two missiles and reloads in flight, faster near a Crawler, without landing. The missiles have `magazine`: a count of two with a reload of its own, apart from the rhythm of firing. The single bomb has none. Neither has `limited-ammo`: put the quicker reload beside a Crawler in the summaries. No other weapon in the batch has a magazine.
- **A mechanic with no registered pattern** keeps an empty patterns list and a fit_note that names the mechanic wanted. Eight new ids were registered for this batch on 27 December 2026, before the fill, so link them: `unpack-into-base` (Mobile Construction Vehicle), `web-between-allies` (Spider Tank), `shed-weapons-for-speed` (Avatar), `crawl-on-after-death` (Cyborg Commando), `prime-and-detonate` (Black Hand), `grab-and-hold` (Scorpion Tank), `spread-infection` (Hijacker) and `strip-effects` (Spanner). They have no pattern file yet: judge the fit by the summary in data/pattern-registry.json, and say so in your report when it does not fit.
- **The 11 units, point by point.**
  - **Spartan.** Its second life as a gun turret is `fortify-on-death`: one triggered ability plus a mode with that pattern in via, as for the Generals Battle Bus. The pattern's gun-shell variant had no source until now.
    - The turret cannot move, starts at full health and can be repaired. No source says it ever drives again.
    - Mode target: structure, since the turret takes the Heavy armour of the Tier 1 gun turrets. Say in the summary that shells then hurt it less and lasers more.
    - On_death describes the end of the turret: the 3C default.
  - **Refractor.** The front mirror is a passive, source innate, linking `retaliate-on-hit`. Add a fit_note: the pattern answers attackers close by, while the mirror answers at any distance.
    - It works only while the tank holds its fire; to shoot, it drops the mirror.
    - Sources differ on what goes back: only lasers (profile), or shells too (wiki, In-game unit). Uncertain entry, sources_disagree.
    - Mirror Plating adds the Refraction button: a second ability, active, source upgrade, same pattern (its reflect-window variant). For a short time shots split and strike several enemies. The passive chance to reflect goes in the first ability's summary.
    - Name trap: the manual uses mirror coat for the passive chance, the profile for the timed effect.
  - **Spanner.** Aircraft. Its repair beam is the main weapon: family repair-tool, linking `repair-allies`, with no repair ability beside it (as for the Red Alert 1 Field Mechanic).
    - System Restore is innate, active. It lifts one harmful effect from friends and one boost from enemies, and mends nothing: link `strip-effects` alone (settled with the pattern on 27 December 2026).
    - Weapon Dampeners is bought, active. The slow-all-attacks variant of `dampen-missile-fire` is this case: link it. The variant was widened for the Spanner in the pattern phase, so no fit_note is needed.
  - **Firehawk.** Two weapons, bombs and missiles, both always carried. Supersonic Thrusters is innate: neither the manual nor GameReplays lists it as an upgrade, only the wiki infobox does. It flies home to the Crawler at a higher speed: `retreat-to-base`, never `dash`.
  - **Engineer.** One shared entry, since both sides' versions differ only in looks. The repair beam is the main weapon, as for the Spanner.
    - The mine-clearing gun is a second weapon. No id was registered for clearing mines: one unit has it, and it only undoes `lay-mines`. The wiki says it can fire at ground enemies, badly, and further down that it does nothing to them: list the ground targets, add an uncertain entry. No pattern covers clearing mines: a fit_note on that weapon, no ability.
  - **Spider Tank.** Class vehicle, mobility wheels: each of its four legs ends in a wheel, and the wheels rule puts such legs in the notes.
    - The Laser Web forms between several Spiders and hurts enemies inside it. It is a passive that links `web-between-allies`.
    - Docking in the Widow is the Widow's ability. Here it is a combo.
  - **Avatar.** Three cannons as built (two arms, chest): one weapon entry. As health falls the arm cannons break off and it speeds up; repairs bring them back. Code `zonal`, plus a triggered ability that links `shed-weapons-for-speed`.
    - Self-repair is left off: the manual ties regeneration to upgrades, GameReplays lists none, and only the wiki has it heal out of combat. Uncertain entry, sources_disagree.
    - Nature: uncrewed-machine, because the profile says a pilot steers it from afar. Crew model: solo, not remote, since the pilot is only in the story.
  - **Cyborg Commando.** At zero health he comes back without legs and crawls on. That is a triggered ability and a second mode. It is not `fortify-on-death`: he still moves. It links `crawl-on-after-death`, also in the via of the mode.
    - Only this stage can take a vehicle: `hijack-vehicle`, source innate. He holds it still at touching range, then takes it. The profile settles whose: an enemy's.
    - His laser fires without the charge-up that other lasers need (profile).
  - **Black Hand.** The flame gun takes the flamethrower family. GameReplays lists Ignite Ground without explaining it: treat it as the gun's `zone` trait, no ability, with an uncertain entry.
    - Holy Water needs Dark Armaments, though the manual reads as if it were built in. Active, source upgrade: a cloud that does little harm until any flame sets it off. Link `prime-and-detonate` for the ignition, and `leave-hazard-zone` only if the cloud harms by itself.
  - **Hijacker.** No weapon. Hijack Vehicle works at touching range: `hijack-vehicle`, innate. When the stolen vehicle dies, the Hijacker climbs out: part of that ability's summary.
    - Weapon Scrambler is a ring around her: whoever of her side stands in it is hit less often, she and a vehicle she took included. GameReplays calls it passive; a heading in the wiki's quote list hints at an order. Code passive, linking `rally-allies` (its ward-aura variant), with an uncertain entry. An id for enemy fire that gets worse, `sap-enemy-fire`, was registered on 27 December 2026 and taken out the same night: this aura and the Spanner's Weapon Dampeners both fit patterns that exist.
    - Data Worm is bought, active: harm over time, a burst, then a jump to another enemy close by. Not `infest-vehicle`: nobody rides along. It links `spread-infection`.
  - **Scorpion Tank.** Class vehicle, mobility tracks: no text says so, but the pictures on its page show them.
    - The claw grab is one active ability, letting go included. It takes light and medium targets. The profile has the claws shut a medium vehicle down with a current, so link `disable-machine`; soldiers and light units are lifted and dragged. Link `grab-and-hold` as well. The `disable-machine` link also meets the disabler role's requires.
    - The tail laser is the only weapon. The claws add none.

### Command & Conquer: Renegade (`renegade`)

Written in the batch R2 preparation, before any unit of this game was coded.

- **Which units.** Standard C&C mode only. Leave out the units behind the server's extras switch, the campaign-only SSM Launcher and plain Rocket Soldier (the price on its page is the officer's), the Recon Bike (only on maps that add it) and the Harvester (never bought).
- **Harvester,** if it is coded anyway: faction shared, armour heavy (the Mammoth's health and armour, by [its page](https://cnc.fandom.com/wiki/Harvester_(Renegade))), `gather-resources`, `self-repair`, `crush`; no speed figure.
- **Faction.**
  - `shared`, with the same parts on both sides (guides): Engineer, Officer, Rocket Soldier Officer, Shotgun Trooper, Transport Helicopter.
  - One per side: the free soldiers (GDI's rifle hits about two fifths harder than Nod's) and the APCs (GDI's is tracked and aims with its hull, Nod's is wheeled).
  - The Grenadier is GDI's, the Flamethrower Nod's.
- **Ids.** The buy screen calls three units Black Hand and two Sydney. Use `black-hand-sniper` for the marksman, `black-hand-stealth-soldier` for the cloaked one and `black-hand-heavy-weapons-soldier` for the laser chaingunner; `sydney` carries the Tiberium rifle and `armored-sydney` the ion cannon.
- **Page titles** on the Command & Conquer Wiki:
  - Most units are the name plus (Renegade). No suffix: Shotgun_trooper, Rocket_soldier_officer. The three Black Hand pages end in (Black_Hand): Sniper, then likewise Heavy_weapons_soldier and Stealth_soldier.
  - Characters sit under their own names: Shai_Aviv (Hotwire), Dariel_MacInnis (Deadeye), Erich_Wulfe (Patch), Nigel_Grant (Gunner), Nick_Seymour_Parker (Havoc, no infobox), and so on.
  - Weapon pages use codenames (Raptor automatic rifle).
- **Prices** (credits, from the buy screen as both guides picture it):
  - Free: both soldiers, Shotgun Trooper, Grenadier, Flamethrower, Engineer.
  - Characters: 150 Sydney, Chem Warrior. 175 Officer. 225 Rocket Soldier Officer. 350 Hotwire, Technician. 400 Gunner, stealth soldier. 450 Patch, laser chaingunner. 500 Deadeye, Black Hand sniper. 1000 Havoc, Mendoza, Mobius, Raveshaw, Sakura, Armored Sydney.
  - Vehicles: 300 Buggy. 350 Humvee. 450 Artillery, MRLS. 500 APCs. 600 Light Tank. 700 Transport Helicopter. 800 Flame and Medium Tanks. 900 Apache, Orca, Stealth Tank. 1500 Mammoth.
  - CNCNZ's vehicle pages are wrong for the Humvee, Orca, Apache and Transport.
- **Health and armour** (infoboxes and guides):
  - Characters, health then armour: free classes 100 and 100. Officer, Rocket Soldier Officer, Sydney, Chem Warrior 150 and 100. Gunner, Deadeye, Black Hand sniper, Patch, laser chaingunner, Hotwire, Technician 200 and 100. The 1000-credit characters 250 and 100.
  - Vehicles, each figure for both: Buggy 125; Apache, Humvee, Orca 150; Artillery, MRLS, Stealth Tank, Transport 200; APCs and Light Tank 300; Flame and Medium Tanks 400; Mammoth 600.
  - Stealth soldier: the infobox gives 100 and 200, the guide 200 and 100. Record it.
- **Armour class.**
  - Map (step 1): the Light and Mammoth Tank infoboxes name CNCVehicleHeavy, so heavy. SkinFlesh and SkinKevlar soldiers are unarmoured. Names starting with Shield belong to the armour bar and give no class.
  - Flamethrower and Chem Warrior are light. The soldier rule wins over every step, the map included, and both suits resist more than flesh against one damage type and less against none. The registry map now agrees. Do not rest it on C4: the guide says both suits halve it, the table shows no difference.
  - SkinKevlar alone lifts nobody (no figures published), Mobius included.
  - Armored Sydney is the exception: **body `power-suit`, armour light**, one step above the map. The character guide calls this unit the PIC suit Sydney, the website's ion cannon entry names a Prototype Mobius suit used with the cannon, and [the suit's page](https://cnc.fandom.com/wiki/Mobius_Suit) describes armour on a hydraulic frame. A soldier's power suit is light. The suit's Tiberium protection is campaign lore: code no `immune:toxic`.
  - Medium Tank heavy (step 3). Flame Tank heavy (step 4, a battle tank). APCs medium; Apache, Buggy, Humvee, Orca and Transport Helicopter light (step 4). Artillery, MRLS and Stealth Tank light (step 5: half the Medium Tank's health).
  - The Nod APC's page calls its armour heavy: keep medium and add an uncertain entry.
  - The Mammoth is size large (a tank; nothing read shows it twice a tank's footprint), so it stays heavy, not super-heavy.
- **Damage.**
  - Steel is left out of damage_map, since bullets and blasts share it: step 5. Rocket launcher: armour-piercing with `splash` (official text calls its rounds anti-tank). Grenade launcher: explosive. Chaingun and ramjet: kinetic (the manual's material remark is none of the wordings that make a shot armour-piercing).
  - By the map the railgun, Volt rifle and personal ion cannon are energy.
  - Only two rows go above full damage: Steel (double on soldiers) and C4 (double on soldiers and vehicles). Official anti-tank text outranks the Steel bonus at roles step 4. A blast can carry its own type (Combat/explosion.cpp), so the Steel row does not show what a rocket does to a tank.
  - Do not rank the soldier's rifle against the officer's chaingun on vehicles from the table: the character guide reports the opposite.
- **Range** ([Renegade weapons](https://cnc.fandom.com/wiki/Renegade_weapons), table from the Prima guide; compare with the automatic rifle's 100):
  - Short: shotgun, flamethrower, chemical sprayer, Volt rifle, repair guns.
  - Medium: automatic rifle, chaingun, laser rifle, laser chaingun, personal ion cannon, Tiberium rifle, flechette gun, railgun (its 200 is damage, not reach), grenade launcher (on the edge).
  - Long: rocket launcher, sniper rifle, ramjet.
  - Vehicle guns are not in the table. Use the infobox words with an uncertain entry, never range_raw. Long: Humvee, Buggy and APC machine guns; Light, Medium and Mammoth cannons; Artillery and MRLS (called extreme; off-screen only if that test holds). Medium: Mammoth missiles, Stealth Tank, Orca, Apache. Short: Flame Tank (its two-word grade picks no band, so the family default; the guide says it lacks reach).
- **Settled after the first coding round** (five coders met the same questions):
  - **Delivery.** Every gun in the weapons table has a velocity figure, and the field rule reads such a figure as a travelling shot. The released code is the better witness: from 400 m/s up it settles the hit at once (Combat/bullet.cpp, the instant-bullet limit), and the table gives its fastest guns exactly 400. So 400 and up lands at once: shotgun, sniper rifle, ramjet, laser rifle, laser chaingun, Volt rifle, personal ion cannon, railgun, repair guns. Below 400 it is `projectile`: automatic rifle, chaingun, flechette gun, Tiberium rifle, rockets, grenades, flame, chemicals. Among the instant ones a stream held on its target whose effect goes on or builds is `beam` (repair guns; the Volt rifle, which its page shows as a held stream), the rest `hitscan`. Vehicle guns have no figure: a shell or rocket is `projectile`, a machine gun takes the family default. Cite the code page and add an uncertain entry with sources_disagree.
  - **`magazine`.** Clip sizes and reload times in tables, boxes and the guides' figure lists give no trait. Set it when a page tells it as part of the fight: how long the Volt rifle fires on one load, the laser rifle's quick reload as a strength, the MRLS's six rockets and then a long wait. The ramjet, shotgun, repair guns and machine guns do not get it unless a page does so.
  - **`limited-ammo`.** Every character whose bought gun has a finite reserve takes this resource, since only terminals and pick-ups refill it; that it is true of most of them does not matter ('Mechs have it too). When only some weapons draw on it (Hotwire's charges beside the endless repair gun), those weapons take `finite-ammo` as well. No vehicle has it.
  - **`crew.basis`** is in-game for characters too: the player is that soldier. The lone soldier in the field rule's list of proposals is one in a game where nobody plays him.
  - **Confidence.** The Steam guides are marked as first drafts by their author, so they are no second established site. High needs an official website entry about the unit itself (Humvee, Buggy, MRLS, Mammoth, Flame Tank, Stealth Tank, Engineer, stealth soldier, Gunner, Chem Warrior) or CNCNZ or another established site beside the wiki; the other characters are medium.
  - **The armour bar** and the way crews leave a wreck rest on the released code: one uncertain entry on each unit names the file. Naming the page there is enough; it need not take a source slot.
  - **Low air for repair guns:** in, because the pages call helicopters vehicles and nothing excludes them; uncertain entry.
  - **Roles.** A label such as anti-personnel on the main gun counts for a secondary role like anti-tank and anti-aircraft do. Anti-air needs reach to high air, which this game does not have: no unit gets it, and a fit note says so where a page praises the gun against helicopters.
- **Weapon traits.**
  - `damage-over-time`: flamethrower, laser rifle, laser chaingun, chemical sprayer, Tiberium rifle, flechette gun, Volt rifle (their wiki pages). The Volt rifle's stun is campaign only.
  - `pierce`: railgun ([Scorpion railgun](https://cnc.fandom.com/wiki/Scorpion_railgun)).
  - `splash`: rocket launcher, grenade launcher, Tiberium rifle, C4 (blast radius in the table).
- **Speed.** Every character runs 6 m/s: medium, speed_raw 1 (character guide). Vehicles: forward m/s from the vehicle guide, divided by 6. Cite the guide in the unit's own sources.

  | Vehicle | m/s | speed_raw | Band |
  |---|---|---|---|
  | Orca, Apache | 19.66 | 3.28 | very-fast |
  | Transport Helicopter | 17.02 | 2.84 | very-fast |
  | Buggy | 14.96 | 2.49 | fast |
  | Humvee | 13.74 | 2.29 | fast |
  | GDI APC | 13.26 | 2.21 | fast |
  | Nod APC | 12.93 | 2.16 | fast |
  | Light Tank | 10.02 | 1.67 | fast |
  | Stealth Tank | 9.97 | 1.66 | fast |
  | Flame Tank | 8.98 | 1.50 | medium |
  | Medium Tank | 8.53 | 1.42 | medium |
  | MRLS | 7.23 | 1.21 | medium |
  | Artillery | 6.36 | 1.06 | medium |
  | Mammoth | 5.18 | 0.86 | slow |

  - Flame Tank and Buggy sit on or near a band edge: add an uncertain entry.
  - The [Apache](https://cnc.fandom.com/wiki/Apache_(Renegade)) page calls it slower than the Orca; the guide gives both one figure. Use the guide and record it.
  - The two guides are one witness. The engine sound code assumes about the same top speeds (Combat/vehicle.cpp), an indirect check.
- **Vehicle quirks.**
  - Fixed guns: GDI APC, Flame Tank, MRLS. The hull does the aiming; the gunner fires, so mount `free-aim`, and say it in the summary. The Nod Artillery's turret turns.
  - Rockets that follow a target (MRLS, and by the same code any other vehicle rocket the pages give a lock): family rockets, delivery `projectile`, trait `homing`, with an uncertain entry. The wiki speaks of a lock, but the released code has no hold step and no warning: a tracking rocket goes after the unit under the sights as it leaves, never a building, and else bends to the aimed point (Combat/weapons.cpp, Combat/bullet.cpp). The tie-break for piloted games makes that homing.
  - Mammoth: cannons and Tusk missiles (the Apache page gives them a lock: homing by the line above, uncertain). The vehicle guide says it cannot hit what stands right beside it: `min-range` on its guns, and a weakness.
  - Orca: rockets first, gun second; Apache the reverse (vehicle guide). CNCNZ puts the Orca's gun first: follow the guide and record it.
  - Aircraft appear only on flying maps and have no ammunition limit.
  - Most tanks cannot aim up at an aircraft straight above them (vehicle guide): use it in matchups.
  - The Transport Helicopter is unarmed in multiplayer, whatever its page says about guns and lifting.
- **Seat figures that clash:** the Weapons factory page (GDI APC, MRLS), the Transport Helicopter infobox, the Airstrip page (Transport), CNCNZ (APCs, Transport) and a passenger remark on the Stealth Tank page. Use the seats under Game-wide mechanics.
- **Citing.** EA's code is kind official; it holds rules and defaults, not unit figures. A guide carries a code only when the unit cites it. CNCNZ and GameFAQs may block bots: leave them then.

### Command & Conquer 3: Tiberium Wars (`cnc3`)

- **EA's data** (kind official): https://github.com/electronicarts/CnC_Modding_Support, folder `Kanes Wrath/Xml`. Read branch main only (commit 3aad8e4; `GlobalData/TheVersion.xml` says 114, patch 1.02). Other branches hold unreleased patches. Raw prefix: https://raw.githubusercontent.com/electronicarts/CnC_Modding_Support/main/Kanes%20Wrath/Xml/
  - Who builds what: `GlobalData/LogicCommandSet.xml` lists each factory's build buttons; `LogicCommand.xml` gives each button's object id.
  - A unit's file: `<Faction>/Units/<id>.xml`, in GDI, NOD, Alien, SteelTalons, ZOCOM, BlackHand, MarkedOfKane, Reaper17 or Traveler59. `<Faction>/<Faction>.xml` lists what is compiled. Missing values are inherited (`inheritFrom`, `BaseObjects/`).
  - Squads: the squad object holds speed and sight and names its members (`InitialPayload`); weapons sit in the member's file.
  - Weapons: the `Template=` name under `WeaponSetUpdate`, then `GlobalData/Weapon.xml` (`AttackRange`, `AntiMask`, damage type and scalars). Armour: `ArmorSet Armor=`, then `GlobalData/Armor.xml`. Speed: the NORMAL `LocomotorSet`. Sight: `ShroudClearingRange`.
  - Stale files that nothing compiles: `ZOCOM/Units/GDIRifleSoldierSquad.xml` and `GDIMissileSoldierSquad.xml` (wrong speeds; ZOCOM uses the GDI files) and `BlackHand/Units/NODMetaUnit.xml` (the Redeemer is `NOD/Units/NODMetaUnit.xml`). Go by the command sets, not by which files exist.
  - XML beats the wiki and manual where they differ: record sources_disagree.
- **Internal names that mislead.** NODRaiderTank Scorpion, NODScorpionBuggy Raider Buggy, NODMobileArtillery Specter, NODBunkerTruck Reckoner, NODMetaUnit Redeemer, BlackHandStealthTank Mantis, BlackHandCustomWarmech Purifier, MOKCyborgInfantry Awakened, MarkedOfKaneImprovedCyborgInfantry Enlightened, GDISonicTank Shatterer, GDIAAScout Slingshot, SteelTalonsRepairAPC Mobile Repair Transport, AlienStalker Ravager, AlienRazorDrones Disintegrators, AlienBlinkMastermind Prodigy, AlienCustomizableVehicle Mechapede, AlienMCV Drone Ship. Buildings: GDIMedicalBay Armory, GDIArmory Tech Center, NODTechAssemblyPlant Tech Lab, AlienGateway Warp Sphere, AlienWarpBeacon Gravity Stabilizer.
- **Roster traps.** Marked of Kane has no Militant squad or Flame Tank. Reaper-17 has the Stormrider but no Mastermind, Devastator or Planetary Assault Carrier. Traveler-59 has no Devourer. Black Hand has no aircraft, Shadow Team, Avatar or Stealth Tank. Confessor (as a Militant squad leader) and Black Disciple are upgrade members, not units.
- **Tiers.** Titan, Wolverine, Mobile Repair Transport, Gun Walker and Shard Walker are t1 with no extra building. Shadow Team and Enlightened are labelled tier 3 but need only the Secret Shrine (t2). The wiki's tier 4 is t3. Harvesters need the Refinery or Extractor but record the factory (War Factory, Warp Sphere), as cnc-td does; name the other in tier.basis. Manual requirement lines predate patches (1.02 swaps the 2007 gates of Beam Cannon and Stealth Tank): use the infobox or XML.
- **Speed and sight.** Aircraft use flying speed. Jumps, gliders, blinks and teleports are abilities, not speed. Read sight from the squad, not a member (the Ravager page gives a member's). Stormrider sight: XML 400, wiki 500. Ignore the undocumented height vision bonus keys.
- **Targets.** An `AntiMask` with an airborne entry hits air: list low-air and high-air (the game has one air layer). No ships, so never naval.
- **Damage types, named exceptions (step 3 under armament[].damage):** every laser, particle beam, proton, disintegrator or plasma weapon is energy; every sonic weapon sonic; flamethrowers fire; Tiberium sprays and pools toxic. The wiki's category often says otherwise (lasers as Cannon, plasma as Rocket or Grenade). All else follows damage_map. Upgraded weapons follow the same rule.
- **Prices.** The Scorpion costs 800 (XML); its infobox says 700. Never take a Tiberium Wars price where 1.02 changed it.
- **Other gaps.** The Kane's Wrath manual leaves the Attack Bike out of Tiberium Core Missiles; the wiki and XML include it.
- **Settled after the first coding round:**
  - **Close-up stealth detection** is game-wide for infantry: the data gives most of them a detector of 100, less than half a rifle's reach (their squad files; the wiki's [Stealth](https://cnc.fandom.com/wiki/Stealth) page lists only the real detectors). It earns no `detector` trait and no scout role; say it in sensors.notes. The trait is for a longer reach (400 on the Sniper Team and the Venom), or for a vehicle or walker whose own page or manual text names it.
  - **What riders, donors and bought parts add** is no armour model: `armour.models` tells of the unit as it is bought. The MARV's repairs with Engineers aboard and the Mechapede's separate segments go in armour.notes; weapons gained this way stay passenger or acquired entries.
  - **A turret in the data** counts when its key names a part of the model (the Shatterers' cannon: `slow-turret`, although the wiki calls it fixed). The Devourer's key names the whole model, so its hull does the aiming, as the wiki says: `body-aim`. Add an uncertain entry on both.
  - **MARV:** the manual heads its entry M.A.R.V., so the id is `cnc3.gdi.marv`; the long name goes in the first source note. Its manual sentence says that it can harvest, so roles step 1 gives logistics, however odd that reads on the biggest tank of the game: keep it, with an uncertain entry (reported as a rule problem), and assault second.
  - **Orders of the engineers** (Engineer, Combat Engineer, Saboteur, Assimilator): one entry for the capture button, linking `capture-structure` and `recover-wreck` (as `cnc-td` joins capture and vehicles), and one for repairing a building or bridge, without a pattern and with a fit note.
  - **Mechapede:** buying segments is one active ability with `grow-segments`; the segments' weapons are acquired entries that link it too; no `upgrade-in-field`, because the new pattern says it more exactly.
  - **Avatar:** each donor gives one known part, so the flamethrower is its own acquired entry; the second beam is of the laser's family and stays in the laser's summary.
  - **Artillery Beacon** (Shadow Team; the Sniper Team spots for the Juggernaut in the same way): pattern `spot-for-artillery`.
  - **Lasers and particle beams** all have the same very high speed value in `Weapon.xml`, which lands the shot at once. So the delivery is `hitscan` where a shot does its harm in one lump (Avatar, Devourer, Venom, Mechapede, and by the same file Raider Buggy, Obelisk, Disintegrators), and `beam` only where the harm goes on while the beam stays on the target (Beam Cannon).
  - **Clip sizes and reload times** in the data or an infobox give no `magazine`; a page must tell the pause as part of the fight.
  - **Homing:** almost every shell and missile file has a key that bends its path a little towards the target, tank shells too. It is no sign of homing. A page must say that the missile steers.
  - **Shards** (Mechapede, and the same for Shard Walker, Ravager and Seeker) are `autocannon` with a note; the discs are `plasma`.
  - **Buzzers riding on a Scrin unit** can be ordered off with a button. That is our key for getting out, no ability: tell it in crew.notes.
  - **Spotting from a carrier:** every vehicle that carries the Sniper Team keeps its spotting. Tell it in the summary; `spot-for-artillery` stays with the team.
  - **A weapon only one subfaction can research** is an own entry in the option group, with the subfaction in its condition.
  - **Official text on a fan site** (EA's unit spotlights) counts as official when the page says what it copies.
- **Wiki titles.** Units from Tiberium Wars mostly end "(Tiberium Wars)"; Kane's Wrath additions are bare or end "(Kane's Wrath)". Check each title.
