# Sample cards

Twelve units, straight out of the card generator: nothing on them was put together by hand. Each one is what the
rules make of one seed: a card, with the parts of the [workshop](workshop-rules.md) on it. Read them to judge whether
the units feel right.

Every weight, count and point behind these cards is a starting value. They will change as the rules are tuned,
and so will the units.

Roll your own: `npm run roll -- --seed <any text>`. Add `--flavour soviet`, `--tier t2`, `--class walker`, `--role scout`, `--spice 4` or `--parts 8` to steer it,
and `--count 5` for five at once.

Rolled on data version `f533951220676b86ee020fc5b2a0590e9066e861bd01debf292561c8f804c4a1` with generator version 0.5.1.

Spice runs from 1 (grounded: common parts that fit the flavour) to 5 (wild: rare mixes).

## The three flavours at each tier

Spice 2 at tier 1 and spice 3 at tiers 2 and 3. The flavour and the tier were chosen; the dice chose the rest. Each unit
has five extra parts, as many as it gets when nobody chooses.

### Bellows-12

A small Soviet powered suit that hunts aircraft with a flamethrower, a charge launcher and a shoulder flak gun. Whoever rushes you while you use the flamethrower gets thrown back by Piston Skip (Space).

*A small Soviet soldier: While airborne it takes much less ranged damage and ignores suppression, but it can't fire until it lands.*

Infantry · T1 · Soviets · role: Anti-air, Anti-armour (also), Area denial (also) · spice 2 · seed `soviet-t1-6~1`

#### Body

- Moves: On foot (Strafe), Slow speed; Leap, Amphibious
- Body: Power suit, Small; Organic; Open
- Armour: Unarmoured (Evasive)
- Sensors: Medium sight
- Crew: Solo
- On death: Respawn

#### Weapons

- Main: Flamethrower, Fire damage, Projectile, Short range, Slow turret mount; hits Infantry, Ground vehicles, Structures; traits: Lingering zone, Minimum range, Spin-up; fired from the Driver / pilot seat
- Second: Explosives, Armour-piercing damage, Ram / kamikaze, Short range, Body aim mount; hits Infantry, Ground vehicles, Low air, High air, Structures; traits: Anti-air; fired from the Driver / pilot seat

#### Parts

- Main gun: **Runs hot**. Glowing barrels do double damage. Glow too long and they lock up. In a fight: you play with the red zone.
- Helmet: **Drone pad**. A small drone circles you and points at the nearest hidden enemy. In a fight: one stray shot takes it down for twenty seconds. Costs: +10% price.
- Shoulders: **Shoulder flak gun** (fires by itself). Locks on to what you keep hitting and fires on the third hit. In a fight: you carry the weight on one side. Costs: +10% price, 5% slower.
- Backpack: **Cable pack**. Leaves a thin wire behind you that trips whoever runs after you. In a fight: teammates trip as well. Costs: +5% price.
- Boots: **Spring heels**. Jump from a roof and you bounce back up from whoever you land on. In a fight: you land hard when nobody is there. Costs: +5% price.
- Belt: **Folding tripod**. Stand still for a second and the gun hits further and tighter. In a fight: you can only turn a quarter circle. Costs: +5% price, 5% slower.
- All parts together: +35% price, 10% slower.

#### How the parts work together

- Whoever rushes you while you use the flamethrower gets thrown back by Piston Skip (Space).
- Piston Skip (Space) shoves them together, right where the charges hurt most.
- Wait until the cable pack has a grip on them. Then use the shoulder flak gun.
- The drone pad keeps watch while the folding tripod keeps you busy.

#### One fight

1. Let the spring heels carry you in before they can set up.
2. Open up with the flamethrower and keep it on them.
3. Then use Piston Skip (Space) to be somewhere else at once.
4. Leave on Piston Skip (Space), before they reload.

#### At the first rank, choose one

- Belt: **Flare belt**. A flare drops where you were hit from and lights up the shooter. In a fight: it lights you up as well. Costs: +5% price.
- Helmet: **Loud radio**. What you look at while you kneel shows on the team's map. In a fight: enemies close by hear the radio. Costs: +5% price.

#### What it cannot do

- Its reach is short. Stay two houses away.
- It is slow. Make it come to you, then go around.
- Nothing on it stops a hit. Whoever shoots first wins.

#### Abilities

- **Piston Skip** (signature): Active, Short cooldown, key Space. While airborne it takes much less ranged damage and ignores suppression, but it can't fire until it lands.

#### Team play

Setup and finisher: A jumper gets a higher view for its team and pings what it sees.

#### How it plays

- As the player: Press Space to get up, over or across what stands in your way. Pick your moment, as it has to recharge.
- Facing it: It can leave the ground and come from above, so look up, and have your aim or a mine ready where it can come down.
- For teammates: It can open a fight from a new angle, so be ready to follow it in.
- What others see: The take-off is plain to see, with a shadow under the unit while it is in the air.
- Controls: LMB Flamethrower, RMB Explosives, Space Piston Skip

#### Strong against

