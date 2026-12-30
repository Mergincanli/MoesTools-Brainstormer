# Batch R2: rule problems (Tiberian Dawn and Command & Conquer 4)

**Since 30 December 2026** the rule round is in (word lists 1.4.0). [The list](../r5/rule-fix/README.md) says what changed for each question, and which ones need no change. The text below is as it was before the round.

This file lists where a rule was unclear, silent or gave an odd result while the 19 units were coded: 18 new items, numbered between 228 and 252. The missing numbers were settled by the rules as they are: they moved to "Left out" or to an older item. Every unit is coded by the current rule meanwhile. No word list or rule has been changed. The questions from Renegade and Kane's Wrath are in [rule-problems-2.md](rule-problems-2.md).

Three short names are used below. A **tag** is a short matchup label, such as "heavy armour". A **gap note** is a unit's note that a word was missing, and a **doubt note** is its note that a point is not certain. The **batch notes** are the working notes for this batch, which are not approved rules.

## The ones that matter most

| Item | The problem | What I recommend |
| --- | --- | --- |
| 228 | A soldier who throws grenades is coded as artillery. | A thrown grenade should not give siege. |
| 229 | A truck that unpacks into a base could be read as an answer to tanks and aircraft, through the turrets it builds. | A turret or wall that a unit builds gives area denial only; mines stay as they are. Decide it together with R3 item 9, which advised the opposite. |
| 230 | Second roles depend on whether a comment in game code counts as a label. | Comments count. A line that names both ground and air gives no role. |
| 232 | Coders split on whether a bought cloak makes a unit a raider. | It does, on a unit with light or no armour, when a source shows it raiding with the cloak. |
| 233 | A flamethrower soldier gets no anti-infantry because lingering fire is not "splash". | Count lingering fire like splash for this role. |

## New in this batch

**228. A grenade thrower comes out as artillery** (high)

The rule now (main role step 3, and siege in the word list): a lobbed main weapon that reaches long is siege (artillery). Reach is measured against the game's rifle, which is very short in Tiberian Dawn. So the Grenadier is siege with anti-infantry second, although the manual treats him as an all-round soldier.

Proposed: in both places, a soldier's thrown grenade gives no siege unless the sources give him an artillery job.

Recodes: Grenadier, main role siege to assault (his siege strength tag goes too).

**229. What a builder's own defences and menus give it** (high)

The rule now: turrets and walls that guard ground are area denial (roles tie-break). But a button that harms only one kind of target, or that a source labels anti-tank or anti-aircraft, gives that anti role (second role step 2). No line says which of the two wins for a turret that a unit builds. The Mobile Construction Vehicle, whose unpacked yard builds turrets and walls, is engineer with area denial and no counters, but a second reader could give it anti-armour or anti-air. R3 item 9, still open, asks the same and recommends the opposite: a built turret that harms only aircraft gives its builder anti-air.

Proposed: decide both together, in this way. A gun turret or wall that a unit builds gives area denial and no anti role, and its shots are not the builder's own harm. Mines keep the line in step 2. The build buttons of an unpacked form count as the unit's.

Recodes: none. With the answer of R3 item 9 instead, the construction vehicle, the Iron Harvest Engineer and the Planetary Annihilation Commander would need a new look at anti-air.

**230. Is a comment in game code a label on a weapon?** (high)

The rule now (which targets a weapon lists, step 3, which second roles use too): any wording in any source that names a weapon by its job or its targets is a label, and a label such as anti-tank can give an anti role. It does not speak of comments in released game code. One opening coder did not count them, so the two coders split on the Stealth Tank. It is now raider with anti-armour and anti-air, so scout is pushed out. The Orca's anti-air rests on the same reading. The Recon Bike does not depend on it, because the manual gives both its roles.

Proposed: say that a comment or a name in game code counts as wording when it says what the weapon is for. Say also that a line that names both ground and air as targets gives no anti role; it still fills the list of targets.

Recodes: none. If code did not count, the Stealth Tank's second role would be scout alone, and the Orca would lose anti-air.

**232. Does a cloak from an upgrade make a raider?** (high)

