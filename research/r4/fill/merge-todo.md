# Batch R4: what the merge pass still has to decide

Collected while the jobs of the fill came in. Each line names the unit, the field and the question; the evidence is in the job's `report.json` and `check.json`.

## StarCraft II, Terran

- **Every unit, roles/primary:** the in-game description could not be read. Revisit when Liquipedia may be read. The notes file says that it opens with a role word on the Reaper (raider, the same result as now) and names support on the Raven.
- **Marine, confidence:** coded high with Blizzard's 2012 guide as the second site. The convention settled afterwards gives medium.
- **Marine, roles/secondary:** left empty. Whether a rifle "does little to vehicles" has no test in a game without a damage table; the same answer must hold for every rifle in the batch.
- **Marauder, armament/0/family:** cannon (coded) or explosives, for grenades fired straight. The flavour affinity hangs on it.
- **Widow Mine, roles/primary:** assault by the steps, although the wiki quotes area denial from Blizzard's old unit page, which could not be read.
- **Reaper and Hellion, delivery and body:** a flame that hits along a line (splash, pierce or both), and the body plan of a closed buggy.
- **Ghost, armament/0/family:** small arms (coded) or sniper.
- **Raven, roles/primary:** scout (coded) or area denial.
- **Medivac, roles/primary:** support (coded, from the only button) or transport.
- **Banshee, roles:** assault by the steps, which looks wrong for a cloaked attack flier; raider second, through a speed research. Its rockets: explosive (coded) or armour-piercing.
- **Viking:** the gatling's family (machine gun or autocannon) and the size of the walker form.
- **Thor, armament/0/family:** cannon (coded) or plasma.
- **Battlecruiser, Thor, Siege Tank, `immune:pull-target`:** holds only against one of the two pulls; check it against the Phoenix's and the Viper's entries.
- **Cyclone:** Lock On has no pattern yet (`tether-to-target`, proposed).

## StarCraft II, Zerg

- **Infestor, roles/primary:** anti-infantry only because Fungal Growth has no pattern yet; disabler when `snare-in-area` is registered under control.
- **Overlord, roles/primary:** logistics is the closest fit, with a fit note.
- **Queen, roles:** assault, then support and engineer, which pushes anti-air out.
- **Zergling, roles/secondary:** raider rests on Blizzard's 2012 guide, not on the wiki.
- **Baneling, abilities/2:** whether a buried Baneling links `lay-mines`; its area-denial role hangs on it. Its counter through Psionic Storm must match the High Templar's link.
- **Ravager, countered_by/0:** an anti-armour link although it is not Armored.
- **Acid and spines:** one family for each kind of living ammunition: the Roach's acid (chemical), the Queen's and the Hydralisk's spines and the Corruptor's spores (small arms), the Mutalisk's glaive (small arms), the Lurker's spine line (small arms).
- **Traits that only research gives** (moving while burrowed, Lunge): coded as a mobility trait on some units and not on others.
- **Overlord and Overseer, supply:** the same passive on both, the same pattern (`raise-team-cap`, called `raise-unit-cap` in one report), and the same answer about logistics.
- **Massive fliers:** armour class super-heavy through check A on every one (Battlecruiser, Brood Lord, Carrier, Tempest, Mothership).
- **Brood Lord and Carrier, mount:** auto-target against an aimed launch; both alike.
- **Ultralisk:** its immunity to control as a passive ability (`shrug-off-control`, proposed) or as strengths only.
- **Overseer, Infestor, Brood Lord, confidence:** high by the reading settled later (the wiki page that quotes the collection text is cited).
- **Every slow flier, atypical path:** mobility/base, not mobility/speed (Queen, Overlord, Overseer, Brood Lord, Battlecruiser).
- **Hydralisk:** whether Blizzard's 5.0.12 comment gives it an anti-air role; the boost trait for the researched Lunge, and its missing cooldown.
- **Lurker:** the family of its spine line and its size.
- **Mutalisk and Corruptor, armament/0/family:** small arms (coded) for a glaive and for spores.
- **Ultralisk, combos or counters:** the `role:raider` link that stands for the Cyclone.
- **Overseer, countered_by:** Feedback as a unit link that stands alone; the same wording on every energy user.
- **Swarm Host, cooldown:** medium after the change of the game's clock; look at the other long waits for the same fault.

## StarCraft II, Protoss

- **Disruptor, abilities/0:** a ball the player steers: a new pattern (`steer-delayed-blast`, proposed) or a variant of `fire-power-shot`.
- **Oracle:** the pattern of a beam that runs on energy (`burn-energy` on the Banshee and others); its main role (anti-infantry, raider or scout).
- **High Templar and Dark Templar:** the Archon merge must link the same pattern on both and on the Archon's side.
- **Force Field:** a cooldown as long as the effect, which may be a filled-in duration.
- **Observer and Overseer:** surveillance mode links `deploy-siege-mode` on both.
