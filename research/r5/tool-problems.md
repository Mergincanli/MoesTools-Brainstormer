# Batch R5: tool problems

What the tools could not do, as the agents reported it, with what was done about it.

## Prep

- **supcom, notes:** curl: asked for the manuals at store.steampowered.com/manual/9420 and /manual/9350; both redirected to the store home page, so no manual came from Steam.
- **supcom, notes:** Publisher manual site (manuals.thqnordic.com): no English Forged Alliance manual is listed, only a German one.
- **supcom, notes:** grep in the shell (ugrep): refused a bounded-repeat search pattern as too complex; reran it as a Perl-style search.
- **supcom, editor:** curl on the publisher's manual site (manuals.thqnordic.com): asked for both PDF manuals; it answered only with a redirect notice because I did not follow redirects. I used the text that the preparation had already extracted from the same two files.
- **dow1, notes:** curl to web.archive.org (CDX lookup for the archived official site dawnofwargame.com): all 4 tries ended with exit 35, connection reset by peer; the official site was not checked
- **dow1, second agent:** curl on https://dawnofwar2.wiki.gg/api.php (action=query, list=allpages): HTTP 403 with a "Blocked" page. The full wiki.gg page list could not be made; scripts/page-text.mjs read single wiki.gg pages without trouble.
- **dow1, second agent:** scripts/page-text.mjs on https://www.gamewatcher.com/warhammer-40000-dawn-of-war-definitive-edition-update-2-6-0-patch-notes: HTTP 403. The Steam news API (app 3556750) gave the official notes instead.
- **dow1, editor:** scripts/page-text.mjs on the three Steam patch-note addresses the skeptic cites (steamstore-a.akamaihd.net/news/externalpost/...): it printed only the store page around the post, not the notes. The Steam news feed address in the research notes works with the same script.
- **dow1, editor:** scripts/page-text.mjs on a dow.fandom.com address with ?oldid=: it printed the current page without a warning. Old page versions were read through the wiki API instead.
- **dow1, editor:** scripts/page-text.mjs on the three Steam manuals: no text, since they are PDFs; read with curl and pdftotext.
- **dow1, editor:** curl to web.archive.org (archived Relic community wiki that the Sisters pages link to): 403, blocked by the network policy of this environment. The mirror those pages name (warhammer-game.narod.ru) answers 404.
- **uaw, notes:** page reader (scripts/page-text.mjs): the fan FAQ on gopherproxy.meulie.net returned HTTP 403; read it with WebFetch instead, which answers through a small model, so its claims are second-hand and cannot be copy-checked.
- **uaw, notes:** curl on the Wikipedia API: refused with a too-many-requests message; the page reader read the article instead.
- **uaw, notes:** WebFetch on segaretro.org: access-denied bot page; not used.
- **uaw, notes:** Official manual: none found online (the Steam manual link redirected to the store front, a CDN manual address returned 404).
- **uaw, second agent:** scripts/page-text.mjs with an address that has ?oldid= : it returns the current page, not the old revision (the cached copy of Ohm_Robot?oldid=4258 equals the current page). Old revisions had to be read through the wiki API (prop=revisions).
- **uaw, second agent:** scripts/page-text.mjs on the fan FAQ (gopherproxy.meulie.net): HTTP 403. Read with WebFetch, so its claims are second-hand and could not be copy-checked.
- **uaw, second agent:** WebFetch on ign.com (developer article on the Masari heroes, cited on the Queen Altea page): site blocked, not read.
- **uaw, second agent:** grep (ugrep) with a wide wildcard pattern over the page texts: refused as too complex; a small python script did the search instead.
- **uaw, editor:** scripts/page-text.mjs: asked for an older revision of a wiki page (address with ?oldid=<number>); it printed the current page. I read the revisions through the wiki's API instead.
- **uaw, editor:** The fan FAQ named in the draft: its host refuses the request (403), so nothing that rests on it could be checked.

**What was done about it.** The page reader and the copy-check now open the revision that an address names with `?oldid=<number>`; before, they silently read the page as it is now (`scripts/copy-check.mjs`, with two tests). The older revisions matter here, because the Dawn of War pages were filled with newer balance figures in 2026. The three PDF manuals are read by hand with `pdftotext`. The fan FAQ was read only second-hand, through a tool that answers with a small model, and the archived sites stay unread.

## Fill

The jobs' own lists stand in each `fill/<job>/report.json` and `check.json` under `tool_problems`. In short:

- **The copy-check and PDFs (nine reports).** Asked for a manual's address, the copy-check stores the raw PDF, finds no readable words in it and counts the page as checked. Every job that cites a manual compared the text by hand with a six-word script; the runbook already asks for that. Three jobs made the tool fetch a manual again this way, although their brief said not to.
- **The copy-check and pages that no record cites (three reports).** With `--only` and such an address it ends with exit 3 or lists nothing. The jobs used a six-word script of their own on the cached page.
- **The Dark Crusade manual (d4-dow1).** It was missing from the shared folder of manual texts, so the Harlequin and the Kroot Carnivores were coded and checked without their official paragraphs. The text turned up in the prep's notes; the merge pass reads both units again with it.
- **The Supreme Commander manuals (s2-supcom).** The publisher's site answered 403 to one job, and the session's permission check stopped a download from an archive. Neither was tried again. The job read the text that the prep had saved.
- **Refused pages, not read:** a GameSpot article and a GameSpot preview, a GameFAQs guide and its mirror, a TV Tropes page (all 403), warhammer-guide.ru (no answer), three searches in the wiki.gg interface (blocked).
- **A Steam announcement page (d4-dow1)** gave only menus; the Steam news feed gave the text.
- **One brief not followed (u4-uaw).** The coder read part of `docs/fields.md` in the repository instead of in its own copy. Nothing was written there.

## Merge pass

- **The first edits of two agents overlapped.** Both changed the same list on one unit. The script that applies edits checks the old value first, takes replacements before removals and removals from the highest index down, so nothing was lost. Keep that order.
- **A point the second agent overturned has no third reader.** Eleven points were decided that way. The final review gets the list.

## Patterns

- **An agent can only write in its own copy of the repository.** Four groups worked in four copies, and the files and lists came together afterwards. `check:generator` then fails in each copy on the number of patterns. That is expected.
- **The generated tests move with every new pattern:** the number of counter links (`tests/check-cards.test.mjs`), the signature counts (`tests/core-roles.test.mjs`), the seed that shows the leader switch (`tests/core-abilities.test.mjs`) and the list of links no card can meet (`tests/roll-card.test.mjs`).
- **A name in an example can stop a naming word.** `check:generator` says there is no collision, because it lets a naming word stand inside a real name. The generator reads the part before a colon as a name of its own, so "Breach: Fault Line" made the word Breach unusable. Only the test on second tries showed it. After new patterns, measure how many cards need a second try.
- **An old fault in remixes** showed on a new seed: an ability from a source did not get what it needs above the spice. Fixed in `src/core/abilities.ts`, with a test.
- **The page reader** keeps a PDF as if it were text (the Dark Crusade manual on Steam), so the copy cannot be read. Fetch the PDF by hand and use `pdftotext`.
- **Pages that would not open:** the old unit pages on classic.battle.net, three wikis on Diablo II (two refuse, one has an expired certificate), one page on Wikipedia (too many requests), and siliconera, giantbomb and gamespot (they refuse). All were left alone, and other pages are cited.