The rule now (second role step 5): speed, armour or senses that an option adds count only as at step 4, and only when a cited source shows the unit doing that job. Step 4 takes a cloak or a teleport that every copy has. A bought cloak is not clearly speed, armour or senses, so the opening coders split on the Cyborg Commando. He now has anti-armour and raider. There is a precedent: the rule-fix round that you approved on 25 December 2026 gave the StarCraft II Ghost raider through its researched cloak. Only the wording is missing.

Proposed: add to step 5 that a cloak or a teleport from an option counts too, on a unit with light or no armour, when a cited source shows it raiding.

Recodes: none. The part about armour matters: without it the StarCraft II Stalker, which has medium armour and a bought teleport, could become a raider.

**233. Lingering fire is not "splash"** (high)

The rule now (second role weapon test): a splash weapon gives anti-infantry. Fire that stays on the ground is a different trait, the lingering zone, and gives none. The Black Hand's flame gun has the zone trait and no splash, so he is assault with area denial only. He is the only one of our 159 units with that trait so far. A flame soldier without anti-infantry will look wrong on his library page.

Proposed: count a lingering-zone weapon like a splash weapon for anti-infantry, with the same exceptions.

Recodes: the Black Hand becomes assault with anti-infantry and area denial. The manual's table (item 239) names reinforced buildings for his kind of damage, but the wiki names soldiers as victims of his firestorms, so the exceptions do not stop him. The table rates his fire only middling against soldiers, so leaving it is also fair.

**235. A partner that is a support power**

The rule now (matchups): a combo tag describes a teammate, and combos may stay empty. The manual pairs the Orca with the Ion Cannon strike, which is a power that a building calls in. No tag names such a power, so the Orca carries "energy damage" instead. Read by itself, that tag means any teammate with an energy weapon, and no source says that. The StarCraft II Ghost has a milder case: its "reveal an area" tag stands for a scan from a building, but a teammate who reveals ground would help it in the same way.

Proposed: when the only partner is a side's power, use a tag only if a teammate with that tag would help in the same way. Otherwise leave it out and keep the point in a gap note.

Recodes: the Orca loses its only combo tag. The Ghost keeps its tag.

**237. A change that can happen only once**

The rule now (cooldown bands): "per-life" is for uses that come back only at a resupply or a respawn, and for actions that use up the unit. A second life or a one-way unpack is neither. The opening coders split on the Cyborg Commando. He, the Spartan and the construction vehicle carry per-life, as the batch notes say and as the Generals Battle Bus already does.

Proposed: add that a button or a trigger that changes the unit's form for good is per-life too. A passive upgrade still takes no band.

Recodes: none.

**239. Does a damage table in the manual name a weapon's targets?**

The rule now (second role weapon test): splash gives no anti-infantry when official text names other targets and no source names soldiers. The manual is official text. Its entry for the Firehawk only speaks of ground targets for the bomb. Its table for the whole game rates the bomb's damage type best against reinforced buildings, but it speaks of a damage type and not of this jet. The batch read the table as naming other targets, so the Firehawk has anti-air only.

Proposed: say that a table of damage types printed in the manual or shown in the game counts, and that it names the targets it rates best. A table read from the game's files keeps its own line in the rule.

Recodes: none. If the table did not count, the Firehawk would gain anti-infantry.

**240. Is slowing enemy fire a disabler's job?**

The rule now (word list, roles): a disabler stops enemies from acting, and "slow" is one of its examples. A pattern filed under "control" lets a unit claim the role, but the meaning of the role must fit too. The Spanner's bought Weapon Dampeners only make nearby enemies shoot less often. Their pattern is filed under control, so the Spanner has disabler as a second role, after scout. Coder and checker were both unsure.

Proposed: add to the disabler meaning that making enemies fire more slowly counts as a slow. The other choice is no, and then the Spanner keeps scout alone.

Recodes: none. R3 item 73 (fire that pins soldiers down) is still open and asks nearly the same, so decide the two together. The Shieldmaiden of Tempest Rising has the same pattern without a button and waits for R3 item 26.

**241. What is a "single run"?**

The rule now (second role step 4): a bomber that makes single runs is not a raider, but the words are not explained. The Firehawk drops one bomb, reloads in flight, and is fast and lightly armoured. A guide praises it for hit-and-run. It has no raider role.

