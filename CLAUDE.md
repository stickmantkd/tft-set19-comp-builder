# TFT Set 19 Comp Builder (Prismatic Tour): notes for Claude

A static web tool for **TFT Set 19 "Prismatic Tour"** that searches for team comps that turn on many traits. Two pages share one engine and one saved state:

- `index.html` (**Comp Builder**, `data-page="comps"`): built around the Jazz trait, whose bonus grows with active non-unique traits.
- `ladder.html` (**Trait Ladder**, `data-page="ladder"`): plans boards for the Trait Ladder augment's reward steps. Jazz is ignored there and the goal is always Wide.

This file holds the **core**: things that rarely change. The current state (links, patch, features, preferences, recent work, open ideas) is in [STATUS.md](STATUS.md), imported below so it loads with this file. Past changes are in [HISTORY.md](HISTORY.md).

@STATUS.md

## The user

A Thai student who plays TFT. Requests are short and informal; screenshots often carry the real meaning. They test in game (e.g. confirmed the team code works).

## Keeping docs up to date

Nothing updates these files automatically. After every meaningful change, in the same turn:

- update [STATUS.md](STATUS.md): any line that changed, plus its "Last updated" date and "Recent changes";
- add a line to [HISTORY.md](HISTORY.md);
- for anything a player would notice, add a plain-language line under today's date in the README's **Patch notes** (newest first; skip doc-only and internal changes);
- update the How to use dialog (`#help`) on each page a change affects (`index.html`, `ladder.html`); README only points to it;
- when a filter control changes, change it in **both** pages: the rail markup is duplicated in `index.html` and `ladder.html`;
- edit this file only when something core changes: architecture, engine, workflow rules, gotchas.

## Run and preview

