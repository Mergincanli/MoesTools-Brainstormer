# Batch R4: rule problems

**Since 25 December 2026** the rule-fix round is in (word lists 1.2.0). [rule-fix/README.md](rule-fix/README.md) says which items it settled, and [rule-fix/left-out.md](rule-fix/left-out.md) which ones stay open. The text below is as it was before the round.

This file joins three lists of rule problems from batch R4. Two cover StarCraft II (49 units). One covers Halo Wars, Halo Wars 2, Planetary Annihilation and MechWarrior (36 units). The lists held 195 items. Items about one problem are now one entry. The claims were checked against the rules (version 1.1.0), the units as they are coded today and the units of the older batches. The source pages were not read again. 25 claims had to be corrected; the text below is the corrected one.

| Section | Items |
| --- | --- |
| The ones that matter most (they are also in the sections below) | 14 |
| Open, for Mustafa: new in R4 (items 132 to 207) | 76 |
| Open, for Mustafa: R3 items that R4 adds to | 36 |
| Open, for the batch (items 208 to 222, without the settled ones) | 10 |
| Settled during the batch (items 209, 215 to 217, 221 and 223 to 227) | 10 |
| Left out | 11 |

**How to read it**

- If you have little time, read only the first table. Many of the other items just write down what the batch already does; they say "No coded value changes" or "as coded". One yes can settle all of those together.
- Numbers go on from R3. "R3 item 24" is in `research/r3/rule-problems.md`, and "R1 item 38" is in R1's file.
- A unit has one **main role** and up to two **second roles**, written like [first, second]. The main role comes from six steps: 1 the official role line, 2 not a fighter, 3 reach, 4 a bonus against a target, 5 raider or else assault, 6 the closest fit. The second roles have five steps of their own: 1 an official label, 2 buttons and modes, 3 weapons, 4 speed, armour or senses, 5 upgrades and passengers.
- A **pattern** is a named way to play that units share. A **band** is a step on a scale, such as medium range. A **fit note** says that no word fitted. An **atypical note** says that the unit breaks a list on purpose. The **batch note** is the game notes the coders followed.
- Some names occur in two games (Banshee, Raven, Atlas, Colossus, Ghost). The unit id says which one is meant.
- **What "high" means.** The card generator reads the word lists, the patterns and its own rules. It does not read the coded roles and weapons of the source units. So a fault in a word list, a pattern or a generator rule reaches new cards at once (items 133, 134 and 137). A wrong role or weapon on a unit shows in the library, and it reaches cards when parts are taken from that unit.

## The ones that matter most

| Item | What is wrong | Your choice |
| --- | --- | --- |
| **132. A tag that lands on every weapon that can touch a flier** | Rifles, claws and drain beams are tagged as built to bring down aircraft, because they can touch a flier. 22 R4 units show it. | Tag only weapons made for or strong against aircraft (my advice), or take high air off their target lists, which harms older games. |
| **133. No weapon family for a creature's own shots, and the Roach's acid is toxic** | The Roach's acid is coded toxic, which does nothing to robots. Spines and spores have no family. | Widen small arms to a creature's own shots (my advice), or add a new family. |
| **134. Nanites that eat armour can only be toxic** | The family eats armour but may only do toxic damage, which is weak against vehicles. This reaches new cards. | Allow armour-piercing (my advice), or add a corrosion type. |
| **135. Units that strike from far behind come out as Frontline assault** | Brood Lord, Tempest, Carrier and Catapult strike from far behind, but come out as the role that leads pushes. | Widen siege by one clause (my advice), or add a fire-support role. |
| **136. A raider that does not rely on speed cannot be a raider** | Dark Templar and Banshee raid by cloak and from the air, but raider asks for speed. | Let a cloak, a teleport or a light ground-attack flier count (my advice), or reword assault. |
| **137. A jet can roll an ability that makes it stand still** | About one in ten test cards with a jet got a deploy ability. A jet cannot stop. | One new generator rule (my advice), or a change in each pattern file. |
| **138. Step 4: a tiny data bonus counts, and it can beat the maker's own words** | The Halo Wars Banshee is anti-air for a tiny data bonus, against the manual. Two more units have a role from about 1.2 times damage. | Official words first, and data bonuses from 1.5 times up (my advice), or keep it. |
| **R3 item 15. Infiltrator: a role that an official line names but the unit does not do** | The Ghost is an infiltrator by an official word, though it kills and never spies. | A named role must fit its own description (my advice), or the official word always wins. |
| **R3 item 17. Armed units whose job is a button** | Six units whose job is a button or an ambush, such as Sentry, High Templar and Widow Mine, are Frontline assault because they have a gun. | Let the job decide, however strong the gun (my advice). For the Queen, choose support or assault. |
| **R3 item 24. An official line that names two roles without a target** | The Oracle is named raider and scout, but comes out as anti-infantry. | Take the first role named, unless the main button does another named job (my advice), or keep it. |
| **R3 item 27. Which roles a weapon gives when it hits only fliers, or hits an area** | A missile that hits only fliers can give anti-armour (the Viking) or anti-infantry. | Such a weapon gives anti-air only (my advice), or armoured fliers count as armour. |
| **R3 item 44. Second roles that rest on one figure** | Long sight makes scouts of titans, and armour makes assault of units that hide behind others. | Tie each of the three roles to what the unit can really do (my advice), or read second roles as loose tags. |
| **R3 item 70. Siege from a button** | Swarm Host and Ravager strike from afar with a button, and siege does not see it. | Let such buttons count for siege (my advice), or keep the fit notes. |
| **208. Long-range missile racks cannot hit soldiers, buildings or helicopters** (for the batch) | The missile racks of the Catapult and the Atlas list no soldiers, buildings or helicopters. | None yet. The batch looks for a source first. If it finds none, a rule change comes to you. |

## Open, for Mustafa: new in R4

The first seven are the high ones. Then come the medium ones: roles first, then class and armour, weapons, and links between units. The low ones are at the end, in short form.

**132. A tag that lands on every weapon that can touch a flier** (high)

- *Rule:* Hovering fliers are low air; jets and airships are high air. In a commanded game (played from above, by orders), a weapon that attacks air units lists both. The anti-air trait, a tag that means "Built to bring down aircraft", is set whenever a weapon lists high air.
- *Problem:* 22 units of this batch carry the tag but have no anti-air role: rifles, claws, drain beams, even a sword. The lists propose fixes that clash. Units: `sc2.terran.marine`, `sc2.zerg.mutalisk`, `sc2.protoss.sentry`, `hw1.arbiter.arbiter`, `hw2.cutter.jerome-092`, `pa.shared.gil-e` and more.
- *Fix:* Leave fliers and target lists alone. Set the tag only when the weapon hits nothing else, its family is an anti-air one, or a source calls it made for or strong against aircraft. The validator (the checking script) must then accept high air without the tag in such a game. Most of the 22 lose the tag; Stalker, Archon, Hydralisk and Gil-E need a source check. *Alternative:* List low air only. That harms older games with one layer that also have airships or jets: Red Alert 3 weapons would miss the Kirov. About 30 links would change too.
- *Raised by* b02, b06, b08, b14, j03, j06, j07, j08, j13, j14, j15, j16, j21, j23, j24, j25.

**133. No weapon family for a creature's own shots, and the Roach's acid is toxic** (high)

- *Rule:* Small arms are "Hand-held weapons". Chemical "lingers as a hazard zone" and allows only toxic damage, which does nothing to machines without a crew.
- *Problem:* The Roach spits acid at one target and leaves nothing behind. By its codes it cannot hurt a drone; in its game it hurts everything alike. Spines, spores and thrown parasites have no family, so they are small arms. Units: `sc2.zerg.roach`, `sc2.zerg.hydralisk`, `sc2.zerg.queen`, `sc2.zerg.lurker`, `sc2.zerg.mutalisk`, `sc2.zerg.corruptor`.
- *Fix:* Let small arms also cover a creature's own shots, and say that chemical needs a hazard that stays. The Roach goes from chemical and toxic to small arms and kinetic. The other five keep their codes. The RA2 Desolator and the RA3 IFV's radiation spray need a check that their hazard stays. *Alternative:* A new family for living shots, so that a card can tell a spine from a rifle. All six move to it.
- *Raised by* j10, j11, j12, j15, the merge.

**134. Nanites that eat armour can only be toxic** (high)

- *Rule:* Nanites are a swarm "that eats armour or repairs allies", but the family allows only toxic and repair damage. Toxic is weak against crewed machines and does nothing to the rest.
- *Problem:* The word list contradicts itself, so any rolled card with nanites is poor at the one thing the family is for. The Locusts strip metal, yet by their codes they cannot hurt a robot. Units: `pa.shared.locusts`.
- *Fix:* Allow armour-piercing damage for nanites, take the word nanites out of the toxic text, and allow a beam as their delivery (the Locusts break that list too). The Locusts go from toxic to armour-piercing. Then decide which of the two is the default for new cards; armour-piercing fits the family text better. *Alternative:* A new corrosion damage type.
- *Raised by* b15.

**135. Units that strike from far behind come out as Frontline assault** (high)

- *Rule:* Siege needs a lobbed weapon, bombs, a deploy mode, or a missile built against structures. "A long-range missile or cannon alone is not siege." Step 5 then says "Otherwise assault."
- *Problem:* Drones, aimed energy shots and lock-on missiles from far behind meet none of these. R1 item 38 (the Magnetron) is the same gap, still open. Units: `sc2.zerg.brood-lord`, `sc2.protoss.tempest`, `sc2.protoss.carrier`, `mechwarrior.liao.catapult`, `pa.shared.bluehawk`.
- *Fix:* Add a clause: also siege when the main weapon, not a sniper weapon, reaches long or further, and the sources give the unit the job of striking from behind others or at targets that others spot. Brood Lord, Tempest, Carrier and Catapult become siege; the Tempest keeps anti-air second. The Bluehawk moves only if a source supports it. The Magnetron needs a re-read. *Alternative:* A new role for fire support.
- *Raised by* b12, b16, j16, j25.

