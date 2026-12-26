# Sample cards

Twelve units, straight out of the card generator: nothing on them was put together by hand. Each one is what the
rules make of one seed: a card, with the parts of the [workshop](workshop-rules.md) on it. Read them to judge whether
the units feel right.

Every weight, count and point behind these cards is a starting value. They will change as the rules are tuned,
and so will the units.

Roll your own: `npm run roll -- --seed <any text>`. Add `--flavour soviet`, `--tier t2`, `--class walker`, `--role scout`, `--spice 4` or `--parts 8` to steer it,
and `--count 5` for five at once.

Rolled on data version `62491cf5e10995cd88804130863a4df671e4ecb88451e5d1d8a3163be7e26f71` with generator version 0.5.0.

Spice runs from 1 (grounded: common parts that fit the flavour) to 5 (wild: rare mixes).

## The three flavours at each tier

Spice 2 at tier 1 and spice 3 at tiers 2 and 3. The flavour and the tier were chosen; the dice chose the rest. Each unit
has five extra parts, as many as it gets when nobody chooses.

### Bellows-12

A small Soviet powered suit that hunts aircraft with a flamethrower, a charge launcher and a shoulder flak gun. The drone pad goes ahead and looks, so Piston Relay (Space) knows where to land.

*A small Soviet soldier: Deploy into a sensor post that keeps showing hidden enemies around you while you stay put; pack up to move.*

Infantry · T1 · Soviets · role: Anti-air, Scout / recon (also), Anti-armour (also) · spice 2 · seed `soviet-t1-6~1`

#### Body

- Moves: On foot (Strafe), Slow speed; Deploy / anchor, Amphibious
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
- Backpack: **Anchor cable**. Fires a hook into the nearest wall by itself when you fall or get pushed. In a fight: someone can cut the cable. Costs: +5% price.
- Boots: **Spring heels**. Jump from a roof and you bounce back up from whoever you land on. In a fight: you land hard when nobody is there. Costs: +5% price.
- Belt: **Folding tripod**. Stand still for a second and the gun hits further and tighter. In a fight: you can only turn a quarter circle. Costs: +5% price, 5% slower.
- All parts together: +35% price, 10% slower.

#### How the parts work together

- The drone pad goes ahead and looks, so Piston Relay (Space) knows where to land.
- The charges cover the ground around you while the flamethrower needs your attention.
- Piston Relay (Space) shows you where they are, and the shoulder flak gun only needs a clear line.
- Whoever rushes you while you use the folding tripod gets thrown back by the spring heels.

#### One fight

1. Let the anchor cable carry you in before they can set up.
2. Open up with the flamethrower and keep it on them.
3. Then use Piston Relay (Space) so everyone sees what is left.
4. Leave on the spring heels, before they reload.

#### At the first rank, choose one

- Belt: **Flare belt**. A flare drops where you were hit from and lights up the shooter. In a fight: it lights you up as well. Costs: +5% price.
- Helmet: **Loud radio**. What you look at while you kneel shows on the team's map. In a fight: enemies close by hear the radio. Costs: +5% price.

#### What it cannot do

- Its reach is short. Stay two houses away.
- It is slow. Make it come to you, then go around.
- Nothing on it stops a hit. Whoever shoots first wins.

#### Abilities

- **Piston Relay** (signature): Deploy, Short cooldown, key Space. Deploy into a sensor post that keeps showing hidden enemies around you while you stay put; pack up to move.

#### Team play

Spotter: The scanner finds targets for snipers, artillery and called strikes beyond their own sight.

#### How it plays

- As the player: Scan when your team needs eyes: before a push, when a flank has gone quiet, or when a hidden enemy is about.
- Facing it: A visible pulse or sweeping ring and a sound tell you that you have been revealed; you have a few seconds before the enemy team reacts.
- For teammates: The scan is the team's answer to enemies that hide, so act on it while it shows them.
- What others see: A team-coloured pulse or sweep shows the scan going out, visible to both teams.
- Controls: LMB Flamethrower, RMB Explosives, Space Piston Relay

#### Strong against

- Stealth (sensor): Stealthy units are shown to the whole team for as long as the reveal lasts.
- Cloak (ability): Cloaked units inside the scan are uncovered for the team.
- Burrow or submerge (ability): Burrowed or submerged units inside the scan are uncovered for the team.
- Shroud an area (ability): A scan lights up what hides under a shroud field, at least for a moment.
- Organic (nature): Its weapons deal damage that works well on this kind of unit.

#### Countered by

- Fast or more (speed): Fast units are out of the scanned area before the team can act on what it showed.
- Heavy or more (armour): A head-on armoured push does not rely on hiding, so the scan has little to uncover.
- Kinetic (damage): This kind of damage works well against this unit's armour, shields or body.
- Explosive (damage): This kind of damage works well against this unit's armour, shields or body.
- Fire (damage): This kind of damage works well against this unit's armour, shields or body.

#### Strengths

- Scout / recon (role): Finds hidden enemies and targets for the team beyond its own sight. Paid for by: Reveal an area (ability).
- Lingering zone (weapon trait): Ground you hit stays dangerous, forcing enemies to go another way. Paid for by: Lingering zone (weapon trait).

#### Weaknesses

- Reveal an area (ability): Information only: the scan deals no damage, so it is wasted unless the team acts on it.
- Unarmoured (armour): One mistake out in the open is often your last.
- Lingering zone (weapon trait): Patient enemies simply wait it out and lose very little.
- Short (range): Closing in to fire means longer guns get the first shots.

#### Balance hints

Cost Low, power 2 of 10, complexity 3 of 10, 2 keys. Without its parts: cost Very low, power 1.

#### Counterplay

- A scan does no damage by itself: get into hard cover or move before their team can act on it.
- Hunt the unit that scans: with it gone, their team gets no new scans.

#### Inspiration

- Patterns: `reveal-area`
- Source units: `ra1.allied.spy`, `sc2.protoss.oracle`

### Piston

A large Soviet breakthrough walking tank with a laser, a repair arm and a chest machine gun. Everything near you gets heavy: people wade, shells drop short, fliers sink.

*A large Soviet walker: The unit and its nearby allies strike back at melee attackers, so the whole group is costly to brawl with.*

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

- Boar Mantle keeps you alive while the laser keeps you busy.
- The spare plates take the hits on the way in, so the weight gets there.
- The repair arm gives you back what you lose, and Boar Mantle needs exactly that time.
- The weight keeps them from backing away while the chest machine gun gets close.

#### One fight

1. Find them with the drone pad before they find you.
2. Open up with the laser and keep it on them.
3. Then use Boar Mantle at the moment they all shoot back.
4. Throw them off with Boar Mantle and back away.

#### At the first rank, choose one

- Shoulders: **Spark fence**. Anyone who touches your flanks gets a shock and stumbles. In a fight: it drains while you stand in water or rain. Costs: +10% price.
- Inside: **Hidden hatch**. When the hull dies you get out on the far side, unseen. In a fight: you are on foot with a pistol. Costs: +5% price.

#### Abilities

- **Boar Mantle** (signature): Triggered. The unit and its nearby allies strike back at melee attackers, so the whole group is costly to brawl with.
- **Pull a target**: Channel, Medium cooldown, key R. Dropping a lifted target over water, a ledge or onto other enemies deals heavy damage to it and to whatever it lands on.
- **Draw fire**: Active, Medium cooldown, key Shift. Tie yourself to one teammate close by for a few seconds: half of the damage they would take lands on you instead. The link snaps if you move too far apart.

#### Team play

Protector: Its team uses it as a bodyguard against dives: melee units and flankers who attack it up close pay for it.

#### How it plays

- As the player: There is no key to press: you strike back automatically when enemies attack you up close, so brawlers take a risk. Your pull rewards aim and timing: grab the enemy that is standing out of position. Press Shift when a teammate is in trouble: for a few seconds the fire meant for them hurts them less or comes to you.
- Facing it: Attacking it can backfire: it answers some attacks at once, so watch what your first hit sets off. While it has you, you can't fire. A short yank ends by itself; if it drags on, hold F to struggle free and call for help.
- For teammates: Cover it against the attacks it can't answer.
- What others see: When it answers an attack, both teams see and hear it, so they know who was caught and why.
- Controls: Driver / pilot: LMB Laser, R Pull a target, Shift Draw fire · Gunner: LMB Repair tool

#### Strong against

