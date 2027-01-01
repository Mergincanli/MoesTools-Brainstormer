# First generator (step 3b): the rule sheet

**For:** Mustafa · **Status:** approved by Mustafa on 13 November 2026: P1, P3 and P4 with the wording of section 13, P2 with its sentence, and all eleven questions answered A (section 15). The new card property that answer K2 A needs was approved, as worded, on 22 December 2026. Rules A12 (no deploy ability on a unit that can only fly forward) and A13 (switches) came with the rule-fix round that he approved on 25 December 2026. The sheet was checked twice by a second agent before he saw it (section 16) · **Data checked:** commit a592331, word lists 1.1.0, 55 units, 69 patterns (all proposed), 501 variants · **Counts:** every count here comes from a script in `research/generator/rule-sheet/scripts/`; each section names its script. To re-run one: `node research/generator/rule-sheet/scripts/<name>.mjs` (it only reads the data). The counts were taken at the commit named here. Counted again on 24 December 2026 with batch R4 (140 units, 96 patterns, 665 variants): section 3's variants, section 4's counts, M1, M2, N3, T-a, the hard-control list of section 6 and the tables of sections 9 and 10. The other counts are still those of a592331.

## TL;DR

- **What this is.** Every rule the first generator applies, and every number it uses, with where each comes from. Mustafa approved it on 13 November 2026, before any code was written.
- **Most rules already exist.** The word lists and the patterns' generator blocks hold almost everything: classes, tiers, rarity and spice weights, flavour odds, key budgets, pattern rules. The validator already checks a card's schema, its key budget and its patterns' rules; the rest is checked by a new, separate checker (P3).
- **What is new** is marked **NEW**: the order of the roll in detail, a few defaults, how many parts of each kind a card gets, a hard-control list, a role-fit list, the balance points method, the name word banks and the text templates. Of about 95 rules, more than half are new or have a new part; there are about 100 new numbers, all starting values (the odds and the cost points were tuned in step 5: S8 and section 10). They go in three new files under `data/generator/` with one new schema.
- **No word-list change is needed** for step 3b. That holds because a few numbers that could live in the word lists are kept in the new rules file for now (section 13).
- **Four items were approved** (section 13): the new schema with its three files; one change to how the validator counts keys; a new, separate checker for rolled cards; and one line of wording in the card schema.
- **Two conflicts about keys** (K1 and K2, section 15). The validator counts a key-bound move (dash, leap, teleport...) and its own ability as two keys, though they are one button; that eats the whole T1 budget. And the tiers word list says a signature that is the unit's primary weapon, fired with primary fire, is not a key, while the validator and the plan's example card count it as one.
- **The data has small problems** (section 14). None blocks the generator. One kind matters for cards: 106 text lines in the patterns name a real game, unit or wiki, so they never go onto a card (T-b).
- **Only one kind of input has no valid card:** role transport on infantry or a drone (6 class-and-tier pairs).
- **Not in step 3b:** remix and the app (P2.3, plan change of 12 November). Remix came with step 5: section 20.
- **Eleven questions** were put to Mustafa; he answered A to each (section 15).

**How to read a rule.** Each rule has a code, then **From:** where it comes from, then **In:** where it lives or would live. Codes for sources: **B3** brief section 3; **P2.3** plan section 2.3; **1B...7B** your decisions of 18 October; **WL** a word list (`list.field`); **PG** a pattern's `generator` block; **FR** the field rules in `docs/fields.md`; **V** the card checks in `scripts/validate.mjs`; **CS** the card schema; **NEW** proposed here. Places: **R** = `data/generator/rules.json`, **N** = `names.json`, **X** = `texts.json` (all new), **code** = the generator's code.

## 1. Inputs

| Input | Allowed values | Left open | From | In |
|---|---|---|---|---|
| class | infantry, vehicle, walker, hover, aircraft, drone (naval never) | rolled by `classes.rarity` (hover and drone uncommon, the rest common) | P2.3, WL classes | WL |
| tier | t1, t2, t3 | rolled, equal odds | P2.3; odds NEW | R |
| flavour | soviet, allied, empire | rolled, equal odds | P2.3; odds NEW | R |
| role | any of the 16 roles, or none | rolled at step 3 | P2.3 | WL, R |
| spice | 1 to 5 | default 2 (the command only) | P2.3, CS; default NEW | R |
| seed | any text | the command makes one and stores it | P2.3, CS | code |
| locks | any of the 20 lockable parts in CS (`class` ... `on_death`, `name`) | none | P2.3, CS | code |
| switches | the switches of A13, on or off: `leader`, `income` | off | Mustafa, 24 December 2026; `income` is proposed (batch R6) | R, CS |
| remix | two or three researched units or patterns, each with what it gives or not (section 20) | no remix | B3, P2.3 | R, CS |

- **I1** A class, part or lock you choose is always used; rarity and spice never apply to it. From: WL rarity and classes descriptions. In: code.
- **I2** The card records its inputs, switches, remix and seed; the same inputs, spice, locks, switches, remix, seed, generator version and data version always rebuild the same card. From: P2.3, CS. In: code.

## 2. The roll order

Each step offers only terms that fit everything already chosen. Each card field draws from its own dice stream, made from the seed and the field's name, so locking or rerolling one part never moves the dice of another (P2.3, CS description). A step that fills several fields, such as the weapons, uses one stream per field.

| # | Step (card field) | Lists and term fields used | Pattern rules used here | From |
|---|---|---|---|---|
| 1 | class | `classes`: rarity, `source_only` | none | P2.3 |
| 2 | tier, flavour | `tiers`; `faction-flavours` | none | NEW place |
| 3 | primary role | `roles`: classes, requires; role fit (RF) | none | NEW place |
| 4 | signature: pattern, variant, kind, cooldown | `ability-kinds`: min_tier, uses_key; `cooldown-bands` | classes, class_rarity, rarity, flavour_lean, min_tier, kinds, slot, requires, excludes, implies, conflicts_with; variants: min_spice, overrides | P2.3 |
| 5 | mobility base, handling | `mobility`: classes, rarity, min_tier, allowed.speed-bands, default_handling, target_type | the signature's implies, excludes | P2.3 |
| 6 | body plan | `bodies`: classes, class_rarity, rarity, min_tier, allowed.mobility/sizes/aim-models | same | P2.3 |
| 7 | size | `sizes`: min_tier; allowed.sizes of class, body, armour, crew, traits | requires and excludes on `size:` | P2.3 |
| 8 | speed | `speed-bands`; allowed.speed-bands of the mobility | same | P2.3 |
| 9 | mobility traits | `mobility-traits`: classes, class_rarity, rarity, allowed, excluded, uses_key, pattern | implies `mobility-trait:` | NEW place |
| 10 | armour class and models | `armour-classes`: allowed.sizes, min_tier; `armour-models`: rarity, classes, class_rarity, allowed, excluded, requires | requires and excludes | P2.3 |
| 11 | sensors: sight, traits | `sight-bands`; `sensor-traits`: classes, class_rarity, rarity, excluded | requires `sensor:` | NEW place |
| 12 | crew, solo fallback, the seat of each weapon and ability, passengers, body count, nature, availability | `crew-models`: classes, class_rarity, rarity, allowed.sizes, excluded, min_tier, seats, max_players; `solo-fallback`: rarity; `nature`; `availability`: min_tier | implies `passengers:`, `crew:`; excludes | P2.3 |
| 13 | weapons: primary, secondary, conditional | `weapon-families`: classes, class_rarity, rarity, default_*, allowed.damage/delivery/targets; `weapon-delivery`: allowed, excluded, requires; `weapon-traits`: excluded, min_tier; `aim-models` | implies and requires on `weapon:`, `delivery:`, `range:`, `weapon-trait:`, `hits:`, `damage:` | P2.3 |
| 14 | extra abilities, second form | as step 4; `parts.modes` | as step 4 | P2.3 |
| 15 | on death, resource | `on-death`: rarity, classes, excluded; `resources` | implies `resource:` | NEW place |
| 16 | secondary roles | `roles`: requires; role fit | implies `role:`; strength links `role:` | NEW place |
| 17 | matchups, balance, text, inspiration | sections 8 to 11 | adds_strengths, adds_weaknesses, counters, countered_by, player_translation, counterplay | P2.3 |
| 18 | the workshop's parts (`build`) | `data/workshop/` | section 19 | NEW |

General rules for every step:

- **G1** A term is offered only if: it is not `source_only`; the card's class is in its `classes`; the tier is at least its `min_tier`; its `allowed` and `excluded` maps accept every part chosen so far, and theirs accept it (the word lists check `allowed` both ways). From: WL (vocabulary schema), V. In: WL.
- **G2** A term's `requires` groups (each group needs one of its links) must hold on the finished card. A group not met yet is passed on to the later steps as a part they must set. From: WL requires, V. In: WL.
- **G3** Parts a chosen pattern `implies` are set before the rest is rolled. From: PG implies (schema text). In: PG.
- **G4** A pattern's `requires` group that the card does not meet yet is met by setting one of its links, picked like any part, at the step that owns it. From: PG requires; method NEW. In: R.
- **G5** A part that your inputs or locks need is set, not rolled: hard rules (G1) apply, rarity does not. That covers a part you chose, a part that a pattern you chose implies or requires, and the tool that a role you chose needs (G13). When several parts would meet the need, the generator picks among them by the spice odds, and uses a part above the spice gate only when nothing at the gate fits. So spice never makes a combination you asked for unavailable (question SP). What the generator rolls on its own never goes above the gate: a pattern whose implied or required parts are above it is not offered, and a role is rolled only if the card can hold it at its spice (G14). From: I1 by analogy, P2.3 (spice 1 offers only common parts); NEW. In: R.
- **G6** A flavour's avoided parts stay out below spice 3 even when a pattern implies them; such a pattern is then not offered. From: WL faction-flavours.avoided_until_spice; extension NEW. In: R.
- **G7** A rolled card that breaks any rule of this sheet is rolled again, on the next attempt's dice (stream = seed + step + attempt). Locked parts never change. After 200 attempts the generator reports the inputs as unavailable for that seed. A lock never moves another part's dice, but it can change which attempt passes the rules, so a part that the locked value rules out can come out differently. From: P2.3 ("a card that breaks a rule is rerolled"); 200 NEW. In: R.
- **G8** Every card records the data version it was rolled on. It covers all the data the generator reads: the word lists, the patterns, the generator files, the workshop's files, the pattern registry, the real names it checks against (Mustafa, 22 December 2026, answer DV A) and the parts of the researched units that a remix reads (section 20). A card rolled before a data change is not rebuilt by its seed afterwards. From: plan change of 12 November (2.2), CS. In: code.
- **G9** A term with no `rarity` counts as common: roles, sizes, speeds, armour classes, damage types, deliveries, ranges, targets, weapon traits, sight, nature, availability (except AV), resources, cooldowns, hooks. From: NEW. In: R.
- **G10** Handling is always the mobility's `default_handling` (the handling list's rarities are not used in step 3b). From: FR mobility.handling; NEW for cards. In: R.
- **G11** Range is the family's `default_range`; a range that a pattern implies or requires replaces it. From: WL default_range, PG implies and requires. In: WL, PG.
- **G12** Damage, delivery and mount start from the family's `default_damage`, `default_delivery`, `default_aim`; another allowed value is rolled with the default three times as likely (for mounts the aim models' own rarity applies as well). Mounts must also be in the body's `allowed.aim-models`. Targets are every type the family and delivery allow (lobbed, dropped and placed shots never hit fliers; high air only for flak, guided missiles, autocannon, adaptive, or the anti-air trait on a family that reaches low air). From: WL weapon-families defaults and description, V exemptions; the three-times weight NEW. In: WL, R.
- **G13** Role fit (RF). A role is held only if its word-list `requires` are met and it fits: engineer needs capture-structure, build-structure, host-spawn-point or build-linked-exits; logistics needs gather-resources or generate-income; buffer needs rally-allies or sacrifice-for-allies; infiltrator needs a pattern whose category or `also_in` is infiltration (capture-structure, hijack-vehicle, infest-vehicle, cloak, disguise); anti-infantry needs the splash trait or small arms, a machine gun or a shotgun; assault needs armour medium or heavier and a main weapon of medium range or less; raider needs speed fast or more and armour light or less (the word list also takes a cloak, a teleport or flight instead of speed; cards do not, for now); transport needs passenger seats (its word-list `requires`), so a pattern that brings them (section 7). A card with such a role holds at least one pattern that serves it: the signature when one fits, otherwise an extra ability inside the budgets. While the role is fixed, patterns that serve it are three times as likely. From: FR roles.primary and roles.secondary rules, PG implies (`role:engineer` on capture-structure variants, `role:logistics`, `role:buffer`); the list, the armour and speed conditions for assault and raider, and the weight are NEW (question RF). In: R.
- **G14** The primary role is rolled among the roles a card of this class and tier can hold at its spice (G13): a role whose tools are all above the spice gate is not rolled. Today most tools of engineer, logistics and infiltrator are uncommon or rare. At spice 1 those roles can be rolled only where a flavour lean makes a tool common: engineer in 3 of the 54 combinations of class, tier and flavour, logistics in 12, infiltrator in 27. Support and buffer cannot be rolled at spice 1 in 18 combinations each (`feasibility.mjs`). A role you choose is always used (G5). Each role has common weight, three times as likely when the flavour favours it, times its own number (S8). Secondary roles: 0, 1 or 2 (weights 2:2:1), from roles the finished card holds; a role a pattern implies or names in a strength is added first; with no room the pattern is not offered. From: CS (max 2), WL faction-flavours.favoured.roles; weights NEW. In: R.
- **G15** Word-list fields the generator does not read: `examples`, `notes`, `source_rule`, `tie_breaks`, `aliases`, `replaces`, `min_players`, `themes` (research coding and prose); `weak_vs` and the handling list's `rarity` (left for later); `points` (empty in every list), and the counter lists of `brings` (no term fills them). From: WL; NEW. In: none.
- **G16** When a count asks for more parts than the rules allow at the card's spice (for example a sensor trait at spice 1, where every sensor trait is uncommon), the card takes as many as fit and no more. From: NEW. In: R.

