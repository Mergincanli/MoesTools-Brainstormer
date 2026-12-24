# Batch R4 fill, first half: hesitations, gaps and unclear rules

704 hesitations and 135 gaps in the reports of 25 research agents, and 233 unclear rules, 121 from them and 112 from the 25 checkers (49 units of StarCraft II, multiplayer patch 5.0.17). Paths are normalised (indexes dropped). Every hesitation has a verdict in the job's `check.json`, under settled. The second half (Halo Wars, Halo Wars 2, Planetary Annihilation, MechWarrior) is in [hesitations-b.md](hesitations-b.md).

Fields with the most hesitations:

- `countered_by`: 58
- `roles.secondary`: 49
- `counters`: 41
- `body.size`: 39
- `roles.primary`: 38
- `armament.family`: 35
- `abilities.patterns`: 29
- `body.plan`: 28
- `armament.delivery`: 26
- `armament.mount`: 25

## j01-sc2-terran: sc2.terran.marine, sc2.terran.marauder

### sc2.terran.marine

12 hesitations, 0 gaps.

- **roles.primary**: chose assault; alternatives (an official description line, if Liquipedia holds one). Step 1 unreadable (Liquipedia not requested; the registry note reports no saved Marine line). Step 5 gives assault.
- **roles.secondary**: chose empty; alternatives anti-infantry; anti-air. roles.secondary gives anti-infantry to small arms that do little to vehicles. SC2 has no damage table and no page read says the rifle does little to vehicles; the wiki only says few Marines do badly against heavy giants. Anti-air needs a bonus, official strong-against text, a label or air-only; only wiki prose says Marines counter fliers, and the Blizzard guides do not count as official text.
- **armament.delivery**: chose projectile; alternatives hitscan. The delivery rule counts a muzzle velocity as travel; the only velocity statement is the C-14 page's background (lore) text calling the spikes hypersonic. No page read says how the versus attack behaves. A coder who treats lore speed as not counting gets the small-arms default, hitscan. This is the call most worth checking.
- **armament.damage**: chose kinetic; alternatives armour-piercing. C-14 lore text calls the usual round armour-piercing; step 5 asks for the weapon to be called anti-tank or anti-armour, which it is not.
- **body.plan**: chose power-suit; alternatives humanoid. Rule is clear (powered armour means power-suit). The source is the general CMC armour page, lore text whose wording about standard issue refers to the Great War; the Marine page itself does not mention the suit.
- **abilities.cooldown**: chose left out; alternatives spam. 5.0.15 added a very short cooldown with no figure. The field says to leave it out without a figure, though the ability does have a wait.
- **confidence**: chose high; alternatives medium. High rests on the StarCraft Wiki plus the Marines entry in Blizzard's Wings of Liberty era Terran Basics guide agreeing with it. The registry note limits that guide to matchups, so a reader may say it should not lift confidence; then medium.
- **lineage**: chose left out; alternatives marines (from hw1). Halo Wars has Marines with the same name and job; the lineage rule links same name and job but also speaks of the same design, and these are unrelated franchises. For the merge pass.
- **armour.class**: chose unarmoured; alternatives light. Rule is clear (step 2 and the soldier rule), noted only because the power-suit body normally suggests light.
- **countered_by**: chose weapon-trait:splash, role:siege, unit:siege-tank, role:anti-infantry, unit:hellion; alternatives fewer unit links; an armour-class:>=heavy entry. Heavy giants are only said to beat small numbers of Marines, so they are a weakness and not a counter (Matchups rule 6).
- **counters**: chose class:aircraft, unit:void-ray, role:anti-armour, unit:marauder; alternatives counters against zealot, stalker, roach and immortal. The zealot, stalker and roach results are credited to the whole Marine, Marauder, Medivac army. The immortal claim on the Marine page rests on a mechanic from early development, so it was left out.
- **strengths**: chose hits:high-air, cost:very-low, pattern:overclock-self; alternatives adding a Combat Shield point. Judgement on which points to keep.

### sc2.terran.marauder

11 hesitations, 1 gaps.

- **armament.family**: chose cannon; alternatives explosives; rockets. Explosives names grenades but allows only place, lobbed, attach or ram delivery and its tie-break speaks of placed or thrown charges; these grenades are fired straight at the target. Judged by behaviour. A fit_note records the gap.
- **armament**: chose acquired weapon entry with trait slow and pattern upgrade-in-field; alternatives trait slow on the primary entry, explained in its summary; an ability with source upgrade. Stock values leave researched upgrades out, and research that swaps in a weapon version is an acquired entry; but rule 1 also says one in-game weapon is one entry, and the rules do not say where a researched trait goes. The task text called it a weapon trait, which this entry keeps.
- **roles.secondary**: chose disabler; alternatives empty. roles.secondary step 5 lets an acquired weapon give a role whose requires it meets (slow). The wiki also calls the Marauder a support unit that slows melee units, which names no role here.
- **roles.primary**: chose anti-armour; alternatives assault. Step 4 bonus against Armored; step 1 unreadable (no Liquipedia).
- **body.plan**: chose power-suit; alternatives humanoid. The pages call it an armoured suit developed from a CMC suit (the powered combat suit line); the word powered is not on the Marauder page itself.
- **body.size**: chose small; alternatives medium. Wider than a Marine and takes two transport slots, but handled as infantry; the registry note names it as small.
- **armour.models**: chose flat-pool; alternatives damage-reduction. One point of armour is below the quarter test in the registry note, and the model is not allowed on light armour.
- **counters**: chose armour-class:>=medium, unit:stalker, unit:roach, target:structure; alternatives immortal, colossus, thor, ultralisk, siege tank unit links. The wiki also lists immortals, but from background knowledge of the coder, not from any page read, the current Immortal hits Armored units hard, so the claim looks doubtful and was left out; the large ones are covered by the armour-class link.
- **countered_by**: chose class:aircraft, range:melee, unit:zergling, armour-class:unarmoured, unit:marine; alternatives weapon:blades; unit:zealot; unit:void-ray; an immortal entry. Which word link to use for light melee swarms and for Marines is our reading of why they win.
- **confidence**: chose medium; alternatives high. Only one established site has an entry about the Marauder; the Blizzard combos guide mentions it in prose, not as its own entry.
- **mobility.traits**: chose none; alternatives boost. Stimpack is a researched timed boost that also costs health, so it links overclock-self and gives no boost trait; same for the Marine.
- **Gap, armament.family**: used cannon; wanted grenade launcher. Direct-fire launched grenades fit neither explosives (no projectile delivery) nor cannon (heavy gun shells) cleanly. Recorded in fit_notes.

### Unclear rules

- (researcher) **delivery and lore velocity**: Does a speed statement in a weapon page's fiction text (no figure for the game) count as a muzzle velocity? It decides projectile against hitscan for most SC2 guns.
- (researcher) **research that adds a trait**: No rule says whether a researched effect on the stock weapon (Concussive Shells) is a second acquired weapon entry or a trait on the one weapon. SC2 has more such research, so one choice should be fixed.
- (researcher) **small arms that do little to vehicles**: For games with no damage table it is not said how to judge this, which decides anti-infantry for every rifleman.
- (researcher) **old Blizzard guide and confidence**: Does an entry in the 2012 game guide count as a second established site for high? The registry note says it counts only for matchups.
- (researcher) **lineage across franchises**: Generic names such as Marine appear in unrelated franchises in the registry.
- (researcher) **very short cooldown without a figure**: The cooldown field drops a wait that exists but has no number, though spam would plainly fit.
- (checker) **Muzzle speed from background text**: armament[].delivery counts a stated muzzle speed as travel but does not say whether fiction on a weapon page counts for a game whose attack may land at once.
- (checker) **Launched grenades**: Explosives names grenades but allows only placed, lobbed, attached or ram delivery; cannon is about heavy shells. No tie-break covers a launcher that fires grenades straight. The Enlightened's grenade weapon (Tempest Rising) is explosives with an atypical entry; the Marauder is cannon with a fit_note.
- (checker) **Research that adds a trait to a stock weapon**: No sentence says outright that it is a second acquired entry. Existing data does it that way; writing it down would keep later StarCraft II units alike.
- (checker) **Small arms that do little to vehicles**: No test for a game without a damage table; it decides anti-infantry for riflemen.
- (checker) **The 2012 game guide and confidence**: The registry note limits the guide to matchups but does not say whether its unit entries count toward high.
- (checker) **A wait without a figure**: The 5.0.15 Stimpack wait is plainly shorter than a few seconds, yet the field stays empty because no number is given.

## j02-sc2-terran: sc2.terran.reaper, sc2.terran.hellion

### sc2.terran.reaper

13 hesitations, 1 gaps.