**136. A raider that does not rely on speed cannot be a raider** (high)

- *Rule:* Step 5 gives raider only to a fast unit with light or no armour, "Otherwise assault." But raider's text also names gunships that make attack runs.
- *Problem:* The Dark Templar is always cloaked and kills workers. The StarCraft Banshee is a fragile gunship that raids. Both have medium speed, so both are Frontline assault. Units: `sc2.protoss.dark-templar`, `sc2.terran.banshee`, `sc2.protoss.adept`.
- *Fix:* Let two things count as speed does, for both kinds of role: a cloak or teleport that every copy has, and being a lightly armoured flier that can attack only the ground. Dark Templar and Banshee become raiders. The Adept gains raider second. Among older units only Olga Morozova is touched, and R3 items 15 and 17 come first there. *Alternative:* Reword assault as the plain fighter role, with no word about the front line. No codes change.
- *Raised by* j07, j17, j18.

**137. A jet can roll an ability that makes it stand still** (high)

- *Rule:* A deploy ability "Becomes stationary to gain a stronger mode". A jet "must keep moving". No generator rule keeps the two apart.
- *Problem:* This goes straight onto new cards. In a test of 800 cards with a jet locked in, 78 carried a deploy ability. Seed `jt-1229` (spice 5, class aircraft, without your workshop parts) shows it. No source unit is touched.
- *Fix:* Add one generator rule: a unit that moves as a jet, or can only fly forward, never takes a deploy ability. Some seeds will then give other cards. *Alternative:* Leave jets out inside each pattern that offers deploy. That is more files to keep right.
- *Raised by* the pattern phase.

**138. Step 4: a tiny data bonus counts, and it can beat the maker's own words** (high)

- *Rule:* An anti role comes from extra damage in the game data or from official "strong against" text. Anything above full damage counts, and the "largest bonus" wins.
- *Problem:* The Halo Wars Banshee is anti-air for a slightly larger figure, although the manual's chart makes it the answer to vehicles. Prophet and Vampire get anti-armour from about 1.2 times damage. Units: `hw1.covenant.banshee`, `hw1.prophet-of-regret.prophet-of-regret`, `hw1.covenant.vampire`.
- *Fix:* Official words that name a target beat a bonus that only the data shows. A data bonus counts from 1.5 times full damage up. The Banshee's main role goes from anti-air to anti-armour. The Prophet's second roles become [assault], the Vampire's [disabler, anti-infantry]. Older units with a role from a data bonus need a re-read; nobody has checked them. *Alternative:* Keep the rule: figures are measured, words are not.
- *Raised by* b03, b04, b05.

**139. "Strong against everything" is read as strong against infantry**

- *Rule:* With more than one bonus, step 4 takes the largest, or else "the one official text names first."
- *Problem:* The Scarab, a super unit, is graded strong against every kind of ground target. It is coded anti-infantry only because infantry comes first in the list. Units: `hw2.banished.scarab`.
- *Fix:* For the main role, equal grades on every ground kind are no bonus; go on to step 5. For the second roles each grade still counts. The Scarab's main role goes to assault, and its second roles become exactly [anti-armour, anti-infantry]. It loses anti-air. *Alternative:* Let the Halo Wars 2 note rank the grades.
- *Raised by* b08.

**140. The unit that builds the base loses engineer to list order**

- *Rule:* Second roles are ranked by step, and "Inside a step, follow the order of the roles list." Only two are kept.
- *Problem:* The Commander has three building buttons, two for area denial and one for support. Engineer still drops out, because it stands lower in the list. Units: `pa.shared.commander`.
- *Fix:* Inside a step, rank by how many buttons give the role. Use list order only for a tie. The Commander goes from [support, area denial] to [engineer, area denial]. Other units with several buttons at one step need a check. *Alternative:* Move engineer above support in the list.
- *Raised by* b11.

**141. The Liberator's ground mode gives no role**

- *Rule:* A deploy mode gives siege only when its gun reaches long and "hits an area".
- *Problem:* The Liberator anchors, marks a circle of ground and kills what stands in it, one target at a time. So it is coded anti-air and nothing else. Units: `sc2.terran.liberator`.
- *Fix:* Also accept a deploy mode whose long gun fires into a fixed piece of ground that the player places. The Liberator gains siege as a second role. No other unit changes. *Alternative:* Keep it as coded, with its fit note.
- *Raised by* j06.

**142. A walking bomb is Frontline assault**

- *Rule:* Step 5 gives assault to every armed unit that no earlier step reaches.
- *Problem:* The Manhattan drives into a base and blows itself up. Units: `pa.shared.manhattan`.
- *Fix:* Let siege also take a unit whose attack is one large blast of itself, aimed at bases, when the sources say so. The Manhattan becomes siege. This needs item 166 too, because siege asks for long reach and the Manhattan is coded short. *Alternative:* Keep assault with the fit note.
- *Raised by* b13.

**143. Good against fliers, but no word that counts**

- *Rule:* Anti-air needs a bonus, official "strong against" text, a label, or a weapon that hits nothing else.
- *Problem:* StarCraft II never ties a bonus to flying. So units that players and patch comments name as the answer to massed fliers get no anti-air role. Units: `sc2.protoss.stalker`, `sc2.protoss.archon`, `sc2.zerg.hydralisk`.
- *Fix:* At step 3 of the second roles only: a weapon that can hit fliers also gives anti-air when an official design comment, or the cited sources together, name fliers among the unit's best targets. Stalker becomes [anti-air, assault], Archon [anti-infantry, anti-air], and the Hydralisk gains anti-air. Use the same test as item 132, so that role and tag agree. *Alternative:* Official comments only: just the Hydralisk changes.
- *Raised by* j11, j18, j20.

**144. A button that stuns or slows does not make a disabler**

- *Rule:* Disabler needs a stun, root, silence or slow on a weapon, cryo or EMP damage, or a pattern filed under control. Only a pattern's main category counts, but the lists do not say so.
- *Problem:* A stun or slow on a button filed elsewhere gives nothing. Units: `sc2.protoss.mothership`, `hw2.cutter.jerome-092`, `hw2.johnson.colossus`.
- *Fix:* Let such a button meet the test by its own effect, with an atypical note, as one already can for an anti role. The Mothership becomes [disabler, area denial], unless R3 item 17 changes its main role. Jerome becomes [infiltrator, disabler], or [disabler, anti-armour] with R3 item 4. The Halo Wars 2 Colossus gains disabler. Also write down that only the main category counts. *Alternative:* Count all of a pattern's categories. That moves units in other games too.
- *Raised by* b02, b06, b07, b15, b21, j13, j24.

**145. No role for hiding, shielding or jamming for allies**

- *Rule:* Buffer makes allies stronger: "more damage, armour, speed or accuracy".
- *Problem:* Units that hide friends or shield them have no role that names the job. Some coders took buffer, some took nothing. Units: `hw2.banished.shroud`, `pa.shared.nyx`, `mechwarrior.liao.raven`, `hw2.colony.skitterer`, `sc2.protoss.mothership`.
- *Fix:* Widen buffer to "stronger, or harder to hit or see", one ally included. The Nyx gains buffer. The MechWarrior Raven becomes [scout, buffer]. The other three have it already. *Alternative:* A new role for concealment.
- *Raised by* b08, b10, b14, b16, j24.

**146. Is a moving spawn point an engineer?**

- *Rule:* Engineer builds structures such as "spawn or supply points". Its tie-break asks for structures that the unit builds.
- *Problem:* The merge took engineer away from the Warp Prism, because it builds nothing; the Vimana is read the same way. But the Halo Wars Elephant also builds nothing and has engineer, and R3 item 17 would make that its main role. Units: `sc2.protoss.warp-prism`, `hw1.cutter.elephant`.
- *Fix:* Say where the line is. A unit that only opens a place where others arrive is no engineer. A unit that makes the soldiers itself, as a barracks does, is one. All three stay as coded. *Alternative:* Neither counts: the Elephant loses engineer. Or both count: Warp Prism and Vimana gain it.
- *Raised by* j21, the merge.

**147. Raising the army limit is coded as gathering resources**

- *Rule:* Logistics "Earns, carries or delivers resources for the team" and lists "supply" as another name.
- *Problem:* In StarCraft, supply is a limit on army size, not goods. Raising it is the Overlord's main job, and logistics was the closest fit. The two lists want opposite fixes. Units: `sc2.zerg.overlord`, `sc2.zerg.overseer`.
- *Fix:* Add "or raises the team's unit limit" to logistics. The Overlord stays as coded. The Overseer has the same passive and would gain logistics, but only if R3 item 26 (passives count) is taken. *Alternative:* It is not logistics. The Overlord's main role becomes buffer, with transport second.
- *Raised by* j12, j14, the merge, the consistency check.

**148. Which button is the main one?**

- *Rule:* Step 2 uses the role that fits the unit's "main button or main action".
- *Problem:* Nothing says how to choose between several buttons, a sensor that is always on, or a job done without a button. Units: `sc2.terran.raven`, `sc2.terran.medivac`, `sc2.zerg.overlord`.
- *Fix:* Say: the main one is what the sources say the unit is brought for. A button beats a key that many units share. A sensor or passive counts when it is that job. No coded value changes. R3 item 24 needs this too, or it turns the Medivac from support to transport. *Alternative:* The first button in the list wins. The Raven could become area denial.
- *Raised by* j03, j07, j12.

