# Batch R2: rule problems (Renegade and Kane's Wrath)

**Since 30 December 2026** the rule round is in (word lists 1.4.0). [The list](../r5/rule-fix/README.md) says what changed for each question, and which ones need no change. The text below is as it was before the round.

This is the second list of the batch. It holds what was unclear, silent or odd in the rules while the 22 units of Renegade and Kane's Wrath were coded: 19 new items, 300 to 318. The first list is [rule-problems.md](rule-problems.md). Batch R5 numbers its own items up to 281, so this list starts at 300. Every unit is coded by the current rule meanwhile. No word list or rule has been changed.

**Recodes** says which units would change if Mustafa says yes.

## The ones that matter most

| Item | The problem | What I recommend |
| --- | --- | --- |
| 300 | The biggest tank of Kane's Wrath is coded as a supply truck, because its text says that it can harvest too. | A side ability in a text names no main role. |
| 301 | In a game whose aircraft all fly low, no unit can be anti-air. | Low aircraft are enough there. |
| 302 | Every Renegade soldier has a weak spot, the head, so the word says nothing. | Keep it in the game's notes, and give it only to a unit that is worse off than the rest. |
| 303 | Pistols are coded as a sniper weapon because the game files their damage under "sniper". | Not when the gun fires fast and reaches no further than a rifle. |
| 304 | A unit that strengthens only its owner's own turret counts as a buffer. | Buffer needs a helped teammate. |

## New items

**300. A text that says what a unit can also do** (high)

The rule now (main role step 1): the unit's official line decides, and every role it names is taken in order. The manual's sentence on the MARV says that it can harvest Tiberium. So the largest tank in the game is logistics first and assault second.

Proposed: in step 1, skip a role that the line gives as an extra ("can also", "is able to") when the unit is armed for another job. It can still be a second role.

Recodes: MARV, logistics to assault, with logistics second.

**301. Anti-air where every aircraft flies low** (high)

The rule now (role list): anti-air needs a weapon that reaches high air. Renegade has only low helicopters. So its rocket launchers, the ramjet rifle and the rocket soldiers can't have the role, although guides call them the air defence. Three units carry a gap note.

Proposed: when the registry says that a game has no high air, low air is enough.

Recodes: Mobile Rocket Launcher System and Rocket Soldier Officer gain anti-air by the steps for second roles. Havoc has to be looked at again.

**302. A head hit on every soldier** (high)

The rule now (armour models): a spot that takes extra damage is `weak-point`. In Renegade that is the head of every soldier, so all seven characters have it, and so would every soldier of any shooter.

Choices: A, keep it on each unit. B, write it once in the game's notes, and give the word only to a unit whose weak spot is bigger or worse than its peers'. Recommended: B. A word that every unit carries tells nobody apart.

Recodes under B: the seven characters lose `weak-point`, and links that rest on it move.

**303. The game's damage class makes a gun a sniper** (high)

The rule now (small arms or sniper): a gun is a sniper weapon when the game files it under its sniper damage. The Shadow Team's two pistols are filed there. They fire fast and reach a little less than a rifle, but they are coded as sniper, and that also gives the unit an Allied leaning.

Proposed: add "unless it fires rapidly and does not reach further than the rifle".

Recodes: Shadow Team, sniper to small arms. The break of a combination rule and the leaning go away.

**304. Buffer for one's own turret** (medium)

The rule now (role list): buffer makes nearby allies stronger. The Beam Cannon can charge an Obelisk, but only one of its owner's. In a team game no teammate gains by it.

Proposed: buffer needs an effect that a teammate can get. A boost for one's own building is told in the ability.

Recodes: Beam Cannon loses buffer.

**305. Magazine from a number in a table** (medium)

The rule now (weapon traits): magazine is set only when the sources show the reload as part of how the weapon fights, and a reload time in a table does not count. A later sentence is about bursts that repeat. It says that only a clip or an ammunition count makes such a burst a magazine. Shooters list a clip for nearly every gun, and several coders read that sentence as "any listed clip counts". So they split.

Proposed: say in the rule that a clip size in a table is not enough by itself either.

Recodes: none.

**306. A bullet speed in a shooter's table** (medium)

The rule now (delivery): a speed in the sources means that the shot travels. Renegade's table gives a speed to every gun, although the game's code lands the fast ones at once. Kane's Wrath gives its lasers a speed so high that it means "at once". The batch follows the code in both games.

Proposed: add that a speed which the game itself treats as instant is no travelling shot. Say also that a beam which is held on the target stays a beam, whatever speed the table gives.

Recodes: none. The batch already codes it this way.

**307. Limited ammunition in shooters** (medium)

The rule now (resources): a unit that can run dry has `limited-ammo`. Nearly every Renegade soldier carries a limited stock that a shop terminal fills for free. All seven characters have the word.

Proposed: like item 302, write it once in the game's notes when it holds for everyone, and keep the word for a unit that runs dry in practice.

Recodes: the seven characters may lose it. Raveshaw could keep it, with his thirty rounds.

**308. Who fires in a vehicle for two** (medium)

The word lists name Renegade as the example of a game where the gunner fires and a lone driver takes over. The released code does it a little differently: by default the driver keeps the gun until he gives it to the second seat. The manual says what the word lists say. The four vehicles are coded by the manual and tell both.

Proposed: add "by default the driver decides" to the example.

Recodes: none.

**309. A soldier that the player is** (low)

The rule now (crew basis): Renegade is listed among the games where the seats are read from the game. A single soldier is listed among our own proposals. The seven characters are both. The batch took "from the game".

Proposed: say that the line on a single soldier is about strategy games.

Recodes: none.

**310. A rocket that follows what is under the sights** (medium)

