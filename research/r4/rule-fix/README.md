# Rule-fix round after R3 and R4: word lists 1.2.0

On 24 December 2026 you chose a small rule-fix round: the 14 items that matter most, the ones batch R4 left open, and the items that only write down what the units already do. This folder is that round. **You approved it on 25 December 2026** ("Yes, all 93, and merge"), and it is applied: the word lists are at version 1.2.0, the generator is at 0.3.0, and the units below are recoded. The text below is the proposal as you read it.

## TL;DR

- **93 changes are ready, 6 were dropped.** 21 of the 93 move a value on a unit or change what cards can roll. The other 72 only write down what the units already do.
- **"Frontline assault" stops being the bin for everything else.** Of the 140 units, 54 have that main job now and 32 after the change. Healers, casters, builders and artillery get the job that their sources give them. 26 units get another main job, and 17 more only other second jobs.
- **The tag "built to bring down aircraft" leaves 22 units** that only happen to be able to hit a flier, such as the Marine.
- **Cards:** a jet can no longer roll an ability that needs it to stand still. The leader ability ("lose the match when it dies") sits behind a switch that is off.
- **Tested:** each change was drafted, then checked by someone else, and 26 were corrected. With the whole set in the copy, every check passes, and so do 835 of the 836 tests. The last one needs the project's git history, which a copy does not have.

## Decisions needed (answered on 25 December 2026: A)

**1. Shall this set go in as word lists 1.2.0?**
   - **A. Yes, all 93.** The changes go in, every word list gets version 1.2.0 (they share one number), the generator goes from 0.2.0 to 0.3.0, everything is checked again, and the pull request is merged. After that the roller page gets the new rules and the switch.
   - **B. Yes, but without "crush" on medium vehicles** (question 2).
   - **C. Not yet.** Name the items you do not want, or want different, and the rest can still go in.
   - **My advice: A.** Every change can be taken back later by a new round, and the text of the cards you have kept does not change.

**2. May medium vehicles crush soldiers?** (R3 item 29)
   - Now only large and huge units may have "crush". Five researched vehicles of medium size do run soldiers over, and are marked as breaking the rule.
   - With the change, crush comes up on about 10 in 100 rolled cards, where it is 5 in 100 now. On hovercraft it is 30 in 100, where it is 12 now.
   - **My advice: yes.** Running over infantry is fun for a player, and the trait is easy to read on screen. If crush should stay a thing for big units only, choose B above.

**3. May a unit's button outrank its gun?** (R3 item 17)
   - Now a unit with any gun is judged by that gun. With the change, the job comes from the button when the sources give the unit's job through its button.
   - It moves 15 units. The Queen becomes Support, the Mothership a Buffer, the Commander of Planetary Annihilation an Engineer.
   - **My advice: yes.** It is the job that the sources give these units.

**4. How strict is "built to bring down aircraft"?** (item 132)
   - With the change, a weapon keeps the tag only if it is a missile, flak or autocannon, or if official words or a clear bonus say that it is strong against fliers.
   - The Archon, the Stalker and the Hydralisk lose the tag, although fan wikis call them good against fliers. They can still hit fliers.
   - **My advice: strict, as built.** Fan praise is a loose test: two people reading the same page can disagree about it.

**5. What should the leader switch do on the roller page?**
   - The switch means "allowed", not "always". With it on, only about 1 card in 200 is a leader, even at spice 4 and 5.
   - **My advice:** on the roller page, one control turns the switch on and also locks the leader ability, so that you get a leader each time. The roll command has the plain switch (`--leader`).

**The exact words for the schemas** (part of question 1). These files need your yes for every sentence:
   - `kind_never_with` in the generator's rules: "A12: ability kind to typed links. A card that has one of the links never takes an ability of that kind. deploy: a unit that can only fly forward (every jet) cannot stand still."
   - `switches` in the generator's rules: "A13: the name of a switch to the patterns that only some modes can use. A switch is off unless the request turns it on, and while it is off no card takes one of its patterns."
   - `switches` on a card: "The switches that were on for this roll (rule A13): names from switches in data/generator/rules.json. Left out when every switch was off."
   - `generator.data_version` on a card: the words "workshop files" are added to the list of what the version covers.
   - All other wording is in [word-list-changes.md](word-list-changes.md) (the word lists) and in [rules.patch](rules.patch) (the field rules).

## For Mustafa

Answer question 1. The other four are inside it with my advice already built in, so you only need to say something if you want one of them different.

## What the units get

**A new main job (26 units)**

