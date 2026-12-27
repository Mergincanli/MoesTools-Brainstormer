# Sample cards

Twelve units, straight out of the card generator: nothing on them was put together by hand. Each one is what the
rules make of one seed: a card, with the parts of the [workshop](workshop-rules.md) on it. Read them to judge whether
the units feel right.

Every weight, count and point behind these cards is a starting value. They will change as the rules are tuned,
and so will the units.

Roll your own: `npm run roll -- --seed <any text>`. Add `--flavour soviet`, `--tier t2`, `--class walker`, `--role scout`, `--spice 4` or `--parts 8` to steer it,
and `--count 5` for five at once.

Rolled on data version `1966fd58487dbafea35d0a9e3e1ee9ecb7290dc15417dee531760556fb69066b` with generator version 0.5.0.

Spice runs from 1 (grounded: common parts that fit the flavour) to 5 (wild: rare mixes).

## The three flavours at each tier

Spice 2 at tier 1 and spice 3 at tiers 2 and 3. The flavour and the tier were chosen; the dice chose the rest. Each unit
has five extra parts, as many as it gets when nobody chooses.

### Bellows-12

A small Soviet powered suit that hunts aircraft with a flamethrower, a charge launcher and a shoulder flak gun. Piston Moat (Q) covers the ground around you while the flamethrower needs your attention.

*A small Soviet soldier: Set down a few visible canisters ahead of time; each vents its gas when an enemy comes close or shoots it.*

Infantry · T1 · Soviets · role: Anti-air, Area denial (also), Anti-armour (also) · spice 2 · seed `soviet-t1-6~1`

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

- Main gun: **Runs hot**. Glowing barrels do double damage. Glow too long and they lock up. In a fight: you play with the red zone.
- Helmet: **Drone pad**. A small drone circles you and points at the nearest hidden enemy. In a fight: one stray shot takes it down for twenty seconds. Costs: +10% price.
- Shoulders: **Shoulder flak gun** (fires by itself). Locks on to what you keep hitting and fires on the third hit. In a fight: you carry the weight on one side. Costs: +10% price, 5% slower.
- Backpack: **Cable pack**. Leaves a thin wire behind you that trips whoever runs after you. In a fight: teammates trip as well. Costs: +5% price.
- Boots: **Spring heels**. Jump from a roof and you bounce back up from whoever you land on. In a fight: you land hard when nobody is there. Costs: +5% price.
- Belt: **Folding tripod**. Stand still for a second and the gun hits further and tighter. In a fight: you can only turn a quarter circle. Costs: +5% price, 5% slower.
- All parts together: +35% price, 10% slower.

#### How the parts work together

- Piston Moat (Q) covers the ground around you while the flamethrower needs your attention.
- The cable pack keeps them inside the spot that the charges cover.
- The drone pad keeps watch while the folding tripod keeps you busy.
- The spring heels shove them together, right where Piston Moat (Q) hurts most.

#### One fight

1. Let the spring heels carry you in before they can set up.
2. Open up with the flamethrower and keep it on them.
3. Then use Piston Moat (Q) to make that ground yours.
4. Leave the charges between you and them.

#### At the first rank, choose one

- Belt: **Flare belt**. A flare drops where you were hit from and lights up the shooter. In a fight: it lights you up as well. Costs: +5% price.
- Helmet: **Loud radio**. What you look at while you kneel shows on the team's map. In a fight: enemies close by hear the radio. Costs: +5% price.

#### What it cannot do

- Its reach is short. Stay two houses away.
- It is slow. Make it come to you, then go around.
- Nothing on it stops a hit. Whoever shoots first wins.

#### Abilities

- **Piston Moat** (signature): Active, Short cooldown, key Q. Set down a few visible canisters ahead of time; each vents its gas when an enemy comes close or shoots it. Unlike a mine it is in plain sight and makes a zone, not a single blast.

#### Team play

Needs an escort: Allies keep enemies inside: a stun, a pull or suppression right after it lands turns the zone into a kill box.

#### How it plays

- As the player: Read where the enemy has to walk (a choke, a capture point, the lane behind a retreating tank) and cover it with your zone.
- Facing it: A coloured ground patch with a sharp rim and a hiss or crackle shows where the zone is: step out, go round, or rush through if the prize is worth it.
- For teammates: On defence, a zone buys teammates time to repair, revive or fall back behind it.
- What others see: A strongly coloured ground patch with a crisp rim, drawn under units but above terrain and readable from the top-down camera at any zoom; the colour tells what it does (green toxic, orange fire, blue slow).
- Controls: LMB Flamethrower, RMB Explosives, Q Piston Moat

#### Strong against