- Short or less (range): Melee and short-range attackers have to come close to it, where attacking it can backfire.
- Artillery / siege (role): Artillery hiding behind its front line is dragged into brawling range.
- Marksman / overwatch (role): Snipers holding a far sightline are pulled off it.
- Tank / ground vehicle (class): Lone vehicles are pulled out of the fight, away from their escort.
- Medium (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Long or more (range): Long-range attackers can wait at a distance and strike when it has no answer.
- Heavy (armour): Tough attackers can take whatever it strikes back with and fight on.
- Fast or more (speed): Quick targets sidestep the grab and close in while it is on cooldown.
- Splash (weapon trait): A blast that catches both ends of the link hurts it twice.
- Knockback (weapon trait): A shove that drives the two apart breaks the link.

#### Strengths

- Strike back when hit (ability): It can strike back at enemies who attack it up close, so brawlers and flankers take a real risk. Paid for by: Strike back when hit (ability).
- Pull a target (ability): Grabs one enemy and pulls it out of its group into your team's guns, and it can't fire while held. Paid for by: Pull a target (ability).
- Draw fire (ability): The teammate on its link takes about half as much damage, which can save them from a burst. Paid for by: Draw fire (ability).
- Long (sight): You spot danger far off screen and give your team early warning. Paid for by: Long (sight).

#### Weaknesses

- Strike back when hit (ability): It answers only attacks from close by; anything firing from far off hits it freely.
- Pull a target (ability): One target at a time; it stands still and holds fire while it pulls, and a missed grab leaves it waiting.
- Draw fire (ability): It pays for a teammate's mistakes, and moving apart breaks the link.
- Long (sight): Your team leans on your eyes, so losing you blinds them.

#### Balance hints

Cost Very high, power 7 of 10, complexity 7 of 10, 3 keys. Without its parts: cost Medium, power 5.

#### Counterplay

- Test it before you commit: see how it answers an attack, then strike from where or when it can't.
- Dodge the grab or break line of sight before the pull starts; it is easy to see and often loud.
- Wait it out: it lasts only a few seconds, so step out of reach or hold your fire, then pick your targets again.

#### Inspiration

- Patterns: `retaliate-on-hit`, `pull-target`, `draw-fire`
- Source units: `hw1.arbiter.arbiter`, `tempest-rising.veti.thunderhead`, `tempest-rising.veti.vimana`

### Girder

A huge Soviet walking fortress that hunts armour with a machine gun, a rocket rack and a rear autocannon. Elk Bind (Q) holds a target still, so the machine gun can't miss.

*A huge Soviet walker: Frostbitten targets can't heal, and any whose health drops below a threshold shatters outright.*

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

- Elk Bind (Q) holds a target still, so the machine gun can't miss.
- The second head shows you where they are, and the rockets only need a clear line.
- The rear autocannon slows them down just enough for Elk Bind (Q) to hit.
- The probe arm finds them first, and the machine gun reaches them behind a wall.

#### One fight

1. Find them with the probe arm before they find you.
2. Pick the wall, not the enemy, and let the machine gun do the corner.
3. Then use Elk Bind (Q): whoever is caught stays where they are.
4. Leave the rockets between you and them.

#### At the first rank, choose one

- Back: **Heat pack**. Stores the heat of your gun and lets it out in your next melee hit. In a fight: full packs burn you slowly. Costs: +5% price.
- Head: **Drone pad**. A small drone circles you and points at the nearest hidden enemy. In a fight: one stray shot takes it down for twenty seconds. Costs: +10% price.

#### What it cannot do

- Once it is in, it can't get out: cut it off.

#### Abilities

- **Elk Bind** (signature): Active, Medium cooldown, key Q. Frostbitten targets can't heal, and any whose health drops below a threshold shatters outright.
- **Draw fire**: Active, Medium cooldown, key R. On R, enemies in a wide ring around you hit more softly for a few seconds, whoever they shoot at, and automatic guns turn on you.
- **Fire twice and risk a jam**: Passive. Early shots can jam a gun of yours, and the jam stays until you stand still for a moment and clear it, so you choose when to be helpless.
- **Bond with one partner**: Active, Long cooldown, key Shift, Commander seat. Your shots put a mark on an enemy and so do your chosen partner's. When both marks sit on the same enemy, they go off together for a big extra hit.

#### Team play

Swarm: Call out who is set up and hit that target together: a set-up that nobody follows up soon wears off.

#### How it plays

- As the player: It takes two steps: first an enemy is set up, then a hit cashes it in. Time the second step with your team so that no set-up is wasted. Press R when a teammate is in trouble: for a few seconds the fire meant for them hurts them less or comes to you. Fire, then press again before the gun is ready: the second shot comes at once, and each time you do this the gun may jam. While no one in your bond has fallen, each of you can be worth much more, so watch a partner's health as closely as your own.
- Facing it: Frost, sparks or another mark on your unit means that you are being set up: break contact and get into cover before it pays off for them.
- For teammates: Cover whoever sets the enemy up, and be ready to strike before it wears off.
- What others see: The set-up shows on the target, such as frost that spreads or sparks that grow, and the moment it pays off comes with a loud crack.
- Controls: Driver / pilot: LMB Machine gun, Q Elk Bind, R Draw fire · Gunner: LMB Rockets · Commander: Shift Bond with one partner

#### Strong against

- Artillery / siege (role): A cold setup and a heavy hit take out artillery, stopping a siege gun before it reaches the defences.
- Frontline assault (role): Enemies who push in close lose part of their punch as soon as they are inside the ring.
- Deploy a turret (ability): Automatic turrets have to turn on it, and they hit more softly too.
- Light or less (armour): Two shots at once bring a lightly built enemy down before it can get away.
- Fast or more (speed): A quick enemy shows itself only for a moment, and two shots fit into that moment.

#### Countered by

- Aircraft (class): Fliers are hard to catch in its cold combo, and can attack it from above.
- Long or more (range): Long-range weapons can pick it off from a distance before its cold combo comes off.
- Deal damage as a share of health (ability): Damage that takes a share of its health makes soaking up fire a bad bargain.
- Heavy or more (armour): Thick armour outlasts the double shot, so the fight runs long and every further early shot can jam its gun.
- A shield that absorbs damage (ability): A raised shield takes both shots, and only the risk of the jam is left.

#### Strengths

- Set up the big hit (ability): Stops frostbitten enemies from healing and finishes off any that fall low, so wounded targets can't escape to recover. Paid for by: Set up the big hit (ability).
- Draw fire (ability): For a few seconds it takes the heat off its teammates, who can shoot, heal or get away. Paid for by: Draw fire (ability).
- Fire twice and risk a jam (ability): Gets two shots out almost at once, so it can end a duel before the answer comes. Paid for by: Fire twice and risk a jam (ability).
- Bond with one partner (ability): When its partner shoots at the same enemy, their marks go off together and take a big bite out of it. Paid for by: Bond with one partner (ability).

#### Weaknesses

- Set up the big hit (ability): Does nothing to a healthy target by itself, so teammates must bring it low before the threshold matters.
- Draw fire (ability): It asks to be shot at, and afterwards it has to recharge while the enemies are still close.
- Fire twice and risk a jam (ability): An early shot can jam its gun and leave it silent in the middle of a fight.
- Bond with one partner (ability): Everything hangs on one other life: when the partner falls, the bonus goes too.

#### Balance hints

Cost Very high, power 8 of 10, complexity 10 of 10, 4 keys. Without its parts: cost Very high, power 7.

#### Counterplay

- Break contact early: in cover or out of reach, nothing more builds up on you.
- Stop whoever sets your team up: without the set-up, the big hit never comes.
- Wait it out: it lasts only a few seconds, so step out of reach or hold your fire, then pick your targets again.
- Push the moment it jams: smoke at the barrel and a dead click tell you that it has less to shoot back with.
- Bring down one of those who share the bond and leave the rest for later: the bonus ends the moment any one of them falls.

#### Inspiration

- Patterns: `freeze-and-shatter`, `draw-fire`, `double-tap-jam`, `bond-with-partner`
- Source units: `ra3.allied.cryocopter`, `tempest-rising.dynasty.voltaic-tank`

### Nimbus R1

A large Allied scouting carrier with a long rifle, a laser and a rocket rack. With Meridian Convoy your friends stay near, and the long rifle pays them back.

*A large Allied vehicle: Hitch a teammate's slow field gun or crippled vehicle behind you and drag it into position*

Tank / ground vehicle · T1 · Allies · role: Scout / recon, Anti-armour (also) · spice 2 · seed `allied-t1-7~1`

#### Body

- Moves: Wheels (Steer), Medium speed
- Body: Troop carrier, Large; Crewed machine; Open
- Armour: Light (Directional armour)
- Sensors: Long sight
- Crew: Solo
- On death: Bail out; resource: Energy pool

#### Weapons

- Main: Sniper, Armour-piercing damage, Hitscan, Long range, Free aim mount; hits Infantry, Ground vehicles, Low air; fired from the Driver / pilot seat
- Second: Laser, Energy damage, Beam, Medium range, Radial mount; hits Infantry, Ground vehicles, Low air, Structures; traits: Minimum range; fired from the Driver / pilot seat

#### Parts

- Main gun: **Marks what it hits**. Whatever you hit glows for your team for three seconds. In a fight: it does a little less damage by itself.
- Front: **Glare lamps**. Whoever you shine on shows up for your whole team, and can't see past the light. In a fight: the light gives you away at any distance. Costs: +5% price.
- Sides: **Grab rails**. Up to three teammates on foot can hang on and shoot from there. In a fight: they fall off when you are hit hard. Costs: +5% price.
- Rear: **Rocket rack** (fires by itself). Throws a volley over your roof at every target you hit three times in a row. In a fight: nothing happens until you land the third hit. Costs: +15% price, 5% slower.
- Running gear: **Spiked treads**. Anything you roll over keeps limping for a while. In a fight: they tear up the ground, so your path stays visible. Costs: +5% price, 5% slower.
- Inside: **Belly hatch**. Teammates can enter and leave through the floor, out of sight. In a fight: a mine under the hatch hurts twice as much. Costs: +5% price.
- All parts together: +35% price, 10% slower.

#### How the parts work together

- With Meridian Convoy your friends stay near, and the long rifle pays them back.
- The glare lamps show you where they are, and the laser only needs a clear line.
- The long rifle sees further than you do, and the rocket rack uses every metre of it.
- The spiked treads slow them down just enough for the laser to hit.

#### One fight

1. Find them with the glare lamps before they find you.
2. Open up with the long rifle and keep it on them.
3. Then use Meridian Convoy so the others can go in with you.
4. Leave on Meridian Convoy, before they reload.

#### At the first rank, choose one

- Sides: **Folding outriggers**. Stand still and they drop: the gun stops kicking and hits a fifth harder. In a fight: it takes a moment to pull them in again. Costs: +5% price, 5% slower.
- Roof: **Loudspeaker**. Teammates close by reload faster as long as you keep firing. In a fight: your position shows on the enemy map while it plays. Costs: +5% price.

#### What it cannot do

- Nothing on it stops a hit. Whoever shoots first wins.

#### Abilities

- **Meridian Convoy** (signature): Passive. Hitch a teammate's slow field gun or crippled vehicle behind you and drag it into position; the towed teammate can't drive until unhitched.
- **A weapon that runs on energy**: Toggle / mode switch, Spammable cooldown, key R. Its energy weapon drains the bar while it runs, and holding the fire button makes it hit harder at twice the drain.

#### Team play

Carry: Ping the driver when you need moving, meet it after a respawn, and agree where it should set you down.

#### How it plays

- As the player: Your skill is routing and timing: a safe path, and a drop that lands with your team's push. Your energy attack is paid from the same bar as your other abilities, so spend it only where it counts.
- Facing it: Watch where it is heading: it is bringing teammates that way, so you know what is coming.
- For teammates: Escorts keep anti-armour off the carrier, and the carrier repays them by pulling hurt teammates out of fights.
- What others see: Any riders show as seat pips on its nameplate, with their class icons for the carrier's own team.
- Controls: LMB Sniper, RMB Laser, R A weapon that runs on energy

#### Strong against

- Structures (target): Can move teammates past turrets and fixed defences and set them down behind them.
- Medium (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Anti-armour (role): A loaded carrier is a prize: killing it leaves whoever it was moving stranded right there.
- Splash (weapon trait): Splash catches it and the teammates beside it as it lets them go.
- Burn energy (ability): Burning the bar takes its energy attack and its other abilities away in one go.
- Fast or more (speed): Fast enemies can break off, wait until the bar is empty and come back.
- Heavy or more (armour): Thick armour can outlast one full bar, and then its strongest attack is gone.

#### Strengths

- Garrison or transport (ability): Drags a slow teammate's gun or a crippled vehicle into place far faster than it could move itself. Paid for by: Garrison or transport (ability).
- Energy pool (resource): Never has to reload or look for ammo: as long as there is energy in the bar, it keeps firing. Paid for by: Energy pool (resource).

#### Weaknesses

- Garrison or transport (ability): While towing it is slow and turns badly, and the towed teammate can't move on their own.
- Energy pool (resource): Firing eats the energy that its other abilities need, and when the bar is empty the weapon goes quiet.
- Large (size): Stray shots that would miss a smaller body tend to find you.
- Light (armour): Drawn out shootouts rarely end well for you.

#### Balance hints

Cost Medium, power 4 of 10, complexity 2 of 10, 2 keys. Without its parts: cost Low, power 3.

#### Counterplay

- Catch it loaded: kill it while it is moving teammates, before it gets them where they are going.
- Cover the drop: teammates are easiest to hit just as it lets them go, so have splash and pre-aimed fire ready there.
- Watch its energy bar and wait it out: once the bar is empty its strongest attack is gone, and so are its other abilities.

#### Inspiration

- Patterns: `carry-passengers`, `fuel-weapon-with-energy`
- Source units: `mechwarrior.clan.dire-wolf`, `sc2.protoss.warp-prism`, `sc2.zerg.overlord`

### Sleetlight R7

An Allied powered suit that hunts aircraft with a long rifle, a rifle and a backpack mortar. You pull yourself along with a harpoon: slow to start, very fast in a straight line.

*A medium Allied soldier: A thrown hook drags the first enemy it hits back to you, with light damage and a short moment of helplessness.*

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
- Chest: **Dead man's vest**. When you go down, a charge rolls away from you and goes off. In a fight: it makes no difference between sides. Costs: +5% price.
- Shoulders: **Leaf cape**. Lie down for two seconds and you are hard to see beyond a few metres. In a fight: any shot ends it. Costs: +5% price.
- Backpack: **Backpack mortar** (fires by itself). Unfolds over your shoulder when you kneel, and covers you. In a fight: only while you kneel. Costs: +15% price, 5% slower.
- Boots: **Slide pads**. Let go of the keys while you run and you slide behind the next cover. In a fight: you can't stop halfway. Costs: +5% price.
- Belt: **Flare belt**. A flare drops where you were hit from and lights up the shooter. In a fight: it lights you up as well. Costs: +5% price.
- Breaks a rule: **Moves by cable**. You pull yourself along with a harpoon: slow to start, very fast in a straight line. In a fight: without a wall to hook, you are stuck. Costs: +10% price.
- All parts together: +45% price, 5% slower.

#### How the parts work together

- Parhelion Bind (Q) keeps them from backing away while the harpoon gets close.
- The long rifle shows you where they are, and the rifle only needs a clear line.
- Whoever rushes you while you use the backpack mortar gets thrown back by Parhelion Bind (Q).
- The slide pads get you there before they turn around, and up close the dead man's vest wins.

#### One fight

1. Get close behind the slide pads before anyone looks your way.
2. Open up with the long rifle and keep it on them.
3. Then use Parhelion Bind (Q): whoever is caught stays where they are.
4. Leave behind the leaf cape.

#### At the first rank, choose one

- Chest: **Folding gun shield**. Stand still for a second and two plates fold out in front of you. In a fight: your back stays bare, and the plates fold in when you move. Costs: +5% price, 5% slower.
- Shoulders: **Shoulder plates**. Turn a shoulder to a shot and it takes half. In a fight: you aim worse while you do. Costs: +5% price, 5% slower.

#### What it cannot do

- It does nothing for its team, so catch it when the team is far away.

#### Abilities

- **Parhelion Bind** (signature): Channel, Long cooldown, key Q. A thrown hook drags the first enemy it hits back to you, with light damage and a short moment of helplessness.
- **Upgrade in the field**: Active, Medium cooldown, key R. Parts are sold only at a few neutral benches around the map, so getting stronger means going to a place the enemy can watch or hold.
- **A shield that absorbs damage**: Triggered. No key: the first damage taken raises a barrier that soaks that hit and more for a couple of seconds, and it then needs a long recharge.

#### Team play

Setup and finisher: Wait where the target ends up, with something that can finish it, such as a heavy tank or a mind-controller.

#### How it plays

- As the player: Your pull rewards aim and timing: grab the enemy that is standing out of position. You earn money by fighting, and instead of saving it all for your next unit you can spend some on the one you are in. No key: the shield rises by itself when damage lands, so stay out of stray fire until you mean to take a real fight.
- Facing it: The grab shows and sounds: sidestep it, break line of sight or duck behind cover before it takes hold. While it has you, you can't fire. A short yank ends by itself; if it drags on, hold F to struggle free and call for help.
- For teammates: Guard the puller while it holds: a stun or a kill ends the pull at once.
- What others see: A line drawn from puller to target, and sounds both teams hear when it fires and when it hits.
- Controls: LMB Sniper, RMB Small arms, Q Parhelion Bind, R Upgrade in the field

#### Strong against

- Artillery / siege (role): Artillery hiding behind its front line is dragged into brawling range.
- Marksman / overwatch (role): Snipers holding a far sightline are pulled off it.
- Tank / ground vehicle (class): Lone vehicles are pulled out of the fight, away from their escort.
- Medium (armour): Its weapons deal damage that is strong against this armour.
- Heavy (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Fast or more (speed): Quick targets sidestep the grab and close in while it is on cooldown.
- Long or more (range): Long-range fire hits the puller from beyond the reach of its pull.
- Raider / flanker (role): Fast flankers catch it at the pad or mid-fitting, while it is still a stock unit that can't move.
- Infiltrator / saboteur (role): Saboteurs take or shut down the spot or building where it buys its upgrades.
- Shield-breaker (weapon trait): Weapons made to break shields strip the barrier in a fraction of the time.

#### Strengths

- Pull a target (ability): Grabs one enemy and pulls it out of its group into your team's guns, and it can't fire while held. Paid for by: Pull a target (ability).
- Upgrade in the field (ability): Re-arms or hardens itself mid-life to answer what the enemy fields, without buying a new unit. Paid for by: Upgrade in the field (ability).
- A shield that absorbs damage (ability): A short shield takes damage in place of health, so a burst meant to kill can be soaked. Paid for by: A shield that absorbs damage (ability).
- Jetpack / wings (movement): Walls that hold others back are a short hop for you. Paid for by: Jetpack / wings (movement).

#### Weaknesses

- Pull a target (ability): One target at a time; it stands still and holds fire while it pulls, and a missed grab leaves it waiting.
- Upgrade in the field (ability): Stock, it lacks the part it is meant to buy; fitting costs money and seconds of standing still, and every part is lost when it dies.
- A shield that absorbs damage (ability): The shield holds only so much for only so long, and while it recharges there is nothing in the way.
- Jetpack / wings (movement): In mid hop there is nothing at all to hide behind.

#### Balance hints

Cost High, power 8 of 10, complexity 4 of 10, 3 keys. Without its parts: cost Medium, power 6.

#### Counterplay

- Dodge the grab or break line of sight before the pull starts; it is easy to see and often loud.
- Stay beyond its reach, where it can't grab you at all.
- Read the part: what the unit bought shows on the model, so fight it with what its choice left out.
- Stop firing into it: a shield holds only so much for only so long, so wait it out and spend your burst once it is gone.

#### Inspiration

- Patterns: `pull-target`, `upgrade-in-field`, `raise-shield`
- Source units: `hw1.brute-chieftain.brute-chieftain`, `ra2.yuri.magnetron`, `sc2.zerg.viper`

### Meridian L2

A huge Allied support spider walker with a set of blades, a laser and a rear freeze ray. A copy of you repeats everything you did three seconds ago. Enemies can't tell which is which.

*A huge Allied walker: On Q, shield yourself or a friend and strip stuns and some harmful effects; when the shield is lost it bursts and hurts enemies close by.*

Walker / mech · T3 · Allies · role: Support · spice 3 · seed `allied-t3-17~1`

#### Body

- Moves: Many legs (Pivot (tank controls)), Medium speed; Climb, Amphibious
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
- Chest: **Battering knee**. Walk into a wall or a hull and it gives way. In a fight: you stop for a moment after each kick. Costs: +5% price.
- Shoulders: **Shoulder plates**. Turn a shoulder to a shot and it takes half. In a fight: you aim worse while you do. Costs: +5% price, 5% slower.
- Back: **Rear freeze ray** (fires by itself). A small turret that watches your back and shoots at chasers. In a fight: it only turns through the rear half. Costs: +10% price, 5% slower.
- Legs and feet: **Spiked soles**. Anything you step over keeps limping for a while. In a fight: they tear up the ground, so your path stays visible. Costs: +5% price, 5% slower.
- Inside: **Step memory**. Along a path you walked before you go a third faster. In a fight: predictable: they can put a mine on it. Costs: +5% price.
- Breaks a rule: **Has a shadow**. A copy of you repeats everything you did three seconds ago. Enemies can't tell which is which. In a fight: the copy does no damage. Costs: +20% price.
- All parts together: +50% price, 15% slower.

#### How the parts work together

- Rime Bulwark (Q) takes the hits on the way in, so the shadow gets there.
- The blades need you close, and the step memory closes the gap.
- Wait until the rear freeze ray has a grip on them. Then use the laser.
- The battering knee shoves them together, right where the spiked soles hurt most.

#### One fight

1. Get close behind the shadow before anyone looks your way.
2. Go through them with the blades, not up to them.
3. Then use Rime Bulwark (Q) at the moment they all shoot back.
4. Leave on the step memory, before they reload.

#### At the first rank, choose one

- Chest: **Breaching teeth**. Bites holes into walls that the whole team can shoot and walk through. In a fight: useless against anything that moves. Costs: +10% price, 5% slower.
- Shoulders: **Spare plates**. Bolt themselves over the last hole after five quiet seconds. In a fight: four plates for a whole life. Costs: +5% price, 5% slower.

#### Abilities

- **Rime Bulwark** (signature): Active, Medium cooldown, key Q. On Q, shield yourself or a friend and strip stuns and some harmful effects; when the shield is lost it bursts and hurts enemies close by.
- **Resupply allies**: Active, Medium cooldown, key R. Give one teammate close by a fresh start: their gun is full and their abilities are ready again at once. After that you have to wait a long time before you can do it again.
- **Disable a machine**: Passive. Its hits heat an enemy vehicle to just below its limit, so the vehicle shuts down only if its own firing adds the rest. One that stops shooting in time stays safe.

#### Team play

Protector: Whoever is shielded can hold the front for a few seconds, so use that time to close in or to get out safely.

#### How it plays

- As the player: Press Q to raise the shield just before the big hit lands: too early and it is waited out or shot away, too late and it saves nothing. Press R to resupply teammates: they get back ammo and charges they have used up. Be in place with your team for the moment the enemy machine stops: that is when you can catch it or kill it.
- Facing it: A bright shell marks what is covered and cracks as it soaks your fire: hold your burst until it drops, or pour enough in to break it.
- For teammates: Say when the shield is ready and when it is recharging, so nobody leans on protection that is not there.
- What others see: A bright shell in team colour around whoever is covered, with cracks as it fills, a chime when it rises and a crack of glass when it falls.
- Controls: LMB Melee weapon, RMB Laser, Q Rime Bulwark, R Resupply allies

#### Strong against

- Melee (range): Attackers who crowd the shielded unit are caught when the shield bursts.
- Control (ability type): Putting the shield up strips stuns and some harmful effects off whoever gets it.
- Crewed machine (nature): Tanks, walkers and other crewed machines are crippled while the effect lasts.
- Uncrewed machine (nature): Drones, robots and turrets are machines through and through, and it works on them just the same.
- Transform (movement trait): A transforming machine is crippled in whichever form it is caught in.

#### Countered by

- Shield-breaker (weapon trait): Weapons made to break shields strip the shield in a fraction of the time.
- Damage over time (weapon trait): Lingering damage eats into the shield and goes on after it is gone.
- Raider / flanker (role): Fast flankers reach the giver before the gift is handed over.
- Marksman / overwatch (role): Picks off the teammate who got the gift before they can use it.
- Infantry (class): Soldiers are immune, so they can go straight for the disabler without fear of its effect.

#### Strengths

- A shield that absorbs damage (ability): Its shield cleans off stuns and some harmful effects, then bursts on enemies when it is lost. Paid for by: A shield that absorbs damage (ability).
- Resupply allies (ability): Can make one teammate ready to fire everything a second time, at the moment it counts. Paid for by: Resupply allies (ability).
- Disable a machine (ability): Heats enemy machines to the brink, so one that keeps on firing shuts itself down. Paid for by: Disable a machine (ability).

#### Weaknesses

- A shield that absorbs damage (ability): The shield holds only so much for only so long, and while it recharges there is nothing in the way.
- Resupply allies (ability): It helps one teammate once, and then you wait a long time for the next gift.
- Disable a machine (ability): A machine that holds its fire for a moment never shuts down, and the heat does nothing to soldiers.
- Melee (range): Landing a close blow means crossing all their fire first.

#### Balance hints

Cost Very high, power 7 of 10, complexity 4 of 10, 3 keys. Without its parts: cost Very high, power 5.

#### Counterplay

- Stop firing into it: a shield holds only so much for only so long, so wait it out and spend your burst once it is gone.
- Break it fast when you can: enough focused fire empties it before its time is up, and a weapon made to break shields does it sooner still.
- Kill the supplier or cut off its supplies, and the teammates it feeds soon run dry.
- Kill or drive off the disabler: it has to come within range of your machines to cripple them.

#### Inspiration

- Patterns: `raise-shield`, `resupply-allies`, `disable-machine`
- Source units: `sc2.protoss.immortal`

### Wisteria Mist

An Empire gun truck that holds ground with an autocannon, a repair arm and a rocket rack. The autocannon finds them first, and Heron Call (Q) reaches them behind a wall.

*A medium Empire vehicle: The drone does not fight: it widens its owner's sight, reveals stealthed units nearby*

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
- Roof: **Loudspeaker**. Teammates close by reload faster as long as you keep firing. In a fight: your position shows on the enemy map while it plays. Costs: +5% price.
- Front: **Glare lamps**. Whoever you shine on shows up for your whole team, and can't see past the light. In a fight: the light gives you away at any distance. Costs: +5% price.
- Sides: **Blast bricks**. Bricks blow outwards when a shell hits them. The shell fizzles, and anyone beside you is thrown back. In a fight: your own infantry should not walk next to you. Costs: +10% price, 5% slower.
- Rear: **Rocket rack** (fires by itself). Throws a volley over your roof at every target you hit three times in a row. In a fight: nothing happens until you land the third hit. Costs: +15% price, 5% slower.
- Running gear: **Spiked treads**. Anything you roll over keeps limping for a while. In a fight: they tear up the ground, so your path stays visible. Costs: +5% price, 5% slower.
- All parts together: +40% price, 15% slower.

#### How the parts work together

- The autocannon finds them first, and Heron Call (Q) reaches them behind a wall.
- The repair arm keeps the group standing while the loudspeaker gives it a reason to stay together.
- The rocket rack goes ahead and looks, so Heron Call (Q) knows where to land.
- The glare lamps slow them down just enough for the autocannon to hit.

#### One fight

1. Find them with the glare lamps before they find you.
2. Open up with the autocannon and keep it on them.
3. Then let Heron Call (Q) finish the work.
4. Throw them off with the blast bricks and back away.

#### At the first rank, choose one

- Roof: **Command antenna**. What you aim at is marked for everyone within earshot. In a fight: loses the mark as soon as you look away. Costs: +5% price.
- Front: **Dozer blade**. Drive into wrecks, crates and small units and they slide ahead of you as moving cover. In a fight: you can't shoot low over the blade while it is down. Costs: +10% price, 10% slower.

#### Abilities

- **Heron Call** (signature): Active, Short cooldown, key Q. The drone does not fight: it widens its owner's sight, reveals stealthed units nearby, or climbs above a chosen spot and marks enemies there for the team.
- **Earn veterancy**: Passive. At the top rank the main weapon is replaced by a stronger or different one, such as a cannon in place of a machine gun or a bolt that jumps between targets.

#### Team play

Setup and finisher: Move up with its drones or minions and follow up while they work, so the whole team gains.

#### How it plays

- As the player: Press Q to send out your drones or minions: they work apart from you and can be shot down. Fighting fills a rank bar; at each threshold you are promoted, two or three times at most in one life.
- Facing it: You can shoot its drones or minions, catch them with splash, or get out of their path, sight and reach.
- For teammates: Guard the unit itself: if it dies, its drones or minions usually go with it.
- What others see: Its drones or minions carry a team-coloured light and cast a shadow, so they read over terrain from above.
- Controls: Driver / pilot: LMB Autocannon, Q Heron Call · Gunner: LMB Repair tool

#### Strong against

- Infiltrator / saboteur (role): The scout drone reveals stealthed units around its owner, so infiltrators lose their cover.
- Medium (armour): Its weapons deal damage that is strong against this armour.
- Heavy (armour): Its weapons deal damage that is strong against this armour.
- Super-heavy (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Anti-air (role): Anti-air guns and flak can shoot down whatever it sends into the air.
- Splash (weapon trait): Area damage clears its drones or minions, several at once where they bunch up.
- EMP (weapon): EMP can destroy its drones or minions, and hacking can shut them off for a moment.
- Raider / flanker (role): A fast flanker can go straight for the unit itself, and its drones or minions usually fall when it dies.
- Marksman / overwatch (role): Long-range picks can bring a ranked unit down before it trades, putting everything it built up at risk.

#### Strengths

- Launch drones (ability): Its drone sees over walls and around corners and marks enemies for the team, so its side fights with better information. Paid for by: Launch drones (ability).
- Earn veterancy (ability): Grows tougher and deadlier with every rank it earns in a life, so a survivor becomes a real threat. Paid for by: Earn veterancy (ability).
- Autocannon (weapon): Ground or sky, you can hammer whatever shows up with it. Paid for by: Autocannon (weapon).
- Repair tool (weapon): Teammates who would have limped home stay in the fight. Paid for by: Repair tool (weapon).

#### Weaknesses

- Launch drones (ability): Its drones or minions can be shot down, usually fall if their owner dies, and take time or money to replace.
- Earn veterancy (ability): Starts each life as a stock unit and loses every rank on death, and its rank marks it as the target to focus.
- Autocannon (weapon): Darting targets step out of its shells before they arrive.
- Repair tool (weapon): It cannot hurt anyone, however badly you want it to.

#### Balance hints

Cost Low, power 6 of 10, complexity 4 of 10, 2 keys. Without its parts: cost Very low, power 5.

#### Counterplay

- Shoot its drones or minions: each has its own health, so steady fire brings it down.
- Use splash: area damage hits its drones or minions, and clears several at once where they bunch up.
- Focus the veteran: its rank is on show, and finishing it off for good erases everything it built up.

#### Inspiration

- Patterns: `launch-drones`, `earn-veterancy`
- Source units: `sc2.protoss.carrier`, `sc2.zerg.swarm-host`, `tempest-rising.gdf.drone-operator`

### Koi Grace

A small Empire powered suit that hunts armour with a cannon and side plasma guns. The field generator keeps you alive while Bamboo Veil (Q) keeps you busy.

*A small Empire walker: Pop a smoke cloud at your own position that stays where you laid it, to break contact or cover nearby allies.*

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
- Inside: **Trophy hooks**. Hang a piece of each kill on the hull. Every piece blocks one small hit. In a fight: you lose them all with the hull. Costs: +5% price.
- All parts together: +45% price, 20% slower.

#### How the parts work together

- The field generator keeps you alive while Bamboo Veil (Q) keeps you busy.
- The cannon finishes them off, and the trophy hooks turn each kill into something.
- The stomping soles buy you the extra second that Bamboo Veil (Q) needs.
- The side plasma guns cover the ground around you while Bamboo Veil (Q) needs your attention.

#### One fight

1. Go in front first and let the folding gun shield take what they throw.
2. Hold on until both barrels of the cannon are ready.
3. Then use Bamboo Veil (Q) and be gone from their screens.
4. Leave behind Bamboo Veil (Q).

#### At the first rank, choose one

- Inside: **Shell press**. Presses a heavy shell from every wreck you drive over. In a fight: holds two. The third is wasted. Costs: +5% price.
- Back: **Cable drum**. Unrolls a tripwire between you and the last corner. Wheels and legs get tangled in it. In a fight: one cable at a time. Costs: +5% price.

#### What it cannot do

- It sees no more than you do: come from the side.

#### Abilities

- **Bamboo Veil** (signature): Active, Long cooldown, key Q. Pop a smoke cloud at your own position that stays where you laid it, to break contact or cover nearby allies.
- **Build cover**: Active, Medium cooldown, key R. Sets up a low wall with an upper barrier that stops enemy shots from the front. Its team shoots out through it with a damage bonus; breaking the low base removes the whole wall.
- **Mark a target**: Channel, Medium cooldown, key Shift. Hold a beam on a target to paint it: teammates' guided weapons can lock on to it and all hits on it do more, but your own gun is silent meanwhile.

#### Team play

Bait and trap: Smoke can cover a revive or a wounded teammate's escape from enemy guns.

#### How it plays

- As the player: Use your smoke to shut out enemy guns while your team moves up, or to break off a losing fight. Press R to build: what you put up shapes where the fight happens. Tag an enemy your team is about to shoot: the mark pays off most when everyone hits it at once.
- Facing it: A cloud appears on the ground: you cannot see or aim at anything in or behind it, but you know where it is.
- For teammates: The smoke-layer screens a vehicle or an assault squad crossing a field of fire.
- What others see: From above, the cloud is drawn as a soft grey patch with a clear edge, so both teams can see its size.
- Controls: LMB Cannon, Q Bamboo Veil, R Build cover, Shift Mark a target

#### Strong against

- Long or more (range): Long-range shooters cannot pick targets in or behind the cloud.
- Marksman / overwatch (role): A marksman needs a clear line of sight to a target, which the cloud takes away.
- Small arms (weapon): Soldiers with only rifles and pistols struggle to get past what it puts up.
- Raider / flanker (role): What it puts up can close the side paths that flankers use, so they must come through the front.
- Heavy or more (armour): A tagged heavy target takes more from every hit, so a whole team can bring it down.

#### Countered by

- Splash (weapon trait): Area fire lands in the cloud without needing to see.
- Flamethrower (weapon): Flame weapons can fire into the cloud without seeing who is in it.
- Short (range): Units inside see enemies right beside them, so short-range fighters can hunt in the cloud.
- Artillery / siege (role): Artillery hits behind cover and breaks fortified positions from far away.
- Crush (movement trait): Heavy vehicles and mechs drive through low cover and barriers, crushing them.

#### Strengths

- Lay smoke (ability): Blocks sight across an area for a short time, so teammates can cross, retreat or revive unseen, or an enemy gun line is blinded. Paid for by: Lay smoke (ability).
- Build cover (ability): Puts up obstacles where the map has none, so its team holds ground and steers where the enemy can go. Paid for by: Build cover (ability).
- Mark a target (ability): Its beam lets teammates' guided weapons lock on and makes their hits count for more. Paid for by: Mark a target (ability).
- Overheat (weapon trait): You can hold the pressure on without stopping to reload. Paid for by: Overheat (weapon trait).

#### Weaknesses

- Lay smoke (ability): The cloud is no shield: fire aimed at the ground still lands, and enemies who walk in see what is right beside them.
- Build cover (ability): What it builds helps only where it is put, and enemies can go round it.
- Mark a target (ability): While painting it can't shoot and must keep its beam on one target, and the beam shows where it is.
- Overheat (weapon trait): Push too long and you stand there waiting for it to cool.

#### Balance hints

Cost Medium, power 4 of 10, complexity 4 of 10, 3 keys. Without its parts: cost Low, power 3.

#### Counterplay

- If someone hides in the cloud, fire blind into it with grenades, mortars or other area weapons; they need no line of sight.
- Walk into or round the cloud: units inside see whatever is right beside them, and a short-range fighter wins there.
- Go round it, or shell the position from afar: what it builds stays in one place.
- Break away and get into cover until the tag is gone, before the whole team can focus you.

#### Inspiration

- Patterns: `lay-smoke`, `build-cover`, `mark-target`
- Source units: `iron-harvest.polania.mocny`, `sc2.zerg.viper`

### Maple Grace

A large Empire raiding tank with a freeze ray, a plasma gun and a roof missile launcher. The freeze ray buys you the extra second that Willow Claim (Q) needs.

*A large Empire vehicle: Control lasts until the controller dies, one victim at a time, and taking a new one frees the old.*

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
- Rear: **Cable drum**. Unrolls a tripwire between you and the last corner. Wheels and legs get tangled in it. In a fight: one cable at a time. Costs: +5% price.
- Running gear: **Low suspension**. Stand still and the hull sinks: only the turret can be hit from the front. In a fight: getting up again takes a full second. Costs: +10% price.
- All parts together: +40% price, 10% slower.

#### How the parts work together

- The freeze ray buys you the extra second that Willow Claim (Q) needs.
- Willow Claim (Q) holds a target still, so the plasma gun can't miss.
- The low suspension hides the last stretch, so the ram prow starts at arm's length.
- The cable drum keeps them from backing away while the freeze ray gets close.

#### One fight

1. Get close behind the low suspension before anyone looks your way.
2. Hook the freeze ray onto someone and keep moving.
3. Then let Willow Claim (Q) finish the work.
4. Throw them off with the ram prow and back away.

#### At the first rank, choose one

- Sides: **Blast bricks**. Bricks blow outwards when a shell hits them. The shell fizzles, and anyone beside you is thrown back. In a fight: your own infantry should not walk next to you. Costs: +10% price, 5% slower.
- Front: **Glare lamps**. Whoever you shine on shows up for your whole team, and can't see past the light. In a fight: the light gives you away at any distance. Costs: +5% price.

#### Abilities

- **Willow Claim** (signature): Active, Long cooldown, key Q. Control lasts until the controller dies, one victim at a time, and taking a new one frees the old. On players it wears off after a few seconds; the lasting hold is only for things no player drives.
- **Merge two units into one**: Active, Short cooldown, key R. You join with a partner of a different kind: the new unit moves like one of you and fights like the other.
- **Launch drones**: Passive. It buys one drone that follows it until shot down. The drone can be a gun, scout or repair drone, is bought again when lost, and falls when its owner dies.

#### Team play

Setup and finisher: Escort the controller: pull or stun the enemy that it wants, and keep the rest of the crowd off it.

#### How it plays

- As the player: You turn enemies against their own side: your worth is what you take. Pick the moment: once you have changed you fight with a different job, so do it when your old job is done or going badly. There is no key: you buy one drone of a type at a depot or on the spawn screen, it follows you until it is shot down, and you buy it again.
- Facing it: Get out of the controller's reach, or burst it down before it takes you. Hold F to struggle free; the bar fills faster while your team hurts the controller. If your unit has a crew, you can also hold X to bail out and deny the gun. Break the line of fire and the frost stops building.
- For teammates: Attack while a captive fights for you: the enemy then has one of its own guns turned against it.
- What others see: A pulsing link line in the controller's colour from controller to victim, readable from above.
- Controls: LMB Cryo, RMB Plasma / energy bolt, Q Willow Claim, R Merge two units into one

#### Strong against

- Tank / ground vehicle (class): A heavy vehicle in the middle of its escort is the best prize: its gun turns on its own side.
- Heavy or more (armour): Armour does not stop the takeover, so the toughest units are as easy to take as the weakest.
- Structures (target): Its drones or minions help it against buildings and fixed defences, so it need not face them alone.
- Deploy a turret (ability): Its drones or minions can make a turret waste its fire on them.
- Medium (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Uncrewed machine (nature): Crewless machines cannot be mind-controlled, so they can hunt the controller freely.
- Aircraft (class): Fliers can stay out of its reach and pick off the controller.
- Long or more (range): Long-range fire can kill the controller from outside its reach.
- Splash (weapon trait): Units that join gather in one spot, so a single blast catches them together.
- Anti-air (role): Anti-air guns and flak can shoot down whatever it sends into the air.

#### Strengths

- Take control (ability): Turns an enemy's own weapon against its team for a few seconds, so the enemy's best gun becomes its problem. Paid for by: Take control (ability).
- Merge two units into one (ability): With a partner it can turn into a stronger unit with a new job once its old one is done. Paid for by: Merge two units into one (ability).
- Launch drones (ability): Its drones or minions can work round corners and soak a few shots, so one player can press two places at once. Paid for by: Launch drones (ability).
- Fast (speed): Fights that turn sour are easy to leave before they finish you. Paid for by: Fast (speed).

#### Weaknesses

- Take control (ability): Immune targets ignore it, and its death frees whatever it has taken.
- Merge two units into one (ability): It needs a partner and a few exposed seconds, and the new unit is one target where there were two.
- Launch drones (ability): Its drones or minions can be shot down, usually fall if their owner dies, and take time or money to replace.
- Fast (speed): Racing ahead of your team leaves you alone when trouble comes.

#### Balance hints

Cost Very high, power 7 of 10, complexity 6 of 10, 3 keys. Without its parts: cost High, power 6.

#### Counterplay

- Kill the controller: its death frees the victim at once.
- Stay out of the controller's range so it can't take you; if it does, struggle free.
- Strike during the change: for a few seconds the changing unit cannot fight back but can still be hurt, so pour fire on it before the new form is ready.
- Shoot its drones or minions: each has its own health, so steady fire brings it down.

#### Inspiration

- Patterns: `mind-control`, `merge-into-unit`, `launch-drones`
- Source units: `pa.shared.commander`, `ra2.yuri.mastermind`, `sc2.zerg.infestor`

## One wild card per flavour

Spice 5. The flavour was chosen, and something in the workshop: the first has eight parts, the second three extra guns
of which you fire two yourself, and the third seven parts that match as well as they can.

### Hail-3

A small Soviet spider drone that clears out soldiers with a set of blades, a paired machine gun, side tesla coils and a sting. You fold into a ball and roll over anything in the way.

*A small Soviet drone: Its own hazard, such as a fire wall or a firebomb, heals it while it works on enemies*

Drone / support · T3 · Soviets · role: Anti-infantry, Area denial (also) · spice 5 · seed `soviet-wild-7~2`

#### Body

- Moves: Many legs (Pivot (tank controls)), Medium speed; Deploy / anchor, Amphibious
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

- The roll makes the fight longer, and Rivet Claim gets better the longer it lasts.
- The burst motor gets you there before they turn around, and up close the blades win.
- The sting slows them down just enough for the paired machine gun to hit.
- The blinker lamp hides the last stretch, so the roll starts at arm's length.

#### One fight

1. Get close behind the blinker lamp before anyone looks your way.
2. Go through them with the blades, not up to them.
3. Then use Rivet Claim to stay in it.
4. Leave on the roll, before they reload.

#### At the first rank, choose one

- Rear: **Cable drum**. Unrolls a tripwire between you and the last corner. Wheels and legs get tangled in it. In a fight: one cable at a time. Costs: +5% price.
- Top: **Sun cells**. You mend slowly in the open and never under a roof. In a fight: the open is also where they shoot you. Costs: +5% price.

#### What it cannot do

- Its reach is short. Stay two houses away.
- It can't touch anything that flies.

#### Abilities

- **Rivet Claim** (signature): Passive. Its own hazard, such as a fire wall or a firebomb, heals it while it works on enemies, so dropping one at its feet is a heal and a barrier at once.
- **Leave a hazard zone**: Deploy, Short cooldown, key Space. Root yourself to flood the ground around you; the field stays strong while you stay put and fades slowly after you move or die. You cannot fire while planted.
- **Leap**: Active, Short cooldown, key R. Place a pad that throws anyone who steps on it over walls in the direction they move, teammates and enemies alike; it is loud and can be shot.
- **Spawn a decoy**: Active, Medium cooldown, key Shift. Make false copies of other units to pad a push or to stage an attack somewhere else.

#### Team play

Counter-pick: Let it take the harm that feeds it, and cover it against the attacks that don't.

#### How it plays

- As the player: Some harm heals you instead: know what feeds you, use it, and stay wary of everything else. Read where the enemy has to walk (a choke, a capture point, the lane behind a retreating tank) and cover it with your zone. Press R to get up, over or across what stands in your way. Make a fake when you need the enemy's eyes off you, and use that moment to flank or get away.
- Facing it: If what should hurt it heals it instead, sparks and a heal number show it, so take away what feeds it. Something is clinging to you: hold F to throw it off.
- For teammates: Push with it while it is healing, before the enemy finds a way to stop it.
- What others see: Gold or green sparks replace the usual effect when harm turns into healing, so enemies can see it.
- Controls: LMB Melee weapon, Space Leave a hazard zone, R Leap, Shift Spawn a decoy

#### Strong against

- Short or less (range): A unit that has to come close ends up in its hazard, which works against that unit and heals this one.
- Infantry (class): Soldiers cross a zone slowly and wear down fast inside it.
- Slow or less (speed): Slow units cannot get out of a zone before it has done its work.
- Marksman / overwatch (role): Gets up and over the ledges and cover that snipers rely on.
- Artillery / siege (role): Long guns pick targets far off, where a fake is hardest to tell from the real thing.

#### Countered by

- Long or more (range): Long-range units shoot it from outside its hazard, which cannot touch them there.
- Aircraft (class): Ground zones do not reach fliers, which can strike the caster from above.
- Heavy or more (armour): Heavy armour shrugs off most zone damage long enough to cross it or to reach the caster.
- Lay mines (ability): Mines and traps on the likely landing spots punish a predictable jump.
- Root / pin (weapon trait): A root holds it where it stands, so it can't jump away.

#### Strengths

- Heal from a harmful effect (ability): Some harm that would hurt or slow another unit gives it health back instead. Paid for by: Heal from a harmful effect (ability).
- Area denial (role): Denies ground: enemies must leave the zone, go round it or pay to cross. Paid for by: Leave a hazard zone (ability).
- Leap (ability): Its pad launches the whole team over walls and gaps, not just itself. Paid for by: Leap (ability).
- Spawn a decoy (ability): Its fakes draw fire and attention, so the enemy cannot be sure what is real. Paid for by: Spawn a decoy (ability).

#### Weaknesses

- Heal from a harmful effect (ability): Without its own hazard on the ground it heals nothing, and every other kind of harm hits it normally.
- Leave a hazard zone (ability): The zone is fixed to the ground and shows its edge, so alert enemies simply walk round it; its value depends on placement.
- Leap (ability): The pad stays where it was placed, anyone can use it, enemies included, and it can be shot.
- Spawn a decoy (ability): The fakes do little or no harm and break easily, so an enemy who checks them loses little.

#### Balance hints

Cost Very high, power 5 of 10, complexity 9 of 10, 3 keys. Without its parts: cost High, power 1.

#### Counterplay

- When you see it heal, take away what feeds it: stop that attack, or fight it somewhere else.
- Finish it in one sudden burst while it isn't healing, so its healing has no time to save it.
- Step out or go round: the zone is fixed to the ground and shows its edge, so leaving it ends the harm.
- Work out where it will land: step away, aim at the spot first, or put a mine or hazard on it.
- Test it with a few shots from far off, then move: a fake is frail and never answers like the real thing.

#### Inspiration

- Patterns: `heal-from-debuff`, `leave-hazard-zone`, `leap`, `spawn-decoy`
- Source units: `tempest-rising.dynasty.tempest-sphere`

### Aster A2

A small Allied support soldier with a laser, a missile launcher, an under-barrel freeze ray, a helmet sound cannon and a backpack tesla coil. You can never take more than one hit. Each kill gives you one more.

*A small Allied soldier: Sets a trap that holds instead of blowing up: the first enemy to touch it is rooted or slowed for a moment and takes light damage*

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

- Parhelion Ground (Q) makes the wrecks, and the last hit lives off them.
- Slowed by the laser, they can't get out of the way of Parhelion Ground (Q).
- The missiles see further than you do, and the shoulder camera uses every metre of it.
- The spike boots get you there before they turn around, and up close the dead man's vest wins.

#### One fight

1. Let the last hit carry you in before they can set up.
2. Open up with the laser and keep it on them.
3. Then use Parhelion Ground (Q) to make that ground yours.
4. Leave on the spike boots, before they reload.

#### At the first rank, choose one

- Backpack: **Shell carrier**. Stand next to a teammate's gun and it reloads twice as fast. In a fight: it goes off when you burn. Costs: +5% price, 5% slower.
- Shoulders: **Forearm shield**. Raise your arm while you run and bullets from the front glance off. In a fight: you can't shoot with that arm up. Costs: +5% price, 5% slower.

#### What it cannot do

- Nothing on it stops a hit. Whoever shoots first wins.
- It does nothing for its team, so catch it when the team is far away.

#### Abilities

- **Parhelion Ground** (signature): Active, Long cooldown, key Q. Sets a trap that holds instead of blowing up: the first enemy to touch it is rooted or slowed for a moment and takes light damage, and the owner gets a ping. It can freeze its victim instead, and then the next heavy hit breaks the ice for extra damage. One or two at a time, recharging on a cooldown; enemies can shoot an unsprung trap from a safe distance.
- **Resupply allies**: Active, Medium cooldown, key R. Drop a crate or pack that lies on the ground for a while and refills everyone standing near it.
- **Drop in from above**: Triggered. Each time you respawn you may drop onto any spot your team can see instead of the base, in exchange for a longer wait.

#### Team play

Setup and finisher: The planter's team guards the minefield with guns, funnels enemies with cover or wire, and pings the routes the enemy uses.

#### How it plays

- As the player: The skill is reading the map: which roads, doors and side paths the enemy has to use. Pair mines with wire or walls that funnel enemies into them, and with a teammate's guns covering the field. Press R to resupply teammates: they get back ammo and charges they have used up. You pick where the drop comes down, and it skips the long walk from base, the front line and the defences on the way.
- Facing it: You can't see an enemy mine until someone reveals it: a detector, a scan, a scout's mark, or coming very close, where it shows a faint glint just ahead of you. A revealed mine is marked for your whole team. Right now you can stop and scan, fire at suspect ground, call an engineer to sweep it with the repair tool, or take another route.
- For teammates: When a mine goes off, move in at once, while the enemy is hurt or held.
- What others see: Planting: a short hatch or digging animation and sound, then an arming ring, and a soft beep when it arms that only the planter's team hears.
- Controls: LMB Laser, RMB Guided missiles, Q Parhelion Ground, R Resupply allies

#### Strong against

- Infiltrator / saboteur (role): Mines at doors and side paths catch saboteurs and sneaking flankers, cloaked ones included.
- Logistics (role): Harvesters and supply runs follow set routes, so a mined route or resource field catches them.
- Artillery / siege (role): Its drop can come down behind the front, beside artillery and other long-range units that can't defend themselves up close.
- Structures (target): Comes down inside a base or on a roof, past walls and fixed defences that guard the ground approach.
- Medium (armour): Its weapons deal damage that is strong against this armour.

#### Countered by

- Aircraft (class): Fliers never touch ground mines and can hunt the planter.
- Detector (sensor): A detector shows hidden mines to its team, which can then drive around them or shoot them from a safe distance.
- Repair tool (weapon): A repair tool defuses a revealed mine in seconds, so engineers clear a path for their team.
- Splash (weapon trait): Splash and shelling set mines off from a distance, so a suspected minefield can be cleared before anyone walks in.
- Raider / flanker (role): Fast flankers get to the source of supply behind the line and cut the refills off.

#### Strengths

- Lay mines (ability): The first enemy over the trap is held in place for a moment and you get a ping, so you or a teammate can finish it. Paid for by: Lay mines (ability).
- Support (role): Keeps teammates' ammo and charges topped up at the front, so they need not go back to base. Paid for by: Resupply allies (ability).
- Drop in from above (ability): Its drop comes down at a spot of its choosing, far from base, skipping the walk and the front line in between. Paid for by: Drop in from above (ability).
- Guided missiles (weapon): Dodging will not save anyone once your missile is on its way. Paid for by: Guided missiles (weapon).

#### Weaknesses

- Lay mines (ability): A snare does little damage by itself and only one or two can be out at once, so it needs a follow-up to pay off.
- Resupply allies (ability): Its supply is held back by a stock, a cooldown or a single spot, and enemies who get to it stop the refills for everyone.
- Drop in from above (ability): The landing spot is marked for everyone beforehand, and what comes down is briefly exposed, so a waiting enemy can punish it.
- Guided missiles (weapon): A crowd closing in is more than single missiles can handle.

#### Balance hints

Cost Very high, power 8 of 10, complexity 6 of 10, 3 keys. Without its parts: cost High, power 5.

#### Counterplay

- Bring detection: a detector, a scan or a scout's mark reveals mines to the whole team, and a revealed mine can be driven around.
- Clear them before you move in: shoot revealed ones from a safe distance or defuse them with a repair tool, under cover from your team.
- Kill the supplier or cut off its supplies, and the teammates it feeds soon run dry.
- Watch for the tell: a carrier hovering overhead, smoke or a marked pad shows where the arrival will be, so pre-aim it, put splash on it or wait beside it.

#### Inspiration

- Patterns: `lay-mines`, `resupply-allies`, `drop-in-from-above`
- Source units: `ra1.allied.minelayer`, `ra1.soviet.minelayer`, `sc2.protoss.oracle`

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
- **Hold a beam that builds up**: Channel, Medium cooldown, key R. Holds a stream that works only on buildings and placed devices: a slow start, and then one comes down in seconds if nobody saves it.
- **Convert the fallen**: Active, Medium cooldown, key Shift. A short curse on the enemy you hit, adding a little damage: if it dies before the curse ends, a minion rises, stronger as the curse is upgraded.

#### Team play

Setup and finisher: Focus a shrunk vehicle or crush it: it takes double damage, and any crushing vehicle can kill it by driving over it.

#### How it plays

- As the player: You pick the biggest threat on the field and turn it into a nuisance: the super-heavy tank about to break your line suddenly fires pebbles. Pick a target that can't leave and stay on it: the beam is weak at first and deadly after a few seconds. Make your kills count: fallen enemy soldiers can rise as minions that fight on your side for a while.
- Facing it: Your unit visibly shrinks, its reach and sight drop on the HUD, and a timer shows how long it lasts.
- For teammates: Strike as soon as it lands: a shrunk vehicle is faster and can get away if nobody follows up.
- What others see: A shrunk vehicle is drawn at about half size with a bright pulsing outline, so it reads at once from above even in a crowd.
- Controls: LMB Chemical / radiation, Q Wisteria Bind, R Hold a beam that builds up, Shift Convert the fallen

#### Strong against

- Heavy or more (armour): Cuts the heaviest tanks down to a fraction of their firepower and makes them easy prey for crushers.
- Crush (movement trait): A shrunk crusher loses its crushing, and other crushers can run it over instead.
- Structures (target): A building that nobody guards is gone soon after the stream is hot.
- Deploy a turret (ability): A placed turret counts as a device and burns down like a building.
- Buffer / aura (role): A buffer's boosts are wasted on any soldier this unit marks.

#### Countered by

- Infantry (class): Soldiers are immune to the shrink, so a team on foot gives it nothing to work on.
- Fast or more (speed): A fast vehicle gets faster still when shrunk and drives out of the fight until the effect wears off.
- Silence / disarm (weapon trait): Silenced, it has to let go, and the build-up goes with it.
- Tank / ground vehicle (class): Vehicles cannot be tagged, so they fight it without feeding it minions and run its minions down.
- Splash (weapon trait): Splash can clear its minions quickly where they bunch up.

#### Strengths

- Shrink a target (ability): Makes one enemy vehicle feeble and fragile for a while: it hits far softer, sees and reaches less, takes double damage and can be run over. Paid for by: Shrink a target (ability).
- Hold a beam that builds up (ability): Left alone for a few seconds, it takes a building or a placed device apart. Paid for by: Hold a beam that builds up (ability).
- Convert the fallen (ability): Fallen enemy soldiers can come back as minions on its side, and buffs are wasted on any it marks. Paid for by: Convert the fallen (ability).
- Directional armour (armour model): Face the danger head on and you outlast an even match. Paid for by: Directional armour (armour model).

#### Weaknesses

- Shrink a target (ability): The shrink does no damage itself and nothing to infantry, and the shrunk vehicle moves faster, so without a follow-up it simply gets away.
- Hold a beam that builds up (ability): The stream does nothing to units, so a single defender who turns up can end it.
- Convert the fallen (ability): Its minions do not last, and vehicles and machines cannot be marked.
- Directional armour (armour model): Anyone who slips behind you turns a fair fight against you.

#### Balance hints

Cost High, power 7 of 10, complexity 5 of 10, 3 keys. Without its parts: cost Low, power 4.

#### Counterplay

- Pull the shrunk vehicle back: it is faster while small, so it can drive out of the fight until the effect wears off.
- Keep enemy crushers away from a shrunk teammate and cover it while it is fragile.
- Break the stream early, with a wall, with distance or with a shove at its user: what it has built up is lost, at once or step by step.
- Pull marked or hurt soldiers back: one that gets away alive gives it nothing.

#### Inspiration

- Patterns: `shrink-target`, `channel-ramping-damage`, `convert-on-kill`
- Source units: `ra3.allied.cryocopter`
