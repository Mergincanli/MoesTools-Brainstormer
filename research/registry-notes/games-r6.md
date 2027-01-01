> **Notes of batch R6, the World War II games.** The part on Company of Heroes was written in step 1, before the fact-check: where it and `data/games.json` differ, the registry wins.

# Games registry, batch r6: notes

Batch R6 is Company of Heroes (`coh1`), Company of Heroes 2 (`coh2`), Company of Heroes 3 (`coh3`), Men of War II (`mow2`) and Hell Let Loose (`hll`), chosen by Mustafa on 31 December 2026 for a realism section with a filter for World War II. The texts on Company of Heroes came from [games-later-1.md](games-later-1.md), word for word, on that day; "r4" in them means the batch as it was planned in step 1. The file that was games-r6.md until then (Battlefield, PlanetSide 2, Foxhole, WARDOGS, ARC Raiders) is now [games-later-2.md](games-later-2.md).

**What this batch keeps.** Every unit of every game: Mustafa chose that on 31 December 2026. Each unit gets its own entry, also when the same real tank stands in several of the games, because each game gives it another job, price and set of buttons. The real things behind the units (families such as Tiger, with their variants) are in `data/realism.json`, which links each variant to its units. Units of a campaign alone, or never used in a match, are listed there but are not researched.

## Choices that need a look

1. **One tier rule for all three Company of Heroes games.** The CoH armies climb a ladder of tier buildings, phases or officers. The map reads it like this:
   - **t1:** the HQ, plus any production building that needs nothing but the HQ.
   - **t2:** anything that needs one earlier step: a tier building, a phase, an officer, a support centre or an upgrade.
   - **t3:** the faction's top rung, meaning its last and most expensive tier building or the upgrades inside it (usually the medium or heavy tank building).

   Where a source gives no prerequisite, the band follows the game's own tier order. For CoH3 the official 2.2.0 patch notes confirm the top rungs: they list the four armies' "end-game structures" as the Tank Depot, Panzer Kompanie, Company Command Post and Panzer Armee Kommand. This rule puts main tanks at t3 for most armies (US Tank Depot, Panzer Command, Mechanized Armor Kampaneya, Battalion Command Post, Panzer Kompanie). The exceptions are armies with one more rung above the tanks:
   - CoH2 Ostheer: the Panzer IV comes from the Support Armor Korps (Battle Phase 2 of 3), so it is t2.
   - CoH2 British: the Cromwell comes from the Company Command Post (t2), with Hammer or Anvil Tactics above it.
2. **Strict reading versus top rung.** In CoH1 and CoH3, the US Motor Pool and the Tank Depot each need only the same step: the Supply Yard in CoH1, any one Support Center in CoH3. A strict reading would make both t2. The Tank Depot is t3 because it is the top rung and costs about twice as much (CoH1 350 manpower and 90 fuel against 240 and 45; CoH3 300 and 140 against 200 and 40). The CoH3 Wehrmacht is the same case: the coh3-data files for patch 2.5.0 show the Luftwaffe, Panzergrenadier and Panzer Kompanie each needing only the Infanterie Kompanie. Source: https://data.coh3stats.com/cohstats/coh3-data/v2.5.0-1/data/ebps.json, field `requirement_ext`. Too large to cite as a page.
3. **Call-ins (doctrines, commanders, battlegroups).** Two shared gates are untagged, so every faction can use them:
   - "Call-in, early unlock" (t2): any other call-in.
   - "Call-in, late unlock" (t3): one of the last two unlocks of its branch. In CoH1, where every branch has three unlocks bought in a fixed order, only the last one is late. In CoH2, where commanders have no branches, it is one of the commander's two most expensive abilities.

   If the call-in also needs a tech building with a higher band, record that building's gate instead. A call-in that is then built at a building takes the building's gate. Command points are an experience gate, not a tech building, so this is a convention. Example: CoH2 command-point costs do not track power. The coh2stats Guard Motor Coordination page lists the T-34/85 at 0 points; tech requirements gate it instead.
4. **CoH3 Afrikakorps.** In the game files, the Afrikakorps buildings have no building prerequisite. The official patch notes treat the following as the faction's tiers:
   - Light Support Kompanie: tier 1.
   - Fire Support Elements (an upgrade there) or the Mechanized Kompanie: the middle step (2.3.0 and Hot Fix 1.9.1).
   - Panzerarmee Kommand: the end-game structure (2.2.0) or "final tech structure" (2.3.0).

   The map follows the patch notes. If the Mechanized Kompanie can be built straight away, a strict reading makes it t1.
5. **Flavour.** All of these are judgement calls:
   - **Given:** Soviet Union (CoH2), USSR (WiC), REDFOR and its nations (Wargame) and Russia (Broken Arrow) get soviet: massed armour and infantry, heavy tanks, rocket artillery. The US armies, the British armies, NATO and BLUFOR get allied: air power, adaptable kit and precision. They are the real "Allies".
   - **Weakest fit:** the WWII British, whose kit is emplacements, artillery and trucks. Drop them if "clearly" should be stricter.
   - **Left out:** the German factions (Wehrmacht, Panzer Elite, Ostheer, OKW, DAK) fit none.

## Prices

- **CoH weighting.** One price = manpower + 3 × fuel. This is our convention, the same weight r3 chose for Iron Harvest (iron + 3 × oil), so the r4 and r3 resource-weighted games stay comparable.
  - The CoH2 wiki's income figures point to fuel being even scarcer: +300 manpower per minute, against fuel at +3 base, +3 per standard point and +7 per fuel point.
  - A higher weight would push every infantry squad and light vehicle into "very low".
  - The weight mostly moves basic infantry between "very low" and "low". The Wehrmacht Panther stays "high" for any weight from 2 to 4, and the Tigers of the later games "very high". The first game's Tiger and Pershing cost no fuel, so only the thresholds move: medium at 3 and 4, "high" at 2.
  - Munitions are rarely part of a unit price; count them like fuel.
- **CoH1** (anchor about 650; thresholds 325, 585, 910, 1,300):
  - Very low: Riflemen 270.
  - Low: Infantry Section 450, M8 armoured car 370, Marder III 420.
  - Medium: Panzer IV Infantry Support Tank 600, Sherman 690.
  - High: Panther 930.
- **CoH3** (anchor about 585; thresholds 295, 525, 820, 1,170):
  - Very low: Riflemen 270.
  - Low: Chaffee 450, Crusader II 510.
  - Medium: Sherman 610, Matilda II 630, Churchill IV 730.
  - High: Panther 825.
  - Very high: Tiger, King Tiger and Pershing 1,320.

  Since patch 2.2.0, the generalist heavy tanks (Tiger, Pershing, Black Prince, King Tiger) cost 20% less once the end-game structure stands; use the undiscounted price.

## Speeds

- **CoH1:** ratio = speed / 3 (m/s). Sherman 5.5 (1.83, fast), Panther 5.2, Panzer IV 5.
- **CoH3:** ratio = speed / 3.6. Sherman 5.5 (1.53, fast), Panzer IV 5.25 (1.46, medium), Tiger 3.8 (1.06, medium), King Tiger 3.25 (0.9, slow), Chaffee 6.9 (1.92, fast).

## Damage and armour maps

- **CoH3 damage:** the game data labels each weapon "small arms", "ballistic weapon", "explosive weapon" or "flame throwers", as coh3stats shows.
- **Wargame damage:** the weapon traits on the wiki's Weapons page: KE and HEAT map to armour-piercing, HE to explosive, NPLM to fire. Bullets carry no trait; record them as kinetic.
- **No armour maps**, except for `coh1`, and there only for its six infantry types.
  - CoH3's "armour critical blueprint" is a critical-hit table, not a toughness class: the Hellcat and the Brummbär both use "heavy tank", and the Marder III uses "light tank".
  - CoH1 and CoH2 use per-unit armour numbers, and the CoH1 infobox labels (Medium, Heavy) are not used consistently.
  - WiC, Wargame and Broken Arrow use numbers.

  Set the armour class per unit with the armour-class order. Medium and heavy tanks, the Tiger and King Tiger included, are heavy; light tanks and armoured cars are medium. A tank is super-heavy only by check A.
- **No damage maps for CoH1, CoH2, WiC or Broken Arrow.** Their weapons have penetration values, not named types. Broken Arrow's KE and HEAT columns describe armour, and rifles also deal KE.

## Game-wide mechanics

Mechanics that belong to the game, not the unit (see Shared mechanics and universal keys in the Conventions). Leave them off every unit's weapons and abilities. A unit that does one of them better or worse than the rest says so in its strengths or weaknesses.

### Company of Heroes (`coh1`)

Written in batch R6 preparation, before any unit of this batch is coded, for skirmish and multiplayer in version 2.700. It replaces the pilot's section. Wiki pages named here stand at https://companyofheroes.fandom.com/wiki/<Title>. The Changelog page copies the official patch notes; where a unit page and a later patch note differ, the note wins.

**Left off every unit**

