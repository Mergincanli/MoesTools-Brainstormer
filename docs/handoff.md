# Handoff: continuing Unit Forge in a new session

Written on 10 November 2026, when the project moved from the session that ran it from 17 October to a new account. Read this first, then [CLAUDE.md](../CLAUDE.md) and the [research runbook](research-runbook.md). Updated on 11 November 2026: the phases that were open then are done, the saved work in progress (`research/handoff/`) has been used and deleted, and Mustafa approved pull request #6 (section 4). Updated on 12 November 2026: pull requests #7 and #8 are merged, batch R4 is parked after its prep, and the next work is a first generator, the plan's step 3b (section 3, "What is left", and section 4). Updated on 13 November 2026: pull request #9 is merged, and Mustafa approved the generator's rule sheet ([docs/generator-rules.md](generator-rules.md)), so the build has started. Updated on 22 December 2026: he let the paused step 3b go on; it is finished and merged with pull request #10 (section 3, "What is left", item 2, and section 4). Updated on 23 December 2026: pull request #11 is merged, and Mustafa answered the questions of R4's prep; R4 stays parked (section 4). The same evening: pull request #12 is merged, and the parts workshop was built on his wish for richer units (section 4, "Decided on 23 December 2026", items 4 and 5). Updated on 24 December 2026: batch R4 is researched, and Mustafa approved its merge with pull request #15 (section 3, "What is left", item 3, and section 4). Updated on 25 December 2026: the rule-fix round and plan step 4, the pattern cleanup, are done (pull requests #16 to #18; section 4). Updated on 30 December 2026: seven more games are in, and the rule round after them made word lists 1.4.0 (pull requests #24 to #28; sections 1 and 4). The same evening he took change 1 of that round back (word lists 1.4.1; section 4).

## TL;DR

