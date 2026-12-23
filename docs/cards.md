# Sample cards

Twelve units, straight out of the card generator: nothing on them was put together by hand. Each one is what the
rules make of one seed: a card, with the parts of the [workshop](workshop-rules.md) on it. Read them to judge whether
the units feel right.

Every weight, count and point behind these cards is a starting value. They will change as the rules are tuned,
and so will the units.

Roll your own: `npm run roll -- --seed <any text>`. Add `--flavour soviet`, `--tier t2`, `--class walker`, `--role scout`, `--spice 4` or `--parts 8` to steer it,
and `--count 5` for five at once.

Rolled on data version `6807df8eb077ec6c72f88489a1730e3c071b72b4a1ffa4e916a912ef0bf9fd87` with generator version 0.2.0.

Spice runs from 1 (grounded: common parts that fit the flavour) to 5 (wild: rare mixes).

## The three flavours at each tier

Spice 2 at tier 1 and spice 3 at tiers 2 and 3. The flavour and the tier were chosen; the dice chose the rest. Each unit
has five extra parts, as many as it gets when nobody chooses.

### Squall-7

A large Soviet hover tank that hunts armour with a tesla coil, a drain beam and a bow machine gun. The tesla coil keeps them inside the spot that Hail Moat (Q) covers.

*A large Soviet hovercraft: Lays a zone that hurts no one but slows the movement and attacks of enemies inside, so the team can catch or out-shoot them.*

Hovercraft · T1 · Soviets · role: Anti-armour, Area denial (also), Scout / recon (also) · spice 2 · seed `soviet-t1-6`

#### Body

- Moves: Hover (Drift), Medium speed
- Body: Hull with turret, Large; Crewed machine; Open
- Armour: Light (Directional armour, Ablative plates)
- Sensors: Long sight; Lingering sight, Jammer
- Crew: Driver + gunner; alone: Auto-gunner
- On death: Pilot eject

#### Weapons

- Main: Tesla / electric, Electric damage, Beam, Medium range, Free aim mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Damage over time; fired from the Driver / pilot seat
- Second: Drain beam, Energy damage, Beam, Medium range, Free aim mount; hits Infantry, Ground vehicles, Low air, Structures; fired from the Gunner seat

#### Parts

- Main gun: **Stays attached**. Locks on to one enemy and stays on it while you steer and look elsewhere. In a fight: a wall in between breaks it.
- Roof: **Shell catcher**. A small launcher shoots the first rocket or missile out of the air. In a fight: two shots, then it reloads for a long time. Costs: +15% price, 5% slower.
- Front: **Bow machine gun** (fires by itself). Fires where the hull points, as long as you drive forwards. In a fight: silent when you stand still or back up. Costs: +10% price.
- Sides: **Side skirts**. The first hit on each side does nothing. In a fight: one hit per side, then the skirt falls off for good. Costs: +5% price, 5% slower.
- Rear: **Decoy sled**. A cut-out of you slides out the back and draws fire for eight seconds. In a fight: anyone close sees that it is flat. Costs: +5% price, 5% slower.
- Lift and engine: **Flywheel**. Braking stores speed. The next start is a jump forwards. In a fight: stops spinning after five seconds. Costs: +5% price.
- All parts together: +40% price, 15% slower.

#### How the parts work together

- The tesla coil keeps them inside the spot that Hail Moat (Q) covers.
- The flywheel gets you there before they turn around, and up close the drain beam wins.
- The decoy sled hides the last stretch, so the bow machine gun starts at arm's length.
- The shell catcher takes the hits on the way in, so the tesla coil gets there.

#### One fight

1. Get close behind the decoy sled before anyone looks your way.
2. Hook the tesla coil onto someone and keep moving.
3. Then use Hail Moat (Q) to make that ground yours.
4. Leave on the flywheel, before they reload.

#### At the first rank, choose one

- Rear: **Burning exhaust**. A jet of fire comes out of the back whenever you pull away hard. In a fight: it lights you up at night. Costs: +5% price.
- Sides: **Blast bricks**. Bricks blow outwards when a shell hits them. The shell fizzles, and anyone beside you is thrown back. In a fight: your own infantry should not walk next to you. Costs: +10% price, 5% slower.

#### Abilities

- **Hail Moat** (signature): Deploy, Short cooldown, key Q. Lays a zone that hurts no one but slows the movement and attacks of enemies inside, so the team can catch or out-shoot them.

#### Team play

Needs an escort: Allies keep enemies inside: a stun, a pull or suppression right after it lands turns the zone into a kill box.

#### How it plays

- As the player: Read where the enemy has to walk (a choke, a capture point, the lane behind a retreating tank) and cover it with your zone.
- Facing it: A coloured ground patch with a sharp rim and a hiss or crackle shows where the zone is: step out, go round, or rush through if the prize is worth it.
- For teammates: On defence, a zone buys teammates time to repair, revive or fall back behind it.
- What others see: A strongly coloured ground patch with a crisp rim, drawn under units but above terrain and readable from the top-down camera at any zoom; the colour tells what it does (green toxic, orange fire, blue slow).
- Controls: Driver / pilot: LMB Tesla / electric, Q Hail Moat · Gunner: LMB Drain beam

#### Strong against