- **Basic orders:** move, attack, attack-move, attack a patch of ground, stop, facing, hold fire, taking down your own gun or building. No pattern. Hold fire has several names (Cease Fire, Disable Free-Fire) and shows on camouflaged units and on mortars; some boxes print it as a button, but it is a stance.
- **Retreat** (retreat-to-base): every infantry squad, one-man unit, machine-gun team and mortar team (Infantry page, section Retreating; Weapon_Team page). Anti-tank guns, other wheeled guns, fixed guns and vehicles cannot.
  - British squads and teams have a second button that sends them to the Captain once he is on the field (Captain page). It is the same mechanic: leave it off too. The Captain himself gets host-spawn-point with a fit_note, wanted: retreat-point.
- **Reinforce** (reinforce-squad): squads and most weapon teams buy back lost men near a base building, a forward barracks or a reinforcing vehicle. One-man units and vehicles cannot. For a fixed gun read its own page: Weapon_Team says some immobile teams may not be refilled.
  - Record it on a unit that refills others: M3, SdKfz 251, Infantry Halftrack, the British command trucks. Also record it on the Airborne Squad, which may refill anywhere.
- **Veterancy** (earn-veterancy): see its own part below.
- **Abandoned guns** (recover-wreck): when too few of the crew live, the gun stays behind. Any side's squad with two or more men can take it (Weapon_Team page). The new team starts at level 0 and keeps its own infantry type.
- **Dropped weapons** (leech-weapon-on-kill): nearly every infantry squad may take special weapons left on the ground. Most basic weapons (rifles, pistols, submachine guns) are never dropped, and neither is some special gear, such as the Engineers' flamethrower.
- **Garrison** (carry-passengers on the building or vehicle, never on the riders): infantry squads and machine-gun teams can enter neutral and friendly buildings. Mortar teams, wheeled guns and vehicles cannot. The M3 also carries machine-gun and mortar teams.
- **Turning a building into a base** (host-spawn-point, capture-structure): US and Wehrmacht squads make a Forward Barracks, Panzer Elite squads a Reinforcement Point; the British cannot. The button stands in the building's menu and whole armies share it, so it makes no squad an engineer.
- **Point capture** (a game rule, no pattern, supports no role): every infantry squad, machine-gun team and mortar team. A unit that captures faster or slower says so in strengths or weaknesses (Riflemen, Airborne; Panzer Grenadiers).
  - Vehicles that capture as bought: Kettenkrad, Scout Car, Schwimmwagen 128.
  - With the Armor Company's Raid unlock: Jeep, M3, M8, T17.
  - Never while camouflaged: Snipers, Stormtroopers.
- **Medical Kit** (heal-self): every Wehrmacht infantry unit, the Sniper and the Officer included, and the MG42, mortar, Pak 38 and Nebelwerfer teams. It comes with Skirmish Phase and works in friendly land only until Battle Phase. It gives no support role. A healing button in another army is that unit's own.
- **Munitions** (no pattern): most buttons and most squad upgrades cost munitions from the army's stock. Never fill `resource`. Say in the summary that each use draws on the team's munitions, or that the button is free. What an upgrade adds links upgrade-in-field.
- **Army-wide powers:** off-map strikes, supply drops, For the Fatherland (Defensive Doctrine), Field Repairs (Armor Company), Defensive Operations of the Panzer Elite.
- **Healing buildings and medics:** Triage Center, Casualty Clearing Station, Panzer Elite headquarters. Medics walk by themselves, so they are never coded. Some ranks and the Captain's aura also heal; those are rank and aura texts.

**Suppression and cover**