| Unit | Main job now | New main job | Second jobs after |
| --- | --- | --- | --- |
| Elephant | Frontline assault | **Engineer / builder** | Anti-infantry, Anti-air |
| Banshee (Halo Wars) | Anti-air | **Anti-armour** | Scout / recon, Raider / flanker |
| Skitterer | Frontline assault | **Buffer / aura** | Anti-infantry |
| Olga Morozova | Frontline assault | **Infiltrator / saboteur** | Anti-infantry, Scout / recon |
| Raven RVN-3L (MechWarrior) | Frontline assault | **Scout / recon** | none |
| Catapult CPLT-C1 | Frontline assault | **Artillery / siege** | none |
| Commander | Frontline assault | **Engineer / builder** | Support, Area denial |
| M.A.D. Tank | Frontline assault | **Artillery / siege** | none |
| Magnetron | Frontline assault | **Artillery / siege** | Disabler / control |
| Slave Miner | Frontline assault | **Logistics** | Anti-infantry |
| Ghost (StarCraft II) | Infiltrator / saboteur | **Anti-infantry** | Disabler / control, Raider / flanker |
| Widow Mine | Frontline assault | **Area denial** | Anti-infantry |
| Banshee (StarCraft II) | Frontline assault | **Raider / flanker** | none |
| Queen | Frontline assault | **Support** | Engineer / builder, Anti-air |
| Swarm Host | Area denial | **Artillery / siege** | none |
| Brood Lord | Frontline assault | **Artillery / siege** | none |
| Dark Templar | Frontline assault | **Raider / flanker** | Scout / recon |
| Sentry | Frontline assault | **Area denial** | Buffer / aura |
| High Templar | Frontline assault | **Disabler / control** | Area denial |
| Oracle | Anti-infantry | **Raider / flanker** | Scout / recon, Disabler / control |
| Mothership | Frontline assault | **Buffer / aura** | Area denial |
| Tempest | Frontline assault | **Artillery / siege** | Anti-air |
| Drone Operator | Frontline assault | **Anti-armour** | Anti-air |
| Line Officer | Frontline assault | **Buffer / aura** | Anti-infantry |
| Enlightened | Frontline assault | **Buffer / aura** | Support, Anti-infantry |
| Vimana | Frontline assault | **Buffer / aura** | Support, Anti-infantry |

**Only other second jobs (17 units)**

| Unit | Main job | Second jobs now | Second jobs after |
| --- | --- | --- | --- |
| Overlord (Generals) | Anti-armour | Scout / recon, Support | Support, Transport |
| Aurora Bomber | Artillery / siege | Anti-infantry, Raider / flanker | none |
| Prophet of Regret | Anti-infantry | Anti-armour, Frontline assault | Frontline assault |
| Vampire | Anti-air | Disabler / control, Anti-armour | Disabler / control, Anti-infantry |
| PZM-13 "Mocny" | Artillery / siege | Anti-infantry, Frontline assault | Anti-infantry |
| Firestarter FS9-H | Anti-infantry | Area denial, Frontline assault | none |
| Atlas (Planetary Annihilation) | Frontline assault | Anti-infantry, Scout / recon | Anti-infantry |
| Manhattan | Frontline assault | Anti-infantry, Scout / recon | Anti-infantry |
| Icarus | Anti-air | Raider / flanker | none |
| Kaiju | Frontline assault | Anti-infantry, Scout / recon | Anti-infantry |
| Kirov Airship | Artillery / siege | Anti-infantry, Frontline assault | none |
| Viking | Anti-air | Anti-armour | none |
| Ravager | Frontline assault | none | Artillery / siege |
| Adept | Anti-infantry | none | Raider / flanker |
| Colossus (StarCraft II) | Anti-infantry | Frontline assault | none |
| Void Ray | Anti-armour | Frontline assault | none |
| Voltaic Tank | Anti-armour | Disabler / control, Anti-infantry | Disabler / control, Frontline assault |

**Other values**
- **Damage:** the Roach's spit becomes small arms with kinetic damage, so it can hurt a robot. The nanites of the Locusts become armour-piercing.
- **Armour:** the Arbiter, the Brute Chieftain and the Prophet of Regret all get medium armour. The Catapult, the Firestarter, the Hatchetman and the Atlas 'Mech get a weaker back.
- **Targets:** the missile racks of the Catapult and the Atlas 'Mech also hit soldiers, buildings and low fliers.
- **Links:** nine units lose "immune to being pulled", because another pull in the game does move them.
- **Marks for a broken rule:** 83 now, 62 after the change.