## 3. Spice and flavour

| Rarity (WL rarity) | min_spice | weight at spice 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| common | 1 | 10 | 10 | 8 | 6 | 5 |
| uncommon | 2 | 0 | 4 | 5 | 6 | 6 |
| rare | 4 | 0 | 0 | 0 | 3 | 5 |

- **S1** A rolled part's chance = its weight at the card's spice × 3 if the flavour favours it (`favoured_weight` 3 for all three flavours), divided by the sum over all candidates. From: WL rarity.weights, faction-flavours.favoured_weight. In: WL.
- **S2** A favoured part counts one step more common (rare as uncommon, uncommon as common), but never where a `class_rarity` applies. From: WL faction-flavours and rarity descriptions (prose only, no field). In: R (`favoured_step: 1`).
- **S3** A term's or pattern's `class_rarity` for the card's class replaces its `rarity`. From: WL class_rarity, PG class_rarity. In: WL, PG.
- **S4** Avoided parts are not offered below spice 3 (`avoided_until_spice` 3 for all three flavours); from spice 3 they are offered and the card gets the `off-flavour` warning. From: WL faction-flavours. In: WL.
- **S5** A pattern's `flavour_lean` counts as favoured for that flavour: three times as likely and one step more common (not for its class_rarity). From: PG flavour_lean ("roll it more often", no number); treatment NEW (question FL). In: R.
- **S6** Variants are rolled with equal odds among those whose `min_spice` is at most the card's spice. From: PG variants.min_spice; equal odds NEW. In: R.
- **S8 The odds table.** A part or an ability can have a number of its own. 10 is the usual number: 5 makes it half as likely, 20 twice as likely. The number multiplies the weight of S1 (for an ability also the × 3 of its role). It is never 0, so every part stays possible, and it changes no spice gate (G5). A part you choose or lock does not need it. A second table counts on top when the card already has a certain part: so a huge unit can be very fast, but seldom is. From: NEW, tuned in step 5 on the 140 real units ([odds and costs](research/odds-and-costs.md)). In: R. (There is no S7: the checker calls the rows of section 7 that.)

| List | Numbers (what is not named has 10) |
|---|---|
| roles | anti-infantry 30, assault 25, anti-armour 15, anti-air, scout, raider and area-denial 8, marksman 7, support and disabler 5, infiltrator 4 |
| speed | medium 20, very slow 15, fast and very fast 5 |
| size | huge 40, large 12, medium 8, tiny 5 |
| armour | super-heavy 40, unarmoured 20, light 8 |
| weapon families | small arms, cannon and blades 20, laser 15, guided missiles, flak, tesla, cryo and emp 5 |
| patterns | command-companion 40; burrow, hijack-vehicle, join-ally-crew and produce-unit-in-field 30; earn-while-active, refill-on-ally-buff and steer-orbital-beam 20; infest-vehicle 15; confuse-enemies, gather-resources and sacrifice-for-allies 7; block-abilities 6; disguise, rally-allies and resupply-allies 5; launch-drones 3 |
| on top, for a large unit | very fast 5 |
| on top, for a huge unit | fast 3, very fast 1 |
| on top, for a fast unit | heavy armour 5, super-heavy armour 2 |
| on top, for a very fast unit | heavy armour 2, super-heavy armour 1 |

Huge and super-heavy look high because only T3 can have them, and few bodies can. A flavour's favourites keep their × 3: a Soviet card is still the likeliest to be heavy and slow.

**The plan's text against the data.** "Spice 1 offers only common parts; uncommon parts appear from spice 2 and rare cross-overs from spice 4": matches `min_spice` 1, 2, 4 and the zero weights. "three times as likely": matches `favoured_weight` 3. "holds back its avoided parts until spice 3": matches `avoided_until_spice` 3. "one step more common": in the word lists' prose only, with no field, so R holds it. The data adds what the plan leaves out: the step never applies to a class rarity. Spice 3 changes the odds, opens the avoided parts and opens 160 more variants (variants by `min_spice`: 183 at spice 1, 237 at 2, 160 at 3, 48 at 4, 7 at 5). Patterns' `flavour_lean` has no number anywhere (S5). Example: a Soviet vehicle at spice 1 rolls a tesla gun at weight 30 (uncommon stepped to common, ×3), a machine gun at 30, an autocannon at 10, a prism at 0. The odds table (S8) then makes that 150, 300, 100 and 0.

## 4. Patterns on a card

