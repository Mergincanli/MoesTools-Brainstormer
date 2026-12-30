# Sample cards

Twelve units, straight out of the card generator: nothing on them was put together by hand. Each one is what the
rules make of one seed: a card, with the parts of the [workshop](workshop-rules.md) on it. Read them to judge whether
the units feel right.

Every weight, count and point behind these cards is a starting value. They will change as the rules are tuned,
and so will the units.

Roll your own: `npm run roll -- --seed <any text>`. Add `--flavour soviet`, `--tier t2`, `--class walker`, `--role scout`, `--spice 4` or `--parts 8` to steer it,
and `--count 5` for five at once.

Rolled on data version `890fa51a57b5b6aba160a8c2d938bfe940680b1bfe2cd28e688d1ae2c8e990ae` with generator version 0.5.1.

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

### Piston

A large Soviet breakthrough walking tank with a laser, a repair arm and a chest machine gun. Everything near you gets heavy: people wade, shells drop short, fliers sink.

*A large Soviet walker: On Q, you harden for a few seconds: hits hurt you less, but you move and fire more slowly.*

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
- Head: **Drone pad**. A small drone circles you and points at the nearest hidden enemy. In a fight: one stray shot takes it down for twenty seconds. Costs: +10% price.
- Chest: **Chest machine gun** (fires by itself). Goes off by itself when someone gets within arm's length. In a fight: then it needs ten seconds. Costs: +10% price.
- Shoulders: **Spare plates**. Bolt themselves over the last hole after five quiet seconds. In a fight: four plates for a whole life. Costs: +5% price, 5% slower.
- Back: **Field generator**. Stand still and a dome of light covers you and two teammates. In a fight: goes out the moment you fire the main gun. Costs: +15% price, 5% slower.
- Legs and feet: **Stilt legs**. You stand high enough to shoot over teammates, and they can shelter under you. In a fight: knock out a leg and you fall over. Costs: +5% price, 5% slower.
- Breaks a rule: **Heavy as a hill**. Everything near you gets heavy: people wade, shells drop short, fliers sink. In a fight: your friends too. Costs: +20% price, 10% slower.
- All parts together: +65% price, 25% slower.

#### How the parts work together

- Boar Mantle (Q) takes the hits on the way in, so the weight gets there.
- The field generator keeps you alive while the laser keeps you busy.
- With the stilt legs your friends stay near, and the repair arm pays them back.
- The weight keeps them from backing away while the chest machine gun gets close.

#### One fight

1. Find them with the drone pad before they find you.
2. Open up with the laser and keep it on them.
3. Then use Boar Mantle (Q) at the moment they all shoot back.
4. Back out slowly. Boar Mantle (Q) covers you.

#### At the first rank, choose one

- Shoulders: **Spark fence**. Anyone who touches your flanks gets a shock and stumbles. In a fight: it drains while you stand in water or rain. Costs: +10% price.
- Inside: **Hidden hatch**. When the hull dies you get out on the far side, unseen. In a fight: you are on foot with a pistol. Costs: +5% price.

#### What it cannot do

- Once it is in, it can't get out: cut it off.

#### Abilities

- **Boar Mantle** (signature): Active, Medium cooldown, key Q. On Q, you harden for a few seconds: hits hurt you less, but you move and fire more slowly.
- **Strike back when hit**: Triggered. Each attack from within a short radius draws one bolt of fixed damage back at the attacker.
- **Raise the team's unit cap**: Channel, Medium cooldown, key R. Hold still and call a muster: your team's limit rises while you keep it up, and by a step more for each teammate who stands with you. Buy what you need, then break up before the enemy comes.

#### Team play

Bait and trap: It is slower or shooting less while braced, so cover it and add your fire to its own.

#### How it plays

- As the player: Brace when fire is really coming and not before: each braced second costs you speed or firepower. There is no key to press: you strike back automatically when enemies attack you up close, so brawlers take a risk. You make room: as long as the room you give stands, your side can field more than its limit, so keeping it safe comes before any kill.
- Facing it: You see it hunker down and your hits bite less: hold your big shots, or move where it can't follow.
- For teammates: Use the seconds it holds: enemies busy shooting at it are not shooting at you.
- What others see: Plates slam shut or the unit drops into a stance, with a heavy sound and a rim of colour both teams read from above.
- Controls: Driver / pilot: LMB Laser, Q Boar Mantle, R Raise the team's unit cap · Gunner: LMB Repair tool

#### Strong against

