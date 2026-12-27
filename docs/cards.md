# Sample cards

Twelve units, straight out of the card generator: nothing on them was put together by hand. Each one is what the
rules make of one seed: a card, with the parts of the [workshop](workshop-rules.md) on it. Read them to judge whether
the units feel right.

Every weight, count and point behind these cards is a starting value. They will change as the rules are tuned,
and so will the units.

Roll your own: `npm run roll -- --seed <any text>`. Add `--flavour soviet`, `--tier t2`, `--class walker`, `--role scout`, `--spice 4` or `--parts 8` to steer it,
and `--count 5` for five at once.

Rolled on data version `265535f4c51c6aa044062ac955cb2b39f7da1683c2bcb8eef15abc06cda25748` with generator version 0.5.0.

Spice runs from 1 (grounded: common parts that fit the flavour) to 5 (wild: rare mixes).

## The three flavours at each tier

Spice 2 at tier 1 and spice 3 at tiers 2 and 3. The flavour and the tier were chosen; the dice chose the rest. Each unit
has five extra parts, as many as it gets when nobody chooses.

### Bellows-12

A small Soviet powered suit that hunts aircraft with a flamethrower, a machine gun and a shoulder flak gun. The flamethrower covers the ground around you while Piston Bind (Q) needs your attention.

*A small Soviet soldier: Concentrate fire on one enemy to keep it suppressed while the effect lasts.*

Infantry · T1 · Soviets · role: Anti-air, Area denial (also), Anti-infantry (also) · spice 2 · seed `soviet-t1-6~1`

#### Body

- Moves: On foot (Strafe), Slow speed; Amphibious
- Body: Power suit, Small; Organic; Open
- Armour: Unarmoured (Evasive)
- Sensors: Medium sight
- Crew: Solo
- On death: Respawn

#### Weapons

- Main: Flamethrower, Fire damage, Projectile, Short range, Slow turret mount; hits Infantry, Ground vehicles, Structures; traits: Lingering zone, Minimum range, Spin-up; fired from the Driver / pilot seat
- Second: Machine gun, Kinetic damage, Projectile, Medium range, Body aim mount; hits Infantry, Ground vehicles, Low air, High air, Structures; traits: Anti-air; fired from the Driver / pilot seat

#### Parts

- Main gun: **Runs hot**. Glowing barrels do double damage. Glow too long and they lock up. In a fight: you play with the red zone.
- Helmet: **Tall crest**. Teammates who can see your crest hold their aim under fire. In a fight: so do enemies, on you. Costs: +5% price.
- Shoulders: **Shoulder flak gun** (fires by itself). Locks on to what you keep hitting and fires on the third hit. In a fight: you carry the weight on one side. Costs: +10% price, 5% slower.
- Backpack: **Anchor cable**. Fires a hook into the nearest wall by itself when you fall or get pushed. In a fight: someone can cut the cable. Costs: +5% price.
- Boots: **Spring heels**. Jump from a roof and you bounce back up from whoever you land on. In a fight: you land hard when nobody is there. Costs: +5% price.
- Belt: **Folding tripod**. Stand still for a second and the gun hits further and tighter. In a fight: you can only turn a quarter circle. Costs: +5% price, 5% slower.
- All parts together: +30% price, 10% slower.

#### How the parts work together

- The flamethrower covers the ground around you while Piston Bind (Q) needs your attention.
- Piston Bind (Q) slows them down just enough for the machine gun to hit.
- Whoever rushes you while you use the folding tripod gets thrown back by the spring heels.
- The anchor cable holds a target still, so the shoulder flak gun can't miss.

#### One fight

1. Let the anchor cable carry you in before they can set up.
2. Open up with the flamethrower and keep it on them.
3. Then use Piston Bind (Q) and they get slower and worse.
4. Leave on the spring heels, before they reload.

#### At the first rank, choose one

- Belt: **Flare belt**. A flare drops where you were hit from and lights up the shooter. In a fight: it lights you up as well. Costs: +5% price.
- Helmet: **Night visor**. You see people in smoke and in the dark as bright shapes. In a fight: fire and flashes blind you. Costs: +5% price.

#### What it cannot do

- It is slow. Make it come to you, then go around.
- It sees no more than you do: come from the side.

#### Abilities

- **Piston Bind** (signature): Active, Short cooldown, key Q. Concentrate fire on one enemy to keep it suppressed while the effect lasts.

#### Team play

Needs an escort: The gunner holds enemies under fire while teammates flank or throw explosives into them.

#### How it plays

- As the player: Press Q to pour heavy fire where you aim: soldiers caught in it must reach cover or struggle to fight back.
- Facing it: A loud stream of tracers warns you that you are caught in it, so get out early.
- For teammates: Watch the gunner's sides: it is busy while the burst lasts.
- What others see: From above, the fire shows as dense tracers, with a faint tint on the ground under it for as long as it lasts.
- Controls: LMB Flamethrower, RMB Machine gun, Q Piston Bind

#### Strong against