**149. A shot that jumps between targets gives no anti-infantry**

- *Rule:* Anti-infantry comes from "a splash weapon". Chain, a shot that jumps on, is not named.
- *Problem:* The Mutalisk's shot skips through a group, much as splash does. Units: `sc2.zerg.mutalisk`.
- *Fix:* Count chain with splash at that step. The Mutalisk gains anti-infantry as a second role. No other unit changes: the Icarus hits only fliers, and the Voltaic Tank has the role already. *Alternative:* Keep splash only.
- *Raised by* j15.

**150. "Small arms that do little to vehicles" has no test**

- *Rule:* Small arms give anti-infantry when they "do little to vehicles".
- *Problem:* A game without a damage table gives nothing to judge by. The merge decided that no StarCraft II rifle does little to vehicles. Units: `sc2.terran.marine`, `sc2.terran.reaper`, `sc2.zerg.hydralisk`.
- *Fix:* Say: without a damage table, the clause counts only when a source says so. No coded value changes. *Alternative:* Every rifle without a bonus against armour counts. These three units gain anti-infantry.
- *Raised by* j01, the merge.

**151. What a mode must show before it gives a role**

- *Rule:* A mode that every copy has can give a second role. Assault has no test of its own at that step. Speed is read from the base form.
- *Problem:* The Hellion gets assault from its Hellbat form, although that form has light armour. The Phoenix Hawk's flying forms are fast enough for raider, but its walking form is not. Units: `sc2.terran.hellion`, `mechwarrior.inner-sphere.phoenix-hawk-lam`.
- *Fix:* Say: a mode gives assault when the sources describe that form as fighting at the front. A role's own test is still read from the base form. No coded value changes. *Alternative:* Test the form itself: the Hellion loses assault and the Phoenix Hawk may gain raider.
- *Raised by* b18, j02.

**152. Two guns in one weapon entry, and only one of them hits fliers**

- *Rule:* Guns of one family on one attack order are merged into one entry. The role steps read the entry.
- *Problem:* It is not said whether a label or "hits only fliers" on one of the two guns counts. The two lists answer in opposite ways. Units: `sc2.terran.battlecruiser`, `sc2.protoss.tempest`, `sc2.zerg.queen`.
- *Fix:* For second roles, a label or limit on either gun counts. For the main role, the entry is judged as one weapon. No coded value changes: Battlecruiser and Tempest keep anti-air second. *Alternative:* Only the whole entry counts, everywhere. The Battlecruiser loses anti-air.
- *Raised by* j08, j12, j25.

**153. Does "stealth" in the scout test mean a cloak?**

- *Rule:* Step 4 gives scout for "long sight, a sensor trait or stealth". Stealth is also the name of one sensor trait. Cloak is a pattern.
- *Problem:* The Dark Templar has scout for its cloak alone. The Banshee, which must research its cloak, does not. Units: `sc2.protoss.dark-templar`, `sc2.terran.banshee`.
- *Fix:* Say: it means the stealth trait or a cloak that is always on. A cloak on a key counts only through its button. No coded value changes. *Alternative:* Only the sensor trait counts. The Dark Templar loses scout.
- *Raised by* j18, the consistency check.

**154. War creatures: when is one infantry, and when a walker?**

- *Rule:* Infantry goes up to war animals with a small hitbox. A walker is a vehicle on legs, rarely a giant beast. Only infantry moves "on foot".
- *Problem:* No rule says where a creature stops being infantry. It decides whether a player can use cover and enter buildings. Units: `sc2.zerg.roach`, `sc2.zerg.hydralisk`, `sc2.zerg.queen`, `sc2.zerg.infestor`, `sc2.zerg.ravager`, `sc2.zerg.lurker`.
- *Fix:* Write the batch's reading into the list: a ground creature is infantry on foot up to medium size, whatever its legs. Large and huge ones are walkers. No coded value changes. *Alternative:* Medium creatures are walkers. Roach, Hydralisk, Queen and Infestor change class.
- *Raised by* j09, j10, j12, j13.

**155. Big soldiers come out small**

- *Rule:* A unit that the game counts as infantry "is small, however small it looks."
- *Problem:* Hunters are far bigger than a soldier. The sentence was written to stop tiny, but it also keeps big ones small. R3 item 1's idea (an infantry seat means small) would lock this in. Units: `hw1.covenant.hunter`, `hw2.colony.hunter-captain`.
- *Fix:* Say that counting as infantry only rules out tiny. A body two or more soldiers wide is medium, and a humanoid body may be medium. Both Hunters go from small to medium, and the Captain's atypical note goes. R3 item 1's seat clause must then give way for them. (The list also named both Cyclops; they are medium already.) *Alternative:* Let small units have heavy armour and keep the sizes.
- *Raised by* b01, b03, b05, b09.

**156. One point of armour, and unarmoured creatures of medium size**

- *Rule:* A soldier or animal is light only with tougher armour data than the basic rifleman: a type, a tag or named body armour. Unarmoured allows only tiny and small.
- *Problem:* A bare number is not named, so one point of armour is a guess. And a medium creature with no armour breaks the size list. Units: `sc2.zerg.queen`, `sc2.zerg.ravager`, `sc2.protoss.zealot`, `sc2.protoss.adept`, `sc2.protoss.dark-templar`, `sc2.zerg.hydralisk`, `sc2.zerg.mutalisk`.
- *Fix:* Add "or a higher armour value" to the list, say that a missing Light tag does not count, and let creatures be unarmoured up to medium. No class changes. The atypical notes of Hydralisk and Mutalisk go. *Alternative:* Single points do not count: the first five become unarmoured.
- *Raised by* j09, j10, j12, j17.

**157. A frail flier is super-heavy because it is big**

- *Rule:* Check A: a huge unit of tier 3 is super-heavy, whatever the other steps gave.
- *Problem:* The Brood Lord has little health for its size, but it reads as tough as units with more than twice as much. Units: `sc2.zerg.brood-lord`, `sc2.protoss.tempest`, `sc2.protoss.carrier`.
- *Fix:* Let check A lift a unit only when its health and shields together are at least twice those of the main battle tank. The Brood Lord goes from super-heavy to heavy. The other huge tier 3 units of all games must be measured first; the Tempest may fall too. *Alternative:* Size alone decides, as now.
- *Raised by* j16, the merge.

**158. A floating being has no class, body or nature that fits**

- *Rule:* A walker is "A vehicle on legs". Hover is a craft on a cushion. The creature body does not allow hovering.
- *Problem:* The Archon is living energy and floats. It is a walker that hovers, with two atypical notes. R1 item 53 is a neighbour of this gap. Units: `sc2.protoss.archon`, `sc2.protoss.disruptor`.
- *Fix:* Let class hover also cover a floating being or robot of medium size or more, and let the creature body and the organic nature go with it, marked rare. The Archon's class goes from walker to hover and both notes go. The Disruptor stays. *Alternative:* Let walkers hover, marked rare. The Archon stays as coded.
- *Raised by* j20, j22, the merge.

**159. Story text about a fast bullet gives the rifle travel time**

- *Rule:* A shot with a stated muzzle speed is a projectile. Otherwise the family default applies.
- *Problem:* The Marine's rifle is a projectile only because background text calls its rounds very fast. The Hydralisk's spines rest partly on such text too. Units: `sc2.terran.marine`.
- *Fix:* Say that only words about how the gun behaves in play count. The Marine's rifle goes from projectile to hitscan (it hits at once). The Hydralisk stays: its spines are thrown objects. *Alternative:* Any stated speed counts, as coded.
- *Raised by* j01.

**160. Rapid laser shots come out as one held beam**

- *Rule:* With no word on travel, a laser takes its default, beam: a ray held on the target.
- *Problem:* The Battlecruiser fires many small, separate shots. Units: `sc2.terran.battlecruiser`.
- *Fix:* Say that a weapon shown firing separate shots is never a beam by default. It takes hitscan. The Battlecruiser's lasers go from beam to hitscan. *Alternative:* Keep the default.
- *Raised by* j08.

**161. Energy blades do plain melee damage**

- *Rule:* Damage comes from the game's damage map or else the family default. The only exceptions are armour-piercing and explosive.
- *Problem:* The Arbiter's energy swords come out as melee, although the family allows energy. Units: `hw1.arbiter.arbiter`.
- *Fix:* Allow energy when the sources call the weapon plasma or energy and the family allows it. Both Arbiter entries go from melee to energy. The list missed that this reaches the Zealot, whose own summary speaks of energy blades, and perhaps the Dark Templar. Energy is weak against unarmoured targets, so this matters. *Alternative:* Add the category to the Halo Wars damage map only.
- *Raised by* b02.

**162. Plasma cannot be a held beam**

- *Rule:* The plasma family is only for projectiles.
- *Problem:* The Scarab holds a plasma beam and is coded laser. Units: `hw2.banished.scarab`.
- *Fix:* Let plasma use beam delivery. The Scarab's main weapon goes from laser to plasma. New cards can then roll plasma beams. *Alternative:* Keep laser.
- *Raised by* b08.

**163. A railgun whose shot travels**

- *Rule:* The railgun family is hitscan only. A stated muzzle speed means projectile.
- *Problem:* The Executioner's Gauss rifle travels, so it breaks its family's list. Units: `mechwarrior.clan.executioner`.
- *Fix:* Allow projectile for railguns. The atypical note goes. The default stays hitscan, but new cards can then roll a slower railgun shot. *Alternative:* Code it as a cannon.
- *Raised by* b17, b19.

