# Sample cards

Twelve units, straight out of the card generator: nothing on them was put together by hand. Each one is what the
rules make of one seed: a card, with the parts of the [workshop](workshop-rules.md) on it. Read them to judge whether
the units feel right.

Every weight, count and point behind these cards is a starting value. They will change as the rules are tuned,
and so will the units.

Roll your own: `npm run roll -- --seed <any text>`. Add `--flavour soviet`, `--tier t2`, `--class walker`, `--role scout`, `--spice 4` or `--parts 8` to steer it,
and `--count 5` for five at once.

Rolled on data version `2c93fced9da870141fec218f7d6da150f95b2911581c9cf351f03eb075dc82b8` with generator version 0.2.0.

Spice runs from 1 (grounded: common parts that fit the flavour) to 5 (wild: rare mixes).

## The three flavours at each tier

Spice 2 at tier 1 and spice 3 at tiers 2 and 3. The flavour and the tier were chosen; the dice chose the rest. Each unit
has five extra parts, as many as it gets when nobody chooses.

### Squall-21

A Soviet breakthrough gunship with a freeze ray, a cannon and a tail autocannon. The freeze ray buys you the extra second that Bellows Call (Q) needs.

*A medium Soviet aircraft: It can call its parked turret back.*

Aircraft · T1 · Soviets · role: Frontline assault · spice 2 · seed `soviet-t1-6~2`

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
- Spine: **Cloud seeder**. Leaves a low cloud where you circle. It hides the ground under it. In a fight: it hides them from you too. Costs: +5% price.
- Nose: **Hunter's lamp**. Follows one runner on the ground and keeps them lit. In a fight: shows everyone where you hang. Costs: +5% price.
- Wings: **Drop tanks**. Extra fuel to stay up longer. Drop them and they burn where they fall. In a fight: a hit on a full tank is the end. Costs: +5% price, 5% slower.
- Tail: **Tail autocannon** (fires by itself). Shoots at whoever sits behind you. In a fight: blind to everything in front. Costs: +10% price, 5% slower.
- Hold: **Spotter's window**. Sees people hiding under roofs and trees. In a fight: only when you fly slowly. Costs: +5% price.
- All parts together: +30% price, 10% slower.

#### How the parts work together

- The freeze ray buys you the extra second that Bellows Call (Q) needs.
- The tail autocannon slows them down just enough for the cannon to hit.
- Bellows Call (Q) goes ahead and looks, so the spotter's window knows where to land.
- The freeze ray holds a target still, so the hunter's lamp can't miss.

#### One fight

1. Get close behind the cloud seeder before anyone looks your way.
2. Hook the freeze ray onto someone and keep moving.
3. Then use Bellows Call (Q) to make that ground yours.
4. Leave on the drop tanks, before they reload.

#### At the first rank, choose one

- Wings: **Mirror plates**. Beams that hit your sides bounce off at an angle. In a fight: shells crack the mirrors, and then they are gone. Costs: +10% price.
- Nose: **Nose camera**. Whatever you fly over stays on the map for ten seconds. In a fight: you have to fly over it. Costs: +5% price.

#### What it cannot do

- It does nothing for its team, so catch it when the team is far away.

#### Abilities

- **Bellows Call** (signature): Active, Medium cooldown, key Q. It can call its parked turret back. The turret packs up and comes to a spot beside its owner, on a cooldown, keeping its health and ammo; it can't fire on the way.

#### Team play

Protector: Build around the machine it leaves: sandbags in front of it, mines on the side paths, and a sniper or a second gun covering its flanks.

#### How it plays

- As the player: Press Q to leave a machine holding a spot: it works on its own while you move on or fight elsewhere. You see its health on your HUD.
- Facing it: You see an enemy turret from far away: a team-coloured silhouette, then a range ring once you come close, so walking into it is a choice. Break the line of fire and the frost stops building.
- For teammates: Watch over the machine it leaves: enemies will try to shoot it from afar, blow it up or get round it.
- What others see: The machine stands in plain sight in its team colour; when destroyed it leaves a clear wreck for a few seconds.
- Controls: Driver / pilot: LMB Cryo, Q Bellows Call · Gunner: LMB Cannon

#### Strong against

- Raider / flanker (role): A turret on a side path catches flankers who slip around the front line, as a guard that never looks away.
- Infantry (class): Its turret shreds and pins soldiers in its reach.
- Unarmoured (armour): Its weapons deal damage that is strong against this armour.
- Light (armour): Its weapons deal damage that is strong against this armour.
- Structures (target): Its weapons deal damage that is strong against this kind of target.

#### Countered by

- Long or more (range): A turret can't move or chase, so artillery, snipers and long-range guns kill it from outside its reach.
- Splash (weapon trait): Explosives and shelling break turrets quickly, and turrets placed together die together.
- EMP (weapon): EMP switches a turret off for a few seconds, opening a window to push or destroy it.
- Infiltrator / saboteur (role): Saboteurs sap or hack turrets, shutting them down or turning them on their owners.
- Armour-piercing (damage): This kind of damage works well against this unit's armour, shields or body.

#### Strengths

- Deploy a turret (ability): Its turret holds and shoots at a spot it is no longer watching, so one player covers two places. Paid for by: Deploy a turret (ability).

#### Weaknesses

- Deploy a turret (ability): The turret can't move, is easy to see and outrange, and the owner loses time placing it.

#### Balance hints

Cost Medium, power 7 of 10, complexity 3 of 10, 2 keys. Without its parts: cost Medium, power 6.

#### Counterplay

- Outrange it: a turret can't move or chase, so artillery, snipers and long-range guns kill it from outside its reach.
- Use splash and explosives: rockets, grenades and shelling break turrets fast, and anything bunched around one takes the splash too.

#### Inspiration

- Patterns: `deploy-turret`
- Source units: `iron-harvest.shared.engineer`, `pa.shared.commander`, `sc2.terran.raven`

### Piston

A large Soviet siege walking tank with a charge launcher, a long rifle and a shoulder railgun. Everything near you gets heavy: people wade, shells drop short, fliers sink.

*A large Soviet walker: Set down one shelter that teammates garrison; on Q it dissolves and everyone inside reappears on the ground beneath you, wherever you are*

Walker / mech · T2 · Soviets · role: Artillery / siege, Logistics (also) · spice 3 · seed `soviet-t2-26`

#### Body

- Moves: Many legs (Pivot (tank controls)), Medium speed; Amphibious, Crush
- Body: Hull with turret, Large; Crewed machine; Open
- Armour: Heavy (Damage reduction)
- Sensors: Long sight
- Crew: Driver + gunner; alone: Full control
- On death: Bail out, Wreck

#### Weapons

- Main: Explosives, Explosive damage, Place, Short range, Free aim mount; hits Infantry, Ground vehicles, Structures; fired from the Driver / pilot seat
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

- Boar Convoy (Q) gets you there before they turn around, and up close the weight wins.
- The long rifle makes the wrecks, and the charges live off them.
- The search eye shows you where they are, and the shoulder railgun only needs a clear line.
- The trophy hooks keep you alive while the field generator keeps you busy.

#### One fight

1. Find them with the black box before they find you.
2. Make the one shot of the charges count.
3. Then use Boar Convoy (Q) so the others can go in with you.
4. Leave on Boar Convoy (Q), before they reload.

#### At the first rank, choose one

- Shoulders: **Spark fence**. Anyone who touches your flanks gets a shock and stumbles. In a fight: it drains while you stand in water or rain. Costs: +10% price.
- Back: **Anchor cable**. Fires a hook into the nearest wall by itself when you fall or get pushed. In a fight: someone can cut the cable. Costs: +5% price.

#### Abilities

- **Boar Convoy** (signature): Active, Medium cooldown, key Q. Set down one shelter that teammates garrison; on Q it dissolves and everyone inside reappears on the ground beneath you, wherever you are. If enemies destroy the shelter first, everyone inside dies with it.
- **Steer a delayed blast**: Active, Short cooldown, key R. Releases a ball of energy and steers it for a couple of seconds, until it bursts by itself over a small circle on the ground.
- **Gather resources**: Passive. The unit is the bank: teammates bring their loads to it wherever it stands, and it carries the team's unbanked haul until it cashes in.

