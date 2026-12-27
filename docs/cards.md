# Sample cards

Twelve units, straight out of the card generator: nothing on them was put together by hand. Each one is what the
rules make of one seed: a card, with the parts of the [workshop](workshop-rules.md) on it. Read them to judge whether
the units feel right.

Every weight, count and point behind these cards is a starting value. They will change as the rules are tuned,
and so will the units.

Roll your own: `npm run roll -- --seed <any text>`. Add `--flavour soviet`, `--tier t2`, `--class walker`, `--role scout`, `--spice 4` or `--parts 8` to steer it,
and `--count 5` for five at once.

Rolled on data version `7e9013559fd18afe58d5e4b94abfed7b98bda432730ca6c3f8e693976378f346` with generator version 0.5.0.

Spice runs from 1 (grounded: common parts that fit the flavour) to 5 (wild: rare mixes).

## The three flavours at each tier

Spice 2 at tier 1 and spice 3 at tiers 2 and 3. The flavour and the tier were chosen; the dice chose the rest. Each unit
has five extra parts, as many as it gets when nobody chooses.

### Bellows-12

A small Soviet powered suit that hunts aircraft with a flamethrower, a rifle and a shoulder flak gun. The flamethrower shows you where they are, and Piston Breaker only needs a clear line.

*A small Soviet soldier: A gun of yours has two barrels that fire early and jam apart from each other, so one jam takes only half of its fire away.*

Infantry · T1 · Soviets · role: Anti-air, Anti-infantry (also) · spice 2 · seed `soviet-t1-6~1`

#### Body

- Moves: On foot (Strafe), Slow speed; Amphibious
- Body: Power suit, Small; Organic; Open
- Armour: Unarmoured (Evasive)
- Sensors: Medium sight
- Crew: Solo
- On death: Respawn

#### Weapons

- Main: Flamethrower, Fire damage, Projectile, Short range, Slow turret mount; hits Infantry, Ground vehicles, Structures; traits: Limited ammo, Splash, Homing; fired from the Driver / pilot seat
- Second: Small arms, Kinetic damage, Projectile, Medium range, Body aim mount; hits Infantry, Ground vehicles, Low air, High air, Structures; traits: Anti-air; fired from the Driver / pilot seat

#### Parts

- Main gun: **Clings to them**. It sticks to whoever it hits, and jumps over when they touch a friend. In a fight: it starts slowly.
- Helmet: **Loud radio**. What you look at while you kneel shows on the team's map. In a fight: enemies close by hear the radio. Costs: +5% price.
- Shoulders: **Shoulder flak gun** (fires by itself). Locks on to what you keep hitting and fires on the third hit. In a fight: you carry the weight on one side. Costs: +10% price, 5% slower.
- Backpack: **Cable pack**. Leaves a thin wire behind you that trips whoever runs after you. In a fight: teammates trip as well. Costs: +5% price.
- Belt: **Folding tripod**. Stand still for a second and the gun hits further and tighter. In a fight: you can only turn a quarter circle. Costs: +5% price, 5% slower.
- Belt: **Flare belt**. A flare drops where you were hit from and lights up the shooter. In a fight: it lights you up as well. Costs: +5% price.
- All parts together: +30% price, 10% slower.

#### How the parts work together

- The flamethrower shows you where they are, and Piston Breaker only needs a clear line.
- Wait until the cable pack has a grip on them. Then use Piston Breaker.
- The flamethrower wears them down while the rifle chips at the armour.
- The shoulder flak gun covers the ground around you while the folding tripod needs your attention.

#### One fight

1. Find them with the loud radio before they find you.
2. Sweep the flamethrower across the whole group.
3. Then use Piston Breaker for the big hit.
4. Leave the shoulder flak gun between you and them.

#### At the first rank, choose one

- Shoulders: **Rolled blanket**. Sit still in cover for five seconds and you mend a little. In a fight: you are fast asleep to anyone who sneaks up. Costs: +5% price.
- Boots: **Mud shoes**. You leave no tracks and sink less in mud, snow and sand. In a fight: a little slower on the road. Costs: +5% price, 5% slower.

#### What it cannot do

- It is slow. Make it come to you, then go around.
- Once it is in, it can't get out: cut it off.
- Nothing on it stops a hit. Whoever shoots first wins.

#### Abilities

- **Piston Breaker** (signature): Passive. A gun of yours has two barrels that fire early and jam apart from each other, so one jam takes only half of its fire away.

#### Team play

Setup and finisher: Hold or slow one enemy for it, and the double shot finishes them.

#### How it plays

- As the player: Fire, then press again before the gun is ready: the second shot comes at once, and each time you do this the gun may jam.
- Facing it: Two hits can come almost as one, so do not stand in the open against it when you are hurt.
- For teammates: Step in front when its gun jams, and cover it until the jam is cleared.
- What others see: A jam shows to everybody: smoke and sparks at the barrel, a loud clank, and then a dead click at every press.
- Controls: LMB Flamethrower, RMB Small arms

#### Strong against

