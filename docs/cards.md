# Sample cards

Twelve units, straight out of the card generator: nothing on them was put together by hand. Each one is what the
rules make of one seed: a card, with the parts of the [workshop](workshop-rules.md) on it. Read them to judge whether
the units feel right.

Every weight, count and point behind these cards is a starting value. They will change as the rules are tuned,
and so will the units.

Roll your own: `npm run roll -- --seed <any text>`. Add `--flavour soviet`, `--tier t2`, `--class walker`, `--role scout`, `--spice 4` or `--parts 8` to steer it,
and `--count 5` for five at once.

Rolled on data version `9d3f190496e5583b8fc4945915a59b98a92c6d23fb95018ba6a007243f65ae6b` with generator version 0.2.0.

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
- For teammates: The scan is the team's answer to cloak, burrow, stealth and shroud fields.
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

Cost High, power 6 of 10, complexity 3 of 10, 2 keys. Without its parts: cost Medium, power 5.

#### Counterplay

- A scan does no damage by itself: get into hard cover or move before their team can act on it.
- Hunt the unit that scans: with it gone, their team gets no new scans.

#### Inspiration

- Patterns: `reveal-area`
- Source units: `ra1.allied.spy`, `sc2.protoss.oracle`

### Elk-9

A small Soviet command powered suit with a flamethrower, a rifle and a chest plasma gun. Your slow shot changes places with whoever it hits.

*A small Soviet soldier: An always-on ring around the unit gives a small boost to whoever stands in it, with no key to press.*

Infantry · T2 · Soviets · role: Buffer / aura, Area denial (also), Logistics (also) · spice 3 · seed `soviet-t2-26~1`

#### Body

- Moves: Jetpack / wings (Strafe), Medium speed
- Body: Power suit, Small; Organic; Open
- Armour: Medium (Weak point, Self-repair)
- Sensors: Medium sight
- Crew: Solo
- On death: Respawn, Death blast

#### Weapons

- Main: Flamethrower, Fire damage, Projectile, Short range, Slow turret mount; hits Infantry, Ground vehicles, Structures; traits: Suppress, Magazine; fired from the Driver / pilot seat
- Second: Small arms, Armour-piercing damage, Hitscan, Medium range, Slow turret mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Splash; fired from the Driver / pilot seat

#### Parts

- Main gun: **Clings to them**. It sticks to whoever it hits, and jumps over when they touch a friend. In a fight: it starts slowly.
- Chest: **Chest plasma gun** (fires by itself). Goes off by itself when someone gets within arm's length. In a fight: then it needs ten seconds. Costs: +10% price.
- Backpack: **Medic pack**. Teammates who stand still next to you heal. In a fight: enemies see the green light too. Costs: +10% price, 5% slower.
- Boots: **Slide pads**. Let go of the keys while you run and you slide behind the next cover. In a fight: you can't stop halfway. Costs: +5% price.
- Belt: **Shell mixer**. Every fourth shot is a sharp one that weakens the armour it hits. In a fight: you have to count. Costs: +5% price.
- Belt: **Shared magazines**. Reload next to a teammate and theirs fills up too. In a fight: you reload a little slower. Costs: +5% price.
- Breaks a rule: **Swaps places**. Your slow shot changes places with whoever it hits. In a fight: you stand where they stood, among their friends. Costs: +15% price.
- All parts together: +50% price, 5% slower.

#### How the parts work together

- Piston Mend brings teammates close, and that is where the flamethrower works best.
- Wait until the swap has a grip on them. Then use the rifle.
- The medic pack keeps the group standing while Piston Mend gives it a reason to stay together.
- The slide pads hide the last stretch, so the chest plasma gun starts at arm's length.

#### One fight

1. Get close behind the slide pads before anyone looks your way.
2. Sweep the flamethrower across the whole group.
3. Then use Piston Mend so the others can go in with you.
4. Leave on the swap, before they reload.

#### At the first rank, choose one

- Boots: **Spring heels**. Jump from a roof and you bounce back up from whoever you land on. In a fight: you land hard when nobody is there. Costs: +5% price.
- Helmet: **Night visor**. You see people in smoke and in the dark as bright shapes. In a fight: fire and flashes blind you. Costs: +5% price.

#### Abilities

- **Piston Mend** (signature): Passive. An always-on ring around the unit gives a small boost to whoever stands in it, with no key to press.
- **Leave a hazard zone**: Active, Medium cooldown, key R. Lays a zone that hurts no one but slows the movement and attacks of enemies inside, so the team can catch or out-shoot them.
- **Generate income in place**: Active, Medium cooldown, key Shift. Place a collector that pumps out money for a limited lifetime and pays a little more when destroyed. It costs a lot up front, and the enemy can spend a strike or a raid to kill it before it pays off.

#### Team play

Protector: Time pushes around the buffer: group up where its boost reaches and move in together.

#### How it plays

- As the player: Your real value is your boost: the teammates it reaches fire faster, move faster or last longer. Read where the enemy has to walk (a choke, a capture point, the lane behind a retreating tank) and cover it with your zone. Earning money is part of your job: press Shift to start earning for your team, then keep that spot safe.
- Facing it: You see the boost marked on the ground and on every buffed enemy, so you know who is boosted.
- For teammates: Bring buffers of different kinds, such as speed and armour: together they make a strong push.
- What others see: A team-coloured marking on the ground shows where the boost reaches, visible to both teams.
- Controls: LMB Flamethrower, RMB Small arms, R Leave a hazard zone, Shift Generate income in place

#### Strong against

