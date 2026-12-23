# Sample cards

Twelve concept cards, straight out of the card generator: nothing on them was written by hand. Each one is what
the rules make of one seed. Read them to judge whether the cards feel right.

Every weight, count and point behind these cards is a starting value. They will change as the rules are tuned,
and so will the cards.

Roll your own: `npm run roll -- --seed <any text>`. Add `--flavour soviet`, `--tier t2`, `--class walker`, `--role scout` or `--spice 4` to steer it,
and `--count 5` for five at once.

Rolled on data version `bc9b55684059cb87eefc4413d0ee50b5eff3b8d2d3cf5ad0fcb6faefabeaf02a` with generator version 0.1.0.

Spice runs from 1 (grounded: common parts that fit the flavour) to 5 (wild: rare mixes).

## The three flavours at each tier

Spice 2 at tier 1 and spice 3 at tiers 2 and 3. The flavour and the tier were chosen; the dice chose the rest.

### Hail-12

*A large Soviet walker: Enemies you suppress are also marked for your whole team for as long as the suppression lasts.*

Walker / mech · T1 · Soviets · role: Anti-armour, Frontline assault (also) · spice 2 · seed `soviet-t1-1`

#### Body

- Moves: Two legs (Pivot (tank controls)), Medium speed; Amphibious
- Body: Reverse-joint walker, Large; Crewed machine; Open
- Armour: Medium (Damage reduction)
- Sensors: Medium sight; Lingering sight
- Crew: Driver + gunner; alone: Auto-gunner
- On death: Respawn

#### Weapons

- Main: Autocannon, Armour-piercing damage, Projectile, Medium range, Free aim mount; hits Infantry, Ground vehicles, Low air, High air, Structures; traits: Magazine, Damage over time; fired from the Driver / pilot seat
- Second: Cannon, Armour-piercing damage, Projectile, Medium range, Slow turret mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Spin-up, Heals on hit; fired from the Gunner seat

#### Abilities

- **Walrus Lock** (signature): Channel, Medium cooldown, key Q. Enemies you suppress are also marked for your whole team for as long as the suppression lasts.

#### Team play

Needs an escort: The gunner holds enemies under fire while teammates flank or throw explosives into them.

#### How it plays

- As the player: Press Q to pour heavy fire where you aim: soldiers caught in it must reach cover or struggle to fight back.
- Facing it: A loud stream of tracers warns you that you are caught in it, so get out early.
- For teammates: Watch the gunner's sides: it is busy while the burst lasts.
- What others see: From above, the fire shows as dense tracers, with a faint tint on the ground under it for as long as it lasts.
- Controls: Driver / pilot: LMB Autocannon, Q Walrus Lock · Gunner: LMB Cannon

#### Strong against

