# Site test of batch R2

The runbook asks for this test before a batch cites a new site (section 1, step 4): does the copy-check read what a reader of the page sees? It was forgotten before the fill and run on 27 December 2026, after it. Command: `npm run plant-test -- <address>`.

| Site | Page tested | Planted passages found |
|---|---|---|
| Command & Conquer Wiki | https://cnc.fandom.com/wiki/Refractor | 5 of 5 |
| GameReplays | https://www.gamereplays.org/commandandconquer4/portals.php?show=page&name=Reflection | 5 of 5 |
| StrategyWiki | https://strategywiki.org/wiki/Command_%26_Conquer/GDI_units | 5 of 5 |
| The released Tiberian Dawn code | https://raw.githubusercontent.com/electronicarts/CnC_Tiberian_Dawn/main/AADATA.CPP | 4 of 5 |

- **The code files:** the copy-check reads them as web pages and drops what stands between `<` and `>`. So the batch's texts were also compared with 65 of these files as plain text, by the same six-word check. No shared runs.
- **The two manuals** are PDF files, which neither tool can read. They were compared by hand ([the report](../README.md#copied-wording)).
- The new patterns cite one or two pages each of about 30 other sites. Those were not tested here.