- Fast or more (speed): Fast units that kite or run lose their edge while slowed inside the field.
- Organic (nature): Its weapons deal damage that works well on this kind of unit.
- Medium (armour): Its weapons deal damage that is strong against this armour.
- Heavy (armour): Its weapons deal damage that is strong against this armour.
- Super-heavy (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Marksman / overwatch (role): Snipers pick off the buffer, and no more boosts come.
- Raider / flanker (role): Flankers get behind the front line to reach the buffer.
- Splash (weapon trait): The boost pulls teammates into one clump that area damage hits all at once.
- Long or more (range): Long-range weapons hit the caster from outside the field.
- Tank / ground vehicle (class): Vehicles can quickly reach whatever is earning and destroy it, which stops the income.

#### Strengths

- Buffer / aura (role): Its boost makes teammates fire faster, move faster or last longer, so a group with it beats the same group without it. Paid for by: Rally allies (ability).
- Area denial (role): Denies ground: enemies must leave the zone, go round it or pay to cross. Paid for by: Leave a hazard zone (ability).
- Logistics (role): Earns money for the whole team, with no field to work, nothing to carry and no drop-off. Paid for by: Generate income in place (ability).

#### Weaknesses

- Rally allies (ability): Its boost is worth little without a team to receive it, and enemies will hunt it to stop the boost.
- Leave a hazard zone (ability): The zone is fixed to the ground and shows its edge, so alert enemies simply walk round it; its value depends on placement.
- Generate income in place (ability): The income stops if its source is destroyed, so the enemy has good reason to hunt it.

#### Balance hints

Cost High, power 7 of 10, complexity 6 of 10, 3 keys. Without its parts: cost Medium, power 5.

#### Counterplay

- Kill or drive off the buffer first: without it, no new boost reaches the group.
- Fight outside the boost: catch stragglers, or draw the group out of its reach.
- Step out or go round: the zone is fixed to the ground and shows its edge, so leaving it ends the harm.
- Strike early: every payment helps the whole enemy team, so stopping the income soon is worth a raid.

#### Inspiration

- Patterns: `rally-allies`, `leave-hazard-zone`, `generate-income`
- Source units: `generals.china.overlord`, `hw2.yapyap.methane-wagon`, `tempest-rising.veti.vimana`

### Girder

A huge Soviet walking fortress that hunts armour with a mortar, a machine gun and a rear autocannon. With Elk Relay (Q) your friends stay near, and the magnet plate pays them back.

*A huge Soviet walker: The buffer ties itself to one teammate or squad and follows it, so that ally is always inside the bonus; the rest of the team gets less.*

Walker / mech · T3 · Soviets · role: Anti-armour, Buffer / aura (also) · spice 3 · seed `soviet-t3-37~2`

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
- Head: **Second head**. Looks the other way and shouts when it sees something. In a fight: shoot the head and you are dizzy. Costs: +5% price.
- Chest: **Magnet plate**. Shells aimed at teammates beside you bend towards your front plate. In a fight: you take hits that were not meant for you. Costs: +10% price, 5% slower.
- Back: **Rear autocannon** (fires by itself). A small turret that watches your back and shoots at chasers. In a fight: it only turns through the rear half. Costs: +10% price, 5% slower.
- Legs and feet: **Stilt legs**. You stand high enough to shoot over teammates, and they can shelter under you. In a fight: knock out a leg and you fall over. Costs: +5% price, 5% slower.
- Inside: **Shell press**. Presses a heavy shell from every wreck you drive over. In a fight: holds two. The third is wasted. Costs: +5% price.
- All parts together: +35% price, 15% slower.

#### How the parts work together

- With Elk Relay (Q) your friends stay near, and the magnet plate pays them back.
- The second head keeps watch while the mortar keeps you busy.
- The rear autocannon slows them down just enough for the machine gun to hit.
- The stilt legs see further than you do, and the mortar uses every metre of it.

#### One fight

1. Find them with the second head before they find you.
2. Empty the mortar in one go, then get behind something.
3. Then use Elk Relay (Q) so the others can go in with you.
4. Leave the rear autocannon between you and them.

#### At the first rank, choose one

- Back: **Heat pack**. Stores the heat of your gun and lets it out in your next melee hit. In a fight: full packs burn you slowly. Costs: +5% price.
- Head: **Heat sinks**. The gun cools twice as fast, so you fire in longer bursts. In a fight: they glow, and heat-seeking shots prefer them. Costs: +10% price.

#### What it cannot do

- Once it is in, it can't get out: cut it off.

#### Abilities

- **Elk Relay** (signature): Active, Medium cooldown, key Q. The buffer ties itself to one teammate or squad and follows it, so that ally is always inside the bonus; the rest of the team gets less.
- **Become invulnerable**: Active, Medium cooldown, key R. Allies in a small field, or one chosen ally, can be hurt but can't die for a few seconds, because health stops at a floor; a thrown device makes the field and can be shot, and a halo over a single ally counts down the time left.
- **Suppress with fire**: Active, Short cooldown, key Shift. Root yourself and sweep a frontal arc you set; the wider the arc, the longer you stay locked in place firing.
- **Block abilities**: Passive, Commander seat. Your weapon's hits block the target's abilities for a moment.

#### Team play

Protector: Time pushes around the buffer: group up where its boost reaches and move in together.

#### How it plays

- As the player: Your real value is your boost: the teammates it reaches fire faster, move faster or last longer. Press R at the right moment: when the enemy commits its burst, or to buy the seconds your teammates need to arrive. Press Shift to pour heavy fire where you aim: soldiers caught in it must reach cover or struggle to fight back. Your block shuts off enemy abilities for a time; the skill is landing it just before your team strikes.
- Facing it: You see the boost marked on the ground and on every buffed enemy, so you know who is boosted.
- For teammates: Bring buffers of different kinds, such as speed and armour: together they make a strong push.
- What others see: A team-coloured marking on the ground shows where the boost reaches, visible to both teams.
- Controls: Driver / pilot: LMB Artillery / mortar, Q Elk Relay, R Become invulnerable, Shift Suppress with fire · Gunner: LMB Machine gun

#### Strong against

- Bombard an area (ability): A bombardment gives warning, so it can get its protection up or get clear before the strike lands.
- Infantry (class): Soldiers suffer most under its fire: they must reach cover or struggle to fight back.
- Mobility (ability type): A unit that leans on an ability to get away can be left without it and stuck in the fight.
- Defence (ability type): A unit that leans on an ability to stay alive can be left without it for a while.
- Support (role): For a while, healers and casters can lose the abilities that keep their team going.

#### Countered by

- Marksman / overwatch (role): Snipers pick off the buffer, and no more boosts come.
- Raider / flanker (role): Flankers get behind the front line to reach the buffer.
- Splash (weapon trait): The boost pulls teammates into one clump that area damage hits all at once.
- Silence / disarm (weapon trait): Silenced before it starts, it can't put up its protection at all.
- Knockback (weapon trait): Knockback still moves a protected unit, pushing it out of position or away from its protector.

#### Strengths

- Buffer / aura (role): Its boost makes teammates fire faster, move faster or last longer, so a group with it beats the same group without it. Paid for by: Rally allies (ability).
- Become invulnerable (ability): Keeps teammates in a small area from dying for a few seconds, which can turn a lost fight around. Paid for by: Become invulnerable (ability).
- Suppress with fire (ability): Holds enemy soldiers under heavy fire for a few seconds, so teammates can flank or finish them. Paid for by: Suppress with fire (ability).
- Block abilities (ability): Shuts off enemy abilities for a time so the team can finish the target. Paid for by: Block abilities (ability).

#### Weaknesses

- Rally allies (ability): Its boost is worth little without a team to receive it, and enemies will hunt it to stop the boost.
- Become invulnerable (ability): The field comes from a device that can be shot, and when the floor ends, hurt allies fall to the next burst.
- Suppress with fire (ability): Rooted for the whole sweep and facing one arc, so a flanker or lobbed fire from outside the arc catches it standing still.
- Block abilities (ability): Leaves enemy weapons alone, so a target with a strong gun still fights back, and units with few abilities lose little.

#### Balance hints

Cost Very high, power 9 of 10, complexity 9 of 10, 4 keys. Without its parts: cost High, power 8.

#### Counterplay

- Kill or drive off the buffer first: without it, no new boost reaches the group.
- Fight outside the boost: catch stragglers, or draw the group out of its reach.
- Stop wasting fire and wait it out: back off, reposition and save your burst for the moment it ends.
- Get out of the fire, or into hard cover or a building, early: the longer you stay in it, the worse it gets.
- Keep your distance from the blocker: the block has to land on you first.

#### Inspiration

- Patterns: `rally-allies`, `become-invulnerable`, `suppress-with-fire`, `block-abilities`
- Source units: `sc2.zerg.infestor`, `tempest-rising.dynasty.line-officer`, `tempest-rising.veti.vimana`

### Aster R6

A large Allied engineering tank with a rocket rack. The rockets cover the ground around you while Lumen Haven (Q) needs your attention.

*A large Allied vehicle: Place a marker where only you will respawn next time; enemies see it glowing and can break it or wait beside it*

Tank / ground vehicle · T1 · Allies · role: Engineer / builder, Scout / recon (also) · spice 2 · seed `allied-t1-7~2`

#### Body

- Moves: Tracks (Pivot (tank controls)), Fast speed; Amphibious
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

Cost High, power 5 of 10, complexity 4 of 10, 2 keys. Without its parts: cost Medium, power 4.

#### Counterplay

- Shut down the spawn: break or kill whatever your enemies reappear beside, and that way back into the fight is gone.
- Read the tells: a beam or glow on the map, and the flash and sound of each arrival, give the spawn away.

#### Inspiration

- Patterns: `host-spawn-point`
- Source units: `sc2.protoss.warp-prism`, `tempest-rising.veti.vimana`

### Floe E2

An Allied long-range gun truck with an autocannon, a missile launcher and a second turret with a mortar. The glare lamps buy you the extra second that the autocannon needs.

*A medium Allied vehicle: A one-time purchase fits its bay as a passenger bunker, whose riders fire their own weapons out of it.*

Tank / ground vehicle · T2 · Allies · role: Marksman / overwatch, Raider / flanker (also), Scout / recon (also) · spice 3 · seed `allied-t2-33`

#### Body

- Moves: Wheels (Steer), Fast speed; Amphibious
- Body: Open mount, Medium; Crewed machine; Open
- Armour: Light (Charged shield)
- Sensors: Long sight
- Crew: Driver + gunner; alone: Auto-gunner; 2 passenger seats (Passenger (module))
- On death: Bail out

#### Weapons

- Main: Autocannon, Armour-piercing damage, Projectile, Medium range, Free aim mount; hits Infantry, Ground vehicles, Low air, High air, Structures; fired from the Driver / pilot seat
- Second: Guided missiles, EMP damage, Lock-on, Long range, Free aim mount; hits Infantry, Ground vehicles, Low air, High air, Structures; fired from the Gunner seat

#### Parts

- Main gun: **Runs hot**. Glowing barrels do double damage. Glow too long and they lock up. In a fight: you play with the red zone.
- Roof: **Second turret with a mortar** (fires by itself). Picks the enemy you are not aiming at and shoots that one. In a fight: slow to turn, and heavy. Costs: +20% price, 10% slower.
- Front: **Glare lamps**. Whoever you shine on shows up for your whole team, and can't see past the light. In a fight: the light gives you away at any distance. Costs: +5% price.
- Sides: **Side skirts**. The first hit on each side does nothing. In a fight: one hit per side, then the skirt falls off for good. Costs: +5% price, 5% slower.
- Running gear: **Flywheel**. Braking stores speed. The next start is a jump forwards. In a fight: stops spinning after five seconds. Costs: +5% price.
- Inside: **Hidden hatch**. When the hull dies you get out on the far side, unseen. In a fight: you are on foot with a pistol. Costs: +5% price.
- All parts together: +40% price, 15% slower.

#### How the parts work together

- The glare lamps buy you the extra second that the autocannon needs.
- The second turret sees further than you do, and the missiles use every metre of it.
- The side skirts keep you alive while the autocannon keeps you busy.
- The hidden hatch hides you for the seconds that the autocannon needs.

#### One fight

1. Get close behind the hidden hatch before anyone looks your way.
2. Open up with the autocannon and keep it on them.
3. Then use Cirrus Berth so the others can go in with you.
4. Leave on the flywheel, before they reload.

#### At the first rank, choose one

- Front: **Breaching teeth**. Bites holes into walls that the whole team can shoot and walk through. In a fight: useless against anything that moves. Costs: +10% price, 5% slower.
- Roof: **Command antenna**. What you aim at is marked for everyone within earshot. In a fight: loses the mark as soon as you look away. Costs: +5% price.

#### Abilities

- **Cirrus Berth** (signature): Passive. A one-time purchase fits its bay as a passenger bunker, whose riders fire their own weapons out of it.
- **Hold a beam that builds up**: Channel, Short cooldown, key R. Holds a stream that works only on buildings and placed devices: a slow start, and then one comes down in seconds if nobody saves it.
- **Drop in from above**: Active, Medium cooldown, key Shift. The landing wrecks or kills whatever stands on the marker, so a well-aimed drop is also an attack; the marker shows first, so only what can't or won't move is caught.

#### Team play

Seat synergy: Call for a ride or for anti-tank help: climbing in answers a new threat without anyone re-buying.

#### How it plays

- As the player: Your power spikes when teammates climb in: who boards decides what you can do. Pick up whoever answers the threat in front of you. Pick a target that can't leave and stay on it: the beam is weak at first and deadly after a few seconds. You pick where the drop comes down, and it skips the long walk from base, the front line and the defences on the way.
- Facing it: Check the colour of its shots and the loadout icon before committing, then fight it with what it lacks.
- For teammates: Squads rotate specialists through it as the enemy changes: anti-air when aircraft appear, anti-tank when armour pushes.
- What others see: Colour-coded shots and a loadout icon on its nameplate show what it can do, readable from above.
- Controls: Driver / pilot: LMB Autocannon, R Hold a beam that builds up, Shift Drop in from above · Gunner: LMB Guided missiles

#### Strong against

- Infantry (class): Brings its riders' firepower to soldiers who can't outrun it.
- Structures (target): A building that nobody guards is gone soon after the stream is hot.
- Deploy a turret (ability): A placed turret counts as a device and burns down like a building.
- Deploy / anchor (movement trait): A planted unit can't step off the marker in time, so the landing hits it with nothing to dodge.
- Artillery / siege (role): Lands behind the front on top of, or beside, long-range units that can't defend themselves up close.

#### Countered by

- Anti-armour (role): Anti-armour fire can destroy it, throwing everyone inside out hurt.
- Splash (weapon trait): Splash and burst damage can wreck it and then catch the hurt players it throws out.
- Fast or more (speed): A quick defender answers the alarm before the stream is hot.
- Infantry (class): Soldiers who spawn near the building shoot it while it is busy, and the stream cannot touch them.
- Silence / disarm (weapon trait): Silenced, it has to let go, and the build-up goes with it.

#### Strengths

- 1 or more (passenger seats): Changes role mid-match depending on who climbs in. Paid for by: 1 or more (passenger seats).
- Hold a beam that builds up (ability): Left alone for a few seconds, it takes a building or a placed device apart. Paid for by: Hold a beam that builds up (ability).
- Drop in from above (ability): Its drop comes down at a spot of its choosing, far from base, skipping the walk and the front line in between. Paid for by: Drop in from above (ability).

#### Weaknesses

- 1 or more (passenger seats): Much of its worth depends on who climbs in, and losing it leaves everyone inside hurt and on foot.
- Hold a beam that builds up (ability): The stream does nothing to units, so a single defender who turns up can end it.
- Drop in from above (ability): The landing spot is marked for everyone beforehand, and what comes down is briefly exposed, so a waiting enemy can punish it.

#### Balance hints

Cost High, power 7 of 10, complexity 8 of 10, 3 keys. Without its parts: cost Medium, power 6.

#### Counterplay

- Watch who climbs in: the riders set what it can do, so fight it with what they lack.
- Destroy it: everyone inside is thrown out hurt and on foot, so keep anti-infantry fire ready for the follow-up.
- Break the stream early, with a wall, with distance or with a shove at its user: what it has built up is lost, at once or step by step.
- Watch for the tell: a carrier hovering overhead, smoke or a marked pad shows where the arrival will be, so pre-aim it, put splash on it or wait beside it.

#### Inspiration

- Patterns: `passenger-sets-weapon`, `channel-ramping-damage`, `drop-in-from-above`
- Source units: `generals.china.overlord`, `generals.gla.battle-bus`, `generals.usa-air-force.combat-chinook`

### Rime A8

An Allied long-range tank with a laser, a mortar and a bow autocannon. Glint Shade hides you for the seconds that the laser needs.

*A medium Allied vehicle: Passive: hidden at all times, on the move too, except for a couple of seconds after each attack.*

Tank / ground vehicle · T3 · Allies · role: Marksman / overwatch, Scout / recon (also) · spice 3 · seed `allied-t3-17`

#### Body

- Moves: Wheels (Steer), Fast speed
- Body: Hull with turret, Medium; Crewed machine; Open
- Armour: Medium (Recharging shield)
- Sensors: Short sight; Detector, Radar
- Crew: Solo
- On death: Bail out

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
- **Freeze and shatter**: Active, Medium cooldown, key R. A finishing strike that does little to normal targets but shatters frozen ones for heavy damage.
- **Switch weapon mode**: Toggle / mode switch, Spammable cooldown, key Shift. The same weapon loads a second kind of shot with its own job, such as anti-garrison grenades or fire bombs, at the cost of what the first shot was good at.

#### Team play

Spotter: The cloaked player watches and pings what is coming, or waits in ambush for enemies the team lures in.

#### How it plays

- As the player: Being hidden does not shield you: splash, mines and area effects hurt you as usual. You play one half of a combo: cold catches a target, then a heavy hit on it does bonus damage. You carry two answers but use one at a time; good players switch before the fight changes, not after.
- Facing it: From far off a cloaked enemy shows nothing. Close to you it gives a faint shimmer as it moves, or comes fully into view, and it ripples when hit.
- For teammates: Teammates bait enemies past the hidden player and call out any detector or scan, so the ambush stays unseen.
- What others see: The cloaked player sees their unit as a translucent outline, and gets a 'detected' warning when a detector or scan uncovers them.
- Controls: LMB Laser, RMB Artillery / mortar, R Freeze and shatter, Shift Switch weapon mode

#### Strong against

- Deploy a turret (ability): Automatic turrets and bots cannot fire at what they cannot see, so they ignore it while it stays hidden.
- Artillery / siege (role): Slow artillery and siege units are easy prey for a unit that strikes from hiding.
- Heavy or more (armour): Cold plus a heavy follow-up hit can break heavy tanks and walkers, and no amount of armour stops the cold.
- Organic (nature): Its weapons deal damage that works well on this kind of unit.
- Unarmoured (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Detector (sensor): A detector uncovers it for the whole team, and once seen it can be targeted like any other unit.
- Reveal an area (ability): A scan over its position shows it for a few seconds.
- Splash (weapon trait): Splash and area damage hit it without a target, so fire at a shimmer still lands.
- Aircraft (class): Fliers are hard to catch in its cold combo, and can attack it from above.
- Long or more (range): Long-range weapons can pick it off from a distance before its cold combo comes off.

#### Strengths

- Cloak (ability): While hidden it cannot be seen or targeted, so it can pick its moment to start a fight. Paid for by: Cloak (ability).
- Freeze and shatter (ability): Its strike breaks frozen enemies for heavy damage, turning any teammate's freeze into a kill. Paid for by: Freeze and shatter (ability).
- Switch weapon mode (ability): Carries two answers and picks the one the fight needs. Paid for by: Switch weapon mode (ability).

#### Weaknesses

- Cloak (ability): Detectors, scans and enemies close by give it away, and area fire hits it even while unseen.
- Freeze and shatter (ability): The strike does little to targets that aren't frozen, so it depends on a freezer working beside it.
- Switch weapon mode (ability): Only one mode works at a time, and each swap leaves a short gap with neither ready.

#### Balance hints

Cost Very high, power 9 of 10, complexity 6 of 10, 3 keys. Without its parts: cost High, power 8.

#### Counterplay

- Scan the area: a reveal on a key or an item shows cloaked units there for a few seconds.
- Fire into the area: splash, area spells and mines hit cloaked units although nobody can target them.
- Watch for the finishing hit: once the cold has caught a teammate, cover them before the heavy blow lands.
- Read the active mode from its model, shots or icon, and fight it with what that mode is weak against.

#### Inspiration

- Patterns: `cloak`, `freeze-and-shatter`, `switch-weapon-mode`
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
- **Launch drones**: Active, Medium cooldown, key R. The minion is sent to do objective work for its owner: it carries a charge to plant, runs to defuse, or arms and disarms a target while the owner stays in cover, and drops what it carries if it is shot on the way.
- **Host a spawn point**: Active, Short cooldown, key Shift. On Shift, call dead teammates back down beside you. Each call spends one use from a pool the whole team shares, and enemy jammers block it.

#### Team play

Spotter: Pair the disguise with a strike: the disguised player gets into place unnoticed, opens with a sabotage or a surprise shot, and the team pushes in behind.

#### How it plays

- As the player: Enemy turrets, drones and computer-driven units take you for what you look like and hold their fire. Press R to send out your drones or minions: they work apart from you and can be shot down. Your job is placement: the spot where players come back must be close to the fight but out of the enemy's sight lines.
- Facing it: The impostor looks like something harmless. Watch for tells: it turns up in the wrong place or behaves oddly, and a shot or a detector exposes it. Get out of its fire and your machine comes back to life in a moment.
- For teammates: A disguised player can watch the enemy from close by and ping what they see, so the team knows when and where the push comes.
- What others see: The disguised player sees their real unit with a mask outline and a banner naming the current disguise, so they always know what the enemy sees.
- Controls: LMB EMP, R Launch drones, Shift Host a spawn point

#### Strong against

- Deploy a turret (ability): Automatic turrets and devices don't fire at it while the disguise holds.
- Structures (target): Base defences can't see through the disguise and leave it be.
- Uncrewed machine (nature): Its weapons deal damage that works well on this kind of unit.
- Crewed machine (nature): Its weapons deal damage that works well on this kind of unit.
- Recharging shield (armour model): Its weapons deal damage that breaks through this kind of protection.

#### Countered by

- Detector (sensor): Detectors unmask it for their whole team, and then its surprise is gone.
- Reveal an area (ability): A scan over the area shows which units are real.
- Fire (damage): Fire burns a disguised unit like any other, and the burning gives it away.
- Anti-air (role): Anti-air guns and flak can shoot down whatever it sends into the air.
- Splash (weapon trait): Area damage clears its drones or minions, several at once where they bunch up.

#### Strengths

- Disguise (ability): Turrets, bots and careless players take it for harmless, so it chooses where the fight starts. Paid for by: Disguise (ability).
- Launch drones (ability): Its drones or minions can work round corners and soak a few shots, so one player can press two places at once. Paid for by: Launch drones (ability).
- Host a spawn point (ability): Thanks to it, teammates come back into the fight near the front instead of walking from base. Paid for by: Host a spawn point (ability).

#### Weaknesses

- Disguise (ability): The cover ends when it attacks or is hit, and once found it loses its surprise.
- Launch drones (ability): Its drones or minions can be shot down, usually fall if their owner dies, and take time or money to replace.
- Host a spawn point (ability): Arrivals give the spot away, so the enemy hunts it to cut off the way back.

#### Balance hints

Cost High, power 7 of 10, complexity 7 of 10, 2 keys. Without its parts: cost Medium, power 6.

#### Counterplay

- Bring a detector: attack dogs, scout drones, psychic sensors and similar units see through a disguise, and several of them attack the impostor on their own.
- Scan the area: a reveal ability or a detector sweep shows which units are real.
- Shoot its drones or minions: each has its own health, so steady fire brings it down.
- Shut down the spawn: break or kill whatever your enemies reappear beside, and that way back into the fight is gone.

#### Inspiration

- Patterns: `disguise`, `launch-drones`, `host-spawn-point`
- Source units: `ra1.allied.spy`, `ra3.empire.sudden-transport`, `sc2.zerg.overseer`

### Maple Thaw

An Empire sneaking tank with a missile launcher, a plasma gun and a roof tesla coil. Willow Veil hides you for the seconds that the missiles need.

*A medium Empire vehicle: Passive: hidden at all times, on the move too, except for a couple of seconds after each attack.*

Tank / ground vehicle · T3 · Empire · role: Infiltrator / saboteur, Logistics (also) · spice 3 · seed `empire-t3-26~1`

#### Body

- Moves: Tracks (Pivot (tank controls)), Fast speed; Amphibious
- Body: Hull with turret, Medium; Crewed machine; Open
- Armour: Medium (Evasive, Ablative plates)
- Sensors: Short sight; Jammer
- Crew: Driver + gunner; alone: Full control
- On death: Bail out

#### Weapons

- Main: Guided missiles, EMP damage, Lock-on, Long range, Free aim mount; hits Infantry, Ground vehicles, Low air, High air, Structures; traits: Chain; fired from the Driver / pilot seat
- Second: Plasma / energy bolt, Energy damage, Projectile, Medium range, Free aim mount; hits Infantry, Ground vehicles, Low air, Structures; fired from the Gunner seat

#### Parts

- Main gun: **Load up, let go**. Hold to load up to eight, let go to send them all. In a fight: eight loaded rockets on your roof burn well.
- Roof: **Roof tesla coil** (fires by itself). Looks up: it shoots drones and aircraft for you. In a fight: it ignores everything on the ground. Costs: +10% price, 5% slower.
- Front: **Ram prow**. Hit something at full speed and it takes the damage you built up on the way. In a fight: a miss leaves you deep in enemy ground. Costs: +10% price, 5% slower.
- Sides: **Stretcher rails**. Downed teammates you drive past are picked up and patched while you drive. In a fight: two at a time, and they are lost if you are. Costs: +5% price.
- Rear: **Spare-parts rack**. Every wreck you pass gives you a crate. A crate mends the last hit you took. In a fight: room for three crates. Costs: +5% price.
- Running gear: **Low suspension**. Stand still and the hull sinks: only the turret can be hit from the front. In a fight: getting up again takes a full second. Costs: +10% price.
- All parts together: +40% price, 10% slower.

#### How the parts work together

- Willow Veil hides you for the seconds that the missiles need.
- The roof tesla coil slows them down just enough for the plasma gun to hit.
- Willow Veil hides the last stretch, so the ram prow starts at arm's length.
- The spare-parts rack keeps the group standing while the stretcher rails give it a reason to stay together.

#### One fight

1. Get close behind the low suspension before anyone looks your way.
2. Load the missiles in cover and let everything go at once.
3. Then use Willow Veil and be gone from their screens.
4. Leave behind Willow Veil.

#### At the first rank, choose one

- Sides: **Blast bricks**. Bricks blow outwards when a shell hits them. The shell fizzles, and anyone beside you is thrown back. In a fight: your own infantry should not walk next to you. Costs: +10% price, 5% slower.
- Front: **Glare lamps**. Whoever you shine on shows up for your whole team, and can't see past the light. In a fight: the light gives you away at any distance. Costs: +5% price.

#### What it cannot do

- It sees no more than you do: come from the side.

#### Abilities

- **Willow Veil** (signature): Passive. Passive: hidden at all times, on the move too, except for a couple of seconds after each attack.
- **Generate income in place**: Deploy, Short cooldown, key R. It can earn money from inside a friendly shelter that holds several earners and pays a little faster. It is safe while the shelter stands, so the shelter becomes the enemy's target.
- **Block abilities**: Active, Medium cooldown, key Shift. Switch off enemies' passive abilities (auras, regeneration, stealth, on-hit effects) for a time; their ability keys still work.

#### Team play

Bait and trap: The cloaked player watches and pings what is coming, or waits in ambush for enemies the team lures in.

#### How it plays

- As the player: Being hidden does not shield you: splash, mines and area effects hurt you as usual. Earning money is part of your job: press R to start earning for your team, then keep that spot safe. Your block shuts off enemy abilities for a time; the skill is landing it just before your team strikes.
- Facing it: From far off a cloaked enemy shows nothing. Close to you it gives a faint shimmer as it moves, or comes fully into view, and it ripples when hit.
- For teammates: Teammates bait enemies past the hidden player and call out any detector or scan, so the ambush stays unseen.
- What others see: The cloaked player sees their unit as a translucent outline, and gets a 'detected' warning when a detector or scan uncovers them.
- Controls: Driver / pilot: LMB Guided missiles, R Generate income in place, Shift Block abilities · Gunner: LMB Plasma / energy bolt

#### Strong against

- Deploy a turret (ability): Automatic turrets and bots cannot fire at what they cannot see, so they ignore it while it stays hidden.
- Artillery / siege (role): Slow artillery and siege units are easy prey for a unit that strikes from hiding.
- Mobility (ability type): A unit that leans on an ability to get away can be left without it and stuck in the fight.
- Defence (ability type): A unit that leans on an ability to stay alive can be left without it for a while.
- Support (role): For a while, healers and casters can lose the abilities that keep their team going.

#### Countered by

- Detector (sensor): A detector uncovers it for the whole team, and once seen it can be targeted like any other unit.
- Reveal an area (ability): A scan over its position shows it for a few seconds.
- Splash (weapon trait): Splash and area damage hit it without a target, so fire at a shimmer still lands.
- Tank / ground vehicle (class): Vehicles can quickly reach whatever is earning and destroy it, which stops the income.
- Aircraft (class): Aircraft can fly past the front line and strike whatever is earning.

#### Strengths

- Cloak (ability): While hidden it cannot be seen or targeted, so it can pick its moment to start a fight. Paid for by: Cloak (ability).
- Logistics (role): Earns money for the whole team, with no field to work, nothing to carry and no drop-off. Paid for by: Generate income in place (ability).
- Block abilities (ability): Shuts off enemy abilities for a time so the team can finish the target. Paid for by: Block abilities (ability).

#### Weaknesses

- Cloak (ability): Detectors, scans and enemies close by give it away, and area fire hits it even while unseen.
- Generate income in place (ability): The income stops if its source is destroyed, so the enemy has good reason to hunt it.
- Block abilities (ability): Leaves enemy weapons alone, so a target with a strong gun still fights back, and units with few abilities lose little.

#### Balance hints

Cost Very high, power 9 of 10, complexity 6 of 10, 3 keys. Without its parts: cost High, power 8.

#### Counterplay

- Scan the area: a reveal on a key or an item shows cloaked units there for a few seconds.
- Fire into the area: splash, area spells and mines hit cloaked units although nobody can target them.
- Strike early: every payment helps the whole enemy team, so stopping the income soon is worth a raid.
- Keep your distance from the blocker: the block has to land on you first.

#### Inspiration

- Patterns: `cloak`, `generate-income`, `block-abilities`
- Source units: `generals.gla.jarmen-kell`, `generals.usa.sentry-drone`, `sc2.terran.ghost`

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
- **Confuse enemies**: Active, Long cooldown, key R. Vent a cloud around yourself; enemies inside fire faster at the nearest unit and never at you, and touching the gas again restarts their clock.
- **Draw fire**: Active, Medium cooldown, key Shift. On Shift, every turret, drone and other automatic gun around you turns to fire at you for a few seconds; enemy players keep their own aim but do a little less damage to anyone else.

#### Team play

Protector: When it falls, what it leaves behind stays on the field, so fight around it and guard it.

#### How it plays

- As the player: Where you fall matters, because what is left stays there: when you are nearly gone, pick your spot. Your confusion effect does no damage itself; its worth is in the crowd. Press Shift when a teammate is in trouble: for a few seconds the fire meant for them hurts them less or comes to you.
- Facing it: A new health bar appears on what it leaves behind: don't turn away yet, as the fight there may not be over. Get out of its fire and your machine comes back to life in a moment.
- For teammates: Medics can treat anyone hurt in the fall, and an engineer can patch what is left behind.
- What others see: A loud fall and a ring of dust mark it, and what is left behind is clear from above.
- Controls: Gunner: LMB Explosives, RMB EMP · Driver / pilot: R Confuse enemies, Shift Draw fire

#### Strong against

- Raider / flanker (role): Hit-and-run units can bring it down once, but lack the staying power or the heavy weapon to clear what it leaves behind.
- Tank / ground vehicle (class): A massed vehicle push turns its guns on itself.
- Frontline assault (role): Frontline groups that brawl close together hit each other hardest.
- Deploy a turret (ability): Automatic turrets have to turn on it, which leaves its teammates free to pass or destroy them.
- Launch drones (ability): Drones that pick their own targets all go for it and leave its teammates alone.

#### Countered by

- Artillery / siege (role): What it leaves behind can't move, so artillery and fortification-breaking weapons level it from a safe distance.
- Splash (weapon trait): Splash catches whoever is bunched together at the wreck or shell.
- Uncrewed machine (nature): Robots and drones have no mind to confuse and can hunt the carrier freely.
- Aircraft (class): Aircraft catch the carrier on its way in, before the effect goes off.
- Long or more (range): Long-range fire kills the carrier before it reaches the group.

#### Strengths

- Fortify on death (ability): Has to be destroyed twice: the first kill only parks it as a bunker with fresh health that its riders keep fighting from. Paid for by: Fortify on death (ability).
- Confuse enemies (ability): Breaks up a bunched enemy group: for a few seconds enemy fire can land on their own side. Paid for by: Confuse enemies (ability).
- Draw fire (ability): For a few seconds it takes the heat off its teammates, who can shoot, heal or get away. Paid for by: Draw fire (ability).

#### Weaknesses

- Fortify on death (ability): Its second life can't move, so it stands wherever the hull happened to die, takes fortification-breaking weapons badly and holds hurt riders in one spot.
- Confuse enemies (ability): Short, and needs bunched enemies: spread-out ones barely suffer, immune units ignore it, and the confused may still fire on your side.
- Draw fire (ability): It asks to be shot at, and afterwards it has to recharge while the enemies are still close.

#### Balance hints

Cost Very high, power 9 of 10, complexity 9 of 10, 3 keys. Without its parts: cost Medium, power 5.

#### Counterplay

- Plan past the first kill: the wreck or shell it leaves has health of its own, so be ready to keep shooting after it falls.
- Change weapons: the wreck or shell can't move, so bring what breaks buildings and hit it from far off.
- Spread out: a confused unit with no friend in reach can't hurt its own side, though it may still fire on the user's units.
- Wait it out: it lasts only a few seconds, so step out of reach or hold your fire, then pick your targets again.

#### Inspiration

- Patterns: `fortify-on-death`, `confuse-enemies`, `draw-fire`
- Source units: `generals.gla.battle-bus`

### Nimbus A6

An Allied plane that hunts aircraft with a shotgun, an autocannon, a paired laser, a chin freeze ray and a tail charge launcher. Three seconds after each of your shots, the same shot comes again from the same place.

*A medium Allied aircraft: It shrinks an enemy vehicle for a while.*

Aircraft · T2 · Allies · role: Anti-air · spice 5 · seed `allied-wild-38~2`

#### Body

- Moves: Jet (Forward only), Very fast speed
- Body: Fixed-wing, Medium; Crewed machine; Open
- Armour: Light (Recharging shield)
- Sensors: Medium sight
- Crew: Driver + gunner; alone: Auto-gunner
- On death: Bail out; resource: Energy pool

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

- Slowed by Lucent Snare (Q), they can't get out of the way of the shotgun.
- The chin freeze ray keeps them inside the spot that the echo covers.
- Lucent Snare (Q) slows them down just enough for the autocannon to hit.
- The drop tanks get you there before they turn around, and up close the shotgun wins.

#### One fight

1. Get close behind the cloud seeder before anyone looks your way.
2. Put the shotgun where they are going, not where they are.
3. Then use Lucent Snare (Q) and let the team shoot at soft metal.
4. Leave on the drop tanks, before they reload.

#### At the first rank, choose one

- Nose: **Dive siren**. People under a dive scatter and shoot worse. In a fight: they also know where to look. Costs: +5% price.
- Wings: **Flares**. Hot decoys drop by themselves when a missile comes for you. In a fight: two bunches, then you land for more. Costs: +5% price.

#### What it cannot do

- Nothing on it stops a hit. Whoever shoots first wins.
- It sees no more than you do: come from the side.

#### Abilities

- **Lucent Snare** (signature): Active, Medium cooldown, key Q. It shrinks an enemy vehicle for a while. The shrink lasts longer on enemies who are doing better, such as higher-tier vehicles or players on a kill streak.
- **Burn energy**: Active, Medium cooldown, key R. A charge hums over a spot for a few seconds, then drains the enemies still under it and hands part of the energy to its owner.
- **Cloak**: Passive. While cloaked you move faster and pass through units, and the attack that breaks the cloak deals bonus damage.

#### Team play

Setup and finisher: Focus a shrunk vehicle or crush it: it takes double damage, and any crushing vehicle can kill it by driving over it.

#### How it plays

- As the player: You pick the biggest threat on the field and turn it into a nuisance: the super-heavy tank about to break your line suddenly fires pebbles. Look for enemies with a full energy bar and catch them just before they spend it: that is when they lose the most. Being hidden does not shield you: splash, mines and area effects hurt you as usual.
- Facing it: Your unit visibly shrinks, its reach and sight drop on the HUD, and a timer shows how long it lasts.
- For teammates: Strike as soon as it lands: a shrunk vehicle is faster and can get away if nobody follows up.
- What others see: A shrunk vehicle is drawn at about half size with a bright pulsing outline, so it reads at once from above even in a crowd.
- Controls: Driver / pilot: LMB Shotgun, Q Lucent Snare, R Burn energy · Gunner: LMB Autocannon

#### Strong against

- Heavy or more (armour): Cuts the heaviest tanks down to a fraction of their firepower and makes them easy prey for crushers.
- Crush (movement trait): A shrunk crusher loses its crushing, and other crushers can run it over instead.
- Energy pool (resource): A unit whose abilities all draw on one bar can lose the use of them together.
- A weapon that runs on energy (ability): A weapon that lives on the bar falls quiet when the bar is gone.
- Deploy a turret (ability): Automatic turrets and bots cannot fire at what they cannot see, so they ignore it while it stays hidden.

#### Countered by

- Infantry (class): Soldiers are immune to the shrink, so a team on foot gives it nothing to work on.
- Fast or more (speed): A fast vehicle gets faster still when shrunk and drives out of the fight until the effect wears off.
- Frontline assault (role): A brawler who relies on a gun and thick armour has nothing to lose and walks straight in.
- Long or more (range): Long guns need no energy and can keep it too far away to drain anyone.
- Silence / disarm (weapon trait): Shut out of its own abilities and weapon for a moment, it cannot drain anybody.

#### Strengths

- Shrink a target (ability): Makes one enemy vehicle feeble and fragile for a while: it hits far softer, sees and reaches less, takes double damage and can be run over. Paid for by: Shrink a target (ability).
- Burn energy (ability): Can leave an enemy who lives on stored energy without abilities until the bar has filled again. Paid for by: Burn energy (ability).
- Cloak (ability): While hidden it cannot be seen or targeted, so it can pick its moment to start a fight. Paid for by: Cloak (ability).

#### Weaknesses

- Shrink a target (ability): The shrink does no damage itself and nothing to infantry, and the shrunk vehicle moves faster, so without a follow-up it simply gets away.
- Burn energy (ability): Everyone sees and hears the charge before it goes off, so alert enemies simply walk away from it.
- Cloak (ability): Detectors, scans and enemies close by give it away, and area fire hits it even while unseen.

#### Balance hints

Cost Very high, power 10 of 10, complexity 7 of 10, 3 keys. Without its parts: cost Medium, power 7.

#### Counterplay

- Pull the shrunk vehicle back: it is faster while small, so it can drive out of the fight until the effect wears off.
- Keep enemy crushers away from a shrunk teammate and cover it while it is fragile.
- Spend your energy before the drain lands: what you have already used can't be taken.
- Scan the area: a reveal on a key or an item shows cloaked units there for a few seconds.

#### Inspiration

- Patterns: `shrink-target`, `burn-energy`, `cloak`
- Source units: `ra3.allied.cryocopter`

### Iris Grace

A tiny Empire hover disc that stops others with a plasma gun, a coaxial tesla coil and a rear flamethrower. Three flat copies of you stand where you last parked.

*A tiny Empire hovercraft: Your weapon's hits block the target's abilities for a moment.*

Hovercraft · T2 · Empire · role: Disabler / control, Anti-armour (also), Raider / flanker (also) · spice 5 · seed `empire-wild-23~1`

#### Body

- Moves: Hover (Drift), Very fast speed
- Body: Disc, Tiny; Crewed machine; Open
- Armour: Light (Evasive, Recharging shield)
- Sensors: Long sight
- Crew: Solo
- On death: Bail out

#### Weapons

- Main: Plasma / energy bolt, Energy damage, Projectile, Medium range, Slow turret mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Lingering zone; fired from the Driver / pilot seat

#### Parts

- Main gun: **Three-shot clip**. Three quick shots, then one long reload. In a fight: the third shot is the one they wait for.
- Beside the gun: **Coaxial tesla coil** (fires by itself). Sits next to the main gun and fires between its shots, at the same spot. In a fight: it eats from the same ammo. Costs: +10% price.
- Roof: **Folding roof**. Teammates on foot next to you are safe from anything that comes from above. In a fight: you can't turn the gun while it is out. Costs: +5% price, 5% slower.
- Front: **Bumper winch**. Hooks a stuck teammate or a wreck by itself and drags it along. In a fight: you drive slower with something on the cable. Costs: +5% price.
- Sides: **Side mine racks**. Drop a small mine left and right every few metres while you turn hard. In a fight: you leave a trail that shows where you went. Costs: +10% price.
- Rear: **Rear flamethrower** (fires by itself). A small turret that watches your back and shoots at chasers. In a fight: it only turns through the rear half. Costs: +10% price, 5% slower.
- Inside: **Belly hatch**. Teammates can enter and leave through the floor, out of sight. In a fight: a mine under the hatch hurts twice as much. Costs: +5% price.
- Inside: **Trophy hooks**. Hang a piece of each kill on the hull. Every piece blocks one small hit. In a fight: you lose them all with the hull. Costs: +5% price.
- Breaks a rule: **Paper army**. Three flat copies of you stand where you last parked. In a fight: from the side they are as thin as paper. Costs: +10% price.
- All parts together: +60% price, 10% slower.

#### How the parts work together

- Wisteria Bind buys you the extra second that the paper copies need.
- The rear flamethrower slows them down just enough for the plasma gun to hit.
- With the belly hatch your friends stay near, and Wisteria Bind pays them back.
- The bumper winch holds a target still, so the coaxial tesla coil can't miss.

#### One fight

1. Get close behind the paper copies before anyone looks your way.
2. Empty the plasma gun in one go, then get behind something.
3. Then use Wisteria Bind and they get slower and worse.
4. Leave the rear flamethrower between you and them.

#### At the first rank, choose one

- Roof: **Drone pad**. A small drone circles you and points at the nearest hidden enemy. In a fight: one stray shot takes it down for twenty seconds. Costs: +10% price.
- Sides: **Blast bricks**. Bricks blow outwards when a shell hits them. The shell fizzles, and anyone beside you is thrown back. In a fight: your own infantry should not walk next to you. Costs: +10% price, 5% slower.

#### Abilities

- **Wisteria Bind** (signature): Passive. Your weapon's hits block the target's abilities for a moment.
- **Overclock yourself**: Toggle / mode switch, Spammable cooldown, key R. More damage and speed for a while, but the unit takes more damage until the boost ends or it switches it off.
- **Raise the team's unit cap**: Active, Medium cooldown, key Shift. On Shift, launch a small post onto the map. Your team's limit is higher for as long as it stands, whether you live or not. Keep a spare standing, since each post that falls brings the limit down.

#### Team play

Setup and finisher: The blocker sets up and the damage dealers finish.

#### How it plays

- As the player: Your block shuts off enemy abilities for a time; the skill is landing it just before your team strikes. You choose the moment: just before you commit to a fight, or to finish off a target before it gets away. You make room: as long as the room you give stands, your side can field more than its limit, so keeping it safe comes before any kill.
- Facing it: The icons of your blocked abilities grey out with a lock and a countdown; your weapons and movement still work.
- For teammates: Strike together as soon as the block lands, before the enemy gets their abilities back.
- What others see: Blocked units carry a lock or static icon that both teams see, and their own HUD greys the icons of the blocked abilities with a countdown.
- Controls: LMB Plasma / energy bolt, R Overclock yourself, Shift Raise the team's unit cap

#### Strong against

- Mobility (ability type): A unit that leans on an ability to get away can be left without it and stuck in the fight.
- Defence (ability type): A unit that leans on an ability to stay alive can be left without it for a while.
- Support (role): For a while, healers and casters can lose the abilities that keep their team going.
- Medium (armour): Its weapons deal damage that is strong against this armour.
- Heavy (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Long or more (range): The block has a limited reach, so long-range units can hit the blocker from outside it.
- Become invulnerable (ability): Phasing out or turning immune sheds the block or keeps it from landing.
- Splash (weapon trait): Area and burst damage can finish it off when it uses a boost to commit to a fight.
- Raider / flanker (role): The posts stand unguarded, so a quick raider can take them down one after another.
- Artillery / siege (role): Posts do not move, so long-range fire can finish them from outside anybody's reach.

#### Strengths

- Block abilities (ability): Shuts off enemy abilities for a time so the team can finish the target. Paid for by: Block abilities (ability).
- Overclock yourself (ability): Can spike its speed or firepower for a few seconds to win a fight or catch a target. Paid for by: Overclock yourself (ability).
- Raise the team's unit cap (ability): The room it gives its team stands on posts around the map, so it does not vanish with one death. Paid for by: Raise the team's unit cap (ability).

#### Weaknesses

- Block abilities (ability): Leaves enemy weapons alone, so a target with a strong gun still fights back, and units with few abilities lose little.
- Overclock yourself (ability): Every boost costs it something: its own health, or extra damage taken while it lasts.
- Raise the team's unit cap (ability): Its posts cannot defend themselves, and each one that falls lowers the limit of its whole team.

#### Balance hints

Cost Very high, power 8 of 10, complexity 4 of 10, 2 keys. Without its parts: cost Medium, power 5.

#### Counterplay

- Keep your distance from the blocker: the block has to land on you first.
- Keep fighting with your gun: weapons still work, so a unit that leans on its weapon loses little while the block lasts.
- Back off and wait it out: once the boost is over, the unit loses its edge.
- Take out the source of the extra room when their team is at its limit: from then on nothing new can join until they replace it.

#### Inspiration

- Patterns: `block-abilities`, `overclock-self`, `raise-team-cap`
- Source units: `tempest-rising.gdf.sentinel`
