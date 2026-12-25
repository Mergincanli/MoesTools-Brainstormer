# Word-list changes: 1.1.0 to 1.2.0

From 1.1.0 (`data/vocab` now) to 1.2.0 (the copy with the set in it). 0 list(s) added, 0 removed, 39 changed; 0 term(s) added, 0 removed, 39 changed, 14 tie-break rule(s) added, 10 removed.

## Changed lists

### Ability kinds (`ability-kinds`), 1.1.0 to 1.2.0

- **Changed `deploy`** (Deploy):
  - description: reworded: Becomes stationary to gain a stronger mode, or a job or sight it lacks on the move.
- **Tie-break added** (`active` / `channel`): Pick channel when the source says you hold the key to keep the effect going (press and hold to burn a boost, to keep a beam or a shield up), or that it stops as soon as you let go, move or are interrupted (a timed aim that damage or moving breaks off is one). Holding a key to aim or charge and releasing it to act is not channel: the effect starts on release. A timed action that runs to its end on its own is active.
- **Tie-break removed** (`active` / `channel`): Pick channel when the source says you hold the key to keep the effect going (press and hold to burn a boost, to keep a beam or a shield up), or that it stops as soon as you let go, move or are interrupted. Holding a key to aim or charge and releasing it to act is not channel: the effect starts on release. A timed action that runs to its end on its own is active.

### Ability sources (`ability-sources`), 1.1.0 to 1.2.0

- **Changed `innate`** (Innate):
  - description: reworded: The unit always has it, even if its button only appears once a building stands and nothing is bought (name the building in the summary).
- **Tie-break added** (`upgrade` / `commander-power`): Pick commander-power when the unlock comes from the side's own power menu or tree, picked during the match outside any building: a doctrine, protocols, a general's promotions, battlegroups, leader powers. What it costs does not matter. Pick upgrade when it is bought or researched at a building or on the unit, even when it then reaches every unit of that type. A side-wide mode or plan switched on at a building, neither bought nor researched, is commander-power.
- **Tie-break removed** (`upgrade` / `commander-power`): Pick commander-power when the unlock comes from the side's own power menu or tree, picked during the match outside any building: a doctrine, protocols, a general's promotions, battlegroups, leader powers. What it costs does not matter. Pick upgrade when it is bought or researched at a building or on the unit, even when it then reaches every unit of that type.

### Aim / mount (`aim-models`), 1.1.0 to 1.2.0