- **A1 Signature.** Candidates have `slot` signature or any; their (or the variant's) `classes` include the card's class; the tier meets `min_tier`; the rarity (S3, S5) is allowed at the spice; at least one variant fits; their `requires` can be met, their `implies` and strength links can be set, their `excludes` avoided. Weight: S1 with S5 and S8, × 3 if it serves the primary role (G13). From: PG, V, P2.3; role weight NEW. In: PG, R.
- **A2 Variant.** Always chosen on a rolled card (null only on hand-made cards); its `overrides` replace the base fields they name, exactly as the validator reads them. From: PG variants, V; always-chosen NEW. In: R.
- **A3 Kind.** Rolled with equal odds among the variant's (or base) `kinds` allowed at the tier (`ultimate` only at T3) and fitting the key and passive budgets; a stun-class ability takes only kinds that use a key (HC3). From: PG kinds, WL ability-kinds.min_tier, V; odds NEW. In: R.
- **A4 Cooldown.** A key kind needs a cooldown band; passive and triggered get none. Weights (NEW): active short 1, medium 2, long 1; toggle spam 2, short 1; deploy spam 1, short 2; channel short 1, medium 2; ultimate long 2, per-life 1. A hard-control ability takes medium or long (per-life for an ultimate) whatever its kind; the weights of its kind do not apply. From: V, CS, 5B; weights NEW. In: R.
- **A5 Seat.** Seats are given out at step 12, once the crew is known. The driver owns every ability, except: a commander seat owns one ability (the last extra, or the signature when there is no extra; idle-seat flag), and a gunner seat owns the secondary weapon (C4). Only the driver has the keys that move the unit: an ability that brings such a key, like a dash, a leap or a burrow, always stays with the driver. The commander then takes the last extra that does not move the unit, or else the signature. If that moves the unit too, the crew does not fit. From: 2A, WL seat-roles, balance-flags.idle-seat; placement NEW; the driver's keys from Mustafa, 25 December 2026. In: R.
- **A6 Extras.** Candidates have `slot` extra or any; same filters as A1; never the same pattern twice. The card aims for a total number of abilities by tier, then adds extras while the key and passive budgets allow (a secondary weapon takes its key first): T1 1 or 2 (weights 2:1), T2 1, 2 or 3 (1:2:1), T3 2, 3 or 4 (1:2:1); at most 3 extras (CS). From: B3 ("tiers cap the number of abilities"), CS; targets NEW. In: R.
- **A7 Pattern fields, all of them used:** `classes` hard ban; `class_rarity` S3; `rarity` S1; `flavour_lean` S5; `min_tier` and `kinds` A3; `slot` A1, A6; `requires` G4; `excludes` the finished card has none of the links; `implies` G3; `conflicts_with` no card holds both patterns, whichever side lists it; `adds_strengths`, `adds_weaknesses` section 8; `counters`, `countered_by` section 9; `points` section 10. From: PG schema, V. In: PG.
- **A8 Implied patterns.** An implied `pattern:` link (tunnel-carrier → burrow, own-fire → leave-hazard-zone) adds that pattern as an extra ability, inside the budgets, or the variant is not offered. From: PG implies; NEW. In: R.
- **A9 Second form.** Only transform gives a second form (`parts.modes`, one entry): a class the transform pattern allows other than the card's own, a mobility rolled for that class (step 5 rules, without the body rule, since cards record no second body), and 0 or 1 weapon rolled by step 13. The version "Ground and air" always has exactly one form that flies: if the card itself flies, the second form does not, and the other way round. The other versions choose freely. Deploy-siege-mode adds no second form in step 3b: a card's mode needs a mobility, and a deployed unit cannot move. The card schema and the field rules do allow a deploy form, so this is a choice (question MD); the ability's own text describes the deployed state. From: CS modes, FR modes; the limit to transform is NEW; the form that flies from Mustafa, 25 December 2026. In: R.
- **A10 Adaptive weapons.** An implied `weapon:adaptive` is the primary weapon, unless the pattern's `requires` names another family for the card (leech-weapon-on-kill), then it is the secondary weapon. It gets 2 to 4 `conditional` weapons rolled by step 13, each with a `when` link: a passenger role (`role:...`) for passenger-sets-weapon, a victim family (`weapon:...`) for leech-weapon-on-kill. From: CS ("Needed when a weapon's family is 'adaptive'"), FR Paired entries; NEW. In: R.
- **A11 One mechanic under two names.** The check (script `duplicates.mjs`): a pair is a candidate when the patterns are linked `variant-of` or `generalises`, or when their generator blocks score 0.5 or more on likeness (the mean overlap of categories, kinds, classes, implies, requires, countered_by, counters and hooks) and two or more unit entries link both. A pair you confirm is listed in the rules file, with the variants it holds for, and no card holds both sides. The check itself merges and renames nothing. First run: 2 candidates of 2,346 pairs: freeze-and-shatter with stack-to-overload (`variant-of`; one pattern since step 4) and rally-allies with resupply-allies (judged distinct: a buff against a refill). A second, closer check read the variants as well ([pairs.md](../research/generator/duplicates/pairs.md)). Mustafa confirmed its 18 pairs that are the same mechanic and its 18 that are mostly a repeat (22 December 2026, answer B). They stood as 35 entries, 17 "same" and 18 "repeat", because one pair sat inside a wider one. On 24 December 2026 he added eight pairs that batch R4 brought, 7 "same" and 1 "repeat". Step 4 settled 23 of these 43 by dropping or moving one copy, and added 8 pairs that stay two abilities but should not share a card ([README](../research/consolidation/README.md)), so there are 28 entries, 5 "same" and 23 "repeat". Both verdicts keep a pair off one card. From: plan change of 12 November; criteria and 0.5 NEW. In: R.
- **A12 A kind that a unit cannot use.** A deploy ability makes the unit stand still, and a unit that can only fly forward cannot. So `deploy` never goes with the handling `forward-only`, which every jet has. A variant with other kinds takes one of those, and a variant that only works standing still excludes `mobility:jet` in its pattern. Only the card's own movement counts, not that of a second form. From: WL ability-kinds and handling; batch R4, item 137. In: R.
- **A13 Switches.** A pattern that only some modes can use stands behind a switch. A switch is off unless the request turns it on, and the card names the switches that were on. While it is off, no card takes one of its patterns, and a lock on one is refused with the name of the switch. While it is on, its patterns roll at their usual odds. Today there are two: `leader`, for lose-match-on-death (rare: from spice 4, T2 and up; a lock takes it at any spice), and `income`, for deny-income-point, which needs points that pay an income (proposed with batch R6; waits for Mustafa's yes). From: Mustafa, 24 December 2026 ("A switch, off by default"). In: R, CS.

Counts (`counts.mjs`, `feasibility.mjs`, `signature-counts.mjs`; counted again on 1 January 2027, with the four of batch R6, over the 123 patterns that are not merged): slot any 93, signature 17, extra 13; rarity common 22, uncommon 83, rare 18; min_tier t1 67, t2 55, t3 1. Under the word lists and the pattern blocks, and with every switch on (A13), every pattern and every variant can be offered for some class and tier; the hard-control rules (section 6) then keep 3 variants out. Signature candidates at spice 5 (counted before batch R6, which adds one pattern that can be a signature): from 54 (aircraft T1) to 107 (walker T3); at spice 1, from 11 (Soviet aircraft T1) to 36. Under G5 a pattern whose implied parts are above the spice gate is not offered on the generator's own rolls: repair-allies, for example, is out at spice 1 in 36 of the 54 combinations of class, tier and flavour.

## 5. The key budget (decision 1B)

| Tier (WL tiers) | max_keys | max_passive | max_keys_per_seat |
|---|---|---|---|
| T1 | 2 | 1 | 3 |
| T2 | 3 | 1 | 3 |
| T3 | 4 | 1 | 3 |

- **K-a What is a key:** an ability whose kind has `uses_key` true (active, toggle, deploy, channel, ultimate); a mobility trait with `uses_key` true (leap, boost, burrow, teleport, transform, deploy-anchor); the secondary weapon, even when a gunner fires it. Passive and triggered abilities count against `max_passive` (the signature too). A signature that is the card's primary weapon, fired with primary fire, is not a key, as the tiers word list says: the card marks it with `primary_fire` (question K2). From: 1B, WL ability-kinds.uses_key, mobility-traits.uses_key, V (keys and passives), FR Main weapon. In: WL, V.
- **K-b Never keys:** E interact, hold F shake off, hold X bail out, 1-3 switch seat, middle mouse ping, G evict passengers. From: 1B, P2.3, WL tiers description. In: WL.
- **K-c Per seat:** no seat holds more than 3 keys; movement traits sit with the driver. So a solo card has at most 3 keys, even at T3 (question T3S). From: 1B, WL tiers.max_keys_per_seat, balance-flags.seat-overloaded, seat-roles.driver. In: WL.
- **K-d Key-bound traits** are never rolled on their own. A card has one only when an ability on it implies the trait: its own pattern (leap, dash, burrow, teleport, transform, deploy-siege-mode), or a variant of another pattern that implies it (four variants imply deploy-anchor: gather-resources deploy-processor, leave-hazard-zone planted-field, reveal-area deployed-array, shroud-area fixed-generator). Such a variant does not add a second ability. From: WL mobility-traits description ("need their matching mechanic pattern"), PG implies; the wider reading NEW. In: WL, R.
- **K-e Counting conflict (K1).** The validator adds the trait and the ability as two keys, though they are one button; 14 of the 15 units with such a trait also link the pattern (`keytraits.mjs`). Under that count 52 variants cost 2 keys and fill a T1 card alone, and the 46 of them open at T1 can never be the signature of a T1 two-seat card. Counted once, wherever an ability on the card implies the trait, only one variant costs 2 keys (`keys.mjs`). The generator follows whichever count you approve.
- **K-f Layout:** LMB primary weapon; RMB secondary weapon; Q signature; R next ability; Space key-bound movement; Shift a fourth key. A signature that is the primary weapon may sit on LMB. A gunner uses LMB for its gun. From: 1B layout, CS (the inputs it lists, Shift among them). In: R.
- **K-g** `balance.keys` is the count above. From: CS, V. In: code.
- **K-h** A gun or a piece of gear from the workshop takes no key of its own. It works by itself, by how the unit moves, or along with the fire button. From: section 19 (W1). In: code.

## 6. Hard control (decision 5B)

The data has no hard-control field. Its definition comes from the balance flag: "a stun, freeze or attach effect", and from 5B: stuns only from T2, kept short, on a medium or longer cooldown, and every lockdown card states the victim's escape. Roots, silences and slows are not hard control: 5C names them as the soft alternative. Knockback and suppression are not either (NEW reading).

**Weapons are a separate case.** The word lists say four weapon families stop a target in some way: cryo slows and then freezes it solid, emp stops machines from moving or firing, psionic controls or lifts, magnetic pulls or lifts. None has a tier limit. Cryo is a favoured Allied part and emp a favoured Empire part, so both can roll at spice 1, and the plan's own example card has a cryo weapon at T1. This sheet does not hold them to T2 or to a cooldown; it gives each such weapon a fixed escape line instead (HC7, question HC).

**Exception to decision 5B** (Mustafa, 13 November 2026; question HC, answer A). Decision 5B allows stuns only from T2, kept short and on a medium or longer cooldown. Weapons of the cryo, emp, psionic and magnetic families may freeze or stop a target at any tier and without a cooldown, because a weapon has no cooldown. Of 5B, only the rule that the card states the victim's escape applies to them (HC7).

| Hard control (list in R, NEW) | Class | Escape line (`player_translation.as_target`) |
|---|---|---|
| weapon trait stun | stun | never on a card weapon (HC1) |
| weapon delivery attach | latch | the universal shake-off (hold F) |
| freeze-and-shatter: cold-beam, cold-snap, stand-still-hex, chain-shatter, grounded-flier; stagger-window | stun | /1 |
| lock-in-stasis, all but shelter-ally, other-plane | stun | /2 |
| pull-target, mind-control, hijack-vehicle (all variants) | stun | /1, /2, /0 |
| disable-machine: shutdown-pulse, charged-burst, clamp-on-stunner | stun | /1 |
| confuse-enemies: curse-one-ally | stun | none stated |
| burrow: erupt; lay-mines: snare-trap; passenger-sets-weapon: tool-seat (text: stun or freeze only from T2) | stun | /3 (avoid), /2 (avoid), none |
| suppress-with-fire: knockdown-barrage; dash: pin-charge; launch-drones: summoned-brute; execute-target: committed-takedown (borderline) | stun | /1 (avoid), none, /1 (avoid), /1 (avoid) |
| become-invulnerable: lock-and-pulse; retaliate-on-hit: reflect-window (both stun attackers; T2 actives) | stun | /1 (avoid), /1 (avoid) |
| ground-slam: stun-stomp; drain-health: hold-and-drain | stun | /1, /1 |
| unleash-on-death: stun-pulse; chain-leap: wild-dance (added with batch R5, 27 December 2026) | stun | /1 (avoid), /1 |
| grab-and-hold (all; added with batch R2, 27 December 2026) | stun | /0 |
| infest-vehicle (all); lay-mines: mine-latch; throw-explosive: sticky-charge | latch | /1, /4, /1 |
| crawl-on-after-death: crawl-to-steal (takes the victim's vehicle, as hijack-vehicle does, but has no key; added with batch R2) | latch | /1 (avoid) |

- **HC1** The stun weapon trait is never rolled on a card weapon: a weapon part has no cooldown, so "a medium or longer cooldown" cannot hold. Stuns come only from abilities. From: 5B, WL weapon-traits.stun, CS weaponPart; NEW. In: R.
- **HC2** A stun-class ability needs tier T2 or higher (its variant's min_tier or the tier its own text names). From: 5B, WL weapon-traits.stun.min_tier. In: R.
- **HC3** A stun-class ability takes a kind that uses a key and a cooldown of medium or long, or per-life for an ultimate. From: 5B. In: R, P3.
- **HC4** Every hard-control part puts its escape into `text.how_it_plays.as_target`: the pattern's own escape line, or for a latch delivery the fixed line about the universal shake-off (hold F), kept in X. A variant whose pattern states no escape is not offered. From: 5B, balance-flags.hard-control-without-escape; NEW. In: R, X.
- **HC5** "Kept short" is not a card field; it is stated by the variant's own text. Not checked in step 3b. From: 5B. In: none.
- **HC6** Latches may appear at T1 (infest-vehicle starts at T1 in the data), but they need their escape line (HC4). From: PG infest-vehicle.min_tier, 5B. In: R.
- **HC7** A card weapon of the cryo, emp, psionic or magnetic family adds a fixed escape line to `as_target` (kept in X), for example: break the line of fire and the frost stops building. These families are not held to T2 or to a cooldown. From: 5B (every lockdown card states the victim's escape), WL weapon-families; NEW, and an exception to 5B that Mustafa approved on 13 November 2026 (question HC, answer A). In: R, X.
- "(avoid)" in the table: that line says how to avoid the effect, not how to end it. It counts as the escape for the entries marked so (question HC).

Result (`npm run check:generator`; counted again on 27 December 2026, with batches R2 and R5): 66 variants listed (54 stun, 12 latch). Seven break a rule, some more than one: 1 can never be offered (tool-seat takes only passive kinds), 3 state no escape (curse-one-ally, tool-seat, pin-charge), 3 gate their stun by tier only in their text, 3 borderline ones are open at T1 (question HC). So 3 variants are kept off cards.

## 7. Crew, seats, availability, death, sensors and air

| Part | Default or rolled | Rule | From | In |
|---|---|---|---|---|
| crew model | rolled | step 12 term rules; squad only infantry or drone, rare (spice 4); driver-gunner-commander from T2 | 2A, 7B, WL crew-models | WL |
| solo fallback | rolled, multi-seat only | full-control common, auto-gunner uncommon, seat-swap rare, needs-crew rare; null for solo, squad, remote | 2A (data matches it exactly), WL solo-fallback, V | WL |
| who does what | default | with full control or an auto-gunner the buyer drives and fires the primary; a gunner seat owns the secondary weapon (C4); a commander seat owns one ability. With seat-swap the lone player switches between driving and shooting, and with needs-crew the main gun needs a second player (both rare, as 2A allows) | 2A, WL solo-fallback, FR armament seat | R |
| passengers | only when a chosen pattern or variant implies or requires them (carry-passengers, passenger-sets-weapon, and variants such as disguised-carrier, storm-a-garrison or wreck-fort) | seats from the needed minimum to a cap by size (tiny 0, small 1, medium 4, large 6, huge 8); a variant that needs more than the cap is not offered. Kind: passenger-module for passenger-sets-weapon (passenger-firing for its fire-ports variant), passenger-cargo for all others | FR Paired entries (which names only those two patterns), PG implies and requires; the wider reading and the caps NEW | R |
| body count | default | 1; squad 2 to 5, equal odds | CS; odds NEW | R |
| nature | default | infantry organic; drone uncrewed machine; other classes crewed machine; remote crew uncrewed machine; beast body organic (walker, aircraft: rare) | WL nature, classes descriptions; NEW | R |
| availability | rolled | fixed weights: open 10, limited 1, unique 2 (limited 2 and unique 1 before step 5: among the real units a one-of-a-kind hero is more common than a capped unit); limited from spice 2, unique from spice 4 and from T2 | 7B, WL availability.min_tier; weights NEW (question AV) | R |
| on death | rolled | outcome 1 from {respawn, bail-out, pilot-eject}, the 3C default (bail-out for a crewed machine, respawn for the rest) three times as likely; bail-out and pilot-eject only for a crewed machine (never for a drone, a beast or a remote crew). Optional outcome 2 from {wreck, death-blast} (weights 4:1 for none:one); a wreck never goes with respawn, whose word-list text says nothing is left. Term rules apply (infantry: no bail-out or wreck) | 3C, WL on-death; groups, the crewed-machine limit and weights NEW | R |
| sight | rolled | short 1, medium 4, long 1; long × 3 for scout and marksman | 6C, WL sight-bands; weights NEW | R |
| sensor traits | rolled | 0, 1 or 2 (weights 6:3:1); term rules | 6C, WL sensor-traits, CS max 2 | WL, R |
| air layer | default | from the mobility's `target_type`: rotor and jetpack low air; jet and airship high air | 6C, WL mobility.target_type | WL |
| unarmed | rolled | primary null only when the role is support, transport, infiltrator, engineer or logistics and the signature's category is support, transport-garrison, infiltration, summon or control; chance 1 in 3 | CS armament.primary; the role condition and the chance NEW | R |
| secondary weapon | rolled | always with a gunner seat; otherwise chance 1 in 2 if the key budget allows | 2A; chance NEW | R |
| resource | default | none, unless a pattern implies or requires one | WL resources ("at most one"); NEW | R |

- **C1 Counts (NEW, R):** mobility traits without a key 0, 1, 2 (weights 6:3:1, keyed traits included in the 2); armour models 1 or 2 (3:1); weapon traits per weapon 0 to 3 (4:4:2:1, implied ones included). From: CS maxima; weights NEW.
- **C2** A multi-seat crew must have a solo fallback. From: V. In: V.
- **C3** Two outcomes never contradict: one "who gets out" outcome, at most one "what is left" outcome, and no wreck with respawn. From: WL on-death descriptions; NEW. In: R.
- **C4** An operating seat (gunner, commander) owns at least one weapon or ability. From: WL balance-flags.idle-seat. In: R, P3.

## 8. Strengths and weaknesses

- **M1** A card's strengths and weaknesses come first from its abilities: each pattern block adds its `adds_strengths` and `adds_weaknesses` (a variant's overrides replace them). Every base block has one of each (`steer-orbital-beam` has two weaknesses); 215 variants override strengths, 257 weaknesses (`counts.mjs`; counted again on 27 December 2026). Behind them the parts add theirs (M5). A hand-made card may hold others: the plan's example card pairs its fast speed with its light armour. From: PG. In: PG.
- **M2** Each link must match the card's own parts (the validator rejects one that does not). Counting the base blocks and the variants' overrides together, 617 are the pattern itself, 88 are implied, 8 are required and 5 are not guaranteed (`sw-links.mjs`). Seen per variant, 21 links were not guaranteed at a592331 (the second agent's count): 19 because a variant inherits one of those 5, and 2 because repair-allies heal-aura empties `implies` but keeps the base block's repair-tool strength and weakness. The generator sets such a link like an implied part, or the variant is not offered. From: V; NEW. In: R.
- **M3 Pairing, exact check:** every strength has `paired_with` = the index of a weakness that exists (the validator checks this today). On a rolled card the pair also comes from the same ability: within one ability the strengths pair with its weaknesses in order, and a second strength pairs with the last weakness. An unpaired weakness is allowed. A line from a part pairs with the weakness of that same part (M5). The rolled-card checker (P3) checks this, not the validator, so hand-made cards such as the example stay valid. From: B3, P2.3, CS, V, balance-flags.strength-without-weakness; same-ability rule NEW. In: R, V, P3.
- **M4** Lists are kept to at most 5 entries each, signature first. From: FR Matchups (7); cap NEW. In: R.
- **M5 Lines from parts.** The parts fill the strengths and the weaknesses up to 4 entries each, behind the lines of the abilities. What a part says stands in its word list (`brings`): 109 of the 131 parts have a weakness, and 90 of them a strength too. The two come in together and pair with each other. A part with only a weakness adds that. The seed draws which parts speak. Speed, weapon range, armour class and size are three times as likely as the others. When the abilities fill the weaknesses already, no part speaks. From: Mustafa's answer MU A ("fill `brings` later if cards feel thin"), step 5. In: WL, R.
- **M6 Which parts speak.** The speed, size, armour, movement, sensors, sight and crew; the range of the main weapon; and the family, delivery and traits of the primary and the secondary weapon. An adaptive weapon, its conditional weapons and the weapon of a second form say nothing, because the unit has them only some of the time. A weapon that only heals says only the line of the repair tool. A part says nothing in three cases: its link is on one of the two lists already (so an ability's line wins); the card is countered by the same thing as its strength names, where a range that shares a step counts (as in N5); or the card is countered by something that strength says it beats. The third is a short list in the rules file (`beats`): an anti-air gun says nothing on a card that aircraft counter. From: NEW, step 5. In: R.

## 9. Counters

- **N1 Satisfy.** A typed link is satisfied by a card when the validator's matching (`matches` in `scripts/validate.mjs`) is true for that card: `class:` its class; `role:` primary or secondary; `weapon:`, `damage:`, `delivery:`, `range:`, `weapon-trait:`, `hits:` any weapon, conditional ones included; `pattern:` any ability; `category:` an ability's main category; `target:` the mobility's target type (a tiny or small ground unit counts as infantry); ranked kinds with `<=` and `>=` by rank. `immune:` and `unit:` never match a card, and no card is a building (`target:structure`). From: V, FR Conventions (typed links). In: V.
- **N2 Exact check (the brief's "at least one counter"):** at least one of the card's `countered_by` links can be satisfied by some card the generator can roll, at any class, tier, flavour and spice; otherwise the card gets `no-counter` and is rolled again. The flag's own text names "countered by", so that is the list checked. Links no card can satisfy are dropped from the card. From: B3, P2.3, WL balance-flags.no-counter; drop NEW. In: R, P3.
- **N3 Which links can be satisfied** is worked out once per data version from the hard rules (`counters.mjs`): 80 distinct links in the patterns' `countered_by` (27 December 2026, the three merged files included); 3 cannot be satisfied (`weapon-trait:stun`, 4 uses, because of HC1, and `immune:sap-enemy-fire` and `immune:stack-to-overload`, because an `immune:` link never matches a card). No block is left without a satisfiable link. The test (T5) confirms each listed link by rolling a card with that part locked. From: NEW. In: code.
- **N4 A card's lists:** `countered_by` = its abilities' `countered_by`, plus links from its parts: each damage type whose `strong_vs` names the card's armour class, nature or armour model gives `damage:<type>`; a flier gives `hits:low-air` or `hits:high-air`; a card with no weapon that hits air gives `class:aircraft`. A `damage:` link whose `immune` list names the card's nature is dropped. `counters` = its abilities' `counters` plus, for each weapon damage type, its `strong_vs` links. A link to a kind of target counts only when that weapon can hit it, so flak does not counter buildings (step 5). Both must end with at least one entry (CS). From: PG, WL damage-types ("they drive the generator's counter hints"), FR Matchups (5); method NEW. In: R.
- **N5 Never on both lists.** A card is never strong against the same thing that counters it. When both lists name a thing, it stays under `countered_by` and leaves `counters`, and the next entry takes its place. A range counts too: "heavy" leaves when "heavy or more" counters the card. If nothing is left under `counters`, the card is rolled again. From: Mustafa, 25 December 2026. In: R.

| Link kinds in `countered_by` (649 links, 18 kinds) | role 170, weapon-trait 101, range 78, class 71, speed 64, pattern 61, weapon 32, sensor 22, armour-class 13, damage 10, mobility-trait 8, nature 7, delivery 5, cost 2, immune 2, target, armour-model, size 1 each |
|---|---|
| **in `counters` (341 links, 20 kinds)** | class 61, role 54, pattern 53, armour-class 27, speed 26, target 21, range 20, weapon 17, mobility-trait 13, weapon-trait 13, category 9, sensor 7, delivery 5, nature 5, crew 3, armour-model 2, resource 2, cost, damage, sight 1 each |

(`link-kinds.mjs`; base blocks and variant overrides; counted again on 27 December 2026, with batches R2 and R5. The three merged pattern files are counted too.)

## 10. Balance hints (every number here is NEW; tuned in step 5)

**Pattern points** (0 to 3 each, the scale `generator.points` already has): power = the rank of `risks.balance.level`, complexity = the rank of `risks.readability.level` (low 1, medium 2, high 3), cost = power ÷ 2, rounded up. The seven stored values win. Four were set before the ratings of step 4, and three came with batch R5 (borrow-enemy-sight, call-ceasefire, sap-enemy-fire); all seven equal the formula (dampen-missile-fire was stored as 1/2/2 and follows its new ratings now).

| cost/power/complexity | Patterns |
|---|---|
| 1/1/1 | dash, fuel-weapon-with-energy, heal-self, lay-smoke (stored), resupply-allies, tether-to-target, throw-explosive |
| 1/1/2 | consume-ally-for-energy, double-tap-jam, leap, rage-when-wounded, refill-on-ally-buff, retaliate-on-hit, reveal-area, spread-favoured-ground, switch-weapon-mode |
| 1/1/3 | dampen-missile-fire (stored), heal-from-debuff, jam-sensors, spawn-decoy |
| 1/2/1 | band-together, bombard-area, brace, carry-passengers, channel-ramping-damage, clear-obstacles, crush-to-reload, deploy-siege-mode, deploy-turret, drain-health, earn-veterancy, feed-to-grow, fire-power-shot (stored), ground-slam, leave-hazard-zone, live-on-a-clock, mark-target, overclock-self, raise-shield, repair-allies, retreat-to-base, self-destruct, steer-delayed-blast, steer-orbital-beam, strip-effects |
| 1/2/2 | block-abilities, bond-with-partner, borrow-enemy-sight (stored), build-cover, build-linked-exits, call-ceasefire (stored), capture-structure, chain-leap, command-companion, cover-area-with-fire, crawl-on-after-death, disable-machine, drop-in-from-above, execute-target, expose-core, fortify-on-death, intercept-for-allies, join-ally-crew, launch-drones, merge-into-unit, prime-and-detonate, rally-allies, reinforce-squad, return-artillery-fire, rewind-self, ride-on-ally, rise-again, sacrifice-for-allies, sap-enemy-fire (stored), shed-weapons-for-speed, shrink-target, spot-for-artillery, spread-infection, suppress-with-fire (stored), teleport, transform, unleash-on-death, upgrade-in-field, web-between-allies |
| 1/2/3 | boost-production, burn-energy, burrow, disguise, draw-fire, earn-while-active, lay-mines, passenger-sets-weapon, raise-team-cap, shroud-area, shrug-off-control |
| 2/3/1 | deny-income-point, gather-resources, host-spawn-point, lose-match-on-death, pull-target, snare-in-area |
| 2/3/2 | become-invulnerable, build-structure, convert-on-kill, deal-percent-damage, freeze-and-shatter, generate-income, grab-and-hold, grow-segments, hijack-vehicle, infest-vehicle, lock-in-stasis, mind-control, phase-through-walls, produce-unit-in-field, raise-from-remains, recover-wreck, relay-off-ally, unpack-into-base |
| 2/3/3 | cloak, confuse-enemies, depend-on-relay, leech-weapon-on-kill |

An ultimate kind adds 1 power (at most 3). **Part points**: steps above the middle term of each ranked word list, which the descriptions call the standard (medium). The tier is on top of that, for the cost only:

| Part | Points | Counts toward |
|---|---|---|
| tier | T2 1, T3 4 | cost |
| armour class | heavy 1, super-heavy 2 | power, cost |
| size | large 1, huge 2 | cost |
| best weapon range | long 1, off-screen 2 | power, cost |
| availability | limited 1, unique 2 (unique also 1 power) | cost |
| speed | fast 1, very fast 2 | power |
| secondary weapon | 1 | power |
| passenger seats | 1 | complexity |

- **B1 Power (1 to 10)** = the sum over abilities of (pattern power − 1) + the part points for power, kept between 1 and 10.
- **B2 Complexity (1 to 10)** = the sum over abilities of (pattern complexity − 1) + keys + operating seats beyond the driver + 1 for passengers + 1 for a squad + 1 for a second form, kept between 1 and 10.
- **B3 Cost band** from the sum over abilities of (pattern cost − 1) + the part points for cost: 0 very low, 1 or 2 low, 3 or 4 medium, 5 or 6 high, 7 or more very high. So an ability costs nothing extra unless it is a strong one (power 3): that is 1 point. Expected bands: T1 very low to medium, T2 low to high, T3 medium to very high.
- **Why these points** (step 5). For 131 of the real units the research has a price, as a band inside their own game. There the tier, the armour and the size drive the price. Speed, a second weapon, seats and the number of abilities do not, so they no longer cost anything. The first points of this sheet gave the right band for 31% of those units, and were at most one band off for 74%. These give 50% and 92%. With the points chosen on ten games and tried on the eleventh, it is 44% and 91%. The power (B1) does not count the tier: it says how strong the parts are.
- Check on the hand-made example card (Rime Burr, T1): power 4 (the card says 4), complexity 2 (2; it was 3 before the ratings of step 4, and 4 before K2 A), cost 1, low (low), 1 key (1).
- The spread: power is 1 for 20 patterns, 2 for 70 and 3 for 25; the pattern cost is 1 (90 patterns) or 2 (25). The cost sums run from 0 to 6 at T1, 1 to 9 at T2 and 4 to 15 at T3. So a T1 card is never very high, a T2 card never very low, and a T3 card never below medium. The `cost-outside-tier` warning is now rare: it fires on fewer than 1 in 100 cards in every tier (before step 5: 1, 5 and 19 in 100). A card that has it is a real exception.
- From: B3 and P2.3 ("a cost band derived from the parts, a power score and a complexity score"), CS (1 to 10, bands from `cost-bands`), WL ranks and ratings; method and every number NEW, the cost points tuned on the real units ([odds and costs](research/odds-and-costs.md)). In: R.

| Flag (WL balance-flags) | Severity | Fires when |
|---|---|---|
| no-counter | block | N2 fails |
| strength-without-weakness | block | M3 fails |
| too-many-keys-for-tier | block | keys over `max_keys` or passives over `max_passive` |
| seat-overloaded | block | a seat holds more than 3 keys |
| idle-seat | block | C4 fails |
| cost-outside-tier | warn | the cost band is outside the tier's expected bands (B3) |
| name-collision | block | a name or a text line fails the name check (T-a, T-b) |
| hard-control-without-escape | block | HC4 fails |
| off-flavour | warn | the card holds a part its flavour avoids (spice 3 and up, or forced by inputs or locks) |

A block flag never appears on a rolled card: the card is rolled again (G7). From: WL balance-flags (severity), P2.3; conditions as above.
- **Hints for any card** (step 5). `src/core/hints.ts` gives these numbers for a finished card or one changed by hand, with every flag of the balance-flags list that applies, the blocking ones too. Each flag comes with its reason in plain words. On a rolled card the hints are the card's own balance. Two readings for what a person writes: a word of a real name counts in a name only when our own texts never use it as a plain word ("Rhino" counts, "Frost" does not), and a way out of hard control may be told in other words than the pattern's line.

## 11. Text

Templates are NEW and live in X; word banks in N. Every line taken from a pattern is our own paraphrased text. A line that names a real game, unit, faction or wiki is never used (T-b).

| Card text | Template | Fed by |
|---|---|---|
| name | Soviet: `{noun}` or `{noun}-{number}`; Allied: `{word} {letter}{digit}`; Empire: `{first} {second}` | N, by the flavour's `name_style` |
| pitch | `{A} {size} {flavour} {class noun}: {first sentence of the variant summary}`, cut at a word to 160 characters (CS) | size label; class noun and flavour word from N (soldier, vehicle, walker, hovercraft, aircraft, drone; Soviet, Allied, Empire); `variants[].summary` |
| signature name | `{flavour word} {noun for the pattern's category}` | N |
| signature effect | the variant's summary | `variants[].summary` |
| team-play hook | hook: the first of the pattern's `team_play.hooks` that the flavour favours, else its first; text: `player_translation.teammates[0]` | PG fields, WL faction-flavours.favoured.team-play-hooks |
| as user | `as_user[0]` of the signature, then the first sentence of each extra's | `player_translation` |
| as target | `as_target[0]`, then every hard-control escape line (HC4) | `player_translation` |
| teammates, tells | the pattern's second `teammates` line (the first when it has only one), so that the hook's line is not shown twice; `feedback[0]` of the signature | `player_translation` |
| controls | one entry per bound input, by the layout (K-f) | the card's parts |
| matchup reasons | the pattern's `why`; derived links (N4) use fixed sentences in X | PG, X |
| counterplay | the signature's `counterplay[0]` and `[1]`, each extra's `[0]` | PG counterplay |
| inspiration | the card's patterns; up to 3 of the signature pattern's `source_units`, picked by the seed | PG source_units |

**Word banks** (script `names.mjs`, file `word-bank.json`):
- **Soviet** (blunt, heavy: tools, weather, beasts, numbers): Rivet, Piston, Crank, Boiler, Furnace, Mallet, Girder, Ingot, Bellows, Squall, Sleet, Hail, Whiteout, Boar, Walrus, Elk, Auroch; numbers 3, 7, 9, 12, 21, 40.
- **Allied** (clean, technical: light, sky, cold, a short code): Lumen, Zenith, Cirrus, Stratus, Nimbus, Glint, Polar, Rime, Glacier, Floe, Lucent, Aster, Meridian, Parhelion, Sleetlight, Icefall; code letters A E L R with a digit 1 to 9.
- **Empire** (nature, animals, weather, virtues; two parts): first Willow, Cedar, Wisteria, Plum, Pine, Maple, Iris, Heron, Hare, Koi, Moth, Swallow, Bamboo, Peony; second Mist, Gale, Resolve, Grace, Valour, Vigil, Patience, Constancy, Thaw, Bloom, Current.
- **Signature nouns** by category: weapon-behaviour Strike, Lance, Volley, Breaker; control Snare, Lock, Hold, Bind; infiltration Latch, Breach, Tap, Tag; stealth-deception Veil, Shade, Mask, Hush; mobility Leap, Rush, Stride, Skip; mode-change Stance, Shift, Fold, Brace; defence Ward, Bulwark, Shell, Mantle; support Mend, Boon, Aid, Relay; transport-garrison Bay, Berth, Haven, Convoy; conversion Claim, Siphon, Turn, Theft; area Wall, Trap, Ground, Moat; summon Brood, Swarm, Call, Kennel; progression Rank, Edge, Climb, Grow.

- **T-a The name check** (NEW, stricter than the validator's). Real names: every unit name, faction name and game title in the data, and the real unit and ability names inside the patterns' examples. No working-name word is a word of a real name; no bank word is a whole source term (in-game ability name); no name the templates can build equals a real name or a source term. Signature nouns are plain English action words and may occur inside a real name (18 do, such as Wall in an engineer's wall section). Result: 110 bank words against 1,013 real names (140 units, 29 game titles, 163 factions, 681 example names) and 773 source terms: 0 collisions; 849 working names and 3,016 signature names, none equal to a real name. Eight first choices were replaced (Dawn, Zone, Line, Lotus, Mercy, Ember: words of real names; Blizzard, Ferry: source terms). After the second agent's check 15 more entries were dropped: names known from games or brands outside the data (Halcyon, Daybreak, Sledge, Anvil, Badger, Lynx, Dusk, Bison, Corona), the number 88, the code letters C and K (C4, K9), and three words the script had missed inside the data (Chisel, a weapon's name; Rain, in a game title that a pattern names; Crane). The script reads unit names, faction names, the registry's game titles and the example names in the patterns; weapon names and game titles named only in pattern text are added to it in step 3b. No list of names outside the data exists, so a word can still collide with the wider world: say so if one feels wrong. From: brief sections 2 and 6 (generated names original), P2.3, V (name equals a real unit name). In: N, V, P3.
- **T-b No real names in card text** (NEW). The templates take lines from the patterns. 106 of the 1,657 lines they can use name a real game, franchise, faction, unit or wiki (59 matchup reasons, 30 counterplay lines, 12 player-translation lines, 5 variant summaries). Such a line never goes onto a card: the generator takes the next line of the same field that passes the check, or a fixed neutral sentence from X. For text, the check uses the real names of T-a plus the short forms of the games' titles (such as Generals, Red Alert or Dawn of War) and the word wiki; the real names alone would catch only 85 of the 106. The same check runs on every text field of a rolled card. `inspiration` is the one place where a card points at real units, by their ids. The 106 lines are a data problem (section 14), for rewording at step 4. From: plan section 9 (real names never reach generated cards), brief section 6; method NEW. In: X, code, P3.

- **T-c A line fits its card** (Mustafa, 22 December 2026). A pattern's line goes on a card only when it fits the card: a line that tells the player to press a key needs an ability on a key, and shows the key the card uses; a sentence that says what unit you buy needs a card its words fit. A bracketed part that names a real thing is left out before the text check. A line that does not fit gives way to the pattern's next line, as in T-b. The unit words and the parts they need are in X (`unit_words`): cheap (cost very low or low), fast and quick (speed fast or more), slow (speed slow or less), fragile and light (no or light armour), tough (medium armour or more), T1, T3 and "T2 or T3" (that tier), soldier and infantry (the infantry class), seats (room for passengers). From: his remark on three sample cards. In: X, code, P3.

## 12. Tests the rules imply

- **T1 Same seed, same card:** 1,000 random inputs and seeds, each rolled twice: the two cards are identical (except `created_at`). From: B3, P2.3.
- **T2 Own dice per part:** the dice of one field are the same whether or not another part is locked; locking a part and rolling a new seed keeps that part's value; a card whose locked values break no rule keeps every other part. From: P2.3.
- **T3 10,000 random rolls, zero invalid cards,** checked by code that is separate from the generator: the card schema and the validator's card rules, and the new rolled-card checker, which holds every rule of this sheet that the validator does not check (P3). From: B3, P2.3.
- **T4 Every combination of inputs:** 7 class choices (6 or open) × 4 tier × 4 flavour × 17 role × 5 spice = 9,520 combinations, each with 20 seeds: each gives a valid card, or is on the published unavailable list, which must equal the computed one (today: role transport with class infantry or drone, 6 class-and-tier pairs, every flavour and spice). From: P2.3; 20 seeds NEW.
- **T5 Counters:** every link the counter table calls satisfiable is held by a card rolled with that part locked. From: N3.
- **T6 Spice:** a part above the card's spice gate appears only when an input or a lock needs it, which the checker works out from the card's recorded inputs and locks; with open inputs no part is above the gate; avoided parts never appear below spice 3. From: S1 to S5, G5, G6.
- **T7 Data:** the three generator files pass their schema; every pattern, variant, term and list they name exists. From: P1 below.
- **T8 Names:** `names.mjs` passes; no rolled card's names match a real name. From: section 11.

## 13. New files, the new schema and word-list changes

**Word lists:** no change in step 3b. To be plain about why: the word lists already have empty `points` and `brings` fields, and the patterns a `points` field that only 4 of 69 fill; the approved plan reserves them for the generator, and this sheet did not fill them (step 5 filled `brings`: M5). Part points come from ranks (section 10), matchups from patterns and damage types (N4), and a few odds that belong to terms (availability, sight, the default rarity) sit in the new rules file. When the numbers are tuned in step 5, moving them into the word lists is a word-list change that comes to you then (questions PT and MU).

**Also unchanged:** the example card (but for its `primary_fire` and its key count, K2 A), the field rules, the pattern files and the pattern schema. The card schema allows deploy forms; step 3b simply does not roll them (question MD).

**Approved by Mustafa on 13 November 2026** (P1, P3 and P4 "with the wording in section 13 of the rule sheet"; P2 with its first sentence):

- **P1 One new schema and three data files.** `schemas/generator.schema.json` validates `data/generator/rules.json`, `names.json` and `texts.json`; each file says which it is in `kind`.

| Property | Type | Holds |
|---|---|---|
| `kind` | `rules`, `names` or `texts` | which file |
| `version`, `status` | text; `draft` or `approved` | goes into the data version |
| rules: `defaults` | object | default rarity (G9), favoured step (S2), flavour lean (S5), handling (G10), nature (section 7), on-death groups (C3), kinds a unit cannot use (A12), passenger kinds and caps, unarmed and secondary chances, input odds, spice default, remix (section 20) |
| rules: `roll_order` | list of step ids | section 2 |
| rules: `counts` | step id → list of weights | G14, A6, C1, body count, sensor traits, on death, availability |
| rules: `cooldowns` | kind → band → weight | A4 |
| rules: `role_fit` | role → `patterns`, `any` or `all` lists of ids and links | G13 |
| rules: `hard_control` | list of {pattern or term, class, variants, except, escape index, min_tier}; the weapon families of HC7 | section 6 |
| rules: `same_mechanic` | list of pairs; each side a pattern and, if the pair holds only for some, its variants; a verdict (same or repeat) and why | A11 (the wording Mustafa approved on 22 December 2026) |
| rules: `switches` | switch → list of patterns | A13 |
| rules: `points` | object | section 10 formulas, part points, thresholds, tier bands |
| rules: `layout`, `attempts` | slot → input; integer | K-f; 200 |
| names: per flavour | templates and word lists | section 11 |
| names: `signature_nouns` | category → words | section 11 |
| texts: `templates`, `derived_reasons`, `escapes`, `neutral` | field → template; link kind → sentence; fixed escape lines (HC4, HC7); fixed neutral sentences (T-b) | section 11, N4 |
| texts: `unit_words` | word → the parts a card needs for it, any one of them | T-c (the wording Mustafa approved on 22 December 2026) |

- **P2 The key count in `scripts/validate.mjs` (K1):** a key-bound mobility trait that an ability on the card implies is the same button as that ability. Wording for the validator's header: "A key-bound mobility trait and the ability that implies it are one button and count as one key." If you answer K2 with A, a second sentence is added: "A signature that is the card's primary weapon and is fired with primary fire is not a key." Nothing on a card says today that its signature is its primary weapon, so K2 A also needs one new optional property in the card schema (P4), and the example card's key count changes from 2 to 1. Mustafa treated that as a fifth approval and gave it, on the exact wording, on 22 December 2026.
- **P3 A new, separate checker for rolled cards** (`scripts/check-cards.mjs`, with tests). The validator's rules stay as they are, so hand-made cards such as the example stay valid. The checker runs on what the generator rolls and is written apart from the generator. It checks the rules of this sheet that the validator does not. The list:
  - the generator files against their schema, and every id they name;
  - keys per seat (K-c), idle seats and seats that exist (C4, A5);
  - hard control (HC1 to HC4, HC7);
  - a counter that some card can satisfy (N2), and pairing within one ability (M3);
  - the on-death rules (C3 and the on-death row of section 7), the unarmed rule, no solo fallback on a solo, squad or remote crew, body count, passenger seats and the availability gates (section 7);
  - the spice gate, with parts above it only where an input or lock needs them (G5, T6), and avoided parts (S4, G6);
  - conditional weapons for an adaptive weapon (A10), role fit (G13) and second forms (A9);
  - that a rolled card has a variant (A2), and its handling, ranges and mounts (G10 to G12);
  - the matchup lists (N4, M4) and the balance scores and cost band (B1 to B3);
  - the name check and the text check (T-a, T-b).
- **P4 One line in `schemas/concept-card.schema.json`:** `generator.data_version` from "Content hash of the vocabularies and patterns used" to "Content hash of the vocabularies, patterns and generator rules used". Without it, a rule change would not change the data version (G8). On 22 December 2026 Mustafa approved the wider wording (DV A): "Content hash of the data the generator reads: the vocabularies, patterns, generator rules, pattern registry and the real names it checks against". `data/manifest.json` is already in the approved plan. Only if you answer K2 with A: one new optional property on the card's signature, `primary_fire` (true or false), described as "True when this ability is the card's primary weapon and is fired with primary fire: it then uses no key. Only the signature may set it, and only on a card that has a primary weapon. Left out means false." (the wording Mustafa approved on 22 December 2026). The validator refuses it on an extra ability and on a card without a primary weapon.

## 14. Problems found in the data

Nothing was fixed. The first draft's list, with each file and JSON path, is `data-problems.json` (43 entries, script `data-problems.mjs`); the second agent checked 23 of them, covering every kind, and all held. The rows marked + were added by that check and are not in the file's 43. No generator block names a term that does not exist.

| Kind | Count | Example (file, path) | Effect here |
|---|---|---|---|
| names a pattern not yet written | 3 | `block-abilities.json` variants/4/overrides/requires/0 (`pattern:mark-target`); `fire-power-shot.json` generator/countered_by/0 (`raise-shield`); `cloak.json` generator/conflicts_with/2 (`draw-fire`) | that half or link can never hold |
| research-only class in a block | 4 | `host-spawn-point.json` generator/classes/6 and class_rarity/naval; same in `produce-unit-in-field.json` | ignored |
| `countered_by` link no card can satisfy | 5 | `weapon-trait:stun` in dash, heal-self, pull-target, rage-when-wounded (HC1); `pattern:raise-shield` | dropped from cards (N2) |
| strength link not guaranteed by its block | 5 | `execute-target.json` generator/adds_strengths/0 `hits:infantry` (and 2 variants); `leave-hazard-zone` `role:area-denial`; `reveal-area` `role:scout` | set like implied parts (M2) |
| key-bound trait counted as a second key | 10 implies, 53 variants | `dash.json` generator/implies/0, and burrow, deploy-siege-mode, leap, teleport, transform, 4 deploy variants | question K1 |
| hard control: tier gate only in text | 3 | `burrow.json` variants/3 (erupt), `lay-mines.json` variants/2, `passenger-sets-weapon.json` variants/1 | offered from T2 (HC2) |
| hard control at T1 (borderline) | 3 (1 of them +) | `suppress-with-fire.json` variants/5, `dash.json` variants/3; + execute-target committed-takedown | question HC |
| + abilities that stun attackers, not on the first list | 2 | become-invulnerable lock-and-pulse, retaliate-on-hit reflect-window | now listed (section 6) |
| + weapon families that stop a target, with no tier limit | 4 | cryo, emp, psionic, magnetic in `weapon-families.json` | question HC |
| hard control with no escape stated | 3 | confuse-enemies curse-one-ally, tool-seat, dash pin-charge | not offered (HC4) |
| hard control that can never be offered | 1 | tool-seat | never offered (HC3) |
| possible duplicate | 2 | stack-to-overload with freeze-and-shatter (one pattern since step 4); rally-allies with resupply-allies | A11 |
| inputs with no valid card | 2 | `roles.json` terms/8/classes: transport on infantry, on drone (all tiers) | greyed out (T4) |
| no variant at spice 1 | 1 | `sacrifice-for-allies.json` variants | only when you ask for it (G5) |
| + pattern text that names a real game, unit, faction or wiki | 106 lines | band-together counterplay/0; launch-drones timed-wave summary | never put on a card (T-b); reword at step 4 |
| + strength or weakness that a variant keeps but no longer guarantees | 2 links | `repair-allies.json` heal-aura (19 more are inherited from the row of 5 above) | set like an implied part (M2) |
| + strength or weakness links written with a comparator | 36 | `passengers:>=2` | read as written; the checker reports that the field rules (Matchups, rule 4) ask for plain links: one for the rule-fix round |

The static check found no class a block lists that a card of that class can never use, no `ultimate` below T3, and no block that implies what it excludes (`dead-classes.mjs`). With batch R4 two variants allow `ultimate` from T2 on: `draw-fire` called-duel and `steer-delayed-blast` drive-and-detonate. That does no harm, because A3 offers the kind only at T3.

## 15. Decisions taken

**Mustafa, 13 November 2026: K1 A, K2 A, HC A, SP A, FL A, RF A, MU A, PT A, AV A, T3S A, MD A.** K2 A took effect on 22 December 2026, when he approved the wording of the new card property (P2, P4). HC A is an exception to his decision 5B, recorded in section 6. The questions as they were put:

- **K1. Count a dash, leap or teleport once or twice?** The validator counts the movement trait and its ability as two keys, though the player presses one button. *Why it matters:* 52 variants then fill a whole T1 card. *Options:* A) count once (change P2); B) keep two. *Recommendation:* A.
- **K2. Is a signature fired with primary fire a key?** Your decision 1B lets a signature that is the unit's primary weapon sit on left mouse, and the tiers word list says it then counts as primary fire, so it is not a key. The validator and the plan's example card (the infester's pounce, 2 keys) count it as a key. *Why it matters:* a T1 card whose signature is its main attack has one key left, or two. *Options:* A) not a key, as the word list says (a validator change in P2, one new optional card property in P4 so that a card can say its signature is its primary weapon, and the example card's count goes from 2 to 1); B) a key, as the validator counts today (the sentence in the tiers word list then changes at the rule-fix round). *Recommendation:* A.
- **HC. What counts as hard control?** *Why it matters:* it decides which abilities wait for T2, need a cooldown and must state an escape. *Options:*
  - A) the list in section 6. Stuns, freezes, stasis, holds, full shutdowns, takeovers and latches from abilities count; so do knockdowns, grabs and abilities that stun attackers. Latches may appear at T1 with their escape, as on the plan's example card. Weapons that freeze or stop a target (cryo, emp, psionic, magnetic) are not held to T2 or a cooldown, but the card states the escape (HC7). That is an exception to 5B for those weapons: 5B asks for T2 and a medium or longer cooldown, and a weapon has no cooldown. The stun weapon trait is never rolled.
  - B) narrower: only stun, freeze, stasis and latches from abilities.
  - C) wider: the four weapon families count too and are rolled only from T2. Even then a weapon cannot meet 5B's cooldown rule. The plan's example card, a T1 unit with a cryo beam, would break the rule.
  - *Recommendation:* A.
- **SP. Spice fallback for what you ask for.** When you choose something the spice holds back (an engineer at spice 1 needs an uncommon pattern), should the generator use the least rare part that fits? *Why it matters:* without it, 156 combinations of role, class, tier and flavour would be greyed out at spice 1. What the generator rolls on its own never goes above the spice gate either way. *Options:* A) use the least rare part (G5); B) grey the combination out. *Recommendation:* A.
- **FL. Patterns that lean to a flavour.** *Why it matters:* it sets whether, for example, a Soviet card at spice 1 can roll infest-vehicle. *Options:* A) treat a lean like a favoured word-list part: three times as likely and one step more common; B) three times only; C) one step only. *Recommendation:* A.
- **RF. Role fit.** Should a role need a matching tool (an engineer needs a building or capture pattern)? The list in G13 also has two conditions that are new: assault needs medium or heavier armour, and raider needs fast speed with light or no armour. *Why it matters:* without it a card can claim a job it has no tool for. *Options:* A) yes, the list in G13; B) only the word lists' requires. *Recommendation:* A.
- **MU. Where strengths come from.** *Why it matters:* rolled cards show about one strength and one weakness per ability; parts add none, although the plan's example card pairs a fast speed with light armour. *Options:* A) patterns plus damage types now, and fill the word lists' reserved `brings` field later if cards feel thin (a word-list change for step 5); B) fill `brings` now (a word-list change now). *Recommendation:* A.
- **PT. The points method.** Power from each pattern's balance risk, complexity from its readability risk, cost from power. *Why it matters:* it sets every cost band and score on the sample page. *Options:* A) accept as starting values in the rules file, tuned in step 5 and then moved into the reserved `points` fields with your approval; B) set 69 × 3 points by hand now. *Recommendation:* A.
- **AV. Heroes and limited units.** 7B made "hero" an availability, but no odds exist. With the usual rarity odds, about 31% of T2 and T3 cards would be unique at spice 5. *Why it matters:* it sets how many cards are capped or one per team. *Options:* A) fixed weights: open 10, limited 2, unique 1 (about 77%, 15% and 8% where all three are allowed), limited from spice 2, unique from spice 4 and T2; B) always open in step 3b; C) the usual rarity odds. *Recommendation:* A.
- **T3S. A solo T3 card gets 3 keys, not 4.** Decision 1B caps each seat at 3, so only multi-seat T3 cards reach 4. *Why it matters:* T3 solo units are no busier than T2 ones. *Options:* A) keep, as 1B says; B) let a solo seat hold 4 at T3 (a word-list change). *Recommendation:* A.
- **MD. Deploy and siege forms.** The card schema lets a card record a second form for a deploy pattern as well as for transform. This sheet records one only for transform. *Why it matters:* a deployed form does not move, and a card's second form needs a way of moving, so a deploy form needs a new "does not move" term. *Options:* A) transform only in step 3b; a deploy ability is described by its own text; B) deploy forms now (a word-list change). *Recommendation:* A.