- Infantry (class): Soldiers cross a zone slowly and wear down fast inside it.
- Slow or less (speed): Slow units cannot get out of a zone before it has done its work.
- Organic (nature): Its weapons deal damage that works well on this kind of unit.
- Medium (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Aircraft (class): Ground zones do not reach fliers, which can strike the caster from above.
- Long or more (range): Long-range weapons hit the caster from well outside its zone.
- Heavy or more (armour): Heavy armour shrugs off most zone damage long enough to cross it or to reach the caster.
- Kinetic (damage): This kind of damage works well against this unit's armour, shields or body.
- Explosive (damage): This kind of damage works well against this unit's armour, shields or body.

#### Strengths

- Area denial (role): Denies ground: enemies must leave the zone, go round it or pay to cross. Paid for by: Leave a hazard zone (ability).
- Flamethrower (weapon): Packed enemies suffer together when you sweep the stream across them. Paid for by: Flamethrower (weapon).

#### Weaknesses

- Leave a hazard zone (ability): The zone is fixed to the ground and shows its edge, so alert enemies simply walk round it; its value depends on placement.
- Slow (speed): Anyone who turns to run will likely get away from you.
- Flamethrower (weapon): Nothing in flight can be touched by it.
- Unarmoured (armour): One mistake out in the open is often your last.

#### Balance hints

Cost Low, power 3 of 10, complexity 2 of 10, 2 keys. Without its parts: cost Very low, power 2.

#### Counterplay

- Step out or go round: the zone is fixed to the ground and shows its edge, so leaving it ends the harm.
- Spread out: zones punish packed groups far more than one runner.

#### Inspiration

- Patterns: `leave-hazard-zone`
- Source units: `ra2.iraq.desolator`, `sc2.protoss.high-templar`, `sc2.protoss.mothership`

### Bellows-7

A large Soviet breakthrough walking tank with a rifle, a magnet beam and a roof laser. Crank Breaker (Q) covers the ground around you while the rifle needs your attention.

*A large Soviet walker: Slam the ground: every enemy in the ring is hurt and can only crawl for a few seconds, but can still shoot.*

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
- Chest: **Dozer blade**. Drive into wrecks, crates and small units and they slide ahead of you as moving cover. In a fight: you can't shoot low over the blade while it is down. Costs: +10% price, 10% slower.
- Shoulders: **Shoulder plates**. Turn a shoulder to a shot and it takes half. In a fight: you aim worse while you do. Costs: +5% price, 5% slower.
- Back: **Anchor cable**. Fires a hook into the nearest wall by itself when you fall or get pushed. In a fight: someone can cut the cable. Costs: +5% price.
- Legs and feet: **Stomping soles**. Every heavy step makes small units stumble. In a fight: everyone can feel you coming. Costs: +5% price, 5% slower.
- All parts together: +35% price, 25% slower.

#### How the parts work together

- Crank Breaker (Q) covers the ground around you while the rifle needs your attention.
- The magnet beam keeps them from backing away while Crank Breaker (Q) gets close.
- The anchor cable keeps them inside the spot that the stomping soles cover.
- The shoulder plates keep you alive while the rifle keeps you busy.

#### One fight

1. Let the anchor cable carry you in before they can set up.
2. Make the one shot of the rifle count.
3. Then use Crank Breaker (Q) for the big hit.
4. Throw them off with the magnet beam and back away.

#### At the first rank, choose one

- Chest: **Glare lamps**. Whoever you shine on shows up for your whole team, and can't see past the light. In a fight: the light gives you away at any distance. Costs: +5% price.
- Back: **Field generator**. Stand still and a dome of light covers you and two teammates. In a fight: goes out the moment you fire the main gun. Costs: +15% price, 5% slower.

#### What it cannot do

- It does nothing for its team, so catch it when the team is far away.

#### Abilities

- **Crank Breaker** (signature): Active, Short cooldown, key Q. Slam the ground: every enemy in the ring is hurt and can only crawl for a few seconds, but can still shoot.
- **Hold a beam that builds up**: Channel, Medium cooldown, key R. Its beam keeps its heat for a few seconds after a target dies, so one that finds its next target quickly goes on at full strength.
- **Disable a machine**: Passive. Its hits heat an enemy vehicle to just below its limit, so the vehicle shuts down only if its own firing adds the rest. One that stops shooting in time stays safe.

#### Team play

Setup and finisher: Fire into the group the moment the slam lands, while those enemies are hurt and off balance.

#### How it plays

- As the player: Get in among several enemies on the ground, then slam: the ring hits all of them at once, and you do not have to aim. Pick a target that can't leave and stay on it: the beam is weak at first and deadly after a few seconds. Be in place with your team for the moment the enemy machine stops: that is when you can catch it or kill it.
- Facing it: The blow takes a moment to come down, and a ring on the ground shows how far the wave will reach: be outside that ring, or in the air, when it lands. Get out of its beam and you drop free.
- For teammates: Hold enemies close to it with a pull, a root or a slow, so that the ring catches them all.
- What others see: While the blow is raised, a ring in team colour lights up on the ground around it; then dust and cracks run out to the edge of that ring.
- Controls: LMB Small arms, RMB Magnetic, Q Crank Breaker, R Hold a beam that builds up

#### Strong against

- Squad (crew): Soldiers who move as a group stand inside one ring together, and all of them are hit.
- Deploy / anchor (movement trait): A planted unit cannot step over the edge of the ring before the blow lands.
- Short or less (range): Anyone who has to come close to do harm stands inside the ring while they do it.
- Heavy or more (armour): A big health pool gives the beam the time it needs to reach full heat.
- Structures (target): A building can't step out of the beam.

#### Countered by

- Aircraft (class): Fliers feel nothing of the wave and can shoot from above it all day.
- Long or more (range): Enemies who shoot from far off never come near the ring.
- Fast or more (speed): A quick enemy leaves the beam before it has built up, and it never gets its first kill.
- Silence / disarm (weapon trait): Silenced in the middle of its run, it can only watch the heat drain away.
- Raider / flanker (role): A flanker reaches it while its beam and its eyes are on somebody else.

#### Strengths

- Slam the ground (ability): Hits every enemy on the ground around it at once, with no need to aim. Paid for by: Slam the ground (ability).
- Hold a beam that builds up (ability): Once hot, the beam can go from one kill to the next without starting over. Paid for by: Hold a beam that builds up (ability).
- Disable a machine (ability): Heats enemy machines to the brink, so one that keeps on firing shuts itself down. Paid for by: Disable a machine (ability).

#### Weaknesses

- Slam the ground (ability): The ring starts right under it, so it has to get in among the enemy before the slam does anything.
- Hold a beam that builds up (ability): It has to stay on one target in plain view, and a broken hold throws the build-up away.
- Disable a machine (ability): A machine that holds its fire for a moment never shuts down, and the heat does nothing to soldiers.
- Large (size): Stray shots that would miss a smaller body tend to find you.

#### Balance hints

Cost High, power 6 of 10, complexity 4 of 10, 3 keys. Without its parts: cost Medium, power 5.

#### Counterplay

- Stay out of its reach: the ring has a fixed edge, and nothing beyond that edge is touched.
- Spread out, so that one slam catches one of you and not the whole group.
- Break the stream early, with a wall, with distance or with a shove at its user: what it has built up is lost, at once or step by step.
- Kill or drive off the disabler: it has to come within range of your machines to cripple them.

#### Inspiration

- Patterns: `ground-slam`, `channel-ramping-damage`, `disable-machine`
- Source units: `dow1.dark-eldar.talos`, `hw2.johnson.colossus`, `pa.shared.atlas`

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
3. Then use Hail Haven so the others can go in with you.
4. Leave on Hail Haven, before they reload.

#### At the first rank, choose one

- Shoulders: **Spare plates**. Bolt themselves over the last hole after five quiet seconds. In a fight: four plates for a whole life. Costs: +5% price, 5% slower.
- Chest: **Magnet plate**. Shells aimed at teammates beside you bend towards your front plate. In a fight: you take hits that were not meant for you. Costs: +10% price, 5% slower.

#### What it cannot do

- It sees no more than you do: come from the side.

#### Abilities

- **Hail Haven** (signature): Passive. Picking a teammate up is near-instant while letting riders out is staggered, so a well-timed pickup saves a teammate from a lethal shot.
- **Confuse enemies**: Active, Short cooldown, key R. Victims keep full control, but their markers swap: allies show as enemies and enemies as allies, lock-ons pick allies, and friendly fire is on for them, so they must read the fight themselves.
- **Draw fire**: Active, Medium cooldown, key Shift, Commander seat. On Shift, you steel yourself and call enemies out: for a few seconds you take much less damage yourself, and they do less to anyone else.

#### Team play

Needs an escort: Ping the driver when you need moving, meet it after a respawn, and agree where it should set you down.

#### How it plays

- As the player: Your skill is routing and timing: a safe path, and a drop that lands with your team's push. Your confusion effect does no damage itself; its worth is in the crowd. Press Shift when a teammate is in trouble: for a few seconds the fire meant for them hurts them less or comes to you.
- Facing it: Watch where it is heading: it is bringing teammates that way, so you know what is coming.
- For teammates: Escorts keep anti-armour off the carrier, and the carrier repays them by pulling hurt teammates out of fights.
- What others see: Any riders show as seat pips on its nameplate, with their class icons for the carrier's own team.
- Controls: Driver / pilot: LMB Cannon, R Confuse enemies · Gunner: LMB Sniper · Commander: Shift Draw fire

#### Strong against

- Structures (target): Can move teammates past turrets and fixed defences and set them down behind them.
- Tank / ground vehicle (class): A massed vehicle push turns its guns on itself.
- Frontline assault (role): Frontline groups that brawl close together hit each other hardest.
- Marksman / overwatch (role): A marksman picking off weak teammates finds those shots blunted or drawn away.
- Medium (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Anti-armour (role): A loaded carrier is a prize: killing it leaves whoever it was moving stranded right there.
- Splash (weapon trait): Splash catches it and the teammates beside it as it lets them go.
- Uncrewed machine (nature): Robots and drones have no mind to confuse and can hunt the carrier freely.
- Aircraft (class): Aircraft catch the carrier on its way in, before the effect goes off.
- Long or more (range): Long-range fire kills the carrier before it reaches the group.

#### Strengths

- 2 or more (passenger seats): Moves several teammates faster than they walk, protected inside, and puts them down where the team needs them. Paid for by: 2 or more (passenger seats).
- Confuse enemies (ability): Breaks up a bunched enemy group: for a few seconds enemy fire can land on their own side. Paid for by: Confuse enemies (ability).
- Draw fire (ability): It is hardest to kill at the very moment when shooting anyone else is worth little. Paid for by: Draw fire (ability).

#### Weaknesses

- 2 or more (passenger seats): Riders can't fight from inside, so a loaded carrier caught in the open takes several players out of the fight, and if it dies they are thrown out hurt.
- Confuse enemies (ability): Short, and victims keep full control, so players who read the fight can still find your team; immune units ignore it.
- Draw fire (ability): Once the call is over it stands among its enemies with no protection left and a long wait ahead.
- Critical burn (armour model): Badly hurt, you seize up and burn unless a teammate saves you.

#### Balance hints

Cost Very high, power 9 of 10, complexity 10 of 10, 3 keys. Without its parts: cost Very high, power 8.

#### Counterplay

- Catch it loaded: kill it while it is moving teammates, before it gets them where they are going.
- Cover the drop: teammates are easiest to hit just as it lets them go, so have splash and pre-aimed fire ready there.
- Spread out: a confused unit with no friend in reach can't hurt its own side, though it may still fire on the user's units.
- Wait it out: it lasts only a few seconds, so step out of reach or hold your fire, then pick your targets again.

#### Inspiration

- Patterns: `carry-passengers`, `confuse-enemies`, `draw-fire`
- Source units: `sc2.protoss.warp-prism`, `sc2.terran.medivac`, `uaw.novus.vertigo`

### Aster R6

An Allied tank that clears out soldiers with a machine gun, a rocket rack and a roof missile launcher. Glint Mask (Q) hides you for the seconds that the machine gun needs.

*A medium Allied vehicle: A smoke canister bursts into a short wall of clouds across the line of fire.*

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

- Glint Mask (Q) hides you for the seconds that the machine gun needs.
- The rockets cover the ground around you while Glint Mask (Q) needs your attention.
- The mirror plates keep you alive while the machine gun keeps you busy.
- The roof missile launcher finishes them off, and the shell press turns each kill into something.

#### One fight

1. Stay back and start from as far as the roof missile launcher reaches.
2. Open up with the machine gun and keep it on them.
3. Then use Glint Mask (Q) and be gone from their screens.
4. Leave behind Glint Mask (Q).

#### At the first rank, choose one

- Front: **Folding gun shield**. Stand still for a second and two plates fold out in front of you. In a fight: your back stays bare, and the plates fold in when you move. Costs: +5% price, 5% slower.
- Sides: **Spare plates**. Bolt themselves over the last hole after five quiet seconds. In a fight: four plates for a whole life. Costs: +5% price, 5% slower.

#### What it cannot do

- It sees no more than you do: come from the side.

#### Abilities

- **Glint Mask** (signature): Active, Long cooldown, key Q. A smoke canister bursts into a short wall of clouds across the line of fire.

#### Team play

Bait and trap: Smoke can cover a revive or a wounded teammate's escape from enemy guns.

#### How it plays

- As the player: Use your smoke to shut out enemy guns while your team moves up, or to break off a losing fight.
- Facing it: A cloud appears on the ground: you cannot see or aim at anything in or behind it, but you know where it is.
- For teammates: The smoke-layer screens a vehicle or an assault squad crossing a field of fire.
- What others see: From above, the cloud is drawn as a soft grey patch with a clear edge, so both teams can see its size.
- Controls: Driver / pilot: LMB Machine gun, Q Glint Mask · Gunner: LMB Rockets

#### Strong against

- Long or more (range): Long-range shooters cannot pick targets in or behind the cloud.
- Marksman / overwatch (role): A marksman needs a clear line of sight to a target, which the cloud takes away.
- Unarmoured (armour): Its weapons deal damage that is strong against this armour.
- Light (armour): Its weapons deal damage that is strong against this armour.
- Structures (target): Its weapons deal damage that is strong against this kind of target.

#### Countered by

- Splash (weapon trait): Area fire lands in the cloud without needing to see.
- Flamethrower (weapon): Flame weapons can fire into the cloud without seeing who is in it.
- Short (range): Units inside see enemies right beside them, so short-range fighters can hunt in the cloud.
- Kinetic (damage): This kind of damage works well against this unit's armour, shields or body.
- Explosive (damage): This kind of damage works well against this unit's armour, shields or body.

#### Strengths

- Lay smoke (ability): Blocks sight across an area for a short time, so teammates can cross, retreat or revive unseen, or an enemy gun line is blinded. Paid for by: Lay smoke (ability).
- Amphibious (movement trait): Water that others must walk around becomes your way in. Paid for by: Amphibious (movement trait).
- Driver + gunner (crew): Two players can split steering and shooting, and cover more at once. Paid for by: Driver + gunner (crew).
- Rockets (weapon): A quick volley can knock a target out before help arrives. Paid for by: Rockets (weapon).

#### Weaknesses

- Lay smoke (ability): The cloud is no shield: fire aimed at the ground still lands, and enemies who walk in see what is right beside them.
- Amphibious (movement trait): Out on the water there is nowhere to duck for cover.
- Driver + gunner (crew): Alone at the controls, you miss what a partner would catch.
- Rockets (weapon): Cover saves anyone who sees the smoke trail early enough.

#### Balance hints

Cost Medium, power 2 of 10, complexity 3 of 10, 2 keys. Without its parts: cost Low, power 1.

#### Counterplay

- If someone hides in the cloud, fire blind into it with grenades, mortars or other area weapons; they need no line of sight.
- Walk into or round the cloud: units inside see whatever is right beside them, and a short-range fighter wins there.

#### Inspiration

- Patterns: `lay-smoke`
- Source units: `iron-harvest.polania.mocny`, `sc2.zerg.viper`

### Meridian A4

A large Allied long-range gunship with a prism beam, a plasma gun and a paired laser. Slowed by Rime Hold (Q), they can't get out of the way of the prism beam.

*A large Allied aircraft: A targeted shot shrinks one enemy vehicle or ship: for a while it is faster but feeble, fragile and crushable.*

Aircraft · T2 · Allies · role: Marksman / overwatch, Anti-armour (also), Disabler / control (also) · spice 3 · seed `allied-t2-33~1`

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
- Spine: **Command antenna**. What you aim at is marked for everyone within earshot. In a fight: loses the mark as soon as you look away. Costs: +5% price.
- Wings: **Flares**. Hot decoys drop by themselves when a missile comes for you. In a fight: two bunches, then you land for more. Costs: +5% price.
- Engines: **Hover lock**. Hang still and your shots stop drifting. In a fight: hanging still is what they are waiting for. Costs: +5% price.
- Hold: **Spotter's window**. Sees people hiding under roofs and trees. In a fight: only when you fly slowly. Costs: +5% price.
- All parts together: +30% price, 5% slower.

#### How the parts work together

- Slowed by Rime Hold (Q), they can't get out of the way of the prism beam.
- The command antenna shows you where they are, and the plasma gun only needs a clear line.
- Rime Hold (Q) slows them down just enough for the paired laser to hit.
- The flares hide you for the seconds that the hover lock needs.

#### One fight

1. Get close behind the flares before anyone looks your way.
2. Hook the prism beam onto someone and keep moving.
3. Then use Rime Hold (Q) and let the team shoot at soft metal.
4. There is no way out. Win it, or do not start it.

#### At the first rank, choose one

- Hold: **Belly plate**. Small arms from the ground can't hurt you. In a fight: heavy: you turn wider. Costs: +10% price, 10% slower.
- Tail: **Smoke exhaust**. Your exhaust turns black at top speed and hides everything behind you. In a fight: the trail points straight back at you. Costs: +5% price.

#### Abilities

- **Rime Hold** (signature): Active, Short cooldown, key Q. A targeted shot shrinks one enemy vehicle or ship: for a while it is faster but feeble, fragile and crushable. Infantry are immune.
- **Drain health**: Channel, Medium cooldown, key R. Hold a beam on one enemy in reach: their health flows into you until you let go, they get away or something solid comes between you.
- **Set up the big hit**: Passive. A pulse or field around the unit charges every enemy vehicle inside it, so it sets up a whole column without aiming.

#### Team play

Setup and finisher: Focus a shrunk vehicle or crush it: it takes double damage, and any crushing vehicle can kill it by driving over it.

#### How it plays

- As the player: You pick the biggest threat on the field and turn it into a nuisance: the super-heavy tank about to break your line suddenly fires pebbles. Press R with an enemy in reach: what they lose comes to you. It takes two steps: first an enemy is set up, then a hit cashes it in.
- Facing it: Your unit visibly shrinks, its reach and sight drop on the HUD, and a timer shows how long it lasts.
- For teammates: Strike as soon as it lands: a shrunk vehicle is faster and can get away if nobody follows up.
- What others see: A shrunk vehicle is drawn at about half size with a bright pulsing outline, so it reads at once from above even in a crowd.
- Controls: Driver / pilot: LMB Prism, Q Rime Hold, R Drain health · Gunner: LMB Plasma / energy bolt

#### Strong against

- Heavy or more (armour): Cuts the heaviest tanks down to a fraction of their firepower and makes them easy prey for crushers.
- Crush (movement trait): A shrunk crusher loses its crushing, and other crushers can run it over instead.
- Slow or less (speed): Slow enemies cannot get out of its reach before it has fed on them.
- Tank / ground vehicle (class): Charged enemy vehicles are set up to be punished, so the whole team can focus them down.
- Medium (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Infantry (class): Soldiers are immune to the shrink, so a team on foot gives it nothing to work on.
- Fast or more (speed): A fast vehicle gets faster still when shrunk and drives out of the fight until the effect wears off.
- Long or more (range): Long-range attackers hurt it from beyond its reach, so it has nobody to feed on.
- Silence / disarm (weapon trait): A silence keeps it from starting a drain.
- Armour-piercing (damage): This kind of damage works well against this unit's armour, shields or body.

#### Strengths

- Shrink a target (ability): Makes one enemy vehicle feeble and fragile for a while: it hits far softer, sees and reaches less, takes double damage and can be run over. Paid for by: Shrink a target (ability).
- Drain health (ability): It mends in the middle of a fight by taking health straight out of an enemy. Paid for by: Drain health (ability).
- Set up the big hit (ability): Charges a whole column of vehicles at once, without aiming at any of them. Paid for by: Set up the big hit (ability).

#### Weaknesses

- Shrink a target (ability): The shrink does no damage itself and nothing to infantry, and the shrunk vehicle moves faster, so without a follow-up it simply gets away.
- Drain health (ability): With no enemy in reach, or with the link broken, it gets nothing back.
- Set up the big hit (ability): It has to get in among the vehicles it wants to charge, and soldiers and buildings feel nothing.
- Short (sight): Enemies burst out of the dark before you are ready for them.

#### Balance hints

Cost High, power 8 of 10, complexity 6 of 10, 3 keys. Without its parts: cost High, power 7.

#### Counterplay

- Pull the shrunk vehicle back: it is faster while small, so it can drive out of the fight until the effect wears off.
- Keep enemy crushers away from a shrunk teammate and cover it while it is fragile.
- Keep your distance or put cover between you: its drain reaches only so far.
- Break contact early: in cover or out of reach, nothing more builds up on you.

#### Inspiration

- Patterns: `shrink-target`, `drain-health`, `freeze-and-shatter`
- Source units: `ra3.allied.cryocopter`

### Meridian L2

A huge Allied support spider walker with a set of blades, a laser and a rear freeze ray. A copy of you repeats everything you did three seconds ago. Enemies can't tell which is which.

*A huge Allied walker: Pick an enemy in sight and charge until you reach it, bashing anything you pass; the target is warned*

Walker / mech · T3 · Allies · role: Support · spice 3 · seed `allied-t3-17~1`

#### Body

- Moves: Many legs (Pivot (tank controls)), Medium speed; Boost, Amphibious
- Body: Spider frame, Huge; Crewed machine; Open
- Armour: Super-heavy (Charged shield)
- Sensors: Long sight
- Crew: Solo
- On death: Bail out

#### Weapons

- Main: Melee weapon, Energy damage, Melee, Melee range, Free aim mount; hits Infantry, Ground vehicles, Structures; traits: Spin-up, Knockback, Lingering zone; fired from the Driver / pilot seat
- Second: Laser, Energy damage, Beam, Medium range, Free aim mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Charge-up, Spin-up; fired from the Driver / pilot seat

#### Parts

- Main gun: **Wide swing**. Hits everyone in a half circle and throws them back. In a fight: you stop for a moment after each swing.
- Shoulders: **Shoulder plates**. Turn a shoulder to a shot and it takes half. In a fight: you aim worse while you do. Costs: +5% price, 5% slower.
- Back: **Rear freeze ray** (fires by itself). A small turret that watches your back and shoots at chasers. In a fight: it only turns through the rear half. Costs: +10% price, 5% slower.
- Legs and feet: **Spiked soles**. Anything you step over keeps limping for a while. In a fight: they tear up the ground, so your path stays visible. Costs: +5% price, 5% slower.
- Inside: **Hidden hatch**. When the hull dies you get out on the far side, unseen. In a fight: you are on foot with a pistol. Costs: +5% price.
- Inside: **Overflow valve**. Take three hits in two seconds and steam blasts everyone away from you. In a fight: then it needs half a minute. Costs: +5% price.
- Breaks a rule: **Has a shadow**. A copy of you repeats everything you did three seconds ago. Enemies can't tell which is which. In a fight: the copy does no damage. Costs: +20% price.
- All parts together: +50% price, 15% slower.

#### How the parts work together

- The blades need you close, and Rime Rush (Space) closes the gap.
- The shadow hides the last stretch, so Rime Rush (Space) starts at arm's length.
- The rear freeze ray slows them down just enough for the laser to hit.
- The overflow valve shoves them together, right where the spiked soles hurt most.

#### One fight

1. Get close behind the shadow before anyone looks your way.
2. Go through them with the blades, not up to them.
3. Then use Rime Rush (Space) to be somewhere else at once.
4. Leave behind the hidden hatch.

#### At the first rank, choose one

- Head: **Drone pad**. A small drone circles you and points at the nearest hidden enemy. In a fight: one stray shot takes it down for twenty seconds. Costs: +10% price.
- Chest: **Magnet plate**. Shells aimed at teammates beside you bend towards your front plate. In a fight: you take hits that were not meant for you. Costs: +10% price, 5% slower.

#### What it cannot do

- It does nothing for its team, so catch it when the team is far away.

#### Abilities

- **Rime Rush** (signature): Channel, Short cooldown, key Space. Pick an enemy in sight and charge until you reach it, bashing anything you pass; the target is warned, a stun, root or sleep ends the charge, and the recharge starts only when it ends.
- **Resupply allies**: Active, Medium cooldown, key R. Give one teammate close by a fresh start: their gun is full and their abilities are ready again at once. After that you have to wait a long time before you can do it again.
- **Garrison or transport**: Passive. Hitch a teammate's slow field gun or crippled vehicle behind you and drag it into position; the towed teammate can't drive until unhitched.

#### Team play

Setup and finisher: A dasher opens fights by reaching the back line first, and teammates follow up while the enemy turns to face it.

#### How it plays

- As the player: Press Space to surge ahead far faster than your normal pace. Once it is spent you are back at that pace until the dash returns, so pick the moment. Press R to resupply teammates: they get back ammo and charges they have used up. Your skill is routing and timing: a safe path, and a drop that lands with your team's push.
- Facing it: A dash has a short tell (an engine rev, a crouch, a flare), so you can get out of its path or put something in the way.
- For teammates: It can bait: it dashes in to draw fire, then falls back and leads the enemy into your guns.
- What others see: A clear tell at the start (engine rev, dust kick, exhaust flare) and a streak or after-image along the path, readable from above.
- Controls: LMB Melee weapon, RMB Laser, Space Rime Rush, R Resupply allies

#### Strong against

- Lobbed (delivery): Shells that take a while to land on a point miss a unit that bursts out of the impact area.
- Structures (target): Can move teammates past turrets and fixed defences and set them down behind them.
- Medium (armour): Its weapons deal damage that is strong against this armour.
- Heavy (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Root / pin (weapon trait): A root can stop a dash or a charge where it stands and keeps the unit from bursting away.
- Slow (weapon trait): A slow can cut its bursts of speed short.
- Raider / flanker (role): Fast flankers reach the giver before the gift is handed over.
- Marksman / overwatch (role): Picks off the teammate who got the gift before they can use it.
- Anti-armour (role): A loaded carrier is a prize: killing it leaves whoever it was moving stranded right there.

#### Strengths

- Boost (movement trait): A burst of speed on a key closes the last gap to a target, breaks away from a losing fight or crosses open ground faster than its normal pace allows. Paid for by: Boost (movement trait).
- Resupply allies (ability): Can make one teammate ready to fire everything a second time, at the moment it counts. Paid for by: Resupply allies (ability).
- Garrison or transport (ability): Drags a slow teammate's gun or a crippled vehicle into place far faster than it could move itself. Paid for by: Garrison or transport (ability).
- Super-heavy (armour): Fire that would end anyone else barely slows your advance. Paid for by: Super-heavy (armour).

#### Weaknesses

- Boost (movement trait): The enemy can see the burst coming and block it, and once spent it leaves the unit at its normal pace until the dash comes back.
- Resupply allies (ability): It helps one teammate once, and then you wait a long time for the next gift.
- Garrison or transport (ability): While towing it is slow and turns badly, and the towed teammate can't move on their own.
- Super-heavy (armour): Several enemies will gang up, since taking you down wins the fight.

#### Balance hints

Cost Very high, power 6 of 10, complexity 3 of 10, 3 keys. Without its parts: cost Very high, power 4.

#### Counterplay

- Read the tell and get out of its path, or put a wall, a barrier or a heavy teammate in the way.
- Slow, root or stun it: a slow shortens the burst, and a root or stun stops a charge where it stands.
- Kill the supplier or cut off its supplies, and the teammates it feeds soon run dry.
- Catch it loaded: kill it while it is moving teammates, before it gets them where they are going.

#### Inspiration

- Patterns: `dash`, `resupply-allies`, `carry-passengers`
- Source units: `dow1.orks.squiggoth`, `sc2.terran.medivac`, `sc2.zerg.hydralisk`

### Wisteria Mist

An Empire gun truck that holds ground with an autocannon, a repair arm and a rocket rack. The shell catcher takes the hits on the way in, so Heron Stride (Space) gets there.

*A medium Empire vehicle: The burst is also the attack: it knocks aside and hurts what it meets on the way, large chargers run over smaller units*

Tank / ground vehicle · T1 · Empire · role: Area denial, Raider / flanker (also) · spice 2 · seed `empire-t1-6~1`

#### Body

- Moves: Wheels (Steer), Very fast speed; Boost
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

- The shell catcher takes the hits on the way in, so Heron Stride (Space) gets there.
- With the repair arm your friends stay near, and the autocannon pays them back.
- The sideways steering gets you there before they turn around, and up close Heron Stride (Space) wins.
- The foam bar keeps the group standing while the autocannon gives it a reason to stay together.

#### One fight

1. Let the sideways steering carry you in before they can set up.
2. Open up with the autocannon and keep it on them.
3. Then use Heron Stride (Space) to be somewhere else at once.
4. Leave on Heron Stride (Space), before they reload.

#### At the first rank, choose one

- Roof: **Blinker lamp**. Flickers so fast that homing shots lose you. In a fight: hurts the eyes of teammates who stand too close. Costs: +5% price.
- Front: **Dozer blade**. Drive into wrecks, crates and small units and they slide ahead of you as moving cover. In a fight: you can't shoot low over the blade while it is down. Costs: +10% price, 10% slower.

#### Abilities

- **Heron Stride** (signature): Channel, Medium cooldown, key Space. The burst is also the attack: it knocks aside and hurts what it meets on the way, large chargers run over smaller units, and it slams the first thing it can't pass, then stops.
- **Launch drones**: Passive. It buys one drone that follows it until shot down. The drone can be a gun, scout or repair drone, is bought again when lost, and falls when its owner dies.

#### Team play

Setup and finisher: A dasher opens fights by reaching the back line first, and teammates follow up while the enemy turns to face it.

#### How it plays

- As the player: Press Space to surge ahead far faster than your normal pace. Once it is spent you are back at that pace until the dash returns, so pick the moment. There is no key: you buy one drone of a type at a depot or on the spawn screen, it follows you until it is shot down, and you buy it again.
- Facing it: A dash has a short tell (an engine rev, a crouch, a flare), so you can get out of its path or put something in the way.
- For teammates: It can bait: it dashes in to draw fire, then falls back and leads the enemy into your guns.
- What others see: A clear tell at the start (engine rev, dust kick, exhaust flare) and a streak or after-image along the path, readable from above.
- Controls: Driver / pilot: LMB Autocannon, Space Heron Stride · Gunner: LMB Repair tool

#### Strong against

- Infantry (class): Soldiers on its line are knocked aside and hurt, and a large or huge charger runs them over.
- Structures (target): Its drones or minions help it against buildings and fixed defences, so it need not face them alone.
- Deploy a turret (ability): Its drones or minions can make a turret waste its fire on them.
- Medium (armour): Its weapons deal damage that is strong against this armour.
- Heavy (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Root / pin (weapon trait): A root can stop a dash or a charge where it stands and keeps the unit from bursting away.
- Slow (weapon trait): A slow can cut its bursts of speed short.
- Anti-air (role): Anti-air guns and flak can shoot down whatever it sends into the air.
- Splash (weapon trait): Area damage clears its drones or minions, several at once where they bunch up.
- EMP (weapon): EMP can destroy its drones or minions, and hacking can shut them off for a moment.

#### Strengths

- Dash (ability): Its charge closes the gap and hits in one move, knocking aside or running over what lies on its line. Paid for by: Dash (ability).
- Launch drones (ability): Its drones or minions can work round corners and soak a few shots, so one player can press two places at once. Paid for by: Launch drones (ability).
- Autocannon (weapon): Ground or sky, you can hammer whatever shows up with it. Paid for by: Autocannon (weapon).
- Repair tool (weapon): Teammates who would have limped home stay in the fight. Paid for by: Repair tool (weapon).

#### Weaknesses

- Dash (ability): The charge runs straight and ends at the first wall or heavy target, and a stun cancels it, so a wasted charge leaves it stranded until the key recharges.
- Launch drones (ability): Its drones or minions can be shot down, usually fall if their owner dies, and take time or money to replace.
- Autocannon (weapon): Darting targets step out of its shells before they arrive.
- Repair tool (weapon): It cannot hurt anyone, however badly you want it to.

#### Balance hints

Cost Medium, power 5 of 10, complexity 4 of 10, 2 keys. Without its parts: cost Very low, power 4.

#### Counterplay

- Read the tell and get out of its path, or put a wall, a barrier or a heavy teammate in the way.
- Slow, root or stun it: a slow shortens the burst, and a root or stun stops a charge where it stands.
- Shoot its drones or minions: each has its own health, so steady fire brings it down.

#### Inspiration

- Patterns: `dash`, `launch-drones`
- Source units: `hw1.covenant.ghost`, `sc2.terran.medivac`, `sc2.zerg.hydralisk`

### Koi Grace

A small Empire powered suit that hunts armour with a cannon and side plasma guns. Bamboo Snare (Q) slows them down just enough for the cannon to hit.

*A small Empire walker: Victims keep full control, but their markers swap: allies show as enemies and enemies as allies, lock-ons pick allies*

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
- Chest: **Folding gun shield**. Stand still for a second and two plates fold out in front of you. In a fight: your back stays bare, and the plates fold in when you move. Costs: +5% price, 5% slower.
- Shoulders: **Side plasma guns** (fires by itself). One on each flank. They shoot whatever comes close on their own side. In a fight: short reach, and they never look ahead. Costs: +15% price, 5% slower.
- Back: **Field generator**. Stand still and a dome of light covers you and two teammates. In a fight: goes out the moment you fire the main gun. Costs: +15% price, 5% slower.
- Legs and feet: **Stomping soles**. Every heavy step makes small units stumble. In a fight: everyone can feel you coming. Costs: +5% price, 5% slower.
- Inside: **Shell press**. Presses a heavy shell from every wreck you drive over. In a fight: holds two. The third is wasted. Costs: +5% price.
- All parts together: +45% price, 20% slower.

#### How the parts work together

- Bamboo Snare (Q) slows them down just enough for the cannon to hit.
- Bamboo Snare (Q) shoves them together, right where the stomping soles hurt most.
- The side plasma guns cover the ground around you while the field generator needs your attention.
- The cannon finishes them off, and the shell press turns each kill into something.

#### One fight

1. Go in front first and let the folding gun shield take what they throw.
2. Hold on until both barrels of the cannon are ready.
3. Then use Bamboo Snare (Q) and they get slower and worse.
4. Throw them off with Bamboo Snare (Q) and back away.

#### At the first rank, choose one

- Shoulders: **Grab rails**. Up to three teammates on foot can hang on and shoot from there. In a fight: they fall off when you are hit hard. Costs: +5% price.
- Head: **Command antenna**. What you aim at is marked for everyone within earshot. In a fight: loses the mark as soon as you look away. Costs: +5% price.

#### What it cannot do

- It sees no more than you do: come from the side.
- It does nothing for its team, so catch it when the team is far away.

#### Abilities

- **Bamboo Snare** (signature): Active, Long cooldown, key Q. Victims keep full control, but their markers swap: allies show as enemies and enemies as allies, lock-ons pick allies, and friendly fire is on for them, so they must read the fight themselves.
- **Unleash on death**: Triggered. When you are destroyed, a pulse jams the enemy machines close by: for a few seconds they crawl and can't use their abilities, though their guns still fire.
- **Reinforce a squad**: Active, Short cooldown, key R. On R, set up a forward post (by claiming a building, or by giving up the unit itself) where squads, teammates' included, can top up their losses until the enemy destroys or retakes it.

#### Team play

Setup and finisher: Follow up with a strike while the enemy is confused.

#### How it plays

- As the player: Your confusion effect does no damage itself; its worth is in the crowd. Wait for the enemy to bunch up (a push through a choke point, a group around a tank), use it and get out. Where you die is your last move: fall in the middle of their group or by their guns, not among your own. Press R to keep squads topped up at the front: lost members come back at a friendly source, such as a forward post.
- Facing it: If this catches you, try to get away from your teammates; the effect is short.
- For teammates: Stay out of the confused units' reach: they may fire on you too if you stand near them.
- What others see: Confused units get a ring and an icon that everyone can see from above.
- Controls: LMB Cannon, Q Bamboo Snare, R Reinforce a squad

#### Strong against

- Tank / ground vehicle (class): A massed vehicle push turns its guns on itself.
- Frontline assault (role): Frontline groups that brawl close together hit each other hardest.
- Walker / mech (class): Walkers that finish it up close are left crawling with their abilities off.
- Marksman / overwatch (role): Picking off one member at a time barely dents a squad that refills between shots.
- Medium (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Uncrewed machine (nature): Robots and drones have no mind to confuse and can hunt the carrier freely.
- Aircraft (class): Aircraft catch the carrier on its way in, before the effect goes off.
- Long or more (range): Long-range fire kills the carrier before it reaches the group.
- Infantry (class): Soldiers on foot are not machines, so the pulse does nothing to them.
- Artillery / siege (role): Artillery levels a fixed post from out of reach.

#### Strengths

- Confuse enemies (ability): Breaks up a bunched enemy group: for a few seconds enemy fire can land on their own side. Paid for by: Confuse enemies (ability).
- Unleash on death (ability): Its death slows the machines around it and shuts their abilities off, so its team can catch them. Paid for by: Unleash on death (ability).
- Reinforce a squad (ability): Gives its team a forward spot to top up squads, so infantry stay at the front instead of walking home. Paid for by: Reinforce a squad (ability).
- Overheat (weapon trait): You can hold the pressure on without stopping to reload. Paid for by: Overheat (weapon trait).

#### Weaknesses

- Confuse enemies (ability): Short, and victims keep full control, so players who read the fight can still find your team; immune units ignore it.
- Unleash on death (ability): It pays out only when it dies, and the enemy chooses the last shot: finished from far off, it catches nobody.
- Reinforce a squad (ability): The post stands still and is easy to find; once it is destroyed or retaken, the squads that relied on it lose their refill.
- Overheat (weapon trait): Push too long and you stand there waiting for it to cool.

#### Balance hints

Cost Medium, power 6 of 10, complexity 6 of 10, 2 keys. Without its parts: cost Low, power 5.

#### Counterplay

- Spread out: a confused unit with no friend in reach can't hurt its own side, though it may still fire on the user's units.
- Kill the carrier before it gets close: turrets, aircraft and long-range fire can catch it on the way in.
- Choose where it dies: finish it away from your own group, so that what breaks loose finds nobody near.
- Killing a few only buys time, so finish the whole group or destroy what keeps refilling it.

#### Inspiration

- Patterns: `confuse-enemies`, `unleash-on-death`, `reinforce-squad`
- Source units: `ra2.yuri.chaos-drone`

### Heron Constancy

An Empire strider that hunts armour with a long rifle, a rifle and a shoulder flak gun. Cedar Turn (Q) holds a target still, so the long rifle can't miss.

*A medium Empire walker: Takes only the victim's weapon for a few seconds; the victim keeps moving and can shake free.*

Walker / mech · T3 · Empire · role: Anti-armour, Anti-infantry (also) · spice 3 · seed `empire-t3-26`

#### Body

- Moves: Two legs (Pivot (tank controls)), Very slow speed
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

- Cedar Turn (Q) holds a target still, so the long rifle can't miss.
- The drone pad shows you where they are, and the rifle only needs a clear line.
- The spiked soles buy you the extra second that Cedar Turn (Q) needs.
- The long rifle cracks the armour, and from then on the rifle does full damage.

#### One fight

1. Find them with the search eye before they find you.
2. Make the one shot of the long rifle count.
3. Then let Cedar Turn (Q) finish the work.
4. Leave the shoulder flak gun between you and them.

#### At the first rank, choose one

- Legs and feet: **Stomping soles**. Every heavy step makes small units stumble. In a fight: everyone can feel you coming. Costs: +5% price, 5% slower.
- Shoulders: **Blast bricks**. Bricks blow outwards when a shell hits them. The shell fizzles, and anyone beside you is thrown back. In a fight: your own infantry should not walk next to you. Costs: +10% price, 5% slower.

#### What it cannot do

- It is slow. Make it come to you, then go around.
- Once it is in, it can't get out: cut it off.
- Nothing on it stops a hit. Whoever shoots first wins.

#### Abilities

- **Cedar Turn** (signature): Active, Medium cooldown, key Q. Takes only the victim's weapon for a few seconds; the victim keeps moving and can shake free.
- **Garrison or transport**: Passive. Hitch a teammate's slow field gun or crippled vehicle behind you and drag it into position; the towed teammate can't drive until unhitched.
- **Heal yourself**: Active, Medium cooldown, key R. The crew gets out and repairs the vehicle by hand, then climbs back in; while they work the vehicle stands empty and an enemy can take it.

#### Team play

Setup and finisher: Escort the controller: pull or stun the enemy that it wants, and keep the rest of the crowd off it.

#### How it plays

- As the player: You turn enemies against their own side: your worth is what you take. Your skill is routing and timing: a safe path, and a drop that lands with your team's push. Press R to mend yourself without a healer.
- Facing it: Get out of the controller's reach, or burst it down before it takes you. Hold F to struggle free; the bar fills faster while your team hurts the controller. If your unit has a crew, you can also hold X to bail out and deny the gun.
- For teammates: Attack while a captive fights for you: the enemy then has one of its own guns turned against it.
- What others see: A pulsing link line in the controller's colour from controller to victim, readable from above.
- Controls: Driver / pilot: LMB Sniper, Q Cedar Turn, R Heal yourself · Gunner: LMB Small arms

#### Strong against

- Tank / ground vehicle (class): A heavy vehicle in the middle of its escort is the best prize: its gun turns on its own side.
- Heavy or more (armour): Armour does not stop the takeover, so the toughest units are as easy to take as the weakest.
- Structures (target): Can move teammates past turrets and fixed defences and set them down behind them.
- Medium (armour): Its weapons deal damage that is strong against this armour.
- Heavy (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Uncrewed machine (nature): Crewless machines cannot be mind-controlled, so they can hunt the controller freely.
- Aircraft (class): Fliers can stay out of its reach and pick off the controller.
- Long or more (range): Long-range fire can kill the controller from outside its reach.
- Anti-armour (role): A loaded carrier is a prize: killing it leaves whoever it was moving stranded right there.
- Splash (weapon trait): Splash catches it and the teammates beside it as it lets them go.

#### Strengths

- Take control (ability): Turns an enemy's own weapon against its team for a few seconds, so the enemy's best gun becomes its problem. Paid for by: Take control (ability).
- Garrison or transport (ability): Drags a slow teammate's gun or a crippled vehicle into place far faster than it could move itself. Paid for by: Garrison or transport (ability).
- Heal yourself (ability): Can recover health in the field without a healer or a trip back to base. Paid for by: Heal yourself (ability).

#### Weaknesses

- Take control (ability): Immune targets ignore it, and its death frees whatever it has taken.
- Garrison or transport (ability): While towing it is slow and turns badly, and the towed teammate can't move on their own.
- Heal yourself (ability): While the crew is outside repairing, the empty vehicle can be stolen or destroyed.
- Very slow (speed): Once a fight turns against you, you can rarely get away.

#### Balance hints

Cost Very high, power 6 of 10, complexity 5 of 10, 3 keys. Without its parts: cost High, power 5.

#### Counterplay

- Kill the controller: its death frees the victim at once.
- Stay out of the controller's range so it can't take you; if it does, struggle free.
- Catch it loaded: kill it while it is moving teammates, before it gets them where they are going.
- Punish the heal: it costs this unit time, safety or supplies, so burst it or flank it before it has recovered.

#### Inspiration

- Patterns: `mind-control`, `carry-passengers`, `heal-self`
- Source units: `ra2.yuri.mastermind`, `sc2.zerg.infestor`, `uaw.novus.vertigo`

## One wild card per flavour

Spice 5. The flavour was chosen, and something in the workshop: the first has eight parts, the second three extra guns
of which you fire two yourself, and the third seven parts that match as well as they can.

### Hail-3

A small Soviet spider drone that clears out soldiers with a set of blades, a paired machine gun, side tesla coils and a sting. You fold into a ball and roll over anything in the way.

*A small Soviet drone: One attack works from below without surfacing, such as a line of spikes through the ground or a long-range charge on a cooldown*

Drone / support · T3 · Soviets · role: Anti-infantry, Frontline assault (also) · spice 5 · seed `soviet-wild-7~2`

#### Body

- Moves: Many legs (Pivot (tank controls)), Medium speed; Burrow / submerge, Amphibious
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

- Rivet Leap (Space) hides the last stretch, so the blades start at arm's length.
- Rivet Leap (Space) needs you close, and the roll closes the gap.
- The side tesla coils slow them down just enough for the search eye to hit.
- The roll takes the hits on the way in, so the sting gets there.

#### One fight

1. Get close behind the blinker lamp before anyone looks your way.
2. Go through them with the blades, not up to them.
3. Then use Rivet Leap (Space) and be gone from their screens.
4. Leave behind Rivet Leap (Space).

#### At the first rank, choose one

- Rear: **Cable drum**. Unrolls a tripwire between you and the last corner. Wheels and legs get tangled in it. In a fight: one cable at a time. Costs: +5% price.
- Top: **Sun cells**. You mend slowly in the open and never under a roof. In a fight: the open is also where they shoot you. Costs: +5% price.

#### What it cannot do

- Its reach is short. Stay two houses away.
- It can't touch anything that flies.
- It does nothing for its team, so catch it when the team is far away.

#### Abilities

- **Rivet Leap** (signature): Deploy, Short cooldown, key Space. One attack works from below without surfacing, such as a line of spikes through the ground or a long-range charge on a cooldown; using it shows your position for a moment.
- **Shrug off control**: Passive. No key: slows, snares, stuns and takeovers simply fail on the unit, so damage and distance are the sure answers to it.
- **Pull a target**: Channel, Medium cooldown, key R. A thrown hook drags the first enemy it hits back to you, with light damage and a short moment of helplessness.
- **Shrink a target**: Active, Medium cooldown, key Shift. It shrinks soldiers as well as vehicles. A shrunk soldier can't fire for a short time and anything that walks or drives over it kills it; a cleanse or pickup restores its size.

#### Team play

Bait and trap: A burrower waits at a choke while teammates lure enemies over it, then strikes as they push: a built-in ambush.

#### How it plays

- As the player: Press Space where you can go under and you sink in over about a second; damage while digging cancels it, so it is not a panic button. No key: whatever you shrug off fails on you or bites far less, so do not let those effects hold you back, but watch your health, as ordinary damage still gets through. Your pull rewards aim and timing: grab the enemy that is standing out of position. You pick the biggest threat on the field and turn it into a nuisance: the super-heavy tank about to break your line suddenly fires pebbles.
- Facing it: A buried enemy is hidden without a detector: watch for a ripple or dust trail when it moves and cracking ground before it comes up, and hit at once anything that shows itself after a shot from below. While it has you, you can't fire. A short yank ends by itself; if it drags on, hold F to struggle free and call for help. Something is clinging to you: hold F to throw it off.
- For teammates: Its own team sees its outline below and its planned exit ping, so they can follow up the moment it strikes.
- What others see: A ripple or dust trail on the ground where a burrower moves, seen by everyone and stronger at speed; one that lies still gives no sign until it shoots or comes up.
- Controls: LMB Melee weapon, Space Rivet Leap, R Pull a target, Shift Shrink a target

#### Strong against

- Structures (target): Turrets and other fixed defences have trouble tracking it once it goes under.
- Control (ability type): A unit that fights by slowing, holding or seizing enemies finds its tools wasted on it.
- Take control (ability): It cannot be taken over, so a unit that relies on seizing its enemies gets nothing from it.
- Snare an area (ability): A snare thrown over it does not slow it down.
- Artillery / siege (role): Artillery hiding behind its front line is dragged into brawling range.

#### Countered by

- Detector (sensor): A detector shows it to the whole team, and then most weapons that hit the ground can reach it.
- Reveal an area (ability): A scan or placed sensor uncovers it wherever it waits.
- EMP (damage): If it is a machine, an EMP drags it to the surface.
- Long or more (range): Long-range fire hurts it without needing to hold it still.
- Pull a target (ability): A pull is not the kind of control it shrugs off, so it can still be dragged out of place.

#### Strengths

- Burrow / submerge (movement trait): Below the surface it is hidden from everyone without a detector and out of reach of most weapons, so it can lie in wait for its moment. Paid for by: Burrow / submerge (movement trait).
- Shrug off control (ability): Slows, snares, stuns and takeovers all fail on it, so it keeps coming where others would be held or turned. Paid for by: Shrug off control (ability).
- Pull a target (ability): Grabs one enemy and pulls it out of its group into your team's guns, and it can't fire while held. Paid for by: Pull a target (ability).
- Shrink a target (ability): Makes one enemy vehicle feeble and fragile for a while: it hits far softer, sees and reaches less, takes double damage and can be run over. Paid for by: Shrink a target (ability).

#### Weaknesses

- Burrow / submerge (movement trait): Only its one buried strike works from below, and using it shows where it is; everything else needs it to come up first, which takes a moment, and hard floors keep it from digging in.
- Shrug off control (ability): It only guards against being held or taken: ordinary damage still gets through, and friends get no help from it.
- Pull a target (ability): One target at a time; it stands still and holds fire while it pulls, and a missed grab leaves it waiting.
- Shrink a target (ability): The shrink does no damage itself; a shrunk soldier only dies if someone reaches and steps on it before the effect ends.

#### Balance hints

Cost Very high, power 9 of 10, complexity 9 of 10, 3 keys. Without its parts: cost High, power 5.

#### Counterplay

- Bring detection: a detector near the burrower shows it to the whole team, and then most weapons that hit the ground can reach it.
- Scan likely hiding spots with an area reveal, or watch for the tell: ripples, dust or a shadow where it moves below.
- Read its mark before you spend an ability on it: whatever it shrugs off is wasted or weakened there, so keep that for its friends and use what still works.
- Dodge the grab or break line of sight before the pull starts; it is easy to see and often loud.
- Pull the shrunk vehicle back: it is faster while small, so it can drive out of the fight until the effect wears off.

#### Inspiration

- Patterns: `burrow`, `shrug-off-control`, `pull-target`, `shrink-target`
- Source units: `sc2.terran.widow-mine`, `sc2.zerg.swarm-host`, `supcom.cybran.plan-b`

### Nimbus A6

A large Allied raiding plane with an autocannon, a paired laser, a chin freeze ray and a tail charge launcher. You never stand still. The faster you go, the less each hit does.

*A large Allied aircraft: Lays a zone that hurts no one but slows enemies inside it: they walk and shoot slower, and even their dashes and jumps fall short.*

Aircraft · T2 · Allies · role: Raider / flanker, Area denial (also) · spice 5 · seed `allied-wild-38~2`

#### Body

- Moves: Jet (Forward only), Fast speed
- Body: Fixed-wing, Large; Crewed machine; Open
- Armour: Light (Weak point)
- Sensors: Medium sight
- Crew: Driver + gunner; alone: Auto-gunner
- On death: Bail out

#### Weapons

- Main: Autocannon, Kinetic damage, Projectile, Medium range, Body aim mount; hits Infantry, Ground vehicles, Low air, High air, Structures; fired from the Driver / pilot seat
- Second: Autocannon, Armour-piercing damage, Projectile, Medium range, Auto-target mount; hits Infantry, Ground vehicles, Low air, High air, Structures; traits: Minimum range, Damage over time; fired from the Gunner seat

#### Parts

- Main gun: **Six-shell drum**. Holds six shells and refills one at a time, so you choose when to empty it. In a fight: an empty drum takes ten seconds to fill.
- Beside the gun: **Paired laser** (fires by itself). A second gun that repeats your last shot half a second later. In a fight: it repeats your misses too. Costs: +10% price, 5% slower.
- Spine: **Cloud seeder**. Leaves a low cloud where you circle. It hides the ground under it. In a fight: it hides them from you too. Costs: +5% price.
- Nose: **Chin freeze ray** (you fire it). Follows your cursor on the ground below and fires along. In a fight: reaches straight down, not far. Costs: +10% price.
- Wings: **Smoke tubes**. Fire a wall of smoke by themselves the moment something locks on to you. In a fight: one load. It takes half a minute to refill. Costs: +5% price.
- Tail: **Tail charge launcher** (you fire it). Aim behind you, and it fires at whoever sits there. In a fight: silent when you aim ahead. Costs: +10% price, 5% slower.
- Hold: **Belly hatch**. Teammates can enter and leave through the floor, out of sight. In a fight: a mine under the hatch hurts twice as much. Costs: +5% price.
- Breaks a rule: **Can't stop**. You never stand still. The faster you go, the less each hit does. In a fight: you can't wait, hide or guard anything. Costs: +5% price.
- All parts together: +50% price, 10% slower.

#### How the parts work together

- Lucent Wall (Q) covers the ground around you while the autocannon needs your attention.
- The endless run shoves them together, right where Lucent Wall (Q) hurts most.
- Wait until the chin freeze ray has a grip on them. Then use the paired laser.
- The smoke tubes hide the last stretch, so the endless run starts at arm's length.

#### One fight

1. Get close behind the cloud seeder before anyone looks your way.
2. Empty the autocannon in one go, then get behind something.
3. Then use Lucent Wall (Q) to make that ground yours.
4. Leave behind the smoke tubes.

#### At the first rank, choose one

- Spine: **Command antenna**. What you aim at is marked for everyone within earshot. In a fight: loses the mark as soon as you look away. Costs: +5% price.
- Nose: **Armoured nose**. You can dive straight at a gun and live. In a fight: pulling up shows them your belly. Costs: +10% price, 5% slower.

#### What it cannot do

- Nothing on it stops a hit. Whoever shoots first wins.
- It sees no more than you do: come from the side.

#### Abilities

- **Lucent Wall** (signature): Active, Medium cooldown, key Q. Lays a zone that hurts no one but slows enemies inside it: they walk and shoot slower, and even their dashes and jumps fall short. So the team can catch or out-shoot them.
- **Lay smoke**: Active, Medium cooldown, key R. Pop a smoke cloud at your own position that stays where you laid it, to break contact or cover nearby allies.
- **Rage when wounded**: Passive. Missing health adds attack speed together with life steal or regeneration, so a low unit both hits faster and heals while it fights.

#### Team play

Setup and finisher: Allies keep enemies inside: a stun, a pull or suppression right after it lands turns the zone into a kill box.

#### How it plays

- As the player: Read where the enemy has to walk (a choke, a capture point, the lane behind a retreating tank) and cover it with your zone. Use your smoke to shut out enemy guns while your team moves up, or to break off a losing fight. You play close to the edge: your wounds give you a bonus, so you need not run for healing at half health.
- Facing it: A coloured ground patch with a sharp rim and a hiss or crackle shows where the zone is: step out, go round, or rush through if the prize is worth it.
- For teammates: On defence, a zone buys teammates time to repair, revive or fall back behind it.
- What others see: A strongly coloured ground patch with a crisp rim, drawn under units but above terrain and readable from the top-down camera at any zoom; the colour tells what it does (green toxic, orange fire, blue slow).
- Controls: Driver / pilot: LMB Autocannon, Q Lucent Wall, R Lay smoke · Gunner: LMB Autocannon

#### Strong against

- Fast or more (speed): Fast units that kite or run lose their edge while slowed inside the field.
- Marksman / overwatch (role): A marksman needs a clear line of sight to a target, which the cloud takes away.
- Unarmoured (armour): Its weapons deal damage that is strong against this armour.
- Light (armour): Its weapons deal damage that is strong against this armour.
- Medium (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Long or more (range): Long-range weapons hit the caster from outside the field.
- Splash (weapon trait): Area fire lands in the cloud without needing to see.
- Flamethrower (weapon): Flame weapons can fire into the cloud without seeing who is in it.
- Short (range): Units inside see enemies right beside them, so short-range fighters can hunt in the cloud.
- Kinetic (damage): This kind of damage works well against this unit's armour, shields or body.

#### Strengths

- Area denial (role): Denies ground: enemies must leave the zone, go round it or pay to cross. Paid for by: Leave a hazard zone (ability).
- Lay smoke (ability): Blocks sight across an area for a short time, so teammates can cross, retreat or revive unseen, or an enemy gun line is blinded. Paid for by: Lay smoke (ability).
- Rage when wounded (ability): Losing health makes its attacks stronger, so a wounded one can still turn a losing fight. Paid for by: Rage when wounded (ability).
- Driver + gunner (crew): Two players can split steering and shooting, and cover more at once. Paid for by: Driver + gunner (crew).

#### Weaknesses

- Leave a hazard zone (ability): The zone is fixed to the ground and shows its edge, so alert enemies simply walk round it; its value depends on placement.
- Lay smoke (ability): The cloud is no shield: fire aimed at the ground still lands, and enemies who walk in see what is right beside them.
- Rage when wounded (ability): At full health it gets no bonus, its peak comes when one more burst would kill it, and healing takes the bonus away.
- Driver + gunner (crew): Alone at the controls, you miss what a partner would catch.

#### Balance hints

Cost Medium, power 6 of 10, complexity 5 of 10, 3 keys. Without its parts: cost Low, power 3.

#### Counterplay

- Step out or go round: the zone is fixed to the ground and shows its edge, so leaving it ends the harm.
- Spread out: zones punish packed groups far more than one runner.
- If someone hides in the cloud, fire blind into it with grenades, mortars or other area weapons; they need no line of sight.
- Finish it in one burst: take it from healthy to dead before its wounds can help it.

#### Inspiration

- Patterns: `leave-hazard-zone`, `lay-smoke`, `rage-when-wounded`
- Source units: `hw1.brute-chieftain.brute-chieftain`, `hw2.kinsano.kinsanos-cyclops`, `sc2.protoss.high-templar`

### Iris Grace

An Empire hover disc that clears out soldiers with an acid sprayer, a second turret with a pulse gun and a bow nanite sprayer. Enemy shots nearby bend towards you instead of your team.

*A medium Empire hovercraft: A short-lived pair of portals that anyone can use in both directions, enemies included: good for a raid, risky if the enemy follows.*

Hovercraft · T2 · Empire · role: Anti-infantry, Frontline assault (also), Scout / recon (also) · spice 5 · seed `empire-wild-23~1`

#### Body

- Moves: Hover (Drift), Medium speed; Crush
- Body: Disc, Medium; Crewed machine; Open
- Armour: Medium (Directional armour, Zonal damage)
- Sensors: Long sight
- Crew: Solo
- On death: Bail out; resource: Energy pool

#### Weapons

- Main: Chemical / radiation, Toxic damage, Lobbed, Short range, Slow turret mount; hits Infantry, Ground vehicles, Structures; traits: Splash; fired from the Driver / pilot seat

#### Parts

- Main gun: **Wide close, narrow far**. A wide fan when you move, a long thin jet when you stand still. In a fight: in between it does neither well.
- Roof: **Second turret with a pulse gun** (fires by itself). Picks the enemy you are not aiming at and shoots that one. In a fight: slow to turn, and heavy. Costs: +20% price, 10% slower.
- Front: **Bow nanite sprayer** (fires by itself). Fires where the hull points, as long as you drive forwards. In a fight: silent when you stand still or back up. Costs: +10% price.
- Sides: **Spare plates**. Bolt themselves over the last hole after five quiet seconds. In a fight: four plates for a whole life. Costs: +5% price, 5% slower.
- Rear: **Spare-parts rack**. Every wreck you pass gives you a crate. A crate mends the last hit you took. In a fight: room for three crates. Costs: +5% price.
- Lift and engine: **Flywheel**. Braking stores speed. The next start is a jump forwards. In a fight: stops spinning after five seconds. Costs: +5% price.
- Inside: **Spare gunner**. If a hit knocks out your gun, someone inside gets it going again in two seconds. In a fight: takes the room of a passenger. Costs: +5% price.
- Inside: **Trophy hooks**. Hang a piece of each kill on the hull. Every piece blocks one small hit. In a fight: you lose them all with the hull. Costs: +5% price.
- Breaks a rule: **Pulls shells in**. Enemy shots nearby bend towards you instead of your team. In a fight: all of them. Costs: +15% price, 5% slower.
- All parts together: +70% price, 20% slower.

#### How the parts work together

- Wisteria Convoy (Q) brings teammates close, and that is where the shell magnet works best.
- Wisteria Convoy (Q) gets you there before they turn around, and up close the acid sprayer wins.
- The flywheel makes the wrecks, and the spare-parts rack lives off them.
- The trophy hooks take the hits on the way in, so the bow nanite sprayer gets there.

#### One fight

1. Let the flywheel carry you in before they can set up.
2. Sweep the acid sprayer across the whole group.
3. Then use Wisteria Convoy (Q) so the others can go in with you.
4. Leave on Wisteria Convoy (Q), before they reload.

#### At the first rank, choose one

- Roof: **Sensor mast**. Stand still and the mast goes up: you see over walls and roofs. In a fight: everyone can see the mast too. Costs: +10% price.
- Sides: **Side skirts**. The first hit on each side does nothing. In a fight: one hit per side, then the skirt falls off for good. Costs: +5% price, 5% slower.

#### What it cannot do

- Its reach is short. Stay two houses away.
- It can't touch anything that flies.

#### Abilities

- **Wisteria Convoy** (signature): Active, Medium cooldown, key Q. A short-lived pair of portals that anyone can use in both directions, enemies included: good for a raid, risky if the enemy follows.
- **Become invulnerable**: Active, Medium cooldown, key R. For a few seconds nothing hurts the unit; it can still move but can't fire, carry or capture. It can't end the shell early, and afterwards it is slowed, the more so the more damage it soaked.
- **Feed on your own side**: Channel, Medium cooldown, key Shift. A draining link turns part of the health of a willing teammate into energy, and it stops long before it could kill them.

#### Team play

Carry: Teammates choose to use it; a ping on the entrance shows where it leads.

#### How it plays

- As the player: You build the team's shortcut: teammates step in at one place and come out at another, far quicker than on foot. Press R at the right moment: when the enemy commits its burst, or to buy the seconds your teammates need to arrive. When your bar runs low, feed on your own side instead of waiting for it to refill.
- Facing it: Each entrance is a structure you can destroy: break it and that end of the link closes.
- For teammates: Defenders guard the entrances, and engineers repair them.
- What others see: Each entrance shows its team's colour to anyone who can see it, and the owner's team sees the link on the minimap.
- Controls: LMB Chemical / radiation, Q Wisteria Convoy, R Become invulnerable, Shift Feed on your own side

#### Strong against

- Area denial (role): Moves teammates past minefields, hazard zones and held chokepoints instead of through them.
- Bombard an area (ability): A bombardment gives warning, so it can get its protection up or get clear before the strike lands.
- Organic (nature): Its weapons deal damage that works well on this kind of unit.

#### Countered by

- Splash (weapon trait): Arrivals can only come out at an exit, so splash there can catch them, several at once if they bunch up.
- Infiltrator / saboteur (role): Infiltrators can sabotage its entrances, or use them to get in among its team.
- Silence / disarm (weapon trait): Silenced before it starts, it can't put up its protection at all.
- Knockback (weapon trait): Knockback still moves a protected unit, pushing it out of position or away from its protector.
- Raider / flanker (role): Flankers can slip behind the line and catch it by the friend or building it feeds on.

#### Strengths

- Build linked exits (ability): Gives teammates a fast lane between points it chooses, so reinforcements reach the front in seconds. Paid for by: Build linked exits (ability).
- Become invulnerable (ability): For a few seconds nothing can hurt the protected unit, so it rides out a burst or keeps a push alive. Paid for by: Become invulnerable (ability).
- Energy pool (resource): Fills its bar when it needs to instead of waiting for it, so its abilities come round sooner. Paid for by: Feed on your own side (ability).
- Hover (movement): Rivers and lakes are shortcuts that open a side nobody watches. Paid for by: Hover (movement).

#### Weaknesses

- Build linked exits (ability): Its ends are fragile structures the enemy can find and break, and arrivals come out at a known spot that can be camped.
- Become invulnerable (ability): Its protection is never free: it costs actions while it lasts or a slump afterwards, and then it has to recharge.
- Feed on your own side (ability): Every refill leaves a teammate hurt, so it needs a healer near or friends with health to spare.
- Hover (movement): Sharp turns make you slide, often right past your cover.

#### Balance hints

Cost High, power 6 of 10, complexity 6 of 10, 3 keys. Without its parts: cost Low, power 3.

#### Counterplay

- Find and break the ends: each entrance is a structure that ordinary fire destroys, and losing one closes that end of the link.
- Shoot travellers as they arrive: they flash and glow for a few seconds, which makes them easy to spot.
- Stop wasting fire and wait it out: back off, reposition and save your burst for the moment it ends.
- Finish what it has fed on: whatever it drained is weaker for it.

#### Inspiration

- Patterns: `build-linked-exits`, `become-invulnerable`, `consume-ally-for-energy`
- Source units: `pa.shared.commander`, `tempest-rising.veti.thunderhead`, `uaw.novus.the-founder`