**What cards do differently**
- Of 1,500 requests rolled before and after, 55 in 100 gave the same card. The others changed because a seed now lands on another choice. The share of each job stays the same.
- Cards you have kept stay as they are. A card says which version made it.
- Cards keep one rule of their own: a raider on a card is always fast. A slow raider with a cloak is allowed only for researched units, because on cards it made too many rolls fail at the first try.

## The 21 changes that move a value or a card

"Changes" names the units whose coded values move. Items without it only touch cards or notes. [items.json](items.json) holds each item's exact edits, the values it recodes, the reason and what the second look found.

### Main job (6)

- **R3 item 24. An official line that names two jobs without a target.** When a unit's official line names two jobs such as raider and scout, neither wins today, and a later step can give a job the line never names. The change: if the next two steps (not a fighter, reach) give nothing either, the job the line names first is used. *Changes:* Oracle.
- **R3 item 15. Infiltrator work done from outside.** Infiltrator is written for spies who go inside, and its description and its tie-breaks disagree about hackers and saboteurs who work from outside. The change widens it to hacking from close by, to charges a hidden agent sets, and to shooting a crew from hiding so that others can take the vehicle. A job word in an official line counts only when the job's description fits. *Changes:* Ghost (StarCraft II).
- **R3 item 17. Armed units whose job is a button.** A unit that carries any gun is judged by that gun, so casters, healers, builders and even a living mine end up as Frontline assault. The change: when the sources give a unit's job through its buttons, sensors or passives and not through its gun, that job decides; and a unit that would end as a generalist first takes a job that other official text gives it. *Changes:* Drone Operator, Skitterer, Vimana, Raven RVN-3L (MechWarrior), Commander, Slave Miner, Line Officer, Olga Morozova, Enlightened, Mothership, High Templar, Sentry, Queen, Elephant, Widow Mine.
- **Item 135. Units that strike from far behind.** Siege is only for lobbed shots, bombs, deployed guns and rockets built against buildings, so ships and machines that fire from far behind with anything else come out as Frontline assault. The change: a long-reaching main weapon of any other kind counts too, when the sources use the unit as artillery. *Changes:* Magnetron, Catapult CPLT-C1, Tempest, Brood Lord.
- **Item 138. How big a bonus must be, and whose word comes first.** Any figure above full damage counts as a bonus today, and the largest one wins even against the maker's own words. The change: a bonus counts from a quarter more than full damage, and a target that official text names comes before one that only the data shows. *Changes:* Vampire, Prophet of Regret, Banshee (Halo Wars).
- **Item 136. Raiders that do not rely on speed.** Only a fast unit can be a raider, although the role also names gunships that make attack runs. The change: a cloak or a teleport that every copy has, or being a light flier that only attacks the ground, counts as speed does. This is for the researched units; rolled cards keep their own test (raiders are fast). *Changes:* Adept, Dark Templar, Banshee (StarCraft II).

### Second jobs (3)

- **R3 item 27. Which anti roles a splash weapon and an air-only weapon give.** Today every weapon that hurts an area makes a unit anti-infantry, even when soldiers shrug the weapon off, and a missile that only hits aircraft can make it anti-armour. The change: splash counts only when soldiers do not resist it and nothing official points it at other targets, and a weapon that only hits aircraft gives anti-air and no other anti role. *Changes:* Corruptor, Viking, Kirov Airship, Aurora Bomber, Voltaic Tank.
- **R3 item 44. Second roles that rest on one figure.** Today long sight alone makes a titan a scout, speed alone makes an air fighter a raider, and armour alone makes frontline units of machines that hide behind others. The change ties each of the three to what the unit can do: scouts have at most medium armour, raiders can hit the ground and are no one-run bombers, and frontline units are no fliers and need nobody in front of them. *Changes:* PZM-13 "Mocny", Void Ray, Colossus (StarCraft II), Firestarter FS9-H, Icarus, Kaiju, Manhattan, Atlas (Planetary Annihilation), Overlord (Generals).
- **R3 item 70. Siege from a button.** Today only a weapon can make a unit siege, so a unit that strikes from afar with a button gets another role. The change: a button that every copy has counts when it hits an area, buildings included, from long range, or sends attackers out that far. A strike that is bought or earned each time does not count. *Changes:* M.A.D. Tank, Ravager, Swarm Host.

### Weapons (3)

