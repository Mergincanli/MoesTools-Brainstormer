# Pattern cleanup (plan step 4)

A pattern is one ability idea, such as "Lay mines", with its versions ("Snare trap", "Clinging mine"). After four research batches there were 96 of them, with 665 versions, and some said the same thing twice. This folder is the cleanup of 25 December 2026. **You approved it the same day** ("Yes, all of it, and merge").

## TL;DR

- **58 possible doubles were judged.** 25 versions go because a twin stays, 12 versions move to the ability where they belong, 3 whole abilities go into another one, and 18 look-alikes stay apart.
- **What is left: 93 abilities with 635 versions.** Where a version went, its twin took over what was special about it.
- **All abilities have new scores,** given side by side. Before, 66 of the 96 had 4 or 5 of 5 for "fits a shooter", and not one was easy to balance. Now the scores tell the abilities apart (33 have 4 or 5): [scores.md](scores.md).
- **The [top 30](../../docs/research/top-30-patterns.md)** and the [coverage report](../../docs/research/coverage.md) are written.
- **Every change was checked twice.** A second reader went over all 40 changes on the finished files, found none that should be undone, and found 72 smaller faults in the texts. 70 are fixed. The other two are under "Decisions needed", 1, and "Good to know".

## Decisions needed (answered on 25 December 2026: 1 A, 2 one ability, 3 yes to a, b and c)

**1. Shall this list go in?** It holds the doubles below, the new scores and the top 30.
   - **A. Yes, all of it.** It is merged, and the roll page gets it.
   - **B. Yes, but "Stack to overload" stays an ability of its own** (question 2).
   - **C. Not yet.** Name what you want different.
   - **My advice: A.** Nothing is thrown away: the three abilities that went keep their file, and the versions that went are in the history, so each can come back.
   - It includes one tiny edit in a rule file. A description in `schemas/generator.schema.json` names the version "rope-drop" as an example, and that version goes. The word would be taken out; no rule changes.

**2. Do "Freeze and shatter" and "Stack to overload" become one ability?** You left this one for step 4.
   - **For:** by your own rule they are one. You build something up on an enemy, then a heavy hit cashes it in, and the enemy answers both in the same way. Ice or electricity is only the look.
   - **Against:** the new ability has 16 versions, the most of all, and a card with ice on it comes up less often, because ice now shares its place with charge.
   - **My advice: one ability,** with the new name "Set up the big hit". The list above has it this way.

**3. Four small rules for cards.** They came up in the review of the generator. You chose "Yes, build all three" (a, b and c); d stays as it is. They come in a pull request of their own.
   - **a. "Ground and air" needs a form that flies.** The version promises a form on the ground and one in the air, but the second form is picked freely now: when I asked for it 120 times, 53 units had no flying form at all. **Advice: yes,** one form flies and the other does not.
   - **b. A card never says "strong against" and "countered by" about the same thing.** On about 9 of every 100 cards it does, for example siege units on both lists. **Advice: yes, never both.** The card keeps "countered by" and drops the other, so there is always an honest weak spot.
   - **c. The driver keeps the keys that move the unit.** Now a dash or a dig-in key can land on the commander's seat, so that somebody else jerks your vehicle about. It is rare (1 card in 3,000). **Advice: yes, driver only.**
   - **d. "Leech the weapon of what you destroy" may start with only the gun it steals.** **Advice: leave it as it is.** It is odd but playable, and it fits a sandbox tool.
   - **My advice: yes to a, b and c, and leave d.** Then I build them, and you see the exact words for the rule sheet before they go in.

## The list

Each line first says what happens, and then why. Your rule for it, from the plan: the same thing to do and the same answer for the enemy is one ability; a different look, delivery or size is a version.

### Three abilities that go into another (3)