- **The project:** Unit Forge, a tool for Mustafa that turns a researched database of real RTS and shooter units into original unit concepts for his game, Shamble Frontlines. The brief is [docs/brief.md](brief.md) and the plan is [docs/proposal.md](proposal.md).
- **Where it stands (26 December 2026):** the first generator, the plan's step 3b, is finished: it rolls complete concept cards by the approved rule sheet ([docs/generator-rules.md](generator-rules.md)), a separate checker judges them, two review passes are done and their fixes are in, and a page of sample cards exists ([docs/cards.md](cards.md)). Pull request #10 brought it to `main`, with Mustafa's approval of 22 December 2026. After that the pattern lines were reworded, so that they read right on a card about one unit (pull request #11, from the same branch, `claude/project-thread-8av437`). Pull requests #12 (his answers for R4), #13 (the parts workshop) and #14 (R4's prep, and the workshop as official rules) followed. **Batch R4 is researched, checked and reviewed (24 December 2026).** It started on his word ("continue with R4 full steam ahead"). Two threads researched side by side. Its 85 units and 27 patterns came with pull request #15, which he approved the same day. The report is [research/r4/README.md](../research/r4/README.md). **The rule-fix round for R3 and R4 is in** (pull request #16, approved on 25 December 2026): word lists 1.2.0. **Plan step 4, the pattern cleanup, is in too** (pull request #18, approved the same day): 93 patterns with new scores, the coverage report and the top 30. Three small rules for cards followed (pull request #19). **Plan step 5, the full generator, is in** (pull request #20, approved on 26 December 2026): remix, tuned odds and prices, what each part is good and bad at, and word lists 1.3.0. **Plan step 6, the app, is built** (pull request #21, 26 December 2026; section 8). It was redesigned the same day, after his choice between two mockups. It is merged and live since that evening. Next came motion and a test range in 3D, on his "Yes" of the same evening (section 8). **Seven more games are in** (27 December 2026, pull requests #24 to #27): 210 units and 119 patterns. **The rule round after them is in too** (pull request #28, approved on 30 December 2026): word lists 1.4.0.
- **Batch R3** (Command & Conquer: Generals with Zero Hour, Tempest Rising, Iron Harvest), in plan step 3, the research run, is done.
  - All 27 R3 units are coded, checked and in `data/units/` (commit 6c817f1).
  - The merge pass, the patterns, the checker, the rule problems, the report, the final review and the claims check followed on 10 and 11 November (section 3). The report is [research/r3/README.md](../research/r3/README.md).
  - R3 is finished. Mustafa approved its pull request on 11 November 2026. R4 started on 23 December 2026, on his word.
- **Batch R3 was on one branch, `claude/quirky-cray-tih1w4`, in [pull request #6](https://github.com/Mergincanli/Unitforge/pull/6).** That pull request also holds Mustafa's plan change of 24 October. He approved the plan change, the wording change in `schemas/game.schema.json` and the merge on 11 November 2026 (section 4). It is merged with a merge commit that records his approval.
- **First thing to do in the new session:** section 7.

## 1. What the project is

- **Brief:** [docs/brief.md](brief.md) is Mustafa's original brief, as he wrote it.
  - The tool breaks real units into building blocks (class, mobility, body, weapons, crew, abilities, counters) and recombines them into concept cards.
  - The game it serves is a browser team shooter with a top-down camera, where each player buys and *becomes* one unit. So every mechanic must be translated into how it plays for one player.
- **Plan:** [docs/proposal.md](proposal.md), section 2. It has six steps:

  | Step | What | Status |
  |---|---|---|
  | 1 | Foundations: tooling, CI, games registry, pattern registry | done |
  | 2 | Calibration pilot: word lists 1.0 | done |
  | 3 | Research run: batches R1, R3, R4 | done: R1, R3 and R4 (R4 with pull request #15, 24 December 2026) |
  | 4 | Pattern consolidation: merge duplicates, coverage report, top-30 list | done on 25 December 2026, approved by Mustafa, pull request #18 ([research/consolidation/README.md](../research/consolidation/README.md)) |
  | 3b | A first generator on R1's and R3's data, before R4 (plan change of 12 November 2026) | done on 22 December 2026 (pull request #10) |
  | 5 | Generator (TypeScript, seeded rolls): the first one, extended to all the data | done on 26 December 2026, approved by Mustafa, pull request #20 |
  | 6 | App (GitHub Pages) | built on 26 December 2026 (pull request #21): Forge, Library and Board, in the look he chose, with 3D drawings. Waiting for Mustafa's yes, and for GitHub Pages to be switched on (section 8) |

- **Plan change of 24 October 2026** (Mustafa):
  - R3 now, then a new R4: StarCraft II (Legacy of the Void only), Halo Wars, Halo Wars 2, Planetary Annihilation: TITANS, MechWarrior/BattleTech. On 11 November 2026 he changed the StarCraft II scope: multiplayer only, and every unit of the three races except the workers, about 50 (section 4).
  - Then one rule-fix round for R3's and R4's rule problems (his answer 3A), then steps 4 to 6.
  - R2 (Tiberian Dawn, Tiberian Sun, Tiberium Wars, Renegade) was paused with its prep kept in [research/r2/](../research/r2/README.md). Fourteen other games were shelved until after the app.
- **More games, 26 December 2026** (Mustafa, after the app was built): R2 goes on with Tiberian Dawn, Command & Conquer 4, then Renegade, then Kane's Wrath (as the entry `cnc3`, with no separate Tiberium Wars). Tiberian Sun stays paused. All four are done: Tiberian Dawn and Command & Conquer 4 with 19 units and ten patterns ([report](../research/r2/README.md)), and Renegade and Kane's Wrath with 22 units and four patterns ([report](../research/r2/README-2.md)). The rule questions wait in [rule-problems.md](../research/r2/rule-problems.md) and [rule-problems-2.md](../research/r2/rule-problems-2.md). Batch R5, which ran beside it, brought Supreme Commander, Dawn of War (as Soulstorm 1.2) and Universe at War: 29 units and twelve patterns ([report](../research/r5/README.md)). Its rule questions are in [its own list](../research/r5/rule-problems.md); it and the first list of R2 use some of the same numbers, so name the batch with the number. All three lists were settled together in the rule round of 30 December 2026 ([list](../research/r5/rule-fix/README.md)).
- **Merged to `main` so far:**
  - the proposal;
  - step 1;
  - step 2;
  - batch R1 (Red Alert 1, 2 and 3; pull request #4);
  - the rule-fix round after R1, which made word lists 1.1.0 (pull request #5);
  - batch R3, with the plan change of 24 October 2026 (pull request #6);
  - the status lines after R3's merge, the games registry's status and the StarCraft II plan change of 11 November 2026 (pull request #7);
  - the first generator, the parts workshop and R4's prep (pull requests #10 to #14);
  - batch R4 (pull request #15);
  - the rule-fix round after R4, which made word lists 1.2.0 (pull request #16);
  - the coverage report (pull request #17) and the pattern cleanup of step 4 (pull request #18);
  - three small card rules (pull request #19);
  - the full generator of step 5, with word lists 1.3.0 (pull request #20);
  - the app of step 6, and motion with the 3D test range (pull requests #21 and #22);
  - batches R2 and R5, seven games (pull requests #24 to #26), and 16 more look-alike pairs (pull request #27);
  - the rule round after them, which made word lists 1.4.0 (pull request #28), and the return of its change 1, which made them 1.4.1.

## 2. The commits on pull request #6

| Commit | What |
|---|---|
| 8366649 | Plan change of 24 October 2026 (proposal, runbook, README, games registry buckets) |
| 489ba33 | Copy-check drops web addresses in JSON notes |
| 5b2dd46 | R2 paused: the prep of three games kept |
| 9340fde | R3 prep: game notes, registry edits, trim (27 units) |
| 48629b8 | R3 opening check, and night decisions N1 to N4 |
| a9cd648, 2ccc323, 2870003, bcdfa81 | R3 fill: 13 jobs, 25 units, and the fill hesitations |
| 6c817f1 | R3 merge pass step 1: the 27 units into `data/units/` |
| 71d7e67 | Handoff: this file, the brief and CLAUDE.md |
| 527724f, 3618824 | R3 merge pass, steps 2 and 3: the consistency check and its fixes |
| 9b65b5e | Runbook: commit messages carry no model name |
| ef2460e | R3 patterns: 33 proposed pattern files and the units' links |
| 8e1746f, 9ce1f96, 6556887 | R3 checker: the seed, the 23 confirmed fixes, the record |
| e05e5c4 | R3 rule problems (18 settled) and the report |
| 7142f5c | Handoff updated; the saved work in progress deleted |
| bc3d69a, 43f6abb | R3 final review: the 40 confirmed findings fixed, and the findings recorded |
| a199319, 9fe2a4e, c04f1a1 | R3 follow-up check: 9 fixes, its record, and the report's copy-check figures |
| 4920f1a, 1e6a63d | R3 claims check: the 11 confirmed findings fixed |
| 8217585, 50f85f5 | R3 recheck: its 5 fixes, and 16 rewordings from the comparison with the rendered wiki pages |
| f9f4a18, 51d6c62 | R3 second recheck: its 3 fixes; the report names the commit the copy-check ran on; this file updated |
| the last commit before the merge | Mustafa's approval and answers of 11 November 2026 recorded (this file and the review record) |

CI runs four check jobs on every push; it was green on each head it has finished on. `npm run check:merge` passes, with 305 of 305 tests.

## 3. Batch R3 in detail

**Units (9 per game):**
- **Generals:** Jarmen Kell, Battle Bus, Technical, Overlord, Red Guard, Hacker, Aurora Bomber, Sentry Drone, Combat Chinook.
- **Tempest Rising:** Drone Operator, Sentinel, Shieldmaiden, Line Officer, Voltaic Tank, Tempest Sphere, Enlightened, Thunderhead, Vimana.
- **Iron Harvest:** Anna Kos and Wojtek, Mocny, Grimbart, Kaiser, Olga Morozova and Changa, Nakovalnya, William Mason, Stark, Engineer squad.

**The record so far** ([research/r3/](../research/r3/)):
- `prep/`: the trim and the editors' changes;
- `opening/`:
  - the opening check (54 of the 56 measured fields reached 80% agreement);
  - the drafted fixes for its two splits (`splits.json`);
  - the reconciled entries;
- `fill/`: one folder per job (unit file and report) and `hesitations.md`, with 416 hesitations, 90 gaps and 128 unclear rules.

**Night decisions taken on 27 October**, which are notes only and reversible, in `research/registry-notes/games-r3.md`:
- **N1:** an Iron Harvest "(Ability)" slot that a mode adds as a standing weapon is coded as a weapon (the Kaiser's rockets).
- **N2:** the extra or missing buttons of a Generals general's version go in `tier.basis`.
- **N3:** a walker on many legs with a fixed main gun is `spider-frame` (the Kaiser, the Mocny, the Stark). It is a tie-break in the word list since 1.2.0.
- **N4:** confidence keeps the current practice, and every contradiction between pages is logged.

**Done since the handoff, in runbook order:**

1. **Merge pass, steps 2 and 3** (527724f, 3618824): four finders and their skeptics, 33 of 37 findings confirmed and fixed. Record: `research/r3/merge/`.
2. **Patterns** (ef2460e): 33 proposed pattern files, 16 of them new ids, each checked by a skeptic; the units link them. Record: `research/r3/patterns/`.
3. **Checker** (8e1746f, 9ce1f96, 6556887): seed `r3-2026-11-11`; every game passes; 23 confirmed fields fixed. Record: `research/r3/checker/`.
4. **Rule problems and report** (e05e5c4): `research/r3/rule-problems.md` and `research/r3/README.md`.
5. **Final review** (bc3d69a, 43f6abb): 48 findings, 40 confirmed, 8 answered. A follow-up check on the fixes confirmed 10 more. All are fixed but one, a line of the plan that waits for Mustafa (pull request #6, item 2). The copy-check now reads Steam news posts. Record: `research/r3/review/` and the report's "Copied wording".
6. **Claims check and rechecks** (4920f1a, 8217585, f9f4a18): the claims check recomputed 147 claims of the report and the pull-request description and raised 11 findings. A recheck of the changed sentences raised 5, and a second recheck 3. Skeptics confirmed all of them, and all are fixed. The description is posted on pull request #6. Record: `research/r3/review/findings.json`, under `follow_ups`.
7. **Comparison with the rendered wiki pages** (8217585): the copy-check reads a wiki page's source text, so it does not see text that a template kept on another page draws in, such as an ability box. A one-off script fetched the rendered version of all 982 wiki pages in the cache, and the unchanged copy-check compared the data, the record and the notes with them. It found 16 shared runs of six or seven words; all are reworded, text only. The report's "Copied wording" describes it as part 4.

**What is left:**

1. **Nothing for R3.** Pull request #6 is approved and merged (runbook section 9).
2. **The first generator, the plan's step 3b** (Mustafa's plan change of 12 November 2026; the plan's sections 2.1 and 2.2 have the text). It is built on the 55 units and 69 proposed patterns of R1 and R3, before R4. The order of the work: the rule sheet; a check for patterns that are one mechanic under two names (such a pair is marked so that no card gets both; nothing is merged or renamed); the rules as data under `data/generator/`; the module in `src/core/` with its tests; a command that rolls cards, and a page of sample cards (`docs/cards.md`). His conditions of 12 November 2026:
   1. **The rule sheet comes before any code.** It states every rule the generator applies and every number it uses, for his approval.
   2. **A new schema file or a word-list change:** show him the wording too, and wait for his approval.
   3. **A first page of sample cards** as soon as the module rolls valid cards, before the review passes.
   How it went:
   - **Done:** the rule sheet (approved); the rules as data (`data/generator/`, approval P1); the key count in the validator (P2); the card schema line (P4); the separate checker `scripts/check-cards.mjs` (P3); the module `src/core/` in four build jobs and two fix rounds; `npm run roll`; `npm run cards` and `docs/cards.md`; `npm run cross-check`. The cross-check with random requests passed: 10,000 rolls gave 9,943 cards and none failed the checker or the validator. Section 18 of the rule sheet lists every reading that was settled on the way.
   - **Paused by Mustafa on 13 November 2026, resumed by him on 22 December 2026,** on branch `claude/project-thread-8av437`, which starts from the last commit of `claude/quirky-cray-tih1w4`. The decisions with their exact wording are in [research/generator/open-decisions.md](../research/generator/open-decisions.md); the running record is [research/generator/log.md](../research/generator/log.md).
   - **Built in on 22 December 2026:** the card property `primary_fire` (K2 A); the list of patterns that are one mechanic under two names, 35 pairs, with entries that can name variants; the wider data version (DV A); rule T-c, a line fits its card; and the fix of two faults with locked extra abilities.
   - **Done after that, in his order (22 December 2026):**
     - Draft pull request #10. GitHub's checks pass on Windows and Linux, with Node 22 and 24.
     - The cross-check over every combination of inputs (`t4`): 190,400 rolls, 187,200 cards, none with a problem. The other 3,200 are the role transport on infantry or a drone, which the word lists rule out.
     - Two review passes: 38 findings, all confirmed; 35 fixed, 2 for step 4, 1 a known gap. Record: [research/generator/review.md](../research/generator/review.md).
     - `t4` again after the fixes: the same counts, none with a problem. The new cross-check of cards with locked parts (`t6`) passes too.
   - **Then stop.** R4 waits for his word.
   4. **The stop rule:** report the tokens after the rule sheet and after the first build job, and stop to ask him above one and a half times the estimate. The estimate given to him on 11 November 2026, in million tokens: the rule sheet with the points 1.5 to 2.5; the check for double patterns 1.5 to 2.5; the module 5.5 to 8, in four build jobs; a separate card checker and the big roll tests 1.5 to 2.5; text templates and name words 1 to 1.5; review in two passes and fixes 2 to 3; the roll command and the sample page 0.3 to 0.5; the session's own work 3 to 5; about 16 to 25 in all. About 4 to 7 of that comes back after R4 and the rule-fix round (rules and points for the new patterns, tests on the bigger data, tuning, a re-check of R4's prep).
3. **R4** (StarCraft II: Legacy of the Void, Halo Wars, Halo Wars 2, Planetary Annihilation: TITANS, MechWarrior/BattleTech): **done, and merged with pull request #15.** The report, [research/r4/README.md](../research/r4/README.md), has the units, the checks, the decisions and what is left open. Still to do:
   - **The roll page** holds R4's units and patterns since 24 December 2026, and the new rules since the rule-fix round. Its control "Team leader" turns the switch of rule A13 on and locks the leader ability, so each roll is a leader.
   - **The rule-fix round** for R3 and R4 (runbook, section 10). Its input was [research/r4/rule-problems.md](../research/r4/rule-problems.md), which also says what R4 adds to 36 of R3's items, and [research/r3/rule-problems.md](../research/r3/rule-problems.md) for the 47 others. He chose its size on 24 December 2026 (section 4): the 14 items that matter most, the ones the batch left open, and the items that only write down what the units already do. The eight look-alike pairs and the switch for the leader pattern go in too.
   - **The rule-fix round is done** (25 December 2026, pull request #16). Mustafa approved all 93 changes ("Yes, all 93, and merge"). The word lists are at 1.2.0 and the generator is at 0.3.0. The record is [research/r4/rule-fix/README.md](../research/r4/rule-fix/README.md); the items that stayed out, with reasons, are in [left-out.md](../research/r4/rule-fix/left-out.md).
   - **Plan step 4, the pattern consolidation** ([docs/proposal.md](proposal.md), section 2.1), is done (25 December 2026, pull request #18, which holds #17 too). Mustafa approved it: "Yes, all of it, and merge". 58 possible doubles are judged: 25 versions go, 12 move, 3 patterns are merged into another and 18 stay. All patterns are rated again, side by side. The [coverage report](research/coverage.md) and the [top 30](research/top-30-patterns.md) are pages that the data builds. The record and the list he approved: [research/consolidation/README.md](../research/consolidation/README.md). A merged pattern keeps its file, with `status: "merged"` and `merged_into`; the generator, the pages and the counts leave it out.
   - **Plan step 5, the full generator,** is done (26 December 2026, pull request #20). It has three parts, all in the rule sheet:
     - **Odds and prices** (S8 and section 10). `npm run measure` rolls cards and puts them next to the real units; the page is [docs/research/odds-and-costs.md](research/odds-and-costs.md). Run it again after a change to an odd or a cost point.
     - **Remix** (section 20, `src/core/remix.ts`): `npm run roll -- --remix "unit:<id>=body+weapon,pattern:<id>"`. `npm run cross-check -- remix` judges random remixes.
     - **Good and bad points of the parts** (M5, M6, `brings` in the word lists, `src/core/part-lines.ts`), and `src/core/hints.ts`, which gives the balance hints and every flag for any card, also one that a person changed. The app will need that one.
     - Seen and left alone: the workshop's price steps (W8) make most T3 units "very high", and unarmed units are 4 in 100 cards against 17 in 100 real units.
   - **Done on 24 December 2026,** in the pull request of the rule-fix round: the eight look-alike pairs, and the sentence about the team. A card no longer says that a unit does nothing for its team when one of its abilities helps teammates (`helps_team` in `data/workshop/words.json`).

**Known and left alone:** `npm run copy-check -- --offline --also data/units` finds coincidental six-word runs in R1's units (13 on 11 November 2026; the count depends on the cache), against pages that other records cite or name, most of them cited by R1's own pattern files, such as "while it is in the air" (Halopedia's Plasma grenade page, cited by throw-explosive). None is a page those units cite, and none is in R3's units.

## 4. Mustafa's decisions of 11 November 2026, and what still waits

**Decided on 11 November 2026:**

1. **Pull request #6:** he approved the plan change of 24 October 2026, the wording change in `schemas/game.schema.json` (no rule changes) and the merge. The merge commit message records it.
2. **StarCraft II:** every Legacy of the Void multiplayer unit except the three workers, about 50; multiplayer only. He approved the new plan lines (the StarCraft II sentence and the size target, now about 140 units before the generator) and the registry line. In the fill, StarCraft II is coded one race at a time, with a report after the first race (section 3, "What is left").
3. **The copy-check and rendered pages:** option A, as the first step of R4's prep, with tests. It passes only when the StarCraft wiki plant test flags 5 of 5. The plant test goes into the repository as a script that can be run again.
4. **The line for the agent briefs:** approved, with his wording (section 3, "What is left").
5. **The night shift:** leave it off.
6. **R4:** not until he says so.
7. **The games registry's `status`:** the six games of R1 and R3 say `done`, and the schema describes the field. He approved that wording change in `schemas/`.
8. **Liquipedia:** before any fill, a report on how it will be read within its terms (section 3, "What is left").
9. **Models for the agents** (replaced on 22 December 2026, below): the session itself may run on the most capable model. Every work agent runs on the family below it, at the highest effort. Set the model on every agent call, so that no agent takes the session's model. Model names are not written in files: if in doubt, ask him.

**Decided late on 11 November and on 12 November 2026:**

1. **Pull request #7** (two status lines, the games registry's `status`, the StarCraft II plan lines): merged late on 11 November, on his answer "Merge #7, then push".
2. **R4 stopped after its prep** ("Do not start R4", 11 November). He asked for a plan change to be proposed: a first generator before R4.
3. **Pull request #8** (the tool work of R4's prep): merged on 12 November, on his word.
4. **The first generator, the plan's step 3b:** approved on 12 November with the plan lines as shown to him, and with four conditions (section 3, "What is left", item 2).
5. **R4's prep record** is kept under `research/r4/prep/`. The games registry and the notes file stay untouched until R4 resumes.

**Decided on 13 November 2026:**

1. **Pull request #9** (the plan lines for the first generator, and R4's parked prep record): merged on his word.
2. **The rule sheet** ([docs/generator-rules.md](generator-rules.md)), which he saw after a second agent had checked it twice:
   - P1, P3 and P4 approved "with the wording in section 13 of the rule sheet": a new schema with three data files under `data/generator/`; a new, separate checker for rolled cards; one line of wording in the card schema.
   - P2 approved with its sentence: "A key-bound mobility trait and the ability that implies it are one button and count as one key."
   - Each approval is recorded in its commit message, as he asked.
   - All eleven questions answered A: K1, K2, HC, SP, FL, RF, MU, PT, AV, T3S, MD.
3. **K2 A needs a fifth approval.** It adds a new property to the card schema (`primary_fire`) and changes the example card's key count. He sees its exact wording first; until he approves it, a signature fired with primary fire is counted as a key, as before.
4. **HC A is an exception to his decision 5B,** and he asked for that to be said, with the date, where the rule is written. It is in the rule sheet's section 6 and in the hard-control part of `data/generator/rules.json`.
5. **His reminder:** a first page of sample cards as soon as the module rolls valid cards, before the review passes.

**Decided on 22 December 2026:**

1. **Step 3b goes on,** in the order of section 3, "What is left", item 2, and is merged to `main` at the end. R4 does not start before he says so.
2. **K2-WORDING:** approved as written. This is the fifth approval that K2 A needed (above).
3. **DUP-LIST:** B, the pairs that are the same mechanic and those that are mostly a repeat. **DUP-WORDING:** approved as written.
4. **DV:** A, approved with the line as written.
5. **TEXT-FIT:** A, all three fixes for card texts that do not fit their card (rule T-c), with the schema line as worded in the proposal.
6. **The merge of pull request #10** to `main`, after the checks, the reviews and the report.

**Decided late on 22 December 2026** (his answers to the questions on the status page):

1. **The sample cards:** "look for solutions and fix the text problems". Done: 988 pattern lines reworded (rule sheet, section 18; [research/generator/log.md](../research/generator/log.md)).
2. **Already in pull request #10 as he now says it:** main-gun signatures (yes), all the pairs of twin patterns blocked, single variants in that list (approved), and real unit names covered by the data stamp ("sure").
3. **Real names on hover:** a card may show its real units and examples as a layer that appears only when you hover over it. Read as a wish for the app, step 6 (plan, section 2.4). It fits the rule that real names never stand in a card's text: the app shows them beside the card, never in it, and leaves them out of every export. The data is there: a card keeps the ids of its real units in `inspiration.source_units`, and many pattern lines end with their real example in a bracket that the generator leaves out.
4. **The agents from now on:** two model families, the strong one at extra-high effort and the smaller one at high and extra-high effort, and about 50% more agents than usual. This replaces item 9 of 11 November. How to split the work: runbook, "Where things are". His rule of at most two workflows at once stands. The token estimate for R4 was made for the old setup: give him a new one before R4 starts.

**Decided on 23 December 2026:**

1. **The merge of pull request #11,** after a copy-check on a machine that can reach the wikis.
2. **The nine open points of R4's prep.** Each answer, how it is read and what is left to do: `research/r4/prep/README.md`, section 8. In short: Liquipedia slowly through its API; StarCraft II's version line changed now; both Halo Wars games with their leaders as subfactions; no orbital units; 'Mechs by the rules as written; handholds count as six seats; an agent tries the Master Unit List once.
3. **A page to roll cards on.** He asked why the first generator was ready but not usable. It was only a command, so he got a private page that runs `src/core/` in the browser. It is a try-out, not the app of step 6, and it is not part of this repository. A change to `src/core/` or `data/` reaches it only when it is built again.
4. **The merge of pull request #12,** when its copy-check was clean ("Merge when the check passes"). It was, for all the text the pull request adds. The three six-word runs it found in older prep notes are reworded since.
5. **Richer units.** He tried the page: "Idk why this feels cheap ... when I do tank and then 4 are parts: it only creates tanks with 2 weapon parts and such", and asked to be ambitious with it. So there is a parts workshop on top of the generator ([docs/workshop-rules.md](workshop-rules.md)): ways to fire, extra guns that shoot by themselves, gear, rule-breakers, and parts that are picked because they work together. The approved rule sheet, the word lists and the schemas are not touched. The page has a test range where he drives the unit. **Merged** with pull request #13 on his choice "Merge, then make it the official rules". He then read the rules in plain words and changed them: extra guns on or off and how many shoot by themselves, any number of parts, parts that need not match, an exact cost for each part, and names that suit the unit. That is built, and the wording is approved (item 8).
6. **The unit rules, his remarks of 23 December 2026, 21:01.** He read the proposed rules in plain words and wants them looser: "I like it more when something is modular, makes it more sandboxy and enables creativity (which is the intention of this tool)". The extra guns become an option with a number, the number of parts is free, the parts need not always fit best ("its also exploring posibilities"), each part says exactly what it costs, and names must make sense for the shape. The rest he found fine.
7. **R4 starts:** "Anyway, continue with R4 full steam ahead", and a second research thread next to the first.
8. **The unit rules are official.** He read the exact text for the rule sheet and the card schema and chose "Yes, make them official and merge" (23 December 2026, 21:39 Amsterdam). In: section 19, rule K-h and row 18 of the roll order in [docs/generator-rules.md](generator-rules.md), and `build` with its two definitions in `schemas/concept-card.schema.json` (pull request #14). The word lists and the validator are unchanged. The workshop's files now count for the data version, and the generator's version is 0.2.0, because the same request now gives a whole unit.

**Decided on 24 December 2026** (his answer to pull request #15: "Merge, your advice on all 7 questions"). The advice, question by question:

1. **The merge of pull request #15,** batch R4.
2. **The eight look-alike pairs** of [rule problem 170](../research/r4/rule-problems.md) go into the list of patterns that never share a card (`same_mechanic` in `data/generator/rules.json`).
3. **The rule-fix round stays small:** the 14 items that matter most, the ones the batch left open, and the items that only write down what the units already do. He still sees and approves every rule change before it goes in.
4. **Planetary Annihilation's cost anchor** is the Leveler, as now.
5. **Liquipedia** is left alone. No contact address is named, so ask it for nothing.
6. **The Master Unit List** is left alone too. The nine 'Mechs keep their roles.
7. **`lose-match-on-death`** gets a switch that is off by default. He also chose this on a card of its own ("A switch, off by default"): he turns it on when he wants such units. It needs a small change in the roll command and on the roll page. The roll command has it (`--leader`), and so has the roll page.

**Decided on 25 December 2026** (his answer to pull request #16, on a decision card: "Yes, all 93, and merge"): the 93 rule changes of [research/r4/rule-fix/README.md](../research/r4/rule-fix/README.md) go in as word lists 1.2.0, with the four choices built in as advised: medium vehicles may crush, a unit's button may outrank its gun, the anti-air tag is strict, and the leader control on the roll page gives a leader each time.

**Decided later on 25 December 2026,** on two decision cards:

1. **The pattern cleanup** (pull request #18): "Yes, all of it, and merge". That includes the fold of `stack-to-overload` into `freeze-and-shatter`, and one word taken out of a description in `schemas/generator.schema.json` (rope-drop, a version that is gone).
2. **Three small rules for cards:** "Yes, build all three". "Ground and air" always has one form that flies; no card is strong against and countered by the same thing; only the driver has the keys that move the unit. They are built, in a pull request of their own: rules A5, A9 and N5 of the rule sheet, generator version 0.4.0. He read the exact words for the rule sheet and the schema first, and answered "Yes, these words, and merge" (21:36 Amsterdam). The fourth question (a unit that steals weapons may start with only the stolen one) stays as it is.

**Decided on 26 December 2026,** on a decision card: **the full generator, plan step 5** (pull request #20): "Yes, start it" (25 December, 21:49 Amsterdam), and after the exact words of every new rule, schema line and sentence: "Yes, all of it, and merge" (26 December, 12:42 Amsterdam). Two things differ from what he approved before, and he was told of both: a remix never breaks a rule (the plan said that it shows a warning), and one-of-a-kind units are now more common than limited ones (`counts.availability`; on 13 November it was the other way around).

**Decided on 27 December 2026,** on decision cards:

1. **Batches R2 (part 1) and R5 go into the app** (pull requests #24 and #25): "Yes, put them in", once for each.
2. **The 16 look-alike pairs of batch R5** ([table](../research/r5/patterns/README.md)): "Yes, all 16". They are in `same_mechanic` in `data/generator/rules.json`, so no card holds both halves of a pair.
3. **Renegade and Kane's Wrath go into the app** (pull request #26): "Yes, after Dawn of War".

**Decided on 30 December 2026** (his answer to pull request #28, on a decision card: "Yes, all of them"): the 47 rule changes of [research/r5/rule-fix/README.md](../research/r5/rule-fix/README.md) go in as word lists 1.4.0, with the new shape (floating hull) and the wider disabler job, and into the public app after a full check. They answer 57 of the 83 questions of R2 and R5; the other 26 need no change, and Part 3 of the list says why.

**Decided later on 30 December 2026,** when he saw the 13 units with the new shape in pictures:

1. **Change 1 goes out again** (the body plan `floating-hull`, with its drawing). One shape for the Void Ray, the Mothership, the Warp Prism and ten others made them look the same, and like none of them. He agrees with the other changes.
2. **The drawing of a researched unit stays close to its source.** It need not be a copy, but a player of the game must know it at once, and no two units look alike. Until now a unit in the library was drawn from its class, body, size and guns only. So the models of all 210 units are checked against their games, and he sees new ones before they go live.

**Still open:**

1. The five questions from R3's prep (pull request #6, items 3 to 7). He gave no other answer, so the units stay coded by the recommended answers:
   - the Generals tier map (A, keep it);
   - Generals lasers (A, follow the game's damage types);
   - Purpose lines for generals' versions (A);
   - Tempest Rising's "air control" and "zone control" (A: they name no role; C is done too, it is in the word list since 1.2.0);
   - Iron Harvest's "mech hunter" (B, done: it is in anti-armour since 1.2.0).
2. Taken during the batch, each reversible if he asks: night decisions N1 to N4 (above), the consistency check's fixes, three choices about the new patterns, the Vimana's second roles and 18 settled rule problems. The report's "Decisions" lists them.
3. The rule problems of R3 and R4 that stayed out of the rule-fix round: [research/r4/rule-fix/left-out.md](../research/r4/rule-fix/left-out.md).

## 5. How the work is done

The procedure is [docs/research-runbook.md](research-runbook.md): its sections 1 to 10, the state file and night log, decisions, Git and safety. [CLAUDE.md](../CLAUDE.md) lists the rules that matter most. The ones learned the hard way:

- **Spend limits stop workflows part way.** Each agent keeps progress notes in its workspace (`.progress/`), so a resumed run goes on from them. `resumeFromRunId` works only within the session that launched the run. A new session re-runs the missing agents with the same script and arguments.
- **At most two workflows at once.** Mustafa wants efficient use of tokens. A fill job of two units costs about 0.5 to 1 million tokens; the R3 fill as a whole cost about 11 million. R3 in all cost about 60 million new tokens (new input, cache writes and output): about 40 million measured on 10 and 11 November, the fill's 11 million, and a guess of about 9 million for the prep and the opening check, which were not recorded. The estimate given to Mustafa for R4 with about 86 units is 100 to 135 million.
- **The copy-check finds six-word runs in agent text every time.** This happens most in reports, hesitations and uncertain notes, and in older text once a new page is cited. Run it on the whole record before every commit, and reword only the text, never a coded value.
- **Tests that read the live data can break when units are added.** Fix the test without weakening it, as in 6c817f1.
- **The copy-check reads a wiki page's source text, not the page a reader sees.** Text that a template kept on another page draws in is missed (section 3, item 7). A script-drawn page can be missed too, as Steam news posts were. Test each new site before a fill.
- **The page cache** (`.cache/sources/`, 271 MB, not committed) does not move to a new machine. Agents and the copy-check fetch pages again as needed, through the wiki APIs, two seconds apart.

## 6. What did not move, and what to do about it

| Item | Where it was | What to do |
|---|---|---|
| Scratchpad (state file, night log, workspaces, agent results) | the session's machine | It does not move. What a later session needs is in the repository: the record under `research/r3/` and this file |
| Workflow runs | the old session | They cannot be resumed from a new session: re-run (section 3) |
| Page cache | `.cache/sources/` on the old machine | Rebuilt as pages are fetched again |
| Night-shift routine | the old account (disabled on 29 October) | Leave it off: Mustafa's decision of 11 November 2026 ([appendix](#appendix-the-night-shift-routine)). Delete the old one |
| Branch name | `claude/quirky-cray-tih1w4`, named in the runbook (lines 39, 234, 248, 270) and the routine | Keep using it if the new environment can push to it; otherwise update those lines |

## 7. First steps in the new session

1. Make sure the Claude GitHub app can reach `Mergincanli/Unitforge`, with push access.
2. Run `npm install` (Node.js 22.18 or newer), then `npm run check:merge`. It should pass every test.
3. Check out the branch of the current work (section 3, "What is left"), or `main` when that work is merged.
4. Read this file, CLAUDE.md and the runbook.
5. Go on with section 3, "What is left".

## 8. The app (step 6)

- **What Mustafa asked, 26 December 2026:** "Yes, a clickable sketch first", then "Once done and build, put it on github as a page". When he saw the built app he asked for a redesign first: the drawings looked too cheap and the screen too cluttered. From two mockups he chose the first: "The rest of the style can exactly stay as it is. I really like it." He took out the wobbling outline, the comic dots and the icon behind the unit, and asked for a blueprint table that can be switched on and off.
- **The badges** in `src/app/badges/` are the only images in this repository. Mustafa approved them on 26 December 2026: "Yes but a plain star for the Soviets". Never add the older Soviet badge with the hammer and sickle.
- **How the code is split.** Everything that decides something is plain TypeScript without a screen, so the tests run it in Node. The screens only show it.

  | File | What |
  |---|---|
  | `scripts/lib/app-data.mjs` | makes the app's two data files from `data/`, when the app is built or served (`vite.config.ts`) |
  | `src/app/data.ts` | the data with its lookups: names, choices, what a remix can take |
  | `src/app/bench.ts` | the workbench of the Forge: rolling, keeping, swapping and picking parts, body and movement, the remix |
  | `src/app/slots.ts` | the places of a unit as the screen shows them, and what fits in each one |
  | `src/app/board.ts` | the board, in the shape of `schemas/board.schema.json`: columns, notes, tags, stars, copies, edits by hand, saving, export and import, and the migrations for older boards |
  | `src/app/library.ts` | search and filters |
  | `src/app/card-view.ts` | a unit in words for the screen, and as Markdown; and `canShow`, which tries a card from a saved or imported board before it gets on the screen |
  | `src/app/store.ts` | what the browser keeps: the board, the choices, light or dark, the blueprint. It copes with a broken or a closed store |
  | `src/app/kit/` | the 3D drawings, made in code. [drawing-kit.md](drawing-kit.md) says how to draw a part |
  | `src/app/kit/units/` | a model of its own for each researched unit, close to the real one (Mustafa's rule of 30 December 2026). [drawing-kit.md](drawing-kit.md) says how to draw one. A unit without one still gets a shape from its class, body, size and guns |
  | `src/app/stage.ts` | shows the unit, turns it, pulls it apart, and makes every small picture. It is loaded apart from the rest, because three.js is large. `studio.ts` holds it |
  | `src/app/drawing/` | what happens on the test range (`range.ts`: who is where, who shoots what), and the flat drawings (`draw.ts`) for a browser without 3D |
  | `src/app/field/` | how the test range looks in 3D: the camera, the place of each side, how a unit moves (`actor.ts`), and a shot of its own for each of the 29 weapon families (`looks-*.ts`). `volley.ts` shows one shot on the table. [drawing-kit.md](drawing-kit.md) says how to draw a place or a shot |
  | `src/app/ui/` | the screens: `app.tsx` (which screen, saving, keys), `forge.tsx` (the table, the test drive, what the unit is), `parts.tsx` (its parts, and the list to choose from), `dock.tsx` (Roll and its choices), `about.tsx` (the full card), `library.tsx`, `board.tsx`, `dialogs.tsx` (compare, edit by hand, export and import) |
  | `src/app/style.css` | the look. `data-theme` on the page says light or dark, `data-side` gives the colours of a side |

- **Nothing moves by itself on the table.** The unit stands still until somebody rolls, turns it, fires or drives. Then the stage draws, and stops again. No shaking camera and no full-screen flash either: a restless picture disturbs Mustafa.
- **One drawing surface.** A browser needs only one: the test range borrows the stage's (`Stage.lend`) and gives it back. It draws fewer points when a computer is too slow (`Field.pace`).
- **Motion and the 3D range** (steps 3 and 5 of the redesign plan) began with his "Yes" on 26 December 2026. `tests/app-field.test.mjs` checks that feet do not slide and that nothing sinks into the ground.
- **Real names** are only in the library and in the layer that shows on hover. The Markdown never has them. The exported board keeps the ids of the source units, as the card schema asks, so that the layer works again after an import.
- **An older board:** the board is saved with `schema_version`. A change to its shape needs a step in `MIGRATIONS` (`board.ts`), so that saved boards keep working.
- **Not tried yet:** a computer with a real graphics card, and a real phone. The work was done where 3D is drawn slowly by software.
- **The app is live** since 26 December 2026: https://mergincanli.github.io/Unitforge/. Mustafa switched GitHub Pages on. Every push to `main` puts the new app there (`.github/workflows/pages.yml`), and everybody can see it: merge only on his yes.
- **The repository was called `MoesTools-Brainstormer`** until 26 December 2026. Mustafa renamed it, so that the app's address ends in `/Unitforge`. GitHub sends old links to the repository on to the new name, as long as nobody makes a new repository with the old one. It does not do that for the app's old address. The scripts in `research/workflows/` name the new folder, `/home/user/Unitforge`, since batch R2.

## Appendix: the night-shift routine

Mustafa's standing instruction of 20 October 2026 lets the session work between 00:00 and 08:30 Amsterdam time without waiting for him. The routine on the old account:
- fired into the session at five past every hour from 00:05 to 08:05 (cron `CRON_TZ=Europe/Amsterdam 5 0-8 * * *`);
- wrote a morning summary at 08:05.

Its prompt follows. If you recreate it, change the branch and the state file's place to match the new environment.

> Night shift for Unit Forge. This is Mustafa's standing instruction of 20 October 2026: between 00:00 and 08:30 Amsterdam time he is asleep and wants the research run to go on without waiting for his approval, at the same quality as the day sessions. The procedure and the quality bar are docs/research-runbook.md: read its section "The night shift" first, then follow the whole runbook exactly.
>
> On every wake-up, in this order:
> 0. Run `TZ=Europe/Amsterdam date`. The night powers (merging, taking decisions, starting a batch) apply only between 00:00 and 08:30. At any other time, follow the day rules.
> 1. On the routine's 08:05 wake-up (between 08:00 and 08:30): write the morning summary from the night log and the state file; send a short push notification if you can; start nothing, and stop.
> 2. Read the state file and the night log (in the scratchpad: `r<N>/state.json` and `r<N>/night-log.md`, for the current batch). If the state file has a `hold` whose time has not passed, launch no agent or workflow: log the wake-up and end the turn. Then check: the pending notifications; the open pull request of the batch's branch (CI on its head, merge state, review threads); which workflows are still running.
> 3. A workflow that failed on a usage limit: if the reset time the error gave has passed, resume it as runbook section 3 says, with the same script and the same arguments; otherwise, end the turn.
> 4. Otherwise, start the next phase that is ready (the state file's `next` list gives the order), unless one is already running. If everything is waiting, end the turn without a message.
> 5. Merge only when every check in runbook section 9 passes on this wake-up, with its output in the night log. The plan-change pull request is Mustafa's to approve: never merge it at night.
> 6. Take only the decisions the runbook allows at night, and record each one.
> 7. Never: change the approved word lists or field rules (`data/vocab`, `schemas`, the Conventions in `scripts/build-docs.mjs`, the rule checks in `scripts/validate.mjs`); push anywhere but the batch's branch, or force-push; work around a denied action (skip it and note it).
>
> Write every action to the night log as you go. If Mustafa has written since the last wake-up, his message comes first.

Running it costs usage around the clock. Mustafa paused it on 29 October to free usage for other work. On 11 November 2026 he decided to leave it off.