- **Item 132. A tag that lands on every weapon that can touch a flier.** Today every researched weapon that can hit high fliers gets the tag "built to bring down aircraft", even a rifle or a sword. From now on only weapons made for or strong against aircraft get it: missiles, flak and autocannons, and any weapon that would give its unit the anti-air job. The others still hit fliers; they only lose the tag. *Changes:* Vimana, Sentinel, Drone Operator, Carrier, Mothership, Void Ray, Archon, Sentry, Stalker, Mutalisk, Hydralisk, Ghost (StarCraft II), Marine, Multigunner IFV, Siege Chopper, Gil-E, Hunter Captain, Skitterer, Jackrabbit, Jerome-092, Vampire, Arbiter.
- **Item 133. No weapon family for a creature's own shots, and the Roach's acid is toxic.** Small arms mean hand-held weapons today, and any acid is chemical and toxic, so the Roach's spit cannot hurt a robot. Now small arms also cover what a creature shoots from its own body. Acid spat at one target counts there, unless it leaves a hazard behind or hardly harms machines. The Roach becomes small arms with kinetic damage; the other five creatures keep their codes. *Changes:* Roach.
- **Item 134. Nanites that eat armour can only be toxic.** The nanite family "eats armour", yet today it may only do toxic damage, which is weak against vehicles and does nothing to robots. Now it does armour-piercing damage by default, may still be toxic or repair, and may also be a beam. *Changes:* Locusts.

### Cards (the generator) (2)

- **Item 137. A jet can roll an ability that makes it stand still.** Today a jet can get an ability that only works while the unit stands still, though a jet can never stop. New rule A12: a unit that can only fly forward never gets a deploy ability. Nine variants of other abilities that also ask the unit to stand still say in their own pattern file that a jet cannot have them.
- **The leader switch. A switch, off by default, for the leader who must not fall.** Today 'lose the match when it dies' can turn up on a card by itself. New rule A13: it sits behind a switch called 'leader' that is off (your choice of 24 December 2026). No card gets it until you turn the switch on, and the card then says that the switch was on, so it can be rolled again.

### MechWarrior units (3)

- **Item 208. Long-range missile racks cannot hit soldiers, buildings or helicopters.** The racks of the Catapult and the Atlas list only 'Mechs, vehicles and ships, because a lock-on weapon lists only what it can lock onto. Pages say MechWarrior Online lets you fire them without a lock, so both now also list soldiers, buildings and low fliers; no rule changes. *Changes:* Atlas AS7-D (MechWarrior), Catapult CPLT-C1.
- **Item 218. Flamers that set the ground on fire only in the tabletop game.** The Firestarter's flamers carry the lingering-zone trait from a tabletop rule, which also gives it area denial. MechWarrior Online decides how it plays and shows no fire left behind, so both go. *Changes:* Firestarter FS9-H.
- **Item 219. Rear armour of the other 'Mechs.** A 'Mech gets directional armour only when a page shows its rear thinner than its front, and only the Phoenix Hawk LAM had such a page. Four more do (Catapult, Firestarter, Hatchetman, Atlas); the Raven, Executioner and Dire Wolf stay as they are for lack of a page. *Changes:* Atlas AS7-D (MechWarrior), Hatchetman HCT-3F, Firestarter FS9-H, Catapult CPLT-C1.

### Patterns and game notes (2)

- **Item 211. Immunity links (with R4-168): none on fliers for ground effects, none on a pull that another pull gets round.** The StarCraft note asked every Massive unit to list its immunities, even where only one of two pulls fails. Now only ground units list them, and "immune to being pulled" is linked only when no pull in the game moves the unit; nine units lose that link and the Mothership keeps it. Departure: the four built-cover links stay. *Changes:* Carrier, Tempest, Colossus (StarCraft II), Archon, Ultralisk, Brood Lord, Battlecruiser, Thor, Siege Tank.
- **Item 213. The three Halo Wars leaders wear medium armour.** The game's armour table made the Arbiter and the Brute Chieftain light although they outlast tanks, while the frailer Prophet came out heavy. The Halo Wars note now makes all three medium. *Changes:* Prophet of Regret, Brute Chieftain, Arbiter.

### Movement (1)

- **R3 item 2. The speed lists of the movement types leave out real speeds.** Now: several movement types refuse speeds that real units have, so those units are marked as breaking a rule. Change: very slow is allowed for walkers on many legs and for hovering flight (which also gets slow), and very fast for tracks. Soldiers, wheels and hovercraft keep their lists. No unit changes speed; the marks of the first three kinds go.

### Movement (1)