**164. A target marker disappears inside the lasers it is fired with**

- *Rule:* In MechWarrior each weapon family on one seat is one entry.
- *Problem:* The MechWarrior Raven's TAG laser only marks targets for missiles. Merged with its real lasers, it gives the whole entry the mark trait and its own longer reach. Units: `mechwarrior.liao.raven`.
- *Fix:* A weapon that only marks is its own entry. The laser entry loses mark and goes from medium to short range. *Alternative:* Keep them merged and say that the main gun decides.
- *Raised by* b16.

**165. Drain beams cannot hit buildings**

- *Rule:* A weapon that drains lists only the targets the sources name.
- *Problem:* The Hunter Captain's beams do real damage, but no page names buildings. Units: `hw2.colony.hunter-captain`.
- *Fix:* A drain that does damage follows the normal step: every ground target its family allows. Both weapon entries gain structures. *Alternative:* Leave it.
- *Raised by* b09.

**166. How far does a blast around the unit itself reach?**

- *Rule:* Range is the longest reach of the weapon. Melee is touching distance.
- *Problem:* The Manhattan sets itself off close to its target, but the blast reaches about four times as far. It is coded short. The Atlas's stomp is coded long already. Units: `pa.shared.manhattan`, `pa.shared.atlas`.
- *Fix:* Band such a blast by the distance at which it hurts. The Manhattan goes from short to long. The Atlas stays long. *Alternative:* Always short or melee for a blast around the unit.
- *Raised by* b13.

**167. Shooting down missiles to protect allies**

- *Rule:* The interceptor armour model protects only the unit that carries it.
- *Problem:* The Shroud and Gil-E stop shots aimed at others. R3 item 51 is close to this. Units: `hw2.banished.shroud`, `pa.shared.gil-e`.
- *Fix:* Keep the model and add a passive with a new pattern, intercept for allies. Gil-E gains the passive and the Shroud links the pattern. *Alternative:* Widen the armour model to cover allies.
- *Raised by* b10, b12.

**168. Immune to one of two pulls**

- *Rule:* An `immune:` link names a damage type, a pattern or a way of moving that does nothing to the unit.
- *Problem:* Nine units are marked immune to being pulled. On eight of them the Phoenix's lift fails but the Viper's pull works; on the Siege Tank it is the other way round. Five of the nine then list the same pull under what beats them. Units: `sc2.terran.thor`, `sc2.terran.battlecruiser`, `sc2.zerg.brood-lord`, `sc2.protoss.tempest`, `sc2.protoss.carrier`; also Siege Tank, Ultralisk, Archon and Colossus.
- *Fix:* Do not use `immune:` for a pattern when another ability of that pattern works on the unit. Say it in the reason of another strength. The nine lose the link. The Mothership shrugs off both and keeps it. Do the same for the four units marked immune to built cover. *Alternative:* Keep the link and name the exception in its reason, as coded.
- *Raised by* j04, j05, j16, j22, the merge, the pattern phase.

**169. "Countered by" names a job that is not why the enemy wins**

- *Rule:* When the sources do not say what decides a matchup and the other unit is not coded, the entry links to that unit's job.
- *Problem:* The Ravager is "countered by" anti-armour, though its own reason says the bonus does not work on it. The Ghost's entry has the same fault. Units: `sc2.zerg.ravager`, `sc2.terran.ghost`.
- *Fix:* Use the job only when that job's strength works on this unit. Otherwise name the units. The Ravager drops the entry. The Ghost's entry names its units; the list's own idea (medium armour or more) is wrong, as the Marauder is coded light. *Alternative:* Keep the fallback as a simple rule with some noise.
- *Raised by* j10.

**170. Eight pairs of look-alike patterns can land on one card**

- *Rule:* The generator keeps a list of look-alike pairs that one card may not hold together. It has 35 pairs. You confirm what goes on it.
- *Problem:* Eight pairs are missing. In each, two patterns hold the same play under two names:
  - the bomb you steer (`steer-delayed-blast`, drive-and-detonate) and the remote bomb of `self-destruct`;
  - feeding on your own side (`consume-ally-for-energy`, feed-on-minion) and feeding the caster (`sacrifice-for-allies`, feed-the-caster);
  - one heavy shot paid from stored energy: `fuel-weapon-with-energy` (whole-bar-shot) and `fire-power-shot` (stored-energy-shot);
  - a harmless beam held on an enemy so that the team hurts it more: `mark-target` (designator) and `switch-weapon-mode` (painter-mode);
  - a barrier that burns the building material you carry: `drain-team-funds` (paid-barrier) and `gather-resources` (spend-the-haul);
  - a beam from orbit that you steer: `drain-team-funds` (steered-field) and `steer-orbital-beam`;
  - strength taken from an enemy on a line: `drain-health` (steal-strength) and `tether-to-target` (power-link);
  - a cloak: `drain-team-funds` (paid-cloak) and `cloak`. This one is a repeat, the seven others are the same play.
- *Fix:* Add all eight. No unit changes. They seldom meet by chance, but a player who locks parts can get each of them today. *Alternative:* Add only the ones you see as the same play.
- *Raised by* the pattern phase, the final review.

### Low: short items

**171. Psionic means two things**

- *Rule and problem:* Our word means powers of the mind, and machines without a crew are immune. In StarCraft, psionic attacks wound machines and buildings. Units: `sc2.protoss.high-templar`, `sc2.protoss.archon`, `sc2.protoss.sentry`, `sc2.terran.raven`.
- *Fix:* Say that the word covers powers of the mind only, and that a psychic blast that does damage is coded by how it behaves. No coded value changes.
- *Raised by* j03, j19.

**172. A speed boost that costs something has two patterns**

- *Rule and problem:* The boost trait asks for the dash pattern. The abilities rule sends a boost with a cost to `overclock-self`. This is R1 item 58 (the Kirov), still open. Charge also needs an enemy to run at, though boost is "usable anywhere". Units: `sc2.terran.marine`, `sc2.terran.marauder`, `sc2.protoss.zealot`, `mechwarrior.clan.executioner`.
- *Fix:* Let a boost with a cost keep the trait and link `overclock-self`. Drop "usable anywhere". No coded value changes; the fit notes go.
- *Raised by* b19, j01, the merge, the consistency check.

**173. Damage along a line: splash, pierce or both?**

- *Rule and problem:* The Hellion's flame line and the Lurker's spikes carry both traits. The Colossus's sweep carries only splash. One list would take pierce off the Hellion. Units: `sc2.terran.hellion`, `sc2.zerg.lurker`, `sc2.protoss.colossus`.
- *Fix:* Say: a line that runs away from the gun takes both, a sweep across takes splash. No coded value changes. Hitting four targets at once (`sc2.protoss.mothership`) stays in the summary.
- *Raised by* j02, j22, j24, the merge.

**174. Aim when a page says where the gun sits but not how it turns**

- *Rule and problem:* Mounts are our own proposals, and the rule names no arms or backs of walkers. Units: `sc2.terran.viking`, `sc2.terran.thor`, `sc2.protoss.stalker`, `sc2.terran.widow-mine`.
- *Fix:* Say: an arm or nose gun is body aim (the unit must face its target), a gun on a walker's back takes the family default, and a unit that is itself the planted gun is auto-target. The Viking's walker gun goes from free aim to body aim, the Stalker's from body aim to free aim.
- *Raised by* j04, j05, j18.

**175. A cooldown figure that is not the real wait**

- *Rule and problem:* Some figures are no longer than the button's own cast, so they band as "spammable". Others are the time to build one more drone. Units: `sc2.terran.ghost`, `sc2.zerg.viper`, `sc2.protoss.sentry`, `sc2.protoss.carrier`.
- *Fix:* Leave the band out when the figure is no longer than the cast or channel, or is a build time for paid stock. Ghost's aimed shot and Viper's Consume lose "spammable". The Sentry and the Carrier stay.
- *Raised by* j03, j12, j13, j19, j25, the merge.

**176. Burrowing: when it is a mode, and which patterns it links**

- *Rule and problem:* No rule names burrowing as a mode. The Lurker links burrow and deploy; the Widow Mine links burrow and mines. Units: `sc2.zerg.lurker`, `sc2.terran.widow-mine`, `sc2.zerg.roach`, `sc2.zerg.overlord`.
- *Fix:* Say: a unit's own burrow button brings a burrowed mode. A unit that burrows to use its gun links both patterns, a mine does not. A deploy button that changes neither form nor movement needs no mode. No coded value changes.
- *Raised by* j11, j12, j13.

**177. Spreading creep is engineer on one unit and buffer on the other**

- *Rule and problem:* The Queen plants a tumour (read as a structure); the Overlord drips creep (read as a boost). The batch note settles it that way, but the play is the same. Units: `sc2.zerg.queen`, `sc2.zerg.overlord`.
- *Fix:* Say that creep is buffer on both. The Queen's second role engineer becomes buffer. *Alternative:* keep both as coded.
- *Raised by* j12.

**178. A button that appears when a building stands**

- *Rule and problem:* Nothing is bought, so neither innate nor upgrade fits. Units: `sc2.terran.hellion`, `sc2.terran.ghost`.
- *Fix:* Say it is innate, with the building named in the summary, as coded.
- *Raised by* j02.

**179. Research that adds an effect to the stock weapon**

- *Rule and problem:* Is a researched slow a second weapon entry or a trait on the first? Units: `sc2.terran.marauder`.
- *Fix:* Say it is a second entry in the acquired slot, as coded.
- *Raised by* j01.

**180. A key movement trait with no key**