Proposed: a single run means all bombs go in one pass, and the unit must reload or turn back before it can bomb again.

Recodes: none.

**242. Which page's weapon order picks the main weapon?**

The rule now (weapon slot rule): in a strategy game the main weapon is the one most members carry, or else the one the source lists first. It does not say which source, when two differ. The manual and GameReplays name the Firehawk's bomb first, and the wiki's side box lists its missiles first. The coder took the official order. The choice matters because the main weapon drives the main role.

Proposed: a source that calls one weapon the main one comes first. If none does, use the order in official text, then the order in the wiki's side box.

Recodes: none. Without the first part the Halo Wars 2 Colossus could change, because one line names its autocannons first although the game's codex calls the railgun the main weapon.

**244. A fixed launcher on a vehicle with no turret**

The rule now (body plan tie-breaks): no line weighs a fixed-gun hull against a launcher rack or an open mount for a missile vehicle with no turret. Of the three, only the fixed-gun hull allows aiming by turning the whole unit. So the Stealth Tank is a fixed-gun hull, and so is the Recon Bike, whose rider sits in the open. R3 item 11, still open, has another answer for the bike: an open mount may be aimed by turning the unit.

Proposed: a closed vehicle whose main weapon is fixed to its hull, with no open rack and no room for riders, is a fixed-gun hull, whether it fires shells or missiles. Vehicles with an open rider wait for R3 item 11, and a body on visible legs is item 245.

Recodes: none. If R3 item 11 is approved with that addition, the Recon Bike and the Ghost of Halo Wars could become open mounts, and the Prophet of Regret could stay one without a rule break.

**245. Spider legs that end in wheels**

The rule now (word list, body plans and movement): a spider frame is a body slung between visible legs, but its list allows only walkers and drones on walking legs, and whatever rolls on wheels counts as wheeled. The Spider Tank has four jointed legs that end in wheels. It is coded as a vehicle on wheels with a spider frame, and two notes record that this breaks the list. The other reading is a fixed-gun hull, since its laser sits at the nose.

Proposed: add a tie-break: a vehicle whose body hangs between visible legs is a spider frame, even when the legs carry wheels. Leave the list as it is, so the two notes stay. Opening the list would let new cards roll spider legs on any wheeled vehicle.

Recodes: none.

**246. A building form can be too big for its body plan**

The rule now (modes): a unit that turns into a building keeps its body plan, and takes a bigger size if it covers more ground. The construction vehicle's yard is huge, but its troop carrier body may only be medium or large. The checking program does not notice.

Proposed: a body plan's size list does not apply to a building form.

Recodes: none.

**247. No size example for motorbikes or very small "tanks"**

The rule now (word list, sizes): examples win over measuring, and tanks of every weight are large. No size example names a motorbike, and nothing says whether a name alone makes a unit a tank. The Recon Bike and the Spider Tank are both medium by judgement. The Stealth Tank is large by its name alone.

Proposed: add motorbikes to the medium examples. Say also that "tank" in a name is not enough when a source or a picture shows a machine that is clearly much smaller than the game's main tank.

Recodes: none for certain. The Stealth Tank needs a second look, because its own note calls its hull small, but no source gives its size.

**248. A landing with no button**

The rule now (modes): every mode needs a pattern that switches to it, yet the rule names a flier that lands as a case. The Siege Chopper of Red Alert 2 fits, because it lands with a button. The Orca of Tiberian Dawn has no such button: it sets down by itself at the end of a move order, and on its pad to rearm. So it has no mode, and its notes and weaknesses say that ground weapons can hit it there. The Combat Chinook of Generals, which lands to load troops, is handled the same way.

Proposed: say that a landing with no button of its own makes no mode. What can hit the flier on the ground goes in its notes, and in the weaknesses when it matters in play.

Recodes: none.

**249. Behaviour that only the computer's units show**

The rule now (abilities): nothing says whether something a unit does only for a computer player is an ability. In the Tiberian Dawn code a computer player's Chem Warrior runs from danger, while a human player's normally does not. The batch recorded no ability and explained this in a doubt note.