- **R3 item 29. Crush on medium vehicles.** Crush is for large and huge only, yet five medium vehicles carry it. Allow medium too and remove their five 'atypical' lines. This widens what new cards can roll, so say no if you want crush to stay a big-unit thing.

## The 72 items that only write things down

They put in words what the units already do. A few also mend a note, a recorded rule break or a small link.

### Main job (5)

- **Item 148. Which button is the main one.** The rule speaks of a unit's main button and does not say how to choose between several. The change writes down what was done: the main one is what the sources say the unit is brought for.
- **Item 146. Is a moving spawn point an engineer?** The rule asks an engineer to build something, but the Halo Wars Elephant builds nothing and counts, while the Warp Prism does not. The change writes down the line between them: a unit that trains soldiers itself, as a barracks does, is an engineer; one that only opens a place where others arrive is not.
- **Item 151. What a mode must show before it gives a role.** A second form can give a unit a second role, but nothing says when it gives Frontline assault or whose speed counts. The change writes down the present reading: assault when the sources have that form fight at the front, and speed, armour and senses always from the base form.
- **Item 186. A role word that a wiki only quotes.** A wiki sometimes puts one role word in quote marks and points to an old official page that nobody can open. The change says that such a word does not count as official text; a wiki that copies the whole text still does.
- **R3 item 71. The main weapon of a unit whose base form is unarmed.** The main weapon is the one primary entry, but some units have none: their only gun comes with a button or a mode. The change writes down the present reading: the gun that such a button or mode of every copy brings is then the main weapon.

### Second jobs (6)

- **R3 item 80. 'Air control' and 'zone control' name no role.** Tempest Rising calls one unit an air control helicopter and another a zone control specialist. By the letter of the word list that would make them disablers; the change writes in the list that these words name no role, as the game notes already say.
- **R3 item 81. 'Mech hunter', 'mech destroyer' and 'anti-mech' count as anti-armour.** In Iron Harvest the tanks are mechs, but the word list knows only words such as anti-tank and tank hunter. The change adds 'anti-mech', 'mech hunter' and 'mech destroyer' to the words that name the anti-armour role.
- **Item 150. How to tell that small arms do little to vehicles.** Rifles and machine guns make a unit anti-infantry when they do little to vehicles, but nothing says how to judge that. The change: by the game's damage figures, or by what a source says.
- **Item 152. Two guns in one weapon entry.** When two guns share one weapon entry and only one of them shoots at aircraft, nothing says whether that counts. The change writes down the present reading: it counts for the second roles, while the main role judges the entry as one weapon.
- **Item 153. What stealth means in the scout test.** A unit can be a scout through stealth, but the word is both a sensor trait and an everyday word for a cloak. The change says it means the stealth trait or a cloak that is always on; a cloak on a key counts only through its button.
- **R3 item 28. Riders, add-ons and upgrades as a source of second roles.** Second roles may come from riders and upgrades, but the rule does not say which riders count. The change: added seats give transport by themselves; any other role a rider brings counts only when a source shows the rider firing from the unit. Official words on what a carrier is strong against count for its riders, and a role the checking script cannot see gets a note. *Changes:* Enlightened.

### Weapons (10)

- **Item 171. Psionic means two things.** Our word psionic means powers of the mind, which do nothing to a machine without a crew; StarCraft also calls plain energy blasts psionic. One line now says that such a blast is coded by how it travels, as the units already are.
- **Item 173. Damage along a line: splash, pierce or both?** A flame or beam that runs on through its first target may count as pierce, splash or both, and no text says which. Now: a line that runs away from the gun is pierce, it is also splash when the sources call it splash or area damage, and a sweep from side to side is splash alone.
- **Item 187. A gun called both automatic and sniper.** A weapon is a sniper weapon when the sources call it one. One line now adds that the words must be about the attack we code, not about another mode or button of the same gun. The Ghost stays small arms.
- **Item 191. A weapon that only the game data shows.** When the sources give only numbers for a gun, with no name and no word of what it fires, we do not record it. The rule now says so. The Methane Wagon stays without a weapon.
- **Item 197. Range words about another copy of the weapon.** Sources sometimes speak of the reach of another unit's copy of a gun, or of all the guns of a unit at once. The first now counts only when both copies have the same figures; the second never makes one gun's range longer.
- **Item 201. A stomp that shakes the ground has no family.** The sonic family speaks only of sound and pressure waves. Its text now also names shock waves through the ground, which is how the Atlas's stomp is already coded.
- **R3 item 39. Aim: one entry for copies on mounts that face different ways.** Four copies of one gun on four sides of a hull are one entry, but nothing says which mount it gets. Now it gets the mount most of the copies have, even when together they cover every side.
- **R3 item 57. A drone weapon: where its reach is measured from, and its family.** Nothing says where the reach of a drone starts. Now a weapon that launches drones at a target takes the distance it launches from, and a drone that stays beside its unit takes the reach of its own gun. How far the drone then flies does not count. The family is drone launcher, whatever the drone fires.
- **R3 item 60. Thrown grenades: no delivery fits the explosives family.** Explosives may be placed, lobbed, stuck on or rammed, but not simply shot or thrown at a target, so two units break the list. Now they may. One line also says when a grenade launcher is explosives and when it is a cannon.
- **R3 item 67. A family for a weapon that no source describes.** When no source says how a shot looks or moves, the coder has no rule for the family. Now the sources' plain word for what is fired decides, then how it fires, and a weapon of the same name on the same side may settle a tie.