- *Rule and problem:* The Reaper jumps cliffs by itself, but leap is a trait that asks for a button. Units: `sc2.terran.reaper`.
- *Fix:* Say: record the trait and a passive ability with the pattern, as coded.
- *Raised by* j02.

**181. Transport room counted in slots**

- *Rule and problem:* One rider takes one to eight slots, but the field holds one number of seats. Units: `sc2.terran.medivac`, `sc2.zerg.overlord`.
- *Fix:* Say that the field holds the slot count and the notes give the rider sizes, as coded.
- *Raised by* j07.

**182. A timed aim that damage breaks**

- *Rule and problem:* It ends by itself, like an active ability, and can be broken, like a channel. Units: `sc2.terran.ghost`.
- *Fix:* Say that an action broken by damage, moving or an order is a channel, as coded.
- *Raised by* j03.

**183. A speed just over the edge is rounded down onto it**

- *Rule and problem:* The Cyclone is a hair over the fast edge. Rounding puts it on the edge, and an edge goes to medium. Units: `sc2.terran.cyclone`.
- *Fix:* Band the figure before rounding. The Cyclone goes from medium to fast. Its role does not change.
- *Raised by* j05.

**184. A switch that only changes what the unit attacks by itself**

- *Rule and problem:* For a player who aims, it is an empty key. The batch kept it as an ability. Units: `sc2.zerg.baneling`.
- *Fix:* Leave such a switch out. The Baneling loses one ability and its fit note.
- *Raised by* j09.

**185. A weapon that is only switched on and off**

- *Rule and problem:* The Oracle's beam replaces nothing, but links the pattern for swapping weapons. Units: `sc2.protoss.oracle`.
- *Fix:* Say that this is no swap. The Oracle loses `switch-weapon-mode` on both halves.
- *Raised by* j24, the pattern phase.

**186. A role label quoted inside a wiki sentence**

- *Rule and problem:* The wiki quotes one role word and points to an old official page that nobody can open. Units: `sc2.terran.widow-mine`.
- *Fix:* Say that it counts only when the official page can be read, as coded.
- *Raised by* j04.

**187. A gun called both automatic and sniper**

- *Rule and problem:* Story text says the Ghost's rifle does both. Units: `sc2.terran.ghost`.
- *Fix:* Say that the words must speak of the attack that is coded. It stays small arms.
- *Raised by* j03.

**188. A mode cannot change what a unit is made of**

- *Rule and problem:* In its Hellbat form the Hellion also counts as living, so healers work on it. Units: `sc2.terran.hellion`.
- *Fix:* Keep one nature per unit and say this in the mode's summary, as coded.
- *Raised by* j02.

**189. A ground unit so tall that anti-air weapons hit it**

- *Rule and problem:* No field can say so. Units: `sc2.protoss.colossus`, `sc2.zerg.corruptor`, `sc2.terran.viking`, `sc2.protoss.phoenix`.
- *Fix:* Say that one such unit adds no target kind to the weapons. It stays in the matchups, as coded.
- *Raised by* j15, j22.

**190. Scouting with a false copy**

- *Rule and problem:* Scout's test would accept a decoy, but its tie-break does not name one. Units: `sc2.protoss.sentry`, `sc2.protoss.adept`.
- *Fix:* Say that a decoy or sent image is no information part, as coded.
- *Raised by* j17, j19.

**191. A weapon that only the game data shows**

- *Rule and problem:* The Methane Wagon has a weak gun that no page names. Units: `hw2.yapyap.methane-wagon`.
- *Fix:* Record only named or described weapons, as coded.
- *Raised by* b10.

**192. Pictures as evidence**

- *Rule and problem:* Coders used pictures for shape and gun placement. No rule covers it. Units: `pa.shared.bluehawk`, `pa.shared.atlas`, `pa.shared.gil-e`, `pa.shared.manhattan`.
- *Fix:* Say that a picture on a cited page counts for what it plainly shows, with an uncertain note. No coded value changes.
- *Raised by* b10, b12, b13.

**193. Heroes that are bought again die in two ways**

- *Rule and problem:* Jerome respawns, but the Cyclops hero and the Prophet bail out, because they are crewed machines. Units: `hw2.cutter.jerome-092`, `hw2.kinsano.kinsanos-cyclops`, `hw1.prophet-of-regret.prophet-of-regret`.
- *Fix:* A hero that can be bought again takes respawn. The last two change.
- *Raised by* b06.

**194. A missile that is weak up close, but not harmless**

- *Rule and problem:* The min-range trait asks for a dead zone. The Dire Wolf's missiles only do less. Units: `mechwarrior.clan.dire-wolf`.
- *Fix:* Let the trait cover a weak zone. The Dire Wolf gains it. *Alternative:* only a true dead zone, as coded.
- *Raised by* b19.

**195. Weapon effects with no trait**

- *Rule and problem:* Healing on a kill, weakening a target and heating a target have no word. Units: `hw1.arbiter.arbiter`, `hw2.colony.hunter-captain`, `mechwarrior.inner-sphere.firestarter`.
- *Fix:* Keep them as fit notes until more units have them.
- *Raised by* b02, b09, b17.

**196. Matchups that no link can say**

- *Rule and problem:* There is no link for a family of units (Grunts), a lost limb or bare fists. Units: `hw2.yapyap.methane-wagon`, `mechwarrior.liao.raven`, `mechwarrior.inner-sphere.atlas`.
- *Fix:* Keep them in the reasons, as coded. A link for unit families is the one worth adding later.
- *Raised by* b10, b16, b20, b21.

**197. Range words about another copy of the weapon**

- *Rule and problem:* A text may compare another unit's copy, or all of a unit's weapons at once. Units: `mechwarrior.clan.elemental`, `hw2.banished.scarab`.
- *Fix:* Such words count only when both copies have the same figures, as target labels do. No coded value changes.
- *Raised by* b08, b18.

**198. A thin page from a second site pushes out a useful one**

- *Rule and problem:* The rule prefers a second site to a third page of the first. That can drop a page that names a matchup. Units: `hw2.cutter.jerome-092`, `hw2.kinsano.kinsanos-cyclops`.
- *Fix:* Apply the preference only when the second site says more than a line or two.
- *Raised by* b06.

**199. No place for a note on the whole unit**

- *Rule and problem:* Some facts belong to no field. R3 item 109 is close. Units: `hw2.cutter.jerome-092`, `mechwarrior.inner-sphere.atlas`.
- *Fix:* Add one optional note field to the unit.
- *Raised by* b06, b20.

**200. No target kind for space**

- *Rule and problem:* Some weapons reach units in orbit. Units: `pa.shared.bluehawk`, `pa.shared.atlas`.
- *Fix:* Leave it in fit notes. The game we build has no such layer.
- *Raised by* b12, b13.

**201. A stomp that shakes the ground has no family**

- *Rule and problem:* Sonic was used, but its text speaks of sound that pushes. Units: `pa.shared.atlas`.
- *Fix:* Add ground shock waves to sonic's text. No coded value changes.
- *Raised by* b13.

**202. A hazard that the player steers**

- *Rule and problem:* Area denial needs something that stays on the ground. This one moves with its owner's aim. Units: `hw1.brute-chieftain.brute-chieftain`.
- *Fix:* Say that it counts, as coded. *Alternative:* it does not, and the Chieftain loses area denial.
- *Raised by* b02.

**203. A bought form that never changes back**

- *Rule and problem:* Is it a mode or an upgrade? Units: `hw1.prophet-of-regret.prophet-of-regret`.
- *Fix:* Say that a new form is a mode even when it is permanent, as coded.
- *Raised by* b03.

**204. A main turret that turns almost all the way**

- *Rule and problem:* The Kaiju's guns cover about three quarters of the circle and are coded as a limited arc. Units: `pa.shared.kaiju`.
- *Fix:* Three quarters or more counts as a turret. The Kaiju goes from limited arc to slow turret.
- *Raised by* b15.

**205. "Boats" are light, but a warship is not**

- *Rule and problem:* The armour examples put boats with light machines. Units: `pa.shared.kaiju`.
- *Fix:* Say that it means small boats. No coded value changes.
- *Raised by* b15.

**206. Three resources, room for two**

- *Rule and problem:* The Phoenix Hawk uses heat, fuel and ammunition. Nothing ranks them. Units: `mechwarrior.inner-sphere.phoenix-hawk-lam`.
- *Fix:* Rank heat, then ammunition, then fuel. Fuel drops out and limited ammo comes in.
- *Raised by* b18.

**207. A jammer that hides only partly**

- *Rule and problem:* The trait says it hides the unit and its allies. Units: `mechwarrior.liao.raven`.
- *Fix:* Say that partial hiding counts, as coded.
- *Raised by* b16.

## Open, for Mustafa: R3 items that R4 adds to

You have not decided these yet. Each entry says what R4 adds, and whether the fix proposed in R3 still holds.

**R3 item 1. Sizes**

- *R4 adds:* StarCraft II animals between one and two soldiers wide, fliers with no footprint, the game's own size tag (Massive), and game data whose model box and collision circle disagree. Units: `sc2.zerg.queen`, `sc2.zerg.overlord`, `sc2.protoss.immortal`, `sc2.protoss.colossus`, `pa.shared.kaiju` and others.
- *R3's fix:* It holds but needs more: under one and a half soldiers wide is small, up to three is medium; the soldier test comes before the tank test; a flier is at least medium; a size tag that the game notes map counts as an example; when two examples fit, the footprint decides; "twice" means twice as long or wide, measured on the model. The seat clause must give way to item 155.
- *Effect:* No coded value changes. The batch already reads sizes this way.
- *Raised by* b12, b13, b14, b15, j05, j08, j12, j13, j16, j17, j20, j21, j22.

