export const meta = {
  name: 'batch-check-fill',
  description: 'Research batch: a second agent re-opens the sources of every finished fill job, corrects what is wrong and settles the coder\'s hesitations',
  phases: [{ title: 'Check fill', detail: 'one checker per finished job, in that job\'s own workspace; never the model family that coded it' }],
}

// args: {
//   batch: { id: 'r4' },
//   jobs: [{ label, agent, game, ws, units: [ids] }],   // the finished jobs of code-units.js, same label and workspace
// }
// Every fill job gets this second agent (Mustafa asked on 22 December 2026 for about 50% more agents, spent where a
// second look finds faults). It works in the coder's workspace after the coder is done. The integrator first saves the
// coder's file as <ws>/.progress/code/coded.json and the coder's report as <ws>/.progress/code/report.json, and
// afterwards compares the checked file with it: every difference must stand in the checker's changes list.
// The batch's sample check (checker.js, runbook section 6) still follows.
const B = args.batch

// Rules every agent gets with its brief, word for word (docs/research-runbook.md, "The quality bar"): the rule on
// evidence that Mustafa approved on 11 November 2026, tool problems reported apart from the hesitations, and how to
// read a page (scripts/page-text.mjs). args.batch.rules (args.round.rules in a rule-fix round) adds a batch's own rules, such as a
// site that must not be fetched.
const EVIDENCE_RULE = 'Evidence: give the page\'s address and where on the page it is (the section or box), and say in your own words what it shows. Never copy six or more words in a row from a page, in any field of your answer, your notes or a file, the evidence included; give a figure or a name as it is, and paraphrase everything else.'
const TOOL_RULE = 'Tool problems: when a tool fails you or cannot do its job (a script that crashes, a check that cannot read a page, a site that refuses you), list it in tool_problems, apart from your hesitations: the tool, what you asked of it and what happened. Leave the list empty when there were none.'
const WIKI_RULE = 'Reading pages: read a page with `node scripts/page-text.mjs <page address>`, run from the root of the repository or of your workspace. It prints the page as plain text: for a wiki page its source and then the rendered page, which also holds what templates kept on other pages draw in, such as an ability box. It reads the page cache first and keeps what it fetches there. Do not fetch a rendered wiki page as HTML yourself: it is ten to twenty times the size.'
const BATCH_RULES = (args.batch && args.batch.rules) || (args.round && args.round.rules) || ''
const RULES = `## Rules for every answer\n- ${EVIDENCE_RULE}\n- ${TOOL_RULE}\n- ${WIKI_RULE}${BATCH_RULES ? `\n- For this batch: ${BATCH_RULES}` : ''}`
const TOOL_PROBLEMS = { type: 'array', items: { type: 'string' }, description: 'tool problems, one line each: the tool, what you asked of it and what happened; empty when there were none' }
// ask() is agent() with the rules at the end of the brief and a tool_problems list in the answer.
const ask = (prompt, opts = {}) => agent(`${prompt}\n\n${RULES}`, opts.schema ? { ...opts, schema: { ...opts.schema, properties: { ...opts.schema.properties, tool_problems: TOOL_PROBLEMS } } } : opts)
const NOTES_FILE = `research/registry-notes/games-${B.id}.md`

const CHECK = {
  type: 'object',
  required: ['units', 'fields_checked', 'changes', 'settled', 'still_open', 'validator_result', 'copy_check_result', 'unclear_rules'],
  properties: {
    units: { type: 'array', items: { type: 'object', required: ['id', 'fields_checked', 'pages_opened'], properties: {
      id: { type: 'string' }, fields_checked: { type: 'array', items: { type: 'string' }, description: 'the path of every field you checked against a page or a rule' },
      pages_opened: { type: 'array', items: { type: 'string' } } } } },
    fields_checked: { type: 'integer', description: 'how many fields in all' },
    changes: { type: 'array', description: 'every edit you made, coded values and text alike', items: { type: 'object', required: ['unit', 'path', 'was', 'now', 'kind', 'evidence', 'rule'], properties: {
      unit: { type: 'string' }, path: { type: 'string' }, was: { type: 'string' }, now: { type: 'string' },
      kind: { enum: ['wrong', 'unsupported', 'missing', 'text'], description: 'wrong: the pages and rules give another value; unsupported: no page backs it; missing: the entry left it out; text: wording only' },
      evidence: { type: 'string', description: 'the page and where on it, and what it shows, in your own words' }, rule: { type: 'string', description: 'the written rule that gives the new value' } } } },
    settled: { type: 'array', description: 'every hesitation of the coder, with your verdict', items: { type: 'object', required: ['unit', 'path', 'verdict', 'reason'], properties: {
      unit: { type: 'string' }, path: { type: 'string' }, verdict: { enum: ['coder right', 'changed', 'open'] }, reason: { type: 'string' } } } },
    still_open: { type: 'array', items: { type: 'object', required: ['unit', 'path', 'note'], properties: { unit: { type: 'string' }, path: { type: 'string' }, note: { type: 'string' } } } },
    unclear_rules: { type: 'array', items: { type: 'object', required: ['topic', 'note'], properties: { topic: { type: 'string' }, note: { type: 'string' } } } },
    validator_result: { type: 'string', description: 'OK, or the error lines that remain, verbatim' },
    copy_check_result: { type: 'string' },
  },
}