### Cards (the generator) (1)

- **The data-version text. The card's data version also covers the workshop's files.** The code already counts the workshop's files in the data version of a card, but the text in the card schema does not say so. Two words are added: 'workshop files'.

### MechWarrior units (1)

- **Item 222. Which way the Executioner's knees bend.** No page says which way its knees bend, so it stays a humanoid mech. Nothing changes.

### Patterns and game notes (3)

- **Item 210. Six pattern texts widened to match the units that link them.** Six pattern descriptions did not quite cover a unit that links them. They now also cover a bomb that is the unit itself, locking living casters, a parasite thrown onto fliers, breaking barriers, rebuilding lost drones and a cloak field that moves.
- **Item 214. The tips in the old Halo Wars text table count for weak points and matchups.** The note used the old text table only to back the building tables, but the Hunter has no second role because of a tip in it. The note now says such a tip counts for a weak point it names and for matchups, and never gives a role.
- **Item 220. Halo Wars 2 hero upgrades reaching a hero in the field: stays as coded.** Only Jerome-092 has a page showing that bought upgrades reach him in the field. A second search found none for Kinsano's Cyclops or the Hunter Captain, so they keep no such link, and the note says so.

### Other rules, from batch R4 (25)

- **Item 154. War creatures: when is one infantry, and when a walker?** Now: infantry goes up to "war animals" and a walker is "rarely a giant war beast", with no line between them. Change: a creature up to medium size is infantry on foot, whatever its legs; large and huge ones are walkers.
- **Item 172. A speed boost that costs something has two patterns.** Now: the boost trait asks for the dash pattern and says "usable anywhere", while a boost that costs health is sent to another pattern. Change: such a boost keeps the trait and links overclock-self, and "usable anywhere" goes.
- **Item 176. Burrowing: when it is a mode, and which patterns it links.** Now: no rule says burrowing is a mode. Change: a unit with its own burrow button gets a burrowed mode; one that burrows to use its gun links both burrow and deploy, a mine does not. A deploy button with nothing to set up or pack up needs no mode.
- **Item 178. A button that appears when a building stands.** Now: "innate" means the unit always has it. Change: a button that only shows once a building stands, with nothing bought, is innate too, and the summary names the building.
- **Item 179. Research that adds an effect to the stock weapon.** Now: it is open whether a researched slow is a second weapon or a trait on the first. Change: it is a second entry in the "acquired" slot.
- **Item 180. A key movement trait with no key.** Now: leap and teleport count as buttons, and the Reaper jumps cliffs by itself. Change: such a unit still takes the trait, with a passive ability that carries the pattern.
- **Item 181. Transport room counted in slots.** Now: one rider can take several places, and the field holds one number. Change: the number counts places, and the notes say what each kind of rider takes.
- **Item 182. A timed aim that damage breaks.** Now: a channel stops when you let go, move or are interrupted. Change: a timed aim that damage or moving breaks off is a channel, even though it would end by itself.
- **Item 189. A ground unit so tall that anti-air weapons hit it.** Now: no field can say that anti-air weapons also hit one very tall ground unit. Change: those weapons list no extra target for it; a summary or a matchup says it.
- **Item 190. Scouting with a false copy.** Now: scout asks for something that brings information, and does not say whether a decoy does. Change: a decoy or a sent image does not count.
- **Item 192. Pictures as evidence.** Now: no rule says whether a picture may carry a code. Change: a picture on a cited page counts for what it plainly shows, and a code resting on it alone is marked uncertain.
- **Item 202. A hazard that the player steers.** Now: area denial needs something that stays on the ground. Change: it says outright that a field the player steers, leaving nothing behind, does not count.
- **Item 203. A bought form that never changes back.** Now: it is open whether a permanent new form is a mode or only an upgrade. Change: an upgrade that changes how the unit moves (its movement type) makes a mode, even if it never changes back. A bought dash or jump stays an ability.
- **Item 205. "Boats" are light, but a warship is not.** Now: the light armour examples include "boats". Change: "small boats", so a warship is not read as light.
- **Item 207. A jammer that hides only partly.** Now: the jammer trait hides the unit fully. Change: one that hides it only partly (seen from closer, locked more slowly) counts too.
- **R3 item 1. Sizes: stand-ins that disagree or run out, and mech weight words.** Now: the size rules have gaps (creatures between one and two soldiers wide, mech weight classes, fliers with no footprint). Change: under one and a half soldiers wide is small and up to three is medium, aircraft are at least medium, and mech weight classes and mapped size tags count. No size changes.
- **R3 item 5. Matchups rule 5: who harms no enemy.** Now: it is unclear whether a transport whose riders shoot, a unit that only strikes back, or one that only blocks a spot counts as harming or foiling anyone. Change: none of the three does.
- **R3 item 12. A typed link cannot be limited to ground units.** Now: a matchup the game gives only by its own tag (Armored, Massive) has no link. Change: use the nearest armour, size or nature link and name the tag in the reason. Links that must hold two things at once stay on the list.
- **R3 item 14. Body plan of a walker on many legs with a fixed main gun.** Now: no rule ranks the spider frame against a fixed-gun hull for such a walker; a night decision in the Iron Harvest notes holds for now. Change: the word list says it is a spider frame, and the night note goes. No unit changes body.
- **R3 item 18. Mark: a tag with no team reveal.** Now: mark means the team sees the target and hits it harder. Change: a mark or marker the game itself has counts even when it reveals nothing, and the summary says what it does.
- **R3 item 36. Confidence: a unit's entry inside a longer post.** Now: high confidence needs a page about the unit, and it is unclear whether a paragraph in a longer post counts. Change: its own paragraph in a maker's article counts; an entry in a patch-note post or in a strategy guide does not. No level changes.
- **R3 item 50. A unit that must stop to fire, or sets up by itself.** Now: nothing says whether merely halting to fire, or an automatic set-up, is the deploy trait. Change: neither is; halting to fire needs no note, and an automatic set-up is noted. No new trait in this round.
- **R3 item 53. Planting itself to earn, or to see further.** Now: deploy asks for a "stronger" mode, and a set-up that only earns money or sees further may not be one. Change: it counts.
- **R3 item 72. Lineage for a generic job name across unrelated games.** Now: two games' "Engineers" would share a lineage by name and job alone. Change: by name, only within one franchise; across franchises only if a source says it is the same unit.
- **R3 item 76. Size of a second form.** Now: nothing says what size a second form takes. Change: it keeps the base size unless the sources show it takes clearly more or less ground; a soldier riding an animal keeps his size while the game still treats him as a soldier.

