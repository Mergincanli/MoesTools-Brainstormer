# Batch R4 fill, second half: hesitations, gaps and unclear rules

541 hesitations and 83 gaps in the reports of 20 research agents, and 236 unclear rules, 107 from them and 129 from the 22 checkers (36 units of Halo Wars, Halo Wars 2, Planetary Annihilation and MechWarrior). Paths are normalised (indexes dropped). Every hesitation has a verdict in the job's `check.json`, under settled. b21 and b22 are the two correction rounds over a whole game.

Fields with the most hesitations:

- `roles.secondary`: 32
- `armament.range`: 25
- `roles.primary`: 23
- `body.plan`: 22
- `armament.family`: 22
- `countered_by`: 21
- `abilities.patterns`: 20
- `body.size`: 20
- `armament.traits`: 20
- `abilities`: 18

## b01-hw1: hw1.cutter.elephant, hw1.forge.cyclops

### hw1.cutter.elephant

9 hesitations, 2 gaps.

- **armament.mode**: chose deployed (turrets work only when planted); alternatives No mode: machine guns fire while driving and become the primary weapon. The manual says deploying activates the turrets. The data does not gate the three machine guns (they have moving-accuracy values; only the upgraded roof cannon sits on a lockdown-named mount). No page read says they fire on the move. This choice drives the roles: as primary they would give anti-air at step 4 (the largest data bonus is against air).
- **armament.slot**: chose secondary with mode, no primary; alternatives primary with mode; alternate with mode (as Nakovalnya, where a button is silenced). The base form fires nothing; the rule's 'secondary with mode' wording assumes a primary that keeps firing, and alternate assumes something is replaced.
- **roles.primary**: chose assault; alternatives engineer; anti-air. Step 1: Mobile Mini-Base names no role. Step 2 does not apply as written (it has its own guns and no gunner seats in play), so step 5 gives assault. Reading the turrets as gunner guns on a unit built to train troops gives engineer, which is what the unit is really for.
- **roles.secondary**: chose engineer, anti-infantry; alternatives anti-infantry, anti-air. Engineer at step 2 (deploy and train buttons; a spawn point is engineer by the buffer rule's wording). Anti-infantry and anti-air both rank at step 3 and the roles list puts anti-infantry first.
- **abilities.patterns**: chose produce-unit-in-field; alternatives host-spawn-point. By the two summaries: it stops, unfolds and makes new lasting units at its side for money, which is produce-unit-in-field; host-spawn-point is about where existing teammates respawn or where factory output is sent.
- **crew.model**: chose solo; alternatives driver-gunner. Three turrets aim on their own mounts and fire together, but they are one weapon entry, work only when the driver cannot drive, and there is no main weapon for a driver to keep.
- **body.plan**: chose box-carrier; alternatives multi-turret. Enclosed hull with a troop bay and small turrets; it carries nobody in skirmish. multi-turret is for huge units and starts at T3.
- **armament.family**: chose autocannon; alternatives machine-gun. The manual says light autocannons; Halopedia identifies the weapon as an M247 machine gun. Official first.
- **armament.range**: chose off-screen; alternatives long. Stock reach 60 is over 1.5 times the Marine rifle (25) and past the Elephant's sight (55). The upgraded file cuts the machine guns to 45.
- **Gap, roles.primary**: used assault; wanted engineer. A mobile barracks whose guns only guard it.
- **Gap, body.plan**: used box-carrier; wanted mobile factory hull. No body plan for a vehicle that unfolds into a factory; it carries nobody.

### hw1.forge.cyclops

9 hesitations, 2 gaps.

- **abilities**: chose Throw special left out; alternatives Add the ability: {"name":"Throw","kind":"active","source":"innate","cooldown":"medium","summary":"Tears wreckage off a ruined vehicle or a building and lobs it at a distant enemy, hurting everything near where it lands.","patterns":["fire-power-shot"]}. RECOMMEND ADDING IT. The brief says only hidden text on the Halo Wars page mentions the thrown debris; that is wrong. The official manual names Throw as the Cyclops's starting special attack, the data has ability UnscCyclopsThrow (recovery 20, so cooldown medium) and a long-reach area ThrowWeapon, and Halo Nation and Halopedia's John Forge gameplay page describe it. I followed the explicit instruction and recorded it in uncertain/abilities. If added: name the sources under abilities, and reword the 'fists reach nothing in flight' weakness and the aircraft countered_by, since Halo Nation says thrown pieces hit air. Pattern choice is mine to check (fire-power-shot fits better than throw-explosive).
- **class**: chose walker; alternatives infantry. Power-suit rule: walker at medium size or bigger. The data counts it as Infantry and transportable.
- **body.size**: chose medium; alternatives small. Collision radius 2.5 against a Marine's 1 and a height of 4.3 m (Halo Nation). Small would make it infantry with light armour.
- **armour.class**: chose medium; alternatives light. Armour map step 1 gives light (LightArmored); the soldier rule for suits bigger than a soldier wins over every step.
- **armament.mount**: chose limited-arc; alternatives free-aim; body-aim. The data lets the torso hardpoint turn 45 degrees each way, read as a torso that twists partway.
- **armament**: chose acquired repair-tool weapon linking upgrade-in-field and repair-allies; alternatives an ability with source upgrade. It is used with the ordinary order on a target and the repair-tool family fits.
- **armament.delivery**: chose beam, range short; alternatives melee, range melee. No page says how the repair reaches; family defaults used although the arms touch what they mend.
- **lineage**: chose cyclops; alternatives leave it out. Halo Wars 2 has a Cyclops with the same name but a different job (gun-armed anti-vehicle). Halopedia presents them as counterparts, and the hw1 notes say a design HW2 also has takes the hw1 slug. The hw2 coder should agree with this.
- **strengths**: chose includes immune:emp; alternatives leave it out. Reasoned from the data's object types (no EmpEffectNormal) and the manual's EMP rule; it can still be frozen or flash-banged.
- **Gap, roles**: used assault; wanted siege. A melee structure wrecker; siege's requires needs lobbed, drop or long reach, and no other role means 'kills buildings'.
- **Gap, armament.traits**: used []; wanted anti-structure bonus. The extra damage against buildings has no weapon trait, so it lives only in the summary.

### Unclear rules

- (researcher) **Mode-only weapons with no primary**: Slot rules do not say what a weapon is when the base form fires nothing and a mode adds it. The answer changes roles.primary step 4 (there is no main weapon), and through it the flavour score.
- (researcher) **Roles step 2 and armed builders**: A unit built to build or train that has its own self-aiming guns is neither unarmed nor gunner-seat armed, so it falls to assault.
- (researcher) **Off-screen for short guns in Halo Wars**: Ranges of 60 against a sight of 55 make ordinary machine guns off-screen, which reads oddly but follows the rule.
- (researcher) **Soldier rule against armour map**: For a suit bigger than a soldier the soldier rule overrides the map's light to give medium; confirm this is meant for hw1's LightArmored.
- (researcher) **Copies of one gun on separate mounts and driver-gunner**: The proposal rule counts two weapons on separate mounts; three turrets of one gun are one entry and cannot be split between seats.
- (researcher) **Lineage with a changed job**: The Ids rule asks for the same job and name, or a source presenting it as the same unit; the Halo Wars 2 Cyclops shares the name with a different job.
- (checker) **A weapon that only a mode has, with no primary**: The slot rule does not cover a base form that fires nothing. The choice between secondary and alternate changes roles.secondary, and with no primary entry roles.primary steps 3 and 4 have nothing to read.
- (checker) **Roles step 2 and armed builders**: A commanded unit has no seats, so a mobile barracks with guard turrets fails step 2 and lands on assault, which looks wrong for the Elephant.
- (checker) **Size of a big power suit**: The small example names power-suit troopers and examples win over measurements, yet the power-suit row allows medium suits. Say that the example means suits of one soldier's size.
- (checker) **Soldier rule against an armour map**: For a big suit the soldier rule overrides the map and gives an armour class that contradicts how the game's weapons treat the unit.
- (checker) **Off-screen in Halo Wars**: Ordinary machine guns come out off-screen because they reach slightly past a short sight figure.
- (checker) **Copies of one gun on separate mounts**: The driver-gunner rule counts two weapons; it does not say whether identical turrets that are one entry count.
- (checker) **Lineage when the job changes**: A source that calls two units counterparts may or may not present them as the same unit.

## b02-hw1: hw1.arbiter.arbiter, hw1.brute-chieftain.brute-chieftain

### hw1.arbiter.arbiter

15 hesitations, 3 gaps.

- **abilities**: chose own passive entry for the ally boost of Blinding Rage, rally-allies plus upgrade-in-field; alternatives only a line in the Rage summary; rally-allies linked on Rage itself. abilities[] says an upgrade that changes how another ability works is no entry of its own, but it also asks for a passive entry when a named upgrade adds a mechanic no term covers. The boost acts on other units, so I took the second; the text does not say which clause wins.
- **abilities.kind**: chose toggle; alternatives channel; active; ultimate. Rage swaps in the stronger blades, and Paired entries asks for a toggle with an alternate weapon. No page read says how it is switched off or what happens when supplies run out.
- **armament**: chose alternate entry without a mode; alternatives one sword entry only; a mode with a faster speed. Weapon entries rule 1 asks for an alternate when a mode changes what a weapon can hit. Rage also doubles his speed, but modes[] is for second forms and Stock values leaves temporary boosts out, so there is no modes entry.
- **armament.can_target**: chose low air and high air included; alternatives ground targets only. Halopedia and the stock game data let any Rage reach aircraft; Halo Nation gives that to the fully upgraded Rage alone. The notes say to follow the data.
- **armament.traits**: chose splash; alternatives none. The rule was clear (a radius figure counts), but only the tactics file shows it; no page mentions a sweeping blow.
- **armament.damage**: chose melee; alternatives energy. Damage step 5 gives the family default because the damage map has no LeaderPower entry; its two exceptions do not lead to energy although the blades are plasma. Recorded in fit_notes.
- **roles.secondary**: chose anti-infantry, buffer; alternatives scout; anti-air; raider. Scout meets its requires through the cloak pattern, but no source has him scout. Anti-air meets its requires through the Rage swords, but no source says he is strong against air. Raider fails on speed. Buffer rests on an upgrade (step 5).
- **abilities.kind**: chose triggered; alternatives passive. Each blow he takes causes one return, as in the coded Arcing entries; the pages only say he reflects damage. The pattern summary speaks of attackers close by, while no source limits the return by distance, so the counterplay of staying far away may not hold here.
- **abilities.patterns**: chose cloak, upgrade-in-field; alternatives stealth sensor trait. The trait note sends full invisibility to the cloak pattern. What breaks the cloak is in no source read.
- **abilities.patterns**: chose switch-weapon-mode, overclock-self; alternatives leap added. The lunge goes to a chosen enemy, and no source shows it crossing walls or landing on a free spot, so leap and its mobility trait were left out.
- **body.plan**: chose humanoid; alternatives power-suit. Halopedia's lore page on Arbiter armour gives such suits a shield and camouflage, which could be read as powered armour, but no Halo Wars source calls it that and the game data gives him no shield.
- **confidence**: chose medium; alternatives high. Official text and two sites agree on nearly everything, but the split over Rage and aircraft decides coded terms (targets, the anti-air trait). The tie-break's examples do not name target lists.
- **lineage**: chose arbiter; alternatives left out. The Arbiter of Halo Wars 2 is the same hero with the same swords and a Rage; I did not check how the hw2 entry is being coded.
- **combos.ref**: chose role:assault; alternatives class:infantry; class:vehicle. The source names only nearby allied units; no link stands for any fighting unit, so I took the job of whoever stands beside him.
- **mobility.speed**: chose medium; alternatives fast. The rule was clear (a ratio on the edge goes to the band nearer medium); noted because the value sits exactly on it, for both leaders.
- **Gap, abilities.patterns**: used switch-weapon-mode, overclock-self; wanted drain-team-funds. The running cost comes from the shared supplies. By the resources list that is not a gauge on the unit, so no resource term was used.
- **Gap, armament.traits**: used splash, anti-air; wanted healing on a kill. Defiant Rage heals him for each kill; heals on hit is about damage dealt and heal-self about a key.
- **Gap, armament.damage**: used melee; wanted energy. Plasma blades whose damage category the map does not list.

### hw1.brute-chieftain.brute-chieftain

11 hesitations, 3 gaps.

- **roles.primary**: chose assault; alternatives anti-armour. The rollover text says the hammer destroys heavy vehicles, which step 4 would read as anti-armour, but that role's requires fails on melee damage, so step 4 skips it and step 5 gives assault. Recorded in fit_notes.
- **roles.secondary**: chose disabler, area-denial; alternatives disabler only; anti-infantry. Vortex is a damage field, so area denial fits its pattern, but it moves and ends with the money, while the tie-break wants something that stays on the ground. Disabler rests on Vortex holding units and on the later stuns.
- **armament**: chose one acquired hammer with the stun trait, then Birthright and Destiny as abilities; alternatives no second weapon, the stun as a passive ability; one acquired hammer for each of the three upgrades; one acquired hammer holding pull-target and execute-target too. Weapon entries rule 6 gives an entry for each step that changes the family, and none does; yet stun is a word-list trait, so it cannot be a passive ability, and the stock hammer may not carry it. The game data swaps a different hammer in at each step.
- **armament.traits**: chose none; alternatives stun. The leader rollover text already speaks of stunning, while the Inheritance texts and the data add the stun later. I followed the upgrade texts.
- **armament.traits**: chose stun only; alternatives stun, splash. In the data Destiny's hammer also has a damage radius, but an acquired weapon is coded as unlocked, before further upgrades, so the wider blow is only in the summary.
- **abilities.kind**: chose channel; alternatives toggle; active. The sources say the player or the enemy can stop it, which reads as interruption; none says a key is held.
- **abilities.patterns**: chose leave-hazard-zone, pull-target; alternatives leave-hazard-zone only. Pull-target's summary speaks of one target at a time; Vortex takes many. The batch note lists it for Vortex, so I linked it.
- **abilities.kind**: chose triggered; alternatives passive. The Temple table ties the pull to a charged hammer, the manual only to combat. The data action named Charge may be a rush rather than a build-up.
- **abilities.patterns**: chose execute-target, upgrade-in-field; alternatives no pattern, the kill only in the hammer summary. It kills one kind of target outright but only once stunned, which fits the pattern's variants with a condition; part-of-the-weapon effects could also stay in the weapon entry.
- **confidence**: chose high; alternatives medium. The rollover and upgrade texts differ on where the stun comes from, but the manual and the upgrade row settle it, so no drop.
- **counters.ref**: chose armour-class:heavy; alternatives class:vehicle. The text says heavy vehicles, so the matchup rule points here. In the damage table the Wraith is a shielded target and takes only half from the hammer.
- **Gap, roles**: used assault, disabler, area-denial; wanted anti-armour. Official text names heavy vehicles as his prey, but melee damage fails the role's requires.
- **Gap, abilities.patterns**: used leave-hazard-zone, pull-target; wanted detonate-on-release. The stored blast at the end is the point of the ability.
- **Gap, abilities.patterns**: used leave-hazard-zone, pull-target; wanted drain-team-funds. Same running cost as Rage, at a faster rate.

### Unclear rules

- (researcher) **Upgrades that extend an ability**: abilities[] folds an upgrade that changes another ability into that ability's summary, yet asks for a passive entry when a named upgrade adds a new mechanic. Blinding Rage does both. A line saying that an effect on other units gets its own entry would settle it.
- (researcher) **Upgrades that add a trait to a stock weapon**: Rule 6 counts acquired weapons by steps that change the family, and rule 8 drops upgrades that only change numbers. An upgrade that adds a word-list trait to the same weapon (the hammer's stun) falls between the two.
- (researcher) **LeaderPower damage**: The hw1 damage_map has no entry for this weapon type, which both leaders' weapons and powers use. Step 5 covers melee weapons; for the Prophet's beam and other leader powers an entry may be wanted.
- (researcher) **Area denial and a moving field**: The tie-break wants something that stays on the ground. Vortex links an area pattern but can be steered.
- (researcher) **Confidence and target lists**: The high or medium tie-break gives examples of coded terms but does not say whether a contradicted target type counts. I read it as counting.
- (checker) **Anti-air trait in a one-layer game**: can_target lists high air for any weapon that attacks air units when fliers are not split, the trait rule then sets anti-air, and the same trait is barred from melee. A boarding sword attack hits all three.
- (checker) **Armour map for heroes**: Step 1 makes both Covenant leaders light although each has more health than the heavy battle tank.
- (checker) **Patterns of a folded upgrade**: abilities[] folds an upgrade into the changed ability's summary but says nothing about the pattern its new mechanic would link (Blinding Rage and rally-allies).
- (checker) **Upgrade that adds a trait to a stock weapon**: Falls between the step rule for acquired weapons and the rule against numbers-only upgrades.
- (checker) **Kind of a paid, cancellable power**: Neither active nor toggle mentions an effect that runs and drains until cancelled; channel asks for a held key.
- (checker) **Area denial and a moving field**: The tie-break wants something that stays on the ground; a steered vortex links an area pattern.

## b03-hw1: hw1.prophet-of-regret.prophet-of-regret

### hw1.prophet-of-regret.prophet-of-regret

21 hesitations, 5 gaps.

- **class**: chose hover; alternatives infantry; aircraft. The class descriptions fit the anti-gravity throne, and the brief says hover, but the game data types him as infantry. No written rule says which wins for a lone rider on a personal hover seat.
- **nature**: chose crewed-machine; alternatives organic. The crewed-machine coding rule asks for people inside and he sits visibly on the throne. The game data gives him an infantry type, a flesh surface and no EMP type. organic is not allowed for the hover class. Fit note written.
- **armour.class**: chose heavy; alternatives light; medium. Shielded is left out of the armour map, so steps 2 to 5 apply. Step 4 names no floating throne. Step 5 (health plus shield against the Scorpion and Wraith) gives heavy. The map makes the other two Covenant leaders light although they have more health, so the three leaders come out unlike each other. This is the code I am least sure of; assault in roles.secondary hangs on it.
- **roles.primary**: chose anti-infantry; alternatives assault. The rule was clear (step 4, damage table); the bonus is largest against infantry.
- **roles.secondary**: chose anti-armour, assault; alternatives assault alone; empty; raider; area-denial; siege. anti-armour: the plasma cannon's multiplier against the Medium category is a little above 1, and energy damage meets the requires, so roles.secondary step 3 gives it, although the gun does less than half damage to tanks and the role description hardly fits. raider fails its speed requires after the title update slowed him. siege's coding rule covers no steered beam. area-denial needs something that stays on the ground.
- **body.plan**: chose open-mount; alternatives casemate; disc. casemate would allow body-aim with no atypical entry, but the bodies tie-break ties open-mount to an exposed rider. The fixed-gun tie-break compares only casemate and hull-turret.
- **body.size**: chose medium; alternatives small. No example covers a throne; measured from the footprint in objects.xml, as the sizes rule says.
- **mobility.speed_raw**: chose 1.2; alternatives 1.5; 2. objects.xml gives twice the Marines' speed; techs_update.xml applies two percentage cuts. Reading them as successive gives 1.2; the patch note (slowed to match the other leaders) fits the first cut alone, 1.5. The band is medium for both.
- **armament.can_target**: chose infantry, ground-vehicle, structure; alternatives plus low-air and high-air. can_target step 4 needs a source saying the weapon attacks aircraft. None was found, and none denies it. From the data (no ban, full damage multiplier) it may well be able to.
- **armament.family**: chose plasma; alternatives machine-gun. Bolts that travel are plasma by the tie-break; the data only files the damage under SmallArms.
- **armament.mount**: chose body-aim; alternatives limited-arc; free-aim. The data gives him no turret hardpoint; the fuel rod cannon names a Torso hardpoint that his object does not define. Read as fixed (mount step 6).
- **armament.family**: chose cannon; alternatives plasma; rockets. Fuel rods are explosive shells in the wiki's own weapon page, and the registry maps the ordinary FuelRod category to armour-piercing, which plasma does not allow. No tie-break names fuel rods. Other hw1 units with fuel rods should use the same family.
- **armament.damage**: chose explosive; alternatives armour-piercing. His fuel rod uses the leaderPower category, which the damage map leaves out, so step 5 applies: no anti-tank bonus, but an area radius, so explosive. The Banshee and turret fuel rods will come out armour-piercing by the map.
- **abilities.kind**: chose channel; alternatives toggle; active. The sources say one press starts it and the stick steers it; none says how it ends. It runs only while the player steers and pays, which is closest to channel.
- **abilities.cooldown**: chose medium; alternatives left out. abilities.xml has a recovery time on the power's entry, and the manual says specials recharge, but no page times Cleansing.
- **abilities.patterns**: chose empty; alternatives bombard-area; leave-hazard-zone. The brief names steer-orbital-beam and drain-team-funds as proposed; the registry note for hw1 suggests bombard-area. bombard-area's summary makes the delay and warning the heart of it, and nothing read shows a delay; the player chases targets with a live beam. leave-hazard-zone is fixed to the ground.
- **abilities**: chose a passive ability linking launch-drones and upgrade-in-field; alternatives an acquired drone-launcher weapon with auto-target. The pattern's summary includes bought add-ons, but the Granularity rule sends always-on effects to the word-list term, and Paired entries says a weapon added by an upgrade has no ability. The brief and the registry note both say launch-drones, so I followed them.
- **modes**: chose a mode with via upgrade-in-field, no ability entry; alternatives a passive ability Divine Absolution as well; mobility trait transform. Buying an upgrade is never an ability, and what it adds (flight) is covered by word-list terms in the mode. The modes text speaks of deploy, siege and transform modes and does not mention a permanent bought form.
- **modes.mobility.base**: chose rotor; alternatives jet. He hovers; no source gives a flight layer. The registry says nothing of layers in hw1.
- **strengths**: chose immune:emp; alternatives leave out. Reasoned only from a missing object type in the data. The same reading says a Spartan cannot board him (no boarding type); I left that out as it is said by no page.
- **countered_by**: chose role:anti-air plus unit:hw1.covenant.vampire; alternatives pattern:disable-machine; pattern:lock-in-stasis. lock-in-stasis shields its victim, which the Vampire's stasis does not; disable-machine would also cover the Gremlin's EMP, which should not touch him. So the job link stands beside the unit link.
- **Gap, abilities.patterns**: used none; wanted steer-orbital-beam. See new_mechanics.
- **Gap, abilities.patterns**: used none; wanted drain-team-funds. See new_mechanics.
- **Gap, nature**: used crewed-machine; wanted organic. organic is not allowed for hover; an exposed rider on a floating seat is both.
- **Gap, modes.via**: used upgrade-in-field; wanted . A permanent bought change of form; fits the pattern summary, though the mode rule does not foresee it.
- **Gap, armament.can_target**: used ground targets only; wanted a source on whether he can shoot aircraft. Footage or a guide could settle it.

### Unclear rules

- (researcher) **Armour of the Covenant leaders in hw1**: The armour map makes the Arbiter and the Chieftain light through CovenantLeader, while the Prophet, left out as Shielded, goes to step 5 and comes out heavy with less health than either. A line in the registry notes for him would settle it.
- (researcher) **Small bonus as anti-armour**: roles.primary step 4 counts any multiplier above 1. With energy damage the Prophet's plasma cannon therefore gives anti-armour, although it is poor against tanks. Other Covenant plasma weapons in the SmallArms category will do the same.
- (researcher) **Permanent upgrade forms**: Whether a bought, one-way new form is a mode, and whether it also needs an ability entry, is not written down.
- (researcher) **Bought escorts**: launch-drones ability or drone-launcher weapon: the pattern summary and the Granularity and Paired entries rules point different ways for add-on drones that act by themselves.
- (checker) **Armour of a shielded leader on a hover seat**: Shielded is outside the hw1 armour map, so the Prophet goes to step 5 and is heavy, while the two other Covenant leaders, with more health, are light by the map. The value stays by the rule; an uncertain entry is on armour/class. A registry line for him would settle it.
- (checker) **Anti-armour from a small bonus**: Any multiplier above 1 counts, so a 1.2 against the Medium category makes anti-armour although the gun is poor against Heavy. Kept by the rule; uncertain entry on roles/secondary.
- (checker) **Bought permanent forms**: The rules do not say whether a one-way bought form is a mode or only a note on upgrades.
- (checker) **Bought escorts**: The launch-drones pattern takes bought add-ons, while the Granularity and Paired entries rules point towards a weapon entry for things that act by themselves.
- (checker) **Size of a large rider the game counts as infantry**: The sizes text makes counted infantry small, but the open-mount body only allows medium.

## b04-hw1: hw1.covenant.vampire, hw1.covenant.banshee

### hw1.covenant.vampire

11 hesitations, 1 gaps.

- **roles.secondary**: chose disabler, anti-armour; alternatives anti-infantry; raider. Anti-armour rests only on a small data bonus of the side guns against medium vehicles, while both wikis call the unit poor against the ground.
- **armament.family**: chose autocannon; alternatives machine-gun; flak. No page names a family for a crystal needle launcher.
- **armament.traits**: chose homing, anti-air; no splash; alternatives add splash. The manual and the chart speak of a large hit area, but the data gives this gun no blast radius.
- **armament**: chose needler as primary; alternatives plasma cannons as primary. The data file lists the cannons first; the manual, the Summit table and the wikis lead with the needler.
- **armament.can_target**: chose air and ground; alternatives ground only. Air targets rest on target priorities in the tactics file alone.
- **armament.range**: chose off-screen; alternatives long. The reach is beyond the unit's own sight, so the reach test gives off-screen, although the distance is modest next to real artillery. Same for armament/1.
- **crew.model**: chose driver-gunner; alternatives solo. Two kinds of gun fire at once from separate mounts, so a gunner seat is proposed; the background text has one pilot.
- **abilities.patterns**: chose disable-machine, drain-health; alternatives lock-in-stasis; add upgrade-in-field; separate entries for the two upgrades. Nothing read says the held craft is immune to harm. Drain health is true only after an upgrade, and the upgrades add no new weapon or button.
- **abilities.kind**: chose active; alternatives channel; ultimate. One button with a recharge; whether the pilot must keep holding it was not stated on any page.
- **flavour_affinity**: chose empire, allied; alternatives empire. Judgement call on the hold-and-drain trick.
- **body.size**: chose large; alternatives medium. No size example covers a Covenant flier.
- **Gap, abilities.patterns**: used disable-machine, drain-health; wanted detonate-victim. No registry pattern covers blowing up the target of a hold or drain so that its own side is hurt.

### hw1.covenant.banshee

13 hesitations, 0 gaps.

- **roles.primary**: chose anti-air; alternatives anti-armour; anti-infantry. The role line names no role, so the largest damage bonus decided. On the main guns that is against fliers, ahead of soldiers and vehicles. The manual's triangle and the wikis treat this unit as mainly a ground and vehicle attacker.
- **roles.secondary**: chose scout, raider; alternatives anti-armour. Three roles qualify and only two fit. The official site's words for scouting and harassing were ranked ahead of what the triangle and the second gun imply.
- **body.size**: chose medium; alternatives large. A small one-seat flyer sits between the examples.
- **armament.family**: chose cannon; alternatives plasma. The game text does not say what the shot is made of; one wiki page describes a solid explosive round.
- **mobility.speed**: chose fast (data); alternatives very-fast. One wiki calls it the fastest unit in the game; the data puts several units above its stock speed, and its figure sits on the edge between two bands.
- **mobility.traits**: chose none; alternatives boost. The boost only exists after an upgrade; it is coded as an ability and left out of the stock movement traits.
- **armour.models**: chose flat-pool; alternatives add evasive. The data has a dodge action with no stated chance and no page mentions it.
- **abilities.cooldown**: chose spam; alternatives short; none. The data gives a short recovery, but marks it as an attack recovery.
- **abilities.patterns**: chose dash, upgrade-in-field; alternatives overclock-self. Nothing read says the boost costs health or heat.
- **on_death.outcomes**: chose bail-out (proposal); alternatives death-blast (in-game). The crash comes from an upgrade bought for every Banshee, not from the stock unit.
- **counters**: chose vehicle class only; alternatives add role:anti-infantry matchup in counters; add it in countered_by. The manual says infantry beats aircraft while the wikis say this flyer is good against soldiers, so soldiers are on neither side.
- **confidence**: chose high; alternatives medium. Core facts agree across the manual, the Summit table and the data, but speed and the Sacrifice trigger are told two ways. The same question applies to the Vampire (needler splash, speed, upgrade effects).
- **cost_band**: chose very-low; alternatives low. The price is only just under the low threshold.

### Unclear rules

- (researcher) **Primary role from the largest damage bonus**: For an all-round attacker the step picks the biggest multiplier even when official and community text describe another job, as with the Banshee.
- (researcher) **Roles from small bonuses on a second weapon**: It is not clear whether the fit-the-description test blocks anti-armour when wikis, but no official text, call the unit poor against ground targets.
- (researcher) **Unit-wide upgrades and on_death**: Say whether a crash or blast that needs a building upgrade, bought once for all copies, counts as the unit's own in-game death outcome.
- (researcher) **Upgrade-only movement traits**: Say whether a speed burst unlocked by upgrade goes into mobility traits or only into abilities.
- (researcher) **Patterns added by upgrade to an existing button**: Say whether a pattern that is true only after an upgrade may sit on the base ability, and whether upgrade-in-field then applies.
- (researcher) **Confidence when one or two points conflict**: Say whether disputed speed or trigger details lower a unit from high to medium.
- (checker) **Primary role from the largest bonus (step 4)**: The Banshee becomes anti-air because its plasma guns have a slightly larger multiplier against air than against infantry, while the manual's triangle and both wikis present it as the answer to vehicles, and its second gun has a far larger bonus against armour. Suggest letting official strong-against text win over a data bonus when both name a target.
- (checker) **Anti-armour from a small bonus on a side weapon (secondary step 3)**: The Vampire gets anti-armour from a multiplier of 1.2 against medium vehicles, although the same type does well under full damage to heavy ones and both wikis call it poor against the ground. A minimum bonus, or the average over the kind's categories, would stop this.
- (checker) **Off-screen by reach past own sight**: Both Vampire weapons come out off-screen only because their reach passes its short sight figure. The registry note expects this for many Halo Wars vehicles.
- (checker) **Homing shots that are not missiles**: Say whether seeking needles, bolts or shards in a commanded game are guided missiles (lock-on) or keep their family with the homing trait.
- (checker) **Patterns and movement traits that only an upgrade gives**: Say whether an innate button may link a pattern that is true only after an upgrade (Stasis Drain), and whether an upgrade-only boost goes in mobility.traits.
- (checker) **Unit-type upgrades and on_death**: The rule excludes powers and upgrades for the whole faction. Sacrifice is bought once for one unit type; say whether that is excluded too.
- (checker) **Confidence when the game data and a wiki clash**: By the current practice a unit drops to medium although the registry says the data wins. The same clash on an uncited page leaves the other unit at high, so the level depends on which pages fill the five slots.

## b05-hw1: hw1.covenant.hunter, hw1.covenant.ghost

### hw1.covenant.hunter

16 hesitations, 2 gaps.

- **roles.secondary**: chose empty; alternatives anti-infantry; anti-air. Both guns have the splash trait (a blast radius in the tactics file), which gives anti-infantry under roles.secondary, and the damage table gives the fuel rod type a bonus on air. Both are dropped because in-game tips (strings 24492 and 25766 in the legacy string table) say to counter Hunters with infantry or air power and to keep them from aircraft. That table is a third-party copy of Halo Wars 2 data, and the batch note says it only backs the Halo Wars tables. If it does not count as official text, anti-infantry comes back (the drop rule reads official text only, and Halopedia's calling them poor against infantry would then not drop it). Anti-air stays out either way, because can_target has no high air.
- **armament.can_target**: chose infantry, ground-vehicle, structure; alternatives add low-air and high-air. The damage table gives fuel rod hits well over full damage on air, but the tactics file lists no air target priority, Halopedia says they are useless against aircraft and no page says they can fire at fliers. Sources pull apart.
- **armament.family**: chose cannon; alternatives plasma; rockets. The plasma-or-cannon tie-break wants the game's own words on plasma bolts or shells; none were found. Cannon also lets the mapped armour-piercing damage through without a rule break.
- **armament.delivery**: chose projectile; alternatives lobbed. Halopedia compares the stock cannon to a mortar; the game data's fuel rod projectile has no gravity flag, unlike the Wraith mortar's. Lobbed with long range would also have opened siege as a secondary role.
- **armament.family**: chose laser; alternatives plasma; cannon. A held beam is laser by the plasma-or-laser tie-break; the fuel rod damage type then breaks laser's damage list (recorded in atypical).
- **armament.traits**: chose splash; alternatives no splash. A radius figure in the data counts; no source calls it tiny, but it is small next to other blasts.
- **body.size**: chose small; alternatives medium. Sizes says examples win over measurements and infantry is a small example; by obstruction radius a Hunter is well over twice a Marine's width. Medium would also break squad's and humanoid's size rules.
- **body.plan**: chose humanoid; alternatives power-suit; beast. An in-game string speaks of creatures packed into assault armour, but no source says powered armour or exosuit.
- **armour.class**: chose light; alternatives heavy. Step 1 (LightArmored in the armour map) is clear; in-game text calls them heavily armoured. The weakness armour-class:light rests on the data's multipliers.
- **armour.models**: chose flat-pool; alternatives regen-shield; charge-shield. The Bonded Shield comes with an upgrade and only deflects, adding no shield points; the batch note puts upgrade shields in armour.notes.
- **crew.model**: chose squad; alternatives solo. Two bodies bought and ordered as one; squad's wording (two or more soldiers as one unit) fits. One entry for the pair, body.count 2.
- **abilities**: chose passive upgrade ability, patterns upgrade-in-field; alternatives armour.notes only. The batch note names the Bonded Shield among upgrade shields for armour.notes; it is also recorded as an ability because deflecting is a mechanic no word-list term covers.
- **abilities.patterns**: chose upgrade-in-field only, fit_note bond-with-partner; alternatives band-together. Band-together's counterplay (thin the group) is close, but it needs a crowd of a set group near each other.
- **mobility.speed**: chose medium; alternatives fast. Ratio sits exactly on the medium/fast edge (rule: nearer medium); a tip calls them fast.
- **mobility.notes**: chose figures from objects.xml; alternatives . Whether squads move at body Velocity in the engine is unchecked (batch note).
- **lineage**: chose hunter; alternatives none. Halo Wars 2's Banished field Hunters (Halopedia's Raid Camp table), so the hw1 slug is used per the batch note.
- **Gap, abilities.patterns**: used upgrade-in-field; wanted deflect-shots. A passive that turns aside part of incoming projectiles; no pattern or armour-model term covers it. Jackals' gauntlet is probably the same mechanic.
- **Gap, abilities.patterns**: used upgrade-in-field; wanted bond-with-partner. A damage boost that holds only while both bonded bodies live.

### hw1.covenant.ghost

16 hesitations, 0 gaps.

- **armour.models**: chose evasive; alternatives flat-pool. The brief asks for evasive, and abilities[] says to record what an upgrade adds (an ability or a term) and to use a term where one covers it. Against that: the stock Ghost has no dodge (the Strafe upgrade switches the data's Dodge action on), Stock values puts upgrade changes in notes, and the batch note sends upgrade shields to armour.notes for that reason. If stock values apply to armour models, change models to flat-pool and the strength armour-model:evasive to a pattern or notes mention; decide this one in the merge pass.
- **abilities**: chose no Strafe or Scout Shield ability entry; alternatives passive upgrade abilities for Strafe and Scout Shield. Both are covered by armour-model terms (evasive, regen-shield), so the ability rule says use the term; the Scout Shield's term is left out of models by the batch note and lives only in armour.notes (and in the upgrade-in-field strength).
- **abilities**: chose ability (dash, upgrade-in-field); no ram weapon entry; alternatives acquired weapon with delivery ram beside the ability. The brief speaks of a dash with delivery ram. Abilities carry no delivery field, and a ram fired from the special-attack button is an ability, not a weapon (Weapons vs abilities). The tactics file does hold a Ram weapon and a collision action.
- **abilities.cooldown**: chose short; alternatives none. Only the data's RecoverTime gives it; read as seconds.
- **roles.secondary**: chose raider, anti-infantry; alternatives raider, anti-armour; raider, anti-air. The table gives a slight bonus on Medium armour, a larger one on Light infantry and a larger one still on air. By list order anti-armour would precede anti-infantry at step 3; it is left out because its description (kills vehicles) does not fit a gun that does under half damage to tanks and that Halopedia calls poor against most armour. No official text names armour as a weak point, so the drop rule does not settle it.
- **armament.can_target**: chose infantry, ground-vehicle, low-air, high-air, structure (with anti-air trait); alternatives no air. Rests on Halopedia saying it does poorly against air (so it can fire on them) and on the data's aircraft target priority and air bonus. No page plainly says the Ghost shoots aircraft. Air is left out of counters and countered_by because the two disagree on who wins.
- **armament.family**: chose plasma; alternatives machine-gun; autocannon. Plasma bolts, not bullets. The data's AASmallArms type is not in the damage map, so energy is the family default.
- **body.plan**: chose casemate; alternatives open-mount. Nose-fixed guns fit casemate; the exposed rider fits open-mount, whose mount list forbids body-aim.
- **body.size**: chose medium; alternatives small. No size example names a one-seat hover bike; data obstruction radius is several times a Marine's and under the Warthog's.
- **class**: chose hover; alternatives vehicle. Anti-grav skimmer; the data gives it ground movement and no page says it crosses water.
- **mobility.handling**: chose drift; alternatives strafe. Hover default; the Strafe upgrade's sideways jinking is an upgrade and the game is commanded, so no tie-break reason applies.
- **mobility.traits**: chose none; alternatives boost. The ram is aimed at a unit, not a free burst, and comes by upgrade.
- **armour.class**: chose light; alternatives . Step 2 (official site's armour word) since Shielded is outside the map; step 4 agrees.
- **cost_band.raw**: chose 100; alternatives 125. Factory table and data against the Ghost page; same band.
- **countered_by**: chose Cobra (role:anti-armour and unit link), heavy armour, structures, hijack-vehicle; alternatives class:aircraft; pattern:disable-machine. The Spartan entry is reasoned from the data's boarding type; the Gremlin's EMP can touch the Ghost but no page pits them, so it is left out.
- **confidence**: chose high; alternatives medium. Manual entry plus two sites; Halo Nation's Ghost page repeats Halopedia's gameplay text, so it was not counted as independent.

### Unclear rules

- (researcher) **Upgrade-given armour models**: Stock values speaks of bands and says upgrade changes go in notes; abilities[] says to record what an upgrade adds, a term included; the hw1 batch note sends upgrade shields to armour.notes. Nothing says which wins for a dodge (the Ghost's Strafe) and it should be decided once for hw1 and hw2.
- (researcher) **Small bonuses in roles.secondary**: Any multiplier above full damage counts as a bonus, so a small-arms-like gun with a slight edge on light vehicles and an energy damage type qualifies for anti-armour, and list order then pushes out anti-infantry, its real job. Only the description-fit test prevents it.
- (researcher) **Splash on anti-tank guns**: A splash weapon gives anti-infantry even when every source says the unit is poor against infantry, unless official text says so.
- (researcher) **Legacy string table**: It holds what look like Halo Wars tips (they name the Elephant, the Prophet and Cobras) that no other page read carries, with clear weak points and pairings. Whether these count as official text for hw1 units should be settled for all r4 hw1 agents; it affects roles, matchups and combos.
- (researcher) **Giant infantry**: The size examples put anything counted as infantry in small, although a Hunter is far larger than a soldier and could be taken for medium by measurement.
- (checker) **Armour models that only an upgrade gives**: The abilities rule says to record what an upgrade adds, 'a term' included, and the armour_models list counts loadout picks, but Stock values and the hw1 note keep upgrades out. One sentence in the armour_models list (upgrades go in armour.notes, picks count) would settle it for hw1 and hw2.
- (checker) **Small bonuses in roles.secondary**: Any multiplier above full damage counts as a bonus, and list order puts anti-armour before anti-infantry. A light energy gun with a slight edge on light vehicles then claims anti-armour ahead of its real job. A rule that ranks by the size of the bonus, as primary step 4 does, would fix it.
- (checker) **Splash and anti-infantry**: A blast radius alone gives anti-infantry, even to a tank hunter that every page calls poor against soldiers; only the weak-point rule or the description test stops it.
- (checker) **Legacy string table as official text**: zlegacy.xml holds what read as Halo Wars tips (they name Hunters, Jackals, Cobras and Wraiths). The hw1 note lets the table back the building tables only. The Hunter's empty secondary and several matchups rest on the tips, so say once for the batch whether they count.
- (checker) **Body plan for bikes**: No plan fits an open bike with forward-fixed guns: casemate ignores the exposed rider and open mount bans body-aim. The Brute Chopper and the Halo Wars 2 bikes will meet the same gap.
- (checker) **Confidence and uncited pages**: Known problem (research/r3/rule-problems.md, item 8): whether a clash with a page that is only named in uncertain lowers the level. It decides the Hunter's confidence.
- (checker) **Shielded armour category**: The data puts the Wraith in Shielded, not Heavy, so statements about damage to tanks hold for the UNSC side only. Notes on other hw1 units that quote the damage table should be checked for this.

## b06-hw2: hw2.cutter.jerome-092, hw2.kinsano.kinsanos-cyclops

### hw2.cutter.jerome-092

18 hesitations, 1 gaps.

- **mobility.speed**: chose fast; alternatives medium. No tooltip speed word (https://www.halopedia.org/Jerome-092/Gameplay, Info line of the Halo Wars 2 section). The codex entry (https://www.halopedia.org/Phoenix_Logs, Jerome-092 entry) calls Spartans quick; the registry speaks of a description and does not say whether a codex entry counts. The https://www.halopedia.org/Season_6_(Halo_Wars_2) figure for the classic heroes sits between units called slow and fast, which would fit medium.
- **roles.primary**: chose anti-infantry; alternatives anti-armour (after the laser); generalist. https://www.halopedia.org/Jerome-092/Gameplay, prose under the upgrade lists: the stock pistols get the top grade against infantry and a middling one against everything else; the laser is an upgrade, so it does not count for the primary.
- **roles.secondary**: chose infiltrator, raider; alternatives disabler; anti-armour; anti-air; leave empty. Infiltrator rests on the codex listing a hijack among the leap's uses (https://www.halopedia.org/Phoenix_Logs), though the takeover needs the bought upgrade. Disabler fits the slam's stun (https://www.halopedia.org/Red_Team, Halo Wars 2 section; https://www.halopedia.org/Season_10_(Halo_Wars_2)) but its requirement (stun or control trait, or control pattern) is not met by a leap ability.
- **body.plan**: chose power-suit (small, so class infantry); alternatives humanoid. https://www.halopedia.org/Phoenix_Logs speaks of powered armour, which the power-suit note asks for.
- **armour.class**: chose light; alternatives medium. Soldier rule for a one-soldier power suit; no page gives him an armour word.
- **armament.range**: chose medium (family default); alternatives short. Pistols could be read as short reach; no page grades it.
- **armament.can_target**: chose includes high-air, trait anti-air; alternatives low-air only, no trait. https://www.halopedia.org/Jerome-092/Gameplay grades the stock loadout against aircraft without saying which air layer; the anti-air trait on a commanded-game hand gun looks generous.
- **armament.delivery**: chose hitscan; alternatives beam (family default). Only the franchise page https://www.halopedia.org/M6_Spartan_Laser describes the shot (a very short pulse); no Halo Wars 2 page does.
- **armament.range**: chose medium (family default); alternatives long. https://www.halopedia.org/M6_Spartan_Laser mentions a very large range in a general passage that may refer to effect rather than reach.
- **armament.traits**: chose anti-air, splash; alternatives anti-air only; add charge-up; add armour piercing. Splash comes from the radius rings in https://www.halopedia.org/Season_14_(Halo_Wars_2). Wind-up before firing and piercing appear only in franchise lore, so neither is set.
- **armament.patterns**: chose upgrade-in-field; alternatives no pattern, uncertain entry only. The only evidence is a fix for upgrading him while he sits in a vehicle (https://www.halopedia.org/Season_4_(Halo_Wars_2)); it shows the upgrade reaching a fielded hero, but not for this weapon by name.
- **abilities**: chose three entries: Spartan Slam, Hijack, Commandeer; alternatives one Spartan Slam entry with leap, hijack-vehicle and join-ally-crew; a separate stun entry; link a charge-placing pattern for the explosive. https://www.halopedia.org/UNSC_Armory Hijack upgrade row adds both boardings by name; https://www.halopedia.org/Red_Team says hijacking is done with the slam. Whether they share one button is not stated. The explosive on buildings is only in the codex (https://www.halopedia.org/Phoenix_Logs).
- **abilities**: chose Neural Implant mentioned without a tech level; alternatives tech level 3; tech level 1. Sources disagree: https://www.halopedia.org/Jerome-092/Gameplay upgrade list says 3, https://www.halopedia.org/UNSC_Armory table says 1.
- **on_death**: chose respawn, proposal; alternatives bail-out or other default; respawn, in-game. https://www.halopedia.org/Red_Team, Halo Wars 2 section: multiplayer heroes are bought again rather than revived. The player is not one who drives him in a commanded game, so the basis is proposal.
- **countered_by**: chose weapon:sniper, role:anti-infantry; alternatives only role:anti-infantry. Sniper rests on a damage raise against infantry heroes (https://www.halopedia.org/Season_10_(Halo_Wars_2)); the other on a tip written for the Omega Team hijack (https://www.halopedia.org/Jerome-092/Gameplay, Strategy, Enemies).
- **counters**: chose class:infantry, class:vehicle, class:aircraft; alternatives class:infantry only. Vehicle and aircraft entries hold only once upgrades are bought.
- **lineage**: chose omitted; alternatives an id shared with the Halo Wars Spartan. The Halo Wars counterpart is the plain Spartan (three at once, different name); Jerome by name appears there in the campaign. Left to the merge pass.
- **tier.basis**: chose Halo Wars Spartan note placed here; alternatives mobility or body notes; leave it out. The brief asked for it in notes and a unit has no general notes field. Evidence: https://www.halopedia.org/UNSC_Barracks, Halo Wars table, Spartan row.
- **Gap, roles.secondary**: used infiltrator, raider; wanted disabler. The stun sits on a leap ability, so the disabler requirement cannot be met. Recorded in fit_notes.

### hw2.kinsano.kinsanos-cyclops

13 hesitations, 1 gaps.

- **class**: chose walker; alternatives infantry. A one-operator exoskeleton (https://www.halopedia.org/Phoenix_Logs, Kinsano's Cyclops entry) read as bigger than a soldier; the power-suit note sends medium size to walker, and the https://www.halopedia.org/UNSC_Armory table types the hero as a mech. Against it: the codex files these suits as armoured infantry and the standard one is trained in the Barracks with infantry.
- **roles.primary**: chose anti-infantry; alternatives assault. Neither the type line nor the short description on https://www.halopedia.org/UNSC_Armory names a role. Anti-infantry rests on the grades on https://www.halopedia.org/Morgan_Kinsano/Gameplay (Kinsano's Cyclops section), taken as official strength text; without them step 5 would give assault (medium armour).
- **armour.class**: chose medium; alternatives heavy. No armour word for the hero; the standard unit's row on https://www.halopedia.org/UNSC_Barracks says heavy armour, which belongs to another unit.
- **mobility.speed**: chose fast; alternatives medium. No tooltip speed word (https://www.halopedia.org/Morgan_Kinsano/Gameplay); the codex (https://www.halopedia.org/Phoenix_Logs) and https://www.halopedia.org/Kinsano's_Cyclops stress speed.
- **mobility.handling**: chose pivot; alternatives strafe. Default for two legs; no page shows it sidestepping.
- **armament.mount**: chose free-aim; alternatives body-aim. Arm-held flamers on a suit; no page says whether the whole body must turn.
- **armament.traits**: chose none; alternatives splash; splash and damage-over-time; zone. https://www.halopedia.org/Morgan_Kinsano/Gameplay and https://www.halopedia.org/Phoenix_Logs say nothing about area or lingering burn.
- **roles.secondary**: chose assault, area-denial; alternatives area-denial first; area-denial only. Assault comes from an earlier step than area-denial, which rests on the bought wall. The codex (https://www.halopedia.org/Phoenix_Logs) credits the suit with control of an area, but that wording is not the role's label. The strength against buildings has no role of its own.
- **abilities.patterns**: chose leave-hazard-zone only; alternatives add upgrade-in-field, as on Jerome-092. No page shows the wall upgrade reaching a suit already fielded.
- **on_death**: chose bail-out, proposal; alternatives respawn, proposal (as for Jerome-092). Decision 3C gives bail-out to a crewed machine, and the validator rejects anything else; in the game the hero is simply gone and bought again, so the two heroes end up with different outcomes.
- **counters**: chose class:infantry, target:structure; alternatives add class:vehicle. Sources disagree: https://www.halopedia.org/Kinsano's_Cyclops rates it well against vehicles, https://www.halopedia.org/Morgan_Kinsano/Gameplay only okay.
- **variant_of**: chose hw2.unsc.cyclops (not yet researched; id assumed from the id rules); alternatives leave unset. https://www.halopedia.org/Morgan_Kinsano/Gameplay (Kinsano's Cyclops section) compares it with the base Cyclops and https://www.halopedia.org/HRUNTING_Mark_III_(S)_Cyclops lists it among its variants and says all UNSC leaders build the standard one; https://www.halopedia.org/Kinsano's_Cyclops names the older Mark III (B) line instead.
- **lineage**: chose omitted; alternatives an id shared with the Halo Wars Cyclops. This hero exists only in Halo Wars 2, and the Halo Wars Cyclops has a different job.
- **Gap, roles**: used anti-infantry, assault, area-denial; wanted anti-building. The pages rate it well against buildings; only counters target:structure carries that.

### Unclear rules

- (researcher) **speed word from a codex**: Is an in-game codex (Phoenix Log) entry an in-game description for mobility.speed? Coded as yes.
- (researcher) **anti-air trait on hand weapons**: A vague against-aircraft grade gives a pistol high-air and the anti-air trait in a commanded game.
- (researcher) **hero on_death in commanded games**: Hero mechs default to bail-out while infantry heroes can be respawn, although both are bought again the same way.
- (researcher) **upgrade abilities sharing a button**: Not clear whether two moves done through one leap are one ability entry or several.
- (researcher) **counterpart notes**: There is no unit-level notes field for a note such as the Halo Wars Spartan one.
- (checker) **speed word from the codex**: The registry speaks of the speed word in a unit's in-game description. It does not say whether a Phoenix Log entry is such a description. Read as yes for both heroes, with an uncertain entry.
- (checker) **a role named in official text but resting on an upgrade**: Secondary step 1 takes official words before any other step, while upgrades enter at step 5. When the codex describes a bought ability as part of the unit's job, the two steps give different ranks.
- (checker) **anti-air trait on pistols**: In a commanded game any attack on aircraft lists high air, and the trait then follows, although its description speaks of weapons built to bring down aircraft. The value stays by the rule.
- (checker) **second site in sources**: The rule prefers another established site to a third page of one site, even when that page has only a line or two on the unit. Here it pushed out a patch page that carries a matchup. A minimum content would help.
- (checker) **death of hero units**: Two heroes that are bought again in the same way get different proposals (respawn and bail-out), because one is infantry and one a walker.

## b07-hw2: hw2.unsc.jackrabbit, hw2.johnson.colossus

### hw2.unsc.jackrabbit

14 hesitations, 2 gaps.

- **cost_band.raw**: chose 212 (band very-low); alternatives 350 plus 15 power = 365 (band low), the unit page's multiplayer block; 220 plus 15 = 235 (very-low), the Firebase table and campaign block. Registry 'Reading a price': the newest patch note that changes it (20 March 2017, Season 1 page) wins; the table-and-page exception does not apply because they differ. The 365 reading would change the band, and no note explains it.
- **confidence**: chose high; alternatives medium. High or Medium tie-break: the price contradiction decides the cost band, but the batch rule treats the patch note (official text) as settling it even though the note matches neither current page.
- **roles.secondary**: chose raider; alternatives anti-infantry, raider; empty. A splash weapon gives anti-infantry at roles.secondary step 3 unless official text calls that target a weak point. The April 2018 notes want scouts to lose to core infantry but beat rush infantry, and the grade against infantry is middling. I read the first as a limited point and dropped the role; the rule does not say how to treat a mixed statement.
- **armament.family**: chose explosives; alternatives autocannon (rapid explosive shells; default range medium, no atypical). No tie-break covers a self-loading grenade launcher on a vehicle. Explosives names grenades but lists no projectile delivery.
- **armament.delivery**: chose projectile; alternatives lobbed. No page describes an arc; the April 2018 notes speak of faster shots. Lobbed would also bar air targets, which the grade contradicts.
- **armament.range**: chose short (family default); alternatives medium. No figure or range word anywhere read; range tie-break ends at the family default.
- **armament.can_target**: chose includes low-air and high-air (trait anti-air follows); alternatives ground only, no anti-air trait. Rests on the unit page's grade of poor against aircraft (this game's scale keeps 'cannot attack' apart). No page says outright that the grenades hit fliers.
- **armament.traits**: chose splash; alternatives no splash. Splash coding rule asks for a source saying the hit hurts an area; only the word fragmentation says so.
- **armament.name**: chose Mini-frag launcher; alternatives Grenade launcher. The name comes from the old upgrade and the codex; current multiplayer lines give the stock gun no name.
- **body.plan**: chose open-mount; alternatives hull-turret. A half-enclosed cockpit with a swivel mount fits neither term cleanly.
- **sensors.traits**: chose none (detector only with the upgrade); alternatives detector. The codex entry has the unit itself detect cloaked units; the current description lines and the registry note give it to the Support Drone upgrade.
- **abilities.patterns**: chose launch-drones; alternatives launch-drones, upgrade-in-field. No page read shows the upgrade reaching Jackrabbits already in the field (Paired entries and the registry note).
- **abilities**: chose two passive entries: innate De-capture and commander-power Raid II capture; alternatives one capture entry; de-capture as a strength only. Registry note asks for both to be recorded; neither is a button, and the abilities rule counts passives only when named as distinct behaviour.
- **combos**: chose role:anti-air (reasoned escort); alternatives empty. No page names a pairing for it.
- **Gap, roles**: used scout, raider; wanted anti-armour. Damage bonus against other scout vehicles, but explosive damage fails anti-armour's requires.
- **Gap, abilities.patterns**: used empty; wanted control-point capture and neutralise. Also abilities/2/patterns.

### hw2.johnson.colossus

13 hesitations, 2 gaps.

- **crew.model**: chose solo; alternatives driver-gunner (autocannon to the gunner, solo_fallback full-control). Separate hardpoints (shoulder and arm), but no page says the two guns fire at the same moment, and the crew rule then counts them one at a time. The task described them as fired together; in a commanded game one attack order would fire both, which the rule does not say counts.
- **armament.slot**: chose railgun primary; alternatives autocannon primary. The codex calls the railgun the primary weapon and Halo Alpha its main power; the in-game description line lists the autocannons first, and the slot rule says first listed.
- **armament.mount**: chose body-aim; alternatives slow-turret; limited-arc. Aim / mount tie-break: a shoulder gun on a walker with no turret; no page says whether the torso turns or how far the mount swings. Step 3's 'side of a hull' could also give limited-arc.
- **armament.mount**: chose limited-arc; alternatives body-aim; free-aim. Left-arm hardpoint read as a side mount with no stated traverse (tie-break step 3).
- **armament.family**: chose autocannon; alternatives machine-gun. Halo Alpha calls it a small machine gun; Halopedia, the codex and the description line call it an autocannon firing 20 mm.
- **armament.range**: chose medium (family default); alternatives long. The unit as a whole is called long range; no reach word belongs to this gun alone.
- **armament.range**: chose long; alternatives off-screen. Words say very far; nothing says past its own sight or needs a spotter.
- **body.size**: chose large (armour class heavy); alternatives huge (armour class super-heavy by check A). Sizes examples: assault mech against giant mech. The codex calls it super-heavy; its footprint from the encyclopedia figures is smaller than a tank's.
- **armour.models**: chose flat-pool; alternatives regen-shield. The unit page's lore section gives it an energy shield kit; no in-game line or patch note shows a shield. The registry note says to code a stock shield given by the unit's own sources, so this could go either way.
- **cost_band.band**: chose medium; alternatives high. Registry: with the Wraith's last listed price the thresholds move so this price falls in high; uncertain entry added.
- **roles.secondary**: chose anti-infantry; alternatives anti-infantry, disabler; empty. Anti-infantry enters at step 5 from the grade given once Stomp is bought. Disabler left out: its requires is not met by an ability with no registered pattern (fit_note).
- **abilities.patterns**: chose empty; alternatives upgrade-in-field. No page shows Stomp reaching walkers already built.
- **lineage**: chose none; alternatives colossus. StarCraft II has a Colossus too, but it is another design with another job from an unrelated series.
- **Gap, abilities.patterns**: used empty; wanted ground-slam. Shockwave around the walker that stuns and damages.
- **Gap, roles**: used anti-armour, anti-infantry; wanted disabler. Becomes claimable once ground-slam is a control pattern.

### Unclear rules

- (researcher) **firing together in commanded games**: The crew rule counts guns one at a time unless the source says they fire together, while the Conventions say one attack order fires everything in an RTS. It is unclear whether that alone counts as saying so.
- (researcher) **mounts on walkers**: The Aim / mount tie-break speaks of hulls and turrets; arm and shoulder hardpoints on a mech with no stated traverse have no clear step.
- (researcher) **weak-point drop with mixed official text**: Official notes can call a unit strong against one kind of infantry and weak against another; the roles.secondary drop rule does not say which wins.
- (researcher) **grenade launchers**: The explosives family names grenades but lists no projectile delivery, so launcher-fired grenades come out atypical.
- (checker) **Halo Wars 2 shields known only from lore**: The Shields note does not say whether a lore section or a passing codex mention gives a unit a stock shield, or whether the shield must show in play (tooltip, patch notes, gameplay prose).
- (checker) **Guns on bought drones**: No rule says whether the gun of a drone bought as an add-on is an acquired weapon beside the launch-drones ability or part of that ability; Tempest Rising units go both ways.
- (checker) **Mixed official wording on one target**: roles.secondary does not say what happens when official text has a unit beat one kind of infantry and lose to another.
- (checker) **Mounts on walkers**: The Aim / mount tie-break has no step for arm and shoulder guns on a mech when no page gives the traverse.
- (checker) **Registry note on the Jackrabbit price**: Reading a price says the Jackrabbit's page and table agree on 220 + 15. The page's multiplayer block now shows 350 + 15, and only its campaign block matches the table. The coded price does not change, but the note needs an update.

## b08-hw2: hw2.banished.scarab, hw2.colony.skitterer

### hw2.banished.scarab

17 hesitations, 2 gaps.

- **availability**: chose open; alternatives limited. Halopedia's Scarab page (Gameplay, Scarab) allows no more than three together in standard modes. Three times its population fills the highest cap exactly, and the registry note says open unless a page shows a cap of the unit's own. The page does not say whether the three is a cap of its own. Uncertain entry added.
- **roles.primary**: chose anti-infantry; alternatives assault; anti-armour. The type line (Super Unit) names no role. roles.primary step 4 fires because the page grades it strong against infantry, vehicles and buildings, and the registry note counts such grades. No bonus is larger, so the target named first wins, and that order is the wiki's prose (it matches the icon order on the Halo Wars 2 page). The result reads oddly for a super unit that a person would call an assault unit. Uncertain entry added.
- **roles.secondary**: chose anti-armour, anti-air; alternatives assault; siege. Step 3 gives both from the weapons, and the grade okay against aircraft is neither strong nor weak by the registry note, so anti-air is not dropped. Assault enters only at step 4. The strong grade against buildings has no role, because siege needs a lobbed, dropped or long-range weapon (fit_note).
- **mobility.traits**: chose climb; alternatives climb + amphibious; climb + crush. The page's design text says that it can go through water, and a campaign scene has it come from under the sea; the tooltip says it crosses every kind of terrain. No skirmish use is shown, so amphibious is left out. The registry note allows crush only where the unit's own page shows it; the patch notes speak only of a stomp.
- **mobility.speed**: chose slow; alternatives very-slow. The tooltip word in the War Council table is slow, and the registry reads it as the band. A guide (Windows Central) calls super units very slow. The Info line on the unit's page leaves the word out for the base version.
- **armament.family**: chose laser; alternatives plasma. The codex calls it a plasma beam. The plasma family allows only travelling bolts, and the plasma or laser tie-break sends a held beam to laser. Clear rule, odd label (fit_note).
- **armament.range**: chose medium; alternatives long. No page gives a range word for the Scarab, though the Locust, with a smaller beam, has long range in its row on the Banished Foundry page. The last step of the range tie-break gives the family default.
- **armament.traits**: chose (none); alternatives min-range; splash; pierce. A note of 22 February 2017 (Season 0 page) speaks of the Scarab's minimum range and changes it in favour of close targets. It is not clear whether a dead zone is left. The Locust and the Skitterer tooltips have the damage-along-the-path phrase, but the Scarab's has not, so no pierce.
- **armament.range**: chose long; alternatives medium. The default for guided missiles is long. The Reaver's row on the Banished Foundry page calls the same missile mid-range. The rule on labels says that another unit's copy does not decide, but it is written for targets and not for reach.
- **armament.mount**: chose free-aim; alternatives auto-target; limited-arc; body-aim. A proposal. The launchers are fixed at the rear, and a seat other than the driver fires them, so step 6 of the mount tie-break gives free-aim.
- **armament**: chose missiles only; alternatives a further anti-air turret entry. The Scarab lines of 8 February 2018 (Season 9 page) also raise an anti-air Shade turret. No other page shows one on the walker, so I took it for the game's inner name of its anti-air weapon and wrote an uncertain entry.
- **armament**: chose a secondary melee weapon, Stomp (blades family); alternatives the crush trait; only a line in the notes. One official line (Season 10 page, 2 April 2018, the change to the ram damage type) names the stomp as something that deals damage. The registry note asks for a ram to be recorded on its unit and mentions the stomp beside it, without saying how to code it. The blades family is the nearest; its mount is the family default.
- **crew.model**: chose driver-gunner; alternatives solo. A proposal. The coding rule leaves out weapons picked by target type, because they fire one at a time, but here a screenshot in the gallery of the unit page shows the beam and the missiles firing together from separate mounts. That picture and its caption are the only evidence.
- **crew.passengers**: chose (none); alternatives seats from the encyclopedia. The infobox gives room for thirty from the encyclopedia; the game lets nobody board. Riding Skitterers are not seats either, since they clamp onto almost any unit. No rule speaks about riders on the outside.
- **abilities.patterns**: chose become-invulnerable; alternatives raise-shield. The page says that nothing can hurt it for a short time, which is become-invulnerable. The tooltips speak only of shielding itself. The Season 7 page speaks of invincibility as a bug under certain effects, so a very strong shield would be the other reading.
- **combos**: chose unit:hw2.colony.skitterer on its own; alternatives with weapon:laser; with role:buffer. Matchups rule 3 wants a word-list or pattern link beside a unit link. No list term names a unit that rides its host, and ride-on-ally is not registered, so I used the exception and said so in the reason.
- **lineage**: chose scarab; alternatives leave out. Same name and same super-unit job as the Scarab of hw1. The weapons differ a little, and the older one has no shield button.
- **Gap, roles**: used anti-infantry, anti-armour, anti-air; wanted an anti-structure role. Graded strong against buildings, but no role covers that for a straight-firing weapon of unknown reach. The same gap was found on other Halo Wars 2 units.
- **Gap, armament.family**: used laser; wanted a held plasma beam. The plasma family has only the projectile delivery.

### hw2.colony.skitterer

16 hesitations, 2 gaps.

- **nature**: chose crewed-machine; alternatives uncrewed-machine; organic. The codex (Phoenix Log, on the Skitterer page) has Lekgolo pilot it, and the coding rule counts a pilot in the fiction. The worms also work as its brain in place of a thinking machine, and store text copied on Halo Alpha (Colony Leader Pack, Units) likens it to a robot. Uncertain entry marked sources_disagree.
- **class**: chose walker; alternatives drone. A small robot on legs would be a drone, but that class is only for uncrewed units, so nature decides.
- **body.size**: chose medium; alternatives small. Light walkers are an example of medium, and examples win over measuring. The production notes on its page give the concept art as about Spartan size. Screenshots in the gallery show it clearly wider than a Marine.
- **mobility.handling**: chose pivot; alternatives strafe. A proposal. It follows from the medium size; at small size the tie-break would give strafe.
- **mobility.traits**: chose (none); alternatives leap. Rocket boosters lift it for the hop onto its host (design text of its page). No page shows a jump over obstacles.
- **armour.class**: chose light; alternatives medium. The game's word is very light, and step 2 comes before the class examples, which would make a light walker medium. Clear by the registry note.
- **roles.secondary**: chose buffer, raider; alternatives buffer only; support; anti-infantry. Buffer comes from the attach button (step 2), but the role's text speaks of an aura or a timed call, and this is one lasting link to one friend. Support fails its requires. Raider follows only from step 4 (fast with light armour); no source describes hit-and-run. Anti-infantry comes only with the bought beam upgrade.
- **armament.can_target**: chose ground kinds plus low and high air; alternatives ground kinds only. The page grades it poor against aircraft, which still counts as hurting them. High air follows, since the game does not split its fliers, and then the anti-air trait must be set, which reads oddly on a weapon that is bad at it.
- **armament.mount**: chose free-aim; alternatives body-aim. A proposal. No page says how the guns sit on the walker, though the codex has it act as a turret once attached. Family default.
- **armament (Focused Beams upgrade)**: chose a line in the weapon summary; alternatives an acquired weapon. The upgrade row on the Banished outpost page gives only more damage and reach, so by Weapon entries rule 8 it is not an entry.
- **abilities.cooldown**: chose per-life; alternatives leave out. The link cannot be undone in a match, so the button works once per life, but the unit is not used up. The band speaks of uses that return on respawn or of an action that spends the unit. A Skitterer that outlives its link could use it again.
- **abilities.name**: chose Protector Mode; alternatives Attach; Defend. The unit pages give no name; the codex speaks of a defend ability, and the Blitz card list names it Protector Mode.
- **abilities.patterns**: chose (empty); alternatives join-ally-crew; infest-vehicle. join-ally-crew has a variant whose rider attaches to any ally, but its summary has the rider give up the weapon and come out alive. The Skitterer keeps firing and dies with the host. The brief proposed ride-on-ally, which is not in the registry.
- **modes**: chose (none); alternatives an attached mode. Attached, it moves with its host and becomes a turret, which fits the idea of a mode, but modes[].via needs a registered pattern.
- **countered_by and counters**: chose weapon:small-arms beats it; it beats class:infantry; alternatives class:infantry in both lists; armour-class:light in counters. The April 2018 notes set scouts above rush infantry and below core infantry. No word-list link separates the two groups, so the reasons do.
- **flavour_affinity**: chose soviet, allied; alternatives soviet. A proposal. Allied scores two points (scout, laser), and no other flavour does. The rule is clear.
- **Gap, abilities.patterns**: used (empty); wanted ride-on-ally. Clamping onto a friend for good as a turret and extra health.
- **Gap, modes**: used (none); wanted an attached mode. Waits for a registered pattern for via.

### Unclear rules

- (researcher) **Roles from grades (registry note, hw2)**: When a unit is graded strong against several kinds with no figure, the order of a wiki sentence picks the primary role. A rule for a unit that is strong against everything on the ground would help: is it assault, or the first kind named?
- (researcher) **A stomp or a ram without a key**: The registry note wants a ram recorded on its unit but does not say whether as a weapon (family, delivery ram or melee), an ability or the crush trait. Other coders of this game will meet the same with the Warthog, the Chopper and the Ghost.
- (researcher) **Reach of the same weapon on another unit**: can_target step 3 says that a label on another unit's copy does not count. The range tie-break does not say whether a range word on another unit's copy counts.
- (researcher) **anti-air trait on a poor anti-air weapon**: The trait means built to bring down aircraft, but its coding rule sets it for any weapon that lists high air. In a commanded game this marks weapons graded poor against aircraft.
- (researcher) **per-life cooldown**: It is not said whether it covers an action that ties the unit up for the rest of its life without using it up.
- (researcher) **Buffer role**: Its text asks for an aura or a timed call. A lasting boost to one friend is not mentioned.
- (researcher) **Riders on the outside**: Neither crew.passengers nor the combos rule says how a host should show units that clamp onto it.
- (checker) **Primary role from several good grades (hw2)**: A unit graded good against infantry, vehicles and buildings becomes anti-infantry only because infantry is listed first. For a super unit that reads wrong; assault would be the natural call.
- (checker) **Stomps and rams with no key**: The registry note says to record a ram on its unit but not whether as a weapon, the crush trait or a note, nor what family and delivery.
- (checker) **Two weapons split by target in the crew rule**: It is not said whether ground and air weapons that are seen firing at once count towards driver-gunner.
- (checker) **Range word on another unit's copy**: The label rule covers targets only; the range tie-break does not say whether a range word for the same missile on another unit counts.
- (checker) **Anti-air trait on a poor anti-air weapon**: The trait means built against aircraft, yet its coding rule sets it on any weapon listing high air.
- (checker) **Buffer for a lasting boost to one ally**: The role text names auras and timed calls only.
- (checker) **Per-life for a permanent commitment**: The band speaks of uses returning on respawn and of actions that use the unit up; a lasting attach is in between.

## b09-hw2: hw2.colony.hunter-captain

### hw2.colony.hunter-captain

20 hesitations, 1 gaps.

- **roles.primary**: chose assault; alternatives anti-infantry. The biggest open call. https://www.halopedia.org/Hunter_Captain, Blitz subsection, last paragraph, grades the Captain as good versus foot soldiers, ground vehicles and fliers. The registry note says to read such grades at step 4, but also that Blitz is out of scope. The sentence follows the Blitz card's attribute list, so I did not count it; the type line (Hero Infantry, War Council table) names no role, and a slow heavy unit falls to assault at step 5. Blitz grades can differ from skirmish ones: https://www.halopedia.org/Kinsano's_Cyclops (card paragraph) and https://www.halopedia.org/Morgan_Kinsano/Gameplay (HW2, her Cyclops) rank her mech's targets differently. If the merge pass counts it: primary anti-infantry (named first), secondary anti-armour and anti-air, and counters can add class:vehicle and class:aircraft.
- **roles.secondary**: chose [anti-infantry]; alternatives []; [anti-armour, anti-air]. Follows from the primary. With the Blitz grade out, the one candidate is anti-infantry through the area attack of the bought overcharge (roles.secondary step 5, splash weapon). Taunt gives no role: it protects allies but does not buff them or stop enemies.
- **body.size**: chose small; alternatives medium. docs/vocabularies.md, sizes: examples beat measurements and a unit the game counts as infantry is small (that sentence sits in the tiny row). The model is plainly far bigger than a Marine, and the heavy armour class only allows medium and up, which the validator flags. Medium would need a body plan other than humanoid (beast). Hunters in this and the Halo Wars batch should be coded the same way.
- **body.plan**: chose humanoid; alternatives beast; power-suit. A walking Lekgolo colony in heavy armour. The humanoid or power-suit tie-break sends carapace wearers to humanoid; the suit is not powered armour around one pilot; creature (beast) reads as a war animal, though its words allow any creature.
- **class**: chose infantry; alternatives walker. The War Council table types it as hero infantry and it goes on foot. Walker would fit its bulk, but it is not a vehicle on legs. mobility/base (foot, not legs-biped) follows.
- **armament.can_target**: chose infantry, ground-vehicle, low-air, high-air; alternatives add structure; infantry and ground-vehicle only. can_target step 1 (a draining weapon lists only named kinds). Infantry: https://www.halopedia.org/Season_11_(Halo_Wars_2), Colony section, says an earlier patch fixed the gun to hit infantry. Vehicles and fliers rest on the Blitz paragraph of the unit page, used here as a fact about the shared cannon although I refused it as a skirmish grade. Buildings are named nowhere, so left out, which is very likely wrong in the game. High air because HW2 does not split fliers; the anti-air trait follows.
- **armament.range**: chose medium; alternatives long. No figure, range word or comparison for the unupgraded beam on any page read; drain family default.
- **armament**: chose acquired weapon (Siphon beam with Siphon Overcharge); alternatives an ability with source upgrade; notes only. https://www.halopedia.org/Hunter_Captain, upgrades list, types it a weapon upgrade that adds an area hit, range and damage; https://www.halopedia.org/Phoenix_Logs/Banished_Units/Hunter_Captain, first paragraph, words it as an ability. No page shows a separate button, so I took it as the upgraded form of the gun. The task also describes it as an area attack.
- **armament.range**: chose medium; alternatives long. The sources say the reach grows but not by much or little; the range tie-break moves a band only for a much longer reach.
- **abilities.patterns**: chose [draw-fire], and no upgrade-in-field on Taunt or on the overcharge weapon; alternatives add upgrade-in-field to both. The registry note allows the link only where a cited page shows an upgrade reaching fielded units. https://www.halopedia.org/Season_4_(Halo_Wars_2), 7 July notes, Mantis cooldown part, shows a research for Jerome taking effect while that hero is mid-fight, so hero upgrades do seem to apply at once. None of it is about this unit; the merge pass should set one line for all heroes.
- **abilities.kind**: chose active, no cooldown; alternatives channel. Nothing says it is held. https://www.halopedia.org/Season_4_(Halo_Wars_2), 28 June notes, speaks of a fix for the taunt being interrupted, which hints at a short timed action. No page gives a cooldown.
- **armour.class**: chose heavy; alternatives super-heavy. Step 2: the War Council row and the unit page call its armour heavy. https://www.halopedia.org/Phoenix_Logs/Banished_Units/Hunter_Captain and Halo Alpha call it superheavy, but check A does not reach a tech 1 unit of this size.
- **armour.models**: chose [regen-shield]; alternatives [flat-pool]. Phoenix Log mentions a massive shield (perhaps only the arm shield). https://www.halopedia.org/Season_4_(Halo_Wars_2), 29 June notes, Hunter Captain list, gives it an SP value beside health, read as shield points; only the Blitz card on the unit page says the shield recharges. https://www.halopedia.org/Mgalekgolo_Captain, Mgalekgolo section, also says Captains have energy shielding.
- **mobility.speed**: chose slow; alternatives very-slow. The registry reads the game word Slow as the band. The unit page's prose ranks it among the slowest, and https://www.halopedia.org/Season_2_(Halo_Wars_2), 5 May patch, had raised its pace.
- **counters**: chose class:infantry only; alternatives add class:vehicle; add class:aircraft. Reasoned from the area hit and the Season 11 note on infantry. Vehicle and flier matchups come only from the Blitz paragraph, which I kept out of grades and matchups.
- **countered_by**: chose range:>=long and speed:>=fast; alternatives damage:armour-piercing. No page names what beats it; both are reasoned from its slow pace. The armour-piercing entry would rest on our damage table, not on a source fact.
- **combos**: chose armour-class:light and role:support; alternatives empty list. Both reasoned from the taunt and its toughness; no page names a partner.
- **flavour_affinity**: chose [soviet]; alternatives []. Banished parent flavour. Soviet avoids recharging shields as an armour model, but step 1 drops a flavour only for weapons or body plan, so it stays.
- **lineage**: chose none; alternatives hunter. The Halo Wars Hunters are a different unit in name and job from a one-off hero captain; no source presents them as the same.
- **confidence**: chose high; alternatives medium. Official text read through a faithful copy (the Phoenix Log) and a second site, Halo Alpha, agrees. The role and matchup doubts are rule readings, not source conflicts.
- **Gap, abilities.patterns**: used draw-fire; wanted a weakening debuff on enemies (they deal less damage). Improved Taunt (https://www.halopedia.org/Hunter_Captain, upgrades list) widens the taunt and lowers what taunted enemies deal. No weapon trait or registered pattern covers weakening. Recorded in fit_notes and in the ability summary.

### Unclear rules

- (researcher) **Grades in Blitz paragraphs**: The registry note reads prose grades at step 4 and also keeps Blitz out. It does not say what to do when a unit page gives its only grade under the Blitz heading. Other heroes and units may have the same shape.
- (researcher) **Hero upgrades and upgrade-in-field**: The note says no page read shows whether upgrades reach fielded units. The Season 4 page of 7 July 2017 shows it for a Jerome hero upgrade. One batch-wide line is needed.
- (researcher) **Size of big infantry**: Counted-as-infantry points to small, the look and the heavy armour class point to medium. Affects Hunters, the Hunter Captain, Goliaths and Brutes across hw1 and hw2.
- (researcher) **Draining weapons and buildings**: can_target step 1 drops structures for a drain weapon when sources are silent about buildings, even where the game surely lets every armed unit attack them.
- (checker) **Grades under a Blitz heading**: The hw2 registry note tells coders to read prose grades at roles step 4 and also keeps Blitz out. It should say that a grade found only in a Blitz part does not count for roles, but may show what a weapon can hit.
- (checker) **Size of big infantry**: The examples rule makes any infantry small, which then breaks the size rule of heavy armour for Hunters and this Captain. The sentence that a unit handled like a soldier is small stands only in the tiny row.
- (checker) **Draining weapons and buildings**: can_target step 1 treats a damaging drain beam like a parasite or mind control and drops buildings when sources are silent, though step 4 would list them for any other gun.
- (checker) **Hero upgrades and upgrade-in-field**: The hw2 note says no page read shows an upgrade reaching units in the field; the Season 4 page does for Jerome. The note needs a line for heroes.
- (checker) **Patch notes that change a matchup by a per cent**: The Matchups rule does not say whether a note that raises one unit's damage against a kind of target names a matchup. It was read as naming one here, because the note's heading sets the two sides against each other.

## b10-hw2: hw2.banished.shroud, hw2.yapyap.methane-wagon

### hw2.banished.shroud

19 hesitations, 2 gaps.

- **roles.primary**: chose buffer; alternatives support; scout; area-denial. The type line says support unit, but support requires repair or resupply, so step 1 skips it; it is unarmed, so step 2 asks what its tools do. Buffer's definition speaks of making allies stronger (damage, armour, speed, accuracy), which hiding and point defence only loosely do.
- **roles.secondary**: chose none; alternatives scout; area-denial. Cloak is in the stealth category, so scout's requirement passes, and nothing about the unit finds or marks enemies.
- **abilities.kind**: chose deploy; alternatives active; toggle. The codex says the field comes on when the Shroud is deployed, and the brief calls it deployed. The type line can mean deploying the cloak itself, the unit's in-game pick line and the fan database suggest casting at a point, and no page says it cannot move. If it can move: active, no mode, no deploy-anchor, patterns cloak only.
- **abilities.patterns**: chose cloak, deploy-siege-mode; alternatives cloak only; cloak, commander-power; shroud-area. deploy-siege-mode follows the deploy reading and the worked deploy examples. shroud-area was rejected because the field cloaks allies.
- **abilities**: chose no separate entry for the Shipmaster's Advanced Cloaking; mentioned in the Cloaking Field summary; alternatives own ability entry linking commander-power. The brief tags the widening as commander-power, but the registry rule says a leader power that only changes numbers is not an ability, and this one widens, lengthens and discounts.
- **abilities.cooldown**: chose long; alternatives leave cooldown out. Only the fan database gives the figure (80 s wait, 20 s field).
- **abilities**: chose passive ability with no pattern, beside the interceptor armour model; alternatives armour model only, no ability; no interceptor model, ability only. The Conventions make automatic anti-projectile protection the interceptor model; guarding allies is a distinct mechanic no pattern covers. The brief proposes intercept-for-allies.
- **armour.models**: chose interceptor; alternatives flat-pool. It shoots down shots aimed at itself as well as at allies (codex says incoming projectiles; the unit page and Halo Alpha say itself or allies).
- **armour.class**: chose light; alternatives medium. Step 4 (aircraft) plus the patch note's low durability; the database health (5500) is not far below medium vehicles.
- **modes**: chose one mode 'cloaking' via deploy-siege-mode with flat-pool armour and unchanged target kind; alternatives no mode; mode that lands (ground target). The mode exists only on the deploy reading; no page says whether it sets down.
- **mobility.traits**: chose deploy-anchor; alternatives none. Goes with the deploy kind; the trait is marked rare on aircraft.
- **mobility.speed**: chose slow (atypical for rotor); alternatives medium. Official patch note: 10 raised to 11, called slow; slow-moving Hunters raised to 12. The fan database gives 13 against 11 for Marines, which would be medium, and the registry says there is no Marine figure.
- **body.plan**: chose rotorcraft; alternatives disc. It is a rounded, legged anti-gravity flier; neither term fits well.
- **body.size**: chose large; alternatives medium. No size example covers a support flier; by length (11.7 m against the Wraith's 10.2 m) it is about tank size.
- **cost_band.raw**: chose 460 (low); alternatives 450 (low). Registry rule: table and page agree, last patch note differs; both totals give the same band.
- **sensors.sight**: chose medium, proposal; alternatives medium on an in-game basis from the database LOS. The registry says every HW2 sight band is a medium proposal; the database gives the same LOS as Marines anyway.
- **counters**: chose role:siege, target:structure, weapon:guided-missiles; alternatives role:siege only; no counters, since it harms nothing. Matchups rule 5 allows what a harmless unit foils; Season 8 names base turrets (buildings) and the Kodiak.
- **countered_by**: chose sensor:detector, role:anti-air, damage:kinetic; alternatives drop damage:kinetic; weapon:machine-gun. Anti-air is reasoned; bullets passing the point defence rests on Halo Alpha alone.
- **confidence**: chose high; alternatives medium. Official codex and type text through wikis; the deploy behaviour and cooldown are the weak points and have uncertain entries.
- **Gap, abilities.patterns**: used none; wanted intercept-for-allies. Automatic interception of shots aimed at nearby allies; the armour model covers only the carrier.
- **Gap, roles.primary**: used buffer; wanted a protector or concealment support role. Nothing fits a unit whose job is to hide and shield allies.

### hw2.yapyap.methane-wagon

17 hesitations, 3 gaps.

- **class**: chose hover; alternatives vehicle. No page says how the wagon moves. Its base, the Shadow, has an anti-gravity drive (Halo 2 manual, on Halopedia).
- **mobility.base**: chose hover; alternatives wheels. Same evidence; 'Wagon' and a wooden parking brake hint at a cart.
- **mobility.speed**: chose slow (atypical for hover); alternatives medium. The codex calls it slow; the registry speaks of the description's speed word, and the codex is not the short description. Database speed 14 against Marines 11 and Wraith 15 would read medium.
- **roles.primary**: chose buffer; alternatives assault (if its plain attack is recorded); disabler. Step 2: no weapon recorded, and its tool is the aura. Disabler's requirement is not met.
- **roles.secondary**: chose area-denial; alternatives none. The kegs leave a lingering cloud (leave-hazard-zone, area category), but the cloud mostly debuffs and buffs rather than holding ground.
- **armament**: chose empty, with fit_note and uncertain entry; alternatives one weapon entry for an unnamed weak gun or keg launcher as the plain attack. Halopedia grades it poor, not unable, against all kinds including aircraft, the database lists DPS 30 at range 55, and hijack trivia says the Grunts aboard keep fighting; no page names or describes a weapon, and the keg is an ability on a key (patch note's Y ability). Please check this one first.
- **abilities.patterns**: chose rally-allies with a fit_note; alternatives empty patterns with a fit_note. rally-allies covers the ally half of the cloud; the curse half has no pattern (buff-and-curse-aura proposed by the brief).
- **abilities.patterns**: chose leave-hazard-zone, rally-allies, throw-explosive; alternatives leave-hazard-zone only; leave-hazard-zone, rally-allies. The keg bursts for damage (patch note names shell damage), leaves a zone, and the zone carries the ally boost.
- **abilities.cooldown**: chose long; alternatives leave cooldown out. Only the fan database gives the figure (80 s).
- **tier.gate**: chose t1, gate 'Tech level 1'; alternatives 'Tech level 0'; gate naming the leader power. Outpost table says 1, unit page says 0; both map to t1.
- **body.plan**: chose launcher-rack; alternatives box-carrier; open-mount. The troop bay is traded for keg or methane launchers; box-carrier needs a passenger compartment.
- **body.size**: chose medium; alternatives large. Trucks and carriers are medium by example; the page's dimensions (11.8 by 11.9 m) exceed the Wraith's.
- **armour.class**: chose medium; alternatives light. Step 4 names APCs medium and trucks light; a Shadow is called a troop transport.
- **counters**: chose unit:hw2.banished.marauder alone; alternatives no counters; class:vehicle. The wiki says it usually outperforms Marauders, which may compare usefulness rather than a fight; rule 3 allows a lone unit link because it rates poorly against vehicles.
- **countered_by**: chose range:>=long, role:anti-armour; alternatives range:>=medium; class:vehicle. Both are reasoned; nearly any ranged weapon outreaches the cloud in the database figures.
- **combos**: chose class:infantry and unit:hw2.yapyap.cannon-fodder; alternatives unit links only, since non-Grunt infantry gain nothing. No word-list term means Grunts.
- **on_death.outcomes**: chose death-blast; alternatives death-blast, bail-out. No page says the crew gets out.
- **Gap, abilities.patterns**: used rally-allies; wanted buff-and-curse-aura. The same cloud buffs allies and weakens enemies.
- **Gap, armament**: used empty; wanted a weapon entry once a source names it. A weak unnamed attack seems to exist in game data.
- **Gap, combos**: used class:infantry; wanted a link for Grunts (a unit family or species). The boost goes only to Grunts.

### Unclear rules

- (researcher) **interceptor model against ally interception**: The rule makes automatic anti-projectile protection the interceptor armour model, but does not say what to code when it also guards allies: model, ability or both.
- (researcher) **HW2 speed words outside the description**: The registry reads the description's speed word as the band. It does not say whether a word in a patch note or Phoenix Log counts the same, or how a fan database figure (with its own Marine figure) weighs against such a word.
- (researcher) **cooldowns from a fan database only**: The rules do not say whether a fan-extracted figure is enough for a cooldown band.
- (researcher) **an attack that exists but is named nowhere**: No rule says whether to record a weapon that only health-and-damage data hints at; the choice changes the roles result.
- (researcher) **the word deploy**: 'Deploy a cloak' and 'the unit deploys' differ (stationary or not), and the deploy kind, mode and mobility trait all hang on it.
- (researcher) **outperforms claims**: Unclear whether a wiki's statement that one unit outperforms another counts as a named matchup.
- (checker) **HW2 speed, reach and sight figures**: The registry says no source gives the Marines' speed, reach or sight as numbers. HaloWars2.com (extracted game data) gives all three for nearly every unit. The registry owner has to decide whether to use it; if so, every HW2 speed band can be computed, and several slow units (Hunters, Mantis, Condor) would come out medium.
- (checker) **Speed words in the codex and patch notes**: The registry reads the short description's speed word as the band. It does not say if a word in a Phoenix Log or a patch note counts the same.
- (checker) **An attack that is graded or listed but never named**: No rule says whether to record a weapon whose existence is sourced but whose kind is not. The choice moves the Methane Wagon from buffer to assault, and assault looks wrong for a support unit.
- (checker) **Token weapons and roles.primary step 2**: Step 2 covers only the unarmed and tool carriers. A support unit with a trivial gun falls through to step 5 and becomes assault.
- (checker) **Pictures as evidence**: The rules do not say whether a render or screenshot on a cited wiki page counts as the source showing something, such as wheels. I took it as such and said so in uncertain.
- (checker) **The interceptor model and allies**: The model covers the carrier only. Nothing says whether guarding allies is the model, an ability or both; both are coded here.
- (checker) **Outperforms**: It is unclear whether a wiki's line that one unit outperforms another counts as a named matchup.

## b11-pa: pa.shared.commander

### pa.shared.commander

28 hesitations, 5 gaps.

- **cost_band.band**: chose null; alternatives very-high with no raw price. fields.md allows null only when units are not bought in the game, which can mean the game or this unit. The task and games-r4.md (The commander) say no cost band; the validator forbids it. games-r6.md records other never-bought units (PlanetSide 2 Colossus and Bastion) as very-high with no raw price, which would pass.
- **roles.primary**: chose assault; alternatives engineer. The steps are clear: no designation (the line is only a skin name), armed from its own seat so step 2 is skipped, medium reach, no bonus, slow, so step 5 gives assault. The unit spends most of its time building, and step 2 has no opening for an armed builder.
- **roles.secondary**: chose support, area-denial; alternatives engineer, support; support, logistics; engineer, area-denial. Support, area denial, engineer and logistics all rank at step 2 (buttons every copy has). The order of the roles list then puts engineer third, so the cap drops the job the unit does most. Followed as written; noted in uncertain.
- **nature**: chose crewed-machine; alternatives uncrewed-machine. The coding rule is clear (crewed when the source says nothing), the source is not. PA Lobby, Unit Types box: no Bot tag. The opening of the June 2025 post hints at a commander brain in charge of armies but never calls it a robot.
- **body.size**: chose large; alternatives huge. The size examples name both medium to assault mechs (large) and giant mechs (huge). By mesh size in the blueprints its footprint is just under twice a Leveler, and huge starts at twice. The Atlas is far bigger, so large.
- **body.plan**: chose humanoid-mech; alternatives power-suit; chicken-walker (Raptor bodies); hull-turret (Tank bodies). The task says to code the Imperial body. No page describes it in words; it was read from the picture PA Lobby shows and from bone names in the skin blueprint.
- **armour.class**: chose heavy; alternatives super-heavy. Step 5 on health gives at least heavy (nearly ten Levelers). Check A needs t3 and huge, so super-heavy is closed. In a fit_note.
- **armament.family**: chose autocannon; alternatives cannon; machine-gun. The tie-break goes by firing rhythm, whatever the sources call it. Two rounds a second with no pause reads as rapid, but no rate is given as the border; the posts say main cannon and the game file says bullet weapon. With cannon, damage would be armour-piercing and flavour_affinity would gain soviet (role plus weapon, two points).
- **armament.damage**: chose explosive; alternatives kinetic; armour-piercing. Family default by step 5; the round has no blast in its ammo file, so the default sits badly.
- **armament.delivery**: chose projectile with the homing trait; alternatives lock-on. PA Lobby gives Flight type Seeking with a low turn rate. The autocannon and cannon families allow only projectile, and the guided note sends a self-steering shot that is no missile to projectile plus homing.
- **armament.traits**: chose anti-air, splash; alternatives anti-air only. A radius figure counts as an area hit by the splash rule, though the side damage is a small fraction of the direct hit.
- **armament.delivery**: chose projectile with the homing trait; alternatives lock-on. The lock-on rule for homing shots in commanded games names rockets and missiles only, not torpedoes.
- **armament.range**: chose off-screen; alternatives long. Long by its reach and just past its own sight figure, so the first reason of off-screen applies; in play it is hardly further than sight.
- **armament.*.mount**: chose slow-turret; alternatives free-aim. Step 5 of the mount tie-break gives slow-turret to the main turret of a large ground unit, though the game data turns this torso very quickly.
- **crew.model**: chose solo; alternatives driver-gunner. Gun and torpedo can fire together (April 2024 post), but they share one torso and one muzzle in the base blueprint, so there is no separate mount.
- **abilities.cooldown**: chose spam; alternatives left out. The rule gives no band to an ability held back by a stock filled from income, unless the source also gives a cooldown. PA Lobby prints both a loading time and a time between shots, so it is banded; the time is really the energy fill.
- **abilities.kind**: chose channel (also abilities/6); alternatives active. No page says in words that the work stops when interrupted. Read from the build-beam loop in the base blueprint and from the worked examples (the Iron Harvest Engineer).
- **abilities**: chose gather-resources with no fit_note; alternatives gather-resources with a fit_note. The task text asks for a fit note; games-r4.md (Builders) says No fit_note, because the salvage-wrecks variant covers reclaim. The notes were followed.
- **abilities.patterns**: chose mind-control and capture-structure; alternatives mind-control only; hijack-vehicle; empty list. The task names no pattern and the notes ask for a test of three. Mind-control fits the held beam that hands over a whole unit, some for good; capture-structure fits taking an enemy building at a short way off. Hijack-vehicle needs a crew thrown out. What is left over is in a fit_note.
- **abilities.kind**: chose channel; alternatives active. The post says progress starts to fall soon after the beam stops, so it must be kept on.
- **abilities**: chose a triggered ability with no pattern; alternatives left off as a game-mode rule. The task leaves this to the notes. games-r4.md states the default defeat under The commander and tells coders to leave off Eradication and the other modes, without calling the default defeat a mode rule, so it is recorded.
- **resources**: chose empty; alternatives energy. The older task text says resource energy; the notes and the resources list say energy from the side stock is no resource. The notes were followed and each use says it draws on that stock.
- **on_death.outcomes**: chose death-blast, wreck; alternatives death-blast only. Both are sourced (Death Explosion box; June 2025 post on wrecks and the full wreck share in the base blueprint). No page says whether the wreck survives the blast.
- **countered_by**: chose weapon:explosives plus unit:pa.shared.boom; alternatives pattern:self-destruct; role:anti-armour. The post names only the unit. The batch notes give the Boom anti-armour from the July 2026 post, but what decides this fight is its speed and its suicide blast, so what it fires was used.
- **countered_by**: chose weapon:artillery; alternatives role:siege; unit:pa.shared.grenadier. The Grenadier is not coded yet and its label names no role, so what it fires was used.
- **counters**: chose cost:very-low; alternatives size:<=small; tier:t1; nature:uncrewed-machine. Reasoned entry. No link means cheap basic units in a pack; tier is kept for tech reasons, and the size of PA bots is not settled in the data.
- **confidence**: chose medium; alternatives high. PA Lobby and the Fandom page each describe the unit, but the Fandom page is an old copy of the same game data and is out of date on the blast; patch notes do not count toward high.
- **lineage**: chose left out; alternatives commander. Supreme Commander is in the registry and its command unit does the same job, but the names differ and no page read presents them as one unit.
- **Gap, armour.class**: used heavy; wanted super-heavy. A start-of-match hero machine with many times a tank's health cannot be super-heavy, which needs t3.
- **Gap, abilities.patterns**: used mind-control, capture-structure; wanted a beam that captures any unit or building by matching its remaining health. Neither pattern covers one tool for both, for good, with the time set by the health left.
- **Gap, abilities.patterns**: used none; wanted income made on the move. Generate-income needs the unit to stop and set up.
- **Gap, abilities.patterns**: used none; wanted lose-match-on-death. No pattern takes a whole side out of the match when one unit dies.
- **Gap, roles.secondary**: used support, area-denial; wanted engineer. Dropped by the list order and the cap of two, not by its requires, so it is in uncertain and not in fit_notes.

### Unclear rules

- (researcher) **No cost band against the validator**: games-r4.md and the task want an empty band for the commander, and scripts/validate.mjs rejects one in a game with prices. Either the checker learns an exception for never-bought units (a rule change that needs approval; Supreme Commander's ACU in games-r5.md will hit the same error), or the unit takes very-high with no raw price, as games-r6.md does for two PlanetSide 2 units.
- (researcher) **Order inside a step of roles.secondary**: For a builder with many buttons the roles list order always favours support and area denial over engineer and logistics. That leaves the most typical builder in the batch without the engineer role.
- (researcher) **Autocannon or cannon**: The tie-break gives no rate of fire that separates rapid shells from single shells with a pause. The PA units need one shared reading.
- (researcher) **Reclaim fit note**: The task text and the batch notes disagree (with a fit note, against no fit_note).
- (researcher) **Homing torpedoes**: No rule names torpedoes for the choice between lock-on and projectile plus homing. The only earlier torpedo (Red Alert's submarine) is a plain projectile.
- (checker) **No cost band against the validator**: fields.md allows an empty band where units are not bought and the batch notes give the commander none, but scripts/validate.mjs rejects it in a game with prices. very-high without a raw price is a stand-in; the notes and the checker should agree (Supreme Commander's command unit will meet the same case).
- (checker) **Order inside a step of roles.secondary**: For a builder with many buttons the roles list order puts support and area denial ahead of engineer, so the game's main builder does not carry the engineer role.
- (checker) **Bullets or shells**: The machine-gun / autocannon tie-break does not say whether a data file's bullet or shell base settles what a gun fires when the official word is cannon. All PA coders need one reading.
- (checker) **Homing torpedoes**: The lock-on rule for self-steering shots names rockets and missiles only; torpedoes are not mentioned.
- (checker) **Default victory condition**: No rule says whether the death of a key unit ending the match is an ability of the unit or a game rule to leave off.

## b12-pa: pa.shared.bluehawk, pa.shared.gil-e

### pa.shared.bluehawk

12 hesitations, 2 gaps.

- **roles.primary**: chose assault (generalist step); alternatives siege. Closest call. The ground weapon's target priority list (PA Lobby unit page, Weapon 1) puts defence structures first, then commanders, then mobile units; other buildings are not listed ahead of units. Siege's coding rule asks that sources show structures as first or only target. I read defences-only priority plus the developers' skirmisher wording (16 March 2026 post) as not 'built mainly to destroy structures'. A checker who takes the priority list literally gets siege.
- **roles.secondary**: chose empty; alternatives anti-armour; siege. The 26 June 2025 post says it had long served as a counter to vehicles and orbit, but as past use it wants to move away from; the batch note says that names no role. Siege fails for the same reason as at primary.
- **armament**: chose one guided-missiles entry covering both launchers; alternatives two entries, the orbital one with an empty can_target. Weapon entries rule 2 merges same-family guns of one seat on the same attack order. The task speaks of two launchers, and the batch note's Target layers line mentions a weapon that reaches only orbit and lists no kind, which could suggest a separate entry. Rule 2 was followed; the orbital launcher is described in the summary.
- **armament.damage**: chose armour-piercing (family default); alternatives explosive. Both ammo blueprints set splash radius zero, so no area blast; no anti-tank label either, so the default applies.
- **armament.mount**: chose free-aim; alternatives body-aim. Proposal. The tool blueprint gives no turret turn (yaw range zero) but an all-round firing arc, so it is a fixed launcher that can still fire any way. Launcher-rack also does not allow body-aim.
- **armament.traits**: chose none; alternatives shield-breaker. The ammo ignores shields, but the trait is defined as bonus damage to shields, and the batch note says the flag belongs to a test system that no unit uses.
- **body.plan**: chose launcher-rack; alternatives chicken-walker; humanoid-mech. Judged from the wiki page's screenshot (two legs, big box launcher on top, no arms). The body tie-break for launcher-rack is written about vehicles; no tie-break sets it against chicken-walker.
- **body.size**: chose medium; alternatives small; large. No footprint example covers PA bots. Blueprint footprint radius is between the Dox's and the Leveler's (clearly smaller than the tank), but its mesh bounds are about as wide and deep as the Leveler's, which would point to large. Size also decides class (walker, not drone) and armour class.
- **armour.class**: chose medium (light walker bigger than a soldier); alternatives light. Armour-class step 4; depends on the size call. Same for the Gil-E.
- **counters**: chose target:structure and class:vehicle, both reasoned; alternatives empty apart from structures; armour-class:heavy instead of class:vehicle. No current source names a unit or kind it beats; the structure entry rests on target priorities and the vehicle entry on reach and speed figures plus the historical developer remark.
- **countered_by**: chose class:aircraft, armour-model:interceptor, unit:pa.shared.gil-e, cost:<=low; alternatives weapon:sniper for the Gil-E; drop the cheap-crowd entry. armour-model:interceptor is wider than the facts (other PA interceptors stop other things). The June 2025 post's statement that Gil-Es fully countered it predates its health increase, so only the anti-missile list is relied on.
- **strengths**: chose damage:armour-piercing for hard hits; armour-class:medium for its health; alternatives drop either. Neither link says exactly 'heavy damage' or 'much health'; the nearest typed link was used.
- **Gap, armament.can_target**: used ground kinds and naval; wanted orbital target kind. The second launcher reaches only orbit.
- **Gap, roles.primary**: used assault; wanted long-range skirmisher. Assault's description is short-to-medium brawling.

### pa.shared.gil-e

8 hesitations, 1 gaps.

- **armament.can_target**: chose infantry, ground-vehicle, low-air, high-air, naval (no structure); alternatives add structure and record 'weapon-families:sniper allowed.target-types structure' as atypical. The batch note says the land layer gives structures only where the family allows them, and sniper does not. But the tool blueprint's priority list includes non-wall structures, so the game does fire it at buildings. A checker may well add structure.
- **roles.secondary**: chose scout; alternatives empty; anti-air. Long sight meets scout at step 4, though nothing official calls it a spotter. The developers name it among the answers to the Hornet, which names a unit and not a kind, so no anti-air.
- **armament.range**: chose long; alternatives off-screen. Reach equals its own vision figure exactly; off-screen needs it to reach past. Clear rule, razor-thin case.
- **armament.mount**: chose free-aim; alternatives slow-turret. Proposal. The weapon turns all the way round but slowly; slow-turret is for large or huge units, and it was coded medium.
- **body.plan**: chose chicken-walker; alternatives humanoid-mech. From a wiki screenshot: backward-bending legs, a torso with a long rifle on one side.
- **mobility.base**: chose legs-biped; alternatives legs-multi. No page read states the leg count; taken from the screenshot Gil-E Sniper.jpg on the wiki, which no cited page embeds (named in uncertain).
- **countered_by**: chose speed:>=fast and cost:<=low, both reasoned; alternatives class:vehicle. No source names what beats it today.
- **counters**: chose class:aircraft + unit:pa.shared.hornet, weapon:guided-missiles + unit:pa.shared.bluehawk; alternatives role:siege for the Hornet; target:structure for Catapults. Matchup rule 1 leaves open which part of the Hornet decides it (flying, its missiles, or its bomber job).
- **Gap, armour.models**: used interceptor; wanted anti-missile cover for allies. The beam also protects teammates within reach.

### Unclear rules

- (researcher) **siege by target priority**: Does a game-data priority list that puts only defence structures (and commanders) first count as sources naming structures as first target? Affects any PA missile unit with such a list.
- (researcher) **sniper and structures**: The batch note's land-layer reading keeps buildings off a sniper weapon, while the same blueprint's priority list names buildings and the Generals and Iron Harvest snipers in data/units are recorded with structure as atypical.
- (researcher) **PA bot size**: The game has no foot soldiers in the registry's sense, yet the Dox is its basic infantry. A batch-wide ruling on advanced bots (medium or small or large) would keep PA agents consistent; it decides class, armour class and body plan.
- (researcher) **merged launcher reaching a missing target kind**: Whether a longer reach against orbit counts as the longest reach for the range band. Here both reaches give off-screen, so nothing changed.
- (researcher) **batch note out of date**: games-r4.md, Orbital units and planets, still speaks of two Bluehawk launchers reaching orbit; after 15 November 2026 only one does.
- (checker) **siege by target priority**: The siege coding rule asks that sources name structures as the first or only target. It does not say whether a target priority list in the game data counts as naming, or whether defence structures alone are enough when ordinary buildings come after units.
- (checker) **sniper weapons and buildings in PA**: The registry note ties structures to what the family allows, while the general rule lists a kind the sources show the weapon hurting even when the family leaves it out. The Gil-E falls between the two. The Halo Wars note treats a priority list as support only, beside a page.
- (checker) **size of PA bots**: The size rule compares with foot soldiers first and with the battle tank only when the game has none. The registry says PA has no infantry, but the Dox is labelled Basic Infantry. The blueprints also give two measures, mesh bounds and physics radius, that disagree for the Bluehawk. One ruling for all PA bots would help.
- (checker) **skirmisher**: No role describes a slow, long-reaching unit meant to start fights and hold the middle distance, so step 5 gives assault, whose description is brawling at short to medium range. The gap is in the fit_note at roles/primary.
- (checker) **many legs and very slow**: Many legs starts at slow, but the Bluehawk and several Iron Harvest walkers on four legs are very slow. This is more evidence for relaxing that rule.
- (checker) **registry note out of date**: games-r4.md (Orbital units and planets) still says that the Bluehawk has two launchers reaching orbit. Since the patch of 15 November 2026 only one does; the other fired only at Unit Cannon pods.
- (checker) **pictures as evidence**: Leg count and body plan often rest only on a wiki picture, and no rule says how to cite one. Here the pictures are named in uncertain entries. The wiki pictures date from 2014 and 2021; no post read mentions a new model for either unit.

## b13-pa: pa.shared.atlas, pa.shared.manhattan

### pa.shared.atlas

17 hesitations, 2 gaps.

- **armament.family**: chose blades; alternatives sonic; explosives. No family describes a self-centred ground shockwave. Melee weapon (body blow) taken, although the family is meant for touching distance; sonic fits the Seismic label but nothing says it pushes. Explosives allows only place, lobbed, attach and ram. The source only gives the tool name stomp and an area ammo.
- **armament.damage**: chose melee; alternatives explosive; sonic. Follows the family default; the explosive exception is not allowed for blades. Melee is weak vs heavy armour in the word list, which is wrong for this weapon, so the merge pass should look.
- **armament.delivery**: chose melee; alternatives projectile; hitscan. Sources do not say how it travels (family default). The ammo file has a delayed, outward-spreading damage volume that could count as a travel time.
- **armament.range**: chose long; alternatives melee; medium. Range bands say longest reach by figure: max_range 135 against the Dox 75. The melee-or-short tie-break says a gap-crossing hit is never melee. Odd beside a melee delivery.
- **armament.mount**: chose radial; alternatives body-aim. Aim tie-break (1) is clear: hits all around at once. The data gives it yaw 360.
- **armament.traits**: chose splash; alternatives splash + shield-breaker. The ignore-shields flag is not bonus damage, and the registry says code no shield model; mentioned in the summary only.
- **armament.name**: chose Stomp; alternatives Weapon #1. PA Lobby prints no weapon name; taken from the tool file name.
- **roles.secondary**: chose anti-infantry, scout; alternatives anti-infantry only. Splash gives anti-infantry (roles.secondary step 3); long sight gives scout (step 4). The rule is mechanical; a huge slow titan hardly reads as a scout.
- **roles.primary**: chose assault; alternatives anti-infantry. Seismic Titan names no role; no bonus; step 5 generalist. The rule was clear.
- **body.plan**: chose humanoid-mech; alternatives beast; chicken-walker. No page read gives its leg count or shape; bot unit type and walk animations only. Needs a check by someone who can look at the model.
- **mobility.base**: chose legs-biped; alternatives legs-multi. Same gap as body/plan.
- **mobility.traits**: chose amphibious; alternatives amphibious + crush. No source says it crushes units by walking over them.
- **nature**: chose uncrewed-machine; alternatives crewed-machine. Rule clear (Bot unit type, registry note).
- **lineage**: chose left out; alternatives atlas. The MechWarrior Atlas has the same name and is also a heavy front-line walker, so the literal lineage rule could link them, but they are unrelated designs. Decide at merge, together with the mechwarrior Atlas entry.
- **countered_by**: chose class:aircraft and role:siege; alternatives plus a link for orbital units. The guide names orbital units; no word-list term for that layer.
- **combos**: chose role:anti-air, role:siege, unit:pa.shared.gil-e; alternatives role:marksman for the sniper bots. The guide calls the sniper bots artillery support; Matchups rule 1 takes the job named first, but the Gil-E itself is a marksman. A Pelican combo was left out for the Atlas (see source_problems).
- **counters**: chose structure, vehicle, size<=small, commander (availability:unique plus unit); alternatives drop vehicle and small entries. Guide says armies and bases; vehicle and small-unit links are reasoned. Five entries.
- **Gap, armament.family**: used blades; wanted ground shockwave / slam. Self-centred wide area blow from a body strike.
- **Gap, countered_by**: used class:aircraft; wanted orbital target or class. Cannot reach orbital units; the guide names them as a counter.

### pa.shared.manhattan

15 hesitations, 2 gaps.

- **armament (vs abilities)**: chose primary weapon linking self-destruct; alternatives ability (active, per-life) with an empty armament; both. Set off by the attack order; auto_attack false; no own command. The registry says weapons or abilities. Check the Boom and Kessler are coded the same way.
- **armament.range**: chose short; alternatives long. max_range 40 is the trigger reach; the blast radius 150 would band long. Range bands speak of reach, not blast radius.
- **armament.mount**: chose radial; alternatives free-aim; body-aim. Blast on all sides; breaks launcher-rack mount rule, recorded atypical. The ammo file of the tool itself is a ballistic Dox bullet.
- **armament.delivery**: chose ram; alternatives place; projectile (the dummy bullet). Ram/kamikaze: the unit is the weapon. It goes off within its short reach, not on contact.
- **armament.can_target**: chose infantry, ground-vehicle, structure, naval; alternatives also low-air. Targets line is land and water surface. The blast file does not zero air damage (titan blasts do), but no page says the nuke reaches aircraft.
- **roles.primary**: chose assault; alternatives siege; anti-armour. Step 5 generalist; siege needs long reach or lob, anti-armour needs a bonus. fit_note added.
- **roles.secondary**: chose anti-infantry, scout; alternatives anti-infantry only. Splash; own radar (step 4).
- **mobility.base**: chose tracks; alternatives wheels. No page states it. Only a scrolling texture in the blueprint hints at treads.
- **body.plan**: chose launcher-rack; alternatives hull-turret; casemate; open-mount. No page describes the shape; same choice as the RA1 M.A.D. Tank.
- **body.size**: chose large; alternatives huge. Bounds about 1.8 to 1.9 times the Leveler in length and width; examples (tanks are large) win over measurements.
- **armour.class**: chose heavy; alternatives super-heavy. Step 5 by health; check A rules out super-heavy (large, t2). Rule clear.
- **nature**: chose crewed-machine; alternatives uncrewed-machine. No source says robot; vehicle-class default.
- **on_death.outcomes**: chose death-blast, wreck; alternatives death-blast only. Registry: units with a death explosion that leave a wreck get both. No page says whether a wreck survives its own nuke.
- **combos**: chose pattern:carry-passengers (reasoned); alternatives empty. From the Pelican and Astraeus transporter blocks and its very slow speed; no page names the pairing.
- **mobility.speed**: chose very-slow (PA Lobby figure); alternatives Fandom lower figure. Band the same either way; sources_disagree entry added.
- **Gap, roles**: used assault; wanted mobile bomb (or siege). No role for a walking nuke.
- **Gap, body.plan**: used launcher-rack; wanted bomb carrier hull. Nothing fits a chassis that is itself the warhead.

### Unclear rules

- (researcher) **Self-destruct set off by the attack order**: Weapons-vs-abilities gives weapon, while cooldown bands and the self-destruct pattern talk of an ability. The registry allows either; one line for PA would keep Manhattan, Boom and Kessler alike.
- (researcher) **Range band of self-centred or self-destruct weapons**: Nothing says whether the reach is the order range or the radius that is hurt; the Atlas comes out long with melee delivery and the Manhattan short despite a huge blast.
- (researcher) **Lineage for same names across unrelated franchises**: Atlas (PA) and Atlas (MechWarrior): the name-and-job rule and the meaning of same design pull apart.
- (researcher) **Manual delete/self-destruct command**: A community wiki summary (NamuWiki, unverified) says the player can delete the Manhattan to set it off, chaining other nukes. If PA lets any unit be self-destructed this way it is a game-wide mechanic missing from the registry list; not coded.
- (researcher) **Pelican carrying titans**: The Pelican transporter block takes any mobile land unit but the commander, so by data it could lift an Atlas. Worth checking before anyone codes that as a combo; left out for the Atlas.
- (checker) **Scout as a secondary role from sight or radar alone**: roles.secondary step 4 gives scout to a giant titan and to a walking nuke because one sees far and the other has radar. Both stay by the rule, with uncertain entries.
- (checker) **Role for a self-destruct unit**: Every step fails until the generalist step, so the Manhattan is assault. The batch R1 rule-problems file reports the same gap for the M.A.D. Tank.
- (checker) **Family for a ground slam or shock wave**: Sonic is nearest but speaks of pushing targets, and its default delivery is a held beam. A line for seismic waves around the unit would settle this and like units.
- (checker) **Reach of a weapon centred on its own unit**: The range rule does not say whether the order distance or the hurt radius counts. They agree for the Atlas and are far apart for the Manhattan (short against off-screen).
- (checker) **Sizes: twice or more**: The rule does not say whether twice a battle tank means length and width or ground area; the Manhattan falls between the two.
- (checker) **Lineage for a shared name across unrelated series**: The name-and-job test and the words about the same design can point apart (Atlas here and in MechWarrior).
- (checker) **Pictures on a cited page**: No rule says whether a picture on a cited page may back a field. Two were looked at here for body and tracks; none was kept.

## b14-pa: pa.shared.icarus, pa.shared.nyx

### pa.shared.icarus

17 hesitations, 2 gaps.

- **class**: chose aircraft; alternatives drone. Note: a drone by name, but the drone class needs tiny or small size; its model is far wider than a Dox, so it is classed by how it moves. Turns on body/size.
- **body.size**: chose large; alternatives medium; huge; small. No size example covers a flying solar drone. PA Lobby mesh_bounds make it over twice the Leveler in width (measure rule would say huge); aircraft examples (jets, transport helicopters) give large. PA draws aircraft big relative to tanks, and the rules do not say whether mesh bounds are a footprint measure.
- **body.plan**: chose rotorcraft; alternatives disc; fixed-wing. VTOL airframe wording of rotorcraft; follows from the mobility choice. No page describes the shape.
- **mobility.base**: chose rotor; alternatives jet; airship. PA has one air layer only anti-air reaches (that reads as high air: jet), but the unit is slow for an aircraft, circles its target and its game file carries the hover setting every PA aircraft has (rotor). The notes rule on this only for orbital units (jet or airship). Affects whether target:low-air or high-air describes it.
- **mobility.speed**: chose fast (speed_raw 2.25, value after 17 December); alternatives very-fast. Rule clear; PA Lobby is older (on the 2.5 edge, which is also fast). The official line calls it slow, which is kept in notes.
- **roles.secondary**: chose [logistics, raider]; alternatives [raider]; []; [raider, logistics]. Logistics rests on a passive, which is not a button, mode or weapon in any roles.secondary step; data already coded (Combat Chinook) gives logistics from a passive, so kept and ranked first. Raider comes mechanically from step 4 (fast, light) though the unit is AA-only, officially slow, and nothing calls it a raider; the description-fits clause could drop it.
- **armament.delivery**: chose hitscan; alternatives beam. PA Lobby ammo Type is Beam and the task calls it a beam; the posts describe separate lightning bolts in a two-shot burst, nothing held on the target, so the beam term description does not fit.
- **armament.family**: chose tesla; alternatives laser; plasma. Chaining lightning; tesla does not reach high air by family, the anti-air trait allows it (validator accepted).
- **armament.traits**: chose [chain, anti-air, magazine]; alternatives [chain, anti-air]. Magazine: the 21 August 2026 post speaks of a short burst of two and PA Lobby shows a two-shot store that refills. The coding rule excludes a fixed burst repeated at the normal rate of fire unless there is a clip or ammo count; an ammo store counts here, but it is close. No splash: ammo splash is zero.
- **armament.range**: chose medium; alternatives long. Reach 105 against the Dox 75 is 1.4; chain jumps were not added to the longest reach, and the rules do not say whether they should.
- **armament.mount**: chose free-aim; alternatives auto-target; slow-turret. Proposal; step 5 of the mount tie-break (any aircraft turret, full yaw).
- **armament.name**: chose Chaining lightning; alternatives Weapon. No page names the weapon; named after the description wording.
- **abilities**: chose passive Energy production, no pattern, fit_note; alternatives link generate-income (its walking-generator variant is passive and mobile). The registry note says no pattern because generate-income needs a stop; the pattern file has a walking-generator variant that moves, which cuts against the summary. Summary and note followed.
- **resources**: chose none; alternatives energy. The task bracket says resource energy; the registry note and the Resources list say a price paid from the side pool is not a resource. Followed the rules. The weapon does have its own small energy store, refilled from the pool.
- **countered_by**: chose [role:anti-air]; alternatives add weapon-trait:splash; add weapon:flak. Splash link would cover ground-only weapons for which the reason is false, so splash is only named in the reason.
- **counters**: chose unit:pa.shared.hummingbird; alternatives leave out. Reads the nerf reason (less oppressive against Hummingbirds) as the matchup still favouring the Icarus after the nerf.
- **combos**: chose [unit:pa.shared.icarus]; alternatives []; add a ground-attack partner. The post says swarms zone out airspace; self-link used under Matchups rule 3.
- **Gap, abilities.patterns**: used none; wanted generate-income-while-mobile. Always-on income from a unit that moves and fights.
- **Gap, mobility.base**: used rotor; wanted a single air layer. PA fliers are reached only by anti-air, yet hover; neither low-air nor high-air types fit cleanly.

### pa.shared.nyx

8 hesitations, 1 gaps.

- **roles.primary**: chose scout; alternatives buffer; disabler. Step 2 asks for the main button or action; the unit has no button, only two always-on sensors. Radar fits scout; hiding allies fits no role.
- **mobility.base**: chose tracks; alternatives wheels. No page read says. Tracks: very slow (wheels do not allow very slow), turn rate, typed Tank in game data. The task calls it a truck.
- **body.plan**: chose launcher-rack; alternatives box-carrier; hull-turret. Launcher rack names radar-mast sensor carriers; no page describes the model.
- **body.size**: chose large; alternatives medium. Trucks are a medium example, tanks large; no source calls it either beyond the Tank unit type. Model about the Leveler size. The measure rule with soldiers would give medium (about two Dox widths) if the Dox counted as a foot soldier; the registry says the game has no infantry.
- **armour.class**: chose medium; alternatives light; heavy. Step 4 names trucks light, but no source calls it a truck (only the task does); step 5 by health (between the Ant and the Leveler) gives medium.
- **strengths**: chose armour-class:medium; alternatives leave out. Sturdiness is reasoned from health figures; no page praises it.
- **counters**: chose [role:siege, sensor:radar]; alternatives [role:siege]; []. Matchups rule 5: a unit that harms nothing lists only what it foils; long-range artillery using radar is named, enemy radar is its own effect.
- **combos**: chose [role:siege, passengers:>=1, role:assault]; alternatives pattern:carry-passengers; unit:pa.shared.inferno; []. Passengers link chosen because the Pelican links passenger-sets-weapon, not carry-passengers. The November post names Infernos and Nyx as separate new cannon loads, so no unit link for Inferno.
- **Gap, roles.secondary**: used none; wanted electronic-warfare or concealment role. No role covers hiding allies from radar.

### Unclear rules

- (researcher) **roles.secondary from a passive**: The ranking steps name buttons, modes, weapons, speed/armour/senses and picks; a passive (income) fits none, yet earlier data gives a role from one.
- (researcher) **Sizes for PA aircraft**: Model bounds draw aircraft larger than tanks; whether examples or measurement wins for a solar drone is open.
- (researcher) **Air mobility type in a one-layer game**: No rule for atmosphere fliers that hover but are reached only by anti-air.
- (researcher) **Magazine for a two-shot energy store**: Unclear whether a self-refilling two-shot store is a clip or a fixed repeated burst.
- (checker) **roles.secondary and passives**: No step covers a job done by a passive, so a unit that makes energy for its side cannot hold logistics unless official text names the role. The generator rules do tie logistics to income patterns. Step 2 could name passives next to buttons and modes.
- (checker) **Raider at roles.secondary step 4**: Any fast, lightly armoured unit gets raider, even one that hits only aircraft and that its game calls slow. The Dox is a fast yardstick, but most PA aircraft still pass the fast edge.
- (checker) **Size of PA aircraft**: The rules do not say whether an aircraft that no example names is measured or takes the size of jets and helicopters. PA draws its fliers larger than its tanks, so measuring makes cheap T1 aircraft huge.
- (checker) **Air mobility in a game with one air layer**: games-r4.md rules on jet or airship only for orbital units. Fliers in the air layer that hover but are reached only by anti-air have no written rule.
- (checker) **generate-income**: Its walking-generator variant earns on the move, while the pattern's summary and the registry note ask for a stop. One of them should be brought into line, as the Icarus would fit that variant.

## b15-pa: pa.shared.locusts, pa.shared.kaiju

### pa.shared.locusts

13 hesitations, 3 gaps.

- **armament**: chose plain damaging beam, no pattern; alternatives a deconstruct-target pattern that pays the owner. No page read says what damage to metal does or who gets the metal. Evidence: https://palobby.com/units/json/bot_nanoswarm_ammo?version=titans (the damage target field names metal); https://steamcommunity.com/app/386070/discussions/0/142260895146397972/ (fourth reply: the unit attacks by consuming things; nothing about payment).
- **armament.damage**: chose toxic; alternatives armour-piercing; a metal-eating type that the list lacks. Step 5: nanites default. Neither exception applies. The rule is clear but the term says little about a weapon that damages metal (toxic is described as weak against sealed vehicles).
- **armament.delivery**: chose beam; alternatives projectile (nanites default); hitscan. The ammo type is a beam and it stays on the target; recorded as atypical for nanites.
- **roles.primary**: chose assault; alternatives raider. Step 5: speed is exactly 1.5 times the Dox, so medium, which fails raider although the official line stresses extreme speed.
- **body.size**: chose small; alternatives tiny; medium. No size example names a nanobot swarm. Blueprint mesh width equals the Dox's (https://palobby.com/units/json/bot_nanoswarm?version=titans and https://palobby.com/units/json/assault_bot?version=titans, mesh_bounds).
- **class**: chose drone; alternatives walker; hover. Follows from small and uncrewed; a tiny or small choice gives drone, a medium size would give class hover.
- **body.plan**: chose micro-bot; alternatives a swarm term (none). Closest drone plan on a hover mobility; fit_note added.
- **crew.model**: chose solo; alternatives squad. The crew rules call a pack of tiny drones moved as one a squad. The game data holds one unit with one health bar and no members, so solo was taken; the rule does not say how to treat a swarm.
- **mobility.handling**: chose drift; alternatives strafe. Hover default. The blueprint's very high acceleration and turn rate do not count under the handling tie-break, and reason 1 covers only legs.
- **on_death.outcomes**: chose respawn, proposal; alternatives wreck. Blueprint wreck health fraction is zero; the June 2025 post says all units leave wrecks; the registry note says to take the default.
- **countered_by**: chose target:structure; alternatives leave out. Rests on one community reply, so that page is cited in the fifth source slot.
- **counters**: chose speed:<=slow; alternatives leave out. The guide names slow single-target units; single-target has no link, so only the slowness is linked.
- **lineage**: chose none; alternatives locust (Halo Wars, MechWarrior). Same name in other registry games but a different job and design.
- **Gap, roles**: used assault; wanted raider. Raider needs fast; the band is medium at the edge.
- **Gap, armament.damage**: used toxic; wanted metal-stripping damage. The game data damages metal rather than health.
- **Gap, body.plan**: used micro-bot; wanted swarm cloud. No plan for a shapeless nanomachine cloud.

### pa.shared.kaiju

14 hesitations, 1 gaps.

- **armament.mount**: chose limited-arc; alternatives slow-turret. Aim tie-break step 3 comes before step 5. The main turrets' yaw limit is lower than on full turrets (https://palobby.com/units/unit/hover_ship?version=titans, first Weapon box, Yaw line); reading it as an angle to each side is my inference from the Ant's and Dox's full-circle turrets. Where the two main turrets face is not given, so together they may cover the whole circle.
- **armament.damage**: chose explosive; alternatives armour-piercing. Damage step 5: cannon default is armour-piercing, but its hit is a blast over an area and nothing calls it anti-armour. This also decides that anti-armour is not a possible role.
- **armament.family**: chose machine-gun; alternatives autocannon; cannon (merged with the main guns). No page names the side guns. Their ammo builds on base_bullet (https://palobby.com/units/json/hover_ship_ammo_side?version=titans, base_spec), and they fire several times a second. Merging them into cannon would leave one entry and a solo crew.
- **armament.range**: chose long; alternatives off-screen. Main reach is just under the unit's own vision, so off-screen's first reason fails.
- **armament.range**: chose medium; alternatives long. Ratio to the Dox is just under the 1.5 edge.
- **crew.model**: chose driver-gunner; alternatives solo. Separate mounts with different reach on one attack order; taken as firing at the same time (PA Lobby's total damage rate counts all four mounts). Whether the second main turret should also go to the gunner: no, it is a copy in the same weapon entry.
- **body.plan**: chose multi-turret; alternatives hull-turret; ship (research only). Four turning mounts; multi-turret's rules exclude hover and t2, recorded as atypical. Hull-turret would break nothing but says one turret.
- **body.size**: chose huge; alternatives large. No example names a hover warship (submarines are in large). Measured by mesh_bounds against the Leveler; mesh bounds may not equal footprint, and the blueprint's collision radius is smaller than the Ant's.
- **armour.class**: chose heavy; alternatives light; medium. Step 4 names boats as light and hovering walkers as medium; a hover destroyer is neither clearly, so step 5 by health against the Leveler. The rule does not say whether a warship is a boat.
- **class**: chose hover; alternatives naval. It crosses land, and naval is research-only.
- **roles.secondary**: chose anti-infantry, scout; alternatives anti-infantry only; siege. Anti-infantry from the main gun's splash (step 3), scout from long sight (step 4). Siege: direct-fire cannon, excluded by its coding rule.
- **counters**: chose cost:very-low; alternatives tier:t1; armour-class:light. The guide speaks of a force of first-tier units; the Conventions keep tier links for tech reasons.
- **nature**: chose crewed-machine; alternatives uncrewed-machine. No source calls it a robot or drone.
- **countered_by**: chose one entry, class:aircraft; alternatives add a reasoned role:siege or a submarine entry. No source names what beats it; whether underwater torpedoes can hit a hovercraft was not established.
- **Gap, body.plan**: used multi-turret; wanted hover warship hull. The ship plan is research-only and for naval class.

### Unclear rules

- (researcher) **squad or solo for a swarm**: The crew rules mention packs of tiny drones but not a swarm the game treats as one body with one health bar.
- (researcher) **boats in armour-class step 4**: It is not said whether warships or hover warships count as boats (light).
- (researcher) **partial-circle main turrets**: A large unit's main turret with a wide but incomplete arc falls to limited-arc by tie-break order, though the slow-turret coding rule also describes it. Worth a note for PA, whose blueprints give yaw limits.
- (researcher) **size from mesh bounds**: PA has mesh bounds and a collision radius that disagree on how large the Kaiju is against tanks; the registry note does not say which to use.
- (checker) **Toxic as the nanites default**: The Locusts strip metal from robots, yet the family default is toxic, which the damage list says does nothing to uncrewed machines. The value stays by the rule. A damage type for corroding or dismantling metal, or another nanites default, would fit.
- (checker) **Squad or solo for a swarm**: The crew rule does not say what to do with a swarm that the game holds as one body with one health bar.
- (checker) **Are warships boats?**: Armour step 4 lists boats as light. Read broadly, every destroyer and battleship would be light; a line on ships would settle it before other naval units are coded.
- (checker) **Torpedoes and hover units in PA**: Not a rule but a registry gap: PA Lobby blueprints of both submarines, the Narwhal and both torpedo launchers bar hover units, while those of the Slammer and the commander do not. Worth a line under target layers in the PA notes.
- (checker) **Size from mesh bounds in PA**: The mesh bounds make the Kaiju huge while its collision radius is smaller than a tank's. The registry note does not say which figure stands for the footprint.

## b16-mechwarrior: mechwarrior.liao.raven, mechwarrior.liao.catapult

### mechwarrior.liao.raven

16 hesitations, 6 gaps.

- **roles.primary**: chose assault; alternatives scout. Step 1 needs an official role line; the Master Unit List was not asked (refused before) and no maker text for the unit was found. Steps 2 to 4 give nothing. Step 5 gives assault because 1.5 times the reference is medium, not fast. The BattleTechWiki page (https://www.sarna.net/wiki/Raven, Weapons and Equipment) treats it as a recon and electronic-warfare asset kept out of fights.
- **roles.secondary**: chose scout; alternatives scout plus disabler; scout plus buffer. Scout's requires is met by the mark trait. The ECM stops enemy locks but no disabler trait or Control pattern is coded, so disabler's requires fails. Hiding friends and speeding locks read as scouting work, not as making allies stronger (overlap note on buffer and scout).
- **armament**: chose two entries by family: SRM 6 with Narc (rockets), medium lasers with TAG (laser); alternatives four entries: SRM 6, Narc, medium lasers, TAG. Weapon entries rule 2 says that where players build their own fire groups, each family on a seat is one entry. The brief speaks of the weapon trait mark by the granularity rule and of light guns, and does not say whether TAG and Narc stay separate.
- **armament.slot**: chose SRM 6 group is primary; alternatives laser group primary. The slot rule takes the order of the BattleTechWiki infobox, which lists the SRM 6 first. The text of the same page (Weapons and Equipment) calls the right-arm medium lasers the primary weapons.
- **armament.family**: chose rockets (Narc inside the SRM group); alternatives explosives as a separate Narc entry; guided-missiles. The pod flies unguided (https://mwo.fandom.com/wiki/NARC_Beacon), so guided missiles is out. It is a marker that latches on, which no family describes.
- **armament.delivery**: chose projectile; alternatives attach. A merged entry has one delivery. The SRMs travel; the Narc pod clamps onto its target (NARC Beacon page), which the delivery order would read as attach for Narc alone.
- **armament.range**: chose medium; alternatives short. The range rule takes the longest reach of the entry. TAG's tabletop long range (https://www.sarna.net/wiki/Target_Acquisition_Gear) puts the merged group in medium; the lasers alone would be short.
- **armament.range**: chose short (tabletop hexes against the AC/10); alternatives medium, if current MechWarrior Online metres were compared instead. The registry states the range reference in tabletop hexes, so both sides were compared on the tabletop. MechWarrior Online, the counted video game, changed Narc's reach in patches, and the rules do not say which side's figure bands a range.
- **armament.traits**: chose mark; alternatives no trait. TAG marks and the lasers in the same entry do not. The mark term speaks of the team seeing the target and hitting it harder; TAG and Narc improve missile locks and homing and reveal a hidden 'Mech (https://mwo.fandom.com/wiki/Target_Acquisition_Gear_(TAG)).
- **sensors.traits**: chose jammer, detector; alternatives jammer only; stealth in place of jammer. The jammer term says hidden units show on no minimap and can be targeted only by sight. Patches 2814 and 2854 (https://mwomercs.com/game/patch-notes/2814 and /2854) show the current ECM as a smaller bubble that shortens detection and slows locks. Detector rests on the probe's targeting of powered-down 'Mechs, which is only loosely the term's stealthy or cloaked units.
- **abilities**: chose toggle ability with no pattern; alternatives jam-sensors pattern; a modes entry; no ability, notes only. The key only switches disrupt to counter mode (https://mwo.fandom.com/wiki/Electronic_Countermeasure_(ECM), Disrupt Mode and Counter Mode sections). The brief asked to settle jam-sensors against the jammer trait: the suite is always on, so trait, not pattern. The ECM page is old; no patch note read removes counter mode.
- **body.plan**: chose chicken-walker; alternatives humanoid-mech; launcher-rack. Humanoid mech asks for a torso and arms; the design has a minimal-arms quirk (https://www.sarna.net/wiki/Raven, Design Quirks). No page read says how the legs bend, so this rests on the design's look from general knowledge.
- **mobility.speed**: chose medium; alternatives fast. Rule clear: exactly 1.5 times the reference is medium. It matters because it also blocks raider at roles step 5.
- **countered_by**: chose class:walker; alternatives leave the entry out; armament or role links. The brief asks for destroying the torso that holds the suite as a counter; no link kind names a hit location, so the enemy is named as any 'Mech and the entry is marked reasoned.
- **combos**: chose delivery:lock-on, role:siege; alternatives unit:mechwarrior.liao.catapult; weapon:guided-missiles. Matchups allows a named unit only where sources name the pairing; none was found for Raven and Catapult.
- **on_death**: chose respawn; alternatives respawn plus pilot-eject. https://mwo.fandom.com/wiki/Beginners_Guide:_Goal_of_the_Game (Destroying All Enemy Mechs) shows a destroyed 'Mech is out of the match; return in a later match rests on the registry note.
- **Gap, sensors.traits**: used jammer; wanted partial jammer. The current ECM shortens enemy detection and slows locks instead of removing the unit from minimaps and lock-ons.
- **Gap, abilities.patterns**: used no pattern; wanted counter-jamming. A switch from hiding friends to cancelling an enemy jammer fits no registered pattern.
- **Gap, armament.family**: used laser; wanted designator. No family for a beam designator; merged with the lasers it lends them its mark trait and takes their entry into the medium band.
- **Gap, armament.traits**: used mark; wanted . Mark fits loosely: Narc and TAG help friendly missile locks rather than raise damage from all sources.
- **Gap, countered_by**: used class:walker; wanted a link for destroying a body section. Knocking out a named location to disable equipment has no link kind; armour-model zonal carries it only as a weakness.
- **Gap, roles.primary**: used assault; wanted scout. An electronic-warfare scout that avoids fights lands in the front-line role when no official role line can be read.

### mechwarrior.liao.catapult

12 hesitations, 1 gaps.

- **roles.primary**: chose assault; alternatives siege. Siege's coding rule needs a lobbed weapon or a missile built mainly against structures; the LRMs are lock-on and are not described that way. No official role line, so step 5 gives assault although both wikis describe a carrier that stays back (https://mwo.fandom.com/wiki/Catapult and https://www.sarna.net/wiki/Catapult, Weapons and Equipment).
- **roles.secondary**: chose empty; alternatives siege. Siege's requires is met by the range band, but its coding rule binds as secondary too and is not met.
- **armament.can_target**: chose ground-vehicle, naval; alternatives also infantry, structure, low-air. can_target step 2 keeps a lock-on weapon to what it locks onto unless sources say it fires without a lock. No page read says that for LRMs: the only such sentence in patch 3087 (https://mwomercs.com/game/patch-notes/3087) is among the ATM changes. From general knowledge, not a page read here, tabletop racks can also fire at infantry and buildings; the video game is the newer title that speaks about locking.
- **armament.range**: chose off-screen; alternatives medium. The Long or Off-screen tie-break's second reason: indirect fire at targets a teammate spots or locks (https://mwo.fandom.com/wiki/Spotting_Assist). By tabletop reach alone the LRM 15 would be medium.
- **armament.delivery**: chose lock-on; alternatives lobbed. The missiles lock and home (https://mwo.fandom.com/wiki/Long_Range_Missile_15, Overview) and also arc over cover. Lobbed would make siege at roles step 3, so this choice decides the role.
- **armament.family**: chose guided-missiles; alternatives rockets. MechWarrior Online locks and homes them; the tabletop racks have no lock step. The newer counted title decides.
- **abilities.kind**: chose channel; alternatives active. https://mwo.fandom.com/wiki/Jump_Jets has the pilot firing and cutting the jets from a fuel reserve; no page says outright that the key is held.
- **abilities.cooldown**: chose short; alternatives no cooldown band. There is no cooldown figure, only burn time and refill rate for heavy jets (patch 2535, https://mwomercs.com/game/patch-notes/2535); the band is derived from the refill time.
- **countered_by**: chose speed:>=fast; alternatives armour-class:medium; size:<=medium; class:walker. The brief names a light 'Mech inside minimum range. The player guide (https://mwo.fandom.com/wiki/Playing_With_Friends,_Groups,_and_Teams:_Know_Your_Role, Recon/Skirmisher) has scouts harass missile boats, while the BattleTechWiki says the four lasers usually put light and medium 'Mechs off closing.
- **countered_by**: chose class:infantry, marked reasoned; alternatives leave out. The BattleTechWiki says it has no anti-infantry weapons; infantry exists on the tabletop only, not in MechWarrior Online.
- **combos**: chose role:scout, weapon-trait:mark, sensor:jammer, armour-class:medium; alternatives unit:mechwarrior.liao.raven. The brief wants the spotter hook with the Raven, but Matchups allows a named unit only where sources name the pairing; the Raven is named as an example in the reason text.
- **on_death**: chose respawn; alternatives respawn plus pilot-eject. The tabletop design has a sideways ejection system (https://www.sarna.net/wiki/Catapult, Weapons and Equipment), but nothing read shows a pilot leaving as a body in the piloted video game.
- **Gap, roles.primary**: used assault; wanted siege or an indirect fire-support role. A back-line lock-on missile carrier lands in the front-line role because siege excludes lock-on unless aimed at structures.

### Unclear rules

- (researcher) **Fire-group merge and tools**: Rule 2 merges every weapon of one family for MechWarrior. It is unclear whether TAG and Narc, which are designators with their own fire groups in practice, should join damage weapons; merging changes range band and spreads traits.
- (researcher) **Roles when the Master Unit List cannot be read**: Step 1 then finds nothing for this game, and both an electronic-warfare scout and a missile carrier fall to assault. Say whether BattleTechWiki role wording may stand in.
- (researcher) **Tabletop or video game for range and targets**: The registry gives the range reference in tabletop hexes while the newest counted title decides behaviour. Say which figures band a range and whether tabletop-only targets (infantry, buildings) count in can_target.
- (researcher) **Lock-on weapons with unlocked fire**: Whether LRMs may be fired without a lock in MechWarrior Online is not stated on any page read; one sentence in a registry note would settle can_target for every missile carrier in the batch.
- (researcher) **Partial ECM against the jammer term**: The registry and the term both name the MechWarrior Online ECM as a jammer, but current patches make it partial; confirm that jammer is still wanted.
- (researcher) **Team-play hook in the brief**: The brief asks for a spotter team-play hook, but the source-unit record has no such field; it is carried in combos and as_player.
- (checker) **Weapon entries rule 2: designators merged with damage weapons**: Each family on a seat is one entry, so TAG joins the medium lasers and the Narc joins the SRM 6. The laser entry then reads medium range and mark, though the lasers are short and mark nothing, and TAG and Narc lose the target list and delivery they would have alone. The registry's damage note treats TAG and Narc as weapons with steps of their own. A line that a weapon which only marks is its own entry would fix it.
- (checker) **Delivery of a merged entry**: The delivery order is written for one attack button. It does not say whether two different guns merged by family take the first in the order or the main gun's own.
- (checker) **Narc damage**: The registry note says the Narc does no damage. Since the patch of 17 March 2026 it does a token amount, added only so that a hit registers. Nothing changes here, but the note is out of date.
- (checker) **Quirks that add equipment**: The Design quirks note (a passive when a quirk adds a mechanic) and Which title decides (equipment comes from the tabletop) pull apart for a stock seismic sensor.
- (checker) **Assault for a scout and for a missile carrier**: With no readable official role, step 5 makes both units front-line assault, the opposite of how every page describes them. The values stay by the rule; both have an uncertain entry and a fit_note.
- (checker) **Extra heat for grouped weapons**: The registry asks for a mention in the summary of a weapon it affects. It is unclear whether that covers a stock loadout too small to trigger it (one SRM 6, two or four medium lasers). Left out there; the LRM summary has it.

## b17-mechwarrior: mechwarrior.inner-sphere.firestarter, mechwarrior.steiner.hatchetman

### mechwarrior.inner-sphere.firestarter

15 hesitations, 2 gaps.

- **roles.secondary**: chose area-denial, assault; alternatives assault only; anti-armour; scout. Area denial follows from the zone trait (tabletop fire). The lasers' sentence about being used on vehicles and 'Mechs could be read as a label under can_target step 3, which would give anti-armour at step 3; I read it as usage. Assault comes from secondary step 4 (medium armour, short main weapon) although it is a light jumper. Wiki says it did well as a scout, but scout's requires fail and it has no information part.
- **armament.traits**: chose zone; alternatives none; none plus a fit_note. Zone wants a hazard that hurts whoever stands in it; the pages say blazes slow, rout and screen, not expressly that they hurt. Only tabletop pages speak to terrain fire.
- **armament.patterns**: chose stack-to-overload; alternatives empty with a fit_note. Linked through the heat-to-shutdown variant as the task asked. The pattern's summary (charge meter and finisher weapons on vehicles) fits the flamer only through that variant.
- **armament.delivery**: chose projectile; alternatives beam. MechWarrior Online Wiki calls it a beam but gives a velocity; the flamethrower family allows only projectile.
- **armament.can_target**: chose infantry, ground-vehicle, structure, naval; alternatives add low-air. The family list leaves out low air and no source shows a flamer hitting a flier, though the tabletop likely allows it.
- **armament.mount**: chose limited-arc; alternatives body-aim for the rear flamer. One entry covers arm, front and rear flamers; torso twists only partway.
- **armament.delivery**: chose projectile; alternatives hitscan. The velocity clause in armament[].delivery, applied to an MechWarrior Online Wiki figure that looks like a placeholder for a continuous-fire gun; family default is hitscan.
- **abilities.kind**: chose channel (same on the Hatchetman); alternatives active. Channel wants the source to say the key is held; the page only says thrust is kept up briefly and switched off to refill.
- **abilities.cooldown**: chose left out (same on the Hatchetman); alternatives short. No source gives a refill time; tabletop turn timing was not used.
- **weaknesses**: chose damage:fire, range:short, armour-class:medium, resource:heat; alternatives weapon:flamethrower for the first. Which part to hang each gap on (matchups rule 5) is a judgement.
- **countered_by**: chose armour-class:>=heavy, range:>=medium; alternatives armour-class:>=medium. The wiki names medium and heavy weight classes, but light and medium share our armour class, so I narrowed to heavy and up.
- **counters**: chose class:infantry, resource:heat, target:structure; alternatives class:walker in place of resource:heat. The heat entry is reasoned from the flamer's effect.
- **combos**: chose role:scout, role:assault; alternatives mobility-trait:leap for the light partners; empty. The page names Wasps and Stingers and an attack group; which link stands for them is open under matchups rule 1.
- **confidence**: chose high; alternatives medium. Two wikis describe the unit and agree on speed, jets, lasers and machine guns; the MechWarrior Online Wiki lists two flamers where the tabletop has four, which decides no term.
- **name**: chose Firestarter FS9-H (and Hatchetman HCT-3F); alternatives chassis name only. Ids rules cover the slug, not whether the model code belongs in name.
- **Gap, armament.mount**: used limited-arc; wanted rear-facing arc. Recorded in fit_notes: nothing says a fixed weapon faces backwards.
- **Gap, armament.traits**: used pattern stack-to-overload only; wanted a heat-inducing trait. No weapon trait for adding heat to a target; the pattern variant carries it, so no fit_note in the file.

### mechwarrior.steiner.hatchetman

13 hesitations, 1 gaps.

- **on_death.outcomes**: chose pilot-eject (basis in-game), flight described in notes; alternatives respawn; pilot-eject plus respawn. Coded as the task asked. The written rules point the other way: the registry note says piloted pilots return next match (respawn), and pilot-eject needs the pilot to leave on their own and keep fighting, with ejection by hand not counting. No page read says the full-head system fires by itself on destruction, the pod is not a fighting unit, and no MechWarrior Online page read shows it. Needs a decision.
- **armament**: chose hatchet kept as a secondary blades weapon; alternatives drop it, because MechWarrior Online has no such weapon; keep it only in notes. Registry 'Which title decides' says what a 'Mech carries comes from the tabletop, and the game-wide note calls a carried hatchet a melee weapon. The Series games rule gives the newest title that speaks to a mechanic the say, and MechWarrior Online's official pack page leaves the hatchet out of the loadout and offers it among bolt-on parts (read by me as a cosmetic part; the page does not use that word).
- **armament.damage**: chose kinetic; alternatives armour-piercing. Rule clear (damage map step 4); recorded as atypical against the cannon family.
- **armament.family**: chose cannon; alternatives autocannon. Registry note's one-shell test; the evidence is an old MechWarrior Online Wiki page that shows single-shot figures and a travel speed.
- **armament.traits**: chose finite-ammo; alternatives none. Clear: it draws on ammunition while the lasers do not. Magazine left off: no source presents the reload as part of how it fights (the two ten-round magazines are only a layout detail).
- **armament.can_target**: chose infantry, ground-vehicle, structure, naval; alternatives leave structure out. can_target step 4 fills ground kinds the family allows; no source speaks about buildings.
- **roles.primary**: chose assault; alternatives whatever the unreadable Master Unit List gives. Step 1 cannot run; no step 3 or 4 applies; step 5.
- **roles.secondary**: chose empty; alternatives anti-armour; anti-air. The page speaks of blasting and cleaving enemies (not a label). The Anti-Aircraft Targeting quirk and the computer help against fliers, but anti-air's need for a high-air weapon fails; read as a numbers quirk, so no fit_note.
- **flavour_affinity**: chose soviet; alternatives none. Step 3: assault role plus cannon give two points; no faction flavour to compare with. The registry note's own Steiner-to-soviet remark is only a suggestion.
- **countered_by**: chose class:walker and range:>=long; alternatives armour-class:>=heavy; speed:>=fast. The page names other 'Mechs on open ground; the range entry is reasoned.
- **counters**: chose class:walker (also in countered_by); alternatives add class:vehicle or class:aircraft. Matchups rule 6: two different situations (city ambush, open ground). The page says enemy without naming a kind; 'Mech is my reading.
- **combos**: chose empty; alternatives role:scout; unit: itself. The page's escort remark names no partner kind, and one battle with a mostly Hatchetman force does not say it works best in numbers.
- **confidence**: chose high; alternatives medium. Official pack page plus BattleTechWiki agree on weapons, jets and speed. Heat sink counts differ between tabletop and MechWarrior Online (no coded field), and the hatchet differs by title.
- **Gap, on_death.outcomes**: used pilot-eject; wanted escape without fighting on. No term for a pilot who escapes safely but takes no further part in the fight, which is what the head pod does.

### Unclear rules

- (researcher) **On death for piloted 'Mechs with a designed escape system**: The registry note (respawn for pilots of the piloted games) and the task's pilot-eject for the Hatchetman disagree; the pilot-eject coding rule also excludes ejecting by hand. Other designs with the full-head system would hit the same question.
- (researcher) **Tabletop-only parts in a series entry**: Registry 'what a 'Mech carries comes from the tabletop' against the Series games rule for whether a mechanic exists: melee weapons, rear-facing guns and terrain fire exist on the tabletop only.
- (researcher) **Delivery velocity clause**: A velocity field on a continuous-fire weapon forces projectile even where it is probably a data placeholder.
- (researcher) **roles.secondary step 4**: Every short-ranged 'Mech of medium or heavier armour picks up assault, light flamer and machine-gun 'Mechs included.
- (checker) **Velocity clause and visual-only speeds**: armament[].delivery says a muzzle velocity counts as saying the shot travels. It does not say what to do when official text calls that figure a visual effect. Read here as: official text wins.
- (checker) **Escape without fighting on**: No on-death term fits a pilot who is carried to safety and takes no further part, so the ejection lives only in notes. The registry note could name full-head ejection so the next coder does not meet the question again.
- (checker) **Parts that exist only on the tabletop**: The registry note takes what a 'Mech carries from the tabletop and how it plays from MechWarrior Online. Fires on the ground and hatchet blows are both: the note settles the hatchet, not the fires.
- (checker) **Refill time from a rate**: The cooldown rule asks for a figure. It does not say whether a refill time worked out from an official burn time and refill rate counts as one.
- (checker) **roles.secondary step 4, assault**: Every 'Mech with a short or medium main weapon gets assault here, because the armour map makes light 'Mechs medium. For a light fire-starter whose own page calls it weak against bigger 'Mechs, frontline assault reads oddly, though the rule gives it.

## b18-mechwarrior: mechwarrior.inner-sphere.phoenix-hawk-lam, mechwarrior.clan.elemental

### mechwarrior.inner-sphere.phoenix-hawk-lam

15 hesitations, 6 gaps.

- **modes**: chose one mode (AirMech), the fighter form in mobility.notes and the conversion ability; alternatives two modes, AirMech and fighter. The brief says to put the third form in notes because a card holds one mode, and I did. But the source-unit field allows up to three modes, and its rule (a second form that changes how the unit moves) fits the fighter form too, so a checker who reads only docs/fields.md would expect two. If you prefer that, add: id fighter, name Aerospace fighter, via transform, class aircraft, mobility jet / forward-only / very-fast, body fixed-wing large.
- **modes.mobility.base**: chose rotor (low air); alternatives hover (ground vehicle); jet. Hover's note sends a craft that flies over walls to hovering flight. The Wing in Ground Effect page calls such craft low-altitude aircraft, yet says the tabletop counts them as ground units because they fly so low. The rule is clear, the source is mixed.
- **modes.mobility.handling**: chose strafe; alternatives forward-only. Default for rotor. No page read says whether an AirMech can hover on the spot, so reason (2) of the Handling tie-break could not be used.
- **modes.body.plan**: chose fixed-wing; alternatives humanoid-mech (leave the body out); rotorcraft. The page says it looks like a fighter that kept its limbs. Fixed-wing pairs only with jet in the list; the validator does not check a mode's body, so nothing is printed.
- **roles.primary**: chose assault; alternatives raider; scout. Step 5 read as written: medium speed and medium armour on foot. The sources call it a raiding and recon machine in the wiki's own words. A member's post on Mordel.Net lists the role Striker, which names none of ours.
- **roles.secondary**: chose anti-infantry; alternatives anti-infantry and raider. Raider could enter at step 2 through the very fast AirMech mode (as the Mecha Tengu has it), but its requires (at least fast) fails on the base form. The rule does not say whether a mode's speed can meet a role's requires. Left out, with a fit_note.
- **armour.models**: chose zonal, directional; alternatives zonal only. The registry note says no page read gives rear armour. The Mordel.Net readout of the PHX-HK2 does (rear of each torso section about a third of the front), so directional is coded by the note's own rule.
- **resources**: chose heat, fuel; alternatives heat, limited-ammo. Three gauges apply and the list holds two; no rule says which to drop. Fuel shapes play more, and the machine guns' ammunition is kept as the finite-ammo trait. The trait's rule only speaks of units that have the limited-ammo resource.
- **armament**: chose one laser entry, medium range; alternatives separate entries for the large and medium lasers. Weapon entries rule 2 (each family on a seat is one entry) is clear; it hides that the medium lasers would be short on their own.
- **armament.mount**: chose limited-arc; alternatives slow-turret; body-aim. Proposal, by the registry note on 'Mechs whose torso twists partway. No page read gives this design's twist.
- **crew.model**: chose solo; alternatives driver-gunner. The torso gun and the arm guns could count as separate mounts, but no page read says they fire together, and the source has one pilot.
- **crew.basis and on_death.basis**: chose proposal (bail-out on death); alternatives in-game (respawn). The registry's respawn rule is for 'Mechs in the piloted titles. This design is in neither of them, so I read it as a commanded tabletop unit, as the brief says.
- **countered_by.ref**: chose target:high-air; alternatives class:aircraft; mobility:jet. The point holds for aerospace fighters only, so rule 2's one-layer clause. The source says it of the sister HK1 model.
- **abilities**: chose jam kept inside the conversion ability; alternatives a passive entry for the jammed conversion. It is part of how the change works, and the transform pattern has it as a variant.
- **confidence**: chose high; alternatives medium. Two sites each describe the exact model and agree (Sarna and Mordel.Net), if Mordel.Net counts as an established site.
- **Gap, modes**: used AirMech only; wanted a third form on a card. A card's second form is capped at one entry, so a three-form unit cannot be shown whole. This is the limit you asked me to report as a rule problem.
- **Gap, modes.mobility.base**: used rotor; wanted low flight in ground effect. Very low, very fast, winged; between hover and hovering flight.
- **Gap, modes.body.plan**: used fixed-wing; wanted a winged 'Mech. Fighter body with arms and legs down.
- **Gap, roles**: used assault, anti-infantry; wanted raider. Fast only in its flying forms, so the requires fails on the base form.
- **Gap, resources**: used heat, fuel; wanted limited-ammo as a third. The list holds two.
- **Gap, combos**: used empty; wanted . No page read names a pairing for it.

### mechwarrior.clan.elemental

16 hesitations, 3 gaps.

- **roles.primary**: chose anti-armour; alternatives assault. Step 4: the official post has Elementals ripping through enemy 'Mechs and killing one with a bare head. Whether such praise counts as official text saying the unit is strong against a target is not spelled out.
- **availability**: chose limited; alternatives open. MechWarrior 5: Clans gives the player one Point per mission; the tabletop has no cap. Whether a mission's fixed escort is a cap on the unit is not clear from the term.
- **armament.slot**: chose SRM 2 is primary; alternatives the small laser in the modular mount. The infobox lists the missiles first, but the page's text calls the modular mount's weapon the primary one.
- **armament.family**: chose rockets; alternatives guided-missiles. Follows the registry note on SRMs in MechWarrior Online. No page says how battle armour missiles fly.
- **armament.mount**: chose free-aim; alternatives limited-arc; body-aim. The page keeps both targets of a split volley inside a front quarter. I read that as a limit on splitting, not on aim, since a soldier turns freely (step 4 of the mount list).
- **armament**: chose one machine-gun entry in slot secondary, short range; alternatives a loadout group with a small-arms option; medium range (family default). The page says only what the mount usually holds. Rifles and submachine guns come from the mount's general page, so they are in the summary. Its reach has no figure of its own.
- **armament**: chose battle claw, attach, linked to infest-vehicle; alternatives a separate leap-and-latch ability; melee delivery. The Conventions keep a latch on the weapon that does it, as with the Terror Drone's claws.
- **armament.damage**: chose melee; alternatives armour-piercing. It is built to tear 'Mech armour, but the melee family does not allow armour-piercing (step 5).
- **abilities.kind**: chose triggered; alternatives active. The Point does it by itself when a head is bare, and the player can also send it at a target.
- **abilities.patterns**: chose reinforce-squad; alternatives none. The squad form cannot bring back a wiped squad; the pattern's follower form (AI followers returning on their own) fits.
- **abilities.cooldown**: chose long; alternatives short; medium. The wiki's figure is about a minute per suit lost; the official post only says the wait is short. Figure over word.
- **abilities**: chose kept as an ability with no pattern, per-life; alternatives only in the weapon summary. The pack page gives an order to drop it as well as the automatic drop, so it is a button; no pattern fits.
- **sensors.traits**: chose none; alternatives stealth. A novel cited on the page says the suit is harder for electronic sensors to find. It is not in the suit's equipment, and only a later version has stealth armour.
- **armour.class**: chose light; alternatives medium. The infobox's medium is a weight class; the registry note sends battle armour to step 4.
- **resources**: chose limited-ammo; alternatives none. Only the missiles run out in practice; the machine guns also carry finite rounds, but far more than a fight uses.
- **countered_by.ref**: chose weapon:laser; alternatives role:anti-infantry; only the unit link. The source praises massed medium lasers on one 'Mech, while the suit's own page says it can survive a single medium laser hit; the reason says many beams together.
- **Gap, abilities.patterns**: used none; wanted ride-on-ally. The rider's side of riding on a friendly machine's outside.
- **Gap, abilities.patterns**: used none; wanted drop-spent-weapon. Throwing away an empty launcher to move better.
- **Gap, mobility.speed**: used very-slow (atypical); wanted . The reference is a 'Mech, so every walking soldier of this game breaks the foot rule.

### Unclear rules

- (researcher) **modes: one or several**: docs/fields.md lets a source unit hold three modes; docs/generator-rules.md A9 and the card schema hold one. The brief applied the card's limit to the source unit. A line saying which wins for a unit with three forms would settle it.
- (researcher) **roles and a mode's speed**: Does a mode's speed, armour or class count when a role's requires is checked? The Mecha Tengu's uncertain note asks the same.
- (researcher) **more than two resources**: No rule ranks resources when three apply, as armour models have one. Every 'Mech that has heat, ammunition and another gauge meets this.
- (researcher) **finite-ammo without limited-ammo**: The trait's coding rule covers only units that carry the resource. I used the trait alone on the LAM.
- (researcher) **a 'Mech no piloted title has**: The registry gives respawn, in-game, for all 'Mechs. A tabletop-only one is not covered in words; I used the 3C default.
- (researcher) **rear armour note**: The game-wide note says no page gives rear armour. Mordel.Net's readouts do, for this design at least, so directional could be rechecked on the other 'Mechs of the batch.
- (checker) **range of a weapon with no counted figure**: The family default can give a hand-carried gun a longer band than the longer-lived figures of its own family (the Elemental anti-personnel machine gun would be medium). Whether a remark about all of a unit's weapons counts as the source calling one of them short is not said.
- (checker) **rear armour note in the registry**: The game-wide note says no page read gives rear armour. Mordel.Net readouts give armour by location, at least for the PHX-HK2, so directional on the other MechWarrior units should be checked the same way for the nine to match.
- (checker) **more than two resources**: Nothing ranks heat, fuel and limited ammunition when all three apply.
- (checker) **roles and a mode's speed**: docs/fields.md does not say in words whether a mode's speed can meet a role's requires (raider on a unit fast only in a mode).
- (checker) **body pairing for a mode**: No body plan fits a winged craft that flies on rotor mobility, and the validator does not check a mode's body.
- (checker) **self-guided rockets**: The rockets tie-break (homing for self-guided) and the registry note (no homing for non-locking SRMs) pull apart for battle armour missiles, which no piloted title describes.
- (checker) **death of a tabletop-only Mech**: The respawn line in the registry is written for how Mechs play when piloted.

## b19-mechwarrior: mechwarrior.clan.executioner, mechwarrior.clan.dire-wolf

### mechwarrior.clan.executioner

17 hesitations, 6 gaps.

- **roles.primary**: chose assault; alternatives a MUL role (unread). Step 1 could not be applied: the Master Unit List refused the page reader on 11 November 2026 (registry note); not asked again. Steps 2-4 give nothing, step 5 gives assault.
- **roles.secondary**: chose anti-infantry, transport; alternatives transport alone; anti-infantry alone. Anti-infantry from the machine guns (step 3, extra infantry damage on the Sarna Machine Gun page, not cited); transport only from the handhold seats (step 5).
- **flavour_affinity**: chose soviet; alternatives empty. Mechanical: assault role plus machine gun scores two for soviet; odd for a Clan design.
- **mobility.traits**: chose leap, boost; alternatives leap only. Boost trait stands for the dash pattern, but the MASC ability links overclock-self because overuse has a cost; followed the Kirov Airship precedent.
- **mobility.speed**: chose medium (1.00); alternatives slow (from the cut infobox figure). Registry note: divide the nearest multiple of 10.8. MASC speed excluded.
- **body.plan**: chose humanoid-mech; alternatives chicken-walker. No page read describes the leg joints; arms with guns and a torso are sourced. No tie-break for this pair. Worth a picture check: reverse-joint would change the code.
- **body.size**: chose large; alternatives huge. No footprint; size examples name assault mechs as large.
- **armament.slot**: chose Gauss primary; alternatives ER large lasers primary. No spawn default found; infobox lists the Gauss first (slot rule).
- **armament.range**: chose medium; alternatives long. Tabletop long range 22 hexes against reference 15 = 1.47, just under the 1.5 edge (Sarna Gauss rifle page). MechWarrior Online reaches much further but the range reference uses tabletop figures.
- **armament.delivery**: chose projectile (atypical); alternatives hitscan. Muzzle velocity on the MWO page means projectile under the delivery rule; railgun family allows only hitscan; tabletop is instant.
- **armament.traits**: chose charge-up, finite-ammo; alternatives finite-ammo only. Charge from the old MWO page (patch 3098 confirms Gauss-family charge times via the light Gauss). No page says whether MechWarrior 5: Clans, which decides first where it covers a mech, charges it.
- **armament.*.mount**: chose limited-arc; alternatives free-aim (arm mounts); body-aim (torso machine guns). Registry torso-twist rule; arms also have a small swing of their own (MWO infobox).
- **armament.*.can_target**: chose infantry, ground-vehicle, low-air, structure, naval; alternatives without structure and naval. Rules fill structures from the family and naval from the tabletop although MechWarrior Online has neither.
- **abilities.kind**: chose active; alternatives toggle; channel. No page read says whether the MASC key is pressed, toggled or held.
- **abilities.kind**: chose channel; alternatives active. MWO Jump Jets page: thrust lasts a limited time, then must be switched off to refill; it does not literally say hold.
- **strengths, weaknesses, countered_by, counters, combos**: chose see unit; alternatives other links for the same reasons. countered_by/1, counters/2 and combos are reasoned (noted in uncertain); size:large carries the MWO weakness of a smaller loadout; weapon:railgun carries the cannot-shoot-round-cover gap (matchup rule 5).
- **confidence**: chose high; alternatives medium. Sarna and MWO unit pages both describe it and agree; contradictions (MASC overuse effect, Gauss explosion certainty) decide no coded term. MWO pages are old.
- **Gap, roles**: used assault by steps; wanted . Official role line (MUL) unreadable.
- **Gap, abilities.cooldown**: used left out; wanted . No refill time for the MASC gauge.
- **Gap, abilities.cooldown**: used left out; wanted . No jump fuel refill time.
- **Gap, armour.models**: used zonal; wanted . No cited page gives rear armour values, so directional is off.
- **Gap, body.plan**: used humanoid-mech; wanted . No text on leg shape.
- **Gap, armament.patterns**: used empty; wanted volatile-weapon. Weapon that explodes when destroyed.

### mechwarrior.clan.dire-wolf

14 hesitations, 2 gaps.

- **roles.primary**: chose assault; alternatives a MUL role (unread). As for the Executioner.
- **roles.secondary**: chose transport; alternatives transport + siege (LRM indirect fire); transport + anti-infantry (medium pulse lasers). Siege requires-range is met but its coding rule is not; pulse lasers are not small arms and no page read calls them anti-infantry.
- **body.plan**: chose humanoid-mech; alternatives chicken-walker. No page read describes the legs (Sarna Warhawk page only says the Dire Wolf reuses its leg structure). This is the unit where reverse-joint is most likely; needs a picture or a text source.
- **mobility.speed**: chose slow (0.83); alternatives band unchanged with the MWO/MW5C figure. Tabletop figure per registry; piloted titles list lower.
- **armament**: chose one laser entry, primary, long; alternatives two entries (ER large and medium pulse). One entry per family where players set fire groups; band from longest reach.
- **armament.family**: chose autocannon; alternatives cannon. MWO Clan UAC/5 fires a two-shell burst, not one shell per shot.
- **armament.summary**: chose jam on each double shot, no figures; alternatives tabletop permanent jam. The jam figures on the cited old page are for the Inner Sphere UAC/5. Patch notes July 2025 to December 2026 (3000-3127) change jam chance and duration only through variant quirks; no base figure restated. MW5C not found to say.
- **armament.range**: chose off-screen; alternatives medium. By reach 21/15 = 1.4 (medium); the second off-screen reason (indirect fire at teammate-spotted targets) applies. This would make every LRM off-screen.
- **armament.can_target**: chose ground-vehicle, naval; alternatives all ground kinds + low-air. Lock-on lists only what it locks onto (MWO: mechs). No page read says LRMs fire without a lock.
- **armament.delivery**: chose lock-on; alternatives lobbed. Delivery order puts lock-on before lobbed.
- **armament.traits**: chose finite-ammo; alternatives + min-range. Clan LRMs still do damage inside the minimum range, only less, so no dead zone.
- **countered_by**: chose speed:>=medium, weapon:guided-missiles; alternatives speed:>=fast; none. Both reasoned from the slow turning and the missing anti-missile system.
- **which title decides play**: chose MechWarrior Online; alternatives MechWarrior 5: Clans. MW5C pages list both mechs as playable but describe nothing of how their weapons, MASC or death work, so MWO was used (applies to both units).
- **confidence**: chose high; alternatives medium. Sarna and MWO unit pages agree on loadout; speed contradiction does not change the band.
- **Gap, armament.patterns**: used empty; wanted double-tap-jam (or a jam weapon trait). Double-fire gamble that can jam the gun.
- **Gap, armament.summary**: used jam risk in words; wanted . Current base jam chance and duration for the Clan UAC/5 not found in official text.

### Unclear rules

- (researcher) **Which title decides for Clan OmniMechs**: The registry gives MW5C first where its pages cover the mech; the pages found name models, speeds and hardpoints only. Say whether that counts as covering.
- (researcher) **Boost trait with an overclock-self ability**: The boost trait stands for dash, while MASC (overuse has a cost) links overclock-self; no rule says whether to give both.
- (researcher) **Held versus pressed abilities**: Jump jets and MASC have no source wording for the key; channel/active/toggle should be fixed per mechanic for the whole game so all mechwarrior units match.
- (researcher) **LRMs and off-screen**: The indirect-fire reason makes every LRM off-screen although its reach is medium; agents on other mechs need to agree.
- (researcher) **can_target in MechWarrior**: Structures and naval are added by the general rules although the titles that decide play have neither.
- (researcher) **Gauss rifle family and delivery**: Any Gauss with a sourced muzzle velocity will be atypical against railgun hitscan.
- (checker) **Registry note on the MechWarrior 5: Clans manual**: The registry note says the manual is not on the web. It is, as an official PDF at https://mw5clans.com/downloads/Mechwarrior5-CLANS-game-manual.pdf (29 pages). It speaks to MASC keys, jump fuel, lock-on, heat, repair bays and switching 'Mechs, so all nine MechWarrior units should be looked at against it.
- (checker) **Repair and ammunition in MechWarrior 5: Clans**: The registry note allows no repair in a fight and names ammo caches as the only refill. The manual, page 11, shows repair bays in the field that restore armour (not structure) and ammunition, and page 12 shows ammo crates.
- (checker) **Overheating**: In MechWarrior 5: Clans full heat switches the weapons off until the gauge falls to 80 percent (manual, page 6), rather than shutting the 'Mech down. The registry note should say which title decides.
- (checker) **What a homing LRM can lock onto**: No rule says which target kinds an enemy-unit lock covers when the deciding title has VTOLs and battle armour.
- (checker) **min-range when damage only falls off**: The trait's text does not say if a weapon that still does a little damage inside its minimum range has it.
- (checker) **Cooldown of a strain gauge**: The boost-tank rule is written for a tank that runs dry. MASC's gauge fills up instead and never blocks the key; say whether its drain time is a cooldown.
- (checker) **Railgun family and the velocity clause**: The railgun family allows only hitscan, while the delivery rule makes any gun with a sourced muzzle velocity a projectile, so every MechWarrior Gauss rifle is atypical.
- (checker) **Family of the Gauss rifle**: The April 2021 official notes describe the Gauss rifle as a sniper weapon, while the railgun family names Gauss in its label. Railgun was kept.
- (checker) **Body plan of 'Mechs**: Leg shape needs a source or a list for the whole game; pages rarely state it, so humanoid mech and chicken-walker will otherwise be mixed at random.
- (checker) **Boost trait with overclock-self**: The trait stands for a dash, while MASC links overclock-self because overuse has a cost. No rule says whether a unit may carry both; the approved Kirov entry does.
- (checker) **Structure and naval targets**: They are added by the general rules although MechWarrior Online has neither; the coder raised it and it is still unwritten.

## b20-mechwarrior: mechwarrior.inner-sphere.atlas

### mechwarrior.inner-sphere.atlas

23 hesitations, 3 gaps.

- **faction**: chose inner-sphere; alternatives shared. The id was fixed by the task. Registry gives shared to Star League designs both sides field. https://www.sarna.net/wiki/Atlas (Description; infobox) shows a Star League design with an Inner Sphere tech base; in Variants, the Clan form is a refit of captured machines, not the stock AS7-D.
- **roles.secondary**: chose none; alternatives siege; buffer. https://mwo.fandom.com/wiki/Atlas_AS7-D (Overview) credits the missiles with a long-range bombing-type job, but that is wiki wording. Siege's coding rule needs a lobbed gun or a missile built against structures; the LRM is lock-on and neither. The command-unit quirk only changes rolls, so no buffer.
- **armament.family**: chose cannon; alternatives autocannon. Registry note: one shell per shot in MechWarrior Online makes it a cannon. https://mwo.fandom.com/wiki/Autocannon_20 (Overview) talks of huge slugs but never states one shell per trigger pull; https://www.sarna.net/wiki/Autocannon%E2%88%9520 (Description) allows single shots or bursts.
- **armament.damage**: chose kinetic; alternatives armour-piercing. Rule is clear (damage map, step 4), though the class description on the BattleTechWiki names an explosive armour-defeating round. It breaks the cannon list, so it is in atypical.
- **armament.range**: chose short; alternatives medium. Clear from the tabletop long range against the reference AC/10, although https://mwo.fandom.com/wiki/Atlas_AS7-D (Overview) calls the whole 'Mech a short-to-medium fighter.
- **armament.range**: chose off-screen; alternatives medium; long. The off-screen rule's second reason (indirect fire at a teammate's mark) on https://mwo.fandom.com/wiki/Long_Range_Missile_20 (Overview, ECM section). By reach against the reference gun it would be medium.
- **armament.can_target**: chose ground-vehicle, naval; alternatives add infantry, structure, low-air. can_target step 2 and the registry note. No page read says the rack fires without a lock, or that it locks onto base turrets or other structures. I believe the question is open in the sources, not in the rule.
- **armament.traits**: chose min-range, finite-ammo; alternatives add splash. No page says each hit hurts an area. Minimum range is from the MechWarrior Online LRM 20 page.
- **armament.family**: chose rockets; alternatives guided-missiles. Sources disagree: https://mwo.fandom.com/wiki/Short_Range_Missile_6 (Overview) has them not locking; https://www.sarna.net/wiki/Short-Range_Missile (opening) calls them self-guided, while https://www.sarna.net/wiki/SRM_6 (Description) says guidance is lacking. MechWarrior Online decides, per the registry note.
- **armament.traits**: chose finite-ammo; alternatives add homing. The registry note keeps homing off non-locking SRMs; the SRM 6 page mentions a minimal tracking system.
- **armament**: chose one entry for all four lasers; alternatives two entries, front and rear. One entry per family on a seat (Weapon entries). The entry cannot say that two face backwards except in its summary.
- **armament.mount**: chose limited-arc (all four weapon entries); alternatives slow-turret; free-aim. Aim-models tie-break and registry note: a torso that twists only partway. https://mwo.fandom.com/wiki/Atlas_AS7-D (model infobox and Chassis Attributes) gives partial torso twist, with extra arm swing that still does not make a full circle. The torso pair of lasers facing backwards is also a partial arc.
- **body.size**: chose large; alternatives huge. Sizes list puts assault mechs in large; the 'Mech is one of the biggest, so huge (giant mechs) could be argued.
- **armour.models**: chose zonal; alternatives add directional. https://www.sarna.net/wiki/Atlas (Weapons and Equipment) says the armour is thicker on the chest front and legs, but gives no rear torso value. The game-wide rule asks for a page showing rear thinner than front.
- **sensors.sight**: chose medium (proposal); alternatives . Registry sight_reference: no sight figures in this game. ECM exists only on the command variant, so no jammer trait.
- **abilities**: chose empty list; alternatives passives for design quirks such as improved communications. https://www.sarna.net/wiki/List_of_Design_Quirks (Battlefists, Command BattleMech, Distracting, Improved Communications entries) shows roll or number changes only. Improved Communications also shrugs off one level of ECM interference, which I read as a number change.
- **on_death**: chose respawn, in-game; alternatives add death-blast. Registry note (Which title decides). No page read says an Atlas blows up and hurts neighbours.
- **strengths**: chose body:humanoid-mech; alternatives leave out; size:large. Shared mechanics says a unit that does a game-wide mechanic better says so, but no link kind names unarmed melee. Basis: https://www.sarna.net/wiki/Atlas (Weapons and Equipment, hand actuators); it is a tabletop fact.
- **countered_by**: chose range:>=long and speed:>=medium, both reasoned; alternatives sensor:jammer; only one of the two. No page names what beats it. Escaping a slow unit is only partly beating it. ECM (MechWarrior Online LRM 20 page, ECM section) hampers just the missiles, so I left it out.
- **counters**: chose armour-class:<=medium; alternatives class:walker. https://mwo.fandom.com/wiki/Atlas_AS7-D (Overview) has the big gun crippling lighter 'Mechs with one hit.
- **counters**: chose role:raider; alternatives leave out. https://www.sarna.net/wiki/Atlas (Weapons and Equipment) gives the rear lasers as a deterrent against flankers, which is weaker than a stated win.
- **combos**: chose weapon-trait:mark; alternatives role:scout. The LRM 20 page names a TAG spotter. https://mwo.fandom.com/wiki/Playing_With_Friends,_Groups,_and_Teams:_Know_Your_Role (spotting advice for light mechs) would support role:scout too, but it is guide-like and about missile boats.
- **confidence**: chose high; alternatives medium. Two sites describe the unit and agree on loadout; the MechWarrior Online Wiki pages date from 2014 and differ on stock speed because of the game, which the registry settles.
- **Gap, armament.mount**: used limited-arc; wanted a way to record a rear-facing mount. Front and rear lasers share one entry and one aim term.
- **Gap, crew.notes**: used crew.notes; wanted a unit-level notes field. The command variant and the design quirks had no natural home, so they sit in crew.notes.
- **Gap, strengths**: used body:humanoid-mech; wanted a link for unarmed physical attacks. A unit strong at a game-wide melee has no part to link.

### Unclear rules

- (researcher) **Rear-facing guns and the one-entry-per-family rule**: It is not said whether guns of one family that face opposite ways stay one entry. I merged them.
- (researcher) **Which lasers face back**: The registry note puts the rear pair in the centre torso. The BattleTechWiki Atlas page says two face back without saying where; the MechWarrior Online page puts two in the centre torso without saying which way they point. I followed the registry.
- (researcher) **Structures for MechWarrior lock-on weapons**: Step 2 lists only what a weapon can lock onto; no page read says whether MechWarrior Online lets missiles lock turrets or bases. Worth one ruling for all missile 'Mechs.
- (researcher) **Game-wide physical attacks in strengths**: They are tabletop only in the pages read, and the Series games rule could not be applied; I still recorded the strength, as the Game-wide section asks.
- (researcher) **Heat scaling in summaries**: The note asks to mention it on affected weapons. With the stock counts (one of each launcher and the big gun, four lasers) none of the pages read shows a penalty from this design alone, so I did not mention it.
- (checker) **sources_disagree when two titles of a series differ**: The confidence tie-break does not say whether a difference between counted titles is a contradiction. I read it as none, because the Series games rule and the registry say which title decides. If it does count, armament/0/family and armament/2/family need the flag back and confidence drops to medium. All MechWarrior units should follow one reading.
- (checker) **Heat scaling in weapon summaries**: The registry note does not say whether the mention is wanted where the stock loadout cannot set the penalty off. I followed the plain wording and added it. The other MechWarrior entries should match.
- (checker) **Rear-facing guns under one entry per family**: One laser entry covers two forward and two rearward lasers, and no mount term can say so. The rule holds and the fit_note records the gap.

## b21-hw2: the 9 units of the game, read again

### Unclear rules

- (researcher) **role line whose requires fails**: A light scout mech with medium speed and sight loses scout and lands on assault by step 5. The rule is clear but the result reads oddly; a candidate for the rule-fix round.
- (researcher) **outreach matchups**: A range link names bands, so "outreaches this long beam" cannot be said exactly. range:>=long covered shorter long guns too, so range:off-screen was used.
- (researcher) **speed weakness at medium among slower kinds**: For the Scarab and Shroud, medium by the Marines but slow beside their kind: rule 4 was applied, hanging the point on size:huge and armour-class:light.
- (researcher) **descriptive speed words**: Whether a codex phrase such as quick movers counts as a disagreeing speed word was judged loosely: noted, without sources_disagree.
- (researcher) **site Range on multi-weapon units**: The pages do not name which weapon the Range belongs to; the registry note (main weapon) was followed.
- (checker) **registry note: the site's Range is the main weapon's**: Not true for every unit. https://halowars2.com/vulture.html shows 50, the reach of its anti-air launchers, while its text gives the main cannons 65. https://halowars2.com/infused-scarab.html shows 70, while its text gives the beam 60. Proposed wording for research/registry-notes/games-r4.md: for a unit with more than one stock weapon, use the row only for the weapon the page or the game's words tie it to; a reach given in the page's text for a named weapon comes first. Other hw2 units with several weapons should be read again with this in mind.
- (checker) **word against figure, and confidence**: The registry note says the figure stands and the word goes in notes. It does not say whether such an entry carries sources_disagree, or whether it counts for the High or Medium tie-break. The file has both styles: Jerome without the flag; Kinsano, the Scarab, the Skitterer and the Methane Wagon with it.
- (checker) **how far the site's weapon text counts**: The note says that its text on abilities counts as any fan site's and that its damage figures have no reference. It is silent on what its text says a weapon does (the Hunter Captain's slow) and on a damage bonus against one kind of target, which roles step 4 would otherwise read as game data.
- (checker) **role line whose requires fails**: The rule is clear, but a unit the game types as a scout ends as assault. A case for the rule-fix round; the fit_note records it.

## b22-mechwarrior: the 9 units of the game, read again

### Unclear rules

- (checker) **Heat scaling on a summary**: The reading lets a mention stay when heat scaling settles how a weapon is used, without saying when that is. I judged by the stock fit alone.
- (checker) **A 'Mech in neither piloted title**: Which title decides sends how it plays to MechWarrior Online, but that game does not have the Phoenix Hawk LAM. Whether its death and jet cooldown follow the piloted 'Mechs is not settled.
- (checker) **sources_disagree within one title**: Not said whether an old stub wiki page against official patch notes of the same game counts as a clash. I counted it.