- Light or less (armour): Two shots at once bring a lightly built enemy down before it can get away.
- Fast or more (speed): A quick enemy shows itself only for a moment, and two shots fit into that moment.
- Organic (nature): Its weapons deal damage that works well on this kind of unit.
- Unarmoured (armour): Its weapons deal damage that is strong against this armour.
- Light (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Heavy or more (armour): Thick armour outlasts the double shot, so the fight runs long and every further early shot can jam its gun.
- A shield that absorbs damage (ability): A raised shield takes both shots, and only the risk of the jam is left.
- Kinetic (damage): This kind of damage works well against this unit's armour, shields or body.
- Explosive (damage): This kind of damage works well against this unit's armour, shields or body.
- Fire (damage): This kind of damage works well against this unit's armour, shields or body.

#### Strengths

- Fire twice and risk a jam (ability): Gets two shots out almost at once, so it can end a duel before the answer comes. Paid for by: Fire twice and risk a jam (ability).
- Splash (weapon trait): Bunched enemies all pay for standing close to each other. Paid for by: Splash (weapon trait).

#### Weaknesses

- Fire twice and risk a jam (ability): An early shot can jam one barrel and take half of that gun's fire away in the middle of a fight.
- Unarmoured (armour): One mistake out in the open is often your last.
- Slow (speed): Anyone who turns to run will likely get away from you.
- Splash (weapon trait): Against a single target, the wide blast is mostly wasted.

#### Balance hints

Cost Very low, power 2 of 10, complexity 2 of 10, 1 key. Without its parts: cost Very low, power 1.

#### Counterplay

- Push the moment it jams: smoke at the barrel and a dead click tell you that it has less to shoot back with.
- Do not trade shots with it in the open, because two of its shots can land almost as one.

#### Inspiration

- Patterns: `double-tap-jam`
- Source units: `mechwarrior.clan.dire-wolf`

### Piston

A large Soviet breakthrough walking tank with a laser, a repair arm and a coaxial flamethrower. Everything near you gets heavy: people wade, shells drop short, fliers sink.

*A large Soviet walker: One purchase at a team building gives an upgrade to every unit of this type already in the field, as well as to those bought later.*

Walker / mech · T2 · Soviets · role: Frontline assault, Anti-armour (also) · spice 3 · seed `soviet-t2-26`

#### Body

- Moves: Many legs (Pivot (tank controls)), Fast speed; Amphibious, Crush
- Body: Hull with turret, Large; Crewed machine; Open
- Armour: Medium (Damage reduction)
- Sensors: Long sight
- Crew: Driver + gunner; alone: Full control
- On death: Bail out, Wreck

#### Weapons

- Main: Laser, Energy damage, Beam, Medium range, Free aim mount; hits Infantry, Ground vehicles, Low air, Structures; fired from the Driver / pilot seat
- Second: Repair tool, Repair damage, Beam, Short range, Free aim mount; hits Infantry, Ground vehicles, Low air, High air, Structures; traits: Friendly fire, Anti-air; fired from the Gunner seat

#### Parts

- Main gun: **Runs hot**. Glowing barrels do double damage. Glow too long and they lock up. In a fight: you play with the red zone.
- Beside the gun: **Coaxial flamethrower** (fires by itself). Sits next to the main gun and fires between its shots, at the same spot. In a fight: it eats from the same ammo. Costs: +10% price.
- Chest: **Magnet plate**. Shells aimed at teammates beside you bend towards your front plate. In a fight: you take hits that were not meant for you. Costs: +10% price, 5% slower.
- Shoulders: **Smoke tubes**. Fire a wall of smoke by themselves the moment something locks on to you. In a fight: one load. It takes half a minute to refill. Costs: +5% price.
- Back: **Cable drum**. Unrolls a tripwire between you and the last corner. Wheels and legs get tangled in it. In a fight: one cable at a time. Costs: +5% price.
- Inside: **Hidden hatch**. When the hull dies you get out on the far side, unseen. In a fight: you are on foot with a pistol. Costs: +5% price.
- Breaks a rule: **Heavy as a hill**. Everything near you gets heavy: people wade, shells drop short, fliers sink. In a fight: your friends too. Costs: +20% price, 10% slower.
- All parts together: +55% price, 15% slower.

#### How the parts work together

- Boar Grow takes the hits on the way in, so the weight gets there.
- The smoke tubes hide you for the seconds that the laser needs.
- The repair arm brings teammates close, and that is where the magnet plate works best.
- The coaxial flamethrower finishes them off, and Boar Grow turns each kill into something.

#### One fight

1. Get close behind the hidden hatch before anyone looks your way.
2. Open up with the laser and keep it on them.
3. Then use Boar Grow at the moment they all shoot back.
4. Leave behind the smoke tubes.

#### At the first rank, choose one

- Shoulders: **Mirror plates**. Beams that hit your sides bounce off at an angle. In a fight: shells crack the mirrors, and then they are gone. Costs: +10% price.
- Inside: **Trophy hooks**. Hang a piece of each kill on the hull. Every piece blocks one small hit. In a fight: you lose them all with the hull. Costs: +5% price.

#### Abilities

- **Boar Grow** (signature): Passive. One purchase at a team building gives an upgrade to every unit of this type already in the field, as well as to those bought later.
- **Disable a machine**: Active, Medium cooldown, key R. A device stuck onto a machine stops it until a short timer ends or the device is knocked off, then must recharge.
- **Strike back when hit**: Active, Medium cooldown, key Shift. On Shift, turns incoming attacks back for a moment. Shots fly back toward the attacker or where the unit aims, attackers can be stunned, and then it cools down.

#### Team play

Protector: Ping for what the team needs, and this unit's player can answer by buying it.

#### How it plays

- As the player: You earn money by fighting, and instead of saving it all for your next unit you can spend some on the one you are in. Be in place with your team for the moment the enemy machine stops: that is when you can catch it or kill it. Press Shift to turn incoming attacks back for a moment; after that it has to cool down.
- Facing it: You see the part on the model and its icon on the nameplate, so you always know what a unit has bought. A full shutdown stops you moving and firing. It is short, and you can bail out (hold X) and fight on foot. Hold your fire while it is turning attacks back on you, and hit it once that is over.
- For teammates: Cover it until it has its upgrade: before that it is only a stock unit.
- What others see: Each bought upgrade shows clearly on the model, readable from above, plus an icon on the nameplate.
- Controls: Driver / pilot: LMB Laser, R Disable a machine, Shift Strike back when hit · Gunner: LMB Repair tool

#### Strong against

- Crewed machine (nature): Tanks, walkers and other crewed machines are crippled while the effect lasts.
- Uncrewed machine (nature): Drones, robots and turrets are machines through and through, and it works on them just the same.
- Transform (movement trait): A transforming machine is crippled in whichever form it is caught in.
- Short or less (range): Melee and short-range attackers have to come close to it, where attacking it can backfire.
- Medium (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Infiltrator / saboteur (role): Saboteurs who shut down or take the building stop the research that every unit of the type is waiting for.
- Artillery / siege (role): Artillery levels the building that sells the research from beyond its defenders.
- Infantry (class): Soldiers are immune, so they can go straight for the disabler without fear of its effect.
- Aircraft (class): Aircraft that stay high are hard to affect and can attack the disabler freely.
- Long or more (range): Long-range attackers can wait at a distance and strike when it has no answer.

#### Strengths

- Upgrade in the field (ability): Re-arms or hardens itself mid-life to answer what the enemy fields, without buying a new unit. Paid for by: Upgrade in the field (ability).
- Disable a machine (ability): Cripples an enemy machine for a few seconds, so the team can catch it or kill it. Paid for by: Disable a machine (ability).
- Strike back when hit (ability): It can strike back at enemies who attack it up close, so brawlers and flankers take a real risk. Paid for by: Strike back when hit (ability).

#### Weaknesses

- Upgrade in the field (ability): Lacks the part until somebody on the team pays for the research, and loses the chance if the building that sells it is destroyed first.
- Disable a machine (ability): Does nothing to soldiers and little damage to anything, so it needs teammates to turn the window into a kill.
- Strike back when hit (ability): The reflection lasts only a moment and then waits out a cooldown, so attackers hold fire until it drops.
- Large (size): Stray shots that would miss a smaller body tend to find you.

#### Balance hints

Cost High, power 6 of 10, complexity 7 of 10, 3 keys. Without its parts: cost Low, power 4.

#### Counterplay

- Read the part: what the unit bought shows on the model, so fight it with what its choice left out.
- Hit it before its upgrade is finished: until then it is still a stock unit.
- Kill or drive off the disabler: it has to come within range of your machines to cripple them.
- Test it before you commit: see how it answers an attack, then strike from where or when it can't.

#### Inspiration

- Patterns: `upgrade-in-field`, `disable-machine`, `retaliate-on-hit`
- Source units: `hw1.cutter.elephant`, `hw1.prophet-of-regret.prophet-of-regret`, `sc2.zerg.corruptor`

### Girder

A huge Soviet walking fortress that hunts armour with a machine gun, a rocket rack and a rear autocannon. The second head shows you where they are, and Elk Breaker only needs a clear line.

*A huge Soviet walker: The kill depends on position: a strike to the target's back kills outright, one from the front is an ordinary hit.*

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
- Head: **Second head**. Looks the other way and shouts when it sees something. In a fight: shoot the head and you are dizzy. Costs: +5% price.
- Chest: **Probe arm**. Feels around corners: what stands behind the next wall shows as an outline. In a fight: reaches one wall deep and no further. Costs: +5% price.
- Back: **Rear autocannon** (fires by itself). A small turret that watches your back and shoots at chasers. In a fight: it only turns through the rear half. Costs: +10% price, 5% slower.
- Legs and feet: **Stilt legs**. You stand high enough to shoot over teammates, and they can shelter under you. In a fight: knock out a leg and you fall over. Costs: +5% price, 5% slower.
- Inside: **Shell press**. Presses a heavy shell from every wreck you drive over. In a fight: holds two. The third is wasted. Costs: +5% price.
- All parts together: +30% price, 10% slower.

#### How the parts work together

- The second head shows you where they are, and Elk Breaker only needs a clear line.
- The machine gun finishes them off, and the shell press turns each kill into something.
- The rear autocannon slows them down just enough for the rockets to hit.
- The stilt legs see further than you do, and the machine gun uses every metre of it.

#### One fight

1. Find them with the probe arm before they find you.
2. Pick the wall, not the enemy, and let the machine gun do the corner.
3. Then use Elk Breaker for the big hit.
4. Leave the rockets between you and them.

#### At the first rank, choose one

- Back: **Heat pack**. Stores the heat of your gun and lets it out in your next melee hit. In a fight: full packs burn you slowly. Costs: +5% price.
- Head: **Drone pad**. A small drone circles you and points at the nearest hidden enemy. In a fight: one stray shot takes it down for twenty seconds. Costs: +10% price.

#### What it cannot do

- Once it is in, it can't get out: cut it off.

#### Abilities

- **Elk Breaker** (signature): Triggered. The kill depends on position: a strike to the target's back kills outright, one from the front is an ordinary hit.
- **Overclock yourself**: Toggle / mode switch, Short cooldown, key R. Extra damage against one kind of target while the boost lasts, but the unit moves slower; it can end the boost early to get its speed back.
- **Produce a unit in the field**: Active, Short cooldown, key Shift. You can fight or build, not both: while a unit is being made your own main weapon stops, so you turn away from the enemy and let the new unit come out between you and the threat.
- **Steer a delayed blast**: Active, Long cooldown, key Q, Commander seat. Steers a charge that can be given a sudden spurt on its way: much harder to dodge, but its burst is then only half as strong.

#### Team play

Needs an escort: Set up the kill for it: pin, slow or scatter enemies so that a target is left on its own.

#### How it plays

- As the player: You pick prey, not fights: your strike kills outright only the right target at the right moment. You choose the moment: just before you commit to a fight, or to finish off a target before it gets away. You are a factory at heart: your value is the extra units you put on the field, so stay back, stay safe and spend your money on the team. Press Q to send out a charge that you steer by hand: put it where it will catch them instead of guessing with a throw.
- Facing it: If you are its prey, a distinct sound and a 'hunted' marker warn you once it commits to you, so turn, back into your teammates or shoot it.
- For teammates: Guard it as it lines up its strike and just after, when the victim's friends turn on it.
- What others see: Targets the strike would kill glow in the hunter's colour on the hunter's screen when they are within reach.
- Controls: Driver / pilot: LMB Machine gun, R Overclock yourself, Shift Produce a unit in the field · Gunner: LMB Rockets · Commander: Q Steer a delayed blast

#### Strong against

- Infantry (class): Can kill soldiers outright, so even the toughest infantry can fall to a single strike.
- Slow or less (speed): A slow enemy cannot get out of the circle in time, even with a warning.
- Build cover (ability): Cover does not help against a charge that is steered round it.
- Unarmoured (armour): Its weapons deal damage that is strong against this armour.
- Light (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Small arms (weapon): Fast-firing rifles in a group can shoot the hunter down before it reaches anyone.
- Tank / ground vehicle (class): Machines are not its prey, so they ignore the strike and can kill the hunter.
- Long or more (range): Long-range units back off and keep shooting until the boost is over.
- Splash (weapon trait): Area and burst damage can finish it off when it uses a boost to commit to a fight.
- Aircraft (class): Aircraft can reach the producer before its new units are there to protect it.

#### Strengths

- Infantry (can hit): Its strike can kill a soldier outright, whatever their health or armour. Paid for by: Execute one kind of target (ability).
- Overclock yourself (ability): Can spike its speed or firepower for a few seconds to win a fight or catch a target. Paid for by: Overclock yourself (ability).
- Produce a unit in the field (ability): Adds a full, lasting unit to its team at the front, away from any factory, which a teammate waiting to respawn can claim. Paid for by: Produce a unit in the field (ability).
- Steer a delayed blast (ability): Chooses on the way between a full burst that can be dodged and a weak one that hardly can. Paid for by: Steer a delayed blast (ability).

#### Weaknesses

- Execute one kind of target (ability): The strike kills only one kind of target, and only up close, so it is no help at range.
- Execute one kind of target (ability): From the front its strike is an ordinary hit, so it must get behind a target that isn't watching.
- Overclock yourself (ability): While boosted it moves slower, and the bonus helps only against one kind of target.
- Produce a unit in the field (ability): Its main weapon stops while it builds, so a well-timed attack catches it unable to answer.
- Steer a delayed blast (ability): While it steers it watches the charge and not itself, and after a miss it has to wait.

#### Balance hints

Cost Very high, power 9 of 10, complexity 8 of 10, 4 keys. Without its parts: cost Very high, power 8.

#### Counterplay

- Shoot it before it strikes: turn the whole group's fire on it the moment it shows itself, so it never gets its chance.
- Stay together: it takes one victim at a time, and the victim's friends can turn on it right after its strike.
- Back off and wait it out: once the boost is over, the unit loses its edge.
- Kill the producer: every unit it would have made later dies with it.
- Keep out of its circle, or well away from the charge itself: the circle shows how far the burst reaches, so be outside it before it goes off.

#### Inspiration

- Patterns: `execute-target`, `overclock-self`, `produce-unit-in-field`, `steer-delayed-blast`
- Source units: `hw1.brute-chieftain.brute-chieftain`, `mechwarrior.clan.elemental`, `tempest-rising.dynasty.voltaic-tank`

### Aster R6

An Allied tank that clears out soldiers with a machine gun, a rocket rack and a roof missile launcher. Glint Ground (Q) covers the ground around you while the machine gun needs your attention.

*A medium Allied vehicle: Plants mines that soldiers and small drones set off; each blast hurts every soldier near it but barely scratches vehicles*

Tank / ground vehicle · T1 · Allies · role: Anti-infantry, Area denial (also) · spice 2 · seed `allied-t1-7~2`

#### Body

- Moves: Tracks (Pivot (tank controls)), Medium speed; Amphibious
- Body: Hull with turret, Medium; Crewed machine; Limited
- Armour: Light (Recharging shield)
- Sensors: Medium sight
- Crew: Driver + gunner; alone: Full control
- On death: Bail out

#### Weapons

- Main: Machine gun, Kinetic damage, Hitscan, Medium range, Free aim mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Overheat, Pierce, Silence / disarm; fired from the Driver / pilot seat
- Second: Rockets, Explosive damage, Projectile, Medium range, Free aim mount; hits Infantry, Ground vehicles, Low air, Structures; fired from the Gunner seat

#### Parts

- Main gun: **Runs hot**. Glowing barrels do double damage. Glow too long and they lock up. In a fight: you play with the red zone.
- Roof: **Roof missile launcher** (fires by itself). Looks up: it shoots drones and aircraft for you. In a fight: it ignores everything on the ground. Costs: +10% price, 5% slower.
- Front: **Magnet plate**. Shells aimed at teammates beside you bend towards your front plate. In a fight: you take hits that were not meant for you. Costs: +10% price, 5% slower.
- Sides: **Mirror plates**. Beams that hit your sides bounce off at an angle. In a fight: shells crack the mirrors, and then they are gone. Costs: +10% price.
- Rear: **Burning exhaust**. A jet of fire comes out of the back whenever you pull away hard. In a fight: it lights you up at night. Costs: +5% price.
- Inside: **Shell press**. Presses a heavy shell from every wreck you drive over. In a fight: holds two. The third is wasted. Costs: +5% price.
- All parts together: +40% price, 10% slower.

#### How the parts work together

- Glint Ground (Q) covers the ground around you while the machine gun needs your attention.
- The rockets make the wrecks, and the shell press lives off them.
- The magnet plate keeps you alive while the machine gun keeps you busy.
- The roof missile launcher finishes them off, and the shell press turns each kill into something.

#### One fight

1. Stay back and start from as far as the roof missile launcher reaches.
2. Open up with the machine gun and keep it on them.
3. Then use Glint Ground (Q) to make that ground yours.
4. Leave the rockets between you and them.

#### At the first rank, choose one

- Front: **Folding gun shield**. Stand still for a second and two plates fold out in front of you. In a fight: your back stays bare, and the plates fold in when you move. Costs: +5% price, 5% slower.
- Sides: **Spare plates**. Bolt themselves over the last hole after five quiet seconds. In a fight: four plates for a whole life. Costs: +5% price, 5% slower.

#### What it cannot do

- Once it is in, it can't get out: cut it off.
- It sees no more than you do: come from the side.
- It does nothing for its team, so catch it when the team is far away.

#### Abilities

- **Glint Ground** (signature): Active, Long cooldown, key Q. Plants mines that soldiers and small drones set off; each blast hurts every soldier near it but barely scratches vehicles, which can roll straight over them.

#### Team play

Setup and finisher: The planter's team guards the minefield with guns, funnels enemies with cover or wire, and pings the routes the enemy uses.

#### How it plays

- As the player: The skill is reading the map: which roads, doors and side paths the enemy has to use. Pair mines with wire or walls that funnel enemies into them, and with a teammate's guns covering the field.
- Facing it: You can't see an enemy mine until someone reveals it: a detector, a scan, a scout's mark, or coming very close, where it shows a faint glint just ahead of you. A revealed mine is marked for your whole team.
- For teammates: When a mine goes off, move in at once, while the enemy is hurt or held.
- What others see: Planting: a short hatch or digging animation and sound, then an arming ring, and a soft beep when it arms that only the planter's team hears.
- Controls: Driver / pilot: LMB Machine gun, Q Glint Ground · Gunner: LMB Rockets

#### Strong against

- Infantry (class): Hurts every soldier caught near the blast, so it punishes groups and flankers on foot.
- Unarmoured (armour): Its weapons deal damage that is strong against this armour.
- Light (armour): Its weapons deal damage that is strong against this armour.
- Structures (target): Its weapons deal damage that is strong against this kind of target.

#### Countered by

- Tank / ground vehicle (class): Vehicles shrug off anti-personnel mines and can drive through a field to clear a path.
- Aircraft (class): Fliers never touch ground mines and can hunt the planter.
- Detector (sensor): A detector shows hidden mines to its team, whose soldiers can then step around them or shoot them from a safe distance.
- Repair tool (weapon): A repair tool defuses a revealed mine in seconds, so engineers clear a path for their team.
- Splash (weapon trait): Splash and shelling set mines off from a distance, so a suspected minefield can be cleared before anyone walks in.

#### Strengths

- Lay mines (ability): Its hidden mines keep hurting or stopping enemies on routes it is no longer watching, and every trigger pings it. Paid for by: Lay mines (ability).
- Amphibious (movement trait): Water that others must walk around becomes your way in. Paid for by: Amphibious (movement trait).
- Driver + gunner (crew): Two players can split steering and shooting, and cover more at once. Paid for by: Driver + gunner (crew).
- Rockets (weapon): A quick volley can knock a target out before help arrives. Paid for by: Rockets (weapon).

#### Weaknesses

- Lay mines (ability): A mine does nothing until an enemy comes to it, the stock is small, and detection, sweeping or a blast at the ground removes it.
- Amphibious (movement trait): Out on the water there is nowhere to duck for cover.
- Driver + gunner (crew): Alone at the controls, you miss what a partner would catch.
- Rockets (weapon): Cover saves anyone who sees the smoke trail early enough.

#### Balance hints

Cost Medium, power 3 of 10, complexity 5 of 10, 2 keys. Without its parts: cost Low, power 2.

#### Counterplay

- Bring detection: a detector, a scan or a scout's mark reveals mines to the whole team, and a revealed mine can be driven around.
- Clear them before you move in: shoot revealed ones from a safe distance or defuse them with a repair tool, under cover from your team.

#### Inspiration

- Patterns: `lay-mines`
- Source units: `iron-harvest.shared.engineer`, `ra1.allied.minelayer`, `ra1.soviet.minelayer`

### Meridian A4

A large Allied long-range gunship with a prism beam, a plasma gun and a paired laser. The prism beam buys you the extra second that Rime Call (Q) needs.

*A large Allied aircraft: The owner spends a resource on the turret in the field to level it up or swap its gun (machine guns to missiles)*

Aircraft · T2 · Allies · role: Marksman / overwatch, Anti-armour (also), Artillery / siege (also) · spice 3 · seed `allied-t2-33~1`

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
- Wings: **Flares**. Hot decoys drop by themselves when a missile comes for you. In a fight: two bunches, then you land for more. Costs: +5% price.
- Engines: **Hover lock**. Hang still and your shots stop drifting. In a fight: hanging still is what they are waiting for. Costs: +5% price.
- Hold: **Spotter's window**. Sees people hiding under roofs and trees. In a fight: only when you fly slowly. Costs: +5% price.
- Hold: **Overflow valve**. Take three hits in two seconds and steam blasts everyone away from you. In a fight: then it needs half a minute. Costs: +5% price.
- All parts together: +30% price, 5% slower.

#### How the parts work together

- The prism beam buys you the extra second that Rime Call (Q) needs.
- The spotter's window shows you where they are, and the plasma gun only needs a clear line.
- Whoever rushes you while you use Rime Call (Q) gets thrown back by the overflow valve.
- The flares hide you for the seconds that the hover lock needs.

#### One fight

1. Get close behind the flares before anyone looks your way.
2. Hook the prism beam onto someone and keep moving.
3. Then use Rime Call (Q) to make that ground yours.
4. Throw them off with the overflow valve and back away.

#### At the first rank, choose one

- Spine: **Rain tank**. Sprays water around you: fires go out, and electric weapons jump twice as far. In a fight: that goes for their electric weapons too. Costs: +5% price, 5% slower.
- Tail: **Rear camera**. What stands behind you is drawn on the ground around you, through smoke too. In a fight: blinded by glare lamps and flashes. Costs: +5% price.

#### Abilities

- **Rime Call** (signature): Active, Short cooldown, key Q. The owner spends a resource on the turret in the field to level it up or swap its gun (machine guns to missiles), so a well-tended turret grows into a real threat.
- **Earn income while you live**: Passive. It pays its team only while it trades blows with enemies: the longer it stays in a fight and lives, the more it brings in. Hiding pays nothing.
- **Become invulnerable**: Active, Medium cooldown, key R. Allies in a small field, or one chosen ally, can be hurt but can't die for a few seconds, because health stops at a floor; a thrown device makes the field and can be shot, and a halo over a single ally counts down the time left.

#### Team play

Bait and trap: Build around the machine it leaves: sandbags in front of it, mines on the side paths, and a sniper or a second gun covering its flanks.

#### How it plays

- As the player: Press Q to leave a machine holding a spot: it works on its own while you move on or fight elsewhere. You see its health on your HUD. There is no key to press: your unit can bring in money for your whole team while you play on, and the pay stops when you die. Press R at the right moment: when the enemy commits its burst, or to buy the seconds your teammates need to arrive.
- Facing it: You see an enemy turret from far away: a team-coloured silhouette, then a range ring once you come close, so walking into it is a choice.
- For teammates: Watch over the machine it leaves: enemies will try to shoot it from afar, blow it up or get round it.
- What others see: The machine stands in plain sight in its team colour; when destroyed it leaves a clear wreck for a few seconds.
- Controls: Driver / pilot: LMB Prism, Q Rime Call, R Become invulnerable · Gunner: LMB Plasma / energy bolt

#### Strong against

- Raider / flanker (role): A turret on a side path catches flankers who slip around the front line, as a guard that never looks away.
- Infantry (class): Its turret shreds and pins soldiers in its reach.
- Bombard an area (ability): A bombardment gives warning, so it can get its protection up or get clear before the strike lands.
- Medium (armour): Its weapons deal damage that is strong against this armour.
- Heavy (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Long or more (range): A turret can't move or chase, so artillery, snipers and long-range guns kill it from outside its reach.
- Splash (weapon trait): Explosives and shelling break turrets quickly, and turrets placed together die together.
- EMP (weapon): EMP switches a turret off for a few seconds, opening a window to push or destroy it.
- Infiltrator / saboteur (role): Saboteurs sap or hack turrets, shutting them down or turning them on their owners.
- Fast or more (speed): Fast units can refuse the fight that it needs, and then it earns nothing.

#### Strengths

- Deploy a turret (ability): Its turret holds and shoots at a spot it is no longer watching, so one player covers two places. Paid for by: Deploy a turret (ability).
- Earn income while you live (ability): Every fight it joins pays its whole team, so even a draw leaves its side richer. Paid for by: Earn income while you live (ability).
- Become invulnerable (ability): Keeps teammates in a small area from dying for a few seconds, which can turn a lost fight around. Paid for by: Become invulnerable (ability).

#### Weaknesses

- Deploy a turret (ability): The turret can't move, is easy to see and outrange, and the owner loses time placing it.
- Earn income while you live (ability): It earns nothing while it waits, so it has to go where it can be killed.
- Become invulnerable (ability): The field comes from a device that can be shot, and when the floor ends, hurt allies fall to the next burst.
- Short (sight): Enemies burst out of the dark before you are ready for them.

#### Balance hints

Cost High, power 8 of 10, complexity 7 of 10, 3 keys. Without its parts: cost High, power 7.

#### Counterplay

- Outrange it: a turret can't move or chase, so artillery, snipers and long-range guns kill it from outside its reach.
- Use splash and explosives: rockets, grenades and shelling break turrets fast, and anything bunched around one takes the splash too.
- Hunt it: its death is what stops the money for good.
- Stop wasting fire and wait it out: back off, reposition and save your burst for the moment it ends.

#### Inspiration

- Patterns: `deploy-turret`, `earn-while-active`, `become-invulnerable`
- Source units: `cnc-td.shared.mobile-construction-vehicle`, `pa.shared.commander`, `tempest-rising.gdf.shieldmaiden`

### Icefall R3

A large Allied carrier that hunts aircraft with a laser, a sound cannon and a rear autocannon. Aster Ward (Q) keeps you alive while the laser keeps you busy.

*A large Allied vehicle: Leap to an enemy and strike it and those around it in quick succession, untouchable until the flurry ends.*

Tank / ground vehicle · T3 · Allies · role: Anti-air · spice 3 · seed `allied-t3-17~2`

#### Body

- Moves: Wheels (Steer), Medium speed
- Body: Troop carrier, Large; Crewed machine; Open
- Armour: Light (Self-repair)
- Sensors: Medium sight
- Crew: Solo
- On death: Respawn

#### Weapons

- Main: Laser, Energy damage, Beam, Medium range, Free aim mount; hits Infantry, Ground vehicles, Low air, High air, Structures; traits: Anti-air; fired from the Driver / pilot seat
- Second: Sonic, Sonic damage, Beam, Short range, Slow turret mount; hits Infantry, Ground vehicles, Structures; fired from the Driver / pilot seat

#### Parts

- Main gun: **Winds up**. The longer you hold, the faster it fires, until people can't walk against it. In a fight: letting go starts it from zero.
- Front: **Magnet plate**. Shells aimed at teammates beside you bend towards your front plate. In a fight: you take hits that were not meant for you. Costs: +10% price, 5% slower.
- Sides: **Blast bricks**. Bricks blow outwards when a shell hits them. The shell fizzles, and anyone beside you is thrown back. In a fight: your own infantry should not walk next to you. Costs: +10% price, 5% slower.
- Rear: **Rear autocannon** (fires by itself). A small turret that watches your back and shoots at chasers. In a fight: it only turns through the rear half. Costs: +10% price, 5% slower.
- Running gear: **Electric motor**. No engine noise at all below half speed. In a fight: you charge it by driving fast, and then you are loud. Costs: +10% price, 5% slower.
- Inside: **Spare gunner**. If a hit knocks out your gun, someone inside gets it going again in two seconds. In a fight: takes the room of a passenger. Costs: +5% price.
- All parts together: +45% price, 20% slower.

#### How the parts work together

- Aster Ward (Q) keeps you alive while the laser keeps you busy.
- Aster Ward (Q) takes the hits on the way in, so the sound cannon gets there.
- The magnet plate makes the fight longer, and the spare gunner gets better the longer it lasts.
- The rear autocannon covers the ground around you while the laser needs your attention.

#### One fight

1. Get close behind the electric motor before anyone looks your way.
2. Open up with the laser and keep it on them.
3. Then use Aster Ward (Q) at the moment they all shoot back.
4. Throw them off with the sound cannon and back away.

#### At the first rank, choose one

- Front: **Wreck scoop**. Picks up a wreck and carries it in front of you as a second layer of armour. In a fight: the wreck burns away in twenty seconds. Costs: +5% price, 5% slower.
- Sides: **Folding outriggers**. Stand still and they drop: the gun stops kicking and hits a fifth harder. In a fight: it takes a moment to pull them in again. Costs: +5% price, 5% slower.

#### What it cannot do

- It sees no more than you do: come from the side.
- It does nothing for its team, so catch it when the team is far away.

#### Abilities

- **Aster Ward** (signature): Active, Long cooldown, key Q. Leap to an enemy and strike it and those around it in quick succession, untouchable until the flurry ends. It stops early when no visible enemy is in reach.
- **Earn veterancy**: Triggered. At the top rank the main weapon is replaced by a stronger or different one, such as a cannon in place of a machine gun or a bolt that jumps between targets.

#### Team play

Protector: The protected unit draws attention: enemies switch targets or hold fire, which frees the rest of its team.

#### How it plays

- As the player: Press Q at the right moment: when the enemy commits its burst, or to buy the seconds your teammates need to arrive. Fighting fills a rank bar; at each threshold you are promoted, two or three times at most in one life.
- Facing it: A glow, a ring or a trail in team colour shows what is protected: aimed fire can't kill it now, so stop wasting shots.
- For teammates: Be ready to cover whoever was protected when it ends, since the other team saves its burst for that moment.
- What others see: A shell, ring or streak in team colour marks the protection, with start and end sounds loud enough to carry across a fight.
- Controls: LMB Laser, RMB Sonic, Q Aster Ward

#### Strong against

- Bombard an area (ability): A bombardment gives warning, so it can get its protection up or get clear before the strike lands.
- Medium (armour): Its weapons deal damage that is strong against this armour.
- Heavy (armour): Its weapons deal damage that is strong against this armour.
- Organic (nature): Its weapons deal damage that works well on this kind of unit.
- Structures (target): Its weapons deal damage that is strong against this kind of target.

#### Countered by

- Silence / disarm (weapon trait): Silenced before it starts, it can't put up its protection at all.
- Knockback (weapon trait): Knockback still moves a protected unit, pushing it out of position or away from its protector.
- Marksman / overwatch (role): Long-range picks can bring a ranked unit down before it trades, putting everything it built up at risk.
- Mark (weapon trait): Marking the veteran lets the whole team focus it before it can pull back.
- Kinetic (damage): This kind of damage works well against this unit's armour, shields or body.

#### Strengths

- Become invulnerable (ability): Strikes a group of enemies one after another while nothing can hurt it. Paid for by: Become invulnerable (ability).
- Earn veterancy (ability): Grows tougher and deadlier with every rank it earns in a life, so a survivor becomes a real threat. Paid for by: Earn veterancy (ability).
- Sonic (weapon): Its waves roll through one enemy into the friends behind. Paid for by: Sonic (weapon).
- Anti-air (weapon trait): Aircraft overhead are no longer safe from you. Paid for by: Anti-air (weapon trait).

#### Weaknesses

- Become invulnerable (ability): Once started it is committed, and its protection ends when the flurry does.
- Earn veterancy (ability): Starts each life as a stock unit and loses every rank on death, and its rank marks it as the target to focus.
- Sonic (weapon): The waves push enemies away, sometimes right out of your reach.
- Anti-air (weapon trait): Enemy pilots often make getting rid of you their first job.

#### Balance hints

Cost Very high, power 5 of 10, complexity 3 of 10, 2 keys. Without its parts: cost High, power 4.

#### Counterplay

- Stop wasting fire and wait it out: back off, reposition and save your burst for the moment it ends.
- Stop it before it starts: a silence, a stun or a quick kill comes too late once the protection is up.
- Focus the veteran: its rank is on show, and finishing it off for good erases everything it built up.

#### Inspiration

- Patterns: `become-invulnerable`, `earn-veterancy`
- Source units: `generals.usa.aurora-bomber`, `hw2.banished.scarab`

### Wisteria Mist

An Empire gun truck that holds ground with an autocannon, a repair arm and a rocket rack. With Heron Shell (Q) your friends stay near, and the autocannon pays them back.

*A medium Empire vehicle: Set down a small device that destroys the next two grenades, rockets or missiles that come near it, whoever they were meant*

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

- With Heron Shell (Q) your friends stay near, and the autocannon pays them back.
- The repair arm keeps the group standing while Heron Shell (Q) gives it a reason to stay together.
- The foam bar gives you back what you lose, and the shell catcher needs exactly that time.
- The autocannon finds them first, and the rocket rack reaches them behind a wall.

#### One fight

1. Let the sideways steering carry you in before they can set up.
2. Open up with the autocannon and keep it on them.
3. Then use Heron Shell (Q) at the moment they all shoot back.
4. Throw them off with the blast bricks and back away.

#### At the first rank, choose one

- Roof: **Drone pad**. A small drone circles you and points at the nearest hidden enemy. In a fight: one stray shot takes it down for twenty seconds. Costs: +10% price.
- Front: **Dozer blade**. Drive into wrecks, crates and small units and they slide ahead of you as moving cover. In a fight: you can't shoot low over the blade while it is down. Costs: +10% price, 10% slower.

#### Abilities

- **Heron Shell** (signature): Active, Short cooldown, key Q. Set down a small device that destroys the next two grenades, rockets or missiles that come near it, whoever they were meant for, and then breaks.
- **Launch drones**: Passive. It buys one drone that follows it until shot down. The drone can be a gun, scout or repair drone, is bought again when lost, and falls when its owner dies.

#### Team play

Protector: Stay inside the ring while rockets are flying, and spread out again when the enemy turns to guns or fire on the ground.

#### How it plays

- As the player: Bring your cover between your team and the enemy's launchers: every shot it catches is a hit that a teammate doesn't take. There is no key: you buy one drone of a type at a depot or on the spawn screen, it follows you until it is shot down, and you buy it again.
- Facing it: Your rocket bursts in the air or flies off to the side before it lands, and a ring on the ground shows how far that cover reaches.
- For teammates: Use the seconds it buys: go after the launchers while their shots are being caught.
- What others see: A thin ring on the ground shows the reach to both teams, and it turns grey while the cover is down.
- Controls: Driver / pilot: LMB Autocannon, Q Heron Shell · Gunner: LMB Repair tool

#### Strong against

- Guided missiles (weapon): Its device picks missiles out of the air around the spot where it was left.
- Rockets (weapon): A lone rocket that comes near the device bursts in the air.
- Structures (target): Its drones or minions help it against buildings and fixed defences, so it need not face them alone.
- Deploy a turret (ability): Its drones or minions can make a turret waste its fire on them.
- Medium (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Machine gun (weapon): Bullets pass it untouched, so sustained gunfire hurts it and everyone around it.
- Raider / flanker (role): Someone who gets in close and shoots from inside the ring leaves it no time to catch anything.
- Anti-air (role): Anti-air guns and flak can shoot down whatever it sends into the air.
- Splash (weapon trait): Area damage clears its drones or minions, several at once where they bunch up.
- EMP (weapon): EMP can destroy its drones or minions, and hacking can shut them off for a moment.

#### Strengths

- Shoot down shots aimed at allies (ability): Its device bursts the next grenades or rockets that come near, so a doorway or a capture point is safe for a moment. Paid for by: Shoot down shots aimed at allies (ability).
- Launch drones (ability): Its drones or minions can work round corners and soak a few shots, so one player can press two places at once. Paid for by: Launch drones (ability).
- Autocannon (weapon): Ground or sky, you can hammer whatever shows up with it. Paid for by: Autocannon (weapon).
- Repair tool (weapon): Teammates who would have limped home stay in the fight. Paid for by: Repair tool (weapon).

#### Weaknesses

- Shoot down shots aimed at allies (ability): The device stops two shots and breaks, and it can't follow when the group moves on.
- Launch drones (ability): Its drones or minions can be shot down, usually fall if their owner dies, and take time or money to replace.
- Autocannon (weapon): Darting targets step out of its shells before they arrive.
- Repair tool (weapon): It cannot hurt anyone, however badly you want it to.

#### Balance hints

Cost Medium, power 6 of 10, complexity 5 of 10, 2 keys. Without its parts: cost Very low, power 5.

#### Counterplay

- Don't send your one big shot first: test the cover with a cheap one, and keep the big one for the moment the cover is down or busy.
- Use guns. Bullets go straight past it, so the whole group can be shot as if it had no cover at all.
- Shoot its drones or minions: each has its own health, so steady fire brings it down.

#### Inspiration

- Patterns: `intercept-for-allies`, `launch-drones`
- Source units: `hw2.banished.shroud`, `pa.shared.gil-e`

### Heron Grace

An Empire raiding mech with a set of blades, a machine gun and a shoulder flak gun. The blades need you close, and Hare Skip (Space) closes the gap.

*A medium Empire walker: A plain jump to a spot within reach over walls, gaps and ledges, with no effect on landing.*

Walker / mech · T2 · Empire · role: Raider / flanker, Disabler / control (also) · spice 3 · seed `empire-t2-35`

#### Body

- Moves: Two legs (Pivot (tank controls)), Fast speed; Leap, Amphibious
- Body: Humanoid mech, Medium; Crewed machine; Open
- Armour: Light (Weak point, Self-repair)
- Sensors: Short sight; Lingering sight, Jammer
- Crew: Solo
- On death: Respawn, Death blast

#### Weapons

- Main: Melee weapon, Melee damage, Melee, Melee range, Radial mount; hits Infantry, Ground vehicles, Structures; traits: Spin-up; fired from the Driver / pilot seat
- Second: Machine gun, Kinetic damage, Hitscan, Medium range, Body aim mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Mark; fired from the Driver / pilot seat

#### Parts

- Main gun: **One, two, three**. Two quick cuts, and the third one goes through any armour. In a fight: stop after two and you start over.
- Head: **Second head**. Looks the other way and shouts when it sees something. In a fight: shoot the head and you are dizzy. Costs: +5% price.
- Chest: **Dozer blade**. Drive into wrecks, crates and small units and they slide ahead of you as moving cover. In a fight: you can't shoot low over the blade while it is down. Costs: +10% price, 10% slower.
- Shoulders: **Shoulder flak gun** (fires by itself). Locks on to what you keep hitting and fires on the third hit. In a fight: you carry the weight on one side. Costs: +10% price, 5% slower.
- Back: **Field generator**. Stand still and a dome of light covers you and two teammates. In a fight: goes out the moment you fire the main gun. Costs: +15% price, 5% slower.
- Legs and feet: **Stomping soles**. Every heavy step makes small units stumble. In a fight: everyone can feel you coming. Costs: +5% price, 5% slower.
- All parts together: +45% price, 25% slower.

#### How the parts work together

- The blades need you close, and Hare Skip (Space) closes the gap.
- The second head shows you where they are, and the machine gun only needs a clear line.
- Whoever rushes you while you use the field generator gets thrown back by Hare Skip (Space).
- The stomping soles slow them down just enough for the shoulder flak gun to hit.

#### One fight

1. Find them with the second head before they find you.
2. Go through them with the blades, not up to them.
3. Then use Hare Skip (Space) to be somewhere else at once.
4. Leave on Hare Skip (Space), before they reload.

#### At the first rank, choose one

- Shoulders: **Cage bars**. Rockets and thrown charges go off too early and do half damage. In a fight: bullets and beams pass straight through. Costs: +5% price, 5% slower.
- Head: **Drone pad**. A small drone circles you and points at the nearest hidden enemy. In a fight: one stray shot takes it down for twenty seconds. Costs: +10% price.

#### What it cannot do

- It does nothing for its team, so catch it when the team is far away.

#### Abilities

- **Hare Skip** (signature): Active, Short cooldown, key Space. A plain jump to a spot within reach over walls, gaps and ledges, with no effect on landing.
- **Pull a target**: Active, Medium cooldown, key R. A thrown hook drags the first enemy it hits back to you, with light damage and a short moment of helplessness.

#### Team play

Setup and finisher: A jumper gets a higher view for its team and pings what it sees.

#### How it plays

- As the player: Press Space to get up, over or across what stands in your way. Pick your moment, as it has to recharge. Your pull rewards aim and timing: grab the enemy that is standing out of position.
- Facing it: It can leave the ground and come from above, so look up, and have your aim or a mine ready where it can come down. While it has you, you can't fire. A short yank ends by itself; if it drags on, hold F to struggle free and call for help.
- For teammates: It can open a fight from a new angle, so be ready to follow it in.
- What others see: The take-off is plain to see, with a shadow under the unit while it is in the air.
- Controls: LMB Melee weapon, RMB Machine gun, Space Hare Skip, R Pull a target

#### Strong against

- Marksman / overwatch (role): Gets up and over the ledges and cover that snipers rely on.
- Artillery / siege (role): Artillery hiding behind its front line is dragged into brawling range.
- Tank / ground vehicle (class): Lone vehicles are pulled out of the fight, away from their escort.
- Unarmoured (armour): Its weapons deal damage that is strong against this armour.
- Light (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Lay mines (ability): Mines and traps on the likely landing spots punish a predictable jump.
- Root / pin (weapon trait): A root holds it where it stands, so it can't jump away.
- Fast or more (speed): Quick targets sidestep the grab and close in while it is on cooldown.
- Long or more (range): Long-range fire hits the puller from beyond the reach of its pull.
- Kinetic (damage): This kind of damage works well against this unit's armour, shields or body.

#### Strengths

- Leap (movement trait): Gets up over cover or obstacles that stop others, so it finds new angles of attack. Paid for by: Leap (movement trait).
- Pull a target (ability): Grabs one enemy and pulls it out of its group into your team's guns, and it can't fire while held. Paid for by: Pull a target (ability).

#### Weaknesses

- Leap (movement trait): Its way through the air is easy to read, and each use has to recharge afterwards.
- Pull a target (ability): One target at a time; it stands still and holds fire while it pulls, and a missed grab leaves it waiting.
- Melee (range): Landing a close blow means crossing all their fire first.
- Light (armour): Drawn out shootouts rarely end well for you.

#### Balance hints

Cost Medium, power 5 of 10, complexity 4 of 10, 3 keys. Without its parts: cost Low, power 4.

#### Counterplay

- Work out where it will land: step away, aim at the spot first, or put a mine or hazard on it.
- Watch the high ground and the far side of cover: it can come at you from a ledge or over the top.
- Dodge the grab or break line of sight before the pull starts; it is easy to see and often loud.

#### Inspiration

- Patterns: `leap`, `pull-target`
- Source units: `hw2.cutter.jerome-092`, `mechwarrior.inner-sphere.firestarter`, `mechwarrior.inner-sphere.phoenix-hawk-lam`

### Heron Constancy

An Empire strider that hunts armour with a long rifle, a rifle and a shoulder flak gun. The long rifle cracks the armour, and from then on the rifle does full damage.

*A medium Empire walker: Fire a line at a wall or ledge and reel yourself up to it; the line can also hurt a soldier it hits*

Walker / mech · T3 · Empire · role: Anti-armour, Area denial (also) · spice 3 · seed `empire-t3-26`

#### Body

- Moves: Two legs (Pivot (tank controls)), Very slow speed; Leap
- Body: Reverse-joint walker, Medium; Crewed machine; Open
- Armour: Light (Self-repair)
- Sensors: Long sight; Lingering sight
- Crew: Driver + gunner; alone: Full control
- On death: Pilot eject

#### Weapons

- Main: Sniper, Energy damage, Hitscan, Long range, Slow turret mount; hits Infantry, Ground vehicles, Low air; fired from the Driver / pilot seat
- Second: Small arms, Armour-piercing damage, Hitscan, Medium range, Slow turret mount; hits Infantry, Ground vehicles, Low air, Structures; fired from the Gunner seat

#### Parts

- Main gun: **Same spot, three times**. Hit the same plate three times and it breaks: the whole team does more damage there. In a fight: you have to keep the angle.
- Head: **Drone pad**. A small drone circles you and points at the nearest hidden enemy. In a fight: one stray shot takes it down for twenty seconds. Costs: +10% price.
- Chest: **Search eye**. One bright eye: what it looks at for a second stays marked. In a fight: the eye is a weak spot. Costs: +5% price.
- Shoulders: **Shoulder flak gun** (fires by itself). Locks on to what you keep hitting and fires on the third hit. In a fight: you carry the weight on one side. Costs: +10% price, 5% slower.
- Back: **Rear camera**. What stands behind you is drawn on the ground around you, through smoke too. In a fight: blinded by glare lamps and flashes. Costs: +5% price.
- Legs and feet: **Spiked soles**. Anything you step over keeps limping for a while. In a fight: they tear up the ground, so your path stays visible. Costs: +5% price, 5% slower.
- All parts together: +35% price, 10% slower.

#### How the parts work together

- The long rifle cracks the armour, and from then on the rifle does full damage.
- Cedar Stride (Space) shoves them together, right where the spiked soles hurt most.
- The rear camera shows you where they are, and the search eye only needs a clear line.
- The spiked soles slow them down just enough for the shoulder flak gun to hit.

#### One fight

1. Find them with the search eye before they find you.
2. Make the one shot of the long rifle count.
3. Then use Cedar Stride (Space) to be somewhere else at once.
4. Leave on Cedar Stride (Space), before they reload.

#### At the first rank, choose one

- Inside: **Step memory**. Along a path you walked before you go a third faster. In a fight: predictable: they can put a mine on it. Costs: +5% price.
- Shoulders: **Blast bricks**. Bricks blow outwards when a shell hits them. The shell fizzles, and anyone beside you is thrown back. In a fight: your own infantry should not walk next to you. Costs: +10% price, 5% slower.

#### What it cannot do

- It is slow. Make it come to you, then go around.
- Nothing on it stops a hit. Whoever shoots first wins.
- It does nothing for its team, so catch it when the team is far away.

#### Abilities

- **Cedar Stride** (signature): Active, Medium cooldown, key Space. Fire a line at a wall or ledge and reel yourself up to it; the line can also hurt a soldier it hits, and it misses if nothing is in reach.
- **Drain health**: Active, Medium cooldown, key R. One shot takes a single bite: it slows the enemy for a moment, and what it takes becomes a temporary shield for you.
- **Leave a hazard zone**: Channel, Medium cooldown, key Shift. Zones from several players overlap and add up, so a team of the same unit can make ground impassable.

#### Team play

Setup and finisher: A jumper gets a higher view for its team and pings what it sees.

#### How it plays

- As the player: Press Space to get up, over or across what stands in your way. Pick your moment, as it has to recharge. Press R with an enemy in reach: what they lose comes to you. Read where the enemy has to walk (a choke, a capture point, the lane behind a retreating tank) and cover it with your zone.
- Facing it: It can leave the ground and come from above, so look up, and have your aim or a mine ready where it can come down.
- For teammates: It can open a fight from a new angle, so be ready to follow it in.
- What others see: The take-off is plain to see, with a shadow under the unit while it is in the air.
- Controls: Driver / pilot: LMB Sniper, Space Cedar Stride, R Drain health, Shift Leave a hazard zone · Gunner: LMB Small arms

#### Strong against

- Marksman / overwatch (role): Gets up and over the ledges and cover that snipers rely on.
- Heavy or more (armour): Big, heavily armoured targets are easy to hit and give it the most back.
- Infantry (class): Soldiers cross a zone slowly and wear down fast inside it.
- Slow or less (speed): Slow units cannot get out of a zone before it has done its work.
- Medium (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Lay mines (ability): Mines and traps on the likely landing spots punish a predictable jump.
- Root / pin (weapon trait): A root holds it where it stands, so it can't jump away.
- Shield-breaker (weapon trait): Shield-breaking weapons strip off the shield it has just gained.
- Long or more (range): Long-range attackers stay beyond the reach of its shot and wear it down.
- Aircraft (class): Ground zones do not reach fliers, which can strike the caster from above.

#### Strengths

- Leap (movement trait): Gets up over cover or obstacles that stop others, so it finds new angles of attack. Paid for by: Leap (movement trait).
- Drain health (ability): One hit slows an enemy and gives it a fresh layer of shield in the middle of a fight. Paid for by: Drain health (ability).
- Area denial (role): Denies ground: enemies must leave the zone, go round it or pay to cross. Paid for by: Leave a hazard zone (ability).

#### Weaknesses

- Leap (movement trait): Its way through the air is easy to read, and each use has to recharge afterwards.
- Drain health (ability): A miss gives it nothing, and then it has to wait for the next shot.
- Leave a hazard zone (ability): The zone is fixed to the ground and shows its edge, so alert enemies simply walk round it; its value depends on placement.
- Very slow (speed): Once a fight turns against you, you can rarely get away.

#### Balance hints

Cost Very high, power 5 of 10, complexity 6 of 10, 4 keys. Without its parts: cost High, power 4.

#### Counterplay

- Work out where it will land: step away, aim at the spot first, or put a mine or hazard on it.
- Watch the high ground and the far side of cover: it can come at you from a ledge or over the top.
- Keep your distance or put cover between you: its drain reaches only so far.
- Step out or go round: the zone is fixed to the ground and shows its edge, so leaving it ends the harm.

#### Inspiration

- Patterns: `leap`, `drain-health`, `leave-hazard-zone`
- Source units: `mechwarrior.clan.executioner`, `mechwarrior.inner-sphere.firestarter`, `mechwarrior.inner-sphere.phoenix-hawk-lam`

## One wild card per flavour

Spice 5. The flavour was chosen, and something in the workshop: the first has eight parts, the second three extra guns
of which you fire two yourself, and the third seven parts that match as well as they can.

### Hail-3

A small Soviet spider drone that clears out soldiers with a set of blades, a paired machine gun, side tesla coils and a sting. You fold into a ball and roll over anything in the way.

*A small Soviet drone: On Q, wipe a spot you pick: enemies inside lose their boosts, and friends inside lose what harms them.*

Drone / support · T3 · Soviets · role: Anti-infantry, Frontline assault (also) · spice 5 · seed `soviet-wild-7~2`

#### Body

- Moves: Many legs (Pivot (tank controls)), Medium speed; Climb, Amphibious
- Body: Spider frame, Small, 5 bodies; Uncrewed machine; Limited
- Armour: Medium (Self-repair)
- Sensors: Long sight
- Crew: Squad
- On death: Respawn

#### Weapons

- Main: Melee weapon, Melee damage, Attach, Melee range, Free aim mount; hits Infantry, Ground vehicles, Structures; traits: Splash, Silence / disarm; fired from the Driver / pilot seat

#### Parts

- Main gun: **One, two, three**. Two quick cuts, and the third one goes through any armour. In a fight: stop after two and you start over.
- Beside the gun: **Paired machine gun** (fires by itself). A second gun that repeats your last shot half a second later. In a fight: it repeats your misses too. Costs: +10% price, 5% slower.
- Top: **Blinker lamp**. Flickers so fast that homing shots lose you. In a fight: hurts the eyes of teammates who stand too close. Costs: +5% price.
- Front: **Search eye**. One bright eye: what it looks at for a second stays marked. In a fight: the eye is a weak spot. Costs: +5% price.
- Rim: **Side tesla coils** (fires by itself). Fire outwards while you circle a target. In a fight: nothing happens when you hang still. Costs: +10% price, 5% slower.
- Rear: **Sting** (fires by itself). Pokes the first enemy that touches you. In a fight: one poke every eight seconds. Costs: +5% price.
- Motors: **Burst motor**. The first second after standing still is twice as fast. In a fight: you have to stand still for it. Costs: +5% price.
- Core: **Step memory**. Along a path you walked before you go a third faster. In a fight: predictable: they can put a mine on it. Costs: +5% price.
- Core: **Overflow valve**. Take three hits in two seconds and steam blasts everyone away from you. In a fight: then it needs half a minute. Costs: +5% price.
- Breaks a rule: **Rolls itself up**. You fold into a ball and roll over anything in the way. In a fight: no brakes, no guns, no view. Costs: +10% price.
- All parts together: +60% price, 10% slower.

#### How the parts work together

- The roll gets you there before they turn around, and up close the blades win.
- The sting slows them down just enough for the search eye to hit.
- The blinker lamp hides the last stretch, so the side tesla coils start at arm's length.
- The roll takes the hits on the way in, so the sting gets there.

#### One fight

1. Get close behind the blinker lamp before anyone looks your way.
2. Go through them with the blades, not up to them.
3. Leave on the roll, before they reload.

#### At the first rank, choose one

- Rear: **Cable drum**. Unrolls a tripwire between you and the last corner. Wheels and legs get tangled in it. In a fight: one cable at a time. Costs: +5% price.
- Top: **Sun cells**. You mend slowly in the open and never under a roof. In a fight: the open is also where they shoot you. Costs: +5% price.

#### What it cannot do

- Its reach is short. Stay two houses away.
- It can't touch anything that flies.

#### Abilities

- **Rivet Mend** (signature): Active, Medium cooldown, key Q. On Q, wipe a spot you pick: enemies inside lose their boosts, and friends inside lose what harms them.
- **Burn energy**: Active, Long cooldown, key R. A pulse takes a large slice of energy, and of any shield, from everyone in a small area, teammates included.
- **Shrug off control**: Passive. No key: slows, snares, stuns and takeovers simply fail on the unit, so damage and distance are the sure answers to it.
- **Leap**: Active, Medium cooldown, key Shift. Place a pad that throws anyone who steps on it over walls in the direction they move, teammates and enemies alike; it is loud and can be shot.

#### Team play

Protector: Call out what needs wiping, so it is used when it counts.

#### How it plays

- As the player: Hold it for the moment it counts, when the effect you can lift is doing the most. Look for enemies with a full energy bar and catch them just before they spend it: that is when they lose the most. No key: whatever you shrug off fails on you or bites far less, so do not let those effects hold you back, but watch your health, as ordinary damage still gets through. Press Shift to get up, over or across what stands in your way.
- Facing it: Watch for the wave: it can end an effect you were counting on, so do not stake a push on one boost or one slow. Something is clinging to you: hold F to throw it off.
- For teammates: Have your push ready, since the wipe opens a short window before effects come back.
- What others see: A ring or flash covers the area with a crisp chime, and every removed effect visibly pops off.
- Controls: LMB Melee weapon, Q Rivet Mend, R Burn energy, Shift Leap

#### Strong against

- Rally allies (ability): It takes the boost off every enemy standing in a rally.
- Overclock yourself (ability): A unit that boosts itself loses that boost.
- Slow (weapon trait): It frees friends from the slows that unit lands.
- Damage over time (weapon trait): It puts out the lingering harm that unit leaves on friends.
- Energy pool (resource): Everything that runs on a stored bar loses a large part of it in one burst.

#### Countered by

- Long or more (range): It must be close to reach friend or foe, and long-range units can shoot its carrier from outside that reach.
- Frontline assault (role): It stops no bullets, so a plain push with raw damage goes straight through it.
- Silence / disarm (weapon trait): Shut out of its own abilities and weapon for a moment, it cannot drain anybody.
- Pull a target (ability): A pull is not the kind of control it shrugs off, so it can still be dragged out of place.
- Lay mines (ability): Mines and traps on the likely landing spots punish a predictable jump.

#### Strengths

- Strip effects (ability): It takes boosts off enemies and harm off friends at the moment it matters. Paid for by: Strip effects (ability).
- Burn energy (ability): One throw can leave a whole group without energy and without shields, just before the team attacks. Paid for by: Burn energy (ability).
- Shrug off control (ability): Slows, snares, stuns and takeovers all fail on it, so it keeps coming where others would be held or turned. Paid for by: Shrug off control (ability).
- Leap (ability): Its pad launches the whole team over walls and gaps, not just itself. Paid for by: Leap (ability).

#### Weaknesses

- Strip effects (ability): It does no harm on its own and is wasted when there is nothing to wipe.
- Burn energy (ability): The pulse drains friends as well, and it does nothing to enemies who store no energy and wear no shield.
- Shrug off control (ability): It only guards against being held or taken: ordinary damage still gets through, and friends get no help from it.
- Leap (ability): The pad stays where it was placed, anyone can use it, enemies included, and it can be shot.

#### Balance hints

Cost Very high, power 7 of 10, complexity 9 of 10, 3 keys. Without its parts: cost High, power 3.

#### Counterplay

- Bait it with a small effect first, then land the real one while it recharges.
- Stagger your effects, so one use cannot wipe them all.
- Spend your energy before the drain lands: what you have already used can't be taken.
- Read its mark before you spend an ability on it: whatever it shrugs off is wasted or weakened there, so keep that for its friends and use what still works.
- Work out where it will land: step away, aim at the spot first, or put a mine or hazard on it.

#### Inspiration

- Patterns: `strip-effects`, `burn-energy`, `shrug-off-control`, `leap`
- Source units: `cnc4.gdi.spanner`

### Aster A2

An Allied support powered suit with a laser, a missile launcher, an under-barrel freeze ray, a helmet sound cannon and a backpack tesla coil. You can never take more than one hit. Each kill gives you one more.

*A medium Allied soldier: Stop and deploy to become a spawn point for the whole team; while deployed you can't move, and packing up takes a moment.*

Infantry · T3 · Allies · role: Support · spice 5 · seed `allied-wild-38`

#### Body

- Moves: Jetpack / wings (Strafe), Fast speed
- Body: Power suit, Medium; Organic; Open
- Armour: Heavy (Zonal damage)
- Sensors: Medium sight; Radar
- Crew: Solo
- On death: Respawn

#### Weapons

- Main: Laser, Energy damage, Beam, Medium range, Free aim mount; hits Infantry, Ground vehicles, Low air, Structures; fired from the Driver / pilot seat
- Second: Guided missiles, Armour-piercing damage, Lock-on, Long range, Free aim mount; hits Infantry, Ground vehicles, Low air, High air, Structures; fired from the Driver / pilot seat

#### Parts

- Main gun: **Winds up**. The longer you hold, the faster it fires, until people can't walk against it. In a fight: letting go starts it from zero.
- Under the barrel: **Under-barrel freeze ray** (fires by itself). Every tenth shot fires this one as well. In a fight: you have to keep count. Costs: +10% price.
- Helmet: **Helmet sound cannon** (you fire it). Fires along at whatever you look at. In a fight: small shots: they only finish the job. Costs: +10% price.
- Chest: **Dead man's vest**. When you go down, a charge rolls away from you and goes off. In a fight: it makes no difference between sides. Costs: +5% price.
- Shoulders: **Shoulder camera**. Peeks over walls for you and shows who is behind them. In a fight: it sticks out, and people see it. Costs: +5% price.
- Backpack: **Backpack tesla coil** (you fire it). Kneel, and it fires over your shoulder at your cursor. In a fight: only while you kneel. Costs: +15% price, 5% slower.
- Boots: **Spike boots**. You run over ice, rubble and roofs at full speed. In a fight: on metal they ring like a bell. Costs: +5% price.
- Breaks a rule: **Always one hit from death**. You can never take more than one hit. Each kill gives you one more. In a fight: there is no second chance. Costs: free.
- All parts together: +50% price, 5% slower.

#### How the parts work together

- The laser buys you the extra second that Parhelion Haven (Q) needs.
- The missiles make the wrecks, and the last hit lives off them.
- Whoever rushes you while you use Parhelion Haven (Q) gets thrown back by the helmet sound cannon.
- The under-barrel freeze ray keeps them from backing away while the dead man's vest gets close.

#### One fight

1. Let the last hit carry you in before they can set up.
2. Open up with the laser and keep it on them.
3. Then use Parhelion Haven (Q) so the others can go in with you.
4. Leave on the spike boots, before they reload.

#### At the first rank, choose one

- Backpack: **Shell carrier**. Stand next to a teammate's gun and it reloads twice as fast. In a fight: it goes off when you burn. Costs: +5% price, 5% slower.
- Shoulders: **Forearm shield**. Raise your arm while you run and bullets from the front glance off. In a fight: you can't shoot with that arm up. Costs: +5% price, 5% slower.

#### Abilities

- **Parhelion Haven** (signature): Deploy, Short cooldown, key Q. Stop and deploy to become a spawn point for the whole team; while deployed you can't move, and packing up takes a moment.
- **Resupply allies**: Active, Medium cooldown, key R. Drop a crate or pack that lies on the ground for a while and refills everyone standing near it.
- **Refill when an ally buffs you**: Triggered. A teammate's buff brings back the unit's ability charges or cuts its cooldowns.

#### Team play

Forward spawn: Know where this unit's spawn is: a good spot brings players back close to the fight, so build your pushes around it.

#### How it plays

- As the player: Your job is placement: the spot where players come back must be close to the fight but out of the enemy's sight lines. Press R to resupply teammates: they get back ammo and charges they have used up. Spend your shots or charges, then call for a teammate's buff: it gets you ready again sooner.
- Facing it: The spot where enemies come back is a prime target: shut it down and you cut off their quick way into the fight.
- For teammates: Escorts guard the spot where players come back: if the enemy finds it, they will try to shut it down.
- What others see: A tall team-coloured beam or ring marks where players come back, readable from above by both teams nearby.
- Controls: LMB Laser, RMB Guided missiles, Q Parhelion Haven, R Resupply allies

#### Strong against

- Medium (armour): Its weapons deal damage that is strong against this armour.
- Heavy (armour): Its weapons deal damage that is strong against this armour.
- Super-heavy (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Raider / flanker (role): Fast flankers get behind the lines and shut the spawn down.
- Artillery / siege (role): Long-range fire and bombardment can shut the spawn down from afar.
- Splash (weapon trait): Teammates bunch up where the supplies are, and area damage hits them all.
- Marksman / overwatch (role): Snipers pick off the teammate who buffs it before the buff can land.
- Frontline assault (role): Tough brawlers soak up its first strike and close in before it is ready again.

#### Strengths

- Host a spawn point (ability): Thanks to it, teammates come back into the fight near the front instead of walking from base. Paid for by: Host a spawn point (ability).
- Support (role): Keeps teammates' ammo and charges topped up at the front, so they need not go back to base. Paid for by: Resupply allies (ability).
- Refill when an ally buffs you (ability): A teammate's buff hands its abilities straight back, so it can use them twice in one fight. Paid for by: Refill when an ally buffs you (ability).
- Guided missiles (weapon): Dodging will not save anyone once your missile is on its way. Paid for by: Guided missiles (weapon).

#### Weaknesses

- Host a spawn point (ability): Arrivals give the spot away, so the enemy hunts it to cut off the way back.
- Resupply allies (ability): Its supply is held back by a stock, a cooldown or a single spot, and enemies who get to it stop the refills for everyone.
- Refill when an ally buffs you (ability): Away from a buffer its abilities sit on their full cooldowns, and enemies can wait them out.
- Guided missiles (weapon): A crowd closing in is more than single missiles can handle.

#### Balance hints

Cost Very high, power 9 of 10, complexity 4 of 10, 3 keys. Without its parts: cost Very high, power 6.

#### Counterplay

- Shut down the spawn: break or kill whatever your enemies reappear beside, and that way back into the fight is gone.
- Read the tells: a beam or glow on the map, and the flash and sound of each arrival, give the spawn away.
- Kill the supplier or cut off its supplies, and the teammates it feeds soon run dry.
- Kill or drive off the buffer: without it the unit gets no quick refill or reset.

#### Inspiration

- Patterns: `host-spawn-point`, `resupply-allies`, `refill-on-ally-buff`
- Source units: `sc2.protoss.warp-prism`, `tempest-rising.veti.vimana`

### Maple Current

A large Empire breakthrough war beast with a shotgun, an autocannon and a chest sound cannon. You fold into a ball and roll over anything in the way.

*A large Empire soldier: Stop and deploy to become a spawn point for the whole team; while deployed you can't move, and packing up takes a moment.*

Infantry · T3 · Empire · role: Frontline assault, Infiltrator / saboteur (also), Anti-air (also) · spice 5 · seed `empire-wild-23~5`

#### Body

- Moves: On foot (Strafe), Slow speed
- Body: Creature, Large; Organic; Unique
- Armour: Super-heavy (Downed, revivable, Damage reduction)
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

- The shotgun buys you the extra second that Constancy Berth (Q) needs.
- The second heart takes the hits on the way in, so the roll gets there.
- The shotgun slows them down just enough for the autocannon to hit.
- The hide plates keep you alive while Constancy Berth (Q) keeps you busy.

#### One fight

1. Get close behind the soft paws before anyone looks your way.
2. Put the shotgun where they are going, not where they are.
3. Then use Constancy Berth (Q) so the others can go in with you.
4. Leave behind the head fan.

#### At the first rank, choose one

- Chest and head: **Steel horns**. Lower your head and run: whoever you hit flies aside. In a fight: you see only the ground while your head is down. Costs: +10% price.
- Crown: **Tall ears**. You hear engines and footsteps through walls, drawn as rings. In a fight: loud bangs leave you deaf for a while. Costs: +5% price.

#### What it cannot do

- It is slow. Make it come to you, then go around.
- It sees no more than you do: come from the side.

#### Abilities

- **Constancy Berth** (signature): Deploy, Short cooldown, key Q. Stop and deploy to become a spawn point for the whole team; while deployed you can't move, and packing up takes a moment.
- **Hijack a vehicle**: Channel, Long cooldown, key R. The hijacker leaps on with a slam that stuns enemies nearby; the vehicle cannot move while the takeover runs, and killing the hijacker cancels it.
- **Shoot down shots aimed at allies**: Passive. No key: a quick beam burns missiles and rockets out of the air around it, one after another. Shells and bullets go past it, and a big enough volley swamps it.

#### Team play

Forward spawn: Know where this unit's spawn is: a good spot brings players back close to the fight, so build your pushes around it.

#### How it plays

- As the player: Your job is placement: the spot where players come back must be close to the fight but out of the enemy's sight lines. Your real prize is the enemy's crewed vehicles: get their crews out and the machines are there for the taking. Bring your cover between your team and the enemy's launchers: every shot it catches is a hit that a teammate doesn't take.
- Facing it: The spot where enemies come back is a prime target: shut it down and you cut off their quick way into the fight. Stay out of its reach and line of fire; if it climbs onto your vehicle, get a teammate to shoot it off.
- For teammates: Escorts guard the spot where players come back: if the enemy finds it, they will try to shut it down.
- What others see: A tall team-coloured beam or ring marks where players come back, readable from above by both teams nearby.
- Controls: LMB Shotgun, RMB Autocannon, Q Constancy Berth, R Hijack a vehicle

#### Strong against

- Crewed machine (nature): Any crewed ground vehicle can be taken or emptied, whatever its armour or health.
- Heavy or more (armour): Armour gives no protection, so the heaviest tanks are the best prizes.
- Guided missiles (weapon): Picks missiles out of the air before they reach it or its teammates.
- Rockets (weapon): A lone rocket bursts in the air; only several at once get past the cover.
- Unarmoured (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Raider / flanker (role): Fast flankers get behind the lines and shut the spawn down.
- Artillery / siege (role): Long-range fire and bombardment can shut the spawn down from afar.
- Uncrewed machine (nature): Drones and robots have no crew to remove, so they are immune and free to hunt the hijacker.
- Anti-infantry (role): Escorts gun it down before it reaches a vehicle or during the takeover.
- Aircraft (class): Aircraft cannot be hijacked, so they can hunt it without fear of being taken.

#### Strengths

- Host a spawn point (ability): Thanks to it, teammates come back into the fight near the front instead of walking from base. Paid for by: Host a spawn point (ability).
- Hijack a vehicle (ability): Turns enemy vehicles into loot, armour and guns included, so the enemy loses what it paid for and the hijacker's side can claim it. Paid for by: Hijack a vehicle (ability).
- Shoot down shots aimed at allies (ability): Missiles and rockets burst in the air before they reach it or the teammates beside it. Paid for by: Shoot down shots aimed at allies (ability).
- Super-heavy (armour): Fire that would end anyone else barely slows your advance. Paid for by: Super-heavy (armour).

#### Weaknesses

- Host a spawn point (ability): Arrivals give the spot away, so the enemy hunts it to cut off the way back.
- Hijack a vehicle (ability): Must get close to the vehicle or line up a shot, and crewless machines and aircraft are immune.
- Shoot down shots aimed at allies (ability): It takes shots one after another, so a big enough volley swamps it, and bullets always get through.
- Super-heavy (armour): Several enemies will gang up, since taking you down wins the fight.

#### Balance hints

Cost Very high, power 10 of 10, complexity 5 of 10, 3 keys; warnings: Off-flavour. Without its parts: cost Very high, power 9.

#### Counterplay

- Shut down the spawn: break or kill whatever your enemies reappear beside, and that way back into the fight is gone.
- Read the tells: a beam or glow on the map, and the flash and sound of each arrival, give the spawn away.
- Shoot it before it gets at your vehicles, and keep escorts close to your armour.
- Don't send your one big shot first: test the cover with a cheap one, and keep the big one for the moment the cover is down or busy.

#### Inspiration

- Patterns: `host-spawn-point`, `hijack-vehicle`, `intercept-for-allies`
- Source units: `sc2.protoss.warp-prism`, `tempest-rising.veti.vimana`
