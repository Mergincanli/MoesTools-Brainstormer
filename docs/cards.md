# Sample cards

Twelve units, straight out of the card generator: nothing on them was put together by hand. Each one is what the
rules make of one seed: a card, with the parts of the [workshop](workshop-rules.md) on it. Read them to judge whether
the units feel right.

Every weight, count and point behind these cards is a starting value. They will change as the rules are tuned,
and so will the units.

Roll your own: `npm run roll -- --seed <any text>`. Add `--flavour soviet`, `--tier t2`, `--class walker`, `--role scout`, `--spice 4` or `--parts 8` to steer it,
and `--count 5` for five at once.

Rolled on data version `e0408e7535529ca1310d123b6a4dccd3959c0a6d1ef03fe32b86275a40b34d09` with generator version 0.3.0.

Spice runs from 1 (grounded: common parts that fit the flavour) to 5 (wild: rare mixes).

## The three flavours at each tier

Spice 2 at tier 1 and spice 3 at tiers 2 and 3. The flavour and the tier were chosen; the dice chose the rest. Each unit
has five extra parts, as many as it gets when nobody chooses.

### Squall-21

A Soviet breakthrough gunship with a freeze ray, a cannon and a paired shotgun. Bellows Aid (Q) shows you where they are, and the cannon only needs a clear line.

*A medium Soviet aircraft: Enemies caught in the scan stay revealed for a while as they move, each giving vision around itself.*

Aircraft · T1 · Soviets · role: Frontline assault, Scout / recon (also) · spice 2 · seed `soviet-t1-6~2`

#### Body

- Moves: Hovering flight (Strafe), Very fast speed
- Body: Rotorcraft, Medium; Crewed machine; Open
- Armour: Heavy (Ablative plates)
- Sensors: Medium sight
- Crew: Driver + gunner; alone: Full control
- On death: Bail out

#### Weapons

- Main: Cryo, Cryo damage, Projectile, Medium range, Free aim mount; hits Infantry, Ground vehicles, Low air, Structures; fired from the Driver / pilot seat
- Second: Cannon, Explosive damage, Projectile, Medium range, Free aim mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Chain; fired from the Gunner seat

#### Parts

- Main gun: **Stays attached**. Locks on to one enemy and stays on it while you steer and look elsewhere. In a fight: a wall in between breaks it.
- Beside the gun: **Paired shotgun** (fires by itself). A second gun that repeats your last shot half a second later. In a fight: it repeats your misses too. Costs: +10% price, 5% slower.
- Spine: **Command antenna**. What you aim at is marked for everyone within earshot. In a fight: loses the mark as soon as you look away. Costs: +5% price.
- Nose: **Glare lamps**. Whoever you shine on shows up for your whole team, and can't see past the light. In a fight: the light gives you away at any distance. Costs: +5% price.
- Tail: **Tail hook**. Catches a cable or a wreck and turns you around it at full speed. In a fight: miss the hook and you overshoot by a screen. Costs: +5% price.
- Hold: **Belly plate**. Small arms from the ground can't hurt you. In a fight: heavy: you turn wider. Costs: +10% price, 10% slower.
- All parts together: +35% price, 15% slower.

#### How the parts work together

- Bellows Aid (Q) shows you where they are, and the cannon only needs a clear line.
- Wait until the freeze ray has a grip on them. Then use the paired shotgun.
- The command antenna finds them first, and Bellows Aid (Q) reaches them behind a wall.
- The belly plate takes the hits on the way in, so the freeze ray gets there.

#### One fight

1. Let the tail hook carry you in before they can set up.
2. Hook the freeze ray onto someone and keep moving.
3. Then use Bellows Aid (Q) so everyone sees what is left.
4. Back out slowly. The belly plate covers you.

#### At the first rank, choose one

- Wings: **Mirror plates**. Beams that hit your sides bounce off at an angle. In a fight: shells crack the mirrors, and then they are gone. Costs: +10% price.
- Tail: **Marking smoke**. Draw a line with coloured smoke: teammates' shells land along it more tightly. In a fight: everyone sees the line. Costs: +5% price.

#### Abilities

- **Bellows Aid** (signature): Active, Medium cooldown, key Q. Enemies caught in the scan stay revealed for a while as they move, each giving vision around itself.

#### Team play

Spotter: The scanner finds targets for snipers, artillery and called strikes beyond their own sight.

#### How it plays

- As the player: Scan when your team needs eyes: before a push, when a flank has gone quiet, or when a hidden enemy is about.
- Facing it: A visible pulse or sweeping ring and a sound tell you that you have been revealed; you have a few seconds before the enemy team reacts. Break the line of fire and the frost stops building.
- For teammates: The scan is the team's answer to enemies that hide, so act on it while it shows them.
- What others see: A team-coloured pulse or sweep shows the scan going out, visible to both teams.
- Controls: Driver / pilot: LMB Cryo, Q Bellows Aid · Gunner: LMB Cannon

#### Strong against