- **The state has no pattern.** Heavy fire suppresses a squad (it crawls and shoots badly) and then pins it (it hardly moves or fires); a retreat clears it (Suppression page). Troops in buildings, riders and vehicles never feel it. Since 2.602 a pinned squad cannot use its weapon abilities. The Heroic type (Lieutenant, Captain, Knight's Cross Holders) takes half: put that in strengths.
- **Weapon trait `suppress`**, by each unit's own page:
  - Yes, stock: US HMG Team, MG42 team, HMG Commandos, Ostwind, Wirbelwind, SdKfz 251 (its MG42 works only with a squad aboard), the Vickers emplacement.
  - Yes, on the acquired weapon: quad .50 of the M3, Vickers of the Bren Carrier, roof MG42 on the Infantry Support version of the Panzer IV.
  - No: Jeep, Motorcycle, Panzer Elite Armored Car, Infantry Halftrack, and the machine guns of the Sherman and of the Wehrmacht tanks.
  - Pages disagree about one and the same gun, so leave it off and add an uncertain entry marked sources_disagree: the Bren (Bren Carrier page against Infantry Section page); the .30 and Besa guns of the Stuart, Cromwell and Churchill, and the single .50 of the Priest, Firefly and Staghound (their pages praise them, the Sherman and M8 pages call the same guns weak at it).
- **A button that suppresses** links suppress-with-fire and leaves the trait off the weapon: the Riflemen's BAR burst (upgrade), the Panzer Grenadiers' Suppressive Volley Fire, the Churchill's Tank Shock. A barrage or rocket volley whose blasts also pin does not link it: pinning is its side effect.
- **A button that ends the unit's own suppression** links heal-self, because it ends a disabled state of the unit itself (docs/fields.md, Pattern links). Add what else it does:
  - Fire Up (Rangers, Airborne): also overclock-self, not dash, because it has a price: after about fifteen seconds the squad is slow and weak for ten more. That is its weakness.
  - Assault (Volksgrenadiers, Grenadiers, Stormtroopers, Knight's Cross Holders): also throw-explosive. It comes with the first Blitzkrieg unlock, so its source is commander-power. The Knight's Cross Holders have their own from the start: innate.
  - Concealing Smoke (all Commandos): also lay-smoke and cloak.
  - Not this rule: Sprint (Panzer Grenadier squads, Fallschirmjäger) only halves suppression and is a dash; the Lieutenant's Heroic Charge works on the squads around him and is rally-allies.
- **Cover** (no pattern, never evasive, never an armour model): name it in armour.notes only where it decides how the unit is played. Buttons that build it are the unit's own (build-cover, lay-mines).

**Links in matchups**

- **Light vehicles:** pages use the words loosely. Where a page counts armoured cars or half-tracks among them, or says light and medium, link `armour-class:<=medium`. Where it means jeeps, motorcycles and the like, or the unit cannot hurt armoured cars, link `armour-class:light`.
- **Artillery or shelling** in general: `role:siege`. Mortars alone: `weapon:artillery`. High explosives as a kind of harm: `damage:explosive`.
- **Mines:** `pattern:lay-mines`. **Grenades, sticky bombs, satchel charges:** `pattern:throw-explosive`. They are buttons, so `weapon:explosives` misses them.
- **A machine-gun team that pins:** `weapon:machine-gun`. **A button that pins:** `pattern:suppress-with-fire`.
- **A repair squad as a partner:** `role:support` or `pattern:repair-allies`, not `role:engineer`. **An officer or the Command Tank as a partner:** `role:buffer`.
- **Fixed guns as partners:** `speed:very-slow`, because `target:structure` is not open in combos.

**Veterancy**

Bands always describe the stock unit. Record a rank's gift only if it adds a button or a gun (source or slot veterancy, linked to earn-veterancy); plain bonuses go in notes.

- **United States:** three ranks from a unit's own kills. No choice.
- **Wehrmacht:** nothing is earned. Three levels are bought at the Kampfkraft Center for whole groups (Wehrmacht_Veterancy page lists them); the King Tiger and the Goliath never get any. Treat a level as a rank, never as upgrade-in-field.
  - Gifts to record: the manned roof MG42 at level 2 (Geschutzwagen, StuG IV, StuH 42, Panzer IV, Panther), the Panzerfaust at level 1 (Knight's Cross Holders), the better repair at level 3 (Pioneers). Armoured skirts at level 3 go in armour.notes.
  - Level 2 lifts several units to the Elite infantry type. That is rank: it never changes their armour class or model.
- **British:** only the Lieutenant, the Captain and the Cromwell Command Tank rank up, and only they get earn-veterancy and an aura (rally-allies).
  - Lieutenant: infantry near him. Command Tank: vehicles near it. Captain: infantry and defences in his sector, if it is friendly and linked to the headquarters.
  - Without a Lieutenant near, British infantry walks slower outside friendly land. The British page says all infantry, the Lieutenant page Sections and Sappers. Take the speed in friendly land and tell the rest in mobility.notes.
- **Panzer Elite:** three ranks from own kills and a share of kills made near them. At each rank the player picks a defensive or an offensive bonus for that one unit, free and for good; units that do not fight get the defensive one by themselves. Both are rank gifts, so there is no loadout.
  - Gifts to record: the Panther's turret machine gun at rank 2. Its skirts at rank 3 go in armour.notes.

**Weapon teams and fixed guns**

- **A weapon team is a squad:** class infantry, body humanoid, size small, on foot; body.count is the crew. The gun is the primary weapon with a `limited-arc` mount. The crew's side arm is the secondary weapon, as its page gives it (carbine, MP40 or Luger). Setting up runs by itself: no deploy mode, but a fit_note. The fit_note stands at path modes, wanted: set-up before firing.
- **Guns that fire only on order.** The gun is a weapon when an attack order on the ground also fires it (M2 105mm) or when several buttons or modes share it (25 Pounder, Priest, Hummel); each button is an ability as well, and each one that calls a volley carries bombard-area and the wait. A launcher with one volley button and nothing else is an ability only (Nebelwerfer, Calliope, the Walking Stuka launchers of the SdKfz 251 and the Hotchkiss).
- **Guns that a squad builds:** deploy-turret when the gun picks its own targets, produce-unit-in-field when it fires only on order (M2 105mm, 25 Pounder).
- **When it dies:** on_death wreck, basis in-game, with a note that anyone can crew the gun. No bail-out.
- **Guns that can never move again** (M2 105mm, both 88s, Flakvierling, 17 Pounder, 25 Pounder, Bofors). All take the same values:
  - class, body, size and crew as for a weapon team; `mobility.base` foot.
  - `mobility.speed` very-slow, the lowest band, because the list has nothing for standing still. No speed_raw: no page gives a figure. Add an uncertain entry at mobility/speed.
  - `atypical`: `mobility:foot allowed.speed-bands very-slow`. Add a fit_note at mobility/speed, wanted: does not move.
  - mobility.notes: built on the spot and never moved again; the crew can only turn it. No deploy mode.
- **Who can kill the crew differs:**
  - M2 105mm, both 88s, Flakvierling: like a weapon team. The men can be shot off the gun, and others can take it.
  - British emplacements (17 Pounder, 25 Pounder, Bofors, Vickers and mortar emplacements): one health bar for the whole. The crew cannot be aimed at and dies when the emplacement is nearly wrecked; then anyone can take the gun (Infantry_Type and Weapon_Team pages). The 17_Pounder_AT_Gun page says fire does kill the crew: add an uncertain entry marked sources_disagree.

**Transports** (carry-passengers; passenger-sets-weapon where riders shoot or man the gun)

| Vehicle | Squads (= passenger seats) | Do riders shoot? | Riders who live when it dies |
|---|---|---|---|
| M3 Halftrack | 3 | No, but one mans its roof gun | nine in ten |
| SdKfz 251 | 3 (patch 1.3; its page still says 4) | No, but it is unarmed until it carries men | one in four |
| Infantry Halftrack | 2 | Yes | three in four |
| Kangaroo | 4 | Yes, six men at most | no share given |
| Bren Carrier | 1: no transport role | Yes | three in four |

- on_death: wreck and bail-out for all of them; give the share in on_death.notes.
- crew-casualties only on the Bren Carrier, whose riders can be hurt while it lives. On the Infantry Halftrack small arms never reach them, and patch 2.400 removed blast damage to riders as an error.

**Armour models** (Penetration and Vehicle pages, Changelog)

| Units | Models |
|---|---|
| Every tank, tank destroyer, assault gun and self-propelled gun; armoured cars; half-tracks; Kangaroo | directional, penetration-check, zonal |
| British command trucks | the same three; penetration-check breaks the rule for light armour, so record it in atypical |
| Bren Carrier | crew-casualties, penetration-check, zonal; three is the limit, so the weak rear goes in armour.notes |
| Jeep, Motorcycle, both Schwimmwagens | directional, zonal |
| Kettenkrad | zonal |
| Goliath | directional, zonal; zonal breaks the size rule, so record it in atypical |
| M1 57mm, Pak 38 and any other gun whose page names a shield | directional |
| Rangers, Lieutenant, Captain, Knight's Cross Holders, Airborne | evasive |
| All other squads, teams and one-man units | flat-pool |

- **directional:** front and rear halves only; a hit on the side counts by the half it lands on. In armour.notes: rear hits pierce far more easily and hurt the engine more often. Where the infobox gives no armour, say only the second. Where the unit's own page is silent about its rear, add an uncertain entry that names the Penetration page.
- **Kettenkrad:** patch 2.101 took away its rear damage flag, without saying what that did. Leave directional out and add an uncertain entry.
- **penetration-check:** a shot that fails to pierce does nothing (small arms) or a small part of its damage (cannons). Units with infobox armour None are hurt by everything, so nothing bounces.
- **zonal:** a hit can damage or stop the engine, kill the top gunner and, on tanks, knock out the main gun; repair brings it back. Name in armour.notes only the parts this unit has.
- **Weapon teams' shields** turn bullets from the front only (Weapon_Team page).
- **evasive** rests on the weapon tables of the Infantry_Type page. Nearly every small arm hits the Elite type (Rangers) a quarter less often than the basic type, the Heroic type a little less often, and the Airborne type a quarter less often while it moves. Say so in armour.notes. Sniper rifles hit Rangers three times as easily: a weakness. The Soldier and Sniper types gain this only against some guns, so they stay flat-pool.

**Armour class**

- **Soldiers:** the infobox field `infantry_type`, mapped in armour_map. Infantry and Sniper are unarmoured; Soldier, Airborne, Elite and Heroic are light. The Infantry_Type page lists every unit. Traps: Stormtroopers, Officer, Luftwaffe Ground Force and all US and Wehrmacht weapon teams are Infantry; British and Panzer Elite squads and all Commandos are Soldier; an air-dropped 57mm has an Airborne crew.
- **Vehicles:** the infobox words (None, Light, Medium, Heavy) are not our classes.
  - Light, by kind: Jeep, Motorcycle, Kettenkrad, both Schwimmwagens, Goliath, and the three British command trucks. Trucks are light in our list and the kind decides, however tough; say in armour.notes that their pages put them near a heavy tank.
  - Medium, by kind: armoured cars, half-tracks, Bren Carrier, Kangaroo, and the light tanks (Stuart, Tetrarch, Hotchkiss).
  - Heavy, by kind: every battle tank, the Cromwell Command Tank, Calliope, Crocodiles, AVRE, King Tiger and the Panzer IV for infantry support included.
  - Our list names no tank destroyers, assault guns or self-propelled guns, so step 5 compares them with the anchor tanks (600 to 636 health). Medium, with about two thirds of that health and armour that stops rifles or nearly so: M10, M18, Marder III, Hetzer, StuG IV, StuH 42, Geschutzwagen, Priest, Hummel, Ostwind, Wirbelwind. The Priest's page gives no health: add an uncertain entry. Heavy, with far more health than a Sherman: Jagdpanther, Bergetiger.

**Vehicle weapons and hulls**

- **Bow machine guns** shoot only where the hull points. They count as fixed: `free-aim` on a gunner's seat, `body-aim` when the driver fires them. The Churchill Crocodile's flame too. A very narrow cone still counts as fixed (Panther, Panzer IV); the AVRE's page speaks of a limited firing cone, so `limited-arc`.
- **Side arms of a gun crew:** `free-aim`. Only the gun on its stand has the limited arc.
- **Targets of machine guns.** A page that says what a gun is for, or what it shoots at, labels it: infantry, plus ground vehicles, because small arms hurt light ones (Vehicle page), and no structures. The Vehicle page says so for the guns of medium and heavy tanks. Praise alone is no label: then all three ground kinds.
- **`magazine`:** an automatic gun whose page has it fire bursts or a run of rounds and then stop for a reload of its own (Panther, Panzer IV, Tiger, StuG IV, Geschutzwagen among them). Only a fixed burst repeated at the normal rate of fire is no magazine.
- **Flame weapons:** `splash` and `damage-over-time` on all five (Infantry_Weapons and M4 Crocodile pages).
- **Half-tracks:** `tracks` with `steer`, and a fit_note at mobility/base, wanted: half-track.
- **Guns that riders work** (M3, SdKfz 251): primary, seat `passenger-module`, with passenger-sets-weapon.

**Buttons to look for on named units**

- **Camouflage** (cloak). Enemies who come close see through it.
  - By button: both Snipers, Stormtroopers, Pak 38, PIAT Commandos (manual, page 10).
  - Hetzer and M18: they cannot move while hidden, and the first shot is much stronger: a deploy mode as well.
  - By itself, when still in cover: Goliath, Fallschirmjäger (three shots before it shows since patch 2.400; its page still says four).
  - From something else: Sappers' PIAT Ambush (upgrade; three shots), Kettenkrad (Luftwaffe Tactics), Vampire while it diverts supplies, the Commandos' smoke.
- **Sensor `detector`:** Jeep, Motorcycle, Schwimmwagen 166, Kettenkrad, Scout Car, Officer; Vampire while set up; Infantry Section with its recon upgrade. Patch 2.602 took it from the Panzer Elite Armored Car and the medics.
- **Repair** (repair-allies): Engineers, Pioneers, Sappers, the three Panzer Grenadier squads (slowly), Luftwaffe Ground Force, Bergetiger, and the Kettenkrad (Tank Destroyer Tactics). It also mends criticals and brings a dead top gunner back. The Bren Carrier only repairs itself, for munitions and when empty: heal-self.
- **Clearing the way** (clear-obstacles): Engineers, Pioneers and Sappers cut wire on a button and disarm found mines by themselves; both are innate. Their bought mine detector only lets them find the mines: say so in the summary. Also the Churchill's Mine Plow, the Sherman's flail and the Crocodile Sherman's blade (upgrade).
- **Doctrine buttons on a named unit** (source commander-power): the British Hull Down (tanks, but not the Tetrarch or Priest), artillery calls of the Lieutenant and Captain, barrages of the 25 Pounder and Priest, the Kettenkrad's three buttons (one per doctrine), what Riflemen build with Defensive Operations, the Panzer Grenadiers' booby traps, Teller mines, road blocks and scorched earth.
- **Arrival by a doctrine call** (drop-in-from-above, source commander-power): only when the unit itself comes down, so the Airborne Squad and the dropped 57mm. A glider is a building that lands and makes units: no entry on the Tetrarch or the Commandos. The Fallschirmjäger step out of a building: a fit_note.
- **Wrecks** (on_death wreck, basis in-game): every destroyed vehicle. Pioneers salvage them (gather-resources), the Bergetiger brings Axis ones back (recover-wreck). The Goliath goes off when shot: death-blast.
- **Trait friendly-fire:** only where a source says so. Look for it on every area weapon; it is stated for the M2 105mm (manual), StuH 42, Nebelwerfer, Goliath and the Henschel's strike. The Nebelwerfer and the Goliath have no weapon that could carry the trait: say it in the ability's summary.
- **Trait crush:** only where the unit's own page has it kill men by running them over (King Tiger, M10). Breaking fences and walls goes in mobility.notes: the bigger the vehicle, the more it breaks (Vehicle page).

**Doctrine unlocks: early or late.** Every command tree has two branches of three unlocks, bought in a fixed order (Command_Trees page and the tree pages, section Command Upgrades). The last unlock of a branch is late, the first two are early. The Doctrines page is about Company of Heroes 2.

- **"Call-in, late unlock" (t3):** Pershing, Calliope, M2 105mm, Priest, Churchill Crocodile, HMG, PIAT and Mortar Commandos, Tiger, King Tiger, both 88s, Jagdpanther, Hummel.
- **"Call-in, early unlock" (t2):** Rangers, Airborne and their 57mm, Commandos, Tetrarch, Churchill, Churchill AVRE, Stormtroopers, StuH 42, Fallschirmjäger, Luftwaffe Ground Force with the Flakvierling, Wirbelwind, Hetzer.
- The Infantry Company's Off-Map Combat Group sends a random set of units, so it gates none.

### Company of Heroes 2 (`coh2`)

Written in the batch R6 preparation (31 December 2026), before any `coh2` unit is coded, and checked by a second researcher. Everything here is multiplayer in the last build. The manuals are the official web manuals of the Mac and Linux version: [base game](https://support.feralinteractive.com/docs/en/companyofheroes2/1.2.3/steam/manual/), [Western Front](https://support.feralinteractive.com/docs/en/companyofheroes2westernfront/latest/steam/manual/), [British](https://support.feralinteractive.com/docs/en/companyofheroes2britishforces/latest/steam/manual/). The data tabs are listed under Research notes.

**Left off every unit**

- **Basic orders:** move, attack-move, attack ground, stop, face, reverse, hold fire, reload by hand, and the toggles that make a unit shoot only at vehicles or only at aircraft (base manual, Controls; page 8, 26 February 2021, General). Since that patch, the vehicle toggle starts switched on for tank destroyers and for guns made against tanks. That is a hint and never gives a role.
- **Veterancy** (`earn-veterancy`): every fighting unit earns ranks by fighting: three, or five for the Oberkommando West ([Veterancy guide](https://www.coh2.org/guides/29892/the-company-of-heroes-2-veterancy-guide)).
  - A new ability that a rank unlocks is the unit's own: source veterancy.
  - On US vehicles the crew holds the rank, not the vehicle ([Vehicle Crew](https://companyofheroes.fandom.com/wiki/Vehicle_Crew)).
  - Many support units also learn from fights near them: half-tracks that reinforce, officers, the Kübelwagen, the 221, 222, 223 and 250, the Universal Carrier, the M3A1 and the WC51 (pages 5 to 8). Say so in strengths only when the unit's own page or patch note shows it.
- **Retreat** (`retreat-to-base`): infantry squads and the crews of machine guns and mortars run home on one key, hard to hit and out of the player's hands (base manual, Retreating).
  - *Without it:* all vehicles, anti-tank guns, and heavy guns that stay where they are built. Say so in weaknesses for a gun that moves.
  - *Exception:* the Raketenwerfer can retreat (page 2). Put it in its strengths.
  - *Not settled:* the OKW le.IG 18 and the US pack howitzer. Add an uncertain entry.
- **Reinforce** (`reinforce-squad`): a squad buys back lost men near the base (base manual, Reinforcing Squads). One-man units and vehicles cannot.
- **Picking up dropped weapons** (`leech-weapon-on-kill`): infantry only, as far as the squad has free weapon slots. A squad with no free slot says so in weaknesses.
- **Taking over crewless guns and abandoned vehicles** (`recover-wreck`): infantry, the enemy's machines included. An abandoned vehicle must be fully repaired before it drives (page 4, February 2016). Exceptions, to be named on the unit:
  - The Major cannot man vehicles (page 2).
  - The Commissar Squad (page 6) and the British Medics (page 8) cannot man team weapons. Other officers can since June 2021.
- **Garrison** (`carry-passengers`, recorded on the transport, not on the riders): infantry and light team weapons can enter buildings.
- **Vaulting:** infantry climb over low walls, but not over barbed wire. No pattern.
- **Capturing ground:** a game-mode rule, no pattern. Every squad can, gun teams and US vehicle crews included ([capture tab](https://docs.google.com/spreadsheets/d/1H5z6szCfhmAAnDprmgwLzc-viZg4HPhKZshNLErvnck/gviz/tq?tqx=out:csv&gid=106507495), then pages 7 and 8). Name these in strengths:
  - *Faster:* Partisans, Royal Engineers, the Assault Officer, the Tank Hunter Section, the Raid Section, Assault Grenadiers while their leader lives, the Kübelwagen, and by a little the Infantry Section. For Panzerfusiliers the tab shows one faster setting only: check it.
  - *Vehicles that can:* the Kübelwagen, the WC51 (page 6, December 2018), the M3A1 from its second rank (page 8), and three Soviet tanks in a special mode (the T-70 and both T-34 types).
- **Cover, True Sight, cold.** Cover is ground, never an armour model. Most of it protects from one side, craters from all sides. Buildings, trees and smoke block sight. The cold is off in automatic matches since 17 September 2015 (page 3), so leave out warmth and fire pits even where a wiki page lists them.
- **Army-wide purchases:** grenade packages, weapon racks, Mobilize Reserves, Battle Phases, Panzer Authorization, Bolster, and the choice of Hammer or Anvil Tactics. Name one only where it unlocks something on the unit.
- **Commanders.** Off-map strikes, planes and bonuses for a whole army stay out. A commander ability that puts a button on named units goes on those units: source commander-power.
- **Also left out:** intel bulletins (small bonuses picked before the match), and map points that heal, repair or give sight.

**Recorded on the unit**

- **Suppression** is a trait of the weapon that does it. Link `suppress-with-fire` only for a separate key. Vehicles and squads in buildings are immune (base manual, Suppression), and so are anti-tank guns other than the Raketenwerfer (page 2).
- **Camouflage** (`cloak`): always an entry of its own. Snipers have it from the start. Others get it from an upgrade, a rank or a commander. A retreating squad loses it (page 3).
- **Finding hidden units.** Every unit uncovers them only when very close, so that gives no trait. `detector` is for units whose notes give a clearly wider circle: the M20, Universal Carrier, 222, WC51, M3A1 and Kübelwagen (page 3), the infrared 251/20 and the Luchs (page 8, February 2021).
- **Crushing:** the speed tab has a yes-or-no column. Follow it for the `crush` trait, but not for the SU-76M and the M8A1 Scott, which lost it in February 2021 (page 8).
- **Reinforcing others:** a half-track, ambulance or bunker that lets squads near it reinforce gets one passive ability: `reinforce-squad`. Since February 2021 every M3 or M5 half-track also heals its riders (page 8).
- **Forward retreat points:** an ability of the unit that makes one: `host-spawn-point`, with a fit_note that squads run back to it and none is bought there. The US Major is the unit; the airborne Vanguard glider and Headquarters Glider, the Soviet Airborne Rally Point, the British Forward Assembly and the OKW Battlegroup Headquarters have one too (pages 6 and 7).
  - *What they need first:* a Mechanized or Schwerer truck set up (Battlegroup Headquarters), the Company Command Post (Forward Assembly, Vanguard glider), the Mechanized Armor Kampaneya (Rally Point). The Headquarters Glider only needs its upgrade.
- **Munitions upgrades** bought on the unit: record the weapon or the ability they add (source upgrade), never the purchase. Name two upgrades that shut each other out.
- **Transports:** `passenger-sets-weapon` alone when riders shoot out: M3A1, Soviet M5, 250, WC51 and US M3. Otherwise `carry-passengers`. Since June 2021 the crews of machine guns and mortars, and snipers too, ride in M5 and M3 half-tracks, but their weapons stay silent (page 8).
- **Limit of one** (availability limited): Tiger, Tiger Ace, Elefant, Jagdtiger, Sturmtiger, IS-2, ISU-152, KV-2 (page 3, June 2015), King Tiger (page 6, Sturmtiger entry, December 2018) and the Jaeger Command Squad (page 6). For any other heavy tank write it only when a page says so.
  - After a loss, the OKW heavies share one waiting time (page 8, February 2021).
  - The Sturmtiger and the King Tiger may stand together again since April 2020 (page 7). The King Tiger shut out the Jagdtiger (page 4) and the Command Panther (page 5), and no later note lifts that: add an uncertain entry.
- **Salvage** (`gather-resources`): a squad breaks up a wreck for munitions and fuel ([ability guide](https://www.coh2.org/guides/88945/the-coh2-ability-guide-mark-2-0), Salvage). Sturmpioneers and Volksgrenadiers have it (Western Front manual), and so has the Royal Engineer Recovery Squad. The Soviet Tank Hunter and British Tactical Support commanders give it to others (page 5).
- **Soviets.**
  - Oorah! on Conscripts: `dash`.
  - Merge on Conscripts: `reinforce-squad`. Their men fill up another squad or gun crew, and the base manual treats it as a second way to reinforce. It is not `merge-into-unit`, where units give themselves up for a new one. It does not work on the Scout Sniper or the Commissar Squad.
  - Hit the Dirt comes with a commander's submachine-gun package for Conscripts (page 6): `brace`, source commander-power.
- **Crews that mend their own vehicle** (`heal-self`): stock on the T-70, by rank on the Universal Carrier. The WC51 and the British M10 and M5 got it in June 2021 (page 8). On other vehicles it comes from a commander.
- **US vehicle crews.** Nearly every US vehicle can put its four-man crew on the ground in about three seconds ([Vehicle Crew](https://companyofheroes.fandom.com/wiki/Vehicle_Crew)). The empty vehicle is open to anyone.
  - Getting out and in is a universal key: no ability.
  - Add one ability for what the crew does outside: it repairs vehicles and buildings (`repair-allies`). The quick repair of a broken part, from the first rank, is a second entry: source veterancy. Name the crew's submachine guns in the summary, never as a weapon of the vehicle.
  - *Exceptions:* the ambulance lets out medics, and the M20 a crew with a bazooka. The crews of the WC51 (page 8), the Priest (page 6) and the Calliope (page 4) stay in.
- **British.** Brace on emplacements: `brace`. Emergency War Speed (Hammer) and the heavy engineers' kit (Anvil) are recorded on the units that get them, source upgrade.
- **Repair by fighting squads:** a repair kit for Conscripts, Penals, Panzergrenadiers or Volksgrenadiers comes from a commander: `repair-allies`, source commander-power.

**Armour models: one ruling for all coders**

A vehicle has one armour value in front and one behind, and no separate value for the sides ([armour tab](https://docs.google.com/spreadsheets/d/1H5z6szCfhmAAnDprmgwLzc-viZg4HPhKZshNLErvnck/gviz/tq?tqx=out:csv&gid=1638665511), Notes). Each hit has a chance to go through: penetration against armour ([Penetration](https://companyofheroes.fandom.com/wiki/Penetration_%28coh2%29)). That holds for every weapon, rifles included.

- **`penetration-check`:** every vehicle of armour class medium or heavier. On a light one leave it out, and say in armour.notes that hits are checked against thin armour.
- **`directional`:** every vehicle with thinner armour behind. In the tab that is all but the Goliath (no armour) and the sWS half-track (about even). The OKW Opel Blitz has been even since June 2021 (page 8). The Ostheer Opel Blitz was not changed and is thinner behind. The Soviet ZIS-6 truck is not in the tab: check it.
  - Say in armour.notes, in words, how big the gap is, from the unit's own values. For many tanks the rear is about half the front. The gap is widest on the Jagdtiger, AEC, Elefant, ISU-152, Panther and Jagdpanzer IV.
- **`zonal`:** every vehicle but the Goliath. The main gun can be knocked out once health is at a fifth or less, and the engine can fail near the very end (page 8, 26 February 2021, Main Gun Criticals; page 5, June 2016). Repair undoes both. An engine broken by a mine or a Panzerfaust is that weapon's effect, not the reason for this code.
- **`crew-casualties`:** transports whose riders shoot out, so sit in the open (the list under Transports). The sources disagree: the old manual calls riders safe, but the September 2021 notes still let snipers hit them (page 8). The newer note wins. Add an uncertain entry.
- **What to write, rarest first, three at most:**
  - tank, assault gun, armoured car, half-track without open riders: `["penetration-check", "zonal", "directional"]`
  - open transport of class medium: `["crew-casualties", "penetration-check", "zonal"]`, with the weaker rear in armour.notes
  - jeep or truck of class light: `["zonal", "directional"]`, with `crew-casualties` in front if its riders sit in the open
  - no weaker rear: OKW Opel Blitz `["zonal"]`; sWS half-track `["penetration-check", "zonal"]` if its class is medium
  - Goliath: `["flat-pool"]`
- **Gun and weapon teams:** `flat-pool`, for the men. A gun that its crew moves cannot be destroyed while someone mans it (page 3, June 2015). Built howitzers, the Pak 43 and the Land Mattress have their own health, so enemies can destroy them (pages 5 and 8).
- **Infantry:** `flat-pool`. Shock Troops have real armour: class light. Royal Engineers have it only with their heavy upgrade.
- **`evasive` on infantry:** compare the squad's target size with the best of the five armies' basic rifle squads, which is the British Infantry Section ([target size tab](https://docs.google.com/spreadsheets/d/1H5z6szCfhmAAnDprmgwLzc-viZg4HPhKZshNLErvnck/gviz/tq?tqx=out:csv&gid=1867055077)), and say so in armour.notes. Against Conscripts alone nearly every squad would count.
  - Harder to hit from the start, so `["evasive"]`: Obersoldaten, Commandos and their officer's squad, Rangers, Stormtroopers, Panzergrenadiers, Jaeger Light Infantry, the Sturm Offizier's squad and, by a hair, Fallschirmjäger.
  - All other squads: `["flat-pool"]`. A bonus from a rank, an ability, an upgrade or cover does not count. Never `evasive` on a vehicle.

**Death**

- **Vehicles: `wreck`, basis in-game.** The wreck can be salvaged in the same match (see Salvage). A badly hurt vehicle may also be left standing, for either side to man. Exceptions, to be named: the Sturmtiger cannot be abandoned while it reloads (page 8); the Tiger Ace (page 3) and British emplacements (page 4) never.
- **Goliath:** it blows itself up.
- **Gun teams:** the gun stays behind for others. If the class is not infantry, `wreck`. If it is infantry, put the gun in on_death.notes.
- **Riders** may die with their transport: about half of them for the M3A1 ([Soviet guide](https://www.coh2.org/guides/2574/soviet-unit-guide)), and by chance for the WC51 and the US M3 (page 2). Put it in on_death.notes.

## Research notes

- **Company of Heroes Wiki** (https://companyofheroes.fandom.com/api.php, `action=parse&prop=wikitext`). It covers all three games, but CoH2 and CoH3 pages are thin. CoH1 coverage is good: infobox fields `unit_cost`, `prereq`, `production_struc` and `speed`. CoH2 page names carry "(CoH 2)", "(CoH2)" or "(COH2)" inconsistently, so search before guessing.
- **CoH1:** the "American Structures" page carries a delete tag; use the individual building pages instead (Barracks, Motor Pool, Supply Yard and so on). The Changelog page has the 2.602 notes. The Definitive Edition (Relic, due early 2027) may change balance.
- **CoH3:**
  - coh3stats.com is the best source: per-unit pages with cost (build time, manpower, fuel, population), speed, armour values, weapons and abilities at patch 2.5.6. URLs follow `/explorer/races/<american|german|british|dak>/units/<id>`; the race pages list buildings and battlegroups.
  - The official patch notes are on Steam; the text is easiest to read through `api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=1677280`.
  - The British units carry `_africa_uk` ids.

### Company of Heroes (`coh1`)

Wiki pages named here stand at https://companyofheroes.fandom.com/wiki/<Title>.

- **Page names that mislead.** The unit categories mix the games.
  - Company of Heroes 2: Lieutenant (COH2), Captain (COH2), Riflemen squad (small s), Comet Tank, Cromwell Mk. IV Cruiser Tank, .55 cal Armor-Piercing Sniper, Vickers Heavy Machine Gun Team, GrW 34 Mortar Team, Centaur AA Mk. II Cruiser Tank, Tiger PzKpfw VI, Tiger Ace PzKpfw VI, Elefant, Doctrines, Health.
  - Mods: Jagdtiger, IS-3, Tiger Ace (Eastern Front), Sherman Jumbo.
  - Right ones that are hard to find: Panther (the Wehrmacht one) and Panther (Panzer Elite); Armored Car (the Panzer Elite one); Sdkfz 234 Armored Car (the Puma); 88mm Flak 36 AT/AA, and the same name with (Panzer Elite); Goliath, and Goliath Tracked Mine (Panzer Elite).
  - No page exists for Cover, Camouflage, Healing or Upkeep: read Infantry, Suppression, Vehicle and Resources.
- **Last balance patch: 2.602** (July 2011). The 2.700 notes are network and lobby work. Some unit pages still give older figures; the patch note wins, for the kind of a button as well as for a number. A page is older when it gives the value that the note calls the old one.
- **Squads.** crew.model `squad`, crew.basis `in-game`, one seat (the leader). body.count is the number of men bought (Riflemen 6, Engineers 3, Pioneers 2, Panzer Grenadiers 3). Each man has his own health and dies alone, so the squad loses fire as it shrinks: never write of one shared health bar.
  - Snipers, Lieutenant, Captain and Officer: `solo`, basis `proposal`. Vehicles: `solo` or `driver-gunner`, basis `proposal`; a stock hull machine gun beside a turret gun makes `driver-gunner` (Sherman, Panzer IV, Tiger), a roof gun that is bought or comes with a rank does not.
- **Reach** (reference 35 m: long is over 52.5 m, short under 24.5 m).
  - Long: M1 57mm, Pak 38, Marder III and Geschutzwagen (60), Firefly (55), 17 Pounder (64), mortars (70 to 85) and artillery. Lobbed and rocket weapons that are long also outrange their own sight, so they are off-screen; the anti-tank guns fire straight and are not. The two 88s (100) are the exception: their pages say spotters are needed, so they are off-screen.
  - Medium: rifles, scoped and bought ones too, and bazookas (35), tank guns (40), M10 and King Tiger (45), Panther (47.5, patch 2.300), machine-gun teams (40 to 45), Snipers (50), Panzer IV Infantry Support Tank (30), tank machine guns and the Crocodile Sherman's flame (25).
  - Short: submachine guns of Engineers and Pioneers, infantry flamethrowers (20).
  - Churchill Crocodile: 35 by patch 2.102, about 20 on its page. Take the patch note (medium) and add an uncertain entry marked sources_disagree.
- **Sight.** Nearly every unit sees 35 m. Long: Jeep, and since 2.602 the Kettenkrad and Schwimmwagen 128 (55). The Motorcycle, Schwimmwagen 166 and Officer are called far-sighted without a figure: add an uncertain entry. Tank commanders and ranks are not stock.
- **Speed.** Use the infobox. Where it gives one pace for a gun and one for its crew (Pak 38, Nebelwerfer), take the gun's. The American Sniper's infobox says 5 m/s and its text about 4, the figure of the Wehrmacht Sniper: take 4 (medium) and add an uncertain entry. British squads: 3 m/s, their pace in friendly land. British command trucks: 3 m/s (medium).
- **Prices of called-in units.** One price is still manpower + 3 × fuel.
  - King Tiger and Jagdpanther cost 500 manpower and then five minutes of lost income: count about 1000 and 1050 (high). The Jagdpanther page gives the sum, the Changelog (2.101, 2.201, 2.501) the history.
  - Panzer Elite Panthers come only as a pair for 1000: one is 500 (low).
  - Tiger and Pershing cost 800 and no fuel: medium, below the Wehrmacht Panther. Say so in cost_band.basis.
  - Doctrine units that are built do pay fuel: the 88s, the M2 105mm, the Flakvierling and the Tetrarch.
- **Caps** (availability): one at a time for the Pershing, Tiger, Captain, Cromwell Command Tank and Officer; two Calliopes; three Lieutenants, Priests and Hummels; King Tiger and Jagdpanther once a match. A capped vehicle is `limited`; `unique` is only for a commander figure such as the Captain.
- **Reward units** (Tales of Valor) replace a normal unit if the player picks them before the match. Use that unit's building as the gate. T17 for the M8, M18 for the M10, Schwimmwagen 166 for the Motorcycle, Geschutzwagen for the StuG IV, Hotchkiss for the Infantry Support version of the Panzer IV, Schwimmwagen 128 for the Kettenkrad, Staghound for the Cromwell Command Tank, Kangaroo for the Cromwell.
- **Units that a squad or a vehicle builds** take the gate of the builder: 17 Pounder, 25 Pounder and Bofors from Sappers (Field Support Truck); the Wehrmacht Goliath from the Bunker that Pioneers build (Reich Headquarters); the Panzer Elite Goliath from the Vampire (Logistik Kompanie). A gun that a doctrine unlocks takes the call-in gate, whoever builds it.

### Company of Heroes 2 (`coh2`)

- **The patch thread has the last word.** It copies the official patch notes, oldest first (kind community; say in the source note that it copies them). Search it for every unit, from page 8 back.
  - Page 8: February 2021 to June 2022. [Page 7](https://www.coh2.org/topic/4307/coh2-changelog/page/7): June 2019 to January 2021. [Page 6](https://www.coh2.org/topic/4307/coh2-changelog/page/6): August 2017 to May 2019. [Page 5](https://www.coh2.org/topic/4307/coh2-changelog/page/5): April 2016 to April 2017.
  - **Trap on page 8:** the notes of 1 June 2021 (4.0.0.24123) belong to a build that was withdrawn. Read the revised notes of 16 June 2021 (4.0.0.24156), which come after them. The first ones say that hand-held anti-tank weapons stop shooting at infantry; the revised ones do not, so do not code it.
- **Data tabs** of a community spreadsheet (kind database), filled before the patch of 26 February 2021. Correct every figure with page 8.
  - [Prices](https://docs.google.com/spreadsheets/d/1H5z6szCfhmAAnDprmgwLzc-viZg4HPhKZshNLErvnck/gviz/tq?tqx=out:csv&gid=2103932354), by army and building.
  - [Speeds](https://docs.google.com/spreadsheets/d/1H5z6szCfhmAAnDprmgwLzc-viZg4HPhKZshNLErvnck/gviz/tq?tqx=out:csv&gid=254100325): metres per second, turning, crushing.
  - [Health, armour, gun range and penetration](https://docs.google.com/spreadsheets/d/1H5z6szCfhmAAnDprmgwLzc-viZg4HPhKZshNLErvnck/gviz/tq?tqx=out:csv&gid=1638665511).
  - [Target size of infantry, and cover](https://docs.google.com/spreadsheets/d/1H5z6szCfhmAAnDprmgwLzc-viZg4HPhKZshNLErvnck/gviz/tq?tqx=out:csv&gid=1867055077).
- **Changed on page 8, so wrong in the tabs:**
  - *February 2021, prices:* snipers, US 81mm mortar, Penal Battalion, Universal Carrier, Osttruppen, British mortar emplacement.
  - *February 2021, armour and speed:* M3A1 (less armour, more health), Churchill and ISU-152 (thinner rear), Centaur (faster).
  - *February 2021, where a unit comes from:* Osttruppen at the Infanterie Kompanie, Royal Engineers at the British headquarters, British Medics at the Platoon Command Post.
  - *June 2021:* Calliope, Pershing and Dozer armour or health, OKW Opel Blitz armour, Easy Eight speed, Tiger Ace price, Partisans as one squad with two upgrade paths, and the new ZIS-6 truck.
  - *September 2021:* AVRE (less armour, dearer), Pershing (more armour), Sturmtiger (shorter reach, dearer, later), Assault Officer price.
- **Prices** (anchor 655; thresholds 330, 590, 915, 1,310). The wiki mixes patches: the T-34/76 is 300/90 on its own page and 300/80 on the building page. The last price is 300/90. For a unit that the tab lacks, use the call-in price in the patch thread, or else the wiki's with an uncertain entry.
- **Speeds:** ratio = speed / 3. T-34/76 6.5 (2.17, fast), Panzer IV 6.3, Cromwell 7. The speed tab gives the same values.
  - *Medium:* King Tiger, Elefant, Jagdtiger, Churchill, AVRE, Crocodile, ISU-152 (just on the edge), sWS half-track, Goliath.
  - *Very fast:* Kübelwagen and M20.
  - *Fast:* the other tanks and half-tracks, the Tiger, the IS-2 and the KV-1 included.
- **Sight and rifle reach:** the 35 m of an ordinary squad stands only on the wiki's [Conscript Infantry Squad](https://companyofheroes.fandom.com/wiki/Conscript_Infantry_Squad) page.
- **Other pages:** the [ability guide](https://www.coh2.org/guides/88945/the-coh2-ability-guide-mark-2-0) (April 2019) for cost and length of abilities, then pages 7 and 8. The [veterancy guide](https://www.coh2.org/guides/29892/the-company-of-heroes-2-veterancy-guide) was last edited in May 2021. [coh2.serealia.ca](https://coh2.serealia.ca/) shows the page reader only a menu, so it is no source here. The coh2stats lists also hold a few commanders made or reworked by the community.

**Tier gates.** The building a unit needs decides, also for a call-in. A unit's own patch note wins over this list.

- **Mechanized Armor Kampaneya (t3):** KV-8, IS-2, KV-2, ISU-152, M4C Sherman, T-34/85. Also the KV-1, with an uncertain entry: its note (page 6) gives the building another name.
- **Ostheer.** Battle Phases 1, 2 and 3 open the Leichte Mechanized Kompanie (t2), the Support Armor Korps and the Heavy Panzer Korps.
  - Panzergrenadiers: the headquarters after Battle Phase 1, so t2 (page 7, June 2019).
  - Support Armor Korps (t2): StuG III Ausf. E, Command Panzer IV and the Ostheer Panzer IV Ausf. J. The last two are built at the headquarters once this building or the Heavy Panzer Korps stands.
  - Heavy Panzer Korps (t3): Elefant, Tiger, Tiger Ace.
- **Oberkommando West.** The trucks need no earlier one, except the Schwerer Panzer Headquarters ([OKW unit guide](https://www.coh2.org/guides/18815/oberkommando-west-unit-guide), building sections). So the Battlegroup and the Mechanized Regiment Headquarters are both t1.
  - Schwerer Panzer Headquarters (t3): Obersoldaten, Ostwind, Hetzer. With the Panzer Authorization upgrade as well: Jagdpanzer IV, Panther, Command Panther, Panzer IV Ausf. J, Sturmtiger, Jagdtiger, King Tiger. Name the upgrade in tier.basis. The King Tiger also needs all three trucks set up. The OKW Tiger and Command Tiger take this gate too.
- **US Forces.** Stuart at the Platoon Command Post and M15A1 at the Company Command Post since December 2018 (page 6): older pages have it the other way round. The WC51 comes from the Barracks. The US M3 needs one of the two posts finished, or two officers: t2.
  - Battalion Command Post (t3): M4A3 Sherman, M36, M8A1 Scott, M4A3 with the 76 mm gun, Easy Eight, M10, Pershing, 105 mm Dozer.
- **British.** No Battalion Command Post exists.
  - Company Command Post (t2): M10 Achilles. No page says whether this post needs the Platoon one first.
  - Hammer or Anvil Tactics (t3): Comet (Hammer), Churchill (Anvil), Crocodile, AVRE.
- **Call-ins that need no such building** take the Call-in gates. Read the points on the commander's coh2stats page. The two dearest of the five abilities are late (t3), however few points they cost. The rest are early (t2), and so are abilities that tie for second place.
  - *Late:* ML-20, B-4, leFH 18 and Pak 43 (they tie for second place on one OKW commander, but give them the same gate in both armies), Priest, Calliope, M8 Greyhound, Sexton, Land Mattress, British M5, OKW Opel Blitz, and the Ostheer Puma (built at the headquarters since April 2020, page 7; the price tab still lists it lower down).
  - *Early:* the Valentine (built at the headquarters since February 2021), airborne and elite infantry, Partisans, the 120 mm mortar.
  - *Commanders disagree* on the ZIS-6 truck and the M21 mortar half-track. Write the early gate, since a player can have it that soon, and say so in tier.basis.

**Names**

- The wiki writes "Special Rifle Command" on its page and "Special Rifle Company" on the faction page, and "Leichte Mechanized Kompanie" and "Leichtie Support Kompanie" for the same tier 2. The gates use the page titles.
- Forum short forms: UC (Universal Carrier), ISG (le.IG 18), Rak (Raketenwerfer), JLI (Jaeger Light Infantry), JT and KT (Jagdtiger, King Tiger), FRP (forward retreat point).
- "M3" means the Soviet M3A1 scout car or the US half-track. M10 is a US and a British tank destroyer, M5 a Soviet, US and British half-track.
- Several vehicles serve in both German armies (Puma, Panther, Ostwind, 251, Panzer IV, Opel Blitz), with other prices, gates or armour. Check which army a page or row means.
- Leave out units and rules of the campaign, Ardennes Assault and Theatre of War.

## Official role lines

### Company of Heroes (`coh1`)

Written in batch R6 preparation, before any unit of this game is coded, and checked against the pages by a second researcher. Wiki pages named here stand at https://companyofheroes.fandom.com/wiki/<Title>.

- **Official text: two manuals on Steam.** Read the line of your unit before you code roles.
  - Base game (US, Wehrmacht): https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/4560/manuals/COH_STEAM_MG_UK_HR_V6.pdf. US units are on printed pages 12-17, Wehrmacht units on 20-26. Each has a line headed Role and a short paragraph.
  - Opposing Fronts (British, Panzer Elite): https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/9340/manuals/COH_OF_STEAM_MG_UK_HR_V6.pdf. British units are on printed pages 9-12, Panzer Elite units on 13-16, with a Role line only. Fixed guns (pages 8-9 and 13) have one sentence and no Role line: read that sentence instead.
  - The unit pages are pictures. No text search and no copy check can read them: open the page and look, and compare your wording by eye. The PDF page is the printed page plus two. Cite the PDF and the printed page.
  - Tales of Valor has no manual on Steam.
- **Patch notes are official too.** The Changelog page copies them up to 2.700. They describe the game on their date, so look for a later note.
- **Not official:** the `role` field of the wiki's infobox, the production text on its building pages and its prose. They are the wiki's own words and differ from the manuals (the wiki calls the Panther a medium tank, the manual a tank killer). Never read them at roles step 1 or 4. One exception: the King Tiger page has a section with the in-game description, which names no job.
- **No Role line anywhere:** King Tiger, Geschutzwagen, Hotchkiss, M18, T17, Staghound, Kangaroo, both Schwimmwagens, Goliath, Tiger 205, the British command trucks. Start at step 2.

**How step 1 reads the printed lines.** A role still has to pass its requires and its coding rule.

| Printed line | Units | What step 1 gives |
|---|---|---|
| Building And Support | Engineers, Pioneers, Sappers | Engineer and support, and no bonus to choose between them: go on. Step 2 gives engineer, because they are brought to build; repair makes support a second role. |
| Antitank Support; Anti-tank | M1 57mm, Pak 38; PIAT Commandos, Cromwell, Firefly, Light AT Halftrack, Marder III, Hetzer | Anti-armour. |
| Scouting; Recon | Jeep, Motorcycle; Stuart, Kettenkrad, Scout Car | Scout. |
| Recon And Raiding | M8, SdKfz 234 | Scout and raider, neither with a target: go on. If steps 2 and 3 give nothing, scout, the first one named; raider is the second role. |
| Raid | Armored Car (Panzer Elite) | Raider. |
| Raiding And Containment | Airborne, Grenadiers | Nothing: raider needs speed, a cloak or a teleport, and stock squads have none. |
| Troop Transport; Transport | M3, SdKfz 251; Bren Carrier | Transport for the first two. The Bren Carrier holds one squad, so it fails transport's requires. |
| Infantry, Anti-Aircraft, and Structure Assault | Ostwind | Anti-air: it can fire at planes, and no other word here is a role label. Anti-infantry is the second role, from this line and its paragraph (page 26). Add a fit_note: players buy it against infantry. |
| Artillery | Hummel | Siege. |
| Repair | Bergetiger | Support. |
| Infiltration | Fallschirmjäger | Nothing: the squad arrives out of a building and hides in cover, but it neither spies, steals nor plants charges (its fire bomb is thrown). |
| Sharpshooter | both Snipers | Nothing: marksman needs long reach. See Snipers below. |
| Support | Infantry Halftrack, Vampire, Munitions Halftrack, Panzer IV Infantry Support Tank, Churchill | Support only where the stock unit repairs, heals or resupplies. Only the Munitions Halftrack comes near it: check its page. |
| Command; Command And Support | Lieutenant, Captain; Officer, Cromwell Command Tank | Nothing. Step 2 gives buffer to the three British ones, whose job is their aura. For the Officer look at his buttons: a boost for a building alone is no buffer. |
| Tank Killer; Mass Infantry Engagement | M10, Pershing, Panzer IV, Panther (Wehrmacht), Tiger; US HMG Team, MG42 team | Nothing: these are no aliases. They name a target, so step 4 reads them: anti-armour and anti-infantry. |
| Basic Tank Support; Mobile Fire Support; Armored Support | Sherman, Crocodile Sherman, Calliope, StuG IV, StuH 42; Priest; Wirbelwind | Nothing: support here means firepower. |
| Basic Infantry; Assault; Heavy Assault; Heavy Attack; All Purpose; Light Tank; Flamethrower; Obstacle Clearance; Suppression; Indirect Fire; Long Range; Long-Distance Engagement | the rest | Nothing. The word assault alone does not name our frontline role. Mortars and howitzers become siege at step 3. |

- **Snipers.** The rifle reaches 50 m (American page), 1.4 times the 35 m of a standard rifle: medium, so marksman fails at steps 1 and 3.
  - Step 4 gives nothing: the rifle does plain full damage to the basic infantry type (Infantry_Type page, weapon tables), and no manual line names soldiers as its prey.
  - Step 5 gives **raider**: no armour, and a camouflage button in every copy. Second roles scout, from the camouflage button and because the wiki calls both of them scouts, then anti-infantry, because the rifle does next to nothing to vehicles (American page). Add a fit_note, wanted: marksman.
  - The Wehrmacht page gives no reach. Take 50 m from the American page and add an uncertain entry.
- **Other squads that step 5 makes raider by their cloak:** Stormtroopers (button), Fallschirmjäger (automatic in cover), Commandos and HMG Commandos (the smoke hides them for five seconds). For the HMG Commandos add a fit_note, wanted: anti-infantry.
- **Tank Busters:** the line says Basic Infantry and the name is no alias of ours. Step 5 gives assault. The repair button and the base buildings give support and engineer at step 2, before the Panzerschreck at step 3. Add a fit_note, wanted: anti-armour.
- **Officer:** no step before the generalist one gives him a role, because no pattern covers Force Retreat and a primary disabler has to meet its requires. Step 5 gives assault; disabler (Force Retreat) and scout (detector) are the second roles. Add a fit_note, wanted: disabler.
- **Side arms:** a pistol, carbine or lone machine gun gives anti-infantry only when a page has the unit clear soldiers. Not the M1 57mm, Pak 38, Captain, Officer or Bergetiger.
- **Smoke that hides friends is buffer** (both mortar teams, Tetrarch). Smoke that hides only the squad itself is not (Commandos).

**Strong against (step 4).** The manuals have no fixed list, but these lines, paragraphs and sentences name a target:

- **Armour:** the five Tank Killers, the M1 57mm, the Pak 38, the StuG IV (page 25), the Wehrmacht 88; in Opposing Fronts the 17 Pounder (page 8) and the 88 (heavy armour and planes, page 13).
- **Infantry:** both HMG teams, the Knight's Cross Holders (close up), the SdKfz 234 with its stock gun, the Ostwind, the StuH 42 (dug-in infantry), the Wehrmacht mortar's barrage (massed troops).
- **Air:** the Bofors (low planes, and light vehicles), the Panzer Elite 88, the Flakvierling (air and ground).
- **Buildings and bunkers** (they match no anti role): M1 57mm, Crocodile Sherman, StuH 42, Ostwind.
- Panzerfausts, Panzerschrecks and the 50 mm gun of the SdKfz 234 are praised against armour, but they are buttons or upgrades: they count at roles.secondary only.
- **Bonus in the game data.** The Infantry_Type page has a damage table per weapon. Only three unit weapons do a quarter more than full damage, or better, to the basic type (Infantry): the single M2 .50 cal and the American and British mortars. The .50 is a stock second gun on the Priest and the Firefly, works on the M3 only with a squad aboard, and is an upgrade elsewhere. A higher figure against another type, such as rockets against Snipers, is no bonus against infantry as a whole.

**Weak against (drops a second role).**

- StuH 42: weak against armour, so never anti-armour.
- Bofors: weak against heavy armour and fast infantry, so neither anti-armour nor anti-infantry.
- Sherman and Pershing: the manual says heavier Axis tanks outclass them. That limits them against heavy tanks, not against armour as a whole: anti-armour stays open on its other evidence, with an uncertain entry.
- Mortar Team: poor against fast units. That is a weakness and costs no role.
- What a unit is only vulnerable to costs no role either: M3 (cannon and tank fire), M10 (artillery and mortars), Ostwind (thin armour), Panther (sides and rear), Nebelwerfer (counter-battery fire), Jeep (straight fights). Use it for weaknesses and countered_by.

**The manual also labels guns.** Its Weapons lines call the guns of the M8, M10 and Pershing antitank guns. That supports anti-armour as a second role and lets can_target name ground vehicles; it is no Role line.

**One real thing, two armies.** The Panther and the 88 stand in both German armies with different lines. If one entry covers both, only what both lines say counts: armour for the 88, nothing for the Panther, whose role then comes from the later steps.

### Company of Heroes 2 (`coh2`)

Written in the batch R6 preparation (31 December 2026), before any `coh2` unit is coded, and checked by a second researcher. Page 1 to page 8 in these notes are the pages of the [patch thread](https://www.coh2.org/topic/4307/coh2-changelog/page/8): put the number at the end of the address.

- **Official text: the unit's in-game description.** It is the short text the game shows for the unit. Most say what the unit is. Many close with a line on what it is good against, and some with a line on what it is weak to. Nothing on the web prints them all, so read these copies:
  - **Oberkommando West:** the [OKW unit guide](https://www.coh2.org/guides/18815/oberkommando-west-unit-guide). The first line under each core unit, in quotation marks, is the game's. The Panzer IV has it without the marks.
  - **US Forces:** the [US unit guide](https://www.coh2.org/guides/18795/u-s-forces-unit-guide), in the same way.
  - **British Forces:** the [British unit guide](https://www.coh2.org/guides/40402/british-forces-unit-guide). Its writers put jokes inside the quotes. Use the plain sentences and the closing line only.
  - **Ostheer:** the opening paragraph of six wiki pages: [Panzer IV](https://companyofheroes.fandom.com/wiki/Panzer_IV_Medium_Tank), [Panther](https://companyofheroes.fandom.com/wiki/Panther_PzKpfw_V_Medium_Tank), [Tiger](https://companyofheroes.fandom.com/wiki/Tiger_PzKpfw_VI), [Elefant](https://companyofheroes.fandom.com/wiki/Elefant), [Brummbär](https://companyofheroes.fandom.com/wiki/Sturmpanzer_IV_%22Brummbar%22) and [Pak 43](https://companyofheroes.fandom.com/wiki/Pak_43_88mm_AT_Gun). One page on an OKW tank has it too: [Panzer IV Ausf. J](https://companyofheroes.fandom.com/wiki/Panzer_IV_Ausf._J).
  - **Units that a commander brings, any army:** the commander pages of coh2stats print the game's text for each ability, from the files of 10 September 2021. Lists: [Soviet](https://coh2stats.com/commanders/soviet), [Ostheer](https://coh2stats.com/commanders/wermacht), [OKW](https://coh2stats.com/commanders/wgerman), [US](https://coh2stats.com/commanders/usf), [British](https://coh2stats.com/commanders/british). It is the text of the ability, so it may only say that the unit arrives. Example: the M8 Greyhound on [Recon Support Company](https://coh2stats.com/commanders/usf/254449) is called good against infantry.
  - **King Tiger, Rear Echelon Troops, Sturmpioneers:** three official profiles of June 2014, each with a brief description. Read them in [Steam's news feed](https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=231430&count=1000&maxlength=0&format=json): search for "Unit Profile". The three profile addresses on Steam's own store site give the page reader an empty frame.
- **Not official, whatever it says:**
  - The [Soviet](https://www.coh2.org/guides/2574/soviet-unit-guide) and [German](https://www.coh2.org/guides/2573/german-unit-guide) unit guides on coh2.org. Their writers say at the top that the descriptions are their own.
  - The unit lists on the wiki's army pages, and wiki prose without a closing line of that kind. Most Soviet unit pages are like this.
  - For this game, the `role` field of the wiki's infobox. No copy of the game's text shows a type line, and the values read like an editor's own label.
  - The three manuals (addresses under Game-wide mechanics) hold unit names, keys and general rules. They describe no unit.
- **Roles step 1.** No unit has a designation, so step 1 reads the description. Take the sentences that name a job: anti-tank gun, tank destroyer, reconnaissance, artillery, transport, builder.
- **Roles step 4** reads the closing line.
  - Infantry names anti-infantry. Tanks, armour and vehicles name anti-armour. Aircraft name anti-air.
  - Structures, static positions, team weapons and "all" or "most" targets match none of the three anti roles. Siege comes only from its own coding rule.
  - Light vehicles count as vehicles, unless the same text is weak to tanks: then only its other targets count. So the Stuart and the M20 name anti-infantry alone.
  - Examples: the M1 57mm gun and the M36 (tanks), the Panther (all armoured vehicles), the Raketenwerfer (three kinds of vehicle), the Brummbär (infantry; its structures name no role), the pack howitzer (infantry in groups; its static targets name no role).
- **The weak-to line only takes a role away** (roles.secondary), when it names that role's target. It never gives one. A line that names a weapon (anti-tank weapons, infantry anti-tank, artillery) names no target and takes nothing away.
- **When no copy is found,** steps 1 and 4 find nothing in words. That is normal for Soviet units and for Ostheer infantry. Go on with the other steps, and add an uncertain entry that says no copy of the description was found.
- **When the text no longer fits the last build,** follow the roles steps as always and add an uncertain entry. The copies date from 2014 to 2016, and several units changed a lot later.
- **How to cite.** The source's kind is that of the page: guide, wiki, or database for coh2stats. Say in the source note that the sentence is the game's own description. Take no price or other figure from the guides: they are old.