## 16. What the check changed

A second agent checked the first draft against the data, the plan and the validator. Of its 75 coded rules, 54 held, 19 held in part and 2 did not; every headline count and all 69 pattern points were reproduced. What changed in this draft:

- **The new card checks moved out of the validator** into a separate checker for rolled cards (P3). As first written they would have rejected the plan's own example card.
- **Hard control** now names the weapons that freeze or stop a target and three more abilities, and asks you about them (HC). A hard-control ability on a toggle can now get a cooldown.
- **The generator's own rolls never go above the spice gate.** The first draft let a rolled role pull uncommon parts onto spice-1 cards.
- **Pattern text that names a real game or unit never goes onto a card** (T-b).
- **Keys:** the wording of the count covers every case, and a second question is raised (K2).
- **Smaller fixes:** dice per field, not per step; drones no longer bail out; a wreck never goes with respawn; the passenger rule fits the patterns that need passengers; who fires the main gun under the rare seat-swap and needs-crew fallbacks.
- **15 name words dropped.**
- **Choices the first draft made silently are now questions** (MD, and parts of HC, RF and AV).

The same agent then checked this revision: 23 of its 26 findings were resolved and 3 in part, and it found 12 new slips in the revised text (3 medium, 9 low). Those 15 points are worked in as well; that last pass was not checked again.