- **Tie-break added** (`radial` / `auto-target` / `limited-arc` / `free-aim` / `slow-turret` / `body-aim`): Go down this list and take the first that fits. (1) It hits all around the unit at once, like an aura or a pulse: radial. (2) It fires by itself while the unit's player does something else (point-defence guns that fire at units, a deployed sentry gun, or launched drones that act on their own): auto-target. In a commanded game every weapon picks targets for itself, so there (2) needs one of those kinds; a turret carried on the unit (an add-on or a roof gun) goes on to the later steps, even when it picks its own targets while the unit is idle. (3) The source shows it covering only part of the circle: a gun on the side or front of a hull, a door gun, a tail gun, a mech torso that twists only partway, or a soldiers' heavy weapon that must be set up and then covers only an arc (a machine-gun team, a field gun): limited-arc. A gun that turns only a little either side of the nose (a tank destroyer) counts as fixed; see (6). If the source doesn't say how far a turret turns, treat it as a full turret. A gun the source places on the side or at the tail of a hull, or in a door, without saying how far it turns is limited-arc; one in the nose or the front of a hull is fixed; see (6). (4) A soldier or creature carries it, or it is built into a tiny or small body: free-aim. A squad's weapons all take the leader's mount. (5) It sits on a full turret, or on a torso that turns all the way round: slow-turret for the main turret (the one holding the main weapon) of a large or huge unit that moves on the ground (tracks, wheels, legs or hover), free-aim for any other turret (on a medium vehicle, a roof gun, a chin gun, a turret holding only another seat's weapon, any aircraft turret). A gun that turns with the main gun takes the same mount. When the source does not say how the main weapon is mounted, a body plan with a turret (hull-turret, multi-turret) puts it, and any weapon that takes its place, on the main turret. (6) It is fixed and fires where the unit faces (no turret, wing pods, forward launchers, bombs): body-aim. If a seat other than the driver fires it, use free-aim instead, because that seat cannot turn the unit. Game code or data that places a weapon (a firing point on the turret) counts as the source saying how it is mounted; design trivia that ties the model to a real vehicle (a side gun based on a real helicopter's) does not. The family's default mount only fills in when the source says nothing about how the weapon is mounted and the body plan gives it no turret (5). One entry for copies on several mounts takes the mount most of them have, even when together they cover every side; the summary names a copy that faces another way.
- **Tie-break removed** (`radial` / `auto-target` / `limited-arc` / `free-aim` / `slow-turret` / `body-aim`): Go down this list and take the first that fits. (1) It hits all around the unit at once, like an aura or a pulse: radial. (2) It fires by itself while the unit's player does something else (point-defence guns that fire at units, a deployed sentry gun, or launched drones that act on their own): auto-target. In a commanded game every weapon picks targets for itself, so there (2) needs one of those kinds; a turret carried on the unit (an add-on or a roof gun) goes on to the later steps, even when it picks its own targets while the unit is idle. (3) The source shows it covering only part of the circle: a gun on the side or front of a hull, a door gun, a tail gun, a mech torso that twists only partway, or a soldiers' heavy weapon that must be set up and then covers only an arc (a machine-gun team, a field gun): limited-arc. A gun that turns only a little either side of the nose (a tank destroyer) counts as fixed; see (6). If the source doesn't say how far a turret turns, treat it as a full turret. A gun the source places on the side or at the tail of a hull, or in a door, without saying how far it turns is limited-arc; one in the nose or the front of a hull is fixed; see (6). (4) A soldier or creature carries it, or it is built into a tiny or small body: free-aim. A squad's weapons all take the leader's mount. (5) It sits on a full turret, or on a torso that turns all the way round: slow-turret for the main turret (the one holding the main weapon) of a large or huge unit that moves on the ground (tracks, wheels, legs or hover), free-aim for any other turret (on a medium vehicle, a roof gun, a chin gun, a turret holding only another seat's weapon, any aircraft turret). A gun that turns with the main gun takes the same mount. When the source does not say how the main weapon is mounted, a body plan with a turret (hull-turret, multi-turret) puts it, and any weapon that takes its place, on the main turret. (6) It is fixed and fires where the unit faces (no turret, wing pods, forward launchers, bombs): body-aim. If a seat other than the driver fires it, use free-aim instead, because that seat cannot turn the unit. Game code or data that places a weapon (a firing point on the turret) counts as the source saying how it is mounted; design trivia that ties the model to a real vehicle (a side gun based on a real helicopter's) does not. The family's default mount only fills in when the source says nothing about how the weapon is mounted and the body plan gives it no turret (5).

### Armour classes (`armour-classes`), 1.1.0 to 1.2.0

- **Changed `light`** (Light):
  - description: reworded: Machines that light weapons still hurt, and soldiers in real armour: buggies, jeeps, motorbikes and trucks; drones and robots no bigger than a soldier; helicopters, attack helicopters too; planes and small boats; and soldiers whose game data gives them tougher armour than its basic rifle infantry, power-suit troopers included.

### Armour models (`armour-models`), 1.1.0 to 1.2.0

- **Changed `downed-revive`** (Downed, revivable):
  - source_rule: added: On a researched unit, going down until revived is enough: a game may give no crawl and let no enemy finish it. Say which in armour.notes.
- **Changed `interceptor`** (Interceptor):
  - description: reworded: An active protection system shoots down incoming missiles and rockets; its charges, rate of fire or reach are limited, so a volley can overwhelm it.

### Body plans (`bodies`), 1.1.0 to 1.2.0

- **Tie-break added** (`spider-frame` / `casemate` / `multi-turret`): A walker on many legs whose main weapon is fixed facing forward, or sits in a mount that does not turn all the way round, is spider-frame, unless it is a launcher rack, a troop carrier or a creature. Its other weapons never change that, however many turrets they sit in. A housing locked facing forward counts as fixed, and a ball mount or a gun on the side of the hull as a mount that does not turn all the way round, whatever the source calls them. The main weapon's mount (body-aim or limited-arc) records how it aims, so the body plan needs no fit_note. The casemate or hull-turret tie-break is for vehicles and hovercraft: it never makes a walker casemate.

### Unit classes (`classes`), 1.1.0 to 1.2.0

- **Changed `infantry`** (Infantry):
  - description: reworded: A soldier on foot, from rifleman to power-suit trooper, or a war animal or creature up to medium size (on foot, whatever its legs). Small hitbox, uses cover, can enter vehicles and buildings.
- **Changed `walker`** (Walker / mech):
  - description: reworded: A vehicle on legs, from a nimble scout walker to a towering assault mech (rarely a war beast of large or huge size). Steps over low obstacles and has a strong silhouette.

### Confidence levels (`confidence`), 1.1.0 to 1.2.0

- **Changed `high`** (High):
  - description: reworded: The cited sources include official text about the unit, read directly or through a faithful copy: a page that says what it copies, or an infobox description or tooltip field that the game's registry note names as a copy of in-game text and does not mark as still to be checked (the PlanetSide 2 Wiki's Description field; the StarCraft II wikis' unit description). Or they include pages from two different established sites that each describe the unit and agree. A page counts only if it is about the unit itself: its own page, or its own entry in a unit list. A paragraph of its own in a maker's article about several units counts as such an entry (a strategy guide's does not); an entry inside a patch-note post counts as patch notes. Patch notes and pages about other units do not count toward high. Pages of one site count as one site. Two wikis count as independent unless one names the other as its source.

### Crew models (`crew-models`), 1.1.0 to 1.2.0

- **Changed `remote`** (Remote operator):
  - source_rule: reworded: Only when the source has a person who stays on the field, outside the machine, while steering it (a soldier who parks to fly a drone). It is coded on the machine steered; a soldier who flies a drone as his weapon is solo and links the piloted-drone variant of launch-drones. A note in the lore that the machine was once remote-controlled does not count.

### Damage types (`damage-types`), 1.1.0 to 1.2.0

- **Changed `toxic`** (Toxic):
  - description: reworded: Gas, acid or radiation. Lingers as a zone; sealed vehicles resist it.

### Mobility types (`mobility`), 1.1.0 to 1.2.0

- **Changed `wheels`** (Wheels):
  - source_rule: added: Code it for whatever rolls on wheels, or as one ball, however it is driven. Legs that only push it go in mobility.notes and do not make it a walker.
- **Changed `tracks`** (Tracks):
  - allowed: speed-bands: +very-fast
- **Changed `legs-multi`** (Many legs):
  - allowed: speed-bands: +very-slow
- **Changed `rotor`** (Hovering flight):
  - allowed: speed-bands: +very-slow, +slow

### Mobility traits (`mobility-traits`), 1.1.0 to 1.2.0

- **List description:** reworded: Extras on top of the base mobility; a card has up to two. Traits marked 'uses a key' are buttons: they count toward the tier's key budget and need their matching mechanic pattern. A source unit that leaps or teleports by itself, with no key, still takes the trait, with a passive ability that links its pattern.
- **Changed `crush`** (Crush):
  - allowed: sizes: +medium
- **Changed `leap`** (Leap):
  - description: Jumps over walls or gaps. -> Jumps over walls or gaps, or up and down cliffs.
- **Changed `boost`** (Boost):
  - description: reworded: A short burst of speed or a dash, on a key. A burst that costs something (health, say) is still boost, and its ability links overclock-self, not dash. An order that sends the unit running back to base, like Company of Heroes retreat, is not boost, and its ability links no dash pattern. A boost with no meter, cooldown or other limit is part of the unit's speed (see Speed bands), not this trait.
- **Changed `deploy-anchor`** (Deploy / anchor):
  - description: reworded: Stops to enter a stronger stationary mode; must pack up to move. Stronger includes a job done only while set up (earning, building) or done better there (seeing further). Merely halting to fire is not this trait and needs no note, nor is standing still to steer a drone. A set-up that runs by itself, with no key, is no trait: record it in a fit_note.

### On death (`on-death`), 1.1.0 to 1.2.0

- **Changed `bail-out`** (Bail out):
  - source_rule: reworded: In-game when the crew or riders get out on their own as the vehicle dies, even when only one gets out or only by chance. Jumping out by hand before it dies does not count; in our game that is the hold-X key every vehicle has. It is the proposal for any crewed machine outside the infantry class that is simply gone in the source. A fighting unit that comes out of the wreck counts too; name it in on_death.notes.

### Range bands (`range-bands`), 1.1.0 to 1.2.0

- **Tie-break added** (`short` / `medium` / `long`): Use the longest reach against any target: a launcher that reaches twice as far against aircraft is banded by its air reach. Use the maximum reach, not where the weapon works best: "best at 10-20 m" is not a reach. A weapon that launches drones at a target takes that launch reach; a drone that stays out beside its unit takes its own gun's reach. How far a drone or a bouncing shot then travels never counts. When the weapon or the game's reference weapon has no figure, go in this order. First, if the source compares the reach with a named weapon, start from that weapon's band: from its figure where a source or the registry gives one, otherwise from its family's default range. Keep that band, and move one band only when the source says much further or much shorter ("huge", "far"); never past long. Second, if the source calls the weapon short-, medium- or long-ranged, or says it outranges most units (long), take that band. Words about another unit's copy count only when a source gives both copies the same figures; words about all of a unit's weapons at once never lengthen one of them. Otherwise take the family's default range.
- **Tie-break removed** (`short` / `medium` / `long`): Use the longest reach against any target: a launcher that reaches twice as far against aircraft is banded by its air reach. Use the maximum reach, not where the weapon works best: "best at 10-20 m" is not a reach. When the weapon or the game's reference weapon has no figure, go in this order. First, if the source compares the reach with a named weapon, start from that weapon's band: from its figure where a source or the registry gives one, otherwise from its family's default range. Keep that band, and move one band only when the source says much further or much shorter ("huge", "far"); never past long. Second, if the source calls the weapon short-, medium- or long-ranged, or says it outranges most units (long), take that band. Otherwise take the family's default range.

### Roles (`roles`), 1.1.0 to 1.2.0

- **List description:** reworded: What the unit is for: its job or the targets it is best against, never how it does it (mechanics are patterns). A card has one primary role and up to two secondary roles. Requires says what a unit needs before it can claim a role. A source unit never claims a role whose requires it fails. If such a role still fits, leave it out and record it in fit_notes (path roles, wanted: that role). Meeting the requires is not enough: the role description must fit too. Official text means words the game or its makers wrote: the in-game role line, tooltip or production text, the manual, the official unit profile and patch notes. It still counts when read through a page that copies it, but not when a wiki quotes a single role word from an official page that nobody can open. A wiki's own words (its infobox labels, prose and tables), strategy guides and internal file names are not official text; the registry notes say which infobox fields copy in-game text. For a unit recorded once for several sides, official text counts only when every side's version carries it. Official words name a role only through the role's whole label or one of its aliases, in any word form (harasses for harasser, scouting for scout, Infiltration for Infiltrator), and only when they describe the unit's own job; each half of a slash label (Artillery / siege) counts as a label. One word of a longer label is not enough: 'Assault' alone does not name Frontline assault, so a Purpose such as 'Tank/Structure Assault' names no role. The unit's own name counts only when it names the unit's job (Engineer, Spy, Tank Destroyer, Slave Miner). These words name no role: main battle tank; light, medium or heavy tank; core or line infantry; multipurpose; general-purpose; attack (as in attack helicopter); support when it means firepower (combat support, fire support, artillery support, close air support); control in mind control, a control point, air control or zone control; and aura in a healing or repair aura (that job is support). Words that would give a role do not count when they hedge whether the unit or weapon does that job at all (to some extent, up to a point, can serve as); words that hedge only how much it destroys (potentially, at times) still count. How to pick the primary and secondary roles is under roles in docs/fields.md. The tie-breaks only choose between roles that both fit.
- **Changed `assault`** (Frontline assault):
  - source_rule: reworded: As primary: any generalist to which step 5 of roles.primary gives no other role, or the closest fit for a unit that no earlier step reaches (step 6). As secondary: a main weapon that reaches no further than the main guns of the game's main battle tanks counts as short to medium range here (roles.secondary step 4).
- **Changed `anti-armour`** (Anti-armour):
  - aliases: +anti-mech, +mech hunter, +mech destroyer
- **Changed `siege`** (Artillery / siege):
  - source_rule: reworded: A lobbed weapon that reaches long or further, bombs dropped from the air, an innate button that hits an area at long reach or further, buildings included, or sends attackers out that far (it meets the requires as a weapon would: record the role in atypical; a strike bought or earned for each use does not count), a deploy mode that adds or swaps in a gun that reaches long or further and hits an area, a main weapon, not a sniper weapon, that reaches long or further against the ground on a unit to which the sources give an artillery piece's job (they call it siege or artillery, or have it strike from behind others or at targets that others spot), or a long-range missile or rocket that the sources say is built mainly to destroy structures (they name structures as its first or only target). A gun aimed straight at targets in view is never siege by that last clause, even when official text calls it strong against buildings; what else it is strong against may still give an anti role under roles.secondary. A long-range missile or cannon alone is not siege, and a team that sets up its gun before firing is not deploying.
- **Changed `infiltrator`** (Infiltrator / saboteur):
  - description: reworded: Gets inside enemy units or buildings, hacks them from close by, sets charges on them while hidden, shoots their crews from hiding so that others can take them, or passes as one of them, to spy, steal or sabotage: steals vehicles or money, spies on or shuts down buildings.
- **Changed `raider`** (Raider / flanker):
  - requires: +["speed:>=fast","pattern:cloak","pattern:teleport","target:low-air","target:high-air"], -["speed:>=fast"]
  - source_rule: reworded: Needs a weapon that is not a tool (roles.primary step 2): a unit that harms nothing cannot hit and run. As primary: a generalist with light or no armour that is fast, cloaked or able to teleport, or that flies and can attack only the ground (step 5 of roles.primary). As secondary: see roles.secondary; there a weapon that only an upgrade adds meets that need.
- **Changed `buffer`** (Buffer / aura):
  - description: reworded: Makes nearby allies stronger for a time (more damage, armour, speed or accuracy) with an aura or a timed call. Spotting is scout; healing and resupply are support; buildings, spawn points among them, are engineer.
- **Tie-break added** (`raider` / `scout`): Damage first is a raider, information first is a scout. Speed alone makes a scout only when official text calls the unit a scout (by the label or an alias, such as recon). Otherwise scout needs an information part with an in-game basis: long sight, a sensor trait, stealth, or a mark or reveal ability (a decoy or a sent-out image is none of these).
- **Tie-break added** (`area-denial` / `siege`): A gun line that holds ground only by the threat of its fire (a sieged tank) is siege or an anti role. Area denial needs something that stays on the ground: mines, a lingering zone, turrets or fortifications. A field the player steers, which leaves nothing behind, does not count.
- **Tie-break added** (`engineer` / `infiltrator` / `logistics`): Capturing map control points is a game-mode rule, so a faster capture rate supports no role. Engineer needs structures the unit builds, neutral buildings it converts, or enemy buildings it takes over and keeps. A unit that trains soldiers itself, as a barracks does, counts as such a structure; one that only opens a place where others arrive does not. Logistics needs resources the unit gathers, carries or earns by its own action. Infiltrator needs spying, theft or sabotage, done in one of the ways its description names.
- **Tie-break added** (`infiltrator` / `anti-armour` / `anti-infantry` / `engineer` / `raider`): Ask what the unit does once it gets in or onto its target. If it destroys a unit (an infesting drone, a charge stuck to a tank), use the anti role for that unit: anti-armour for vehicles, anti-infantry for soldiers. If it takes over a building and keeps it, it is an engineer. Infiltrator is for spying, theft and sabotage, a hidden agent's charges included, or for passing as the enemy. A fast unit that hunts workers or harvesters from outside is a raider.
- **Tie-break removed** (`raider` / `scout`): Damage first is a raider, information first is a scout. Speed alone makes a scout only when official text calls the unit a scout (by the label or an alias, such as recon). Otherwise scout needs an information part with an in-game basis: long sight, a sensor trait, stealth, or a mark or reveal ability.
- **Tie-break removed** (`area-denial` / `siege`): A gun line that holds ground only by the threat of its fire (a sieged tank) is siege or an anti role. Area denial needs something that stays on the ground: mines, a lingering zone, turrets or fortifications.
- **Tie-break removed** (`engineer` / `infiltrator` / `logistics`): Capturing map control points is a game-mode rule, so a faster capture rate supports no role. Engineer needs structures the unit builds, neutral buildings it converts, or enemy buildings it takes over and keeps. Logistics needs resources the unit gathers, carries or earns by its own action. Infiltrator needs spying, theft or sabotage from inside.
- **Tie-break removed** (`infiltrator` / `anti-armour` / `anti-infantry` / `engineer` / `raider`): Ask what the unit does once it gets in or onto its target. If it destroys a unit (an infesting drone, a charge stuck to a tank), use the anti role for that unit: anti-armour for vehicles, anti-infantry for soldiers. If it takes over a building and keeps it, it is an engineer. Infiltrator is for spying, theft and sabotage from inside, or for passing as the enemy. A fast unit that hunts workers or harvesters from outside is a raider.

### Sensor traits (`sensor-traits`), 1.1.0 to 1.2.0

- **Changed `stealth`** (Stealth):
  - notes: reworded: Always on. Turning fully invisible, on a key or not, is the cloak pattern, even when coming close gives the unit away.
- **Changed `jammer`** (Jammer):
  - description: reworded: Hides itself and allies close to it from radar and lock-ons: they show on no minimap and can be targeted only by sight. A jammer that hides them only partly (found closer, locked slower) counts.

### Sizes (`sizes`), 1.1.0 to 1.2.0

- **List description:** reworded: Footprint seen from above, which sets the hitbox. Pick the band whose examples name what the unit is. Examples win over measurements, because strategy games draw soldiers oversized. A weight word in the unit's type (light, medium, heavy or super-heavy tank) is not a size. A mech's weight class does count where its game sorts mechs by weight: light, medium to assault, or giant (superheavy, mega), as the examples have it. A size tag of the game that its registry note maps (StarCraft II's Massive) counts as an example. Count the hull, fuselage and wings, not a rotor disc or a gun barrel. Only for a unit that no example covers, measure. Compare it with the same game's foot soldier: under one and a half soldier-widths is small, up to three is medium, even when the tank is no wider. When it is wider than that, or the game has no foot soldiers, compare it with the game's main battle tank (with no tank, its cost-anchor units): clearly smaller is medium, about the same is large, twice or more is huge. A unit of class aircraft is at least medium. Where no source gives the footprint of a unit that no example covers, these stand in for it, in this order: the vehicle whose hull or chassis it is built on, whose size it takes; then the game's own size data, set against the same data for its main battle tank, such as a size group in the code or rules (the tank's group is about the same, a smaller group clearly smaller, a larger one large) or the room it takes in a transport (twice the tank's room or more is twice or more). Data that gives every unit the same stands in for nothing. With no stand-in, the nearest example decides, with an uncertain entry.

### Target types (`target-types`), 1.1.0 to 1.2.0

- **List description:** reworded: What a weapon can hit (on a weapon) or what kind of target a unit is (from its mobility; a tiny or small ground unit counts as infantry). Fliers are in one of two air layers: low air, which most direct-fire weapons can reach, and high air, which on cards only anti-air weapons reach.
- **Changed `high-air`** (High air):
  - description: reworded: Jets and airships flying high above the fight. On cards only anti-air weapons reach them.

### Weapon delivery (`weapon-delivery`), 1.1.0 to 1.2.0

- **Changed `drop`** (Drop):
  - source_rule: added: A bomb let go well ahead of the target is still dropped; band its reach by the release distance.

### Weapon families (`weapon-families`), 1.1.0 to 1.2.0

- **List description:** reworded: What the weapon is, judged by how it behaves in the source, not by its name. When the sources do not describe the shot, their plain word for what is fired decides, official text first (shell, missile, plasma, energy); without one, a single heavy shot is a cannon and a rotary gun a machine gun. A weapon of the same name on the same side may settle a tie. Say so in uncertain. Each family has defaults (damage, mount, delivery, range) and lists what it may be combined with. Air: every family lists the target types it can reach. High air is reached only by the anti-air families (flak, guided missiles, autocannons), by adaptive, which takes whatever weapon it gains, and by any weapon with the anti-air trait whose family reaches low air (in a commanded game, a researched weapon of such a family needs no trait). Most direct-fire families reach low air; lobbed, dropped, melee and short-range area families stay on the ground, except that explosives can reach a low flier by ramming it or clinging to it. Whatever the family, a lobbed, dropped or placed shot never hits a flier. Ships (research only) are on every family's list except flak's.
- **Changed `small-arms`** (Small arms):
  - description: reworded: Light weapons that fire single shots or short bursts: rifles, carbines, pistols, SMGs and automatic rifles, bows, crossbows and thrown blades, and also a creature's own spines, spores or spit.
- **Changed `sonic`** (Sonic):
  - description: reworded: Sound or pressure waves that push targets and pass through them, and shock waves through the ground.
- **Changed `chemical`** (Chemical / radiation):
  - description: reworded: Toxic gas, acid or radiation that lingers as a hazard zone, or that harms the living far more than machines.
- **Changed `explosives`** (Explosives):
  - allowed: weapon-delivery: +projectile
- **Changed `nanites`** (Nanites):
  - default_damage: toxic -> armour-piercing
  - allowed: damage-types: +armour-piercing; weapon-delivery: +beam
- **Changed `drone-launcher`** (Drone launcher):
  - description: reworded: Launches small drones or munitions that act on their own, whatever those fire.
- **Tie-break added** (`small-arms` / `machine-gun`): Judge by how it fires, not where it sits. Pistols, rifles, carbines and SMGs are never machine guns; the small arms or sniper tie-break may still make one a sniper. An automatic rifle or light machine gun is small arms when the sources say it must reload every few bursts (such as the BAR), and a machine gun when it fires long, sustained bursts from a belt, drum or large box. If the sources say neither, a light machine gun is a machine gun. Any belt-fed gun, and any rotary gun firing bullets, is a machine gun, whether a soldier carries it or it sits on a mount. A mounted weapon that the sources say copies a soldier's own gun keeps that soldier's family.
- **Tie-break added** (`small-arms` / `sniper`): Sniper when the sources call it a sniper weapon, give it the game's sniper damage category, or describe slow, precise shots that reach further than ordinary rifles. The words must be about the attack being coded, not another mode or button of the same gun. Killing a soldier in one hit is not enough by itself: commandos' pistols often do. Otherwise a gun, bow, crossbow or thrown blade is small arms.
- **Tie-break added** (`small-arms` / `chemical`): Acid or venom that a creature spits at one target is small arms, unless it leaves a lasting hazard or hardly harms machines; then it is chemical.
- **Tie-break added** (`psionic` / `plasma` / `laser`): Psionic only for power over minds, or telekinesis that grips, lifts or crushes. A blast the sources call psionic that simply wounds bodies, machines and buildings goes by how it travels: a bolt is plasma, a beam is laser.
- **Tie-break added** (`cannon` / `explosives`): Grenades that burst into fragments are explosives, with projectile delivery when they are thrown or fired straight at the target. A launcher that fires one heavy round at a time to break armour is a cannon, even when the sources call the rounds grenades.
- **Tie-break removed** (`small-arms` / `machine-gun`): Judge by how it fires, not where it sits. Pistols, rifles, carbines and SMGs are always small arms. An automatic rifle or light machine gun is small arms when the sources say it must reload every few bursts (such as the BAR), and a machine gun when it fires long, sustained bursts from a belt, drum or large box. If the sources say neither, a light machine gun is a machine gun. Any belt-fed gun, and any rotary gun firing bullets, is a machine gun, whether a soldier carries it or it sits on a mount. A mounted weapon that the sources say copies a soldier's own gun keeps that soldier's family.
- **Tie-break removed** (`small-arms` / `sniper`): Sniper when the sources call it a sniper weapon, give it the game's sniper damage category, or describe slow, precise shots that reach further than ordinary rifles. Killing a soldier in one hit is not enough by itself: commandos' pistols often do. Otherwise a gun, bow, crossbow or thrown blade is small arms.

### Weapon traits (`weapon-traits`), 1.1.0 to 1.2.0

- **Changed `pierce`** (Pierce):
  - source_rule: added: Set it when the sources say a shot, flame or beam also hurts what stands further along its line of fire. Add splash only when they call that line splash or area damage. A line swept across the aim is splash alone.
- **Changed `stun`** (Stun):
  - source_rule: added: On a researched weapon, a knockdown that is part of the weapon's job counts, at any tier and with no cooldown; below T2 the break goes in atypical.
- **Changed `mark`** (Mark):
  - description: reworded: Tags the target so the whole team sees it and hits it harder for a time. A mark or marker of the game's own counts even if it reveals nothing (it only helps missiles lock, or pays when the target dies); the summary says what it does.
- **Changed `anti-air`** (Anti-air):
  - source_rule: reworded: On a researched weapon, set it exactly when can_target includes high-air and either the family is flak, guided missiles or autocannon, or the weapon gives the anti-air role by the test in roles.secondary (a bonus against aircraft, an anti-aircraft label, official strong-against text, or nothing else it can hit). A weapon that merely hits fliers too, such as a rifle or a drain beam, goes without it.

## Lists with a new version number only

`availability`, `balance-flags`, `cooldown-bands`, `cost-bands`, `faction-flavours`, `handling`, `nature`, `pattern-categories`, `rarity`, `ratings`, `resources`, `seat-roles`, `sight-bands`, `solo-fallback`, `source-kinds`, `speed-bands`, `team-play-hooks`, `tiers`.