- Short or less (range): Melee and short-range attackers have to come close to it, where attacking it can backfire.
- Medium (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Long or more (range): A shooter far off can wait out the brace and hit once it ends.
- Damage over time (weapon trait): Lingering damage goes on hurting after the brace is over.
- Heavy (armour): Tough attackers can take whatever it strikes back with and fight on.
- Splash (weapon trait): A muster is a group standing still, and area damage hits all of it at once.
- Raider / flanker (role): A quick raid scatters the muster before the team has bought what it wanted.

#### Strengths

- Brace (ability): A well-timed brace can let it live through a burst that would have killed it. Paid for by: Brace (ability).
- Strike back when hit (ability): It can strike back at enemies who attack it up close, so brawlers and flankers take a real risk. Paid for by: Strike back when hit (ability).
- Raise the team's unit cap (ability): Its team can field more heavy units, turrets or helpers than the other side for as long as the room it gives lasts. Paid for by: Raise the team's unit cap (ability).
- Long (sight): You spot danger far off screen and give your team early warning. Paid for by: Long (sight).

#### Weaknesses

- Brace (ability): While braced it pays for the protection in speed or firepower.
- Strike back when hit (ability): It answers only attacks from close by; anything firing from far off hits it freely.
- Raise the team's unit cap (ability): Has to hold still to make the room, and the teammates who join it are missing from the fight.
- Long (sight): Your team leans on your eyes, so losing you blinds them.

#### Balance hints

Cost High, power 6 of 10, complexity 7 of 10, 3 keys. Without its parts: cost Low, power 4.

#### Counterplay

- Don't spend your big hits on it while it is braced: wait for the stance to drop, then strike.
- Make it pay the price: braced, it is slower or shoots less, so move away, get round it or take the ground.
- Test it before you commit: see how it answers an attack, then strike from where or when it can't.
- Take out the source of the extra room when their team is at its limit: from then on nothing new can join until they replace it.

#### Inspiration

- Patterns: `brace`, `retaliate-on-hit`, `raise-team-cap`
- Source units: `cnc3.steel-talons.titan`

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
- **Block abilities**: Channel, Medium cooldown, key R. Hold a link on one enemy at short range through a short wind-up to lock its abilities briefly and reveal it to your team for longer; damage interrupts you, and the same link shuts down enemy devices such as turrets.
- **Disable a machine**: Active, Medium cooldown, key Shift, Commander seat. A missile or hack stops one machine from firing and using abilities for a few seconds; it can still drive away.

#### Team play

Needs an escort: Ping the driver when you need moving, meet it after a respawn, and agree where it should set you down.

#### How it plays

- As the player: Your skill is routing and timing: a safe path, and a drop that lands with your team's push. Your block shuts off enemy abilities for a time; the skill is landing it just before your team strikes. Be in place with your team for the moment the enemy machine stops: that is when you can catch it or kill it.
- Facing it: Watch where it is heading: it is bringing teammates that way, so you know what is coming.
- For teammates: Escorts keep anti-armour off the carrier, and the carrier repays them by pulling hurt teammates out of fights.
- What others see: Any riders show as seat pips on its nameplate, with their class icons for the carrier's own team.
- Controls: Driver / pilot: LMB Cannon, R Block abilities · Gunner: LMB Sniper · Commander: Shift Disable a machine

#### Strong against

- Structures (target): Can move teammates past turrets and fixed defences and set them down behind them.
- Mobility (ability type): A unit that gets away with an ability on a key finds that key locked and is stuck in the fight.
- Defence (ability type): A unit that stays alive with an ability on a key can't use it for a while.
- Support (role): For a while, healers and casters can't use the keys that keep their team going.
- Crewed machine (nature): Tanks, walkers and other crewed machines are crippled while the effect lasts.

#### Countered by

- Anti-armour (role): A loaded carrier is a prize: killing it leaves whoever it was moving stranded right there.
- Splash (weapon trait): Splash catches it and the teammates beside it as it lets them go.
- Long or more (range): The block has a limited reach, so long-range units can hit the blocker from outside it.
- Become invulnerable (ability): Phasing out or turning immune sheds the block or keeps it from landing.
- Infantry (class): Soldiers are immune, so they can go straight for the disabler without fear of its effect.

#### Strengths

- 2 or more (passenger seats): Moves several teammates faster than they walk, protected inside, and puts them down where the team needs them. Paid for by: 2 or more (passenger seats).
- Block abilities (ability): Shuts off enemy abilities for a time so the team can finish the target. Paid for by: Block abilities (ability).
- Disable a machine (ability): Cripples an enemy machine for a few seconds, so the team can catch it or kill it. Paid for by: Disable a machine (ability).

#### Weaknesses

- 2 or more (passenger seats): Riders can't fight from inside, so a loaded carrier caught in the open takes several players out of the fight, and if it dies they are thrown out hurt.
- Block abilities (ability): Leaves enemy weapons alone, so a target with a strong gun still fights back, and units with few abilities lose little.
- Disable a machine (ability): Does nothing to soldiers and little damage to anything, so it needs teammates to turn the window into a kill.
- Critical burn (armour model): Badly hurt, you seize up and burn unless a teammate saves you.

#### Balance hints

Cost Very high, power 8 of 10, complexity 8 of 10, 3 keys. Without its parts: cost Very high, power 7.

#### Counterplay

- Catch it loaded: kill it while it is moving teammates, before it gets them where they are going.
- Cover the drop: teammates are easiest to hit just as it lets them go, so have splash and pre-aimed fire ready there.
- Keep your distance from the blocker: the block has to land on you first.
- Kill or drive off the disabler: it has to come within range of your machines to cripple them.

#### Inspiration

- Patterns: `carry-passengers`, `block-abilities`, `disable-machine`
- Source units: `dow1.orks.squiggoth`, `ra3.empire.sudden-transport`, `tempest-rising.veti.thunderhead`

### Polar E7

An Allied powered suit that clears out soldiers with a repair arm and a chest plasma gun. The repair arm brings teammates close, and that is where Glint Relay works best.

*A medium Allied soldier: Repair is slow on an ally under fire and fast on one that has pulled back, so retreating to the repairer pays.*

Infantry · T1 · Allies · role: Anti-infantry · spice 2 · seed `allied-t1-7`

#### Body

- Moves: Jetpack / wings (Strafe), Medium speed
- Body: Power suit, Medium; Organic; Open
- Armour: Heavy (Charged shield)
- Sensors: Medium sight; Lingering sight
- Crew: Solo
- On death: Respawn

#### Weapons

- Main: Repair tool, Repair damage, Beam, Short range, Auto-target mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Splash; fired from the Driver / pilot seat

#### Parts

- Main gun: **One beam, two friends**. Mends the teammate you point at and the one closest to them. In a fight: you see no enemies on your screen edge.
- Helmet: **Tall crest**. Teammates who can see your crest hold their aim under fire. In a fight: so do enemies, on you. Costs: +5% price.
- Chest: **Chest plasma gun** (fires by itself). Goes off by itself when someone gets within arm's length. In a fight: then it needs ten seconds. Costs: +10% price.
- Shoulders: **Forearm shield**. Raise your arm while you run and bullets from the front glance off. In a fight: you can't shoot with that arm up. Costs: +5% price, 5% slower.
- Backpack: **Medic pack**. Teammates who stand still next to you heal. In a fight: enemies see the green light too. Costs: +10% price, 5% slower.
- Belt: **Tool belt**. You open doors, mend machines and dig out mines twice as fast. In a fight: both hands are full while you do it. Costs: +5% price.
- All parts together: +35% price, 10% slower.

#### How the parts work together

- The repair arm brings teammates close, and that is where Glint Relay works best.
- The medic pack keeps the group standing while Glint Relay gives it a reason to stay together.
- The forearm shield takes the hits on the way in, so the chest plasma gun gets there.
- With the tall crest your friends stay near, and the repair arm pays them back.

#### One fight

1. Go in front first and let the tall crest take what they throw.
2. Hook the repair arm onto someone and keep moving.
3. Throw them off with the forearm shield and back away.

#### At the first rank, choose one

- Belt: **Folding spade**. Kneel for three seconds and you have a hole that hides all but your head. In a fight: it stays there for the enemy too. Costs: +5% price.
- Shoulders: **Hook gloves**. You climb walls and hulls, also those of the enemy. In a fight: both hands are busy while you hang. Costs: +5% price.

#### What it cannot do

- Its reach is short. Stay two houses away.
- Nothing on it stops you from simply walking away.
- It sees no more than you do: come from the side.

#### Abilities

- **Glint Relay** (signature): Passive. Repair is slow on an ally under fire and fast on one that has pulled back, so retreating to the repairer pays.

#### Team play

Protector: Protect your repairer and stay inside its range, so it can follow your push.

#### How it plays

- As the player: Positioning is the skill: stay close behind the allies you mend, out of the enemy's sight lines, and break off when they focus you.
- Facing it: Every repairer is a priority target: its patient starts losing again once it falls.
- For teammates: A natural protector pair: repairers make tanks last, and tanks shield repairers.
- What others see: Mending shows as sparks on vehicles or crosses on soldiers, with green numbers on the patient.
- Controls: LMB Repair tool

#### Strong against

- Infest a vehicle (ability): Its repair can pull infesters out of their host.

#### Countered by

- Marksman / overwatch (role): Snipers pick off the repairer standing behind the line.
- Raider / flanker (role): Flankers reach the support player at the back and kill it before it can run.
- Splash (weapon trait): Splash hits the repairer standing next to its patient.
- Armour-piercing (damage): This kind of damage works well against this unit's armour, shields or body.
- Fire (damage): This kind of damage works well against this unit's armour, shields or body.

#### Strengths

- Repair tool (weapon): Keeps teammates fighting at the front by mending them in the field instead of sending them back to base. Paid for by: Repair tool (weapon).
- Heavy (armour): You can hold a spot under fire while your team sets up. Paid for by: Heavy (armour).
- Jetpack / wings (movement): Walls that hold others back are a short hop for you. Paid for by: Jetpack / wings (movement).
- Charged shield (armour model): With a full charge you can take the first volley without worry. Paid for by: Charged shield (armour model).

#### Weaknesses

- Repair tool (weapon): Its healing does nothing to enemies, and it has to stay close behind the allies it mends.
- Heavy (armour): Enemies expect you to lead the push, and they prepare for it.
- Jetpack / wings (movement): In mid hop there is nothing at all to hide behind.
- Charged shield (armour model): Once drained, you need a refill before you can be bold again.

#### Balance hints

Cost Medium, power 3 of 10, complexity 1 of 10, 0 keys. Without its parts: cost Low, power 2.

#### Counterplay

- Kill the repairer first: once it falls, its patient starts losing ground again.
- Out-damage the repair: burst the patient faster than it is mended, or finish it before the repairer arrives.

#### Inspiration

- Patterns: `repair-allies`
- Source units: `cnc3.scrin.mechapede`, `sc2.zerg.queen`, `tempest-rising.gdf.shieldmaiden`

### Sleetlight R7

An Allied powered suit that hunts aircraft with a long rifle, a rifle and a backpack mortar. You pull yourself along with a harpoon: slow to start, very fast in a straight line.

*A medium Allied soldier: The owner stays put and steers one drone by hand inside a leash.*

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

- The long rifle sees further than you do, and Parhelion Kennel (Q) uses every metre of it.
- Wait until the harpoon has a grip on them. Then use the rifle.
- Parhelion Kennel (Q) keeps watch while the backpack mortar keeps you busy.
- The tool belt keeps the group standing while the loud radio gives it a reason to stay together.

#### One fight

1. Let the harpoon carry you in before they can set up.
2. Open up with the long rifle and keep it on them.
3. Then let Parhelion Kennel (Q) finish the work.
4. Leave on the spike boots, before they reload.

#### At the first rank, choose one

- Chest: **Folding gun shield**. Stand still for a second and two plates fold out in front of you. In a fight: your back stays bare, and the plates fold in when you move. Costs: +5% price, 5% slower.
- Shoulders: **Shoulder plates**. Turn a shoulder to a shot and it takes half. In a fight: you aim worse while you do. Costs: +5% price, 5% slower.

#### Abilities

- **Parhelion Kennel** (signature): Toggle / mode switch, Spammable cooldown, key Q. The owner stays put and steers one drone by hand inside a leash. It can scout over cliffs and walls, mark targets or strike from beyond the enemy's reach; the owner stands still and exposed, and losing the drone or taking damage hands control back.
- **Relay a shot off an ally**: Passive. While you stand still, teammates' direct shots that reach you leave again toward where you aim, so their fire carries far past its own reach.
- **Spread favoured ground**: Active, Medium cooldown, key R. Your team's ground slowly heals anyone on your side who stands on it. It is a place to fall back to between fights instead of going home, and it stops helping the moment you are drawn off it.

#### Team play

Spotter: Move up with its drones or minions and follow up while they work, so the whole team gains.

#### How it plays

- As the player: Press Q to send out your drones or minions: they work apart from you and can be shot down. You make one long shot with a teammate: one of you holds still as the relay and the other fires into them. Lay your ground before the fight and where the fight will be: a lane to the objective, a flank route, the spot your side falls back to.
- Facing it: You can shoot its drones or minions, catch them with splash, or get out of their path, sight and reach.
- For teammates: Guard the unit itself: if it dies, its drones or minions usually go with it.
- What others see: Its drones or minions carry a team-coloured light and cast a shadow, so they read over terrain from above.
- Controls: LMB Sniper, RMB Small arms, Q Parhelion Kennel, R Spread favoured ground

#### Strong against

- Structures (target): Its drones or minions help it against buildings and fixed defences, so it need not face them alone.
- Deploy a turret (ability): Its drones or minions can make a turret waste its fire on them.
- Medium or less (range): Shots passed on through it arrive from farther off than these can answer.
- Medium (armour): Its weapons deal damage that is strong against this armour.
- Heavy (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Anti-air (role): Anti-air guns and flak can shoot down whatever it sends into the air.
- Splash (weapon trait): Area damage clears its drones or minions, several at once where they bunch up.
- EMP (weapon): EMP can destroy its drones or minions, and hacking can shut them off for a moment.
- Raider / flanker (role): A fast flanker can go straight for the unit itself, and its drones or minions usually fall when it dies.
- Marksman / overwatch (role): Can pick it off from afar while it holds still.

#### Strengths

- Launch drones (ability): Its drones or minions can work round corners and soak a few shots, so one player can press two places at once. Paid for by: Launch drones (ability).
- Relay a shot off an ally (ability): Teammates can pass shots through it and hit places far past their own reach. Paid for by: Relay a shot off an ally (ability).
- Spread favoured ground (ability): Gives its side a place near the front to mend between fights, with no healer standing by. Paid for by: Spread favoured ground (ability).
- Long (range): You can open fire before they are close enough to answer. Paid for by: Long (range).

#### Weaknesses

- Launch drones (ability): While flying its drone it can't move and is left exposed, and the drone can't leave a short leash.
- Relay a shot off an ally (ability): It does its part only while standing still, which makes it an easy mark.
- Spread favoured ground (ability): The edge stays on the ground it covers: lured elsewhere, or with the patch cleared, it counts for nothing.
- Long (range): Cluttered ground hides targets, and then the extra reach buys nothing.

#### Balance hints

Cost High, power 7 of 10, complexity 6 of 10, 3 keys. Without its parts: cost Medium, power 5.

#### Counterplay

- Shoot its drones or minions: each has its own health, so steady fire brings it down.
- Use splash: area damage hits its drones or minions, and clears several at once where they bunch up.
- Kill whoever is holding still as the relay: without them the shot reaches no farther than the gun that fired it.
- Fight it elsewhere: the ground helps only the side that spread it, so draw the fight off the patch or wait until they leave it.

#### Inspiration

- Patterns: `launch-drones`, `relay-off-ally`, `spread-favoured-ground`
- Source units: `hw1.prophet-of-regret.prophet-of-regret`, `sc2.protoss.carrier`, `tempest-rising.gdf.drone-operator`

### Icefall R3

A large Allied carrier that hunts aircraft with a laser, a sound cannon and a rear autocannon. The laser buys you the extra second that Aster Mend (Q) needs.

*A large Allied vehicle: Stay still and watch through one enemy, then jump your view to another enemy close to the first, and on to the next*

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

- The laser buys you the extra second that Aster Mend (Q) needs.
- Whoever rushes you while you use Aster Mend (Q) gets thrown back by the sound cannon.
- The magnet plate makes the fight longer, and the spare gunner gets better the longer it lasts.
- The rear autocannon covers the ground around you while the laser needs your attention.

#### One fight

1. Get close behind the electric motor before anyone looks your way.
2. Open up with the laser and keep it on them.
3. Then use Aster Mend (Q) so everyone sees what is left.
4. Throw them off with the sound cannon and back away.

#### At the first rank, choose one

- Front: **Wreck scoop**. Picks up a wreck and carries it in front of you as a second layer of armour. In a fight: the wreck burns away in twenty seconds. Costs: +5% price, 5% slower.
- Sides: **Folding outriggers**. Stand still and they drop: the gun stops kicking and hits a fifth harder. In a fight: it takes a moment to pull them in again. Costs: +5% price, 5% slower.

#### Abilities

- **Aster Mend** (signature): Channel, Short cooldown, key Q. Stay still and watch through one enemy, then jump your view to another enemy close to the first, and on to the next, to walk your sight down their line.
- **Spawn a decoy**: Active, Medium cooldown, key R. Send out a copy of yourself that marks whoever shoots it, so your team sees them for a few seconds.

#### Team play

Spotter: Use what the borrowed view lights up at once: call targets, time your push and aim at what you could not see before.

#### How it plays

- As the player: Get somewhere safe before you look: your body stays still and your screen is elsewhere while the view lasts. Make a fake when you need the enemy's eyes off you, and use that moment to flank or get away.
- Facing it: An eye icon and a low hum tell you your sight is being borrowed: you can still move, shoot and use every ability.
- For teammates: Keep a guard near the watcher, or make sure nobody can reach them, because they cannot leave without dropping the view.
- What others see: An eye symbol floats over a watching unit's body, so an enemy who finds it knows what it is doing.
- Controls: LMB Laser, RMB Sonic, Q Aster Mend, R Spawn a decoy

#### Strong against

- Transport (role): Watching through a transport shows where its riders are about to get out.
- Artillery / siege (role): Watching through a far gun shows where it sits and what it is aiming at.
- Lay mines (ability): Watch the one who plants traps and your team can learn where they go.
- Marksman / overwatch (role): A careful shot spent on a fake is one that misses the real target.
- Medium (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Fast or more (speed): A fast unit reaches the still watcher before they can drop the view and get away.
- Cloak (ability): The watcher's mind is on a far-off enemy, so a hidden attacker can walk right up to the still body.
- Lobbed (delivery): Grenades and shells can be dropped on a watcher who stays put behind cover.
- Detector (sensor): A detector tells its fakes from real units, so they draw no fire.
- Reveal an area (ability): A scan over the area shows which units are real.

#### Strengths

- Borrow enemy sight (ability): Sees far beyond its own sight through the eyes of an enemy, and passes the view to its team. Paid for by: Borrow enemy sight (ability).
- Spawn a decoy (ability): An enemy who shoots its fake is marked for a moment and gives away where they are. Paid for by: Spawn a decoy (ability).
- Sonic (weapon): Its waves roll through one enemy into the friends behind. Paid for by: Sonic (weapon).
- Anti-air (weapon trait): Aircraft overhead are no longer safe from you. Paid for by: Anti-air (weapon trait).

#### Weaknesses

- Borrow enemy sight (ability): Has to stay still while it looks, so anyone who finds it has an easy target.
- Spawn a decoy (ability): A scan or a detector tells its fakes from real units without a shot, and then nobody gets marked.
- Sonic (weapon): The waves push enemies away, sometimes right out of your reach.
- Anti-air (weapon trait): Enemy pilots often make getting rid of you their first job.

#### Balance hints

Cost Very high, power 3 of 10, complexity 6 of 10, 3 keys. Without its parts: cost High, power 2.

#### Counterplay

- Find the watcher: they cannot move while they look, so hunt down where they are hiding and shoot.
- Once you know you are watched, change your plan: the view shows only what you can see, so your next move can still surprise them.
- Test it with a few shots from far off, then move: a fake is frail and never answers like the real thing.

#### Inspiration

- Patterns: `borrow-enemy-sight`, `spawn-decoy`
- Source units: `uaw.masari.seer`

### Willow Current

An Empire scouting walking tank with a cannon, a rifle and a second turret with a pulse gun. The cannon shoves them together, right where Swallow Moat (Q) hurts most.

*A medium Empire walker: On Q, link to a teammate with a sticky strand that stings a little and slows every enemy who touches it, so your team can catch them.*

Walker / mech · T1 · Empire · role: Scout / recon · spice 2 · seed `empire-t1-6`

#### Body

- Moves: Many legs (Pivot (tank controls)), Very fast speed; Amphibious
- Body: Hull with turret, Medium; Crewed machine; Open
- Armour: Light (Evasive, Self-repair)
- Sensors: Long sight
- Crew: Solo
- On death: Bail out

#### Weapons

- Main: Cannon, Explosive damage, Projectile, Medium range, Auto-target mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Charge-up; fired from the Driver / pilot seat
- Second: Small arms, Kinetic damage, Hitscan, Medium range, Auto-target mount; hits Infantry, Ground vehicles, Low air, Structures; fired from the Driver / pilot seat

#### Parts

- Main gun: **One heavy shell**. One big shell that knocks light vehicles sideways, then a long reload. In a fight: miss, and you have nothing for three seconds.
- Head: **Second turret with a pulse gun** (fires by itself). Picks the enemy you are not aiming at and shoots that one. In a fight: slow to turn, and heavy. Costs: +20% price, 10% slower.
- Chest: **Probe arm**. Feels around corners: what stands behind the next wall shows as an outline. In a fight: reaches one wall deep and no further. Costs: +5% price.
- Back: **Field generator**. Stand still and a dome of light covers you and two teammates. In a fight: goes out the moment you fire the main gun. Costs: +15% price, 5% slower.
- Inside: **Trophy hooks**. Hang a piece of each kill on the hull. Every piece blocks one small hit. In a fight: you lose them all with the hull. Costs: +5% price.
- Inside: **Shell press**. Presses a heavy shell from every wreck you drive over. In a fight: holds two. The third is wasted. Costs: +5% price.
- All parts together: +50% price, 15% slower.

#### How the parts work together

- The cannon shoves them together, right where Swallow Moat (Q) hurts most.
- Swallow Moat (Q) wears them down while the rifle chips at the armour.
- The shell press makes the wrecks, and the trophy hooks live off them.
- The probe arm finds them first, and the second turret reaches them behind a wall.

#### One fight

1. Find them with the probe arm before they find you.
2. Make the one shot of the cannon count.
3. Then use Swallow Moat (Q) to make that ground yours.
4. Leave Swallow Moat (Q) between you and them.

#### At the first rank, choose one

- Head: **Heat sinks**. The gun cools twice as fast, so you fire in longer bursts. In a fight: they glow, and heat-seeking shots prefer them. Costs: +10% price.
- Legs and feet: **Stilt legs**. You stand high enough to shoot over teammates, and they can shelter under you. In a fight: knock out a leg and you fall over. Costs: +5% price, 5% slower.

#### Abilities

- **Swallow Moat** (signature): Toggle / mode switch, Spammable cooldown, key Q. On Q, link to a teammate with a sticky strand that stings a little and slows every enemy who touches it, so your team can catch them.
- **Block abilities**: Passive. Your weapon's hits block the target's abilities for a moment.

#### Team play

Setup and finisher: Call out where your lines lie, so your team can chase, knock or lure enemies into them.

#### How it plays

- As the player: Think in lines: stand so that the strand from you to its far end cuts the way your enemy wants to go. Your block shuts off enemy abilities for a time; the skill is landing it just before your team strikes.
- Facing it: Bright lines show where it hurts: go round them or get back out, and break the link by taking down whatever holds one end.
- For teammates: Guard the far end of each line, since breaking it ends the damage.
- What others see: Each strand is a bright line in team colour, thick enough to read from above, that sparks where an enemy touches it.
- Controls: LMB Cannon, RMB Small arms, Q Swallow Moat

#### Strong against

- Fast or more (speed): Quick units that run through a strand are slowed where your team can reach them.
- Short or less (range): Short-range attackers have to come through the strands to reach you.
- Mobility (ability type): A unit that gets away with an ability on a key finds that key locked and is stuck in the fight.
- Defence (ability type): A unit that stays alive with an ability on a key can't use it for a while.
- Support (role): For a while, healers and casters can't use the keys that keep their team going.

#### Countered by

- Splash (weapon trait): A short line keeps its two ends close together, so one blast can hurt both.
- Long or more (range): Long-range units can pick off an end without ever touching a line.
- Become invulnerable (ability): Phasing out or turning immune sheds the block or keeps it from landing.
- Kinetic (damage): This kind of damage works well against this unit's armour, shields or body.
- Explosive (damage): This kind of damage works well against this unit's armour, shields or body.

#### Strengths

- Web between allies (ability): It turns the ground between you and its far end into a hazard that enemies must cross or go round. Paid for by: Web between allies (ability).
- Block abilities (ability): Shuts off enemy abilities for a time so the team can finish the target. Paid for by: Block abilities (ability).
- Amphibious (movement trait): Water that others must walk around becomes your way in. Paid for by: Amphibious (movement trait).

#### Weaknesses

- Web between allies (ability): It needs a partner close by, and players who stay together are easy for blasts to hit.
- Block abilities (ability): Leaves enemy weapons alone, so a target with a strong gun still fights back, and units with few abilities lose little.
- Light (armour): Drawn out shootouts rarely end well for you.
- Amphibious (movement trait): Out on the water there is nowhere to duck for cover.

#### Balance hints

Cost Low, power 6 of 10, complexity 4 of 10, 2 keys. Without its parts: cost Very low, power 5.

#### Counterplay

- Break one end: a line dies with whoever or whatever holds it.
- Blast the ends: the shorter the line, the easier one blast hurts both.
- Keep your distance from the blocker: the block has to land on you first.

#### Inspiration

- Patterns: `web-between-allies`, `block-abilities`
- Source units: `cnc4.nod.spider-tank`

### Heron Grace

An Empire raiding mech with a set of blades, a machine gun and a shoulder flak gun. The second head shows you where they are, and Hare Breaker (Q) only needs a clear line.

*A medium Empire walker: The kill is a long finishing move that locks both units in place; if the attacker is killed before the blow lands*

Walker / mech · T2 · Empire · role: Raider / flanker, Anti-infantry (also) · spice 3 · seed `empire-t2-35`

#### Body

- Moves: Two legs (Pivot (tank controls)), Fast speed; Amphibious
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
- Inside: **Gyro core**. Pushes, pulls and blasts no longer move you. In a fight: a flash of electricity stops it for a while. Costs: +10% price.
- All parts together: +50% price, 20% slower.

#### How the parts work together

- The second head shows you where they are, and Hare Breaker (Q) only needs a clear line.
- The gyro core takes the hits on the way in, so the blades get there.
- Whoever rushes you while you use the field generator gets thrown back by the dozer blade.
- The shoulder flak gun covers the ground around you while the field generator needs your attention.

#### One fight

1. Find them with the second head before they find you.
2. Go through them with the blades, not up to them.
3. Then use Hare Breaker (Q) for the big hit.
4. Throw them off with the dozer blade and back away.

#### At the first rank, choose one

- Shoulders: **Cage bars**. Rockets and thrown charges go off too early and do half damage. In a fight: bullets and beams pass straight through. Costs: +5% price, 5% slower.
- Head: **Drone pad**. A small drone circles you and points at the nearest hidden enemy. In a fight: one stray shot takes it down for twenty seconds. Costs: +10% price.

#### What it cannot do

- It does nothing for its team, so catch it when the team is far away.

#### Abilities

- **Hare Breaker** (signature): Active, Medium cooldown, key Q. The kill is a long finishing move that locks both units in place; if the attacker is killed before the blow lands, the victim walks away unhurt.
- **Spawn a decoy**: Active, Short cooldown, key R. On R, send a copy of yourself running to a spot you choose. It waits there until it is broken or fades.

#### Team play

Setup and finisher: Set up the kill for it: pin, slow or scatter enemies so that a target is left on its own.

#### How it plays

- As the player: You pick prey, not fights: your strike kills outright only the right target at the right moment. Make a fake when you need the enemy's eyes off you, and use that moment to flank or get away.
- Facing it: If you are its prey, a distinct sound and a 'hunted' marker warn you once it commits to you, so turn, back into your teammates or shoot it. The lunge has a readable tell and can be sidestepped, and damage or knockback during the wind-up cancels it.
- For teammates: Guard it as it lines up its strike and just after, when the victim's friends turn on it.
- What others see: Targets the strike would kill glow in the hunter's colour on the hunter's screen when they are within reach.
- Controls: LMB Melee weapon, RMB Machine gun, Q Hare Breaker, R Spawn a decoy

#### Strong against

- Infantry (class): Can kill soldiers outright, so even the toughest infantry can fall to a single strike.
- Marksman / overwatch (role): A careful shot spent on a fake is one that misses the real target.
- Artillery / siege (role): Long guns pick targets far off, where a fake is hardest to tell from the real thing.
- Unarmoured (armour): Its weapons deal damage that is strong against this armour.
- Light (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Small arms (weapon): Fast-firing rifles in a group can shoot the hunter down before it reaches anyone.
- Tank / ground vehicle (class): Machines are not its prey, so they ignore the strike and can kill the hunter.
- Detector (sensor): A detector tells its fakes from real units, so they draw no fire.
- Reveal an area (ability): A scan over the area shows which units are real.
- Splash (weapon trait): Area damage clears fakes and real units alike, with no need to tell them apart.

#### Strengths

- Infantry (can hit): Its strike can kill a soldier outright, whatever their health or armour. Paid for by: Execute one kind of target (ability).
- Spawn a decoy (ability): Its fakes draw fire and attention, so the enemy cannot be sure what is real. Paid for by: Spawn a decoy (ability).
- Fast (speed): Fights that turn sour are easy to leave before they finish you. Paid for by: Fast (speed).

#### Weaknesses

- Execute one kind of target (ability): The strike works only on one kind of target and only up close; against anything else it is useless.
- Execute one kind of target (ability): Stands locked in a long finishing move, and if it dies before the blow lands, the victim survives.
- Spawn a decoy (ability): The fakes do little or no harm and break easily, so an enemy who checks them loses little.
- Fast (speed): Racing ahead of your team leaves you alone when trouble comes.

#### Balance hints

Cost Medium, power 4 of 10, complexity 6 of 10, 3 keys. Without its parts: cost Low, power 3.

#### Counterplay

- Shoot it before it strikes: turn the whole group's fire on it the moment it shows itself, so it never gets its chance.
- Stay together: it takes one victim at a time, and the victim's friends can turn on it right after its strike.
- Test it with a few shots from far off, then move: a fake is frail and never answers like the real thing.

#### Inspiration

- Patterns: `execute-target`, `spawn-decoy`
- Source units: `ra1.soviet.attack-dog`, `supcom.aeon.galactic-colossus`, `tempest-rising.dynasty.voltaic-tank`

### Pine Mist

A small Empire scouting robot with a set of blades and a paired plasma gun. The signal relay finds them first, and Gale Mend (Q) reaches them behind a wall.

*A small Empire drone: A short sweep in a wide cone ahead of you, through walls, that highlights everyone it finds for a moment.*

Drone / support · T3 · Empire · role: Scout / recon · spice 3 · seed `empire-t3-26~2`

#### Body

- Moves: Tracks (Pivot (tank controls)), Medium speed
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
- Beside the gun: **Paired plasma gun** (fires by itself). A second gun that repeats your last shot half a second later. In a fight: it repeats your misses too. Costs: +10% price, 5% slower.
- Front: **Glare lamps**. Whoever you shine on shows up for your whole team, and can't see past the light. In a fight: the light gives you away at any distance. Costs: +5% price.
- Rear: **Signal relay**. Teammates in reach share what they see through you. In a fight: cut off by smoke. Costs: +5% price.
- Motors: **Magnet feet**. Stick to walls and hulls, also to the enemy's. In a fight: they can brush you off against a wall. Costs: +5% price, 5% slower.
- Core: **Black box**. Whoever destroys you stays visible to your team for half a minute. In a fight: it only works once you are gone. Costs: +5% price.
- All parts together: +30% price, 10% slower.

#### How the parts work together

- The signal relay finds them first, and Gale Mend (Q) reaches them behind a wall.
- The magnet feet hide the last stretch, so the blades start at arm's length.
- Gale Mend (Q) shows you where they are, and the paired plasma gun only needs a clear line.
- The glare lamps slow them down just enough for the paired plasma gun to hit.

#### One fight

1. Get close behind the magnet feet before anyone looks your way.
2. Go through them with the blades, not up to them.
3. Then use Gale Mend (Q) so everyone sees what is left.
4. There is no way out. Win it, or do not start it.

#### At the first rank, choose one

- Top: **Loudspeaker**. Teammates close by reload faster as long as you keep firing. In a fight: your position shows on the enemy map while it plays. Costs: +5% price.
- Front: **Folding gun shield**. Stand still for a second and two plates fold out in front of you. In a fight: your back stays bare, and the plates fold in when you move. Costs: +5% price, 5% slower.

#### What it cannot do

- Its reach is short. Stay two houses away.
- It can't touch anything that flies.

#### Abilities

- **Gale Mend** (signature): Active, Long cooldown, key Q. A short sweep in a wide cone ahead of you, through walls, that highlights everyone it finds for a moment.
- **A shield that absorbs damage**: Active, Medium cooldown, key R. On R, wrap the teammate under the cursor in a shield for a few seconds, to save them from a burst or let them finish what they started.
- **Execute one kind of target**: Triggered. Its close-range strike kills a soldier outright but can't hit anything else.

#### Team play

Setup and finisher: The scanner finds targets for snipers, artillery and called strikes beyond their own sight.

#### How it plays

- As the player: Scan when your team needs eyes: before a push, when a flank has gone quiet, or when a hidden enemy is about. Press R to raise the shield just before the big hit lands: too early and it is waited out or shot away, too late and it saves nothing. You pick prey, not fights: your strike kills outright only the right target at the right moment.
- Facing it: A visible pulse or sweeping ring and a sound tell you that you have been revealed; you have a few seconds before the enemy team reacts. Something is clinging to you: hold F to throw it off.
- For teammates: The scan is the team's answer to enemies that hide, so act on it while it shows them.
- What others see: A team-coloured pulse or sweep shows the scan going out, visible to both teams.
- Controls: LMB Melee weapon, RMB Melee weapon, Q Gale Mend, R A shield that absorbs damage

#### Strong against

- Stealth (sensor): Stealthy units are shown to the whole team for as long as the reveal lasts.
- Cloak (ability): Cloaked units inside the scan are uncovered for the team.
- Burrow or submerge (ability): Burrowed or submerged units inside the scan are uncovered for the team.
- Shroud an area (ability): A scan lights up what hides under a shroud field, at least for a moment.
- Marksman / overwatch (role): A shield up in time eats a sniper's one big shot.

#### Countered by

- Fast or more (speed): Fast units are out of the scanned area before the team can act on what it showed.
- Heavy or more (armour): A head-on armoured push does not rely on hiding, so the scan has little to uncover.
- Shield-breaker (weapon trait): Weapons made to break shields strip the shield in a fraction of the time.
- Damage over time (weapon trait): Lingering damage eats into the shield and goes on after it is gone.
- Small arms (weapon): Fast-firing rifles in a group can shoot the hunter down before it reaches anyone.

#### Strengths

- Scout / recon (role): Finds hidden enemies and targets for the team beyond its own sight. Paid for by: Reveal an area (ability).
- A shield that absorbs damage (ability): It can put the shield on a teammate, saving them from a burst that would have killed them. Paid for by: A shield that absorbs damage (ability).
- Infantry (can hit): Its strike can kill a soldier outright, whatever their health or armour. Paid for by: Execute one kind of target (ability).
- Detector (sensor): Hidden and disguised enemies near you are exposed to your whole team. Paid for by: Detector (sensor).

#### Weaknesses

- Reveal an area (ability): Information only: the scan deals no damage, so it is wasted unless the team acts on it.
- A shield that absorbs damage (ability): The shield holds only so much for only so long, and while it recharges there is nothing in the way.
- Execute one kind of target (ability): The strike works only on one kind of target and only up close; against anything else it is useless.
- Detector (sensor): To reveal anyone you must get close to where they wait.

#### Balance hints

Cost Medium, power 4 of 10, complexity 5 of 10, 3 keys. Without its parts: cost Medium, power 3.

#### Counterplay

- A scan does no damage by itself: get into hard cover or move before their team can act on it.
- Hunt the unit that scans: with it gone, their team gets no new scans.
- Stop firing into it: a shield holds only so much for only so long, so wait it out and spend your burst once it is gone.
- Shoot it before it strikes: turn the whole group's fire on it the moment it shows itself, so it never gets its chance.

#### Inspiration

- Patterns: `reveal-area`, `raise-shield`, `execute-target`
- Source units: `ra1.allied.spy`, `sc2.protoss.oracle`

## One wild card per flavour

Spice 5. The flavour was chosen, and something in the workshop: the first has eight parts, the second three extra guns
of which you fire two yourself, and the third seven parts that match as well as they can.

### Hail-3

A small Soviet spider drone that clears out soldiers with a set of blades, a paired machine gun, side tesla coils and a sting. You never stand still. The faster you go, the less each hit does.

*A small Soviet drone: Keep a beam on the target until the strike lands; it is called off if you let go, are stunned or die, and you cannot fire meanwhile.*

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

- Main gun: **Bites and holds**. Grips one target. As long as you hold on, neither of you moves. In a fight: neither of you moves.
- Beside the gun: **Paired machine gun** (fires by itself). A second gun that repeats your last shot half a second later. In a fight: it repeats your misses too. Costs: +10% price, 5% slower.
- Top: **Blinker lamp**. Flickers so fast that homing shots lose you. In a fight: hurts the eyes of teammates who stand too close. Costs: +5% price.
- Front: **Search eye**. One bright eye: what it looks at for a second stays marked. In a fight: the eye is a weak spot. Costs: +5% price.
- Rim: **Side tesla coils** (fires by itself). Fire outwards while you circle a target. In a fight: nothing happens when you hang still. Costs: +10% price, 5% slower.
- Rear: **Sting** (fires by itself). Pokes the first enemy that touches you. In a fight: one poke every eight seconds. Costs: +5% price.
- Motors: **Burst motor**. The first second after standing still is twice as fast. In a fight: you have to stand still for it. Costs: +5% price.
- Core: **Step memory**. Along a path you walked before you go a third faster. In a fight: predictable: they can put a mine on it. Costs: +5% price.
- Core: **Overflow valve**. Take three hits in two seconds and steam blasts everyone away from you. In a fight: then it needs half a minute. Costs: +5% price.
- Breaks a rule: **Can't stop**. You never stand still. The faster you go, the less each hit does. In a fight: you can't wait, hide or guard anything. Costs: +5% price.
- All parts together: +55% price, 10% slower.

#### How the parts work together

- The blades keep them inside the spot that Rivet Wall (Q) covers.
- The endless run shoves them together, right where Rivet Wall (Q) hurts most.
- The blinker lamp hides the last stretch, so the side tesla coils start at arm's length.
- The sting slows them down just enough for the search eye to hit.

#### One fight

1. Get close behind the blinker lamp before anyone looks your way.
2. Go through them with the blades, not up to them.
3. Then use Rivet Wall (Q) to make that ground yours.
4. Leave on the endless run, before they reload.

#### At the first rank, choose one

- Rear: **Cable drum**. Unrolls a tripwire between you and the last corner. Wheels and legs get tangled in it. In a fight: one cable at a time. Costs: +5% price.
- Front: **Folding gun shield**. Stand still for a second and two plates fold out in front of you. In a fight: your back stays bare, and the plates fold in when you move. Costs: +5% price, 5% slower.

#### What it cannot do

- Its reach is short. Stay two houses away.
- It can't touch anything that flies.
- It does nothing for its team, so catch it when the team is far away.

#### Abilities

- **Rivet Wall** (signature): Channel, Medium cooldown, key Q. Keep a beam on the target until the strike lands; it is called off if you let go, are stunned or die, and you cannot fire meanwhile.
- **Draw fire**: Active, Long cooldown, key R. On R, enemies around you are marked for a few seconds: they do full damage to you and much less to everyone else.
- **Slam the ground**: Active, Short cooldown, key Shift. Slam the ground: every enemy in the ring around you is hurt and shoved away from you.
- **Fortify on death**: Triggered. A lethal blow turns it into a helpless shell, and it comes back if the shell survives a few seconds. It returns whole or with the health the shell has left, and the cooldown is long.

#### Team play

Needs an escort: A teammate's stun, slow or pull keeps enemies in the circle until impact.

#### How it plays

- As the player: Press Q, mark the target spot and confirm; the strike lands there after a set delay. Press R when a teammate is in trouble: for a few seconds the fire meant for them hurts them less or comes to you. Get in among several enemies on the ground, then slam: the ring hits all of them at once, and you do not have to aim. Where you fall matters, because what is left stays there: when you are nearly gone, pick your spot.
- Facing it: A warning appears at the spot with a rising sound; leave it or get behind hard cover. Something is clinging to you: hold F to throw it off.
- For teammates: Spotters matter: a scout or a reveal finds targets beyond the caster's own sight.
- What others see: A team-coloured marker on the ground at the target that both teams see, with a shrinking ring or countdown and a rising sound.
- Controls: LMB Melee weapon, Q Rivet Wall, R Draw fire, Shift Slam the ground

#### Strong against

- Structures (target): Buildings, turrets and deployables cannot dodge the strike.
- Deploy / anchor (movement trait): Deployed units cannot pack up and leave before impact.
- Slow or less (speed): Slow units cannot clear the marked area in time.
- Marksman / overwatch (role): A marksman picking off weak teammates finds that those shots hardly hurt while the call lasts.
- Squad (crew): Soldiers who move as a group stand inside one ring together, and all of them are hit.

#### Countered by

- Fast or more (speed): Fast units are out of the circle long before impact and can close on the caster.
- Raider / flanker (role): Flankers reach the caster while it is busy aiming at a far target.
- Long or more (range): Long-range enemies stand outside its call and shoot whom they like.
- Deal damage as a share of health (ability): Damage that takes a share of its health makes soaking up fire a bad bargain.
- Aircraft (class): Fliers feel nothing of the wave and can shoot from above it all day.

#### Strengths

- Bombard an area (ability): Lands a heavy hit on a chosen spot, hard enough to clear a point or wreck a deployed vehicle. Paid for by: Bombard an area (ability).
- Draw fire (ability): For a few seconds it takes the heat off its teammates, who can shoot, heal or get away. Paid for by: Draw fire (ability).
- Slam the ground (ability): Hits every enemy on the ground around it at once, with no need to aim. Paid for by: Slam the ground (ability).
- Fortify on death (ability): Comes back from a lethal blow if its shell survives a few seconds. Paid for by: Fortify on death (ability).

#### Weaknesses

- Bombard an area (ability): The strike lands only after a warning, so alert, mobile enemies step out of it; it pays off mostly on slow or stationary targets.
- Bombard an area (ability): It must stand exposed and hold the beam until impact, unable to fight, and the strike is lost if it is interrupted.
- Draw fire (ability): It asks to be shot at, and afterwards it has to recharge while the enemies are still close.
- Slam the ground (ability): The ring starts right under it, so it has to get in among the enemy before the slam does anything.
- Fortify on death (ability): Helpless in the shell, so enemies who keep shooting finish it, and the long cooldown means the next death is final.

#### Balance hints

Cost Very high, power 8 of 10, complexity 7 of 10, 3 keys. Without its parts: cost High, power 4.

#### Counterplay

- Watch for the warning and leave the marked area before impact.
- Keep moving and spread out; strikes punish stationary and clumped targets.
- Wait it out: it lasts only a few seconds, so step out of reach or hold your fire, then pick your targets again.
- Stay out of its reach: the ring has a fixed edge, and nothing beyond that edge is touched.
- Plan past the first kill: the wreck or shell it leaves has health of its own, so be ready to keep shooting after it falls.

#### Inspiration

- Patterns: `bombard-area`, `draw-fire`, `ground-slam`, `fortify-on-death`
- Source units: `iron-harvest.rusviet.nakovalnya`, `supcom.cybran.plan-b`, `uaw.hierarchy.orlok-the-eternal`

### Aster A2

A small Allied support soldier with a laser, a missile launcher, an under-barrel freeze ray, a helmet sound cannon and a backpack tesla coil. You can never take more than one hit. Each kill gives you one more.

*A small Allied soldier: On Q, tag one enemy under the cursor: your team sees it and hits it harder until the tag runs out.*

Infantry · T3 · Allies · role: Support · spice 5 · seed `allied-wild-38`

#### Body

- Moves: Jetpack / wings (Strafe), Fast speed
- Body: Humanoid, Small; Organic; Open
- Armour: Unarmoured (Weak point)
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

- Parhelion Aid (Q) shows you where they are, and the laser only needs a clear line.
- The missiles make the wrecks, and the last hit lives off them.
- Parhelion Aid (Q) finds them first, and the shoulder camera reaches them behind a wall.
- The under-barrel freeze ray slows them down just enough for the helmet sound cannon to hit.

#### One fight

1. Let the last hit carry you in before they can set up.
2. Open up with the laser and keep it on them.
3. Then use Parhelion Aid (Q) so everyone sees what is left.
4. Leave on the spike boots, before they reload.

#### At the first rank, choose one

- Backpack: **Shell carrier**. Stand next to a teammate's gun and it reloads twice as fast. In a fight: it goes off when you burn. Costs: +5% price, 5% slower.
- Shoulders: **Forearm shield**. Raise your arm while you run and bullets from the front glance off. In a fight: you can't shoot with that arm up. Costs: +5% price, 5% slower.

#### What it cannot do

- Nothing on it stops a hit. Whoever shoots first wins.

#### Abilities

- **Parhelion Aid** (signature): Active, Long cooldown, key Q. On Q, tag one enemy under the cursor: your team sees it and hits it harder until the tag runs out.
- **Resupply allies**: Active, Medium cooldown, key R. Drop a crate or pack that lies on the ground for a while and refills everyone standing near it.
- **Heal from a harmful effect**: Passive. While a poison or other lingering damage is on it, it regains health instead of losing it, for as long as the effect lasts.

#### Team play

Setup and finisher: Shoot the marked enemy first; the bonus is wasted on anyone else.

#### How it plays

- As the player: Tag an enemy your team is about to shoot: the mark pays off most when everyone hits it at once. Press R to resupply teammates: they get back ammo and charges they have used up. Some harm heals you instead: know what feeds you, use it, and stay wary of everything else.
- Facing it: A bright mark over you means the whole other team sees you as the target: get into cover or break away until it fades.
- For teammates: Protect the marker and leave them a clear line of sight, so they can tag the next one.
- What others see: A bright icon and outline over the marked enemy in the marking team's colour, with a short sound for both sides.
- Controls: LMB Laser, RMB Guided missiles, Q Parhelion Aid, R Resupply allies

#### Strong against

- Heavy or more (armour): A tagged heavy target takes more from every hit, so a whole team can bring it down.
- Damage over time (weapon trait): Weapons that poison or burn it over time heal it for as long as the effect lasts.
- Medium (armour): Its weapons deal damage that is strong against this armour.
- Heavy (armour): Its weapons deal damage that is strong against this armour.
- Super-heavy (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Stealth (sensor): Stealthy enemies are hard to pick out, so they can close in without being tagged.
- Fast or more (speed): A fast enemy gets into cover before the team can focus the tag.
- Lay smoke (ability): Smoke cuts the sight a tag needs and hides the target from the team's guns.
- Raider / flanker (role): Fast flankers get to the source of supply behind the line and cut the refills off.
- Artillery / siege (role): From beyond the fight, artillery can shell the spot where the supplies are handed out.

#### Strengths

- Mark a target (ability): Tagging one enemy makes every teammate's hits on it count for more. Paid for by: Mark a target (ability).
- Support (role): Keeps teammates' ammo and charges topped up at the front, so they need not go back to base. Paid for by: Resupply allies (ability).
- Heal from a harmful effect (ability): Some harm that would hurt or slow another unit gives it health back instead. Paid for by: Heal from a harmful effect (ability).
- Guided missiles (weapon): Dodging will not save anyone once your missile is on its way. Paid for by: Guided missiles (weapon).

#### Weaknesses

- Mark a target (ability): The tag does little harm by itself and is wasted if nobody shoots the marked enemy.
- Resupply allies (ability): Its supply is held back by a stock, a cooldown or a single spot, and enemies who get to it stop the refills for everyone.
- Heal from a harmful effect (ability): The healing has a limit, and damage it doesn't feed on hits it normally.
- Guided missiles (weapon): A crowd closing in is more than single missiles can handle.

#### Balance hints

Cost Very high, power 7 of 10, complexity 5 of 10, 3 keys. Without its parts: cost High, power 4.

#### Counterplay

- Break away and get into cover until the tag is gone, before the whole team can focus you.
- Rush or pick off the marker: with it gone, no new tags go up.
- Kill the supplier or cut off its supplies, and the teammates it feeds soon run dry.
- When you see it heal, take away what feeds it: stop that attack, or fight it somewhere else.

#### Inspiration

- Patterns: `mark-target`, `resupply-allies`, `heal-from-debuff`
- Source units: `sc2.terran.raven`

### Bamboo Patience

An Empire breakthrough walking launcher with a shotgun, a set of blades, a chest plasma gun and a rear charge launcher. Enemy shots nearby bend towards you instead of your team.

*A medium Empire walker: Each capture costs the controller something large, such as its whole shield or a long rest, so it must be protected after every take.*

Walker / mech · T3 · Empire · role: Frontline assault · spice 5 · seed `empire-wild-23`

#### Body

- Moves: Many legs (Pivot (tank controls)), Very slow speed; Amphibious, Climb
- Body: Launcher rack, Medium; Crewed machine; Open
- Armour: Medium (Interceptor, Single health bar)
- Sensors: Short sight
- Crew: Solo
- On death: Pilot eject

#### Weapons

- Main: Shotgun, Kinetic damage, Hitscan, Short range, Free aim mount; hits Infantry, Ground vehicles, Low air, Structures; fired from the Driver / pilot seat
- Second: Melee weapon, Melee damage, Melee, Melee range, Free aim mount; hits Infantry, Ground vehicles, Structures; traits: Homing; fired from the Driver / pilot seat

#### Parts

- Main gun: **Wide close, narrow far**. A wide fan when you move, a long thin jet when you stand still. In a fight: in between it does neither well.
- Head: **Blinker lamp**. Flickers so fast that homing shots lose you. In a fight: hurts the eyes of teammates who stand too close. Costs: +5% price.
- Chest: **Chest plasma gun** (fires by itself). Goes off by itself when someone gets within arm's length. In a fight: then it needs ten seconds. Costs: +10% price.
- Shoulders: **Blast bricks**. Bricks blow outwards when a shell hits them. The shell fizzles, and anyone beside you is thrown back. In a fight: your own infantry should not walk next to you. Costs: +10% price, 5% slower.
- Back: **Rear charge launcher** (fires by itself). A small turret that watches your back and shoots at chasers. In a fight: it only turns through the rear half. Costs: +10% price, 5% slower.
- Legs and feet: **Spiked soles**. Anything you step over keeps limping for a while. In a fight: they tear up the ground, so your path stays visible. Costs: +5% price, 5% slower.
- Inside: **Trophy hooks**. Hang a piece of each kill on the hull. Every piece blocks one small hit. In a fight: you lose them all with the hull. Costs: +5% price.
- Inside: **Shell press**. Presses a heavy shell from every wreck you drive over. In a fight: holds two. The third is wasted. Costs: +5% price.
- Breaks a rule: **Pulls shells in**. Enemy shots nearby bend towards you instead of your team. In a fight: all of them. Costs: +15% price, 5% slower.
- All parts together: +65% price, 20% slower.

#### How the parts work together

- The shell magnet keeps you alive while Constancy Turn (Q) keeps you busy.
- Whoever rushes you while you use Constancy Turn (Q) gets thrown back by the shotgun.
- The blades make the wrecks, and the shell press lives off them.
- The blast bricks shove them together, right where the spiked soles hurt most.

#### One fight

1. Get close behind the blinker lamp before anyone looks your way.
2. Sweep the shotgun across the whole group.
3. Then let Constancy Turn (Q) finish the work.
4. Throw them off with the blast bricks and back away.

#### At the first rank, choose one

- Inside: **Overflow valve**. Take three hits in two seconds and steam blasts everyone away from you. In a fight: then it needs half a minute. Costs: +5% price.
- Back: **Anchor cable**. Fires a hook into the nearest wall by itself when you fall or get pushed. In a fight: someone can cut the cable. Costs: +5% price.

#### What it cannot do

- Its reach is short. Stay two houses away.
- It is slow. Make it come to you, then go around.

#### Abilities

- **Constancy Turn** (signature): Channel, Medium cooldown, key Q. Each capture costs the controller something large, such as its whole shield or a long rest, so it must be protected after every take.
- **Become invulnerable**: Active, Short cooldown, key R. Encase yourself: no moving, firing or abilities, but nothing hurts you and you heal and shed status effects; you can break out early, and the shell blocks sight both ways, so healers can't reach you either.

#### Team play

Setup and finisher: Escort the controller: pull or stun the enemy that it wants, and keep the rest of the crowd off it.

#### How it plays

- As the player: You turn enemies against their own side: your worth is what you take. Press R at the right moment: when the enemy commits its burst, or to buy the seconds your teammates need to arrive.
- Facing it: Get out of the controller's reach, or burst it down before it takes you. Hold F to struggle free; the bar fills faster while your team hurts the controller. If your unit has a crew, you can also hold X to bail out and deny the gun.
- For teammates: Attack while a captive fights for you: the enemy then has one of its own guns turned against it.
- What others see: A pulsing link line in the controller's colour from controller to victim, readable from above.
- Controls: LMB Shotgun, RMB Melee weapon, Q Constancy Turn, R Become invulnerable

#### Strong against

- Tank / ground vehicle (class): A heavy vehicle in the middle of its escort is the best prize: its gun turns on its own side.
- Heavy or more (armour): Armour does not stop the takeover, so the toughest units are as easy to take as the weakest.
- Bombard an area (ability): A bombardment gives warning, so it can get its protection up or get clear before the strike lands.
- Unarmoured (armour): Its weapons deal damage that is strong against this armour.
- Light (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Uncrewed machine (nature): Crewless machines cannot be mind-controlled, so they can hunt the controller freely.
- Aircraft (class): Fliers can stay out of its reach and pick off the controller.
- Long or more (range): Long-range fire can kill the controller from outside its reach.
- Silence / disarm (weapon trait): Silenced before it starts, it can't put up its protection at all.
- Knockback (weapon trait): Knockback still moves a protected unit, pushing it out of position or away from its protector.

#### Strengths

- Take control (ability): Turns an enemy's own weapon against its team for a few seconds, so the enemy's best gun becomes its problem. Paid for by: Take control (ability).
- Become invulnerable (ability): For a few seconds nothing can hurt the protected unit, so it rides out a burst or keeps a push alive. Paid for by: Become invulnerable (ability).
- Interceptor (armour model): Incoming missiles and rockets often never reach you. Paid for by: Interceptor (armour model).
- Melee weapon (weapon): Get within arm's reach and most targets fall in a few blows. Paid for by: Melee weapon (weapon).

#### Weaknesses

- Take control (ability): Immune targets ignore it, and its death frees whatever it has taken.
- Become invulnerable (ability): Its protection is never free: it costs actions while it lasts or a slump afterwards, and then it has to recharge.
- Interceptor (armour model): Plain gunfire ignores your defence, and a big volley can swamp it.
- Melee weapon (weapon): While you swing at one enemy, the others shoot you in the back.

#### Balance hints

Cost Very high, power 8 of 10, complexity 5 of 10, 3 keys. Without its parts: cost High, power 5.

#### Counterplay

- Kill the controller: its death frees the victim at once.
- Stay out of the controller's range so it can't take you; if it does, struggle free.
- Stop wasting fire and wait it out: back off, reposition and save your burst for the moment it ends.

#### Inspiration

- Patterns: `mind-control`, `become-invulnerable`
- Source units: `pa.shared.commander`, `ra2.yuri.mastermind`, `uaw.novus.vertigo`