- **roles.primary**: chose raider; alternatives anti-infantry. The rule is clear, the sources are not. The wiki prose (https://starcraft.fandom.com/wiki/Reaper, Game Unit section) and the 2012 guide say Reapers hit light units harder; the unit box weapon line marks that bonus for the older campaigns only. With a versus bonus, step 4 would give anti-infantry. Step 1 was unreadable; the registry note reports the in-game line opens with raider.
- **roles.secondary**: chose anti-infantry; alternatives none. The small-arms clause needs a weapon that does little to vehicles. No sentence says so about the versus pistols; it is reasoned from the box (small hits, no bonus, ground only). Scout was left out: the wiki's scouting remark is not official text and there is no information part.
- **abilities**: chose Jet Pack as a passive ability with pattern leap, plus mobility trait leap; alternatives trait only; ability only. abilities[] says to use a word-list term instead of an ability when it says the same; mobility-traits says a key trait needs its pattern. The page gives the jet pack its own ability box, the leap term is worded as walls or gaps, and the pattern's ledge-hop variant is passive.
- **abilities.kind**: chose passive; alternatives triggered. Passive or Triggered tie-break: it is always on, though each hop is set off by reaching a cliff edge.
- **body.plan**: chose humanoid; alternatives power-suit. The tie-break asks for powered armour, an exosuit or a battlesuit; the page speaks only of self-contained body suits with a jet pack.
- **armament.delivery**: chose hitscan; alternatives projectile. No page read says how the pistol shots travel, so the family default.
- **abilities.cooldown**: chose short; alternatives medium. Rule clear (under the medium edge, by very little). It rests on the wiki ability box; the registry says those times are on the Faster scale.
- **countered_by.ref**: chose armour-class:medium; alternatives armour-class:light; unit:sc2.protoss.stalker; leave out. Reasoned matchup: no readable source names what beats the Reaper. The registry note reports the in-game list (Stalker, Marauder, Roach); medium misses the Marauder, which is light here. A Roach is shorter-ranged and slower, so kiting could turn a lone fight; rule 6 judged it at equal cost.
- **countered_by.ref**: chose class:aircraft; alternatives leave out. Rule 5 puts the enemy that exploits a lack here; whether a flier really beats a fast raider that regenerates is our reading.
- **counters.ref**: chose role:logistics; alternatives class:infantry. Matchups rule 1 (name by job when the sources name a job): the page names workers.
- **counters.ref**: chose range:melee; alternatives armour-class:unarmoured; class:infantry. Rule 1: the page names Zealots and Zerglings, and also calls them light units. What makes them lose was read as being melee against a shooter that steps away.
- **combos**: chose unit:sc2.terran.reaper kept; alternatives leave out. The wiki's line on threes dates from the second game's alpha and its one-volley example is stale.
- **combos**: chose unit:sc2.terran.hellion with role:raider, from the 2012 guide; alternatives leave combos to the Reaper itself. The guide is Wings of Liberty era; it suggests one raider, the other or both, which is a weak pairing.
- **Gap, mobility.traits**: used leap; wanted a passive hop between ledge levels. Leap is worded as walls or gaps and counts as a key.

### sc2.terran.hellion

15 hesitations, 3 gaps.

- **roles.secondary**: chose ["assault", "raider"]; alternatives ["raider", "assault"]; ["raider"]. roles.secondary step 2 lets a mode give a role and ranks it before step 4. The Hellbat mode is the only support for assault: its armour class stays light, so step 4 would not give it, and the rules say a weapon alone never gives assault. Whether a mode's toughness and short cone count at step 2 is left open.
- **armament.delivery**: chose projectile; alternatives hitscan. Sources disagree on one page (https://starcraft.fandom.com/wiki/Hellion, Attacks): one line says the weapon strikes at once, another that the flame takes time to arrive and can be stepped out of. The flamethrower family allows projectile only.
- **armament.traits**: chose ["splash", "pierce"]; alternatives ["splash"]; ["pierce"]. The page calls it splash damage in a line that strikes every unit along it. The splash rule speaks of an area around the impact, pierce of passing through to targets behind; a line fits both.
- **armament.traits**: chose ["splash"]; alternatives ["splash", "pierce"]; ["splash", "friendly-fire"]. A cone is an area, so no pierce. Only lore text on the Hellbat page warns friendly troops to stay clear; no versus line says the cone hurts allies.
- **armament.mount**: chose free-aim; alternatives body-aim. Proposal. No page read says how the gun is mounted and the chosen body has no turret, so the family default.
- **armament.mount**: chose free-aim; alternatives body-aim. Proposal. Same: nothing said about how the walker carries the cone.
- **body.plan**: chose open-mount; alternatives hull-turret; casemate. The page gives a light four-wheeled chassis and a driver in a pressurised cab, and names no turret. Open mount's tie-break wants exposed crew, which this is not.
- **modes.body.plan**: chose humanoid-mech; alternatives chicken-walker. No page read says whether the Hellbat has arms or backward-bending legs.
- **modes (armour)**: chose no mode armour: class stays light; alternatives armour-class medium in Hellbat mode. Step 2 (Light and Mechanical, so light) wins over step 4, which calls a light walker bigger than a soldier medium. Rule clear, result odd for the tougher form.
- **abilities.source**: chose innate; alternatives upgrade. The transform needs an Armory but no research. ability-sources does not say what a building requirement is; followed the batch note on morphs (innate, tech named in the summary). The upgrade choice would also add upgrade-in-field.
- **abilities.cooldown**: chose left out; alternatives spam. The ability box lists a few seconds as a cost beside a time icon; read as the change time, not a wait between uses.
- **countered_by.ref**: chose armour-class:medium; alternatives unit:sc2.protoss.stalker; unit:sc2.zerg.roach. The Hellion page names Stalkers and Roaches; rule 1 takes what decides it (armoured, no bonus). Marauders (light here), Ghosts and Queens, also named by sources, are left out.
- **countered_by.ref**: chose weapon-trait:splash; alternatives unit:sc2.zerg.baneling; leave out. The Hellbat page names Archons and Banelings (also Stalkers, Marauders, Ghosts); tying the two to area damage is our reading, and the link covers far more units than the reason.
- **counters.ref**: chose class:infantry; alternatives armour-class:unarmoured. The sources say light units; class:infantry also covers armoured soldiers, armour-class:unarmoured misses light machines such as workers.
- **combos**: chose role:anti-armour and unit:sc2.terran.siege-tank from the 2012 guide; alternatives leave out; class:infantry with unit:sc2.terran.marine. The guide lists Siege Tanks, Hellions and Thors together and suggests Hellions beside Marines against Zerglings or Zealots; it is Wings of Liberty era.
- **Gap, nature**: used crewed-machine; wanted a mode that adds or changes nature. As a Hellbat the unit is Biological as well as Mechanical (Medivacs heal it, anti-Biological bonuses apply); modes cannot carry a nature.
- **Gap, armament.traits**: used splash, pierce; wanted a must-stop-to-fire trait. The buggy has to stand still to use its flame.
- **Gap, body.plan**: used open-mount; wanted a light enclosed buggy with a weapon on its frame. Open mount is meant for exposed crew.

### Unclear rules

- (researcher) **Passive movement that is also a mobility trait**: abilities[] says use the word-list term instead of an ability; mobility-traits says a key trait needs its pattern. A passive leap (no key) fits neither cleanly.
- (researcher) **Roles from a mode**: roles.secondary step 2 does not say what a mode itself must show to give assault (armour, weapon reach, or a description of the form).
- (researcher) **A button gated by a building**: ability-sources covers research and purchases, not a button that appears once a building stands (Hellion transform, Armory).
- (researcher) **Line attacks**: The splash coding rule (area around the impact) and pierce do not say which a line of flame takes, or whether both.
- (researcher) **Matchups against named units of a broad group**: When a page names Zealots and Zerglings and calls them light units, rule 1 gives no single link (melee range, unarmoured, infantry).
- (checker) **Passive movement that is also a trait**: abilities[] sends an effect a word-list term covers to the term; the mobility-traits intro says a key trait needs its pattern. For a leap or teleport with no button the two pull apart. Existing data (Chrono Legionnaire) records both.
- (checker) **Roles from a mode**: roles.secondary step 2 names modes but not what a mode must show for a role without requires, such as assault. Say whether step 4's armour test binds the mode too.
- (checker) **Line attacks**: The splash and pierce rules do not say which one a hit along a line takes, or whether both.
- (checker) **Body plan of a closed buggy**: The open-mount meaning gives a buggy as its example, but its tie-break wants exposed crew. A small closed vehicle whose sources do not say how the gun sits has no plan by rule.
- (checker) **A button gated by a building**: ability-sources covers bought upgrades and research, not a button that appears once a building stands. Only the sc2 note on morphs points to innate.

## j03-sc2-terran: sc2.terran.ghost, sc2.terran.raven

### sc2.terran.ghost

13 hesitations, 5 gaps.

- **roles.primary**: chose anti-infantry; alternatives marksman; assault. Step 1 could not be read (Liquipedia). Step 3 fails because the rifle reaches only medium range; step 4 gives anti-infantry through the registry note on bonuses against Light. Rule clear, source for step 1 missing.
- **roles.secondary**: chose ["scout"]; alternatives []; ["area-denial"]; ["disabler"]. Scout enters at step 5 because the researched cloak meets its requires and the Cloaking page speaks of scouting for cloaked units in general. Step 5 does not say how closely the role must be tied to this unit. Area-denial would meet its requires through bombard-area (category area), but the nuke leaves nothing on the ground, so its description does not fit. Disabler fits EMP but fails its requires.
- **armament.family**: chose small-arms; alternatives sniper. The Small arms or Sniper tie-break takes sniper when the sources call the gun a sniper weapon. The C-10 rifle page (background text) says it serves both as an automatic weapon and as a sniper rifle. I followed the list's head rule, how the weapon behaves. With sniper, structures would leave can_target; the role stays the same.
- **armament.delivery**: chose hitscan; alternatives projectile. No page says how the shot travels, so the family default.
- **abilities.kind**: chose channel; alternatives active. Active or Channel: a source says it is cancelled when the Ghost takes damage, and the wiki speaks of channelling, which points to channel; the same tie-break says that aiming before an effect, and a timed action that ends by itself, are active. fire-power-shot lists only active.
- **abilities.cooldown**: chose spam; alternatives left out. The box gives a cooldown equal to the aiming time, so it may be no wait of its own. The band rule says to band the figure as given.
- **abilities.kind**: chose channel; alternatives active. The StarCraft II text only says the Ghost is frozen while aiming; that the strike is lost if it dies or acts is stated for the first game only. The held-designator variant uses channel.
- **abilities.source**: chose innate; alternatives upgrade. Every Ghost has the button, but each missile must be bought at the Ghost Academy. The Innate or Veterancy tie-break says a cost per use does not change the source; I applied that here.
- **abilities.cooldown**: chose left out; alternatives per-life. The stock comes from a building purchase, which the cooldown rule treats as another kind of stock; per-life is for refills at a resupply point.
- **armour.class**: chose unarmoured; alternatives light. The soldier rule gives light to a soldier with tougher armour data; step 2 with the registry note (Light and Biological) gives unarmoured. Step 2 followed; the health bar is far longer than the Marine's.
- **countered_by**: chose role:anti-armour; alternatives armour-class:medium; class:infantry; leave out. The page names Marauders and Stalkers without a cause. Matchups rule 1 falls back on their job, but the job is not what wins; the reason says the rifle loses its Light bonus.
- **counters**: chose armour-class:<=light; alternatives class:aircraft; unit:sc2.zerg.mutalisk. The Light attribute has no link kind of its own. The nearest link also covers Zerglings and Zealots, which sit in countered_by through weapon:blades (another situation).
- **counters**: chose pattern:cloak left out; alternatives pattern:cloak. The Ghost page names Observers and Dark Templar as shown by EMP. I kept that in abilities/2, because pattern:cloak already stands in countered_by for the Banshee.
- **Gap, abilities.patterns**: used none; wanted burn-energy. Emptying energy and shields in an area has no registered pattern.
- **Gap, roles**: used anti-infantry, scout; wanted marksman. The sniper shot is an ability; the rifle reaches only medium range.
- **Gap, roles**: used anti-infantry, scout; wanted disabler. EMP silences casters by draining them, but nothing coded can meet the requires until burn-energy exists.
- **Gap, roles**: used anti-infantry, scout; wanted siege. The nuke is an ability, so siege's weapon-based requires fail.
- **Gap, roles**: used anti-infantry, scout; wanted raider. Mineral-line harassment is named, but the unit is not fast.

### sc2.terran.raven

9 hesitations, 4 gaps.

- **roles.primary**: chose scout; alternatives area-denial; disabler; support. Step 2 asks for the main button or main action. The Raven has several equal buttons and an always-on detector; the rule does not rank them. Support fails its requires; Interference Matrix is research, so disabler does not count for the primary.
- **roles.secondary**: chose ["area-denial","disabler"]; alternatives ["disabler"]; ["area-denial"]. Area-denial at step 2 (Auto-Turret on every copy), disabler at step 5 (researched matrix). The turret lives so briefly that it hardly controls ground, though the tie-break names turrets.
- **nature**: chose uncrewed-machine; alternatives crewed-machine. The page says unmanned and steered from afar, but its vehicle box counts one Terran and one AI as crew.
- **class**: chose aircraft; alternatives drone. Drone needs a tiny or small body; the size came out medium, so aircraft (which allows a rarely remote-piloted flier).
- **body.size**: chose medium; alternatives large; small. No size example names a surveillance drone of this kind. Measured from the size circles: a little under two Marine-widths, clearly smaller than the Siege Tank.
- **body.plan**: chose rotorcraft; alternatives disc; fixed-wing. No source describes rotors; the term also covers VTOL airframes, and fixed-wing needs jet mobility.
- **abilities.patterns**: chose ["mark-target"]; alternatives []. The team-hits-harder half fits, the team-sees-it half does not. The brief names mark-target; a fit_note records the gap.
- **abilities.patterns**: chose ["disable-machine","upgrade-in-field"]; alternatives ["disable-machine","block-abilities","upgrade-in-field"]. It also stops living Psionic units, which disable-machine excludes; it stops attacks too, so block-abilities does not fit either.
- **countered_by**: chose unit:sc2.protoss.high-templar; alternatives resource:energy; role:disabler. No link names energy burning, so the unit links stand alone under Matchups rule 3 (the same for countered_by/2, the Ghost).
- **Gap, mobility.base**: used rotor; wanted . Fliers hover, yet only weapons marked for Air reach them.
- **Gap, roles**: used scout, area-denial, disabler; wanted support. Described as support, but heals, repairs and resupplies nothing.
- **Gap, abilities.patterns**: used disable-machine; wanted a version that also locks living casters. The matrix works on Psionic units too.
- **Gap, abilities.patterns**: used mark-target; wanted an armour-stripping variant. It makes the side hit harder but reveals nobody.

### Unclear rules

- (researcher) **Active or channel for an aimed shot that damage cancels**: One sentence of the tie-break (stops when interrupted) and another (aiming before the effect is not channel) point in opposite directions.
- (researcher) **Main button or main action of an unarmed caster (roles.primary step 2)**: The rule does not say which button counts when a unit has several equal ones, nor whether an always-on sensor can be the main action.
- (researcher) **Roles that rest on an ability**: Only the anti roles may meet their requires through a button. A sniper shot, an artillery call or an energy drain on a button can never give marksman, siege or disabler.
- (researcher) **A cooldown figure equal to the cast time**: The cooldown rule does not say whether to band it or to leave it out.
- (researcher) **A gun a source calls both an automatic and a sniper weapon**: The Small arms or Sniper tie-break does not say which use counts, or whether background text counts as the sources calling it a sniper weapon.
- (checker) **nature: uncrewed machine and psionic immunity**: The Raven is uncrewed by the wording of the rule (drone, remote-controlled), which by the word list makes it immune to psionic attacks, yet the High Templar's Feedback, a psionic power, drains and hurts it. Matchup rule text then points away from the game.
- (checker) **active or channel**: An aim that runs to its end by itself but is cancelled by damage or an order fits a sentence on each side of the tie-break.
- (checker) **cooldown equal to cast time**: The cooldown rule does not say whether a box figure that equals the aim time is a cooldown.
- (checker) **small arms or sniper**: The tie-break does not say whether a wiki's background text calling a gun a sniper rifle counts when its normal attack behaves as a rifle.
- (checker) **main button of an unarmed caster (roles.primary step 2)**: No order is given among several equal buttons and an always-on sensor.
- (checker) **roles resting on an ability**: Only anti roles may meet requires through a button, so a sniper shot, a nuke call or an energy drain can never give marksman, siege or disabler.

## j04-sc2-terran: sc2.terran.widow-mine, sc2.terran.siege-tank

### sc2.terran.widow-mine

20 hesitations, 4 gaps.

- **roles.primary**: chose assault; alternatives area-denial; anti-infantry. Rule clear, result odd. No readable role line; step 2 skips armed units; no siege or marksman reach; step 4 has no bonus against a kind (shields name none, and step 4 lacks the splash clause that secondary has); step 5 gives assault at medium speed. No step leads an armed mine to area-denial, though the wiki's own role field calls it area denial. Fit note added.
- **roles.secondary**: chose anti-infantry, area-denial; alternatives area-denial alone; anti-air. Splash weapon gives anti-infantry and the lay-mines pattern meets area-denial's requires, both at step 2 (button plus the alternate weapon), ordered by the roles list. Anti-air left out: it hits air but has no bonus, label or official strong-against text.
- **class**: chose drone; alternatives infantry; vehicle. Uncrewed robot of small size; the drone rule covers it. The wiki infobox has no soldier or vehicle class.
- **body.size**: chose small; alternatives tiny. Sizes: knee-high bots are tiny, units handled like a soldier are small. The wiki says just under half an armoured Terran's height; it takes two transport slots. No footprint source.
- **body.plan**: chose spider-frame; alternatives micro-bot. Four legs named in the wiki overview; micro-bot excludes prominent legs.
- **armament**: chose a weapon entry; alternatives an ability only (no weapon). Weapons vs abilities: the wiki draws the missile both as a unit-box weapon row and as an autocast ability box. It has no button of its own (digging in arms it), so it is a weapon.
- **armament.slot**: chose alternate, mode burrowed; alternatives primary, mode burrowed. primary is chosen among weapons the base form always has (none); alternate is 'swapped in by a button' but replaces nothing here. Followed Paired entries and the iron-harvest Nakovalnya precedent. The unit therefore has no primary, and the roles 'main weapon' was read as this entry.
- **armament.family**: chose guided-missiles; alternatives rockets; explosives. Rockets-or-guided tie-break: the 5.0.16 hotfix speaks of the mine's lock-on time (official), and 5.0.13 of a targeting line. No page read says the missile steers in flight. Explosives fits the mine but not lock-on delivery.
- **armament.delivery**: chose lock-on; alternatives projectile. Follows from the patch note's lock-on wording.
- **armament.damage**: chose explosive; alternatives armour-piercing. Damage step 5: no anti-armour label or bonus; a blast over an area takes the explosive exception.
- **armament.mount**: chose auto-target; alternatives free-aim. Aim tie-break (2) lists a deployed sentry gun, which a dug-in mine that fires by itself matches; (4), built into a small body, would give free-aim. Which one a player mine should be is a design choice.
- **armament.can_target**: chose infantry, ground-vehicle, low-air, high-air; alternatives also structure. The wiki says the attack targets units, not structures; whether the splash damages buildings beside the target is not said.
- **armament.traits**: chose splash, friendly-fire, shield-breaker, anti-air; alternatives magazine. Magazine left off: one shot per reload. Anti-air set because can_target has high-air. Shield-breaker from the extra damage to shields.
- **abilities.patterns**: chose burrow, lay-mines; alternatives burrow, lay-mines, cloak; deploy-siege-mode. Its hiding is that of burrowing (the burrow pattern already covers it), so no cloak link, though the registry note says to record each cloak with cloak and the wiki calls the buried mine cloaked; its list of cloaks does not name the mine. The mode's via is burrow, so no deploy-siege-mode.
- **abilities**: chose one entry (Activate/Deactivate Mine); alternatives a second passive entry for Concealment or Drilling Claws. The wiki gives Concealment its own box, but it only changes how the burrow works, which the abilities rule keeps in that ability's summary; no upgrade-in-field link since it adds no ability.
- **mobility.traits**: chose burrow; alternatives burrow and deploy-anchor. It goes underground and must dig out to move; deploy-anchor would need a deploy-siege-mode link.
- **sensors.sight**: chose medium, basis proposal; alternatives a sourced figure. The unit box's sight field is empty and no other page read gives it.
- **countered_by**: chose sensor:detector, range:>=long (reasoned); alternatives add weapon-trait:splash, speed:>=fast. No page read names what beats the mine.
- **combos**: chose role:transport plus unit:sc2.terran.medivac; alternatives empty list; add a Terran army screen. 5.0.13 speaks of mine drops without naming the transport.
- **abilities.summary**: chose not hidden while reloading unless Drilling Claws is researched; alternatives Armory alone, as two wiki boxes still say. The 5.0.13 patch note is followed; no later note through 5.0.17 changes it.
- **Gap, roles.primary**: used assault; wanted area-denial. An armed mine of medium speed falls to step 5.
- **Gap, armament.slot**: used alternate; wanted a primary that a mode gives. A weapon that only exists in a mode, on a unit whose base form is unarmed, fits neither primary nor alternate cleanly.
- **Gap, sensors.sight**: used medium (proposal); wanted . No sight figure found in any readable source; a later pass with Liquipedia access could fill it.
- **Gap, abilities**: used summary text; wanted . The attack alert on digging in near enemies (a warning to the victim) has no term; described in text only.

### sc2.terran.siege-tank

11 hesitations, 1 gaps.

- **roles.secondary**: chose anti-armour, anti-infantry; alternatives assault. Rule clear: both enter at step 2 (siege mode: bonus against Armored; splash); assault would only be step 4.
- **armament.family**: chose cannon; alternatives autocannon. Tie-break: an autocannon fires shells rapidly. Tank mode fires about as often as a rifle, but sources call them a tank's twin cannons and set them only against the slower siege gun.
- **armament.delivery**: chose projectile; alternatives hitscan. No page read says how the shot travels; family default.
- **armament.family**: chose artillery; alternatives cannon. Tie-break: the wiki calls it an artillery cannon and it outreaches the tank's sight, so artillery; yet it is aimed at a unit, not lobbed at a chosen ground point.
- **armament.delivery**: chose lobbed; alternatives projectile. Artillery allows only lobbed; the delivery term also covers targets the shooter cannot see; no page describes an arc.
- **armament.damage**: chose explosive; alternatives armour-piercing. Step 5's bonus-against-armour exception needs a family that allows it; artillery does not.
- **armament.mount**: chose slow-turret; alternatives limited-arc. Same turret as the tank gun; the tank is large and moves on the ground, though not while sieged. Tie-break wording about 'moves on the ground' could be read either way for the planted mode.
- **strengths**: chose immune:pull-target; alternatives leave out; note it only in the ability. 5.0.17 says Abduct cannot be cast on Siege Tanks without naming a mode; 5.0.15 and 5.0.16 spoke of sieged tanks. An unsieged tank may or may not be covered.
- **countered_by**: chose weapon:blades; alternatives class:infantry; speed:>=fast as its own entry. The guide names fast light melee units, flanking and catching tank mode; put in one entry.
- **counters**: chose armour-class:>=medium; alternatives armour-class:heavy; units only. Bonus is against the Armored attribute, which spans our light (Marauder-sized), medium and heavy classes; >=medium is the nearest link.
- **mobility.base**: chose tracks; alternatives cite none and add uncertain. Only the wiki's series page (not the StarCraft II unit page) says treads.
- **Gap, armament.damage**: used explosive; wanted armour-piercing allowed for artillery. Artillery shell with a bonus against armoured targets.

### Unclear rules

- (researcher) **Weapon slot for mode-only weapons**: Whether the only weapon of a unit that must deploy to fire is primary (main weapon, per Main weapon) or alternate (Paired entries). Should be decided once for all such units (Widow Mine, Lurker, Liberator-like).
- (researcher) **Roles for mines**: Steps 1 to 6 have no route to area-denial for an armed mine: step 2 covers only non-fighters and step 5 gives assault or raider. Likely to recur (Lurker, Swarm Host, Baneling).
- (researcher) **Aim tie-break in commanded games**: (2) auto-target names a deployed sentry gun; unclear whether a unit that is itself the deployed sentry counts, or (4) free-aim for small bodies applies.
- (researcher) **Band arithmetic in text**: The task asked to show the price arithmetic while the fields doc bars figures in text fields; the file words it, and the figures are in band_arithmetic here.
- (researcher) **Burrow versus cloak**: The registry note says to record each cloak with the cloak pattern; the wiki calls the buried Widow Mine cloaked but the note's list of cloaks omits it. Coded as burrow only.
- (checker) **Roles for an armed mine**: No role step leads an armed unit that waits buried to area-denial: step 2 is for units without a damaging weapon, and step 5 gives assault or raider. The Widow Mine becomes frontline assault. The Lurker and similar units may meet the same gap.
- (checker) **Slot of a weapon that only a mode gives**: When the base form is unarmed, primary is ruled out (base-form weapons only) and alternate is defined as replacing a weapon. The entry follows alternate, so the unit has no primary, while the role steps speak of the main weapon as the primary entry. One sentence for units that must deploy to fire would settle it.
- (checker) **Immunity to one ability out of a pattern**: The rules do not say whether immune:<pattern> may be used when the unit shrugs off one ability of that pattern but not another in the same game (Abduct and Graviton Beam under pull-target). It touches the Siege Tank and every Massive unit.
- (checker) **Official label quoted inside a wiki sentence**: The Roles list counts official text read through a page that copies it, but not a wiki's own words. It does not say what holds when a wiki sentence puts only the label in quote marks and footnotes the official page (A2/AD on the Widow Mine).
- (checker) **Burrow or cloak for the Widow Mine**: The registry note asks for a cloak link on every cloak, and the wiki calls the buried mine cloaked, yet the note lists only the mine's own burrow button. Burrow alone was kept.

## j05-sc2-terran: sc2.terran.cyclone, sc2.terran.thor

### sc2.terran.cyclone

14 hesitations, 2 gaps.

- **class**: chose vehicle (mobility tracks); alternatives walker. The wiki's history calls the piloted version a mech, but its infobox and overview give it treads, so it does not move on legs.
- **mobility.speed**: chose medium (speed_raw 1.5); alternatives fast. 4.73 / 3.15 is just over 1.5; the fields doc rounds to two decimals and bands the stored value, so it lands on the edge and goes to medium. Unrounded it is fast. This also decides whether raider is allowed.
- **roles.primary**: chose assault (step 5); alternatives raider. Speed medium after rounding and armour medium both rule out raider. The wiki calls it a harasser, which is not official text. No in-game description was readable.
- **roles.secondary**: chose empty; alternatives raider; anti-air; anti-armour. raider fails requires (fit_note). anti-air: hits air and the 5.0.11 note says Lock On puts threatening fliers first, but there is no bonus, label, strong-against text or air-only weapon. anti-armour: the wiki's anti-armoured wording comes from a 2016 preview of an old version and no current bonus exists.
- **body.plan**: chose launcher-rack; alternatives hull-turret. Body tie-break: built around exposed missile pods, no passenger space. No page says whether the pods sit on a turret.
- **body.size**: chose large; alternatives medium. No size example names it. Transport room 4 equals the Siege Tank's, which the size rule reads as tank-sized; a light assault car would be medium.
- **armament.family**: chose guided-missiles (so damage armour-piercing by default); alternatives rockets (damage explosive, delivery projectile). Rockets or guided missiles tie-break: the wiki says a lock-on system lets the pods fire, but no page says the missiles steer. In game, the normal attack and Lock On are separate.
- **armament.delivery**: chose lock-on; alternatives projectile. Follows the family choice; the sources' lock-on system may mean only the Lock On button.
- **armament.mount**: chose free-aim; alternatives slow-turret. No page says how the pods are mounted and launcher-rack gives no turret, so the family default fills in. If they are read as a turret on a large ground unit, step 5 gives slow-turret.
- **armament.can_target**: chose infantry, ground-vehicle, low-air, high-air, structure; alternatives without structure. can_target step 2 (lock-on lists only what it locks onto) against step 3: the UnitBox marks ground and air; structures rest on the 5.0.12 and 4.7.1 patch notes.
- **abilities.kind**: chose active; alternatives channel. It runs by itself once cast; nothing is held.
- **abilities.cooldown**: chose spam; alternatives . Band is clear for the wiki box's figure and also for the 5.0.13 figure; only the wiki gives the restored 5.0.11 value.
- **strengths**: chose hits:high-air for the anti-air point; alternatives hits:low-air. The game has one air layer and its fliers are coded as hovering (low air), while the weapon lists both.
- **combos**: chose role:anti-infantry, weapon-trait:slow (both reasoned); alternatives empty list. No page names a current Cyclone pairing.
- **Gap, abilities.patterns**: used none; wanted tether-to-target. No registry pattern covers Lock On.
- **Gap, roles**: used assault; wanted raider. Plays as hit-and-run but bands medium speed; recorded as a fit_note.

### sc2.terran.thor

13 hesitations, 1 gaps.

- **roles.secondary**: chose anti-air only; alternatives anti-air, anti-infantry. IMPORTANT for the merge pass. roles.secondary says a splash weapon (or a bonus, here vs Light) gives anti-infantry, which literally covers the air-only Javelin missiles. I left it out because the description 'clears soldiers and light targets' does not fit a unit that cannot hit soldiers with it. A literal reading adds anti-infantry as the second role.
- **body.size**: chose huge; alternatives large. Examples clash: 'giant mechs' (huge) against 'medium to assault mechs' (large; the UnitBox role is heavy assault mech). Measures clash too: transport room 8 is twice the Siege Tank's, but the collision figure 0.8125 is under the tank's 0.875.
- **armour.class**: chose super-heavy; alternatives heavy. Follows size: check A makes a huge t3 unit super-heavy; large would leave it heavy (Massive, step 2).
- **armament.family**: chose cannon; alternatives plasma; laser. The wiki calls Thor's Hammer a particle accelerator (UnitBox: particle beam). The plasma-or-cannon tie-break asks for the game's own description, which was not readable.
- **armament.delivery**: chose projectile (family default); alternatives hitscan; beam. No page read says how the shot travels; the name 'particle beam' does not count. In the game it appears to hit at once.
- **armament.mount**: chose body-aim (all three weapons); alternatives slow-turret; free-aim. Aim tie-break: guns on arms, launchers by the cockpit, no turret and nothing on how far the torso turns, so step 6. One could argue the source says nothing on the mount (family default free-aim) or that a huge walker's torso is its main turret.
- **armament.family**: chose rockets (explosive, projectile, anti-air trait); alternatives guided-missiles (lock-on). Tie-break: no page says the Javelins steer or lock; the wiki only calls them IFF fragmentation missiles.
- **armament.family**: chose cannon; alternatives autocannon; flak. Single 250mm shells, hand-chambered in the lore, but its wait is as short as the Hammer's. Not air-bursting.
- **armament.damage**: chose armour-piercing; alternatives explosive. Step 5: depleted uranium cores punching armoured aircraft read as anti-armour (first exception, and the family default). If that does not count, 'built mainly to bring down aircraft' gives explosive.
- **abilities.cooldown**: chose left out; alternatives spam. The wiki boxes label the figure Cooldown, but Thor/Development shows it is the switch time.
- **abilities.kind**: chose toggle; alternatives deploy. No page says whether the Thor can move during the switch; it moves in both states.
- **strengths**: chose immune:build-cover (Force Field) and size:huge naming the slow and Graviton Beam; alternatives immune:pull-target for Graviton Beam. The registry note asks for immune: to the pattern the Sentry/Phoenix entries link (not coded yet). Graviton Beam would likely be pull-target, but the Viper's Abduct (also pull-target) works on the Thor and sits in countered_by, so that immunity would be false.
- **countered_by**: chose range:long added for the wiki's 'range and mobility'; alternatives speed:>=fast. The wiki names both without saying which units.
- **Gap, strengths**: used size:huge; wanted an immune: link that names a weapon trait (slow). Massive units ignore the Marauder's slow; immune: takes only damage types, patterns and mobility traits.

### Unclear rules

- (researcher) **Anti-infantry from an air-only weapon**: The splash-weapon and bonus-vs-Light clauses reach anti-air splash weapons (Thor; probably Phoenix and Liberator too). The rules do not say whether the weapon must be able to hit infantry. One ruling is needed for all of them.
- (researcher) **Massive immunities**: Graviton Beam and Abduct would probably both link pull-target, but Massive units are immune to one and not the other.
- (researcher) **Speed ratio a hair over an edge**: Rounding first turns the Cyclone's ratio into an exact edge, which then goes to medium and removes raider.
- (researcher) **Mount of walker arm guns and unturreted pods**: 'The source says nothing about how the weapon is mounted' is unclear when a page says where it sits but not how it turns; it decides body-aim against the family default.
- (researcher) **Armour values in text**: The registry note says to mention 1 point of armour in armour.notes, while the Conventions forbid armour values as figures. I wrote it in words.
- (checker) **Speed ratio a hair over an edge**: speed_raw is rounded to two decimals and the stored value is banded, so the Cyclone (4.73 over 3.15, just above 1.5) lands on the edge and becomes medium. Unrounded it is fast. That keeps a hit-and-run unit out of raider. The value stays by the rule, with the uncertain entry and the fit_note.
- (checker) **Plasma or cannon when the page says neither shells nor energy bolts**: The tie-break names two cases only and asks for the game's own description. A particle gun known from a wiki's words falls between them, and the rule does not say which family is the fallback.
- (checker) **immune: with a pattern that covers two abilities**: The Thor now carries immune:pull-target in strengths and pattern:pull-target in countered_by. The settled reading allows it, but a reader of the links alone sees a contradiction.
- (checker) **A switch time that a page labels cooldown**: The cooldown bands leave out switches that only take time, but do not say what to do when an ability box prints that time in its cooldown line. Other units with such boxes may have been coded the other way.

## j06-sc2-terran: sc2.terran.viking, sc2.terran.liberator

### sc2.terran.viking

14 hesitations, 2 gaps.

- **roles.primary**: chose anti-air; alternatives anti-armour. Step 4 names both: the torpedoes hit only air, and they have a bonus against Armored. 'Largest bonus, else first named by official text' cannot settle it: a full restriction has no size and no official description was readable.
- **roles.secondary**: chose ['anti-armour']; alternatives []. Step 3 gives it through the torpedo bonus, but the role is described as killing vehicles and mechs and the torpedoes cannot reach any. The walker gun kills vehicles, yet its bonus is against Mechanical, which names none of the role targets.
- **body.plan**: chose rotorcraft; alternatives fixed-wing. A VTOL fighter coded as hovering flight; fixed-wing is listed for jet mobility only.
- **body.size**: chose large; alternatives medium. No source gives a size. Taken from the Sizes examples (jets large).
- **modes.body.plan**: chose humanoid-mech; alternatives chicken-walker. The wiki speaks of arms and legs; no page says which way the knees bend.
- **modes.body.size**: chose left out (stays large); alternatives medium. A light walker would be medium by the examples, but the infobox gives one collision size for the unit. The fields doc does not say when a mode's size should be set.
- **armament.family**: chose rockets; alternatives guided-missiles. The rule is clear (guided only if a source says it steers or homes) and no page read says so, though they are called torpedoes and missiles.
- **armament.mount**: chose free-aim; alternatives body-aim. Sources say nothing on the launchers' mounting, so the family default fills in; aim tie-break step 6 would give body-aim if wing or nose launchers were stated.
- **armament.family**: chose machine-gun; alternatives autocannon. A Gatling cannon with no word on shells or bullets; a rotary gun counts as autocannon only with shells.
- **armament.damage**: chose kinetic; alternatives armour-piercing. The bonus is against Mechanical, not armoured targets, so neither exception of step 5 applies as written.
- **armament.mount**: chose free-aim; alternatives body-aim. Arm guns on a walker with no mounting statement; family default.
- **counters**: chose class:aircraft; alternatives armour-class:>=medium; speed:<=slow. The sources mean slow, armoured capital fliers. class:aircraft also covers light fliers, against which the reason is false; the other links would take in ground units the torpedoes cannot hit.
- **countered_by**: chose speed:>=fast; alternatives class:aircraft; unit:sc2.protoss.phoenix. Matchups rule 1: speed is what the Viking page says beats the reach.
- **counters**: chose unit:sc2.protoss.colossus alone; alternatives class:walker plus the unit link. Allowed alone only if every word-list link would be false for most covered units; judged so for this one AA-reachable walker.
- **Gap, mobility.base**: used rotor; wanted a hovering flier that only anti-air reaches. One air layer: fliers hover and stop, yet only weapons marked for Air reach them.
- **Gap, roles**: used anti-air, anti-armour; wanted raider. The wiki describes hit-and-run and worker raids, but speed is medium, so raider's requires fails.

### sc2.terran.liberator

10 hesitations, 3 gaps.

- **roles.secondary**: chose ['assault']; alternatives []; ['anti-infantry']; ['assault','anti-infantry']. Step 4 gives assault on medium armour and a medium-range main weapon, though the role is described as leading pushes. The splash clause would give anti-infantry, but these rockets cannot hit any soldier, so the description does not fit.
- **armament.family**: chose rockets; alternatives guided-missiles. Same as the Viking: called missiles, never said to steer.
- **armament.mount**: chose free-aim; alternatives body-aim. Twin launchers with no word on how they turn; family default.
- **armament.family**: chose plasma (so damage energy); alternatives cannon (damage armour-piercing). The tie-break asks for the game's own description to say plasma, or shells for cannon. Only the wiki's own prose says plasma cannon (citing Blizzard's unit page); nothing says shells.
- **armament.mount**: chose limited-arc; alternatives free-aim; body-aim. It fires only into one chosen circle, which is partial coverage but not the hull or door arc the tie-break describes.
- **armament.range**: chose off-screen; alternatives long. Long by reach and one step past the stock sight since 5.0.15, so the first off-screen reason holds as written; yet anchoring itself gives sight of the circle.
- **armament.delivery**: chose projectile; alternatives hitscan; beam. No page read says how the shot travels; family default.
- **body.size**: chose large; alternatives medium. The wiki calls it a medium-sized gunship; the examples put attack helicopters and jets at large, and examples win.
- **counters**: chose target:ground-vehicle; alternatives armour-class:>=heavy; class:vehicle. The sources speak of most ground targets and single out the Thor's armour; one entry for vehicles and walkers was taken and infantry left out as overkill.
- **countered_by**: chose role:anti-air; alternatives leave out. Blizzard's comment links Queens to lower use without saying how; reasoned, and noted in uncertain.
- **Gap, mobility.base**: used rotor; wanted a hovering flier that only anti-air reaches. Same as the Viking.
- **Gap, roles**: used anti-air, assault; wanted siege. A deployed long-reach gun with single-target shots that cannot attack buildings fails siege's coding rule.
- **Gap, roles**: used anti-air, assault; wanted anti-armour. The anchored cannon kills armoured ground units, but has no bonus, official strong-against text or anti-tank label.

### Unclear rules

- (researcher) **roles.primary step 4 with two targets**: 'Largest bonus' does not say how a weapon that can hit nothing else ranks against a numeric bonus.
- (researcher) **roles.secondary splash clause**: 'Anti-infantry ... for a splash weapon' does not except splash weapons that can only hit air, while the role's description is about soldiers and light targets.
- (researcher) **roles.secondary step 4 assault**: Armour plus range alone makes an air-only anti-air craft a frontline assault candidate.
- (researcher) **off-screen and deploy vision**: The sight figure is the default mode's, even for a weapon that exists only in a mode that grants its own sight of the target area.
- (researcher) **plasma or cannon**: No instruction for a gun whose shots no official text describes and no source calls shells.
- (researcher) **modes[].body.size**: Optional with no rule on when a folded form takes another size.
- (checker) **anti-armour from a weapon that hits only fliers**: The settled readings rule out anti-infantry and assault for such a weapon because those roles are about the ground. Anti-armour is described as killing vehicles and mechs, yet a bonus against Armored still gives it to the Viking's torpedoes. One line should say whether armoured fliers count.
- (checker) **roles.primary step 4: a full restriction against a bonus**: Largest bonus does not say how a weapon that can hit nothing else ranks beside one with a numeric bonus. Taking the restriction as the larger would settle the Viking.
- (checker) **modes[].body.size**: No rule says whether a transformed form is sized on its own (examples, then measurements) or keeps the base form's size when the source gives one collision figure.
- (checker) **rotary gun with no word on its rounds**: The machine gun or autocannon tie-break needs bullets or shells. It gives no default when a page only calls the gun a better version of a named autocannon.
- (checker) **plasma or cannon**: The tie-break rests on the game's own description. It does not say what to do when only a wiki, pointing at an official page nobody can read now, calls the gun plasma.

## j07-sc2-terran: sc2.terran.medivac, sc2.terran.banshee

### sc2.terran.medivac

17 hesitations, 2 gaps.

- **roles.primary**: chose support; alternatives transport. Step 1 gives nothing (in-game description unreadable). Step 2 says main button or main action: Heal is the main button, carrying may be the main action, and the rule does not say which wins. Universal load keys were not counted as a button. The wiki infobox lists transport-like jobs before medical evacuation.
- **roles.secondary**: chose [transport]; alternatives []. Passengers enter at step 5 of roles.secondary; scout, raider and assault fail their rules.
- **armour.class**: chose medium; alternatives light. Step 2 (registry note: Armored, bigger than infantry) decides. The step 4 class descriptions would call helicopters and planes light.
- **body.size**: chose large; alternatives medium. Sizes names transport helicopters as large; a light scout helicopter would be medium. No page gives the footprint.
- **armour.models**: chose flat-pool; alternatives damage-reduction. One point of armour takes under a quarter of the Marine hit, so the coding rule keeps it out; the rule was clear.
- **crew.passengers.seats**: chose 8 (cargo slots); alternatives a lower body count of riders. The registry note sets seats to the slot count; riders take 1 to 8 slots, which the field cannot show.
- **abilities.kind**: chose active; alternatives passive; channel; toggle. It is an autocast cast on one target: a button with a hotkey, so active. No kind term describes autocast.
- **abilities.cooldown**: chose short; alternatives medium. The box figure sits just under the short/medium edge and does not state its game speed; taken as Faster.
- **abilities**: chose name Passenger seats, passive innate, Load Nearby described in its summary; alternatives a separate load/unload ability. Universal keys stay off; the reverted Load Nearby is not an ability at 5.0.17.
- **weaknesses.ref**: chose class:aircraft; alternatives pattern:carry-passengers; armour-class:medium. Matchups rule 5: a unit with no weapon hangs the lack on the part it carries or else its class. class:aircraft is a loose reading (it describes the unit as a flier).
- **countered_by.ref**: chose unit:sc2.protoss.high-templar; alternatives damage:psionic; leave it out. Feedback is an ability, and the damage: link kind describes weapons. Used a standalone unit link (Matchups rule 3). Reasoned, since the High templar page does not name the Medivac. Ghost EMP (energy drain) was left out to keep the list short.
- **counters**: chose delivery:projectile (quick pickup dodges Stalker shots); alternatives empty list. Matchups rule 5 allows what it foils by itself; the source is a 2009 pre-release battle report cited by the wiki, and the Stalker weapon delivery is not coded yet.
- **combos.ref**: chose class:walker; alternatives class:vehicle. Assumes the Thor will be coded as a walker.
- **sources.kind**: chose guide; alternatives official. The registry note sets kind guide for the Blizzard 2012 guide.
- **confidence**: chose medium; alternatives high. Only the wiki has a page about the unit; the Blizzard guide pages mention it but are not its own page or a unit-list entry.
- **on_death.outcomes**: chose bail-out (proposal); alternatives respawn. Decision 3C for a crewed machine that is not infantry; the lore gives 1 to 2 pilots. Rider fate not written (registry note).
- **flavour_affinity**: chose [] (empty); alternatives ["allied"]. Allied favours support but nothing else matches, so it scores 1, not 2.
- **Gap, mobility.base**: used rotor; wanted a hovering flier that only anti-air weapons reach. This game's fliers hover but only weapons marked for Air reach them. Recorded in fit_notes.
- **Gap, crew.passengers**: used 8 passenger-cargo seats; wanted capacity in slots with a slot size per rider, soldiers or vehicles. Sizes are given in crew.notes only.

### sc2.terran.banshee

16 hesitations, 2 gaps.

- **roles.primary**: chose assault; alternatives raider; anti-armour. Rule was clear, source was not: no readable official line, no weapon bonus, stock speed 1.22 is medium, so step 5 gives assault. It plays as a raider, and the wiki says strong against heavy armour (wiki words, so step 4 does not fire). A description line naming a role would overturn this.
- **roles.secondary**: chose [raider]; alternatives []; [raider, scout]. Raider meets its speed requirement only through the Hyperflight Rotors research (step 5, upgrades); a number-only upgrade is otherwise kept in notes, so it is unclear whether it can carry a role. Scout via the cloak meets the requires (stealth pattern) but the description (finds and marks) does not fit.
- **armament.family**: chose rockets; alternatives guided-missiles. The weapon page calls it a kind of stinger missile and the lore speaks of poor guidance, but no page says it steers or homes.
- **armament.damage**: chose explosive; alternatives armour-piercing. The weapon page calls the warhead high explosive and also says it is made to get through the heaviest plating (lore). The armour-piercing exception names anti-tank or anti-armour, built to kill vehicles, or a bonus; whether the plating sentence counts is a judgement. No splash in versus either.
- **armament.mount**: chose free-aim; alternatives body-aim. No page says how the launchers are mounted, so the family default; the model art suggests fixed pods, which would be body-aim.
- **armament.range**: chose medium; alternatives . The unit box has no plain versus range: the only figure is on a line marked for a co-op commander. Figure and family default agree.
- **cost_band.band**: chose low; alternatives medium. The rule was clear; the price sits just under the medium threshold.
- **body.size**: chose large; alternatives medium. Sizes names attack helicopters and jets as large; no page gives the footprint.
- **abilities.kind**: chose toggle; alternatives active. Separate cloak and decloak keys that undo each other, one entry.
- **abilities**: chose Cloaking Field only; Hyperflight Rotors in mobility.notes; alternatives a passive upgrade entry for the rotors. Research that only changes numbers goes in notes (Paired entries).
- **weaknesses.ref**: chose weapon:rockets; alternatives hits:ground-vehicle; armour-class:light. Rule 5: the gap (no anti-air) hangs on the weapon that causes it.
- **countered_by.ref**: chose unit:sc2.protoss.high-templar; alternatives damage:psionic; resource:energy. Feedback and Psionic Storm are abilities; no word-list or pattern link covers punishing stored energy.
- **counters.ref**: chose range:melee; alternatives weapon:blades; unit link to the Dark templar. Named for what makes the loser lose (it cannot reach a flier). Partly reasoned: the Dark templar page recommends Banshees.
- **lineage**: chose left out; alternatives banshee. Halo Wars games may have a Covenant Banshee doing a similar attack-flyer job. The rule links same or nearly same name and job, but speaks of the same design and excludes unrelated series only for real-world vehicles.
- **confidence**: chose medium; alternatives high. Only one site has a page about the unit.
- **flavour_affinity**: chose [] (empty); alternatives ["soviet"]. Frontline assault is a Soviet favoured role but rockets are not favoured, so it scores 1.
- **Gap, mobility.base**: used rotor; wanted a hovering flier that only anti-air weapons reach. Same as the Medivac. Recorded in fit_notes.
- **Gap, countered_by**: used unit:sc2.protoss.high-templar; wanted a link for an ability that punishes or drains energy. damage: links describe weapons only; also touches sc2.terran.medivac countered_by/1.

### Unclear rules

- (researcher) **roles step 2 for a healer-transport**: Main button or main action does not say which wins when the only button heals and the carrying uses universal keys.
- (researcher) **roles.secondary step 5 with a speed research**: A role whose requires is met only by a number-only upgrade is allowed by the wording, but the validator flags it; the note to record it in atypical is written only for step 2.
- (researcher) **lineage across unrelated franchises**: Same name and job (a Banshee attack flyer) versus same design: the rule does not settle two fictional units from unrelated series.
- (researcher) **matchup links for abilities**: No link kind describes an enemy ability such as Feedback or EMP unless it has a pattern; damage: is defined on weapons.
- (researcher) **figures in armour notes**: Conventions ban armour values as figures while the sc2 registry note says to mention a point of armour in armour.notes; followed the note, worded as a single point.
- (checker) **roles.primary step 5 for a slow gunship**: A light attack aircraft with a medium stock speed can only come out as Frontline assault, whose description (leads pushes, soaks damage) is false for the Banshee. Step 5 has no answer for a fragile generalist that is not fast.
- (checker) **roles.primary step 2, main button or main action**: When the button heals and the carrying uses universal keys, the two tests give different roles and nothing says which wins (Medivac; the same question may arise for other healer-carriers).
- (checker) **roles.secondary step 5 with a speed research**: The wording lets an upgrade give a role and meet its requires, but it does not say whether a research that only changes a number counts as a part that gives a role. The Zergling and other units with speed research need the same answer.
- (checker) **matchup links for energy drains**: Feedback and EMP punish stored energy; no link kind or pattern says so. A pattern for it would replace the lone High Templar links on both units.

## j08-sc2-terran: sc2.terran.battlecruiser

### sc2.terran.battlecruiser

24 hesitations, 3 gaps.

- **body.size**: chose huge; alternatives large. No example names a space warship (huge lists giant mechs and airships; large lists jets and helicopters). No footprint figure. Judged from size data: the Massive page calls Massive the highest size class with twice the Siege Tank's transport room, while the UnitBox collision radius is only about 1.4 times the Siege Tank's, which would read as large. This decides armour/class and one atypical entry. The same Massive-equals-twice-the-room reading would also make the ground Massive units (Thor, Ultralisk, Colossus) huge; the merge pass should keep them consistent.
- **armour.class**: chose super-heavy; alternatives heavy. Check A makes huge units at t3 super-heavy; the registry note says other Massive units are heavy unless check A applies, so it hangs wholly on body/size.
- **body.plan**: chose rotorcraft; alternatives envelope; disc. No plan fits a hovering warship; envelope needs airship mobility, fit_note added.
- **mobility.base**: chose rotor; alternatives airship. The registry note says to code all sc2 fliers as hovering flight; airship would suit the slow looming bulk, but the note settles it.
- **roles.primary**: chose assault; alternatives siege. Official description line not readable (Liquipedia not requested). No damage bonus, so step 5 gives assault. Siege fails step 3: the main weapon is medium range.
- **roles.secondary**: chose anti-air; alternatives (none); siege; anti-infantry; anti-armour. The rule on labels is clear but the source is thin: only the wiki overview's wording of an anti-air attack labels the air battery, and the weapon entry merges it with the ground one. Siege: Yamato is long range but a single aimed shot, so siege's coding rule is not met (it says a long-range missile or cannon alone is not siege), although the Yamato page calls its reach effective for sieging. Anti-infantry: only 'good against' wording, no splash, lasers are not small arms. Anti-armour: Yamato gives no bonus. Raider recorded as a fit_note because speed fails.
- **armament.family**: chose laser; alternatives plasma. Named laser batteries; no page says how the current shots behave. The development page speaks of bolts in pre-release builds, which would point to plasma.
- **armament.delivery**: chose beam; alternatives hitscan; projectile. No travel is described for the released game, so the family default applies.
- **armament.damage**: chose energy; alternatives (none). Family default by step 5; no damage_map and no bonus.
- **armament**: chose one entry for both batteries; alternatives two entries (ground and air). Weapon entries rule 2 merges one family on one attack order; the rule was clear.
- **armament.can_target**: chose infantry, ground-vehicle, low-air, high-air, structure; alternatives without structure. Structures follow can_target step 3: the UnitBox marks the battery for ground and the family allows structures.
- **armament.mount**: chose free-aim; alternatives body-aim. Proposal. Aim tie-break step 5 (aircraft turret); turrets are only mentioned in the 4.11 bug fixes.
- **crew.model**: chose solo; alternatives driver-gunner. The two batteries are picked by target type, so the driver-gunner coding rule excludes them.
- **abilities.patterns**: chose fire-power-shot, upgrade-in-field; alternatives fire-power-shot. Upgrade-in-field because the Fusion Core research reaches ships already built; the registry note states this for per-type research in general, and no page read says it for Weapon Refit by name.
- **abilities.kind**: chose active; alternatives channel. The charge is a timed action that completes on its own; no page read says whether moving or a stop order cancels it (the box only gives a use time).
- **abilities**: chose no separate passive for moving while attacking; alternatives passive ability. It is part of how the weapon works (Weapons vs abilities), so it sits in the weapon summary and mobility notes.
- **strengths**: chose armour-class:super-heavy, Massive immunities named in the reason; alternatives immune:<pattern>. The registry asks to record Massive immunities; none of Concussive Shells, Force Field or Graviton Beam can reach a flier anyway, and no immune: link would be true (Abduct, a pull, does work on it).
- **countered_by**: chose pattern:mind-control; alternatives leave out. Reasoned: the Infestor page makes only heroic units immune, and the development page says Neural Parasite no longer interrupts Yamato.
- **countered_by**: chose pattern:disable-machine; alternatives pattern:block-abilities. Interference Matrix stops both attacks and abilities of a mechanical unit; disable-machine names electric or EMP shutdowns, block-abilities leaves attacks free, so the former is closer.
- **countered_by**: chose role:anti-air without unit: links; alternatives add unit:sc2.zerg.corruptor, unit:sc2.protoss.tempest, unit:sc2.terran.viking. The sources name units; rule 3 allows unit links beside the job link but the list was kept short.
- **counters**: chose armour-class:<=light; alternatives class:infantry plus a second entry for light fliers; weapon:small-arms. The overview names targets on the ground and in the air, and also groups of weak, low-armour units; one entry covers them. Sentries, one of the named units, may not be coded light or lower.
- **mobility.traits**: chose teleport; alternatives (none). Tactical Jump; rule clear.
- **sensors.sight**: chose medium; alternatives long. Ratio about 1.33, clearly medium; listed only because it sees further than the reference.
- **confidence**: chose medium; alternatives high. Only one site (the StarCraft Wiki) has pages about the unit; patch notes do not count toward high.
- **Gap, body.plan**: used rotorcraft; wanted hovering capital warship hull. No body plan for a spaceship.
- **Gap, mobility.base**: used rotor; wanted a flier that hovers but is reached only by anti-air weapons. sc2 has one air layer that only air-marked weapons reach.
- **Gap, roles**: used assault, anti-air; wanted raider. Raiding by jump, but raider requires fast speed.

### Unclear rules

- (researcher) **Size of Massive units**: Whether the Massive attribute (highest size class, 8 transport slots against the tank's 4, the Massive page) counts as game size data for huge. It flips armour class through check A.
- (researcher) **Registry note on Massive immunities**: It asks to record them in strengths, but for flying Massive units the three effects could never reach them.
- (researcher) **Label for a merged weapon**: Whether wording that labels only one gun of a merged entry (the air battery's anti-air attack) gives the role at roles.secondary step 3. It was taken to.
- (checker) **Massive immunities on fliers**: The registry note lists the Massive fliers with the ground units and asks for the immunity as a strength. For a flier it says nothing useful: Force Field, Concussive Shells and Graviton Beam are used on ground units, while Abduct, the pull that matters to it, works. The rule was followed, with an uncertain entry; the merge pass may want to limit it to ground units.
- (checker) **Size of Massive fliers**: The settled line speaks of a Massive unit that takes 8 transport slots. No transport carries a flier, and its UnitBox leaves the transport size empty; the Massive page gives the 8 slots right after a sentence on ground units. The line was read as covering fliers too. It decides huge and, through check A, super-heavy.
- (checker) **Family default beam for rapid laser shots**: With no page on how the shots travel, the rule gives beam, a held ray, although the unit fires many separate small shots a second. Hitscan would describe that better, but no written step gives it. The value stays, with its uncertain entry.
- (checker) **Label on one gun of a merged entry**: Whether a label on only one of two merged batteries gives the role at roles.secondary step 3 is not written. It was read as yes, since the registry note judges by the UnitBox row and roles.secondary speaks of any sourced part of the unit.

## j09-sc2-zerg: sc2.zerg.zergling, sc2.zerg.baneling

### sc2.zerg.zergling

11 hesitations, 1 gaps.

- **roles.primary**: chose assault; alternatives raider. Step 1 has no readable line. Stock speed is in the medium band, so step 5 gives assault although the unit is known as a harasser. The rule is clear; the in-game description could not be read.
- **roles.secondary**: chose raider (in atypical); alternatives empty; raider plus scout. roles.secondary step 5 lets an upgrade give a role and meet its requires; here the part is a speed research (Metabolic Boost), a number-only research that is not an ability, weapon or option. The rule does not say whether that counts. Scout left off: only the wiki calls it a scout, and speed alone needs official text.
- **body.size**: chose small; alternatives tiny. No footprint given; it takes one infantry transport slot, which the sizes rule reads as small.
- **body.plan**: chose beast; alternatives none. Clear for a creature. Mobility is foot because class infantry allows only foot or jetpack, though it runs on four or more legs (legs-multi is for walkers and drones).
- **armament.mount**: chose free-aim; alternatives body-aim. Aim tie-break step 4 (carried by a creature, small body). body-aim would suit claws at the front of a runner.
- **abilities.cooldown**: chose left out; alternatives per-life. The morph uses up the Zergling for good, close to an action that uses up the unit; the source gives no cooldown and it only takes time to finish.
- **strengths**: chose speed:medium; alternatives mobility:foot; leave out. The strength is being quick, but stock speed reads medium; the reason leans on the upgrade.
- **countered_by**: chose standalone unit:sc2.protoss.zealot; alternatives armour-model:regen-shield; weapon:blades; leave out. Rule 3: no word-list link holds for what makes the Zealot win without also covering units the Zergling beats.
- **counters**: chose standalone unit:sc2.zerg.hydralisk; alternatives range:medium; leave out. The wiki names it as a target; no word-list link holds for the reason. It is a same-race mirror matchup. Weakest entry of the unit.
- **countered_by**: chose weapon-trait:splash first, Hellion and Baneling as unit links; alternatives weapon:flamethrower as its own entry. Matchups rules 1 and 3; the flame attacks are covered by splash.
- **confidence**: chose medium; alternatives high. One established wiki; patch notes do not count toward high.
- **Gap, mobility.base**: used foot; wanted a many-legged infantry creature. Infantry allows only foot or jetpack; the code is valid, the fit is loose. No fit_note added.

### sc2.zerg.baneling

19 hesitations, 2 gaps.

- **roles.primary**: chose anti-infantry; alternatives siege; assault. Step 4: the game gives extra damage against Light. The larger building bonus names no role target.
- **roles.secondary**: chose area-denial (through the Burrow research, step 5); alternatives empty with a fit_note; area-denial not claimed because lay-mines not linked. The role needs an Area pattern, which only the lay-mines link supplies (see abilities/2/patterns). No role covers the anti-building job: siege requires reach.
- **armour.class**: chose unarmoured; alternatives light. Neither Light nor Armored, so the sc2 note sends it to step 4; the soldier rule makes a creature unarmoured unless its game data gives tougher armour than the basic soldier. Whether having no Light attribute (no anti-light bonus taken) counts as tougher armour is not said.
- **body.size**: chose small; alternatives medium. Takes two transport slots, like the Marauder; no footprint given.
- **armament.family**: chose explosives; alternatives chemical; blades. The hit is an acid burst, but chemical is for hazards that linger and this one does not; explosives covers suicide bombs.
- **armament.damage**: chose explosive; alternatives toxic. Step 5 default. Acid might suggest toxic, but the family does not allow toxic and no damage category is given.
- **armament.range**: chose melee; alternatives short. The attack triggers at a touching reach, the burst spreads much further around the point.
- **armament.mount**: chose radial; alternatives free-aim. Aim tie-break step 1 (hits all round at once) taken over step 4 (built into a small body).
- **armament**: chose one entry, with the Attack Buildings line in its summary; alternatives a second entry for Attack Buildings (alternate with the toggle, both linking switch-weapon-mode). The UnitBox lists it as a second gun line. Weapon entry rules 1 and 2 merge it (same family, seat and attack), and nothing is silenced while the switch is on.
- **armament.patterns**: chose self-destruct; alternatives none. The attack itself is the self-destruct, and so is the Explode button.
- **abilities**: chose Explode as its own active ability, per-life; alternatives fold into the weapon. A separate button (also works burrowed), so it gets an entry under abilities.
- **abilities**: chose toggle with no pattern, kept as its own entry; alternatives part of the weapon (autocast-style switch, no entry); switch-weapon-mode. The registry note says switching an autocast on or off is part of that ability. This is a button of its own with its own box, and it changes what the weapon picks by itself, so it was kept; the task also asks for it.
- **abilities.kind**: chose deploy; alternatives toggle. Same reading as the Widow Mine: dug in it cannot move and is a stronger trap.
- **abilities.patterns**: chose burrow, self-destruct, lay-mines, upgrade-in-field; alternatives without lay-mines. The task brief names burrow and self-destruct only. lay-mines has a be-the-mine variant (linked by the Widow Mine) that the buried Baneling with automatic unburrow also passes: a hidden thing that waits for contact, answered by detection, and fliers never touch it. Dropping it also drops area-denial (needs an Area pattern) to a fit_note.
- **modes**: chose burrowed mode via burrow; alternatives no mode. Same as the Widow Mine: the unit cannot move in it. It is only from a research.
- **on_death.outcomes**: chose death-blast alone; alternatives death-blast plus respawn. The source shows the blast; the default is never added.
- **countered_by**: chose armour-class:>=medium; alternatives role:anti-armour; unit:sc2.protoss.stalker and unit:sc2.zerg.roach. The wiki names Thors, Stalkers and Roaches; the Roach is probably not medium in our classes, so it is left out of this reason.
- **countered_by**: chose six entries; alternatives drop the aircraft entry. Rule 7 allows a sixth when it adds a reason; the aircraft one is the rule 5 lack. Psionic Storm linked as pattern:leave-hazard-zone (its ranged-storm variant), which should match whatever the High Templar entry links. Force Field left out: no Sentry entry yet to show which pattern it links.
- **weaknesses**: chose speed:medium; alternatives leave out. The weakness compares with what it chases and with fire on the approach; stock speed reads medium.
- **Gap, roles**: used anti-infantry, area-denial; wanted a job for breaking buildings at close range. Buildings take its largest hit and the wiki calls it strong against weak buildings, but siege needs long reach or lobbed or dropped fire. Not added as a fit_note in the file.
- **Gap, abilities.patterns**: used none; wanted allow-building-targets. A targeting switch (fit_note in the file).

### Unclear rules

- (researcher) **Secondary role from a speed-only research**: roles.secondary step 5 names upgrades, but it is unclear whether a research that only raises speed (which elsewhere only goes in notes and never changes bands) can give raider or scout and meet the speed requirement. Should read alike for every unit with a speed research (Zealot Charge, Roach, Hydralisk and so on).
- (researcher) **Armour class of a unit neither Light nor Armored**: The sc2 note sends it to step 4, whose class descriptions name no such creature; the soldier rule decides, but not whether lacking the Light attribute is tougher armour (Baneling, Queen, Ravager).
- (researcher) **Targeting switches as abilities**: The registry note treats autocast on or off as part of an ability; it does not say whether a switch that widens what the basic attack picks (Enable Attack Building) is an entry.
- (researcher) **lay-mines for a unit that is itself the mine once**: The pattern summary speaks of planting mines from a stock; the be-the-mine variant covers a reusable unit. A single-use buried bomb sits between it and self-destruct buried-trap. Should be settled with the Widow Mine and any other burrowing bomb.
- (checker) **Raider through a speed research: which source may describe the raids**: The settled reading names the wiki; the Zergling's raids are described only in Blizzard's 2012 guide. The notes bar that guide from steps 1 and 4 and secondary step 1, and say it counts only for a matchup; secondary step 5 is not mentioned. One answer is needed for every unit with a speed research.
- (checker) **lay-mines for a unit that is itself a one-time mine**: The pattern summary is about planting from a stock, and the be-the-mine variant about a unit that reloads. A bomb that buries itself and is spent sits between that and the buried-trap variant of self-destruct.
- (checker) **Secondary role for damage to buildings at close range**: The Baneling's largest hit is on buildings, but siege needs reach, a lob or a drop, so no role says it. Recorded as a fit_note.

## j10-sc2-zerg: sc2.zerg.roach, sc2.zerg.ravager

### sc2.zerg.roach

18 hesitations, 3 gaps.

- **class**: chose walker; alternatives infantry. Infantry's description names war animals but says small hitbox, cover and entering buildings, and its mobility is on foot; walker names war beasts only when giant. Walker was chosen so that many legs is not an atypical pairing. No rule settles a medium war creature. Merge pass should hold all Zerg creatures to one reading.
- **mobility.base**: chose legs-multi; alternatives foot. No page read states a leg count; many legs is read from the creature as the game shows it (not from a source). Follows with class.
- **mobility.handling**: chose pivot; alternatives strafe. Default of many legs; the strafe exception is only for tiny or small units. A player version of a scuttling creature might well strafe.
- **mobility.traits**: chose burrow; alternatives no trait. Burrow and Tunneling Claws are both research; the stock-values rule speaks of bands, not traits. Followed the registry note that records the Stalker's researched Blink as teleport. Ravager gets none (shared burrow only, per the game-wide list).
- **body.size**: chose medium; alternatives small. No size example covers it. Footprint about 1.67 Marines across (rule: two to three soldier-widths is medium, one is small), so it falls between; transport room 2 equals the Marauder's, which the registry note calls infantry-sized. Decides armour class too. Hydralisk (same footprint and room) must be coded the same way.
- **armour.class**: chose medium; alternatives light. Step 2 with the registry note: Armored, medium unless infantry-sized; hangs on body/size.
- **armament.family**: chose chemical; alternatives cannon; plasma; small-arms. Acid is named only by chemical, whose description is a lingering hazard; this spit hits one target and leaves nothing. Chemical forces toxic damage. Cannon (single heavy shot with a pause) would give armour-piercing. Fit notes added.
- **armament.range**: chose medium; alternatives short. Rule is clear (4 to the Marine's 5 is 0.8); noted only because the family default is short.
- **armament**: chose separate blades entry, secondary; alternatives no entry, mention in armament/0. The unit box lists Claws as a second gun and the wiki says it does the same damage up close, so one-weapon-per-family gives its own entry. It may be only an attack animation in the game data.
- **abilities**: chose one Burrow entry that also links heal-self; alternatives a second passive entry, Rapid Regeneration, linking heal-self. The patch note and a wiki box name the passive, which could satisfy the passive-entry clause; read instead as part of what burrowing does (burrow variant mend-below).
- **abilities.patterns**: chose burrow, heal-self, upgrade-in-field; alternatives burrow and upgrade-in-field only. heal-self is for a heal on a key; here the key is Burrow and the heal comes with it. The task names heal-self.
- **abilities.kind**: chose deploy; alternatives toggle. Stock Burrow cannot move when down (deploy); with Tunneling Claws it can (toggle). Took the state before further upgrades.
- **modes**: chose a burrowed mode via burrow; alternatives no mode. Follows the Widow Mine's burrowed mode; no alternate weapon needs it here. No mobility in the mode, since stock burrow cannot move.
- **abilities.patterns**: chose upgrade-in-field; alternatives also heal-self. The morph restores health in practice (5.0.11 comment), but it is not the heal-self interaction.
- **roles.secondary**: chose empty; alternatives scout; raider. Burrow's pattern carries stealth-and-deception as a second category, which may meet scout's requires, but nothing in the unit finds or marks enemies. The wiki's harassment remark needs speed upgrades; raider requires fast.
- **countered_by**: chose role:anti-armour plus unit links, aircraft, detector; alternatives armour-class:heavy or a unit link for the Ultralisk. The Roach page also names Ultralisks, Thors, lurkers; Ultralisks left out of the list since no good word link and the list was already five.
- **sensors.sight**: chose medium, in-game; alternatives . Sight 9 as the Marine. That burrowed units see less comes only from the unread saved page, so it is not mentioned.
- **confidence**: chose medium; alternatives . One wiki plus patch notes.
- **Gap, armament.family**: used chemical; wanted direct acid spit. Chemical describes a lingering hazard.
- **Gap, armament.damage**: used toxic; wanted plain corrosive or kinetic. Toxic's weak-against-crewed-machines hint is wrong for this attack.
- **Gap, class**: used walker; wanted medium war creature. Neither infantry nor walker fits cleanly; applies to most Zerg.

### sc2.zerg.ravager

15 hesitations, 2 gaps.

- **class**: chose walker; alternatives infantry. Same gap; walker fits the Ravager better (large).
- **mobility.base**: chose legs-multi; alternatives foot. Same.
- **mobility.handling**: chose pivot; alternatives strafe. Same.
- **body.size**: chose large; alternatives medium. No footprint figure in its unit box. The stand-in rule (transport room equals the Siege Tank's) gives large; a tabletop remark compares it with the Stalker, which would likely be medium. Whether that remark counts as a source giving the footprint is open.
- **armour.class**: chose light; alternatives unarmoured; medium. Neither Light nor Armored. Soldier rule: tougher armour than the basic rifle infantry gives light; here that is one point of flat armour, which may be too little to count (then unarmoured). Step 4 read as a light walker bigger than a soldier would give medium. The soldier rule says it wins over every step.
- **armament.family**: chose plasma; alternatives chemical; cannon. Name (Plasma Discharge) and background text say plasma; the family is meant to be judged by behaviour, and no page describes the shot in play. The plasma or cannon tie-break asks for the game's own description, which was not read.
- **armament.delivery**: chose projectile; alternatives hitscan. Family default; no page states the shot's travel.
- **roles.primary**: chose assault; alternatives siege. Siege fails its requires on the weapon (medium, not lobbed); the lobbed long bile is an ability. The rules were clear enough, the result is odd for an artillery unit.
- **roles.secondary**: chose empty; alternatives siege; anti-air; area-denial. Roles step 2 lets a button meet requires only for anti roles, so siege is left out with a fit note. Anti-air: the bile hits air but with a delay on a spot, no official anti-air label or bonus. Area-denial: bombard-area's category is area, which meets requires, but nothing stays on the ground (tie-break).
- **abilities.cooldown**: chose short; alternatives none. Wiki box gives the figure; no patch note read changes it.
- **abilities.summary**: chose says nothing about hurting friends; alternatives friendly fire. The box speaks of enemies only; bombard-area says most strikes hurt either side. Not read either way.
- **abilities.patterns**: chose bombard-area only, with a fit note for breaking barriers; alternatives a new pattern for destroying barriers. Treated as a property of the strike, not its own mechanic.
- **cost_band**: chose raw 400, low; alternatives . Rule clear: Roach 75+3x25 plus morph 25+3x75. Listed because the unit box also shows supply, left out.
- **countered_by**: chose role:anti-armour beside the Immortal and Marauder units; alternatives unit links alone. Neither gets a bonus on the Ravager, so the role link may mislead for other anti-armour units; used matchups rule 1's fallback to the job the unit is given.
- **counters**: chose pattern:deploy-siege-mode, Siege Tank, Liberator, Sentry, structures; alternatives class:vehicle. The source names units only; the link is our reading of why they are caught. That the Liberator and Warp Prism link deploy-siege-mode depends on how those units are coded.
- **Gap, roles.primary**: used assault; wanted siege. Requires ignores a lobbed long-range ability.
- **Gap, abilities.patterns**: used bombard-area; wanted destroys barriers. Force Field breaking is not in the pattern.

### Unclear rules

- (researcher) **class of medium and large creatures**: Infantry vs walker for war beasts that are medium or large; drags mobility (foot vs many legs) with it.
- (researcher) **mobility traits unlocked by research**: Stock values covers bands, weapons, abilities and seats but does not say whether a researched movement trait is recorded.
- (researcher) **soldier rule and small flat armour**: Whether one point of armour over the basic infantry counts as tougher armour (Zerg units without Light or Armored).
- (researcher) **roles from a siege-like button**: Only anti roles may meet requires through a button, so an artillery unit whose artillery is an ability cannot claim siege.
- (researcher) **ability kind when research changes it**: Burrow is deploy before Tunneling Claws and toggle after.
- (researcher) **tier.gate string**: The validator wants the whole tier_map gate text, including the parenthesis for Roach Warren.
- (checker) **siege from a button**: An artillery creature whose artillery is an ability (Corrosive Bile) comes out as assault with no secondary role, because only anti roles may meet requires through a button. The result looks wrong for the Ravager; the value stays, with fit notes and an uncertain entry.
- (checker) **ability kind that further research changes**: Burrow is deploy with its own research and toggle once Tunneling Claws is in. The note asks whether the unit can move below without saying at which research level; read here as with the unlocking research only.
- (checker) **countered by, for a named unit whose job does not decide the matchup**: Matchups rule 1 falls back to the job the sources give the named unit, even when the reason admits that this job's bonus does not apply.

## j11-sc2-zerg: sc2.zerg.hydralisk, sc2.zerg.lurker

### sc2.zerg.hydralisk

11 hesitations, 1 gaps.

- **roles.primary**: chose assault; alternatives anti-air. Role steps: no line names its job. Step 4 takes patch-note wording that the unit is strong against a kind of target; the 5.0.12 comment only says it answers enemy switches to air and backs up ground armies, which was not read as such wording.
- **roles.secondary**: chose [] (none); alternatives anti-air; anti-infantry. Secondary anti roles need a bonus, official strong-against wording, a label of the weapon, or a weapon that hits nothing else. The spines have none of these, though the unit is the usual Zerg ground answer to fliers.
- **flavour_affinity**: chose [] (none); alternatives soviet; empire. No Zerg flavour in games.json; under the scoring steps no flavour scored enough to be listed (soviet and empire had one point each). Proposal field.
- **body.size**: chose medium (class infantry); alternatives small. Settled creature rule (collision circle against the Marine). Recorded consequence: unarmoured at medium size is atypical.
- **mobility.traits**: chose [] (none); alternatives boost. The only burst is the researched Lunge. The stock-values convention sends what upgrades change to notes, but speaks of bands; nothing says whether a trait follows an unlocked button. No page gives Lunge a cooldown, and the boost term leaves out a burst with no limit.
- **mobility.handling**: chose strafe; alternatives pivot; weighty. On-foot default applied to a creature; nothing read shows a reason to change it.
- **armament.family**: chose small-arms; alternatives cannon; flak. No family for a creature's natural shot; thrown blades, which small arms includes, was the nearest. The anti-air trait lifts it to high air with no atypical entry.
- **armament.delivery**: chose projectile; alternatives hitscan. No shot speed; rests on campaign wording and on a versus remark about Point Defense Drone. The family default is hitscan.
- **armament**: chose separate secondary weapon entry (blades, melee); alternatives fold the claw swipe into the spine entry summary. Weapon entries rule: what the sources present as one weapon is one entry; the unit box gives the claws their own weapon row.
- **abilities.cooldown**: chose per-life, ability source innate, pattern upgrade-in-field; alternatives no cooldown field. Settled rule for a one-way morph.
- **countered_by**: chose splash, Siege Tank, armour-class >=medium, blades; alternatives add class:infantry. The Marine page says Marines in larger numbers beat Hydralisks; left out to keep the list short and because the same numbers point holds for many units.
- **Gap, roles.secondary**: used none; wanted anti-air. A general ground-and-air shooter known for beating fliers has no route to anti-air without a bonus or a label.

### sc2.zerg.lurker

13 hesitations, 1 gaps.

- **roles.primary**: chose siege; alternatives area-denial. Step 1 takes the 2015 beta note calling it a siege unit (old, but a design note); step 3 gives siege too. The wiki box's zone-controlling wording would point at area denial.
- **roles.secondary**: chose anti-armour, anti-infantry; alternatives raider; area-denial. Anti-armour from the bonus against Armored, anti-infantry from splash. The wiki also speaks of harassment, but raider needs a fast unit and it is medium.
- **armament.family**: chose small-arms; alternatives cannon; explosives; area family. No family for spines bursting out of the ground in a line; thrown blades reading, as for the parent. Fit note added. Cannon would give a soviet flavour.
- **armament.delivery**: chose projectile; alternatives hitscan; placed. No shot speed; the 5.0.15 fixes speak of the spikes progressing across the ground.
- **armament.traits**: chose splash, pierce; alternatives splash only; pierce only. It hurts everything along a line: read as both area damage and passing through targets.
- **armament.mount**: chose free-aim; alternatives auto-target; limited-arc. The Widow Mine precedent used auto-target because it fires by itself; the Lurker takes attack orders like any unit.
- **abilities.patterns**: chose burrow, deploy-siege-mode (both on the weapon too); alternatives burrow only. Paired entries says both link one swap pattern, the mode's via (burrow), plus what the swapped-in weapon does. deploy-siege-mode was added because planting to gain a weapon passes the pattern-link test on its own and the task names it; the Widow Mine entry linked no such second pattern.
- **modes.via**: chose burrow; alternatives deploy-siege-mode. The mode is entered by burrowing.
- **cost_band.raw**: chose 650; alternatives 600. Two wiki boxes disagree on the morph's minerals; the unit and cocoon boxes were taken. Same band either way.
- **sensors.sight**: chose medium; alternatives . Sources disagree on the figure (unit box against the wiki's 5.0.14 log); the band is the same.
- **body.size**: chose large; alternatives huge; medium. No footprint or transport figure; large as a non-Massive walker under the creature rules.
- **mobility.handling**: chose pivot; alternatives strafe. Default for many legs kept.
- **countered_by**: chose detector, aircraft, anti-armour, bombard-area, lay-smoke; alternatives damage:armour-piercing; unit links. Bile is reasoned from the Ravager being named plus the Lurker being unable to move; Blinding Cloud rests on a sub-page crediting patch 4.11.
- **Gap, armament.family**: used small-arms; wanted a spike line that erupts from the ground. No weapon family fits.

### Unclear rules

- (researcher) **Role step 4 and patch comments**: Whether a design comment saying a unit answers enemy air switches counts as strong-against wording. It decides the Hydralisk's primary.
- (researcher) **Traits from research**: Stock values speaks of bands and says upgrade changes go in notes; it does not say whether a mobility trait is coded for a burst that only research gives.
- (researcher) **Paired entries for a burrow-gated weapon**: One swap pattern (the via) against also linking deploy-siege-mode when planting to fight fits it too.
- (researcher) **Natural weapons**: No family covers a creature's own spines; the batch may want one reading for all Zerg.
- (checker) **Role step 4 and council comments**: The rules do not say whether a patch comment that a unit is there to answer air units counts as official text calling it strong against them. It decides the Hydralisk's primary role.
- (checker) **Mobility traits from research**: Sensor traits are stock-only in so many words; mobility traits are not, while the stock-values convention speaks of bands and of notes. One sentence should say whether a researched movement button brings its trait.
- (checker) **Burrow and deploy-anchor on one button**: A unit that digs in to fight fits both traits. The data now follows the pattern link: deploy-siege-mode brings deploy-anchor.
- (checker) **Natural weapons of creatures**: No weapon family covers a creature's own spines. The batch should hold one reading for all Zerg.
- (checker) **Hold fire on the Lurker**: The wiki gives the Lurker its own hold-fire buttons, usable only while burrowed, but the registry note lists hold fire among the basic orders. It stays off, and the burrow summary mentions it.

## j12-sc2-zerg: sc2.zerg.queen, sc2.zerg.overlord

### sc2.zerg.queen

15 hesitations, 6 gaps.

- **roles.primary**: chose assault; alternatives support. The rule is clear, the result is odd. No official role line could be read (step 1). Step 2 passes over any unit with a real weapon, so her healing button is never looked at; step 4 finds no bonus; step 5 gives assault at very slow speed. The wiki opening line says support unit, in its own words. Same shape as the Widow Mine and the Slave Miner. If the in-game description says support, step 1 changes it.
- **roles.secondary**: chose support, engineer; alternatives support, anti-air; support, buffer; support alone. Step 2 (innate buttons) ranks before step 3 (weapons), so a second button role pushes anti-air out. Engineer is read from the creep tumour: the wiki makes it a structure, and it serves the whole side; the Thunderhead entry set the same precedent. The engineer description names barracks, outposts and supply points, so whether a creep tumour counts is open. If it does not, anti-air takes the place.
- **class**: chose infantry; alternatives walker. The class text allows a war animal as infantry but also speaks of a small hitbox, and her footprint is medium. The power-suit body sends medium bodies to walker; the creature body has no such rule. The prep list also says infantry.
- **mobility.base**: chose foot; alternatives legs-multi. The wiki gives her crab-like legs. Many legs excludes infantry and very slow speed (two breaks); on foot breaks only on speed. Other many-legged Zerg ground units should read alike.
- **body.size**: chose medium; alternatives small; large. No size example covers a creature bigger than a dog, so measured: a circle a little over two Marines wide (unit boxes). The same circle equals the Siege Tank, which the examples call large; the soldier test comes first.
- **armour.class**: chose light; alternatives unarmoured; medium. Neither Light nor Armored, so the registry note sends her to step 4. The soldier rule gives light to tougher armour data, and she has one point of armour against none. The rule names a tougher type, attribute or body armour, not a point value, so this is a reading.
- **armament**: chose one merged entry; alternatives two entries: Talons (primary) and Acid Spines (secondary). The wiki lists two weapons. Weapon entries rule 2 merges different guns of one family on one attack order, each against its own targets (its example is a ground and an air battery). If the Talons were read as blades or the Acid Spines as chemical, there would be two entries.
- **armament.family**: chose small-arms; alternatives blades; chemical. No family for natural projectiles. The Talons have a melee and a missile form in the unit box; the later range rise and the shared missile upgrade point to a shot. Nothing shows the acid leaving a zone. The Hydralisk should read alike.
- **armament.can_target**: chose infantry, ground vehicle, structure, low air, high air; alternatives . Rule clear: ground mark and air mark in the unit box.
- **abilities.cooldown**: chose left out; alternatives short. The ability box shows a wait, but says only a tumour uses it, once. The cooldown field does not say what to do with a wait that belongs to what the ability placed.
- **abilities.cooldown and abilities.cooldown**: chose spam; alternatives left out. The boxes give very short cooldowns, so the band follows the figure; energy is what really limits both, so the band reads misleadingly.
- **abilities.summary**: chose three Larvae; alternatives four. One wiki box gives both figures, three for Legacy of the Void.
- **countered_by**: chose class:infantry; alternatives weapon:small-arms; weapon:blades. The wiki names three units with no reason. Marines shoot, Zerglings and Zealots strike up close; what they share is being cheap foot troops.
- **counters**: chose weapon:flamethrower; alternatives class:vehicle; role:raider. The Hellion is named without a reason; its bonus against Light units does nothing to her, so the flame was taken as what makes it lose.
- **sources**: chose three wiki or official pages and two pages of the 2012 guide; alternatives the 4.7.1 or 5.0.12 notes, the Creep page. A guide must be cited to count, official and wiki pages need not, so the guide pages took slots and the others are named in uncertain.
- **Gap, roles.primary**: used assault; wanted support. An armed caster never reaches step 2.
- **Gap, roles**: used assault, support, engineer; wanted anti-air. No third secondary place for her air-only attack.
- **Gap, armament.family**: used small-arms; wanted a family for natural projectiles. Spines and quills of living creatures.
- **Gap, mobility.speed**: used very-slow; wanted a speed that depends on the ground. On creep she would be medium.
- **Gap, abilities.patterns**: used (empty); wanted spread-favoured-ground. Creep tumours.
- **Gap, abilities.patterns**: used (empty); wanted boost-production. Extra Larvae at a base.

### sc2.zerg.overlord

10 hesitations, 5 gaps.

- **roles.primary**: chose logistics; alternatives transport; scout; buffer. Step 2 asks for the role of the main action. Providing supply fits only the alias supply; the tie-break speaks of resources gathered, carried or earned, and a raised cap is none of these. Whether that is step 2 or step 6 (closest fit) makes no difference to the term. Transport and scout fail their requires on the stock unit.
- **roles.secondary**: chose buffer, transport; alternatives transport alone; transport, buffer. Buffer rests on the creep button at step 2: faster ground for allies while it lasts. The description asks for an aura or a timed call; a patch it keeps up by holding still is near an aura. Transport enters at step 5 through the bought seats and is clear.
- **mobility.base**: chose rotor; alternatives airship. The registry note asks for hovering flight for every flier. It floats on gas sacs, but airship is for t3.
- **body.size**: chose medium; alternatives large; huge. Measured: a circle a little over two and a half Marines wide gives medium by the soldier test, yet it is slightly wider than the Siege Tank, which is large by example. Background text makes it far bigger. The rule does not say what to do when the two yardsticks disagree. The Raven was measured the same way.
- **body.plan**: chose beast; alternatives envelope. Rule clear: a creature. The gas sacs only suggest the envelope.
- **abilities.kind**: chose deploy; alternatives toggle; channel. The deploy or toggle tie-break decides by whether it can move in both states. Blizzard's 2012 guide says it makes creep only while standing still and the 5.0.12 comment speaks of stopping first. No mode was recorded, since its form does not change; the rules do not say whether every deploy ability needs one.
- **abilities.source**: chose innate; alternatives upgrade. The wiki box says it is researched by itself when a Lair is made; nothing is bought, so the convention settled for Terran gives innate.
- **abilities.cooldown**: chose per-life; alternatives left out. The cooldown rule gives per life to an action that uses up the unit. A morph ends the Overlord but the player keeps a unit. The other morphing Zerg units should be coded alike.
- **counters**: chose empty; alternatives an entry for what it slips past. Matchups rule 5: it harms nothing and no source names what it slips past.
- **countered_by**: chose class:aircraft; alternatives role:anti-air; speed:>=fast. The wiki names a kind of unit (cheaper air units), so rule 1 gives the class.
- **Gap, roles.primary**: used logistics; wanted a role for units that hold up the unit cap. It gathers and delivers nothing.
- **Gap, roles**: used logistics, buffer, transport; wanted scout. Used as the early scout, but fails the requires.
- **Gap, mobility.base**: used rotor; wanted a floating flight type below t3. Hovers, yet only weapons marked for Air reach it.
- **Gap, abilities.patterns**: used (empty); wanted raise-team-cap. Supply while alive.
- **Gap, abilities.patterns**: used (empty); wanted spread-favoured-ground. Dripped creep.

### Unclear rules

- (researcher) **Size measured by soldier-widths and by the tank at once**: In StarCraft II the Siege Tank's own circle is a little over two Marines wide, so a unit as wide as the tank is medium by the soldier test and large by the tank test. The order of the text gives medium; the merge pass may want one reading for all Zerg.
- (researcher) **Creep as a role**: The same mechanic gives engineer on the Queen (a structure) and buffer on the Overlord (a patch it drips). Each follows the words of the lists, but one reading for both may be better.
- (researcher) **Class and mobility of ground creatures larger than a soldier**: Nothing says when a creature stops being infantry on foot and becomes a walker on many legs. All Zerg ground units need one answer.
- (researcher) **Armour points and the soldier rule**: It is not said whether one more point of flat armour counts as tougher armour data.
- (researcher) **Morph and per-life**: It is not said whether turning into another unit uses up the unit for the cooldown field.
- (researcher) **Cooldown figure beside an energy cost**: A tiny cooldown bands as spammable although energy is what limits the button.
- (checker) **Queen roles: the step order hides her main jobs**: By the steps the Queen is a frontline assault unit with support and engineer; anti-air, carried by a separate air-only attack, drops as third, and support cannot be primary for an armed caster.
- (checker) **A unit cap as a role**: No role covers raising the side unit cap. The logistics alias supply points one way and its tie-break (gathered, carried or earned) the other; step 2 also offers a minor button.
- (checker) **Main button or main action**: roles.primary step 2 does not say what to do when the main action is passive with no fitting role while a lesser button has one.
- (checker) **Denying a building spot as a matchup**: Matchups rule 5 does not say whether stopping an enemy building from being placed counts as something the unit foils.
- (checker) **A deploy ability with no mode**: The rules do not say whether a button coded deploy must have a modes entry, and a mode needs a pattern in via.

## j13-sc2-zerg: sc2.zerg.infestor, sc2.zerg.viper

### sc2.zerg.infestor

16 hesitations, 3 gaps.

- **roles.primary**: chose anti-infantry; alternatives disabler. Step 2 asks for a role whose requires the stock unit meets. Fungal Growth is the only innate cast and fits disabler by description, but it links no registered pattern, and mind-control (from research anyway) has conversion as its main category, so the control requirement fails; the validator would print a requires break. Step 6 then gives the closest role with no unmet requires, with a fit_note wanting disabler. If snare-in-area is registered under control, disabler becomes the step 2 answer. The brief of the prep guessed disabler.
- **roles.secondary**: chose ["buffer"]; alternatives []; ["buffer","disabler"]. Buffer enters at step 5 through the researched Microbial Shroud. Disabler fails its requires for the reason above.
- **abilities.patterns**: chose []; alternatives ["block-abilities"]; ["block-abilities","reveal-area"]; ["leave-hazard-zone"]. The Pattern links rule bars a link for a part that only looks like the pattern. Fungal Growth locks only escapes (Blink, Tactical Jump, burrowing, boarding), not keys in general, so block-abilities was left off; the registry note asks for the uncloaking in the summary only.
- **class**: chose infantry; alternatives walker. Infantry names war animals but also a small body; walker is for giant war beasts. No rule places a creature between the two. Infantry follows the prep list, which guesses it for every Zerg ground creature but the Ultralisk.
- **body.size**: chose medium; alternatives small. No size example names it. The circle after 4.7.1 is about one and two thirds Marine-widths, between small (one) and medium (two to three). It rides in as much transport room as the Marauder, which was coded small.
- **armour.class**: chose medium; alternatives light. Follows from the size: the sc2 note codes Armored units light only at body size small.
- **abilities.kind**: chose channel; alternatives active. The tie-break is clear; the source is not. The versus box is silent; the page says that the campaign version needs no channelling, and the development page says that the versus one was made channelled in the beta.
- **abilities.patterns**: chose ["rally-allies","upgrade-in-field"]; alternatives ["raise-shield","upgrade-in-field"]; ["lay-smoke","upgrade-in-field"]. The cloud halves ranged damage and soaks no set amount, so rally-allies fits better than raise-shield; no page says that it blocks sight. The brief names rally-allies.
- **abilities.source**: chose upgrade; alternatives innate. The box says moving below is known from the start, but the button exists only after the Burrow research at the Hatchery.
- **modes**: chose one burrowed mode, speed slow; alternatives no mode. The modes field names deploy, siege and transform modes; the finished Widow Mine has a burrowed mode through the burrow pattern, and the Infestor moves at another speed below ground, so the same reading was used.
- **mobility.traits**: chose ["burrow"]; alternatives []. The trait needs a research. Traits are not bands, and the registry note asks for the trait on units that do more than the shared burrow.
- **countered_by**: chose unit:sc2.protoss.high-templar; alternatives resource:energy; role:disabler. No link names energy burning, so the unit link stands alone under Matchups rule 3, as on the finished Raven (the same for the Ghost entry, and for both on the viper).
- **countered_by**: chose immune:mind-control; alternatives armour-class:>=heavy; unit:sc2.zerg.ultralisk. The page names only the Ultralisk; what decides it is the immunity.
- **counters**: chose cost:>=high; alternatives class:walker; armour-class:>=heavy. The pages name Thors, Colossi and Immortals, all walkers, but what makes Neural Parasite pay is the price of the victim. The link misses the Immortal, which is medium.
- **counters**: chose class:aircraft; alternatives speed:>=fast; unit:sc2.zerg.mutalisk. Two pages name the Mutalisk without a reason. The Air page says that Fungal Growth reaches fliers.
- **combos**: chose role:assault; alternatives weapon:small-arms; unit:sc2.zerg.hydralisk. Hydralisks and Roaches are not coded yet; assault is the job the steps would give both.
- **Gap, roles.primary**: used anti-infantry; wanted disabler. The requires of disabler cannot be met by an ability with no registered pattern.
- **Gap, abilities.patterns**: used none; wanted snare-in-area. An area hit that slows, hurts, reveals and locks escapes.
- **Gap, class**: used infantry; wanted a creature bigger than a soldier. Sits between infantry and walker; will recur on most Zerg ground units.

### sc2.zerg.viper

9 hesitations, 4 gaps.

- **roles.secondary**: chose ["anti-air"]; alternatives []. Step 2 lets a button that harms one kind of target give its anti role. Parasitic Bomb does; the requires break is recorded in atypical.
- **body.size**: chose medium; alternatives large; small. No footprint figure on any page read and no example for a flying creature. The rule has no fallback for a flier without a size figure.
- **abilities.patterns**: chose ["infest-vehicle"]; alternatives ["leave-hazard-zone"]; ["infest-vehicle","leave-hazard-zone"]. The contagion variant names this ability. The cloud stays in place if the host dies first, but it otherwise follows a flier, so it is no ground zone.
- **abilities.kind**: chose channel; alternatives active. The box gives a timed drain only. The patch 2.1 notes, as copied by the wiki, speak of channelling.
- **abilities.cooldown**: chose spam; alternatives left out. The box gives a tiny cooldown, shorter than the drain. The rule bands the figure alone and does not say what to do when it is shorter than the effect.
- **abilities.patterns**: chose []; alternatives ["sacrifice-for-allies"]; ["drain-health"]. sacrifice-for-allies has a feed-the-caster variant, but nothing dies and no ally gains; drain-health is planned and describes draining a target, seen as an enemy.
- **counters**: chose cost:>=high; alternatives armour-class:>=heavy; unit:sc2.terran.thor. Named victims are the Thor and the Battlecruiser. Heavy would also cover the Siege Tank, which 5.0.17 bars from Abduct.
- **countered_by**: chose hits:high-air; alternatives role:anti-air. Any gun that reaches air hurts it, not only anti-air specialists. Same choice as on the finished Raven.
- **confidence**: chose medium; alternatives high. An official Blizzard article of 2015 has one paragraph on the Viper, but it is a background teaser for three units and states no rule of play, and the settled convention gives medium to a unit that rests on the StarCraft Wiki and patch notes.
- **Gap, mobility.base**: used rotor; wanted . Fliers hover, yet only weapons marked for Air reach them.
- **Gap, roles**: used disabler, anti-air; wanted area-denial. Blinding Cloud denies ground, but lay-smoke has area only as a second category.
- **Gap, abilities.patterns**: used infest-vehicle; wanted a parasite thrown from range onto any flier. The caster does not latch on itself, living fliers can be hosts, and nothing removes it.
- **Gap, abilities.patterns**: used none; wanted consume-ally-for-energy. Drains a friendly building for energy.

### Unclear rules

- (researcher) **Role of a unit whose main button has no pattern yet**: roles.primary step 2 needs the requires met, so a pure caster whose innate cast is still a proposed pattern falls to step 6 and gets an odd role. Better to settle it once the merge pass has registered the new patterns.
- (researcher) **category links and also_in**: The word lists do not say whether a category link counts the also_in categories of a pattern. The validator reads the main category only. It decides disabler (mind-control) and area-denial (lay-smoke).
- (researcher) **Size of a creature or flier with no figure**: The size stand-ins are a chassis, game data or transport room; a flier without a size circle has none of them, and no fallback band is named.
- (researcher) **Size between one and two soldier-widths**: Small is one soldier, medium two to three. Zerg creatures often fall between; one cut-off would keep them alike, since size decides light or medium armour for Armored units.
- (researcher) **Cooldown shorter than the effect itself**: The rule bands the figure alone, which makes a long channelled drain look spammable.
- (researcher) **Burrow as a mode**: The modes field does not name burrowing. The Widow Mine has such a mode; the Roach and Lurker should follow one reading.
- (checker) **A control ability with no pattern**: disabler cannot take its requires from an ability, so the Infestor, whose one innate cast is a heavy area slow, comes out anti-infantry. That looks wrong for the unit; its uncertain entry at roles/primary and its fit_notes say so.
- (checker) **Category links and also_in**: The validator reads only the main category of a pattern (scripts/validate.mjs, the category link). lay-smoke therefore gives the Viper no area denial, and mind-control gives the Infestor no control. The word lists do not say whether this is meant.
- (checker) **Cooldown shorter than the effect**: Consume bands as spam from its cooldown figure although one use runs far longer.

## j14-sc2-zerg: sc2.zerg.overseer, sc2.zerg.swarm-host

### sc2.zerg.overseer

12 hesitations, 5 gaps.

- **roles.primary**: chose scout; alternatives . The outcome is the same by step 1 or step 2; the doubt is the step. The notes file says this unit has no readable official line, but its wiki page (Observation section) quotes the in-game Collections unit description, which speaks of scouting. I read that as official text for step 1.
- **roles.secondary**: chose infiltrator; alternatives disabler; logistics; none. Infiltrator covers both buttons by its description (passing as the enemy, shutting down a building). Disabler fails its requires while Contaminate has no pattern. Logistics: the list gives supply as an alias, but its tie-break asks for resources gathered or earned by the unit's own action, which raising the unit cap is not. The Overlord was coded logistics (merge notes), so the merge pass may want the two alike.
- **mobility.traits**: chose deploy-anchor; alternatives no trait. The trait asks for a stronger stationary mode; Oversight Mode only sees further. Followed the Siege Tank and Liberator, which carry it with deploy-siege-mode.
- **armour.class**: chose medium; alternatives light. Step 2 (Armored, bigger than infantry) gives medium, although the class list names flying machines as light. The step order is clear.
- **abilities.patterns**: chose disguise; alternatives launch-drones; produce-unit-in-field; spawn-decoy. The pattern describes the unit itself wearing the cover; here a spawned body wears it. The task names disguise. The other three are about fighting minions, lasting units or fakes that draw fire.
- **abilities.patterns**: chose empty, with a fit note; alternatives capture-structure; block-abilities. Capture-structure needs reaching the building to take it or sabotage it from inside; block-abilities is about units' abilities. Neither gives the same counterplay.
- **abilities.summary**: chose says the switch takes a few seconds; alternatives leave the time out. The ability box gives an unlabelled cost figure that I read as the switch time; the same figure stands on the Observer's mode box.
- **sensors.notes**: chose Oversight sight about half again further; alternatives a quarter further. The current boxes give the larger gain; the wiki's patch 4.0 history gives a smaller one. Either way it reads as long, so no code turns on it.
- **countered_by**: chose role:anti-air, unit:sc2.protoss.high-templar; alternatives role:anti-air alone; add unit:sc2.terran.ghost; add class:infantry. No page names what beats the Overseer. Both entries are reasoned (the hunters the wiki names for its parent, and energy burning, which the notes file calls matchup material). Ghost left out: EMP takes energy but the rifle has no bonus against it.
- **counters**: chose cloak, burrow, spawn-decoy, target:structure; alternatives drop spawn-decoy. The Detector box names hallucinations; spawn-decoy is a planned pattern and no Protoss entry links it yet.
- **combos**: chose role:anti-air, range:>=long; alternatives empty list. Both reasoned; no page names a pairing.
- **confidence**: chose medium; alternatives high. The vocabulary counts official text read through a copy that says what it copies, which the quoted Collections description is. I followed the batch convention that wiki plus patch notes is medium.
- **Gap, mobility.base**: used rotor; wanted a hovering flier that only anti-air weapons reach. The game has one air layer.
- **Gap, roles**: used scout, infiltrator; wanted disabler. Contaminate has no pattern, trait or damage type to meet the requires.
- **Gap, abilities.patterns**: used empty; wanted stall-structure. Timed production shut-down of an enemy building.
- **Gap, abilities.patterns**: used deploy-siege-mode; wanted a sight-only deploy variant. No weapon or armour is gained.
- **Gap, abilities.patterns**: used empty; wanted raise-unit-cap. Unit that raises its side's unit cap.

### sc2.zerg.swarm-host

12 hesitations, 2 gaps.

- **roles.primary**: chose area-denial; alternatives siege; assault; scout. Siege is what the makers meant (development text; the notes file reports the description says so) but fails its requires with no weapon. Area denial meets its requires through launch-drones (summon). Its tie-break wants something that stays on the ground, which short-lived Locusts hardly are, so this is a closest fit (step 2 or step 6, same result). Assault has no requires but describes a brawler.
- **roles.secondary**: chose none; alternatives assault. No other role rests on a sourced part of the host.
- **mobility.traits**: chose burrow; alternatives no trait. Burrowing needs research, and the stock-values rule speaks of bands, not traits. The notes file heads its burrow bullet with the trait and tells coders to record burrow on this unit.
- **body.plan**: chose beast; alternatives spider-frame. Spider frame also fits a body on several legs; beast is the term for a creature, matching the settled class rule for Zerg creatures.
- **body.size**: chose large; alternatives medium. The UnitBox has no size circle, so the settled transport-room rule applies (four slots).
- **sensors.sight**: chose medium, basis proposal; alternatives . The source is silent: no page read gives a figure. The notes file says it does not see less when burrowed, which gives no number either.
- **introduced_in**: chose sc2-heart-of-the-swarm; alternatives sc2-legacy-of-the-void. The unit dates from Heart of the Swarm, while the manual, flying-Locust version coded is Legacy of the Void's.
- **abilities.summary**: chose Locusts must swoop before attacking and are cast by hand; alternatives mention automatic swooping. The Locust page says the landing is ordered; no page read says whether Swoop can fire by itself.
- **countered_by**: chose class:aircraft, speed:>=fast, weapon-trait:splash, sensor:detector; alternatives drop speed and splash as outdated. The wiki's sentence on quick area-damage enemies rests on Blizzard's 2014 unit page, when the host was slower than today. Kept, with uncertain entries.
- **weaknesses**: chose pattern:launch-drones, pattern:burrow; alternatives add speed:medium. The wiki calls it lacking in mobility, but its speed equals the Marine's, so the point stands in countered_by instead.
- **counters**: chose target:structure; alternatives empty list. The wiki only says ignored waves slowly grind down an army; no unit kind is named. Reasoned.
- **combos**: chose role:anti-air; alternatives empty list. Reasoned from the ground-only Locusts.
- **Gap, roles**: used area-denial; wanted siege. An unarmed unit whose only attack is a released wave cannot claim siege.
- **Gap, sensors.sight**: used medium (proposal); wanted a sourced figure. UnitBox line is empty.

### Unclear rules

- (researcher) **Official unit descriptions on the StarCraft Wiki**: The notes file says no sc2 unit outside the Liquipedia list has a readable official line, but the cached wiki pages of the Overseer, Infestor, Brood Lord, Void Ray and Warp Prism quote an in-game unit description from the Collections tab (a Quote box labelled Unit description, inside the page, not the voice-line box at the top). The merge pass should decide for all five whether it counts for role step 1 and for confidence high.
- (researcher) **Mobility traits gained only by research**: The stock-values rule covers bands, abilities and passenger seats, not mobility traits such as Zerg burrow.
- (researcher) **Roles for a unit whose attack is only an ability**: Requires are read from weapons and patterns, so a released-wave siege unit can never be siege; step 2 and the area-denial tie-break (something must stay on the ground) pull different ways.
- (researcher) **Supply and the logistics role**: The logistics alias list includes supply, its tie-break asks for resources earned by action. Decide the same for Overlord and Overseer.
- (checker) **Confidence when the wiki quotes the skin-collection text**: The word list and the batch note point to different levels; see still_open.
- (checker) **Figures from before the clock change in the wiki's running text**: The batch note says versus lines and ability boxes are on the Faster clock, but a figure in the prose of a Versus section can be an old Normal-speed one (the Locust wait). Worth a line in the notes: check a prose duration against the patch that set it.
- (checker) **Role of an unarmed unit whose attack is a released wave**: Requires are read from weapons and patterns, so it can never be siege. Area denial then wins through the summon category although its tie-break asks for something that stays on the ground. The value stands by the rule; the fit note records siege.
- (checker) **Proposed new pattern stall-structure**: Not needed: capture-structure already covers it. The proposal in the coder's report can be dropped. The one for raising the unit cap still stands (the registry note asks for it).

## j15-sc2-zerg: sc2.zerg.mutalisk, sc2.zerg.corruptor

### sc2.zerg.mutalisk

12 hesitations, 2 gaps.

- **armament.family**: chose small-arms; alternatives drone-launcher; cannon; chemical. No family describes a spat parasite that skips between targets. Small arms is the nearest through thrown blades, though its description says hand-held. The Glaive wurm page calls the parasite semi-sentient, which points a little at drone-launcher (that would add one Empire point to flavour_affinity, so role raider plus family would give empire). This choice decides flavour_affinity. Should match how Hydralisk, Roach and Queen bio-weapons are coded.
- **armament.damage**: chose kinetic; alternatives explosive. Family default. Old lore says the wurm bursts; small arms cannot take explosive.
- **armament.range**: chose short; alternatives medium. Band from the attack reach (0.6 of the Marine's). The longest reach against any target could be read to include the bounce distance, which would make it about 1.2 and medium.
- **armament.traits**: chose chain, anti-air; alternatives chain, anti-air, splash. Splash left off: versus text shows single hits that skip on.
- **roles.primary**: chose raider; alternatives . Step 5 is clear. Uncertain only because the in-game description could not be read.
- **roles.secondary**: chose []; alternatives anti-air; anti-infantry; scout. Glaive has no bonus and no anti-air label. Chain is not named in the anti-infantry criteria as splash is. Scout meets requires by speed, but no official text calls it a scout and sight is medium.
- **body.size**: chose medium; alternatives small. Collision circle alone says small (1.33 of the Marine's); the settled reading makes a flier at least medium.
- **armour.class**: chose unarmoured; alternatives light. Registry rule for Light biological units; recorded in atypical as the note asks.
- **countered_by**: chose splash, role:anti-air, class:infantry, category:control; alternatives unit links for Thor, Archon, Infestor. category:control rests on reasoning about Fungal Growth, which has no registered pattern yet, so the link may match nothing until it does.
- **counters**: chose class:aircraft; alternatives armour-class:medium; speed:<=medium. The page names Vikings, Void Rays and Brood Lords; no single link covers slow armoured fliers only, and class:aircraft is false for the fighters that beat it (told in the reason).
- **counters**: chose role:anti-armour; alternatives class:vehicle. From Blizzard's guide on Marauders retreating; the link also covers units that can shoot up, which the reason excludes.
- **confidence**: chose medium; alternatives high. One established site about the unit; Blizzard's guide does not count.
- **Gap, mobility.base**: used rotor; wanted a hovering flier only anti-air weapons reach. One air layer in this game.
- **Gap, armament.family**: used small-arms; wanted a family for living or organic projectiles. Spat parasite that skips between targets.

### sc2.zerg.corruptor

15 hesitations, 4 gaps.

- **armament.family**: chose small-arms; alternatives chemical; cannon; autocannon. Same gap. Chemical is defined by a lingering zone and its family cannot reach fliers (atypical twice). Autocannon means rapid shells and would give explosive damage and Allied 2 points (role anti-air plus family), so flavour_affinity would become allied. The choice decides damage and flavour.
- **armament.damage**: chose kinetic; alternatives explosive; toxic. damage step 5: the family default, since its air-built exception (explosive) is allowed only when the family allows it and small arms does not. A Massive bonus is not an armour bonus.
- **armament.delivery**: chose projectile; alternatives hitscan. No page read states a shot speed. The rule counts a launched object as projectile; the Corruptor lore speaks of targets doused with the substance. Small arms default is hitscan.
- **armament.can_target**: chose low-air, high-air; alternatives add ground-vehicle and structure. The registry note says an Air mark lists the two air layers, but can_target says list anything hurt even a little, and the page shows it hitting the Colossus and lifted buildings. Followed the note and the Viking entry.
- **roles.secondary**: chose []; alternatives siege; assault. Caustic Spray harms only buildings, which has no anti role; siege's coding rule fails (not lobbed, dropped or long); assault is barred for air-only weapons by the settled reading.
- **abilities.kind**: chose channel; alternatives active. The wiki box calls it channelled and says the Corruptor cannot move while using it.
- **abilities.cooldown**: chose per-life; alternatives none. Settled reading: a one-way morph uses the unit up.
- **mobility.speed**: chose medium; alternatives fast. speed_raw is exactly 1.5, so the band nearer medium.
- **body.plan**: chose beast; alternatives disc. A squid-like creature; beast is the only creature body.
- **armour.models**: chose damage-reduction, self-repair; alternatives self-repair. Two points of stock armour pass the quarter test (registry note).
- **counters**: chose class:aircraft; alternatives size:huge; armour-class:heavy. Massive bonus. size:huge and armour-class:heavy would take in ground giants it cannot hit.
- **counters**: chose armour-class:<=light; alternatives role:raider; speed:>=fast. The page says it may outlast low-armour, low-damage fliers; the link also covers ground units it cannot hit, excluded in the reason.
- **countered_by**: chose role:anti-armour; alternatives damage:armour-piercing; range:long. Assumes the Void Ray will be coded anti-armour (primary or secondary), as the Viking is; its damage type is not coded yet.
- **strengths**: chose role:anti-air, armour-model:damage-reduction, pattern:upgrade-in-field, mobility:rotor; alternatives weapon-trait:anti-air. No link describes extra damage against Massive or damage against buildings, so these hang on the nearest parts.
- **confidence**: chose medium; alternatives high. One established site; the hotfix note is not about the unit.
- **Gap, mobility.base**: used rotor; wanted a hovering flier only anti-air weapons reach. One air layer in this game.
- **Gap, armament.family**: used small-arms; wanted a family for living or organic projectiles. Spat corrosive spores, no lingering hazard.
- **Gap, abilities.patterns**: used ; wanted channel-ramping-damage. Held stream with climbing damage.
- **Gap, roles**: used anti-air; wanted siege. Caustic Spray kills buildings but siege's coding rule fails.

### Unclear rules

- (researcher) **armament range for bouncing shots**: Range bands take the longest reach against any target; nothing says whether a chain or bounce distance counts. Coded without it (Mutalisk short).
- (researcher) **can_target on air-only weapons that hit a named ground unit**: The r4 note (Air mark lists only air) and can_target's opening sentence (anything hurt, even a little) pull apart for the Colossus. A single answer is needed for Viking, Corruptor, Phoenix and others.
- (researcher) **bio-weapon families for Zerg**: Several Zerg units spit or fling living matter; the merge pass should code them alike, since the family drives damage, can_target breaks and flavour_affinity.
- (researcher) **anti-infantry from chain weapons**: Splash gives anti-infantry as a secondary; chain is not mentioned, though it is just as much an anti-group weapon.
- (researcher) **slow armoured fliers in matchups**: No link kind combines class:aircraft with armour or speed, so matchups such as Mutalisk over Vikings and Void Rays rely on the reason text.
- (checker) **Bouncing shots and the range band**: The band takes the longest reach against any target, and no rule says whether the distance of a bounce counts. Read here as no: the bounce starts at the first victim.
- (checker) **Chain weapons and anti-infantry**: A splash weapon gives anti-infantry as a secondary role; a chain weapon, which also punishes groups, is not named.
- (checker) **Families for living projectiles**: No weapon family covers a shot that is a living thing or a body fluid and leaves no hazard behind. The choice decides damage, target breaks and flavour, so every Zerg shot should get one answer.
- (checker) **Links for one kind of flier**: No single link means light fliers or slow armoured fliers. Coders reach for an armour or speed link that is then mostly false, because it also covers ground units (the Corruptor here; the Viking's countered_by uses a speed link the same way).
- (checker) **Air-only weapons and the Colossus**: can_target asks for every kind of target the weapon hurts, while the registry note says an Air mark lists the two air layers only. The registry note was followed; the field rule could name the exception.

## j16-sc2-zerg: sc2.zerg.brood-lord, sc2.zerg.ultralisk

### sc2.zerg.brood-lord

14 hesitations, 2 gaps.

- **roles.primary**: chose assault; alternatives siege. The rules are clear but the result reads wrong. The description could not be read, the wiki box role is wiki wording, and the 2012 glossary that uses it as an example of a siege unit is a strategy guide. Step 3 needs lobbed, bombs, deploy or a structure-hunting missile; the shot is a projectile; no bonus; slow, so step 5 gives assault. Recorded in fit_notes (wanted siege).
- **roles.secondary**: chose empty; alternatives siege; area-denial. roles.secondary lets a weapon give any role whose requires it meets (long range meets siege's), but siege's coding rule also binds and none of its cases applies. Area denial: the Broodlings get in the way only for seconds, and the tie-break asks for something that stays on the ground.
- **armament.delivery**: chose projectile; alternatives lobbed. The wiki calls each Broodling a projectile at first; no page says it arcs over cover. Lobbed would change the role to siege.
- **armament.damage**: chose explosive; alternatives armour-piercing. Step 5 family default. The Broodlings then claw in melee, which drone-launcher does not allow; lore prose on the unit page about tearing through vehicle plating was not read as an anti-armour label.
- **armament.mount**: chose auto-target; alternatives free-aim. Aim tie-break (2) names launched drones that act on their own and comes before (4), a creature carrying it; yet the launch itself is aimed at a target. Proposal field; it causes one atypical entry.
- **armament.patterns**: chose empty; alternatives launch-drones. launch-drones' summary sends drones that are a unit's always-on gun to the drone-launcher family instead.
- **armament.summary**: chose says the Broodlings get in the way of ground units; alternatives say nothing about blocking. The task asks for blocking, but no page read says it; reasoned from their being ground units with a collision size. Marked uncertain.
- **armour.class**: chose super-heavy; alternatives heavy. Check A: huge and t3. The registry note gives heavy to Massive units at step 2 and says only check A lifts one. The result is odd for a flier with little health.
- **body.size**: chose huge; alternatives medium. The registry's creature-size note makes every Massive unit but the Archon huge; its collision-circle measure, in the same note, would give medium.
- **mobility.speed**: chose slow (speed_raw 0.71); alternatives very-slow. Uses the 5.0.15 hotfix figure, not the wiki box, which still shows an older one. The ratio is just above the slow edge.
- **cost_band.band**: chose very-high; alternatives high. Corruptor plus morph lands exactly on the very-high threshold, so it takes the higher band.
- **strengths**: chose immune:pull-target; alternatives leave it out. The registry note says to link Massive immunities, and Terran (Battlecruiser) did for a flier, although Graviton Beam, Force Field and Concussive Shells act on ground units anyway.
- **countered_by**: chose class:aircraft; alternatives role:anti-armour for Void Rays; hits:low-air. The wiki names Mutalisks and Void Rays with the dedicated hunters; class:aircraft also covers ground-attack fliers, for which the reason is false (Matchups rule 1 and 3).
- **combos**: chose Queen's Transfusion (from the 2012 guide) and Corruptor/Mutalisk escort; alternatives escort only. The Queen pairing rests on a Wings of Liberty strategy guide, cited for the matchup only.
- **Gap, roles**: used assault; wanted siege. A long-reach flying bombardier whose shot is not lobbed, dropped or a missile falls outside siege's coding rule.
- **Gap, mobility.base**: used rotor; wanted a hovering flight that only anti-air weapons reach. The game's fliers hover yet only Air weapons hit them.

### sc2.zerg.ultralisk

11 hesitations, 2 gaps.

- **roles.secondary**: chose anti-infantry; alternatives anti-infantry plus another. Splash weapon gives anti-infantry. Anti-armour fails its requires (melee damage), and the old bonus against Armored is Wings of Liberty only.
- **armour.class**: chose super-heavy; alternatives heavy. Check A (huge, t3) over the step 2 result for Massive.
- **body.size**: chose huge; alternatives medium. Massive with the largest transport room is huge; the collision circle would give medium.
- **armament.mount**: chose free-aim; alternatives slow-turret. Tie-break (4): a creature carries it. The slow-turret wording for huge ground units is under (5), turrets.
- **armament.range**: chose melee; alternatives short. The box gives a reach above the smallest melee figure but labels it melee.
- **abilities**: chose a passive entry, Frenzied, with no pattern; alternatives only immune links in strengths. The wiki shows it as a named ability box and no word-list term covers it.
- **abilities**: chose no Burrow entry; burrow time not recorded as a weakness; alternatives weakness for slower burrowing. The registry note leaves shared Burrow off. The unit page says it burrows slower than small units, but 5.0.12 shortened the time, so I did not call it worse.
- **countered_by**: chose role:raider; alternatives speed:>=medium; speed:>=fast. The wiki names Cyclones that hit and run; the Cyclone itself is coded assault at medium speed, so neither link fits it exactly.
- **counters**: chose class:infantry and pattern:mind-control; alternatives add Colossus (its page says weak against Ultralisks). No word-list link says what makes a Colossus lose without covering units for which it is false, so it was left out.
- **strengths**: chose seven entries; alternatives trim to five. The registry note asks for the Massive immunities in strengths; Matchups rule 7 is a guide, not a cap.
- **mobility.base**: chose legs-multi; alternatives legs-biped. No unit box counts legs; the general Ultralisk page speaks of hind legs. Marked uncertain.
- **Gap, strengths**: used size:huge; wanted an immune link that names a weapon trait (slow, stun, root). Same gap as on the Thor.
- **Gap, abilities.patterns**: used none; wanted a passive immunity to crowd control. See new_mechanics.

### Unclear rules

- (researcher) **roles.secondary against siege coding rule**: Step 3 says any role whose requires the weapon meets; siege requires only long range, but its coding rule is narrower. I read the coding rule as binding.
- (researcher) **armour check A for Massive t3 fliers**: It makes a fragile Brood Lord super-heavy. Worth confirming for Carrier, Tempest and Mothership so all read alike.
- (researcher) **creature size**: The registry note gives both a collision-circle measure and a Massive-is-huge line; they disagree for Ultralisk and Brood Lord. I took the Massive line.
- (researcher) **mount for aimed drone launchers**: Tie-break (2) says auto-target for launched drones; the Brood Lord and Carrier launches are aimed by an attack order. The merge pass should code them alike.
- (checker) **siege's coding rule and living projectiles**: A slow flier that shells the ground from twice the Marine's reach comes out as assault, because its shot is neither lobbed, dropped, a deploy gun nor a missile. The rule could name a long-range launcher carried by a flier that hits only the ground.
- (checker) **armour check A for frail Massive fliers**: It makes the Brood Lord super-heavy beside the Ultralisk, with less than half its health. Carrier, Tempest and Mothership should be read alike.
- (checker) **size of a creature**: The registry note holds two measures, the collision circle and the Massive line, and they disagree for both units. The Massive line was taken.
- (checker) **mount of a drone launcher fired on an attack order**: Step (2) says auto-target for launched drones; the beast body's allowed mounts leave it out, so it always breaks that rule.
- (checker) **confidence and copied collection text**: The high level in the confidence list and the medium in the registry note point different ways for the five units whose wiki page quotes the skin collection.
- (checker) **official news posts that praise a unit**: The source order puts an official page about the unit first, but nothing says whether a short news post about several units is one.

## j17-sc2-protoss: sc2.protoss.zealot, sc2.protoss.adept

### sc2.protoss.zealot

10 hesitations, 0 gaps.

- **armour.class**: chose light; alternatives unarmoured. Step 2 (registry note: Light and Biological) gives unarmoured; the soldier rule then lifts a soldier whose data gives tougher armour than the Marine. I read 1 stock armour point as that, as the settled Zerg reading does for units that are neither Light nor Armored. The rule names a type, attribute or named body armour, so a bare value is arguable. It also touches the power-suit sentence, which defers to step 2.
- **body.plan**: chose power-suit; alternatives humanoid. Only background text (Psionic blade page) says the blade projectors sit on power suits.
- **mobility.traits**: chose [boost]; alternatives []. Charge is research, not stock, and boost's description says usable anywhere while Charge needs an enemy target. Included as the Zerg burrow research was, and because dash implies the trait. Merge-todo already lists this inconsistency; match it with the Stalker's Blink.
- **abilities.patterns**: chose dash, upgrade-in-field; alternatives dash with a ramming weapon entry (delivery ram), as the task and patterns.md phrase it. Patch 4.11 removed the impact damage, so there is no hit to code; delivery is a weapon field only.
- **abilities.kind**: chose active; alternatives passive. It is autocast by default but has a button and can be turned off.
- **roles.secondary**: chose empty; alternatives raider; anti-armour. Raider needs fast: even the researched walking speed is exactly 1.5 times the Marine, which bands medium, and no page describes Zealot raids. The strength against Immortals is wiki prose, not official text or a bonus.
- **armament.damage**: chose melee; alternatives energy. Energy blades; damage step 5 takes the family default, though the family also allows energy.
- **countered_by**: chose unit:sc2.zerg.roach alone; alternatives armour-class:medium; range:short. Matchups rule 3: no word link fits without covering units the Zealot beats.
- **counters**: chose role:anti-armour (reasoned); alternatives unit links only. Reasoned from the bonus against Armored being wasted on a Light unit; wiki prose names the Immortal and, on its own page, the Siege Tank.
- **combos**: chose Adept pair plus a reasoned anti-air partner; alternatives also Immortal fire support. The Immortal line found is preview lore, so it was left out.

### sc2.protoss.adept

13 hesitations, 3 gaps.

- **mobility.speed**: chose medium, no speed_raw, uncertain with sources_disagree; alternatives very-slow with speed_raw 0.57 from the unmarked UnitBox figure; medium with speed_raw from the campaign figure brought to Faster scale. The versus line of the Adept UnitBox is unmarked and equals the campaign/Co-op line divided by 1.4, so it reads as converted the wrong way; speed_raw bars figures on another scale, and the batch note bars campaign figures. The same page calls the pace both slow and normal. The batch note's 'take the unmarked value' read literally gives very-slow. Please decide at merge; roles do not change either way.
- **body.size**: chose small; alternatives medium. Settled reading for Protoss: measure by collision circle, else transport room (2 slots = medium). The Adept box has no circle. I kept the size list's rule that examples win (one soldier is small), and matched the Zealot (same room, circle 0.5).
- **armour.class**: chose light; alternatives unarmoured. Same rule question as the Zealot; both Protoss Light units with 1 armour should be read alike, the Dark Templar too.
- **body.plan**: chose humanoid; alternatives power-suit. The pages read call it lightly armoured and name no power suit.
- **roles.primary**: chose anti-infantry (step 4); alternatives raider (step 1: the beta patch notes call it a harassment unit). Official patch-note wording counts for step 1, but raider requires fast speed and the Adept fails it, so step 1 is skipped. The notes are 2015 beta text.
- **roles.secondary**: chose empty (two fit_notes); alternatives raider; scout. Both fail their requires: not fast; no sight, sensor, mark, reveal or stealth part.
- **armament.family**: chose plasma; alternatives psionic; cannon; small-arms. Discs of psionic energy that travel. Psionic is for mind powers and allows no projectile; the plasma-or-cannon tie-break asks for the game's own description, which could not be read, so the wiki stands in.
- **armament.delivery**: chose projectile; alternatives hitscan (family default would be projectile anyway). The wiki says the weapon fires discs; no speed figure for the shot.
- **abilities.kind**: chose active; alternatives channel. It runs to its end by itself unless cancelled.
- **abilities.patterns**: chose teleport; alternatives teleport + spawn-decoy; teleport + reveal-area. The projected-image variant already holds the untouchable, scouting shade; its sight is tiny and it is not a fake unit.
- **tier.gate**: chose Cybernetics Core line of the tier map; alternatives Gateway. It is built at the Gateway but needs the Core; the wiki UnitBox req field is empty, so the requirement rests on the Cybernetics core and Gateway pages.
- **counters**: chose armour-class:unarmoured (reasoned), one entry only; alternatives class:infantry; unit:sc2.terran.marine; unit:sc2.zerg.zergling. The bonus is against the Light attribute, which no link names; unarmoured is the closest and misses Light units coded light (Zealot, Adept). Sources name no single unit.
- **countered_by**: chose armour-class:>=medium; alternatives role:anti-armour; armour-model or damage link. The wiki says heavier Armored units; the game's Armored attribute has no link, and the Marauder (coded light) falls outside, so it has its own unit entry without a word link that covers it.
- **Gap, roles**: used anti-infantry only; wanted raider. A harasser whose hit and run is a teleport, not speed; raider requires fast.
- **Gap, roles**: used anti-infantry only; wanted scout. The shade scouts, but a teleport image is no information part under scout's requires.
- **Gap, counters**: used armour-class:unarmoured; wanted a link for a game attribute (Light, Armored). Attribute bonuses decide SC2 matchups and no link kind names them.

### Unclear rules

- (researcher) **Soldier rule against step 2 for sc2 Light units with stock armour**: Does 1 armour point count as tougher armour than the Marine for a Light, Biological unit that step 2 already answers? Affects Zealot, Adept and likely Dark Templar.
- (researcher) **Size of a Protoss humanoid with no collision circle**: The settled transport-room fallback gives medium at 2 slots, against the size list's one-soldier example.
- (researcher) **Mobility traits that only research gives**: No written rule says whether traits describe the stock unit; boost also says usable anywhere, while a targeted charge is not.
- (researcher) **A versus figure that is plainly mis-scaled**: The batch note says take the unmarked figure; the speed_raw rule says drop a figure on another scale. No patch note settles the Adept.
- (checker) **A versus figure in a UnitBox that is plainly on the wrong scale**: The registry note says to take the unmarked value; the speed_raw rule says a figure on another scale does not count. The Adept is the case. Suggestion: add it to the note's list of wiki values that lag, with the reading to follow.
- (checker) **Game-wide doubts in uncertain**: The notes say not to repeat them per unit, but the sources rule asks for an uncertain entry when a code rests on an uncited page. For armour class I kept one entry that names the Marine page and dropped the doubt.

## j18-sc2-protoss: sc2.protoss.stalker, sc2.protoss.dark-templar

### sc2.protoss.stalker

17 hesitations, 3 gaps.

- **body.plan**: chose spider-frame; alternatives hull-turret; humanoid-mech; chicken-walker. Four legs under a body with a shell-mounted gun; no turret is named.
- **body.size**: chose medium; alternatives large. Light walker example and collision circle (0.625 against 0.375, about 1.67) agree.
- **armament.mount**: chose body-aim; alternatives free-aim (plasma family default); limited-arc. The Stalker page says only that the disruptors are carapace-mounted. Open whether that says how it is mounted (aim tie-break step 6) or says nothing about arc (family default). Followed the Colossus coder's body-aim.
- **armament.family**: chose plasma; alternatives psionic; cannon; laser. Page speaks of blasts of Void energy; no page calls them bolts outright.
- **armament.delivery**: chose projectile; alternatives hitscan. No page read states travel or speed of the shot; family default.
- **armament.damage**: chose energy; alternatives armour-piercing. Clear: bonus against Armored, but the plasma family allows energy only.
- **armament.traits**: chose [anti-air]; alternatives []. Clear rule: set whenever can_target has high-air.
- **roles.secondary**: chose [assault]; alternatives [assault, anti-air]; [anti-air, assault]. No bonus against air, no anti-air label; 'adept against ground and air' and 'massed Stalkers beat most air units' are good-at words. Brief calls it a walker that hits ground and air, but no rule gives the role.
- **nature**: chose crewed-machine; alternatives organic; uncrewed-machine. VehicleBox gives one pilot; the lore fuses the pilot's essence into the metal.
- **mobility.handling**: chose pivot; alternatives strafe. Many-legs default; strafe only for tiny or small on legs, and a commanded game.
- **on_death.outcomes**: chose bail-out (proposal); alternatives respawn. Decision 3C default for a crewed machine, although the lore says the pilot cannot leave the machine.
- **abilities.cooldown**: chose short; alternatives spam. Clear: 7 seconds.
- **countered_by.ref**: chose range:melee; alternatives cost:very-low; armour-class:unarmoured. What makes Zerglings win is cheap numbers that surround; no term says swarm. range:melee is false for Dark Templar and Banelings, cost:very-low would be false for Adepts and Banelings.
- **countered_by**: chose anti-armour, melee, zergling, infestor; alternatives unit:sc2.protoss.immortal; weapon-trait:splash for Colossus armies (named by the 2012 guide). Immortal is covered by role:anti-armour; the Colossus point has no clear part to link.
- **counters**: chose aircraft, armour-class:medium, role:anti-infantry; alternatives mobility-trait/pattern links for Disruptor or Cyclone; unit:sc2.terran.reaper. armour-class:medium also covers some units that beat it; role:anti-infantry (Adept, Hellion: bonus wasted) is false for the Colossus. The Reaper weakness is only on an unreadable Liquipedia page.
- **sources**: chose Stalker, Blink, 2012 guide, Adept, Particle disruptor; alternatives Cybernetics core; Roach or Cyclone page. Five-slot limit; the Stalker unit box already gives the Cybernetics Core requirement.
- **confidence**: chose medium; alternatives high. One wiki plus patch notes and the 2012 guide; no skin-collection text found on the Stalker, Dark templar (StarCraft II) or Dark templar pages. Same for the Dark Templar.
- **Gap, roles**: used anti-armour, assault; wanted anti-air. Hits air without bonus or label, so no anti-air role.
- **Gap, roles**: used anti-armour, assault; wanted raider. Raiding comes from a teleport; walking speed is medium.
- **Gap, countered_by**: used unit:sc2.zerg.infestor alone; wanted a pattern for Fungal Growth's root-and-block-blink. The finished Infestor entry gives Fungal Growth no pattern.

### sc2.protoss.dark-templar

13 hesitations, 2 gaps.

- **sensors.traits**: chose none (cloak passive only); alternatives stealth. YOUR TASK TEXT AND THE WRITTEN RULES CONFLICT. The task line asks for sensor trait stealth, not a cloak key. The vocabulary note on stealth says full invisibility, keyed or not, is the cloak pattern, and the sc2 registry note names the Dark Templar: passive ability, source innate, no stealth trait. I followed the written rules, as the brief also orders. The finished Observer is coded the same way.
- **roles.primary**: chose assault; alternatives raider; infiltrator. Clear rule, odd result: no official line read, no bonus, speed is medium, so step 5 gives assault to a cloaked assassin.
- **roles.secondary**: chose [scout]; alternatives [] (empty). Secondary step 4 and the raider/scout tie-break count stealth as a basis; scout's requires are met by the cloak pattern. Open: whether 'stealth' there means only the sensor trait or also an innate cloak, and whether the scout description fits (the only source is the Cloaking page on scouting by cloaked units in general). Finished units are split: Ghost, Jarmen Kell and Olga Morozova take scout on a cloak, the Banshee coder declined.
- **armour.class**: chose light; alternatives unarmoured. Registry note step 2 gives unarmoured (Light, Biological); the soldier rule lifts it for the 1 armour point, as for Zealot and Adept.
- **tier.gate**: chose Dark Shrine; alternatives Dark Shrine plus its Twilight Council prerequisite. Took the tier map line as written.
- **armament**: chose one entry, Warp Blade / Shadow Scythe, blades/melee; alternatives two entries. Two looks of mechanically identical units; clear enough.
- **abilities**: chose Archon Warp: active, innate, per-life, [upgrade-in-field]; alternatives cooldown left out; patterns []. Matched the finished High Templar (j19) exactly on kind, source, cooldown and pattern. The registry note asks for upgrade-in-field plus a fit_note.
- **abilities.patterns**: chose [teleport, upgrade-in-field]; alternatives [teleport]. Researched at a building and reaching fielded units, so both.
- **countered_by**: chose five entries: detector, reveal-area, range:>=medium, aircraft, splash; alternatives unit:sc2.terran.ghost for EMP. EMP has no pattern; I named it inside the reveal-area reason instead of adding a sixth unit link.
- **countered_by.ref**: chose range:>=medium; alternatives weapon:small-arms; mobility:foot. The page names Marines, Hydralisks and Stalkers as ranged counters; what decides is reach.
- **counters**: chose role:logistics, target:structure; alternatives class:infantry. Structures rest on the 2012 guide only; infantry at large is not sourced.
- **combos**: chose unit:sc2.protoss.high-templar only; alternatives also a self-link for two Dark Templar merging. The self-link rule speaks of working best in numbers, which no page says; the High Templar coder did link itself.
- **sources**: chose Dark templar, Archon, Cloaking, 2012 guide, 4.7.1 notes; alternatives Dark shrine page; 5.0.15 notes. 4.7.1 kept because it sets the Shadow Stride cooldown that the band rests on (21 would be medium); the other two are named in uncertain.
- **Gap, roles**: used assault, scout; wanted raider. Cloaked worker killer at medium speed.
- **Gap, abilities.patterns**: used upgrade-in-field; wanted merge-into-unit. Two units used up into one stronger unit.

### Unclear rules

- (researcher) **stealth trait on an always-cloaked unit**: The task text for this job asks for the stealth trait; the vocabulary and the registry note forbid it. Please confirm the written rules stand.
- (researcher) **scout from an innate cloak**: Secondary step 4 says 'a sensor trait or stealth'; it does not say whether the cloak pattern counts as stealth. Applied unevenly across finished units (Banshee declined; Ghost, Jarmen Kell, Olga took it).
- (researcher) **mount of a hull-mounted gun on a walker**: Aim tie-break does not settle a gun said to sit on a shell with no word on arc: fixed (body-aim) or family default (free-aim).
- (checker) **Scout from a cloak**: roles.secondary step 4 says long sight, a sensor trait or stealth, and does not say whether the cloak pattern is the stealth meant. Read here as yes for an innate cloak (Dark Templar, Olga Morozova). A researched cloak was taken for the Ghost at step 5 and declined for the Banshee. One line in the registry note would even them out.
- (checker) **Assault for a cloaked worker killer**: Step 5 makes the Dark Templar a frontline brawler because its walking speed is medium. The rule is clear and the value stays; the uncertain entry and the raider fit_note record the odd result.
- (checker) **A gun said to sit on a walker's shell**: The aim tie-break covers noses, sides, tails, doors and turrets, not a gun on the top or shell of a legged body with no word on its arc.
- (checker) **Gaps in matchup links**: The Medivac and the Banshee add a fit_note when a unit link stands alone for want of a pattern; the Raven, Infestor, Viper, Overseer, High Templar, Archon and Oracle do not. fields.md asks for every gap in the file, so one was added on the Stalker; the merge pass may want the others.

## j19-sc2-protoss: sc2.protoss.sentry, sc2.protoss.high-templar

### sc2.protoss.sentry

20 hesitations, 3 gaps.

- **roles.primary**: chose assault; alternatives buffer; area-denial; scout. roles.primary step 2 skips a unit whose weapon does damage, so step 5 decides although the beam is a token. The rule is clear; the result does not match how the unit is played. Fit_note added.
- **roles.primary**: chose step 1 gives nothing; alternatives scout by step 1. The makers' comment on the Sentry in the 5.0.11 notes (https://news.blizzard.com/en-us/article/23893118/starcraft-ii-5-0-11-patch-notes, Sentry lines) speaks of an earlier scout by Hallucination. The registry note lets a design note count for step 1; read here as what one button allows, not as the unit's own job.
- **roles.secondary**: chose area-denial, buffer; alternatives scout, area-denial; scout, buffer. Does a decoy sent ahead count as an information part? The raider or scout tie-break lists long sight, a sensor trait, stealth, a mark or a reveal, and names no decoy. The requires of scout would be met through the category of spawn-decoy, and by list order scout would then push buffer out.
- **class**: chose drone; alternatives walker; hover; vehicle. It has no legs and nobody inside; the registry note (Settled, Protoss) makes a small robot nobody rides a drone. Clear once the size is small.
- **mobility.base**: chose hover; alternatives rotor. The wiki has it levitate on zero-gravity generators, and the UnitBox marks it Ground. The hover note keeps ground-level skimmers apart from fliers. The game has no water to cross.
- **mobility.handling**: chose drift; alternatives strafe. Default of hover. No page shows it sliding, and reason (3) for strafe applies only to piloted games.
- **body.size**: chose small; alternatives medium. Measured by the circle against the Marine (about a third wider, under one and a half times). The transport room, two places, would say medium, but the registry note uses it only when there is no circle.
- **body.plan**: chose micro-bot; alternatives disc. No page describes the outline beyond a likeness to a trilobite on the development page. Micro-bot covers a compact robot on a hover pad.
- **nature**: chose uncrewed-machine; alternatives crewed-machine. The rule is clear (the source says drone). By the word list that makes it immune to psionic attacks, while the game tags it Psionic and the High Templar does well against it. Same clash as on the Raven.
- **armour.class**: chose light; alternatives unarmoured; medium. Neither Light nor Armored, so step 2 gives nothing and step 4 (robots no bigger than a soldier) decides. Check B rules out unarmoured.
- **armament.family**: chose laser; alternatives plasma; psionic; sonic. The background says the beam takes matter apart. Judged by how it behaves it is a held beam, which is laser. Fit_note added.
- **armament.traits**: chose shield-breaker, anti-air; alternatives anti-air only. The trait asks for bonus damage to shields; the 5.0.13 notes give it. Clear.
- **abilities.cooldown**: chose short; alternatives no cooldown. The Force Field box (https://starcraft.fandom.com/wiki/Template:SC2ForceField) gives a cooldown equal to the duration and an energy price only for the campaign version. The rule says to band the figure alone; whether the figure is real is open.
- **abilities.cooldown**: chose short; alternatives no cooldown. The box gives a wait exactly as long as the effect. Banded as given; the same doubt as on Force Field, but smaller, since the box also gives the energy price.
- **abilities.kind**: chose active; alternatives channel; toggle. It runs to its end by itself and the Sentry can move meanwhile, so active.
- **abilities.patterns**: chose spawn-decoy; alternatives spawn-decoy, reveal-area. Scouting by a false flier gives sight only as any unit does, so reveal-area does not pass the test on its own.
- **countered_by**: chose unit:sc2.zerg.ravager; alternatives pattern:bombard-area; weapon:artillery. Matchups rule 3: only the bile destroys a field, so every word-list link would be false for most units it covers. The Ravager entry does the same in reverse.
- **countered_by**: chose range:>=medium; alternatives role:assault; two unit links; left out. The page names Stalkers and Hydralisks without a reason. No single link is true for both and false for the Marine, which stands in counters through weapon:small-arms. The Hydralisk spines are coded small arms as well, so the two links overlap although the reasons differ.
- **countered_by**: chose role:raider; alternatives speed:>=fast; left out. The page names Hellions and Reapers, probably for their bonus against Light, which stopped applying in 5.0.13. Kept because a source names it, with an uncertain entry.
- **counters**: chose weapon:small-arms; alternatives class:aircraft; class:infantry. Marines and Mutalisks named together. Relies on the Mutalisk glaive being coded small arms, as the merge list plans.
- **Gap, roles.primary**: used assault; wanted a role for casters with a token weapon. Step 2 never looks at the buttons of a unit whose weapon does any damage.
- **Gap, roles**: used assault, area-denial, buffer; wanted scout. Scouting through a decoy has no place in the tie-break.
- **Gap, armament.family**: used laser; wanted an energy beam that is not light. Behaves like a laser, described as something else.

### sc2.protoss.high-templar

16 hesitations, 6 gaps.

- **roles.primary**: chose assault; alternatives area-denial; anti-infantry; disabler; support. Psi Blast does damage, so step 2 is skipped and step 5 decides. The 5.0.11 notes speak of armies with High Templar support, but support as a role asks for a repair or heal part, which it lacks. Fit_note added.
- **roles.primary**: chose step 1 gives nothing; alternatives a role from the skin collection text. https://starcraft.fandom.com/wiki/High_templar (Psionic Powers section) quotes the description the game shows in the skin collection. It names no role. The registry note counts five such units; this is a sixth.
- **roles.secondary**: chose area-denial; alternatives anti-infantry, area-denial; anti-infantry. Storm is a researched button, so step 5. The text gives anti-infantry for a splash weapon, but for a button only when it gives extra damage to, or harms only, one kind of target. Whether a researched area button is read as a weapon at step 5 is not said.
- **mobility.speed_raw**: chose 0.9; alternatives 0.83. The 5.0.11 notes raised the speed; the UnitBox shows the older value. No later note read changes it. Both give slow.
- **body.plan**: chose humanoid; alternatives power-suit. The suit is described as a scaled-down power suit in light metal and cloth, with no word that it is powered. The tie-break asks for the sources to call it powered armour. Zealots will probably be power-suit, so compare the two.
- **armament.family**: chose plasma; alternatives psionic; tesla. The pages call it a psionic power and a burst of energy, once lightning-like. The list says to judge by behaviour; the psionic family covers control, fear and telekinesis and cannot hit structures, while the UnitBox marks Ground.
- **armament.delivery**: chose projectile; alternatives hitscan. No page says how it travels; family default. The word launches on the Psi blast page points the same way.
- **abilities.cooldown**: chose spam; alternatives no cooldown. The box gives a tiny figure beside the energy price; the registry note says to band it and to name energy as the real limit.
- **abilities.source**: chose upgrade; alternatives innate. Researched at the Templar Archives. Clear; it links upgrade-in-field for the same reason.
- **abilities.patterns**: chose (empty); alternatives drain-health; block-abilities; disable-machine. drain-health mentions energy in the registry summary, but the energy goes into the user there, over a held link. Feedback destroys it at once.
- **abilities.patterns**: chose upgrade-in-field; alternatives (empty). The brief calls the merge merge-into-unit, proposed; the registry note says to link upgrade-in-field with a fit_note. Followed the note, and proposed the pattern below. The Dark Templar entry must match.
- **abilities.cooldown**: chose per-life; alternatives no cooldown. It uses the unit up; the registry note settles this for one-way morphs.
- **countered_by**: chose unit:sc2.terran.ghost; alternatives pattern:fire-power-shot only; damage:emp. EMP is an ability with no pattern yet, so the unit link stands alone, as on the Infestor. The sniper round has a pattern and gets its own entry.
- **countered_by**: chose role:anti-infantry; alternatives weapon-trait:splash; range:>=long. Colossi are named without a reason. Area and the bonus against Light both fit; the stock reach of the Colossus is only medium by band.
- **countered_by**: chose armour-class:>=medium; alternatives armour-model:self-repair; role:assault. Roaches are named without a reason. Health above the full damage of a Storm is ours; it is a health point, linked through the armour class.
- **confidence**: chose medium; alternatives high. The skin collection text is official text read through a copy, which the High level allows, but it is on an uncited page and backs no code. The registry note gives medium to units that rest on the wiki and the patch notes, and the Infestor, which has the same kind of text, is medium.
- **Gap, roles.primary**: used assault; wanted a role for casters with a token weapon. Same as the Sentry; the Queen has it too.
- **Gap, roles**: used assault, area-denial; wanted disabler. Feedback silences casters by emptying them; no term or pattern records it until burn-energy exists.
- **Gap, roles**: used assault, area-denial; wanted anti-infantry. The Storm kills packed soldiers but hurts everything alike.
- **Gap, armament.family**: used plasma; wanted psychic energy that wounds bodies. The psionic family is about minds and telekinesis.
- **Gap, abilities.patterns**: used (empty); wanted burn-energy. Also wanted by the EMP of the Ghost.
- **Gap, abilities.patterns**: used upgrade-in-field; wanted merge-into-unit. The pattern leaves out that two units are used up for one stronger one.

### Unclear rules

- (researcher) **roles.primary step 2 for armed casters**: A caster with a weak real attack (Sentry, High Templar, Queen) always lands on assault. A line saying what to do when the makers or the damage show that the weapon is a token would settle all three.
- (researcher) **roles.secondary step 5 and area buttons**: The button test (extra damage to one kind, or harm to one kind only) is written at step 2. It is not said whether a researched area button at step 5 is read by that test or as a splash weapon, which gives anti-infantry.
- (researcher) **Scout through a decoy**: The scout tie-break lists the information parts; the requires admit the whole stealth and deception category. They differ for Hallucination.
- (researcher) **A design note in the patch notes at roles step 1**: The field rule names the type line and the one-line description only; the registry note adds design notes. Whether a comment that names one use of one button counts is open.
- (researcher) **A cooldown equal to the duration**: Two Sentry boxes show this. On Force Field it may be a filled-in duration. The band rule has no way to set such a figure aside.
- (researcher) **Uncrewed machines and psionic attacks**: The Sentry is an uncrewed machine by the rule and Psionic by the game, and psionic attacks hurt it.
- (checker) **Area button from research at roles.secondary step 5**: The button test is written at step 2 and the splash clause speaks of weapons; neither says how a researched area button gives anti-infantry.
- (checker) **Scout through a decoy**: The requires of scout admit the whole stealth and deception category, while the scout tie-break lists information parts that a decoy is not.
- (checker) **Psionic attacks that wound bodies**: The psionic family and damage type describe mind powers and spare uncrewed machines; Psi Blast damages anything, so coders must pick between name and behaviour.
- (checker) **Uncrewed machine tagged Psionic**: The Sentry is immune to psionic attacks by the word list, but the game tags it Psionic and the High Templar page names it as a victim. Value kept by the rule, uncertain entry present.
- (checker) **Cooldown equal to the duration**: The Force Field box gives a wait as long as the field lasts, which may be a filled-in duration; the band rule has no way to set it aside.
- (checker) **Confidence that hangs on citing one page**: The High Templar is high only if the general page is cited, which cost one of the five source places (the 4.7.1 notes).

## j20-sc2-protoss: sc2.protoss.archon, sc2.protoss.immortal

### sc2.protoss.archon

18 hesitations, 4 gaps.

- **class**: chose hover; alternatives infantry; walker. No class fits a legless living being of large size. The hover class is the only one that goes with hover mobility at this size; the class list's wording (a craft on a cushion that crosses water) does not describe it. The batch's Protoss reading (warrior on foot, machine on legs, small robot) has no case for it.
- **mobility.base**: chose hover; alternatives foot. The background page (https://starcraft.fandom.com/wiki/Archon) says it floats by bending gravity; the game page only calls it a ground unit. Foot would have avoided two of the three rule breaks but is not what it does.
- **nature**: chose organic; alternatives crewed-machine; uncrewed-machine. It is neither flesh nor machine. The coding rule under crewed machine would make a hover-class unit crewed when the source is silent, but the source is not silent: it is a living psionic being. Organic's EMP immunity is wrong for it.
- **body.plan**: chose beast; alternatives disc; humanoid. No tie-break. Disc is rule-clean for a hovercraft but means a saucer; humanoid means two feet and small size; beast means a creature of any size and breaks the class and mobility rules (recorded as atypical).
- **body.size**: chose large; alternatives medium. The settled reading (Massive with 4 slots is large) and the creature circle rule (up to three times the Marine's circle is medium; this one is under three times) disagree. The settled line was followed.
- **mobility.handling**: chose drift; alternatives strafe. Hover's default. The UnitBox shows instant stopping figures, but in a commanded game no listed reason lets drift become strafe.
- **roles.primary**: chose assault; alternatives anti-infantry; anti-air. Clear by the steps (a bonus against Biological names no target; medium speed). Listed because the batch's prep guessed anti-infantry and the unit is known for killing light packs and air flocks. Official description and help lists could not be read.
- **roles.secondary**: chose anti-infantry only; alternatives anti-infantry, anti-air. Splash gives anti-infantry. No written test gives anti-air: no bonus, no label, hits ground too. The wiki calls it one of the best answers to massed fliers, which is praise and not a label, and the 5.0.11 developer comment names only Mutalisks.
- **armament.family**: chose plasma; alternatives psionic; sonic; tesla. Judged by behaviour: a short blast of energy that wounds bodies, plating and buildings. Psionic cannot list structures and spares crewless machines. The High Templar of job j19 was coded the same way.
- **armament.damage**: chose energy; alternatives explosive; psionic. Step 5's explosive exception (a blast over an area) is not open to plasma, so the family default stands.
- **armament.delivery**: chose projectile; alternatives hitscan. The rule is clear; no page read says how the blast travels, so the family default.
- **tier.gate**: chose Templar Archives; alternatives Dark Shrine. A unit with two possible parents; tier.gate takes one tier map line. Both are t3.
- **countered_by**: chose armour-class:super-heavy; alternatives class:walker; unit:sc2.terran.thor and unit:sc2.zerg.ultralisk. The wiki names Thors, Immortals and Ultralisks with no reason. Thor and Ultralisk were grouped by their bulk; the link also covers super-heavy fliers, for which the reason is weaker.
- **countered_by**: chose pattern:raise-shield; alternatives unit:sc2.protoss.immortal; role:anti-armour. Role anti-armour would be false here, since the Archon is not Armored. The Barrier pattern singles out the Immortal in this game.
- **counters**: chose range:melee; alternatives class:infantry; armour-class:<=light. Zealots and Zerglings are named; melee also covers Ultralisks, which beat it.
- **combos**: chose pattern:leave-hazard-zone; alternatives empty; add unit:sc2.protoss.high-templar. The wiki sentence sets the Archon and the Storm side by side as answers, which is not quite a named pairing.
- **strengths**: chose armour-class:heavy; alternatives leave out. Used as the home for having no bonus-damage tag and not being slowed; neither is something the class term itself says.
- **on_death.outcomes**: chose respawn; alternatives bail-out. Follows from nature organic (decision 3C).
- **Gap, class**: used hover; wanted a floating energy being. Recorded as a fit note.
- **Gap, nature**: used organic; wanted a being of energy. Recorded as a fit note.
- **Gap, body.plan**: used beast; wanted a floating energy figure. Recorded as a fit note and three atypical entries with nature.
- **Gap, countered_by**: used unit:sc2.terran.ghost; wanted a pattern or term for draining shields and energy. Same gap as on the High Templar and the Ghost.

### sc2.protoss.immortal

15 hesitations, 1 gaps.

- **body.plan**: chose hull-turret; alternatives spider-frame. No tie-break between a turreted legged gun platform and a body slung between legs. The turret comes from a fix line in the 5.0.13 notes; the number of legs only from an artist's centaur comparison.
- **body.size**: chose large; alternatives medium. The size list gives both light walkers (medium) and medium to assault mechs (large) and does not say which this is. Same transport room as a Siege Tank and nearly its circle; by the creature circle rule (twice a Marine's) it would be medium.
- **armour.class**: chose medium; alternatives heavy. Clear by the registry's attribute reading (Armored, not Massive). The class list would call an assault mech heavy, and it is tougher than the Siege Tank.
- **armament.family**: chose plasma; alternatives cannon. Plasma or cannon tie-break: the shots are described as antimatter bolts sheathed in energy, quoted by the wiki from Blizzard's science profile, not an in-game tooltip. Cannon would make the damage armour-piercing and would add soviet to flavour_affinity (two points).
- **armament.mount**: chose slow-turret; alternatives body-aim; limited-arc. Only a patch fix line speaks of a turret. The wiki's remark about a limited field of fire reads as not reaching fliers.
- **armament.delivery**: chose projectile; alternatives hitscan. Family default; no speed stated.
- **abilities.kind**: chose triggered; alternatives passive. The wiki box says passive; the tie-break's one-off effect per event reads as triggered.
- **abilities.patterns**: chose raise-shield; alternatives none. The pattern's summary speaks of switching on or projecting a shield; this one fires by itself, so the player has no press and the enemy can bait it out. The brief names the id.
- **nature**: chose crewed-machine; alternatives uncrewed-machine. The game tags it Mechanical and the wiki calls it a robotic exoskeleton, but background text puts a templar inside.
- **roles.secondary**: chose assault; alternatives assault plus raider. Raider needs fast; Warp Prism raids cannot give it.
- **countered_by**: chose armour-class:<=light; alternatives unit:sc2.protoss.zealot; range:melee. The Zealot page names the matchup; the light body is what decides it. The comparator also covers light units the Immortal handles well.
- **counters**: chose armour-class:>=medium; alternatives class:vehicle plus class:walker. Armored ground units are named as a kind; the link also covers medium and heavier fliers that its guns cannot reach.
- **counters**: chose role:siege; alternatives leave out; pattern:deploy-siege-mode. Rests on the wiki's design prose about removing enemy artillery, plus its own reading for Tanks and Lurkers.
- **combos**: chose role:assault; alternatives unit:sc2.protoss.zealot; weapon:blades. The design prose says they give fire support to Zealots.
- **weaknesses**: chose weapon:plasma; alternatives weapon-family gap split into two entries. Both no anti-air and no splash hang on the one weapon.
- **Gap, weaknesses**: used weapon:plasma; wanted a way to say single target. No term for lacking splash.

### Unclear rules

- (researcher) **Size of Protoss machines and beings**: The batch line says the size list names none of them but the machines and to measure them as creatures; whether a walker like the Immortal is then measured or taken from the mech examples is not clear. Archon: the settled large line and the circle rule give different answers.
- (researcher) **Size of walkers**: Light walker (medium) against medium-to-assault mech (large) has no test.
- (researcher) **Anti-air without a bonus**: A splash weapon that hits air gives anti-infantry but never anti-air, even for a unit the wiki rates among the best against massed fliers.
- (researcher) **Crewed by default against organic**: A floating living being in the hover class meets two rules that pull apart: unknown hover units are crewed, organic is not a hovercraft nature.
- (researcher) **Merged units**: The registry says the child names its parent in tier.basis, but a child with two parents at two buildings has no rule for tier.gate.
- (researcher) **EMP against Barrier since 5.0.12**: The developer comment describes the old waste of the Barrier but does not say outright what an EMP does now, so it was left out of the Immortal's matchups.
- (checker) **Class of a floating being**: The creature reading gives walker for anything large on the ground, legs or not; the class list wants legs for a walker and a craft for hover. No body plan suits a legless living figure either, and creature does not allow hover mobility. Evidence for letting creature go with hover.
- (checker) **Size of Protoss machines**: The line that the size list names none but the machines can be read as measure them all or as take the mech examples. Light walker against assault mech has no test, so the measure decides here.
- (checker) **Anti-air without a bonus**: A weapon that reaches ground and air never gives anti-air, even for a unit the wiki ranks among the best against massed fliers (Archon, Stalker).
- (checker) **Gate of a unit with two parents**: The Archon has two gates on one tier; tier.gate holds one line and no rule says which.
- (checker) **Confidence and quoted Blizzard text**: The notes accept the skin-collection text as official but do not speak of wiki boxes that quote the old Battle.net unit pages (Archon).

## j21-sc2-protoss: sc2.protoss.observer, sc2.protoss.warp-prism

### sc2.protoss.observer

13 hesitations, 2 gaps.

- **roles.primary**: chose scout; alternatives step 2 or 6 result from Surveillance Mode (no role clearly fits); infiltrator (wiki role line calls it a spy). Step 1 lets a patch-note design note count. The 5.0.11 developer comment on a speed buff speaks of scouting with Observers; whether such a comment is a design note naming the job is a judgement. The wiki infobox wording is not official.
- **roles.secondary**: chose empty; alternatives infiltrator; area-denial. No button or sense gives a further role under roles.secondary; the cloaked spy reading does not meet the infiltrator description (nothing gets inside or passes as the enemy).
- **class**: chose drone; alternatives aircraft. Follows the Protoss convention (small robot nobody rides) and the drone rule for small uncrewed machines.
- **body.size**: chose small; alternatives tiny. The task line calls it tiny. The size list gives tiny to hand-sized or knee-high drones; no source says that. The collision circle (same as a Zealot, about 1.33 Marines) and the lore page wording point to small.
- **body.plan**: chose micro-bot; alternatives rotorcraft; disc. Micro-bot allows a hover or rotor robot without legs; no source names a shape the list matches.
- **abilities.patterns**: chose deploy-siege-mode; alternatives deploy-siege-mode plus reveal-area (deployed-array). reveal-area mirrors the detector trait and its summary includes deploying into a sensor post; the Observer already detects all the time, and Surveillance Mode only widens sight and detection.
- **mobility.traits**: chose deploy-anchor; alternatives none. Surveillance Mode stops it to gain a stronger stationary mode, as the trait says; Terran deploy units carry it.
- **countered_by**: chose unit:sc2.terran.ghost (EMP reveals it); alternatives leave EMP out; damage:emp. The Ghost page names Observers. EMP Shot is an ability with no pattern, so damage:emp (a weapon link) and pattern links cover nothing.
- **countered_by**: chose weapon-trait:splash; alternatives leave out. The Cloaking page says splash hits cloaked units; applying it to a flier is reasoned.
- **counters**: chose pattern:cloak, pattern:burrow, pattern:spawn-decoy; alternatives add pattern:disguise; drop spawn-decoy. The detector word term covers disguised units, but the SC2 detector box lists hallucinations and not disguises, so disguise was left out. spawn-decoy is a planned pattern.
- **combos**: chose pattern:host-spawn-point (spotting cliff tops for warp-ins); alternatives leave out; add unit:sc2.protoss.warp-prism. Reasoned from the Gateway page; no source names the Observer and Warp Prism as a pair, so no unit link.
- **atypical.path**: chose mobility/base; alternatives mobility/speed. The atypical rule says to use the path of the term that holds the rule (the mobility type). The Queen and Overlord entries in research/r4/fill used mobility/speed for the same kind of rule.
- **confidence**: chose medium; alternatives high. One wiki plus patch notes. The quote at the top of the lore page is from a published handbook, not the game, so it was not counted as official text.
- **Gap, mobility.base**: used rotor; wanted a hovering flier that only anti-air weapons reach. Same fit note as the other SC2 fliers.
- **Gap, modes.via**: used deploy-siege-mode; wanted a variant for planting to see farther at the price of the cloak. The task calls it a sight variant, but the pattern file has no such variant; pattern files were not edited.

### sc2.protoss.warp-prism

11 hesitations, 1 gaps.

- **roles.secondary**: chose engineer; alternatives empty. The buffer description sends spawn points and buildings to engineer, and engineer lists spawn points. The engineer/infiltrator/logistics tie-break speaks of structures the unit builds, and the Prism builds none. The Vimana (also host-spawn-point) was not given engineer.
- **confidence**: chose high; alternatives medium. The confidence definition names the StarCraft wikis unit description as a faithful copy of official text, and the Warp prism page carries it. The batch convention says wiki plus patch notes is medium, but it was written for pages without that box.
- **body.size**: chose large; alternatives medium. The size list names transport helicopters under large; the Protoss note says to measure as creatures except the machines it names, and by collision circle (about 2.3 Marines) it would be medium.
- **body.plan**: chose rotorcraft; alternatives disc. Anti-grav frame with energy wings; rotorcraft covers VTOL airframes and matches the Terran fliers.
- **weaknesses**: chose armour-class:medium (fragile); alternatives armour-model:regen-shield; class:aircraft only. Matchups rule 4 says to hang a weakness that reads against its own value on armour or health.
- **abilities.patterns**: chose deploy-siege-mode and host-spawn-point; alternatives host-spawn-point only; add drop-in-from-above. deploy-siege-mode covers a field that works only while planted and is also the mode via; warp-in stays off by the registry note.
- **abilities**: chose Warp Conduit folded into the Phasing Mode entry; alternatives its own passive entry. The wiki shows it as a passive box, but it only changes a warp time (a number), and the box is from 5.0.16.
- **counters**: chose empty; alternatives delivery:projectile (pickup dodges shots, as on the Medivac). No page read names anything the Prism itself slips past or foils.
- **countered_by**: chose damage:armour-piercing; alternatives leave out; add unit:sc2.terran.ghost for EMP stripping its shields. Reasoned from the Armored attribute and the Stalker and Viking bonuses; no source names them against the Prism.
- **mobility.notes**: chose upgraded speed reads as fast (unit box); alternatives medium (from the Gravitic Drive box). Two boxes on the same page disagree; the unit box is followed. Note only, no coded term.
- **abilities.name**: chose Passenger seats; alternatives Transport; Load. The source has no button name beyond the universal load and unload; worded as on the Medivac.
- **Gap, mobility.base**: used rotor; wanted a hovering flier that only anti-air weapons reach. Same fit note as the other SC2 fliers.

### Unclear rules

- (researcher) **confidence with the wiki collection text**: The vocabulary allows high for the StarCraft wiki unit description; the registry convention settled for Terran says wiki plus patch notes is medium. The Void Ray, Overseer, Infestor, Brood Lord and Warp Prism all have such a box, so the merge pass should align them.
- (researcher) **atypical path for a mobility speed break**: The fields doc points to mobility/base; finished SC2 entries use mobility/speed.
- (researcher) **size of Protoss machines**: The registry wording (the size list names none of them but the machines) does not say whether a machine such as the Warp Prism takes the list example (transport aircraft, large) or the creature measure (medium), nor whether the Observer counts as a list drone.
- (researcher) **engineer for a mobile spawn point**: The role list puts spawn points under engineer, while the tie-break wants built structures; a deploying spawn unit sits between.
- (checker) **engineer for a mobile spawn point**: The role list and its tie-break point in opposite directions for a unit that turns itself into a spawn point and builds nothing. One sentence in the tie-break would settle it.
- (checker) **size of an uncrewed craft that does the job of a size example**: The notes speak of a crewed ship. The Warp Prism has no crew but is a troop carrier; I read the job as what counts. By measure it would be medium.
- (checker) **scale of the size measure for drones**: The notes make a flier at least medium because aircraft are bigger than drones. They do not say that a flying drone is exempt; the Observer (drone, small) is read that way.

## j22-sc2-protoss: sc2.protoss.colossus, sc2.protoss.disruptor

### sc2.protoss.colossus

14 hesitations, 4 gaps.

- **roles.primary**: chose anti-infantry; alternatives assault. Step 4 is clear from the bonus against Light on the versus weapon line. The only doubt is step 1: the in-game description could not be read.
- **roles.secondary**: chose [assault]; alternatives empty; siege. Secondary step 4 gives assault from super-heavy armour and a medium-range gun, yet the wiki says it needs a front line ahead of it, which fits the role description (leads pushes, soaks damage) badly. Siege is only the wiki own word, and a direct beam at medium range fails its coding rule.
- **abilities**: chose none; only the climb trait; alternatives a passive entry Cliff Walk with the leap pattern. The wiki has a passive box for the cliff walking. The abilities rule says to use a word-list term when one says the same (climb). The settled reading that movement without a button is both trait and passive is worded for movement a pattern covers; the leap pattern speaks of a passive ledge hop, but the climb coding rule says a jump is not climb, so I read this walk as not leap. The registry note names only the trait.
- **body.plan**: chose spider-frame; alternatives hull-turret. Four legs with the weapons on the body and no turret.
- **body.size**: chose huge; alternatives large; medium. The size list names giant mechs as huge and the batch reading makes a Massive unit with 8 transport slots huge. But the unit box footprint (1) is about a Siege Tank own (0.875), which by measure is large, and by the creature circle measure (against the Marine) medium.
- **armour.class**: chose super-heavy; alternatives heavy. Check A is clear (huge and t3), but it rests on the size call above, and the unit is less tough than the Thor.
- **armament.family**: chose laser; alternatives plasma. The family tie-break (a hit at once is laser) against lore text that calls the beams plasma.
- **armament.delivery**: chose hitscan; alternatives beam. The page says all targets on the line are damaged at the same moment, and quotes a 2008 developer post that the sweep is only a picture. Nothing is held or builds, so not beam, although beam is the family default and the drawn animation is a sweeping beam.
- **armament.mount**: chose body-aim; alternatives limited-arc; free-aim; slow-turret. Tie-break step 3 sends a gun on the side of a hull to limited-arc, step 6 sends fixed side pods to body-aim. The lances sit one on each side and the line is set by the facing; no page says the head turns by itself. A proposal.
- **armament.traits**: chose [splash]; alternatives splash, pierce; pierce. The line runs across the facing, so nothing passes through one target to the next. The Hellion, whose line runs away from it, was coded splash and pierce. No page read says whether it hurts friends.
- **strengths**: chose immune:build-cover, immune:pull-target; the Marauder slow said in the armour-class:super-heavy reason; alternatives size:huge as for the Thor. immune: cannot name a weapon trait. size:huge is already a weakness here (anti-air), so I did not reuse it. immune:build-cover assumes the Force Field is coded with build-cover, as the Thor assumed.
- **weaknesses**: chose size:huge, weapon:laser, cost:high; alternatives armour-class link; fewer entries. Matchups rules 4 and 5: the exposure to anti-air is hung on size (height), the lack of an air weapon on the family.
- **countered_by**: chose role:anti-air, armour-class:>=heavy, role:anti-armour (for the Immortal), class:aircraft; alternatives unit: links for Viking, Thor, Immortal; pattern:pull-target; pattern:mind-control. The wiki names units only; rule 1 leaves the choice of what makes them win. Immortal is not coded yet and is medium armour, so the armour link misses it. Neural Parasite is named only in a 2009 pre-release quote, so left out.
- **counters**: chose class:infantry only; alternatives unit: links for Marine, Zergling, Hydralisk; armour-class:unarmoured. All four named targets are infantry in our classes.
- **Gap, mobility.base**: used legs-multi; wanted a ground unit that air-only weapons can also hit. Target types has no way to say both; it is only in weaknesses, countered_by and a fit note.
- **Gap, sensors.traits**: used none; wanted sees up onto higher ground. It sees the top of a cliff without a flier or spotter.
- **Gap, armament.traits**: used splash; wanted a line swept across the front. Neither an area around the impact nor a pierce.
- **Gap, strengths**: used the armour-class reason; wanted an immune: link that can name a weapon trait (slow). Same gap as noted on the Thor.

### sc2.protoss.disruptor

13 hesitations, 4 gaps.

- **class**: chose hover; alternatives drone; vehicle; walker. A floating robot bigger than a drone. Drone needs tiny or small, vehicle needs wheels or tracks, walker needs legs. A guess, with a fit note.
- **body.plan**: chose disc; alternatives casemate; micro-bot. No hovercraft body plan is a round body with no gun. No page read describes its shape; only that it floats.
- **body.size**: chose medium; alternatives large. The unit box has no collision circle. The 5.0.12 notes give a radius of 0.625 (Marine 0.375, Siege Tank 0.875): medium. The batch reading for a box without a circle would take the transport room (4, as the Siege Tank): large. Armour class is medium either way.
- **mobility.handling**: chose drift; alternatives pivot; strafe. Drift is the hover default and no listed reason applies, although the unit is probably not slidey in play; no page read says.
- **roles.primary**: chose anti-infantry (step 6); alternatives area-denial; siege; anti-armour. Unarmed, and step 2 lists no anti role. Area denial needs something that stays on the ground, and its requires fails with no pattern (linking bombard-area would meet it). Siege requires a lobbed, dropped or long weapon.
- **roles.secondary**: chose none; alternatives siege; area-denial. Neither requires is met; the shield bonus is none of the three targets.
- **abilities.patterns**: chose empty, fit note wanting steer-delayed-blast; alternatives fire-power-shot; bombard-area. The pattern-link test: fire-power-shot is a heavy shot with a wind-up whose counter is the exposed shooter, bombard-area a fixed marked spot. Neither covers a ball the player steers. The task allowed a fire-power-shot variant, so the merge pass may prefer that.
- **abilities.cooldown**: chose medium; alternatives short. The wiki box says 14.3 (short); Blizzard 5.0.15 notes cut 21.4 to 17 (medium) and nothing later changes it. Took the patch note; marked sources_disagree.
- **abilities.kind**: chose active; alternatives channel. Steering runs to its own end after about two seconds; no page says it stops if the Disruptor moves or is interrupted.
- **abilities.summary**: chose ground units only, friends included; alternatives enemies only; structures also hit. Box and prose of the same page differ on friendly damage. No page read says whether buildings are hit, so the summary speaks of ground units. That it spares aircraft rests on the page naming air support as a counter and ground forces as its targets.
- **weaknesses**: chose body:disc and role:anti-infantry; alternatives a single body:disc entry; armour-class:medium. With no weapon and no pattern there is no good part to hang dodging and friendly fire on; the second reuses the ref of the only strength.
- **countered_by**: chose armour-class:>=heavy, unit:sc2.protoss.immortal, class:aircraft, mobility-trait:teleport, speed:>=fast; alternatives role:anti-armour; armour-class:>=medium. The wiki names high-health units, air support and mobile units such as Stalkers. Stalker speed is in the medium band, hence the teleport link; the speed link is reasoned from the same remark.
- **combos**: chose role:transport; alternatives empty; unit:sc2.protoss.warp-prism. Reasoned from the box wait after a drop and the 5.0.13 note about Warp Prism drops; no page names the pairing as such.
- **Gap, class**: used hover; wanted a floating robot bigger than a drone. A guess.
- **Gap, body.plan**: used disc; wanted a floating sphere. No hovercraft plan is a plain round body.
- **Gap, roles**: used anti-infantry; wanted siege. A burst caster with no weapon cannot meet any artillery requires.
- **Gap, abilities.patterns**: used none; wanted steer-delayed-blast. See new_mechanics.

### Unclear rules

- (researcher) **Size of a Protoss machine that no size example names**: Vocabularies lets a sourced footprint come before transport room; the batch reading for creatures takes the unit box circle, else transport room. For the Disruptor the box has no circle but a patch note gives a radius, and the two routes give medium or large.
- (researcher) **Massive walker footprint**: The Colossus is huge by the examples (giant mechs) and the Massive reading, while its circle is about a Siege Tank own. The written reading covers it, but the two measures disagree widely.
- (researcher) **Movement without a button**: The settled reading says both trait and passive when a pattern covers it. It is not said whether climb (which needs no pattern) counts the leap pattern ledge-hop variant as covering a cliff walk.
- (researcher) **Unarmed damage dealers**: Roles step 2 offers no anti role for a main button that only kills, so such a unit falls to step 6.
- (checker) **Assault as a secondary role from armour alone**: Secondary step 4 gives assault to any armoured unit with a medium-range gun, even one that the pages say must be kept behind a front line. The role text (leads pushes, soaks damage) and the step pull apart; a line saying which wins would settle the Colossus.
- (checker) **Unarmed units whose only button kills**: Roles step 2 lists no anti role and no siege, so a pure burst caster falls to step 6. The Disruptor and the Infestor both land on anti-infantry that way.
- (checker) **Turret tracking in patch notes**: Notes that give a weapon turret tracking show that it turns by itself, not how far. I read them with the line on turrets of unknown turn (a full turret). Other units with such a note, the Immortal for one, should be read the same way.

## j23-sc2-protoss: sc2.protoss.phoenix, sc2.protoss.void-ray

### sc2.protoss.phoenix

14 hesitations, 2 gaps.

- **roles.primary**: chose anti-air; alternatives raider. Main doubt. Blizzard's article Death from Above: Protoss (its Phoenix paragraph) calls it an air harasser, which is raider's alias. roles.primary step 1 names only the type line or one-line description, and the sc2 note adds design notes; this article is neither, and the note lists no saved description line for the Phoenix, so step 1 was taken as empty and step 4 gives anti-air. The Oracle and Observer coders read developer comments at step 1, so a looser reading gives raider first and anti-air second.
- **roles.secondary**: chose raider, disabler; alternatives raider only; disabler, anti-air (if raider were primary). Raider from secondary step 1 (the article's wording), disabler from step 2 (Graviton Beam, a control pattern). The rule was clear once the primary was fixed.
- **flavour_affinity**: chose allied; alternatives allied, empire. Follows the primary role: empire scores only on the plasma family. With raider as primary it would score 2 and have the tie point for hovering flight, so it would be added.
- **confidence**: chose medium; alternatives high. The official article has a paragraph of its own on the Phoenix but covers several Stargate ships, so it was not counted as the unit's own page or unit-list entry. The confidence rule does not say how a multi-unit article counts.
- **armament.family**: chose plasma; alternatives laser. Official and wiki text call the shots short-wavelength energy beams of ions; the wiki also says blasters and speaks of each shot's travel distance. Plasma or laser tie-break turns on whether the shot travels, which no source states outright.
- **armament.delivery**: chose projectile; alternatives beam; hitscan. Same source wording: the word beams is used, but the attack is not held on the target. Projectile is also plasma's default.
- **armament.mount**: chose free-aim; alternatives body-aim. No source says how the cannons are mounted and there is no turret; aim tie-break (6) against its last sentence on the family default. Read as fixed forward guns it would be body-aim.
- **abilities.kind**: chose channel; alternatives active. The Phoenix is pinned while it holds and can end it early, and a 5.0.16 bug fix calls the target channelled; but the lift also runs out by itself, which the settled active-or-channel note reads as active.
- **body.size**: chose large; alternatives medium. Settled Protoss rule: a crewed fighter is large. By collision circle alone (two Marine-widths) it would be medium, and the Oracle, with the same circle, is medium.
- **countered_by**: chose armour-class:>=medium; alternatives class:aircraft; units only (Battlecruiser, Carrier, Liberator). Matchups rule 1: the wiki says strongly armoured ships. The link also covers ground units that cannot hurt it; the reason limits it to ships.
- **counters**: chose class:aircraft; alternatives target:low-air; armour-class:<=light. The point holds only for light fliers, which no single link says; armour-class:<=light would cover ground troops it cannot shoot.
- **counters**: chose role:logistics; alternatives class:infantry; leave out. The wiki speaks of lifting workers; workers are not coded units, so the job was used.
- **weaknesses**: chose weapon:plasma; alternatives pattern:pull-target. Matchups rule 5: the gap (no ground attack) hung on the cannons that cause it.
- **abilities.summary**: chose a lifted unit can be shot by the Phoenix's own side; alternatives say only anti-air weapons. The box gives no reach and no list of who can fire; the wiki's Versus prose says anti-air weapons and other Phoenixes can. No reach is coded or described.
- **Gap, mobility.base**: used rotor; wanted a hovering flier only anti-air weapons reach. One air layer; fliers hover but only Air weapons reach them.
- **Gap, body.plan**: used rotorcraft; wanted hovering spacecraft body. No rotors; fixed-wing is tied to jets.

### sc2.protoss.void-ray

10 hesitations, 2 gaps.

- **confidence**: chose high; alternatives medium. The wiki page quotes the skin-collection unit description, which the confidence term counts as official text read through a faithful copy (the Warp Prism coder did the same). The settled note that a unit resting on the wiki and patch notes is medium pulls the other way. The charge-up contradiction decides no coded term.
- **armament.family**: chose laser; alternatives prism; drain. Prism or laser tie-break was clear: the beam does not split or bounce, although the game calls it prismatic.
- **armament.damage**: chose energy; alternatives armour-piercing with an atypical entry. It has a bonus against Armored, but damage step 5 allows the armour-piercing exception only when the family allows the type, and laser does not. Clear rule.
- **armament.traits**: chose anti-air; alternatives anti-air, spin-up. Anti-air is required by its coding rule. The wiki's older prose has arms firing one by one, which is not a rising rate of fire in versus, so no spin-up.
- **armament.mount**: chose free-aim; alternatives body-aim. No source says how the beam is mounted; family default used.
- **roles.secondary**: chose assault; alternatives none. Step 4: medium armour, medium-range main weapon. The rule was clear; the only doubt is that the unit plays as a support-line damage dealer.
- **body.size**: chose large; alternatives huge. Settled rule: a crewed ship doing a gunship's job is large. Its lore length is far larger but lore is not the size data; huge needs two tanks or more.
- **abilities.kind**: chose active; alternatives toggle. No page read says the alignment can be ended early; the registry pattern overclock-self says it can (from a Liquipedia page not readable here). Either way it is a timed boost, so active.
- **countered_by**: chose hits:high-air; alternatives cost:<=low; role:anti-air only. The wiki names swarms of cheap units; cost:<=low would cover units that cannot shoot up.
- **counters**: chose armour-class:>=medium; alternatives armour-class:>=heavy; units only. The bonus is against the Armored attribute, which no link says exactly; armour class is the nearest.
- **Gap, mobility.base**: used rotor; wanted a hovering flier only anti-air weapons reach. Same.
- **Gap, body.plan**: used rotorcraft; wanted hovering warship body. Same.

### Unclear rules

- (researcher) **roles.primary step 1 and official articles**: Unclear whether a Blizzard article that describes a unit (not its type line, one-line description or a patch note) counts at step 1. It decides the Phoenix between anti-air and raider.
- (researcher) **confidence with a collection description**: The confidence term makes a unit with the wiki-copied unit description high, while the settled sc2 line says wiki plus patch notes is medium. Affects the Void Ray.
- (researcher) **confidence with a multi-unit official article**: Whether an article with one paragraph per ship is a page about the unit.
- (checker) **roles.primary step 1 and a makers' article**: The rule names the type line and the one-line description, the sc2 note adds design notes about the released unit, and the word list calls all makers' words official text. It is not said where an article in the voice of the setting stands. It decides the Phoenix and touches the Oracle and the Brood Lord.
- (checker) **plasma or laser when the source says beam but means separate shots**: The tie-break asks whether bolts travel or light is held or lands at once. Text that speaks of beams and also of the distance each shot travels fits neither half.

## j24-sc2-protoss: sc2.protoss.oracle, sc2.protoss.mothership

### sc2.protoss.oracle

20 hesitations, 5 gaps.

- **armament.slot**: chose alternate, with no primary entry; alternatives primary. The Main weapon rule wants one primary, but a primary must be a weapon the base form always has, and this one exists only while the button is on. Paired entries and the settled reading of the Widow Mine (a weapon that only a state gives to an unarmed base form) point to alternate. That reading speaks of a mode; here there is none, since a weapon change alone is not a mode, so the entry has a condition and no mode.
- **armament.patterns and abilities.patterns**: chose empty, with fit_notes; alternatives switch-weapon-mode. Paired entries says both halves of a swapped-in weapon link one swap pattern, switch-weapon-mode when there is no mode. The brief names fuel-weapon-with-energy as proposed, and the summary of switch-weapon-mode needs two weapons or fire modes with different jobs. An on and off switch with no other weapon fits badly, so the pattern-links test won over the paired rule. The merge pass should confirm.
- **roles.primary**: chose anti-infantry; alternatives raider; scout. Step 1 has two official design notes: https://news.blizzard.com/en-gb/article/10063004/call-to-action-balance-testing-may-3 (2013) puts the Oracle among the harassing units and has it look at bases and follow armies, and https://news.blizzard.com/en-gb/article/10041336/developer-update-heart-of-the-swarm-multiplayer (2012, before release) calls it a raider by intent. Raider and scout have no target, so the step goes on, and step 4 gives anti-infantry by the bonus against Light. If only the plain raider wording of the 2012 note counts as naming the job, primary is raider. The rules also speak of the main weapon, and the unit has only an alternate one: read as on the Widow Mine.
- **roles.secondary**: chose scout, raider; alternatives scout, disabler; area-denial. Both roles that step 1 named go first in secondary, in the order of the roles list. That fills both places, so disabler and area denial (Stasis Ward, step 2) drop out. Raider would fail at step 4, because the Armored tag gives medium armour, but step 1 comes first.
- **armament.family**: chose laser; alternatives plasma. The tie-break sends bolts that travel to plasma. Background text on the Oracle and Pulsar beam pages speaks of bolts; the name and Blizzard's 2019 balance update (https://news.blizzard.com/en-us/article/23159844) treat it as a beam attack. The rule is clear, the sources are not.
- **armament.delivery**: chose beam; alternatives projectile; hitscan. Follows the family. The attack ticks at a fixed rate and no page gives the shot a speed.
- **armament.mount**: chose free-aim; alternatives body-aim. Proposal. No page says how the beam is mounted and the body plan has no turret, so the family default fills in. Step 6 (fixed, fires where the ship faces) would fit the picture of the unit, which was not used.
- **armament.traits**: chose none; alternatives damage-over-time. The harm stops when the beam does, so nothing lingers on the target.
- **body.size**: chose medium; alternatives large. Attack craft are a size example for large (the Banshee was coded so), but the Oracle is a support vessel that no example names, so it was measured: two Marine circles, medium under the settled reading. The value stands in the size field of the UnitBox, not in the collision field.
- **body.plan**: chose rotorcraft; alternatives disc; fixed-wing. No plan covers a small hovering spacecraft; see fit_notes. Fixed-wing goes only with jets.
- **abilities.cooldown**: chose spam; alternatives left out. A tiny wait beside an energy price: banded as the figure says, by the settled reading.
- **abilities.cooldown**: chose short; alternatives spam. The figure sits on the edge and the rule gives the higher band.
- **abilities.patterns**: chose lock-in-stasis and lay-mines; alternatives lock-in-stasis alone. The stasis-trap variant already describes a hidden ward, but lay-mines names a snare that holds its victim, and its counterplay (detect, clear from afar, go round) passes the test on its own. The brief names both.
- **abilities.summary**: chose says nothing about fliers in the summary, an uncertain entry says so; alternatives ground units only. The versus boxes say enemies or enemy units; only the co-op box names a ground unit as the trigger.
- **counters**: chose target:structure for creep tumours; alternatives leave out; role:engineer. Blizzard names the matchup. The structure link covers far more buildings than the reason; the matchups rule allows it when the reason names the building by its job.
- **countered_by**: chose target:structure for anti-air defences in a worker line; alternatives leave out; role:anti-air. Blizzard names the matchup; the link covers every building, and the reason names the kind that counts. Read like the enemy-building case in the matchups rule.
- **countered_by**: chose hits:high-air alone; alternatives unit:sc2.zerg.queen beside it; leave out. Blizzard names the Queen in a 2020 note, but there the Oracles got away, and the 2013 note says ground units hardly catch one that is flown well. She repels it rather than beats it, so she stands in the reason only.
- **combos and combos**: chose role:anti-armour and role:anti-air; alternatives unit:sc2.protoss.void-ray and unit:sc2.protoss.phoenix. Blizzard names the ships and gives no reason. The word-list links carry our reason; the ships are named in the text.
- **countered_by**: chose unit:sc2.protoss.high-templar alone; alternatives unit:sc2.terran.ghost; leave out. No link names energy burning. The same wording is used on the Raven, the Banshee and the Viper. The Ghost's EMP would do as much; it is named in the uncertain entry to keep the list short.
- **confidence**: chose medium; alternatives high. The 2013 design note is official text on the job of the unit, but it is old and gives none of the coded figures. The settled reading makes a unit that rests on the wiki and patch notes medium; the Viper was handled the same way.
- **Gap, mobility.base**: used rotor; wanted a hovering flier that only anti-air weapons reach. Game-wide: one air layer.
- **Gap, body.plan**: used rotorcraft; wanted small hovering spacecraft. No rotors, no wings that carry it, no saucer.
- **Gap, armament.patterns**: used none; wanted fuel-weapon-with-energy. Weapon half of the pair; see new_mechanics.
- **Gap, abilities.patterns**: used none; wanted fuel-weapon-with-energy. Toggle half of the pair.
- **Gap, countered_by**: used unit:sc2.protoss.high-templar; wanted a link for an ability that burns stored energy. Same gap as on the Raven, the Banshee and the Viper (burn-energy, proposed with the Ghost).

### sc2.protoss.mothership

20 hesitations, 5 gaps.

- **roles.primary**: chose assault; alternatives area-denial; buffer; support; disabler. It is armed and neither fast nor has a bonus, so step 5 gives assault. In play it is a support caster, but step 2 is shut because the beams do damage, and the words of the wiki are not official.
- **roles.secondary**: chose area-denial, buffer; alternatives scout; disabler. Buffer: its description lists damage, armour, speed and accuracy, not invisibility; read as a timed aura for friends, as the Mobile Gap Generator in data/units/ra1.json has buffer for hiding allies. Scout has support from long sight at step 4 only. Disabler fits Time Warp but fails its requires, because leave-hazard-zone is filed under area and has control only in also_in.
- **body.plan**: chose disc; alternatives rotorcraft. The wiki measures make it as wide as long and flat, which is a saucer, and data/units/tempest-rising.json has a huge disc too (the Vimana). The Battlecruiser was coded rotorcraft. Either breaks the size rule.
- **body.size**: chose huge; alternatives large. Settled reading for Massive units. By the circles alone it is about one and a half times the Siege Tank, which would be large.
- **armour.class**: chose super-heavy; alternatives heavy. Check A, which depends on huge.
- **sensors.sight**: chose long; alternatives medium. The ratio is just past the edge; the rule is clear.
- **mobility.speed**: chose slow; alternatives very-slow. The ratio is just above the edge; the rule is clear, and the UnitBox agrees with 5.0.15.
- **mobility.traits**: chose none; alternatives teleport. Recall moves other units and never the ship. The trait describes a unit that jumps itself, while the pattern has a variant for moving teammates.
- **armament.family**: chose laser; alternatives prism; plasma. The tie-break gives prism only when the beam splits or bounces. Here four beams fire at four targets and no page says that one splits.
- **armament.traits**: chose anti-air only; alternatives chain; splash. Several targets at once, yet no jump and no blast. No trait says that a weapon hits a set number of separate targets.
- **armament.mount**: chose free-aim; alternatives auto-target; radial. Proposal. In a commanded game auto-target needs point defence, a sentry or drones, and radial needs a pulse all round, so the default stands. For a player version, four self-picking beams would play much like auto-target.
- **crew.model**: chose solo; alternatives driver-gunner. Four beams at once, but one weapon on one attack order, and no page puts them on separate mounts.
- **abilities.patterns**: chose cloak; alternatives cloak and rally-allies. rally-allies is about fire rate, accuracy, speed or armour, so it fails the test. The cloak-field variant fits, except that this carrier can move and stays visible (fit_note).
- **abilities and abilities kind**: chose active; alternatives channel; toggle. Both run to their end by themselves.
- **abilities.patterns**: chose leave-hazard-zone; alternatives block-abilities; none. The slow-field variant names Time Warp. Granularity keeps this pattern for ability versions, which this is.
- **strengths**: chose immune:pull-target; alternatives leave it to the reason text. Both pulls of the game fail on it: Abduct since 5.0.14, Graviton Beam because it is Massive (and only used on ground units anyway). On this unit the link holds without the exception noted on the Battlecruiser.
- **countered_by**: chose pattern:disable-machine; alternatives leave out. Reasoned from a box that names no exception for heroic units, while the boxes of Neural Parasite and Abduct do. No page confirms that it works on the Mothership.
- **counters and counters**: chose pattern:mind-control and pattern:pull-target; alternatives strengths only. The matchups rule lets pattern:mind-control stand in counters for a unit the sources call immune; the pull link was read the same way.
- **combos and combos**: chose class:aircraft and unit:sc2.protoss.carrier, from a guide of 2012; alternatives reasoned links only. The only page read that names a partner is the old strategy guide of the makers. The field works in another way now, so the uncertain entry says how old it is. It took the fifth source place from the 5.0.17 notes, which only confirm the box.
- **availability**: chose limited; alternatives unique. Settled in the registry note: a capped ship and no hero, although it carries the Heroic tag.
- **Gap, mobility.base**: used rotor; wanted a hovering flier that only anti-air weapons reach. Game-wide: one air layer. It also breaks the speed rule (atypical).
- **Gap, body.plan**: used disc; wanted hovering capital warship. Same gap as on the Battlecruiser, which used rotorcraft; one answer for all capital ships would help.
- **Gap, roles**: used assault, area-denial, buffer; wanted disabler. Time Warp slows movement and attacks, but its pattern is filed under area first.
- **Gap, abilities.patterns**: used cloak; wanted a cloak-field variant whose carrier can move and stays visible. The pattern is right; the variant text describes an anchored carrier.
- **Gap, armament.traits**: used anti-air; wanted a trait for hitting several separate targets at once. Four beams at four targets is only in the summary.

### Unclear rules

- (researcher) **Paired entries for a weapon that is only on or off**: The rule gives every swapped-in weapon without a mode the link switch-weapon-mode, but nothing is swapped out here. It should say what a pure on and off weapon links.
- (researcher) **Main weapon of a unit with only an alternate weapon**: The roles steps read the main weapon from the primary entry. Widow Mine, Lurker and Oracle have none. The reading used takes the alternate one.
- (researcher) **Old design notes in roles step 1**: The rule lets a design note count when it names the job, but does not say how old it may be, or whether one from before release counts. The Oracle rests on notes of 2012 and 2013.
- (researcher) **Two roles without a target in roles step 1**: When step 1 names two roles and neither has a target, the text says to go on, but not whether both then lead secondary. Read as yes; it leaves no place for what the trap does.
- (researcher) **Buffer and invisibility**: The role lists damage, armour, speed and accuracy. Whether hiding allies counts is not written; the Mobile Gap Generator suggests yes.
- (researcher) **also_in categories and requires**: Only the first category of a pattern counts for disabler, so a slowing field never gives it. Already raised for the Viper and the Infestor.
- (researcher) **Size field and collision field of the UnitBox**: The batch note speaks of the collision circle. The Oracle page leaves that empty and fills size instead; read as the same measure.
- (checker) **Paired entries for a weapon that is only on or off**: The rule links switch-weapon-mode whenever no mode comes with the swap, but the pattern summary speaks of two weapons or fire modes. Followed the rule; it should say what a pure on and off weapon links, or the pattern text should cover it.
- (checker) **Main weapon of a unit with only an alternate weapon**: The roles steps read the main weapon from the primary entry. Widow Mine, Lurker and Oracle have none; the alternate one was taken.
- (checker) **What names the job in roles step 1**: A note that lists uses, such as scouting bases, can be read as a job or as one use. The Oracle primary role turns on it.
- (checker) **Buffer and invisibility**: The role lists damage, armour, speed and accuracy; whether hiding allies counts is not written.
- (checker) **also_in categories and requires**: Only the first category of a pattern counts for disabler, so a slowing field filed under area never gives it.
- (checker) **Size field and collision field of the UnitBox**: The batch note speaks of the collision circle; the Oracle box fills size and leaves collision empty. Read as the same measure.

## j25-sc2-protoss: sc2.protoss.tempest, sc2.protoss.carrier

### sc2.protoss.tempest

21 hesitations, 4 gaps.

- **roles.primary**: chose assault; alternatives siege; anti-air. Siege's coding rule wants a lobbed shot, bombs, a deploy gun or a structure-hunting missile, and this aimed energy ball is none, although the wiki's role box calls the ship siege artillery. The 'can hit nothing else' test for anti-air fails because the one merged weapon entry also hits ground; split into two entries, the air gun listed first would point to anti-air. No official role line could be read.
- **roles.secondary**: chose [anti-air]; alternatives []; [anti-air, siege]. Anti-air rests on the wiki's Versus wording (long-ranged weapons for air and ground, read as a label) and the air-only weapon row. The Massive bonus alone names no role.
- **nature**: chose crewed-machine; alternatives uncrewed-machine (machine flown remotely). The versus model uses the Purifier skin, which the wiki says can be flown remotely; the unit's own box gives a crew of one pilot.
- **mobility.speed**: chose medium; alternatives slow. The figure equals the Marine's, so the band is medium, yet it is slow among fliers.
- **body.plan**: chose rotorcraft; alternatives disc; airship. No body plan fits a hovering starship hull; recorded as atypical and as a fit note.
- **body.size**: chose huge; alternatives large. The registry note makes Massive units huge; the collision circle against the Siege Tank's would give large.
- **armour.class**: chose super-heavy; alternatives heavy. Check A (huge and t3) lifts the heavy that step 2 gives. It depends wholly on the size call.
- **armament**: chose one entry for Kinetic Overload and Resonance Coil; alternatives two entries, air gun and ground gun. Same family, one attack order, one seat, so one entry under Weapon entries. This choice also decides how roles step 3 reads.
- **armament.family**: chose plasma; alternatives artillery; cannon. Judged from the wiki's account of a launched ball of charged particles. Artillery suits the firing past sight but cannot reach fliers, and no source calls it that.
- **armament.delivery**: chose projectile; alternatives lobbed. The air shot fires past the ship's sight, which the lobbed description also speaks of, but lobbed never hits fliers. The slow speed comes only from background text.
- **armament.range**: chose off-screen; alternatives long. The air reach is long and passes the unit's sight, and the wiki mentions spotters; the ground gun alone would be long.
- **armament.mount**: chose body-aim; alternatives auto-target; free-aim. A weapon fixed in the bow with no turret named; in the source the game aims it.
- **armament.traits**: chose [anti-air]; alternatives [anti-air, charge-up]. The fiction says pilots build up energy before launch, but no page shows a charge step in play.
- **abilities**: chose none; alternatives an acquired entry for Tectonic Destabilizers. The research only changes damage numbers against buildings and the shot's colour, so it is noted in the weapon summary.
- **crew.model**: chose solo; alternatives driver plus one gunner. Two guns, but the target type picks between them and they are not aimed apart. The source has no player seats.
- **weaknesses**: chose weapon:plasma; alternatives no link for this point; cost:high (already used for another reason). The point is the slow single shot with no blast, so it hangs on the weapon family.
- **weaknesses**: chose size:huge; alternatives armour-class:super-heavy; speed:medium. Its sluggishness compared with fighters reads against its medium speed band, so the point hangs on the big target that lets enemies focus it.
- **counters**: chose size:huge; alternatives class:aircraft; armour-class:super-heavy. The bonus is against Massive fliers and no link means that. size:huge also takes in Massive ground units; class:aircraft (used on the Corruptor and Viking entries for a like point) takes in every flier.
- **countered_by**: chose anti-air, anti-armour, pull-target, disable-machine; alternatives leave out the two reasoned pattern links. The Abduct and Interference Matrix entries are reasoned from those abilities' boxes, not from a named matchup.
- **combos**: chose role:assault and role:scout; alternatives leave out role:scout. The scout entry is reasoned from the remark about spotters; no partner unit is named.
- **confidence**: chose medium; alternatives high. Numbers are well sourced, but the role, size, armour class and family rest on judgement.
- **Gap, roles**: used assault, anti-air; wanted siege. No role takes a long-reach bombardment unit with a direct, aimed shot.
- **Gap, body.plan**: used rotorcraft; wanted a hovering capital warship body. Starship hull with thrusters; recorded atypical with a fit note.
- **Gap, mobility.base**: used rotor; wanted a hovering flier that only anti-air reaches. The game's fliers hover yet do not behave as low fliers that most direct-fire guns can hit.
- **Gap, counters**: used size:huge; wanted a link for Massive (or Massive flier). A bonus keyed to a game attribute has no exact typed link.

### sc2.protoss.carrier

21 hesitations, 5 gaps.

- **roles.primary**: chose assault; alternatives siege; anti-air. No bonus names a target and the only text read calls it a capital ship, so step 5 gives assault. A player would likely see a standoff carrier, which no role names.
- **roles.secondary**: chose []; alternatives [anti-air]; [siege]. The fighters hit air and the wiki lists fliers among what it beats, but there is no bonus, label or official strong-against text read.
- **armament.damage**: chose explosive; alternatives energy; kinetic. No damage map and drone-launcher does not allow energy, so the family default stands although the fighters fire plasma and nothing is a blast.
- **armament.range**: chose long; alternatives off-screen. The launch reach is 8; the wiki's Ranged page adds a bracketed 14 that passes the sight of 12. It is read as a chase leash and not as reach.
- **armament.delivery**: chose projectile; alternatives hitscan. The family default for launched drones; what the player sends out has travel time.
- **armament.traits**: chose [anti-air]; alternatives [anti-air, magazine]; [anti-air, finite-ammo]. The fighters are lost and bought back with the player's minerals; no reload cycle and no fixed stock refilled by a supporter is shown.
- **resources**: chose none; alternatives limited-ammo. The stock of fighters is rebuilt by the unit itself from income, which the limited-ammo description does not fit.
- **abilities.kind**: chose active; alternatives passive. It is a command with its own button that happens to be set to autocast.
- **abilities.cooldown**: chose left out; alternatives short. The nine-second figure is a build time and is not named a cooldown; the order is also held back by minerals.
- **abilities.patterns**: chose []; alternatives [launch-drones]; [upgrade-in-field]; [reinforce-squad]. Launching is the weapon itself, this is no upgrade, and no squad is refilled, so none of the three fits.
- **cost_band.raw**: chose 1100 with the four starting Interceptors in the price; alternatives adding the other four Interceptors. The listed price buys the ship with four; later ones are paid one by one.
- **mobility.speed**: chose slow; alternatives medium. The ratio to the Marine falls under the medium edge as banded; a slow flier with rotor mobility is recorded as atypical.
- **body.plan**: chose rotorcraft; alternatives disc; airship. Same as the Tempest: no body plan for a hovering capital warship.
- **body.size**: chose huge; alternatives large. Massive note against the collision circle, as for the Tempest.
- **armour.class**: chose super-heavy; alternatives heavy. Check A, resting on the size call.
- **crew.model**: chose solo; alternatives driver plus one gunner. The fighters aim themselves, so there is one job. No page read describes the crew.
- **on_death.outcomes**: chose [bail-out]; alternatives another outcome for the fighters lost with the ship. Default for a crewed machine; the loss of the Interceptors is put in the notes.
- **counters**: chose armour-class:<=light; alternatives class:infantry plus class:aircraft; a link for Liberators. The wiki names a mixed list (infantry and light fliers); no single link covers all of it, and Liberators are left out.
- **countered_by**: chose weapon-trait:splash; alternatives leave it out. Reasoned from the fighters being small and Light and the Javelin missiles' splash; no page read says splash clears them.
- **countered_by**: chose pattern:mind-control; alternatives leave it out. Reasoned from bug-fix lines about Interceptors under Neural Parasite and the Carrier not being heroic.
- **combos**: chose cloak, anti-armour, anti-air, detector; alternatives leave combos shorter or empty. All four come from a Wings of Liberty era guide; no newer page read says how usual those fleets still are.
- **Gap, roles**: used assault; wanted a role for a standoff drone carrier. No role names a capital ship that fights from distance through drones.
- **Gap, body.plan**: used rotorcraft; wanted a hovering capital warship body. Same gap as the Tempest.
- **Gap, mobility.base**: used rotor; wanted a hovering flier that only anti-air reaches. Same gap; the slow band also reads as atypical with rotor.
- **Gap, armament.damage**: used explosive; wanted energy. Drone launcher allows no energy damage.
- **Gap, abilities.patterns**: used none; wanted rebuild-drones. No pattern for buying back lost drones of the unit's own weapon.

### Unclear rules

- (researcher) **Build time against the cooldown band**: The cooldown rule does not say whether the time to build one unit of stock, on an order also paid from the player's money, counts as a cooldown. It was left out for Build Interceptor.
- (researcher) **Range of a drone launcher with a leash**: The range bands do not say whether the distance the drones may chase past the launch reach counts as the weapon's longest reach. It changes long to off-screen on the Carrier.
- (researcher) **'Can hit nothing else' with a merged weapon entry**: When one entry holds an air-only gun and a ground-only gun, the anti-air or siege reading of roles step 3 depends on whether the guns are judged singly or together.
- (researcher) **Matchup link for an attribute**: Matchups gives no way to write an enemy defined by a game attribute such as Massive; size:huge, armour-class and class:aircraft each cover too much or too little, and earlier entries do not all choose the same one.
- (researcher) **Lobbed against direct fire past sight**: The lobbed description includes landing on a target the shooter cannot see, while an off-screen direct shot that also hits fliers can only be projectile. A short tie-break would settle it.
- (checker) **Official collection text for every StarCraft II unit**: https://starcraft.fandom.com/wiki/Skins has, for each unit of each race, a Description row whose Default column holds the text the game shows in its skin collection. The notes file says that only five units, and the High Templar, have such a text. By roles step 1 it should be read for every unit of the batch. A quick look shows role words, or words close to them, for the Hellion (raider), the Viking (anti-air), the Ghost (infiltrating), the Phoenix (harassing), the Liberator and the Thor (artillery) and the Sentry (support). The Tempest's and the Carrier's name none. I did not touch those other units.
- (checker) **Confidence and the Skins page**: The page has an entry of its own for each unit and says that it lists what the game shows, so citing it would lift nearly every unit of the batch from medium to high. The merge pass should decide whether one line of praise is meant to do that.
- (checker) **Assault for a unit that fires from behind the front**: Step 5 calls the Tempest, and also the Carrier, a frontline brawler. Siege's coding rule has no place for a long-reach aimed shot or for drones. The values stay by the rule; both have an uncertain entry and a fit_note.
- (checker) **Roles step 4 with a merged weapon entry**: Can hit nothing else is not defined for one entry that holds an air-only and a ground-only gun, and neither is a bonus that sits on one of the two (the Tempest's against Massive is on the air gun only).
- (checker) **Range of a drone launcher**: The range bands do not say whether the distance that launched drones may follow a target counts as the weapon's reach.
- (checker) **Build time and the cooldown bands**: Not said whether the time to build one more piece of stock, paid from income, is the time to regain a charge. Read here as no cooldown.
- (checker) **Pattern summary against its own example**: launch-drones says that the pattern is the release on a key, and in the same file that the Carrier's rebuild button fits. A half sentence in the summary would settle it.
- (checker) **A link for a game attribute**: Matchups has no way to name an enemy by an attribute such as Massive.