- **Stack to overload** goes into **Set up the big hit**. You keep hitting one enemy until a meter is full, then a heavy hit cashes it in; the enemy breaks away early or hunts whoever fills the meter. Cold or electric charge is only the look, so every version that plays differently stays, inside one idea.
- **Overload past a safe limit** goes into **Take control**. It means nothing without a unit that takes over enemies, and today almost no card ever shows it. Together they make one greedy field: it takes everyone who walks in, too many burn you, and a key spends one to cool down.
- **Spend the team's money while it runs** goes into **Overclock yourself**. What you do is run wild, turn invisible or speed up your team, and each of those is already an idea of its own. The shared bill lives on in the four versions where it changes how you play.

### Versions that go, because their twin stays (25)

- Goes: **Paid barrier** (Spend the team's money while it runs). Stays: **Spend the haul** (Gather resources). You keep a barrier up while a stock of material burns away, and the enemy shoots until the stock is gone. The only real example burns the load it carries, so it is the gatherer's barrier again.
- Goes: **Steered field** (Spend the team's money while it runs). Stays: **Fuelled beam** (Steer a beam from orbit). You hold a key and lead a slow burning spot over the ground, and the enemy walks out of it or hunts you. It comes from the very same beam; only who pays for it differs.
- Goes: **Affinity bonus** (Stack to overload). Stays: **Brittle chill** (Set up the big hit). Your hits build something up on an enemy that never locks them, and the right follow-up hit then does much more. The enemy gets away early or keeps clear of the heavy hitter, both times.
- Goes: **Join a squad** (Join an ally's crew). Stays: **Shadow one ally** (Rally allies). You tie yourself to one teammate's squad, walk with it and keep it strong, and the enemy kills or separates you. There is no vehicle and no crew in it, so it was in the wrong place.
- Goes: **Planted beacon** (Bombard an area). Stays: **Demolition charge** (Throw an explosive). You set it down by hand, a long countdown starts, and your team guards it. The enemy has one answer to both: get there in time and defuse it; a bigger blast is only size.
- Goes: **Blast that spends the user** (Deal damage as a share of health). Stays: **Lock down and charge** (Self-destruct). You press the key, the vehicle stops, a loud countdown runs and the vehicle is gone. The enemy kills it first or leaves the ring; only the damage sum behind the blast was different.
- Goes: **Wolf in the column** (Disguise). Stays: **Disguised bomb** (Self-destruct). You look like an ordinary vehicle, drive in among the enemy and blow yourself up. The enemy looks for the same signs and shoots early; there is no difference at all.
- Goes: **Cold trap** (Freeze and shatter). Stays: **Snare trap** (Lay mines). You hide a trap and leave, and the first enemy to touch it is held. The enemy finds it or shoots it first; ice is only what the trap is made of.
- Goes: **Built station** (Resupply allies). Stays: **Support station** (Deploy a turret). You put down a weak device and teammates gather round it for ammo or repairs. The enemy shoots the device or the crowd around it; how long it stands is only a number.
- Goes: **Remote bomb** (Self-destruct). Stays: **Drive and detonate** (Steer a delayed blast). You stand somewhere safe, drive a bomb by hand and set it off. Your own unit is not lost, so this never was a self-destruct.
- Goes: **Intact squad** (Band together). Stays: **Bonded squad** (Bond with one partner). There is nothing to press in either: your own squad fights better until enough of its bodies fall. The enemy shoots bodies early to end the bonus; how many must fall is only a number.
- Goes: **Walking generator** (Generate income in place). Stays: **Walking generator** (Earn income while you live). It is the same idea twice, with the same name: pay for a costly refit once, then earn money while you move and fight. It goes from the group where you must stop and sit still to earn.
- Goes: **Blackout reset** (Shroud an area). Stays: **Blackout** (Jam sensors). In both you press one rare key and the whole enemy team loses its map, to cover your attack. The enemy does the same against both: use their own eyes and send a scout.
- Goes: **Lingering patch** (Snare an area). Stays: **Slow field** (Leave a hazard zone). In both you lay a patch that slows whoever stands in it, so that your team can hit them. The enemy walks around it, gets out or waits until it fades.
- Goes: **Become a structure** (Deploy into siege mode). Stays: **Deploy beside the field** (Gather resources). You press the deploy key and the vehicle unfolds into a small team building; the enemy catches it on the way or breaks the building. The refinery, the factory and the forward base each have their own entry, so this general one only repeats them.
- Goes: **Power link** (Tether your guns to a target). Stays: **Steal strength** (Drain health). You link one enemy and their firepower moves into your own, a little more every second; they get out of reach or kill you. The copy that goes only adds a gun that fires by itself, and other entries already offer that.
- Goes: **Rope drop from a carrier** (Drop in from above). Stays: **Hot drop** (Garrison or transport). You fly over a spot and let all your riders down without landing; the enemy shoots the carrier or puts splash where they arrive. Ropes or a slowed fall is only how they get down, and roping onto a held building keeps its own entry.
- Goes: **The whole bar in one shot** (A weapon that runs on energy). Stays: **Stored-energy shot** (Fire a power shot). You press a key and pour stored energy into one heavy shot; the enemy dodges it or drains your energy first. Whether it takes the whole bar or a large part of it is only the price.
- Goes: **Loot as currency** (Leech the weapon of what you destroy). Stays: **Salvage wrecks** (Gather resources). You work a wreck and it pays out; the enemy destroys or grabs the wrecks first. Touching the wreck or holding a tool on it is only how you collect.
- Goes: **Modular bay** (A weapon that changes with the passenger). Stays: **One bay, pick one** (Upgrade in the field). You pay once and the vehicle's only bay becomes a bunker whose riders fire out; the enemy sees the part and fights what it lacks. The entry that stays already lists that bunker, and riders who fire from ports have an entry of their own.
- Goes: **Wreck bunker** (A weapon that changes with the passenger). Stays: **Cover wreck** (Fortify on death). There is nothing to press: when the vehicle dies, everyone is thrown out hurt and the dead hull stays as hard cover. In both, the enemy shoots the hull to pieces or walks around it.
- Goes: **Rewind while dashing** (Rewind yourself). Stays: **Untouchable dash** (Dash). You dash a short way and nothing can hurt you meanwhile; the enemy baits it out and strikes while it recharges. One copy also heals back the last moment's damage, so the dash that stays takes that over.
- Goes: **Feed the caster** (Sacrifice for allies). Stays: **Feed on a minion** (Feed on your own side). You use up one of your own helpers to fill your energy; the enemy kills the helpers first. One gulp or a slower drain is only the speed.
- Goes: **Offering from a carrier** (Sacrifice for allies). Stays: **Placed blessing** (Rally allies). You pay a price and a strong, short boost lands on a distant spot; the enemy backs off until it is over. Minions that ride inside and can't be shot on the way are only another price.
- Goes: **Painter mode** (Switch weapon mode). Stays: **Designator** (Mark a target). You hold a harmless beam on an enemy and the whole team hurts it more; the enemy breaks the line or kills you. Swapping your gun for the beam first is only how you reach it.

### Versions that move to the ability where they belong (12)

- **Untouchable passenger** (Join an ally's crew) moves to **Ride on a teammate's unit**. You attach to a teammate, they carry you, and you keep using your own abilities on the way. The enemy answers as with every rider: kill the one who carries you, or catch you before you get on.
- **Ride on the outside** (Join an ally's crew) moves to **Ride on a teammate's unit**. You climb onto the outside of a teammate's big unit and travel with it, and the enemy goes for that unit. Keeping boarders off and plugging in a power cell are new, so it stays as its own version.
- **Deflect missiles** (Dampen missile fire) moves to **Shoot down shots aimed at allies**. You keep a ring over your team and the rockets never reach it; the enemy switches to guns or goes for you. The strays still explode and no volley gets through by numbers, so it stays as its own version.
- **Paid cloak** (Spend the team's money while it runs) moves to **Cloak**. You press a key and vanish until you attack, as with any cloak. It stays as a version because it has no timer and every step costs far more than waiting, so you lie in wait for as long as your team will pay.
- **Pay for the blast** (Spend the team's money while it runs) moves to **Steer a delayed blast**. You send something out, steer it and choose the moment it bursts; the enemy gets clear or goes for you. That it grows for as long as your team pays is new, so it stays as its own version.
- **War footing** (Spend the team's money while it runs) moves to **Rally allies**. You stay with your team and everyone near you gets faster, and the enemy goes for you to end it. The running bill makes it a big push and not a small standing bonus, so it stays as its own version.
- **Draining zone** (Deal damage as a share of health) moves to **Leave a hazard zone**. You lay a field on a spot and enemies have to leave it, like every other danger zone. It stays as its own kind, because here the heaviest tank bleeds fastest, while it can roll through the other zones.
- **Mine latch** (Infest a vehicle) moves to **Lay mines**. You plant it and walk away, so it is a mine, not something you jump onto a tank with. It stays as its own kind, because the victim drives on slowed and marked, and has to shake it off instead of waiting out a snare.
- **Be the mine** (Lay mines) moves to **Burrow or submerge**. You do not plant anything and leave: you dig in, lie still and wait, which is burrowing. It stays as its own kind, because it fires one heavy shot from below and then lies open while it reloads; the other ambush comes up and fights on.
- **Hand over a fresh start** (Bond with one partner) moves to **Resupply allies**. You press a key on one teammate and their gun and abilities are ready again, which is resupplying. It stays as a version of its own, because it gives everything back at once instead of a pouch of ammo.
- **Human ammunition** (A weapon that changes with the passenger) moves to **Garrison or transport**. You drive teammates up and shoot them over a wall into the fight; no rider changes the weapon of the vehicle. It stays apart from the drop out of an aircraft, because this carrier stays on the ground on its own side of the wall.
- **Borrowed time** (Heal from a harmful effect) moves to **Become invulnerable**. You press it to live through a burst, and the enemy stops shooting until it is over: that is how you play being untouchable. In its old group only one kind of harm heals you, and the enemy just switches weapons.

### Look-alikes that stay apart (18)

- **Mount and rider** (Merge two units into one) and **Clamp on for good** (Ride on a teammate's unit). Here both players agree, wait out a change, and the one who moves gives up their own gun; the enemy strikes during the change. A rider who clamps on only adds a gun to a unit that goes on fighting.
- **Both must hit** (Bond with one partner) and **Ignite burst** (Set up the big hit). It works only with the one teammate you chose, so the enemy can stop it by bringing that partner down. The meter that bursts fills from anyone's hits and needs no partner.
- **Slow all attacks** (Dampen missile fire) and **Ward** (Rally allies). Your ring works on enemies who stand in it, so you push up to them and they step back and shoot from outside. A guarding ring works on friends, and stepping back does not help against it.
- **Dampen missile fire** and **Shoot down shots aimed at allies**. You plant yourself so that the enemy's launchers are inside your field, and they answer by stepping out of it before they fire. Against a gun that shoots rockets down, stepping back does nothing and firing many at once does.
- **Join an ally's crew** and **Ride on a teammate's unit**. You give up your gun and make a teammate's vehicle stronger from the inside, and you walk away when it dies. A rider on the outside keeps fighting and can be shot off.
- **Carry a rank over** (Join an ally's crew) and **Rank survives the vehicle** (Earn veterancy). Here a soldier brings the rank of a lost vehicle to somebody else's, once. The other version keeps the rank for your own next vehicle and sits on the vehicle's card, so the two never meet on one card.
- **Change first, others climb in** (Merge two units into one) and **Take a gun mount** (Ride on a teammate's unit). You change into a big form and become the one who carries; the other version is the small one who climbs on. They are two different players' keys, and the enemy can hit you while you change.
- **Scout drone** (Launch drones) and **Reveal an area**. A scan is one press and over, and the enemy can only hide or move. A drone flies along with you, and the enemy can shoot it down, switch it off or kill its owner, just as with your other drones.
- **Buried trap** (Self-destruct) and **Be the mine** (Burrow or submerge). Both lie in wait underground, but the bomb gives up the whole unit for one big blast. The buried gun reloads, so the enemy can bait out its shot and then kill it.
- **Called duel** (Draw fire) and **Shift to another plane** (Lock in stasis). In the duel you fight that enemy yourself, and the winner gets a lasting reward. In the other you only remove someone from the fight, and a teammate may step in to finish them.
- **Steady beat** (Slam the ground) and **Burn all around** (A weapon that runs on energy). Against the pounding you step in and out between two blows, and fliers are safe. The burning ring never pauses, but it eats your energy, so the enemy waits until the bar is empty.
- **Ticking charge** (Infest a vehicle) and **Planted charge** (Throw an explosive). In one you leap onto a vehicle, cling to it and choose when to jump off, and the driver can shake you off before the bomb is armed. In the other you run up, set a bomb by hand and leave, also on a building.
- **Parasite tracker** (Infest a vehicle) and **Sticky beacon** (Mark a target). In one you are the tracker: you must reach the vehicle and hang on while it tries to shake you off. In the other you shoot a beacon from a safe distance, and hits on the target also hurt more.
- **Drawn path** (Steer a beam from orbit) and **Creeping barrage** (Bombard an area). You draw the path yourself, so it can bend around a wall or close a ring, and it stops when you die. The barrage always rolls straight ahead, and once it is called nobody can stop it by killing you.
- **Call your partner in** (Bond with one partner) and **Recall or swap teammates** (Teleport). Your partner arrives unhurt and leaps straight at the enemy, so the two of you attack together. Moved teammates come after a countdown and stand helpless for a moment, and the enemy waits for exactly that.
- **Delayed line** (Deal damage as a share of health) and **Creeping barrage** (Bombard an area). The crack starts at your feet, goes off all at once and hurts the biggest tank as badly as the smallest car. The barrage is called from afar and rolls forward row by row, so those at the far end have more time.
- **Ace driver** (Hijack a vehicle) and **Rank survives the vehicle** (Earn veterancy). The first is a soldier on foot who steals vehicles and is good at driving them from the start. The second buys a vehicle, earns the rank in fights and carries it into the next one.
- **Latched control** (Infest a vehicle) and every form of mind control. One player sneaks up, jumps onto the vehicle and rides it; the other stands still at a distance and holds a link that everyone can see. The enemy stops the first by shooting it before the jump or pulling it off with a repair tool, and the second by breaking the line or killing the one who stands there.

## Good to know

- **A paid rampage is never a card's main ability any more.** It is now a version of "Overclock yourself", and that ability is always an extra. Changing this needs a new field in the rules, so it stays as it is.
- **Three more abilities look plain to all three raters:** "Earn income while you live", "Shrug off control effects" and "Throw an explosive". Plain abilities (such as a dash) are left out of the top 30. They are not marked as plain now; "Throw an explosive" is number 18.
- **The status of a pattern stays "proposed".** Making them "accepted" is your review, and nothing depends on it yet.
- **Cards:** pairs that repeat each other never share a card. That list went from 43 pairs to 28, because a double that is gone needs no entry.

## How it was done

1. Three readers looked for doubles, each through a third of the abilities and the list of pairs from before: 58.
2. Judges decided each one by the rule above and wrote the change: [verdicts.json](verdicts.json).
3. Three raters scored all 96 abilities, without seeing each other or the old scores; the middle score counts: [ratings.json](ratings.json).
4. A second reader checked each change on the finished files: [second-check.json](second-check.json).
5. The order of the top 30 is worked out from the scores by `npm run top30`. Its paragraphs are in [top-30-reasons.json](top-30-reasons.json).

No word list and no field rule changed. The approved rule sheet got new counts and the new score table: [docs/generator-rules.md](../../docs/generator-rules.md), sections 4, 6, 8, 9 and 10.