- Fast or more (speed): Fast units that kite or run lose their edge while slowed inside the field.
- Uncrewed machine (nature): Its weapons deal damage that works well on this kind of unit.
- Light (armour): Its weapons deal damage that is strong against this armour.
- Medium (armour): Its weapons deal damage that is strong against this armour.
- Heavy (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Long or more (range): Long-range weapons hit the caster from outside the field.
- Kinetic (damage): This kind of damage works well against this unit's armour, shields or body.
- Explosive (damage): This kind of damage works well against this unit's armour, shields or body.
- Electric (damage): This kind of damage works well against this unit's armour, shields or body.
- EMP (damage): This kind of damage works well against this unit's armour, shields or body.

#### Strengths

- Area denial (role): Denies ground: enemies must leave the zone, go round it or pay to cross. Paid for by: Leave a hazard zone (ability).

#### Weaknesses

- Leave a hazard zone (ability): The zone is fixed to the ground and shows its edge, so alert enemies simply walk round it; its value depends on placement.

#### Balance hints

Cost Medium, power 3 of 10, complexity 4 of 10, 2 keys. Without its parts: cost Low, power 2.

#### Counterplay

- Step out or go round: the zone is fixed to the ground and shows its edge, so leaving it ends the harm.
- Spread out: zones punish packed groups far more than one runner.

#### Inspiration

- Patterns: `leave-hazard-zone`
- Source units: `hw1.brute-chieftain.brute-chieftain`, `ra2.iraq.desolator`, `sc2.protoss.mothership`

### Piston

A large Soviet siege walking tank with a mortar, a machine gun and a shoulder railgun. Everything near you gets heavy: people wade, shells drop short, fliers sink.

*A large Soviet walker: Concentrate fire on one enemy to keep it suppressed while the effect lasts.*

Walker / mech · T2 · Soviets · role: Artillery / siege, Scout / recon (also) · spice 3 · seed `soviet-t2-26`

#### Body

- Moves: Many legs (Pivot (tank controls)), Medium speed; Amphibious, Crush
- Body: Hull with turret, Large; Crewed machine; Open
- Armour: Heavy (Damage reduction)
- Sensors: Long sight
- Crew: Driver + gunner; alone: Full control
- On death: Bail out, Wreck

#### Weapons

- Main: Artillery / mortar, Toxic damage, Lobbed, Long range, Free aim mount; hits Infantry, Ground vehicles, Structures; fired from the Driver / pilot seat
- Second: Machine gun, Kinetic damage, Hitscan, Medium range, Free aim mount; hits Infantry, Ground vehicles, Low air, High air, Structures; traits: Friendly fire, Anti-air; fired from the Gunner seat

#### Parts

- Main gun: **Load up, let go**. Hold to load up to eight, let go to send them all. In a fight: eight loaded rockets on your roof burn well.
- Head: **Folding roof**. Teammates on foot next to you are safe from anything that comes from above. In a fight: you can't turn the gun while it is out. Costs: +5% price, 5% slower.
- Chest: **Magnet plate**. Shells aimed at teammates beside you bend towards your front plate. In a fight: you take hits that were not meant for you. Costs: +10% price, 5% slower.
- Shoulders: **Shoulder railgun** (fires by itself). Locks on to what you keep hitting and fires on the third hit. In a fight: you carry the weight on one side. Costs: +10% price, 5% slower.
- Back: **Heat pack**. Stores the heat of your gun and lets it out in your next melee hit. In a fight: full packs burn you slowly. Costs: +5% price.
- Legs and feet: **Overbuilt engine**. The more damage you have, the faster you go. In a fight: you need to get hurt first. Costs: +10% price.
- Breaks a rule: **Heavy as a hill**. Everything near you gets heavy: people wade, shells drop short, fliers sink. In a fight: your friends too. Costs: +20% price, 10% slower.
- All parts together: +60% price, 25% slower.

#### How the parts work together

- Boar Bind (Q) buys you the extra second that the mortar needs.
- The weight holds a target still, so the machine gun can't miss.
- The folding roof keeps you alive while Boar Bind (Q) keeps you busy.
- The shoulder railgun sees further than you do, and the mortar uses every metre of it.

#### One fight

1. Let the overbuilt engine carry you in before they can set up.
2. Load the mortar in cover and let everything go at once.
3. Then use Boar Bind (Q) and they get slower and worse.
4. Back out slowly. The folding roof covers you.

#### At the first rank, choose one

- Shoulders: **Spare plates**. Bolt themselves over the last hole after five quiet seconds. In a fight: four plates for a whole life. Costs: +5% price, 5% slower.
- Inside: **Black box**. Whoever destroys you stays visible to your team for half a minute. In a fight: it only works once you are gone. Costs: +5% price.

#### Abilities

- **Boar Bind** (signature): Active, Medium cooldown, key Q. Concentrate fire on one enemy to keep it suppressed while the effect lasts.
- **Strike back when hit**: Triggered. Each attack from within a short radius draws one bolt of fixed damage back at the attacker.
- **Heal yourself**: Active, Medium cooldown, key R. A small stock of single-use kits, each healing at once or over a few seconds; supply drops, crates or teammates refill them.

#### Team play

Needs an escort: The gunner holds enemies under fire while teammates flank or throw explosives into them.

#### How it plays

- As the player: Press Q to pour heavy fire where you aim: soldiers caught in it must reach cover or struggle to fight back. There is no key to press: you strike back automatically when enemies attack you up close, so brawlers take a risk. Press R to mend yourself without a healer.
- Facing it: A loud stream of tracers warns you that you are caught in it, so get out early.
- For teammates: Watch the gunner's sides: it is busy while the burst lasts.
- What others see: From above, the fire shows as dense tracers, with a faint tint on the ground under it for as long as it lasts.
- Controls: Driver / pilot: LMB Artillery / mortar, Q Boar Bind, R Heal yourself · Gunner: LMB Machine gun

#### Strong against

- Infantry (class): Soldiers suffer most under its fire: they must reach cover or struggle to fight back.
- Short or less (range): Melee and short-range attackers have to come close to it, where attacking it can backfire.
- Organic (nature): Its weapons deal damage that works well on this kind of unit.
- Unarmoured (armour): Its weapons deal damage that is strong against this armour.
- Light (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Tank / ground vehicle (class): Vehicles shrug off what holds soldiers down, so armour can drive through the fire.
- Lobbed (delivery): Attacks that need no aim, such as grenades, still land under its fire, and the gunner is busy firing.
- Raider / flanker (role): The shooter is busy in one direction, so a fast flanker from outside its arc reaches it untouched.
- Long or more (range): Long-range attackers can wait at a distance and strike when it has no answer.
- Heavy (armour): Tough attackers can take whatever it strikes back with and fight on.

#### Strengths

- Suppress with fire (ability): Holds enemy soldiers under heavy fire for a few seconds, so teammates can flank or finish them. Paid for by: Suppress with fire (ability).
- Strike back when hit (ability): It can strike back at enemies who attack it up close, so brawlers and flankers take a real risk. Paid for by: Strike back when hit (ability).
- Heal yourself (ability): Can recover health in the field without a healer or a trip back to base. Paid for by: Heal yourself (ability).

#### Weaknesses

- Suppress with fire (ability): Busy while the burst lasts, then it has to recharge, so the enemy can push when the fire stops.
- Strike back when hit (ability): It answers only attacks from close by; anything firing from far off hits it freely.
- Heal yourself (ability): Healing costs it time, safety or supplies, so it can't simply mend whenever it likes.

#### Balance hints

Cost Very high, power 8 of 10, complexity 6 of 10, 3 keys. Without its parts: cost Medium, power 6.

#### Counterplay

- Get out of the fire, or into hard cover or a building, early: the longer you stay in it, the worse it gets.
- Answer with something that needs no aim, such as grenades, mortars and other lobbed fire.
- Test it before you commit: see how it answers an attack, then strike from where or when it can't.
- Punish the heal: it costs this unit time, safety or supplies, so burst it or flank it before it has recovered.

#### Inspiration

- Patterns: `suppress-with-fire`, `retaliate-on-hit`, `heal-self`
- Source units: `iron-harvest.saxony.grimbart`

### Furnace

A huge Soviet walking fortress that stops others with an autocannon and a rear machine gun. The autocannon finishes them off, and Hail Turn turns each kill into something.

*A huge Soviet walker: Each claim on a beaten enemy moves it one step up a fixed upgrade ladder, whatever that enemy was.*

Walker / mech · T3 · Soviets · role: Disabler / control, Area denial (also) · spice 3 · seed `soviet-t3-37`

#### Body

- Moves: Two legs (Pivot (tank controls)), Very slow speed
- Body: Multi-turret giant, Huge; Crewed machine; Open
- Armour: Light (Ablative plates, Directional armour)
- Sensors: Medium sight; Detector
- Crew: Driver + gunner + commander; alone: Auto-gunner
- On death: Bail out

#### Weapons

- Main: Autocannon, Explosive damage, Projectile, Medium range, Free aim mount; hits Infantry, Ground vehicles, Low air, High air, Structures; traits: Suppress; fired from the Driver / pilot seat
- Second: Autocannon, Armour-piercing damage, Projectile, Medium range, Free aim mount; hits Infantry, Ground vehicles, Low air, High air, Structures; traits: Knockback, Suppress, Overheat; fired from the Gunner seat

#### Parts

- Main gun: **Six-shell drum**. Holds six shells and refills one at a time, so you choose when to empty it. In a fight: an empty drum takes ten seconds to fill.
- Shoulders: **Grab rails**. Up to three teammates on foot can hang on and shoot from there. In a fight: they fall off when you are hit hard. Costs: +5% price.
- Back: **Rear machine gun** (fires by itself). A small turret that watches your back and shoots at chasers. In a fight: it only turns through the rear half. Costs: +10% price, 5% slower.
- Legs and feet: **Heel spurs**. Dig in when you stop, so the gun doesn't throw you back. In a fight: the first step after that is slow. Costs: +5% price.
- Inside: **Shell press**. Presses a heavy shell from every wreck you drive over. In a fight: holds two. The third is wasted. Costs: +5% price.
- Inside: **Trophy hooks**. Hang a piece of each kill on the hull. Every piece blocks one small hit. In a fight: you lose them all with the hull. Costs: +5% price.
- All parts together: +30% price, 5% slower.

#### How the parts work together

- The autocannon finishes them off, and Hail Turn turns each kill into something.
- The heel spurs make the wrecks, and Hail Turn lives off them.
- The rear machine gun slows them down just enough for the autocannon to hit.
- The trophy hooks keep you alive while the heel spurs keep you busy.

#### One fight

1. Go in front first and let the trophy hooks take what they throw.
2. Empty the autocannon in one go, then get behind something.
3. Then use Hail Turn for the big hit.
4. Leave the rear machine gun between you and them.

#### At the first rank, choose one

- Shoulders: **Spark fence**. Anyone who touches your flanks gets a shock and stumbles. In a fight: it drains while you stand in water or rain. Costs: +10% price.
- Chest: **Bumper winch**. Hooks a stuck teammate or a wreck by itself and drags it along. In a fight: you drive slower with something on the cable. Costs: +5% price.

#### What it cannot do

- It is slow. Make it come to you, then go around.
- Once it is in, it can't get out: cut it off.
- It sees no more than you do: come from the side.

#### Abilities

- **Hail Turn** (signature): Triggered. Each claim on a beaten enemy moves it one step up a fixed upgrade ladder, whatever that enemy was. Extra claims become cash or experience.
- **Suppress with fire**: Channel, Medium cooldown, key R. Your fire pins a target and spoils its aim; if it moves while pinned you get a free reaction shot at it.
- **Leave a hazard zone**: Active, Medium cooldown, key Shift, Commander seat. Throw or fire a canister at a spot within reach; it bursts into a burning or toxic pool that lasts a few seconds.

#### Team play

Needs an escort: Help it get to its claims, and keep enemies off it while it takes them.

#### How it plays

- As the player: There is no key to press: you gain from what you claim, so keep your next claim in mind as you fight. Press R to pour heavy fire where you aim: soldiers caught in it must reach cover or struggle to fight back. Read where the enemy has to walk (a choke, a capture point, the lane behind a retreating tank) and cover it with your zone.
- Facing it: It gains from what it claims, so hit it while it goes after a claim and leave it nothing easy to take.
- For teammates: Escort it after a claim too, so it lives long enough to use what it has taken.
- What others see: A ring and icon mark what it can claim, and a distinct sound plays when it takes it.
- Controls: Driver / pilot: LMB Autocannon, R Suppress with fire · Gunner: LMB Autocannon · Commander: Shift Leave a hazard zone

#### Strong against

- Tank / ground vehicle (class): Every vehicle it helps kill can make it stronger or richer.
- Infantry (class): Soldiers suffer most under its fire: they must reach cover or struggle to fight back.
- Slow or less (speed): Slow units cannot get out of a zone before it has done its work.
- Unarmoured (armour): Its weapons deal damage that is strong against this armour.
- Light (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Aircraft (class): It can rarely reach aircraft or their wrecks, so fliers seldom feed it.
- Fast or more (speed): Fast targets get away before they die near it, leaving nothing to claim.
- Anti-armour (role): Punishes it while it is busy claiming.
- Tank / ground vehicle (class): Vehicles shrug off what holds soldiers down, so armour can drive through the fire.
- Lobbed (delivery): Attacks that need no aim, such as grenades, still land under its fire, and the gunner is busy firing.

#### Strengths

- Leech the weapon of what you destroy (ability): Each claim moves it one step up a fixed upgrade ladder, whatever the donor was. Paid for by: Leech the weapon of what you destroy (ability).
- Suppress with fire (ability): Holds enemy soldiers under heavy fire for a few seconds, so teammates can flank or finish them. Paid for by: Suppress with fire (ability).
- Area denial (role): Denies ground: enemies must leave the zone, go round it or pay to cross. Paid for by: Leave a hazard zone (ability).

#### Weaknesses

- Leech the weapon of what you destroy (ability): Starts each life at the bottom of the ladder and loses its steps on death; once at the top, claims pay only a little.
- Suppress with fire (ability): Busy while the burst lasts, then it has to recharge, so the enemy can push when the fire stops.
- Leave a hazard zone (ability): The zone is fixed to the ground and shows its edge, so alert enemies simply walk round it; its value depends on placement.

#### Balance hints

Cost Medium, power 6 of 10, complexity 8 of 10, 3 keys. Without its parts: cost Medium, power 5.

#### Counterplay

- Starve it: it gains only from what it claims, so don't die near it, and destroy wrecks and drops first.
- Attack it early, before its claims pay off.
- Get out of the fire, or into hard cover or a building, early: the longer you stay in it, the worse it gets.
- Step out or go round: the zone is fixed to the ground and shows its edge, so leaving it ends the harm.

#### Inspiration

- Patterns: `leech-weapon-on-kill`, `suppress-with-fire`, `leave-hazard-zone`
- Source units: `generals.gla.technical`, `ra3.soviet.hammer-tank`

### Polar E7

An Allied scouting powered suit with a rifle and an under-barrel freeze ray. Glint Hush hides you for the seconds that the rifle needs.

*A medium Allied soldier: Passive: hidden while no enemy is close; an enemy that comes within a short range sees you*

Infantry · T1 · Allies · role: Scout / recon · spice 2 · seed `allied-t1-7`

#### Body

- Moves: Jetpack / wings (Strafe), Fast speed
- Body: Power suit, Medium; Organic; Limited
- Armour: Medium (Weak point)
- Sensors: Long sight; Lingering sight
- Crew: Solo
- On death: Respawn

#### Weapons

- Main: Small arms, Kinetic damage, Hitscan, Medium range, Auto-target mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Minimum range; fired from the Driver / pilot seat

#### Parts

- Main gun: **Wait for it**. Stand still for one second and the next shot does double. In a fight: everyone knows where a still unit is.
- Under the barrel: **Under-barrel freeze ray** (fires by itself). Every tenth shot fires this one as well. In a fight: you have to keep count. Costs: +10% price.
- Helmet: **Tall crest**. Teammates who can see your crest hold their aim under fire. In a fight: so do enemies, on you. Costs: +5% price.
- Shoulders: **Shoulder plates**. Turn a shoulder to a shot and it takes half. In a fight: you aim worse while you do. Costs: +5% price, 5% slower.
- Boots: **Spring heels**. Jump from a roof and you bounce back up from whoever you land on. In a fight: you land hard when nobody is there. Costs: +5% price.
- Belt: **Folding tripod**. Stand still for a second and the gun hits further and tighter. In a fight: you can only turn a quarter circle. Costs: +5% price, 5% slower.
- All parts together: +30% price, 10% slower.

#### How the parts work together

- Glint Hush hides you for the seconds that the rifle needs.
- The shoulder plates take the hits on the way in, so Glint Hush gets there.
- The spring heels get you there before they turn around, and up close the under-barrel freeze ray wins.
- The tall crest keeps you alive while the folding tripod keeps you busy.

#### One fight

1. Let the spring heels carry you in before they can set up.
2. Make the one shot of the rifle count.
3. Then use Glint Hush and be gone from their screens.
4. Leave behind Glint Hush.

#### At the first rank, choose one

- Belt: **Folding spade**. Kneel for three seconds and you have a hole that hides all but your head. In a fight: it stays there for the enemy too. Costs: +5% price.
- Boots: **Mud shoes**. You leave no tracks and sink less in mud, snow and sand. In a fight: a little slower on the road. Costs: +5% price, 5% slower.

#### Abilities

- **Glint Hush** (signature): Passive. Passive: hidden while no enemy is close; an enemy that comes within a short range sees you, and any action gives you away until the enemies are gone again.

#### Team play

Spotter: The cloaked player watches and pings what is coming, or waits in ambush for enemies the team lures in.

#### How it plays

- As the player: Being hidden does not shield you: splash, mines and area effects hurt you as usual.
- Facing it: From far off a cloaked enemy shows nothing. Close to you it gives a faint shimmer as it moves, or comes fully into view, and it ripples when hit.
- For teammates: Teammates bait enemies past the hidden player and call out any detector or scan, so the ambush stays unseen.
- What others see: The cloaked player sees their unit as a translucent outline, and gets a 'detected' warning when a detector or scan uncovers them.
- Controls: LMB Small arms

#### Strong against

- Deploy a turret (ability): Automatic turrets and bots cannot fire at what they cannot see, so they ignore it while it stays hidden.
- Artillery / siege (role): Slow artillery and siege units are easy prey for a unit that strikes from hiding.
- Unarmoured (armour): Its weapons deal damage that is strong against this armour.
- Light (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Detector (sensor): A detector uncovers it for the whole team, and once seen it can be targeted like any other unit.
- Reveal an area (ability): A scan over its position shows it for a few seconds.
- Splash (weapon trait): Splash and area damage hit it without a target, so fire at a shimmer still lands.
- Armour-piercing (damage): This kind of damage works well against this unit's armour, shields or body.
- Fire (damage): This kind of damage works well against this unit's armour, shields or body.

#### Strengths

- Cloak (ability): While hidden it cannot be seen or targeted, so it can pick its moment to start a fight. Paid for by: Cloak (ability).

#### Weaknesses

- Cloak (ability): Detectors, scans and enemies close by give it away, and area fire hits it even while unseen.

#### Balance hints

Cost Low, power 4 of 10, complexity 1 of 10, 0 keys. Without its parts: cost Low, power 3.

#### Counterplay

- Scan the area: a reveal on a key or an item shows cloaked units there for a few seconds.
- Fire into the area: splash, area spells and mines hit cloaked units although nobody can target them.

#### Inspiration

- Patterns: `cloak`
- Source units: `hw2.banished.shroud`, `sc2.protoss.dark-templar`, `sc2.protoss.mothership`

### Glint A4

A small Allied gunship that clears out soldiers with a prism beam and a paired laser. The prism beam buys you the extra second that Rime Mask (Q) needs.

*A small Allied aircraft: Pop a smoke cloud at your own position that stays where you laid it, to break contact or cover nearby allies.*

Aircraft · T2 · Allies · role: Anti-infantry, Raider / flanker (also), Anti-armour (also) · spice 3 · seed `allied-t2-33~1`

#### Body

- Moves: Hovering flight (Strafe), Fast speed
- Body: Rotorcraft, Small; Crewed machine; Open
- Armour: Light (Recharging shield, Critical burn)
- Sensors: Short sight
- Crew: Solo
- On death: Bail out

#### Weapons

- Main: Prism, Energy damage, Beam, Long range, Radial mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Splash; fired from the Driver / pilot seat

#### Parts

- Main gun: **Jumps between them**. The arc jumps to two more enemies, further when they stand close together. In a fight: weak against one target alone.
- Beside the gun: **Paired laser** (fires by itself). A second gun that repeats your last shot half a second later. In a fight: it repeats your misses too. Costs: +10% price, 5% slower.
- Wings: **Flares**. Hot decoys drop by themselves when a missile comes for you. In a fight: two bunches, then you land for more. Costs: +5% price.
- Engines: **Hover lock**. Hang still and your shots stop drifting. In a fight: hanging still is what they are waiting for. Costs: +5% price.
- Hold: **Spotter's window**. Sees people hiding under roofs and trees. In a fight: only when you fly slowly. Costs: +5% price.
- Hold: **Overflow valve**. Take three hits in two seconds and steam blasts everyone away from you. In a fight: then it needs half a minute. Costs: +5% price.
- All parts together: +30% price, 5% slower.

#### How the parts work together

- The prism beam buys you the extra second that Rime Mask (Q) needs.
- Whoever rushes you while you use Rime Mask (Q) gets thrown back by the overflow valve.
- The hover lock sees further than you do, and the spotter's window uses every metre of it.
- The prism beam slows them down just enough for the paired laser to hit.

#### One fight

1. Get close behind the flares before anyone looks your way.
2. Hook the prism beam onto someone and keep moving.
3. Then use Rime Mask (Q) and be gone from their screens.
4. Leave behind Rime Mask (Q).

#### At the first rank, choose one

- Spine: **Rain tank**. Sprays water around you: fires go out, and electric weapons jump twice as far. In a fight: that goes for their electric weapons too. Costs: +5% price, 5% slower.
- Tail: **Rear camera**. What stands behind you is drawn on the ground around you, through smoke too. In a fight: blinded by glare lamps and flashes. Costs: +5% price.

#### What it cannot do

- Nothing on it stops a hit. Whoever shoots first wins.
- It does nothing for its team, so catch it when the team is far away.

#### Abilities

- **Rime Mask** (signature): Active, Short cooldown, key Q. Pop a smoke cloud at your own position that stays where you laid it, to break contact or cover nearby allies.
- **Earn veterancy**: Passive. Two or three ranks from kills and assists, each a small fixed lift to health, damage or fire rate, all lost on death.
- **Bombard an area**: Active, Medium cooldown, key R. Plant a beacon at the spot; after a long countdown a devastating strike lands unless an enemy reaches the beacon and disarms it, so your team must guard it.

#### Team play

Bait and trap: Smoke can cover a revive or a wounded teammate's escape from enemy guns.

#### How it plays

- As the player: Use your smoke to shut out enemy guns while your team moves up, or to break off a losing fight. Fighting fills a rank bar; at each threshold you are promoted, two or three times at most in one life. Press R, mark the target spot and confirm; the strike lands there after a set delay.
- Facing it: A cloud appears on the ground: you cannot see or aim at anything in or behind it, but you know where it is.
- For teammates: The smoke-layer screens a vehicle or an assault squad crossing a field of fire.
- What others see: From above, the cloud is drawn as a soft grey patch with a clear edge, so both teams can see its size.
- Controls: LMB Prism, Q Rime Mask, R Bombard an area

#### Strong against

- Long or more (range): Long-range shooters cannot pick targets in or behind the cloud.
- Marksman / overwatch (role): A marksman needs a clear line of sight to a target, which the cloud takes away.
- Structures (target): Buildings, turrets and deployables cannot dodge the strike.
- Deploy / anchor (movement trait): Deployed units cannot pack up and leave before impact.
- Slow or less (speed): Slow units cannot clear the marked area in time.

#### Countered by

- Splash (weapon trait): Area fire lands in the cloud without needing to see.
- Flamethrower (weapon): Flame weapons can fire into the cloud without seeing who is in it.
- Short (range): Units inside see enemies right beside them, so short-range fighters can hunt in the cloud.
- Marksman / overwatch (role): Long-range picks can bring a ranked unit down before it trades, putting everything it built up at risk.
- Mark (weapon trait): Marking the veteran lets the whole team focus it before it can pull back.

#### Strengths

- Lay smoke (ability): Blocks sight across an area for a short time, so teammates can cross, retreat or revive unseen, or an enemy gun line is blinded. Paid for by: Lay smoke (ability).
- Earn veterancy (ability): Grows tougher and deadlier with every rank it earns in a life, so a survivor becomes a real threat. Paid for by: Earn veterancy (ability).
- Bombard an area (ability): Lands a heavy hit on a chosen spot, hard enough to clear a point or wreck a deployed vehicle. Paid for by: Bombard an area (ability).

#### Weaknesses

- Lay smoke (ability): The cloud is no shield: fire aimed at the ground still lands, and enemies who walk in see what is right beside them.
- Earn veterancy (ability): Starts each life as a stock unit and loses every rank on death, and its rank marks it as the target to focus.
- Bombard an area (ability): The strike lands only after a warning, so alert, mobile enemies step out of it; it pays off mostly on slow or stationary targets.

#### Balance hints

Cost Medium, power 6 of 10, complexity 4 of 10, 2 keys. Without its parts: cost Medium, power 5.

#### Counterplay

- If someone hides in the cloud, fire blind into it with grenades, mortars or other area weapons; they need no line of sight.
- Walk into or round the cloud: units inside see whatever is right beside them, and a short-range fighter wins there.
- Focus the veteran: its rank is on show, and finishing it off for good erases everything it built up.
- Watch for the warning and leave the marked area before impact.

#### Inspiration

- Patterns: `lay-smoke`, `earn-veterancy`, `bombard-area`
- Source units: `iron-harvest.polania.mocny`, `sc2.zerg.viper`

### Rime A8

A large Allied long-range tank with a laser, a mortar and a second turret with a rocket rack. Lumen Swarm (Q) keeps watch while the laser keeps you busy.

*A large Allied vehicle: The owner stays put and steers one drone by hand inside a leash.*

Tank / ground vehicle · T3 · Allies · role: Marksman / overwatch, Scout / recon (also) · spice 3 · seed `allied-t3-17`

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
- Front: **Probe arm**. Feels around corners: what stands behind the next wall shows as an outline. In a fight: reaches one wall deep and no further. Costs: +5% price.
- Rear: **Tow hook**. Back up to a broken teammate and pull them out. They heal while they hang on. In a fight: you drive at walking pace. Costs: +5% price.
- Running gear: **Low suspension**. Stand still and the hull sinks: only the turret can be hit from the front. In a fight: getting up again takes a full second. Costs: +10% price.
- Inside: **Black box**. Whoever destroys you stays visible to your team for half a minute. In a fight: it only works once you are gone. Costs: +5% price.
- All parts together: +45% price, 10% slower.

#### How the parts work together

- Lumen Swarm (Q) keeps watch while the laser keeps you busy.
- Lumen Swarm (Q) goes ahead and looks, so the mortar knows where to land.
- The second turret covers the ground around you while the low suspension needs your attention.
- The black box shows you where they are, and the laser only needs a clear line.

#### One fight

1. Get close behind the low suspension before anyone looks your way.
2. Charge the laser behind a corner, then step out.
3. Then let Lumen Swarm (Q) finish the work.
4. Leave the mortar between you and them.

#### At the first rank, choose one

- Sides: **Cage bars**. Rockets and thrown charges go off too early and do half damage. In a fight: bullets and beams pass straight through. Costs: +5% price, 5% slower.
- Rear: **Rear camera**. What stands behind you is drawn on the ground around you, through smoke too. In a fight: blinded by glare lamps and flashes. Costs: +5% price.

#### Abilities

- **Lumen Swarm** (signature): Deploy, Spammable cooldown, key Q. The owner stays put and steers one drone by hand inside a leash. It can scout over cliffs and walls, mark targets or strike from beyond the enemy's reach; the owner stands still and exposed, and losing the drone or taking damage hands control back.
- **Switch weapon mode**: Toggle / mode switch, Spammable cooldown, key R. One mode covers an area or sprays close up, the other puts one heavy hit on one target or reaches far with precision.
- **Lay smoke**: Active, Long cooldown, key Shift. Lay a cloud that lets enemies inside fire only a very short distance until they walk out, crippling a gun line.

#### Team play

Spotter: Move up with its drones or minions and follow up while they work, so the whole team gains.

#### How it plays

- As the player: Press Q to send out your drones or minions: they work apart from you and can be shot down. You carry two answers but use one at a time; good players switch before the fight changes, not after. Use your smoke to shut out enemy guns while your team moves up, or to break off a losing fight.
- Facing it: You can shoot its drones or minions, catch them with splash, or get out of their path, sight and reach.
- For teammates: Guard the unit itself: if it dies, its drones or minions usually go with it.
- What others see: Its drones or minions carry a team-coloured light and cast a shadow, so they read over terrain from above.
- Controls: Driver / pilot: LMB Laser, Q Lumen Swarm, R Switch weapon mode, Shift Lay smoke · Gunner: LMB Artillery / mortar

#### Strong against

- Structures (target): Its drones or minions help it against buildings and fixed defences, so it need not face them alone.
- Deploy a turret (ability): Its drones or minions can make a turret waste its fire on them.
- Long or more (range): Long-range shooters caught under the cloud can reach only a tiny distance, so they must move and lose their position.
- Organic (nature): Its weapons deal damage that works well on this kind of unit.
- Unarmoured (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Anti-air (role): Anti-air guns and flak can shoot down whatever it sends into the air.
- Splash (weapon trait): Area damage clears its drones or minions, several at once where they bunch up.
- EMP (weapon): EMP can destroy its drones or minions, and hacking can shut them off for a moment.
- Raider / flanker (role): A fast flanker can go straight for the unit itself, and its drones or minions usually fall when it dies.
- Fast or more (speed): Fast units change the fight faster than it can swap.

#### Strengths

- Launch drones (ability): Its drones or minions can work round corners and soak a few shots, so one player can press two places at once. Paid for by: Launch drones (ability).
- Switch weapon mode (ability): Carries two answers and picks the one the fight needs. Paid for by: Switch weapon mode (ability).
- Lay smoke (ability): Enemy shooters under the cloud lose nearly all their reach until they leave it, breaking a gun line or a defence. Paid for by: Lay smoke (ability).

#### Weaknesses

- Launch drones (ability): While flying its drone it can't move and is left exposed, and the drone can't leave a short leash.
- Switch weapon mode (ability): Only one mode works at a time, and each swap leaves a short gap with neither ready.
- Lay smoke (ability): The cloud is no shield: fire aimed at the ground still lands, and enemies who walk in see what is right beside them.

#### Balance hints

Cost Very high, power 7 of 10, complexity 7 of 10, 4 keys. Without its parts: cost High, power 6.

#### Counterplay

- Shoot its drones or minions: each has its own health, so steady fire brings it down.
- Use splash: area damage hits its drones or minions, and clears several at once where they bunch up.
- Read the active mode from its model, shots or icon, and fight it with what that mode is weak against.
- If someone hides in the cloud, fire blind into it with grenades, mortars or other area weapons; they need no line of sight.

#### Inspiration

- Patterns: `launch-drones`, `switch-weapon-mode`, `lay-smoke`
- Source units: `sc2.protoss.carrier`, `sc2.zerg.overseer`, `tempest-rising.gdf.drone-operator`

### Wisteria Mist

An Empire supply gun truck with a mind beam, a plasma gun and a rocket rack. Whoever rushes you while you use Heron Aid (Space) gets thrown back by the mind beam.

*A medium Empire vehicle: Deploys next to the field and becomes its own drop-off, so there is no route to raid*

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

- **Heron Aid** (signature): Deploy, Short cooldown, key Space. Deploys next to the field and becomes its own drop-off, so there is no route to raid; while deployed it can't move and becomes the target.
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

- Logistics (role): Spends its life mining instead of fighting, and deployed it can't move, so a raid that reaches the field hits the whole income at once.
- Disguise (ability): The cover ends when it attacks or is hit, and once found it loses its surprise.

#### Balance hints

Cost Very high, power 6 of 10, complexity 6 of 10, 2 keys. Without its parts: cost Medium, power 5.

#### Counterplay

- Raid the gatherer away from its escort: a kill stops its income and can cost the team an unbanked load.
- Contest or deny the field: hold it, mine it out first, or cover it with mines or a hazard. Some fields run dry and need a long while to regrow.
- Bring a detector: attack dogs, scout drones, psychic sensors and similar units see through a disguise, and several of them attack the impostor on their own.

#### Inspiration

- Patterns: `gather-resources`, `disguise`
- Source units: `generals.usa-air-force.combat-chinook`, `pa.shared.commander`, `ra2.yuri.slave-miner`

### Koi Grace

A small Empire sneaking powered suit with a pulse gun and side plasma guns. The pulse gun keeps them from backing away while Bamboo Veil gets close.

*A small Empire walker: A transport copies another vehicle while its riders stay hidden inside; letting anyone out ends the disguise.*

Walker / mech · T2 · Empire · role: Infiltrator / saboteur · spice 3 · seed `empire-t2-35~1`

#### Body

- Moves: Two legs (Pivot (tank controls)), Fast speed
- Body: Power suit, Small; Crewed machine; Open
- Armour: Light (Single health bar)
- Sensors: Medium sight; Detector
- Crew: Solo; 1 passenger seats (Passenger (cargo))
- On death: Pilot eject

#### Weapons

- Main: EMP, EMP damage, Beam, Medium range, Slow turret mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Overheat; fired from the Driver / pilot seat

#### Parts

- Main gun: **Lights out**. Each hit turns off one thing on the target: first the lights, then the gun, then the engine. In a fight: people on foot don't mind.
- Head: **Drone pad**. A small drone circles you and points at the nearest hidden enemy. In a fight: one stray shot takes it down for twenty seconds. Costs: +10% price.
- Chest: **Folding gun shield**. Stand still for a second and two plates fold out in front of you. In a fight: your back stays bare, and the plates fold in when you move. Costs: +5% price, 5% slower.
- Shoulders: **Side plasma guns** (fires by itself). One on each flank. They shoot whatever comes close on their own side. In a fight: short reach, and they never look ahead. Costs: +15% price, 5% slower.
- Back: **Field generator**. Stand still and a dome of light covers you and two teammates. In a fight: goes out the moment you fire the main gun. Costs: +15% price, 5% slower.
- Legs and feet: **Stomping soles**. Every heavy step makes small units stumble. In a fight: everyone can feel you coming. Costs: +5% price, 5% slower.
- All parts together: +50% price, 20% slower.

#### How the parts work together

- The pulse gun keeps them from backing away while Bamboo Veil gets close.
- The field generator takes the hits on the way in, so Bamboo Veil gets there.
- The pulse gun keeps them inside the spot that the stomping soles cover.
- The drone pad keeps watch while the field generator keeps you busy.

#### One fight

1. Find them with the drone pad before they find you.
2. Empty the pulse gun in one go, then get behind something.
3. Then use Bamboo Veil and be gone from their screens.
4. Leave behind Bamboo Veil.

#### At the first rank, choose one

- Inside: **Shell press**. Presses a heavy shell from every wreck you drive over. In a fight: holds two. The third is wasted. Costs: +5% price.
- Head: **Command antenna**. What you aim at is marked for everyone within earshot. In a fight: loses the mark as soon as you look away. Costs: +5% price.

#### What it cannot do

- It does nothing for its team, so catch it when the team is far away.

#### Abilities

- **Bamboo Veil** (signature): Passive. A transport copies another vehicle while its riders stay hidden inside; letting anyone out ends the disguise.
- **Pull a target**: Active, Long cooldown, key R. A hook that drags a target to you, or drags you to one heavier than you, closing the gap.
- **Overclock yourself**: Toggle / mode switch, Short cooldown, key Shift. Starting the boost costs a fixed slice of health for more speed and fire rate; it never kills the user, and healers can pay it back.

#### Team play

Spotter: Pair the disguise with a strike: the disguised player gets into place unnoticed, opens with a sabotage or a surprise shot, and the team pushes in behind.

#### How it plays

- As the player: Enemy turrets, drones and computer-driven units take you for what you look like and hold their fire. Your pull rewards aim and timing: grab the enemy that is standing out of position. You choose the moment: just before you commit to a fight, or to finish off a target before it gets away.
- Facing it: The impostor looks like something harmless. Watch for tells: it turns up in the wrong place or behaves oddly, and a shot or a detector exposes it. While it has you, you can't fire. A short yank ends by itself; if it drags on, hold F to struggle free and call for help. Get out of its fire and your machine comes back to life in a moment.
- For teammates: A disguised player can watch the enemy from close by and ping what they see, so the team knows when and where the push comes.
- What others see: The disguised player sees their real unit with a mask outline and a banner naming the current disguise, so they always know what the enemy sees.
- Controls: LMB EMP, R Pull a target, Shift Overclock yourself

#### Strong against

- Deploy a turret (ability): Automatic turrets and devices don't fire at it while the disguise holds.
- Structures (target): Base defences can't see through the disguise and leave it be.
- Artillery / siege (role): Artillery hiding behind its front line is dragged into brawling range.
- Marksman / overwatch (role): Snipers holding a far sightline are pulled off it.
- Tank / ground vehicle (class): Lone vehicles are pulled out of the fight, away from their escort.

#### Countered by

- Detector (sensor): Detectors unmask it for their whole team, and then its surprise is gone.
- Reveal an area (ability): A scan over the area shows which units are real.
- Fire (damage): Fire burns a disguised unit like any other, and the burning gives it away.
- Fast or more (speed): Quick targets sidestep the grab and close in while it is on cooldown.
- Long or more (range): Long-range fire hits the puller from beyond the reach of its pull.

#### Strengths

- Disguise (ability): Turrets, bots and careless players take it for harmless, so it chooses where the fight starts. Paid for by: Disguise (ability).
- Pull a target (ability): Grabs one enemy and pulls it out of its group into your team's guns, and it can't fire while held. Paid for by: Pull a target (ability).
- Overclock yourself (ability): Can spike its speed or firepower for a few seconds to win a fight or catch a target. Paid for by: Overclock yourself (ability).

#### Weaknesses

- Disguise (ability): The cover ends when it attacks or is hit, and once found it loses its surprise.
- Pull a target (ability): One target at a time; it stands still and holds fire while it pulls, and a missed grab leaves it waiting.
- Overclock yourself (ability): Every boost costs it something: its own health, or extra damage taken while it lasts.

#### Balance hints

Cost High, power 5 of 10, complexity 6 of 10, 2 keys. Without its parts: cost Medium, power 4.

#### Counterplay

- Bring a detector: attack dogs, scout drones, psychic sensors and similar units see through a disguise, and several of them attack the impostor on their own.
- Scan the area: a reveal ability or a detector sweep shows which units are real.
- Dodge the grab or break line of sight before the pull starts; it is easy to see and often loud.
- Back off and wait it out: once the boost is over, the unit loses its edge.

#### Inspiration

- Patterns: `disguise`, `pull-target`, `overclock-self`
- Source units: `ra1.allied.spy`, `ra3.empire.sudden-transport`, `sc2.zerg.overseer`

### Bamboo Thaw

A small Empire engineering disc drone with a rocket rack and side lasers. The rockets get you there before they turn around, and up close Bloom Tag (Q) wins.

*A small Empire drone: Get inside to share what the structure knows with your team, such as the enemy's view or what it is producing*

Drone / support · T3 · Empire · role: Engineer / builder, Infiltrator / saboteur (also), Anti-air (also) · spice 3 · seed `empire-t3-26~2`

#### Body

- Moves: Hover (Drift), Very fast speed
- Body: Disc, Small; Uncrewed machine; Limited
- Armour: Medium (Single health bar)
- Sensors: Short sight
- Crew: Solo
- On death: Respawn

#### Weapons

- Main: Rockets, Armour-piercing damage, Projectile, Medium range, Limited arc mount; hits Infantry, Ground vehicles, Low air, High air, Structures; traits: Magazine, Anti-air; fired from the Driver / pilot seat

#### Parts

- Main gun: **Big kick**. Each shot throws you back a full length: a hit and a dodge in one. In a fight: watch what stands behind you.
- Top: **Blinker lamp**. Flickers so fast that homing shots lose you. In a fight: hurts the eyes of teammates who stand too close. Costs: +5% price.
- Front: **Armoured nose**. You can dive straight at a gun and live. In a fight: pulling up shows them your belly. Costs: +10% price, 5% slower.
- Rim: **Side lasers** (fires by itself). Fire outwards while you circle a target. In a fight: nothing happens when you hang still. Costs: +10% price, 5% slower.
- Motors: **Electric motor**. No engine noise at all below half speed. In a fight: you charge it by driving fast, and then you are loud. Costs: +10% price, 5% slower.
- Core: **Step memory**. Along a path you walked before you go a third faster. In a fight: predictable: they can put a mine on it. Costs: +5% price.
- All parts together: +40% price, 15% slower.

#### How the parts work together

- The rockets get you there before they turn around, and up close Bloom Tag (Q) wins.
- The armoured nose takes the hits on the way in, so Bloom Tag (Q) gets there.
- The blinker lamp hides the last stretch, so the side lasers start at arm's length.
- The rockets need you close, and the step memory closes the gap.

#### One fight

1. Get close behind the blinker lamp before anyone looks your way.
2. Make the one shot of the rockets count.
3. Then use Bloom Tag (Q) so the others can go in with you.
4. Leave behind the electric motor.

#### At the first rank, choose one

- Top: **Loudspeaker**. Teammates close by reload faster as long as you keep firing. In a fight: your position shows on the enemy map while it plays. Costs: +5% price.
- Front: **Folding gun shield**. Stand still for a second and two plates fold out in front of you. In a fight: your back stays bare, and the plates fold in when you move. Costs: +5% price, 5% slower.

#### What it cannot do

- It sees no more than you do: come from the side.

#### Abilities

- **Bloom Tag** (signature): Channel, Medium cooldown, key Q. Get inside to share what the structure knows with your team, such as the enemy's view or what it is producing; the structure keeps working for its owner.
- **Lay smoke**: Active, Short cooldown, key R. The smoke follows you as you move for its duration, a moving cover for you and those beside you.
- **Leap**: Active, Long cooldown, key Shift. Place a pad that throws anyone who steps on it over walls in the direction they move, teammates and enemies alike; it is loud and can be shot.
- **Earn veterancy**: Triggered. Ranks are trophies: when a ranked unit dies its killer takes its ranks, so hunting veterans is the comeback.

#### Team play

Needs an escort: Attackers escort or distract while the capturer works.

#### How it plays

- As the player: Pick a target: a turret or device an enemy player placed, a deployed spawn beacon, or one of the team structures the map provides (a generator, a supply depot, a terminal). Use your smoke to shut out enemy guns while your team moves up, or to break off a losing fight. Press Shift to get up, over or across what stands in your way. Fighting fills a rank bar; at each threshold you are promoted, two or three times at most in one life.
- Facing it: You get a clear alarm: a 'structure under attack' message with a direction marker and a sound from the structure, so respond at once.
- For teammates: A finished job gives the team an edge, so it makes a natural opener for a push.
- What others see: A marker over the structure, coloured by the capturing team and visible to both teams from above.
- Controls: LMB Rockets, Q Bloom Tag, R Lay smoke, Shift Leap

#### Strong against

- Deploy a turret (ability): Enemy turrets and devices are its targets: it can get at them up close without having to shoot them down.
- Host a spawn point (ability): A deployed spawn point is a prize for it: getting at one can spoil the enemy's way back to the front.
- Long or more (range): Long-range shooters cannot pick targets in or behind the cloud.
- Marksman / overwatch (role): A marksman needs a clear line of sight to a target, which the cloud takes away.
- Medium (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Machine gun (weapon): Sustained fire around the structure can kill the capturer while it works.
- Lay mines (ability): Mines around key structures catch capturers on the way in.
- Repair tool (weapon): Repairing the structure drains the capture and knocks planted devices off.
- Splash (weapon trait): Area fire lands in the cloud without needing to see.
- Flamethrower (weapon): Flame weapons can fire into the cloud without seeing who is in it.

#### Strengths

- Capture or sabotage a structure (ability): Hurts the enemy through their own turrets and structures, without having to shoot them down. Paid for by: Capture or sabotage a structure (ability).
- Lay smoke (ability): The cloud moves with you, so it covers a whole advance or retreat instead of one spot. Paid for by: Lay smoke (ability).
- Leap (ability): Its pad launches the whole team over walls and gaps, not just itself. Paid for by: Leap (ability).
- Earn veterancy (ability): Killing a ranked enemy hands it the victim's trophies, so one good kill can rank it up at once. Paid for by: Earn veterancy (ability).

#### Weaknesses

- Capture or sabotage a structure (ability): It has to reach the structure and stay next to it while the work runs, exposed and unable to shoot.
- Lay smoke (ability): The cloud is no shield: fire aimed at the ground still lands, and enemies who walk in see what is right beside them.
- Leap (ability): The pad stays where it was placed, anyone can use it, enemies included, and it can be shot.
- Earn veterancy (ability): Its own trophies go to whoever kills it, which makes it the bounty everyone hunts.

#### Balance hints

Cost Very high, power 8 of 10, complexity 6 of 10, 3 keys. Without its parts: cost High, power 7.

#### Counterplay

- Guard the structures that matter: cover the way in with fire, mines or a turret, since it has to get close to work.
- Answer the alarm at once: kill or shove away the capturer, and knock off any device it left behind.
- If someone hides in the cloud, fire blind into it with grenades, mortars or other area weapons; they need no line of sight.
- Work out where it will land: step away, aim at the spot first, or put a mine or hazard on it.
- Focus the veteran: its rank is on show, and finishing it off for good erases everything it built up.

#### Inspiration

- Patterns: `capture-structure`, `lay-smoke`, `leap`, `earn-veterancy`
- Source units: `generals.china.hacker`, `pa.shared.commander`, `ra1.allied.spy`

## One wild card per flavour

Spice 5. The flavour was chosen, and something in the workshop: the first has eight parts, the second three extra guns
of which you fire two yourself, and the third seven parts that match as well as they can.

### Boar

A Soviet transport hover gunboat with a charge launcher, a pulse gun, a coaxial machine gun, a roof tesla coil and a bow flamethrower. Teammates who follow in your tracks go a third faster.

*A medium Soviet hovercraft: When it dies it becomes a fortified shell, and when that falls too it explodes, hurting whoever came close to finish it.*

Hovercraft · T2 · Soviets · role: Transport, Logistics (also), Buffer / aura (also) · spice 5 · seed `soviet-wild-7`

#### Body

- Moves: Hover (Drift), Medium speed
- Body: Open mount, Medium; Crewed machine; Open
- Armour: Heavy (Crew casualties)
- Sensors: Medium sight
- Crew: Driver + gunner; alone: Seat swap; 2 passenger seats (Passenger (cargo))
- On death: Bail out

#### Weapons

- Main: Explosives, Fire damage, Place, Short range, Limited arc mount; hits Infantry, Ground vehicles, Structures; fired from the Gunner seat
- Second: EMP, EMP damage, Projectile, Medium range, Free aim mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Homing; fired from the Gunner seat

#### Parts

- Main gun: **Set now, blow later**. Lay up to five and blow them all with one long press. In a fight: enemies can shoot them early.
- Beside the gun: **Coaxial machine gun** (fires by itself). Sits next to the main gun and fires between its shots, at the same spot. In a fight: it eats from the same ammo. Costs: +10% price.
- Roof: **Roof tesla coil** (fires by itself). Looks up: it shoots drones and aircraft for you. In a fight: it ignores everything on the ground. Costs: +10% price, 5% slower.
- Front: **Bow flamethrower** (fires by itself). Fires where the hull points, as long as you drive forwards. In a fight: silent when you stand still or back up. Costs: +10% price.
- Sides: **Blast bricks**. Bricks blow outwards when a shell hits them. The shell fizzles, and anyone beside you is thrown back. In a fight: your own infantry should not walk next to you. Costs: +10% price, 5% slower.
- Rear: **Burning exhaust**. A jet of fire comes out of the back whenever you pull away hard. In a fight: it lights you up at night. Costs: +5% price.
- Lift and engine: **Side thrusters**. Short puffs of air stop your drift, so you can turn a corner without sliding. In a fight: six puffs, then they refill. Costs: +5% price.
- Inside: **Overflow valve**. Take three hits in two seconds and steam blasts everyone away from you. In a fight: then it needs half a minute. Costs: +5% price.
- Inside: **Second crew shift**. After twenty seconds without damage you reload a fifth faster until you are hit. In a fight: one scratch and it is over. Costs: +5% price.
- Breaks a rule: **Leaves a road behind**. Teammates who follow in your tracks go a third faster. In a fight: the road shows the way to your base. Costs: +10% price, 5% slower.
- All parts together: +70% price, 15% slower.

#### How the parts work together

- The road brings teammates close, and that is where Elk Ward works best.
- The pulse gun keeps them inside the spot that the charges cover.
- Elk Ward takes the hits on the way in, so the bow flamethrower gets there.
- The blast bricks make the fight longer, and the second crew shift gets better the longer it lasts.

#### One fight

1. Let the road carry you in before they can set up.
2. Put the charges where they are going, not where they are.
3. Then use Elk Ward at the moment they all shoot back.
4. Leave on the side thrusters, before they reload.

#### At the first rank, choose one

- Sides: **Mirror plates**. Beams that hit your sides bounce off at an angle. In a fight: shells crack the mirrors, and then they are gone. Costs: +10% price.
- Lift and engine: **Electric motor**. No engine noise at all below half speed. In a fight: you charge it by driving fast, and then you are loud. Costs: +10% price, 5% slower.

#### What it cannot do

- It sees no more than you do: come from the side.

#### Abilities

- **Elk Ward** (signature): Triggered. When it dies it becomes a fortified shell, and when that falls too it explodes, hurting whoever came close to finish it.
- **Generate income in place**: Channel, Medium cooldown, key R. Deploy anywhere and earn a payment every few seconds while set up, ranking up with the payments; pack up to move.
- **Rally allies**: Active, Medium cooldown, key Shift. Its rally call starts small and grows with every hit the caller lands while it runs, so the buffer has to fight at the front to make it count.

#### Team play

Protector: When it falls, what it leaves behind stays on the field, so fight around it and guard it.

#### How it plays

- As the player: Where you fall matters, because what is left stays there: when you are nearly gone, pick your spot. Earning money is part of your job: press R to start earning for your team, then keep that spot safe. Your real value is your boost: the teammates it reaches fire faster, move faster or last longer.
- Facing it: A new health bar appears on what it leaves behind: don't turn away yet, as the fight there may not be over. Get out of its fire and your machine comes back to life in a moment.
- For teammates: Medics can treat anyone hurt in the fall, and an engineer can patch what is left behind.
- What others see: A loud fall and a ring of dust mark it, and what is left behind is clear from above.
- Controls: Gunner: LMB Explosives, RMB EMP · Driver / pilot: R Generate income in place, Shift Rally allies

#### Strong against

- Raider / flanker (role): Hit-and-run units can bring it down once, but lack the staying power or the heavy weapon to clear what it leaves behind.
- Organic (nature): Its weapons deal damage that works well on this kind of unit.
- Uncrewed machine (nature): Its weapons deal damage that works well on this kind of unit.
- Crewed machine (nature): Its weapons deal damage that works well on this kind of unit.
- Recharging shield (armour model): Its weapons deal damage that breaks through this kind of protection.

#### Countered by

- Artillery / siege (role): What it leaves behind can't move, so artillery and fortification-breaking weapons level it from a safe distance.
- Splash (weapon trait): Splash catches whoever is bunched together at the wreck or shell.
- Tank / ground vehicle (class): Vehicles can quickly reach whatever is earning and destroy it, which stops the income.
- Aircraft (class): Aircraft can fly past the front line and strike whatever is earning.
- Scout / recon (role): Scouts can find and mark whatever is earning, so their team knows where to strike.

#### Strengths

- Fortify on death (ability): Has to be destroyed twice: the first kill only parks it as a bunker with fresh health that its riders keep fighting from. Paid for by: Fortify on death (ability).
- Logistics (role): Earns money for the whole team, with no field to work, nothing to carry and no drop-off. Paid for by: Generate income in place (ability).
- Buffer / aura (role): Its boost makes teammates fire faster, move faster or last longer, so a group with it beats the same group without it. Paid for by: Rally allies (ability).

#### Weaknesses

- Fortify on death (ability): Its second life can't move, so it stands wherever the hull happened to die, takes fortification-breaking weapons badly and holds hurt riders in one spot.
- Generate income in place (ability): The income stops if its source is destroyed, so the enemy has good reason to hunt it.
- Rally allies (ability): Its boost is worth little without a team to receive it, and enemies will hunt it to stop the boost.

#### Balance hints

Cost Very high, power 10 of 10, complexity 8 of 10, 3 keys. Without its parts: cost Medium, power 6.

#### Counterplay

- Plan past the first kill: the wreck or shell it leaves has health of its own, so be ready to keep shooting after it falls.
- Change weapons: the wreck or shell can't move, so bring what breaks buildings and hit it from far off.
- Strike early: every payment helps the whole enemy team, so stopping the income soon is worth a raid.
- Kill or drive off the buffer first: without it, no new boost reaches the group.

#### Inspiration

- Patterns: `fortify-on-death`, `generate-income`, `rally-allies`
- Source units: `generals.gla.battle-bus`

### Nimbus A6

An Allied plane that hunts aircraft with a shotgun, an autocannon, a paired laser, a chin freeze ray and a tail charge launcher. A copy of you repeats everything you did three seconds ago. Enemies can't tell which is which.

*A medium Allied aircraft: The burst is also the attack: it knocks aside and hurts what it meets on the way, large chargers run over smaller units*

Aircraft · T2 · Allies · role: Anti-air · spice 5 · seed `allied-wild-38~2`

#### Body

- Moves: Jet (Forward only), Very fast speed; Boost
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
- Wings: **Smoke tubes**. Fire a wall of smoke by themselves the moment something locks on to you. In a fight: one load. It takes half a minute to refill. Costs: +5% price.
- Tail: **Tail charge launcher** (you fire it). Aim behind you, and it fires at whoever sits there. In a fight: silent when you aim ahead. Costs: +10% price, 5% slower.
- Hold: **Belly hatch**. Teammates can enter and leave through the floor, out of sight. In a fight: a mine under the hatch hurts twice as much. Costs: +5% price.
- Breaks a rule: **Has a shadow**. A copy of you repeats everything you did three seconds ago. Enemies can't tell which is which. In a fight: the copy does no damage. Costs: +20% price.
- All parts together: +65% price, 10% slower.

#### How the parts work together

- The shotgun needs you close, and Lucent Leap (Space) closes the gap.
- The shadow hides the last stretch, so Lucent Leap (Space) starts at arm's length.
- The chin freeze ray holds a target still, so the autocannon can't miss.
- The tail charge launcher slows them down just enough for the paired laser to hit.

#### One fight

1. Get close behind the shadow before anyone looks your way.
2. Put the shotgun where they are going, not where they are.
3. Then use Lucent Leap (Space) to be somewhere else at once.
4. Leave behind the cloud seeder.

#### At the first rank, choose one

- Spine: **Command antenna**. What you aim at is marked for everyone within earshot. In a fight: loses the mark as soon as you look away. Costs: +5% price.
- Nose: **Armoured nose**. You can dive straight at a gun and live. In a fight: pulling up shows them your belly. Costs: +10% price, 5% slower.

#### What it cannot do

- Nothing on it stops a hit. Whoever shoots first wins.

#### Abilities

- **Lucent Leap** (signature): Channel, Medium cooldown, key Space. The burst is also the attack: it knocks aside and hurts what it meets on the way, large chargers run over smaller units, and it slams the first thing it can't pass, then stops.
- **Rewind yourself**: Active, Medium cooldown, key R. While the rewind is ready, a faint delayed image follows the unit, so everyone can see where it would return.
- **Launch drones**: Passive. It buys one drone that follows it until shot down. The drone can be a gun, scout or repair drone, is bought again when lost, and falls when its owner dies.

#### Team play

Setup and finisher: A dasher opens fights by reaching the back line first, and teammates follow up while the enemy turns to face it.

#### How it plays

- As the player: Press Space to surge ahead far faster than your normal pace. Once it is spent you are back at that pace until the dash returns, so pick the moment. You play aggressively because you have an undo: commit to a dive or take a bad trade, then rewind before it kills you. There is no key: you buy one drone of a type at a depot or on the spawn screen, it follows you until it is shot down, and you buy it again.
- Facing it: A dash has a short tell (an engine rev, a crouch, a flare), so you can get out of its path or put something in the way.
- For teammates: It can bait: it dashes in to draw fire, then falls back and leads the enemy into your guns.
- What others see: A clear tell at the start (engine rev, dust kick, exhaust flare) and a streak or after-image along the path, readable from above.
- Controls: Driver / pilot: LMB Shotgun, Space Lucent Leap, R Rewind yourself · Gunner: LMB Autocannon

#### Strong against

- Infantry (class): Soldiers on its line are knocked aside and hurt, and a large or huge charger runs them over.
- Damage over time (weapon trait): Chip damage and damage over time taken inside the window are simply wound back.
- Structures (target): Its drones or minions help it against buildings and fixed defences, so it need not face them alone.
- Deploy a turret (ability): Its drones or minions can make a turret waste its fire on them.
- Organic (nature): Its weapons deal damage that works well on this kind of unit.

#### Countered by

- Root / pin (weapon trait): A root can stop a dash or a charge where it stands and keeps the unit from bursting away.
- Slow (weapon trait): A slow can cut its bursts of speed short.
- Silence / disarm (weapon trait): Locked out of its abilities, it can't press the key and dies where it stands.
- Cryo (damage): A frozen unit can't use abilities, so freezing it stops the rewind.
- Anti-air (role): Anti-air guns and flak can shoot down whatever it sends into the air.

#### Strengths

- Dash (ability): Its charge closes the gap and hits in one move, knocking aside or running over what lies on its line. Paid for by: Dash (ability).
- Rewind yourself (ability): Undoes a bad fight: it snaps back to where it stood, at the health it had, a few seconds earlier. Paid for by: Rewind yourself (ability).
- Launch drones (ability): Its drones or minions can work round corners and soak a few shots, so one player can press two places at once. Paid for by: Launch drones (ability).

#### Weaknesses

- Dash (ability): The charge runs straight and ends at the first wall or heavy target, and a stun cancels it, so a wasted charge leaves it stranded until the key recharges.
- Rewind yourself (ability): Its escape is fixed in advance: it can only go back to where it was, and while the key recharges it can't rewind again.
- Launch drones (ability): Its drones or minions can be shot down, usually fall if their owner dies, and take time or money to replace.

#### Balance hints

Cost Very high, power 10 of 10, complexity 6 of 10, 3 keys. Without its parts: cost Medium, power 7.

#### Counterplay

- Read the tell and get out of its path, or put a wall, a barrier or a heavy teammate in the way.
- Slow, root or stun it: a slow shortens the burst, and a root or stun stops a charge where it stands.
- Burst it down inside the window: a kill before the key is pressed is final, and damage dealt before the window began stays.
- Shoot its drones or minions: each has its own health, so steady fire brings it down.

#### Inspiration

- Patterns: `dash`, `rewind-self`, `launch-drones`
- Source units: `hw1.covenant.banshee`, `sc2.terran.medivac`, `tempest-rising.dynasty.tempest-sphere`

### Maple Current

A small Empire raiding war beast with a nanite sprayer, a rifle and a chest sound cannon. You fold into a ball and roll over anything in the way.

*A small Empire soldier: A small field around the unit slows the attack rate of every enemy inside it, whatever their weapon.*

Infantry · T3 · Empire · role: Raider / flanker, Disabler / control (also), Anti-infantry (also) · spice 5 · seed `empire-wild-23~5`

#### Body

- Moves: On foot (Strafe), Fast speed
- Body: Creature, Small; Organic; Limited
- Armour: Light (Directional armour, Self-repair)
- Sensors: Short sight; Radar
- Crew: Solo
- On death: Respawn

#### Weapons

- Main: Nanites, Toxic damage, Projectile, Short range, Free aim mount; hits Infantry, Ground vehicles, Structures; traits: Friendly fire; fired from the Driver / pilot seat
- Second: Small arms, Kinetic damage, Hitscan, Medium range, Free aim mount; hits Infantry, Ground vehicles, Low air, Structures; fired from the Driver / pilot seat

#### Parts

- Main gun: **Wide close, narrow far**. A wide fan when you move, a long thin jet when you stand still. In a fight: in between it does neither well.
- Crown: **Head fan**. Opens wide when you stand still, and hides who is behind you. In a fight: it makes you a bigger target. Costs: +5% price.
- Chest and head: **Chest sound cannon** (fires by itself). Goes off by itself when someone gets within arm's length. In a fight: then it needs ten seconds. Costs: +10% price.
- Flanks: **Hide plates**. Plates sewn over the flanks: the first hit on each side does nothing. In a fight: one hit per side, then the plate hangs loose. Costs: +5% price, 5% slower.
- Tail: **Anchor cable**. Fires a hook into the nearest wall by itself when you fall or get pushed. In a fight: someone can cut the cable. Costs: +5% price.
- Feet: **Soft paws**. You make no sound until you attack. In a fight: hot ground hurts them. Costs: +5% price.
- Belly: **Second heart**. The hit that should end you leaves you standing, once. In a fight: after that you run a little slower. Costs: +10% price.
- Belly: **Big stomach**. Swallow a wreck and spit it out as a shot. In a fight: you walk slowly while it is in there. Costs: +5% price, 5% slower.
- Breaks a rule: **Rolls itself up**. You fold into a ball and roll over anything in the way. In a fight: no brakes, no guns, no view. Costs: +10% price.
- All parts together: +55% price, 10% slower.

#### How the parts work together

- Thaw Lock takes the hits on the way in, so the roll gets there.
- The nanite cloud cracks the armour, and from then on the rifle does full damage.
- The second heart keeps you alive while Thaw Lock keeps you busy.
- The head fan hides the last stretch, so the chest sound cannon starts at arm's length.

#### One fight

1. Get close behind the soft paws before anyone looks your way.
2. Sweep the nanite cloud across the whole group.
3. Then use Thaw Lock at the moment they all shoot back.
4. Leave behind the head fan.

#### At the first rank, choose one

- Chest and head: **Steel horns**. Lower your head and run: whoever you hit flies aside. In a fight: you see only the ground while your head is down. Costs: +10% price.
- Crown: **Tall ears**. You hear engines and footsteps through walls, drawn as rings. In a fight: loud bangs leave you deaf for a while. Costs: +5% price.

#### What it cannot do

- It sees no more than you do: come from the side.
- It does nothing for its team, so catch it when the team is far away.

#### Abilities

- **Thaw Lock** (signature): Passive. A small field around the unit slows the attack rate of every enemy inside it, whatever their weapon. It does not stack.
- **Confuse enemies**: Active, Long cooldown, key R. A homing shot makes one enemy attack anyone near it, and the user if it is alone, so the user must hit and hide.
- **Drop in from above**: Active, Short cooldown, key Shift. Wait out of play inside a carrier or off the map, safe, then come out at any spot your team can see after a short delay; you can go back into reserve and strike again after a wait.

#### Team play

Protector: Allies holding ground inside the field take much less rocket and missile fire.

#### How it plays

- As the player: Stop beside the team's hold point or a vehicle push and your field covers it by itself; there is no key to press. Your confusion effect does no damage itself; its worth is in the crowd. You pick where the drop comes down, and it skips the long walk from base, the front line and the defences on the way.
- Facing it: Inside the field your rockets and missiles do far less, and an interference icon on your HUD warns you.
- For teammates: Keep enemies off the source of the field: if it is destroyed, the protection goes with it.
- What others see: From above, a faint shimmering ring at the field's edge, team-coloured for allies and red for enemies, visible only while it is up.
- Controls: LMB Nanites, RMB Small arms, R Confuse enemies, Shift Drop in from above

#### Strong against

- Rockets (weapon): Rocket weapons inside its field lose much of their effect.
- Guided missiles (weapon): Missile launchers caught in its field are badly hampered.
- Tank / ground vehicle (class): A massed vehicle push turns its guns on itself.
- Frontline assault (role): Frontline groups that brawl close together hit each other hardest.
- Artillery / siege (role): Its drop can come down behind the front, beside artillery and other long-range units that can't defend themselves up close.

#### Countered by

- Artillery / mortar (weapon): Artillery shells fired from outside its field land at full strength.
- Cannon (weapon): Its field stops no cannon shell, so cannons still hit whatever stands inside it.
- Uncrewed machine (nature): Robots and drones have no mind to confuse and can hunt the carrier freely.
- Aircraft (class): Aircraft catch the carrier on its way in, before the effect goes off.
- Long or more (range): Long-range fire kills the carrier before it reaches the group.

#### Strengths

- Dampen missile fire (ability): Its field hampers enemy rocket and missile weapons, so allies inside take far less of that fire. Paid for by: Dampen missile fire (ability).
- Confuse enemies (ability): Breaks up a bunched enemy group: for a few seconds enemy fire can land on their own side. Paid for by: Confuse enemies (ability).
- Drop in from above (ability): Its drop comes down at a spot of its choosing, far from base, skipping the walk and the front line in between. Paid for by: Drop in from above (ability).

#### Weaknesses

- Dampen missile fire (ability): Its help ends at the field's edge, and it is lost if the source is destroyed.
- Confuse enemies (ability): Short, and needs bunched enemies: spread-out ones barely suffer, immune units ignore it, and the confused may still fire on your side.
- Drop in from above (ability): The landing spot is marked for everyone beforehand, and what comes down is briefly exposed, so a waiting enemy can punish it.

#### Balance hints

Cost Very high, power 7 of 10, complexity 7 of 10, 3 keys. Without its parts: cost Medium, power 5.

#### Counterplay

- Bring guns, cannons or artillery and fire from outside the field, where nothing slows them or turns their shots aside.
- Disable or destroy the source of the field: once it is gone, the field goes with it.
- Spread out: a confused unit with no friend in reach can't hurt its own side, though it may still fire on the user's units.
- Watch for the tell: a carrier hovering overhead, smoke or a marked pad shows where the arrival will be, so pre-aim it, put splash on it or wait beside it.

#### Inspiration

- Patterns: `dampen-missile-fire`, `confuse-enemies`, `drop-in-from-above`
- Source units: `tempest-rising.gdf.shieldmaiden`