- Infantry (class): Soldiers suffer most under its fire: they must reach cover or struggle to fight back.
- Organic (nature): Its weapons deal damage that works well on this kind of unit.
- Unarmoured (armour): Its weapons deal damage that is strong against this armour.
- Light (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Tank / ground vehicle (class): Vehicles shrug off what holds soldiers down, so armour can drive through the fire.
- Lobbed (delivery): Attacks that need no aim, such as grenades, still land under its fire, and the gunner is busy firing.
- Raider / flanker (role): The shooter is busy in one direction, so a fast flanker from outside its arc reaches it untouched.
- Kinetic (damage): This kind of damage works well against this unit's armour, shields or body.
- Explosive (damage): This kind of damage works well against this unit's armour, shields or body.

#### Strengths

- Suppress with fire (ability): Holds enemy soldiers under heavy fire for a few seconds, so teammates can flank or finish them. Paid for by: Suppress with fire (ability).
- Flamethrower (weapon): Packed enemies suffer together when you sweep the stream across them. Paid for by: Flamethrower (weapon).

#### Weaknesses

- Suppress with fire (ability): Busy while the burst lasts, then it has to recharge, so the enemy can push when the fire stops.
- Slow (speed): Anyone who turns to run will likely get away from you.
- Flamethrower (weapon): Nothing in flight can be touched by it.
- Unarmoured (armour): One mistake out in the open is often your last.

#### Balance hints

Cost Very low, power 3 of 10, complexity 3 of 10, 2 keys. Without its parts: cost Very low, power 2.

#### Counterplay

- Get out of the fire, or into hard cover or a building, early: the longer you stay in it, the worse it gets.
- Answer with something that needs no aim, such as grenades, mortars and other lobbed fire.

#### Inspiration

- Patterns: `suppress-with-fire`
- Source units: `iron-harvest.saxony.grimbart`

### Bellows-7

A large Soviet breakthrough walking tank with a rifle, a magnet beam and a roof laser. Crank Moat (Q) wears them down while the rifle chips at the armour.

*A large Soviet walker: The beam burns and follows your hand for as long as you feed it from your energy*

Walker / mech · T2 · Soviets · role: Frontline assault, Anti-infantry (also) · spice 3 · seed `soviet-t2-26~2`

#### Body

- Moves: Many legs (Pivot (tank controls)), Medium speed; Climb
- Body: Hull with turret, Large; Crewed machine; Open
- Armour: Heavy (Damage reduction)
- Sensors: Long sight
- Crew: Solo
- On death: Respawn; resource: Energy pool

#### Weapons

- Main: Small arms, Kinetic damage, Hitscan, Medium range, Limited arc mount; hits Infantry, Ground vehicles, Low air, Structures; fired from the Driver / pilot seat
- Second: Magnetic, Kinetic damage, Beam, Medium range, Free aim mount; hits Ground vehicles, Low air; fired from the Driver / pilot seat

#### Parts

- Main gun: **Wait for it**. Stand still for one second and the next shot does double. In a fight: everyone knows where a still unit is.
- Head: **Roof laser** (fires by itself). Looks up: it shoots drones and aircraft for you. In a fight: it ignores everything on the ground. Costs: +10% price, 5% slower.
- Chest: **Dozer blade**. Drive into wrecks, crates and small units and they slide ahead of you as moving cover. In a fight: you can't shoot low over the blade while it is down. Costs: +10% price, 10% slower.
- Shoulders: **Shoulder plates**. Turn a shoulder to a shot and it takes half. In a fight: you aim worse while you do. Costs: +5% price, 5% slower.
- Back: **Anchor cable**. Fires a hook into the nearest wall by itself when you fall or get pushed. In a fight: someone can cut the cable. Costs: +5% price.
- Legs and feet: **Stomping soles**. Every heavy step makes small units stumble. In a fight: everyone can feel you coming. Costs: +5% price, 5% slower.
- All parts together: +35% price, 25% slower.

#### How the parts work together

- Crank Moat (Q) wears them down while the rifle chips at the armour.
- Whoever rushes you while you use Crank Moat (Q) gets thrown back by the magnet beam.
- The dozer blade shoves them together, right where the stomping soles hurt most.
- The shoulder plates keep you alive while the rifle keeps you busy.

#### One fight

1. Let the anchor cable carry you in before they can set up.
2. Make the one shot of the rifle count.
3. Then use Crank Moat (Q) to make that ground yours.
4. Throw them off with the magnet beam and back away.

#### At the first rank, choose one

- Chest: **Glare lamps**. Whoever you shine on shows up for your whole team, and can't see past the light. In a fight: the light gives you away at any distance. Costs: +5% price.
- Back: **Field generator**. Stand still and a dome of light covers you and two teammates. In a fight: goes out the moment you fire the main gun. Costs: +15% price, 5% slower.

#### Abilities

- **Crank Moat** (signature): Channel, Medium cooldown, key Q. The beam burns and follows your hand for as long as you feed it from your energy, so a long burn leaves you with nothing for the rest of the fight.
- **Steer a delayed blast**: Active, Medium cooldown, key R. Flies one missile by hand round corners and over walls for several seconds; a hit on it throws it off course, and its own body waits unguarded.
- **Relay a shot off an ally**: Passive. While you stand still, teammates' direct shots that reach you leave again toward where you aim, so their fire carries far past its own reach.

#### Team play

Needs an escort: Hold enemies in its path with a root, a slow or a pull, because a creeping beam hits hard only those who cannot leave.

#### How it plays

- As the player: Bring the beam down on ground you can see and run it over what cannot or will not move: a planted unit, a turret, a held point. Press R to send out a charge that you steer by hand: put it where it will catch them instead of guessing with a throw. You make one long shot with a teammate: one of you holds still as the relay and the other fires into them.
- Facing it: A bright column burns on the ground and creeps your way: step sideways out of its path and keep walking. Get out of its beam and you drop free.
- For teammates: Guard the caller while the beam burns, and wait on the side that it drives the enemy to.
- What others see: A bright column in team colour stands where the beam burns, and a short line on the ground shows which way it is heading.
- Controls: LMB Small arms, RMB Magnetic, Q Crank Moat, R Steer a delayed blast

#### Strong against

- Deploy / anchor (movement trait): A planted unit needs time to pack up, and the beam burns it all that while.
- Structures (target): Buildings and turrets cannot step out of the beam's path.
- Slow or less (speed): Slow units get out of the beam's path late or not at all.
- Medium or less (range): Shots passed on through it arrive from farther off than these can answer.
- Unarmoured (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Fast or more (speed): Fast units step out from under the beam and reach the caller while it still burns.
- Block abilities (ability): Whatever stops abilities ends the beam at once.
- Machine gun (weapon): Rapid fire at the missile knocks it off its course.
- Raider / flanker (role): A flanker finds a body that stands still and looks the other way.
- Marksman / overwatch (role): Can pick it off from afar while it holds still.

#### Strengths

- Steer a beam from orbit (ability): Burns whatever stays in the beam's path, on any ground it can see, without going there itself. Paid for by: Steer a beam from orbit (ability).
- Steer a delayed blast (ability): Hits an exact spot from behind cover, so a parked target cannot shoot back at the one who steers. Paid for by: Steer a delayed blast (ability).
- Relay a shot off an ally (ability): Teammates can pass shots through it and hit places far past their own reach. Paid for by: Relay a shot off an ally (ability).

#### Weaknesses

- Steer a beam from orbit (ability): While the beam burns it holds still with its eyes elsewhere, so it is easy to surprise.
- Steer a beam from orbit (ability): The beam only creeps, so enemies who keep walking are not caught.
- Steer a delayed blast (ability): While the missile flies its body can do nothing, and a target that moves is hard to catch.
- Relay a shot off an ally (ability): It does its part only while standing still, which makes it an easy mark.

#### Balance hints

Cost High, power 7 of 10, complexity 4 of 10, 3 keys. Without its parts: cost Medium, power 6.

#### Counterplay

- Keep walking, sideways and away from the beam's path: it creeps, and whoever keeps moving is not caught.
- Go for the caller: once they are down, the beam is gone.
- Keep out of its circle, or well away from the charge itself: the circle shows how far the burst reaches, so be outside it before it goes off.
- Kill whoever is holding still as the relay: without them the shot reaches no farther than the gun that fired it.

#### Inspiration

- Patterns: `steer-orbital-beam`, `steer-delayed-blast`, `relay-off-ally`
- Source units: `hw1.prophet-of-regret.prophet-of-regret`

### Girder

A huge Soviet walking fortress that hunts armour with a machine gun, a rocket rack and a rear autocannon. The sensor mast finds them first, and the machine gun reaches them behind a wall.

*A huge Soviet walker: Hold Q to raise a guard toward your aim: hits from the front hurt far less, but you crawl and can't shoot.*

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

- The sensor mast finds them first, and the machine gun reaches them behind a wall.
- The rockets make the wrecks, and the shell press lives off them.
- Slowed by the rear autocannon, they can't get out of the way of the spark fence.
- The stilt legs see further than you do, and the machine gun uses every metre of it.

#### One fight

1. Find them with the sensor mast before they find you.
2. Pick the wall, not the enemy, and let the machine gun do the corner.
3. Then use Elk Mantle (Q) at the moment they all shoot back.
4. Leave the rockets between you and them.

#### At the first rank, choose one

- Back: **Heat pack**. Stores the heat of your gun and lets it out in your next melee hit. In a fight: full packs burn you slowly. Costs: +5% price.
- Head: **Heat sinks**. The gun cools twice as fast, so you fire in longer bursts. In a fight: they glow, and heat-seeking shots prefer them. Costs: +10% price.

#### What it cannot do

- Once it is in, it can't get out: cut it off.

#### Abilities

- **Elk Mantle** (signature): Channel, Medium cooldown, key Q. Hold Q to raise a guard toward your aim: hits from the front hurt far less, but you crawl and can't shoot.
- **A shield that absorbs damage**: Active, Medium cooldown, key R. On R, raise a dome over a spot: friends inside are covered until it takes more than it can hold, and enemies can walk in.
- **Earn veterancy**: Passive. Experience comes from damage dealt rather than from kills, so focus fire and support pay and stealing the last hit doesn't.
- **Slam the ground**: Active, Long cooldown, key Shift, Commander seat. Wind up and keep moving; half a second later the slam lands wherever you have got to and hurts every enemy around you. You cannot shoot until it does.

#### Team play

Bait and trap: It is slower or shooting less while braced, so cover it and add your fire to its own.

#### How it plays

- As the player: Brace when fire is really coming and not before: each braced second costs you speed or firepower. Press R to raise the shield just before the big hit lands: too early and it is waited out or shot away, too late and it saves nothing. Fighting fills a rank bar; at each threshold you are promoted, two or three times at most in one life. Get in among several enemies on the ground, then slam: the ring hits all of them at once, and you do not have to aim.
- Facing it: You see it hunker down and your hits bite less: hold your big shots, or move where it can't follow.
- For teammates: Use the seconds it holds: enemies busy shooting at it are not shooting at you.
- What others see: Plates slam shut or the unit drops into a stance, with a heavy sound and a rim of colour both teams read from above.
- Controls: Driver / pilot: LMB Machine gun, Q Elk Mantle, R A shield that absorbs damage · Gunner: LMB Rockets · Commander: Shift Slam the ground

#### Strong against

- Artillery / siege (role): A shield up in time soaks the heavy opening shot of a dug-in gun.
- Squad (crew): Soldiers who move as a group stand inside one ring together, and all of them are hit.
- Deploy / anchor (movement trait): A planted unit cannot step over the edge of the ring before the blow lands.
- Unarmoured (armour): Its weapons deal damage that is strong against this armour.
- Light (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Fast or more (speed): A quick enemy gets round the guard and hits its side or back.
- Splash (weapon trait): A blast that lands behind it goes round the guard.
- Melee (range): Attackers who walk into the dome fight as though it were not there.
- Shield-breaker (weapon trait): Weapons made to break shields bring the dome down in a fraction of the time.
- Marksman / overwatch (role): Long-range picks can bring a ranked unit down before it trades, putting everything it built up at risk.

#### Strengths

- Brace (ability): Its raised guard takes most of the harm out of fire from the front. Paid for by: Brace (ability).
- A shield that absorbs damage (ability): It covers every friend standing inside the dome at once. Paid for by: A shield that absorbs damage (ability).
- Earn veterancy (ability): Grows tougher and deadlier with every rank it earns in a life, so a survivor becomes a real threat. Paid for by: Earn veterancy (ability).
- Slam the ground (ability): Hits every enemy on the ground around it at once, with no need to aim. Paid for by: Slam the ground (ability).

#### Weaknesses

- Brace (ability): The guard covers only the front, and while it is up it can't shoot.
- A shield that absorbs damage (ability): Enemies can step into the dome and fire from inside it, and friends bunched under it make one target.
- Earn veterancy (ability): Starts each life as a stock unit and loses every rank on death, and its rank marks it as the target to focus.
- Slam the ground (ability): The ring starts right under it, so it has to get in among the enemy before the slam does anything.

#### Balance hints

Cost Very high, power 8 of 10, complexity 6 of 10, 4 keys. Without its parts: cost Very high, power 7.

#### Counterplay

- Don't spend your big hits on it while it is braced: wait for the stance to drop, then strike.
- Make it pay the price: braced, it is slower or shoots less, so move away, get round it or take the ground.
- Stop firing into it: a shield holds only so much for only so long, so wait it out and spend your burst once it is gone.
- Focus the veteran: its rank is on show, and finishing it off for good erases everything it built up.
- Stay out of its reach: the ring has a fixed edge, and nothing beyond that edge is touched.

#### Inspiration

- Patterns: `brace`, `raise-shield`, `earn-veterancy`, `ground-slam`
- Source units: `cnc3.steel-talons.titan`

### Aster R6

An Allied tank that clears out soldiers with a machine gun, a rocket rack and a roof missile launcher. Glint Aid (Q) shows you where they are, and the machine gun only needs a clear line.

*A medium Allied vehicle: Stick a tag on one enemy that stays as long as you keep it in sight; losing sight drops it, and it cannot go straight back on.*

Tank / ground vehicle · T1 · Allies · role: Anti-infantry, Scout / recon (also) · spice 2 · seed `allied-t1-7~2`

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

- Glint Aid (Q) shows you where they are, and the machine gun only needs a clear line.
- The rockets make the wrecks, and the shell press lives off them.
- The magnet plate keeps you alive while the machine gun keeps you busy.
- The roof missile launcher finishes them off, and the shell press turns each kill into something.

#### One fight

1. Stay back and start from as far as the roof missile launcher reaches.
2. Open up with the machine gun and keep it on them.
3. Then use Glint Aid (Q) so everyone sees what is left.
4. Leave the rockets between you and them.

#### At the first rank, choose one

- Front: **Folding gun shield**. Stand still for a second and two plates fold out in front of you. In a fight: your back stays bare, and the plates fold in when you move. Costs: +5% price, 5% slower.
- Sides: **Spare plates**. Bolt themselves over the last hole after five quiet seconds. In a fight: four plates for a whole life. Costs: +5% price, 5% slower.

#### What it cannot do

- Once it is in, it can't get out: cut it off.

#### Abilities

- **Glint Aid** (signature): Active, Long cooldown, key Q. Stick a tag on one enemy that stays as long as you keep it in sight; losing sight drops it, and it cannot go straight back on.

#### Team play

Setup and finisher: Shoot the marked enemy first; the bonus is wasted on anyone else.

#### How it plays

- As the player: Tag an enemy your team is about to shoot: the mark pays off most when everyone hits it at once.
- Facing it: A bright mark over you means the whole other team sees you as the target: get into cover or break away until it fades.
- For teammates: Protect the marker and leave them a clear line of sight, so they can tag the next one.
- What others see: A bright icon and outline over the marked enemy in the marking team's colour, with a short sound for both sides.
- Controls: Driver / pilot: LMB Machine gun, Q Glint Aid · Gunner: LMB Rockets

#### Strong against

- Heavy or more (armour): A tagged heavy target takes more from every hit, so a whole team can bring it down.
- Unarmoured (armour): Its weapons deal damage that is strong against this armour.
- Light (armour): Its weapons deal damage that is strong against this armour.
- Structures (target): Its weapons deal damage that is strong against this kind of target.

#### Countered by

- Stealth (sensor): Stealthy enemies are hard to pick out, so they can close in without being tagged.
- Fast or more (speed): A fast enemy gets into cover before the team can focus the tag.
- Lay smoke (ability): Smoke cuts the sight a tag needs and hides the target from the team's guns.
- Kinetic (damage): This kind of damage works well against this unit's armour, shields or body.
- Explosive (damage): This kind of damage works well against this unit's armour, shields or body.

#### Strengths

- Mark a target (ability): Tagging one enemy makes every teammate's hits on it count for more. Paid for by: Mark a target (ability).
- Amphibious (movement trait): Water that others must walk around becomes your way in. Paid for by: Amphibious (movement trait).
- Driver + gunner (crew): Two players can split steering and shooting, and cover more at once. Paid for by: Driver + gunner (crew).
- Rockets (weapon): A quick volley can knock a target out before help arrives. Paid for by: Rockets (weapon).

#### Weaknesses

- Mark a target (ability): The tag drops as soon as it loses sight of the target, so a wall or smoke shakes it off.
- Amphibious (movement trait): Out on the water there is nowhere to duck for cover.
- Driver + gunner (crew): Alone at the controls, you miss what a partner would catch.
- Rockets (weapon): Cover saves anyone who sees the smoke trail early enough.

#### Balance hints

Cost Medium, power 3 of 10, complexity 3 of 10, 2 keys. Without its parts: cost Low, power 2.

#### Counterplay

- Break away and get into cover until the tag is gone, before the whole team can focus you.
- Rush or pick off the marker: with it gone, no new tags go up.

#### Inspiration

- Patterns: `mark-target`
- Source units: `sc2.terran.raven`

### Floe E2

An Allied gun truck that hunts aircraft with a prism beam, a repair arm and a rear autocannon. The repair arm keeps the group standing while Cirrus Boon (Q) gives it a reason to stay together.

*A medium Allied vehicle: Fallen teammates can be brought back on the spot after a short channel, instead of going back to the buy screen.*

Tank / ground vehicle · T2 · Allies · role: Anti-air, Scout / recon (also), Marksman / overwatch (also) · spice 3 · seed `allied-t2-33`

#### Body

- Moves: Wheels (Steer), Very fast speed; Amphibious
- Body: Open mount, Medium; Crewed machine; Open
- Armour: Medium (Recharging shield)
- Sensors: Long sight
- Crew: Driver + gunner; alone: Auto-gunner
- On death: Bail out

#### Weapons

- Main: Prism, Energy damage, Beam, Long range, Free aim mount; hits Infantry, Ground vehicles, Low air, Structures; fired from the Driver / pilot seat
- Second: Repair tool, Repair damage, Beam, Short range, Free aim mount; hits Infantry, Ground vehicles, Low air, High air, Structures; traits: Anti-air; fired from the Gunner seat

#### Parts

- Main gun: **Splits at the end**. The shot fans out into five when it hits something. In a fight: the first one hit gets only a fifth.
- Front: **Glare lamps**. Whoever you shine on shows up for your whole team, and can't see past the light. In a fight: the light gives you away at any distance. Costs: +5% price.
- Sides: **Side skirts**. The first hit on each side does nothing. In a fight: one hit per side, then the skirt falls off for good. Costs: +5% price, 5% slower.
- Rear: **Rear autocannon** (fires by itself). A small turret that watches your back and shoots at chasers. In a fight: it only turns through the rear half. Costs: +10% price, 5% slower.
- Running gear: **Spiked treads**. Anything you roll over keeps limping for a while. In a fight: they tear up the ground, so your path stays visible. Costs: +5% price, 5% slower.
- Inside: **Second crew shift**. After twenty seconds without damage you reload a fifth faster until you are hit. In a fight: one scratch and it is over. Costs: +5% price.
- All parts together: +30% price, 15% slower.

#### How the parts work together

- The repair arm keeps the group standing while Cirrus Boon (Q) gives it a reason to stay together.
- Slowed by the glare lamps, they can't get out of the way of the prism beam.
- The side skirts make the fight longer, and the second crew shift gets better the longer it lasts.
- The spiked treads wear them down while the rear autocannon chips at the armour.

#### One fight

1. Find them with the glare lamps before they find you.
2. Pick the wall, not the enemy, and let the prism beam do the corner.
3. Then use Cirrus Boon (Q) to stay in it.
4. Leave the rear autocannon between you and them.

#### At the first rank, choose one

- Front: **Breaching teeth**. Bites holes into walls that the whole team can shoot and walk through. In a fight: useless against anything that moves. Costs: +10% price, 5% slower.
- Roof: **Command antenna**. What you aim at is marked for everyone within earshot. In a fight: loses the mark as soon as you look away. Costs: +5% price.

#### What it cannot do

- Once it is in, it can't get out: cut it off.

#### Abilities

- **Cirrus Boon** (signature): Channel, Short cooldown, key Q. Fallen teammates can be brought back on the spot after a short channel, instead of going back to the buy screen.
- **Mark a target**: Active, Long cooldown, key R. Stick a tag on one enemy that stays as long as you keep it in sight; losing sight drops it, and it cannot go straight back on.
- **Earn income while you live**: Passive. It pays its team only while it trades blows with enemies: the longer it stays in a fight and lives, the more it brings in. Hiding pays nothing.

#### Team play

Protector: Protect your repairer and stay inside its range, so it can follow your push.

#### How it plays

- As the player: Hold Q on a damaged teammate to restore their health and score points. Stay close behind the one you mend, and break off when the enemy focuses you. Tag an enemy your team is about to shoot: the mark pays off most when everyone hits it at once. There is no key to press: your unit can bring in money for your whole team while you play on, and the pay stops when you die.
- Facing it: Every repairer is a priority target: its patient starts losing again once it falls.
- For teammates: A natural protector pair: repairers make tanks last, and tanks shield repairers.
- What others see: Mending shows as sparks on vehicles or crosses on soldiers, with green numbers on the patient.
- Controls: Driver / pilot: LMB Prism, Q Cirrus Boon, R Mark a target · Gunner: LMB Repair tool

#### Strong against

- Infest a vehicle (ability): Its repair can pull infesters out of their host.
- Heavy or more (armour): A tagged heavy target takes more from every hit, so a whole team can bring it down.
- Medium (armour): Its weapons deal damage that is strong against this armour.
- Heavy (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Marksman / overwatch (role): Snipers pick off the repairer standing behind the line.
- Raider / flanker (role): Flankers reach the support player at the back and kill it before it can run.
- Splash (weapon trait): Splash hits the repairer standing next to its patient.
- Stealth (sensor): Stealthy enemies are hard to pick out, so they can close in without being tagged.
- Fast or more (speed): A fast enemy gets into cover before the team can focus the tag.

#### Strengths

- Repair tool (weapon): Keeps teammates fighting at the front by mending them in the field instead of sending them back to base. Paid for by: Repair tool (weapon).
- Mark a target (ability): Tagging one enemy makes every teammate's hits on it count for more. Paid for by: Mark a target (ability).
- Earn income while you live (ability): Every fight it joins pays its whole team, so even a draw leaves its side richer. Paid for by: Earn income while you live (ability).
- Long (range): You can open fire before they are close enough to answer. Paid for by: Long (range).

#### Weaknesses

- Repair tool (weapon): Its healing does nothing to enemies, and it has to stay close behind the allies it mends.
- Mark a target (ability): The tag drops as soon as it loses sight of the target, so a wall or smoke shakes it off.
- Earn income while you live (ability): It earns nothing while it waits, so it has to go where it can be killed.
- Long (range): Cluttered ground hides targets, and then the extra reach buys nothing.

#### Balance hints

Cost Low, power 8 of 10, complexity 6 of 10, 3 keys. Without its parts: cost Low, power 7.

#### Counterplay

- Kill the repairer first: once it falls, its patient starts losing ground again.
- Out-damage the repair: burst the patient faster than it is mended, or finish it before the repairer arrives.
- Break away and get into cover until the tag is gone, before the whole team can focus you.
- Hunt it: its death is what stops the money for good.

#### Inspiration

- Patterns: `repair-allies`, `mark-target`, `earn-while-active`
- Source units: `cnc3.scrin.mechapede`, `hw1.forge.cyclops`, `iron-harvest.polania.anna-kos`

### Rime A8

A large Allied breakthrough tank with a machine gun, a mortar and a rocket rack. The mortar covers the ground around you while Lumen Lance needs your attention.

*A large Allied vehicle: While you stand still, teammates' direct shots that reach you leave again toward where you aim*

Tank / ground vehicle · T3 · Allies · role: Frontline assault, Anti-infantry (also) · spice 3 · seed `allied-t3-17`

#### Body

- Moves: Wheels (Steer), Medium speed
- Body: Hull with turret, Large; Crewed machine; Open
- Armour: Super-heavy (Recharging shield)
- Sensors: Short sight; Detector, Radar
- Crew: Driver + gunner; alone: Auto-gunner
- On death: Bail out; resource: Energy pool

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

- The mortar covers the ground around you while Lumen Lance needs your attention.
- The machine gun finds them first, and the rocket rack reaches them behind a wall.
- The low suspension keeps you alive while Lumen Lance keeps you busy.
- The fire bottles give you back what you lose, and the shell catcher needs exactly that time.

#### One fight

1. Get close behind the low suspension before anyone looks your way.
2. Open up with the machine gun and keep it on them.
3. Leave the mortar between you and them.

#### At the first rank, choose one

- Sides: **Blast bricks**. Bricks blow outwards when a shell hits them. The shell fizzles, and anyone beside you is thrown back. In a fight: your own infantry should not walk next to you. Costs: +10% price, 5% slower.
- Rear: **Smoke exhaust**. Your exhaust turns black at top speed and hides everything behind you. In a fight: the trail points straight back at you. Costs: +5% price.

#### Abilities

- **Lumen Lance** (signature): Passive. While you stand still, teammates' direct shots that reach you leave again toward where you aim, so their fire carries far past its own reach.
- **Dampen missile fire**: Deploy, Spammable cooldown, key R. A wide field, up only while the unit stands still, slows the fire of enemy rocket and missile weapons inside it.
- **Feed on your own side**: Channel, Short cooldown, key Shift. Drains a friendly building for energy, and can turn the link round later to repair the building with energy it has to spare.

#### Team play

Needs an escort: Call the shot: one of you names the spot they will hold, and the other lines up through it.

#### How it plays

- As the player: You make one long shot with a teammate: one of you holds still as the relay and the other fires into them. Read the enemy line-up: go where the fire you can slow is hurting your team most. When your bar runs low, feed on your own side instead of waiting for it to refill.
- Facing it: A bright line runs into a still enemy and out again: shoot the one standing still, or step off the second leg.
- For teammates: Guard whoever holds still: they are the easy target, and the whole long shot hangs on them.
- What others see: A bright line runs from the shooter to the still relay and on to the target, with a ring under whoever is holding still.
- Controls: Driver / pilot: LMB Machine gun, R Dampen missile fire, Shift Feed on your own side · Gunner: LMB Artillery / mortar

#### Strong against

- Medium or less (range): Shots passed on through it arrive from farther off than these can answer.
- Rockets (weapon): Rocket weapons inside its field lose much of their effect.
- Guided missiles (weapon): Missile launchers caught in its field are badly hampered.
- Unarmoured (armour): Its weapons deal damage that is strong against this armour.
- Light (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Marksman / overwatch (role): Can pick it off from afar while it holds still.
- Raider / flanker (role): Fast attackers rush the spot, and the link ends with it.
- Splash (weapon trait): Blasts catch it easily, because it cannot dodge without ending the relay.
- Artillery / mortar (weapon): Artillery shells fired from outside its field land at full strength.
- Cannon (weapon): Its field stops no cannon shell, so cannons still hit whatever stands inside it.

#### Strengths

- Relay a shot off an ally (ability): Teammates can pass shots through it and hit places far past their own reach. Paid for by: Relay a shot off an ally (ability).
- Dampen missile fire (ability): Its field hampers enemy rocket and missile weapons, so allies inside take far less of that fire. Paid for by: Dampen missile fire (ability).
- Energy pool (resource): Uses a friendly building as a battery: takes energy out in a fight and puts it back in as repairs afterwards. Paid for by: Feed on your own side (ability).
- Damage over time (weapon trait): Hit once and duck away while the hurt keeps working. Paid for by: Damage over time (weapon trait).

#### Weaknesses

- Relay a shot off an ally (ability): It does its part only while standing still, which makes it an easy mark.
- Dampen missile fire (ability): Its help ends at the field's edge, and it is lost if the source is destroyed.
- Feed on your own side (ability): Until it has paid the health back the building stands there weakened, and paying back costs time and energy.
- Damage over time (weapon trait): Full harm takes a while, so they can still shoot back.

#### Balance hints

Cost Very high, power 7 of 10, complexity 8 of 10, 3 keys. Without its parts: cost Very high, power 6.

#### Counterplay

- Kill whoever is holding still as the relay: without them the shot reaches no farther than the gun that fired it.
- Make the still one move: a grenade or a rush at the spot breaks the link even without a kill.
- Bring guns, cannons or artillery and fire from outside the field, where nothing slows them.
- Finish what it has fed on: whatever it drained is weaker for it.

#### Inspiration

- Patterns: `relay-off-ally`, `dampen-missile-fire`, `consume-ally-for-energy`
- Source units: `cnc3.nod.beam-cannon`, `cnc3.nod.venom`

### Wisteria Mist

An Empire gun truck that holds ground with an autocannon, a repair arm and a rocket rack. Heron Aid (Q) shows you where they are, and the autocannon only needs a clear line.

*A medium Empire vehicle: Throw or drop a sensor that keeps pulsing and pings moving enemies near it until it is destroyed.*

Tank / ground vehicle · T1 · Empire · role: Area denial, Scout / recon (also) · spice 2 · seed `empire-t1-6~1`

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
- Roof: **Loudspeaker**. Teammates close by reload faster as long as you keep firing. In a fight: your position shows on the enemy map while it plays. Costs: +5% price.
- Front: **Glare lamps**. Whoever you shine on shows up for your whole team, and can't see past the light. In a fight: the light gives you away at any distance. Costs: +5% price.
- Sides: **Blast bricks**. Bricks blow outwards when a shell hits them. The shell fizzles, and anyone beside you is thrown back. In a fight: your own infantry should not walk next to you. Costs: +10% price, 5% slower.
- Rear: **Rocket rack** (fires by itself). Throws a volley over your roof at every target you hit three times in a row. In a fight: nothing happens until you land the third hit. Costs: +15% price, 5% slower.
- Running gear: **Spiked treads**. Anything you roll over keeps limping for a while. In a fight: they tear up the ground, so your path stays visible. Costs: +5% price, 5% slower.
- All parts together: +40% price, 15% slower.

#### How the parts work together

- Heron Aid (Q) shows you where they are, and the autocannon only needs a clear line.
- The repair arm keeps the group standing while the loudspeaker gives it a reason to stay together.
- Heron Aid (Q) finds them first, and the rocket rack reaches them behind a wall.
- The blast bricks shove them together, right where the spiked treads hurt most.

#### One fight

1. Find them with the glare lamps before they find you.
2. Open up with the autocannon and keep it on them.
3. Then use Heron Aid (Q) so everyone sees what is left.
4. Throw them off with the blast bricks and back away.

#### At the first rank, choose one

- Roof: **Command antenna**. What you aim at is marked for everyone within earshot. In a fight: loses the mark as soon as you look away. Costs: +5% price.
- Front: **Dozer blade**. Drive into wrecks, crates and small units and they slide ahead of you as moving cover. In a fight: you can't shoot low over the blade while it is down. Costs: +10% price, 10% slower.

#### Abilities

- **Heron Aid** (signature): Active, Short cooldown, key Q. Throw or drop a sensor that keeps pulsing and pings moving enemies near it until it is destroyed.
- **Launch drones**: Passive. It buys one drone that follows it until shot down. The drone can be a gun, scout or repair drone, is bought again when lost, and falls when its owner dies.

#### Team play

Setup and finisher: The scanner finds targets for snipers, artillery and called strikes beyond their own sight.

#### How it plays

- As the player: Scan when your team needs eyes: before a push, when a flank has gone quiet, or when a hidden enemy is about. There is no key: you buy one drone of a type at a depot or on the spawn screen, it follows you until it is shot down, and you buy it again.
- Facing it: A visible pulse or sweeping ring and a sound tell you that you have been revealed; you have a few seconds before the enemy team reacts.
- For teammates: The scan is the team's answer to enemies that hide, so act on it while it shows them.
- What others see: A team-coloured pulse or sweep shows the scan going out, visible to both teams.
- Controls: Driver / pilot: LMB Autocannon, Q Heron Aid · Gunner: LMB Repair tool

#### Strong against

- Stealth (sensor): Stealthy units are shown to the whole team for as long as the reveal lasts.
- Cloak (ability): Cloaked units inside the scan are uncovered for the team.
- Burrow or submerge (ability): Burrowed or submerged units inside the scan are uncovered for the team.
- Shroud an area (ability): A scan lights up what hides under a shroud field, at least for a moment.
- Structures (target): Its drones or minions help it against buildings and fixed defences, so it need not face them alone.

#### Countered by

- Fast or more (speed): Fast units are out of the scanned area before the team can act on what it showed.
- Heavy or more (armour): A head-on armoured push does not rely on hiding, so the scan has little to uncover.
- Anti-air (role): Anti-air guns and flak can shoot down whatever it sends into the air.
- Splash (weapon trait): Area damage clears its drones or minions, several at once where they bunch up.
- EMP (weapon): EMP can destroy its drones or minions, and hacking can shut them off for a moment.

#### Strengths

- Scout / recon (role): Finds hidden enemies and targets for the team beyond its own sight. Paid for by: Reveal an area (ability).
- Launch drones (ability): Its drones or minions can work round corners and soak a few shots, so one player can press two places at once. Paid for by: Launch drones (ability).
- Autocannon (weapon): Ground or sky, you can hammer whatever shows up with it. Paid for by: Autocannon (weapon).
- Evasive (armour model): Shots that looked certain sometimes miss you altogether. Paid for by: Evasive (armour model).

#### Weaknesses

- Reveal an area (ability): Information only: the scan deals no damage, so it is wasted unless the team acts on it.
- Launch drones (ability): Its drones or minions can be shot down, usually fall if their owner dies, and take time or money to replace.
- Autocannon (weapon): Darting targets step out of its shells before they arrive.
- Evasive (armour model): Counting on a dodge that does not come gets you caught.

#### Balance hints

Cost Low, power 5 of 10, complexity 5 of 10, 2 keys. Without its parts: cost Very low, power 4.

#### Counterplay

- A scan does no damage by itself: get into hard cover or move before their team can act on it.
- Hunt the unit that scans: with it gone, their team gets no new scans.
- Shoot its drones or minions: each has its own health, so steady fire brings it down.

#### Inspiration

- Patterns: `reveal-area`, `launch-drones`
- Source units: `ra1.allied.spy`, `sc2.protoss.oracle`

### Heron Grace

An Empire raiding mech with a set of blades, a machine gun and a shoulder flak gun. The dozer blade keeps you alive while Hare Breaker (Q) keeps you busy.

*A medium Empire walker: While you stand still, teammates' direct shots that reach you leave again toward where you aim*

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
- Legs and feet: **Felt soles**. You make no sound, not even when you run. In a fight: they burn off on hot ground. Costs: +5% price.
- All parts together: +45% price, 20% slower.

#### How the parts work together

- The dozer blade keeps you alive while Hare Breaker (Q) keeps you busy.
- The felt soles hide the last stretch, so the blades start at arm's length.
- The second head shows you where they are, and the machine gun only needs a clear line.
- The shoulder flak gun covers the ground around you while Hare Breaker (Q) needs your attention.

#### One fight

1. Get close behind the felt soles before anyone looks your way.
2. Go through them with the blades, not up to them.
3. Throw them off with the dozer blade and back away.

#### At the first rank, choose one

- Shoulders: **Cage bars**. Rockets and thrown charges go off too early and do half damage. In a fight: bullets and beams pass straight through. Costs: +5% price, 5% slower.
- Head: **Drone pad**. A small drone circles you and points at the nearest hidden enemy. In a fight: one stray shot takes it down for twenty seconds. Costs: +10% price.

#### Abilities

- **Hare Breaker** (signature): Toggle / mode switch, Short cooldown, key Q. While you stand still, teammates' direct shots that reach you leave again toward where you aim, so their fire carries far past its own reach.
- **Merge two units into one**: Active, Short cooldown, key R. You and a partner join into one stronger unit for a fight and, after a short lock, can part again, each with the share of health the pair had.

#### Team play

Needs an escort: Call the shot: one of you names the spot they will hold, and the other lines up through it.

#### How it plays

- As the player: You make one long shot with a teammate: one of you holds still as the relay and the other fires into them. Pick the moment: once you have changed you fight with a different job, so do it when your old job is done or going badly.
- Facing it: A bright line runs into a still enemy and out again: shoot the one standing still, or step off the second leg.
- For teammates: Guard whoever holds still: they are the easy target, and the whole long shot hangs on them.
- What others see: A bright line runs from the shooter to the still relay and on to the target, with a ring under whoever is holding still.
- Controls: LMB Melee weapon, RMB Machine gun, Q Hare Breaker, R Merge two units into one

#### Strong against

- Medium or less (range): Shots passed on through it arrive from farther off than these can answer.
- Unarmoured (armour): Its weapons deal damage that is strong against this armour.
- Light (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Marksman / overwatch (role): Can pick it off from afar while it holds still.
- Raider / flanker (role): Fast attackers rush the spot, and the link ends with it.
- Splash (weapon trait): Blasts catch it easily, because it cannot dodge without ending the relay.
- Long or more (range): Long guns reach it while the change holds it in place and it cannot shoot back.
- Kinetic (damage): This kind of damage works well against this unit's armour, shields or body.

#### Strengths

- Relay a shot off an ally (ability): Teammates can pass shots through it and hit places far past their own reach. Paid for by: Relay a shot off an ally (ability).
- Merge two units into one (ability): It can join a partner for the stronger form and part again when the fight changes. Paid for by: Merge two units into one (ability).
- Fast (speed): Fights that turn sour are easy to leave before they finish you. Paid for by: Fast (speed).
- Self-repair (armour model): Survive a scrap and your health creeps back without any help. Paid for by: Self-repair (armour model).

#### Weaknesses

- Relay a shot off an ally (ability): It does its part only while standing still, which makes it an easy mark.
- Merge two units into one (ability): It needs a partner and a few exposed seconds, and the new unit is one target where there were two.
- Fast (speed): Racing ahead of your team leaves you alone when trouble comes.
- Self-repair (armour model): Healing is slow, so a second attack catches you still hurt.

#### Balance hints

Cost Medium, power 6 of 10, complexity 5 of 10, 3 keys. Without its parts: cost Low, power 5.

#### Counterplay

- Kill whoever is holding still as the relay: without them the shot reaches no farther than the gun that fired it.
- Make the still one move: a grenade or a rush at the spot breaks the link even without a kill.
- Strike during the change: for a few seconds the changing unit cannot fight back but can still be hurt, so pour fire on it before the new form is ready.

#### Inspiration

- Patterns: `relay-off-ally`, `merge-into-unit`
- Source units: `cnc3.nod.beam-cannon`, `cnc3.nod.venom`

### Maple Grace

A large Empire raiding tank with a freeze ray, a plasma gun and a roof missile launcher. The freeze ray keeps them from backing away while Willow Snare (Q) gets close.

*A large Empire vehicle: Ropes a small enemy at very short range and drags it along for a few seconds, unable to act; it can't shoot until the rope lets go.*

Tank / ground vehicle · T3 · Empire · role: Raider / flanker · spice 3 · seed `empire-t3-26~1`

#### Body

- Moves: Tracks (Pivot (tank controls)), Fast speed; Amphibious
- Body: Hull with turret, Large; Crewed machine; Open
- Armour: Light (Self-repair, Charged shield)
- Sensors: Short sight; Jammer
- Crew: Solo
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
- Running gear: **Low suspension**. Stand still and the hull sinks: only the turret can be hit from the front. In a fight: getting up again takes a full second. Costs: +10% price.
- All parts together: +40% price, 10% slower.

#### How the parts work together

- The freeze ray keeps them from backing away while Willow Snare (Q) gets close.
- The plasma gun makes the wrecks, and the spare-parts rack lives off them.
- The stretcher rails keep the group standing while Willow Snare (Q) gives it a reason to stay together.
- Whoever rushes you while you use the low suspension gets thrown back by the ram prow.

#### One fight

1. Get close behind the low suspension before anyone looks your way.
2. Hook the freeze ray onto someone and keep moving.
3. Then use Willow Snare (Q) and take one of them out of the fight.
4. Throw them off with the ram prow and back away.

#### At the first rank, choose one

- Sides: **Blast bricks**. Bricks blow outwards when a shell hits them. The shell fizzles, and anyone beside you is thrown back. In a fight: your own infantry should not walk next to you. Costs: +10% price, 5% slower.
- Front: **Glare lamps**. Whoever you shine on shows up for your whole team, and can't see past the light. In a fight: the light gives you away at any distance. Costs: +5% price.

#### What it cannot do

- It sees no more than you do: come from the side.

#### Abilities

- **Willow Snare** (signature): Channel, Long cooldown, key Q. Ropes a small enemy at very short range and drags it along for a few seconds, unable to act; it can't shoot until the rope lets go.
- **Pull a target**: Channel, Medium cooldown, key R. Hold a beam to lift a target: it can't move or fire and counts as an air target; releasing the beam drops it.
- **Shoot down shots aimed at allies**: Passive. No key: enemy missiles and rockets that come near the unit veer off and miss, however many there are. The strays still explode where they land, and the field is off while the unit uses its other main tool.

#### Team play

Setup and finisher: Cover it while it has someone: every enemy close by will turn on it to get them back.

#### How it plays

- As the player: Grab someone who is alone or cut off: a catch with friends close by brings all of them down on you. Your pull rewards aim and timing: grab the enemy that is standing out of position. Bring your cover between your team and the enemy's launchers: every shot it catches is a hit that a teammate doesn't take.
- Facing it: While it has you, you can't move or act: hold F to struggle free sooner, and call out, so that your team shoots the one holding you. While it has you, you can't fire. A short yank ends by itself; if it drags on, hold F to struggle free and call for help. Break the line of fire and the frost stops building.
- For teammates: Press the others while one of theirs is in its grip: they are a fighter short.
- What others see: A loud sound and one clear movement mark the moment it takes hold, so both teams see who is caught.
- Controls: LMB Cryo, RMB Plasma / energy bolt, Q Willow Snare, R Pull a target

#### Strong against

- Infantry (class): A soldier can be roped and dragged away from friends, unable to act.
- Artillery / siege (role): Artillery hiding behind its front line is dragged into brawling range.
- Marksman / overwatch (role): Snipers holding a far sightline are pulled off it.
- Tank / ground vehicle (class): Lone vehicles are pulled out of the fight, away from their escort.
- Guided missiles (weapon): Missiles that enter its field turn away and miss.

#### Countered by

- Long or more (range): A shooter far off can bring it down as it drags, and that lets the captive go.
- Heavy or more (armour): Heavy units are too big to drag, so they can walk up and shoot.
- Fast or more (speed): Quick targets sidestep the grab and close in while it is on cooldown.
- Cannon (weapon): Shells fly straight through the field, so a cannon hits the group as if there were no cover.
- Machine gun (weapon): Bullets pass it untouched, so sustained gunfire hurts it and everyone around it.

#### Strengths

- Grab and hold (ability): Drags a small enemy out of its team and into its own. Paid for by: Grab and hold (ability).
- Pull a target (ability): Grabs one enemy and pulls it out of its group into your team's guns, and it can't fire while held. Paid for by: Pull a target (ability).
- Shoot down shots aimed at allies (ability): Missiles and rockets lose their way before they reach it or the teammates beside it, and a volley fares no better. Paid for by: Shoot down shots aimed at allies (ability).
- Amphibious (movement trait): Water that others must walk around becomes your way in. Paid for by: Amphibious (movement trait).

#### Weaknesses

- Grab and hold (ability): It can't shoot while it drags, so it has to take the captive to where its team can finish the job.
- Pull a target (ability): One target at a time; it stands still and holds fire while it pulls, and a missed grab leaves it waiting.
- Shoot down shots aimed at allies (ability): The strays still burst where they fall, bullets and shells ignore it, and its other tool switches the field off.
- Amphibious (movement trait): Out on the water there is nowhere to duck for cover.

#### Balance hints

Cost Very high, power 8 of 10, complexity 5 of 10, 3 keys. Without its parts: cost Very high, power 7.

#### Counterplay

- Go for the one doing the holding: ending it frees your friend.
- Stay out of arm's reach: it has to touch you first, so back away as it closes in.
- Dodge the grab or break line of sight before the pull starts; it is easy to see and often loud.
- Don't send your one big shot first: test the cover with a cheap one, and keep the big one for the moment the cover is down or busy.

#### Inspiration

- Patterns: `grab-and-hold`, `pull-target`, `intercept-for-allies`
- Source units: `cnc4.nod.scorpion-tank`

## One wild card per flavour

Spice 5. The flavour was chosen, and something in the workshop: the first has eight parts, the second three extra guns
of which you fire two yourself, and the third seven parts that match as well as they can.

### Hail-3

A small Soviet spider drone that clears out soldiers with a set of blades, a paired machine gun, side tesla coils and a sting. You fold into a ball and roll over anything in the way.

*A small Soviet drone: Switch it on and it pounds the ground at a slow, steady beat until you switch it off*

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
- Breaks a rule: **Rolls itself up**. You fold into a ball and roll over anything in the way. In a fight: no brakes, no guns, no view. Costs: +10% price.
- All parts together: +60% price, 10% slower.

#### How the parts work together

- The roll takes the hits on the way in, so Rivet Strike (Q) gets there.
- The blades keep them from backing away while Rivet Strike (Q) gets close.
- The side tesla coils need you close, and the step memory closes the gap.
- The blinker lamp hides the last stretch, so the sting starts at arm's length.

#### One fight

1. Get close behind the blinker lamp before anyone looks your way.
2. Go through them with the blades, not up to them.
3. Then use Rivet Strike (Q) for the big hit.
4. Leave on the roll, before they reload.

#### At the first rank, choose one

- Rear: **Cable drum**. Unrolls a tripwire between you and the last corner. Wheels and legs get tangled in it. In a fight: one cable at a time. Costs: +5% price.
- Top: **Sun cells**. You mend slowly in the open and never under a roof. In a fight: the open is also where they shoot you. Costs: +5% price.

#### What it cannot do

- Its reach is short. Stay two houses away.
- It can't touch anything that flies.
- It does nothing for its team, so catch it when the team is far away.

#### Abilities

- **Rivet Strike** (signature): Toggle / mode switch, Spammable cooldown, key Q. Switch it on and it pounds the ground at a slow, steady beat until you switch it off; each blow hurts every enemy in the ring but stuns nobody.
- **Throw an explosive**: Active, Long cooldown, key R. Run up and set a charge by hand on a vehicle, ship or building. It hits harder than a thrown one, and the risk is the approach.
- **Leap**: Passive. It hops up and down one level of ledge by itself whenever it meets one, but it can't clear walls or energy barriers.
- **Set up the big hit**: Active, Medium cooldown, key Shift. Its hits fill a meter on an enemy vehicle. When the meter is full the vehicle bursts, which hurts it and everything near it, and the meter starts again.

#### Team play

Setup and finisher: Fire into the group the moment the slam lands, while those enemies are hurt and off balance.

#### How it plays

- As the player: Get in among several enemies on the ground, then slam: the ring hits all of them at once, and you do not have to aim. Hold R to line up your charge, and release to use it. There is no key to press: move into a ledge and you hop up or down one level. It takes two steps: first an enemy is set up, then a hit cashes it in.
- Facing it: The blow takes a moment to come down, and a ring on the ground shows how far the wave will reach: be outside that ring, or in the air, when it lands. Something is clinging to you: hold F to throw it off.
- For teammates: Hold enemies close to it with a pull, a root or a slow, so that the ring catches them all.
- What others see: While the blow is raised, a ring in team colour lights up on the ground around it; then dust and cracks run out to the edge of that ring.
- Controls: LMB Melee weapon, Q Rivet Strike, R Throw an explosive, Shift Set up the big hit

#### Strong against

- Squad (crew): Soldiers who move as a group stand inside one ring together, and all of them are hit.
- Deploy / anchor (movement trait): A planted unit cannot step over the edge of the ring before the blow lands.
- Short or less (range): Anyone who has to come close to do harm stands inside the ring while they do it.
- Build cover (ability): A charge can be put where direct fire can't reach, behind sandbags and walls.
- Deploy a turret (ability): A placed turret can't move away from a charge aimed at it.

#### Countered by

- Aircraft (class): Fliers feel nothing of the wave and can shoot from above it all day.
- Long or more (range): Enemies who shoot from far off never come near the ring.
- Fast or more (speed): Fast targets can get out of the blast before the charge goes off.
- Lay mines (ability): Mines and traps on the likely landing spots punish a predictable jump.
- Root / pin (weapon trait): A root holds it where it stands, so it can't jump away.

#### Strengths

- Slam the ground (ability): Hits every enemy on the ground around it at once, with no need to aim. Paid for by: Slam the ground (ability).
- Throw an explosive (ability): A blast on a key that punishes enemies who stand still, bunch up or hide behind cover. Paid for by: Throw an explosive (ability).
- Leap (ability): Hops up and down ledges at will, so it raids and escapes where pursuers must walk round. Paid for by: Leap (ability).
- Set up the big hit (ability): When the meter is full the target bursts by itself and hurts everything near it, so no finisher is needed. Paid for by: Set up the big hit (ability).

#### Weaknesses

- Slam the ground (ability): The beat never changes, so enemies learn to step in and out between two blows.
- Throw an explosive (ability): Each charge is slow to land or to go off, its warning gives the target time to move, and the next one has to wait.
- Leap (ability): Only one level at a time and never over walls or barriers, so a closed position still stops it.
- Set up the big hit (ability): The burst comes only after many hits on one target, and one that gets away in time takes none of it.

#### Balance hints

Cost Very high, power 7 of 10, complexity 6 of 10, 3 keys. Without its parts: cost High, power 3.

#### Counterplay

- Stay out of its reach: the ring has a fixed edge, and nothing beyond that edge is touched.
- Spread out, so that one slam catches one of you and not the whole group.
- Move: once you see a charge, get clear of its blast before it goes off.
- Work out where it will land: step away, aim at the spot first, or put a mine or hazard on it.
- Break contact early: in cover or out of reach, nothing more builds up on you.

#### Inspiration

- Patterns: `ground-slam`, `throw-explosive`, `leap`, `freeze-and-shatter`
- Source units: `hw2.johnson.colossus`, `pa.shared.atlas`

### Nimbus A6

A large Allied raiding plane with an autocannon, a laser, a paired rocket rack, a chin freeze ray and a tail charge launcher. You can never take more than one hit. Each kill gives you one more.

*A large Allied aircraft: Its energy weapon drains the bar while it is on, but every hit gives a little back, so good aim keeps it going.*

Aircraft · T2 · Allies · role: Raider / flanker · spice 5 · seed `allied-wild-38~2`

#### Body

- Moves: Jet (Forward only), Fast speed
- Body: Fixed-wing, Large; Crewed machine; Open
- Armour: Light (Weak point)
- Sensors: Medium sight
- Crew: Driver + gunner; alone: Auto-gunner
- On death: Bail out; resource: Energy pool

#### Weapons

- Main: Autocannon, Kinetic damage, Projectile, Medium range, Body aim mount; hits Infantry, Ground vehicles, Low air, High air, Structures; fired from the Driver / pilot seat
- Second: Laser, Energy damage, Beam, Medium range, Auto-target mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Mark, Splash; fired from the Gunner seat

#### Parts

- Main gun: **Keeps heads down**. People under fire crawl and shoot badly. In a fight: you have to keep firing.
- Beside the gun: **Paired rocket rack** (fires by itself). A second gun that repeats your last shot half a second later. In a fight: it repeats your misses too. Costs: +10% price, 5% slower.
- Spine: **Cloud seeder**. Leaves a low cloud where you circle. It hides the ground under it. In a fight: it hides them from you too. Costs: +5% price.
- Nose: **Chin freeze ray** (you fire it). Follows your cursor on the ground below and fires along. In a fight: reaches straight down, not far. Costs: +10% price.
- Tail: **Tail charge launcher** (you fire it). Aim behind you, and it fires at whoever sits there. In a fight: silent when you aim ahead. Costs: +10% price, 5% slower.
- Engines: **Rocket bottles**. The first take-off of each life is instant and very fast. In a fight: one use. Costs: +5% price.
- Hold: **Spotter's window**. Sees people hiding under roofs and trees. In a fight: only when you fly slowly. Costs: +5% price.
- Breaks a rule: **Always one hit from death**. You can never take more than one hit. Each kill gives you one more. In a fight: there is no second chance. Costs: free.
- All parts together: +45% price, 10% slower.

#### How the parts work together

- Lucent Strike (Q) finishes them off, and the last hit turns each kill into something.
- The autocannon slows them down just enough for the laser to hit.
- The spotter's window shows you where they are, and Lucent Strike (Q) only needs a clear line.
- The chin freeze ray holds a target still, so the paired rocket rack can't miss.

#### One fight

1. Get close behind the cloud seeder before anyone looks your way.
2. Open up with the autocannon and keep it on them.
3. Then use Lucent Strike (Q) and do not let go.
4. Leave on the last hit, before they reload.

#### At the first rank, choose one

- Nose: **Hunter's lamp**. Follows one runner on the ground and keeps them lit. In a fight: shows everyone where you hang. Costs: +5% price.
- Engines: **Cooled engines**. Homing missiles lose you once you throttle back. In a fight: slow is also easy to hit. Costs: +10% price.

#### What it cannot do

- Nothing on it stops a hit. Whoever shoots first wins.
- It does nothing for its team, so catch it when the team is far away.

#### Abilities

- **Lucent Strike** (signature): Toggle / mode switch, Short cooldown, key Q. Its energy weapon drains the bar while it is on, but every hit gives a little back, so good aim keeps it going.
- **Earn veterancy**: Passive. The unit ranks up from the experience of the troops near it and turns its rank into an aura that makes them stronger.
- **Strike back when hit**: Active, Long cooldown, key R. On R, turns incoming attacks back for a moment. Shots fly back toward the attacker or where the unit aims, attackers can be stunned, and then it cools down.

#### Team play

Resupply: Go in together while its bar is full, and cover it when the bar has run dry.

#### How it plays

- As the player: Your energy attack is paid from the same bar as your other abilities, so spend it only where it counts. Fighting fills a rank bar; at each threshold you are promoted, two or three times at most in one life. Press R to turn incoming attacks back for a moment; after that it has to cool down.
- Facing it: It lights up when it draws on its energy, and the bar over it shrinks: hold out until it is empty. Hold your fire while it is turning attacks back on you, and hit it once that is over.
- For teammates: If you can hand out energy, start here: one refill gives it back its energy attack and its other abilities.
- What others see: While it draws on its energy the unit glows and hums, and the bar over it shrinks where both teams can see it.
- Controls: Driver / pilot: LMB Autocannon, Q Lucent Strike, R Strike back when hit · Gunner: LMB Laser

#### Strong against

- Short or less (range): Melee and short-range attackers have to come close to it, where attacking it can backfire.
- Unarmoured (armour): Its weapons deal damage that is strong against this armour.
- Light (armour): Its weapons deal damage that is strong against this armour.
- Medium (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Burn energy (ability): Burning the bar takes its energy attack and its other abilities away in one go.
- Fast or more (speed): Fast enemies can break off, wait until the bar is empty and come back.
- Heavy or more (armour): Thick armour can outlast one full bar, and then its strongest attack is gone.
- Marksman / overwatch (role): Long-range picks can bring a ranked unit down before it trades, putting everything it built up at risk.
- Mark (weapon trait): Marking the veteran lets the whole team focus it before it can pull back.

#### Strengths

- Energy pool (resource): A player who keeps hitting can go on firing far longer than one bar should allow. Paid for by: Energy pool (resource).
- Earn veterancy (ability): Its rank also strengthens the teammates around it, and their fighting ranks it up. Paid for by: Earn veterancy (ability).
- Strike back when hit (ability): It can strike back at enemies who attack it up close, so brawlers and flankers take a real risk. Paid for by: Strike back when hit (ability).

#### Weaknesses

- Energy pool (resource): Every miss is energy that does not come back, so cover and dodging starve the weapon.
- Earn veterancy (ability): It must stay near the fight to rank up and boost others, and losing it drops the whole group's bonus.
- Strike back when hit (ability): The reflection lasts only a moment and then waits out a cooldown, so attackers hold fire until it drops.
- Light (armour): Drawn out shootouts rarely end well for you.

#### Balance hints

Cost Medium, power 6 of 10, complexity 5 of 10, 3 keys. Without its parts: cost Low, power 3.

#### Counterplay

- Watch its energy bar and wait it out: once the bar is empty its strongest attack is gone, and so are its other abilities.
- Make it waste energy: stay out of reach or behind cover, because it pays whether it hits or not.
- Focus the veteran: its rank is on show, and finishing it off for good erases everything it built up.
- Test it before you commit: see how it answers an attack, then strike from where or when it can't.

#### Inspiration

- Patterns: `fuel-weapon-with-energy`, `earn-veterancy`, `retaliate-on-hit`
- Source units: `sc2.protoss.oracle`

### Iris Grace

An Empire hover disc that clears out soldiers with an acid sprayer, a second turret with a pulse gun and a rear flamethrower. Three flat copies of you stand where you last parked.

*A medium Empire hovercraft: It shrinks an enemy vehicle for a while.*

Hovercraft · T2 · Empire · role: Anti-infantry, Frontline assault (also), Artillery / siege (also) · spice 5 · seed `empire-wild-23~1`

#### Body

- Moves: Hover (Drift), Medium speed; Crush
- Body: Disc, Medium; Crewed machine; Open
- Armour: Medium (Directional armour, Zonal damage)
- Sensors: Long sight
- Crew: Solo
- On death: Bail out

#### Weapons

- Main: Chemical / radiation, Toxic damage, Lobbed, Short range, Slow turret mount; hits Infantry, Ground vehicles, Structures; traits: Splash; fired from the Driver / pilot seat

#### Parts

- Main gun: **Puddles first**. Short taps leave puddles. One long burst sets them all off. In a fight: teammates walk through them too.
- Roof: **Second turret with a pulse gun** (fires by itself). Picks the enemy you are not aiming at and shoots that one. In a fight: slow to turn, and heavy. Costs: +20% price, 10% slower.
- Front: **Bumper winch**. Hooks a stuck teammate or a wreck by itself and drags it along. In a fight: you drive slower with something on the cable. Costs: +5% price.
- Sides: **Side mine racks**. Drop a small mine left and right every few metres while you turn hard. In a fight: you leave a trail that shows where you went. Costs: +10% price.
- Rear: **Rear flamethrower** (fires by itself). A small turret that watches your back and shoots at chasers. In a fight: it only turns through the rear half. Costs: +10% price, 5% slower.
- Lift and engine: **Skirt blades**. Blades under the skirt cut up anyone you glide over. In a fight: worn down by rubble. Costs: +5% price.
- Inside: **Overflow valve**. Take three hits in two seconds and steam blasts everyone away from you. In a fight: then it needs half a minute. Costs: +5% price.
- Inside: **Trophy hooks**. Hang a piece of each kill on the hull. Every piece blocks one small hit. In a fight: you lose them all with the hull. Costs: +5% price.
- Breaks a rule: **Paper army**. Three flat copies of you stand where you last parked. In a fight: from the side they are as thin as paper. Costs: +10% price.
- All parts together: +70% price, 15% slower.

#### How the parts work together

- Wisteria Bind (Q) buys you the extra second that the paper copies need.
- Slowed by Wisteria Bind (Q), they can't get out of the way of the acid sprayer.
- The trophy hooks take the hits on the way in, so the skirt blades get there.
- The bumper winch keeps them inside the spot that the side mine racks cover.

#### One fight

1. Get close behind the paper copies before anyone looks your way.
2. Sweep the acid sprayer across the whole group.
3. Then use Wisteria Bind (Q) and let the team shoot at soft metal.
4. Throw them off with the overflow valve and back away.

#### At the first rank, choose one

- Roof: **Shell catcher**. A small launcher shoots the first rocket or missile out of the air. In a fight: two shots, then it reloads for a long time. Costs: +15% price, 5% slower.
- Sides: **Blast bricks**. Bricks blow outwards when a shell hits them. The shell fizzles, and anyone beside you is thrown back. In a fight: your own infantry should not walk next to you. Costs: +10% price, 5% slower.

#### What it cannot do

- Its reach is short. Stay two houses away.
- It can't touch anything that flies.

#### Abilities

- **Wisteria Bind** (signature): Active, Medium cooldown, key Q. It shrinks an enemy vehicle for a while. The shrink lasts longer on enemies who are doing better, such as higher-tier vehicles or players on a kill streak.
- **Overclock yourself**: Toggle / mode switch, Spammable cooldown, key R. The boost eats the unit's own health every second it runs and is switched off by hand; left on too long, it destroys the unit.
- **Pull a target**: Channel, Long cooldown, key Shift. Dropping a lifted target over water, a ledge or onto other enemies deals heavy damage to it and to whatever it lands on.

#### Team play

Setup and finisher: Focus a shrunk vehicle or crush it: it takes double damage, and any crushing vehicle can kill it by driving over it.

#### How it plays

- As the player: You pick the biggest threat on the field and turn it into a nuisance: the super-heavy tank about to break your line suddenly fires pebbles. You choose the moment: just before you commit to a fight, or to finish off a target before it gets away. Your pull rewards aim and timing: grab the enemy that is standing out of position.
- Facing it: Your unit visibly shrinks, its reach and sight drop on the HUD, and a timer shows how long it lasts. While it has you, you can't fire. A short yank ends by itself; if it drags on, hold F to struggle free and call for help.
- For teammates: Strike as soon as it lands: a shrunk vehicle is faster and can get away if nobody follows up.
- What others see: A shrunk vehicle is drawn at about half size with a bright pulsing outline, so it reads at once from above even in a crowd.
- Controls: LMB Chemical / radiation, Q Wisteria Bind, R Overclock yourself, Shift Pull a target

#### Strong against

- Heavy or more (armour): Cuts the heaviest tanks down to a fraction of their firepower and makes them easy prey for crushers.
- Crush (movement trait): A shrunk crusher loses its crushing, and other crushers can run it over instead.
- Artillery / siege (role): Artillery hiding behind its front line is dragged into brawling range.
- Marksman / overwatch (role): Snipers holding a far sightline are pulled off it.
- Tank / ground vehicle (class): Lone vehicles are pulled out of the fight, away from their escort.

#### Countered by

- Infantry (class): Soldiers are immune to the shrink, so a team on foot gives it nothing to work on.
- Fast or more (speed): A fast vehicle gets faster still when shrunk and drives out of the fight until the effect wears off.
- Long or more (range): Long-range units back off and keep shooting until the boost is over.
- Splash (weapon trait): Area and burst damage can finish it off when it uses a boost to commit to a fight.
- Armour-piercing (damage): This kind of damage works well against this unit's armour, shields or body.

#### Strengths

- Shrink a target (ability): Makes one enemy vehicle feeble and fragile for a while: it hits far softer, sees and reaches less, takes double damage and can be run over. Paid for by: Shrink a target (ability).
- Overclock yourself (ability): Can spike its speed or firepower for a few seconds to win a fight or catch a target. Paid for by: Overclock yourself (ability).
- Pull a target (ability): Grabs one enemy and pulls it out of its group into your team's guns, and it can't fire while held. Paid for by: Pull a target (ability).
- Directional armour (armour model): Face the danger head on and you outlast an even match. Paid for by: Directional armour (armour model).

#### Weaknesses

- Shrink a target (ability): The shrink does no damage itself and nothing to infantry, and the shrunk vehicle moves faster, so without a follow-up it simply gets away.
- Overclock yourself (ability): Every boost costs it something: its own health, or extra damage taken while it lasts.
- Pull a target (ability): One target at a time; it stands still and holds fire while it pulls, and a missed grab leaves it waiting.
- Directional armour (armour model): Anyone who slips behind you turns a fair fight against you.

#### Balance hints

Cost High, power 7 of 10, complexity 4 of 10, 3 keys. Without its parts: cost Low, power 4.

#### Counterplay

- Pull the shrunk vehicle back: it is faster while small, so it can drive out of the fight until the effect wears off.
- Keep enemy crushers away from a shrunk teammate and cover it while it is fragile.
- Back off and wait it out: once the boost is over, the unit loses its edge.
- Dodge the grab or break line of sight before the pull starts; it is easy to see and often loud.

#### Inspiration

- Patterns: `shrink-target`, `overclock-self`, `pull-target`
- Source units: `ra3.allied.cryocopter`