### Other rules, from batch R3 (21)

- **R3 item 6. Matchups: which link for 'faster units'.** Now no rule says which speed to link when a source only says faster units win. Add: against a slow or very slow unit, medium speed is enough.
- **R3 item 21. A rolling ball, or wheels pushed by legs.** No rule says how to code these. Add: whatever rolls on wheels, or as one ball, is on wheels; legs that only push go in the notes.
- **R3 item 22. Fallen heroes who are only downed.** Downed-revive says the unit crawls and can be finished off. Add: a game may allow neither, and such heroes still take the code.
- **R3 item 30. Jobs ordered on a target with no button.** No rule says what kind such an ability is. Add: active for a one-off act, channel for work that lasts, passive for a round the unit then keeps up by itself.
- **R3 item 31. A weapon that a commander power adds.** The 'acquired' weapon slot names upgrades, research and ranks. Add commander powers, with no upgrade-in-field link.
- **R3 item 35. No link names health.** One matchup rule says to hang a weakness on armour or health, but no link names health. Say that the armour class may stand in for it.
- **R3 item 38. A hedged remark that a unit may hit fliers.** Hedged words are ignored for roles but not said for targets. Add: a remark that only hedges whether a weapon can hit a kind adds nothing.
- **R3 item 40. A knockdown on a basic weapon.** Stun says tier 2 and up, on a longer wait. Say that on a real unit a weapon's knockdown still counts as stun at any tier; the break stays noted as atypical.
- **R3 item 41. A side-wide plan switched on at a building.** The source rule covers power menus and bought upgrades. Add: a side-wide plan switched on at a building is a commander power.
- **R3 item 42. A bonus against targets in a status.** No rule says if extra damage against a status is a bonus. Add: it counts against the kinds of target that can carry that status.
- **R3 item 43. Invisible, yet seen from close up.** Say that turning fully invisible is the cloak pattern even when a near enemy gives the unit away.
- **R3 item 45. A weapon that only an upgrade gives.** A raider needs a weapon, and a weaponless unit hangs that lack elsewhere. Say that an upgrade weapon meets the raider's need as a second role, and may carry the lack.
- **R3 item 46. A form that is a building.** No body plan describes a building. Say that a building form keeps the unit's class and body, and its target kind follows how the game treats it in play.
- **R3 item 48. A change of speed alone is not a mode.** Say that only changing speed does not make a second form; note it in the movement notes or in the ability.
- **R3 item 49. A bomb let go well ahead.** Drop says 'below or just ahead'. Add that a bomb let go well ahead is still dropped, and its reach is measured from there.
- **R3 item 51. Interceptor's meaning and its own example.** The meaning says few charges and a reload, but its own example is a rapid laser with neither. Say it is limited by charges, rate of fire or reach.
- **R3 item 56. The remote crew example names a soldier the rules leave out.** Say that remote is coded on the machine being steered; a soldier who flies a drone as his weapon is solo and links the piloted-drone variant.
- **R3 item 62. A death that leaves a fighting unit.** Bail out speaks of weak crew getting out. Say it also covers a fighting unit that comes out of the wreck, and drop the Tempest Sphere's note about it.
- **R3 item 64. A pistol with the game's sniper damage.** One tie-break says pistols are always small arms, another makes this one a sniper. Say that pistols and rifles are never machine guns, and may still be snipers.
- **R3 item 69. A weapon left behind on an empty suit.** Say that a weapon left on a deployed body that keeps fighting keeps its entry and slot, and the button also links deploy-turret.
- **R3 item 78. A deploy mode whose gun is not its own.** Siege for a deploy mode should need a gun the mode adds or swaps in, not one the unit fires anyway.