**R3 item 2. Speed lists of the movement types**

- *R4 adds:* Slow and very slow hovering fliers below tier 3, very slow creatures on foot, and a very slow hover warship. Units: `sc2.zerg.queen`, `sc2.zerg.overlord`, `sc2.zerg.overseer`, `sc2.protoss.observer`, `pa.shared.kaiju` and others.
- *R3's fix:* It must change. It allows slow hovering flight only from tier 3, and very slow on foot only for power suits. That is too narrow. Allow slow and very slow hovering flight at any tier, very slow on foot for any body, and very slow for hover.
- *Effect:* About ten atypical notes go. No coded value changes.
- *Raised by* b12, b18, j08, j12, the merge.

**R3 item 3. Damage lists of the weapon families**

- *R4 adds:* The Carrier's drones fire energy, but a drone launcher cannot do energy damage. The sieged Siege Tank has a bonus against armour, but artillery cannot be armour-piercing. Units: `sc2.protoss.carrier`, `sc2.terran.siege-tank`.
- *R3's fix:* It must grow: energy for drone launchers (decided by what the drones fire) and armour-piercing for artillery.
- *Effect:* The Carrier goes from explosive to energy. The siege gun goes from explosive to armour-piercing.
- *Raised by* j04, j25.

**R3 item 4. Which official text gives a role**

- *R4 adds:* The same question for the main role: do design notes, old previews or notes on one button count? And official words that only an upgrade makes true. Units: `sc2.protoss.oracle`, `sc2.protoss.sentry`, `hw2.cutter.jerome-092`.
- *R3's fix:* It holds for second roles. Add for the main role: the type line, else the game's one-line text, else a design note on the released unit that names its whole job. And official words may rank a role at step 5 when only an upgrade meets the test.
- *Effect:* No StarCraft II value changes. Jerome's second roles change, see item 144.
- *Raised by* b06, j19, j23, j24, the consistency check.

**R3 item 5. What a harmless unit may list as countered**

- *R4 adds:* The Overlord can sit on a spot so that nothing can be built there. Units: `sc2.zerg.overlord`.
- *R3's fix:* It holds. Add that blocking a spot is not foiling a unit.
- *Effect:* No coded value changes.
- *Raised by* j12.

**R3 item 8. Confidence**

- *R4 adds:* A guide by the maker, clashes between a word and a figure, and a level that turns on which page happens to quote the game. Units: `sc2.terran.marine`, `sc2.protoss.high-templar`, `hw1.arbiter.arbiter`, `hw1.covenant.vampire`, `hw2.colony.skitterer`, `mechwarrior.inner-sphere.firestarter`.
- *R3's fix:* It holds for the guide. Its second option alone does not help the Halo Wars units; take the third too, so that data the game notes name settles a clash. For official lines on a page that is read but not cited, cite the shared page rather than loosen the rule.
- *Effect:* The Marine stays medium. Levels of up to four units outside StarCraft II may change.
- *Raised by* b04, b05, b21, j01, j19, j25, the merge, the consistency check.

**R3 item 9. Buttons that hurt an area**

- *R4 adds:* Psionic Storm is an area blast that must be researched. Units: `sc2.protoss.high-templar`.
- *R3's fix:* It holds. Say that a researched button is read the same way at step 5.
- *Effect:* None now, as both places are full.
- *Raised by* j19.

**R3 item 10. A role's own test shuts out the job the sources give**

- *R4 adds:* The game types the Skitterer as a scout, but it has neither the speed nor the sight, so it is Frontline assault. Nine other units lost raider, support, scout or an anti role the same way. Units: `hw2.colony.skitterer`, `hw1.brute-chieftain.brute-chieftain`, `hw2.unsc.jackrabbit`, `pa.shared.locusts`, `sc2.terran.ghost` and others.
- *R3's fix:* Mostly. Keep the tests and the fit notes, but let an official type line meet scout's test.
- *Effect:* The Skitterer's main role goes from assault to scout. The others stay. (Raider without speed is item 136, stuns on buttons are item 144.)
- *Raised by* b02, b06, b07, b15, b21, j03, j05, j06, j08, j12.

**R3 item 11. Body plans that are missing**

- *R4 adds:* Four huge hovering warships and five smaller craft are coded as helicopters or saucers; a closed buggy and a floating throne fit badly. Units: `sc2.terran.battlecruiser`, `sc2.protoss.carrier`, `sc2.protoss.phoenix`, `sc2.terran.hellion`, `hw1.prophet-of-regret.prophet-of-regret` and others.
- *R3's fix:* It holds if the floating hull takes hover and hovering flight and every size from medium to huge, if a closed armoured car is its own plan, and if an open mount may be aimed by turning the body.
- *Effect:* Up to nine hovering units and the Hellion change body plan. Five atypical notes go. New cards can roll the new plans.
- *Raised by* b01, b05, b13, b15, b18, j02, j08, j22, j23, j24, j25, the merge.

**R3 item 12. A link that needs two things at once**

- *R4 adds:* Matchups that turn on slow armoured fliers or light fliers, and on a game tag such as Armored. Units: `sc2.zerg.mutalisk`, `sc2.zerg.corruptor`, `sc2.protoss.phoenix`, `sc2.protoss.tempest`.
- *R3's fix:* It holds for the fliers. For a game tag, write the nearest armour or size link and name the tag in the reason, as coded.
- *Effect:* Flier entries on these four gain a second half.
- *Raised by* j15, j17, j25.

**R3 item 15. Infiltrator: a role that an official line names but the unit does not do** (high)

- *R4 adds:* The Ghost's official line speaks of getting in unseen to kill. The merge read that as infiltrator, which means spying, theft or sabotage. The list called this new, but it is this item. Units: `sc2.terran.ghost`.
- *R3's fix:* It holds and settles it: a role named at step 1 must also fit its own description.
- *Effect:* The Ghost's main role goes from infiltrator to anti-infantry. Second roles become [disabler, scout]. *Alternative:* the official word always wins, and the Ghost stays.
- *Raised by* the merge.

**R3 item 16. Do several guns fire at once?**

- *R4 adds:* Units with several turrets count as one-person units because no page says otherwise. Units: `hw2.johnson.colossus`, `hw1.cutter.elephant`, `hw2.banished.scarab`.
- *R3's fix:* It holds. Add that copies of one gun count as one weapon.
- *Effect:* The Halo Wars 2 Colossus may move from solo to driver and gunner.
- *Raised by* b01, b07, b08.

**R3 item 17. Armed units whose job is a button** (high)

- *R4 adds:* Three casters, a buried mine, a healer and a barracks on tracks. All six are Frontline assault only because they have a gun. The Methane Wagon would join them if its weak gun were recorded. Units: `sc2.protoss.sentry`, `sc2.protoss.high-templar`, `sc2.protoss.mothership`, `sc2.terran.widow-mine`, `sc2.zerg.queen`, `hw1.cutter.elephant`, `hw2.yapyap.methane-wagon`.
- *R3's fix:* It must change. It opens step 2 only when the gun merely defends the unit; the Mothership's do more. Say: open step 2 when the sources give the unit's job through buttons every copy has and not through its gun, however strong the gun. Add: or when its only weapon works while it lies hidden.
- *Effect:* Sentry to area denial, buffer second. High Templar to disabler, area denial second. Mothership to area denial or buffer. Widow Mine to area denial, anti-infantry second. Elephant to engineer (see item 146). The lists disagree on the Queen: support, or assault as now because it is also sent to fight. That is your call; I would take support.
- *Raised by* b01, b10, j04, j12, j19.

**R3 item 18. Mark for a tag that only helps missiles lock**

- *R4 adds:* The MechWarrior Raven's marker beacon. Units: `mechwarrior.liao.raven`.
- *R3's fix:* It holds.
- *Effect:* No coded value changes.
- *Raised by* b16.

**R3 item 20. Things that fight on their own**

- *R4 adds:* The Brood Lord throws living creatures. Its body, a creature, may not carry a weapon that aims itself. The list called this new. Units: `sc2.zerg.brood-lord`, `sc2.protoss.carrier`.
- *R3's fix:* It holds if auto-target is allowed on the creature body, marked rare.
- *Effect:* One atypical note goes.
- *Raised by* j16, the merge.

**R3 item 23. Parts that only come later**

- *R4 adds:* Research and bought upgrades that give a movement trait, a weapon trait or a shield. Ten StarCraft II units carry such a trait. Units: `sc2.terran.marine`, `sc2.zerg.roach`, `sc2.protoss.stalker`, `hw1.covenant.vampire` and others.
- *R3's fix:* It must cover research and upgrades, not only veterans: list a movement trait on a key whatever gives the key, and say in the notes what it needs. Other upgrade parts go in notes.
- *Effect:* No StarCraft II value changes. The Vampire's stasis button gains `upgrade-in-field`.
- *Raised by* b02, b04, b05, j10, j11, j14, j17, the merge, the consistency check.

**R3 item 24. An official line that names two roles without a target** (high)

- *R4 adds:* A maker's note names the Oracle as a raider and then as a scout. Neither role has a target, so step 4 makes it anti-infantry, a role nobody names. Units: `sc2.protoss.oracle`, `sc2.terran.medivac`.
- *R3's fix:* It holds for the Oracle: take the first role named. But as written it also turns the Medivac from support to transport, because its line names the dropship first. Add: unless the unit's main button does one of the named jobs (item 148).
- *Effect:* The Oracle's main role goes from anti-infantry to raider, with [scout, disabler] second. With the added words the Medivac stays.
- *Raised by* j24.

**R3 item 26. Passive perks and helpers as a source of roles**