The rule now (homing or lock-on): lock-on has a step in which the player holds the aim and the victim is warned. The rockets of the Mobile Rocket Launcher System follow whatever is under the sights when they leave, with no such step. The batch took rockets with homing.

Proposed: add that lock-on needs a step of its own that the player can see.

Recodes: none.

**311. Does a stream of fire splash?** (medium)

The rule now (weapon traits): splash is harm in an area round the point of impact. A flame stream is wide, but has no single impact. The library is split: of the eight units with a flamethrower, four have splash and four have not. Item 233 asks a question close to it.

Proposed: decide it with item 233. A stream splashes only when a source says that it hits several targets at once.

Recodes: the eight flame units have to be compared once.

**312. "Sniper" in a matchup** (low)

Sniper is another word for the marksman role and also a weapon. The library uses both links for the same sentence ("snipers beat it").

Proposed: use the role when the reason speaks of a unit that keeps its distance, and the weapon when it speaks of the shot.

Recodes: a few links.

**313. A repairer who carries charges** (low)

The rule now (main role step 2): a unit whose only weapon is a tool gets the tool's role. Hotwire has a repair gun and explosive charges. The batch took the tool as her main weapon, so support.

Proposed: "whose main weapon is a tool".

Recodes: none.

**314. Which guide counts as an established site?** (low)

The rule now (confidence): high needs official text or two established sites. For Renegade the second source is often a guide that a player posted on Steam and marked as a first draft. The batch did not count it, so six of the eleven units are medium.

Proposed: say that a guide by one player is no established site.

Recodes: none.

**315. Two sight figures** (medium)

The rule now (range): off-screen means that the weapon reaches past what the unit sees. The data of Kane's Wrath gives each unit two figures: how far it clears the fog, and a vision figure. The registry takes the fog figure, which is the larger one for most units. The Beam Cannon is the other way round: it clears the fog half as far as it shoots, and its vision figure equals its reach. So it is coded off-screen, although its beam needs a clear line to the target.

Proposed: for the off-screen test in this game, use the larger of the two figures. Off-screen is then kept for guns that really need a spotter.

Recodes: Beam Cannon, off-screen to long.

**316. A button that one subfaction lacks** (low)

A unit is coded once for a side and its subfactions. No rule says what to do when one of them lacks a button or has a weapon of its own. The Black Hand's Beam Cannon can't reflect its beam, and only the Marked of Kane has the Venom's second beam.

Proposed: code the main side's version, and name the difference in the ability or the weapon's condition. The batch did it this way.

Recodes: none.

**317. A gun carriage between medium and heavy armour** (low)

The rule now (armour class step 5): compare the unit with the game's tank (heavy) and its soldier. It draws no line between medium and heavy. The Beam Cannon was coded light, then medium. The Mechapede could be either.

Proposed: medium when the unit has less than two thirds of the main tank's staying power against its usual enemy.

Recodes: the Mechapede has to be worked out again.

**318. What a unit gains from riders, donors and bought parts** (low)

The rule now (armour models) names only the parts that a player picks before the fight. The MARV repairs itself with an engineer aboard, and the Mechapede's bought segments have health of their own. The batch codes the unit as it is bought and tells the rest in a note.

Proposed: write that sentence in the rule.

Recodes: none.

## Older items that these games add to

| Older item | Units it touches |
| --- | --- |
| R3 10, a role's test shuts out the job the sources give | Hotwire, Flame Tank and Zone Shatterer: explosive, fire and sonic weapons can't give anti-armour, although a source praises them against vehicles |
| R3 11, missing body plans | Buzzers (a swarm) |
| R3 4, which official text counts | Zone Shatterer: a player site reprints a text by the makers. The batch counts it, because the page says what it copies |
| 230, code comments as labels | MARV: is a table of armour percentages a source that says what a gun hurts? The batch says yes |
| 233, lingering fire is not splash | see item 311 |

## Gaps in the word lists

| Word the coders missed | Units | Asked before |
| --- | --- | --- |
| Handling: walks forward and turns freely, but has no reverse | Mechapede | no |
| Movement: hovers, but stays on land | Zone Shatterer | no |
| Movement: a low swarm that moves like soldiers | Buzzers | no |
| Ability source: gear taken from another unit | Avatar | no |
| Resource: a stock of charged shots, filled at a field | Devourer Tank | no |
| Weapon trait: the shot shows where it came from | Havoc | no (same family as R4 195) |
| Weapon trait: a blast that shakes the view of those nearby | Mobile Artillery | no (same family as R4 195) |
| Two looks with a different size | Raveshaw | no |
| Tag for a large health pool | Mobius | no |
| Pattern: harvest on the move, with no drop-off | MARV | no |
| Pattern: charge the weapon at a resource field | Devourer Tank | no |
| Role: anti-air only through a teammate's mirror | Beam Cannon | no |
| Pattern: call an airlift for yourself | Saboteur, Beam Cannon, Zone Shatterer | no |
| Pattern: mend a building or bridge at once | Saboteur | no |
| Pattern: disarm a planted charge | Hotwire | covered by versions of repair-allies and throw-explosive |

## Left out

- The very short stealth detection of ordinary soldiers in Kane's Wrath: the batch notes say that it earns no word.
- The Saboteur as infiltrator first: his name is the role's other name in the word list. The engineer's work is his second role.
- Getting riding Buzzers off a unit: that is our key for leaving a vehicle.
- One key that captures a building and takes over a wreck: the batch notes settle it for every engineer of the game.
- Boats that only the campaign has: the registry covers the multiplayer mode.
- A tag that stands under both "good against" and "bad against": the matchup rules allow it.
- The field list still calls Renegade "paused" in the line about the research plan. That line belongs to the approved field texts. It can change with the next rule fix.
