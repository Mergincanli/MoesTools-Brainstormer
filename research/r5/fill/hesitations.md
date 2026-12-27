# Batch R5 fill: hesitations and gaps

448 hesitations and 68 gaps in the reports of 15 research agents over 29 units of Supreme Commander, Dawn of War and Universe at War, and 180 unclear rules from them and their 15 checkers. The checkers made 231 listed edits. Paths are normalised (indexes dropped). Every hesitation has a verdict in the job's `check.json`, under settled.

Fields with the most hesitations:

- `roles.secondary`: 32
- `abilities.patterns`: 30
- `armament.mount`: 29
- `countered_by`: 28
- `armament.family`: 23
- `roles.primary`: 22
- `armament.can_target`: 17
- `body.size`: 15
- `armament.delivery`: 14
- `body.plan`: 13

## s1-supcom: supcom.uef.atlantis, supcom.cybran.plan-b

### supcom.uef.atlantis

11 hesitations, 5 gaps.

- **roles.primary**: chose support; alternatives transport; assault; engineer. The type name gives no role. The one-liner and manual describe the job by carrying and mending planes, so step 2 is read as giving support. Transport fails its class requirement (see gaps). Torpedoes and size would point to assault if the official text were read as naming no job.
- **roles.secondary**: chose ["engineer","anti-air"]; alternatives ["anti-air","engineer"]; ["anti-air"]. Engineer rests on the build button, read like unit training at a barracks. Anti-air rests on the missile turrets. The one-liner mentions anti-air weapons, but it was read as describing weapons and not as naming a role, so the order follows the secondary steps.
- **flavour_affinity**: chose ["allied"]; alternatives []. Support plus a guided-missiles weapon gives two points. The missiles are the secondary weapon on a unit that is mostly a torpedo boat and hangar.
- **body.size**: chose huge; alternatives large. No size example covers a diving carrier; ordinary submarines are listed as large. No page read gives a footprint. The armour class hangs on this.
- **armour.class**: chose super-heavy; alternatives heavy. Experimental kind, and check A agrees for a huge unit at t3. Sized large, check A would bar super-heavy and leave heavy.
- **mobility.base**: chose naval-surface; alternatives naval-submerged. The type name is a surface ship while the unit is built around diving. No page read says in which form it leaves its builder. The submerged form is the mode.
- **armament.delivery**: chose projectile; alternatives lock-on. Torpedoes home after launch, carried by the homing trait; no page read speaks of a lock.
- **armament.mount**: chose free-aim; alternatives auto-turret. The turrets fire by themselves as every weapon in this game does. No source says how they are aimed, so the family default was taken.
- **abilities.kind**: chose active; alternatives deploy. Building needs the carrier to stand still, but there is no set-up button. The registry note for units that build units gives an active ability.
- **on_death.outcomes**: chose wreck; alternatives wreck plus something for the stored aircraft. No page read says what happens to planes inside when it sinks. Wreck rests on the general wreckage rule.
- **countered_by**: chose weapon:torpedoes, unit:supcom.seraphim.yathsou, pattern:bombard-area; alternatives unit:supcom.cybran.megalith. One page says the Megalith sinks it one on one but loses when three, costing as much as one Atlantis, come together, so it was left out.

- gap **roles**: used support, wanted transport. It stores and carries aircraft, but the transport role is closed to the naval class.
- gap **mobility.handling**: used steer, wanted a default handling for naval mobility types. Neither naval type has a default.
- gap **mobility.traits**: used burrow, wanted a mark for a job done only while standing still. It builds only when stationary; there is no set-up button, so deploy-anchor was not given.
- gap **crew.passengers.kind**: used passenger-cargo, wanted a hangar place for docked aircraft. The places hold whole aircraft that are repaired and refuelled, not riders.
- gap **sensors.traits**: used radar, wanted sonar. The radar trait stands for both the radar and the sonar reach.

### supcom.cybran.plan-b

11 hesitations, 2 gaps.

- **roles.secondary**: chose ["anti-infantry"]; alternatives []. It follows only from the splash rule on the free missile. No source calls the boat good against troops and the game has no soldiers.
- **abilities.patterns**: chose ["bombard-area","pay-for-each-shot"]; alternatives those two plus disable-machine. The Cybran warhead stuns survivors. It was kept in the summary and not linked, because it comes with the strike and is no action of its own. Linking it could also make disabler a secondary role.
- **abilities.cooldown**: chose long; alternatives left out. The band uses the build time of one warhead. A stock that is filled from income and can be stored may not count as a cooldown.
- **armament.family**: chose guided-missiles; alternatives rockets. No page read says the boat's missiles home. Homing is taken from the page on mobile missile launchers, one of which fires the same missile.
- **armament.damage**: chose explosive; alternatives armour-piercing. Blast with a small splash area; the game has one health pool and names no penetration.
- **armament.mount**: chose free-aim; alternatives auto-turret. It fires by itself, but no source says how it is aimed, so the family default was taken.
- **armament.slot**: chose secondary (missile primary); alternatives torpedoes primary. The missile is listed first and is what the type is built for. The torpedoes are the named strength of this boat against ships.
- **armour.class**: chose heavy; alternatives super-heavy. Submarines are no kind the class list names, so step 5 compares health: about three times a heavy tank. Check A bars super-heavy unless the size were huge.
- **body.size**: chose large; alternatives huge. Listed with submarines as large. The other supcom ship in this batch was coded huge as an experimental.
- **sensors.traits**: chose ["radar"]; alternatives []. It has sonar only. The radar trait stands for it, though it finds nothing on land or in the air.
- **countered_by**: chose intercept-for-allies, raise-shield, torpedoes, Yathsou; alternatives bomber or depth-charge units. Only counters that a page read supports for this boat or its missiles were kept.

- gap **mobility.handling**: used steer, wanted a default handling for naval mobility types. Neither naval type has a default.
- gap **sensors.traits**: used radar, wanted sonar. Its only sensor finds things in the water.

## s2-supcom: supcom.cybran.salem, supcom.seraphim.uashavoh

### supcom.cybran.salem

25 hesitations, 3 gaps.

- **roles.primary**: chose siege; alternatives assault. Step 3 asks whether the sources give it an artillery piece's job. The wiki speaks of shore bombardment and a land artillery battery (one sentence only says it can fill a bombarding role), while the same pages put anti-ship fighting first. The official line says only destroyer.
- **roles.secondary**: chose anti-infantry, anti-air; alternatives anti-air alone; anti-infantry alone. Anti-infantry follows from splash (a blast radius figure) in a game with no soldiers; official text names a target only for the anti-air gun. Anti-air counts by its label although the gun is very weak; only wiki words call it limited, which the drop rule does not count.
- **flavour_affinity**: chose soviet; alternatives empty. It reaches two points only through siege and the cannon family. A plasma family would lose a point; an assault primary would keep it.
- **mobility.traits**: chose amphibious only; alternatives amphibious and climb. The Wall section page says it walks over walls. The climb rule excludes jumps and flights but does not say whether stepping over a low wall on legs counts.
- **mobility.handling**: chose steer; alternatives pivot. Naval mobility has no default handling, and the walking gait might turn on the spot.
- **mobility.speed**: chose medium (water speed); alternatives a slower band for land. The rule is clear (boats use water speed). The source gives no land speed.
- **body.size**: chose large; alternatives huge. No size example names a warship and no footprint data was found, so the nearest example (submarines) decided. A destroyer may well be twice a tank or more; huge would also break huge's t3 minimum.
- **armour.class**: chose heavy; alternatives light; super-heavy. Step 4 names small boats as light but no larger ship, so step 5 compared health. Super-heavy fails check A at t2.
- **armament.family**: chose cannon; alternatives autocannon; plasma. Official text gives only the name proton cannon. The wiki speaks of an explosive energy round and a very quick rate of fire, so the two tie-breaks can be read different ways.
- **armament.damage**: chose explosive; alternatives armour-piercing. The step 5 exception for a blast that hurts an area, resting on a small radius; armour-piercing is the cannon default.
- **armament.traits**: chose splash; alternatives none. A radius figure counts. The unit page calls the area smaller than tech 2 artillery's, which is not the same as tiny.
- **armament.mount**: chose free-aim; alternatives slow-turret. No text says it is on a turret and the ship body plan implies none, so the family default. Slow-turret would fit a large unit's main turret on land. Pictures were not viewed.
- **armament.can_target**: chose infantry, ground-vehicle, structure, naval; alternatives naval, infantry, ground-vehicle without structure. I read the weaponry page's sentence on what the proton cannon attacks as not being a label, so step 4 applies.
- **armament.mount**: chose free-aim; alternatives auto-target. Tie-break step 2 names point-defence guns that fire at units; a ship's self-aiming anti-air gun could be read either way.
- **armament.mount**: chose body-aim; alternatives free-aim. The torpedo family has no default mount and no page describes the tubes' arc; homing shots could justify free aim.
- **armament.delivery**: chose projectile with the homing trait; alternatives lock-on. The delivery note gives lock-on to homing rockets and missiles in commanded games; it does not name torpedoes.
- **armament.can_target**: chose naval; alternatives naval, structure. No page read says whether torpedoes damage buildings standing in water. Units on the sea bed are noted in the summary, as the batch note asks.
- **armour.models**: chose interceptor, with no covering ability; alternatives also an intercept-for-allies passive, as on the Uashavoh. The batch note says to add the passive where it covers others; no page read says this ship's does, though the game mechanic is probably the same for both.
- **abilities**: chose empty; alternatives a passive for walking ashore. The wiki calls walking a special ability, but the amphibious trait says the same.
- **crew.model**: chose solo; alternatives driver-gunner. Weapons on separate mounts fire together, but the proposal rule lists only vehicle, walker, hover and aircraft.
- **sensors.traits**: chose radar; alternatives radar and detector. Followed the batch note (omni alone gives detector), although sonar and water vision find submerged units and the RA1 submarine was given detector for that.
- **counters**: chose class:vehicle; alternatives tier:<=t2; mobility links. The source says tech 1 and 2 units; tier links are kept for tech needs, so the nearest kind was used.
- **countered_by**: chose weapon:guided-missiles; alternatives target:structure. The threat is a launcher building; rule 1 prefers what it fires. Rests on an uncited page.
- **countered_by**: chose unit:supcom.seraphim.uashavoh, paired with class:naval; alternatives leave it out. A player claim on the Uashavoh page, odd because the Salem's cannon outreaches the beam.
- **confidence**: chose high; alternatives medium. One site only. High rests on the batch note saying the template's one-line description is game text; no manual was read.

- gap **roles.primary**: used siege, wanted an anti-ship role. Its sources put fighting ships and submarines first.
- gap **mobility.base**: used naval-surface with the amphibious trait, wanted a second gait while ashore. Six-legged walking has no field; amphibious is meant for land units that can cross water.
- gap **mobility.handling**: used steer, wanted a default handling for naval mobility. The handling tie-break has nothing to start from.

### supcom.seraphim.uashavoh

18 hesitations, 2 gaps.

- **roles.primary**: chose assault; alternatives siege. Beach bombardment comes up in passing (How to build an effective army, Destroyer). I did not read that as an artillery piece's job for a unit whose official line makes it a submarine killer. The Salem got siege on stronger wording.
- **roles.secondary**: chose empty; alternatives siege; anti-infantry; raider. Siege: same question as the primary. Anti-infantry: splash is blocked because official text names vessels as the beams' target. Raider: the sneak-and-surface use partly fits, but it fails the role's requires (not fast, no cloak); I did not add a fit_note.
- **flavour_affinity**: chose empty; alternatives allied; soviet. The rule is clear: allied and soviet score one point each.
- **mobility.traits**: chose burrow; alternatives none. The batch note names only the toggle and the mode. The trait is a key for going under water and the StarCraft II burrowers carry it; it breaks the trait's class list (recorded as atypical). The RA1 submarine left it out, but it dives with no key.
- **mobility.handling**: chose steer; alternatives pivot; drift. Naval mobility has no default handling.
- **modes.mobility**: chose new base only; alternatives also repeat handling and speed. Only parts that change are written; the source gives one speed.
- **armament.family**: chose laser; alternatives plasma; prism. A held beam is a laser by the tie-break; no page says what the beam is made of.
- **armament.traits**: chose splash, damage-over-time; alternatives damage-over-time only. Splash rests on a small radius figure although the weaponry page describes a lock on one target.
- **armament.can_target**: chose infantry, ground-vehicle, structure, naval; alternatives naval and ground-vehicle; naval alone. The official label says anti-vessel (step 3); added what other pages say it hurts: ground, hovering and land targets. Structures rest on the wiki saying the beams hit ground.
- **armament.mount**: chose free-aim; alternatives slow-turret. The mounting is not described and ships do not move on the ground. The data's two beam lines (slightly different damage) were merged as copies of one gun.
- **armament.delivery**: chose projectile with the homing trait; alternatives lock-on. Same as the Salem.
- **armament.mount**: chose body-aim; alternatives free-aim. Same as the Salem.
- **abilities**: chose passive linking intercept-for-allies; alternatives armour model only. Rests on one phrase about torpedo-defence support.
- **modes**: chose surfaced is the base form; alternatives submerged base. Followed the batch note; no page says which form leaves the yard.
- **armour.class**: chose heavy; alternatives light; super-heavy. Same as the Salem.
- **body.size**: chose large; alternatives huge. Same as the Salem.
- **countered_by**: chose class:naval (depth charges) with the Aeon destroyer; armour-model:interceptor with the UEF torpedo boat; alternatives weapon:explosives or weapon:torpedoes. No weapon family is certain for depth charges. The interceptor link is what makes the torpedo boat win, but it is false for some other ships that have it.
- **confidence**: chose high; alternatives medium. Same as the Salem.