// Progress notes (docs/research-runbook.md, "Progress notes"): an agent cut off part way and started again with
// the same task goes on from its notes instead of starting over. root is the repository or copy it works in.
const saving = (dir, root) => `## Saving your progress
A usage limit can cut you off part way, and you would then be started again with this same task. So keep notes in ${dir}/progress.md (make the folder; you may always write there).
- Look there first. If the notes are for another task (their first line names the task), move them into ${dir}/old/ and start fresh. If they end with DONE, write your answer from them without redoing the work. Otherwise go on from where they stop, without redoing the steps they mark done.
- A new notes file starts with one line naming your task. After each step you finish (a unit or record done, a page read, a check run), add a line or two: what is done, what you found and where (page URL or file), what comes next. Keep them short: just enough to write your answer without opening the pages again.
- When the work is done, add a last line DONE, then give your answer.
Pages fetched before are cached in ${root}/.cache/sources/<site>/ (one JSON file per page, named after its path; the raw field holds the page text or, for a wiki page, its source, and the rendered field holds the rendered wiki page): look there before fetching a page. Read long files and pages in parts, by searching for the section you need.`

function prompt(j) {
  return `You are checker ${j.agent} in batch ${B.id.toUpperCase()} of Unit Forge's research run (step 3 of the plan). Unit Forge is a research database of real RTS and shooter units, coded with fixed word lists (version 1.2.0, approved), that feeds a generator of original unit concepts for Shamble Frontlines, a top-down team shooter where each player buys and becomes one unit. Another agent coded the units below. You did not write them, and your job is to prove them wrong where they are wrong.

## Your workspace
${j.ws}, a copy of the Unit Forge repository (no git history). Run every command from it. Work only inside it; do not open, list or search /home/user/MoesTools-Brainstormer or any other workspace. You may edit one file: data/units/${j.game}.json, and in it only these units.

${saving(`${j.ws}/.progress/check`, j.ws)}

## Units to check
${j.units.map(u => `- \`${u}\``).join('\n')}
The entries are in data/units/${j.game}.json, and the coder's report is .progress/code/report.json.

## Read first
docs/fields.md (the Conventions and the whole "Source unit" section), docs/vocabularies.md (every list a field uses, with its coding rules and tie-breaks), the \`${j.game}\` entry of data/games.json, ${NOTES_FILE} (the official role lines and game-wide mechanics of ${j.game}), and the ids in data/pattern-registry.json.

## How to check
1. **Decide first, compare second.** Do not print or search data/units/${j.game}.json or the coder's report until your own decisions stand in your notes: an entry you have seen is one you will agree with. For each unit, read the unit's own pages and decide these fields yourself by the written rules, step by step: tier.band and tier.gate; cost_band.band and cost_band.raw; class and size; roles.primary and roles.secondary; mobility.base and mobility.speed; armour.class and armour.model; for each weapon its family, damage, range, delivery and can_target; for each ability its kind, source, cooldown and patterns. Write them in your notes. Then compare them with the entry.
2. **Then go through the rest of the entry field by field:** crew, death, sensors, modes, weapon and mobility traits, matchups, strengths and weaknesses, availability, atypical, fit_notes, uncertain, the proposal fields, and sources[].supports. Ask of each fact which page shows it.
3. **Look for what is missing:** a weapon, a button, a mode, a research upgrade or a trait that the pages show and the entry leaves out; an uncertain entry the sources rule asks for; an ATYPICAL line that is not recorded.
4. **Settle every hesitation in the coder's report** by the rules and the pages.
5. **Correct what is wrong in the file.** A field is wrong only when the pages and the written rules give another value; a field no page backs is unsupported: correct it, or take it out. Where the rules leave two readings, keep the coder's value and put it in still_open. Where a written rule gives a result that looks wrong for the unit, the value stays by the rule, the unit gets an uncertain entry, and the problem goes in unclear_rules. Do not polish wording that is right.
6. **Every edit goes in changes,** with its evidence. An edit that is not listed there counts as an error.

## Check before you finish
1. \`node scripts/format-json.mjs data/units/${j.game}.json\`.
2. \`node scripts/validate.mjs .\`: no errors, and every ATYPICAL line about these units recorded in that unit's atypical list under its exact rule string.
3. \`node scripts/copy-check.mjs . --only <part of each source URL the units cite>\`: exit 0 (exit 1 means copied wording: reword it and run again; exit 3 means pages could not be fetched: say which).

## Report (your final answer)
units (with the paths you checked and the pages you opened), fields_checked, changes, settled, still_open, unclear_rules, validator_result, copy_check_result.`
}

const results = await parallel((args.jobs || []).map(j => () =>
  ask(prompt(j), { label: `checkfill:${j.label}`, phase: 'Check fill', schema: CHECK }).then(r => r && ({ label: j.label, ws: j.ws, game: j.game, ...r }))))
log(`checked: ${results.filter(Boolean).length} of ${(args.jobs || []).length}`)
return { results: results.filter(Boolean), failed: (args.jobs || []).filter((j, i) => !results[i]).map(j => j.label) }
