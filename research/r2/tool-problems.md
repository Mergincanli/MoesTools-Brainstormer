# Batch R2: tool problems the agents reported

Mustafa asked on 11 November 2026 for the tool problems that agents report to be listed apart from their hesitations. This list covers the prep, the opening check, the fill and its checks of Tiberian Dawn and Command & Conquer 4 (December 2026). The later phases stand under it: the merge pass, the patterns, the sample check and the final review.

## In groups

- **A fault of the repository's own tool:** `scripts/copy-check.mjs` counts a PDF manual as a checked page, although it cannot read its text. Nearly every agent hit this. All compared the manuals by hand (`pdftotext`, then a six-word check). The tool should say that a PDF was not checked.
- **Code files are read as web pages:** the copy-check drops everything between `<` and `>`, so a few words of a `.CPP` file can go unread (4 of 5 planted passages were found). The Tiberian Dawn code was compared by hand as well. The tool should read such files as plain text.
- **The project's name went out:** the page reader and the copy-check sent the project's name in their request header, and one prep agent's own helper did too. Both tools now send a neutral name (commit 92945d4), and every brief asks for one.
- **A bot check saved as a page:** when a site answers with a page that only tests for robots, `scripts/page-text.mjs` keeps that answer in its cache as if it were the page. A later copy-check then counts the page as read. The agents who saw it deleted the cached answer. The tool should know such answers and refuse them.
- **Sites that refuse:** CNCNZ answers some of its class pages with a bot check, and so do the Team Fortress wiki and the Allegiance wiki; the wiki refused some picture files. Dot Esports, one Dawn of War wiki and the Arma wiki answered HTTP 403, and Blizzard's old game pages did not answer. All were left alone, and another page was used.
- **A slip of three agents:** they searched the disk for a cached manual and so saw file names of other workspaces, which their briefs rule out. They opened none of them.

## Every problem, as the agents reported it