- Stealth (sensor): Stealthy units are shown to the whole team for as long as the reveal lasts.
- Cloak (ability): Cloaked units inside the scan are uncovered for the team.
- Burrow or submerge (ability): Burrowed or submerged units inside the scan are uncovered for the team.
- Shroud an area (ability): A scan lights up what hides under a shroud field, at least for a moment.
- Unarmoured (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Fast or more (speed): Fast units are out of the scanned area before the team can act on what it showed.
- Heavy or more (armour): A head-on armoured push does not rely on hiding, so the scan has little to uncover.
- Armour-piercing (damage): This kind of damage works well against this unit's armour, shields or body.
- Energy (damage): This kind of damage works well against this unit's armour, shields or body.
- EMP (damage): This kind of damage works well against this unit's armour, shields or body.

#### Strengths

- Scout / recon (role): Finds hidden enemies and targets for the team beyond its own sight. Paid for by: Reveal an area (ability).

#### Weaknesses

- Reveal an area (ability): Information only: the scan deals no damage, so it is wasted unless the team acts on it.

#### Balance hints

Cost High, power 5 of 10, complexity 4 of 10, 2 keys. Without its parts: cost Medium, power 4.

#### Counterplay

- A scan does no damage by itself: get into hard cover or move before their team can act on it.
- Hunt the unit that scans: with it gone, their team gets no new scans.

#### Inspiration

- Patterns: `reveal-area`
- Source units: `ra1.allied.spy`, `sc2.protoss.oracle`

### Piston

A large Soviet siege walking tank with a charge launcher, a long rifle and a shoulder railgun. Everything near you gets heavy: people wade, shells drop short, fliers sink.

*A large Soviet walker: The unit is a pad: aircraft or drones land on it to refuel and rearm at once, a few at a time, and it can bring that pad to the front.*

Walker / mech · T2 · Soviets · role: Artillery / siege, Support (also), Buffer / aura (also) · spice 3 · seed `soviet-t2-26`

#### Body

- Moves: Many legs (Pivot (tank controls)), Medium speed; Amphibious, Crush
- Body: Hull with turret, Large; Crewed machine; Open
- Armour: Heavy (Damage reduction)
- Sensors: Long sight
- Crew: Driver + gunner; alone: Full control
- On death: Bail out, Wreck

#### Weapons

- Main: Explosives, Explosive damage, Ram / kamikaze, Short range, Free aim mount; hits Infantry, Ground vehicles, Low air, Structures; fired from the Driver / pilot seat
- Second: Sniper, Armour-piercing damage, Hitscan, Long range, Free aim mount; hits Infantry, Ground vehicles, Low air, High air; traits: Friendly fire, Anti-air; fired from the Gunner seat

#### Parts

- Main gun: **Second shot is free**. A kill loads the next shot at once. In a fight: no kill, long wait.
- Chest: **Search eye**. One bright eye: what it looks at for a second stays marked. In a fight: the eye is a weak spot. Costs: +5% price.
- Shoulders: **Shoulder railgun** (fires by itself). Locks on to what you keep hitting and fires on the third hit. In a fight: you carry the weight on one side. Costs: +10% price, 5% slower.
- Back: **Field generator**. Stand still and a dome of light covers you and two teammates. In a fight: goes out the moment you fire the main gun. Costs: +15% price, 5% slower.
- Inside: **Trophy hooks**. Hang a piece of each kill on the hull. Every piece blocks one small hit. In a fight: you lose them all with the hull. Costs: +5% price.
- Inside: **Black box**. Whoever destroys you stays visible to your team for half a minute. In a fight: it only works once you are gone. Costs: +5% price.
- Breaks a rule: **Heavy as a hill**. Everything near you gets heavy: people wade, shells drop short, fliers sink. In a fight: your friends too. Costs: +20% price, 10% slower.
- All parts together: +60% price, 20% slower.

#### How the parts work together

- The weight keeps them inside the spot that the charges cover.
- The black box shows you where they are, and the long rifle only needs a clear line.
- The shoulder railgun makes the wrecks, and the trophy hooks live off them.
- Wait until the weight has a grip on them. Then use the search eye.

#### One fight

1. Find them with the black box before they find you.
2. Make the one shot of the charges count.
3. Then use Boar Relay so the others can go in with you.
4. Back out slowly. The trophy hooks cover you.

#### At the first rank, choose one

- Shoulders: **Spark fence**. Anyone who touches your flanks gets a shock and stumbles. In a fight: it drains while you stand in water or rain. Costs: +10% price.
- Back: **Anchor cable**. Fires a hook into the nearest wall by itself when you fall or get pushed. In a fight: someone can cut the cable. Costs: +5% price.

#### What it cannot do

- Once it is in, it can't get out: cut it off.

#### Abilities

- **Boar Relay** (signature): Passive. The unit is a pad: aircraft or drones land on it to refuel and rearm at once, a few at a time, and it can bring that pad to the front.
- **Rally allies**: Active, Short cooldown, key R. The buffer ties itself to one teammate or squad and follows it, so that ally is always inside the bonus; the rest of the team gets less.
- **Leap**: Active, Medium cooldown, key Shift. Place a pad that throws anyone who steps on it over walls in the direction they move, teammates and enemies alike; it is loud and can be shot.

#### Team play

Resupply: Teammates on finite ammo stay close to the supply or call for it with a ping.

#### How it plays

- As the player: You choose where the supply goes: bring it close to the fight, but out of the worst of the fire. Your real value is your boost: the teammates it reaches fire faster, move faster or last longer. Press Shift to get up, over or across what stands in your way.
- Facing it: You can see where the supplies come from; destroy that and the enemy's refills stop.
- For teammates: With supplies close by, the team can stay at the front instead of going back to base.
- What others see: The supply shows in team colour, and teammates being resupplied see their ammo counters tick up, with a soft sound.
- Controls: Driver / pilot: LMB Explosives, R Rally allies, Shift Leap · Gunner: LMB Sniper

#### Strong against

- Marksman / overwatch (role): Gets up and over the ledges and cover that snipers rely on.
- Unarmoured (armour): Its weapons deal damage that is strong against this armour.
- Light (armour): Its weapons deal damage that is strong against this armour.
- Structures (target): Its weapons deal damage that is strong against this kind of target.
- Medium (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Raider / flanker (role): Fast flankers get to the source of supply behind the line and cut the refills off.
- Artillery / siege (role): From beyond the fight, artillery can shell the spot where the supplies are handed out.
- Splash (weapon trait): Teammates bunch up where the supplies are, and area damage hits them all.
- Marksman / overwatch (role): Snipers pick off the buffer, and no more boosts come.
- Lay mines (ability): Mines and traps on the likely landing spots punish a predictable jump.

#### Strengths

- Support (role): Keeps teammates' ammo and charges topped up at the front, so they need not go back to base. Paid for by: Resupply allies (ability).
- Buffer / aura (role): Its boost makes teammates fire faster, move faster or last longer, so a group with it beats the same group without it. Paid for by: Rally allies (ability).
- Leap (ability): Its pad launches the whole team over walls and gaps, not just itself. Paid for by: Leap (ability).

#### Weaknesses

- Resupply allies (ability): Its supply is held back by a stock, a cooldown or a single spot, and enemies who get to it stop the refills for everyone.
- Rally allies (ability): Its boost is worth little without a team to receive it, and enemies will hunt it to stop the boost.
- Leap (ability): The pad stays where it was placed, anyone can use it, enemies included, and it can be shot.

#### Balance hints

Cost Very high, power 6 of 10, complexity 6 of 10, 3 keys. Without its parts: cost Medium, power 4.

#### Counterplay

- Kill the supplier or cut off its supplies, and the teammates it feeds soon run dry.
- Splash the queue: where teammates crowd around a crate or a truck for supplies, one blast catches several.
- Kill or drive off the buffer first: without it, no new boost reaches the group.
- Work out where it will land: step away, aim at the spot first, or put a mine or hazard on it.

#### Inspiration

- Patterns: `resupply-allies`, `rally-allies`, `leap`
- Source units: `tempest-rising.veti.enlightened`, `tempest-rising.veti.vimana`

### Girder

A huge Soviet walking fortress that hunts armour with a mortar, a machine gun and a rear autocannon. Elk Bind (Q) covers the ground around you while the mortar needs your attention.

*A huge Soviet walker: On Q, a spat burst splashes an area: everyone it touches is slowed to a crawl for a few seconds*

Walker / mech · T3 · Soviets · role: Anti-armour · spice 3 · seed `soviet-t3-37~2`

#### Body

- Moves: Two legs (Pivot (tank controls)), Medium speed; Amphibious
- Body: Multi-turret giant, Huge; Crewed machine; Open
- Armour: Heavy (Single health bar)
- Sensors: Medium sight; Lingering sight
- Crew: Driver + gunner + commander; alone: Auto-gunner
- On death: Bail out

#### Weapons

- Main: Artillery / mortar, Cryo damage, Lobbed, Long range, Free aim mount; hits Infantry, Ground vehicles, Structures; fired from the Driver / pilot seat
- Second: Machine gun, Armour-piercing damage, Hitscan, Medium range, Auto-target mount; hits Infantry, Ground vehicles, Low air, Structures; fired from the Gunner seat

#### Parts

- Main gun: **Six-shell drum**. Holds six shells and refills one at a time, so you choose when to empty it. In a fight: an empty drum takes ten seconds to fill.
- Head: **Folding roof**. Teammates on foot next to you are safe from anything that comes from above. In a fight: you can't turn the gun while it is out. Costs: +5% price, 5% slower.
- Back: **Rear autocannon** (fires by itself). A small turret that watches your back and shoots at chasers. In a fight: it only turns through the rear half. Costs: +10% price, 5% slower.
- Legs and feet: **Stilt legs**. You stand high enough to shoot over teammates, and they can shelter under you. In a fight: knock out a leg and you fall over. Costs: +5% price, 5% slower.
- Inside: **Shell press**. Presses a heavy shell from every wreck you drive over. In a fight: holds two. The third is wasted. Costs: +5% price.
- Inside: **Overflow valve**. Take three hits in two seconds and steam blasts everyone away from you. In a fight: then it needs half a minute. Costs: +5% price.
- All parts together: +30% price, 15% slower.

#### How the parts work together

- Elk Bind (Q) covers the ground around you while the mortar needs your attention.
- Elk Bind (Q) slows them down just enough for the machine gun to hit.
- The rear autocannon finishes them off, and the shell press turns each kill into something.
- With the folding roof your friends stay near, and the stilt legs pay them back.

#### One fight

1. Stay back and start from as far as the stilt legs reach.
2. Empty the mortar in one go, then get behind something.
3. Then use Elk Bind (Q) and they get slower and worse.
4. Throw them off with the overflow valve and back away.

#### At the first rank, choose one

- Legs and feet: **Heel spurs**. Dig in when you stop, so the gun doesn't throw you back. In a fight: the first step after that is slow. Costs: +5% price.
- Back: **Tow hook**. Back up to a broken teammate and pull them out. They heal while they hang on. In a fight: you drive at walking pace. Costs: +5% price.

#### What it cannot do

- It sees no more than you do: come from the side.

#### Abilities

- **Elk Bind** (signature): Active, Medium cooldown, key Q. On Q, a spat burst splashes an area: everyone it touches is slowed to a crawl for a few seconds, cannot use escape moves and can still shoot.
- **Pull a target**: Channel, Long cooldown, key R. A hook that drags a target to you, or drags you to one heavier than you, closing the gap.
- **Slam the ground**: Toggle / mode switch, Spammable cooldown, key Shift. Switch it on and it pounds the ground at a slow, steady beat until you switch it off; each blow hurts every enemy in the ring but stuns nobody.
- **Heal from a harmful effect**: Passive, Commander seat. While a poison or other lingering damage is on it, it regains health instead of losing it, for as long as the effect lasts.

#### Team play

Setup and finisher: Shout the catch so everyone fires on the snared at once: they cannot leave, so every shot into them counts.

#### How it plays

- As the player: Press Q to snare a spot where enemies are bunched or about to run; what counts is how many you catch and whether your team shoots them while they cannot leave. Your pull rewards aim and timing: grab the enemy that is standing out of position. Get in among several enemies on the ground, then slam: the ring hits all of them at once, and you do not have to aim. Some harm heals you instead: know what feeds you, use it, and stay wary of everything else.
- Facing it: A mark on the ground shows where it lands: get clear before it goes off; if caught you crawl or stick, your escapes fail, and you can still shoot back. While it has you, you can't fire. A short yank ends by itself; if it drags on, hold F to struggle free and call for help.
- For teammates: Friends with wide blasts can hold their shots for your throw, since a bunched group that cannot leave is the best target they will get.
- What others see: The area is drawn on the ground in team colour just before it hits, and everyone caught wears a visible mark that stays for as long as the snare holds them.
- Controls: Driver / pilot: LMB Artillery / mortar, Q Elk Bind, R Pull a target, Shift Slam the ground · Gunner: LMB Machine gun

#### Strong against

- Mobility (ability type): A unit that lives by dashing, jumping or digging away can lose its way out.
- Fast or more (speed): Quick units that count on speed to dodge are hit hardest once slowed.
- Artillery / siege (role): Artillery hiding behind its front line is dragged into brawling range.
- Marksman / overwatch (role): Snipers holding a far sightline are pulled off it.
- Tank / ground vehicle (class): Lone vehicles are pulled out of the fight, away from their escort.

#### Countered by

- Shrug off control (ability): A unit that shrugs off slows walks through it.
- Long or more (range): Long-range units can stay outside the throw and shoot the thrower.
- Fast or more (speed): Quick targets sidestep the grab and close in while it is on cooldown.
- Aircraft (class): Fliers feel nothing of the wave and can shoot from above it all day.
- Cannon (weapon): It takes a cannon shell at full strength, because the shell leaves no lingering damage to heal from.

#### Strengths

- Snare an area (ability): It slows or holds a whole group at once and shuts off their escapes, so the team can finish them. Paid for by: Snare an area (ability).
- Pull a target (ability): Grabs one enemy and pulls it out of its group into your team's guns, and it can't fire while held. Paid for by: Pull a target (ability).
- Slam the ground (ability): Hits every enemy on the ground around it at once, with no need to aim. Paid for by: Slam the ground (ability).
- Heal from a harmful effect (ability): Some harm that would hurt or slow another unit gives it health back instead. Paid for by: Heal from a harmful effect (ability).

#### Weaknesses

- Snare an area (ability): It stops feet and not guns, and a missed throw leaves nothing while it recharges.
- Pull a target (ability): One target at a time; it stands still and holds fire while it pulls, and a missed grab leaves it waiting.
- Slam the ground (ability): The beat never changes, so enemies learn to step in and out between two blows.
- Heal from a harmful effect (ability): The healing has a limit, and damage it doesn't feed on hits it normally.

#### Balance hints

Cost Very high, power 9 of 10, complexity 8 of 10, 4 keys. Without its parts: cost Very high, power 8.

#### Counterplay

- Spread out, so that one throw catches one of you and not the whole group.
- Use your way out before it lands, not after: once caught, dashes, jumps and digging may do nothing.
- Dodge the grab or break line of sight before the pull starts; it is easy to see and often loud.
- Stay out of its reach: the ring has a fixed edge, and nothing beyond that edge is touched.
- When you see it heal, take away what feeds it: stop that attack, or fight it somewhere else.

#### Inspiration

- Patterns: `snare-in-area`, `pull-target`, `ground-slam`, `heal-from-debuff`
- Source units: `sc2.zerg.infestor`

### Aster R6

A large Allied engineering tank with a rocket rack. The rockets cover the ground around you while Lumen Haven (Q) needs your attention.

*A large Allied vehicle: Place a marker where only you will respawn next time; enemies see it glowing and can break it or wait beside it*

Tank / ground vehicle · T1 · Allies · role: Engineer / builder, Scout / recon (also) · spice 2 · seed `allied-t1-7~2`

#### Body

- Moves: Tracks (Pivot (tank controls)), Very fast speed; Amphibious
- Body: Hull with turret, Large; Crewed machine; Open
- Armour: Medium (Recharging shield)
- Sensors: Medium sight
- Crew: Driver + gunner; alone: Full control
- On death: Bail out

#### Weapons

- Main: none
- Second: Rockets, Explosive damage, Projectile, Medium range, Free aim mount; hits Infantry, Ground vehicles, Low air, Structures; fired from the Gunner seat

#### Parts

- Roof: **Shell catcher**. A small launcher shoots the first rocket or missile out of the air. In a fight: two shots, then it reloads for a long time. Costs: +15% price, 5% slower.
- Front: **Magnet plate**. Shells aimed at teammates beside you bend towards your front plate. In a fight: you take hits that were not meant for you. Costs: +10% price, 5% slower.
- Sides: **Mirror plates**. Beams that hit your sides bounce off at an angle. In a fight: shells crack the mirrors, and then they are gone. Costs: +10% price.
- Rear: **Burning exhaust**. A jet of fire comes out of the back whenever you pull away hard. In a fight: it lights you up at night. Costs: +5% price.
- Inside: **Shell press**. Presses a heavy shell from every wreck you drive over. In a fight: holds two. The third is wasted. Costs: +5% price.
- All parts together: +45% price, 10% slower.

#### How the parts work together

- The rockets cover the ground around you while Lumen Haven (Q) needs your attention.
- The shell catcher keeps you alive while Lumen Haven (Q) keeps you busy.
- Lumen Haven (Q) brings teammates close, and that is where the magnet plate works best.
- The rockets make the wrecks, and the shell press lives off them.

#### One fight

1. Go in front first and let the shell catcher take what they throw.
2. You carry no weapon. Your team shoots, you make it easy.
3. Then use Lumen Haven (Q) so the others can go in with you.
4. Leave the rockets between you and them.

#### At the first rank, choose one

- Front: **Folding gun shield**. Stand still for a second and two plates fold out in front of you. In a fight: your back stays bare, and the plates fold in when you move. Costs: +5% price, 5% slower.
- Sides: **Folding outriggers**. Stand still and they drop: the gun stops kicking and hits a fifth harder. In a fight: it takes a moment to pull them in again. Costs: +5% price, 5% slower.

#### What it cannot do

- Once it is in, it can't get out: cut it off.
- It sees no more than you do: come from the side.

#### Abilities

- **Lumen Haven** (signature): Active, Long cooldown, key Q. Place a marker where only you will respawn next time; enemies see it glowing and can break it or wait beside it, so you may cancel it from the respawn screen.

#### Team play

Forward spawn: Know where this unit's spawn is: a good spot brings players back close to the fight, so build your pushes around it.

#### How it plays

- As the player: Your job is placement: the spot where players come back must be close to the fight but out of the enemy's sight lines.
- Facing it: The spot where enemies come back is a prime target: shut it down and you cut off their quick way into the fight.
- For teammates: Escorts guard the spot where players come back: if the enemy finds it, they will try to shut it down.
- What others see: A tall team-coloured beam or ring marks where players come back, readable from above by both teams nearby.
- Controls: Gunner: LMB Rockets · Driver / pilot: Q Lumen Haven

#### Strong against

- Unarmoured (armour): Its weapons deal damage that is strong against this armour.
- Light (armour): Its weapons deal damage that is strong against this armour.
- Structures (target): Its weapons deal damage that is strong against this kind of target.

#### Countered by

- Raider / flanker (role): Fast flankers get behind the lines and shut the spawn down.
- Artillery / siege (role): Long-range fire and bombardment can shut the spawn down from afar.
- Armour-piercing (damage): This kind of damage works well against this unit's armour, shields or body.
- Electric (damage): This kind of damage works well against this unit's armour, shields or body.
- Energy (damage): This kind of damage works well against this unit's armour, shields or body.

#### Strengths

- Host a spawn point (ability): Comes back next to the objective it was fighting for instead of at base. Paid for by: Host a spawn point (ability).

#### Weaknesses

- Host a spawn point (ability): Arrivals give the spot away, so the enemy hunts it to cut off the way back.

#### Balance hints

Cost High, power 6 of 10, complexity 3 of 10, 2 keys. Without its parts: cost Medium, power 5.

#### Counterplay

- Shut down the spawn: break or kill whatever your enemies reappear beside, and that way back into the fight is gone.
- Read the tells: a beam or glow on the map, and the flash and sound of each arrival, give the spawn away.

#### Inspiration

- Patterns: `host-spawn-point`
- Source units: `sc2.protoss.warp-prism`, `tempest-rising.veti.vimana`

### Sleetlight R7

An Allied long-range powered suit with a missile launcher, a repair arm and a backpack mortar. Three flat copies of you stand where you last parked.

*A medium Allied soldier: One beam can heal an ally or raise its damage, never both, so the support chooses between staying power and firepower.*

Infantry · T2 · Allies · role: Marksman / overwatch · spice 3 · seed `allied-t2-33~2`

#### Body

- Moves: Jetpack / wings (Strafe), Medium speed
- Body: Power suit, Medium; Organic; Open
- Armour: Heavy (Directional armour)
- Sensors: Medium sight; Stealth, Detector
- Crew: Solo
- On death: Respawn

#### Weapons

- Main: Guided missiles, Armour-piercing damage, Lock-on, Long range, Free aim mount; hits Infantry, Ground vehicles, Low air, High air, Structures; traits: Heals on hit, Limited ammo, Slow; fired from the Driver / pilot seat
- Second: Repair tool, Repair damage, Beam, Short range, Free aim mount; hits Infantry, Ground vehicles, Low air, Structures; fired from the Driver / pilot seat

#### Parts

- Main gun: **Splits at the end**. The shot fans out into five when it hits something. In a fight: the first one hit gets only a fifth.
- Helmet: **Loud radio**. What you look at while you kneel shows on the team's map. In a fight: enemies close by hear the radio. Costs: +5% price.
- Shoulders: **Shoulder camera**. Peeks over walls for you and shows who is behind them. In a fight: it sticks out, and people see it. Costs: +5% price.
- Backpack: **Backpack mortar** (fires by itself). Unfolds over your shoulder when you kneel, and covers you. In a fight: only while you kneel. Costs: +15% price, 5% slower.
- Boots: **Spike boots**. You run over ice, rubble and roofs at full speed. In a fight: on metal they ring like a bell. Costs: +5% price.
- Belt: **Tool belt**. You open doors, mend machines and dig out mines twice as fast. In a fight: both hands are full while you do it. Costs: +5% price.
- Breaks a rule: **Paper army**. Three flat copies of you stand where you last parked. In a fight: from the side they are as thin as paper. Costs: +10% price.
- All parts together: +45% price, 5% slower.

#### How the parts work together

- The missiles cover the ground around you while the paper copies need your attention.
- The repair arm keeps the group standing while Parhelion Relay (Q) gives it a reason to stay together.
- The loud radio brings teammates close, and that is where Parhelion Relay (Q) works best.
- The backpack mortar sees further than you do, and the shoulder camera uses every metre of it.

#### One fight

1. Get close behind the paper copies before anyone looks your way.
2. Pick the wall, not the enemy, and let the missiles do the corner.
3. Then use Parhelion Relay (Q) to stay in it.
4. Leave on the spike boots, before they reload.

#### At the first rank, choose one

- Chest: **Folding gun shield**. Stand still for a second and two plates fold out in front of you. In a fight: your back stays bare, and the plates fold in when you move. Costs: +5% price, 5% slower.
- Shoulders: **Shoulder plates**. Turn a shoulder to a shot and it takes half. In a fight: you aim worse while you do. Costs: +5% price, 5% slower.

#### Abilities

- **Parhelion Relay** (signature): Toggle / mode switch, Spammable cooldown, key Q. One beam can heal an ally or raise its damage, never both, so the support chooses between staying power and firepower.
- **Dampen missile fire**: Passive. A small field that stays up on the move and slows enemy rocket and missile fire, so it can escort a push.
- **Hold a beam that builds up**: Channel, Medium cooldown, key R. Holds a beam that also hurts and slows whatever stands right beside its target, and grows stronger every second it is held.

#### Team play

Protector: Protect your repairer and stay inside its range, so it can follow your push.

#### How it plays

- As the player: Hold Q on a damaged teammate to restore their health and score points. Stay close behind the one you mend, and break off when the enemy focuses you. Go where your team holds ground or pushes, and your field covers them by itself; there is no key to press. Pick a target that can't leave and stay on it: the beam is weak at first and deadly after a few seconds.
- Facing it: Every repairer is a priority target: its patient starts losing again once it falls.
- For teammates: A natural protector pair: repairers make tanks last, and tanks shield repairers.
- What others see: Mending shows as sparks on vehicles or crosses on soldiers, with green numbers on the patient.
- Controls: LMB Guided missiles, RMB Repair tool, Q Parhelion Relay, R Hold a beam that builds up

#### Strong against

- Infest a vehicle (ability): Its repair can pull infesters out of their host.
- Rockets (weapon): Rocket weapons inside its field lose much of their effect.
- Guided missiles (weapon): Missile launchers caught in its field are badly hampered.
- Heavy or more (armour): A big health pool gives the beam the time it needs to reach full heat.
- Structures (target): A building can't step out of the beam.

#### Countered by

- Marksman / overwatch (role): Snipers pick off the repairer standing behind the line.
- Raider / flanker (role): Flankers reach the support player at the back and kill it before it can run.
- Splash (weapon trait): Splash hits the repairer standing next to its patient.
- Artillery / mortar (weapon): Artillery shells fired from outside its field land at full strength.
- Cannon (weapon): Its field stops no cannon shell, so cannons still hit whatever stands inside it.

#### Strengths

- Repair tool (weapon): Keeps teammates fighting at the front by mending them in the field instead of sending them back to base. Paid for by: Repair tool (weapon).
- Dampen missile fire (ability): Its field hampers enemy rocket and missile weapons, so allies inside take far less of that fire. Paid for by: Dampen missile fire (ability).
- Hold a beam that builds up (ability): Its beam slows what it burns, so the target finds it harder to leave before the heat is up. Paid for by: Hold a beam that builds up (ability).

#### Weaknesses

- Repair tool (weapon): Its healing does nothing to enemies, and it has to stay close behind the allies it mends.
- Dampen missile fire (ability): Its help ends at the field's edge, and it is lost if the source is destroyed.
- Hold a beam that builds up (ability): It has to stay on one target in plain view, and a broken hold throws the build-up away.

#### Balance hints

Cost High, power 7 of 10, complexity 5 of 10, 3 keys. Without its parts: cost Medium, power 5.

#### Counterplay

- Kill the repairer first: once it falls, its patient starts losing ground again.
- Out-damage the repair: burst the patient faster than it is mended, or finish it before the repairer arrives.
- Bring guns, cannons or artillery and fire from outside the field, where nothing slows them.
- Break the stream early, with a wall, with distance or with a shove at its user: what it has built up is lost, at once or step by step.

#### Inspiration

- Patterns: `repair-allies`, `dampen-missile-fire`, `channel-ramping-damage`
- Source units: `iron-harvest.shared.engineer`, `pa.shared.commander`, `tempest-rising.gdf.shieldmaiden`

### Rime A8

A large Allied long-range tank with a laser, a mortar and a second turret with a rocket rack. Lumen Lock keeps you alive while the laser keeps you busy.

*A large Allied vehicle: A small field that stays up on the move and slows enemy rocket and missile fire, so it can escort a push.*

Tank / ground vehicle · T3 · Allies · role: Marksman / overwatch, Disabler / control (also) · spice 3 · seed `allied-t3-17`

#### Body

- Moves: Wheels (Steer), Fast speed
- Body: Hull with turret, Large; Crewed machine; Open
- Armour: Medium (Recharging shield)
- Sensors: Short sight; Detector, Radar
- Crew: Driver + gunner; alone: Auto-gunner
- On death: Bail out

#### Weapons

- Main: Laser, Fire damage, Hitscan, Medium range, Slow turret mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Slow, Damage over time; fired from the Driver / pilot seat
- Second: Artillery / mortar, Explosive damage, Lobbed, Long range, Limited arc mount; hits Infantry, Ground vehicles, Structures; fired from the Gunner seat

#### Parts

- Main gun: **Hold to charge**. Hold the trigger and the shot grows. Fully charged it goes through everything in a line. In a fight: they see the glow and hear the whine.
- Roof: **Second turret with a rocket rack** (fires by itself). Picks the enemy you are not aiming at and shoots that one. In a fight: slow to turn, and heavy. Costs: +20% price, 10% slower.
- Sides: **Side mine racks**. Drop a small mine left and right every few metres while you turn hard. In a fight: you leave a trail that shows where you went. Costs: +10% price.
- Rear: **Mine chute**. Drops a mine behind you whenever someone chases you closely. In a fight: carries five, and it never checks for teammates. Costs: +5% price.
- Inside: **Black box**. Whoever destroys you stays visible to your team for half a minute. In a fight: it only works once you are gone. Costs: +5% price.
- Inside: **Trophy hooks**. Hang a piece of each kill on the hull. Every piece blocks one small hit. In a fight: you lose them all with the hull. Costs: +5% price.
- All parts together: +45% price, 10% slower.

#### How the parts work together

- Lumen Lock keeps you alive while the laser keeps you busy.
- The mortar covers the ground around you while Lumen Lock needs your attention.
- The black box finds them first, and the second turret reaches them behind a wall.
- The laser finishes them off, and the trophy hooks turn each kill into something.

#### One fight

1. Find them with the black box before they find you.
2. Charge the laser behind a corner, then step out.
3. Then use Lumen Lock at the moment they all shoot back.
4. Leave the mortar between you and them.

#### At the first rank, choose one

- Sides: **Side skirts**. The first hit on each side does nothing. In a fight: one hit per side, then the skirt falls off for good. Costs: +5% price, 5% slower.
- Rear: **Smoke exhaust**. Your exhaust turns black at top speed and hides everything behind you. In a fight: the trail points straight back at you. Costs: +5% price.

#### What it cannot do

- Once it is in, it can't get out: cut it off.

#### Abilities

- **Lumen Lock** (signature): Passive. A small field that stays up on the move and slows enemy rocket and missile fire, so it can escort a push.
- **Mark a target**: Active, Medium cooldown, key R. On R, tag one enemy under the cursor: your team sees it and hits it harder until the tag runs out.
- **Heal yourself**: Active, Long cooldown, key Shift. A small stock of single-use kits, each healing at once or over a few seconds; supply drops, crates or teammates refill them.

#### Team play

Protector: Allies holding ground inside the field take much less rocket and missile fire.

#### How it plays

- As the player: Go where your team holds ground or pushes, and your field covers them by itself; there is no key to press. Tag an enemy your team is about to shoot: the mark pays off most when everyone hits it at once. Press Shift to mend yourself without a healer.
- Facing it: Inside the field your rockets and missiles do far less, and an interference icon on your HUD warns you.
- For teammates: Keep enemies off the source of the field: if it is destroyed, the protection goes with it.
- What others see: From above, a faint shimmering ring at the field's edge, team-coloured for allies and red for enemies, visible only while it is up.
- Controls: Driver / pilot: LMB Laser, R Mark a target, Shift Heal yourself · Gunner: LMB Artillery / mortar

#### Strong against

- Rockets (weapon): Rocket weapons inside its field lose much of their effect.
- Guided missiles (weapon): Missile launchers caught in its field are badly hampered.
- Heavy or more (armour): A tagged heavy target takes more from every hit, so a whole team can bring it down.
- Organic (nature): Its weapons deal damage that works well on this kind of unit.
- Unarmoured (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Artillery / mortar (weapon): Artillery shells fired from outside its field land at full strength.
- Cannon (weapon): Its field stops no cannon shell, so cannons still hit whatever stands inside it.
- Stealth (sensor): Stealthy enemies are hard to pick out, so they can close in without being tagged.
- Fast or more (speed): A fast enemy gets into cover before the team can focus the tag.
- Lay smoke (ability): Smoke cuts the sight a tag needs and hides the target from the team's guns.

#### Strengths

- Dampen missile fire (ability): Its field hampers enemy rocket and missile weapons, so allies inside take far less of that fire. Paid for by: Dampen missile fire (ability).
- Mark a target (ability): Tagging one enemy makes every teammate's hits on it count for more. Paid for by: Mark a target (ability).
- Heal yourself (ability): Can recover health in the field without a healer or a trip back to base. Paid for by: Heal yourself (ability).

#### Weaknesses

- Dampen missile fire (ability): Its help ends at the field's edge, and it is lost if the source is destroyed.
- Mark a target (ability): The tag does little harm by itself and is wasted if nobody shoots the marked enemy.
- Heal yourself (ability): Healing costs it time, safety or supplies, so it can't simply mend whenever it likes.

#### Balance hints

Cost High, power 5 of 10, complexity 6 of 10, 3 keys. Without its parts: cost Medium, power 4.

#### Counterplay

- Bring guns, cannons or artillery and fire from outside the field, where nothing slows them.
- Disable or destroy the source of the field: once it is gone, the field goes with it.
- Break away and get into cover until the tag is gone, before the whole team can focus you.
- Punish the heal: it costs this unit time, safety or supplies, so burst it or flank it before it has recovered.

#### Inspiration

- Patterns: `dampen-missile-fire`, `mark-target`, `heal-self`
- Source units: `tempest-rising.gdf.shieldmaiden`

### Wisteria Mist

An Empire supply gun truck with a mind beam, a plasma gun and a rocket rack. Whoever rushes you while you use Heron Aid (Space) gets thrown back by the mind beam.

*A medium Empire vehicle: Deploys next to the field and becomes its own drop-off, so there is no route to raid.*

Tank / ground vehicle · T1 · Empire · role: Logistics, Anti-armour (also) · spice 2 · seed `empire-t1-6~1`

#### Body

- Moves: Wheels (Steer), Fast speed; Deploy / anchor
- Body: Open mount, Medium; Crewed machine; Open
- Armour: Medium (Evasive)
- Sensors: Medium sight; Detector
- Crew: Driver + gunner; alone: Auto-gunner
- On death: Bail out

#### Weapons

- Main: Psionic, Psionic damage, Beam, Medium range, Free aim mount; hits Infantry, Ground vehicles, Low air; fired from the Driver / pilot seat
- Second: Plasma / energy bolt, Energy damage, Projectile, Medium range, Free aim mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Homing; fired from the Gunner seat

#### Parts

- Main gun: **Pick up and throw**. Lifts a wreck, a crate or a small unit, and throws it when you let go. In a fight: both hands full: no shooting while you lift.
- Roof: **Shell catcher**. A small launcher shoots the first rocket or missile out of the air. In a fight: two shots, then it reloads for a long time. Costs: +15% price, 5% slower.
- Front: **Foam bar**. Lays a strip of foam that puts out fires and hides tracks. In a fight: holds enough for ten seconds, refilled at base. Costs: +5% price.
- Sides: **Blast bricks**. Bricks blow outwards when a shell hits them. The shell fizzles, and anyone beside you is thrown back. In a fight: your own infantry should not walk next to you. Costs: +10% price, 5% slower.
- Rear: **Rocket rack** (fires by itself). Throws a volley over your roof at every target you hit three times in a row. In a fight: nothing happens until you land the third hit. Costs: +15% price, 5% slower.
- Running gear: **Sideways steering**. All wheels turn: you can slide sideways out of a shot. In a fight: sideways you go half as fast. Costs: +10% price.
- All parts together: +55% price, 15% slower.

#### How the parts work together

- Whoever rushes you while you use Heron Aid (Space) gets thrown back by the mind beam.
- The rocket rack keeps watch while Heron Aid (Space) keeps you busy.
- The blast bricks make the fight longer, and the shell catcher gets better the longer it lasts.
- Wait until the mind beam has a grip on them. Then use the plasma gun.

#### One fight

1. Let the sideways steering carry you in before they can set up.
2. Make the one shot of the mind beam count.
3. Then use Heron Aid (Space) so the others can go in with you.
4. Throw them off with the blast bricks and back away.

#### At the first rank, choose one

- Roof: **Blinker lamp**. Flickers so fast that homing shots lose you. In a fight: hurts the eyes of teammates who stand too close. Costs: +5% price.
- Front: **Dozer blade**. Drive into wrecks, crates and small units and they slide ahead of you as moving cover. In a fight: you can't shoot low over the blade while it is down. Costs: +10% price, 10% slower.

#### Abilities

- **Heron Aid** (signature): Deploy, Short cooldown, key Space. Deploys next to the field and becomes its own drop-off, so there is no route to raid. Until it packs up it can't move or shoot, and it becomes the target.
- **Disguise**: Passive. Pick a unit in view, enemy or friendly, and take its look after a short visible change-over; you keep your own speed and handling, which is the tell.

#### Team play

Bait and trap: Escorts get a clear job: stay with the gatherer, and bring anti-air and anti-raider picks.

#### How it plays

- As the player: You earn money for the team: get the haul from a field or wrecks into the bank, and guard what is not banked yet. The scoreboard credits you with the income. Enemy turrets, drones and computer-driven units take you for what you look like and hold their fire.
- Facing it: A gatherer is a raid prize: killing it costs the enemy income, and any load it carries drops for you. Catch it away from its escort. Break its line of sight and its grip on your mind fades.
- For teammates: Everyone gains from the shared income, which lets the whole team buy better units sooner, so the team agrees on how many players to spend on the economy.
- What others see: A hopper meter on the HUD and a visible load that grows as it fills, so a full hauler is obvious from above.
- Controls: Driver / pilot: LMB Psionic, Space Heron Aid · Gunner: LMB Plasma / energy bolt

#### Strong against

- Deploy a turret (ability): Automatic turrets and devices don't fire at it while the disguise holds.
- Structures (target): Base defences can't see through the disguise and leave it be.
- Organic (nature): Its weapons deal damage that works well on this kind of unit.
- Medium (armour): Its weapons deal damage that is strong against this armour.
- Heavy (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Raider / flanker (role): Fast flankers catch it away from its escort, stop its income and take or destroy what it has not banked.
- Aircraft (class): Aircraft fly over ground escorts to reach it and raid its income.
- Infiltrator / saboteur (role): Spies and thieves slip into the drop-off and steal the banked money.
- Detector (sensor): Detectors unmask it for their whole team, and then its surprise is gone.
- Reveal an area (ability): A scan over the area shows which units are real.

#### Strengths

- Logistics (role): Earns money for the whole team by working nodes or wrecks, so the team can buy better units sooner. Paid for by: Logistics (role).
- Disguise (ability): Turrets, bots and careless players take it for harmless, so it chooses where the fight starts. Paid for by: Disguise (ability).

#### Weaknesses

- Logistics (role): Spends its life mining instead of fighting. Deployed it can't move or shoot, a raid that reaches the field hits the whole income at once, and infiltrators and demolition charges treat it like any building.
- Disguise (ability): The cover ends when it attacks or is hit, and once found it loses its surprise.

#### Balance hints

Cost Very high, power 6 of 10, complexity 5 of 10, 2 keys. Without its parts: cost Medium, power 5.

#### Counterplay

- Raid the gatherer away from its escort: a kill stops its income and can cost the team an unbanked load.
- Contest or deny the field: hold it, mine it out first, or cover it with mines or a hazard. Some fields run dry and need a long while to regrow.
- Bring a detector: attack dogs, scout drones, psychic sensors and similar units see through a disguise, and several of them attack the impostor on their own.

#### Inspiration

- Patterns: `gather-resources`, `disguise`
- Source units: `generals.usa-air-force.combat-chinook`, `pa.shared.commander`, `ra2.yuri.slave-miner`

### Heron Constancy

An Empire mech that holds ground with a flak gun, a set of blades and a shoulder missile launcher. The flak gun slows them down just enough for Cedar Bind (Q) to hit.

*A medium Empire walker: Hits from it and its team fill a stagger gauge on an enemy vehicle.*

Walker / mech · T2 · Empire · role: Area denial, Frontline assault (also) · spice 3 · seed `empire-t2-35`

#### Body

- Moves: Two legs (Pivot (tank controls)), Medium speed; Amphibious
- Body: Humanoid mech, Medium; Crewed machine; Open
- Armour: Medium (Charged shield, Self-repair)
- Sensors: Short sight; Lingering sight, Jammer
- Crew: Solo
- On death: Respawn, Death blast

#### Weapons

- Main: Flak, Explosive damage, Projectile, Medium range, Radial mount; hits Infantry, Low air, High air; traits: Friendly fire; fired from the Driver / pilot seat
- Second: Melee weapon, Melee damage, Melee, Melee range, Body aim mount; hits Infantry, Ground vehicles, Structures; traits: Overheat; fired from the Driver / pilot seat

#### Parts

- Main gun: **Scatters small ones**. Breaks open in the air and covers a room. In a fight: a single target catches only a few.
- Head: **Second head**. Looks the other way and shouts when it sees something. In a fight: shoot the head and you are dizzy. Costs: +5% price.
- Chest: **Dozer blade**. Drive into wrecks, crates and small units and they slide ahead of you as moving cover. In a fight: you can't shoot low over the blade while it is down. Costs: +10% price, 10% slower.
- Shoulders: **Shoulder missile launcher** (fires by itself). Locks on to what you keep hitting and fires on the third hit. In a fight: you carry the weight on one side. Costs: +10% price, 5% slower.
- Back: **Field generator**. Stand still and a dome of light covers you and two teammates. In a fight: goes out the moment you fire the main gun. Costs: +15% price, 5% slower.
- Inside: **Gyro core**. Pushes, pulls and blasts no longer move you. In a fight: a flash of electricity stops it for a while. Costs: +10% price.
- All parts together: +50% price, 20% slower.

#### How the parts work together

- The flak gun slows them down just enough for Cedar Bind (Q) to hit.
- Cedar Bind (Q) keeps them from backing away while the blades get close.
- The dozer blade keeps you alive while the field generator keeps you busy.
- The second head shows you where they are, and the shoulder missile launcher only needs a clear line.

#### One fight

1. Find them with the second head before they find you.
2. Put the flak gun where they are going, not where they are.
3. Then use Cedar Bind (Q): whoever is caught stays where they are.
4. Throw them off with the dozer blade and back away.

#### At the first rank, choose one

- Shoulders: **Cage bars**. Rockets and thrown charges go off too early and do half damage. In a fight: bullets and beams pass straight through. Costs: +5% price, 5% slower.
- Head: **Drone pad**. A small drone circles you and points at the nearest hidden enemy. In a fight: one stray shot takes it down for twenty seconds. Costs: +10% price.

#### What it cannot do

- It does nothing for its team, so catch it when the team is far away.

#### Abilities

- **Cedar Bind** (signature): Active, Medium cooldown, key Q. Hits from it and its team fill a stagger gauge on an enemy vehicle. When the gauge is full the vehicle is helpless for a moment and every hit on it does bonus damage, so the team saves its heavy shots for that window.
- **Reinforce a squad**: Passive. Works as a reinforcement point, so squads near it, teammates' included, top up their losses without walking back.

#### Team play

Setup and finisher: Call out who is set up and hit that target together: a set-up that nobody follows up soon wears off.

#### How it plays

- As the player: It takes two steps: first an enemy is set up, then a hit cashes it in. Time the second step with your team so that no set-up is wasted. There is no key for the refill: lost squad members or followers come back after a wait, so your job is to stay alive.
- Facing it: Frost, sparks or another mark on your unit means that you are being set up: break contact and get into cover before it pays off for them. If a full meter freezes or staggers you, you can do nothing for a short, fixed time (shortest for soldiers, a little longer for vehicles), shown as a ring that runs down. Hold F, the universal shake-off, to get free faster.
- For teammates: Cover whoever sets the enemy up, and be ready to strike before it wears off.
- What others see: The set-up shows on the target, such as frost that spreads or sparks that grow, and the moment it pays off comes with a loud crack.
- Controls: LMB Flak, RMB Melee weapon, Q Cedar Bind

#### Strong against

- Tank / ground vehicle (class): A staggered vehicle is helpless for a moment, so the whole team can focus it down.
- Heavy or more (armour): The gauge fills on heavy armour as well as light, so big tanks can be set up for the kill.
- Marksman / overwatch (role): Picking off one member at a time barely dents a squad that refills between shots.
- Unarmoured (armour): Its weapons deal damage that is strong against this armour.
- Light (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Infantry (class): Soldiers can't be staggered at all, so an infantry-heavy enemy leaves it with only its base damage.
- Anti-armour (role): Killing the reinforcing vehicle cuts off every squad that relies on it.
- Armour-piercing (damage): This kind of damage works well against this unit's armour, shields or body.
- Electric (damage): This kind of damage works well against this unit's armour, shields or body.
- Energy (damage): This kind of damage works well against this unit's armour, shields or body.

#### Strengths

- Set up the big hit (ability): Any weapon on its team helps to fill the gauge, and then every hit on the helpless target does more. Paid for by: Set up the big hit (ability).
- Reinforce a squad (ability): Squads near it, its teammates' included, top up their losses without walking back to base. Paid for by: Reinforce a squad (ability).

#### Weaknesses

- Set up the big hit (ability): The window is short: a team that has already fired its heavy shots gets nothing out of it.
- Reinforce a squad (ability): It has to stay near the infantry it feeds, which puts it close to the front.

#### Balance hints

Cost Medium, power 5 of 10, complexity 4 of 10, 2 keys. Without its parts: cost Low, power 4.

#### Counterplay

- Break contact early: in cover or out of reach, nothing more builds up on you.
- Stop whoever sets your team up: without the set-up, the big hit never comes.
- Killing a few only buys time, so finish the whole group or destroy what keeps refilling it.

#### Inspiration

- Patterns: `freeze-and-shatter`, `reinforce-squad`
- Source units: `ra3.allied.cryocopter`, `tempest-rising.dynasty.voltaic-tank`

### Heron Constancy

An Empire scouting strider with a drone launcher, a flak gun and a shoulder missile launcher. Cedar Volley covers the ground around you while the drone launcher needs your attention.

*A medium Empire walker: The carrier burrows or hides in cover and waits under the enemy's path, then goes off when they walk over it.*

Walker / mech · T3 · Empire · role: Scout / recon, Disabler / control (also) · spice 3 · seed `empire-t3-26`

#### Body

- Moves: Two legs (Pivot (tank controls)), Very slow speed
- Body: Reverse-joint walker, Medium; Crewed machine; Open
- Armour: Medium (Evasive)
- Sensors: Medium sight; Lingering sight
- Crew: Driver + gunner; alone: Full control
- On death: Pilot eject; resource: Energy pool

#### Weapons

- Main: Drone launcher, EMP damage, Projectile, Long range, Auto-target mount; hits Infantry, Ground vehicles, Low air, Structures; fired from the Driver / pilot seat
- Second: Flak, Explosive damage, Projectile, Medium range, Slow turret mount; hits Infantry, Low air, High air; fired from the Gunner seat

#### Parts

- Main gun: **Load up, let go**. Hold to load up to eight, let go to send them all. In a fight: eight loaded rockets on your roof burn well.
- Head: **Folding roof**. Teammates on foot next to you are safe from anything that comes from above. In a fight: you can't turn the gun while it is out. Costs: +5% price, 5% slower.
- Chest: **Search eye**. One bright eye: what it looks at for a second stays marked. In a fight: the eye is a weak spot. Costs: +5% price.
- Shoulders: **Shoulder missile launcher** (fires by itself). Locks on to what you keep hitting and fires on the third hit. In a fight: you carry the weight on one side. Costs: +10% price, 5% slower.
- Back: **Rear camera**. What stands behind you is drawn on the ground around you, through smoke too. In a fight: blinded by glare lamps and flashes. Costs: +5% price.
- Legs and feet: **Heel spurs**. Dig in when you stop, so the gun doesn't throw you back. In a fight: the first step after that is slow. Costs: +5% price.
- All parts together: +30% price, 10% slower.

#### How the parts work together

- Cedar Volley covers the ground around you while the drone launcher needs your attention.
- The search eye shows you where they are, and the flak gun only needs a clear line.
- The folding roof takes the hits on the way in, so Cedar Volley gets there.
- The shoulder missile launcher sees further than you do, and the drone launcher uses every metre of it.

#### One fight

1. Find them with the search eye before they find you.
2. Load the drone launcher in cover and let everything go at once.
3. Then use Cedar Volley for the big hit.
4. Leave the flak gun between you and them.

#### At the first rank, choose one

- Shoulders: **Grab rails**. Up to three teammates on foot can hang on and shoot from there. In a fight: they fall off when you are hit hard. Costs: +5% price.
- Legs and feet: **Flywheel**. Braking stores speed. The next start is a jump forwards. In a fight: stops spinning after five seconds. Costs: +5% price.

#### What it cannot do

- It is slow. Make it come to you, then go around.
- Once it is in, it can't get out: cut it off.

#### Abilities

- **Cedar Volley** (signature): Triggered. The carrier burrows or hides in cover and waits under the enemy's path, then goes off when they walk over it.
- **Depend on a relay**: Active, Medium cooldown, key R. The unit plants its own relay beacon and works within its radius; to advance it must pick the beacon up and plant it again, and enemies who find the beacon can strand it.
- **Feed on your own side**: Channel, Medium cooldown, key Shift. A draining link turns the health of a friendly building into energy, and it lets go before the building falls.

#### Team play

Setup and finisher: Escorts clear the carrier's counters and soak fire on the way in.

#### How it plays

- As the player: Your blast is only as good as the approach: use cover, escorts and timing to get it into the enemy's clump. You are stronger than your tier suggests, because part of your strength lives in your relay: lose it and you are out of action. When your bar runs low, feed on your own side instead of waiting for it to refill.
- Facing it: It is a bomb: keep your distance, use cover, and destroy it well away from your group.
- For teammates: Setups keep enemies in the ring: stuns, slows, pulls and walls that pin them in the open.
- What others see: Once it is set off, a ring on the ground shows the blast's reach and an alarm sounds; the ring is in team colour for allies and red for enemies.
- Controls: Driver / pilot: LMB Drone launcher, R Depend on a relay, Shift Feed on your own side · Gunner: LMB Flak

#### Strong against

- Slow or less (speed): Slow units can't get out of the blast before it goes off.
- Structures (target): Buildings and fixed defences can't dodge it at all.
- Uncrewed machine (nature): Its weapons deal damage that works well on this kind of unit.
- Crewed machine (nature): Its weapons deal damage that works well on this kind of unit.
- Recharging shield (armour model): Its weapons deal damage that breaks through this kind of protection.

#### Countered by

- Detector (sensor): Detection reveals the hidden carrier so it can be shot before anyone walks over it.
- Long or more (range): Once the hidden carrier is found, long-range guns destroy it before anyone walks over it.
- Fast or more (speed): Fast units leave the blast area before it goes off.
- Become invulnerable (ability): Units made immune for the moment shrug off the blast, wasting the carrier's one try.
- Infiltrator / saboteur (role): Saboteurs and spies reach the relay or black out its power, switching off every linked unit at once.

#### Strengths

- Self-destruct (ability): One blast deals heavy damage all around it, enough to break a group or a defence. Paid for by: Self-destruct (ability).
- Depend on a relay (ability): Carries its own relay, so it fights above its price wherever it plants the beacon, with no base to defend. Paid for by: Depend on a relay (ability).
- Energy pool (resource): Fills its bar when it needs to instead of waiting for it, so its abilities come round sooner. Paid for by: Feed on your own side (ability).

#### Weaknesses

- Self-destruct (ability): The blast uses up the unit, so it must reach its target alive and gets one try per life.
- Depend on a relay (ability): Shuts down whenever it leaves the beacon's radius or the beacon is destroyed, and has to stop to move it forward.
- Feed on your own side (ability): It has to go back to a friendly building for every refill, and each one leaves that building weaker.

#### Balance hints

Cost Medium, power 6 of 10, complexity 7 of 10, 3 keys. Without its parts: cost Medium, power 5.

#### Counterplay

- Kill it at range, before it gets close to anyone.
- Make the threatened units immune for the moment, or block the blast with a barrier.
- Find and destroy the relay: it is usually softer and easier to reach than the units it runs, and losing it switches all of them off at once.
- Finish what it has fed on: whatever it drained is weaker for it.

#### Inspiration

- Patterns: `self-destruct`, `depend-on-relay`, `consume-ally-for-energy`
- Source units: `pa.shared.manhattan`, `ra1.soviet.mad-tank`, `sc2.zerg.baneling`

## One wild card per flavour

Spice 5. The flavour was chosen, and something in the workshop: the first has eight parts, the second three extra guns
of which you fire two yourself, and the third seven parts that match as well as they can.

### Girder-40

A large Soviet war beast that hunts aircraft with a long rifle, a freeze ray, a coaxial machine gun, a roof tesla coil and a chest flamethrower. Teammates who follow in your tracks go a third faster.

*A large Soviet walker: A long line on the ground goes off after a short delay, taking a share of health from what it hits and slowing it.*

Walker / mech · T2 · Soviets · role: Anti-air, Anti-armour (also) · spice 5 · seed `soviet-wild-7~1`

#### Body

- Moves: Two legs (Pivot (tank controls)), Slow speed; Crush, Amphibious
- Body: Creature, Large; Organic; Open
- Armour: Heavy (Penetration check)
- Sensors: Medium sight; Radar
- Crew: Driver + gunner + commander; alone: Auto-gunner
- On death: Respawn

#### Weapons

- Main: Sniper, Armour-piercing damage, Hitscan, Long range, Free aim mount; hits Infantry, Ground vehicles, Low air; traits: Charge-up; fired from the Driver / pilot seat
- Second: Cryo, Cryo damage, Beam, Medium range, Free aim mount; hits Infantry, Ground vehicles, Low air, High air, Structures; traits: Anti-air, Mark, Minimum range; fired from the Gunner seat

#### Parts

- Main gun: **Wait for it**. Stand still for one second and the next shot does double. In a fight: everyone knows where a still unit is.
- Beside the gun: **Coaxial machine gun** (fires by itself). Sits next to the main gun and fires between its shots, at the same spot. In a fight: it eats from the same ammo. Costs: +10% price.
- Crown: **Roof tesla coil** (fires by itself). Looks up: it shoots drones and aircraft for you. In a fight: it ignores everything on the ground. Costs: +10% price, 5% slower.
- Chest and head: **Chest flamethrower** (fires by itself). Goes off by itself when someone gets within arm's length. In a fight: then it needs ten seconds. Costs: +10% price.
- Flanks: **Spark fence**. Anyone who touches your flanks gets a shock and stumbles. In a fight: it drains while you stand in water or rain. Costs: +10% price.
- Tail: **Field generator**. Stand still and a dome of light covers you and two teammates. In a fight: goes out the moment you fire the main gun. Costs: +15% price, 5% slower.
- Feet: **Soft paws**. You make no sound until you attack. In a fight: hot ground hurts them. Costs: +5% price.
- Belly: **Trophy hooks**. Hang a piece of each kill on the hull. Every piece blocks one small hit. In a fight: you lose them all with the hull. Costs: +5% price.
- Belly: **Second heart**. The hit that should end you leaves you standing, once. In a fight: after that you run a little slower. Costs: +10% price.
- Breaks a rule: **Leaves a road behind**. Teammates who follow in your tracks go a third faster. In a fight: the road shows the way to your base. Costs: +10% price, 5% slower.
- All parts together: +85% price, 15% slower.

#### How the parts work together

- The freeze ray slows them down just enough for Mallet Volley (Q) to hit.
- The second heart keeps you alive while the long rifle keeps you busy.
- The chest flamethrower needs you close, and the road closes the gap.
- Mallet Volley (Q) makes the wrecks, and the trophy hooks live off them.

#### One fight

1. Get close behind the soft paws before anyone looks your way.
2. Make the one shot of the long rifle count.
3. Then use Mallet Volley (Q) for the big hit.
4. Leave on the road, before they reload.

#### At the first rank, choose one

- Feet: **Hook claws**. You climb walls and wrecks without slowing down. In a fight: they scratch loudly on metal. Costs: +5% price.
- Flanks: **Hide plates**. Plates sewn over the flanks: the first hit on each side does nothing. In a fight: one hit per side, then the plate hangs loose. Costs: +5% price, 5% slower.

#### What it cannot do

- It is slow. Make it come to you, then go around.
- It sees no more than you do: come from the side.

#### Abilities

- **Mallet Volley** (signature): Active, Medium cooldown, key Q. A long line on the ground goes off after a short delay, taking a share of health from what it hits and slowing it. Victims who see the line can step off it.
- **Set up the big hit**: Active, Medium cooldown, key R, Commander seat. Breaking a frozen target bursts outward, chilling or freezing the enemies around it, so one good freeze can spread through a group.

#### Team play

Needs an escort: Escorts that kill enemy infantry keep the carrier alive through the wind-up.

#### How it plays

- As the player: You pick the moment: press Q where it will catch the thickest knot of enemy armour. The more and tougher the targets, the bigger the payoff. It takes two steps: first an enemy is set up, then a hit cashes it in.
- Facing it: A mark on the ground and a siren show where it will hit and how long you have: get out, or kill this unit before it fires. If a full meter freezes or staggers you, you can do nothing for a short, fixed time (shortest for soldiers, a little longer for vehicles), shown as a ring that runs down. Hold F, the universal shake-off, to get free faster. Break the line of fire and the frost stops building.
- For teammates: Setups (slows, pulls, stuns) hold enemy armour where it hits, and finishers clean up the weakened machines afterwards.
- What others see: A ground mark that fills as the charge builds, in team colour for allies and red for enemies, and a siren that every player on screen hears.
- Controls: Driver / pilot: LMB Sniper, Q Mallet Volley · Gunner: LMB Cryo · Commander: R Set up the big hit

#### Strong against

- Heavy or more (armour): Thick armour and big health pools give no protection against losing a share of health.
- Artillery / siege (role): A cold setup and a heavy hit take out artillery, stopping a siege gun before it reaches the defences.
- Medium (armour): Its weapons deal damage that is strong against this armour.
- Heavy (armour): Its weapons deal damage that is strong against this armour.
- Super-heavy (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Repair and heal allies (ability): Repairs between hits undo the damage before a follow-up can finish the target.
- Fast or more (speed): Fast units leave the blast area during the wind-up.
- Aircraft (class): Fliers are hard to catch in its cold combo, and can attack it from above.
- Long or more (range): Long-range weapons can pick it off from a distance before its cold combo comes off.
- Armour-piercing (damage): This kind of damage works well against this unit's armour, shields or body.

#### Strengths

- Deal damage as a share of health (ability): Each hit takes the same share of a target's health whatever its armour, so the toughest machines suffer most. Paid for by: Deal damage as a share of health (ability).
- Cryo (weapon): Its cold beam slows a target and then freezes it for a moment, and the next heavy hit on the frozen target shatters it for bonus damage. Paid for by: Cryo (weapon).

#### Weaknesses

- Deal damage as a share of health (ability): One hit rarely kills: it needs a second hit or teammates to finish, and repairs in between undo it.
- Cryo (weapon): The beam does almost no damage: a freeze is wasted unless a teammate follows up, and big targets take a long time to freeze.

#### Balance hints

Cost Very high, power 10 of 10, complexity 7 of 10, 3 keys. Without its parts: cost High, power 7.

#### Counterplay

- Spread out and stay out of reach: every target in the area loses the same share, so a tight group of tanks loses the most.
- Repair or heal between hits: one hit rarely kills, so a patched-up target can survive the next one.
- Break contact early: in cover or out of reach, nothing more builds up on you.

#### Inspiration

- Patterns: `deal-percent-damage`, `freeze-and-shatter`
- Source units: `ra1.soviet.mad-tank`

### Nimbus A6

An Allied plane that hunts aircraft with a shotgun, an autocannon, a paired laser, a chin freeze ray and a tail charge launcher. You can never take more than one hit. Each kill gives you one more.

*A medium Allied aircraft: Lays a zone that hurts no one but slows enemies inside it: they walk and shoot slower, and even their dashes and jumps fall short.*

Aircraft · T2 · Allies · role: Anti-air, Area denial (also), Logistics (also) · spice 5 · seed `allied-wild-38~2`

#### Body

- Moves: Jet (Forward only), Very fast speed
- Body: Fixed-wing, Medium; Crewed machine; Open
- Armour: Light (Recharging shield)
- Sensors: Medium sight
- Crew: Driver + gunner; alone: Auto-gunner
- On death: Bail out

#### Weapons

- Main: Shotgun, Fire damage, Hitscan, Short range, Body aim mount; hits Infantry, Ground vehicles, Low air, Structures; fired from the Driver / pilot seat
- Second: Autocannon, Armour-piercing damage, Projectile, Medium range, Auto-target mount; hits Infantry, Ground vehicles, Low air, High air, Structures; traits: Minimum range, Damage over time; fired from the Gunner seat

#### Parts

- Main gun: **Scatters small ones**. Breaks open in the air and covers a room. In a fight: a single target catches only a few.
- Beside the gun: **Paired laser** (fires by itself). A second gun that repeats your last shot half a second later. In a fight: it repeats your misses too. Costs: +10% price, 5% slower.
- Spine: **Cloud seeder**. Leaves a low cloud where you circle. It hides the ground under it. In a fight: it hides them from you too. Costs: +5% price.
- Nose: **Chin freeze ray** (you fire it). Follows your cursor on the ground below and fires along. In a fight: reaches straight down, not far. Costs: +10% price.
- Wings: **Drop tanks**. Extra fuel to stay up longer. Drop them and they burn where they fall. In a fight: a hit on a full tank is the end. Costs: +5% price, 5% slower.
- Tail: **Tail charge launcher** (you fire it). Aim behind you, and it fires at whoever sits there. In a fight: silent when you aim ahead. Costs: +10% price, 5% slower.
- Hold: **Belly hatch**. Teammates can enter and leave through the floor, out of sight. In a fight: a mine under the hatch hurts twice as much. Costs: +5% price.
- Breaks a rule: **Always one hit from death**. You can never take more than one hit. Each kill gives you one more. In a fight: there is no second chance. Costs: free.
- All parts together: +45% price, 15% slower.

#### How the parts work together

- Slowed by the shotgun, they can't get out of the way of Lucent Wall (Q).
- The autocannon finishes them off, and the last hit turns each kill into something.
- The chin freeze ray keeps them inside the spot that Lucent Wall (Q) covers.
- The tail charge launcher slows them down just enough for the paired laser to hit.

#### One fight

1. Get close behind the cloud seeder before anyone looks your way.
2. Put the shotgun where they are going, not where they are.
3. Then use Lucent Wall (Q) to make that ground yours.
4. Leave on the last hit, before they reload.

#### At the first rank, choose one

- Spine: **Heat sinks**. The gun cools twice as fast, so you fire in longer bursts. In a fight: they glow, and heat-seeking shots prefer them. Costs: +10% price.
- Nose: **Nose camera**. Whatever you fly over stays on the map for ten seconds. In a fight: you have to fly over it. Costs: +5% price.

#### What it cannot do

- Nothing on it stops a hit. Whoever shoots first wins.
- It sees no more than you do: come from the side.

#### Abilities

- **Lucent Wall** (signature): Active, Medium cooldown, key Q. Lays a zone that hurts no one but slows enemies inside it: they walk and shoot slower, and even their dashes and jumps fall short. So the team can catch or out-shoot them.
- **Gather resources**: Channel, Medium cooldown, key R. Hold the tool on a wreck, or on rocks and trees where the map has them, and it breaks down into money for the team. Any wreck will do, whoever made the kill, so every fight leaves salvage, and players can deny it by destroying wrecks first.
- **Strike back when hit**: Triggered. The unit and its nearby allies strike back at melee attackers, so the whole group is costly to brawl with.

#### Team play

Setup and finisher: Allies keep enemies inside: a stun, a pull or suppression right after it lands turns the zone into a kill box.

#### How it plays

- As the player: Read where the enemy has to walk (a choke, a capture point, the lane behind a retreating tank) and cover it with your zone. You earn money for the team: get the haul from a field or wrecks into the bank, and guard what is not banked yet. There is no key to press: you strike back automatically when enemies attack you up close, so brawlers take a risk.
- Facing it: A coloured ground patch with a sharp rim and a hiss or crackle shows where the zone is: step out, go round, or rush through if the prize is worth it.
- For teammates: On defence, a zone buys teammates time to repair, revive or fall back behind it.
- What others see: A strongly coloured ground patch with a crisp rim, drawn under units but above terrain and readable from the top-down camera at any zoom; the colour tells what it does (green toxic, orange fire, blue slow).
- Controls: Driver / pilot: LMB Shotgun, Q Lucent Wall, R Gather resources · Gunner: LMB Autocannon

#### Strong against

- Fast or more (speed): Fast units that kite or run lose their edge while slowed inside the field.
- Short or less (range): Melee and short-range attackers have to come close to it, where attacking it can backfire.
- Organic (nature): Its weapons deal damage that works well on this kind of unit.
- Medium (armour): Its weapons deal damage that is strong against this armour.
- Heavy (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Long or more (range): Long-range weapons hit the caster from outside the field.
- Raider / flanker (role): Fast flankers catch it away from its escort, stop its income and take or destroy what it has not banked.
- Aircraft (class): Aircraft fly over ground escorts to reach it and raid its income.
- Infiltrator / saboteur (role): Spies and thieves slip into the drop-off and steal the banked money.
- Heavy (armour): Tough attackers can take whatever it strikes back with and fight on.

#### Strengths

- Area denial (role): Denies ground: enemies must leave the zone, go round it or pay to cross. Paid for by: Leave a hazard zone (ability).
- Logistics (role): Earns money for the whole team by working nodes or wrecks, so the team can buy better units sooner. Paid for by: Logistics (role).
- Strike back when hit (ability): It can strike back at enemies who attack it up close, so brawlers and flankers take a real risk. Paid for by: Strike back when hit (ability).

#### Weaknesses

- Leave a hazard zone (ability): The zone is fixed to the ground and shows its edge, so alert enemies simply walk round it; its value depends on placement.
- Logistics (role): Salvage adds no power to the fight at hand, raiders hunt it while it works, and a wreck has to be reached before the enemy destroys or takes it.
- Strike back when hit (ability): It answers only attacks from close by; anything firing from far off hits it freely.

#### Balance hints

Cost High, power 9 of 10, complexity 5 of 10, 3 keys. Without its parts: cost Medium, power 6.

#### Counterplay

- Step out or go round: the zone is fixed to the ground and shows its edge, so leaving it ends the harm.
- Spread out: zones punish packed groups far more than one runner.
- Raid the gatherer away from its escort: a kill stops its income and can cost the team an unbanked load.
- Test it before you commit: see how it answers an attack, then strike from where or when it can't.

#### Inspiration

- Patterns: `leave-hazard-zone`, `gather-resources`, `retaliate-on-hit`
- Source units: `hw1.brute-chieftain.brute-chieftain`, `ra2.iraq.desolator`, `sc2.protoss.mothership`

### Iris Grace

A tiny Empire hover disc that stops others with a rifle, a coaxial tesla coil and side flak guns. Each wreck you drive over bolts a plate on you, up to six. You get bigger every time.

*A tiny Empire hovercraft: Your fire pins a target and spoils its aim; if it moves while pinned you get a free reaction shot at it.*

Hovercraft · T2 · Empire · role: Disabler / control, Anti-infantry (also), Raider / flanker (also) · spice 5 · seed `empire-wild-23~1`

#### Body

- Moves: Hover (Drift), Very fast speed
- Body: Disc, Tiny; Crewed machine; Open
- Armour: Light (Evasive, Recharging shield)
- Sensors: Long sight
- Crew: Solo
- On death: Bail out

#### Weapons

- Main: Small arms, Kinetic damage, Projectile, Medium range, Slow turret mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Lingering zone; fired from the Driver / pilot seat

#### Parts

- Main gun: **Second shot is free**. A kill loads the next shot at once. In a fight: no kill, long wait.
- Beside the gun: **Coaxial tesla coil** (fires by itself). Sits next to the main gun and fires between its shots, at the same spot. In a fight: it eats from the same ammo. Costs: +10% price.
- Roof: **Shell catcher**. A small launcher shoots the first rocket or missile out of the air. In a fight: two shots, then it reloads for a long time. Costs: +15% price, 5% slower.
- Front: **Wreck scoop**. Picks up a wreck and carries it in front of you as a second layer of armour. In a fight: the wreck burns away in twenty seconds. Costs: +5% price, 5% slower.
- Sides: **Side flak guns** (fires by itself). One on each flank. They shoot whatever comes close on their own side. In a fight: short reach, and they never look ahead. Costs: +15% price, 5% slower.
- Rear: **Field generator**. Stand still and a dome of light covers you and two teammates. In a fight: goes out the moment you fire the main gun. Costs: +15% price, 5% slower.
- Inside: **Second crew shift**. After twenty seconds without damage you reload a fifth faster until you are hit. In a fight: one scratch and it is over. Costs: +5% price.
- Inside: **Overflow valve**. Take three hits in two seconds and steam blasts everyone away from you. In a fight: then it needs half a minute. Costs: +5% price.
- Breaks a rule: **Grows with every wreck**. Each wreck you drive over bolts a plate on you, up to six. You get bigger every time. In a fight: you get slower every time. Costs: +15% price.
- All parts together: +85% price, 20% slower.

#### How the parts work together

- Wisteria Bind (Q) finishes them off, and the rifle turns each kill into something.
- The bolted plates keep you alive while Wisteria Bind (Q) keeps you busy.
- The coaxial tesla coil buys you the extra second that the field generator needs.
- The wreck scoop makes the fight longer, and the second crew shift gets better the longer it lasts.

#### One fight

1. Go in front first and let the bolted plates take what they throw.
2. Make the one shot of the rifle count.
3. Then use Wisteria Bind (Q) and they get slower and worse.
4. Throw them off with the overflow valve and back away.

#### At the first rank, choose one

- Roof: **Heat sinks**. The gun cools twice as fast, so you fire in longer bursts. In a fight: they glow, and heat-seeking shots prefer them. Costs: +10% price.
- Sides: **Cage bars**. Rockets and thrown charges go off too early and do half damage. In a fight: bullets and beams pass straight through. Costs: +5% price, 5% slower.

#### Abilities

- **Wisteria Bind** (signature): Channel, Medium cooldown, key Q. Your fire pins a target and spoils its aim; if it moves while pinned you get a free reaction shot at it.
- **Reinforce a squad**: Passive. Works as a reinforcement point, so squads near it, teammates' included, top up their losses without walking back.
- **Convert the fallen**: Active, Medium cooldown, key R. A short curse on the enemy you hit, adding a little damage: if it dies before the curse ends, a minion rises, stronger as the curse is upgraded.

#### Team play

Setup and finisher: The gunner holds enemies under fire while teammates flank or throw explosives into them.

#### How it plays

- As the player: Press Q to pour heavy fire where you aim: soldiers caught in it must reach cover or struggle to fight back. There is no key for the refill: lost squad members or followers come back after a wait, so your job is to stay alive. Make your kills count: fallen enemy soldiers can rise as minions that fight on your side for a while.
- Facing it: A loud stream of tracers warns you that you are caught in it, so get out early.
- For teammates: Watch the gunner's sides: it is busy while the burst lasts.
- What others see: From above, the fire shows as dense tracers, with a faint tint on the ground under it for as long as it lasts.
- Controls: LMB Small arms, Q Wisteria Bind, R Convert the fallen

#### Strong against

- Infantry (class): Soldiers suffer most under its fire: they must reach cover or struggle to fight back.
- Marksman / overwatch (role): Picking off one member at a time barely dents a squad that refills between shots.
- Buffer / aura (role): A buffer's boosts are wasted on any soldier this unit marks.
- Unarmoured (armour): Its weapons deal damage that is strong against this armour.
- Light (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Tank / ground vehicle (class): Vehicles shrug off what holds soldiers down, so armour can drive through the fire.
- Lobbed (delivery): Attacks that need no aim, such as grenades, still land under its fire, and the gunner is busy firing.
- Raider / flanker (role): The shooter is busy in one direction, so a fast flanker from outside its arc reaches it untouched.
- Anti-armour (role): Killing the reinforcing vehicle cuts off every squad that relies on it.
- Splash (weapon trait): Splash can clear its minions quickly where they bunch up.

#### Strengths

- Suppress with fire (ability): Holds enemy soldiers under heavy fire for a few seconds, so teammates can flank or finish them. Paid for by: Suppress with fire (ability).
- Reinforce a squad (ability): Squads near it, its teammates' included, top up their losses without walking back to base. Paid for by: Reinforce a squad (ability).
- Convert the fallen (ability): Fallen enemy soldiers can come back as minions on its side, and buffs are wasted on any it marks. Paid for by: Convert the fallen (ability).

#### Weaknesses

- Suppress with fire (ability): Busy while the burst lasts, then it has to recharge, so the enemy can push when the fire stops.
- Reinforce a squad (ability): It has to stay near the infantry it feeds, which puts it close to the front.
- Convert the fallen (ability): Its minions do not last, and vehicles and machines cannot be marked.

#### Balance hints

Cost Very high, power 9 of 10, complexity 5 of 10, 2 keys. Without its parts: cost Medium, power 6.

#### Counterplay

- Get out of the fire, or into hard cover or a building, early: the longer you stay in it, the worse it gets.
- Answer with something that needs no aim, such as grenades, mortars and other lobbed fire.
- Killing a few only buys time, so finish the whole group or destroy what keeps refilling it.
- Pull marked or hurt soldiers back: one that gets away alive gives it nothing.

#### Inspiration

- Patterns: `suppress-with-fire`, `reinforce-squad`, `convert-on-kill`
- Source units: `iron-harvest.saxony.grimbart`