- *R4 adds:* A passive income gives the Icarus no role. Units: `pa.shared.icarus`, `pa.shared.commander`.
- *R3's fix:* It holds.
- *Effect:* The Icarus gains logistics. With R3 item 44 it loses raider, so its second roles become [logistics].
- *Raised by* b14.

**R3 item 27. Which roles a weapon gives when it hits only fliers, or hits an area** (high)

- *R4 adds:* Missiles that hit only fliers. By the letter, those of the Thor and the Liberator give anti-infantry because they splash, and the Viking's give anti-armour. Units: `sc2.terran.viking`, `sc2.terran.thor`, `sc2.terran.liberator`, `hw1.covenant.hunter`.
- *R3's fix:* It holds for the Hunter. For the others add: a weapon that can hit only fliers gives anti-air and no other role, and at step 4 it counts as the largest bonus.
- *Effect:* The Viking loses anti-armour and has no second role. Thor, Liberator and Hunter stay as coded, now by rule.
- *Raised by* b05, j05, j06.

**R3 item 28. Roles from upgrades**

- *R4 adds:* A research that only adds speed gives raider. Units: `sc2.zerg.zergling`, `sc2.terran.banshee`.
- *R3's fix:* It holds. Add that a speed research counts when a cited source shows the unit doing that job.
- *Effect:* No coded value changes.
- *Raised by* j07, j09.

**R3 item 33. Price of a unit nobody buys**

- *R4 adds:* The Commander. Units: `pa.shared.commander`.
- *R3's fix:* It holds.
- *Effect:* As item 33 says.
- *Raised by* b11.

**R3 item 36. A paragraph in an article about several units**

- *R4 adds:* News articles that give each ship its own paragraph. Units: `sc2.protoss.phoenix`.
- *R3's fix:* It speaks of patch notes only. Decide articles the same way.
- *Effect:* No level changes.
- *Raised by* j16, j23.

**R3 item 39. Guns that face another way**

- *R4 adds:* Rear lasers that share an entry with front ones. Units: `mechwarrior.inner-sphere.atlas`, `mechwarrior.inner-sphere.firestarter`.
- *R3's fix:* It has no case for the rear. Name rear guns in the summary, as coded.
- *Effect:* No coded value changes.
- *Raised by* b17, b20.

**R3 item 44. Second roles that rest on one figure** (high)

- *R4 adds:* Long sight or a radar alone makes scouts of titans and of a walking bomb. Speed alone makes a raider of an air fighter. Armour and reach alone make Frontline assault of units that must stay behind others. Units: `pa.shared.atlas`, `pa.shared.kaiju`, `pa.shared.manhattan`, `pa.shared.icarus`, `mechwarrior.inner-sphere.firestarter`, `sc2.protoss.colossus`, `sc2.protoss.void-ray`.
- *R3's fix:* It must grow. It covers bombers only. At step 4: scout only for units with no, light or medium armour; raider only when the main gun can hit the ground; assault only for ground units, and not when the sources keep the unit behind others or call it weak against its bigger rivals.
- *Effect:* Atlas, Kaiju and Manhattan lose scout. The Icarus loses raider. Firestarter, Colossus and Void Ray lose assault. Of the older units, the Generals Overlord loses scout and the Kirov loses assault.
- *Raised by* b13, b14, b17, j22, the consistency check.

**R3 item 47. Off-screen for a gun on a unit that sees badly**

- *R4 adds:* Direct guns that count as off-screen, which would mean they need a spotter. Units: `sc2.terran.liberator`, `hw1.cutter.elephant`, `hw1.covenant.vampire`.
- *R3's fix:* Its main fix does nothing for Halo Wars. Take its *alternative* instead: the sight test is only for lobbed, launched or guided weapons.
- *Effect:* The guns of these three go from off-screen to long. So do those of the Tempest, the Halo Wars 2 Colossus and the RA1 Yak. Item 135 is worded so that this does no harm.
- *Raised by* b01, b04, j06.

**R3 item 50. A unit that must stop to fire**

- *R4 adds:* The Hellion must stop to use its flame, as most units of such games do. Units: `sc2.terran.hellion`.
- *R3's fix:* It holds. Say that its new trait is for a real set-up step only.
- *Effect:* No coded value changes. A fit note goes.
- *Raised by* j02.

**R3 item 53. Planting itself to see further**

- *R4 adds:* Two scouts whose planted mode only widens their sight. Units: `sc2.protoss.observer`, `sc2.zerg.overseer`.
- *R3's fix:* It holds. Add "or does better, such as seeing further".
- *Effect:* No coded value changes.
- *Raised by* j14, j21, the merge.

**R3 item 57. Reach of a drone weapon**

- *R4 adds:* The Carrier's drones chase past the launch reach, and the Mutalisk's shot bounces on. Units: `sc2.protoss.carrier`, `sc2.zerg.brood-lord`, `sc2.zerg.mutalisk`.
- *R3's fix:* It must change. Leash plus gun would make the Carrier off-screen. Count how far the unit can start an attack; a chase or a bounce never counts.
- *Effect:* No coded value changes.
- *Raised by* j15, j25.

**R3 item 60. Grenades**

- *R4 adds:* Launchers that fire grenades straight. Units: `sc2.terran.marauder`, `hw2.unsc.jackrabbit`.
- *R3's fix:* It covers thrown grenades only. Say what a launcher is: a heavy shell fired straight is a cannon, a small fragment grenade is explosives with projectile delivery.
- *Effect:* No coded value changes. The Jackrabbit's atypical note goes.
- *Raised by* b07, j01.

**R3 item 63. Breaking buildings up close**

- *R4 adds:* Five more units whose best target is a building. Units: `sc2.zerg.baneling`, `sc2.zerg.corruptor`, `hw1.forge.cyclops`, `hw2.kinsano.kinsanos-cyclops`, `hw2.banished.scarab`.
- *R3's fix:* It holds: an anti-structure role. The list for the second half also wants a weapon trait; I would wait with that.
- *Effect:* Baneling, Corruptor and the Forge Cyclops can take the new role. The other two have both places full, so list order decides.
- *Raised by* b01, b06, b08, j09, j15.

**R3 item 67. Weapon family when nobody says what is fired**

- *R4 adds:* Shots that only the wiki describes. Units: `sc2.terran.thor`, `sc2.terran.liberator`, `sc2.terran.viking`, `sc2.zerg.ravager`.
- *R3's fix:* It needs an order: any source's plain word for the shot decides; without one, a single heavy shot is a cannon and a rotary gun is a machine gun.
- *Effect:* No coded value changes.
- *Raised by* j05, j06.

**R3 item 70. Siege from a button** (high)

- *R4 adds:* The Ravager lobs a strike from afar on a button, and has a gun too. The Swarm Host sends out attackers from afar and has no gun. The Disruptor steers a blast. Units: `sc2.zerg.ravager`, `sc2.zerg.swarm-host`, `sc2.protoss.disruptor`.
- *R3's fix:* Its text can be read to cover the Ravager, but says nothing about released attackers. Add: a button every copy has counts when it hits an area from long range, or releases attackers or a delayed blast at long range. A strike that is bought each time does not.
- *Effect:* The Swarm Host's main role goes from area denial to siege. The Ravager gains siege second; it becomes the main role if the game's own line, saved but not cited, is accepted. The Disruptor stays, as no source gives a long reach.
- *Raised by* j03, j10, j14, j22.

**R3 item 71. A unit that has no weapon until it deploys**

- *R4 adds:* Four units have no main weapon, though the role steps read one. The batch reads this in two ways. The Oracle and the Widow Mine take the weapon of their other mode as the main one; the Elephant takes none. (For the Lurker both readings give siege.) Units: `sc2.terran.widow-mine`, `sc2.zerg.lurker`, `sc2.protoss.oracle`, `hw1.cutter.elephant`.
- *R3's fix:* It does not fit. Keep the slots as coded, and choose one reading for all.
- *Effect:* If the role steps read the weapon of the fighting mode, only the Elephant changes: from assault to anti-air, by a data bonus (item 138 bears on that). If they read none, only the Oracle changes: it loses the step that made it anti-infantry. I advise the first. *Alternative:* make that weapon primary, marked with its mode.
- *Raised by* b01, j04, j24, the merge.

**R3 item 72. Same name in unrelated games**

- *R4 adds:* Marine, Banshee and Atlas. Units: `sc2.terran.marine`, `sc2.terran.banshee`, `pa.shared.atlas`, `mechwarrior.inner-sphere.atlas`.
- *R3's fix:* It holds.
- *Effect:* No coded value changes.
- *Raised by* b13, j01, j07.

**R3 item 76. Size of a second form**

- *R4 adds:* One footprint is given for both forms. Units: `sc2.terran.viking`, `sc2.terran.hellion`.
- *R3's fix:* It holds. Add that one footprint for both forms keeps the base size.
- *Effect:* No coded value changes.
- *Raised by* j06.

**R3 item 79. Immune to a slow or a stun**

- *R4 adds:* Massive units ignore some slows. Units: `sc2.terran.thor`, `sc2.zerg.ultralisk`, `sc2.protoss.colossus`.
- *R3's fix:* It holds: let `immune:` take a status such as slow.
- *Effect:* The Thor's `size:huge` strength becomes `immune:slow`. The others may follow.
- *Raised by* j05, j16, j22, the merge, the pattern phase.

## Open, for the batch

These change only the game notes, the patterns or the unit data. No rule changes.

**208. Long-range missile racks cannot hit soldiers, buildings or helicopters** (high)