Not redone: the counts of rules and of new numbers in the TL;DR are approximate after this revision. No generator exists yet, so every frequency in this sheet comes from the stated weights, not from rolled cards.

## 17. Values added when the rules were written as data

The rules went into `data/generator/` on 13 November 2026 (P1). Where the sheet gave a range or a rule without odds, the data takes the plainest value, and each such entry carries a `note` in its file. They are starting values like the rest:

- **Equal odds** where the sheet gives none: a hard-control ability's cooldown (medium or long); the number of conditional weapons (2 to 4) and of second-form weapons (0 or 1); the number of passenger seats between the needed minimum and the size's cap; the Soviet flavour's two name templates.
- **Text details:** a control's action text is the part's plain name; the as-target text never repeats a line; the pitch writes the size in lower case and uses "A" or "An" as fits.
- **Readings of this sheet:**
  - the word before the signature noun is a word from the flavour's own name words;
  - the unarmed rule and the sight boost read the primary role;
  - with seat-swap or needs-crew the gunner seat fires the primary weapon;
  - assault's range condition is read on the main weapon only;
  - the cap of five applies to all four matchup lists;
  - the cooldown rule for hard control covers latches as well as stuns, and only stuns are limited to kinds that use a key.
- **Housekeeping:** each file starts with `$schema` and `schema_version`, as the other data files do, and has version 0.1.0 and status draft.