- Infantry (class): Soldiers suffer most under its fire: they must reach cover or struggle to fight back.
- Medium (armour): Its weapons deal damage that is strong against this armour.
- Heavy (armour): Its weapons deal damage that is strong against this armour.
- Super-heavy (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Tank / ground vehicle (class): Vehicles shrug off what holds soldiers down, so armour can drive through the fire.
- Lobbed (delivery): Attacks that need no aim, such as grenades, still land under its fire, and the gunner is busy firing.
- Raider / flanker (role): The shooter is busy in one direction, so a fast flanker from outside its arc reaches it untouched.
- Armour-piercing (damage): This kind of damage works well against this unit's armour, shields or body.
- Electric (damage): This kind of damage works well against this unit's armour, shields or body.

#### Strengths

- Suppress with fire (ability): Holds enemy soldiers under heavy fire for a few seconds, so teammates can flank or finish them. Paid for by: Suppress with fire (ability).

#### Weaknesses

- Suppress with fire (ability): Busy while the burst lasts, then it has to recharge, so the enemy can push when the fire stops.

#### Balance hints

Cost Low, power 2 of 10, complexity 4 of 10, 2 keys.

#### Counterplay

- Get out of the fire, or into hard cover or a building, early: the longer you stay in it, the worse it gets.
- Answer with something that needs no aim, such as grenades, mortars and other lobbed fire.

#### Inspiration

- Patterns: `suppress-with-fire`
- Source units: `iron-harvest.saxony.grimbart`

### Furnace

*A large Soviet vehicle: It heals while standing in a hazard field that hurts or slows everyone else, whether the map, the enemy or its own side made the field.*

Tank / ground vehicle · T2 · Soviets · role: Artillery / siege, Anti-armour (also) · spice 3 · seed `soviet-t2-2`

#### Body

- Moves: Tracks (Pivot (tank controls)), Fast speed
- Body: Launcher rack, Large; Crewed machine; Open
- Armour: Medium (Critical burn, Self-repair)
- Sensors: Short sight
- Crew: Driver + gunner; alone: Auto-gunner
- On death: Bail out

#### Weapons

- Main: Machine gun, Armour-piercing damage, Projectile, Medium range, Free aim mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Minimum range; fired from the Driver / pilot seat
- Second: Guided missiles, Armour-piercing damage, Lock-on, Long range, Free aim mount; hits Infantry, Ground vehicles, Low air, High air, Structures; fired from the Gunner seat

#### Abilities

- **Piston Siphon** (signature): Passive. It heals while standing in a hazard field that hurts or slows everyone else, whether the map, the enemy or its own side made the field.

#### Team play

Counter-pick: Let it take the harm that feeds it, and cover it against the attacks that don't.

#### How it plays

- As the player: Some harm heals you instead: know what feeds you, use it, and stay wary of everything else.
- Facing it: If what should hurt it heals it instead, sparks and a heal number show it, so stop feeding it.
- For teammates: Push with it while it is healing, before the enemy changes how they attack.
- What others see: Gold or green sparks replace the usual effect when harm turns into healing, so enemies can see it.
- Controls: Driver / pilot: LMB Machine gun · Gunner: LMB Guided missiles

#### Strong against

- Slow (weapon trait): A slowing weapon whose effect it feeds on repairs it instead of holding it back.
- Leave a hazard zone (ability): Hazard fields meant to hurt or slow it can become places where it heals.
- Medium (armour): Its weapons deal damage that is strong against this armour.
- Heavy (armour): Its weapons deal damage that is strong against this armour.
- Super-heavy (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Slow (weapon trait): Several enemies stacking their effects on it at once can hurt it faster than it heals.
- Armour-piercing (damage): This kind of damage works well against this unit's armour, shields or body.
- Electric (damage): This kind of damage works well against this unit's armour, shields or body.
- Energy (damage): This kind of damage works well against this unit's armour, shields or body.
- EMP (damage): This kind of damage works well against this unit's armour, shields or body.

#### Strengths

- Heal from a harmful effect (ability): Some harm that would hurt or slow another unit gives it health back instead. Paid for by: Heal from a harmful effect (ability).

#### Weaknesses

- Heal from a harmful effect (ability): Away from a hazard field it gets no healing at all, so enemies choose to fight it elsewhere.

#### Balance hints

Cost Medium, power 4 of 10, complexity 4 of 10, 1 key.

#### Counterplay

- Don't feed it: when you see it healing, change how you attack or hold your fire until the healing stops.
- Finish it in one sudden burst while it isn't healing, so its healing has no time to save it.

#### Inspiration

- Patterns: `heal-from-debuff`
- Source units: `tempest-rising.dynasty.tempest-sphere`

### Boiler-3

*A large Soviet aircraft: Pick a spot at range; a storm hurts every unit inside it, ground and air, friend and foe (not buildings), for a few seconds.*

Aircraft · T3 · Soviets · role: Anti-infantry, Area denial (also) · spice 3 · seed `soviet-t3-4`

#### Body

- Moves: Jet (Forward only), Fast speed
- Body: Fixed-wing, Large; Crewed machine; Open
- Armour: Super-heavy (Damage reduction)
- Sensors: Medium sight
- Crew: Driver + gunner + commander; alone: Full control
- On death: Bail out, Wreck

#### Weapons

- Main: Tesla / electric, Electric damage, Hitscan, Medium range, Auto-target mount; hits Infantry, Ground vehicles, Low air, Structures; fired from the Driver / pilot seat
- Second: EMP, EMP damage, Projectile, Medium range, Auto-target mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Splash; fired from the Gunner seat

#### Abilities

- **Rivet Wall** (signature): Active, Medium cooldown, key Q. Pick a spot at range; a storm hurts every unit inside it, ground and air, friend and foe (not buildings), for a few seconds. Storms on the same spot do not stack.
- **Rage when wounded**: Passive. Missing health adds attack speed together with life steal or regeneration, so a low unit both hits faster and heals while it fights.
- **Become invulnerable**: Active, Medium cooldown, key R. Covers allied vehicles and buildings in a small area, which can't be hurt for a short time; soldiers caught in it die.
- **Lay mines**: Active, Short cooldown, key Shift, Commander seat. A flier scatters a spread of hidden mines along its flight path or onto a marked spot, and is exposed to anti-air while it flies the run.

#### Team play

Needs an escort: Allies keep enemies inside: a stun, a pull or suppression right after it lands turns the zone into a kill box.

#### How it plays

- As the player: Read where the enemy has to walk (a choke, a capture point, the lane behind a retreating tank) and cover it with your zone. You play close to the edge: your wounds give you a bonus, so you need not run for healing at half health. Press R at the right moment: when the enemy commits its burst, or to buy the seconds your teammates need to arrive. The skill is reading the map: which roads, doors and side paths the enemy has to use.
- Facing it: A coloured ground patch with a sharp rim and a hiss or crackle shows where the zone is: step out, go round, or rush through if the prize is worth it. Get out of its fire and your machine comes back to life in a moment.
- For teammates: On defence, a zone buys teammates time to repair, revive or fall back behind it.
- What others see: A strongly coloured ground patch with a crisp rim, drawn under units but above terrain and readable from the top-down camera at any zoom; the colour tells what it does (green toxic, orange fire, blue slow).
- Controls: Driver / pilot: LMB Tesla / electric, Q Rivet Wall, R Become invulnerable · Gunner: LMB EMP · Commander: Shift Lay mines

#### Strong against

- Infantry (class): Soldiers cross a zone slowly and wear down fast inside it.
- Slow or less (speed): Slow units cannot get out of a zone before it has done its work.
- Infest a vehicle (ability): Protected vehicles can't be latched onto.
- Infiltrator / saboteur (role): Mines at doors and side paths catch saboteurs and sneaking flankers, cloaked ones included.
- Logistics (role): Harvesters and supply runs follow set routes, so a mined route or resource field catches them.

#### Countered by

- Long or more (range): Long-range weapons hit the caster from well outside its zone.
- Heavy or more (armour): Heavy armour shrugs off most zone damage long enough to cross it or to reach the caster.
- Silence / disarm (weapon trait): Silenced before it starts, it can't put up its protection at all.
- Knockback (weapon trait): Knockback still moves a protected unit, pushing it out of position or away from its protector.
- Aircraft (class): Fliers never touch ground mines and can hunt the planter.

#### Strengths

- Area denial (role): Denies ground: enemies must leave the zone, go round it or pay to cross. Paid for by: Leave a hazard zone (ability).
- Rage when wounded (ability): Losing health makes its attacks stronger, so a wounded one can still turn a losing fight. Paid for by: Rage when wounded (ability).
- Become invulnerable (ability): For a few seconds nothing can hurt the protected unit, so it rides out a burst or keeps a push alive. Paid for by: Become invulnerable (ability).
- Lay mines (ability): Its hidden mines keep hurting or stopping enemies on routes it is no longer watching, and every trigger pings it. Paid for by: Lay mines (ability).

#### Weaknesses

- Leave a hazard zone (ability): The zone is fixed to the ground and shows its edge, so alert enemies simply walk round it; its value depends on placement.
- Rage when wounded (ability): At full health it gets no bonus, its peak comes when one more burst would kill it, and healing takes the bonus away.
- Become invulnerable (ability): Its protection is never free: it costs actions while it lasts or a slump afterwards, and then it has to recharge.
- Lay mines (ability): A mine does nothing until an enemy comes to it, the stock is small, and detection, sweeping or a blast at the ground removes it.

#### Balance hints

Cost High, power 9 of 10, complexity 10 of 10, 4 keys.

#### Counterplay

- Step out or go round: the zone is fixed to the ground and shows its edge, so leaving it ends the harm.
- Spread out: zones punish packed groups far more than one runner.
- Finish it in one burst: take it from healthy to dead before its wounds can help it.
- Stop wasting fire and wait it out: back off, reposition and save your burst for the moment it ends.
- Bring detection: a detector, a scan or a scout's mark reveals mines to the whole team, and a revealed mine can be driven around.

#### Inspiration

- Patterns: `leave-hazard-zone`, `rage-when-wounded`, `become-invulnerable`, `lay-mines`
- Source units: `ra2.iraq.desolator`

### Icefall A5

*A small Allied soldier: Hold a beam or tool on one ally to restore its health.*

Infantry · T1 · Allies · role: Frontline assault · spice 2 · seed `allied-t1-6`

#### Body

- Moves: On foot (Strafe), Fast speed; Amphibious, Climb
- Body: Humanoid, Small; Organic; Limited
- Armour: Medium (Recharging shield, Ablative plates)
- Sensors: Medium sight; Stealth
- Crew: Solo
- On death: Respawn

#### Weapons

- Main: Laser, Energy damage, Hitscan, Medium range, Limited arc mount; hits Infantry, Ground vehicles, Low air, Structures; fired from the Driver / pilot seat
- Second: Repair tool, Repair damage, Beam, Short range, Free aim mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Minimum range; fired from the Driver / pilot seat

#### Abilities

- **Polar Relay** (signature): Active, Short cooldown, key Q. Hold a beam or tool on one ally to restore its health.
- **Disguise**: Passive. Standing still turns you into a piece of scenery, a tree or a crate for instance; firing makes you flicker for a moment, and moving ends it.

#### Team play

Protector: Protect your repairer and stay inside its range, so it can follow your push.

#### How it plays

- As the player: Hold Q on a damaged teammate to restore their health and score points. Stay close behind the one you mend, and break off when the enemy focuses you. Enemy turrets, drones and computer-driven units take you for what you look like and hold their fire.
- Facing it: Every repairer is a priority target: its patient starts losing again once it falls.
- For teammates: A natural protector pair: repairers make tanks last, and tanks shield repairers.
- What others see: Mending shows as sparks on vehicles or crosses on soldiers, with green numbers on the patient.
- Controls: LMB Laser, RMB Repair tool, Q Polar Relay

#### Strong against

- Infest a vehicle (ability): Its repair can pull infesters out of their host.
- Deploy a turret (ability): Automatic turrets and devices don't fire at it while the disguise holds.
- Structures (target): Base defences can't see through the disguise and leave it be.
- Medium (armour): Its weapons deal damage that is strong against this armour.
- Heavy (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Marksman / overwatch (role): Snipers pick off the repairer standing behind the line.
- Raider / flanker (role): Flankers reach the support player at the back and kill it before it can run.
- Splash (weapon trait): Splash hits the repairer standing next to its patient.
- Detector (sensor): Detectors unmask it for their whole team, and then its surprise is gone.
- Reveal an area (ability): A scan over the area shows which units are real.

#### Strengths

- Repair tool (weapon): Keeps teammates fighting at the front by mending them in the field instead of sending them back to base. Paid for by: Repair tool (weapon).
- Disguise (ability): Turrets, bots and careless players take it for harmless, so it chooses where the fight starts. Paid for by: Disguise (ability).

#### Weaknesses

- Repair tool (weapon): Its healing does nothing to enemies, and it has to stay close behind the allies it mends.
- Disguise (ability): Moving ends the cover and firing makes it flicker, so it can only hide while it stands still.

#### Balance hints

Cost Medium, power 4 of 10, complexity 5 of 10, 2 keys.

#### Counterplay

- Kill the repairer first: once it falls, its patient starts losing ground again.
- Out-damage the repair: burst the patient faster than it is mended, or finish it before the repairer arrives.
- Bring a detector: attack dogs, scout drones, psychic sensors and similar units see through a disguise, and several of them attack the impostor on their own.

#### Inspiration

- Patterns: `repair-allies`, `disguise`
- Source units: `generals.china.overlord`, `iron-harvest.polania.anna-kos`, `iron-harvest.shared.engineer`

### Meridian E9

*A small Allied drone: The carrier burrows or hides in cover and waits under the enemy's path, then goes off when they walk over it.*

Drone / support · T2 · Allies · role: Support, Area denial (also) · spice 3 · seed `allied-t2-5`

#### Body

- Moves: Tracks (Pivot (tank controls)), Fast speed; Amphibious
- Body: Micro-bot, Small; Uncrewed machine; Open
- Armour: Light (Critical burn, Evasive)
- Sensors: Medium sight
- Crew: Solo
- On death: Respawn

#### Weapons

- Main: Cryo, Cryo damage, Beam, Medium range, Auto-target mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Overheat; fired from the Driver / pilot seat
- Second: Repair tool, Repair damage, Beam, Short range, Free aim mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Splash; fired from the Driver / pilot seat

#### Abilities

- **Glacier Breaker** (signature): Triggered. The carrier burrows or hides in cover and waits under the enemy's path, then goes off when they walk over it.
- **Leave a hazard zone**: Deploy, Short cooldown, key R. Lays a zone that hurts no one but slows the movement and attacks of enemies inside, so the team can catch or out-shoot them.

#### Team play

Setup and finisher: Escorts clear the carrier's counters and soak fire on the way in.

#### How it plays

- As the player: Your blast is only as good as the approach: use cover, escorts and timing to get it into the enemy's clump. Read where the enemy has to walk (a choke, a capture point, the lane behind a retreating tank) and cover it with your zone.
- Facing it: It is a bomb: keep your distance, use cover, and destroy it well away from your group. Break the line of fire and the frost stops building.
- For teammates: Setups keep enemies in the ring: stuns, slows, pulls and walls that pin them in the open.
- What others see: Once it is set off, a ring on the ground shows the blast's reach and an alarm sounds; the ring is in team colour for allies and red for enemies.
- Controls: LMB Cryo, RMB Repair tool, R Leave a hazard zone

#### Strong against

- Slow or less (speed): Slow units can't get out of the blast before it goes off.
- Structures (target): Buildings and fixed defences can't dodge it at all.
- Fast or more (speed): Fast units that kite or run lose their edge while slowed inside the field.

#### Countered by

- Detector (sensor): Detection reveals the hidden carrier so it can be shot before anyone walks over it.
- Long or more (range): Once the hidden carrier is found, long-range guns destroy it before anyone walks over it.
- Fast or more (speed): Fast units leave the blast area before it goes off.
- Become invulnerable (ability): Units made immune for the moment shrug off the blast, wasting the carrier's one try.
- Kinetic (damage): This kind of damage works well against this unit's armour, shields or body.

#### Strengths

- Self-destruct (ability): One blast deals heavy damage all around it, enough to break a group or a defence. Paid for by: Self-destruct (ability).
- Area denial (role): Denies ground: enemies must leave the zone, go round it or pay to cross. Paid for by: Leave a hazard zone (ability).

#### Weaknesses

- Self-destruct (ability): The blast uses up the unit, so it must reach its target alive and gets one try per life.
- Leave a hazard zone (ability): The zone is fixed to the ground and shows its edge, so alert enemies simply walk round it; its value depends on placement.

#### Balance hints

Cost Low, power 4 of 10, complexity 4 of 10, 2 keys.

#### Counterplay

- Kill it at range, before it gets close to anyone.
- Make the threatened units immune for the moment, or block the blast with a barrier.
- Step out or go round: the zone is fixed to the ground and shows its edge, so leaving it ends the harm.

#### Inspiration

- Patterns: `self-destruct`, `leave-hazard-zone`
- Source units: `ra1.soviet.mad-tank`

### Lucent E6

*A huge Allied hovercraft: Passengers shoot their own weapons out of ports, so the vehicle's output is the sum of who is aboard.*

Hovercraft · T3 · Allies · role: Marksman / overwatch, Logistics (also) · spice 3 · seed `allied-t3-29`

#### Body

- Moves: Hover (Drift), Fast speed; Crush
- Body: Hull with turret, Huge; Crewed machine; Open
- Armour: Light (Directional armour)
- Sensors: Medium sight
- Crew: Driver + gunner; alone: Auto-gunner; 6 passenger seats (Passenger (firing))
- On death: Bail out

#### Weapons

- Main: Cryo, Cryo damage, Beam, Medium range, Free aim mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Spin-up; fired from the Driver / pilot seat
- Second: Prism, Energy damage, Beam, Long range, Free aim mount; hits Infantry, Ground vehicles, Low air, Structures; fired from the Gunner seat

#### Abilities

- **Floe Berth** (signature): Passive. Passengers shoot their own weapons out of ports, so the vehicle's output is the sum of who is aboard.
- **Depend on a relay**: Active, Short cooldown, key R. The unit plants its own relay beacon and works within its radius; to advance it must pick the beacon up and plant it again, and enemies who find the beacon can strand it.
- **Freeze and shatter**: Active, Medium cooldown, key Shift. A finishing strike that does little to normal targets but shatters frozen ones for heavy damage.
- **Gather resources**: Channel, Medium cooldown, key Q. The battlefield is the field: it breaks down wrecks, and rocks or trees where the map has them, into money, so every fight leaves salvage and players can deny it by destroying wrecks first. The pay is team money from any wreck, gathered by holding the tool on it; it needs no kill of its own.

#### Team play

Seat synergy: Call for a ride or for anti-tank help: climbing in answers a new threat without anyone re-buying.

#### How it plays

- As the player: Your power spikes when teammates climb in: who boards decides what you can do. Pick up whoever answers the threat in front of you. You are stronger than your tier suggests, because part of your strength lives in your relay: lose it and you are out of action. You play one half of a combo: cold catches a target, then a heavy hit on it does bonus damage. You earn money for the team: get the haul from a field or wrecks into the bank, and guard what is not banked yet.
- Facing it: Check the colour of its shots and the loadout icon before committing, then fight it with what it lacks. Break the line of fire and the frost stops building.
- For teammates: Squads rotate specialists through it as the enemy changes: anti-air when aircraft appear, anti-tank when armour pushes.
- What others see: Colour-coded shots and a loadout icon on its nameplate show what it can do, readable from above.
- Controls: Driver / pilot: LMB Cryo, R Depend on a relay, Shift Freeze and shatter, Q Gather resources · Gunner: LMB Prism

#### Strong against

- Infantry (class): Brings its riders' firepower to soldiers who can't outrun it.
- Heavy or more (armour): Cold plus a heavy follow-up hit can break heavy tanks and walkers, and no amount of armour stops the cold.
- Artillery / siege (role): A cold setup and a heavy hit take out artillery, stopping a siege gun before it reaches the defences.
- Medium (armour): Its weapons deal damage that is strong against this armour.
- Heavy (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Anti-armour (role): Anti-armour fire can destroy it, throwing everyone inside out hurt.
- Splash (weapon trait): Splash and burst damage can wreck it and then catch the hurt players it throws out.
- Infiltrator / saboteur (role): Saboteurs and spies reach the relay or black out its power, switching off every linked unit at once.
- Raider / flanker (role): Fast raiders slip past the front to hit the relay while its units are busy fighting.
- Artillery / siege (role): Artillery shells the relay from beyond the fight.

#### Strengths

- 1 or more (passenger seats): Changes role mid-match depending on who climbs in. Paid for by: 1 or more (passenger seats).
- Depend on a relay (ability): Carries its own relay, so it fights above its price wherever it plants the beacon, with no base to defend. Paid for by: Depend on a relay (ability).
- Freeze and shatter (ability): Its strike breaks frozen enemies for heavy damage, turning any teammate's freeze into a kill. Paid for by: Freeze and shatter (ability).
- Logistics (role): Earns money for the whole team by working nodes or wrecks, so the team can buy better units sooner. Paid for by: Logistics (role).

#### Weaknesses

- 1 or more (passenger seats): Much of its worth depends on who climbs in, and losing it leaves everyone inside hurt and on foot.
- Depend on a relay (ability): Shuts down whenever it leaves the beacon's radius or the beacon is destroyed, and has to stop to move it forward.
- Freeze and shatter (ability): The strike does little to targets that aren't frozen, so it depends on a freezer working beside it.
- Logistics (role): Its job is income, not fighting, so raiders hunt it, and whatever it has not banked is at risk.

#### Balance hints

Cost Very high, power 10 of 10, complexity 10 of 10, 4 keys; warnings: Off-flavour.

#### Counterplay

- Watch who climbs in: the riders set what it can do, so fight it with what they lack.
- Destroy it: everyone inside is thrown out hurt and on foot, so keep anti-infantry fire ready for the follow-up.
- Find and destroy the relay: it is usually softer and easier to reach than the units it runs, and losing it switches all of them off at once.
- Watch for the finishing hit: once the cold has caught a teammate, cover them before the heavy blow lands.
- Raid the gatherer away from its escort: a kill stops its income and can cost the team an unbanked load.

#### Inspiration

- Patterns: `passenger-sets-weapon`, `depend-on-relay`, `freeze-and-shatter`, `gather-resources`
- Source units: `generals.gla.battle-bus`, `generals.usa-air-force.combat-chinook`, `ra3.allied.multigunner-ifv`

### Swallow Thaw

*A medium Empire soldier: The drone mends armour or hulls, heals, turns bullets aside or helps build instead of fighting, and can be sent to a teammate*

Infantry · T1 · Empire · role: Disabler / control · spice 2 · seed `empire-t1-1`

#### Body

- Moves: On foot (Strafe), Fast speed
- Body: Power suit, Medium; Organic; Open
- Armour: Light (Charged shield)
- Sensors: Long sight
- Crew: Solo
- On death: Respawn

#### Weapons

- Main: Sniper, Kinetic damage, Hitscan, Long range, Free aim mount; hits Infantry, Ground vehicles, Low air, High air; traits: Anti-air, Minimum range; fired from the Driver / pilot seat
- Second: Flak, Explosive damage, Projectile, Medium range, Radial mount; hits Infantry, Low air, High air; traits: Damage over time, Silence / disarm; fired from the Driver / pilot seat

#### Abilities

- **Bloom Kennel** (signature): Active, Short cooldown, key Q. The drone mends armour or hulls, heals, turns bullets aside or helps build instead of fighting, and can be sent to a teammate; it can't defend itself.

#### Team play

Setup and finisher: Move up with its drones or minions and follow up while they work, so the whole team gains.

#### How it plays

- As the player: Press Q to send out your drones or minions: they work apart from you and can be shot down.
- Facing it: You can shoot its drones or minions, catch them with splash, or get out of their path, sight and reach.
- For teammates: Guard the unit itself: if it dies, its drones or minions usually go with it.
- What others see: Its drones or minions carry a team-coloured light and cast a shadow, so they read over terrain from above.
- Controls: LMB Sniper, RMB Flak, Q Bloom Kennel

#### Strong against

- Structures (target): Its drones or minions help it against buildings and fixed defences, so it need not face them alone.
- Deploy a turret (ability): Its drones or minions can make a turret waste its fire on them.
- Unarmoured (armour): Its weapons deal damage that is strong against this armour.
- Light (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Anti-air (role): Anti-air guns and flak can shoot down whatever it sends into the air.
- Splash (weapon trait): Area damage clears its drones or minions, several at once where they bunch up.
- EMP (weapon): EMP can destroy its drones or minions, and hacking can shut them off for a moment.
- Raider / flanker (role): A fast flanker can go straight for the unit itself, and its drones or minions usually fall when it dies.
- Kinetic (damage): This kind of damage works well against this unit's armour, shields or body.

#### Strengths

- Launch drones (ability): Keeps repairing, healing or shielding a chosen teammate while its owner fights, so a push outlasts chip damage. Paid for by: Launch drones (ability).

#### Weaknesses

- Launch drones (ability): The drone can't defend itself, and the teammate it guards becomes the obvious target.

#### Balance hints

Cost Medium, power 5 of 10, complexity 3 of 10, 2 keys.

#### Counterplay

- Shoot its drones or minions: each has its own health, so steady fire brings it down.
- Use splash: area damage hits its drones or minions, and clears several at once where they bunch up.

#### Inspiration

- Patterns: `launch-drones`
- Source units: `tempest-rising.gdf.drone-operator`, `tempest-rising.veti.vimana`

### Pine Mist

*A medium Empire soldier: A field around the unit makes enemy missiles and rockets inside it veer off and miss.*

Infantry · T2 · Empire · role: Area denial, Anti-armour (also) · spice 3 · seed `empire-t2-8`

#### Body

- Moves: On foot (Strafe), Fast speed; Amphibious
- Body: Power suit, Medium; Organic; Limited
- Armour: Heavy (Damage reduction)
- Sensors: Short sight
- Crew: Solo
- On death: Respawn

#### Weapons

- Main: Guided missiles, Armour-piercing damage, Lock-on, Long range, Body aim mount; hits Infantry, Ground vehicles, Low air, High air, Structures; traits: Lingering zone, Anti-air; fired from the Driver / pilot seat

#### Abilities

- **Thaw Bind** (signature): Deploy, Short cooldown, key Q. A field around the unit makes enemy missiles and rockets inside it veer off and miss. The strays still explode where they land, and the field is off while the unit uses its other main tool.

#### Team play

Protector: Allies holding ground inside the field take much less rocket and missile fire.

#### How it plays

- As the player: You read the enemy line-up: your field blunts rocket troops, missile vehicles and launcher defences, so you pick your fights.
- Facing it: Inside the field your rockets and missiles do far less, and an interference icon on your HUD warns you.
- For teammates: Keep enemies off the source of the field: if it is destroyed, the protection goes with it.
- What others see: From above, a faint shimmering ring at the field's edge, team-coloured for allies and red for enemies, visible only while it is up.
- Controls: LMB Guided missiles, Q Thaw Bind

#### Strong against

- Rockets (weapon): Rocket weapons inside its field lose much of their effect.
- Guided missiles (weapon): Missile launchers caught in its field are badly hampered.
- Medium (armour): Its weapons deal damage that is strong against this armour.
- Heavy (armour): Its weapons deal damage that is strong against this armour.
- Super-heavy (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Artillery / mortar (weapon): Artillery shells fired from outside its field land at full strength.
- Cannon (weapon): Its field stops no cannon shell, so cannons still hit whatever stands inside it.
- Armour-piercing (damage): This kind of damage works well against this unit's armour, shields or body.
- Fire (damage): This kind of damage works well against this unit's armour, shields or body.
- Energy (damage): This kind of damage works well against this unit's armour, shields or body.

#### Strengths

- Dampen missile fire (ability): Its field hampers enemy rocket and missile weapons, so allies inside take far less of that fire. Paid for by: Dampen missile fire (ability).

#### Weaknesses

- Dampen missile fire (ability): Its help ends at the field's edge, and it is lost if the source is destroyed.

#### Balance hints

Cost Medium, power 4 of 10, complexity 2 of 10, 1 key; warnings: Off-flavour.

#### Counterplay

- Bring guns, cannons or artillery and fire from outside the field, where nothing slows them or turns their shots aside.
- Disable or destroy the source of the field: once it is gone, the field goes with it.

#### Inspiration

- Patterns: `dampen-missile-fire`
- Source units: `tempest-rising.gdf.shieldmaiden`

### Hare Current

*A medium Empire vehicle: Always on: each enemy sees you as one of their own basic units.*

Tank / ground vehicle · T3 · Empire · role: Infiltrator / saboteur, Anti-armour (also) · spice 3 · seed `empire-t3-3`

#### Body

- Moves: Wheels (Steer), Very fast speed
- Body: Launcher rack, Medium; Crewed machine; Open
- Armour: Heavy (Self-repair)
- Sensors: Long sight
- Crew: Driver + gunner; alone: Full control
- On death: Respawn

#### Weapons

- Main: Rockets, Armour-piercing damage, Projectile, Medium range, Limited arc mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Spin-up, Charge-up; fired from the Driver / pilot seat
- Second: Cannon, Armour-piercing damage, Projectile, Medium range, Free aim mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Heals on hit; fired from the Gunner seat

#### Abilities

- **Moth Shade** (signature): Passive. Always on: each enemy sees you as one of their own basic units. After you attack or are hit, the disguise comes back by itself a few seconds later.
- **Deploy a turret**: Active, Long cooldown, key R. A sturdy gun nest whose facing is set when it is placed: it hits hard inside a forward arc but can't turn to cover its sides or rear, and a teammate may climb in to guard them.
- **Convert the fallen**: Active, Short cooldown, key Shift. A short curse on the enemy you hit, adding a little damage: if it dies before the curse ends, a minion rises, stronger as the curse is upgraded.

#### Team play

Spotter: Pair the disguise with a strike: the disguised player gets into place unnoticed, opens with a sabotage or a surprise shot, and the team pushes in behind.

#### How it plays

- As the player: Enemy turrets, drones and computer-driven units take you for what you look like and hold their fire. Press R to leave a machine holding a spot: it works on its own while you move on or fight elsewhere. Make your kills count: fallen enemy soldiers can rise as minions that fight on your side for a while.
- Facing it: The impostor looks like something harmless. Watch for tells: it turns up in the wrong place or behaves oddly, and a shot or a detector exposes it.
- For teammates: A disguised player can watch the enemy from close by and ping what they see, so the team knows when and where the push comes.
- What others see: The disguised player sees their real unit with a mask outline and a banner naming the current disguise, so they always know what the enemy sees.
- Controls: Driver / pilot: LMB Rockets, R Deploy a turret, Shift Convert the fallen · Gunner: LMB Cannon

#### Strong against

- Deploy a turret (ability): Automatic turrets and devices don't fire at it while the disguise holds.
- Structures (target): Base defences can't see through the disguise and leave it be.
- Infantry (class): Its gun nest shreds and pins soldiers caught in its forward arc.
- Buffer / aura (role): A buffer's boosts are wasted on any soldier this unit marks.
- Medium (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Detector (sensor): Detectors unmask it for their whole team, and then its surprise is gone.
- Reveal an area (ability): A scan over the area shows which units are real.
- Fire (damage): Fire burns a disguised unit like any other, and the burning gives it away.
- Raider / flanker (role): A fast flanker circles to the side or rear that the fixed arc can't cover and kills the nest there.
- Long or more (range): A turret can't move or chase, so long-range guns and artillery kill it from outside its reach.

#### Strengths

- Disguise (ability): Turrets, bots and careless players take it for harmless, so it chooses where the fight starts. Paid for by: Disguise (ability).
- Deploy a turret (ability): Its turret holds and shoots at a spot it is no longer watching, so one player covers two places. Paid for by: Deploy a turret (ability).
- Convert the fallen (ability): Fallen enemy soldiers can come back as minions on its side, and buffs are wasted on any it marks. Paid for by: Convert the fallen (ability).

#### Weaknesses

- Disguise (ability): The cover ends when it attacks or is hit, and once found it loses its surprise.
- Deploy a turret (ability): The turret can't move, is easy to see and outrange, and the owner loses time placing it.
- Convert the fallen (ability): Its minions do not last, and vehicles and machines cannot be marked.

#### Balance hints

Cost High, power 8 of 10, complexity 7 of 10, 3 keys.

#### Counterplay

- Bring a detector: attack dogs, scout drones, psychic sensors and similar units see through a disguise, and several of them attack the impostor on their own.
- Scan the area: a reveal ability or a detector sweep shows which units are real.
- Outrange it: a turret can't move or chase, so artillery, snipers and long-range guns kill it from outside its reach.
- Pull marked or hurt soldiers back: one that gets away alive gives it nothing.

#### Inspiration

- Patterns: `disguise`, `deploy-turret`, `convert-on-kill`
- Source units: `ra1.allied.spy`, `ra3.empire.sudden-transport`

## One wild card per flavour

Spice 5. Only the flavour was chosen.

### Boar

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

Cost Medium, power 6 of 10, complexity 8 of 10, 3 keys.

#### Counterplay

- Plan past the first kill: the wreck or shell it leaves has health of its own, so be ready to keep shooting after it falls.
- Change weapons: the wreck or shell can't move, so bring what breaks buildings and hit it from far off.
- Strike early: every payment helps the whole enemy team, so stopping the income soon is worth a raid.
- Kill or drive off the buffer first: without it, no new boost reaches the group.

#### Inspiration

- Patterns: `fortify-on-death`, `generate-income`, `rally-allies`
- Source units: `generals.gla.battle-bus`

### Stratus A6

*A tiny Allied drone: It can earn money from inside a friendly shelter that holds several earners and pays a little faster.*

Drone / support · T3 · Allies · role: Logistics · spice 5 · seed `allied-wild-2`

#### Body

- Moves: Wheels (Steer), Fast speed; Amphibious
- Body: Micro-bot, Tiny; Uncrewed machine; Open
- Armour: Light (Ablative plates)
- Sensors: Short sight; Lingering sight, Detector
- Crew: Remote operator
- On death: Respawn, Death blast

#### Weapons

- Main: none

#### Abilities

- **Nimbus Boon** (signature): Deploy, Short cooldown, key Q. It can earn money from inside a friendly shelter that holds several earners and pays a little faster. It is safe while the shelter stands, so the shelter becomes the enemy's target.
- **Bombard an area**: Active, Short cooldown, key R. Plant a beacon at the spot; after a long countdown a devastating strike lands unless an enemy reaches the beacon and disarms it, so your team must guard it.
- **Pull a target**: Channel, Medium cooldown, key Shift. A thrown hook drags the first enemy it hits back to you, with light damage and a short moment of helplessness.

#### Team play

Needs an escort: An escort or a friendly turret close by keeps it alive, and the money it brings lets everyone buy better cards sooner.

#### How it plays

- As the player: Earning money is part of your job: press Q to start earning for your team, then keep that spot safe. Press R, mark the target spot and confirm; the strike lands there after a set delay. Your pull rewards aim and timing: grab the enemy that is standing out of position.
- Facing it: Somewhere on the map an enemy earner is feeding their team's money. A faint signal pulse every so often gives its rough direction, so hunting it is worth a detour. While it has you, you can't fire. A short yank ends by itself; if it drags on, hold F to struggle free and call for help.
- For teammates: Watch for enemy scouts and raiders hunting it, and ping them so it can be guarded in time.
- What others see: A soft coin tick plays with each payment, and teammates see small money pop-ups.
- Controls: Q Nimbus Boon, R Bombard an area, Shift Pull a target

#### Strong against

- Structures (target): Buildings, turrets and deployables cannot dodge the strike.
- Deploy / anchor (movement trait): Deployed units cannot pack up and leave before impact.
- Slow or less (speed): Slow units cannot clear the marked area in time.
- Artillery / siege (role): Artillery hiding behind its front line is dragged into brawling range.
- Marksman / overwatch (role): Snipers holding a far sightline are pulled off it.

#### Countered by

- Tank / ground vehicle (class): Vehicles can quickly reach whatever is earning and destroy it, which stops the income.
- Aircraft (class): Aircraft can fly past the front line and strike whatever is earning.
- Scout / recon (role): Scouts can find and mark whatever is earning, so their team knows where to strike.
- Fast or more (speed): Fast units are out of the circle long before impact and can close on the caster.
- Raider / flanker (role): Flankers catch the planter while it is busy setting the beacon down at the target.

#### Strengths

- Logistics (role): Earns money for the whole team, with no field to work, nothing to carry and no drop-off. Paid for by: Generate income in place (ability).
- Bombard an area (ability): Lands a heavy hit on a chosen spot, hard enough to clear a point or wreck a deployed vehicle. Paid for by: Bombard an area (ability).
- Pull a target (ability): Grabs one enemy and pulls it out of its group into your team's guns, and it can't fire while held. Paid for by: Pull a target (ability).

#### Weaknesses

- Generate income in place (ability): The income stops if its source is destroyed, so the enemy has good reason to hunt it.
- Bombard an area (ability): The strike lands only after a warning, so alert, mobile enemies step out of it; it pays off mostly on slow or stationary targets.
- Pull a target (ability): One target at a time; it stands still and holds fire while it pulls, and a missed grab leaves it waiting.

#### Balance hints

Cost Medium, power 5 of 10, complexity 6 of 10, 3 keys.

#### Counterplay

- Strike early: every payment helps the whole enemy team, so stopping the income soon is worth a raid.
- Go after the source of the money: there is no field, route or bank to raid instead.
- Watch for the warning and leave the marked area before impact.
- Dodge the grab or break line of sight before the pull starts; it is easy to see and often loud.

#### Inspiration

- Patterns: `generate-income`, `bombard-area`, `pull-target`
- Source units: `generals.china.hacker`

### Maple Gale

*A medium Empire aircraft: The landing wrecks or kills whatever stands on the marker, so a well-aimed drop is also an attack; the marker shows first*

Aircraft · T3 · Empire · role: Raider / flanker, Area denial (also) · spice 5 · seed `empire-wild-40`

#### Body

- Moves: Hovering flight (Strafe), Very fast speed
- Body: Disc, Medium; Uncrewed machine; Limited
- Armour: Light (Evasive)
- Sensors: Medium sight
- Crew: Remote operator
- On death: Respawn

#### Weapons

- Main: Melee weapon, Melee damage, Attach, Melee range, Free aim mount; hits Infantry, Ground vehicles, Structures; traits: Spin-up; fired from the Driver / pilot seat

#### Abilities

- **Valour Rush** (signature): Active, Short cooldown, key Q. The landing wrecks or kills whatever stands on the marker, so a well-aimed drop is also an attack; the marker shows first, so only what can't or won't move is caught.
- **Leave a hazard zone**: Active, Long cooldown, key R. Set down a few visible canisters ahead of time; each vents its gas when an enemy comes close or shoots it. Unlike a mine it is in plain sight and makes a zone, not a single blast.
- **Execute one kind of target**: Active, Long cooldown, key Shift. The kill hatches a pair of short-lived minions from the body that fight for the attacker until they expire.
- **Block abilities**: Passive. Your weapon's hits block the target's abilities for a moment.

#### Team play

Carry: Drops work best onto a spot a teammate already holds or is pushing, so the arrival joins a fight instead of starting one alone.

#### How it plays

- As the player: You pick where the drop comes down, and it skips the long walk from base, the front line and the defences on the way. The enemy can see the spot too, so time it well. Read where the enemy has to walk (a choke, a capture point, the lane behind a retreating tank) and cover it with your zone. You pick prey, not fights: your strike kills outright only the right target at the right moment. Your block shuts off enemy abilities for a time; the skill is landing it just before your team strikes.
- Facing it: A team-coloured marker and a rising sound show the landing spot a few seconds ahead: aim at it, throw splash on it, or get off it. Something is clinging to you: hold F to throw it off.
- For teammates: Spotters ping safe landing zones and warn when enemies camp a marker.
- What others see: A beam or smoke column over the landing spot, readable from the top-down camera, with a shrinking ring that shows the time left.
- Controls: LMB Melee weapon, Q Valour Rush, R Leave a hazard zone, Shift Execute one kind of target

#### Strong against

- Deploy / anchor (movement trait): A planted unit can't step off the marker in time, so the landing hits it with nothing to dodge.
- Artillery / siege (role): Lands behind the front on top of, or beside, long-range units that can't defend themselves up close.
- Infantry (class): Soldiers cross a zone slowly and wear down fast inside it.
- Slow or less (speed): Slow units cannot get out of a zone before it has done its work.
- Mobility (ability type): A unit that leans on an ability to get away can be left without it and stuck in the fight.

#### Countered by

- Splash (weapon trait): Splash on the marked spot catches the arrival while it can't yet move or fire.
- Anti-air (role): Anti-air can shoot the drop down on its way in, before anything reaches the ground.
- Aircraft (class): Ground zones do not reach fliers, which can strike the caster from above.
- Long or more (range): Long-range weapons hit the caster from well outside its zone.
- Heavy or more (armour): Heavy armour shrugs off most zone damage long enough to cross it or to reach the caster.

#### Strengths

- Drop in from above (ability): Its drop comes down at a spot of its choosing, far from base, skipping the walk and the front line in between. Paid for by: Drop in from above (ability).
- Area denial (role): Denies ground: enemies must leave the zone, go round it or pay to cross. Paid for by: Leave a hazard zone (ability).
- Infantry (can hit): Its strike kills a soldier outright, whatever their health or armour. Paid for by: Execute one kind of target (ability).
- Execute one kind of target (ability): Each kill leaves short-lived minions that keep fighting for it. Paid for by: Execute one kind of target (ability).
- Block abilities (ability): Shuts off enemy abilities for a time so the team can finish the target. Paid for by: Block abilities (ability).

#### Weaknesses

- Drop in from above (ability): The landing spot is marked for everyone beforehand, and what comes down is briefly exposed, so a waiting enemy can punish it.
- Leave a hazard zone (ability): The zone is fixed to the ground and shows its edge, so alert enemies simply walk round it; its value depends on placement.
- Execute one kind of target (ability): The strike works only on one kind of target and only up close; against anything else it is useless.
- Block abilities (ability): Leaves enemy weapons alone, so a target with a strong gun still fights back, and units with few abilities lose little.

#### Balance hints

Cost High, power 7 of 10, complexity 6 of 10, 3 keys.

#### Counterplay

- Watch for the tell: a carrier hovering overhead, smoke or a marked pad shows where the arrival will be, so pre-aim it, put splash on it or wait beside it.
- Shoot the delivery if you can: bring it down on the way and what it carries never lands.
- Step out or go round: the zone is fixed to the ground and shows its edge, so leaving it ends the harm.
- Shoot it before it strikes: turn the whole group's fire on it the moment it shows itself, so it never gets its chance.
- Keep your distance from the blocker: the block has to land on you first.

#### Inspiration

- Patterns: `drop-in-from-above`, `leave-hazard-zone`, `execute-target`, `block-abilities`
- Source units: `generals.usa-air-force.combat-chinook`, `iron-harvest.usonia.william-mason`