#### Team play

Carry: Teammates choose to use it; a ping on the entrance shows where it leads.

#### How it plays

- As the player: You build the team's shortcut: teammates step in at one place and come out at another, far quicker than on foot. Release it and then steer: follow the dodge instead of guessing where they will be. You earn money for the team: get the haul from a field or wrecks into the bank, and guard what is not banked yet.
- Facing it: Each entrance is a structure you can destroy: break it and that end of the link closes.
- For teammates: Defenders guard the entrances, and engineers repair them.
- What others see: Each entrance shows its team's colour to anyone who can see it, and the owner's team sees the link on the minimap.
- Controls: Driver / pilot: LMB Explosives, Q Boar Convoy, R Steer a delayed blast · Gunner: LMB Sniper

#### Strong against

- Area denial (role): Moves teammates past minefields, hazard zones and held chokepoints instead of through them.
- Infantry (class): Soldiers who stand close together are caught by one burst.
- Slow or less (speed): A slow enemy cannot get out of the circle in time, even with a warning.
- Build cover (ability): Cover does not help against a charge that is steered round it.
- Unarmoured (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Splash (weapon trait): Arrivals can only come out at an exit, so splash there can catch them, several at once if they bunch up.
- Infiltrator / saboteur (role): Infiltrators can sabotage its entrances, or use them to get in among its team.
- Fast or more (speed): A quick enemy is out of the circle before it bursts.
- Teleport (movement trait): A jump at the last moment leaves the blast with nobody in it.
- Aircraft (class): The burst stays on the ground, so fliers can hunt the one who steers.

#### Strengths

- Build linked exits (ability): Pulls a whole garrison out of danger, or drops it onto a flank, at its own position in a moment. Paid for by: Build linked exits (ability).
- Steer a delayed blast (ability): Its charge follows a dodge, so one burst can empty a group that a thrown bomb would miss. Paid for by: Steer a delayed blast (ability).
- Logistics (role): Teammates bank their loads into it wherever it stands, so nobody has to make the trip home. Paid for by: Logistics (role).

#### Weaknesses

- Build linked exits (ability): If enemies wreck the shelter before the recall, every teammate inside dies at once.
- Steer a delayed blast (ability): While it steers it watches the charge and not itself, and after a miss it has to wait.
- Logistics (role): It carries the whole team's unbanked haul, so losing it loses everyone's loads.

#### Balance hints

Cost Very high, power 10 of 10, complexity 7 of 10, 3 keys. Without its parts: cost High, power 8.

#### Counterplay

- Find and break the ends: each entrance is a structure that ordinary fire destroys, and losing one closes that end of the link.
- Shoot travellers as they arrive: they flash and glow for a few seconds, which makes them easy to spot.
- Keep out of its circle, or well away from the charge itself: the burst is small, so a few quick steps can save you.
- Raid the gatherer away from its escort: a kill stops its income and can cost the team an unbanked load.

#### Inspiration

- Patterns: `build-linked-exits`, `steer-delayed-blast`, `gather-resources`
- Source units: `pa.shared.commander`, `tempest-rising.veti.thunderhead`

### Girder

A huge Soviet walking fortress that hunts armour with a mortar, an autocannon and a rear machine gun. The mortar covers the ground around you while Elk Bind (Q) needs your attention.

*A huge Soviet walker: On Q, for a few seconds your gun fires faster and pins much harder, but hits less often; you can still move slowly.*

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
- Second: Autocannon, Armour-piercing damage, Projectile, Medium range, Auto-target mount; hits Infantry, Ground vehicles, Low air, High air, Structures; fired from the Gunner seat

#### Parts

- Main gun: **Six-shell drum**. Holds six shells and refills one at a time, so you choose when to empty it. In a fight: an empty drum takes ten seconds to fill.
- Chest: **Magnet plate**. Shells aimed at teammates beside you bend towards your front plate. In a fight: you take hits that were not meant for you. Costs: +10% price, 5% slower.
- Back: **Rear machine gun** (fires by itself). A small turret that watches your back and shoots at chasers. In a fight: it only turns through the rear half. Costs: +10% price, 5% slower.
- Legs and feet: **Stilt legs**. You stand high enough to shoot over teammates, and they can shelter under you. In a fight: knock out a leg and you fall over. Costs: +5% price, 5% slower.
- Inside: **Shell press**. Presses a heavy shell from every wreck you drive over. In a fight: holds two. The third is wasted. Costs: +5% price.
- Inside: **Overflow valve**. Take three hits in two seconds and steam blasts everyone away from you. In a fight: then it needs half a minute. Costs: +5% price.
- All parts together: +35% price, 15% slower.

#### How the parts work together

- The mortar covers the ground around you while Elk Bind (Q) needs your attention.
- Elk Bind (Q) slows them down just enough for the autocannon to hit.
- With the stilt legs your friends stay near, and the magnet plate pays them back.
- The rear machine gun finishes them off, and the shell press turns each kill into something.

#### One fight

1. Stay back and start from as far as the stilt legs reach.
2. Empty the mortar in one go, then get behind something.
3. Then use Elk Bind (Q) and they get slower and worse.
4. Throw them off with the overflow valve and back away.

#### At the first rank, choose one

- Legs and feet: **Heel spurs**. Dig in when you stop, so the gun doesn't throw you back. In a fight: the first step after that is slow. Costs: +5% price.
- Back: **Spare-parts rack**. Every wreck you pass gives you a crate. A crate mends the last hit you took. In a fight: room for three crates. Costs: +5% price.

#### What it cannot do

- It sees no more than you do: come from the side.

#### Abilities

- **Elk Bind** (signature): Active, Medium cooldown, key Q. On Q, for a few seconds your gun fires faster and pins much harder, but hits less often; you can still move slowly.
- **Garrison or transport**: Passive. Hitch a teammate's slow field gun or crippled vehicle behind you and drag it into position; the towed teammate can't drive until unhitched.
- **Bombard an area**: Channel, Medium cooldown, key R. Keep a beam on the target until the strike lands; it is called off if you let go, are stunned or die, and you cannot fire meanwhile.
- **Depend on a relay**: Active, Long cooldown, key Shift, Commander seat. The unit plants its own relay beacon and works within its radius; to advance it must pick the beacon up and plant it again, and enemies who find the beacon can strand it.

#### Team play

Needs an escort: The gunner holds enemies under fire while teammates flank or throw explosives into them.

#### How it plays

- As the player: Press Q to pour heavy fire where you aim: soldiers caught in it must reach cover or struggle to fight back. Your skill is routing and timing: a safe path, and a drop that lands with your team's push. Press R, mark the target spot and confirm; the strike lands there after a set delay. You are stronger than your tier suggests, because part of your strength lives in your relay: lose it and you are out of action.
- Facing it: A loud stream of tracers warns you that you are caught in it, so get out early.
- For teammates: Watch the gunner's sides: it is busy while the burst lasts.
- What others see: From above, the fire shows as dense tracers, with a faint tint on the ground under it for as long as it lasts.
- Controls: Driver / pilot: LMB Artillery / mortar, Q Elk Bind, R Bombard an area · Gunner: LMB Autocannon · Commander: Shift Depend on a relay

#### Strong against

- Infantry (class): Soldiers suffer most under its fire: they must reach cover or struggle to fight back.
- Structures (target): Can move teammates past turrets and fixed defences and set them down behind them.
- Deploy / anchor (movement trait): Deployed units cannot pack up and leave before impact.
- Slow or less (speed): Slow units cannot clear the marked area in time.
- Medium (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Tank / ground vehicle (class): Vehicles shrug off what holds soldiers down, so armour can drive through the fire.
- Lobbed (delivery): Attacks that need no aim, such as grenades, still land under its fire, and the gunner is busy firing.
- Raider / flanker (role): The shooter is busy in one direction, so a fast flanker from outside its arc reaches it untouched.
- Anti-armour (role): A loaded carrier is a prize: killing it leaves whoever it was moving stranded right there.
- Splash (weapon trait): Splash catches it and the teammates beside it as it lets them go.

#### Strengths

- Suppress with fire (ability): Holds enemy soldiers under heavy fire for a few seconds, so teammates can flank or finish them. Paid for by: Suppress with fire (ability).
- Garrison or transport (ability): Drags a slow teammate's gun or a crippled vehicle into place far faster than it could move itself. Paid for by: Garrison or transport (ability).
- Bombard an area (ability): Lands a heavy hit on a chosen spot, hard enough to clear a point or wreck a deployed vehicle. Paid for by: Bombard an area (ability).
- Depend on a relay (ability): Carries its own relay, so it fights above its price wherever it plants the beacon, with no base to defend. Paid for by: Depend on a relay (ability).

#### Weaknesses

- Suppress with fire (ability): Busy while the burst lasts, then it has to recharge, so the enemy can push when the fire stops.
- Garrison or transport (ability): While towing it is slow and turns badly, and the towed teammate can't move on their own.
- Bombard an area (ability): The strike lands only after a warning, so alert, mobile enemies step out of it; it pays off mostly on slow or stationary targets.
- Bombard an area (ability): It must stand exposed and hold the beam until impact, unable to fight, and the strike is lost if it is interrupted.
- Depend on a relay (ability): Shuts down whenever it leaves the beacon's radius or the beacon is destroyed, and has to stop to move it forward.

#### Balance hints

Cost Very high, power 9 of 10, complexity 10 of 10, 4 keys. Without its parts: cost High, power 8.

#### Counterplay

- Get out of the fire, or into hard cover or a building, early: the longer you stay in it, the worse it gets.
- Answer with something that needs no aim, such as grenades, mortars and other lobbed fire.
- Catch it loaded: kill it while it is moving teammates, before it gets them where they are going.
- Watch for the warning and leave the marked area before impact.
- Find and destroy the relay: it is usually softer and easier to reach than the units it runs, and losing it switches all of them off at once.

#### Inspiration

- Patterns: `suppress-with-fire`, `carry-passengers`, `bombard-area`, `depend-on-relay`
- Source units: `iron-harvest.saxony.grimbart`

### Polar E7

An Allied scouting powered suit with a rifle and an under-barrel freeze ray. Glint Breaker (Q) makes the wrecks, and the rifle lives off them.

*A medium Allied soldier: A charge that is slow to set and on a long fuse, but enough to bring down a structure; the enemy can see it and defuse it in time.*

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

- Main gun: **Second shot is free**. A kill loads the next shot at once. In a fight: no kill, long wait.
- Under the barrel: **Under-barrel freeze ray** (fires by itself). Every tenth shot fires this one as well. In a fight: you have to keep count. Costs: +10% price.
- Shoulders: **Leaf cape**. Lie down for two seconds and you are hard to see beyond a few metres. In a fight: any shot ends it. Costs: +5% price.
- Backpack: **Cable pack**. Leaves a thin wire behind you that trips whoever runs after you. In a fight: teammates trip as well. Costs: +5% price.
- Boots: **Spring heels**. Jump from a roof and you bounce back up from whoever you land on. In a fight: you land hard when nobody is there. Costs: +5% price.
- Belt: **Folding tripod**. Stand still for a second and the gun hits further and tighter. In a fight: you can only turn a quarter circle. Costs: +5% price, 5% slower.
- All parts together: +30% price, 5% slower.

#### How the parts work together

- Glint Breaker (Q) makes the wrecks, and the rifle lives off them.
- The spring heels shove them together, right where Glint Breaker (Q) hurts most.
- The cable pack keeps them from backing away while the under-barrel freeze ray gets close.
- The leaf cape hides you for the seconds that the folding tripod needs.

#### One fight

1. Get close behind the leaf cape before anyone looks your way.
2. Make the one shot of the rifle count.
3. Then use Glint Breaker (Q) for the big hit.
4. Leave on the spring heels, before they reload.

#### At the first rank, choose one

- Belt: **Folding spade**. Kneel for three seconds and you have a hole that hides all but your head. In a fight: it stays there for the enemy too. Costs: +5% price.
- Boots: **Mud shoes**. You leave no tracks and sink less in mud, snow and sand. In a fight: a little slower on the road. Costs: +5% price, 5% slower.

#### What it cannot do

- It does nothing for its team, so catch it when the team is far away.

#### Abilities

- **Glint Breaker** (signature): Active, Short cooldown, key Q. A charge that is slow to set and on a long fuse, but enough to bring down a structure; the enemy can see it and defuse it in time.

#### Team play

Setup and finisher: Its charges clear the way so the team can push, and work well with suppressing fire that pins enemies in place.

#### How it plays

- As the player: Hold Q to line up your charge, and release to use it.
- Facing it: A charge is a visible object with a warning sound and a blast circle on the ground, so get clear as soon as you see it.
- For teammates: Escort it on the way in: its charges need it close, so the team draws fire meanwhile.
- What others see: Each charge is large, team-coloured and blinking, so everyone can see it.
- Controls: LMB Small arms, Q Glint Breaker

#### Strong against

- Build cover (ability): A charge can be put where direct fire can't reach, behind sandbags and walls.
- Deploy / anchor (movement trait): Units anchored in place can't step out of the blast before it goes off.
- Deploy a turret (ability): A placed turret can't move away from a charge aimed at it.
- Unarmoured (armour): Its weapons deal damage that is strong against this armour.
- Light (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Long or more (range): Long-range fire can kill it before it gets close enough to use a charge.
- Fast or more (speed): Fast targets can get out of the blast before the charge goes off.
- Armour-piercing (damage): This kind of damage works well against this unit's armour, shields or body.
- Fire (damage): This kind of damage works well against this unit's armour, shields or body.
- Electric (damage): This kind of damage works well against this unit's armour, shields or body.

#### Strengths

- Throw an explosive (ability): A blast on a key that punishes enemies who stand still, bunch up or hide behind cover. Paid for by: Throw an explosive (ability).

#### Weaknesses

- Throw an explosive (ability): Each charge is slow to land or to go off, its warning gives the target time to move, and the next one has to wait.

#### Balance hints

Cost Low, power 3 of 10, complexity 1 of 10, 1 key. Without its parts: cost Low, power 2.

#### Counterplay

- Move: once you see a charge, get clear of its blast before it goes off.
- Keep it at a distance: it has to come close to use a charge, so long-range fire and escorts can kill it on the approach.

#### Inspiration

- Patterns: `throw-explosive`
- Source units: `hw2.yapyap.methane-wagon`, `iron-harvest.rusviet.olga-morozova`, `sc2.terran.reaper`

### Sleetlight R7

An Allied long-range powered suit with a mortar, a laser and a backpack tesla coil. You pull yourself along with a harpoon: slow to start, very fast in a straight line.

*A medium Allied soldier: A targeted shot locks one enemy or teammate away for a short fixed time; they return where they were when it ends.*

Infantry · T2 · Allies · role: Marksman / overwatch · spice 3 · seed `allied-t2-33~2`

#### Body

- Moves: Jetpack / wings (Strafe), Medium speed
- Body: Power suit, Medium; Organic; Open
- Armour: Heavy (Directional armour)
- Sensors: Medium sight; Stealth, Detector
- Crew: Solo
- On death: Respawn

#### Weapons

- Main: Artillery / mortar, Explosive damage, Lobbed, Long range, Free aim mount; hits Infantry, Ground vehicles, Structures; traits: Shield-breaker, Friendly fire, Knockback; fired from the Driver / pilot seat
- Second: Laser, Energy damage, Beam, Medium range, Free aim mount; hits Infantry, Ground vehicles, Low air, Structures; fired from the Driver / pilot seat

#### Parts

- Main gun: **Bursts where you point**. The shell bursts exactly at your cursor, also behind a wall. In a fight: you aim at the place, not at the person.
- Helmet: **Loud radio**. What you look at while you kneel shows on the team's map. In a fight: enemies close by hear the radio. Costs: +5% price.
- Shoulders: **Shoulder camera**. Peeks over walls for you and shows who is behind them. In a fight: it sticks out, and people see it. Costs: +5% price.
- Backpack: **Backpack tesla coil** (fires by itself). Unfolds over your shoulder when you kneel, and covers you. In a fight: only while you kneel. Costs: +15% price, 5% slower.
- Boots: **Spike boots**. You run over ice, rubble and roofs at full speed. In a fight: on metal they ring like a bell. Costs: +5% price.
- Belt: **Tool belt**. You open doors, mend machines and dig out mines twice as fast. In a fight: both hands are full while you do it. Costs: +5% price.
- Breaks a rule: **Moves by cable**. You pull yourself along with a harpoon: slow to start, very fast in a straight line. In a fight: without a wall to hook, you are stuck. Costs: +10% price.
- All parts together: +45% price, 5% slower.

#### How the parts work together

- Parhelion Bind (Q) keeps them from backing away while the harpoon gets close.
- The shoulder camera finds them first, and the mortar reaches them behind a wall.
- Wait until Parhelion Bind (Q) has a grip on them. Then use the laser.
- The tool belt keeps the group standing while the loud radio gives it a reason to stay together.

#### One fight

1. Let the harpoon carry you in before they can set up.
2. Put the mortar where they are going, not where they are.
3. Then use Parhelion Bind (Q): whoever is caught stays where they are.
4. Leave on the spike boots, before they reload.

#### At the first rank, choose one

- Chest: **Folding gun shield**. Stand still for a second and two plates fold out in front of you. In a fight: your back stays bare, and the plates fold in when you move. Costs: +5% price, 5% slower.
- Shoulders: **Shoulder plates**. Turn a shoulder to a shot and it takes half. In a fight: you aim worse while you do. Costs: +5% price, 5% slower.

#### Abilities

- **Parhelion Bind** (signature): Active, Long cooldown, key Q. A targeted shot locks one enemy or teammate away for a short fixed time; they return where they were when it ends.
- **Dampen missile fire**: Active, Medium cooldown, key R. On R, set down a destructible device that slows enemy rocket and missile fire around it for a while.
- **Band together**: Passive. With enough of its group nearby, each member fires faster; dropping below the count switches the bonus off.

#### Team play

Rescue: Use the time a hold buys to press or regroup, and keep the caster safe while it works.

#### How it plays

- As the player: Use your hold at the right moment: whoever it catches is out of action for a while. You read the enemy line-up: your field blunts rocket troops, missile vehicles and launcher defences, so you pick your fights. While enough of your group holds together, a ring lights under you and you fight better.
- Facing it: Its hold cuts a unit off from the fight for a while: if it takes you, watch the fight, ping your team and plan your return. If a beam holds you, hold F to struggle, and the beam snaps if your break bar fills first. Any other hold lasts until its timer ends.
- For teammates: Don't waste shots on a held unit: be ready near it for the moment it returns.
- What others see: A distinct stasis look, such as a clock-like shell or a faded, see-through body, clearly different from ice, so players know shots are wasted.
- Controls: LMB Artillery / mortar, RMB Laser, Q Parhelion Bind, R Dampen missile fire

#### Strong against

- Heavy or more (armour): Armour makes no difference: the heaviest tank is held out of the fight as surely as a soldier.
- Rockets (weapon): Rocket weapons inside its field lose much of their effect.
- Guided missiles (weapon): Missile launchers caught in its field are badly hampered.
- High or more (cost band): A boosted pack can overwhelm a single expensive unit that can only shoot one member at a time.
- Unarmoured (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Long or more (range): Long-range fire hits the caster from beyond the reach of its prison shot, and only one target at a time is ever locked away.
- Silence / disarm (weapon trait): Locked out of its abilities, it can't cast the prison at all.
- Artillery / mortar (weapon): Artillery shells fired from outside its field land at full strength.
- Cannon (weapon): Its field stops no cannon shell, so cannons still hit whatever stands inside it.
- Splash (weapon trait): Its group stays close together, so area weapons can hit many members at once.

#### Strengths

- Lock in stasis (ability): Takes any one enemy out of the fight while it holds, however big or well armoured, and can shelter a teammate the same way. Paid for by: Lock in stasis (ability).
- Dampen missile fire (ability): Its field hampers enemy rocket and missile weapons, so allies inside take far less of that fire. Paid for by: Dampen missile fire (ability).
- Band together (ability): While enough of its group holds together it fights better, so a pack of them can beat a lone stronger unit. Paid for by: Band together (ability).

#### Weaknesses

- Lock in stasis (ability): Holds one target for a short fixed time and does no damage while it lasts: nobody can hurt the held enemy either, and it comes back where it was when the time is up.
- Dampen missile fire (ability): The device stays where it was set and can be shot, so the enemy can destroy it or fight outside its reach.
- Band together (ability): It loses the bonus when its group thins out, so it is weak against enemies who pick off its members.

#### Balance hints

Cost High, power 9 of 10, complexity 5 of 10, 3 keys. Without its parts: cost Medium, power 7.

#### Counterplay

- Kill or drive off the caster before it gets to use its hold.
- Don't waste shots on a held unit: they can't hurt it, so fight on elsewhere and be ready for the moment it returns.
- Bring guns, cannons or artillery and fire from outside the field, where nothing slows them or turns their shots aside.
- Thin them out: ambush the group at a chokepoint, or draw part of it away with a feint and pick those off.

#### Inspiration

- Patterns: `lock-in-stasis`, `dampen-missile-fire`, `band-together`
- Source units: `ra2.allied.chrono-legionnaire`, `sc2.protoss.oracle`

### Rime A8

An Allied long-range tank with a laser, a mortar and a bow autocannon. Glint Shade hides you for the seconds that the laser needs.

*A medium Allied vehicle: Passive: hidden at all times, on the move too, except for a couple of seconds after each attack.*

Tank / ground vehicle · T3 · Allies · role: Marksman / overwatch, Area denial (also) · spice 3 · seed `allied-t3-17`

#### Body

- Moves: Wheels (Steer), Fast speed
- Body: Hull with turret, Medium; Crewed machine; Open
- Armour: Medium (Recharging shield)
- Sensors: Short sight; Detector, Radar
- Crew: Solo
- On death: Bail out; resource: Energy pool

#### Weapons

- Main: Laser, Fire damage, Hitscan, Medium range, Slow turret mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Slow, Damage over time; fired from the Driver / pilot seat
- Second: Artillery / mortar, Explosive damage, Lobbed, Long range, Limited arc mount; hits Infantry, Ground vehicles, Structures; fired from the Driver / pilot seat

#### Parts

- Main gun: **Hold to charge**. Hold the trigger and the shot grows. Fully charged it goes through everything in a line. In a fight: they see the glow and hear the whine.
- Roof: **Loudspeaker**. Teammates close by reload faster as long as you keep firing. In a fight: your position shows on the enemy map while it plays. Costs: +5% price.
- Front: **Bow autocannon** (fires by itself). Fires where the hull points, as long as you drive forwards. In a fight: silent when you stand still or back up. Costs: +10% price.
- Rear: **Tow hook**. Back up to a broken teammate and pull them out. They heal while they hang on. In a fight: you drive at walking pace. Costs: +5% price.
- Running gear: **Electric motor**. No engine noise at all below half speed. In a fight: you charge it by driving fast, and then you are loud. Costs: +10% price, 5% slower.
- Inside: **Hidden hatch**. When the hull dies you get out on the far side, unseen. In a fight: you are on foot with a pistol. Costs: +5% price.
- All parts together: +35% price, 5% slower.

#### How the parts work together

- Glint Shade hides you for the seconds that the laser needs.
- Glint Shade hides the last stretch, so the bow autocannon starts at arm's length.
- The mortar covers the ground around you while the laser needs your attention.
- With the loudspeaker your friends stay near, and the tow hook pays them back.

#### One fight

1. Get close behind the hidden hatch before anyone looks your way.
2. Charge the laser behind a corner, then step out.
3. Then use Glint Shade and be gone from their screens.
4. Leave behind Glint Shade.

#### At the first rank, choose one

- Sides: **Blast bricks**. Bricks blow outwards when a shell hits them. The shell fizzles, and anyone beside you is thrown back. In a fight: your own infantry should not walk next to you. Costs: +10% price, 5% slower.
- Rear: **Smoke exhaust**. Your exhaust turns black at top speed and hides everything behind you. In a fight: the trail points straight back at you. Costs: +5% price.

#### What it cannot do

- It sees no more than you do: come from the side.

#### Abilities

- **Glint Shade** (signature): Passive. Passive: hidden at all times, on the move too, except for a couple of seconds after each attack.
- **Feed on your own side**: Channel, Short cooldown, key R. A draining link turns the health of a friendly building into energy, and it lets go before the building falls.
- **Leave a hazard zone**: Active, Long cooldown, key Shift. Full friendly fire: the zone hurts your own team exactly as much as the enemy, and is stronger or larger to make up for it.

#### Team play

Spotter: The cloaked player watches and pings what is coming, or waits in ambush for enemies the team lures in.

#### How it plays

- As the player: Being hidden does not shield you: splash, mines and area effects hurt you as usual. When your bar runs low, feed on your own side instead of waiting for it to refill. Read where the enemy has to walk (a choke, a capture point, the lane behind a retreating tank) and cover it with your zone.
- Facing it: From far off a cloaked enemy shows nothing. Close to you it gives a faint shimmer as it moves, or comes fully into view, and it ripples when hit.
- For teammates: Teammates bait enemies past the hidden player and call out any detector or scan, so the ambush stays unseen.
- What others see: The cloaked player sees their unit as a translucent outline, and gets a 'detected' warning when a detector or scan uncovers them.
- Controls: LMB Laser, RMB Artillery / mortar, R Feed on your own side, Shift Leave a hazard zone

#### Strong against

- Deploy a turret (ability): Automatic turrets and bots cannot fire at what they cannot see, so they ignore it while it stays hidden.
- Artillery / siege (role): Slow artillery and siege units are easy prey for a unit that strikes from hiding.
- Infantry (class): Soldiers cross a zone slowly and wear down fast inside it.
- Slow or less (speed): Slow units cannot get out of a zone before it has done its work.
- Organic (nature): Its weapons deal damage that works well on this kind of unit.

#### Countered by

- Detector (sensor): A detector uncovers it for the whole team, and once seen it can be targeted like any other unit.
- Reveal an area (ability): A scan over its position shows it for a few seconds.
- Splash (weapon trait): Splash and area damage hit it without a target, so fire at a shimmer still lands.
- Raider / flanker (role): Flankers can slip behind the line and catch it at the building it feeds on.
- Artillery / siege (role): Shelling brings down the buildings it feeds on, all the sooner because every meal has weakened them.

#### Strengths

- Cloak (ability): While hidden it cannot be seen or targeted, so it can pick its moment to start a fight. Paid for by: Cloak (ability).
- Energy pool (resource): Fills its bar when it needs to instead of waiting for it, so its abilities come round sooner. Paid for by: Feed on your own side (ability).
- Area denial (role): Denies ground: enemies must leave the zone, go round it or pay to cross. Paid for by: Leave a hazard zone (ability).

#### Weaknesses

- Cloak (ability): Detectors, scans and enemies close by give it away, and area fire hits it even while unseen.
- Feed on your own side (ability): It has to go back to a friendly building for every refill, and each one leaves that building weaker.
- Leave a hazard zone (ability): The zone is fixed to the ground and shows its edge, so alert enemies simply walk round it; its value depends on placement.
- Leave a hazard zone (ability): Its zone hurts teammates as much as enemies, so allies must give way wherever it is laid.

#### Balance hints

Cost High, power 8 of 10, complexity 6 of 10, 3 keys. Without its parts: cost Medium, power 7.

#### Counterplay

- Scan the area: a reveal on a key or an item shows cloaked units there for a few seconds.
- Fire into the area: splash, area spells and mines hit cloaked units although nobody can target them.
- Finish what it has fed on: whatever it drained is weaker for it.
- Step out or go round: the zone is fixed to the ground and shows its edge, so leaving it ends the harm.

#### Inspiration

- Patterns: `cloak`, `consume-ally-for-energy`, `leave-hazard-zone`
- Source units: `generals.gla.jarmen-kell`, `sc2.protoss.observer`, `sc2.terran.ghost`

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

### Heron Constancy

An Empire mech that holds ground with a flak gun, a set of blades and a shoulder missile launcher. Cedar Bind (Q) slows them down just enough for the flak gun to hit.

*A medium Empire walker: Victims keep full control, but their markers swap: allies show as enemies and enemies as allies, lock-ons pick allies*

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
- Chest: **Dozer blade**. Drive into wrecks, crates and small units and they slide ahead of you as moving cover. In a fight: you can't shoot low over the blade while it is down. Costs: +10% price, 10% slower.
- Shoulders: **Shoulder missile launcher** (fires by itself). Locks on to what you keep hitting and fires on the third hit. In a fight: you carry the weight on one side. Costs: +10% price, 5% slower.
- Back: **Field generator**. Stand still and a dome of light covers you and two teammates. In a fight: goes out the moment you fire the main gun. Costs: +15% price, 5% slower.
- Legs and feet: **Stomping soles**. Every heavy step makes small units stumble. In a fight: everyone can feel you coming. Costs: +5% price, 5% slower.
- Inside: **Overflow valve**. Take three hits in two seconds and steam blasts everyone away from you. In a fight: then it needs half a minute. Costs: +5% price.
- All parts together: +45% price, 25% slower.

#### How the parts work together

- Cedar Bind (Q) slows them down just enough for the flak gun to hit.
- The dozer blade takes the hits on the way in, so the blades get there.
- Cedar Bind (Q) buys you the extra second that the field generator needs.
- The overflow valve shoves them together, right where the stomping soles hurt most.

#### One fight

1. Stay back and start from as far as the shoulder missile launcher reaches.
2. Put the flak gun where they are going, not where they are.
3. Then use Cedar Bind (Q) and they get slower and worse.
4. Throw them off with Cedar Bind (Q) and back away.

#### At the first rank, choose one

- Shoulders: **Cage bars**. Rockets and thrown charges go off too early and do half damage. In a fight: bullets and beams pass straight through. Costs: +5% price, 5% slower.
- Head: **Loudspeaker**. Teammates close by reload faster as long as you keep firing. In a fight: your position shows on the enemy map while it plays. Costs: +5% price.

#### What it cannot do

- It sees no more than you do: come from the side.
- It does nothing for its team, so catch it when the team is far away.

#### Abilities

- **Cedar Bind** (signature): Active, Short cooldown, key Q. Victims keep full control, but their markers swap: allies show as enemies and enemies as allies, lock-ons pick allies, and friendly fire is on for them, so they must read the fight themselves.
- **Reinforce a squad**: Passive. Works as a reinforcement point, so squads near it, teammates' included, top up their losses without walking back.

#### Team play

Setup and finisher: Follow up with a strike while the enemy is confused.

#### How it plays

- As the player: Your confusion effect does no damage itself; its worth is in the crowd. Wait for the enemy to bunch up (a push through a choke point, a group around a tank), use it and get out. There is no key for the refill: lost squad members or followers come back after a wait, so your job is to stay alive.
- Facing it: If this catches you, try to get away from your teammates; the effect is short.
- For teammates: Stay out of the confused units' reach: they may fire on you too if you stand near them.
- What others see: Confused units get a ring and an icon that everyone can see from above.
- Controls: LMB Flak, RMB Melee weapon, Q Cedar Bind

#### Strong against

- Tank / ground vehicle (class): A massed vehicle push turns its guns on itself.
- Frontline assault (role): Frontline groups that brawl close together hit each other hardest.
- Marksman / overwatch (role): Picking off one member at a time barely dents a squad that refills between shots.
- Unarmoured (armour): Its weapons deal damage that is strong against this armour.
- Light (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Uncrewed machine (nature): Robots and drones have no mind to confuse and can hunt the carrier freely.
- Aircraft (class): Aircraft catch the carrier on its way in, before the effect goes off.
- Long or more (range): Long-range fire kills the carrier before it reaches the group.
- Anti-armour (role): Killing the reinforcing vehicle cuts off every squad that relies on it.
- Armour-piercing (damage): This kind of damage works well against this unit's armour, shields or body.

#### Strengths

- Confuse enemies (ability): Breaks up a bunched enemy group: for a few seconds enemy fire can land on their own side. Paid for by: Confuse enemies (ability).
- Reinforce a squad (ability): Squads near it, its teammates' included, top up their losses without walking back to base. Paid for by: Reinforce a squad (ability).

#### Weaknesses

- Confuse enemies (ability): Short, and victims keep full control, so players who read the fight can still find your team; immune units ignore it.
- Reinforce a squad (ability): It has to stay near the infantry it feeds, which puts it close to the front.

#### Balance hints

Cost Medium, power 4 of 10, complexity 6 of 10, 2 keys. Without its parts: cost Low, power 3.

#### Counterplay

- Spread out: a confused unit with no friend in reach can't hurt its own side, though it may still fire on the user's units.
- Kill the carrier before it gets close: turrets, aircraft and long-range fire can catch it on the way in.
- Killing a few only buys time, so finish the whole group or destroy what keeps refilling it.

#### Inspiration

- Patterns: `confuse-enemies`, `reinforce-squad`
- Source units: `ra2.yuri.chaos-drone`

### Heron Constancy

An Empire scouting strider with a drone launcher, a flak gun and a shoulder missile launcher. The drone launcher gets you there before they turn around, and up close Cedar Stride (Space) wins.

*A medium Empire walker: Pick an enemy in sight and charge until you reach it, bashing anything you pass; the target is warned*

Walker / mech · T3 · Empire · role: Scout / recon, Disabler / control (also) · spice 3 · seed `empire-t3-26`

#### Body

- Moves: Two legs (Pivot (tank controls)), Very slow speed; Boost
- Body: Reverse-joint walker, Medium; Crewed machine; Open
- Armour: Medium (Evasive)
- Sensors: Medium sight; Lingering sight
- Crew: Driver + gunner; alone: Full control
- On death: Pilot eject

#### Weapons

- Main: Drone launcher, EMP damage, Projectile, Long range, Auto-target mount; hits Infantry, Ground vehicles, Low air, Structures; fired from the Driver / pilot seat
- Second: Flak, Explosive damage, Projectile, Medium range, Slow turret mount; hits Infantry, Low air, High air; fired from the Gunner seat

#### Parts

- Main gun: **Slingshot**. Catches shells and scrap out of the air and throws them back in one go. In a fight: beams can't be caught.
- Head: **Drone pad**. A small drone circles you and points at the nearest hidden enemy. In a fight: one stray shot takes it down for twenty seconds. Costs: +10% price.
- Chest: **Search eye**. One bright eye: what it looks at for a second stays marked. In a fight: the eye is a weak spot. Costs: +5% price.
- Shoulders: **Shoulder missile launcher** (fires by itself). Locks on to what you keep hitting and fires on the third hit. In a fight: you carry the weight on one side. Costs: +10% price, 5% slower.
- Back: **Rear camera**. What stands behind you is drawn on the ground around you, through smoke too. In a fight: blinded by glare lamps and flashes. Costs: +5% price.
- Legs and feet: **Spiked soles**. Anything you step over keeps limping for a while. In a fight: they tear up the ground, so your path stays visible. Costs: +5% price, 5% slower.
- All parts together: +35% price, 10% slower.

#### How the parts work together

- The drone launcher gets you there before they turn around, and up close Cedar Stride (Space) wins.
- The search eye shows you where they are, and the flak gun only needs a clear line.
- The spiked soles slow them down just enough for the shoulder missile launcher to hit.
- The rear camera finds them first, and the drone launcher reaches them behind a wall.

#### One fight

1. Find them with the search eye before they find you.
2. Charge the drone launcher behind a corner, then step out.
3. Then use Cedar Stride (Space) to be somewhere else at once.
4. Leave on Cedar Stride (Space), before they reload.

#### At the first rank, choose one

- Inside: **Step memory**. Along a path you walked before you go a third faster. In a fight: predictable: they can put a mine on it. Costs: +5% price.
- Shoulders: **Blast bricks**. Bricks blow outwards when a shell hits them. The shell fizzles, and anyone beside you is thrown back. In a fight: your own infantry should not walk next to you. Costs: +10% price, 5% slower.

#### What it cannot do

- It is slow. Make it come to you, then go around.
- It does nothing for its team, so catch it when the team is far away.

#### Abilities

- **Cedar Stride** (signature): Channel, Medium cooldown, key Space. Pick an enemy in sight and charge until you reach it, bashing anything you pass; the target is warned, a stun, root or sleep ends the charge, and the recharge starts only when it ends.
- **Leap**: Passive. It hops up and down one level of ledge by itself whenever it meets one, but it can't clear walls or energy barriers.
- **Overclock yourself**: Channel, Medium cooldown, key R. Extra damage against one kind of target while the boost lasts, but the unit moves slower; it can end the boost early to get its speed back.

#### Team play

Setup and finisher: A dasher opens fights by reaching the back line first, and teammates follow up while the enemy turns to face it.

#### How it plays

- As the player: Press Space to surge ahead far faster than your normal pace. Once it is spent you are back at that pace until the dash returns, so pick the moment. There is no key to press: move into a ledge and you hop up or down one level. You choose the moment: just before you commit to a fight, or to finish off a target before it gets away.
- Facing it: A dash has a short tell (an engine rev, a crouch, a flare), so you can get out of its path or put something in the way.
- For teammates: It can bait: it dashes in to draw fire, then falls back and leads the enemy into your guns.
- What others see: A clear tell at the start (engine rev, dust kick, exhaust flare) and a streak or after-image along the path, readable from above.
- Controls: Driver / pilot: LMB Drone launcher, Space Cedar Stride, R Overclock yourself · Gunner: LMB Flak

#### Strong against

- Lobbed (delivery): Shells that take a while to land on a point miss a unit that bursts out of the impact area.
- Marksman / overwatch (role): Gets up and over the ledges and cover that snipers rely on.
- Uncrewed machine (nature): Its weapons deal damage that works well on this kind of unit.
- Crewed machine (nature): Its weapons deal damage that works well on this kind of unit.
- Recharging shield (armour model): Its weapons deal damage that breaks through this kind of protection.

#### Countered by

- Root / pin (weapon trait): A root can stop a dash or a charge where it stands and keeps the unit from bursting away.
- Slow (weapon trait): A slow can cut its bursts of speed short.
- Lay mines (ability): Mines and traps on the likely landing spots punish a predictable jump.
- Long or more (range): Long-range units back off and keep shooting until the boost is over.
- Splash (weapon trait): Area and burst damage can finish it off when it uses a boost to commit to a fight.

#### Strengths

- Boost (movement trait): A burst of speed on a key closes the last gap to a target, breaks away from a losing fight or crosses open ground faster than its normal pace allows. Paid for by: Boost (movement trait).
- Leap (ability): Hops up and down ledges at will, so it raids and escapes where pursuers must walk round. Paid for by: Leap (ability).
- Overclock yourself (ability): Can spike its speed or firepower for a few seconds to win a fight or catch a target. Paid for by: Overclock yourself (ability).

#### Weaknesses

- Boost (movement trait): The enemy can see the burst coming and block it, and once spent it leaves the unit at its normal pace until the dash comes back.
- Leap (ability): Only one level at a time and never over walls or barriers, so a closed position still stops it.
- Overclock yourself (ability): While boosted it moves slower, and the bonus helps only against one kind of target.

#### Balance hints

Cost High, power 6 of 10, complexity 5 of 10, 3 keys. Without its parts: cost Medium, power 5.

#### Counterplay

- Read the tell and get out of its path, or put a wall, a barrier or a heavy teammate in the way.
- Slow, root or stun it: a slow shortens the burst, and a root or stun stops a charge where it stands.
- Work out where it will land: step away, aim at the spot first, or put a mine or hazard on it.
- Back off and wait it out: once the boost is over, the unit loses its edge.

#### Inspiration

- Patterns: `dash`, `leap`, `overclock-self`
- Source units: `hw1.covenant.banshee`, `sc2.zerg.hydralisk`, `tempest-rising.dynasty.tempest-sphere`

## One wild card per flavour

Spice 5. The flavour was chosen, and something in the workshop: the first has eight parts, the second three extra guns
of which you fire two yourself, and the third seven parts that match as well as they can.

### Boar

A Soviet transport hover gunboat with a charge launcher, a pulse gun, a coaxial machine gun, a roof tesla coil and a bow flamethrower. Teammates who follow in your tracks go a third faster.

*A medium Soviet hovercraft: When it dies it becomes a fortified shell, and when that falls too it explodes, hurting whoever came close to finish it.*

Hovercraft · T2 · Soviets · role: Transport · spice 5 · seed `soviet-wild-7`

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
- **Pull a target**: Channel, Long cooldown, key R. Hold a beam to lift a target: it can't move or fire and counts as an air target; releasing the beam drops it.
- **Disguise**: Active, Medium cooldown, key Shift. A kill from behind gives you the victim's look at once, with no change-over smoke, so you can keep moving through their lines.

#### Team play

Protector: When it falls, what it leaves behind stays on the field, so fight around it and guard it.

#### How it plays

- As the player: Where you fall matters, because what is left stays there: when you are nearly gone, pick your spot. Your pull rewards aim and timing: grab the enemy that is standing out of position. Press Shift to take on another unit's look, then move like the thing you copied and stay out of close view.
- Facing it: A new health bar appears on what it leaves behind: don't turn away yet, as the fight there may not be over. While it has you, you can't fire. A short yank ends by itself; if it drags on, hold F to struggle free and call for help. Get out of its fire and your machine comes back to life in a moment.
- For teammates: Medics can treat anyone hurt in the fall, and an engineer can patch what is left behind.
- What others see: A loud fall and a ring of dust mark it, and what is left behind is clear from above.
- Controls: Gunner: LMB Explosives, RMB EMP · Driver / pilot: R Pull a target, Shift Disguise

#### Strong against

- Raider / flanker (role): Hit-and-run units can bring it down once, but lack the staying power or the heavy weapon to clear what it leaves behind.
- Artillery / siege (role): Artillery hiding behind its front line is dragged into brawling range.
- Marksman / overwatch (role): Snipers holding a far sightline are pulled off it.
- Tank / ground vehicle (class): Lone vehicles are pulled out of the fight, away from their escort.
- Deploy a turret (ability): Automatic turrets and devices don't fire at it while the disguise holds.

#### Countered by

- Artillery / siege (role): What it leaves behind can't move, so artillery and fortification-breaking weapons level it from a safe distance.
- Splash (weapon trait): Splash catches whoever is bunched together at the wreck or shell.
- Fast or more (speed): Quick targets sidestep the grab and close in while it is on cooldown.
- Long or more (range): Long-range fire hits the puller from beyond the reach of its pull.
- Detector (sensor): Detectors unmask it for their whole team, and then its surprise is gone.

#### Strengths

- Fortify on death (ability): Has to be destroyed twice: the first kill only parks it as a bunker with fresh health that its riders keep fighting from. Paid for by: Fortify on death (ability).
- Pull a target (ability): Grabs one enemy and pulls it out of its group into your team's guns, and it can't fire while held. Paid for by: Pull a target (ability).
- Disguise (ability): Turrets, bots and careless players take it for harmless, so it chooses where the fight starts. Paid for by: Disguise (ability).

#### Weaknesses

- Fortify on death (ability): Its second life can't move, so it stands wherever the hull happened to die, takes fortification-breaking weapons badly and holds hurt riders in one spot.
- Pull a target (ability): One target at a time; it stands still and holds fire while it pulls, and a missed grab leaves it waiting.
- Disguise (ability): The cover ends when it attacks or is hit, and once found it loses its surprise.

#### Balance hints

Cost Very high, power 9 of 10, complexity 9 of 10, 3 keys. Without its parts: cost Medium, power 5.

#### Counterplay

- Plan past the first kill: the wreck or shell it leaves has health of its own, so be ready to keep shooting after it falls.
- Change weapons: the wreck or shell can't move, so bring what breaks buildings and hit it from far off.
- Dodge the grab or break line of sight before the pull starts; it is easy to see and often loud.
- Bring a detector: attack dogs, scout drones, psychic sensors and similar units see through a disguise, and several of them attack the impostor on their own.

#### Inspiration

- Patterns: `fortify-on-death`, `pull-target`, `disguise`
- Source units: `generals.gla.battle-bus`

### Nimbus A6

An Allied plane that hunts aircraft with a shotgun, an autocannon, a paired laser, a chin freeze ray and a tail charge launcher. Three seconds after each of your shots, the same shot comes again from the same place.

*A medium Allied aircraft: The companion is nearly a second fighter with its own gear, but it can't attack beyond a set distance from its master*

Aircraft · T2 · Allies · role: Anti-air · spice 5 · seed `allied-wild-38~2`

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
- Breaks a rule: **Every shot has an echo**. Three seconds after each of your shots, the same shot comes again from the same place. In a fight: they learn to step aside. Costs: +20% price.
- All parts together: +65% price, 15% slower.

#### How the parts work together

- Slowed by Lucent Brood (Q), they can't get out of the way of the shotgun.
- The chin freeze ray keeps them inside the spot that the echo covers.
- Lucent Brood (Q) slows them down just enough for the autocannon to hit.
- The shotgun needs you close, and the drop tanks close the gap.

#### One fight

1. Get close behind the cloud seeder before anyone looks your way.
2. Put the shotgun where they are going, not where they are.
3. Then let Lucent Brood (Q) finish the work.
4. Leave on the drop tanks, before they reload.

#### At the first rank, choose one

- Nose: **Dive siren**. People under a dive scatter and shoot worse. In a fight: they also know where to look. Costs: +5% price.
- Wings: **Flares**. Hot decoys drop by themselves when a missile comes for you. In a fight: two bunches, then you land for more. Costs: +5% price.

#### What it cannot do

- Nothing on it stops a hit. Whoever shoots first wins.

#### Abilities

- **Lucent Brood** (signature): Active, Medium cooldown, key Q. The companion is nearly a second fighter with its own gear, but it can't attack beyond a set distance from its master, and its death costs the master a share of their own health.
- **Disguise**: Passive. Standing still turns you into a piece of scenery, a tree or a crate for instance; firing makes you flicker for a moment, and moving ends it.
- **Dampen missile fire**: Active, Medium cooldown, key R. On R, set down a destructible device that slows enemy rocket and missile fire around it for a while.

#### Team play

Spotter: When the companion keeps an enemy busy, take the free shot.

#### How it plays

- As the player: You play two bodies with one hand: the companion looks after itself, and your skill is in when and where you use it. Enemy turrets, drones and computer-driven units take you for what you look like and hold their fire. You read the enemy line-up: your field blunts rocket troops, missile vehicles and launcher defences, so you pick your fights.
- Facing it: You see an AI partner in its owner's colour with a small health bar of its own, and you choose: kill it, kite it out of its leash, or go through to the owner.
- For teammates: Cover the owner while the companion is down: they are much weaker until it returns.
- What others see: The companion wears its owner's team colour and a marker that only AI bodies have, so nobody takes it for a player.
- Controls: Driver / pilot: LMB Shotgun, Q Lucent Brood, R Dampen missile fire · Gunner: LMB Autocannon

#### Strong against

- Infantry (class): A lone soldier has to deal with the companion as well as its master.
- Deploy a turret (ability): Automatic turrets and devices don't fire at it while the disguise holds.
- Structures (target): Base defences can't see through the disguise and leave it be.
- Rockets (weapon): Rocket weapons inside its field lose much of their effect.
- Guided missiles (weapon): Missile launchers caught in its field are badly hampered.

#### Countered by

- Splash (weapon trait): Splash hurts master and companion together whenever they stand close.
- Machine gun (weapon): Sustained anti-infantry fire cuts the companion down before it reaches its target.
- Tank / ground vehicle (class): The companion does little against armour, so a vehicle can ignore it and go for its master.
- Detector (sensor): Detectors unmask it for their whole team, and then its surprise is gone.
- Reveal an area (ability): A scan over the area shows which units are real.

#### Strengths

- Command a companion (ability): Adds a second body: a lasting AI partner with its own health and attack that helps its master. Paid for by: Command a companion (ability).
- Disguise (ability): Turrets, bots and careless players take it for harmless, so it chooses where the fight starts. Paid for by: Disguise (ability).
- Dampen missile fire (ability): Its field hampers enemy rocket and missile weapons, so allies inside take far less of that fire. Paid for by: Dampen missile fire (ability).

#### Weaknesses

- Command a companion (ability): The companion can't fight beyond its leash, and when it dies its master loses a share of their own health as well as their partner.
- Disguise (ability): Moving ends the cover and firing makes it flicker, so it can only hide while it stands still.
- Dampen missile fire (ability): The device stays where it was set and can be shot, so the enemy can destroy it or fight outside its reach.

#### Balance hints

Cost Very high, power 9 of 10, complexity 9 of 10, 3 keys. Without its parts: cost Medium, power 6.

#### Counterplay

- Kill the companion when it is sent in alone: it stays away for a long time, and its master is much weaker without it.
- Or go past it: a unit that can reach the master ends the pair.
- Bring a detector: attack dogs, scout drones, psychic sensors and similar units see through a disguise, and several of them attack the impostor on their own.
- Bring guns, cannons or artillery and fire from outside the field, where nothing slows them or turns their shots aside.

#### Inspiration

- Patterns: `command-companion`, `disguise`, `dampen-missile-fire`
- Source units: `iron-harvest.polania.anna-kos`, `iron-harvest.rusviet.olga-morozova`

### Maple Current

A small Empire raiding war beast with a nanite sprayer, a rifle and a chest sound cannon. You fold into a ball and roll over anything in the way.

*A small Empire soldier: Control lasts until the controller dies, one victim at a time, and taking a new one frees the old.*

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
- Flanks: **Shoulder camera**. Peeks over walls for you and shows who is behind them. In a fight: it sticks out, and people see it. Costs: +5% price.
- Tail: **Anchor cable**. Fires a hook into the nearest wall by itself when you fall or get pushed. In a fight: someone can cut the cable. Costs: +5% price.
- Feet: **Soft paws**. You make no sound until you attack. In a fight: hot ground hurts them. Costs: +5% price.
- Belly: **Second heart**. The hit that should end you leaves you standing, once. In a fight: after that you run a little slower. Costs: +10% price.
- Belly: **Big stomach**. Swallow a wreck and spit it out as a shot. In a fight: you walk slowly while it is in there. Costs: +5% price, 5% slower.
- Breaks a rule: **Rolls itself up**. You fold into a ball and roll over anything in the way. In a fight: no brakes, no guns, no view. Costs: +10% price.
- All parts together: +55% price, 5% slower.

#### How the parts work together

- The roll keeps you alive while Thaw Siphon (Q) keeps you busy.
- The nanite cloud cracks the armour, and from then on the rifle does full damage.
- The head fan hides you for the seconds that Thaw Siphon (Q) needs.
- The anchor cable keeps them from backing away while the chest sound cannon gets close.

#### One fight

1. Get close behind the soft paws before anyone looks your way.
2. Sweep the nanite cloud across the whole group.
3. Then let Thaw Siphon (Q) finish the work.
4. Leave behind the head fan.

#### At the first rank, choose one

- Chest and head: **Iron jaw**. Bites into a leg or a wheel and holds on. In a fight: you can't shoot with your mouth full. Costs: +10% price.
- Crown: **Tall ears**. You hear engines and footsteps through walls, drawn as rings. In a fight: loud bangs leave you deaf for a while. Costs: +5% price.

#### What it cannot do

- It does nothing for its team, so catch it when the team is far away.

#### Abilities

- **Thaw Siphon** (signature): Channel, Medium cooldown, key Q. Control lasts until the controller dies, one victim at a time, and taking a new one frees the old. On players it wears off after a few seconds; the lasting hold is only for things no player drives.
- **Block abilities**: Channel, Short cooldown, key R. Hold a link on one enemy at short range through a short wind-up to lock its abilities briefly and reveal it to your team for longer; damage interrupts you, and the same link shuts down enemy devices such as turrets.
- **Strike back when hit**: Triggered. Melee attackers take back a share of the damage they deal to it.

#### Team play

Setup and finisher: Escort the controller and set up targets for it: pull or stun enemies so it can take them.

#### How it plays

- As the player: You turn enemies against their own side: your worth is what you take. Your block shuts off enemy abilities for a time; the skill is landing it just before your team strikes. There is no key to press: you strike back automatically when enemies attack you up close, so brawlers take a risk.
- Facing it: Get out of the controller's reach, or burst it down before it takes you. Hold F to struggle free; the bar fills faster while your team hurts the controller. In a vehicle you can also hold X to bail out and deny the gun.
- For teammates: Attack while a captive fights for you: the enemy then has one of its own guns turned against it.
- What others see: A pulsing link line in the controller's colour from controller to victim, readable from above.
- Controls: LMB Nanites, RMB Small arms, Q Thaw Siphon, R Block abilities

#### Strong against

- Tank / ground vehicle (class): A heavy vehicle in the middle of its escort is the best prize: its gun turns on its own side.
- Heavy or more (armour): Armour does not stop the takeover, so the toughest units are as easy to take as the weakest.
- Mobility (ability type): A unit that leans on an ability to get away can be left without it and stuck in the fight.
- Defence (ability type): A unit that leans on an ability to stay alive can be left without it for a while.
- Support (role): For a while, healers and casters can lose the abilities that keep their team going.

#### Countered by

- Uncrewed machine (nature): Crewless machines cannot be mind-controlled, so they can hunt the controller freely.
- Aircraft (class): Fliers can stay out of its reach and pick off the controller.
- Long or more (range): Long-range fire can kill the controller from outside its reach.
- Become invulnerable (ability): Phasing out or turning immune sheds the block or keeps it from landing.
- Heavy (armour): Tough attackers can take whatever it strikes back with and fight on.

#### Strengths

- Take control (ability): Turns an enemy's own weapon against its team for a few seconds, so the enemy's best gun becomes its problem. Paid for by: Take control (ability).
- Block abilities (ability): Shuts off enemy abilities for a time so the team can finish the target. Paid for by: Block abilities (ability).
- Strike back when hit (ability): It can strike back at enemies who attack it up close, so brawlers and flankers take a real risk. Paid for by: Strike back when hit (ability).

#### Weaknesses

- Take control (ability): Immune targets ignore it, and its death frees whatever it has taken.
- Block abilities (ability): Leaves enemy weapons alone, so a target with a strong gun still fights back, and units with few abilities lose little.
- Strike back when hit (ability): It answers only attacks from close by; anything firing from far off hits it freely.

#### Balance hints

Cost Very high, power 8 of 10, complexity 6 of 10, 3 keys. Without its parts: cost Medium, power 6.

#### Counterplay

- Kill the controller: its death frees the victim at once.
- Stay out of the controller's range so it can't take you; if it does, struggle free.
- Keep your distance from the blocker: the block has to land on you first.
- Test it before you commit: see how it answers an attack, then strike from where or when it can't.

#### Inspiration

- Patterns: `mind-control`, `block-abilities`, `retaliate-on-hit`
- Source units: `pa.shared.commander`, `ra2.yuri.mastermind`, `sc2.zerg.infestor`