## Dropped after the second look (6)

- **Item 188.** A mode cannot change what a unit is made of: a mode has no field for that, so nobody can code it wrongly.
- **R3 item 13.** Naming a pattern's variant in the summary "where it helps": that is advice, not a rule.
- **R3 item 19.** The date of a page read from a saved copy: either date would be fine, so the rule settles nothing.
- **R3 item 55.** Seats in a structure the unit puts down: it is about one unit only, the Thunderhead, whose notes already say it is a judgement call.
- **R3 item 58.** A perk that rebuilds a lost drone: it is about one perk of one unit, which is already coded that way.
- **R3 item 75.** Whose guns the reach test for Frontline assault uses: its only case goes away with another change of this set.

## What stays on the list

- **R3:** 40 more items were looked at and left out, each with its reason, in [left-out.md](left-out.md). Most are settled already, need a new word, or would change values that nobody has checked against a source.
- **R4:** 38 items stay out too, because they change values, need a new word, or are one-off cases. Their numbers are in the same file.

## How it ran

1. Eight drafts, one per theme, each with the exact edits and the units they recode.
2. One copy of the project with all of them in it, joined entry by entry.
3. A second look at every item in that copy, by agents that had not drafted it: 67 held, 26 got a small correction, 6 were dropped.
4. The corrections went in, and one call of the lead: cards keep their own test for raiders (item 136).
5. The files were rebuilt, and every check and every test ran on the copy. The step to version 1.2.0 was tried in a second copy, and its checks pass too.

## Files

| File | What it holds |
| --- | --- |
| [items.json](items.json) | All 99 items: the change in plain words, the reason, the exact edits, the recodes, and the second look with its corrections |
| [merged-recodes.json](merged-recodes.json) | Every changed value and note, unit by unit, with the items behind it |
| [word-list-changes.md](word-list-changes.md) | Every change to the word lists, 1.1.0 to 1.2.0 |
| [left-out.md](left-out.md) | The R3 items that stay out, with the reason |
| [rules.patch](rules.patch) | The changes to the word lists, the schemas, the generator, the scripts and the tests |
| [data.patch](data.patch) | The recoded units, the patterns and the game notes |
| [docs.patch](docs.patch) | The rebuilt pages in `docs/`, for reading the new rules in place |

The patches are made on commit 6519f45. The new version numbers are not in them; they were set when the set went in.