Proposed: when a player can have the unit, record only what a player's own copy does, and put the rest in a note. A unit that only the computer controls is recorded as it behaves.

Recodes: none.

**252. A role line that only says the role is secret**

The rule now (main role step 1): read the unit's role line, and if it has none, its official one-line description. It does not say what to do with a line that is there but tells nothing. The Cyborg Commando's official profile only says that his role is secret. The batch treated that as no line, so the manual's sentence about stealing vehicles made him an infiltrator. Lines that name no role of ours, such as Multi-Role for the Scorpion Tank, are no problem: the later steps decide, and step 5 reads other official text.

Proposed: add that a line that is empty or only says the role is secret counts as no line. R3 item 4, on which official text counts, is still open and close to this.

Recodes: none.

## Older items that this batch adds to

| Older item | State | R2 units it touches |
| --- | --- | --- |
| R3 1, sizes | settled, still unclear | Recon Bike, Spider Tank (item 247) |
| R3 4, which official text calls a unit by a role | open | Cyborg Commando (item 252) |
| R3 8, confidence and disputed points (with R3 94) | open | Refractor: the pages disagree on what its mirror turns back, which only touches matchup tags. Say in item 8 that matchup tags and pattern links do not lower the level. |
| R3 9, splash buttons and built turrets | open | Mobile Construction Vehicle (item 229). R3 item 9 would give anti-air for a built turret that harms only aircraft; item 229 advises against it. |
| R3 10, a role's test shuts out the job the sources give | open | Spartan (area denial), Black Hand (breaking buildings) |
| R3 11, missing body plans | open | Mobile Construction Vehicle, Recon Bike, Scorpion Tank (see item 244 for the Recon Bike) |
| R3 25, a second life | open | Spartan, Cyborg Commando |
| R3 26, passive abilities give no second role | open | Hijacker (her aura helps friends but gives no buffer role) |
| R3 27, splash and anti-infantry | settled, still unclear | C&C4 Engineer, Firehawk, Black Hand (items 233, 239) |
| R3 44, raider and bombers | settled, still unclear | Firehawk (item 241) |
| R3 46, a vehicle's building form | settled, coders still miss a word | Mobile Construction Vehicle, Spartan |
| R3 54, friendly buildings in combos | open | Black Hand (the Flame Column tower has no tag of its own) |
| R3 63, breaking buildings up close | open | Black Hand |
| R3 73, suppressing fire as disabling | open | Spanner (item 240) |
| R3 74, abilities that work in one form only | open | Cyborg Commando (steals only after losing his legs) |
| R4 145, no role for protecting allies | open | Hijacker |
| R4 174, aim when only the gun's place is known | open | Avatar (arm guns), Scorpion Tank (tail gun) |
| R4 195, weapon effects with no trait | open | Grenadier, Black Hand, Firehawk |
| R4 196, matchups that no tag can say | open | Grenadier and Chem Warrior (death blast), Orca (item 235) |
| R4 199, no note for the whole unit | open | Stealth Tank (how it picks targets when idle) |

## Gaps in the word lists

