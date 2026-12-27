# Sample cards

Twelve units, straight out of the card generator: nothing on them was put together by hand. Each one is what the
rules make of one seed: a card, with the parts of the [workshop](workshop-rules.md) on it. Read them to judge whether
the units feel right.

Every weight, count and point behind these cards is a starting value. They will change as the rules are tuned,
and so will the units.

Roll your own: `npm run roll -- --seed <any text>`. Add `--flavour soviet`, `--tier t2`, `--class walker`, `--role scout`, `--spice 4` or `--parts 8` to steer it,
and `--count 5` for five at once.

Rolled on data version `90ae28e0a7fc652bd8b7149db5f27ce2002cc0a2a347b7d246e7a291319ab5e7` with generator version 0.5.1.

Spice runs from 1 (grounded: common parts that fit the flavour) to 5 (wild: rare mixes).

## The three flavours at each tier

Spice 2 at tier 1 and spice 3 at tiers 2 and 3. The flavour and the tier were chosen; the dice chose the rest. Each unit
has five extra parts, as many as it gets when nobody chooses.

### Bellows-12

A small Soviet powered suit that hunts aircraft with a flamethrower, a charge launcher and a shoulder flak gun. The flamethrower needs you close, and Piston Convoy (Q) closes the gap.

*A small Soviet soldier: Hang on the back of a teammate's unit, so that its hull takes the shots from the front*

Infantry · T1 · Soviets · role: Anti-air, Anti-armour (also), Area denial (also) · spice 2 · seed `soviet-t1-6~1`

#### Body

- Moves: On foot (Strafe), Slow speed; Amphibious
- Body: Power suit, Small; Organic; Open
- Armour: Unarmoured (Evasive)
- Sensors: Medium sight
- Crew: Solo
- On death: Respawn

#### Weapons

- Main: Flamethrower, Fire damage, Projectile, Short range, Slow turret mount; hits Infantry, Ground vehicles, Structures; traits: Lingering zone, Minimum range, Spin-up; fired from the Driver / pilot seat
- Second: Explosives, Armour-piercing damage, Ram / kamikaze, Short range, Body aim mount; hits Infantry, Ground vehicles, Low air, High air, Structures; traits: Anti-air; fired from the Driver / pilot seat

#### Parts

- Main gun: **Wide close, narrow far**. A wide fan when you move, a long thin jet when you stand still. In a fight: in between it does neither well.
- Helmet: **Tall crest**. Teammates who can see your crest hold their aim under fire. In a fight: so do enemies, on you. Costs: +5% price.
- Shoulders: **Shoulder flak gun** (fires by itself). Locks on to what you keep hitting and fires on the third hit. In a fight: you carry the weight on one side. Costs: +10% price, 5% slower.
- Backpack: **Anchor cable**. Fires a hook into the nearest wall by itself when you fall or get pushed. In a fight: someone can cut the cable. Costs: +5% price.
- Boots: **Spring heels**. Jump from a roof and you bounce back up from whoever you land on. In a fight: you land hard when nobody is there. Costs: +5% price.
- Belt: **Folding tripod**. Stand still for a second and the gun hits further and tighter. In a fight: you can only turn a quarter circle. Costs: +5% price, 5% slower.
- All parts together: +30% price, 10% slower.

#### How the parts work together

- The flamethrower needs you close, and Piston Convoy (Q) closes the gap.
- The charges cover the ground around you while the folding tripod needs your attention.
- With the tall crest your friends stay near, and Piston Convoy (Q) pays them back.
- The anchor cable holds a target still, so the shoulder flak gun can't miss.

#### One fight

1. Let the anchor cable carry you in before they can set up.
2. Sweep the flamethrower across the whole group.
3. Then use Piston Convoy (Q) so the others can go in with you.
4. Leave on Piston Convoy (Q), before they reload.

#### At the first rank, choose one

- Belt: **Flare belt**. A flare drops where you were hit from and lights up the shooter. In a fight: it lights you up as well. Costs: +5% price.
- Helmet: **Night visor**. You see people in smoke and in the dark as bright shapes. In a fight: fire and flashes blind you. Costs: +5% price.

#### What it cannot do

- Its reach is short. Stay two houses away.
- It is slow. Make it come to you, then go around.
- It sees no more than you do: come from the side.

#### Abilities

- **Piston Convoy** (signature): Active, Short cooldown, key Q. Hang on the back of a teammate's unit, so that its hull takes the shots from the front, then let go when it stops and clear the ground around it.

#### Team play

Seat synergy: Wait for them to climb on before you roll out: you bring the pace, they bring a second pair of eyes.

#### How it plays

- As the player: Run up to a teammate's unit and press Q: from then on they do the driving, and you go where they go.
- Facing it: You see a smaller figure on the outside of an enemy unit, so you know that two players are coming, not one.
- For teammates: Drive for two while someone hangs on you: if you go down, the ride is over for both of you.
- What others see: The rider's body is always visible on a fixed place of the host, and a second, smaller name stands under the host's name.
- Controls: LMB Flamethrower, RMB Explosives, Q Piston Convoy

#### Strong against

