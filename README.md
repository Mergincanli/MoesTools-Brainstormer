# Unit Forge

A creativity tool for designing units for **Shamble Frontlines**, a browser team shooter with a top-down camera where every player buys and *becomes* a unit. Unit Forge turns a researched database of real RTS and shooter unit designs into randomly combined, original unit concepts. You save them on a board, refine them, and export them as Markdown for design docs and as JSON for a later import into the game. It works like a morphological box: break units into building blocks, then recombine them.

**[Open the app](https://mergincanli.github.io/Unitforge/)**

## Status

**Step 1 of the plan, Foundations: done.** The proposal for the brief's first step (section 7 of the brief) was approved on 18 October 2026 (decisions 1B 2A 3C 4B 5B 6C 7B 8B 9A). Step 1 brought the tooling and CI (below), the games registry for the 28 games of the starting scope, the pattern registry grown past 50 ids, and decisions 4B (hard class bans only for physical nonsense, rarity per class) and 6C (low and high air, sight bands, sensor traits) applied to the word lists and data. It was approved on 18 October 2026 with the recommended answers to its two decisions: the whole team shares what any teammate sees (1A), and the calibration pilot tests two ways of banding speed in shooters before one is picked (2C).

**Step 2, Calibration pilot: done.** Three independent coders per unit coded six units in round 1 and four new units in round 2, and a speed test tried both ways of banding speed. Where the coders split, the word lists and field rules got sharper rules and tie-breaks. The result is word lists 1.0.0, approved on 20 October 2026 with the recommended answers to its six decisions: speed is banded against the game's soldier (1A); an ability's cost per use is not a resource (2A); a unit cites up to five sources (3B); faction flavour is computed from the unit's parts, and infiltrator is a favoured Allied role instead of a Soviet one (4A); a matchup about something the unit lacks keeps today's workaround (5A); and the lists are frozen now, with batch R1 opening with two units coded twice to test the last changes (6C). The report is in [research/pilot/](research/pilot/README.md).

**Step 3, Research run: done.** Batch R1 (Red Alert 1, 2 and 3: 25 units and 33 pattern files) was merged on 23 October 2026 ([research/r1/](research/r1/README.md)). The rule-fix round after it took up 40 of R1's rule problems and turned 39 of them into word lists 1.1.0 (one was dropped), approved on 24 October 2026, and recoded 23 of the 25 R1 units to match ([research/r1/rule-fix/](research/r1/rule-fix/README.md)).

On 24 October 2026, Mustafa narrowed the research run to reach the generator sooner: batch R3 (Generals with Zero Hour, Tempest Rising, Iron Harvest), then a new batch R4 (StarCraft II: Legacy of the Void, Halo Wars, Halo Wars 2, Planetary Annihilation: TITANS, MechWarrior/BattleTech), then steps 4 to 6. Batch R2 was paused during its prep, and the other games were shelved until after the app ([proposal, section 2.2](docs/proposal.md#22-the-research-run)).

Batch R3 (27 units and 33 new pattern files) was merged on 11 November 2026 ([research/r3/](research/r3/README.md)). On 12 November 2026 Mustafa moved a first generator ahead of batch R4 (the plan's step 3b). It is built on the 55 units and 69 proposed patterns of R1 and R3, and it starts with a rule sheet that he approves before any code is written. Batch R4 (85 units and 27 new pattern files) ran on 23 and 24 December 2026, on his word, and he approved its merge on 24 December ([research/r4/](research/r4/README.md)). The rule-fix round for R3 and R4 followed: Mustafa approved its 93 changes on 25 December 2026, which made word lists 1.2.0 ([research/r4/rule-fix/](research/r4/rule-fix/README.md)). [docs/handoff.md](docs/handoff.md) says where things stand and what comes next. The full generator, step 5, followed on 26 December (pull request #20): remix, odds and prices tuned on the 140 units, and word lists 1.3.0, which say what each part is good and bad at. The app, step 6, is built (`src/app/`): the Forge rolls units and lets you change them, the Library shows the 210 units and 119 abilities, Realism shows the real tanks, vehicles, guns and soldiers behind the World War II games by family (batch R6, running), and the Board keeps what you pin. Every unit is a 3D drawing made in code ([how to draw a part](docs/drawing-kit.md)). It goes to GitHub Pages with every merge to `main`.

On 26 December 2026 Mustafa asked for more games. Batch R2 went on with Tiberian Dawn and Command & Conquer 4 (19 units and ten new pattern files, [research/r2/](research/r2/README.md)). Renegade and Kane's Wrath followed: 22 units and four new pattern files ([report](research/r2/README-2.md)). Batch R5 brought Supreme Commander, Dawn of War and Universe at War (29 units and twelve new pattern files, [research/r5/](research/r5/README.md)). One round for the rule questions of these seven games followed: Mustafa approved its 47 changes on 30 December 2026, which made word lists 1.4.0. The same evening he took one of them back, the new body shape "floating hull": it made 13 different units look alike. That is word lists 1.4.1 ([research/r5/rule-fix/](research/r5/rule-fix/README.md)).

- [Brief](docs/brief.md): Mustafa's original brief for Unit Forge.
- [Handoff](docs/handoff.md): where the work stands and how to go on with it.
- [Proposal](docs/proposal.md): the plan, repository structure, decisions needed. Start here. Its counts (37 word lists at version 0.3.0, 23 planned patterns) are as they were when it was approved.
- [Samples](docs/samples.md): three researched units (RA3 Terror Drone, Hammer Tank, Multigunner IFV), three mechanic patterns and an example concept card.
- [Vocabularies](docs/vocabularies.md): the fixed word lists every record uses (version 1.4.1, approved), with each term's coding rule and each list's tie-breaks.
- [Fields](docs/fields.md): every field of every record type.
- [Coverage report](docs/research/coverage.md): what the research covers, counted from the data: games by class, patterns by category and by franchise, rule breaks and vocabulary gaps.
- [Odds and costs](docs/research/odds-and-costs.md): how often the generator picks each part, and what a card costs, next to the real units.
- [Research runbook](docs/research-runbook.md): how a research batch runs step by step, its quality checks, and the night shift.

## Layout

| Folder | Contents |
|---|---|
| `data/` | Games registry, pattern registry, word lists, researched units, mechanic patterns (JSON). |
| `schemas/` | JSON Schemas for every record type. |
| `docs/` | Proposal, generated reference pages and the example concept card (`docs/examples/`). |
| `scripts/` | Validator, docs builder, JSON formatter, copy-check, checker sampler, agreement measure, word-list diff and pattern sync; for the generator, the roll command, the sample-page builder, the rolled-card checker and the cross-check. |
| `research/` | Research working notes: `research/registry-notes/` has the notes for each research batch (games registry and patterns), `research/pilot/` the calibration pilot's record and report, `research/r<N>/` each batch's record, `research/workflows/` the batch's workflow scripts. |
| `tests/` | Tests for the scripts (`node:test`). |
| `.github/workflows/` | CI, which runs `npm run check` on every push to `main` and every pull request. |

## Rules for the data

Paraphrase only, cite every claim with a confidence level, no images. Real unit names are reference only; generated concepts always get original names.

## Working on the data

You need Node.js 22.18 or newer; `npm install` refuses older versions. Install once with `npm install`, then run `npm run check` before you push: it runs everything CI runs. The scripts live in `scripts/` and the tests in `tests/`.

| Command | What it does |
|---|---|
| `npm run validate` | Checks every file against the schemas and word lists, the links between files and the combination rules. Prints warnings, the rules that real units break (ATYPICAL) and errors, and fails on any error. |
| `npm run format` | Rewrites the JSON in `schemas/`, `data/` and `docs/examples/` in the house style (2-space indent, short lists on one line). |
| `npm run format:check` | Lists JSON files that are not in the house style, without changing them. |
| `npm run docs` | Rebuilds the generated pages in `docs/` (samples, vocabularies, fields) from the JSON. |
| `npm run docs:check` | Fails if a generated page is out of date. |
| `npm run manifest` | Rewrites `data/manifest.json`, the content hash of the data the generator reads: the word lists, the patterns, the generator's rules, the workshop's parts, the pattern registry and the real names it checks against (from `data/units/` and `data/games.json`). Every rolled card records it. Run it after any change to those. `npm run manifest:check` fails when it is out of date. |
| `npm run check:generator` | Checks the generator's data files (`data/generator/`) against their schema, the ids they name and the rule sheet's counts. |
| `node scripts/check-cards.mjs <card.json>` | Checks rolled concept cards against the generator's rule sheet ([docs/generator-rules.md](docs/generator-rules.md)): a checker written apart from the generator, from the same rules. |
| `npm run roll -- --seed <text>` | Rolls a whole unit, a concept card with the parts of the [workshop](docs/workshop-rules.md) on it, and prints it as text. Steer it with `--class`, `--tier`, `--flavour`, `--role`, `--spice <1 to 5>` and `--lock <part>=<value>`. `--leader` also allows units whose loss costs their team the match (off by default; rare, from spice 4). `--remix <source>,<source>` blends two or three researched units and patterns into one unit, such as `--remix unit:sc2.zerg.zergling,pattern:burrow`; with `=body`, `=weapon`, `=ability` or `=body+weapon` behind a source you say what it gives. In the workshop you choose with `--parts <0 to 8>`, `--guns <0 to 4>`, `--self <n>` (how many of the guns shoot by themselves), `--fit <free, mixed or best>` and `--part <place>=<id>` (or `=none`); `--plain` leaves it out. `--count <n>` rolls several, `--json` prints the card objects, `--out <file>` saves them. The same seed and choices always give the same unit on the same data. |
| `npm run cards` | Rebuilds [docs/cards.md](docs/cards.md), the page of sample cards, from its fixed seeds. Run it after any change to the word lists, the patterns, the generator's rules or the workshop. `npm run cards:check` fails when the page is out of date. |
| `npm run coverage` | Rebuilds [docs/research/coverage.md](docs/research/coverage.md), the coverage report, from the units, the patterns, the word lists and the games registry. Merged and rejected patterns are not counted. Run it after any change to those. `npm run coverage:check` fails when the page is out of date. |
| `npm run top30` | Rebuilds [docs/research/top-30-patterns.md](docs/research/top-30-patterns.md), the 30 patterns that suit a player-controlled shooter best, from the ratings in the pattern files and the paragraphs in `research/consolidation/top-30-reasons.json`. A pattern that enters the list needs a paragraph first. `npm run top30:check` fails when the page is out of date. |
| `npm run measure` | Rebuilds [docs/research/odds-and-costs.md](docs/research/odds-and-costs.md): 4,000 rolled cards next to the real units, for the odds and the cost points of `data/generator/rules.json`. Takes about a minute and a half, so no check runs it. Run it after a change to those numbers; a test fails when the page still has the old ones. |
| `npm run cross-check -- t3` | Rolls 10,000 random units and judges each with the separate checker and the validator's card rules (about ten minutes). `npm run cross-check -- t4` does the same for every combination of inputs (slow: split it with `--shard <i>/<n>`), and `npm run cross-check -- t6` for cards with some parts locked and `npm run cross-check -- remix` for random remixes. The tests run a small slice of each. |
| `npm run app` | Opens the app on your own computer, at the address it prints. It follows every change in `src/` at once. |
| `npm run build` | Builds the app into `dist/`: static files that work on any web server and in any folder. `.github/workflows/pages.yml` does the same on every push to `main` and puts the result on GitHub Pages. |
| `npm run typecheck` | Type-checks the generator module (`src/core/`) and the app (`src/app/`). Node 22.18 or newer runs the generator's TypeScript files directly; only the app has a build step. |
| `npm test` | Runs the tests in `tests/`. |
| `npm run copy-check` | Fetches every page the data cites and flags any run of six or more words that a record shares with a page it cites. Add `--also <folder>` to check notes too (see the options below). |
| `npm run plant-test -- <page address> ...` | Tests whether the copy-check reads what a reader of a page sees: it takes the visible text of the page, plants up to five passages of it in a throwaway record that cites the page, and counts the passages the copy-check flags. Run it on one page of every new site before a research batch cites it. It uses a browser (Playwright with Chromium) when one is installed; without it, only wiki pages can be tested. Add `--json <file>` to save the results. |
| `npm run page-text -- <page address>` | Prints a web page as plain text, the way the copy-check reads it: for a wiki page, the page source and then the rendered page, one line per block of text; for the Steam news feed (`api.steampowered.com/ISteamNews/GetNewsForApp/...`), every post with its title and date. Research agents read pages through it: the text is a tenth of the page's HTML, it comes from the page cache when the page is there, and requests to one site are spaced out even between several agents. `--source` or `--rendered` prints one part, `--offline` uses the cache only. It follows the copy-check's rules for sites whose terms restrict reading (Liquipedia), and ends with code 3 when it could print only a wiki page's source. |
| `npm run sample -- --seed <text>` | Picks what the research checker re-checks: 1 in 5 units per game (at least 3) and 1 in 3 proposed patterns (at least 3). The same seed always gives the same pick; add `--game <id>` for one game, `--all-patterns` to list every proposed pattern (as batch R1 did) and `--json` for output a script can read. |
| `npm run agreement -- <folder>` | Measures how often independent coders agree, field by field, on the same units: `<folder>` holds one folder of unit files per coder (folders with no unit files, such as notes, are skipped and named). Add `--reference <folder>` to compare each coder with other unit files (such as `data/units`), `--json` for output a script can read, or `--table <file>` for codings that are not units (whole numbers count as counts; for decimals the table can give a `tolerance` and a `step`, see the script's header). Used by the calibration pilot. |
| `npm run vocab-diff -- <old> [<new>]` | Lists what changed in the word lists between two versions: each version is a folder of word lists or a git commit (its `data/vocab/`); `<new>` defaults to `data/vocab`. |
| `npm run sync-patterns` | Fills in each pattern file's `source_units` from the units that link it (through abilities, weapons and modes). Research agents never run it and never edit an existing pattern file: they run `npm run validate`, which warns while a list is out of date (a new pattern they write gets its first list by hand). The merge pass runs it once, then `npm run docs`, then `npm run check:merge`. |
| `npm run sync-patterns:check` | Lists the pattern files whose `source_units` are out of date, without changing them, and fails if there is one. |
| `npm run check` | Format check, validator, the generator data check, the manifest check, the sample-cards check, docs check, the coverage check, type check and tests, in that order. This is what CI runs. |
| `npm run check:merge` | The pattern sync check, then `npm run check`. For the merge pass: a research pull request may leave pattern lists out of date, so CI does not run it. |

Edit the JSON directly; the word lists in `data/vocab/*.json` are the source of truth. After any JSON edit run `npm run format`; after any change under `data/`, `schemas/` or `docs/examples/` run `npm run docs`, `npm run manifest`, `npm run cards`, `npm run coverage` and `npm run top30`, and commit the rebuilt pages with it.

**CI** (`.github/workflows/ci.yml`) runs `npm ci` and `npm run check` on every push to `main` and every pull request, on Linux and Windows with Node.js 22 and 24. Git checks every text file out with LF line endings (`.gitattributes`), so the checks give the same result on Windows.

**The copy-check needs the network, so CI does not run it.** Research agents and checkers run it by hand before a research pull request, with `--also` for any folder of notes the pull request adds or changes. It asks one page at a time, pauses between requests and waits when a site asks it to slow down. A dropped connection or timeout is tried again at most twice; after three network failures in a row it stops fetching and lists the remaining pages as not checked. Wikis are read through their API, and each wiki page is compared twice over: its source and its rendered page, which holds the text that templates kept on other pages draw in, such as an ability box. A wiki page cached with its source only is fetched again; offline it is listed as SOURCE ONLY and the run ends incomplete. Pages are kept in `.cache/sources/` (not committed), so later runs can work offline. A site can ask for a longer pause between requests (Liquipedia: 30 seconds), and the pause holds between several processes at once, through a small file per site in the system's temporary folder. A site whose terms restrict automated reading (Liquipedia) is asked for nothing until Mustafa has decided how it is read: then `UNIT_FORGE_ALLOW_HOSTS` names the site and `COPY_CHECK_CONTACT` gives the contact for the User-Agent header. Until then its pages are listed as not checked unless the cache holds them. Its pages are never fetched as HTML, and redirects are followed one hop at a time under the same rules. Behind a proxy (`HTTPS_PROXY`) it needs Node.js 22.21 or newer.

Options go after `--`, for example `npm run copy-check -- --offline`:

| Option | What it does |
|---|---|
| `--offline` | Uses cached pages only; pages not in the cache are listed as not checked. |
| `--min-words N` | The shortest shared run to report (default 6). |
| `--only <part of a URL>` | Checks only the pages whose URL contains this text; can be given more than once. A full address that nothing cites is fetched (or listed as not checked), and a text that matches no cited, linked or cached page is listed as not checked. |
| `--max-fetch N` | Fetches at most N pages in this run; the rest are listed as not checked. |
| `--refresh` | Fetches pages again even when they are cached. |
| `--delay MS` | The pause between requests, in milliseconds (default 1500). |
| `--also <folder>` | Also checks notes that cite no page, such as `research/pilot`: every text in the `.json` and `.md` files under the folder, against every page in the cache, every page the data cites and every page the notes link to. Runs that also appear in our own data, schemas or registry notes are ignored, since that is our own wording quoted back. Can be given more than once. |
| `<folder>` | Checks another copy of the repository instead of this one. |

It ends with one of these exit codes, so a script can tell the results apart:

| Code | Meaning |
|---|---|
| 0 | Every cited page was checked and no record shares a run of words with a page it cites (and no note, with `--also`, shares one with any page). |
| 1 | Shared runs were found (`FOUND` lines); rewrite them in your own words. Pages that were not checked are listed too. |
| 2 | Bad options, an `--also` folder that does not exist, or a `.json` file under it that is not valid JSON. |
| 3 | No shared runs were found, but some pages were not checked (`INCOMPLETE` line): offline and not cached, over `--max-fetch`, an HTTP error or no network, a Steam news page that holds no post, or an `--only` text that matched nothing; or a wiki page was compared with its source only (`SOURCE ONLY` line). The check is not finished; run it again with the network, or fix the URLs listed. Running again does not help for a Steam page with no post (a placeholder, or a post the store serves empty): name it in the report. |