- gap **roles.primary**: used assault, wanted an anti-ship or anti-submarine role. A dedicated submarine killer falls to the general role.
- gap **mobility.handling**: used steer, wanted a default handling for naval mobility. Same as the Salem.

## s3-supcom: supcom.cybran.monkeylord, supcom.aeon.galactic-colossus

### supcom.cybran.monkeylord

18 hesitations, 1 gaps.

- **roles.primary**: chose assault (step 5, generalist); alternatives anti-air (step 1, from the one-liner's mention of air defences); siege. roles.primary step 1 says to read the one-liner only if there is no type line. The type line 'Experimental Spiderbot' exists but names no role, so it is open whether that counts as none. The registry note's role lines use one-liners at step 4 and for secondaries only. The one-liner phrase is also about a weapon, not a name for the unit.
- **roles.secondary**: chose anti-infantry, anti-air; alternatives anti-air only; anti-air, anti-infantry. Anti-infantry rests only on the splash rule of roles.secondary step 3, from a very small data damage radius on a sweeping beam, in a game with no soldiers. Both enter at step 3, so roles-list order decides the order.
- **armament.mount**: chose slow-turret; alternatives limited-arc. The wiki tips give a full circle; the official one-liner and the manual speak only of enemies ahead. Not marked sources_disagree because neither says it stops at the front.
- **armament.traits**: chose splash; alternatives none. Data damage radius is tiny and no page says area effect; a sweeping beam read as a line swept across the aim. The Colossus beam has the same radius and was left without splash because its page denies area damage.
- **armament.can_target**: chose infantry, ground-vehicle, structure, naval; alternatives without naval; without infantry. Naval rests on the batch's ships rule and the wiki's roles table; infantry stands for the light bots in a game without soldiers.
- **armament.family**: chose plasma; alternatives machine-gun; small-arms. Only the name 'electron' and the data's plain projectile describe the shot. Machine gun would also change flavour_affinity (would add soviet).
- **armament.damage**: chose energy; alternatives kinetic. Follows from the family choice; no page says what the bolt does.
- **armament.seat**: chose gunner; alternatives driver. Crew proposal rule: two weapons firing at once from separate mounts make driver-gunner. The bolters often pick their own targets, which could be read as point defence that fires by itself and does not count.
- **armament.family**: chose guided-missiles; alternatives rockets. Rests on the launcher being called an upgraded Nano Dart, which homes; no sentence about these launchers says they home.
- **armament.family**: chose torpedoes (recorded in atypical); alternatives guided-missiles. The only true family, but the validator's class rule does not expect it on a walker.
- **armament.mount**: chose free-aim; alternatives body-aim; limited-arc. No page says how the tubes are mounted; free aim follows from putting it on the gunner seat. With a driver seat it would be body-aim.
- **armament.delivery**: chose projectile; alternatives lock-on. Family default; no page says whether it homes.
- **body.plan**: chose spider-frame; alternatives multi-turret; hull-turret. Huge legged machine with a full-circle main turret and three other weapon systems. The spider-frame tie-break only speaks of weapons that are not full circle.
- **crew.model**: chose driver-gunner; alternatives solo. Same point as the bolter seat: all guns besides the laser can fire by themselves.
- **mobility.handling**: chose pivot; alternatives strafe; steer. A proposal field; no page speaks of its turning, so the default for a ground machine was kept.
- **sensors.traits**: chose radar; alternatives none (sonar only in notes). Its data gives sonar; the batch rule lets sonar give radar.
- **countered_by**: chose armour-class:heavy and unit:supcom.uef.percival, while counters keeps armour-class:<=heavy; alternatives counters armour-class:<=medium; leave heavy out of both lists. Matchups rule 6: kept in both because the situations differ (lesser units singly or thinly spread, against heavy bots massed to equal price). 'In crowds' and 'massed' are both several cheaper enemies, so the line between the two is thin.
- **countered_by**: chose six entries; alternatives drop unit:supcom.uef.percival or unit:supcom.aeon.galactic-colossus. Rule 7 guide of two to five; both unit links sit beside a word-list link under rule 3.

- gap **sensors.traits**: used radar, wanted sonar (finds only things in water). Radar suggests a warning over land that the unit does not give. Recorded as a fit_note.

### supcom.aeon.galactic-colossus

18 hesitations, 1 gaps.

- **roles.secondary**: chose empty; alternatives anti-armour; siege. The claws and beam destroy vehicles and buildings, but no bonus, label or strong-against text exists and no weapon meets siege's coding rule.
- **flavour_affinity**: chose soviet; alternatives empty. Computed from primary assault plus the magnetic family; it falls away if the claws' family is read otherwise.
- **armament.mount**: chose limited-arc; alternatives slow-turret. It cannot fire backwards; no arc figure is given.
- **armament.traits**: chose none (sources_disagree); alternatives splash. Data gives a small damage radius; the unit page says one target with no area effect.
- **armament**: chose a secondary weapon entry; alternatives a passive ability linking pull-target and execute-target. The claws are weapons in the data but act by themselves with no attack button; 'Anything fired with an attack button is a weapon' does not settle self-working weapons.
- **armament.family**: chose magnetic (recorded in atypical for infantry); alternatives blades; psionic. Gravity tractor beam that kills outright; no family fits well.
- **armament.damage**: chose kinetic; alternatives armour-piercing. Pull and crush; follows the magnetic family.
- **armament.delivery**: chose beam; alternatives melee. The one-liner calls it a tractor beam, but the harm is done by crushing what it drags in.
- **armament.mount**: chose limited-arc; alternatives auto-target. The claws work by themselves, which fits auto-target and would leave a solo crew; the unit-wide 'cannot fire backwards' was followed.
- **armament.can_target**: chose infantry, ground-vehicle, naval; alternatives without naval; without infantry. Ships by the batch's rule only; no page shows a claw taking a ship, a hovering unit or a commander.
- **armament.patterns**: chose pull-target, execute-target; alternatives pull-target only. execute-target's summary speaks of a kill usually made up close and of a target's low health in some games; here it kills any mobile unit up to tech 3 from long reach.
- **crew.model**: chose driver-gunner; alternatives solo. The claws fire at the same time as the beam from separate mounts, but also run by themselves.
- **countered_by**: chose armour-class:heavy kept (assault bot squads); alternatives leave it out under rule 6 as disputed. The assault bot page and the unit page favour massed bots; the Aeon weaponry page says one claw grab kills such a bot. None states the opposite winner of a massed fight, so it was not marked sources_disagree. The claws' note is in uncertain at countered_by/3.
- **countered_by**: chose six entries: aircraft, super-heavy, structure, heavy, disable-machine, torpedoes; alternatives add range:off-screen (Fatboy kiting, sourced); add speed:>=medium (back attack, reasoned). Rule 7 keeps the list short; both points are already told in weaknesses (very slow, limited arc).
- **countered_by**: chose light assault bot swarm left out (sources_disagree); alternatives class:infantry or armour-class:light entry. The unit page both advises a very large light bot swarm and says never to throw cheap units at it.
- **counters**: chose armour-class:<=heavy and target:structure in both counters and countered_by; alternatives counters armour-class:<=medium. Rule 6: the reasons name different situations (one on one or a mixed force against massed assault bots; ordinary bases against the most heavily defended ones).
- **counters**: chose unit:supcom.cybran.monkeylord standing alone; alternatives armour-class:super-heavy. Rule 3: the wider link would be false for the Megalith and Ythotha. The Monkeylord page also says careful circling can turn the fight.
- **weaknesses**: chose weapon:laser; alternatives armour-class:super-heavy; body:humanoid-mech. Rule 5: the lack of anti-air is hung on the part that causes it; which part that is stays a judgement.

- gap **armament.family**: used magnetic, wanted a gravity or tractor grab that destroys what it pulls in. Magnetic pulls and lifts; these claws kill outright and by themselves. Recorded as a fit_note.

## s4-supcom: supcom.seraphim.ythotha, supcom.cybran.loyalist

### supcom.seraphim.ythotha

16 hesitations, 1 gaps.

- **roles.primary**: chose assault; alternatives anti-armour. Clear rule: the type name (Experimental Assault Bot) names no role and no official text gives a bonus, so step 5 applies. Only wiki prose says it excels against other experimentals.
- **roles.secondary**: chose anti-infantry, anti-air; alternatives anti-air only; anti-armour; empty. roles.secondary gives anti-infantry for any splash weapon, even in a game with no soldiers. It gives anti-air for a gun that hits only fliers, although the wiki calls that flak nearly useless; the drop rule only covers official text.
- **armament.family**: chose plasma; alternatives laser; cannon. Official one-liner calls it a Phason laser, the data calls it a projectile and the page says it is very slow. The plasma or laser tie-break (bolts that travel are plasma) decides.
- **armament**: chose four entries: the head bolt (plasma, driver) apart from the Gatling (plasma, gunner); alternatives three entries, with the two plasma guns merged into one primary. Weapon entry rule 2 merges same-family guns of one seat. The seats here are our proposal, so the count hangs on the crew choice. A solo coder would have to merge them, losing the separate slow bolt.
- **crew.model**: chose driver-gunner; alternatives solo. Arm guns and the head bolt fire together and sit apart (pictures; the page's eye remark for shallow water). No page says they aim on their own, and all turn with the body, which the rule's 'a gun that turns with the main gun' could make one mount. The flak does not count, being picked by target type.
- **crew.notes**: chose a lone driver takes over the gunner's guns; alternatives gunner guns wait for a second player. solo_fallback allows either and asks to say which; proposal field.
- **armament.family**: chose cannon; alternatives plasma. No page says what the Heavy Sinn Unthe Cannon fires, so the rule for a single heavy shot applies.
- **armament.damage**: chose explosive; alternatives armour-piercing. Damage step 5: the data gives a burst radius, so the area-blast exception applies over the cannon default.
- **armament.traits**: chose splash, anti-air; alternatives anti-air only. Splash rule drops areas the sources call tiny or very small; the page says slight. I did not read that as the same.
- **armament.traits**: chose splash, min-range; alternatives splash only. The data gives a small minimum range; min-range sets no size for a dead zone.
- **armament.mount**: chose limited-arc (all four guns); alternatives slow-turret; free-aim for the flak. The Spiderbot page says the Ythotha cannot fire behind itself. It speaks of the unit, not of each gun; proposal field.
- **body.plan**: chose humanoid-mech; alternatives chicken-walker. Rests on the unit page's gallery picture only. I downloaded the pictures into my own .progress folder to look at them and deleted them afterwards.
- **abilities**: chose a triggered innate ability for the Othuy, linking unleash-on-death; alternatives no ability: the Othuy only in on_death.notes, as the batch note words it. The batch note gives only outcomes and notes. The registry holds unleash-on-death, which describes exactly this. The ability rule's 'if a word-list term says the same' could be read to make bail-out enough; I judged it does not say the same.
- **abilities.cooldown**: chose per-life; alternatives left out. Cooldown bands give per-life to actions that use up the unit, but leave the field out for things with no wait. A death trigger fits both readings. Same choice on the Loyalist EMP.
- **on_death.outcomes**: chose bail-out, death-blast; alternatives wreck, death-blast. Followed the batch note: a fighting unit out of the wreck counts as bail-out. The term is written for crew, and the sourced wreck has no room.
- **countered_by**: chose aircraft, Percival, Megalith, torpedoes, heavy base defences, cloak; alternatives fewer entries; class links beside the two unit links. Matchup rule 3 lets a unit link stand alone only when word links would be false for most; rule 7 allows a sixth sourced entry. The order is my judgement.

- gap **on_death.outcomes**: used bail-out, death-blast, wanted an outcome for something let loose on death, and room for three outcomes. Blast, wreck and Othuy are all sourced; the wreck went to the notes.

### supcom.cybran.loyalist

15 hesitations, 1 gaps.

- **roles.primary**: chose siege; alternatives assault; anti-infantry. Step 1: the type name says Siege Assault Bot, the guns reach about 1.8 times the reference so they meet siege's requires and its 'long or further on a unit called siege' clause, and the batch note lists it. It plays as a front-line bot, and the UEF Titan, with shorter reach, would not get siege.
- **roles.secondary**: chose anti-infantry; alternatives empty; assault; disabler. The bolter is a machine gun that does little (roles.secondary small-arms clause); the manual's words about lighter forces name no kind of target. Assault fails step 4 narrowly: the guns reach a little further than the Pillar and Rhino. Disabler: the death pulse meets the requires, but no ranking step covers a triggered ability.
- **armament.family**: chose plasma; alternatives laser. Named a pulse laser, but the data makes it a travelling projectile.
- **armament.family**: chose machine-gun (kinetic); alternatives plasma (energy); small-arms; autocannon. No page says what an electron bolter fires. Coded by how it fires; the Cybran weaponry intro says Cybran direct-fire guns are usually laser based, which points the other way.
- **armament.range**: chose off-screen (both guns); alternatives long. Range rule applied as written: long by reach and past the unit's own sight. The margin over sight is small.
- **armament.mount**: chose free-aim (both guns); alternatives limited-arc; slow-turret. No source says how the guns turn and the body plan has no turret, so the family default fills in, although the picture shows a gun on one side; proposal field.
- **crew.model**: chose solo; alternatives driver-gunner. A gallery caption shows both guns firing together, but no source says the bolter aims on its own. This is stricter than my Ythotha call, where the head gun and arm guns are plainly apart.
- **body.plan**: chose humanoid-mech; alternatives chicken-walker. Rests on gallery pictures; the leg joints are hard to read.
- **body.size**: chose large; alternatives huge; medium. No footprint. Sizes' example 'medium to assault mechs' gives large. The stand-in order (transport room: twice a tank's clamps) would give huge, which the rule reserves for units no example covers.
- **armour.models**: chose interceptor; alternatives flat-pool. The batch note says to code the deflector as interceptor, though it turns missiles back and does not shoot them down.
- **abilities.patterns**: chose unleash-on-death, disable-machine; alternatives disable-machine only. The batch note names disable-machine only. unleash-on-death names a stunning pulse left on death, so each passes the pattern-link test on its own.
- **abilities.patterns**: chose intercept-for-allies with a fit_note; alternatives empty list and a new deflect-back pattern. The pattern covers shots destroyed or turned aside near allies; it does not cover sending them back at the launcher.
- **on_death.outcomes**: chose wreck; alternatives wreck, death-blast. The data's death weapon does next to no damage, so it is not a blast that hurts; the stun is coded as the ability, as the batch note says.
- **counters**: chose tier:<=t2, weapon:guided-missiles, armour-class:super-heavy; alternatives cost:<=medium; weapon:rockets; unit:supcom.aeon.galactic-colossus. The source speaks of the first two tech levels, so a tier link. SupCom's tactical missile launchers are not coded yet, so their weapon family (guided missiles or rockets, as they no longer track in the expansion) is open.
- **countered_by**: chose aircraft, Othuum, crush; alternatives add Titan hit and run; add Harbinger; add Ilshavoh. Titan: coded as a weakness only, the head-on edge looks to be the Loyalist's. Harbinger: close at equal price. Ilshavoh: two pages disagree on who outranges whom (rule 6).

- gap **abilities.patterns**: used intercept-for-allies, wanted a deflect-back pattern or a variant. Returned missiles can hit the attacker, which changes the counterplay: do not fire at it at all.

## s5-supcom: supcom.uef.stinger, supcom.aeon.mercy

### supcom.uef.stinger

9 hesitations, 1 gaps.

- **roles.primary**: chose raider; alternatives assault. Rule clear, result reads oddly. Neither the type name (Gunship) nor the in-game one-liner (https://supcom.fandom.com/wiki/Template:Unitvalues_UEA0203, description field) names a role, and steps 2-4 give none, so step 5 makes a light, very fast flier a raider. https://supcom.fandom.com/wiki/UEF_T2_Gunship (Factional Differences) paints it as support over an advancing army, which sounds like assault.
- **roles.secondary**: chose [scout]; alternatives no secondary. Long sight meets scout at step 4 (https://supcom.fandom.com/wiki/Template:Unitvalues_UEA0203, vision radius 32), though no page read gives the Stinger a scouting job. Transport fails: it has one seat and the role needs two.
- **armament.family**: chose machine-gun; alternatives autocannon. Source unclear. https://supcom.fandom.com/wiki/UEF_weaponry (Hells Fury Riot-Gun section) has a quick stream of projectiles with no blast and never says bullets or shells. I did not read 'riot gun' as a shotgun.
- **armament.mount**: chose free-aim; alternatives body-aim. https://supcom.fandom.com/wiki/T2_gunship (intro) says the weapons sit under the belly; no page read says how far they turn. Read as an aircraft turret (mount step 5); the machine gun family default is free aim as well.
- **armour.models**: chose [crew-casualties]; alternatives [flat-pool]. Rule partly open: crew casualties speaks of a player inside, such as in an open seat, while this rider hangs outside, and the registry's Transports note only says riders die with the carrier. https://supcom.fandom.com/wiki/Ghetto_Gunship (opening section): from tier 2, flak kills bots on the clamp while the carrier lives on. The merge pass should settle this once for every SupCom carrier.
- **crew.passengers.kind**: chose passenger-firing; alternatives passenger-module; passenger-cargo. The registry note (Transports) is clear, but the term is defined as riding inside, and here the rider dangles below. Only light assault bots fire while carried (https://supcom.fandom.com/wiki/Transport, clamp section). fit_note added.
- **crew.notes**: chose one land unit; manual and wiki limits both given; alternatives one light vehicle or bot only; one tier 1 or tier 2 unit only. Sources disagree. Manual PDF page 13 (T2 Gunship entry) limits the lift to a light vehicle or bot; https://supcom.fandom.com/wiki/UEF_T2_Gunship and https://supcom.fandom.com/wiki/T2_gunship (UEF paragraph) allow tier 1 or 2; the clamp rule on https://supcom.fandom.com/wiki/Transport gives a tier 2 unit two clamps, against that page's own table. The number of seats is 1 either way.
- **abilities.patterns**: chose [passenger-sets-weapon]; alternatives ride-on-ally; carry-passengers. ride-on-ally describes hanging on the outside of a teammate's unit and still firing, which looks like a Mech Marine on the clamp. The paired-entries convention and the registry note both give passenger-firing seats passenger-sets-weapon alone, so I followed them.
- **strengths.ref**: chose armour-class:light; alternatives leave the entry out. The sourced strength is the most health of the tier 2 gunships (https://supcom.fandom.com/wiki/T2_gunship, factional paragraph). No link names health, so the armour class stands in, which reads oddly for a strength.

- gap **crew.passengers.kind**: used passenger-firing, wanted a rider slung outside who keeps firing. The term describes a rider inside who fires out; the Stinger's rider hangs exposed below it.

### supcom.aeon.mercy

13 hesitations, 1 gaps.

- **roles.primary**: chose raider; alternatives siege; anti-armour. Step 5 gives raider (light, fast, attacks no aircraft). Siege was rejected: nothing is lobbed or dropped from height and no page says it is built mainly against structures (https://supcom.fandom.com/wiki/Aeon_T2_Guided_Missile names moving armies, clustered buildings and commanders). A one-way strike is not really hit and run. fit_note added.
- **roles.secondary**: chose [anti-infantry]; alternatives no secondary; siege. A splash weapon gives anti-infantry at step 3, although no source names soldiers. The exception does not apply: no official text names other targets and SupCom has no resistances.
- **class**: chose aircraft; alternatives drone. https://supcom.fandom.com/wiki/Aeon_T2_Guided_Missile (lead) calls it a guided missile that resembles a bomber. A drone must be tiny or small and could not fly as a jet, which would also move it to low air.
- **mobility.base**: chose jet; alternatives rotor. Source silent on height. Tier 2 gunship guns reach only gunships and transports (https://supcom.fandom.com/wiki/T2_gunship, end of Tactics), and the registry note puts every other aircraft in high air. Low air would be the choice if the Mercy is meant to be hit by ordinary guns.
- **mobility.handling**: chose forward-only; alternatives strafe. Jet default. It can land to save fuel, but no page read says it can stop or hover in flight.
- **body.size**: chose medium; alternatives large; small. No footprint found. The size examples put jets at large; a unit that is hardly more than a missile is far smaller than those, and small is not allowed for an aircraft.
- **armament.family**: chose explosives; alternatives bombs; guided-missiles. The unit page speaks of a bunch of bombs, but nothing is dropped, so bombs (delivery drop) does not fit; the unit is itself the missile, so it fires none. Explosives is the family that allows ram.
- **armament.delivery**: chose ram; alternatives projectile; guided; lock-on. Sources disagree. https://supcom.fandom.com/wiki/Aeon_T2_Guided_Missile (main text): it launches a bomb cluster and the launch destroys it. https://supcom.fandom.com/wiki/Kamikaze (Mercy entry): it goes off on hitting its target.
- **armament.range**: chose off-screen; alternatives melee; long. Rule clear by the figures (reach 25, sight 15, https://supcom.fandom.com/wiki/Template:Unitvalues_DAA0206), but in play the unit flies into its target, so an off-screen ram reads strangely.
- **armament.mount**: chose body-aim; alternatives radial; auto-target. The player turns the whole flier at the target (mount step 6). Radial would describe the blast, and the self-destruct units I compared with use it, but they are not fixed-wing bodies, which do not allow radial.
- **abilities**: chose passive 'Fuel' linking live-on-a-clock, plus resource fuel; alternatives resource fuel only, no ability; ability with no pattern. Running dry destroys it, which is more than a fuel stock. live-on-a-clock is only planned. Sources also differ on refill: https://supcom.fandom.com/wiki/Fuel says landed aircraft refill slowly, the unit page says the Mercy cannot refuel.
- **on_death.outcomes**: chose [wreck]; alternatives [] with a note. Rests on the game-wide wreck rule (https://supcom.fandom.com/wiki/Reclaim); no page read says a Mercy leaves wreckage, and one that completes its attack may leave none.
- **confidence**: chose medium; alternatives high. The delivery contradiction decides a coded term, so the High or Medium tie-break drops it; every page about the unit is also from one wiki.

- gap **roles.primary**: used raider, wanted one-way strike. No role covers a unit that attacks once and is spent.

## d1-dow1: dow1.space-marines.librarian, dow1.sisters-of-battle.living-saint

### dow1.space-marines.librarian

12 hesitations, 4 gaps.

- **roles.primary**: chose buffer; alternatives assault; disabler. Roles step 2 applies if the sources give the job through buttons (wiki.gg Tactics: abilities are his strength, he is no front-line fighter), and the batch note says a leader gets buffer there. But only what every copy has counts: Word of the Emperor and Weaken Resolve are research, Smite fits no role on the step 2 list, so buffer rests on the morale boost to a joined squad, and morale is not one of the stats the buffer description lists. Without step 2, step 5 gives assault.
- **roles.secondary**: chose anti-infantry, scout; alternatives disabler; anti-armour. Anti-infantry from the bolt pistol (small arms that do little to vehicles, step 3); scout from the detector and long sight (step 4). Disabler from Weaken Resolve would sit at step 5 and the description (stopping enemies acting) does not fit a morale button. Smite hits vehicles but gets no anti role: same damage, no label.
- **abilities.patterns**: chose fire-power-shot; alternatives throw-explosive; bombard-area; empty list and a new pattern. No pattern is written for an aimed instant area blast. fire-power-shot covers one heavy shot on its own key with a cooldown; throw-explosive is delivery by hand with a fuse, bombard-area needs a warned delay.
- **abilities.patterns**: chose sap-enemy-fire, upgrade-in-field; alternatives suppress-with-fire; empty list and a morale pattern. games-r5 says a button that mainly breaks morale links sap-enemy-fire. Weaken Resolve only stops morale coming back, so enemies shoot worse only once broken. research/registry-notes/patterns.md still sends Dawn of War morale to suppress-with-fire.
- **abilities.patterns**: chose become-invulnerable, rally-allies, upgrade-in-field; alternatives without rally-allies. become-invulnerable has a cannot-die variant that matches exactly. The second pattern rests on the doubled morale recovery, which only the wiki.gg table states; games-r5 says lifting the morale of others links rally-allies, but it is the minor half of the power.
- **abilities**: chose passive entry, rally-allies; alternatives leave it out (a change of numbers only). abilities[] says to leave out passives that only change numbers; games-r5 says what a commander does for his squad is his own ability. I followed the batch note.
- **armament**: chose own acquired entry, Force Weapon; alternatives leave it out as a numbers-only upgrade. Family, damage, delivery, targets and traits equal the Power Sword's, but it is a named weapon swapped in by research and its damage profile changes a lot against heavy vehicles and high daemons. The rules do not say whether such a swap is numbers only.
- **armament.can_target**: chose infantry, ground-vehicle, structure; alternatives add low-air and high-air. Both melee weapons have an air column above zero (tiny on the sword). games-r5 says a column above zero lists the kind, and in the next bullet that melee does not reach fliers. I followed the second.
- **armament.delivery**: chose hitscan (and projectile for the Plasma Pistol); alternatives projectile for the bolt pistol; hitscan for the plasma pistol. The rule is clear; no source says how the shots travel, so each family default.
- **countered_by**: chose weapon:sniper (reasoned); alternatives leave it out. The Vindicare page speaks of weaker enemy commanders, not of the Librarian; his health is below that of the Force Commander and above that of the Chaplain.
- **counters**: chose cost:>=high; alternatives availability:limited; leave it out. Wiki Tactics rates him very effective against relic units; no word names relic units. It may rest on the researched Force Weapon.
- **lineage**: chose omitted; alternatives librarian. I believe Dawn of War II has a Librarian in its campaign, but I did not check it, and I read no source linking the two.

- gap **armament**: used weapon summaries, wanted a morale-damage weapon trait. Every weapon here wears down morale without pinning.
- gap **abilities.patterns**: used sap-enemy-fire, wanted a pattern for stopping enemy morale recovering. The button does not itself make enemies shoot worse.
- gap **roles.primary**: used buffer, wanted morale named among what a buffer raises. The only innate buff is to morale.
- gap **counters**: used cost:>=high, wanted a link for relic units (the side's super units). Price is a stand-in.

### dow1.sisters-of-battle.living-saint

11 hesitations, 2 gaps.

- **availability**: chose limited; alternatives unique. games-r5 says relic units capped at one are limited; the unit is also a single saintly character, which the unique description (named hero) could cover.
- **roles.primary**: chose assault; alternatives raider. Step 5: speed is exactly on the medium side of the edge and she has no cloak or teleport, so raider is out by rule, although the wiki's tactics call her more a harasser than a direct assault unit.
- **roles.secondary**: chose empty; alternatives anti-infantry; logistics. The flame is praised against big groups of infantry, but step 2 counts a button only if it does extra damage to, or harms only, one kind of target, and the splash clause is for weapons. The faith passive is not a button and not earned by her own action, so no step supports logistics.
- **armament.can_target**: chose infantry, ground-vehicle, structure; alternatives add low-air and high-air. The Ardent Blade table gives 144 per second against air, the same as against vehicles. Same conflict in games-r5 as for the Librarian; this value looks more deliberate, and a winged unit may be an exception. It also decides whether class:aircraft counters her.
- **armour.class**: chose light; alternatives heavy. Daemon High is about as hard to hurt as a battle tank, but she is soldier-sized, so the soldier rule gives light (games-r5 says Daemon grades of soldier size follow it).
- **body.size**: chose small; alternatives medium. Sizes counts wings in the hull width; she is one soldier with large wings and no source gives a footprint.
- **body.plan**: chose power-suit; alternatives humanoid. The manual says Sisters warriors wear power armour, in the Battle Sister text, not in her own entry.
- **mobility.base**: chose foot with leap; alternatives jetpack. Both wikis and the manual speak of wings, flying and soaring; what the game gives is a jump with charges and she is hit as a ground unit. jetpack would make her low air and, through that, allow raider.
- **abilities.patterns**: chose fire-power-shot; alternatives ground-slam; leave-hazard-zone; empty list. A one-shot fan of flame on a long wait fits the piercing-line variant best; it leaves no zone.
- **abilities.cooldown**: chose long; alternatives per-life. Clear by rule (it recharges over time and can recur), listed because the batch reading gives per-life to a once-only second life.
- **abilities.cooldown**: chose long; alternatives medium. The wait per jump charge sits exactly on the edge of the long band; an edge value takes the higher band.

- gap **armament**: used the sword's summary, wanted a morale-damage weapon trait. The sword and the flame both break morale.
- gap **abilities**: used earn-while-active, wanted faith or another side stock named in the pattern. The pattern speaks of money or energy; faith pays for Sisters powers.

## d2-dow1: dow1.chaos.bloodthirster, dow1.orks.squiggoth

### dow1.chaos.bloodthirster

21 hesitations, 3 gaps.

- **roles.primary**: chose assault; alternatives anti-armour. Manual axe weapon entry (printed page 29): a Special line claims extra harm to vehicles. That is official strong-against text, so roles step 4 points at anti-armour, but blades cannot carry any damage type that anti-armour requires. Applied the Roles list rule (never claim a role whose requires fail; add fit_note). Step 4 itself only speaks of skipping when it gives more than one target. It is a Special line, not the Role line the batch note mentions, and the wiki damage shares show no bonus.
- **roles.secondary**: chose empty; alternatives anti-infantry; siege. The manual names units in general next to vehicles, which I read as naming no infantry target; the axe's ordinary hit has no area, so no splash. Siege fails its requires and its description starts with long reach.
- **armament.damage**: chose melee; alternatives armour-piercing. Step 5 exception for a bonus against armour applies only if the family allows the type; blades do not.
- **armament.traits**: chose none; alternatives heal-on-hit; knockback; splash. Health climbs from being in a melee fight, not from damage dealt, so it is recorded as the live-on-a-clock passive only. Knock and area figures are on the chance Special Attack, which the batch note says not to read traits from.
- **class**: chose walker; alternatives infantry. War beast of large size; clear enough.
- **nature**: chose organic; alternatives crewed-machine; uncrewed-machine. A daemon from the Warp is not really flesh; organic is the only one that is not a machine.
- **availability**: chose limited; alternatives unique. The manual heads the entry UNIQUE, but the batch note says that on a relic unit capped at one the word means one at a time, and to code limited. Rule clear.
- **body.size**: chose large; alternatives huge. Size rules give no example for a giant daemon and no page gives a footprint. Huge would make armour super-heavy through check A. Wings count in the footprint, which pushes toward huge.
- **body.plan**: chose beast; alternatives humanoid-mech; humanoid. Humanoid is infantry only; a daemon is a creature.
- **mobility.base**: chose legs-biped; alternatives legs-multi. No page read states the number of legs in words; the manual portrait shows only head and wings.
- **mobility.handling**: chose pivot; alternatives strafe. Default for two legs; no tie-break reason applies to a large unit, though a daemon plainly could turn and step freely.
- **armour.class**: chose heavy; alternatives super-heavy. Daemon High is unmapped; step 5 compared health with the Predator. Depends on body/size.
- **armour.models**: chose flat-pool; alternatives self-repair. The batch note says its health runs down instead; healing only in melee is the ability.
- **cost_band**: chose high (raw 800); alternatives very-high. Counted the summon price only. The consumed Sorcerer or champion is a further price in kind that the price rule does not cover. The first game's page says each summoning costs more; the Soulstorm box gives one flat price.
- **abilities**: chose triggered ability on the Bloodthirster, empty patterns; alternatives no ability entry (the button belongs to the Sorcerer and champions); drop-in-from-above; produce-unit-in-field. The abilities rule counts the unit's own buttons; this arrival is named Possession in the manual's ability list and adds a mechanic. drop-in-from-above is about coming from above with a marker; produce-unit-in-field keeps the summoner alive.
- **abilities**: chose passive Bloodlust linking live-on-a-clock; alternatives name it otherwise. The manual lists the name Bloodlust without saying what it does. Pages disagree on what halts the drain: any combat (manual), a melee fight with a foe that can fight back (Soulstorm page), or only a short pause on infantry kills (first game's page).
- **countered_by**: chose unit links alone for Grey Knights and the Vindicare Assassin; alternatives add weapon:blades and weapon:sniper. Matchups rule 3: a unit link may stand alone only when every word-list link is false for most of what it covers. Ordinary melee feeds the daemon; Ranger and Scout sniper boxes show no share against daemon armour. I did not check every sniper in the game.
- **countered_by**: chose weapon-trait:stun and class:aircraft kept; alternatives leave out. Stun rests on one campaign-base note about Terminators (no weapon is named as a stunner there); aircraft is reasoned from the melee-only weapon.
- **strengths**: chose immune:sap-enemy-fire; alternatives leave out. Box and batch note say immune, but the Necron Lord page says Nightmare Shroud routs even this daemon.
- **on_death.outcomes**: chose respawn (proposal); alternatives death-blast. No page shows anything on its death; the blast happens on arrival.
- **confidence**: chose high; alternatives medium. Official manual read directly plus the wiki. All figures, though, rest on one Definitive Edition era box.

- gap **roles**: used assault, wanted anti-armour. Official extra harm to vehicles, but a melee weapon fails the role's damage requirement.
- gap **roles**: used assault, wanted a melee building-breaker role. Best building destroyer in the game; siege needs long reach.
- gap **abilities.patterns**: used empty, wanted arrive-by-sacrifice. Enters play by consuming a friendly leader, with a knockback blast.

### dow1.orks.squiggoth

19 hesitations, 1 gaps.

- **roles.primary**: chose transport; alternatives anti-armour; assault. Role line names transport and siege; siege fails its requires, so step 1 leaves transport. The rule is clear, though the unit reads more as a fighting monster than a carrier.
- **roles.secondary**: chose anti-armour, anti-infantry; alternatives disabler; assault. Both from weapon Role lines in the manual (step 3). The gore's stun also meets disabler's requires at step 3 and assault qualifies at step 4; the two-slot cap and list order drop them.
- **armament.slot**: chose Zzzap Gun primary; alternatives Twin Big Shoota primary. Primary is the weapon the source lists first: the wiki box lists the Zzzap Gun first, the manual lists the Big Shootas first. No rule says which source wins.
- **armament.family**: chose tesla; alternatives plasma; cannon. Manual calls it an energy cannon whose burst is like lightning; went with electric arcs.
- **armament.delivery**: chose hitscan; alternatives projectile. Manual says it auto-hits; the box gives an accuracy below full.
- **armament.can_target**: chose includes low-air and high-air; alternatives low-air only; ground only. Box air column is above zero; the batch note says that gives both air layers, although tesla is not an anti-air family.
- **armament.mount**: chose free-aim (all three weapons); alternatives slow-turret; limited-arc. Took aim tie-break step 4 (a creature carries it). If the guns are on the sides of the tower, step 3 would give limited-arc; no page read says where they sit. The task calls them side guns.
- **armament.can_target**: chose includes structure; alternatives leave structure out. Per the 2.10.0 note these guns only did minimum damage to all building grades before it; the wiki of June 2026 still showed a small share against light buildings.
- **armament.traits**: chose stun; alternatives none; knockback. Manual's gore entry says it stuns; the Soulstorm box shows no knock or stun figure for the ordinary hit (only for the chance Special Attack).
- **crew.model**: chose driver-gunner; alternatives solo. Crew rule needs two weapons firing together from separate mounts and says to count one at a time when sources are silent. I relied on the RTS one-attack-order reading; no page states it. This is the choice I am least sure of.
- **crew.passengers.kind**: chose passenger-cargo; alternatives passenger-firing. Batch note says carry-passengers; riders sit in an open tower in the picture, but no page says they shoot.
- **mobility.base**: chose legs-multi; alternatives legs-biped. Four legs seen only in the small picture in the manual.
- **mobility.traits**: chose boost; alternatives boost and crush. Manual lists Trample and says it tramples whatever is ahead; the batch note says no crush from vehicles shoving and calls the charge its own ability. Read that as no crush, but the note does not clearly speak to Trample.
- **abilities.patterns**: chose dash; alternatives ground-slam; leap. Matches the ramming-charge variant of dash.
- **body.size**: chose huge; alternatives large. No footprint figure; the first game's page says it takes the most room.
- **armour.class**: chose super-heavy; alternatives heavy. Check A on a huge tier 3 unit; follows body/size.
- **on_death.outcomes**: chose respawn (proposal); alternatives bail-out. A wiki tip about the Chaos Rhino implies riders survive a wrecked transport, but nothing says so for the Squiggoth.
- **weaknesses**: chose weapon:machine-gun; alternatives weapon:blades. The wiki says both guns and goring are inaccurate; one link had to carry it.
- **countered_by**: chose class:infantry; alternatives role:anti-infantry; range:medium. The first game's page names massed ranged soldiers behind vehicles that block it.

- gap **roles**: used transport, wanted siege. Official role line says siege; no weapon reaches long.

## d3-dow1: dow1.chaos.hell-talon, dow1.imperial-guard.basilisk

### dow1.chaos.hell-talon

12 hesitations, 1 gaps.

- **roles.primary**: chose siege; alternatives anti-air; raider. The Soulstorm manual paragraph (New units, Chaos) calls it a bomber, an alias of siege, and its drop bomb meets the requires. The main weapon by list order is the autocannon, so the bombs-from-the-air clause of step 3 does not apply to it; step 1 alone gives siege.
- **roles.secondary**: chose anti-infantry, anti-air; alternatives anti-infantry, anti-armour; raider. Anti-infantry ranks at step 2 (the plague button harms only infantry kinds), anti-air at step 3 (lascannons hit only fliers). The line 'Effective against vehicles and buildings' on the wiki race page and the database unit page reads like the tooltip but no page says so, and the registry note allows such bullets only where the manual names no target; the manual names aircraft. If the database text counts as official, anti-armour would rank before anti-air and push it out. Raider would pass step 4 but ranks lower.
- **armament.damage**: chose explosive; alternatives armour-piercing; kinetic. Family default. The THQ release (GameFragger, weapons paragraph) says it can also pierce light vehicles, and the wiki box shows far more damage to vehicles than to soldiers, but no source calls it anti-tank and figures give no bonus.
- **armament.mount**: chose free-aim; alternatives body-aim. No source says how either gun is mounted and the body has no turret, so the family default applies (both guns). Real forward-firing aircraft guns would be body-aim, and step 6 of the mount tie-break lists 'no turret' among fixed cases.
- **armament.damage**: chose explosive; alternatives fire. Named incendiary, but the family default is used since no source gives a damage category. The database weapon record adds a tiny brief health drain, not coded as damage-over-time.
- **armament.range**: chose medium; alternatives short. Banded from the box's reach figure; the bombs family default would be short, and a drop is described nowhere.
- **abilities.source**: chose innate; alternatives upgrade. Database ability record 106866 lists only the Unholy Monastery add-on and the unit, no research; the wiki Tactics section says tier 3. The THQ release before launch speaks of an extra investment.
- **abilities.patterns**: chose spread-infection; alternatives no pattern, new id contagious-area-plague. The counterplay (keep sick units away from others) matches, but it is an area drop with no burst, friends can catch it and there is a short immunity. The summary of the pattern says one enemy.
- **body.plan**: chose rotorcraft; alternatives fixed-wing. Follows from the registry rule that codes this game's fliers as hovering flight; fixed-wing needs jet mobility. No page describes the airframe or says whether it can stop.
- **countered_by**: chose aircraft left out; alternatives class:aircraft in countered_by; class:aircraft in counters. The manual paragraph says it is a match for most loyalist fliers and the THQ release agrees; the wiki Tactics section says it barely damages other air units. Recorded as sources_disagree.
- **counters**: chose class:vehicle, class:walker, target:structure; alternatives drop class:walker; add class:infantry. The wiki speaks only of walkers armed for close combat; class:walker is broader than that, with the limit said in the reason. Infantry is left out because the wiki names large groups of soldiers as a danger.
- **combos**: chose role:assault; alternatives empty list. The wiki Tactics section says to send the main force in after the plague; mapping that to front-line units is my reading.

- gap **abilities.patterns**: used spread-infection, wanted contagious area plague that also catches friends. Ability box on https://dow.fandom.com/wiki/Soulstorm/Hell_Talon, Biotoxin Bomb: spreads to any uninfected unit nearby, then a spell of immunity.

### dow1.imperial-guard.basilisk

9 hesitations, 1 gaps.

- **roles.secondary**: chose anti-infantry, scout; alternatives anti-infantry only. Scout passes step 4 (medium armour, long sight in-game) and the wiki Tactics section has it spot for Heavy Weapons Teams, yet it is a slow artillery piece.
- **body.plan**: chose casemate; alternatives open-mount; launcher-rack. No source describes a turret or traverse. Open-mount is only for medium size and launcher-rack is for racks, masts and mortars; a self-propelled gun is large by the size examples.
- **armament.mount**: chose free-aim; alternatives body-aim; limited-arc. No page places the heavy bolter, so the family default was taken, which breaks the casemate mount list (recorded in atypical). A player version with a hull gun would likely use body-aim.
- **armament.mount**: chose body-aim; alternatives limited-arc. Casemate allows only these two; no source says the gun turns at all.
- **crew.model**: chose solo; alternatives driver-gunner. The cannon and bolter are separate weapons whose reaches overlap a little, but no source says they fire at the same time.
- **abilities.patterns**: chose bombard-area, pay-for-each-shot; alternatives fire-power-shot, pay-for-each-shot. Picked spot, wind-up (wiki race page) and a big area fit bombard-area. Its summary expects a visible warning, and the unit page says squads can be wiped before the enemy notices.
- **abilities.source**: chose innate; alternatives upgrade. Box and database record 106545 require only the Regimental Command add-on, and each shot is paid; the wiki Tactics section says 'upgraded with Earthshaker Rounds', which I read as the tier gate.
- **countered_by**: chose class:vehicle, speed:>=fast; alternatives class:vehicle only. Vehicles are sourced (struggles against them for poor aim at movers). The fast-enemy entry is reasoned and has an uncertain entry.
- **cost_band.band**: chose low; alternatives medium. Price is just under the medium threshold.

- gap **armament.traits**: used none, wanted morale damage. Cannon and paid shell break morale heavily without pinning or slowing (weapon boxes on https://dow.fandom.com/wiki/Soulstorm/Basilisk).

## d4-dow1: dow1.eldar.harlequin, dow1.tau.kroot-carnivores

### dow1.eldar.harlequin

18 hesitations, 3 gaps.

- **roles.primary**: chose anti-infantry; alternatives assault; disabler. No official text could be read. The Dark Crusade Eldar page has a tooltip-like bullet calling it good at interrupting enemy infantry; the registry note says such bullets count at step 4, but disrupting is not clearly the same as strong against, and it comes from the dance button, not the main gun. Without the bullet, step 5 gives assault (speed exactly 1.5 is medium, so not raider). Disabler fails its requires.
- **roles.secondary**: chose scout; alternatives empty; disabler; assault. Scout rests only on the detector (roles.secondary step 4, light armour). Assault is barred by light armour; disabler has no stun or control part.
- **armament**: chose Shrieker Cannon primary, Riveblade secondary; alternatives Riveblade primary. The rule is clear (one attack order, one member, so the first listed; the infobox lists Ranged first), but the unit is a melee specialist and the choice feeds the role steps.
- **armament.family**: chose small-arms; alternatives cannon. No source describes the shot. The name says cannon; damage is light and poor against vehicles, one shot a second.
- **armament.delivery**: chose hitscan; alternatives projectile. Family default; no source says how it travels.
- **armament.can_target**: chose includes low-air and high-air; alternatives low-air only; no air. The weapon box has a small air share; the registry note turns any share above zero into both air layers, for a game with one layer.
- **mobility.speed**: chose medium; alternatives fast. Ratio is exactly 1.5, an edge; the rule is clear (nearer medium).
- **mobility.traits**: chose none; alternatives leap. The dance leaps between victims, but nothing says it can cross walls or cliffs, which is what the trait means.
- **armour.class**: chose light; alternatives medium. Commander armour is not in the armour map; the registry reading (soldier size, so light by the soldier rule) is followed.
- **armour.models**: chose self-repair; alternatives self-repair and evasive. It is harder to hit only while the dance button runs, so no always-on evasive model.
- **abilities.patterns**: chose chain-leap; alternatives chain-leap plus a damage-reduction pattern such as brace. The harder-to-hit effect is part of the dance and passes no second pattern on its own.
- **abilities.patterns**: chose execute-target; alternatives fire-power-shot. 4000 damage on one soldier against a splash of a few hundred reads as an outright kill of one kind of target; the splash has no separate pattern.
- **confidence**: chose medium; alternatives high. By the letter two wikis count as independent unless one names the other; here wiki.gg is a copy of the Fandom page (the registry note calls it a copy), so it is not counted as a second site.
- **strengths**: chose immune:sap-enemy-fire; alternatives omit. Morale immunity is read from a missing morale field, as the registry note says; no page states it.
- **countered_by**: chose role:disabler plus unit:dow1.chaos.chaos-sorcerer; alternatives pattern:snare-in-area; unit link alone. The page only names the Sorcerer chains; the word-list link for what makes them work is a judgement.
- **counters**: chose availability:unique for commanders; alternatives unit links to commanders; omit. No link names commanders; unique is the hero flag, though some commander-armour units are not unique and the blade bonus goes by armour type, not by who is a hero.
- **combos**: chose six entries, with a link to itself; alternatives drop the self pair. The page says it hunts commanders in packs and that several dancing together break up large groups; six is above the usual guide of two to five.
- **tier**: chose t2, gate Tier 2; alternatives other Eldar tier step. The version 1.2 box says tier 2 and needs the Soul Shrine. The registry tier table names Mobilize for War as the Eldar second step, which the box does not list.

- gap **roles**: used scout, wanted disabler. Knocking whole squads about with a button cannot claim disabler: no stun trait and no control pattern. Also in fit_notes.
- gap **strengths**: used immune:sap-enemy-fire, wanted a term for having no morale. Immunity to morale has no link of its own. Also in fit_notes.
- gap **counters**: used availability:unique, wanted a link for commanders or heroes by armour type. The blade does full damage only to commander armour.

### dow1.tau.kroot-carnivores

12 hesitations, 2 gaps.

- **roles.primary**: chose anti-infantry; alternatives assault; raider. Rests on the wiki bullet that calls it good against both grades of soldier (step 4). No official text readable.
- **roles.secondary**: chose empty; alternatives assault; disabler; raider. Assault as secondary needs medium armour or more; raider needs fast speed, cloak or teleport; the leap knockdown has no stun or control part.
- **armament**: chose one melee entry named Close-combat attack; alternatives empty armament with a fit_note; a ranged kroot rifle as well. No page names or describes a weapon. All call it a melee squad, so one entry with a descriptive name is made; the name is ours, not the game's.
- **armament.can_target**: chose infantry, ground-vehicle, structure; alternatives infantry only. No weapon box; family default under can_target step 4.
- **armour.class**: chose light; alternatives unarmoured. The unit box says heavy-medium infantry; the Armor types page lists it under high infantry. Box followed, sources_disagree recorded.
- **body.plan**: chose humanoid; alternatives beast. Two-legged alien soldiers; beast is for war animals and creatures.
- **abilities.kind**: chose active; alternatives passive; channel; toggle. No source says how feeding is started or whether it can be broken off.
- **abilities.patterns**: chose leap and upgrade-in-field; alternatives leap only. No page says where the leap is researched; squad research is assumed to reach fielded squads.
- **mobility.traits**: chose leap; alternatives none. The trait comes only with research, while bands describe the stock unit; followed how upgrade-gated blink and burrow are coded in sc2.
- **availability**: chose open; alternatives limited. The box has a squad_cap value of 2, read as the shared squad cap it costs, not a limit of its own.
- **flavour_affinity**: chose allied; alternatives allied and empire. Rule is clear (empire scores only 1).
- **countered_by**: chose weapon:blades, its two units, class:aircraft, role:anti-infantry; alternatives drop the reasoned entries. Only the Slugga Boy matchup is named. The Howling Banshee line comes from a damage comparison and the anti-infantry line is reasoned; both are marked.

- gap **roles**: used anti-infantry, wanted disabler. The researched leap knocks enemies down but links only a movement pattern. Also in fit_notes.
- gap **armament.name**: used Close-combat attack, wanted undefined. No source gives the weapon a name.

## d5-dow1: dow1.necrons.tomb-spyder, dow1.dark-eldar.talos

### dow1.necrons.tomb-spyder

14 hesitations, 4 gaps.

- **class**: chose hover; alternatives walker. The class notes say a bigger machine is classed by how it moves. It floats and the wiki files it with hover units, while the Tactics section of the unit page calls it in effect the walker of the Necrons. An earlier entry, the StarCraft II Archon, was coded walker with hover movement, but that is a creature-like body. Settled on movement.
- **roles.primary**: chose assault; alternatives engineer; logistics. Step 1 could not be run: the Dark Crusade manual (4580) is not in the manuals folder. The unit page opens with a story paragraph about rebuilding fallen warriors, possibly the manual's own words, and it names no role label. Step 2 would give engineer if sources gave its job only through its buttons, but they also praise its close combat, so it ended at step 5: medium armour and medium speed give assault.
- **roles.secondary**: chose anti-air, engineer; alternatives logistics in place of one of them; engineer only. Anti-air rests on a button that spawns a separate swarm which attacks only fliers. The anti-air role requires hitting high air, which the unit as bought does only through that swarm (the bought gun is the other way). The written tie-break counts a unit that trains soldiers itself as a barracks, hence engineer; gathering bodies could instead read as logistics.
- **nature**: chose uncrewed-machine; alternatives crewed-machine. The coding rule wants the source to call it a robot, drone or remote-controlled machine. The page only counts it among machines that serve the Necrons by themselves. Read strictly, a silent source makes a hover unit crewed, and then the proposed death outcome would turn into bail-out, which makes no sense here.
- **body.plan**: chose spider-frame; alternatives beast; casemate. No body plan is meant for a floating machine with claws. Spider frame rests on the name and unit icon; no page describes legs. Spider frame and creature both need atypical entries; a fixed-gun hull would be untrue because it has no gun as bought.
- **body.size**: chose large; alternatives medium; huge. No footprint is given. The size examples give light walkers as medium and heavier mechs as large; neither names a Warhammer walker. Its mass figure matches the heaviest tanks.
- **mobility.speed**: chose medium; alternatives slow. The band comes from the box figure (18 against the reference 16). The page's own words call it slow for a vehicle.
- **armament.mount**: chose free-aim; alternatives body-aim. The mount tie-break gives body-aim to a fixed weapon that fires where the unit faces and free-aim to a weapon a creature carries. No source says how the claws are mounted, so the family default was used.
- **armament.traits**: chose none; alternatives splash; knockback; stun. The weapon box has a chance-based special blow that sweeps a wide arc and knocks soldiers down. The splash and stun coding rules read as written for the normal hit; only the suppress rule says plainly that a now-and-then effect does not count.
- **armament.family**: chose plasma; alternatives laser; cannon. No page read describes the Particle Projector's shot; plasma with energy damage is judged from the name, and projectile delivery follows the family.
- **abilities.kind**: chose channel; alternatives active. The written tie-break asks a source to say the action is held or breaks off when the unit moves; none does, and once ordered it runs by itself, which points to active. Channel kept because the term's description (ends on interruption or when the supply runs out) fits, and ongoing work such as repair is coded channel in other games. The same doubt applies to the Talos's gathering.
- **abilities.patterns**: chose raise-from-remains; alternatives gather-resources. The bodies feed only the unit's own spawn buttons and earn the team nothing, so gathering for income was not linked.
- **abilities.patterns**: chose raise-from-remains; alternatives produce-unit-in-field. The registry wording for raising also covers paying with own health, but this button uses no gathered bodies; it is plain unit production in the field paid with health, power and vehicle cap.
- **counters and countered_by (class:aircraft)**: chose listed in both; alternatives only in counters; only in countered_by. Matchup rule 6 allows both when the situations differ: claws only, against fliers it cannot reach, and with a scarab swarm out, which beats unsupported fliers.

- gap **body.plan**: used spider-frame, wanted a floating construct with claws. Every body plan allowed on a hovercraft is a craft or hull.
- gap **armament.traits**: used none, wanted a morale-damage trait. Heavy morale damage with no pinning; kept in the summary with a fit_note.
- gap **on_death.outcomes**: used respawn, wanted rebuilt at its own wreck when bought again. No term covers it, so the fact is in on_death.notes (as the batch note asks). The chance-based death explosion only throws and shakes morale, so death-blast does not apply.
- gap **resources**: used none, wanted a stored-bodies gauge. The body store shapes how the unit plays, but no resource term fits.

### dow1.dark-eldar.talos

11 hesitations, 3 gaps.

- **roles.primary**: chose logistics; alternatives assault. Step 1 reads the manual's paragraph as the official description. Its one word that touches a role is the harvesting of souls, a form of the logistics alias, and the unit does gather a resource by its own action. It is plainly a melee fighter; if a verb in a sentence should not count as naming a role, step 1 names nothing and the steps end at assault. With assault primary the flavour scoring would also change.
- **roles.secondary**: chose assault; alternatives assault, anti-infantry. Anti-infantry was not taken: the light gun does nearly as much to vehicles as to soldiers, and the burst hurts every ground kind alike.
- **armament.slot**: chose primary = Talos Stinger (the gun), claws secondary; alternatives claws as primary. For an RTS the main weapon is the one most members carry, otherwise the one the source lists first. One model carries both, and the wiki box lists the gun first, although the claws do most of the harm and the manual speaks only of the melee attack.
- **armament.family**: chose machine-gun; alternatives small-arms. No page describes the shot; machine gun rests on a very fast unbroken rate of fire in the weapon box.
- **tier.band**: chose t2; alternatives t3. No page read lists what the Wych-Cult Arena itself requires. The Raider page treats the Arena and the Talos as second-tier purchases.
- **nature**: chose crewed-machine; alternatives uncrewed-machine; organic. No source mentions a crew or a robot; the lore calls it a torture device. A silent hover unit counts as crewed.
- **on_death.outcomes**: chose bail-out; alternatives respawn. Follows from the crewed default; a crew climbing out of a torture engine is only our proposal.
- **class**: chose hover; alternatives walker. It floats on anti-gravity motors, so it is classed by movement, though it fights like a creature.
- **body.plan**: chose beast; alternatives casemate; spider-frame. The unit icon shows a scorpion-like shape; no body plan is meant for a floating war engine. Recorded as atypical.
- **body.size**: chose large; alternatives medium; huge. No footprint is given and no size example names it.
- **abilities.patterns**: chose ground-slam; alternatives empty list with a new pattern. It is a burst all round that spares fliers, but made of scattered random blasts over a few seconds, not one shock wave.

- gap **body.plan**: used beast, wanted a floating war engine with claws and a tail. Same gap as the Tomb Spyder.
- gap **armament.traits**: used none, wanted a morale-damage trait. Same as above.
- gap **abilities.patterns**: used ground-slam, wanted a scatter of random blasts all round. Nearest registry pattern used.

## u1-uaw: uaw.hierarchy.habitat-walker, uaw.hierarchy.orlok-the-eternal

### uaw.hierarchy.habitat-walker

22 hesitations, 3 gaps.

- **roles.primary**: chose engineer; alternatives assault; siege. Stat box type line (top of the walker page) says it is a production walker, which is no role word. Step 2 lets a job given through buttons decide and counts a unit that trains soldiers as an engineer structure, but step 2 also opens with non-fighters, and this unit has a real gun. Reading it as a fighter would send it to step 5 and give assault.
- **roles.secondary**: chose anti-air, siege; alternatives anti-air only; siege, anti-air. Siege rests on the Radiator Artillery part (Crown Hardpoints list). The siege coding rule speaks of an innate button, and this button comes from an upgrade; it is also not stated that radiation harms buildings. Kept because step 5 counts upgrades and the faction page (play style paragraph) lists that artillery as the siege fit. One part each, so roles list order decides.
- **roles.secondary**: chose no assault; alternatives assault. Step 4 assault wants a main weapon reaching no further than the main battle tanks. The head cannons, per the older revision stat lines, reach a little past the longest of them (Conqueror in Light).
- **body.size**: chose huge; alternatives large. Huge needs tier three by the combination rule, so it sits in atypical. No page gives a footprint in tank widths; the size words are the stat box of the older revision and the General section.
- **armament.mount**: chose slow-turret; alternatives body-aim; free-aim. General section: barrels on both sides of the head, nothing on how they turn. Patch Two notes say walkers now aim all turrets, which does not clearly cover the head guns.
- **armament.range**: chose long; alternatives off-screen. Reach comes only from the older revision; it stays inside the unit sight figure. The Range Enhancer would push it past sight, but upgrades do not count toward bands.
- **armament.can_target**: chose infantry, ground-vehicle, structure; alternatives also low-air. No line says in so many words that the head cannons miss fliers. Commanded rule lists air only when a source says so; the faction page tips say aircraft are a problem needing other answers.
- **armament.mount**: chose free-aim; alternatives slow-turret. A leg turret. The rule gives slow-turret to the main turret and guns turning with it; nothing says this one turns with the head.
- **armament.range**: chose off-screen; alternatives long. Leg Hardpoints list gives a reach only slightly above the walker sight figure in the stat box. The margin is small and compares a current page figure with the carrying unit.
- **armament.range**: chose medium; alternatives long. No reach anywhere (Leg Hardpoints list, both revisions). Family default used; no written fallback rule found.
- **armament.delivery**: chose hitscan; alternatives beam. No page says how the arc travels, so the tesla family default.
- **armament.can_target**: chose low-air, high-air; alternatives also ground-vehicle and infantry. The part is called an anti-air weapon (Leg Hardpoints list and Assault Tech Tree), which by the label step lists air only. No page says it can hit ground.
- **armament.patterns**: chose upgrade-in-field, deal-percent-damage; alternatives upgrade-in-field only. Damage line is a bare percentage with no base stated. Read as a share of health; that is an inference, not something a page says.
- **armament**: chose separate acquired entry for the irradiated head cannons, no convert-on-kill; alternatives only a line in the primary summary; add convert-on-kill; a second entry for the irradiated Plasma Turret. Registry note asks one acquired entry per named unit and keeps convert-on-kill for stock radiation. Upgrades section does not say whether the bought leg turret is irradiated too.
- **abilities.patterns**: chose produce-unit-in-field; alternatives add upgrade-in-field for the soldier pods. The pods add new soldiers to the same button. The pattern summary also speaks of a large price and long wait, which fits cheap Grunts poorly; the registry note assigns it anyway.
- **abilities**: chose passive with expose-core; alternatives no ability, armour models only. The death puzzle is a distinct state in the General and Hardpoints sections and no word-list term says the body is untouchable.
- **abilities.patterns**: chose bombard-area, leave-hazard-zone, upgrade-in-field; alternatives drop bombard-area; acquired artillery weapon instead of an ability. Crown Hardpoints list: a warhead lobbed to a distance that leaves radiation. No page mentions impact damage or a warning marker. Coded as an ability because it has its own button and cooldown.
- **abilities**: chose passive ability, source upgrade, launch-drones; alternatives armour model self-repair; heal-self; armour note only. Repair Chamber orbs mend the host without a key. Armour models describe the unit as bought, so an upgrade cannot enter there; followed how an earlier batch treated upgrade-given self-repair.
- **crew.model**: chose solo; alternatives driver-gunner. Turrets that could fire beside the head cannons are all bought parts, which do not count.
- **on_death.outcomes**: chose wreck (in-game); alternatives wreck and death-blast; bail-out (proposal). Faction page tips and the Collector page say walker remains can be harvested. The core explodes, but no page says the blast hurts anything near.
- **countered_by**: chose class:walker plus a unit link to the Assembly Walker; alternatives armour-class:super-heavy; leave the mirror match out. Tactical Application section speaks only of the early mirror match; no word-list link singles out the bigger walker.
- **confidence**: chose medium; alternatives high. Only one established site describes the unit; the guide mission page mentions it in passing and a guide paragraph does not count.

- gap **armament.range**: used medium, wanted a sourced reach. No page gives the arc turret reach.
- gap **armament.damage**: used electric, wanted damage as a share of health. Percentage shows only through the pattern link.
- gap **armour.models**: used zonal, ablative-plates, wanted core untouchable until outer parts are gone. Only the expose-core pattern says it.

### uaw.hierarchy.orlok-the-eternal

27 hesitations, 3 gaps.

- **class**: chose walker; alternatives infantry. Stat box movement type says infantry; Unit section says the armour counts as a vehicle. A large two-legged machine.
- **nature**: chose crewed-machine; alternatives uncrewed-machine. General section: a dead commander mind burned into a battle platform. Stat box says piloted and inorganic. Neither a crew nor a remote robot in the usual sense.
- **availability**: chose unique; alternatives limited. No page states a cap of one; registry note says heroes are unique with an uncertain entry.
- **roles.secondary**: chose anti-infantry, siege; alternatives siege only; add anti-air instead. Anti-infantry comes from splash on the alternate siege gun (step 2). Official text names no soldiers or other targets for it. The plasma hits air but has no air bonus.
- **mobility.traits**: chose crush, transform; alternatives crush only. Endure changes armour and guns but not movement; transform is added because the mode switches through the transform pattern.
- **mobility.speed**: chose slow; alternatives very-slow. The ratio sits just above the edge between the two bands, so it is slow; noted because a small change in either figure would move it.
- **body.size**: chose large; alternatives medium. Only the word large in the type line; no comparison with a tank or soldier.
- **armour.class**: chose heavy; alternatives super-heavy; medium. Hero armour is unmapped, so ordinary steps: assault hero and health well above the main tanks. Super-heavy wants a huge body at tier three.
- **armament.mount**: chose slow-turret; alternatives free-aim; auto-target. Unit section says the turret tracks by itself; in a commanded game that does not make auto-target. Large ground unit, so its main turret is slow.
- **armament.can_target**: chose includes high-air; alternatives low-air only. Assault Mode section says it attacks air. No page says whether the game splits fliers into layers.
- **armament.slot**: chose secondary weapon; alternatives ability; primary. Stat box lists it as a weapon, after the plasma cannon and before the siege cannons; it has no button. First listed weapon is the plasma cannon.
- **armament.mount**: chose free-aim; alternatives body-aim; limited-arc. An arm in a gunner seat: body-aim is never used on a gunner seat, and nothing shows how far it swings.
- **armament.range**: chose melee; alternatives short. Older revision gives a reach that by the ratio would be short, yet the same text calls the attack a ground melee one.
- **armament.family**: chose blades; alternatives none; magnetic. A crushing and drawing-in arm; the maker text describes a crushing arm with a tractor beam. Blades is the melee family.
- **armament.can_target**: chose infantry, ground-vehicle, structure; alternatives no structure. Ground attack per the older revision; the faction page says buildings are among what the side collects, but no page shows this arm hitting one.
- **armament**: chose alternate weapon plus toggle; alternatives ability fired from its own button. Special Abilities box describes it as a mode you switch to, with its own weapon in the stat box; the maker text before launch calls it a targeted ability.
- **armament.family**: chose artillery, explosive, lobbed; alternatives plasma, energy. The maker text speaks of energy projectors; the wiki says siege and bombard, and the guide says mortar rounds. A guide is where the lobbed delivery comes from most plainly.
- **armament.mount**: chose slow-turret; alternatives free-aim. Shoulder guns that replace the main turret; nothing on how they turn.
- **armament.range**: chose off-screen; alternatives long. Unit section: any revealed place on the map. Special Abilities box: anywhere in sight. Read together as team sight, past his own.
- **abilities.kind**: chose toggle; alternatives deploy. No page says whether he stands still in Siege Mode.
- **abilities.patterns**: chose transform; alternatives brace; transform and heal-self. A lasting second form that trades guns for armour. Brace is for a short burst; the slow mending is covered by the armour model in the mode.
- **resources**: chose limited-ammo; alternatives kill-charge; none. Siege ammo does not come back with time, but his own crushing refills it, which neither term describes.
- **crew.model**: chose driver-gunner; alternatives solo. The maker text has him crush while the plasma fires (abilities paragraph). If the arm only strikes on its own, one seat would do.
- **on_death.outcomes**: chose bail-out (proposal); alternatives wreck. Walker remains are harvestable and his armour counts as a vehicle, but no page says this of him.
- **confidence**: chose high; alternatives medium. Two sites each describe him (wiki page and his own section in a news post carrying the publisher text). That text predates launch and differs on how the siege cannons behave.
- **sources.kind**: chose community for the news post; alternatives official. Publisher text read on a news site, not on the publisher own site; followed how the registry treated such a page before.
- **countered_by**: chose Peacebringer and Vertigo; alternatives leave out as not naming this hero. Both pages speak of heroes in general. Each entry has an uncertain note.

- gap **resources**: used limited-ammo, wanted ammunition fed by own melee. Also a fit_note.
- gap **armament.family**: used blades, wanted crushing arm. Also a fit_note.
- gap **abilities**: used toggle, wanted a source on movement in Siege Mode. Unknown whether he can walk or must stand.

## u2-uaw: uaw.hierarchy.phase-tank, uaw.novus.field-inverter

### uaw.hierarchy.phase-tank

11 hesitations, 2 gaps.

- **roles.secondary**: chose raider, assault; alternatives assault only; raider, assault, anti-infantry. Raider comes from the phase button (step 2) plus wiki prose on striking, pulling back and chasing (https://universeatwar.fandom.com/wiki/Phase_Tank, tactics section; ?oldid=4278 has the hit-and-run remark). Heavy armour rules it out on speed alone, so it matters whether a button may give it. Anti-infantry from splash is left out because the damage table puts soldiers a little under full damage.
- **armament.family**: chose plasma; alternatives rockets; guided-missiles. The info box calls the shot a missile, while the general text and the research tooltip (https://universeatwar.fandom.com/wiki/Mutagen_Tech_Tree, suite 1) speak of plasma. Nothing says the shots steer.
- **armament.damage**: chose energy; alternatives armour-piercing. Most vehicle rows of the damage table are at 1.2 to 1.35, which would read as armour-piercing, but the plasma family allows energy only.
- **armament.mount**: chose body-aim; alternatives free-aim; slow-turret. The info box picture shows a gun fixed in the front of the hull and the trivia says there is no turret. No page says whether it can swivel.
- **body.plan**: chose disc; alternatives casemate. The general section gives a half-saucer hull. A forward gun with no turret would also fit a fixed-gun hull.
- **nature**: chose crewed-machine; alternatives uncrewed-machine. The older stat box (?oldid=4278) lists it as piloted; the current trivia remarks that it has no pilot, unlike a vehicle from another game.
- **abilities.kind**: chose active; alternatives toggle. The special ability section gives a fixed length and a wait, and no page says the player can end the phase by hand. The same section calls it Phase Self; the info box name Phase Shift is used.
- **abilities.patterns**: chose phase-through-walls, become-invulnerable; alternatives become-invulnerable only; phase-through-walls only. The uaw research note names only become-invulnerable and says no pattern covers walls, but the registry now has a planned phase-through-walls pattern that matches. Both were linked.
- **armament.patterns**: chose upgrade-in-field only; alternatives upgrade-in-field, convert-on-kill. The uaw note gives convert-on-kill only to units whose stock attack irradiates, although the Mutant Slaves page (production section) speaks of any Hierarchy radiation. The summary says the dead may rise.
- **counters**: chose armour-class:super-heavy listed; alternatives left out. Walker rows of the damage table are over full damage and the older text names walkers as good targets, but no page says who wins at equal cost.
- **countered_by**: chose pattern:strip-effects listed as reasoned; alternatives left out. The Hacker and Detection_Drone pages say their pulses strip the phase. No page says that this beats the tank, or that stripping it inside a wall kills.

- gap **armament.damage**: used energy, wanted armour-piercing. A plasma gun with a clear bonus against vehicles cannot be coded as such.
- gap **mobility.traits**: used none, wanted a trait for passing through solid walls and buildings. The ability carries it through its pattern only.

### uaw.novus.field-inverter

10 hesitations, 2 gaps.

- **roles.secondary**: chose anti-air secondary and the anti-air weapon trait; alternatives neither. Rests on a tactics sentence on https://universeatwar.fandom.com/wiki/Field_Inverter rating the unit as Novus's top weapon against aircraft. It could be read as praise, or as a label on the unit and not the gun. The info box type row also names mobile anti-air, again a unit label. The damage table has no aircraft row.
- **roles.secondary**: chose buffer, anti-air; alternatives support, anti-air; anti-air only; anti-air, buffer. Covering allies with a shield is not healing or resupply. Buffer is the nearest job, and it ranks first because it comes from a button (step 2).
- **roles.secondary**: chose no anti-infantry; alternatives add anti-infantry. Older general text (?oldid=4682) calls it strong against infantry, but that is not official text and the damage table figure for soldiers, 1.15, is under the 1.25 bar. Heroes are left out of counters for the same reason.
- **modes**: chose no modes entry for the shield state; alternatives a shield mode that silences the gun and slows the walker. The shield changes speed, sight and whether the gun works, but not how the unit moves or what it is. Modes also have no field for sight. The changes are in the ability summary and in the mobility and sensor notes.
- **abilities.patterns**: chose raise-shield; alternatives raise-shield, switch-weapon-mode; raise-shield, cloak. No weapon is swapped in, so no swap pattern. The cloak and the shot reflection are researches that change this button, so the rules put them in the summary; the cloak pattern does cover a field over allies.
- **armament.range**: chose off-screen; alternatives long. Reach 275 against a listed sight of 240 (?oldid=4682 stat block). The Patch 3 notes raise the fog reveal by more than the listed sight moved, so the true sight may be further.
- **armament.delivery**: chose hitscan; alternatives projectile. No page says whether the slug is seen in flight.
- **armament.mount**: chose free-aim; alternatives slow-turret; body-aim. No page says how far the crown turns.
- **body.plan**: chose chicken-walker, large; alternatives humanoid-mech; medium. Judged from the pictures on the Field_Inverter page: two legs under a gun frame with no arms. No page gives a footprint.
- **nature**: chose uncrewed-machine; alternatives crewed-machine. Novus is a side of machines, but trivia on https://universeatwar.fandom.com/wiki/Ohm_Robot names Ohm Robots as the Inverter's pilots.

- gap **abilities.patterns**: used raise-shield, wanted a shield traded for the weapon that stays up as long as the mode, and a way to say it sends shots back. raise-shield is worded around a short-lived shield that soaks damage. This one has no pool or timer. No pattern covers reflecting projectiles.
- gap **roles.secondary**: used buffer, wanted a protector role. Shielding allies is neither healing nor resupply.

## u3-uaw: uaw.novus.the-founder, uaw.novus.vertigo

### uaw.novus.the-founder

11 hesitations, 2 gaps.

- **roles.primary**: chose assault; alternatives engineer; support. https://universeatwar.fandom.com/wiki/Hero (Classes section) and the opening of https://universeatwar.fandom.com/wiki/The_Founder both class him as a support hero, which is the wiki's own grouping. Support asks for healing, repair or supply, and he does none of these for others. Step 2 of the roles rule also covers a unit whose job the sources put in its buttons, which for him would give engineer through Rebuild. He has fists that do real damage and no page says the buttons are why he is bought, so the generalist step was used.
- **roles.secondary**: chose engineer; alternatives (empty); raider. Engineer is about structures that serve the team; he gets it only if raising Ohm Robots from salvage (Special Abilities section of his page) is read as doing a barracks' work himself. Network Tap alone only opens an arrival point. Raider fails because speed is read from the base form, which is only medium.
- **modes**: chose Prowess Mode is the base form, Performance Mode the mode; alternatives Performance Mode is the base form. No page says which form leaves the Command Core. His page (Unit section) gives Prowess first. The choice moves a lot: with the other form as base, speed would be fast, the armour model a flat pool, sight a little shorter and the generalist role raider.
- **mobility.traits**: chose transform only; alternatives transform and amphibious; transform and deploy-anchor. Water walking belongs to Performance Mode alone (its stat box on his page), and a trait on the unit would claim it for both forms. Network Tap makes him stand still with no set-up or pack-up described, so deploy-anchor was left off, as I understand the existing Overlord entry to do.
- **abilities.patterns**: chose build-linked-exits; alternatives build-linked-exits and deploy-siege-mode. He must stand still to act as a conduit and loses it by moving (Network Tap box on his page). The warp-prism style precedent links both a deploy pattern and the job; no mode is swapped in and no weapon changes here, so only the job is linked and no second mode was made. The pattern also speaks of placed entrances that can be destroyed, while here the entrance is the hero.
- **abilities.kind**: chose deploy; alternatives toggle; active. It is a state held by standing still and ended by moving, on a button with a wait after it ends.
- **armament**: chose one primary entry, blades with melee damage; alternatives a primary entry for Prowess and an alternate entry for Performance. His page lists fists separately per mode with different damage and reach (weaponry boxes), but the family and the kinds of target are the same, so the paired-entry rule for a swapped weapon did not seem to apply. Blades for bare fists is itself the nearest family.
- **armament.can_target**: chose infantry, ground-vehicle, structure; alternatives without structure for the Performance form. The Performance text on his page names only soldiers and light vehicles as good targets; that is wording about what it is good at, not a label, so step 4 lists every ground kind.
- **armour.class**: chose light; alternatives medium; heavy. The Novus hero armour is not in the armour map. Step 4 makes a soldier-sized robot light, although his health in Prowess Mode is far above basic troops (stat boxes on his page).
- **countered_by**: chose class:aircraft, unit:uaw.masari.prince-zessus, speed:>=fast; alternatives range:long or speed:>=medium in place of speed:>=fast. Only the Zessus entry has a source: the tips of https://universeatwar.fandom.com/wiki/Prince_Zessus speak of melee fighters and heroes in general. The other two are reasoned from his ground-only touching reach and ordinary pace, and a range link would have been as defensible as the speed one.
- **combos**: chose kept role:support and role:area-denial; alternatives drop both. They come from advice for all support heroes on https://universeatwar.fandom.com/wiki/Hero (Classes section), not from anything about him.

- gap **modes.mobility**: used foot, wanted amphibious as a trait of one mode. Walks on water in Performance Mode only; a mode has no field for mobility traits. Told in the mode summary and a fit_note.
- gap **roles**: used assault, engineer, wanted transport. Network Tap moves teammates across the map, but transport asks for passenger seats and a vehicle-like class.

### uaw.novus.vertigo

19 hesitations, 3 gaps.

- **roles.secondary**: chose scout; alternatives infiltrator; disabler; anti-air; scout and infiltrator. Scout rests on the always-on cloak. Infiltrator fits hacking enemy machines only loosely, since Viral Control works from range and the infiltrator description means close work. Disabler's requirement is not met (see gaps). https://universeatwar.fandom.com/wiki/Vertigo (opening lines) rates the gun well against aircraft, but the rules treat such wording as no label and the registry note treats those lines as unofficial, so no anti-air.
- **body.size**: chose large; alternatives medium. The stat box on https://universeatwar.fandom.com/wiki/Vertigo (Stats section) sorts it as a large flying hero; the size there is a game category rather than a measure against our size words.
- **mobility.base**: chose rotor; alternatives jet. The page says it flies and it sets units down at a spot, but no page says it can stop in the air, and its speed matches the Dervish jet.
- **nature**: chose uncrewed-machine; alternatives crewed-machine. The stat box type on its page calls it piloted, while the page text says Vertigo's mind lives in the airframe; the registry note takes Novus vehicles as robots.
- **armament.family**: chose railgun; alternatives plasma. The weapon name carries both words (Weaponry section of its page). Only the pre-release revision https://universeatwar.fandom.com/wiki/Vertigo?oldid=3850 describes the shot, as metal slugs from twin railguns. This choice also affects flavour_affinity: under plasma the family would score.
- **armament.traits**: chose min-range; alternatives min-range and pierce. Pierce rests only on the same pre-release revision (rounds going through several targets), with nothing later.
- **armament.damage**: chose armour-piercing; alternatives energy-based damage, if the gun is read as plasma. No damage table exists for it, so the family default was used.
- **armament.delivery**: chose hitscan; alternatives projectile. No page says how the shots travel; this is the family default.
- **armament.mount**: chose free-aim; alternatives body-aim. A design proposal for a player version; a gun fixed to an airframe could as well aim with the body.
- **armament.can_target**: chose infantry, ground-vehicle, structure, low-air, high-air; alternatives without high-air. Commanded game with one air layer in practice and no anti-air trait on the gun; its page says it attacks ground and air.
- **abilities**: chose passive ability linking cloak; alternatives only a stealth sensor trait, with no ability. The Special Abilities section of its page names a cloaking device as its own item with no button. Nothing says what breaks it; https://universeatwar.fandom.com/wiki/Seer (tips) hints that firing does, in this game generally.
- **abilities.kind**: chose passive, with a cooldown; alternatives active. Paired entries asks for one passive for passenger seats and load or unload buttons are universal keys. Here Upload and Download are the unit's own buttons with a wait after Download and they work at a chosen spot, which the universal-keys text says to record when a button does more than the key. A passive carrying a cooldown reads oddly.
- **crew.passengers**: chose 1 seat, passenger-cargo; alternatives several seats. Its own page says a single unit; https://gamicus.fandom.com/wiki/Universe_at_War:_Earth_Assault (Novus hero description) says it can hold several.
- **abilities.patterns**: chose mind-control; alternatives (empty, with a new pattern for taking over only the infected). It takes over an enemy for a time, as the pattern describes, but only one already infected, which adds a set-up step the pattern does not mention.
- **sensors.sight**: chose medium; alternatives long. Its sight figure is a little under one and a half times the Ohm Robot's, just inside the medium band (Stats section; Patch 3 lowered it).
- **counters**: chose kept unit:uaw.masari.prince-zessus next to the word-list links; alternatives mobility or speed link only; drop it. https://universeatwar.fandom.com/wiki/Prince_Zessus (tips) says Vertigo beats him alone by circling; the matchup is named for this one unit.
- **countered_by**: chose defences as target:structure; alternatives role:anti-air. Its page names turrets as a weak spot. The anti-air facts come from the uncited https://universeatwar.fandom.com/wiki/Gravitic_Turret and https://universeatwar.fandom.com/wiki/Disciple pages; a role:anti-air entry covering guns and troops together would also fit the matchup rule.
- **combos**: chose range:off-screen for the Amplifier spotting pair, without a unit link; alternatives add unit:uaw.novus.amplifier; role:siege. The pairing is on https://universeatwar.fandom.com/wiki/Amplifier (tips), an uncited page; the reason names the Amplifier but the link is to the reach, not the unit.
- **flavour_affinity**: chose empty; alternatives empire, if the gun is coded plasma. Novus has no flavour and no other flavour reaches the two points needed with the gun as railgun. The Founder is empty for the same rule.

- gap **roles**: used raider, scout, wanted disabler. mind-control is filed under conversion with control only as a second category, and the requirement check reads the first one.
- gap **mobility.base**: used rotor, wanted a hovering flier that only anti-air weapons reach. In this game ordinary ground guns cannot shoot fliers, so the word's hint that most guns reach it overstates the risk.
- gap **abilities**: used mind-control, wanted a pattern for spreading an infection that opens targets to later abilities. The virus belongs to the Corruptor and to research; nothing in the patterns describes it.

## u4-uaw: uaw.masari.seer, uaw.masari.queen-altea

### uaw.masari.seer

17 hesitations, 3 gaps.

- **roles.primary**: chose scout; alternatives infiltrator; disabler. No official role line, so step 2 decides: her main action gathers information and her detector meets scout's requirement. Infiltrator covers spying, but in the ways its description names (getting inside, close hacking, hidden charges, posing as the enemy), and she spies from far off.
- **roles.secondary**: chose empty; alternatives support; siege; anti-infantry. Lifting viruses and mind control is not healing, repair or resupply. The harm of Remote Harm comes only from research and is not an innate button, so siege's coding rule does not reach it.
- **tier.gate**: chose Knowledge Vault; alternatives Matter Engine; Skirmisher Portal. Her page names more than one structure; the latest tech step was taken as the gate.
- **abilities.kind**: chose channel; alternatives deploy; active. The channel/active tie-break covers an effect that stops once the unit moves. Deploy was weighed because she must be still to use it.
- **abilities**: chose recorded as an ability, with no armament entry; alternatives a weapon entry for the harm Remote Harm adds. On its own the link harms nothing. The burn comes from research and works only around a watched target.
- **abilities.summary**: chose Remote Harm described inside Sight Link; alternatives its own upgrade ability; an acquired weapon. Read the rule for an upgrade that changes another ability: it goes in that ability's summary. The rule does not say whether an added damage effect is still only a change.
- **abilities.patterns**: chose strip-effects; alternatives repair-allies; both. She lifts harm from friends and does not heal. strip-effects is planned with no pattern file, and repair-allies can also be read as covering a cleanse.
- **abilities.patterns**: chose cloak (with upgrade-in-field); alternatives shroud-area. The research hides friends near her, on radar too, until they fire. Cloak was taken because the units themselves turn invisible.
- **abilities.summary**: chose her own vanishing during a link sits with Shadowed Perception; alternatives part of Sight Link. It is the research that adds it, but it only happens while the link runs.
- **abilities**: chose its own passive upgrade ability; alternatives a note only. Methods of Deception changes how enemies treat her and presses no button. It changes no other ability, so it got its own entry.
- **sensors.traits**: chose detector; alternatives detector plus another sensor term. She sees through stealth. No page says how far, or whether teammates see what she finds.
- **mobility.traits**: chose none; alternatives amphibious; hover. The rule is clear; no page says whether she crosses water or climbs.
- **weaknesses**: chose pattern:borrow-enemy-sight and armour-class:unarmoured; alternatives class:infantry; speed term. Reasoned: the sources name no weakness. Her speed is medium, so no speed link.
- **countered_by**: chose role:anti-infantry, role:raider, sensor:detector; alternatives role:marksman; weapon:sniper. Reasoned: no page names what beats her.
- **counters**: chose pattern:cloak, pattern:mind-control, unit:uaw.novus.corruptor; alternatives only pattern:cloak; a damage term for the virus. Reasoned from her aura and sight. No term covers the virus, so the unit that plants it is linked.
- **combos**: chose pattern:teleport; alternatives unit:uaw.masari.prince-zessus; leave out. The pairing comes from a tip on the Zessus page, which the developers' pre-launch article contradicts on whether he needs sight to jump.
- **confidence**: chose medium; alternatives high. Nearly every fact comes from one wiki, partly copying game tooltips.

- gap **abilities.patterns**: used strip-effects, wanted standing aura that lifts harmful effects from friends. The planned pattern reads as a one-off wipe that also removes enemy boosts.
- gap **abilities.patterns**: used upgrade-in-field, wanted ignored by automatic targeting. Nothing covers enemies not firing on a unit unless ordered.
- gap **counters**: used unit:uaw.novus.corruptor, wanted a term for a planted virus or infection. The same applies to Altea's counters.

### uaw.masari.queen-altea

18 hesitations, 3 gaps.

- **availability**: chose unique; alternatives open. She is a named hero; no page read states a limit of one.
- **roles.primary**: chose support; alternatives disabler. No official role line. The wiki files her as a support hero and the developers' article calls her a support unit, not counted as a role line. Step 2 could also be read as Peace, her own button, being the main action.
- **roles.secondary**: chose disabler; alternatives disabler and anti-infantry; disabler and buffer. Unmake is deadly to crowds but is no weapon and hits every kind of unit. The faster building from her aura is a buff to buildings, which did not seem to fit buffer.
- **tier.band**: chose t2 (second Dark Matter research suite); alternatives t3. Follows the tier map's reading of research suites for a hero; the Citadel that calls her was not counted as the step.
- **armour.class**: chose light; alternatives medium; heavy. Her hero armour is not in the registry map, so the soldier rule was used, supported by damage tables that treat heroes more gently than basic infantry.
- **armour.models**: chose flat-pool; alternatives flat-pool with self-repair. Her aura heals friends; no page says it heals her too.
- **abilities.patterns**: chose repair-allies and strip-effects; alternatives repair-allies only. The aura both heals and cleanses. strip-effects is planned and reads as a one-off wipe.
- **abilities.summary**: chose faster building and upgrading kept inside the aura; alternatives a second passive; role buffer. It is one aura in the source.
- **abilities.summary**: chose holds friend and foe; alternatives holds enemies only. The ability box names no side and a tip suggests friends are caught; the developers' pre-launch article speaks only of enemies. It is also not said whether the field follows her.
- **abilities.patterns**: chose call-ceasefire; alternatives call-ceasefire and strip-effects; call-ceasefire and become-invulnerable. Ending phasing and protecting those inside were treated as parts of the ceasefire.
- **abilities.cooldown**: chose long; alternatives medium. The figure sits exactly on the band edge, and an edge takes the higher band; the rule is clear.
- **abilities.kind**: chose channel; alternatives active. It ends early if she moves.
- **abilities.patterns**: chose none; alternatives bombard-area; lock-in-stasis; leave-hazard-zone. Victims are fixed at casting and lose health wherever they go; none of these patterns works that way.
- **abilities.summary**: chose no freeze recorded; alternatives root or stun. The pre-launch text says victims are frozen; the release-era tip has them leaving the area, and the ability box names no freeze.
- **strengths**: chose immune:mind-control, immune:toxic, immune:crush; alternatives also immune:fire; a passive ability for shrugging off effects. The developers' article lists further immunities. Its wording about burning does not clearly mean the fire damage type, and slowing has no term the immune link accepts.
- **countered_by**: chose weapon:railgun, unit:uaw.novus.vertigo, role:raider, class:vehicle; alternatives role:marksman; role:anti-infantry. The first two rest on the Vertigo page; the others are reasoned.
- **sources.kind**: chose official; alternatives guide; wiki. Developer-written article on a press site before release; the source kinds do not say clearly whether that is official.
- **confidence**: chose high; alternatives medium. Two independent kinds of page agree on the main points, but the developer text is pre-launch and parts of it conflict with release play.

- gap **abilities.patterns**: used none, wanted doom every enemy in a spot to lose health over time, with a refund to its owner. Fit note recorded.
- gap **strengths**: used no link, wanted immunity to being slowed. The immune link takes damage types, patterns and mobility traits, not weapon traits.
- gap **counters**: used words in the Peace summary and a strength, wanted a way to say a unit stops superweapon strikes. No link names a superweapon.

## u5-uaw: uaw.masari.sky-lord

### uaw.masari.sky-lord

20 hesitations, 5 gaps.

- **armament.family**: chose plasma; alternatives bombs; cannon; artillery. The stat box types it as a light bomb, but the text (Light Mode section, https://universeatwar.fandom.com/wiki/Sky_Lord) has a spread of three shots that reach very far and has no drop. The family rule says behaviour beats name, and no term is an exact fit. This matters: as bombs it would take drop delivery and explosive damage, and roles step 3 would make the primary role siege instead of raider. Worth a check against footage.
- **armament.delivery**: chose projectile; alternatives lobbed; drop. The page calls the shots projectiles and describes no arc and no release from above.
- **armament.family**: chose plasma; alternatives laser; sonic. The Dark Mode section has dark energy in a line. The plain-word rule gives energy, so an energy bolt; a held beam (laser) reads almost as well. The name suggests a ground crack, but the family rule does not go by names.
- **armament.delivery**: chose projectile; alternatives beam; hitscan. The source does not say how it travels, so the family default applies. If the family were laser it would be beam.
- **armament.traits**: chose splash, slow; alternatives add pierce. Splash is stated. Nothing says the line hurts targets one behind another, which pierce asks for.
- **armament.summary**: chose bolts that the Redirection Turret cannot deflect; alternatives aim cannot be changed after firing. The unit page says the shots cannot be redirected. https://universeatwar.fandom.com/wiki/Redirection_Turret describes a Novus turret that deflects enemy shots, except some kinds, so I read it that way (uncertain entry).
- **armament.mount**: chose free-aim; alternatives body-aim; limited-arc. Proposal field. The picture shows an arm-held gun; no source says how it turns and the body plan has no turret, so the family default fills in (Aim / mount tie-break, steps 5 and 6). Same for the Dark gun.
- **armament.range**: chose long; alternatives off-screen. Light reach equals Light sight exactly; off-screen needs reach past sight.
- **roles.primary**: chose raider; alternatives siege; assault. Step 5: a light, fast flier that attacks only the ground. Siege at step 3 needs an artillery job or dropped bombs. The pages note that it outranges defences and can clear Matter Engines from far off, but never call it artillery or siege.
- **roles.secondary**: chose anti-infantry, disabler; alternatives scout (step 4, long sight); anti-armour; assault. Anti-infantry comes from splash, disabler from the Dark gun meeting the slow requirement, both at step 2 (weapon of a mode). The rule counts any slow, although this one is very slight; if the merge pass thinks a slight slow does not fit the disabler description, the second slot goes to scout. Anti-armour is not given: the strong-against-vehicles line is the wiki's own words, and the Patch Two damage rise against vehicles is official but states no strength and no size of bonus. Assault: no source says the walking form fights at the front.
- **body.plan**: chose humanoid-mech for both forms (atypical); alternatives rotorcraft as base with humanoid-mech in the mode; disc. Shape rests on the picture only. The plan describes the upper body, which no source says changes, and a mode records a second body only on a change of shape; no plan allows a flying humanoid machine.
- **body.size**: chose large; alternatives huge. The stat box calls it Large and the size examples put medium to assault mechs and attack helicopters there; no footprint is given.
- **mobility.base**: chose rotor; alternatives jet. No source speaks of attack passes or a high air layer; anti-air tables and ordinary air-capable units treat her as one aircraft kind.
- **modes.class**: chose walker; alternatives infantry. The Dark box gives infantry movement, and the Tactical Dynamic page likens grounded fliers to heavy infantry; a large piloted machine on two legs is a walker by the class descriptions.
- **modes.mobility.base**: chose legs-biped; alternatives legs-multi. Two legs comes from the picture alone (uncertain entry).
- **abilities.patterns**: chose upgrade-in-field only, with a fit_note; alternatives empty list. The brief says an uncovered mechanic gets an empty list; Paired entries says a researched ability links upgrade-in-field next to the patterns of what it does. I followed the field rule and the registry note for research.
- **abilities.cooldown**: chose left out; alternatives per-life. Shared reading 4 gives per-life to a once-only second life. Phoenix is a chance on each death and no page states a limit.
- **strengths and weaknesses**: chose pattern:transform; alternatives armour-class:heavy; mobility:legs-biped. These two points are about the Dark form. The validator warns that mode-only values are not the unit's own parts, so I hung them on the switch, as other mode units in the data do.
- **countered_by**: chose armour-model:regen-shield; alternatives damage-type or weakness wording; leave out. The page rates the Dark gun poorly against that layer when Masari wear it. No link names that layer alone; regen-shield also covers the Science Walker shield, for which the reason is not shown.
- **confidence**: chose medium; alternatives high. Everything rests on one wiki, and the unit page quotes no official text.

- gap **abilities.patterns**: used upgrade-in-field, wanted repel-fliers. A button that shoves nearby enemy aircraft away.
- gap **modes.via**: used transform, wanted side-wide form switch. The player of this unit cannot trigger the change; one choice flips the whole army after a delay.
- gap **body.plan**: used humanoid-mech, wanted flying humanoid mech. A winged two-legged machine that flies in its base form.
- gap **armament.family**: used plasma, wanted line attack of dark energy. Neither clearly a bolt nor a held beam.
- gap **modes**: used summary text, wanted a mode value for sight. The Dark form loses sight range and a mode has no field for it, so only the summary and sensors.notes say so.