- Organic (nature): Its weapons deal damage that works well on this kind of unit.
- Medium (armour): Its weapons deal damage that is strong against this armour.
- Heavy (armour): Its weapons deal damage that is strong against this armour.
- Super-heavy (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Raider / flanker (role): Fast flankers get behind the hull, where it hangs without any cover.
- Splash (weapon trait): A blast at the back of its host reaches it however thick the hull is.
- Kinetic (damage): This kind of damage works well against this unit's armour, shields or body.
- Explosive (damage): This kind of damage works well against this unit's armour, shields or body.
- Fire (damage): This kind of damage works well against this unit's armour, shields or body.

#### Strengths

- Ride on a teammate's unit (ability): Travels behind a teammate's hull, which takes whatever is fired from the front. Paid for by: Ride on a teammate's unit (ability).
- Lingering zone (weapon trait): Ground you hit stays dangerous, forcing enemies to go another way. Paid for by: Lingering zone (weapon trait).
- Evasive (armour model): Shots that looked certain sometimes miss you altogether. Paid for by: Evasive (armour model).

#### Weaknesses

- Ride on a teammate's unit (ability): Only the front is covered: from the side and from behind it hangs there with both hands full.
- Slow (speed): Anyone who turns to run will likely get away from you.
- Lingering zone (weapon trait): Patient enemies simply wait it out and lose very little.
- Evasive (armour model): Counting on a dodge that does not come gets you caught.

#### Balance hints

Cost Very low, power 3 of 10, complexity 3 of 10, 2 keys. Without its parts: cost Very low, power 2.

#### Counterplay

- Go for the host: once it is destroyed the ride is over, and the rider is lost with it or left standing among your guns.
- Catch the rider early: they have to reach a teammate and climb up in the open before any of this helps them.

#### Inspiration

- Patterns: `ride-on-ally`
- Source units: `hw2.colony.skitterer`, `mechwarrior.clan.elemental`

### Bellows-7

A large Soviet breakthrough walking tank with a rifle, a magnet beam and a roof laser. Wait until Crank Bind (Q) has a grip on them. Then use the rifle.

*A large Soviet walker: After a visible charge-up you release a pulse that stops machines around you.*

Walker / mech · T2 · Soviets · role: Frontline assault, Anti-infantry (also) · spice 3 · seed `soviet-t2-26~2`

#### Body

- Moves: Many legs (Pivot (tank controls)), Medium speed; Climb
- Body: Hull with turret, Large; Crewed machine; Open
- Armour: Heavy (Damage reduction)
- Sensors: Long sight
- Crew: Solo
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

- Wait until Crank Bind (Q) has a grip on them. Then use the rifle.
- The trophy hooks take the hits on the way in, so the magnet beam gets there.
- The spare-parts rack keeps the group standing while Crank Bind (Q) gives it a reason to stay together.
- The hidden hatch hides the last stretch, so the battering knee starts at arm's length.

#### One fight

1. Get close behind the hidden hatch before anyone looks your way.
2. Make the one shot of the rifle count.
3. Then use Crank Bind (Q): whoever is caught stays where they are.
4. Throw them off with the magnet beam and back away.

#### At the first rank, choose one

- Shoulders: **Blast bricks**. Bricks blow outwards when a shell hits them. The shell fizzles, and anyone beside you is thrown back. In a fight: your own infantry should not walk next to you. Costs: +10% price, 5% slower.
- Back: **Burning exhaust**. A jet of fire comes out of the back whenever you pull away hard. In a fight: it lights you up at night. Costs: +5% price.

#### Abilities

- **Crank Bind** (signature): Active, Medium cooldown, key Q. After a visible charge-up you release a pulse that stops machines around you. You can carry the charge while you close in, and your own burst does not affect you.
- **Heal yourself**: Active, Medium cooldown, key R. The heal can be used on yourself, thrown down as a pickup for a teammate, or given to one directly. Enemies may grab a dropped one.
- **Strike back when hit**: Triggered. Hits taken set off a burst around the unit that hurts every enemy nearby, not only the attacker.

#### Team play

Needs an escort: The disabler opens a window and anti-armour teammates make the kill; it also sets up infesters and boarders.

#### How it plays

- As the player: Be in place with your team for the moment the enemy machine stops: that is when you can catch it or kill it. Press R to mend yourself without a healer. There is no key to press: you strike back automatically when enemies attack you up close, so brawlers take a risk.
- Facing it: Your machine visibly sparks or smokes, and a banner says what is wrong, with a marker pointing at the source. A full shutdown stops you moving and firing. It is short, and you can bail out (hold X) and fight on foot. Get out of its beam and you drop free.
- For teammates: Watch for passengers: soldiers in a stalled enemy transport can still shoot from it or jump out and fight.
- What others see: Crackling sparks and a stalled-engine sound mark the affected machine.
- Controls: LMB Small arms, RMB Magnetic, Q Crank Bind, R Heal yourself

#### Strong against

- Crewed machine (nature): Tanks, walkers and other crewed machines are crippled while the effect lasts.
- Uncrewed machine (nature): Drones, robots and turrets are machines through and through, and it works on them just the same.
- Transform (movement trait): A transforming machine is crippled in whichever form it is caught in.
- Short or less (range): Melee and short-range attackers have to come close to it, where attacking it can backfire.
- Unarmoured (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Infantry (class): Soldiers are immune, so they can go straight for the disabler without fear of its effect.
- Aircraft (class): Aircraft that stay high are hard to affect and can attack the disabler freely.
- Silence / disarm (weapon trait): A silenced unit cannot press its heal key, so it has to back off or keep fighting hurt.
- Raider / flanker (role): Fast hit-and-run units catch it alone while it heals, then leave before help arrives.
- Long or more (range): Long-range attackers can wait at a distance and strike when it has no answer.

#### Strengths

- Disable a machine (ability): Cripples an enemy machine for a few seconds, so the team can catch it or kill it. Paid for by: Disable a machine (ability).
- Heal yourself (ability): Can recover health in the field without a healer or a trip back to base. Paid for by: Heal yourself (ability).
- Strike back when hit (ability): It can strike back at enemies who attack it up close, so brawlers and flankers take a real risk. Paid for by: Strike back when hit (ability).

#### Weaknesses

- Disable a machine (ability): Does nothing to soldiers and little damage to anything, so it needs teammates to turn the window into a kill.
- Heal yourself (ability): Healing costs it time, safety or supplies, so it can't simply mend whenever it likes.
- Strike back when hit (ability): It answers only attacks from close by; anything firing from far off hits it freely.
- Large (size): Stray shots that would miss a smaller body tend to find you.

#### Balance hints

Cost Medium, power 4 of 10, complexity 5 of 10, 3 keys. Without its parts: cost Medium, power 3.

#### Counterplay

- Kill or drive off the disabler: it has to come within range of your machines to cripple them.
- Keep soldiers beside your machines: its effect does nothing to soldiers, so they can cover a machine that is hit.
- Punish the heal: it costs this unit time, safety or supplies, so burst it or flank it before it has recovered.
- Test it before you commit: see how it answers an attack, then strike from where or when it can't.

#### Inspiration

- Patterns: `disable-machine`, `heal-self`, `retaliate-on-hit`
- Source units: `cnc4.nod.scorpion-tank`, `mechwarrior.inner-sphere.firestarter`, `ra3.soviet.terror-drone`

### Furnace

A huge Soviet transport walking fortress with a cannon, a long rifle and a rear machine gun. Hail Haven brings teammates close, and that is where the grab rails work best.

*A huge Soviet walker: Picking a teammate up is near-instant while letting riders out is staggered, so a well-timed pickup saves a teammate from a lethal shot.*

Walker / mech · T3 · Soviets · role: Transport, Anti-armour (also) · spice 3 · seed `soviet-t3-37`

#### Body

- Moves: Two legs (Pivot (tank controls)), Medium speed
- Body: Multi-turret giant, Huge; Crewed machine; Open
- Armour: Super-heavy (Ablative plates, Critical burn)
- Sensors: Medium sight; Detector
- Crew: Driver + gunner + commander; alone: Auto-gunner; 5 passenger seats (Passenger (cargo))
- On death: Bail out

#### Weapons

- Main: Cannon, Armour-piercing damage, Projectile, Medium range, Free aim mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Suppress; fired from the Driver / pilot seat
- Second: Sniper, Kinetic damage, Hitscan, Long range, Free aim mount; hits Infantry, Ground vehicles, Low air; traits: Knockback, Suppress, Overheat; fired from the Gunner seat

#### Parts

- Main gun: **Skips along the ground**. Release low and it hops along the ground until it meets a wall. In a fight: low is where they shoot you.
- Chest: **Bumper winch**. Hooks a stuck teammate or a wreck by itself and drags it along. In a fight: you drive slower with something on the cable. Costs: +5% price.
- Shoulders: **Grab rails**. Up to three teammates on foot can hang on and shoot from there. In a fight: they fall off when you are hit hard. Costs: +5% price.
- Back: **Rear machine gun** (fires by itself). A small turret that watches your back and shoots at chasers. In a fight: it only turns through the rear half. Costs: +10% price, 5% slower.
- Legs and feet: **Spiked soles**. Anything you step over keeps limping for a while. In a fight: they tear up the ground, so your path stays visible. Costs: +5% price, 5% slower.
- Inside: **Shell press**. Presses a heavy shell from every wreck you drive over. In a fight: holds two. The third is wasted. Costs: +5% price.
- All parts together: +30% price, 10% slower.

#### How the parts work together

- Hail Haven brings teammates close, and that is where the grab rails work best.
- Wait until the bumper winch has a grip on them. Then use the cannon.
- The long rifle makes the wrecks, and the shell press lives off them.
- The spiked soles wear them down while the rear machine gun chips at the armour.

#### One fight

1. Stay back and start from as far as the long rifle reaches.
2. Pick the wall, not the enemy, and let the cannon do the corner.
3. Leave on Hail Haven, before they reload.

#### At the first rank, choose one

- Shoulders: **Spare plates**. Bolt themselves over the last hole after five quiet seconds. In a fight: four plates for a whole life. Costs: +5% price, 5% slower.
- Chest: **Magnet plate**. Shells aimed at teammates beside you bend towards your front plate. In a fight: you take hits that were not meant for you. Costs: +10% price, 5% slower.

#### What it cannot do

- It sees no more than you do: come from the side.

#### Abilities

- **Hail Haven** (signature): Passive. Picking a teammate up is near-instant while letting riders out is staggered, so a well-timed pickup saves a teammate from a lethal shot.
- **Set up the big hit**: Active, Short cooldown, key R. A finishing strike that does little to normal targets but shatters frozen ones for heavy damage.
- **Snare an area**: Active, Medium cooldown, key Shift, Commander seat. On Shift, a spat burst splashes an area: everyone it touches is slowed to a crawl for a few seconds, cannot use escape moves and can still shoot.

#### Team play

Needs an escort: Ping the driver when you need moving, meet it after a respawn, and agree where it should set you down.

#### How it plays

- As the player: Your skill is routing and timing: a safe path, and a drop that lands with your team's push. It takes two steps: first an enemy is set up, then a hit cashes it in. Press Shift to snare a spot where enemies are bunched or about to run; what counts is how many you catch and whether your team shoots them while they cannot leave.
- Facing it: Watch where it is heading: it is bringing teammates that way, so you know what is coming.
- For teammates: Escorts keep anti-armour off the carrier, and the carrier repays them by pulling hurt teammates out of fights.
- What others see: Any riders show as seat pips on its nameplate, with their class icons for the carrier's own team.
- Controls: Driver / pilot: LMB Cannon, R Set up the big hit · Gunner: LMB Sniper · Commander: Shift Snare an area

#### Strong against

- Structures (target): Can move teammates past turrets and fixed defences and set them down behind them.
- Heavy or more (armour): Cold plus a heavy follow-up hit can break heavy tanks and walkers, and no amount of armour stops the cold.
- Artillery / siege (role): A cold setup and a heavy hit take out artillery, stopping a siege gun before it reaches the defences.
- Mobility (ability type): A unit that lives by dashing, jumping or digging away can lose its way out.
- Fast or more (speed): Quick units that count on speed to dodge are hit hardest once slowed.

#### Countered by

- Anti-armour (role): A loaded carrier is a prize: killing it leaves whoever it was moving stranded right there.
- Splash (weapon trait): Splash catches it and the teammates beside it as it lets them go.
- Aircraft (class): Fliers are hard to catch in its cold combo, and can attack it from above.
- Long or more (range): Long-range weapons can pick it off from a distance before its cold combo comes off.
- Shrug off control (ability): A unit that shrugs off slows walks through it.

#### Strengths

- 2 or more (passenger seats): Moves several teammates faster than they walk, protected inside, and puts them down where the team needs them. Paid for by: 2 or more (passenger seats).
- Set up the big hit (ability): Its strike breaks frozen enemies for heavy damage, turning any teammate's freeze into a kill. Paid for by: Set up the big hit (ability).
- Snare an area (ability): It slows or holds a whole group at once and shuts off their escapes, so the team can finish them. Paid for by: Snare an area (ability).

#### Weaknesses

- 2 or more (passenger seats): Riders can't fight from inside, so a loaded carrier caught in the open takes several players out of the fight, and if it dies they are thrown out hurt.
- Set up the big hit (ability): The strike does little to targets that aren't frozen, so it depends on a freezer working beside it.
- Snare an area (ability): It stops feet and not guns, and a missed throw leaves nothing while it recharges.
- Critical burn (armour model): Badly hurt, you seize up and burn unless a teammate saves you.

#### Balance hints

Cost Very high, power 10 of 10, complexity 7 of 10, 3 keys. Without its parts: cost Very high, power 9.

#### Counterplay

- Catch it loaded: kill it while it is moving teammates, before it gets them where they are going.
- Cover the drop: teammates are easiest to hit just as it lets them go, so have splash and pre-aimed fire ready there.
- Break contact early: in cover or out of reach, nothing more builds up on you.
- Spread out, so that one throw catches one of you and not the whole group.

#### Inspiration

- Patterns: `carry-passengers`, `freeze-and-shatter`, `snare-in-area`
- Source units: `sc2.protoss.warp-prism`, `sc2.terran.medivac`, `uaw.novus.vertigo`

### Polar E7

An Allied powered suit that clears out soldiers with a laser and a shoulder flak gun. Glint Kennel (Q) slows them down just enough for the laser to hit.

*A medium Allied soldier: The companion waits out of sight; called, it carries its master, faster and tougher but unable to hide or shoot.*

Infantry · T1 · Allies · role: Anti-infantry · spice 2 · seed `allied-t1-7`

#### Body

- Moves: Jetpack / wings (Strafe), Medium speed
- Body: Power suit, Medium; Organic; Open
- Armour: Heavy (Charged shield)
- Sensors: Medium sight; Lingering sight
- Crew: Solo
- On death: Respawn

#### Weapons

- Main: Laser, Energy damage, Beam, Medium range, Auto-target mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Splash; fired from the Driver / pilot seat

#### Parts

- Main gun: **Jumps between them**. The arc jumps to two more enemies, further when they stand close together. In a fight: weak against one target alone.
- Helmet: **Loud radio**. What you look at while you kneel shows on the team's map. In a fight: enemies close by hear the radio. Costs: +5% price.
- Shoulders: **Shoulder flak gun** (fires by itself). Locks on to what you keep hitting and fires on the third hit. In a fight: you carry the weight on one side. Costs: +10% price, 5% slower.
- Backpack: **Spare-parts rack**. Every wreck you pass gives you a crate. A crate mends the last hit you took. In a fight: room for three crates. Costs: +5% price.
- Belt: **Flare belt**. A flare drops where you were hit from and lights up the shooter. In a fight: it lights you up as well. Costs: +5% price.
- Belt: **Shared magazines**. Reload next to a teammate and theirs fills up too. In a fight: you reload a little slower. Costs: +5% price.
- All parts together: +30% price, 5% slower.

#### How the parts work together

- Glint Kennel (Q) slows them down just enough for the laser to hit.
- The flare belt finds them first, and Glint Kennel (Q) reaches them behind a wall.
- The spare-parts rack keeps the group standing while the loud radio gives it a reason to stay together.
- The flare belt shows you where they are, and the shoulder flak gun only needs a clear line.

#### One fight

1. Find them with the flare belt before they find you.
2. Hook the laser onto someone and keep moving.
3. Then let Glint Kennel (Q) finish the work.
4. Leave the shoulder flak gun between you and them.

#### At the first rank, choose one

- Boots: **Spring heels**. Jump from a roof and you bounce back up from whoever you land on. In a fight: you land hard when nobody is there. Costs: +5% price.
- Shoulders: **Hook gloves**. You climb walls and hulls, also those of the enemy. In a fight: both hands are busy while you hang. Costs: +5% price.

#### What it cannot do

- Once it is in, it can't get out: cut it off.

#### Abilities

- **Glint Kennel** (signature): Toggle / mode switch, Spammable cooldown, key Q. The companion waits out of sight; called, it carries its master, faster and tougher but unable to hide or shoot. Attacking drops the master off and the animal fights beside them for a short time before slipping away.

#### Team play

Spotter: When the companion keeps an enemy busy, take the free shot.

#### How it plays

- As the player: You play two bodies with one hand: the companion looks after itself, and your skill is in when and where you use it.
- Facing it: You see an AI partner in its owner's colour with a small health bar of its own, and you choose: kill it, kite it out of its leash, or go through to the owner.
- For teammates: Cover the owner while the companion is down: they have to do without its help until it returns.
- What others see: The companion wears its owner's team colour and a marker that only AI bodies have, so nobody takes it for a player.
- Controls: LMB Laser, Q Glint Kennel

#### Strong against

- Infantry (class): A lone soldier has to deal with the companion as well as its master.
- Medium (armour): Its weapons deal damage that is strong against this armour.
- Heavy (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Splash (weapon trait): Splash hurts master and companion together whenever they stand close.
- Machine gun (weapon): Sustained anti-infantry fire cuts the companion down before it reaches its target.
- Tank / ground vehicle (class): The companion does little against armour, so a vehicle can ignore it and go for its master.
- Armour-piercing (damage): This kind of damage works well against this unit's armour, shields or body.
- Fire (damage): This kind of damage works well against this unit's armour, shields or body.

#### Strengths

- Command a companion (ability): Adds a second body: a lasting AI partner with its own health and attack that helps its master. Paid for by: Command a companion (ability).
- Jetpack / wings (movement): Walls that hold others back are a short hop for you. Paid for by: Jetpack / wings (movement).
- Heavy (armour): You can hold a spot under fire while your team sets up. Paid for by: Heavy (armour).
- Laser (weapon): The beam lands the instant you aim, so nobody dodges it. Paid for by: Laser (weapon).

#### Weaknesses

- Command a companion (ability): Is much weaker for a long time when the companion dies.
- Jetpack / wings (movement): In mid hop there is nothing at all to hide behind.
- Heavy (armour): Enemies expect you to lead the push, and they prepare for it.
- Laser (weapon): Its glare draws a line right back to where you stand.

#### Balance hints

Cost Low, power 3 of 10, complexity 2 of 10, 1 key. Without its parts: cost Low, power 2.

#### Counterplay

- Kill the companion when it is sent in alone: it stays away for a long time, and its master has to fight on without it.
- Or go past it: a unit that can reach the master ends the pair.

#### Inspiration

- Patterns: `command-companion`
- Source units: `iron-harvest.polania.anna-kos`, `iron-harvest.rusviet.olga-morozova`

### Meridian A4

A large Allied long-range gunship with a prism beam, a plasma gun and a paired laser. The prism beam slows them down just enough for the plasma gun to hit.

*A large Allied aircraft: Two pads: step on the entrance and appear at the exit; the pair recharges between travellers, so it moves one teammate at a time.*

Aircraft · T2 · Allies · role: Marksman / overwatch, Anti-armour (also), Area denial (also) · spice 3 · seed `allied-t2-33~1`

#### Body

- Moves: Hovering flight (Strafe), Medium speed
- Body: Rotorcraft, Large; Crewed machine; Open
- Armour: Heavy (Penetration check, Recharging shield)
- Sensors: Short sight
- Crew: Driver + gunner; alone: Full control
- On death: Bail out

#### Weapons

- Main: Prism, Energy damage, Beam, Long range, Radial mount; hits Infantry, Ground vehicles, Low air, Structures; fired from the Driver / pilot seat
- Second: Plasma / energy bolt, Energy damage, Projectile, Medium range, Free aim mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Overheat, Lingering zone, Spin-up; fired from the Gunner seat

#### Parts

- Main gun: **Jumps between them**. The arc jumps to two more enemies, further when they stand close together. In a fight: weak against one target alone.
- Beside the gun: **Paired laser** (fires by itself). A second gun that repeats your last shot half a second later. In a fight: it repeats your misses too. Costs: +10% price, 5% slower.
- Spine: **Rain tank**. Sprays water around you: fires go out, and electric weapons jump twice as far. In a fight: that goes for their electric weapons too. Costs: +5% price, 5% slower.
- Nose: **Nose camera**. Whatever you fly over stays on the map for ten seconds. In a fight: you have to fly over it. Costs: +5% price.
- Wings: **Flares**. Hot decoys drop by themselves when a missile comes for you. In a fight: two bunches, then you land for more. Costs: +5% price.
- Hold: **Spotter's window**. Sees people hiding under roofs and trees. In a fight: only when you fly slowly. Costs: +5% price.
- All parts together: +30% price, 10% slower.

#### How the parts work together

- The prism beam slows them down just enough for the plasma gun to hit.
- The nose camera shows you where they are, and the paired laser only needs a clear line.
- The prism beam sees further than you do, and the spotter's window uses every metre of it.
- Slowed by the prism beam, they can't get out of the way of the rain tank.

#### One fight

1. Get close behind the flares before anyone looks your way.
2. Hook the prism beam onto someone and keep moving.
3. Then use Rime Haven (Q) so the others can go in with you.
4. Leave on Rime Haven (Q), before they reload.

#### At the first rank, choose one

- Spine: **Command antenna**. What you aim at is marked for everyone within earshot. In a fight: loses the mark as soon as you look away. Costs: +5% price.
- Nose: **Hunter's lamp**. Follows one runner on the ground and keeps them lit. In a fight: shows everyone where you hang. Costs: +5% price.

#### Abilities

- **Rime Haven** (signature): Active, Short cooldown, key Q. Two pads: step on the entrance and appear at the exit; the pair recharges between travellers, so it moves one teammate at a time.
- **Shrink a target**: Active, Long cooldown, key R. It shrinks an enemy vehicle for a while. The shrink lasts longer on enemies who are doing better, such as higher-tier vehicles or players on a kill streak.
- **Set up the big hit**: Passive. A pulse or field around the unit charges every enemy vehicle inside it, so it sets up a whole column without aiming.

#### Team play

Carry: Teammates choose to use it; a ping on the entrance shows where it leads.

#### How it plays

- As the player: You build the team's shortcut: teammates step in at one place and come out at another, far quicker than on foot. You pick the biggest threat on the field and turn it into a nuisance: the super-heavy tank about to break your line suddenly fires pebbles. It takes two steps: first an enemy is set up, then a hit cashes it in.
- Facing it: Each entrance is a structure you can destroy: break it and that end of the link closes.
- For teammates: Defenders guard the entrances, and engineers repair them.
- What others see: Each entrance shows its team's colour to anyone who can see it, and the owner's team sees the link on the minimap.
- Controls: Driver / pilot: LMB Prism, Q Rime Haven, R Shrink a target · Gunner: LMB Plasma / energy bolt

#### Strong against

- Area denial (role): Moves teammates past minefields, hazard zones and held chokepoints instead of through them.
- Heavy or more (armour): Cuts the heaviest tanks down to a fraction of their firepower and makes them easy prey for crushers.
- Crush (movement trait): A shrunk crusher loses its crushing, and other crushers can run it over instead.
- Tank / ground vehicle (class): Charged enemy vehicles are set up to be punished, so the whole team can focus them down.
- Medium (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Splash (weapon trait): Arrivals can only come out at an exit, so splash there can catch them, several at once if they bunch up.
- Infiltrator / saboteur (role): Infiltrators can sabotage its entrances, or use them to get in among its team.
- Infantry (class): Soldiers are immune to the shrink, so a team on foot gives it nothing to work on.
- Fast or more (speed): A fast vehicle gets faster still when shrunk and drives out of the fight until the effect wears off.
- Armour-piercing (damage): This kind of damage works well against this unit's armour, shields or body.

#### Strengths

- Build linked exits (ability): Gives teammates a fast lane between points it chooses, so reinforcements reach the front in seconds. Paid for by: Build linked exits (ability).
- Shrink a target (ability): Makes one enemy vehicle feeble and fragile for a while: it hits far softer, sees and reaches less, takes double damage and can be run over. Paid for by: Shrink a target (ability).
- Set up the big hit (ability): Charges a whole column of vehicles at once, without aiming at any of them. Paid for by: Set up the big hit (ability).
- Overheat (weapon trait): You can hold the pressure on without stopping to reload. Paid for by: Overheat (weapon trait).

#### Weaknesses

- Build linked exits (ability): Its ends are fragile structures the enemy can find and break, and arrivals come out at a known spot that can be camped.
- Shrink a target (ability): The shrink does no damage itself and nothing to infantry, and the shrunk vehicle moves faster, so without a follow-up it simply gets away.
- Set up the big hit (ability): It has to get in among the vehicles it wants to charge, and soldiers and buildings feel nothing.
- Overheat (weapon trait): Push too long and you stand there waiting for it to cool.

#### Balance hints

Cost High, power 8 of 10, complexity 7 of 10, 3 keys. Without its parts: cost High, power 7.

#### Counterplay

- Find and break the ends: each entrance is a structure that ordinary fire destroys, and losing one closes that end of the link.
- Shoot travellers as they arrive: they flash and glow for a few seconds, which makes them easy to spot.
- Pull the shrunk vehicle back: it is faster while small, so it can drive out of the fight until the effect wears off.
- Break contact early: in cover or out of reach, nothing more builds up on you.

#### Inspiration

- Patterns: `build-linked-exits`, `shrink-target`, `freeze-and-shatter`
- Source units: `pa.shared.commander`, `tempest-rising.veti.thunderhead`, `uaw.novus.the-founder`

### Rime A8

A large Allied breakthrough tank with a machine gun, a mortar and a second turret with a laser. Lumen Berth (Q) brings teammates close, and that is where the machine gun works best.

*A large Allied vehicle: Passengers can only shoot once the vehicle deploys into a static bunker, trading mobility for firepower.*

Tank / ground vehicle · T3 · Allies · role: Frontline assault, Area denial (also) · spice 3 · seed `allied-t3-17`

#### Body

- Moves: Wheels (Steer), Medium speed
- Body: Hull with turret, Large; Crewed machine; Open
- Armour: Super-heavy (Recharging shield)
- Sensors: Short sight; Detector, Radar
- Crew: Driver + gunner; alone: Auto-gunner; 5 passenger seats (Passenger (module))
- On death: Bail out

#### Weapons

- Main: Machine gun, Kinetic damage, Hitscan, Medium range, Slow turret mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Slow, Damage over time; fired from the Driver / pilot seat
- Second: Artillery / mortar, Explosive damage, Lobbed, Long range, Limited arc mount; hits Infantry, Ground vehicles, Structures; fired from the Gunner seat

#### Parts

- Main gun: **Marks what it hits**. Whatever you hit glows for your team for three seconds. In a fight: it does a little less damage by itself.
- Roof: **Second turret with a laser** (fires by itself). Picks the enemy you are not aiming at and shoots that one. In a fight: slow to turn, and heavy. Costs: +20% price, 10% slower.
- Sides: **Side mine racks**. Drop a small mine left and right every few metres while you turn hard. In a fight: you leave a trail that shows where you went. Costs: +10% price.
- Rear: **Mine chute**. Drops a mine behind you whenever someone chases you closely. In a fight: carries five, and it never checks for teammates. Costs: +5% price.
- Inside: **Shell press**. Presses a heavy shell from every wreck you drive over. In a fight: holds two. The third is wasted. Costs: +5% price.
- Inside: **Trophy hooks**. Hang a piece of each kill on the hull. Every piece blocks one small hit. In a fight: you lose them all with the hull. Costs: +5% price.
- All parts together: +45% price, 10% slower.

#### How the parts work together

- Lumen Berth (Q) brings teammates close, and that is where the machine gun works best.
- The mortar sees further than you do, and the second turret uses every metre of it.
- Lumen Berth (Q) makes the wrecks, and the shell press lives off them.
- The machine gun finishes them off, and the trophy hooks turn each kill into something.

#### One fight

1. Stay back and start from as far as the mortar reaches.
2. Open up with the machine gun and keep it on them.
3. Then use Lumen Berth (Q) so the others can go in with you.
4. Leave the mine chute between you and them.

#### At the first rank, choose one

- Front: **Foam bar**. Lays a strip of foam that puts out fires and hides tracks. In a fight: holds enough for ten seconds, refilled at base. Costs: +5% price.
- Rear: **Burning exhaust**. A jet of fire comes out of the back whenever you pull away hard. In a fight: it lights you up at night. Costs: +5% price.

#### What it cannot do

- Once it is in, it can't get out: cut it off.

#### Abilities

- **Lumen Berth** (signature): Deploy, Spammable cooldown, key Q. Passengers can only shoot once the vehicle deploys into a static bunker, trading mobility for firepower.
- **Mark a target**: Active, Medium cooldown, key R. On R, tag one enemy under the cursor: your team sees it and hits it harder until the tag runs out.
- **Leave a hazard zone**: Active, Long cooldown, key Shift. Pick a spot at range; a storm hurts every unit inside it, ground and air, friend and foe (not buildings), for a few seconds. Storms on the same spot do not stack.

#### Team play

Seat synergy: Call for a ride or for anti-tank help: climbing in answers a new threat without anyone re-buying.

#### How it plays

- As the player: Your power spikes when teammates climb in: who boards decides what you can do. Pick up whoever answers the threat in front of you. Tag an enemy your team is about to shoot: the mark pays off most when everyone hits it at once. Read where the enemy has to walk (a choke, a capture point, the lane behind a retreating tank) and cover it with your zone.
- Facing it: Check the colour of its shots and the loadout icon before committing, then fight it with what it lacks.
- For teammates: Squads rotate specialists through it as the enemy changes: anti-air when aircraft appear, anti-tank when armour pushes.
- What others see: Colour-coded shots and a loadout icon on its nameplate show what it can do, readable from above.
- Controls: Driver / pilot: LMB Machine gun, Q Lumen Berth, R Mark a target, Shift Leave a hazard zone · Gunner: LMB Artillery / mortar

#### Strong against

- Infantry (class): Brings its riders' firepower to soldiers who can't outrun it.
- Heavy or more (armour): A tagged heavy target takes more from every hit, so a whole team can bring it down.
- Slow or less (speed): Slow units cannot get out of a zone before it has done its work.
- Unarmoured (armour): Its weapons deal damage that is strong against this armour.
- Light (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Anti-armour (role): Anti-armour fire can destroy it, throwing everyone inside out hurt.
- Splash (weapon trait): Splash and burst damage can wreck it and then catch the hurt players it throws out.
- Stealth (sensor): Stealthy enemies are hard to pick out, so they can close in without being tagged.
- Fast or more (speed): A fast enemy gets into cover before the team can focus the tag.
- Lay smoke (ability): Smoke cuts the sight a tag needs and hides the target from the team's guns.

#### Strengths

- 1 or more (passenger seats): Changes role mid-match depending on who climbs in. Paid for by: 1 or more (passenger seats).
- Mark a target (ability): Tagging one enemy makes every teammate's hits on it count for more. Paid for by: Mark a target (ability).
- Area denial (role): Denies ground: enemies must leave the zone, go round it or pay to cross. Paid for by: Leave a hazard zone (ability).
- Damage over time (weapon trait): Hit once and duck away while the hurt keeps working. Paid for by: Damage over time (weapon trait).

#### Weaknesses

- 1 or more (passenger seats): Much of its worth depends on who climbs in, and losing it leaves everyone inside hurt and on foot.
- Mark a target (ability): The tag does little harm by itself and is wasted if nobody shoots the marked enemy.
- Leave a hazard zone (ability): The zone is fixed to the ground and shows its edge, so alert enemies simply walk round it; its value depends on placement.
- Damage over time (weapon trait): Full harm takes a while, so they can still shoot back.

#### Balance hints

Cost Very high, power 8 of 10, complexity 8 of 10, 4 keys. Without its parts: cost Very high, power 7.

#### Counterplay

- Watch who climbs in: the riders set what it can do, so fight it with what they lack.
- Destroy it: everyone inside is thrown out hurt and on foot, so keep anti-infantry fire ready for the follow-up.
- Break away and get into cover until the tag is gone, before the whole team can focus you.
- Step out or go round: the zone is fixed to the ground and shows its edge, so leaving it ends the harm.

#### Inspiration

- Patterns: `passenger-sets-weapon`, `mark-target`, `leave-hazard-zone`
- Source units: `generals.gla.battle-bus`, `ra3.allied.multigunner-ifv`, `supcom.uef.stinger`

### Wisteria Mist

An Empire gun truck that holds ground with an autocannon, a repair arm and a rocket rack. The repair arm keeps the group standing while Heron Mask (Q) gives it a reason to stay together.

*A medium Empire vehicle: On Q, send a copy of yourself running to a spot you choose.*

Tank / ground vehicle · T1 · Empire · role: Area denial, Raider / flanker (also) · spice 2 · seed `empire-t1-6~1`

#### Body

- Moves: Wheels (Steer), Very fast speed
- Body: Open mount, Medium; Crewed machine; Open
- Armour: Light (Evasive)
- Sensors: Medium sight; Detector
- Crew: Driver + gunner; alone: Auto-gunner
- On death: Bail out

#### Weapons

- Main: Autocannon, Armour-piercing damage, Projectile, Medium range, Free aim mount; hits Infantry, Ground vehicles, Low air, High air, Structures; fired from the Driver / pilot seat
- Second: Repair tool, Repair damage, Beam, Short range, Free aim mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Homing; fired from the Gunner seat

#### Parts

- Main gun: **Marks what it hits**. Whatever you hit glows for your team for three seconds. In a fight: it does a little less damage by itself.
- Roof: **Shell catcher**. A small launcher shoots the first rocket or missile out of the air. In a fight: two shots, then it reloads for a long time. Costs: +15% price, 5% slower.
- Front: **Foam bar**. Lays a strip of foam that puts out fires and hides tracks. In a fight: holds enough for ten seconds, refilled at base. Costs: +5% price.
- Sides: **Blast bricks**. Bricks blow outwards when a shell hits them. The shell fizzles, and anyone beside you is thrown back. In a fight: your own infantry should not walk next to you. Costs: +10% price, 5% slower.
- Rear: **Rocket rack** (fires by itself). Throws a volley over your roof at every target you hit three times in a row. In a fight: nothing happens until you land the third hit. Costs: +15% price, 5% slower.
- Running gear: **Sideways steering**. All wheels turn: you can slide sideways out of a shot. In a fight: sideways you go half as fast. Costs: +10% price.
- All parts together: +55% price, 15% slower.

#### How the parts work together

- The repair arm keeps the group standing while Heron Mask (Q) gives it a reason to stay together.
- The autocannon finds them first, and the rocket rack reaches them behind a wall.
- The blast bricks make the fight longer, and the shell catcher gets better the longer it lasts.
- With the repair arm your friends stay near, and the autocannon pays them back.

#### One fight

1. Let the sideways steering carry you in before they can set up.
2. Open up with the autocannon and keep it on them.
3. Then use Heron Mask (Q) at the moment they all shoot back.
4. Leave behind Heron Mask (Q).

#### At the first rank, choose one

- Roof: **Drone pad**. A small drone circles you and points at the nearest hidden enemy. In a fight: one stray shot takes it down for twenty seconds. Costs: +10% price.
- Front: **Dozer blade**. Drive into wrecks, crates and small units and they slide ahead of you as moving cover. In a fight: you can't shoot low over the blade while it is down. Costs: +10% price, 10% slower.

#### Abilities

- **Heron Mask** (signature): Active, Short cooldown, key Q. On Q, send a copy of yourself running to a spot you choose. It waits there until it is broken or fades.
- **Launch drones**: Passive. It buys one drone that follows it until shot down. The drone can be a gun, scout or repair drone, is bought again when lost, and falls when its owner dies.

#### Team play

Bait and trap: Act as if the fakes were real and fight around them, so that the enemy cannot tell which is which.

#### How it plays

- As the player: Make a fake when you need the enemy's eyes off you, and use that moment to flank or get away. There is no key: you buy one drone of a type at a depot or on the spawn screen, it follows you until it is shot down, and you buy it again.
- Facing it: Fire a few shots from cover before you commit, then move: a fake soaks them up and does not fight back like the real thing.
- For teammates: Watch where a fake gets shot from and call out the shooter.
- What others see: Your own side sees a fake with a faint outline and a decoy icon; the enemy sees none of this.
- Controls: Driver / pilot: LMB Autocannon, Q Heron Mask · Gunner: LMB Repair tool

#### Strong against

- Marksman / overwatch (role): A careful shot spent on a fake is one that misses the real target.
- Artillery / siege (role): Long guns pick targets far off, where a fake is hardest to tell from the real thing.
- Structures (target): Its drones or minions help it against buildings and fixed defences, so it need not face them alone.
- Deploy a turret (ability): Its drones or minions can make a turret waste its fire on them.
- Medium (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Detector (sensor): A detector tells its fakes from real units, so they draw no fire.
- Reveal an area (ability): A scan over the area shows which units are real.
- Splash (weapon trait): Area damage clears fakes and real units alike, with no need to tell them apart.
- Anti-air (role): Anti-air guns and flak can shoot down whatever it sends into the air.
- EMP (weapon): EMP can destroy its drones or minions, and hacking can shut them off for a moment.

#### Strengths

- Spawn a decoy (ability): Its fakes draw fire and attention, so the enemy cannot be sure what is real. Paid for by: Spawn a decoy (ability).
- Launch drones (ability): Its drones or minions can work round corners and soak a few shots, so one player can press two places at once. Paid for by: Launch drones (ability).
- Driver + gunner (crew): Two players can split steering and shooting, and cover more at once. Paid for by: Driver + gunner (crew).
- Repair tool (weapon): Teammates who would have limped home stay in the fight. Paid for by: Repair tool (weapon).

#### Weaknesses

- Spawn a decoy (ability): The fakes do little or no harm and break easily, so an enemy who checks them loses little.
- Launch drones (ability): Its drones or minions can be shot down, usually fall if their owner dies, and take time or money to replace.
- Driver + gunner (crew): Alone at the controls, you miss what a partner would catch.
- Repair tool (weapon): It cannot hurt anyone, however badly you want it to.

#### Balance hints

Cost Medium, power 5 of 10, complexity 6 of 10, 2 keys. Without its parts: cost Very low, power 4.

#### Counterplay

- Test it with a few shots from far off, then move: a fake is frail and never answers like the real thing.
- Before you answer a suspicious push, sweep it with a scan or a detector to see what is real.
- Shoot its drones or minions: each has its own health, so steady fire brings it down.

#### Inspiration

- Patterns: `spawn-decoy`, `launch-drones`
- Source units: `sc2.protoss.sentry`

### Koi Grace

A small Empire powered suit that hunts armour with a cannon and side plasma guns. The anchor cable keeps them from backing away while Bamboo Veil gets close.

*A small Empire walker: A field hides it and nearby allies from the enemy and keeps renewing itself.*

Walker / mech · T2 · Empire · role: Anti-armour · spice 3 · seed `empire-t2-35~1`

#### Body

- Moves: Two legs (Pivot (tank controls)), Fast speed
- Body: Power suit, Small; Crewed machine; Open
- Armour: Light (Single health bar)
- Sensors: Medium sight; Detector
- Crew: Solo
- On death: Pilot eject

#### Weapons

- Main: Cannon, Armour-piercing damage, Projectile, Medium range, Slow turret mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Overheat; fired from the Driver / pilot seat

#### Parts

- Main gun: **Twin barrels**. Two barrels fire in turn. Hold the trigger for a second and both go at once. In a fight: after both at once, both are empty.
- Head: **Drone pad**. A small drone circles you and points at the nearest hidden enemy. In a fight: one stray shot takes it down for twenty seconds. Costs: +10% price.
- Chest: **Folding gun shield**. Stand still for a second and two plates fold out in front of you. In a fight: your back stays bare, and the plates fold in when you move. Costs: +5% price, 5% slower.
- Shoulders: **Side plasma guns** (fires by itself). One on each flank. They shoot whatever comes close on their own side. In a fight: short reach, and they never look ahead. Costs: +15% price, 5% slower.
- Back: **Anchor cable**. Fires a hook into the nearest wall by itself when you fall or get pushed. In a fight: someone can cut the cable. Costs: +5% price.
- Legs and feet: **Stomping soles**. Every heavy step makes small units stumble. In a fight: everyone can feel you coming. Costs: +5% price, 5% slower.
- All parts together: +40% price, 15% slower.

#### How the parts work together

- The anchor cable keeps them from backing away while Bamboo Veil gets close.
- The drone pad shows you where they are, and the cannon only needs a clear line.
- The folding gun shield takes the hits on the way in, so Bamboo Veil gets there.
- The stomping soles slow them down just enough for the cannon to hit.

#### One fight

1. Let the anchor cable carry you in before they can set up.
2. Hold on until both barrels of the cannon are ready.
3. Leave behind Bamboo Veil.

#### At the first rank, choose one

- Inside: **Hidden hatch**. When the hull dies you get out on the far side, unseen. In a fight: you are on foot with a pistol. Costs: +5% price.
- Back: **Cable drum**. Unrolls a tripwire between you and the last corner. Wheels and legs get tangled in it. In a fight: one cable at a time. Costs: +5% price.

#### Abilities

- **Bamboo Veil** (signature): Passive. A field hides it and nearby allies from the enemy and keeps renewing itself. Scans and spotting passes show what is inside for only a moment.
- **Drain health**: Active, Medium cooldown, key R. The link takes firepower instead of health: the longer it holds, the softer the enemy hits and the harder you do, and you keep the gain for a while. Your team sees who is on the link.
- **Snare an area**: Active, Short cooldown, key Shift. On Shift, a spat burst splashes an area: everyone it touches is slowed to a crawl for a few seconds, cannot use escape moves and can still shoot.

#### Team play

Bait and trap: Protect it, and move while it keeps the enemy guessing.

#### How it plays

- As the player: Park beside a flank, an objective or a revive to hide what is there; the field is always on, with no key to press. Press R with an enemy in reach: what they lose comes to you. Press Shift to snare a spot where enemies are bunched or about to run; what counts is how many you catch and whether your team shoots them while they cannot leave.
- Facing it: Lost sight is itself a warning: where your view or map suddenly tells you nothing, something is being hidden.
- For teammates: Use their doubt: what they can't see may be your full squad or nothing at all, so they must send someone to check.
- What others see: What it hides is not drawn on the enemy's screen or minimap.
- Controls: LMB Cannon, R Drain health, Shift Snare an area

#### Strong against

- Scout / recon (role): It robs enemy scouts of what they would have reported.
- Artillery / siege (role): Long-range guns that rely on spotters lose track of their targets.
- Long (sight): Seeing far is little help against it.
- Frontline assault (role): An enemy who counts on firepower loses the most when it is taken away.
- Slow or less (speed): A slow enemy can't get out of its reach, so the link takes from them for its full time.

#### Countered by

- Reveal an area (ability): A scan shows what is there again, at least for a moment.
- Raider / flanker (role): Fast flankers get close, see what is there for themselves and hunt it down.
- Splash (weapon trait): Area fire can hit hidden targets without needing to see them.
- Long or more (range): Long-range attackers hurt it from beyond its reach, so it has nobody to feed on.
- Fast or more (speed): Fast enemies can be out of its reach before the drain has paid off.

#### Strengths

- Shroud an area (ability): Hides teammates from enemies watching from outside, so the enemy cannot read a push until it arrives. Paid for by: Shroud an area (ability).
- Drain health (ability): It grows stronger while the enemy on its link grows weaker, which turns an even duel. Paid for by: Drain health (ability).
- Snare an area (ability): It slows or holds a whole group at once and shuts off their escapes, so the team can finish them. Paid for by: Snare an area (ability).
- Detector (sensor): Hidden and disguised enemies near you are exposed to your whole team. Paid for by: Detector (sensor).

#### Weaknesses

- Shroud an area (ability): A moving dark patch tells the enemy that something is coming, and anyone who walks in sees what is there.
- Drain health (ability): The link needs time: broken early, it has stolen next to nothing.
- Snare an area (ability): It stops feet and not guns, and a missed throw leaves nothing while it recharges.
- Detector (sensor): To reveal anyone you must get close to where they wait.

#### Balance hints

Cost Medium, power 6 of 10, complexity 4 of 10, 2 keys. Without its parts: cost Low, power 5.

#### Counterplay

- Send a scout, or any unit, to look in person: it sees everything within its own sight.
- Find and kill the unit behind it, and its team loses this advantage.
- Keep your distance or put cover between you: its drain reaches only so far.
- Spread out, so that one throw catches one of you and not the whole group.

#### Inspiration

- Patterns: `shroud-area`, `drain-health`, `snare-in-area`
- Source units: `ra1.allied.mobile-gap-generator`

### Pine Mist

A small Empire scouting robot with a set of blades and side lasers. Gale Leap (Space) gets you there before they turn around, and up close the blades win.

*A small Empire drone: The charge smashes through light cover and props, leaving gaps the team can use, knocks enemies aside and slows those near where it stops*

Drone / support · T3 · Empire · role: Scout / recon · spice 3 · seed `empire-t3-26~2`

#### Body

- Moves: Tracks (Pivot (tank controls)), Medium speed; Boost
- Body: Micro-bot, Small; Uncrewed machine; Open
- Armour: Medium (Evasive, Directional armour)
- Sensors: Short sight; Detector
- Crew: Solo
- On death: Respawn, Death blast

#### Weapons

- Main: Melee weapon, Energy damage, Attach, Melee range, Free aim mount; hits Infantry, Ground vehicles, Structures; fired from the Driver / pilot seat
- Second: Melee weapon, Melee damage, Melee, Melee range, Free aim mount; hits Infantry, Ground vehicles, Structures; traits: Magazine; fired from the Driver / pilot seat

#### Parts

- Main gun: **One, two, three**. Two quick cuts, and the third one goes through any armour. In a fight: stop after two and you start over.
- Top: **Blinker lamp**. Flickers so fast that homing shots lose you. In a fight: hurts the eyes of teammates who stand too close. Costs: +5% price.
- Rim: **Side lasers** (fires by itself). Fire outwards while you circle a target. In a fight: nothing happens when you hang still. Costs: +10% price, 5% slower.
- Rear: **Cable drum**. Unrolls a tripwire between you and the last corner. Wheels and legs get tangled in it. In a fight: one cable at a time. Costs: +5% price.
- Motors: **Magnet feet**. Stick to walls and hulls, also to the enemy's. In a fight: they can brush you off against a wall. Costs: +5% price, 5% slower.
- Core: **Crumple frame**. The hit that should break you leaves you with a sliver of health, once. In a fight: afterwards you fly crooked. Costs: +5% price.
- All parts together: +30% price, 10% slower.

#### How the parts work together

- Gale Leap (Space) gets you there before they turn around, and up close the blades win.
- The blinker lamp hides the last stretch, so Gale Leap (Space) starts at arm's length.
- The crumple frame takes the hits on the way in, so the side lasers get there.
- The cable drum keeps them from backing away while the blades get close.

#### One fight

1. Get close behind the blinker lamp before anyone looks your way.
2. Go through them with the blades, not up to them.
3. Then use Gale Leap (Space) to be somewhere else at once.
4. Leave behind the magnet feet.

#### At the first rank, choose one

- Motors: **Electric motor**. No engine noise at all below half speed. In a fight: you charge it by driving fast, and then you are loud. Costs: +10% price, 5% slower.
- Front: **Folding gun shield**. Stand still for a second and two plates fold out in front of you. In a fight: your back stays bare, and the plates fold in when you move. Costs: +5% price, 5% slower.

#### What it cannot do

- Its reach is short. Stay two houses away.
- It can't touch anything that flies.
- It sees no more than you do: come from the side.

#### Abilities

- **Gale Leap** (signature): Active, Long cooldown, key Space. The charge smashes through light cover and props, leaving gaps the team can use, knocks enemies aside and slows those near where it stops; it can be shot the whole way, and knockback doesn't stop it, but a stun does.
- **Shrug off control**: Passive. No key: the unit cannot be taken over, so takeovers fail on it, while slows and stuns still work.
- **Lay smoke**: Active, Short cooldown, key R. The smoke follows you as you move for its duration, a moving cover for you and those beside you.

#### Team play

Setup and finisher: A dasher opens fights by reaching the back line first, and teammates follow up while the enemy turns to face it.

#### How it plays

- As the player: Press Space to surge ahead far faster than your normal pace. Once it is spent you are back at that pace until the dash returns, so pick the moment. No key: whatever you shrug off fails on you or bites far less, so do not let those effects hold you back, but watch your health, as ordinary damage still gets through. Use your smoke to shut out enemy guns while your team moves up, or to break off a losing fight.
- Facing it: A dash has a short tell (an engine rev, a crouch, a flare), so you can get out of its path or put something in the way. Something is clinging to you: hold F to throw it off.
- For teammates: It can bait: it dashes in to draw fire, then falls back and leads the enemy into your guns.
- What others see: A clear tell at the start (engine rev, dust kick, exhaust flare) and a streak or after-image along the path, readable from above.
- Controls: LMB Melee weapon, RMB Melee weapon, Space Gale Leap, R Lay smoke

#### Strong against

- Lobbed (delivery): Shells that take a while to land on a point miss a unit that bursts out of the impact area.
- Take control (ability): A unit that relies on seizing its enemies gets nothing from it.
- Marksman / overwatch (role): A marksman needs a clear line of sight to a target, which the cloud takes away.
- Medium (armour): Its weapons deal damage that is strong against this armour.
- Heavy (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Root / pin (weapon trait): A root can stop a dash or a charge where it stands and keeps the unit from bursting away.
- Slow (weapon trait): A slow can cut its bursts of speed short.
- Set up the big hit (ability): A hard freeze stops it like anything else.
- Long or more (range): Long-range fire never needs to take control of it.
- Splash (weapon trait): Area fire lands in the cloud without needing to see.

#### Strengths

- Dash (ability): Its charge breaks through light cover and opens new routes for the whole team. Paid for by: Dash (ability).
- Shrug off control (ability): Nobody can take control of it and turn it against its own side. Paid for by: Shrug off control (ability).
- Lay smoke (ability): The cloud moves with you, so it covers a whole advance or retreat instead of one spot. Paid for by: Lay smoke (ability).
- Detector (sensor): Hidden and disguised enemies near you are exposed to your whole team. Paid for by: Detector (sensor).

#### Weaknesses

- Dash (ability): It can be shot all along its charge, and a stun stops it halfway.
- Shrug off control (ability): Only takeovers are blocked; it can still be slowed, stunned and destroyed.
- Lay smoke (ability): The cloud is no shield: fire aimed at the ground still lands, and enemies who walk in see what is right beside them.
- Detector (sensor): To reveal anyone you must get close to where they wait.

#### Balance hints

Cost Medium, power 3 of 10, complexity 5 of 10, 3 keys. Without its parts: cost Medium, power 2.

#### Counterplay

- Read the tell and get out of its path, or put a wall, a barrier or a heavy teammate in the way.
- Slow, root or stun it: a slow shortens the burst, and a root or stun stops a charge where it stands.
- Read its mark before you spend an ability on it: whatever it shrugs off is wasted or weakened there, so keep that for its friends and use what still works.
- If someone hides in the cloud, fire blind into it with grenades, mortars or other area weapons; they need no line of sight.

#### Inspiration

- Patterns: `dash`, `shrug-off-control`, `lay-smoke`
- Source units: `dow1.orks.squiggoth`, `sc2.terran.medivac`, `tempest-rising.dynasty.tempest-sphere`

## One wild card per flavour

Spice 5. The flavour was chosen, and something in the workshop: the first has eight parts, the second three extra guns
of which you fire two yourself, and the third seven parts that match as well as they can.

### Hail-3

A small Soviet spider drone that clears out soldiers with a machine gun, a paired plasma gun, side tesla coils and a sting. You can never take more than one hit. Each kill gives you one more.

*A small Soviet drone: While its weapon is tied to an enemy, the link also draws the two of them together, so running away takes real speed or a jump.*

Drone / support · T3 · Soviets · role: Anti-infantry, Engineer / builder (also), Area denial (also) · spice 5 · seed `soviet-wild-7~2`

#### Body

- Moves: Many legs (Pivot (tank controls)), Medium speed; Climb, Amphibious
- Body: Spider frame, Small, 5 bodies; Uncrewed machine; Limited
- Armour: Medium (Self-repair)
- Sensors: Long sight
- Crew: Squad
- On death: Respawn

#### Weapons

- Main: Machine gun, Fire damage, Projectile, Medium range, Free aim mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Mark, Root / pin; fired from the Driver / pilot seat

#### Parts

- Main gun: **Marks what it hits**. Whatever you hit glows for your team for three seconds. In a fight: it does a little less damage by itself.
- Beside the gun: **Paired plasma gun** (fires by itself). A second gun that repeats your last shot half a second later. In a fight: it repeats your misses too. Costs: +10% price, 5% slower.
- Top: **Blinker lamp**. Flickers so fast that homing shots lose you. In a fight: hurts the eyes of teammates who stand too close. Costs: +5% price.
- Front: **Search eye**. One bright eye: what it looks at for a second stays marked. In a fight: the eye is a weak spot. Costs: +5% price.
- Rim: **Side tesla coils** (fires by itself). Fire outwards while you circle a target. In a fight: nothing happens when you hang still. Costs: +10% price, 5% slower.
- Rear: **Sting** (fires by itself). Pokes the first enemy that touches you. In a fight: one poke every eight seconds. Costs: +5% price.
- Motors: **Magnet feet**. Stick to walls and hulls, also to the enemy's. In a fight: they can brush you off against a wall. Costs: +5% price, 5% slower.
- Core: **Step memory**. Along a path you walked before you go a third faster. In a fight: predictable: they can put a mine on it. Costs: +5% price.
- Core: **Overflow valve**. Take three hits in two seconds and steam blasts everyone away from you. In a fight: then it needs half a minute. Costs: +5% price.
- Breaks a rule: **Always one hit from death**. You can never take more than one hit. Each kill gives you one more. In a fight: there is no second chance. Costs: free.
- All parts together: +50% price, 15% slower.

#### How the parts work together

- Rivet Strike (Q) finishes them off, and the last hit turns each kill into something.
- The sting slows them down just enough for the machine gun to hit.
- The search eye shows you where they are, and the paired plasma gun only needs a clear line.
- The side tesla coils need you close, and the step memory closes the gap.

#### One fight

1. Get close behind the magnet feet before anyone looks your way.
2. Open up with the machine gun and keep it on them.
3. Then use Rivet Strike (Q) and do not let go.
4. Leave behind the blinker lamp.

#### At the first rank, choose one

- Rear: **Cable drum**. Unrolls a tripwire between you and the last corner. Wheels and legs get tangled in it. In a fight: one cable at a time. Costs: +5% price.
- Rim: **Bumper ring**. You bounce off walls and people without taking harm. In a fight: you also bounce where you don't want to go. Costs: +5% price.

#### What it cannot do

- It does nothing for its team, so catch it when the team is far away.

#### Abilities

- **Rivet Strike** (signature): Active, Medium cooldown, key Q. While its weapon is tied to an enemy, the link also draws the two of them together, so running away takes real speed or a jump.
- **Capture or sabotage a structure**: Channel, Medium cooldown, key R. Hold in contact to turn an enemy turret, device or building to your team; it keeps its health and works for you until it is retaken.
- **Leave a hazard zone**: Active, Short cooldown, key Shift. Throw or fire a canister at a spot within reach; it bursts into a burning or toxic pool that lasts a few seconds.
- **Disable a machine**: Passive. Its hits heat an enemy vehicle to just below its limit, so the vehicle shuts down only if its own firing adds the rest. One that stops shooting in time stays safe.

#### Team play

Setup and finisher: Slow or pin whoever its automatic fire has picked, so that they can't get away, and finish them while they try.

#### How it plays

- As the player: Press Q for fire that aims itself once it has an enemy: give your attention to where you stand and what is coming. Pick a target: a turret or device an enemy player placed, a deployed spawn beacon, or one of the team structures the map provides (a generator, a supply depot, a terminal). Read where the enemy has to walk (a choke, a capture point, the lane behind a retreating tank) and cover it with your zone. Be in place with your team for the moment the enemy machine stops: that is when you can catch it or kill it.
- Facing it: A bright line shows that fire which aims itself has picked you: move away from it at once, because standing still only feeds it.
- For teammates: Stay close and guard it, because fire that aims itself can't deal with everybody at once.
- What others see: A bright line runs from the gun that aims itself to the enemy it has picked, seen by both teams; it thins and flickers as that enemy nears the edge of its reach.
- Controls: LMB Machine gun, Q Rivet Strike, R Capture or sabotage a structure, Shift Leave a hazard zone

#### Strong against

- Long or more (range): Long-range shooters lose the distance they live on.
- Slow or less (speed): A slow enemy can't pull free, so the tether runs for its full time.
- Deploy a turret (ability): Enemy turrets and devices are its targets: it can get at them up close without having to shoot them down.
- Host a spawn point (ability): A deployed spawn point is a prize for it: getting at one can spoil the enemy's way back to the front.
- Crewed machine (nature): Tanks, walkers and other crewed machines are crippled while the effect lasts.

#### Countered by

- Frontline assault (role): It draws a brawler right to where a brawler wants to be.
- Teleport (movement trait): One jump past the end of the leash breaks the link and wins the distance back.
- Infantry (class): Several soldiers at once: it is dragged into the group while its weapon is on one of them.
- Machine gun (weapon): Sustained fire around the structure can kill the capturer while it works.
- Lay mines (ability): Mines around key structures catch capturers on the way in.

#### Strengths

- Tether your guns to a target (ability): Its victim cannot simply run: the link reels them in while the weapon keeps firing. Paid for by: Tether your guns to a target (ability).
- Engineer / builder (role): Takes enemy turrets and structures over and keeps them working for its own team until they are retaken. Paid for by: Capture or sabotage a structure (ability).
- Area denial (role): Denies ground: enemies must leave the zone, go round it or pay to cross. Paid for by: Leave a hazard zone (ability).
- Disable a machine (ability): Heats enemy machines to the brink, so one that keeps on firing shuts itself down. Paid for by: Disable a machine (ability).

#### Weaknesses

- Tether your guns to a target (ability): The link pulls it toward its victim as well, and so toward the friends of its victim.
- Capture or sabotage a structure (ability): It has to reach the structure and stay next to it while the work runs, exposed and unable to shoot.
- Leave a hazard zone (ability): The zone is fixed to the ground and shows its edge, so alert enemies simply walk round it; its value depends on placement.
- Disable a machine (ability): A machine that holds its fire for a moment never shuts down, and the heat does nothing to soldiers.

#### Balance hints

Cost Very high, power 7 of 10, complexity 6 of 10, 3 keys. Without its parts: cost High, power 3.

#### Counterplay

- Open the distance: out of its reach, fire that aims itself can't touch you.
- Go for its user: the fire takes only a few of you at a time, so the others are free to close in.
- Guard the structures that matter: cover the way in with fire, mines or a turret, since it has to get close to work.
- Step out or go round: the zone is fixed to the ground and shows its edge, so leaving it ends the harm.
- Kill or drive off the disabler: it has to come within range of your machines to cripple them.

#### Inspiration

- Patterns: `tether-to-target`, `capture-structure`, `leave-hazard-zone`, `disable-machine`
- Source units: `sc2.terran.cyclone`

### Icefall E7

A small Allied soldier that clears out soldiers with an autocannon, an under-barrel freeze ray, a helmet sound cannon and a backpack laser. You pull yourself along with a harpoon: slow to start, very fast in a straight line.

*A small Allied soldier: On Q, plant a small node.*

Infantry · T1 · Allies · role: Anti-infantry, Anti-air (also), Scout / recon (also) · spice 5 · seed `allied-wild-38~1`

#### Body

- Moves: Jetpack / wings (Strafe), Fast speed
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

- The harpoon holds a target still, so the autocannon can't miss.
- The rolled blanket keeps the group standing while Aster Aid (Q) gives it a reason to stay together.
- The under-barrel freeze ray slows them down just enough for the helmet sound cannon to hit.
- Aster Aid (Q) covers the ground around you while the backpack laser needs your attention.

#### One fight

1. Get close behind the slide pads before anyone looks your way.
2. Hold on until both barrels of the autocannon are ready.
3. Then use Aster Aid (Q) to make that ground yours.
4. Leave on the harpoon, before they reload.

#### At the first rank, choose one

- Belt: **Shell mixer**. Every fourth shot is a sharp one that weakens the armour it hits. In a fight: you have to count. Costs: +5% price.
- Helmet: **Tall crest**. Teammates who can see your crest hold their aim under fire. In a fight: so do enemies, on you. Costs: +5% price.

#### Abilities

- **Aster Aid** (signature): Active, Medium cooldown, key Q. On Q, plant a small node. The ground around it slowly turns into your team's ground, where teammates move faster and enemies who cross it are seen. Break the node and the patch shrinks away.

#### Team play

Spotter: Pick your fights near the ground it has spread: there it has the edge and the enemy does not.

#### How it plays

- As the player: Lay your ground before the fight and where the fight will be: a lane to the objective, a flank route, the spot your side falls back to.
- Facing it: Ground in the enemy team's colour means they have the edge there: step off it, draw them away, or clear it before you fight.
- For teammates: Say early which route or spot the team will use next, so it can have its ground ready there.
- What others see: The patch spreads in its team's colour with a clear rim, so both sides can read where it ends and which way it grows.
- Controls: LMB Autocannon, Q Aster Aid

#### Strong against

- Unarmoured (armour): Its weapons deal damage that is strong against this armour.
- Light (armour): Its weapons deal damage that is strong against this armour.
- Structures (target): Its weapons deal damage that is strong against this kind of target.

#### Countered by

- Raider / flanker (role): Quick raiders clear the patches that nobody is watching.
- Artillery / siege (role): Long-range fire wins the fight from outside the patch, so nobody has to step onto it.
- Kinetic (damage): This kind of damage works well against this unit's armour, shields or body.
- Explosive (damage): This kind of damage works well against this unit's armour, shields or body.
- Fire (damage): This kind of damage works well against this unit's armour, shields or body.

#### Strengths

- Spread favoured ground (ability): Gives its side ground to fight on where it has the edge and the enemy gains nothing. Paid for by: Spread favoured ground (ability).
- Lingering sight (sensor): Anyone you glimpse stays marked, so your team can hunt them down. Paid for by: Lingering sight (sensor).
- Fast (speed): Fights that turn sour are easy to leave before they finish you. Paid for by: Fast (speed).
- Splash (weapon trait): Bunched enemies all pay for standing close to each other. Paid for by: Splash (weapon trait).

#### Weaknesses

- Spread favoured ground (ability): The edge stays on the ground it covers: lured elsewhere, or with the patch cleared, it counts for nothing.
- Lingering sight (sensor): Marks fade within moments, so slow teammates miss their chance.
- Fast (speed): Racing ahead of your team leaves you alone when trouble comes.
- Splash (weapon trait): Against a single target, the wide blast is mostly wasted.

#### Balance hints

Cost Medium, power 4 of 10, complexity 3 of 10, 1 key. Without its parts: cost Very low, power 1.

#### Counterplay

- Fight it elsewhere: the ground helps only the side that spread it, so draw the fight off the patch or wait until they leave it.
- Clear the ground before you push: once its hold on a spot is broken, the patch fades and so does the advantage.

#### Inspiration

- Patterns: `spread-favoured-ground`
- Source units: `sc2.zerg.queen`, `sc2.zerg.overlord`

### Maple Current

A small Empire breakthrough war beast with a shotgun, an autocannon and a chest sound cannon. You fold into a ball and roll over anything in the way.

*A small Empire soldier: It springs by itself from enemy to enemy, and every one it finishes off buys another spring, so a crowd of weak targets keeps it going.*

Infantry · T3 · Empire · role: Frontline assault, Anti-air (also), Scout / recon (also) · spice 5 · seed `empire-wild-23~5`

#### Body

- Moves: On foot (Strafe), Slow speed; Leap
- Body: Creature, Small; Organic; Unique
- Armour: Medium (Recharging shield, Evasive)
- Sensors: Short sight; Radar
- Crew: Solo
- On death: Respawn

#### Weapons

- Main: Shotgun, Kinetic damage, Hitscan, Short range, Free aim mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Friendly fire; fired from the Driver / pilot seat
- Second: Autocannon, Kinetic damage, Projectile, Medium range, Free aim mount; hits Infantry, Ground vehicles, Low air, High air, Structures; fired from the Driver / pilot seat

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

- Constancy Rush (Space) needs you close, and the roll closes the gap.
- The shotgun slows them down just enough for the autocannon to hit.
- The chest sound cannon shoves them together, right where Constancy Rush (Space) hurts most.
- The stomach makes the wrecks, and the spare-parts rack lives off them.

#### One fight

1. Get close behind the soft paws before anyone looks your way.
2. Put the shotgun where they are going, not where they are.
3. Then use Constancy Rush (Space) for the big hit.
4. Leave behind the head fan.

#### At the first rank, choose one

- Chest and head: **Steel horns**. Lower your head and run: whoever you hit flies aside. In a fight: you see only the ground while your head is down. Costs: +10% price.
- Crown: **Tall ears**. You hear engines and footsteps through walls, drawn as rings. In a fight: loud bangs leave you deaf for a while. Costs: +5% price.

#### What it cannot do

- It is slow. Make it come to you, then go around.
- It sees no more than you do: come from the side.

#### Abilities

- **Constancy Rush** (signature): Active, Medium cooldown, key Space. It springs by itself from enemy to enemy, and every one it finishes off buys another spring, so a crowd of weak targets keeps it going.
- **Merge two units into one**: Active, Long cooldown, key R. With a partner of the set kind beside you, both give yourselves up for one stronger unit with a new job. There is no way back.
- **Shoot down shots aimed at allies**: Passive. No key: a quick beam burns missiles and rockets out of the air around it, one after another. Shells and bullets go past it, and a big enough volley swamps it.

#### Team play

Setup and finisher: Follow the ride in: while it keeps a group busy, pick off the ones it has struck.

#### How it plays

- As the player: Press Space when several of them stand ahead of you: once the first spring goes, the unit carries you by itself, and you don't steer or shoot. Pick the moment: once you have changed you fight with a different job, so do it when your old job is done or going badly. Bring your cover between your team and the enemy's launchers: every shot it catches is a hit that a teammate doesn't take.
- Facing it: You see it springing between your friends with a streak behind it: move apart, so it has nowhere to go next.
- For teammates: Watch where it lands: it often ends among enemies and needs covering fire or a way home.
- What others see: A bright streak joins each spring to the last, with a sharp sound at every strike.
- Controls: LMB Shotgun, RMB Autocannon, Space Constancy Rush, R Merge two units into one

#### Strong against

- Infantry (class): It springs from soldier to soldier, so a tight squad hands it one strike after another.
- Artillery / siege (role): Once among long-range units it springs from one to the next, and they can't fight up close.
- Guided missiles (weapon): Picks missiles out of the air before they reach it or its teammates.
- Rockets (weapon): A lone rocket bursts in the air; only several at once get past the cover.
- Unarmoured (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Root / pin (weapon trait): A root holds it where it stands, and the chain breaks off.
- Heavy or more (armour): Heavy targets soak its strikes and are slow to fall, so the ride gains little against them.
- Become invulnerable (ability): A protected target takes nothing from its strikes, and the ride is wasted on it.
- Splash (weapon trait): Units that join gather in one spot, so a single blast catches them together.
- Long or more (range): Long guns reach it while the change holds it in place and it cannot shoot back.

#### Strengths

- Chain leap (ability): Carries itself through a group, striking one after another, and is hard to pin down on the way. Paid for by: Chain leap (ability).
- Merge two units into one (ability): With a partner it can turn into a stronger unit with a new job once its old one is done. Paid for by: Merge two units into one (ability).
- Shoot down shots aimed at allies (ability): Missiles and rockets burst in the air before they reach it or the teammates beside it. Paid for by: Shoot down shots aimed at allies (ability).

#### Weaknesses

- Chain leap (ability): Once started it gives up the steering and ends beside its last victim, often among enemies, with a long wait before the next.
- Merge two units into one (ability): It needs a partner and a few exposed seconds, and the new unit is one target where there were two.
- Shoot down shots aimed at allies (ability): It takes shots one after another, so a big enough volley swamps it, and bullets always get through.
- Short (range): Closing in to fire means longer guns get the first shots.

#### Balance hints

Cost Very high, power 7 of 10, complexity 6 of 10, 3 keys. Without its parts: cost High, power 5.

#### Counterplay

- Spread out: it goes on only while another enemy stands close enough, so distance ends it early.
- Wait where it stops: it ends up standing among you, with its ride spent and recharging.
- Strike during the change: for a few seconds the changing unit cannot fight back but can still be hurt, so pour fire on it before the new form is ready.
- Don't send your one big shot first: test the cover with a cheap one, and keep the big one for the moment the cover is down or busy.

#### Inspiration

- Patterns: `chain-leap`, `merge-into-unit`, `intercept-for-allies`
- Source units: `dow1.eldar.harlequin`