| Word the coders missed | Units | Asked before |
| --- | --- | --- |
| Body plan: closed utility hull with no troop space | Mobile Construction Vehicle | R3 11 |
| Body plan: open motorbike with fixed launchers | Recon Bike | R3 11 |
| Body plan: tail gun on tracks, with grabbing claws | Scorpion Tank | R3 11 |
| Class and body for a building or fixed-gun form | Mobile Construction Vehicle, Spartan | R3 46 (settled: the form keeps the vehicle's own) |
| Movement trait: unpacks once and never packs up | Mobile Construction Vehicle | no |
| Movement trait: sets itself up after stopping | SSM Launcher; also the Sentry Drone (Generals) | R3 50 (settled as a gap note) |
| Immunity to a harmful ground resource | Chem Warrior | no (R3 79 asks for immunity to a status) |
| Nature: cyborg | Cyborg Commando, Hijacker | no |
| On-death outcome: second life | Spartan, Cyborg Commando | R3 25 |
| Armour model: second life | Spartan, Cyborg Commando | R3 25 |
| Role: breaking buildings up close | Black Hand | R3 63 |
| Area denial for a unit that leaves a fixed gun behind | Spartan | R3 10 |
| Raider for a medium-speed hit-and-run unit (the role exists; speed rules it out) | Spider Tank | R4 136 (settled: speed, a cloak or teleport that every copy has, or a light flier that attacks only the ground) and R3 10 (open) |
| Weapon trait: breaks walls | Grenadier | no (same family as R4 195) |
| Weapon trait: two fires join into a stronger one | Black Hand | no (same family as R4 195) |
| Weapon trait: reloads faster near a friendly base | Firehawk | no |
| Tag for a side's support power | Orca | no |
| Pattern: reflects shots at any range | Refractor | no |
| Pattern: clears enemy mines | C&C4 Engineer | no |

## Left out

- Campaign-only boats still make weapons list naval targets: the naval rule and the batch notes answer it.
- Tiberian Dawn aircraft flagged as hidden from radar: the batch notes say the flag does nothing, so no stealth trait.
- Selling the Spartan's turret: the batch notes treat scrapping as a key that every unit shares.
- A unit that must stop to fire: a vehicle's mount, a soldier's legs or the C&C4 laser carries the weakness, each naming its cause; no movement trait is wanted (R3 50).
- Unpacking once takes no "deploy and anchor" trait: that trait is for units that can pack up again.
- Lasers and cannons are poor only against reinforced buildings: the batch notes already say so.
- High air on the Spanner's repair beam: the repair family lists low air only, but the checking program accepts both air layers in a strategy game, so nothing is coded wrong.
- "Fix everything" does not add buildings to a repair tool's targets: a tool lists only the kinds the sources name.
- A detector's "in-game basis": sensor traits are never our own proposals, so a sourced detector counts.
- Scout from a detector alone (C&C4 Engineer, Spanner): correct by second role step 4.
- A unit named Engineer without the engineer role: the role's description has to fit, and he neither builds nor takes over buildings.
- A wiki calling a whole damage type strong against light units: that is neither official text nor a label on the weapon.
- Speed words such as "fast" leaving C&C4 units at medium: the speed rule and the games registry decide it; how to use the guide's timed race is a question for the batch notes.
- The Refractor's "countered by faster units" tag: its reason is slow turning, which no word holds; a point for the next data check, not a rule.
- Avatar losing its arm guns as "triggered": each gun lost is one event, as the tie-break asks.
- Avatar's weight (profile says heavy, a wiki list says superheavy): the sizes rule asks how the game sorts it, and the profile is the game's own word.
- The Firehawk's "medium" confidence: the tie-break gives it, as sources disagree on the bomb's damage.
- Firehawk magazine trait: settled by the trait's own rule in the sample check.
- A death blast that hurts friends has no tag of its own: the on-death field already records it.
- The Hijacker's aura that spoils aim is no dodge armour: protection that covers allies is an ability.
- A copy of a unit called in by a support power: the tier note holds it.
- A thief's price as a weakness: a judgement, not a rule.
- Stealing a parked aircraft, the grab pattern's wording and the pattern that fits the Spanner's dampeners: questions for the pattern pass.
- Armour tags do not match the battle tanks of C&C4, which the game calls Medium and we code heavy (units with such a tag: Spartan, Refractor, Spider Tank, Cyborg Commando, Scorpion Tank): matchup rule 1 asks for the nearest tag and a reason that names the game's own word, and a doubt note says whom the tag misses.
- The Cyborg Commando's main role comes from a theft that he can only do after he has lost his legs: main role step 1 reads the official text first, and every copy has that button.
- A splash gun that hardly hurts anyone (C&C4 Engineer, against mines): a second role must also fit the role's meaning, and clearing soldiers does not.
- Jet or hovering flight for the Firehawk, whose pages only show wings: the fixed-wing body allows jet alone, and a doubt note says that hovering is not ruled out.
- Family names for units that Renegade has only in its campaign or outside its standard play (Recon Bike, SSM Launcher): the family link rule asks only for the same design in two games of our list, so they count.
- A guide page that carries a word while all five source places are full: the sources rule wants it cited. Three units were set right in the final review: the Scorpion Tank now cites the page, and the Refractor and the Cyborg Commando lost the word.