- *Rule:* A lock-on weapon lists only what it can lock onto, unless a source says that it also fires without a lock.
- *Problem:* The racks of two 'Mechs list only vehicles and ships. For the Catapult this is the main weapon. The Dire Wolf had the same gap until the merge: the manual of MechWarrior 5: Clans ties a lock to any enemy, so its rack now also lists soldiers and low fliers. The two others are not in that game. Units: `mechwarrior.liao.catapult`, `mechwarrior.inner-sphere.atlas`.
- *Fix:* Find one source for MechWarrior Online that says these racks fire without a lock, or lock onto more than 'Mechs and vehicles. Nobody has found one yet. *Alternative:* a rule change for you: a lock-on weapon that can also be aimed by hand lists targets by its family.
- *Raised by* b16, b19, b20.

**210. Pattern texts to mend at the next pattern pass**

- *Rule:* A link needs a pattern whose summary gives the same play.
- *Problem:* Six texts do not quite match the units they are linked to. Units: `sc2.zerg.baneling`, `sc2.terran.raven`, `sc2.zerg.viper`, `sc2.zerg.ravager`, `sc2.protoss.carrier`, `sc2.protoss.mothership`.
- *Fix:* Widen `lay-mines` (a buried bomb that is used up), `disable-machine` (also locks living casters), `infest-vehicle` (thrown onto fliers), `bombard-area` (also breaks barriers), `launch-drones` (rebuilding lost drones) and `cloak` (a field that moves). No unit changes.
- *Raised by* j03, j09, j10, j13, j24, j25.

**211. Immunities listed on fliers that never meet them**

- *Rule:* The StarCraft II note asks every Massive unit to list its immunities.
- *Problem:* Force Field, the lifting beam and the Marauder's slow are for ground units. On a flier they say nothing. Units: `sc2.terran.battlecruiser`, `sc2.zerg.brood-lord`, `sc2.protoss.tempest`, `sc2.protoss.carrier`, `sc2.protoss.mothership`.
- *Fix:* Limit the note to ground units. The first four lose the pull immunity (item 168 removes it too). The Mothership keeps it, because the Viper's pull fails on it.
- *Raised by* j08.

**212. The official role list for 'Mechs could not be opened**

- *Rule:* Step 1 reads the official role line. For MechWarrior that is the Master Unit List.
- *Problem:* The site refused the page reader on 11 November and again on 24 December 2026, so every 'Mech was coded from later steps. Units: `mechwarrior.liao.raven`, `mechwarrior.liao.catapult` and the other 'Mechs.
- *Fix:* Someone opens it once in a browser and writes each role into the note. Only Scout and Sniper match one of our role names. The Raven may become a scout.
- *Raised by* b16, b19.

**213. Halo Wars leaders wear buggy armour**

- *Rule:* Armour comes from the game's armour map, with any step up or down that the notes name.
- *Problem:* The map makes the Arbiter and the Brute Chieftain light, though they outlast tanks. The Prophet has less health and is heavy. Units: `hw1.arbiter.arbiter`, `hw1.brute-chieftain.brute-chieftain`, `hw1.prophet-of-regret.prophet-of-regret`.
- *Fix:* Let the note step all three to medium. Two go up from light, one goes down from heavy.
- *Raised by* b02, b03.

**214. Is the old Halo Wars text table official?**

- *Rule:* The note uses that table only for buildings.
- *Problem:* The Hunter has no second role because tips in that table say soldiers beat it. Units: `hw1.covenant.hunter`.
- *Fix:* Decide it once in the note. If the tips do not count, the Hunter gains anti-infantry by its splash, unless R3 item 27 stops that. I would keep it as coded.
- *Raised by* b05.

**218. Flamers that set the ground on fire only in the tabletop game**

- *Rule:* How a 'Mech plays comes from the video games. What it carries comes from the tabletop.
- *Problem:* The Firestarter has area denial from a tabletop rule. Units: `mechwarrior.inner-sphere.firestarter`.
- *Fix:* Follow the video game: no lingering fire. The Firestarter loses the zone trait and area denial. With R3 item 44 it then has no second role.
- *Raised by* b17.

**219. Rear armour of the other 'Mechs**

- *Rule:* A 'Mech gets the directional armour model only when a cited page shows its rear as thinner than its front.
- *Problem:* Mordel.Net shows it for the Phoenix Hawk LAM, so that 'Mech has it. Nobody has looked up the seven others there. Units: `mechwarrior.inner-sphere.phoenix-hawk-lam` and the seven other 'Mechs.
- *Fix:* Read the seven readouts. Most of them will probably gain directional armour. (The four outdated lines of the game notes that stood here are corrected.)
- *Raised by* b18, b20.

**220. Do Halo Wars 2 hero upgrades reach a hero already in the field?**

- *Rule:* `upgrade-in-field` is linked only when an upgrade reaches units in the field.
- *Problem:* A page shows it for Jerome only. Units: `hw2.cutter.jerome-092`, `hw2.kinsano.kinsanos-cyclops`, `hw2.colony.hunter-captain`.
- *Fix:* Keep it as coded until a page shows the others. (The list would link all three on Jerome's page alone.)
- *Raised by* b09.

**222. Which way the Executioner's knees bend**

- *Rule:* The body list splits human-like legs from backward ones.
- *Problem:* No page read says it. Units: `mechwarrior.clan.executioner`.
- *Fix:* Keep it as a human-like 'Mech until a page says otherwise. (The Dire Wolf is settled: its torso and arms decide.)
- *Raised by* b19.

## Settled during the batch

From the records of the merge ([README.md](merge/README.md) and [README-b.md](merge/README-b.md)). Nothing to decide here.

**209. Mechanics of the second half that had no pattern**

- *Settled:* Nine new patterns, and three that were planned before, are written and linked: `ground-slam`, `ride-on-ally`, `drain-team-funds`, `earn-while-active`, `intercept-for-allies`, `double-tap-jam`, `bond-with-partner`, `steer-orbital-beam`, `lose-match-on-death`, `jam-sensors`, `drain-health` and `draw-fire`. Seven more proposals were turned down; [merge/README-b.md](merge/README-b.md) names them.
- *Effect:* Links only. Whether `lose-match-on-death` may be rolled now is a question for you in the pull request.

**215. What the Halo Wars 2 site says about a weapon**

- *Settled:* Words for an effect count, words for a bonus do not. Halopedia names the slow too.
- *Effect:* The Hunter Captain's beams gain slow, and disabler becomes a second role.

**216. A target order in the data is not a bonus**

- *Settled:* Written into the Planetary Annihilation notes. The Bluehawk stays assault, and the Gil-E lists no buildings.

**217. The Commander's gun: machine gun or cannon?**

- *Settled:* Bullets mean machine gun and shells mean cannon, as coded. It is in the notes now.

**221. Grades that appear only for Blitz**

- *Settled:* They do not count for roles, as coded. It is in the notes now.

**223. Six small readings**

- *Settled:* All stay as coded. The Colossus's view up cliffs is a fit note. The Archon records one parent's building and names the other. The Scarab's stomp is a melee weapon. The Prophet's throne is a crewed hover machine. The Locusts are one unit, not a squad. The Phoenix Hawk LAM is in neither game that a player pilots, so its pilot bails out and its jets have no wait.

**224. Which StarCraft II lines are official text**

- *Settled:* The game shows a line on every unit in its skin collection, and a wiki page copies them all. The merge counts these as official. Quote boxes from an article, a unit page or a race page count for confidence too; voice lines and the printed handbook do not.
- *Effect:* Hellion and Phoenix became raiders and the Ghost an infiltrator (R3 item 15 would undo the last). Nineteen units went from medium to high confidence. The Marine went down to medium.

**225. Patterns that were missing in StarCraft II**

- *Settled:* Twelve new patterns went into the registry, and all of them are written out now. Three requests were turned down: stalling a building, rebuilding drones and the Baneling's switch.
- *Effect:* The Infestor became a disabler and the High Templar gained disabler second.

**226. Three role changes that the check turned down**

- *Settled:* The Banshee gets no scout for its researched cloak. The Raven keeps scout as a reading of step 2. The Viking gets no assault for its walker.
- *Effect:* Item 136 would still change the Banshee's main role, for another reason.

**227. Links that named a role the other unit does not have**

- *Settled:* Sixteen findings, two of them true only in part.
- *Effect:* The links now name what the other unit does have.

## Left out

11 of the 195 items were dropped. 9 are settled by the rules or by R3 already. 2 show no problem.

| Item | Why |
| --- | --- |
| Is a one-way morph a per-life ability | Settled: the cooldown list counts an action that uses up the unit as per life |
| Homing shots that are not missiles | Settled: the delivery list makes a shot that steers itself without a lock a projectile with the homing trait |
| Does a per-cent patch line or 'outperforms' name a matchup? | Settled: R3 item 121 |
| Bought drones: ability or weapon | Settled: the rule on weapons and abilities; drone guns are R3 item 57 |
| Shields known only from story text | No problem: a shield that only the story mentions was rightly left out |
| An upgrade bought for one unit type changes death | Settled: on_death.notes already keeps bought upgrades out of the outcome |
| Mixed official words on one target | Settled: the drop rule for second roles |
| A card holds one second form; this 'Mech has three | No problem: a limit of the card, not of the unit |
| Wait time of a strain gauge | Settled: the cooldown rule bands the time a boost's own tank takes to recover |
| A super-heavy hero at the first tier | Settled: super-heavy starts at tier 3 |
| Blows itself up on an attack order: weapon or ability | Settled: anything fired by the attack order is a weapon |

The other 184 items are in the entries above. One entry often joins two to four of them, and two items were split over two entries. Before this join, the three analysts had already set aside about 101 report lines that the rules settle and about 17 that concern one page only.
