# Batch R5: rule problems

**Since 30 December 2026** the rule round is in (word lists 1.4.0). [The list](rule-fix/README.md) says what changed for each question, and which ones need no change. The text below is as it was before the round.

Nothing in the word lists, the schemas or [docs/fields.md](../../docs/fields.md) changes now. This is a list for you to decide on later. No unit was recoded for it.

**Checked:** a second reader checked every claim against the written rules and the coded units, over all 169 units where a script could tell. Of the 52 entries, that reader corrected 31 and took out 7. The other 14 held.

## TL;DR

- Batch R5 coded 29 units of Supreme Commander, Dawn of War and Universe at War.
- Its coders and checkers reported **180 places** where a written rule was unclear, silent or gave an odd result.
- **121** of those reports fall into the **45 problems** on this list. 25 are written out in full below. 20 small ones are in a table.
- **11 reports** belong to 7 small problems that the second reader took out. The rules or a game note already answer them. They are named at the end.
- **48 reports were dropped** before that. For 30, the written rules already answer them. For 15, a game note or the merge pass (the step that joined the coders' work) already settles the point for these games. 3 were not rule problems.
- The merge pass left **28 points open**. 20 are inside the problems below. 8 are about missing facts, which no rule can settle. They are listed near the end.
- One more, **281**, came from the sample check. It stands on its own at the end.
- The three problems that matter most are **280** (no body plan for a floating machine), **230** (straight guns counted as off-screen) and **234** (buttons that stop or take over enemies give no disabler job). My advice is to change all three.
- Only **280** changes what new cards can be. All the others are about how researched units are coded.

## Decisions needed

Nothing is urgent. These are for the next time you want a round of rule changes. They come in this order: first what changes new cards, then what miscodes the most units.

**Decision 1. Shall the word lists get a body plan for a floating machine? (problem 280)**

A body plan says what shape a unit has. We have none for a big machine that floats without rotors, wings or legs. 13 of our units carry a note that asks for one: eight StarCraft II ships, the Kaiju, the Thunderhead, the Vimana, the Talos and the Tomb Spyder. For now they are coded as helicopters, saucers, a creature, a spider or a giant with many turrets.

- **A.** Add one plan, a floating hull, for hovering machines of medium to huge size. New cards can then roll it, and the app needs a drawing for it. Up to 13 units move to it, and up to 12 rule-break notes go.
- **B.** Add nothing. The units keep the nearest shape and their note.
- **My advice: A.** It has been open since batch R3, and every game with spaceships meets it again.

**Decision 2. Is a straight-firing gun "off-screen" just because it reaches past what its own unit sees? (problem 230)**

"Off-screen" is meant for artillery and guns that need a spotter. Now it also lands on plain guns, and on a flying bomb.

- **A.** For a gun aimed straight at its target, ask for a page that says it fires past what it sees, or that it needs a spotter. A ram is never off-screen. 13 units change to "long" for certain, and the Salem may.
- **B.** The version from batch R4: the sight test counts only for lobbed, launched or guided weapons. All 15 change, the StarCraft II Tempest too.
- **C.** Keep it.
- **My advice: A.** It gives the band that matches how the gun plays, and it keeps a gun off-screen where a page speaks of spotters.

**Decision 3. Does a button that stops or takes over enemies make a unit a disabler? (problem 234)**

A disabler is a unit that keeps enemies from acting. Now a weapon that slows a little gives that job, but a button that throws down a whole squad or takes over an enemy does not.

- **A.** Let such a button count when the sources use it that way. Five units change a second job for certain: Vertigo, Harlequin, Mothership, the Commander of Planetary Annihilation and the Halo Wars 2 Colossus.
- **B.** Keep it. What the button does still stands among the unit's abilities.
- **My advice: A.** The job should follow what the unit does to its enemy.

**Next in line:** 233 (no gunner seat when pages are silent; four units change for certain, two more by an added sentence) and 232 (any blast makes a unit anti-infantry; one or two units change).

## For Mustafa

- This list changes nothing by itself. Nothing is asked of you now.
- If you want a rule round, name the problem numbers. Each one has a proposed wording.

**How to read it**

- Numbers go on from the list after batch R4, so they start at 229. Numbers of entries that were taken out stay empty. Batch R2, which ran beside this one, uses the numbers 228 to 252 for other problems, so name the batch with the number (R5 item 230, R2 item 230). The next free number is 282.
- **Main job** and **second jobs** are the roles of a unit. A unit has one main job and up to two second jobs.
- **Rule-break note** means a real unit breaks one of our word-list rules. We keep the fact and note it.
- **Game note** means the notes for one game in research/registry-notes. They can settle a point for that game only.
- **The last rule round** is the one after batch R4 (research/r4/rule-fix).
- **By script** means I checked all 169 researched units with a small program. **By hand** means I judged it, so treat it as an estimate.
- "Item 144 of batch R4" points to the older lists. "Not new" means an older list already has it. I only repeat it when this batch adds something. The list of batch R4 also has a last part that adds to items of batch R3. Where it already spoke about a problem here, the entry says so.
- The entries stand in number order. The decisions above say which matter most.

## The 25 main problems

### 229. Parts that only research gives are listed on some units and not on others

- **Where the rule stands:** docs/fields.md, Conventions, "Stock values". It speaks of bands (speed, sight, reach) as bought. It does not speak of mobility traits or armour models.
- **What happened:** Kroot Carnivores (Dawn of War) list a leap that only research brings. The Kaiser and the Nakovalnya (Iron Harvest) list a dig-in trait that needs a rank. Ten StarCraft II units list researched traits, because the StarCraft II game note says so. The Halo Wars Banshee and Ghost have a researched dash, but no boost trait. Self-repair that only research gives is coded as an ability, not as an armour model: the Overlord (Generals), the Jackrabbit (Halo Wars 2) and the Habitat Walker (Universe at War).
- **Proposed change:** "List a mobility trait that works on a button, also when research or a rank brings the button, and say in the mobility notes what it needs. Research that works without a button gives no trait. Self-repair that only research brings stays an ability, not an armour model."
- **What would change (by script):** the Halo Wars Banshee and Ghost gain the boost trait. The other way round, listing only what is there when bought, would take a trait from 13 units.
- **Not new:** item 23 of batch R3. Batch R4 already added research and bought upgrades to it, with this same answer. New here are the Halo Wars pair, the Kroot and self-repair.
- **Reports:** 4.

### 230. A straight-firing gun is off-screen just for reaching past its own unit's sight

- **Where the rule stands:** docs/vocabularies.md, Range bands, "Off-screen", first reason.
- **What happened:** a long gun that reaches past its own unit's sight is off-screen, even if it plays as a long gun. The Tomb Spyder's beam, just over the edge of "long", is one. The Mercy (Supreme Commander) is a flying bomb. It is off-screen because its data reach passes its sight, although it hits by flying into the target.
- **Units now off-screen with a straight gun (15):** Tomb Spyder, Overlord, Elephant, Vampire, Colossus (Halo Wars 2), Yak, Liberator, Tempest, Mercy, Loyalist, Monkeylord, Salem, Uashavoh, Habitat Walker, Field Inverter.
- **Proposed change:** "For a gun fired straight at its target, reach past the unit's own sight is not enough. A page must say it fires past what it sees, or needs a spotter. A ram is never off-screen. Torpedoes, missiles and lobbed shots keep the rule as it is."
- **What would change (by script, our notes checked for spotter claims by hand):** 13 of the 15 go from off-screen to long for certain. The StarCraft II Tempest stays, because a page says it sometimes needs spotters. The Salem is a close call: a strategy page tells players to bring scouts along. No unit's job changes. Three things must follow:
  - The Monkeylord, the Salem and the Uashavoh keep other weapons that are off-screen (missiles or torpedoes).
  - Six units name "off-screen" as a strong or weak point of such a gun: Colossus, Liberator, Loyalist, Salem, Uashavoh and Field Inverter. Those links become "long" where the gun does.
  - The Universe at War game note calls the Field Inverter and the Amplifier (not coded yet) off-screen. That line changes too.
- **Other way:** the first fix of item 47 of batch R3 (compare with the game's basic unit when the unit's own sight is shorter). It does nothing for the Halo Wars units, as batch R4 found.
- **Not new:** item 47 of batch R3. Batch R4 already added guns on units with normal sight. It gave nearly the same advice: use the sight test only for lobbed, launched or guided weapons. In that version the Tempest changes too. New here are the ram, and the way back when a page speaks of spotters.
- **Reports:** 5.

### 231. No size example covers giant creatures, warships, war machines or flying bombs

- **Where the rule stands:** docs/vocabularies.md, Sizes. Examples beat measurements, and "giant mechs" are an example of huge. Some game notes size whole groups as well (a StarCraft II unit with the Massive tag). Pages of these games rarely give the ground a unit covers.
- **What happened:** 13 units carry a "not sure" note on size. Among them: the Bloodthirster (large), the Talos and the Tomb Spyder (large), the ships Salem and Uashavoh (large), the Mercy (large) and the Loyalist (large). For the Bloodthirster it matters: "huge" would also make its armour super-heavy.
- **Proposed change:** add the present readings as examples. "A giant creature that no example and no game note sizes is large. Huge then needs a page or a picture that shows the ground it takes. A warship the size of a destroyer is large. So are a floating war machine and a flying bomb the size of a plane."
- **What would change (by hand):** none. An earlier wording also named walkers. That would have clashed with the example "giant mechs" and put the Ythotha in doubt.
- **Other way:** "a monster that towers over tanks is huge". The Bloodthirster becomes huge and super-heavy.
- **Reports:** 6. Four open merge points are about these sizes.

### 232. In a game with no soldiers, any blast makes a unit anti-infantry

- **Where the rule stands:** docs/fields.md, roles.secondary: a splash weapon gives anti-infantry. There are two exceptions: soldiers resist that damage, or official text names other targets and no source names soldiers. For Supreme Commander the game note settles it on purpose: there the job stands for small, light units, and any blast counts, however small.
- **What happened:** six of the ten Supreme Commander units and three of the nine Planetary Annihilation units have a weapon with a blast that hits the ground. No page calls the Plan B's missiles good against troops, yet it is anti-infantry. A tiny blast figure decides it too: the Monkeylord's beam gets the job, the Galactic Colossus's beam does not, because one page denies it.
- **Coded anti-infantry this way (8):** Mercy, Monkeylord, Plan B, Salem, Ythotha, Atlas, Manhattan, Kaiju.
- **Proposed change:** "In a game with no soldiers, splash gives anti-infantry only when a page says the weapon is good against small, light or lesser units, such as a swarm of bots." The game note must change with it.
- **What would change (by hand):** Plan B loses it for certain. The Mercy very likely does, since its pages speak of armies and buildings. Salem and Ythotha are close calls. Monkeylord and the three Planetary Annihilation units keep it. No new card changes.
- **Why it is no longer first:** it changes one or two units, and the note already gives coders one clear answer.
- **Reports:** 6.

### 233. Guns on separate mounts count as taking turns when pages are silent

- **Where the rule stands:** docs/vocabularies.md, Crew models, "driver-gunner". If the source does not say whether two weapons fire together, count them one at a time.
- **What happened:** the Basilisk (a big cannon and a machine gun) and the Squiggoth (an energy gun and twin machine guns) have one seat. No page says where the smaller guns sit. A coder first gave the Squiggoth a gunner. The Ythotha keeps a gunner although no page says outright that its guns fire together.
- **Proposed change:** "In a game where you give orders, weapons with their own reach and reload on separate mounts count as firing together, unless a source says otherwise. A gun whose place no page gives counts as a mount of its own."
- **What would change (by hand):** Colossus (Halo Wars 2), Mocny and Stark go from one seat to driver and gunner. The Kaiser already has a gunner, who would also get the side machine guns. The Basilisk and the Squiggoth get a gunner only through the second sentence. Guns that only pick their own kind of target, such as anti-air guns, stay with the driver as now.
- **Not new:** item 16 of batch R3 has this same fix. Batch R4 added the Colossus, said that the fix holds, and asked to add that copies of one gun count as one weapon. This batch adds Dawn of War and Supreme Commander cases, and the second sentence.
- **Reports:** 6, and one open merge point (Ythotha).

### 234. A button that stops or takes over enemies often gives no disabler job

- **Where the rule stands:** docs/vocabularies.md, Roles, "Disabler". It needs a stun, root, silence or slow on a weapon, cold or pulse damage, or a control pattern. Only the first filing of a pattern counts.
- **What happened:** the Vertigo takes over an enemy, but mind control is filed first as conversion. The same goes for the Capture button of the Commander (Planetary Annihilation). The Harlequin's dance throws down whole squads. The Mothership's time field slows. The Halo Wars 2 Colossus stomp stuns. None of them is a disabler. The Plan B's warhead also stuns what survives it.
- **Proposed change:** "A button or mode that the sources use to stop, slow or take over enemy units meets disabler, with a rule-break note. A researched one counts at step 5. A short stun that only rides along with a big strike does not."
- **What would change (by hand):** five units for certain.
  - Vertigo and Harlequin gain disabler as a second job, ahead of scout.
  - Mothership gains disabler beside area denial.
  - Commander becomes support and disabler, and loses area denial, since only two second jobs fit. If you do not want that, let taking over units count only where the sources call it a main use.
  - Colossus (Halo Wars 2) gains disabler beside anti-infantry.
  - Jerome (Halo Wars 2) and the Kroot Carnivores (a researched leap that stuns) are close calls. Plan B does not change.
  - The Mastermind (Red Alert 2) takes over enemies with its weapon, not with a button. This wording leaves it out.
- **Not new:** item 144 of batch R4. It was left out of the last rule round because it changes values. New here are Vertigo, Harlequin, Commander, Kroot and Plan B.
- **Reports:** 3.

### 235. Is a machine that acts by itself crewed or uncrewed?

- **Where the rule stands:** docs/vocabularies.md, Nature. Uncrewed needs a source that says robot, drone or remote control. Silent sources make a vehicle crewed.
- **What happened:** Necron machines are called machines and servants, never robots. The Tomb Spyder is coded uncrewed from a page that shows it working by itself. A strict reading makes it crewed. The Talos is crewed because no page says either way. The Phase Tank is crewed: an older stat box says it has a pilot, and a trivia line says it has none.
- **Proposed change:** "Uncrewed also covers a machine that the sources show acting by itself, or say has nobody inside, when no source shows a crew."
- **What would change (by hand):** the Vimana very likely becomes uncrewed. The list of what the last rule round left out says so. The Phase Tank (pages clash) and the Thunderhead (no crew named) need a judgment. A unit that changes also loses the crew that bails out when it dies, where that is only our own proposal.
- **Not new:** item 34 of batch R3. The last rule round left it out on purpose, because of the Vimana. New here are the Necrons and a page that says nobody is inside.
- **Reports:** 3, and two open merge points.

### 236. Is a database copy, or the makers' article on a news site, official text?

- **Where the rule stands:** docs/vocabularies.md, Roles ("Official text"), Source kinds and Confidence levels. Source kinds say: code the site you read, and a wiki that copies official text stays a wiki. They do not name news sites that print the makers' text.
- **What happened:** Queen Altea's source is an article by the developers on a news site, and Orlok's is a news post with the publisher's text. Both are coded community, which means forum level. So is a page that reprints the publisher's text on the Hell Talon. A game database also prints description lines for the Hell Talon. One says it is effective against vehicles. It was not counted, and the Dawn of War game note now says that such database lines are not official.
- **Proposed change:** "Text signed by the makers or the publisher and printed in full on a news site is official. A wiki copy stays a wiki. A database copy of description lines counts only when the game's note says so."
- **What would change (by hand):** one source each of Queen Altea, Orlok and the Hell Talon become official. No game value is known to change. If the database copy did count, the Hell Talon would gain anti-armour and lose anti-air.
- **Reports:** 5, and two open merge points.

### 237. Which wiki sentence is a role label, and which is "strong against"

- **Where the rule stands:** docs/fields.md, roles.primary step 4 and roles.secondary ("strong against", "labels it"), and can_target step 3.
- **What happened:** the Field Inverter is anti-air because a wiki calls the unit, which has one gun, its side's best anti-aircraft weapon. The Harlequin is anti-infantry because the manual says how readily it breaks up enemy infantry and how much it hurts. Is breaking up the same as strong against? A patch note that only raises the Sky Lord's damage against vehicles was not counted.
- **Proposed change:** "A sentence that calls a unit with one weapon an anti-aircraft or anti-tank weapon is a label on that weapon. Words such as best against or good against are still no label. Strong against needs harm done to the target, not only disruption. A patch line that only changes a number says nothing about the unit's job."
- **What would change (by hand):** none. The Harlequin stays because the manual also speaks of harm. If that were read as disruption only, the Harlequin would become frontline assault.
- **Care:** can_target step 3 already says that words about what a weapon is good at are no label. An earlier wording here ("best against a target") broke that.
- **Reports:** 5, and two open merge points.

### 238. Which pages count as a second established site

- **Where the rule stands:** docs/vocabularies.md, Confidence levels. Two wikis count as two sites unless one names the other as its source. A page counts only if it is about the unit itself. Source kinds call an established wiki one that is made for the series, but the confidence rule does not point there.
- **What happened:** a second Dawn of War wiki copies the first without saying so. The game note now calls it a copy. A general wiki about all games (Codex Gamicus) agrees with one page on the Founder and clashes with another on the Vertigo. It was not counted. The Founder stays at medium confidence, and the Vertigo has no matchup against walkers. Older batches went the other way: nine Red Alert 3 units and two Tempest Rising units cite StrategyWiki, also a wiki about all games, as an established wiki.
- **Proposed change:** "A wiki about all games counts as a second site only through a page or a list entry about the unit itself. A copy of the same wiki on another host, even one that does not say so, never counts."
- **What would change (by hand):** none, as long as the one page Codex Gamicus has on the whole game is not taken as an entry on the Founder. Leaving out every general wiki would also touch those eleven older units. All eleven cite official text as well, so their level should hold.
- **Not new in part:** item 8 of batch R3, to which batch R4 added more units, asks whether a guide counts. New here are general wikis and silent copies.
- **Reports:** 2, and two open merge points.

### 239. How little it takes to give a unit an artillery job

- **Where the rule stands:** docs/vocabularies.md, Roles, "Artillery / siege": a long main weapon on a unit to which the sources give an artillery job. But roles.primary step 1 lets a unit's type line decide, and the Supreme Commander game note lists "Siege Assault Bot" and "Siege Tank" among the type names that give siege.
- **What happened:** the Loyalist is siege because its type name says "Siege Assault Bot" and its guns just pass the edge of "long". In play it is a front-line robot. The warship Salem is siege, because a wiki calls it an artillery battery against land. Another side's destroyer, the Uashavoh, is assault, because shelling is only mentioned in passing.
- **Proposed change:** "A type name with nothing else behind it, or a line about a whole class of units, does not give an artillery job." This goes against step 1 and against the game note, so both need the exception too.
- **What would change (by hand):** the Loyalist becomes frontline assault. Salem and Uashavoh stay as they are. Later units with such a type name, such as the Othuum, would need the same look. Keeping the rule is also fine: two coders then always agree.
- **Reports:** 4, and one open merge point.

### 240. Which weapon is the main one for a close-combat unit, or when two lists differ

- **Where the rule stands:** docs/fields.md, armament slot: the main weapon is the one most members carry, or else the one the source lists first. The unit's roles never decide it.
- **What happened:** the Harlequin's main weapon is its small gun, although its pages treat it as a melee fighter. The Talos has its gun first and its claw second. For the Squiggoth, the wiki lists the Zzzap Gun first and the manual lists the Big Shootas first. No rule says which list wins. The merge pass went by the first weapon slot in the game's data.
- **Proposed change:** "When the sources say in words that a unit fights hand to hand, its melee weapon is the main one. That goes by the sources' words, never by our own role. When lists differ, the game's own first weapon slot decides, and then the official order."
- **What would change (by hand):** Harlequin and Talos get the blade or claw as main weapon. The Squiggoth stays. No job should change.
- **Reports:** 5.

### 241. Long sight alone makes a scout

- **Where the rule stands:** docs/fields.md, roles.secondary step 4: long sight alone gives scout, for a unit with at most medium armour.
- **What happened:** the Basilisk, a slow artillery gun, is a scout. So is the Stinger gunship, although no page shows it scouting. In Supreme Commander almost every aircraft sees far, so almost every light one would be a scout.
- **Proposed change:** "Long sight gives scout at this step only when it is long next to other units of the same kind, or a page shows the unit spotting."
- **What would change (by hand):** the Stinger loses scout. It is the only unit whose scout job rests on long sight alone (by script, notes read by hand). The Basilisk keeps it (a page says it can spot for weapon teams). The Gil-E keeps it (it sees about twice as far as the basic robot). Many later Supreme Commander aircraft would not get it.
- **Not new in part:** item 44 of batch R3. The last rule round used it to set today's limit of medium armour. New here are light aircraft.
- **Reports:** 2.

### 242. Ships collect rule-break notes that say nothing about any rule

- **Where the rule stands:** docs/vocabularies.md, introduction: "All" means every class a card can have, and ships count only where a term names them. So this is a choice made on purpose, not a gap.
- **What happened:** four Supreme Commander ships carry 16 rule-break notes, for things as plain as a cannon, radar or diving. Ships also have no default handling, and the gunner seat list leaves them out. Submarines have a size example (large), warships on the surface have none.
- **Proposed change:** "Ships are only for research, so a term's class list is never broken by a ship." The checking script needs the same change. Decide separately whether a ship may have a gunner seat.
- **What would change (by script):** no unit value. The 16 notes go. A narrower wording, "a term open to every card class also counts for ships", would clear only 11. Diving (three ships), walking ashore (Salem) and carrying aircraft (Atlantis) are closed to some card classes too.
- **Reports:** 7.

### 243. Things that only one mode has cannot be coded

- **Where the rule stands:** docs/fields.md, modes. A mode can have its own speed and handling, but no mobility traits. Strengths and weaknesses give the unit's own values.
- **What happened:** the Founder walks on water only in one form, so this stands only in text. His stand-still travel button exists only in that form too. A strength that only the Masari dark mode has gets no link, because the checking script warns about such a link.
- **Proposed change:** "A mode may list its own mobility traits. A strength or weakness may name a value that only a mode has, when the reason names the mode."
- **What would change (by hand):** the Founder's second form gains the trait for moving on water. This needs a schema change.
- **Not new in part:** item 74 of batch R3 asks for a mode on abilities. The last rule round left it out because it needs a new field. New here are traits and strengths.
- **Reports:** 4.

### 244. A weapon that aims by itself: does it need a gunner?

- **Where the rule stands:** docs/vocabularies.md, "driver-gunner": point defence that fires by itself does not count. The aim rules say every weapon picks targets in a game where you give orders.
- **What happened:** the Monkeylord's bolter guns often pick their own targets, and the Galactic Colossus's claws keep grabbing. Both have a gunner seat for them. So does Orlok, for a crushing arm. No page says whether that arm strikes by itself.
- **Proposed change:** "Picking its own targets does not by itself make a weapon point defence. Point defence is a defence nobody aims, such as a shooter against missiles or torpedoes."
- **What would change (by hand):** none.
- **Other way:** a weapon that picks its own targets gets no gunner. The Monkeylord and the Colossus then have one seat.
- **Reports:** 3.

### 245. A unit that is used up by its one attack

- **Where the rule stands:** docs/fields.md, roles.primary step 5: a fast, lightly armoured unit is a raider, otherwise assault.
- **What happened:** the Mercy, a flying bomb, is a raider, which means hit and run. It never runs. The Manhattan, a walking bomb, is assault. The Baneling is anti-infantry.
- **Proposed change:** keep the coding and write it down: "A unit used up by its attack is judged like any other unit."
- **What would change:** none.
- **Other way:** item 142 of batch R4: a unit that is one big blast aimed at bases is siege. The Manhattan would change.
- **Not new:** items 142 and 166 of batch R4. New here is the Mercy, which shows the two bombs get different jobs.
- **Reports:** 1.

### 246. Is ordered gathering or repair a button press or a held action?

- **Where the rule stands:** docs/fields.md, abilities: work that is ordered on a target, with no button of its own, is a held action ("channel") when it lasts. The last rule round wrote that down. What is open is work that has a button of its own.
- **What happened:** gathering runs until done or cancelled. No page says whether a move order breaks it off. A timed action that runs to its end is a press ("active"), so a button for such work could be read as a press. Almost all units code such work as "channel", the Tomb Spyder and the Talos too.
- **Proposed change:** "An ordered job that runs until it is done or cancelled, such as repair or gathering, is a channel, with or without a button of its own."
- **What would change (by script):** the Medivac's Heal (StarCraft II) goes from a press to a held action. No other unit of its kind is coded as a press.
- **Reports:** 2, and two open merge points.

### 247. Do units that a button makes give their maker a job?

- **Where the rule stands:** docs/fields.md, roles.secondary step 2.
- **What happened:** the Tomb Spyder is anti-air only because its button makes a swarm that attacks nothing but aircraft. The Atlantis builds aircraft.
- **Proposed change:** "A squad made by a button counts for the maker's anti job when it can attack only that kind of target. A unit that builds units as a factory does gets no anti job from them."
- **What would change (by hand):** none.
- **Other way:** item 26 of batch R3: the Tomb Spyder loses anti-air.
- **Not new:** items 9 and 26 of batch R3 propose opposite answers.
- **Reports:** 2, and one open merge point.

### 248. Whether two guns of one kind merge depends on a seat that we made up

- **Where the rule stands:** docs/fields.md, Weapon entries, rule 2: guns of one family on one seat and one order make one entry, even when each has its own kind of target. That is clear. But for these games the seats are our own proposal.
- **What happened:** the Ythotha's head bolt and arm gun are both plasma. They stay apart only because we gave the arm gun to a gunner. The Loyalist's pulse laser and heavy bolter became one entry, so the bolter's own job is lost. The Supreme Commander game note settles the Loyalist: it says that the bolter is plasma, and when it joins another entry.
- **Proposed change:** keep rule 2 and add one line: "Settle the seats first, then count the entries."
- **What would change:** none.
- **Other way:** "Two guns of one family stay apart when the sources give them clearly different jobs." This goes against rule 2. It would split the Battlecruiser, the Tempest and the Queen (StarCraft II), whose joined entries the last rule round settled (item 152 of batch R4).
- **Reports:** 3.

### 249. A very slight slow is enough for the disabler job

- **Where the rule stands:** docs/vocabularies.md, Roles, "Disabler": any slow trait meets the need.
- **What happened:** the Sky Lord is a disabler only because its dark gun slows very slightly. The game note itself calls that slow slight. Every Masari dark weapon raises the same question.
- **Proposed change:** "A slow so small that it barely changes a fight does not meet disabler."
- **What would change (by hand):** the Sky Lord's second jobs become anti-infantry and scout, or only anti-infantry if problem 241 is taken as well. The Hunter Captain (Halo Wars 2) is a close call: its beam slows for a moment, and its disabler job rests on that.
- **Reports:** 2.

### 250. A leader whose powers are research is judged by the pistol

- **Where the rule stands:** docs/fields.md, roles.primary: only what every copy has counts, and upgrades never do. The Dawn of War game note adds that a researched button gives a leader a second job at step 5.
- **What happened:** the Librarian is played for psychic powers, and most of them are research. It comes out as anti-infantry through the pistol's role line. The researched power that lifts friends ties with the researched Plasma Pistol for the second place. The order of the roles list gives that place to anti-armour, so buffer is no job of the Librarian at all.
- **Proposed change:** "For a leader who can join a squad, a researched button may give the main job when the sources say the leader is taken for those powers." This is an exception to a rule made on purpose.
- **What would change (by hand):** the Librarian's main job probably becomes buffer, with anti-infantry and scout second. Later games with many heroes will meet this again.
- **Reports:** 2.

### 251. A side job in a sentence can become the main job

- **Where the rule stands:** docs/fields.md, roles.primary step 1: an official line that names a role wins.
- **What happened:** the only role word in the Talos's official text is about gathering souls. So a melee fighter's main job is logistics.
- **Proposed change:** "A line that says what a unit can also do names no main job."
- **What would change (by hand):** the Talos's main job becomes frontline assault, with logistics second.
- **Reports:** 2.

### 252. A shot that must be built and paid for: its wait, and siege

- **Where the rule stands:** docs/vocabularies.md, Cooldown bands and the siege rule ("a strike bought or earned for each use does not count").
- **What happened:** the Plan B builds its nuclear warhead before each launch. The build time is coded as a long wait. The StarCraft II Ghost's nuke has no wait. The siege rule also ignores bought strikes, which reads oddly for a boat built around one. The Plan B is siege anyway, through its free missiles.
- **Proposed change:** "A build time for a shot paid from income is no cooldown. A bought strike still gives no siege."
- **What would change (by hand):** the Plan B's warhead loses its long wait.
- **Not new:** item 175 of batch R4. New here is the siege side.
- **Reports:** 3, and one open merge point.

### 253. Can a bought artillery part give siege?

- **Where the rule stands:** the siege rule speaks of a button the unit always has. roles.secondary step 5 counts upgrades, and lets a part meet a job's test. So only the siege rule's own words stand in the way.
- **What happened:** the Habitat Walker has siege through an artillery part that you buy.
- **Proposed change:** "A bought button or part can give siege at step 5, by the same reach test."
- **What would change:** none. A strict reading would take siege from the Habitat Walker.
- **Not new in part:** batch R4 asked for the same line for buttons that hurt an area (its addition to item 9 of batch R3).
- **Reports:** 2.

## The 20 small problems

| No. | Problem | Units | Possible wording or fix | What would change |
| --- | --- | --- | --- | --- |
| 256 | The soldier rule makes a very tough hero light. | Living Saint | Let the game note step such a hero up one armour class, as the Halo Wars note did for two leaders (item 213 of batch R4). | Living Saint becomes medium. |
| 257 | Another unit's button can bring a unit in. | Bloodthirster | Record it only when a source gives the arrival as the unit's own ability. | None. |
| 259 | A button that harms only living targets makes a gunship anti-infantry, though its guns are weak there. | Hell Talon | Such a button counts, even if a few big creatures are on its list. | None. |
| 260 | No word for having no morale at all (item 79 of batch R3; batch R4 says its fix holds). | Bloodthirster, Harlequin, Living Saint | Let "immune" name a status, not only a damage type or pattern. For these three, the game note already uses the morale pattern. | None in this batch. The Thor's strength would name the slow it shrugs off, as batch R4 says. |
| 261 | May later patch notes show that a weapon exists? | Kroot Carnivores | Yes, they may show that it exists, never its figures. | None. |
| 263 | Raising the dead: support, engineer or neither? The rules already make a unit that trains soldiers an engineer. | Tomb Spyder, Founder | Add: this also counts when the soldiers are made from the dead, and it gives no support job. | None. |
| 264 | Many legs with a main turret that turns all round. The rules allow two body plans. | Monkeylord | It is a spider frame when the body hangs between the legs. It is a hull with turret when the turret is the main body, as on the StarCraft II Immortal. | None. |
| 265 | How small a dead zone still counts? | Monkeylord, Galactic Colossus | A minimum reach inside the unit's own body is no dead zone. | Both may lose the minimum-range trait. |
| 266 | Does a grabbing tractor beam count as latching on? | Galactic Colossus | No. Latching means the attacker itself clings on. | None. |
| 267 | A type line that names no role. The Supreme Commander note settles it, the general rule does not. | Monkeylord, Galactic Colossus | A type line with no role word counts as no line. | None. |
| 268 | No line says which cooldown a death trigger takes. | Loyalist, Ythotha | A trigger on the unit's own death is per life, unless a source gives it a wait (as for the Living Saint). | The Commander (Planetary Annihilation) and the Sky Lord have such a trigger with no band. Both would get "per life". |
| 270 | A hidden submarine hunter ends as frontline assault, since no role covers ships. | Uashavoh | Keep, with a note that the job fits badly. | None. |
| 271 | Is a stance with no weapon a mode? | Field Inverter | A state that silences the weapons and changes speed or sight is a mode. | None. |
| 272 | Does a very small damage cut count as a weakness? | Phase Tank | A cut of less than a quarter is no weakness, unless a page calls the unit weak there. | None for certain. The Phase Tank loses one weakness only if the older wiki text behind it does not count. |
| 274 | Ammunition that the unit refills by its own attacks. | Orlok | It is still limited ammunition. | None. |
| 275 | A named load button with its own wait. | Vertigo | Keep one passive for the seat, and keep the band of its wait, as coded. It is the only passive with such a band. | None. |
| 277 | Which form is the base when no page says? | Founder, Plan B, Atlantis | Take the form that the unit's type name fits. If the name does not tell, take the form the page lists first. | None. |
| 278 | A second gun with no stated mount, on a hull with a fixed main gun, breaks the body rule by default. | Basilisk | When no page says how a gun sits, and its usual mount does not fit the body, take the nearest one that does. | The Basilisk's machine gun goes from free aim to limited arc. |
| 279 | No role names a shield over friends (item 145 of batch R4, left out of the last round because it changes values). | Field Inverter, Nyx, Raven (MechWarrior) | Let buffer also cover "harder to hit or see". The Nyx and the Raven hide friends from radar, so "harder to hit" alone is not enough. | Nyx and the MechWarrior Raven gain buffer. The Field Inverter has it already. |
| 280 | No body plan for a floating war machine (item 11 of batch R3, which batch R4 widened). See decision 1. | Tomb Spyder, Talos, and 11 older units | Add a plan for a floating hull, for hover and hovering flight, medium to huge. The Archon and the Disruptor float too, but they are a figure and a ball. | Up to 13 units get the new plan. New cards can roll it. |

## Added after the sample check

- **281. Which category does a pattern take when a second one comes earlier in the list?** The list says to take the first category that fits. A pattern may also name up to two more "for filtering". In 18 older pattern files and 4 of this batch, one of those extra categories stands earlier in the list than the main one, such as control for the ground slam. Read strictly, all 22 would change their main category. Read loosely, an extra category is one that fits only in part.
  - **Proposed wording:** "An extra category is one that fits only a side of the pattern. It does not count for the order."
  - **What would change:** nothing. The strict reading would move up to 22 patterns, and with them the words that their signature names can take.

## Points no rule can settle

The merge pass left these open because a fact is missing. A picture, a video or the game's files would decide them.

- Does the Ythotha's flak turn all the way round?
- How many legs does the Squiggoth have?
- How much health can Kroot Carnivores gain by feeding? The patch notes and a wiki disagree.
- Does the Habitat Walker's artillery hurt on landing, or only leave a zone?
- Does Queen Altea speed up how fast buildings are built, or how fast they work?
- Is the Vertigo a hovering flier or a jet?
- Do the torpedo defences of the Salem and the Uashavoh cover friends? (two merge points)

## Two tidy-ups seen on the way

Both are done. They needed no decision on a rule.

- research/registry-notes/patterns.md filed breaking morale under the pattern for suppressing fire. It names the newer morale pattern now.
- The Dawn of War tier table named a research as the Eldar's second step. The Harlequin's page names the building. The table names both now.

## Taken out

The second reader took these out. Their numbers stay empty.

- **254** (fliers listed for melee weapons): the Dawn of War note now says that melee, lobbed and dropped weapons never list air, whatever the damage table shows.
- **255** (research that swaps a weapon for a like one): Weapon entries rule 8 already leaves out an upgrade that only changes numbers, and the Librarian is coded so.
- **258** (a charge over squads, but no crush): the Dawn of War note gives no crush for shoving and calls the Squiggoth's charge its own ability. The boost trait already covers a dash on a button.
- **262** (random area blows in melee): the Dawn of War note puts blows that come by chance in the summary and reads the traits from the ordinary hit.
- **269** (a gun that wiki pages call useless still gives anti-air): roles.secondary is clear that only official text removes a job. The advice was to keep it, so there is nothing to decide.
- **273** (cleaning off effects without healing): the Universe at War note names the pattern for it, and the support job asks for repair, healing or supplies.
- **276** (how much the buttons must weigh for an armed hero): roles.primary step 2 already says it, since the last rule round (item 17 of batch R3). The buttons decide only when the sources give the unit's job through them and not through its gun.