- No build step. Open `index.html` directly (file:// works) or use the preview server: `.claude/launch.json` in the parent folder (`D:\prang\claude misc`) has config **`tft-comp-builder`** (python http.server on port 8019, `--directory tft-set19-comp-builder`).
- The browser caches JS/CSS hard. After edits: `fetch(url,{cache:'reload'})` each changed file, then `location.reload()`. Tell the user to press **Ctrl+F5**.
- Check syntax after edits: `node --check js/<file>.js`.

## Git workflow

- Commit and push only when the user asks. End commit messages with the Co-Authored-By line.
- GitHub Pages serves from `main` / root, so a push to `main` is a deploy. Pages lets browsers cache files for 10 minutes, so `index.html` loads CSS/JS with `?v=<version>`: **bump that version on every push that changes CSS or JS**, or visitors get the new HTML with old scripts (this broke the How to use button once). Pages is case-sensitive, Windows is not: keep file names and code references in the same case.
- `history/sessions/raw/` is git-ignored (private transcripts with the user's email). Never commit or publish it; the readable log has the email redacted.
- Refresh the readable session log with (raw transcripts live in `C:\Users\Advice\.claude\projects\D--prang-claude-misc\`):

  ```
  python -I history/export_session.py <transcript.jsonl> history/sessions/<name>.md <email-to-redact>
  ```

## Files

Classic `<script>` tags, **not ES modules** (so file:// works). Load order matters and all top-level names are globals shared across files:

| File | Role |
|---|---|
| `index.html` | Comp Builder page: page switch, filter rail (`section.rail`), results, collapsible champion pool, footer, comp popup and How to use dialog. |
| `ladder.html` | Trait Ladder page: same rail minus Jazz and Goal, plus Ladder target (`#ladderTarget`); reward track (`#track`) above the results; its own How to use. |
| `css/styles.css` | Dark theme. Filter grid uses explicit `--cols` per width (2 @640, 3 @900, 4 @1200, 5 @1480, 6 @1780). Icon tiles `.rq` `.eb` `.ul` have CSS `::after` tooltips from `data-tip`. |
| `js/data.js` | All game data: `RAW` unit list (name, cost, traits, unlockable flag), `ORIGINS`/`CLASSES` breakpoints, `UNIQUES`, `JAZZ_VALUES`, `UNLOCK_HOW`, `COLLAB_GROUPS`, `BUILDS_RAW` (items per unit + role), `ROLE_DEFAULTS`, `PLANNER_ID` (team code ids), `COMPONENT_ICON`, `EMBLEM_RECIPES`, `SLOT_ITEM`, `EMBLEM_TRAITS`, `EMBLEM_ICON_EXT`, `SHOP_ODDS`, `UNIQUE_BY_COST`, `LADDER`. Builds derived objects `TRAITS`, `UNITS`, `BUILDS`, `CONFLICT` (Akali forms). |
| `js/ladder.js` | Ladder page only: `renderTrack()` draws the reward track from `LADDER` and the best comp. |
| `js/art.js` | Image helpers: `artSlug` (& becomes "-and-"), `iconHTML`, `itemIcon`, `emblemIcon`, `monogram` fallback. |
| `js/engine.js` | State `S` + `DEFAULTS` + `save()` (localStorage key `tft19-builder`, wrapped in try/catch), eligibility, scoring, search, item plan, odds, ladder. |
| `js/ui.js` | Rendering and event handlers for every control; results as compact rows (`compRow`) with a detail popup (`compCard` in `#compDlg`), both built from `compData`; copy (team code + text); reset with undo; How to use dialog (`#help`). Both popups are native `<dialog>`s sharing the `.help` frame. |
| `art/` | Local images: `champions/` (webp, Set 19 skins from tft.ninja), `items/` (Data Dragon), `components/` (CamelCase names), `traits/` (svg), `emblems/` (Hyperpop is webp, Prodigy falls back to its trait svg). |
| `history/` | Session log export script and readable logs; `raw/` is private and ignored. |

## How the engine works

- **Search** (`search()`): simulated annealing, 70 restarts x 2600 iterations, then hill-climb polish; returns 6 diverse comps. Runs ~0.3–1.3 s. Speed comes from `fastScore(ids)` using typed arrays (`CNT`, `EMB`, `EUSED`, `UT`); keep new scoring terms cheap and inside `fastScore`.
- **Page mode**: engine reads `document.body.dataset.page`. `LADDER_PAGE` turns on `ladderScore` and the ladder target; `JZ()` returns `"none"` there (no Jazz target or payoff) and `GOAL()` returns `"wide"`. Use `JZ()` / `GOAL()` instead of `S.jazz` / `S.goal` in scoring code.
- **Score** = `scoreParts` (goal) + Jazz payoff + `FOCUS_W[S.focus] * playEval().score` + `ladderScore` (ladder page) − `oddsPenalty` (if `S.odds`) − 5000 x misses. Misses = required traits not met, Smeech's 9-trait condition, Jazz / Collab targets, and the ladder target (`S.ladderTarget`, ladder page).
- **Team size** = `S.level + S.extra`.
- **Emblems**: user emblems (`S.emblems`) plus spare Spatula / Frying Pan (`S.spat`, `S.pan`) crafted greedily by `craftSpares()` into origin / class emblems when +1 reaches a new breakpoint; result in `CRAFTED`. `assignEmblems` picks holders; `leftoverAdvice` suggests what to do with unused spares.
- **Playability** (`playEval`, `PLAY_PTS`): carry and tank cost vs playstyle (Reroll / Fast 8 / Fast 9; auto from level), 5-step priority `S.focus`.
- **Shop odds**: `shopsFor(cost, level)` = min over levels 3..L of 1/(1−(1−p)^5), p = odds% / unique champs at that cost. 7-costs (unlock based) count as 1. Main carry and main tank need 3 copies (heavy penalty); others light. `hitInfo` grades Easy ≤ 20 shops, OK ≤ 60, else Hard, and suggests an easier level.
- **Trait Ladder** (`ladderOf`, `ladderScore`, `ladderTarget`, `nearTraits`): steps from `LADDER`; extra weight at 9, 13, 14 and for being one short of a big step. Old saved `S.ladder` is deleted on load.
- **Ladder climb** (`climbPath`, ladder page): works backward from the final board; each level's board (size L + extra) uses any cost the shop can show by then (no 7-costs; respects bans / unlock rules), scored on non-unique traits plus a bonus for keeping units the next board uses, minus `climbOdds` (per-unit shop-odds penalty like `oddsPenalty`, strength per level in `CLIMB_ODDS_W`, only if `S.odds`). Only fixed cap: `CLIMB_MAX5`, two 5-costs at level 8. Gives add / sell per level. Starts at `CLIMB_FROM` (4).
- **Smeech**: controlled only by `S.smeech` (auto / include / exclude), independent of the unlock list; needs level ≥ 9, maxcost ≥ 7, Jazz not off.
- **Unlockables**: `S.unlockMode` all / mine / none; `S.unlocked` remembers the "mine" list. Clicking a tile while on All/None converts to a Mine list.

## Team code (Copy button)

`"02"` + ten 3-hex-digit `PLANNER_ID`s (`"000"` = empty) + `"TFTSet19"`. Units sorted by cost descending, capped at 10. Confirmed working in game. Clipboard fallback: execCommand, then a selectable textarea.

## Design rules

- The user's global rule: for any UI design work, invoke the **impeccable** skill first and follow it.
- Product UI, dark theme; brass = Jazz accent; cost colours c1–c5; no emoji icons.
- Project-specific preferences the user has stated are listed in [STATUS.md](STATUS.md).

## Gotchas

- When writing JS through a Python heredoc, `"\\n"` turned into real newlines inside JS strings twice. Use `String.fromCharCode(10)` or edit with the Edit tool, then `node --check`.
- localStorage can throw (blocked storage): keep it in try/catch.
- Hidden CSS `::after` tooltips still widen the page. `html` and `body` both have `overflow-x:clip` (on `html` alone it acts as `hidden`, so focus or scripts can still shift the page), and `placeTip` in ui.js adds `tip-l` / `tip-r` so `.ul` `.rq` `.eb` tooltips near the window edge open inward. Give any new tooltip tile the same treatment.
- `S.emblems` is filtered to `EMBLEM_TRAITS` on load; old saved `crown` maps to `extra: 1`. Add a migration whenever a state key changes meaning.
- Game data goes stale with each patch: re-check unlocks, items, odds and ladder rewards against the sources listed in [STATUS.md](STATUS.md).