`npm run check:generator` (`scripts/check-generator-data.mjs`) checks the three files against their schema, every id they name, this sheet's counts, the card texts (no real name, no wording shared with the patterns) and that every rule code of sections 2 to 11 has its place in the data (`research/generator/data/coverage.json`).

## 18. Points settled while the checker and the module were built

The checker of P3 is written from this sheet alone, apart from the module. Writing it showed places where the sheet did not say enough. They are settled here, on 13 November 2026; none changes an answer of section 15.

- **What "names a real thing" means (T-b).** A text names a real thing when it holds a whole real name: a name of T-a's list, a franchise, a short form of a game's title, or the word wiki. A name of several words counts when its words are capitalised as in the name. A name of one word counts when it is capitalised in the middle of a sentence; at the start of a sentence it counts only when our own texts never write the word in lower case, or when it has capitals inside it. A plain description of a side, such as "every side", is not a name. Read this way, 108 of the pattern lines that the templates can use fail, 2 more than the first count.
- **The fallback of T-b.** A field with one value (a summary, a reason) takes its neutral sentence. A field with several lines takes the next line that passes and is not on the card yet, and the neutral sentence when there is none.
- **An adaptive weapon** has no damage type, delivery or range of its own; its conditional weapons carry them.
- **The pitch** is cut after the last whole word that fits in 160 characters, with no dots added.
- **Controls.** The signature sits on Q, the first extra ability on R and the next on Shift. An ability that implies a key-bound movement trait sits on Space, as the movement key. A passive or triggered ability has no entry, and neither have conditional weapons or the weapon of a second form.
- **The order of matchup links (N4).** First the links of the abilities, the signature's first. Then the links from parts. In "countered by": the damage types in the word list's order, then the link for fliers, then the aircraft link. In "counters": for the primary weapon and then the secondary, what its damage type is strong against, in the word list's order. A second form's weapon adds no link.
- **On-death outcomes** follow rarity and spice like every rolled part.
- **The name check (T-a)** also reads the weapon names of the researched units, and the titles of the games that the patterns' examples come from.
- **Not on rolled cards today:** the range off-screen (no weapon family leads to it), so its points never apply.