- (fill, j01-cnc-td) grep (ugrep): two searches of my own workspace files with large bounded repeats failed with a complexity-limit error; simpler searches were used.
- (fill, j01-cnc-td) validate.mjs: a mode body of box-carrier at huge size, outside the plan's size list, drew no ATYPICAL line.
- (check, j01-cnc-td) scripts/copy-check.mjs: asked to check the manual PDF, it fetched the file and reported OK, but it does not read a PDF's text, so that OK means nothing; the pdftotext comparison was used instead.
- (check, j01-cnc-td) scripts/validate.mjs: a mode body of box-carrier at size huge draws no ATYPICAL line, although the plan's size list leaves huge out.
- (check, j02-cnc-td) scripts/copy-check.mjs: its --only filter also matched pages of other games (a Company of Heroes page and a Red Alert code file), which it fetched and checked; harmless. It counts the manual PDF as checked although it cannot read its text.
- (fill, j03-cnc-td) copy-check: run with --only on the cited manual PDF, it fetched the file and counted it as checked, but the cached text is the raw PDF bytes, so that page was not really compared; I compared the prose with pdftotext output by a six-word script of my own (no hits).
- (check, j03-cnc-td) scripts/copy-check.mjs, run with --only on the cited manual PDF: it counts the page as checked, but its cached copy is the raw PDF and not text, so the page is not really compared. Replaced by the pdftotext comparison.
- (fill, j04-cnc-td) copy-check.mjs: cannot read the cited manual PDF; compared it by hand instead.
- (check, j04-cnc-td) copy-check.mjs: asked to check the cited manual PDF, it fetched the file and counted it as checked, but it cannot read PDF text, so its OK says nothing about the manual. Compared by hand instead.
- (check, j04-cnc-td) page-text.mjs on OBJECT.CPP and MAP.CPP: the text came without indentation and was treated as a web page; still readable.
- (fill, j05-cnc4) scripts/copy-check.mjs: asked to check https://store.steampowered.com/manual/47700, it fetched the PDF and answered one page checked, no shared runs, exit 0, although it cannot read PDF text; that OK means nothing.
- (check, j05-cnc4) scripts/copy-check.mjs: asked to check the manual at https://store.steampowered.com/manual/47700, it counts the PDF as a page checked with no shared runs, although it cannot read PDF text; that OK means nothing, so the manual was checked by hand.
- (check, j05-cnc4) scripts/page-text.mjs: prints no text for the manual PDF (it says so); pdftotext was used on the copy in the workspace.
- (fill, j06-cnc4) curl: asked cnc.fandom.com Special:FilePath for two Spanner pictures; HTTP 403 for both, left alone, so no picture was seen.
- (fill, j06-cnc4) copy-check.mjs: asked to check the cited manual URL; it cached the raw PDF bytes and counts the page as checked although it cannot read its text.
- (fill, j06-cnc4) Read: asked for docs/fields.md whole; over the token limit, read in parts.
- (check, j06-cnc4) copy-check.mjs: asked to check the cited manual; it counts the PDF as checked although it cannot read its text, so that comparison was done by hand.
- (check, j06-cnc4) copy-check.mjs: several addresses after a single --only are read as one; each needs its own --only. The first run therefore matched nothing and was repeated.
- (check, j06-cnc4) page-text.mjs: asked for two other parts of Tip of the Week #15 under guessed addresses; the site answered with pages that hold no article text, so they were not used.
- (check, j06-cnc4) CNCNZ GDI Support page: the cached copy holds no unit text (bot check), left alone.
- (check, j07-cnc4) scripts/copy-check.mjs: asked to check the manual at store.steampowered.com; it lists the PDF as checked but cannot read its text. Done by hand with pdftotext instead.
- (check, j07-cnc4) find: a search of the whole disk for a cached copy of the manual printed file names from other workspaces and from the main repository. None of them was opened; the copy already in this workspace was used.
- (check, j08-cnc4) copy-check: lists the manual PDF among the pages checked, but its cache holds the raw PDF bytes and no text, so that pass means nothing. The manual was checked by hand instead.
- (check, j08-cnc4) page-text on https://cncnz.com/games/tiberian-twilight/nod-offense-class/: the cached page is only a bot check. Left alone.
- (fill, j09-cnc4) copy-check cannot read the PDF manual, so that comparison was done by hand with pdftotext and a small six-word script kept in the workspace's .progress/code folder.
- (check, j09-cnc4) copy-check.mjs cannot read the PDF manual, so that comparison was done with pdftotext and a six-word script.
- (check, j09-cnc4) page-text.mjs on https://www.gamereplays.org/commandandconquer4/portals.php?show=page&name=cnc4-counter-system-2: the cached copy is the site's missing-page notice, so nothing was read there.
- (check, j09-cnc4) page-text.mjs on https://www.gamereplays.org/commandandconquer4/portals.php?show=page&name=unit-guide-black-hand: the cached copy is the same missing-page notice; the site has no such guide under that name.
- (check, j09-cnc4) My own slip, not a tool fault: while looking for the manual I ran one find over the scratch folder and one ls of the fill folder. They listed file and folder names in other workspaces, which the brief rules out. No file there was opened or used.
- (merge pass, skeptic) page-text.mjs: the manual PDF gives no text; the tool says that pdftotext is needed. Read that way.
- (patterns, writers) page-text.mjs: refused or failed for dawnofwar.fandom.com, community.bistudio.com, dotesports.com (HTTP 403), freeallegiance.org, wiki.teamfortress.com and cncnz.com (bot checks), and classic.battle.net (network error). Left alone, other pages used. The one claim that rested only on Dot Esports was taken out.
- (patterns, skeptics) page-text.mjs piped into head crashed once with a write error; the page was read again in full.
- (patterns, skeptics) copy-check.mjs: --only with a part of an address also matched a page of another game, and the run ended incomplete.
- (patterns, skeptics) check-generator-data.mjs and three tests hold fixed counts of patterns, so they fail in a workspace with new pattern files until the counts follow. That is meant so; the counts were brought along when the patterns went in.
- (sample check, both checkers of units) page-text.mjs: the cached copy of the manual PDF is damaged, because the binary file is kept as text. It was downloaded again and read with pdftotext.
- (sample check, skeptic of the patterns) wiki.teamfortress.com: a bot check was cached as the page. The cached file was deleted.
- (final review, patterns) wiki.teamfortress.com: the same. Two small details that only that page gives were not checked; the other wiki backs the main points.
- (final review, patterns) `npm run roll -- --help` is an unknown option; the usage stands only at the top of the script.
- (final review, skeptics) tests/vocab-diff.test.mjs fails in a workspace, because a workspace has no git history.
- (integrator) A draw of the sample ran on a workspace folder with a wrong name and came back empty. It was drawn again with the same seed in a right one.