- Marksman / overwatch (role): Gets up and over the ledges and cover that snipers rely on.
- Organic (nature): Its weapons deal damage that works well on this kind of unit.
- Medium (armour): Its weapons deal damage that is strong against this armour.
- Heavy (armour): Its weapons deal damage that is strong against this armour.
- Super-heavy (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Lay mines (ability): Mines and traps on the likely landing spots punish a predictable jump.
- Root / pin (weapon trait): A root holds it where it stands, so it can't jump away.
- Kinetic (damage): This kind of damage works well against this unit's armour, shields or body.
- Explosive (damage): This kind of damage works well against this unit's armour, shields or body.
- Fire (damage): This kind of damage works well against this unit's armour, shields or body.

#### Strengths

- Leap (movement trait): Gets up over cover or obstacles that stop others, so it finds new angles of attack. Paid for by: Leap (movement trait).
- Lingering zone (weapon trait): Ground you hit stays dangerous, forcing enemies to go another way. Paid for by: Lingering zone (weapon trait).
- Evasive (armour model): Shots that looked certain sometimes miss you altogether. Paid for by: Evasive (armour model).

#### Weaknesses

- Leap (movement trait): Its way through the air is easy to read, and each use has to recharge afterwards.
- Slow (speed): Anyone who turns to run will likely get away from you.
- Lingering zone (weapon trait): Patient enemies simply wait it out and lose very little.
- Evasive (armour model): Counting on a dodge that does not come gets you caught.

#### Balance hints

Cost Low, power 2 of 10, complexity 3 of 10, 2 keys. Without its parts: cost Very low, power 1.

#### Counterplay

- Work out where it will land: step away, aim at the spot first, or put a mine or hazard on it.
- Watch the high ground and the far side of cover: it can come at you from a ledge or over the top.

#### Inspiration

- Patterns: `leap`
- Source units: `dow1.tau.kroot-carnivores`, `mechwarrior.clan.elemental`, `mechwarrior.steiner.hatchetman`

### Bellows-7

A large Soviet breakthrough walking tank with a rifle, a magnet beam and a roof laser. The magnet beam needs you close, and Crank Convoy closes the gap.

*A large Soviet walker: Picking a teammate up is near-instant while letting riders out is staggered, so a well-timed pickup saves a teammate from a lethal shot.*

Walker / mech · T2 · Soviets · role: Frontline assault, Transport (also) · spice 3 · seed `soviet-t2-26~2`

#### Body

- Moves: Many legs (Pivot (tank controls)), Medium speed; Climb
- Body: Hull with turret, Large; Crewed machine; Open
- Armour: Heavy (Damage reduction)
- Sensors: Long sight
- Crew: Solo; 6 passenger seats (Passenger (cargo))
- On death: Respawn

#### Weapons

- Main: Small arms, Kinetic damage, Hitscan, Medium range, Limited arc mount; hits Infantry, Ground vehicles, Low air, Structures; fired from the Driver / pilot seat
- Second: Magnetic, Kinetic damage, Beam, Medium range, Free aim mount; hits Ground vehicles, Low air; fired from the Driver / pilot seat

#### Parts

- Main gun: **Wait for it**. Stand still for one second and the next shot does double. In a fight: everyone knows where a still unit is.
- Head: **Roof laser** (fires by itself). Looks up: it shoots drones and aircraft for you. In a fight: it ignores everything on the ground. Costs: +10% price, 5% slower.
- Chest: **Battering knee**. Walk into a wall or a hull and it gives way. In a fight: you stop for a moment after each kick. Costs: +5% price.
- Back: **Spare-parts rack**. Every wreck you pass gives you a crate. A crate mends the last hit you took. In a fight: room for three crates. Costs: +5% price.
- Inside: **Trophy hooks**. Hang a piece of each kill on the hull. Every piece blocks one small hit. In a fight: you lose them all with the hull. Costs: +5% price.
- Inside: **Hidden hatch**. When the hull dies you get out on the far side, unseen. In a fight: you are on foot with a pistol. Costs: +5% price.
- All parts together: +30% price, 5% slower.

#### How the parts work together

- The magnet beam needs you close, and Crank Convoy closes the gap.
- The rifle finishes them off, and the spare-parts rack turns each kill into something.
- The trophy hooks take the hits on the way in, so the battering knee gets there.
- The hidden hatch hides you for the seconds that the rifle needs.

#### One fight

1. Get close behind the hidden hatch before anyone looks your way.
2. Make the one shot of the rifle count.
3. Leave on Crank Convoy, before they reload.

#### At the first rank, choose one

- Shoulders: **Blast bricks**. Bricks blow outwards when a shell hits them. The shell fizzles, and anyone beside you is thrown back. In a fight: your own infantry should not walk next to you. Costs: +10% price, 5% slower.
- Back: **Burning exhaust**. A jet of fire comes out of the back whenever you pull away hard. In a fight: it lights you up at night. Costs: +5% price.

#### Abilities

- **Crank Convoy** (signature): Passive. Picking a teammate up is near-instant while letting riders out is staggered, so a well-timed pickup saves a teammate from a lethal shot.
- **Slam the ground**: Active, Medium cooldown, key R. Wind up and keep moving; half a second later the slam lands wherever you have got to and hurts every enemy around you. You cannot shoot until it does.
- **Become invulnerable**: Active, Long cooldown, key Shift. Allies in a small field, or one chosen ally, can be hurt but can't die for a few seconds, because health stops at a floor; a thrown device makes the field and can be shot, and a halo over a single ally counts down the time left.

#### Team play

Needs an escort: Ping the driver when you need moving, meet it after a respawn, and agree where it should set you down.

#### How it plays

- As the player: Your skill is routing and timing: a safe path, and a drop that lands with your team's push. Get in among several enemies on the ground, then slam: the ring hits all of them at once, and you do not have to aim. Press Shift at the right moment: when the enemy commits its burst, or to buy the seconds your teammates need to arrive.
- Facing it: Watch where it is heading: it is bringing teammates that way, so you know what is coming. Get out of its beam and you drop free.
- For teammates: Escorts keep anti-armour off the carrier, and the carrier repays them by pulling hurt teammates out of fights.
- What others see: Any riders show as seat pips on its nameplate, with their class icons for the carrier's own team.
- Controls: LMB Small arms, RMB Magnetic, R Slam the ground, Shift Become invulnerable

#### Strong against

- Structures (target): Can move teammates past turrets and fixed defences and set them down behind them.
- Squad (crew): Soldiers who move as a group stand inside one ring together, and all of them are hit.
- Deploy / anchor (movement trait): A planted unit cannot step over the edge of the ring before the blow lands.
- Short or less (range): Anyone who has to come close to do harm stands inside the ring while they do it.
- Bombard an area (ability): A bombardment gives warning, so it can get its protection up or get clear before the strike lands.

#### Countered by

- Anti-armour (role): A loaded carrier is a prize: killing it leaves whoever it was moving stranded right there.
- Splash (weapon trait): Splash catches it and the teammates beside it as it lets them go.
- Aircraft (class): Fliers feel nothing of the wave and can shoot from above it all day.
- Long or more (range): Enemies who shoot from far off never come near the ring.
- Silence / disarm (weapon trait): Silenced before it starts, it can't put up its protection at all.

#### Strengths

- 2 or more (passenger seats): Moves several teammates faster than they walk, protected inside, and puts them down where the team needs them. Paid for by: 2 or more (passenger seats).
- Slam the ground (ability): Hits every enemy on the ground around it at once, with no need to aim. Paid for by: Slam the ground (ability).
- Become invulnerable (ability): Keeps teammates in a small area from dying for a few seconds, which can turn a lost fight around. Paid for by: Become invulnerable (ability).

#### Weaknesses

- 2 or more (passenger seats): Riders can't fight from inside, so a loaded carrier caught in the open takes several players out of the fight, and if it dies they are thrown out hurt.
- Slam the ground (ability): The ring starts right under it, so it has to get in among the enemy before the slam does anything.
- Become invulnerable (ability): The field comes from a device that can be shot, and when the floor ends, hurt allies fall to the next burst.
- Large (size): Stray shots that would miss a smaller body tend to find you.

#### Balance hints

Cost Medium, power 7 of 10, complexity 5 of 10, 3 keys. Without its parts: cost Medium, power 6.

#### Counterplay

- Catch it loaded: kill it while it is moving teammates, before it gets them where they are going.
- Cover the drop: teammates are easiest to hit just as it lets them go, so have splash and pre-aimed fire ready there.
- Stay out of its reach: the ring has a fixed edge, and nothing beyond that edge is touched.
- Stop wasting fire and wait it out: back off, reposition and save your burst for the moment it ends.

#### Inspiration

- Patterns: `carry-passengers`, `ground-slam`, `become-invulnerable`
- Source units: `mechwarrior.clan.dire-wolf`, `supcom.uef.atlantis`, `tempest-rising.veti.thunderhead`

### Girder

A huge Soviet walking fortress that hunts armour with a machine gun, a rocket rack and a rear autocannon. Elk Breaker makes the wrecks, and the shell press lives off them.

*A huge Soviet walker: Its own attacks or abilities cost health, and lost health makes it hit harder, so it can power itself up on purpose.*

Walker / mech · T3 · Soviets · role: Anti-armour · spice 3 · seed `soviet-t3-37~2`

#### Body

- Moves: Two legs (Pivot (tank controls)), Medium speed; Amphibious
- Body: Multi-turret giant, Huge; Crewed machine; Open
- Armour: Super-heavy (Single health bar)
- Sensors: Medium sight; Lingering sight
- Crew: Driver + gunner + commander; alone: Auto-gunner
- On death: Bail out

#### Weapons

- Main: Machine gun, Kinetic damage, Hitscan, Medium range, Free aim mount; hits Infantry, Ground vehicles, Low air, Structures; fired from the Driver / pilot seat
- Second: Rockets, Armour-piercing damage, Projectile, Medium range, Auto-target mount; hits Infantry, Ground vehicles, Low air, Structures; fired from the Gunner seat

#### Parts

- Main gun: **Bouncing shots**. Shots bounce off walls once, so you can hit around a corner. In a fight: your own bounce can hit you.
- Head: **Sensor mast**. Stand still and the mast goes up: you see over walls and roofs. In a fight: everyone can see the mast too. Costs: +10% price.
- Shoulders: **Spark fence**. Anyone who touches your flanks gets a shock and stumbles. In a fight: it drains while you stand in water or rain. Costs: +10% price.
- Back: **Rear autocannon** (fires by itself). A small turret that watches your back and shoots at chasers. In a fight: it only turns through the rear half. Costs: +10% price, 5% slower.
- Legs and feet: **Stilt legs**. You stand high enough to shoot over teammates, and they can shelter under you. In a fight: knock out a leg and you fall over. Costs: +5% price, 5% slower.
- Inside: **Shell press**. Presses a heavy shell from every wreck you drive over. In a fight: holds two. The third is wasted. Costs: +5% price.
- All parts together: +40% price, 10% slower.

#### How the parts work together

- Elk Breaker makes the wrecks, and the shell press lives off them.
- The sensor mast shows you where they are, and the machine gun only needs a clear line.
- The rear autocannon slows them down just enough for the rockets to hit.
- The stilt legs see further than you do, and the machine gun uses every metre of it.

#### One fight

1. Find them with the sensor mast before they find you.
2. Pick the wall, not the enemy, and let the machine gun do the corner.
3. Leave the rockets between you and them.

#### At the first rank, choose one

- Back: **Heat pack**. Stores the heat of your gun and lets it out in your next melee hit. In a fight: full packs burn you slowly. Costs: +5% price.
- Head: **Heat sinks**. The gun cools twice as fast, so you fire in longer bursts. In a fight: they glow, and heat-seeking shots prefer them. Costs: +10% price.

#### What it cannot do

- Once it is in, it can't get out: cut it off.

#### Abilities

- **Elk Breaker** (signature): Passive. Its own attacks or abilities cost health, and lost health makes it hit harder, so it can power itself up on purpose.
- **Pull a target**: Channel, Long cooldown, key R. A hook that drags a target to you, or drags you to one heavier than you, closing the gap.
- **Heal from a harmful effect**: Channel, Medium cooldown, key Shift. While a key is held, a field soaks up one kind of enemy shot, such as energy bolts, and turns it into health; everything else gets through.
- **Strike back when hit**: Active, Long cooldown, key Q, Commander seat. On Q, turns incoming attacks back for a moment. Shots fly back toward the attacker or where the unit aims, attackers can be stunned, and then it cools down.

#### Team play

Bait and trap: Teammates keep the enemy's long-range units off it so it can use its peak.

#### How it plays

- As the player: You play close to the edge: your wounds give you a bonus, so you need not run for healing at half health. Your pull rewards aim and timing: grab the enemy that is standing out of position. Some harm heals you instead: know what feeds you, use it, and stay wary of everything else. Press Q to turn incoming attacks back for a moment; after that it has to cool down.
- Facing it: Don't trade blows with it at low health: back off, let your team's fire finish it, or stun it and burst it in one go. While it has you, you can't fire. A short yank ends by itself; if it drags on, hold F to struggle free and call for help. Hold your fire while it is turning attacks back on you, and hit it once that is over.
- For teammates: Think before you heal it: healing takes its bonus away, but left low it can die to the next hit.
- What others see: A rising red glow, steam or angry sparks on the model, readable from above.
- Controls: Driver / pilot: LMB Machine gun, R Pull a target, Shift Heal from a harmful effect · Gunner: LMB Rockets · Commander: Q Strike back when hit

#### Strong against

- Artillery / siege (role): Artillery hiding behind its front line is dragged into brawling range.
- Marksman / overwatch (role): Snipers holding a far sightline are pulled off it.
- Tank / ground vehicle (class): Lone vehicles are pulled out of the fight, away from their escort.
- Energy (damage): Energy shots fired into its field heal it instead of hurting it.
- Short or less (range): Melee and short-range attackers have to come close to it, where attacking it can backfire.

#### Countered by

- Long or more (range): Long-range units can finish it from afar instead of trading blows while it is at its most dangerous.
- Fast or more (speed): Quick targets sidestep the grab and close in while it is on cooldown.
- Cannon (weapon): Its field drinks one kind of shot only, and a cannon shell goes through it at full strength.
- Heavy (armour): Tough attackers can take whatever it strikes back with and fight on.
- Armour-piercing (damage): This kind of damage works well against this unit's armour, shields or body.

#### Strengths

- Rage when wounded (ability): Losing health makes its attacks stronger, so a wounded one can still turn a losing fight. Paid for by: Rage when wounded (ability).
- Pull a target (ability): Grabs one enemy and pulls it out of its group into your team's guns, and it can't fire while held. Paid for by: Pull a target (ability).
- Heal from a harmful effect (ability): Some harm that would hurt or slow another unit gives it health back instead. Paid for by: Heal from a harmful effect (ability).
- Strike back when hit (ability): It can strike back at enemies who attack it up close, so brawlers and flankers take a real risk. Paid for by: Strike back when hit (ability).

#### Weaknesses

- Rage when wounded (ability): Its own attacks cost health, so it can drop itself into easy reach of a finishing blow.
- Pull a target (ability): One target at a time; it stands still and holds fire while it pulls, and a missed grab leaves it waiting.
- Heal from a harmful effect (ability): It drinks only one kind of shot and only while the key is held; every other attack goes through.
- Strike back when hit (ability): The reflection lasts only a moment and then waits out a cooldown, so attackers hold fire until it drops.

#### Balance hints

Cost Very high, power 6 of 10, complexity 10 of 10, 4 keys. Without its parts: cost Very high, power 5.

#### Counterplay

- Finish it in one burst: take it from healthy to dead before its wounds can help it.
- Kite it: keep your distance while it is wounded and let your team's fire add up.
- Dodge the grab or break line of sight before the pull starts; it is easy to see and often loud.
- When you see it heal, take away what feeds it: stop that attack, or fight it somewhere else.
- Test it before you commit: see how it answers an attack, then strike from where or when it can't.

#### Inspiration

- Patterns: `rage-when-wounded`, `pull-target`, `heal-from-debuff`, `retaliate-on-hit`
- Source units: `iron-harvest.usonia.stark`

### Nimbus R1

A large Allied scouting carrier with a long rifle, a laser and a rocket rack. The long rifle sees further than you do, and Meridian Relay (Q) uses every metre of it.

*A large Allied vehicle: A short sweep in a wide cone ahead of you, through walls, that highlights everyone it finds for a moment.*

Tank / ground vehicle · T1 · Allies · role: Scout / recon, Artillery / siege (also) · spice 2 · seed `allied-t1-7~1`

#### Body

- Moves: Wheels (Steer), Medium speed
- Body: Troop carrier, Large; Crewed machine; Open
- Armour: Light (Directional armour)
- Sensors: Long sight
- Crew: Solo
- On death: Bail out

#### Weapons

- Main: Sniper, Armour-piercing damage, Hitscan, Long range, Free aim mount; hits Infantry, Ground vehicles, Low air; fired from the Driver / pilot seat
- Second: Laser, Energy damage, Beam, Medium range, Radial mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Minimum range; fired from the Driver / pilot seat

#### Parts

- Main gun: **Marks what it hits**. Whatever you hit glows for your team for three seconds. In a fight: it does a little less damage by itself.
- Front: **Glare lamps**. Whoever you shine on shows up for your whole team, and can't see past the light. In a fight: the light gives you away at any distance. Costs: +5% price.
- Sides: **Grab rails**. Up to three teammates on foot can hang on and shoot from there. In a fight: they fall off when you are hit hard. Costs: +5% price.
- Rear: **Rocket rack** (fires by itself). Throws a volley over your roof at every target you hit three times in a row. In a fight: nothing happens until you land the third hit. Costs: +15% price, 5% slower.
- Running gear: **Spiked treads**. Anything you roll over keeps limping for a while. In a fight: they tear up the ground, so your path stays visible. Costs: +5% price, 5% slower.
- Inside: **Black box**. Whoever destroys you stays visible to your team for half a minute. In a fight: it only works once you are gone. Costs: +5% price.
- All parts together: +35% price, 10% slower.

#### How the parts work together

- The long rifle sees further than you do, and Meridian Relay (Q) uses every metre of it.
- The black box shows you where they are, and the laser only needs a clear line.
- The glare lamps find them first, and Meridian Relay (Q) reaches them behind a wall.
- The grab rails bring teammates close, and that is where the long rifle works best.

#### One fight

1. Find them with the glare lamps before they find you.
2. Open up with the long rifle and keep it on them.
3. Then use Meridian Relay (Q) so everyone sees what is left.
4. Leave the rocket rack between you and them.

#### At the first rank, choose one

- Sides: **Folding outriggers**. Stand still and they drop: the gun stops kicking and hits a fifth harder. In a fight: it takes a moment to pull them in again. Costs: +5% price, 5% slower.
- Roof: **Loudspeaker**. Teammates close by reload faster as long as you keep firing. In a fight: your position shows on the enemy map while it plays. Costs: +5% price.

#### What it cannot do

- Once it is in, it can't get out: cut it off.
- Nothing on it stops a hit. Whoever shoots first wins.

#### Abilities

- **Meridian Relay** (signature): Active, Medium cooldown, key Q. A short sweep in a wide cone ahead of you, through walls, that highlights everyone it finds for a moment.
- **Cloak**: Passive. Passive: hidden whenever you neither move nor attack; moving or firing shows you, and you vanish again a moment after you stop.

#### Team play

Spotter: The scanner finds targets for snipers, artillery and called strikes beyond their own sight.

#### How it plays

- As the player: Scan when your team needs eyes: before a push, when a flank has gone quiet, or when a hidden enemy is about. Being hidden does not shield you: splash, mines and area effects hurt you as usual.
- Facing it: A visible pulse or sweeping ring and a sound tell you that you have been revealed; you have a few seconds before the enemy team reacts.
- For teammates: The scan is the team's answer to enemies that hide, so act on it while it shows them.
- What others see: A team-coloured pulse or sweep shows the scan going out, visible to both teams.
- Controls: LMB Sniper, RMB Laser, Q Meridian Relay

#### Strong against

- Stealth (sensor): Stealthy units are shown to the whole team for as long as the reveal lasts.
- Cloak (ability): Cloaked units inside the scan are uncovered for the team.
- Burrow or submerge (ability): Burrowed or submerged units inside the scan are uncovered for the team.
- Shroud an area (ability): A scan lights up what hides under a shroud field, at least for a moment.
- Deploy a turret (ability): Automatic turrets and bots cannot fire at what they cannot see, so they ignore it while it stays hidden.

#### Countered by

- Fast or more (speed): Fast units are out of the scanned area before the team can act on what it showed.
- Heavy or more (armour): A head-on armoured push does not rely on hiding, so the scan has little to uncover.
- Detector (sensor): A detector uncovers it for the whole team, and once seen it can be targeted like any other unit.
- Reveal an area (ability): A scan over its position shows it for a few seconds.
- Splash (weapon trait): Splash and area damage hit it without a target, so fire at a shimmer still lands.

#### Strengths

- Scout / recon (role): Finds hidden enemies and targets for the team beyond its own sight. Paid for by: Reveal an area (ability).
- Cloak (ability): While hidden it cannot be seen or targeted, so it can pick its moment to start a fight. Paid for by: Cloak (ability).

#### Weaknesses

- Reveal an area (ability): Information only: the scan deals no damage, so it is wasted unless the team acts on it.
- Cloak (ability): Detectors, scans and enemies close by give it away, and area fire hits it even while unseen.
- Large (size): Stray shots that would miss a smaller body tend to find you.
- Light (armour): Drawn out shootouts rarely end well for you.

#### Balance hints

Cost High, power 5 of 10, complexity 5 of 10, 2 keys. Without its parts: cost Medium, power 4.

#### Counterplay

- A scan does no damage by itself: get into hard cover or move before their team can act on it.
- Hunt the unit that scans: with it gone, their team gets no new scans.
- Scan the area: a reveal on a key or an item shows cloaked units there for a few seconds.

#### Inspiration

- Patterns: `reveal-area`, `cloak`
- Source units: `coh1.british.commandos`, `coh1.british.sappers`, `sc2.protoss.oracle`

### Sleetlight R7

An Allied powered suit that hunts aircraft with a long rifle, a rifle and a backpack mortar. You pull yourself along with a harpoon: slow to start, very fast in a straight line.

*A medium Allied soldier: A thrown grenade with a small blast that makes soldiers shoot each other briefly; vehicle crews are sealed against it.*

Infantry · T2 · Allies · role: Anti-air · spice 3 · seed `allied-t2-33~2`

#### Body

- Moves: Jetpack / wings (Strafe), Medium speed
- Body: Power suit, Medium; Organic; Open
- Armour: Medium (Zonal damage)
- Sensors: Medium sight; Stealth, Detector
- Crew: Solo
- On death: Respawn

#### Weapons

- Main: Sniper, Energy damage, Hitscan, Long range, Free aim mount; hits Infantry, Ground vehicles, Low air; traits: Charge-up, Heals on hit, Slow; fired from the Driver / pilot seat
- Second: Small arms, Kinetic damage, Hitscan, Medium range, Free aim mount; hits Infantry, Ground vehicles, Low air, High air, Structures; traits: Anti-air; fired from the Driver / pilot seat

#### Parts

- Main gun: **Marks what it hits**. Whatever you hit glows for your team for three seconds. In a fight: it does a little less damage by itself.
- Helmet: **Loud radio**. What you look at while you kneel shows on the team's map. In a fight: enemies close by hear the radio. Costs: +5% price.
- Shoulders: **Shoulder camera**. Peeks over walls for you and shows who is behind them. In a fight: it sticks out, and people see it. Costs: +5% price.
- Backpack: **Backpack mortar** (fires by itself). Unfolds over your shoulder when you kneel, and covers you. In a fight: only while you kneel. Costs: +15% price, 5% slower.
- Boots: **Spike boots**. You run over ice, rubble and roofs at full speed. In a fight: on metal they ring like a bell. Costs: +5% price.
- Belt: **Tool belt**. You open doors, mend machines and dig out mines twice as fast. In a fight: both hands are full while you do it. Costs: +5% price.
- Breaks a rule: **Moves by cable**. You pull yourself along with a harpoon: slow to start, very fast in a straight line. In a fight: without a wall to hook, you are stuck. Costs: +10% price.
- All parts together: +45% price, 5% slower.

#### How the parts work together

- Parhelion Bind (Q) slows them down just enough for the long rifle to hit.
- Wait until the harpoon has a grip on them. Then use the rifle.
- Whoever rushes you while you use the backpack mortar gets thrown back by Parhelion Bind (Q).
- The tool belt keeps the group standing while the loud radio gives it a reason to stay together.

#### One fight

1. Let the harpoon carry you in before they can set up.
2. Open up with the long rifle and keep it on them.
3. Then use Parhelion Bind (Q) and they get slower and worse.
4. Leave on the spike boots, before they reload.

#### At the first rank, choose one

- Chest: **Folding gun shield**. Stand still for a second and two plates fold out in front of you. In a fight: your back stays bare, and the plates fold in when you move. Costs: +5% price, 5% slower.
- Shoulders: **Shoulder plates**. Turn a shoulder to a shot and it takes half. In a fight: you aim worse while you do. Costs: +5% price, 5% slower.

#### Abilities

- **Parhelion Bind** (signature): Active, Long cooldown, key Q. A thrown grenade with a small blast that makes soldiers shoot each other briefly; vehicle crews are sealed against it.
- **Sap enemy fire**: Active, Medium cooldown, key R. Curse a spot for a few seconds: every hit the enemies there take spoils their aim a little more, up to a limit, and none of it comes back until the curse ends.
- **Reinforce a squad**: Passive. AI followers come with it, and each one lost comes back by itself after a delay, free, up to a cap. They are workers or an escort, and the whole crew ends when it dies.

#### Team play

Setup and finisher: Follow up with a strike while the enemy is confused.

#### How it plays

- As the player: Your confusion effect does no damage itself; its worth is in the crowd. Wait for the enemy to bunch up (a push through a choke point, a group around a tank), use it and get out. Get it onto the enemy as the fight starts: for a while their guns do less, so your team wins the exchange. There is no key for the refill: lost squad members or followers come back after a wait, so your job is to stay alive.
- Facing it: If this catches you, try to get away from your teammates; the effect is short.
- For teammates: Stay out of the confused units' reach: they may fire on you too if you stand near them.
- What others see: Confused units get a ring and an icon that everyone can see from above.
- Controls: LMB Sniper, RMB Small arms, Q Parhelion Bind, R Sap enemy fire

#### Strong against

- Infantry (class): Squads of soldiers bunched behind cover shoot each other.
- Frontline assault (role): A front-line brawler does less damage under it, so its push stalls.
- Rally allies (ability): It takes back much of what a rally call gave the enemy.
- Marksman / overwatch (role): Picking off one member at a time barely dents a squad that refills between shots.
- Medium (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Tank / ground vehicle (class): Vehicle crews are sealed against the gas and can run the thrower down.
- Long or more (range): Long-range fire kills the thrower before it is close enough to throw.
- Fast or more (speed): A fast unit gets out of its reach before it matters.
- Anti-infantry (role): Fast-firing anti-infantry weapons keep the soft followers down and stop their work.
- Raider / flanker (role): Flankers slip past the crew and go straight for the master, which ends every follower at once.

#### Strengths

- Confuse enemies (ability): Breaks up a bunched enemy group: for a few seconds enemy fire can land on their own side. Paid for by: Confuse enemies (ability).
- Sap enemy fire (ability): Makes enemies fight worse for a while, so its team comes out of the exchange ahead. Paid for by: Sap enemy fire (ability).
- Reinforce a squad (ability): Its followers come back by themselves and for free, so killing them only buys a delay. Paid for by: Reinforce a squad (ability).
- Jetpack / wings (movement): Walls that hold others back are a short hop for you. Paid for by: Jetpack / wings (movement).

#### Weaknesses

- Confuse enemies (ability): Short, and needs bunched enemies: spread-out ones barely suffer, immune units ignore it, and the confused may still fire on your side.
- Sap enemy fire (ability): Needs its team to keep hitting them: against enemies nobody shoots, the curse does nothing.
- Reinforce a squad (ability): Its followers are soft and work or fight away from it, and its own death ends the whole crew.
- Jetpack / wings (movement): In mid hop there is nothing at all to hide behind.

#### Balance hints

Cost High, power 8 of 10, complexity 7 of 10, 3 keys. Without its parts: cost Medium, power 6.

#### Counterplay

- Spread out: a confused unit with no friend in reach can't hurt its own side, though it may still fire on the user's units.
- Kill the carrier before it gets close: turrets, aircraft and long-range fire can catch it on the way in.
- Pull back or fight from cover while your fire is weak: you can still move and shoot, only less well.
- Killing a few only buys time, so finish the whole group or destroy what keeps refilling it.

#### Inspiration

- Patterns: `confuse-enemies`, `sap-enemy-fire`, `reinforce-squad`
- Source units: `ra2.yuri.chaos-drone`

### Rime A8

A large Allied breakthrough tank with a machine gun, a mortar and a rocket rack. Lumen Trap (Q) wears them down while the machine gun chips at the armour.

*A large Allied vehicle: Draw a line on the ground; the beam comes down and follows it to the end by itself for as long as you live*

Tank / ground vehicle · T3 · Allies · role: Frontline assault, Anti-infantry (also) · spice 3 · seed `allied-t3-17`

#### Body

- Moves: Wheels (Steer), Medium speed
- Body: Hull with turret, Large; Crewed machine; Open
- Armour: Super-heavy (Recharging shield)
- Sensors: Short sight; Detector, Radar
- Crew: Driver + gunner; alone: Auto-gunner
- On death: Bail out

#### Weapons

- Main: Machine gun, Kinetic damage, Hitscan, Medium range, Slow turret mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Slow, Damage over time; fired from the Driver / pilot seat
- Second: Artillery / mortar, Explosive damage, Lobbed, Long range, Limited arc mount; hits Infantry, Ground vehicles, Structures; fired from the Gunner seat

#### Parts

- Main gun: **Marks what it hits**. Whatever you hit glows for your team for three seconds. In a fight: it does a little less damage by itself.
- Roof: **Shell catcher**. A small launcher shoots the first rocket or missile out of the air. In a fight: two shots, then it reloads for a long time. Costs: +15% price, 5% slower.
- Front: **Probe arm**. Feels around corners: what stands behind the next wall shows as an outline. In a fight: reaches one wall deep and no further. Costs: +5% price.
- Rear: **Rocket rack** (fires by itself). Throws a volley over your roof at every target you hit three times in a row. In a fight: nothing happens until you land the third hit. Costs: +15% price, 5% slower.
- Running gear: **Low suspension**. Stand still and the hull sinks: only the turret can be hit from the front. In a fight: getting up again takes a full second. Costs: +10% price.
- Inside: **Fire bottles**. Put out the first fire on board by themselves. In a fight: one use. Costs: +5% price.
- All parts together: +50% price, 10% slower.

#### How the parts work together

- Lumen Trap (Q) wears them down while the machine gun chips at the armour.
- The mortar covers the ground around you while Lumen Trap (Q) needs your attention.
- The fire bottles make the fight longer, and the shell catcher gets better the longer it lasts.
- The probe arm finds them first, and the rocket rack reaches them behind a wall.

#### One fight

1. Get close behind the low suspension before anyone looks your way.
2. Open up with the machine gun and keep it on them.
3. Then use Lumen Trap (Q) to make that ground yours.
4. Leave the mortar between you and them.

#### At the first rank, choose one

- Sides: **Blast bricks**. Bricks blow outwards when a shell hits them. The shell fizzles, and anyone beside you is thrown back. In a fight: your own infantry should not walk next to you. Costs: +10% price, 5% slower.
- Rear: **Smoke exhaust**. Your exhaust turns black at top speed and hides everything behind you. In a fight: the trail points straight back at you. Costs: +5% price.

#### Abilities

- **Lumen Trap** (signature): Active, Medium cooldown, key Q. Draw a line on the ground; the beam comes down and follows it to the end by itself for as long as you live, and you are free to fight meanwhile.
- **Block abilities**: Passive. Your weapon's hits block the target's abilities for a moment.
- **A shield that absorbs damage**: Active, Long cooldown, key R. On R, raise a barrier, and every bit of damage it soaks makes your own attacks hit harder for a while.

#### Team play

Setup and finisher: Hold enemies in its path with a root, a slow or a pull, because a creeping beam hits hard only those who cannot leave.

#### How it plays

- As the player: Bring the beam down on ground you can see and run it over what cannot or will not move: a planted unit, a turret, a held point. Your block shuts off enemy abilities for a time; the skill is landing it just before your team strikes. Press R to raise the shield just before the big hit lands: too early and it is waited out or shot away, too late and it saves nothing.
- Facing it: A bright column burns on the ground and creeps your way: step sideways out of its path and keep walking.
- For teammates: Guard the caller while the beam burns, and wait on the side that it drives the enemy to.
- What others see: A bright column in team colour stands where the beam burns, and a short line on the ground shows which way it is heading.
- Controls: Driver / pilot: LMB Machine gun, Q Lumen Trap, R A shield that absorbs damage · Gunner: LMB Artillery / mortar

#### Strong against

- Deploy / anchor (movement trait): A planted unit needs time to pack up, and the beam burns it all that while.
- Structures (target): Buildings and turrets cannot step out of the beam's path.
- Slow or less (speed): Slow units get out of the beam's path late or not at all.
- Mobility (ability type): A unit that gets away with an ability on a key finds that key locked and is stuck in the fight.
- Defence (ability type): A unit that stays alive with an ability on a key can't use it for a while.

#### Countered by

- Fast or more (speed): Fast units read where the line leads and are gone long before the beam gets there.
- Block abilities (ability): Whatever stops abilities stops the beam in the middle of its path.
- Long or more (range): The block has a limited reach, so long-range units can hit the blocker from outside it.
- Become invulnerable (ability): Phasing out or turning immune sheds the block or keeps it from landing.
- Shield-breaker (weapon trait): Weapons made to break shields strip the shield in a fraction of the time.

#### Strengths

- Steer a beam from orbit (ability): Burns whatever stays in the beam's path, on any ground it can see, without going there itself. Paid for by: Steer a beam from orbit (ability).
- Block abilities (ability): Shuts off enemy abilities for a time so the team can finish the target. Paid for by: Block abilities (ability).
- A shield that absorbs damage (ability): Damage the barrier soaks feeds the unit's attacks, so shooting at the barrier helps it. Paid for by: A shield that absorbs damage (ability).
- Artillery / mortar (weapon): From behind your own lines, it can break up a push. Paid for by: Artillery / mortar (weapon).

#### Weaknesses

- Steer a beam from orbit (ability): The path is fixed once it is drawn, so enemies who read the line are never where the beam goes.
- Block abilities (ability): Leaves enemy weapons alone, so a target with a strong gun still fights back, and units with few abilities lose little.
- A shield that absorbs damage (ability): The shield holds only so much for only so long, and while it recharges there is nothing in the way.
- Artillery / mortar (weapon): Every shell gives away where it came from, and they come looking.

#### Balance hints

Cost Very high, power 8 of 10, complexity 5 of 10, 3 keys. Without its parts: cost Very high, power 7.

#### Counterplay

- Keep walking, sideways and away from the beam's path: it creeps, and whoever keeps moving is not caught.
- Go for the caller: once they are down, the beam is gone.
- Keep your distance from the blocker: the block has to land on you first.
- Stop firing into it: a shield holds only so much for only so long, so wait it out and spend your burst once it is gone.

#### Inspiration

- Patterns: `steer-orbital-beam`, `block-abilities`, `raise-shield`
- Source units: `hw1.prophet-of-regret.prophet-of-regret`

### Wisteria Mist

An Empire gun truck that holds ground with an autocannon, a repair arm and a rocket rack. With the repair arm your friends stay near, and the autocannon pays them back.

*A medium Empire vehicle: On Q, nothing can lock onto you and you vanish from radar for a few seconds; the wait before the next use leaves you open.*

Tank / ground vehicle · T1 · Empire · role: Area denial, Raider / flanker (also) · spice 2 · seed `empire-t1-6~1`

#### Body

- Moves: Wheels (Steer), Very fast speed
- Body: Open mount, Medium; Crewed machine; Open
- Armour: Light (Evasive)
- Sensors: Medium sight; Radar
- Crew: Driver + gunner; alone: Auto-gunner
- On death: Bail out

#### Weapons

- Main: Autocannon, Armour-piercing damage, Projectile, Medium range, Free aim mount; hits Infantry, Ground vehicles, Low air, High air, Structures; fired from the Driver / pilot seat
- Second: Repair tool, Repair damage, Beam, Short range, Free aim mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Homing; fired from the Gunner seat

#### Parts

- Main gun: **Marks what it hits**. Whatever you hit glows for your team for three seconds. In a fight: it does a little less damage by itself.
- Roof: **Loudspeaker**. Teammates close by reload faster as long as you keep firing. In a fight: your position shows on the enemy map while it plays. Costs: +5% price.
- Front: **Foam bar**. Lays a strip of foam that puts out fires and hides tracks. In a fight: holds enough for ten seconds, refilled at base. Costs: +5% price.
- Sides: **Blast bricks**. Bricks blow outwards when a shell hits them. The shell fizzles, and anyone beside you is thrown back. In a fight: your own infantry should not walk next to you. Costs: +10% price, 5% slower.
- Rear: **Rocket rack** (fires by itself). Throws a volley over your roof at every target you hit three times in a row. In a fight: nothing happens until you land the third hit. Costs: +15% price, 5% slower.
- Inside: **Fire bottles**. Put out the first fire on board by themselves. In a fight: one use. Costs: +5% price.
- All parts together: +40% price, 10% slower.

#### How the parts work together

- With the repair arm your friends stay near, and the autocannon pays them back.
- The fire bottles keep the group standing while the loudspeaker gives it a reason to stay together.
- The autocannon finds them first, and the rocket rack reaches them behind a wall.
- The foam bar gives you back what you lose, and the fire bottles need exactly that time.

#### One fight

1. Send the rocket rack ahead and see who shoots.
2. Open up with the autocannon and keep it on them.
3. Throw them off with the blast bricks and back away.

#### At the first rank, choose one

- Roof: **Rain tank**. Sprays water around you: fires go out, and electric weapons jump twice as far. In a fight: that goes for their electric weapons too. Costs: +5% price, 5% slower.
- Front: **Dozer blade**. Drive into wrecks, crates and small units and they slide ahead of you as moving cover. In a fight: you can't shoot low over the blade while it is down. Costs: +10% price, 10% slower.

#### Abilities

- **Heron Mask** (signature): Active, Short cooldown, key Q. On Q, nothing can lock onto you and you vanish from radar for a few seconds; the wait before the next use leaves you open.
- **Reinforce a squad**: Passive. AI followers come with it, and each one lost comes back by itself after a delay, free, up to a cap. They are workers or an escort, and the whole crew ends when it dies.

#### Team play

Setup and finisher: Time your move to the jamming: while it works, the enemy can rely less on their electronics, and that is your opening.

#### How it plays

- As the player: Press Q to spoil the enemy's electronics, then make your move before they work again. There is no key for the refill: lost squad members or followers come back after a wait, so your job is to stay alive.
- Facing it: Your electronics may be failing you: do not trust your minimap, your missile lock or your own jammer, and use your eyes.
- For teammates: Protect the jammer: when it goes down, what it does to the enemy's electronics stops.
- What others see: Crackling static hangs over whatever is being jammed, bright for the unit's own team and faint for enemies.
- Controls: Driver / pilot: LMB Autocannon, Q Heron Mask · Gunner: LMB Repair tool

#### Strong against

- Lock-on (delivery): Lock-on weapons get no lock while it is jamming, so they are dead weight.
- Radar (sensor): Its radar shows nothing where the jamming works.
- Marksman / overwatch (role): Picking off one member at a time barely dents a squad that refills between shots.
- Medium (armour): Its weapons deal damage that is strong against this armour.
- Heavy (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Short or less (range): Enemies who come close and aim by eye need neither a lock nor a minimap.
- Mark (weapon trait): A mark put on it from outside shows it to the whole team in spite of the jamming.
- Detector (sensor): A detector close by picks it out for its team, jamming or not.
- Anti-infantry (role): Fast-firing anti-infantry weapons keep the soft followers down and stop their work.
- Raider / flanker (role): Flankers slip past the crew and go straight for the master, which ends every follower at once.

#### Strengths

- Jam sensors (ability): For a few seconds no missile can be locked onto it, so it can cross ground that launchers are watching. Paid for by: Jam sensors (ability).
- Reinforce a squad (ability): Its followers come back by themselves and for free, so killing them only buys a delay. Paid for by: Reinforce a squad (ability).
- Autocannon (weapon): Ground or sky, you can hammer whatever shows up with it. Paid for by: Autocannon (weapon).
- Repair tool (weapon): Teammates who would have limped home stay in the fight. Paid for by: Repair tool (weapon).

#### Weaknesses

- Jam sensors (ability): It covers nobody else, and between two uses it can be locked onto like any other unit.
- Reinforce a squad (ability): Its followers are soft and work or fight away from it, and its own death ends the whole crew.
- Autocannon (weapon): Darting targets step out of its shells before they arrive.
- Repair tool (weapon): It cannot hurt anyone, however badly you want it to.

#### Balance hints

Cost Low, power 5 of 10, complexity 6 of 10, 2 keys. Without its parts: cost Very low, power 4.

#### Counterplay

- Use your eyes: jamming fools sensors, not people, so whatever you can see you can still shoot.
- Switch to guns and unguided rockets, which need no lock and work as usual.
- Killing a few only buys time, so finish the whole group or destroy what keeps refilling it.

#### Inspiration

- Patterns: `jam-sensors`, `reinforce-squad`
- Source units: `cnc3.nod.venom`, `mechwarrior.liao.raven`, `supcom.cybran.monkeylord`

### Koi Current

An Empire powered suit that hunts armour with a cannon and side plasma guns. Bamboo Bay makes the wrecks, and the shell press lives off them.

*A medium Empire walker: Passengers shoot their own weapons out of ports, so the vehicle's output is the sum of who is aboard.*

Walker / mech · T2 · Empire · role: Anti-armour · spice 3 · seed `empire-t2-35~1`

#### Body

- Moves: Two legs (Pivot (tank controls)), Fast speed
- Body: Power suit, Medium; Crewed machine; Open
- Armour: Heavy (Self-repair)
- Sensors: Medium sight; Detector
- Crew: Solo; 4 passenger seats (Passenger (firing))
- On death: Pilot eject

#### Weapons

- Main: Cannon, Armour-piercing damage, Projectile, Medium range, Slow turret mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Overheat; fired from the Driver / pilot seat

#### Parts

- Main gun: **Twin barrels**. Two barrels fire in turn. Hold the trigger for a second and both go at once. In a fight: after both at once, both are empty.
- Chest: **Folding gun shield**. Stand still for a second and two plates fold out in front of you. In a fight: your back stays bare, and the plates fold in when you move. Costs: +5% price, 5% slower.
- Shoulders: **Side plasma guns** (fires by itself). One on each flank. They shoot whatever comes close on their own side. In a fight: short reach, and they never look ahead. Costs: +15% price, 5% slower.
- Back: **Field generator**. Stand still and a dome of light covers you and two teammates. In a fight: goes out the moment you fire the main gun. Costs: +15% price, 5% slower.
- Legs and feet: **Stomping soles**. Every heavy step makes small units stumble. In a fight: everyone can feel you coming. Costs: +5% price, 5% slower.
- Inside: **Shell press**. Presses a heavy shell from every wreck you drive over. In a fight: holds two. The third is wasted. Costs: +5% price.
- All parts together: +45% price, 20% slower.

#### How the parts work together

- Bamboo Bay makes the wrecks, and the shell press lives off them.
- The stomping soles slow them down just enough for the cannon to hit.
- The folding gun shield keeps you alive while the field generator keeps you busy.
- The side plasma guns cover the ground around you while the field generator needs your attention.

#### One fight

1. Go in front first and let the folding gun shield take what they throw.
2. Hold on until both barrels of the cannon are ready.
3. Throw them off with the stomping soles and back away.

#### At the first rank, choose one

- Shoulders: **Grab rails**. Up to three teammates on foot can hang on and shoot from there. In a fight: they fall off when you are hit hard. Costs: +5% price.
- Head: **Command antenna**. What you aim at is marked for everyone within earshot. In a fight: loses the mark as soon as you look away. Costs: +5% price.

#### What it cannot do

- It sees no more than you do: come from the side.

#### Abilities

- **Bamboo Bay** (signature): Passive. Passengers shoot their own weapons out of ports, so the vehicle's output is the sum of who is aboard.
- **Suppress with fire**: Active, Long cooldown, key R. Rake an area with explosive rounds that knock soldiers off their feet.
- **Execute one kind of target**: Active, Medium cooldown, key Shift. The kill is a long finishing move that locks both units in place; if the attacker is killed before the blow lands, the victim walks away unhurt.

#### Team play

Seat synergy: Call for a ride or for anti-tank help: climbing in answers a new threat without anyone re-buying.

#### How it plays

- As the player: As the driver you buy a cheap, fast chassis with a narrow but useful default weapon, so you aren't useless alone. Press R to pour heavy fire where you aim: soldiers caught in it must reach cover or struggle to fight back. You pick prey, not fights: your strike kills outright only the right target at the right moment.
- Facing it: Check the colour of its shots and the loadout icon before committing, then fight it with what it lacks. Break line of sight or reach hard cover early: the longer you stay under the fire, the less you can do. The lunge has a readable tell and can be sidestepped, and damage or knockback during the wind-up cancels it.
- For teammates: Squads rotate specialists through it as the enemy changes: anti-air when aircraft appear, anti-tank when armour pushes.
- What others see: Colour-coded shots and a loadout icon on its nameplate show what it can do, readable from above.
- Controls: LMB Cannon, R Suppress with fire, Shift Execute one kind of target

#### Strong against

- Infantry (class): Brings its riders' firepower to soldiers who can't outrun it.
- Medium (armour): Its weapons deal damage that is strong against this armour.
- Heavy (armour): Its weapons deal damage that is strong against this armour.
- Super-heavy (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Anti-armour (role): Anti-armour fire can destroy it, throwing everyone inside out hurt.
- Splash (weapon trait): Splash and burst damage can wreck it and then catch the hurt players it throws out.
- Tank / ground vehicle (class): Vehicles shrug off what holds soldiers down, so armour can drive through the fire.
- Lobbed (delivery): Attacks that need no aim, such as grenades, still land under its fire, and the gunner is busy firing.
- Raider / flanker (role): The shooter is busy in one direction, so a fast flanker from outside its arc reaches it untouched.

#### Strengths

- 1 or more (passenger seats): Changes role mid-match depending on who climbs in. Paid for by: 1 or more (passenger seats).
- Suppress with fire (ability): Holds enemy soldiers under heavy fire for a few seconds, so teammates can flank or finish them. Paid for by: Suppress with fire (ability).
- Infantry (can hit): Its strike can kill a soldier outright, whatever their health or armour. Paid for by: Execute one kind of target (ability).

#### Weaknesses

- 1 or more (passenger seats): Much of its worth depends on who climbs in, and losing it leaves everyone inside hurt and on foot.
- Suppress with fire (ability): Busy while the burst lasts, then it has to recharge, so the enemy can push when the fire stops.
- Execute one kind of target (ability): The strike works only on one kind of target and only up close; against anything else it is useless.
- Execute one kind of target (ability): Stands locked in a long finishing move, and if it dies before the blow lands, the victim survives.

#### Balance hints

Cost Medium, power 6 of 10, complexity 7 of 10, 2 keys. Without its parts: cost Low, power 5.

#### Counterplay

- Watch who climbs in: the riders set what it can do, so fight it with what they lack.
- Destroy it: everyone inside is thrown out hurt and on foot, so keep anti-infantry fire ready for the follow-up.
- Get out of the fire, or into hard cover or a building, early: the longer you stay in it, the worse it gets.
- Shoot it before it strikes: turn the whole group's fire on it the moment it shows itself, so it never gets its chance.

#### Inspiration

- Patterns: `passenger-sets-weapon`, `suppress-with-fire`, `execute-target`
- Source units: `coh1.wehrmacht.sdkfz-251-halftrack`, `generals.china.overlord`, `ra3.allied.multigunner-ifv`

### Maple Grace

A large Empire raiding tank with a freeze ray, a plasma gun and a roof missile launcher. With Willow Bay (Q) your friends stay near, and the stretcher rails pay them back.

*A large Empire vehicle: Passengers can only shoot once the vehicle deploys into a static bunker, trading mobility for firepower.*

Tank / ground vehicle · T3 · Empire · role: Raider / flanker · spice 3 · seed `empire-t3-26~1`

#### Body

- Moves: Tracks (Pivot (tank controls)), Fast speed; Amphibious
- Body: Hull with turret, Large; Crewed machine; Open
- Armour: Light (Self-repair, Charged shield)
- Sensors: Short sight; Jammer
- Crew: Solo; 4 passenger seats (Passenger (module))
- On death: Bail out

#### Weapons

- Main: Cryo, Cryo damage, Beam, Medium range, Free aim mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Slow; fired from the Driver / pilot seat
- Second: Plasma / energy bolt, Energy damage, Projectile, Medium range, Free aim mount; hits Infantry, Ground vehicles, Low air, Structures; fired from the Driver / pilot seat

#### Parts

- Main gun: **Stays attached**. Locks on to one enemy and stays on it while you steer and look elsewhere. In a fight: a wall in between breaks it.
- Roof: **Roof missile launcher** (fires by itself). Looks up: it shoots drones and aircraft for you. In a fight: it ignores everything on the ground. Costs: +10% price, 5% slower.
- Front: **Ram prow**. Hit something at full speed and it takes the damage you built up on the way. In a fight: a miss leaves you deep in enemy ground. Costs: +10% price, 5% slower.
- Sides: **Stretcher rails**. Downed teammates you drive past are picked up and patched while you drive. In a fight: two at a time, and they are lost if you are. Costs: +5% price.
- Rear: **Spare-parts rack**. Every wreck you pass gives you a crate. A crate mends the last hit you took. In a fight: room for three crates. Costs: +5% price.
- Running gear: **Flywheel**. Braking stores speed. The next start is a jump forwards. In a fight: stops spinning after five seconds. Costs: +5% price.
- All parts together: +35% price, 10% slower.

#### How the parts work together

- With Willow Bay (Q) your friends stay near, and the stretcher rails pay them back.
- Wait until the freeze ray has a grip on them. Then use the plasma gun.
- The spare-parts rack keeps the group standing while Willow Bay (Q) gives it a reason to stay together.
- The ram prow needs you close, and the flywheel closes the gap.

#### One fight

1. Let the flywheel carry you in before they can set up.
2. Hook the freeze ray onto someone and keep moving.
3. Then use Willow Bay (Q) so the others can go in with you.
4. Throw them off with the ram prow and back away.

#### At the first rank, choose one

- Sides: **Blast bricks**. Bricks blow outwards when a shell hits them. The shell fizzles, and anyone beside you is thrown back. In a fight: your own infantry should not walk next to you. Costs: +10% price, 5% slower.
- Front: **Glare lamps**. Whoever you shine on shows up for your whole team, and can't see past the light. In a fight: the light gives you away at any distance. Costs: +5% price.

#### What it cannot do

- Nothing on it stops a hit. Whoever shoots first wins.
- It sees no more than you do: come from the side.

#### Abilities

- **Willow Bay** (signature): Deploy, Short cooldown, key Q. Passengers can only shoot once the vehicle deploys into a static bunker, trading mobility for firepower.
- **Spot for artillery**: Active, Short cooldown, key R. Plant a small beacon: for a while teammates' long-range guns can shell the ground round it from far off, until it runs out or is destroyed.
- **Refill when an ally buffs you**: Triggered. A teammate's buff brings back the unit's ability charges or cuts its cooldowns.

#### Team play

Seat synergy: Call for a ride or for anti-tank help: climbing in answers a new threat without anyone re-buying.

#### How it plays

- As the player: Your power spikes when teammates climb in: who boards decides what you can do. Pick up whoever answers the threat in front of you. You choose where the shells fall: you set the mark, and a teammate far behind does the shooting. Spend your shots or charges, then call for a teammate's buff: it gets you ready again sooner.
- Facing it: Check the colour of its shots and the loadout icon before committing, then fight it with what it lacks. Break the line of fire and the frost stops building.
- For teammates: Squads rotate specialists through it as the enemy changes: anti-air when aircraft appear, anti-tank when armour pushes.
- What others see: Colour-coded shots and a loadout icon on its nameplate show what it can do, readable from above.
- Controls: LMB Cryo, RMB Plasma / energy bolt, Q Willow Bay, R Spot for artillery

#### Strong against

- Infantry (class): Brings its riders' firepower to soldiers who can't outrun it.
- Structures (target): A building cannot move out of the shelled ground.
- Deploy / anchor (movement trait): A dug-in unit has to pack up before it can leave the warning ring.
- Slow or less (speed): Slow units struggle to clear the ring before the shells arrive.
- Medium (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Anti-armour (role): Anti-armour fire can destroy it, throwing everyone inside out hurt.
- Splash (weapon trait): Splash and burst damage can wreck it and then catch the hurt players it throws out.
- Raider / flanker (role): Fast attackers can reach the marker or the spotter and end the shelling.
- Marksman / overwatch (role): Picks off a spotter or a marker from afar.
- Fast or more (speed): Fast units are out of the ring before the shells land.

#### Strengths

- 1 or more (passenger seats): Changes role mid-match depending on who climbs in. Paid for by: 1 or more (passenger seats).
- Spot for artillery (ability): Lets a teammate's long-range gun shell a place it could neither see nor reach alone. Paid for by: Spot for artillery (ability).
- Refill when an ally buffs you (ability): A teammate's buff hands its abilities straight back, so it can use them twice in one fight. Paid for by: Refill when an ally buffs you (ability).
- Amphibious (movement trait): Water that others must walk around becomes your way in. Paid for by: Amphibious (movement trait).

#### Weaknesses

- 1 or more (passenger seats): Much of its worth depends on who climbs in, and losing it leaves everyone inside hurt and on foot.
- Spot for artillery (ability): The mark does no harm unless a teammate with an arcing gun answers it.
- Refill when an ally buffs you (ability): Away from a buffer its abilities sit on their full cooldowns, and enemies can wait them out.
- Amphibious (movement trait): Out on the water there is nowhere to duck for cover.

#### Balance hints

Cost Very high, power 5 of 10, complexity 8 of 10, 3 keys. Without its parts: cost High, power 4.

#### Counterplay

- Watch who climbs in: the riders set what it can do, so fight it with what they lack.
- Destroy it: everyone inside is thrown out hurt and on foot, so keep anti-infantry fire ready for the follow-up.
- Destroy or shake off whatever marks you, spotter, beacon or tag: the long guns lose their aim with it.
- Kill or drive off the buffer: without it the unit gets no quick refill or reset.

#### Inspiration

- Patterns: `passenger-sets-weapon`, `spot-for-artillery`, `refill-on-ally-buff`
- Source units: `coh1.british.kangaroo-carrier`, `coh1.wehrmacht.sdkfz-251-halftrack`, `ra3.allied.multigunner-ifv`

## One wild card per flavour

Spice 5. The flavour was chosen, and something in the workshop: the first has eight parts, the second three extra guns
of which you fire two yourself, and the third seven parts that match as well as they can.

### Boar

A Soviet breakthrough hover gunboat with a rifle, a cannon, a coaxial machine gun, a roof tesla coil and side flamethrowers. Each wreck you drive over bolts a plate on you, up to six. You get bigger every time.

*A medium Soviet hovercraft: One attack works from below without surfacing, such as a line of spikes through the ground or a long-range charge on a cooldown*

Hovercraft · T2 · Soviets · role: Frontline assault · spice 5 · seed `soviet-wild-7`

#### Body

- Moves: Hover (Drift), Medium speed; Burrow / submerge, Crush
- Body: Open mount, Medium; Crewed machine; Open
- Armour: Heavy (Crew casualties)
- Sensors: Medium sight
- Crew: Driver + gunner; alone: Seat swap
- On death: Bail out

#### Weapons

- Main: Small arms, Armour-piercing damage, Hitscan, Medium range, Limited arc mount; hits Infantry, Ground vehicles, Low air, Structures; fired from the Gunner seat
- Second: Cannon, Armour-piercing damage, Projectile, Medium range, Free aim mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Homing; fired from the Gunner seat

#### Parts

- Main gun: **Wait for it**. Stand still for one second and the next shot does double. In a fight: everyone knows where a still unit is.
- Beside the gun: **Coaxial machine gun** (fires by itself). Sits next to the main gun and fires between its shots, at the same spot. In a fight: it eats from the same ammo. Costs: +10% price.
- Roof: **Roof tesla coil** (fires by itself). Looks up: it shoots drones and aircraft for you. In a fight: it ignores everything on the ground. Costs: +10% price, 5% slower.
- Front: **Foam bar**. Lays a strip of foam that puts out fires and hides tracks. In a fight: holds enough for ten seconds, refilled at base. Costs: +5% price.
- Sides: **Side flamethrowers** (fires by itself). One on each flank. They shoot whatever comes close on their own side. In a fight: short reach, and they never look ahead. Costs: +15% price, 5% slower.
- Rear: **Spare-parts rack**. Every wreck you pass gives you a crate. A crate mends the last hit you took. In a fight: room for three crates. Costs: +5% price.
- Lift and engine: **Flywheel**. Braking stores speed. The next start is a jump forwards. In a fight: stops spinning after five seconds. Costs: +5% price.
- Inside: **Shell press**. Presses a heavy shell from every wreck you drive over. In a fight: holds two. The third is wasted. Costs: +5% price.
- Inside: **Trophy hooks**. Hang a piece of each kill on the hull. Every piece blocks one small hit. In a fight: you lose them all with the hull. Costs: +5% price.
- Breaks a rule: **Grows with every wreck**. Each wreck you drive over bolts a plate on you, up to six. You get bigger every time. In a fight: you get slower every time. Costs: +15% price.
- All parts together: +75% price, 10% slower.

#### How the parts work together

- Elk Leap (Space) hides you for the seconds that the rifle needs.
- The cannon makes the wrecks, and the bolted plates live off them.
- The roof tesla coil finishes them off, and the trophy hooks turn each kill into something.
- Elk Leap (Space) needs you close, and the flywheel closes the gap.

#### One fight

1. Let the flywheel carry you in before they can set up.
2. Make the one shot of the rifle count.
3. Then use Elk Leap (Space) and be gone from their screens.
4. Leave behind Elk Leap (Space).

#### At the first rank, choose one

- Lift and engine: **Skirt blades**. Blades under the skirt cut up anyone you glide over. In a fight: worn down by rubble. Costs: +5% price.
- Rear: **Cable drum**. Unrolls a tripwire between you and the last corner. Wheels and legs get tangled in it. In a fight: one cable at a time. Costs: +5% price.

#### What it cannot do

- It sees no more than you do: come from the side.

#### Abilities

- **Elk Leap** (signature): Deploy, Short cooldown, key Space. One attack works from below without surfacing, such as a line of spikes through the ground or a long-range charge on a cooldown; using it shows your position for a moment.
- **Strike back when hit**: Triggered. The unit and its nearby allies strike back at melee attackers, so the whole group is costly to brawl with.
- **Phase through walls**: Active, Medium cooldown, key R. For a few seconds it drifts through walls, buildings and units and nothing can hurt it, but it can't fire; turning solid inside something kills it.

#### Team play

Bait and trap: A burrower waits at a choke while teammates lure enemies over it, then strikes as they push: a built-in ambush.

#### How it plays

- As the player: Press Space where you can go under and you sink in over about a second; damage while digging cancels it, so it is not a panic button. There is no key to press: you strike back automatically when enemies attack you up close, so brawlers take a risk. Press R to go where walls stop everyone else: behind their line, or out of a room with no way out.
- Facing it: A buried enemy is hidden without a detector: watch for a ripple or dust trail when it moves and cracking ground before it comes up, and hit at once anything that shows itself after a shot from below.
- For teammates: Its own team sees its outline below and its planned exit ping, so they can follow up the moment it strikes.
- What others see: A ripple or dust trail on the ground where a burrower moves, seen by everyone and stronger at speed; one that lies still gives no sign until it shoots or comes up.
- Controls: Gunner: LMB Small arms, RMB Cannon · Driver / pilot: Space Elk Leap, R Phase through walls

#### Strong against

- Structures (target): Turrets and other fixed defences have trouble tracking it once it goes under.
- Short or less (range): Melee and short-range attackers have to come close to it, where attacking it can backfire.
- Artillery / siege (role): Walls don't protect dug-in long-range units from it: it can slip straight in behind their guard.
- Bombard an area (ability): It can sit out a bombardment as a ghost and come out when the shells have stopped.
- Medium (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Detector (sensor): A detector shows it to the whole team, and then most weapons that hit the ground can reach it.
- Reveal an area (ability): A scan or placed sensor uncovers it wherever it waits.
- EMP (damage): If it is a machine, an EMP drags it to the surface.
- Long or more (range): Long-range attackers can wait at a distance and strike when it has no answer.
- Heavy (armour): Tough attackers can take whatever it strikes back with and fight on.

#### Strengths

- Burrow / submerge (movement trait): Below the surface it is hidden from everyone without a detector and out of reach of most weapons, so it can lie in wait for its moment. Paid for by: Burrow / submerge (movement trait).
- Strike back when hit (ability): It can strike back at enemies who attack it up close, so brawlers and flankers take a real risk. Paid for by: Strike back when hit (ability).
- Phase through walls (ability): Goes where walls stop everyone else, to strike a guarded back line or leave a dead end. Paid for by: Phase through walls (ability).
- Phase through walls (ability): While ghostly nothing can hurt it, so it can sit out a burst or a bombardment. Paid for by: Phase through walls (ability).

#### Weaknesses

- Burrow / submerge (movement trait): Only its one buried strike works from below, and using it shows where it is; everything else needs it to come up first, which takes a moment, and hard floors keep it from digging in.
- Strike back when hit (ability): It answers only attacks from close by; anything firing from far off hits it freely.
- Phase through walls (ability): It can't fire while ghostly, waits a long time between uses, and a badly judged end inside something kills it.
- Crew casualties (armour model): Hits can knock someone out of their seat while you fight on.

#### Balance hints

Cost Very high, power 9 of 10, complexity 8 of 10, 3 keys. Without its parts: cost Medium, power 5.

#### Counterplay

- Bring detection: a detector near the burrower shows it to the whole team, and then most weapons that hit the ground can reach it.
- Scan likely hiding spots with an area reveal, or watch for the tell: ripples, dust or a shadow where it moves below.
- Test it before you commit: see how it answers an attack, then strike from where or when it can't.
- Watch the ghost and meet it where it comes out: it has to turn solid somewhere, and it has a long wait before the next walk.

#### Inspiration

- Patterns: `burrow`, `retaliate-on-hit`, `phase-through-walls`
- Source units: `cnc4.nod.spider-tank`, `sc2.zerg.lurker`, `sc2.zerg.swarm-host`

### Icefall E7

A small Allied soldier that clears out soldiers with an autocannon, an under-barrel freeze ray, a helmet sound cannon and a backpack laser. You pull yourself along with a harpoon: slow to start, very fast in a straight line.

*A small Allied soldier: A burst of a few body-lengths that takes a fraction of a second, the way you move or face*

Infantry · T1 · Allies · role: Anti-infantry, Anti-air (also), Scout / recon (also) · spice 5 · seed `allied-wild-38~1`

#### Body

- Moves: Jetpack / wings (Strafe), Fast speed; Boost
- Body: Humanoid, Small, 4 bodies; Organic; Open
- Armour: Unarmoured (Interceptor)
- Sensors: Long sight; Lingering sight
- Crew: Squad
- On death: Respawn

#### Weapons

- Main: Autocannon, Explosive damage, Projectile, Medium range, Limited arc mount; hits Infantry, Ground vehicles, Low air, High air, Structures; traits: Splash; fired from the Driver / pilot seat

#### Parts

- Main gun: **Twin barrels**. Two barrels fire in turn. Hold the trigger for a second and both go at once. In a fight: after both at once, both are empty.
- Under the barrel: **Under-barrel freeze ray** (fires by itself). Every tenth shot fires this one as well. In a fight: you have to keep count. Costs: +10% price.
- Helmet: **Helmet sound cannon** (you fire it). Fires along at whatever you look at. In a fight: small shots: they only finish the job. Costs: +10% price.
- Chest: **Shaped chest plate**. Shots from the front slide off as long as you walk forwards. In a fight: it does nothing when you back away. Costs: +10% price, 5% slower.
- Shoulders: **Rolled blanket**. Sit still in cover for five seconds and you mend a little. In a fight: you are fast asleep to anyone who sneaks up. Costs: +5% price.
- Backpack: **Backpack laser** (you fire it). Kneel, and it fires over your shoulder at your cursor. In a fight: only while you kneel. Costs: +15% price, 5% slower.
- Boots: **Slide pads**. Let go of the keys while you run and you slide behind the next cover. In a fight: you can't stop halfway. Costs: +5% price.
- Breaks a rule: **Moves by cable**. You pull yourself along with a harpoon: slow to start, very fast in a straight line. In a fight: without a wall to hook, you are stuck. Costs: +10% price.
- All parts together: +65% price, 10% slower.

#### How the parts work together

- The harpoon gets you there before they turn around, and up close Aster Stride (Space) wins.
- The under-barrel freeze ray holds a target still, so the autocannon can't miss.
- The shaped chest plate takes the hits on the way in, so Aster Stride (Space) gets there.
- Whoever rushes you while you use the backpack laser gets thrown back by the helmet sound cannon.

#### One fight

1. Get close behind the slide pads before anyone looks your way.
2. Hold on until both barrels of the autocannon are ready.
3. Then use Aster Stride (Space) to be somewhere else at once.
4. Leave on Aster Stride (Space), before they reload.

#### At the first rank, choose one

- Belt: **Shell mixer**. Every fourth shot is a sharp one that weakens the armour it hits. In a fight: you have to count. Costs: +5% price.
- Helmet: **Tall crest**. Teammates who can see your crest hold their aim under fire. In a fight: so do enemies, on you. Costs: +5% price.

#### Abilities

- **Aster Stride** (signature): Active, Medium cooldown, key Space. A burst of a few body-lengths that takes a fraction of a second, the way you move or face; it does nothing to what it passes and recharges quickly.

#### Team play

Setup and finisher: A dasher opens fights by reaching the back line first, and teammates follow up while the enemy turns to face it.

#### How it plays

- As the player: Press Space to surge ahead far faster than your normal pace. Once it is spent you are back at that pace until the dash returns, so pick the moment.
- Facing it: A dash has a short tell (an engine rev, a crouch, a flare), so you can get out of its path or put something in the way.
- For teammates: It can bait: it dashes in to draw fire, then falls back and leads the enemy into your guns.
- What others see: A clear tell at the start (engine rev, dust kick, exhaust flare) and a streak or after-image along the path, readable from above.
- Controls: LMB Autocannon, Space Aster Stride

#### Strong against

- Lobbed (delivery): Shells that take a while to land on a point miss a unit that bursts out of the impact area.
- Unarmoured (armour): Its weapons deal damage that is strong against this armour.
- Light (armour): Its weapons deal damage that is strong against this armour.
- Structures (target): Its weapons deal damage that is strong against this kind of target.

#### Countered by

- Root / pin (weapon trait): A root can stop a dash or a charge where it stands and keeps the unit from bursting away.
- Slow (weapon trait): A slow can cut its bursts of speed short.
- Kinetic (damage): This kind of damage works well against this unit's armour, shields or body.
- Explosive (damage): This kind of damage works well against this unit's armour, shields or body.
- Fire (damage): This kind of damage works well against this unit's armour, shields or body.

#### Strengths

- Boost (movement trait): A burst of speed on a key closes the last gap to a target, breaks away from a losing fight or crosses open ground faster than its normal pace allows. Paid for by: Boost (movement trait).
- Lingering sight (sensor): Anyone you glimpse stays marked, so your team can hunt them down. Paid for by: Lingering sight (sensor).
- Fast (speed): Fights that turn sour are easy to leave before they finish you. Paid for by: Fast (speed).
- Splash (weapon trait): Bunched enemies all pay for standing close to each other. Paid for by: Splash (weapon trait).

#### Weaknesses

- Boost (movement trait): The enemy can see the burst coming and block it, and once spent it leaves the unit at its normal pace until the dash comes back.
- Lingering sight (sensor): Marks fade within moments, so slow teammates miss their chance.
- Fast (speed): Racing ahead of your team leaves you alone when trouble comes.
- Splash (weapon trait): Against a single target, the wide blast is mostly wasted.

#### Balance hints

Cost Medium, power 4 of 10, complexity 2 of 10, 1 key. Without its parts: cost Very low, power 1.

#### Counterplay

- Read the tell and get out of its path, or put a wall, a barrier or a heavy teammate in the way.
- Slow, root or stun it: a slow shortens the burst, and a root or stun stops a charge where it stands.

#### Inspiration

- Patterns: `dash`
- Source units: `coh1.panzer-elite.panzer-grenadiers`, `coh1.panzer-elite.tank-buster-heavy-infantry`, `tempest-rising.dynasty.tempest-sphere`

### Maple Current

An Empire breakthrough war beast with a shotgun, an autocannon and a chest sound cannon. You fold into a ball and roll over anything in the way.

*A medium Empire soldier: Hold a pointer on the ground; after a moment a burning beam falls there and follows the pointer until you let go*

Infantry · T3 · Empire · role: Frontline assault, Anti-air (also), Anti-infantry (also) · spice 5 · seed `empire-wild-23~5`

#### Body

- Moves: On foot (Strafe), Slow speed
- Body: Creature, Medium; Organic; Unique
- Armour: Medium (Crew casualties, Interceptor)
- Sensors: Short sight; Radar
- Crew: Driver + gunner; alone: Needs crew
- On death: Respawn

#### Weapons

- Main: Shotgun, Kinetic damage, Hitscan, Short range, Free aim mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Friendly fire; fired from the Gunner seat
- Second: Autocannon, Kinetic damage, Projectile, Medium range, Free aim mount; hits Infantry, Ground vehicles, Low air, High air, Structures; fired from the Gunner seat

#### Parts

- Main gun: **Scatters small ones**. Breaks open in the air and covers a room. In a fight: a single target catches only a few.
- Crown: **Head fan**. Opens wide when you stand still, and hides who is behind you. In a fight: it makes you a bigger target. Costs: +5% price.
- Chest and head: **Chest sound cannon** (fires by itself). Goes off by itself when someone gets within arm's length. In a fight: then it needs ten seconds. Costs: +10% price.
- Flanks: **Hide plates**. Plates sewn over the flanks: the first hit on each side does nothing. In a fight: one hit per side, then the plate hangs loose. Costs: +5% price, 5% slower.
- Tail: **Spare-parts rack**. Every wreck you pass gives you a crate. A crate mends the last hit you took. In a fight: room for three crates. Costs: +5% price.
- Feet: **Soft paws**. You make no sound until you attack. In a fight: hot ground hurts them. Costs: +5% price.
- Belly: **Second heart**. The hit that should end you leaves you standing, once. In a fight: after that you run a little slower. Costs: +10% price.
- Belly: **Big stomach**. Swallow a wreck and spit it out as a shot. In a fight: you walk slowly while it is in there. Costs: +5% price, 5% slower.
- Breaks a rule: **Rolls itself up**. You fold into a ball and roll over anything in the way. In a fight: no brakes, no guns, no view. Costs: +10% price.
- All parts together: +55% price, 10% slower.

#### How the parts work together

- The shotgun buys you the extra second that Constancy Trap (Q) needs.
- The head fan hides the last stretch, so the roll starts at arm's length.
- Constancy Trap (Q) wears them down while the autocannon chips at the armour.
- The second heart takes the hits on the way in, so the chest sound cannon gets there.

#### One fight

1. Get close behind the soft paws before anyone looks your way.
2. Put the shotgun where they are going, not where they are.
3. Then use Constancy Trap (Q) to make that ground yours.
4. Leave behind the head fan.

#### At the first rank, choose one

- Chest and head: **Steel horns**. Lower your head and run: whoever you hit flies aside. In a fight: you see only the ground while your head is down. Costs: +10% price.
- Crown: **Tall ears**. You hear engines and footsteps through walls, drawn as rings. In a fight: loud bangs leave you deaf for a while. Costs: +5% price.

#### What it cannot do

- It is slow. Make it come to you, then go around.
- It sees no more than you do: come from the side.

#### Abilities

- **Constancy Trap** (signature): Channel, Medium cooldown, key Q. Hold a pointer on the ground; after a moment a burning beam falls there and follows the pointer until you let go, but only under open sky.
- **Confuse enemies**: Active, Long cooldown, key R. A homing shot makes one enemy attack anyone near it, and the user if it is alone, so the user must hit and hide.
- **Execute one kind of target**: Active, Short cooldown, key Shift. Works on any kind of target, but kills outright only once the target is below a threshold; above it the strike is an ordinary heavy hit. A kill readies the strike again at once.

#### Team play

Setup and finisher: Hold enemies in its path with a root, a slow or a pull, because a creeping beam hits hard only those who cannot leave.

#### How it plays

- As the player: Bring the beam down on ground you can see and run it over what cannot or will not move: a planted unit, a turret, a held point. Your confusion effect does no damage itself; its worth is in the crowd. You pick prey, not fights: your strike kills outright only the right target at the right moment.
- Facing it: A bright column burns on the ground and creeps your way: step sideways out of its path and keep walking.
- For teammates: Guard the caller while the beam burns, and wait on the side that it drives the enemy to.
- What others see: A bright column in team colour stands where the beam burns, and a short line on the ground shows which way it is heading.
- Controls: Gunner: LMB Shotgun, RMB Autocannon · Driver / pilot: Q Constancy Trap, R Confuse enemies, Shift Execute one kind of target

#### Strong against

- Deploy / anchor (movement trait): A planted unit needs time to pack up, and the beam burns it all that while.
- Structures (target): Buildings and turrets cannot step out of the beam's path.
- Slow or less (speed): Slow units get out of the beam's path late or not at all.
- Tank / ground vehicle (class): A massed vehicle push turns its guns on itself.
- Frontline assault (role): Frontline groups that brawl close together hit each other hardest.

#### Countered by

- Fast or more (speed): Fast units step out from under the beam and reach the caller while it still burns.
- Block abilities (ability): Whatever stops abilities ends the beam at once.
- Uncrewed machine (nature): Robots and drones have no mind to confuse and can hunt the carrier freely.
- Aircraft (class): Aircraft catch the carrier on its way in, before the effect goes off.
- Long or more (range): Long-range fire kills the carrier before it reaches the group.

#### Strengths

- Steer a beam from orbit (ability): Burns whatever stays in the beam's path, on any ground it can see, without going there itself. Paid for by: Steer a beam from orbit (ability).
- Confuse enemies (ability): Breaks up a bunched enemy group: for a few seconds enemy fire can land on their own side. Paid for by: Confuse enemies (ability).
- Execute one kind of target (ability): Finishes any target, of any kind, once it is worn below the threshold, and each kill readies the strike again. Paid for by: Execute one kind of target (ability).

#### Weaknesses

- Steer a beam from orbit (ability): While the beam burns it holds still with its eyes elsewhere, so it is easy to surprise.
- Steer a beam from orbit (ability): The beam only creeps, so enemies who keep walking are not caught.
- Confuse enemies (ability): Short, and needs bunched enemies: spread-out ones barely suffer, immune units ignore it, and the confused may still fire on your side.
- Execute one kind of target (ability): Against a healthy target the strike is only an ordinary hit, so the target has to be worn down first.

#### Balance hints

Cost Very high, power 8 of 10, complexity 8 of 10, 4 keys. Without its parts: cost Very high, power 6.

#### Counterplay

- Keep walking, sideways and away from the beam's path: it creeps, and whoever keeps moving is not caught.
- Go for the caller: once they are down, the beam is gone.
- Spread out: a confused unit with no friend in reach can't hurt its own side, though it may still fire on the user's units.
- Shoot it before it strikes: turn the whole group's fire on it the moment it shows itself, so it never gets its chance.

#### Inspiration

- Patterns: `steer-orbital-beam`, `confuse-enemies`, `execute-target`
- Source units: `hw1.prophet-of-regret.prophet-of-regret`