**Settled by the first cross-check** (13 November 2026). The module's cards were run through the separate checker. Where the two read this sheet differently, the reading below now holds, and the side that read it otherwise was changed.

- **Implied patterns (A8).** The implied pattern is on the card, as the signature or as an extra.
- **The number of abilities (A6).** The tier's largest count is a cap, the signature included, also when a role, an implied or required pattern or a lock needs an extra. What does not fit is not offered.
- **A chosen role's tool (G13 with G5).** In this order: a tool as the signature at the spice gate; a tool as an extra at the gate; above the gate, a tool as the signature when one fits by the hard rules; a tool as an extra above the gate.
- **Passenger seats and the spice gate (G5, S6).** Seats have no rarity of their own, but only a pattern brings them (section 7). So the pattern that brings them is the part judged against the gate, and a variant above the card's spice is allowed when the card needs seats and no variant within the spice brings them.
- **Nature (section 7).** The data's order decides: the first entry whose condition holds. An entry is passed over only when the nature word list does not allow that nature for the card's class, so a drone with a creature body stays an uncrewed machine. No other part overrules it: a part that excludes the card's nature is not offered.
- **Counter links from weapons (N4).** Conditional weapons count: what each one's damage type is strong against, in their order, at the place of the adaptive weapon they belong to. A `damage:` link that the card's nature is immune to is dropped from "countered by" wherever it comes from, an ability or a part.
- **Escape lines (HC4, HC7).** A second form's weapon owes its escape line too: for the cryo, emp, psionic and magnetic families, and for a latch delivery.
- **Controls.** An ability on the movement key has one entry on Space, named as the ability is on any other key. A key-bound trait with no key ability behind it keeps an entry of its own, named by the trait. When the signature is passive, a third ability on a key takes Q.
- **The text check (T-b), in detail.** A real name followed by a possessive ending is still that name. In an example's name, the part before a colon, each bracketed part, and each part between commas or semicolons inside brackets are names of their own, also when they are one word. Our own words are not real names in a text: the labels of the word lists, the patterns' names, and the flavour words and class nouns that the pitch writes (EMP is such a label). The weapon names of the researched units are read by the name check only: many are plain words. Short forms are taken from the titles of the example games as well as the researched ones. After a colon or a semicolon a sentence goes on, so a capitalised name there counts as in mid-sentence. Read this way, 208 of the 2,713 distinct pattern lines that a card can show fail the check.
- **The pitch.** When the cut leaves a clause unfinished, the pitch is cut back to the last comma, semicolon, colon or bracket before it, and that mark is dropped. The cut-back never reaches into the opening words before the summary and keeps at least half of the 160 characters; otherwise the pitch ends after the last whole word that fits.
- **Names.** The word in the signature's name is never a word of the card's working name.
- **Own rolls and the spice gate (G5, G16).** A weapon's mount above the gate is never taken on the generator's own roll. A crew model whose gunner could get no weapon within the gate is not offered, unless an input or a lock asks for it.
- **Body-aim weapons** sit on the driver's seat only. The validator asks for this; the aim-models word list says it only in prose (a data problem for step 4).
- **Not on a card today:** what an extra ability does. The card schema has an effect text for the signature only. The sample page reads each extra's summary from the patterns instead.

**Settled when T-c was built in** (22 December 2026).

- **Which lines.** Bracketed names are left out of every line a card shows: summaries, reasons, counterplay and the lines of `player_translation`. Unit words are read in the as-user lines only. Keys are read there and in the variants' summaries (see the review passes, below). In the other lines a key is one that every unit has, such as F to shake off.
- **What tells of a key.** "Press", "pressing", "hold", "tap" or "with", followed by Q, Space or left mouse; the words "the key"; or a line that starts with "Press". E, F, G and X are keys every unit has. A line that says "no key" needs an ability without one. For an extra ability only the sentence shown is read.
- **What says which unit you buy.** A sentence with "you buy a" or "you buy an". The words after "such as" are examples and are not read. Of two entries that overlap, the longer is read ("T2 or T3").
- **What it changed.** 80 of the 208 lines that named a real thing now pass without their brackets, and 128 still fail. On about 5,000 rolled cards none showed the placeholder for its signature any more, and every ability still had a line.
- **The checker's list of real names** lacked the part before a colon in an example's name ("Swarm Host" in "Swarm Host: Spawn Locusts"), which this section asks for. It has it now, and both sides count the same 208 lines.

**Settled by the two review passes** (22 December 2026). Three reviewers read the module and the checker against this sheet and measured a few thousand cards. Where they found a fault or a gap, the reading below holds.

Texts:

- **Real names in short form (T-b).** Our texts are written in sentence case. So a capitalised word in the middle of a sentence of a pattern's line names a real thing, also when no list holds it ("a Yamato blast", "as Gekko's Wingman concusses a defender"). At the start of a sentence, a word of a real name counts when our own texts never write it in lower case. Not names: the abbreviations AI, EMP, HUD and RTS, the tiers T1 to T3, single letters (keys), and the inputs of the layout, such as Space. In the pitch, the word after the colon starts a sentence. The names, the signature's name and the controls are not lines of a pattern; the name check (T-a) reads the first two. This comes on top of the lists of names above. Read this way, 227 of the 2,713 pattern lines name a real thing: 82 pass without the bracket that holds the name, and 145 give way to another line or a neutral sentence.
- **Keys in a variant's summary (T-c).** Some summaries tell of a key too: they start with "Press" or "Tap", or say "the key", "Q", or "on", "press" or "hold" with "a key". They do not when they say "no key" or "by itself". A kind that uses no key is not offered for such a variant while the variant has a kind that uses one. So cloak-on-key is never always on, and a lock that asks for it is refused. In such a summary "Q", "the key" and "a key" become the key the card uses ("On a key, a cold storm" reads "On R, a cold storm"). If an ability without a key has such a summary all the same, the neutral sentence stands in.
- **"The key" (T-c).** After "press", "pressing", "hold", "holding", "tap" or "with", the words "the key" become the key the card uses.
- **An ability without a key (T-c)** first takes the lines that say "no key", and then the others in their order.
- **More words that say what unit you buy (T-c).** "Squad" needs a squad. A sentence with "no gun", "no real weapon", "little or no gun", "little or no weapon" or "unarmed" needs a card without a weapon. One with "as well as a weapon", "modest weapon", "main weapon" or "default weapon" needs a card with one.
- **The pitch's cut.** A clause is finished when a mark or the end of the sentence follows the cut, so a sentence that is too long only by its full stop stays whole without it. A mark right behind the cut counts as the last mark. When the cut goes back to a closing bracket, the bracket stays. When fewer than three words stand between the last mark and the mark before it, the cut goes back to the mark before it (within the same limits). A pitch that is cut never ends on an article, a preposition or a joining word (a, an, the, of, to, from, for, with, without, and, or, but, as, at, in, on, by, after, before, into, onto, over, under, until, while, when, that, which, its, their, your): such words are dropped from the end.

**Settled when the pattern lines were reworded** (22 December 2026, after Mustafa's answer on the sample cards: "look for solutions and fix the text problems"). Many lines were written about a pattern as a whole, and a card is one unit with one variant. On 4,000 random cards, 2,985 had at least one line that spoke of "some versions", named a pattern id, said he or his, kept a note about our sources, or told the unit's own team what the enemy team does. 988 lines in the 69 pattern files are reworded; none of those faults is left.

- **How a line that a card prints is written.** It speaks about this one unit and is true for every variant that can print it. Where that is not possible, it says "can", or the variant gets a line of its own in its `overrides`. It says nothing about the rest of the unit (its weapons, armour, speed, size or cost), because those are rolled apart. It names no pattern id and no version, uses they or it for a player or a unit, and does not start with a team-play label, because the card prints that label itself. The first two teammates lines speak to the unit's own team. `tests/pattern-lines.test.mjs` checks what a test can check of this.
- **Real names stand in one bracket at the end of a line (T-b, T-c).** The bracket is left out on a card, and the rest of the line must stand on its own. Of the 2,719 lines a card can show, 215 name a real thing: 115 pass without their bracket, and 100 give way to the next line of their list. All of those 100 are counterplay or player-translation lines. No matchup reason is a neutral sentence for this cause any more (before: 8 in 100). The counts in the notes above are from before this round.
- **Notes about our sources (T-c).** "Reasoned:" at the start of a line and a bracket that starts with "reasoned" say how sure we are of a fact. They stay in the data, and a card leaves them out.
- **The unit words of T-c** stay in `unit_words` also when no line uses one at the moment.
- **The pitch leaves out "No key:"** (23 December 2026). Three summaries start with it, and behind the pitch's own colon it read badly ("A large Soviet vehicle: No key: the minion ..."). The pitch starts with the next word. The signature's effect keeps the note, because there it tells the player something.

Locks:

- **A lock has the shape of the card's part** and names terms that exist. A lock in another shape, or with an unknown term, is refused at once, in one sentence that names the lock.
- **A locked part keeps the hard rules.** Counts, repeats, the family's damage types, traits and targets, the base's handling, the solo fallback and trait exclusions hold for locked parts as for rolled ones. A lock that breaks one is refused at once. One exception: a locked weapon's range outside its family's list is accepted when a pattern on the card sets that range.
- **Locks that exclude each other** (one ability twice, one role twice, respawn with a wreck) are refused at once, with that reason.
- **A lock that needs a pattern gets one.** An adaptive weapon, conditional weapons, a resource, a second form, passenger seats, and a pattern that a locked ability implies: the generator picks a signature or an extra that brings what the lock needs, above the spice gate when nothing within it does. When no pattern can, the request is refused.
- **Nothing left within the gate.** A lock can rule out every value within the spice gate for a part that has no lock. That part then takes the least rare value that fits (G5, S6). But a part that is rolled freely can also take the place in which a lock could be served from within the gate. So a card whose own abilities stand above the gate, and would not without the locks, is rolled again, up to 20 times. The first card without such an ability is taken; when there is none, the card with the fewest.
- **The needs of a locked signature** count as chosen by you, not as the generator's own roll. So a pattern it implies or requires may stand above the spice gate.
- **Seats follow the crew.** A lock on a weapon or an ability does not hold its seat, and a lock on the body does not hold the number of bodies. The key budget of a seat (K-c) is judged once the crew is known. A body-aim weapon stays on the driver's seat, so a crew that would put it on another seat is not offered.
- **No secondary weapon, by a lock,** means no crew with a gunner.
- **A known gap in T2.** With the extras locked to their own values, a role's need can be met earlier in the order, and a weapon's traits can then come out differently (3 of 1,751 cards). The card is valid. With the roles locked to their own values it can go further: the traits change, and the extra abilities with them (with batch R4's patterns, 6 of 1,778 cards differed, 3 of them in their extras). The card is valid.

Weights and flags:

- **A pattern's weight** when its variants have rarities of their own for the card's class: the best weight among the variants that fit.
- **The off-flavour flag (S4)** also reads a second form's weapon.
- **A need with more than one way out (G2)**, such as crew casualties (a crew of several seats, or passengers), counts as met by any of them. Seats that a pattern on the card brings count.

**Settled about locks** (22 December 2026).

- **A locked extra ability brings its own movement trait (G3, K-d).** A trait on a key, such as the boost of a dash, never comes as a free part. So the step that rolls the movement traits sets the one a locked ability implies. Before this, a lock on a dash as an extra ability gave no card.
- **A locked extra ability that requires a pattern (G4)** gets it as the signature when no other locked extra is that pattern. Before this, a lock on an extra that needs a certain signature was refused, although a card with that signature can hold it. (The two variants it was written for, of overload-past-cap and disguise, went in step 4; the rule stays.)

**Settled when the data version was widened** (22 December 2026, DV A).

- **Real names, not whole units.** From the researched units and games only the names count: unit names, weapon names, factions, titles and franchises. A corrected fact about a unit keeps the data version; a new unit changes it.
- **Not covered:** the kinds of typed links. They stand in the schemas, so they are field rules and not data.

**Settled when the double patterns were listed** (22 December 2026).

- **Whole pairs only.** The list keeps two abilities apart; it takes neither off the cards. With the first one on a card, the other is not offered. A lock on both is refused.
- **For step 4:** whether a pair should become one pattern stays a question of its own. The list merges and renames nothing.

**Settled when K2 A was built in** (22 December 2026).

- **The generator never sets `primary_fire` by itself.** No pattern says that its ability is a weapon, so nothing in the data can decide it. A card gets it when you lock a signature that carries it (or when a card is written by hand, as the plan's example card is). Whether patterns should say it is a question for step 4.
- **Where such a signature sits.** On the primary weapon's button and seat. That button has one entry, named by the signature. Q is then free, and a third ability on a key takes it, as when the signature is passive.
- **A key-bound movement trait** that such a signature implies is on the same button, so it uses no key either.
- **What is refused.** `primary_fire` on a passive or triggered signature, on an extra ability, or on a card without a primary weapon.
- **The example card** now has 1 key, and its complexity by section 10 was 3, which is what the card said (2 since the ratings of step 4).

**Settled when the lines that wording could not solve were done** (25 December 2026, step 4). In a few patterns a shared line was wrong for one twist only. No rule is new: the twist got its own entry in its `overrides`, or its text says what it does.

- **The overload and a controller that holds one victim (A7).** overload-past-cap is about a controller that takes too many. The twist of mind-control that holds one victim at a time (lasting-link) can never do that. The twist that takes only crewless machines (hack-machine) made its card's advice wrong: "attack it with machines, it can't take them". Both excluded the overload for that reason. Later the same day the overload became part of mind-control's own field (auto-capture-field), so the question is gone.
- **A field that moves with the unit is always on.** The twist moving-field of dampen-missile-fire is passive only. Before, it could be rolled as an ability the unit unpacks for.
- **Matchup reasons of their own** for the helper machine, the vehicle that becomes a building, the ping over the whole map, the block on passive abilities, the hack that takes only machines, and five of the six ways to heal from a harmful effect.
- **Texts that say what the twist does.** Weapons that aim by themselves pass the helper machine over, but a player can shoot it, so "kill the companion" is good advice again. The ace driver first takes the vehicle it drives.
- **"Seats" is a unit word (T-c).** A line that sells a unit by its seats goes only on a card with room for passengers. No line uses it now; it is there for lines to come.

**Settled when the odds and the costs were tuned** (25 December 2026, step 5). 4,000 cards were rolled before and after, the same requests each time, and put next to the 140 real units ([odds and costs](research/odds-and-costs.md); `npm run measure` builds that page again).

| On how many cards in 100 | Before | Now | Real units |
|---|---:|---:|---:|
| medium speed | 28 | 48 | 51 |
| fast or very fast | 54 | 32 | 22 |
| very fast, among units with heavy or super-heavy armour | 14 | 2 | 0 |
| main role assault or anti-infantry | 12 | 30 | 39 |
| main role infiltrator or disabler | 19 | 8 | 5 |
| cannon, small arms or blades (a card with two weapons counts for both) | 16 | 31 | 36 |
| guided missiles | 17 | 8 | 6 |
| the most common ability | 10 | 5 | 21 |
| the rarest ability | 0.2 | 0.5 | 0.7 |

- **A direction, not a target.** The real units were picked because they are interesting, so heroes and giants come more often than in the games. The numbers pull in what was clearly off and leave the rest. Prism guns, tiny units and fast units still come more often than in the real games.
- **Why some abilities were everywhere.** A few roles need a tool (G13), and there are few tools: most infiltrators took a disguise, and most supports the resupply. Those roles and those tools both have a lower number now.
- **Spice still counts.** At spice 1, 68 of the 92 abilities came up in 800 cards, all from common parts, and no hovercraft, drone or hero. At spice 5 all 92 came up, with 39 hovercraft or drones and 10 heroes in 100 cards.
- **The workshop comes on top (W8).** Its parts make a unit dearer. The bands here are those of the card before that.
- **Speed is rolled before armour.** So the table looks at the size when it rolls the speed, and at the speed when it rolls the armour.

**Settled when the parts got their lines** (25 December 2026, step 5).

- **Longer lists.** On the same 1,500 cards, the abilities alone gave 2.1 strengths and 2.2 weaknesses on average. With the parts it is 3.4 and 4.0. The real units have 4.0 and 3.6. Strengths stay a little behind, because some parts have only a weakness.
- **One strength never stands alone.** Every part that is good at something is also bad at something, so rule M3 holds for the parts too.
- **The draw has dice of its own** (`matchups`). It moves no other field: the parts of a card, its name and its texts stay what they were.
- **Flak and buildings (N4).** An explosive is strong against buildings, but flak cannot hit them. Of 36 cards with flak, 22 said that they counter buildings. Now 10 do, each because of an ability or another weapon.

## 19. The workshop

What is fitted on a rolled card, so that a unit is more than a gun on a body. Approved by Mustafa on 23 December 2026, after he had read a first version and asked for choices instead of fixed rules ("makes it more sandboxy and enables creativity"). The numbers are in `data/workshop/rules.json`, the parts in `parts.json` and the sentences in `words.json`; the card keeps the result in `build`. How it works in more detail: [docs/workshop-rules.md](workshop-rules.md).

- **W1** A card has at most two weapons with their own button (`armament`). Guns beyond those come from the workshop. Each one shoots by itself, by the rule in its text, or along with the fire button when the player wants that.
- **W2** Everything in this section that has a default is a choice of the player. The defaults hold when nobody chooses.
- **W3** A unit gets 0 to 8 parts, 5 by default. Each place holds one, and the inside two. Any place may stay empty.
- **W4** The player asks for 0 to 4 extra guns. By default an armed unit gets one from 4 parts, a second from 6 and a third from 8. Infantry gets one from 5 and two from 8. By default all of them shoot by themselves.
- **W5** How much the parts match: not at all, some of them (default), or as well as they can. A pick that looks at the match goes to the part that helps, or is helped by, most of the unit's other parts, plus luck. In the default half of the picks look, and the generator takes the best of 3 cards on one seed. With "as well as they can" all picks look, and it takes the best of 6 cards.
- **W6** A rule-breaker comes at spice 3 in 40 of 100 units, at 4 in 70 and at 5 always. The player may pick one at any spice, or take it off.
- **W7** A part costs three things, each written on it: `price`, the per cent added to the unit's price; `speed`, the per cent taken off its speed; and `drawback`, what goes wrong in a fight. A way to fire has only a drawback. The per cents of all parts are added up.
- **W8** The cost band goes up by one from 35% on top, and by two from 55%. The power hint of the whole unit is the card's own, plus one for two extra guns, one for every four parts and one for a rule-breaker, at most 10. Starting values.
- **W9** The same request gives the same unit. Every choice, and every part that was picked, kept, swapped or taken off, is part of the request.
- **W10** A part suits the unit's class, body and what it moves on. Tracks go on tracks and wings on wings, and a beast gets no boots, hatches or belts.
- **W11** A name says nothing wrong about its unit. Words that do are drawn again from the approved name lists (`names` in `data/workshop/words.json`).
- **W12** The texts of the workshop are our own ideas. They name no real thing (T-b) and need no source.

## 20. Remix

You pick two or three things from the research, and the generator blends them into one new unit: the body of one, the main weapon of another, an ability of the third. The plan asks for it (P2.3) and so does the brief (B3). NEW, built on 25 December 2026 as a part of step 5. The three numbers are in `defaults.remix` of `rules.json`.

- **RM1 The sources.** A remix has two or three sources. Each is a researched unit (`unit:`) or a pattern (`pattern:`), and none stands in it twice. In: R (`sources`).
- **RM2 What a source can give.** A unit can give three things: its body (its class, what it moves on and its body plan), its main weapon (the weapon family), and one of its abilities. A pattern gives one thing: itself, as an ability. Only one source gives the body and only one the main weapon; every source may give an ability. What no card can have is never given, such as a ship's class or a pattern that is not rolled. In: code.
- **RM3 What a source gives is set.** It counts as a part that you chose (G5): every hard rule holds, but rarity and the spice gate do not. The class, tier and all other steps then offer only what goes with it. An ability that a source gives is the signature when it can be one, otherwise an extra ability. When an ability makes the main weapon adaptive (A10), another weapon of the card has the family that a source gives. In: code.
- **RM4 The rest is favoured.** Everything else that the sources have is 5 times as likely: their classes, tiers, roles, sizes, speeds, armour, sensors, crews, other weapons and other abilities. That changes the odds only. The spice gate and all other rules stay. In: R (`favoured_times`).
- **RM5 Who gives what.** You can say it for each source. If you do not, the seed's dice do. Every source gives at least one thing. Divisions in which the body, the main weapon and an ability all come from the sources go first. Each division gets 20 attempts (G7), and one that no card can hold is passed over. If none works, the generator says which source could not give what, and why. In: R (`attempts_per_deal`).
- **RM6 With the other choices, and on the card.** A remix works together with every input, lock and switch. What you choose or lock wins: a division that goes against it is passed over. The card keeps its sources in `remix_of` and what each of them gave in `remix_parts`. Its name and its texts never name a source (T-a, T-b). In: CS, code.

**Measured** on 1,192 remixes of random sources, at every spice:

| Sources | Give a card | Body, main weapon and ability all from the sources |
|---|---|---|
| two units | 100% | 94% |
| three units | 100% | 98% |
| a unit and a pattern | 100% | 74% |
| two units and a pattern | 99.5% | 96% |
| a unit and two patterns | 96.5% | 76% |
| two patterns | 96% | none: patterns give abilities only |

Most cards come on the first attempt. What does not blend is mostly two abilities that never go together (A7, A11), or that need different classes. The more you fix, the less fits. With one input chosen as well, 96% give a card. When you say what a source gives, 94% do, and with both 80%. The separate checker read 5,593 remixed cards and found no rule broken.

## What comes next

1. The rules as data (P1), the key count (P2) and the card schema line (P4).
2. Done on 13 November 2026: the module in `src/core/`, the command that rolls cards (`npm run roll`), the cross-check with the separate checker (`npm run cross-check`) and a first page of sample cards ([docs/cards.md](cards.md)), which Mustafa sees before the review passes.
3. Done on 22 December 2026, after his answers: the card property for K2 A, the list of patterns that are one mechanic under two names (it can name variants), and the wider data version (DV A); and rule T-c, a line fits its card.
4. Done on 22 December 2026: the two review passes ([research/generator/review.md](../research/generator/review.md)) and their fixes.
5. Done on 22 December 2026, after his answer on the sample cards: the pattern lines reworded so that they read right on a card about one unit (section 18).
6. Done on 23 December 2026: the workshop (section 19), with the card schema's `build`.
7. Done on 25 December 2026, after batch R4 and the rule-fix round (the plan's step 4): double patterns are merged, all patterns are rated side by side, and the counts and the points table here are up to date ([research/consolidation/README.md](../research/consolidation/README.md)). Mustafa approved it the same day. No rule changed. Of the four questions of rule at the end of the review record, he answered three with yes, build it; the fourth stays as it is.
8. Built on 25 December 2026: those three rules, in A5 (only the driver has the keys that move the unit), A9 ("Ground and air" has one form that flies) and N5 (never on both lists). Mustafa approved the exact words the same day. Generator version 0.4.0: the same request can give another card than before.
9. Built on 25 December 2026, the first part of the plan's step 5: the odds table (S8) and the cost points (B3), both tuned on the 140 real units, with a page that measures them ([odds and costs](research/odds-and-costs.md)). Generator version 0.5.0.
10. Built on 25 December 2026, the second part of the plan's step 5: remix (section 20). A roll without a remix gives the same card as before.
11. Fixed on 27 December 2026, with batch R5: in a remix, what an ability from a source needs may stand above the spice gate too (RM3, G5). Generator version 0.5.1.
