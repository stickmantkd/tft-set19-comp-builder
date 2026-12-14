# TFT Set 19 Comp Builder (Prismatic Tour): notes for Claude

Read this first when working on this project. It is a static web tool for **TFT Set 19 "Prismatic Tour"** that searches for team comps that activate many traits (for the Jazz trait, whose bonus grows with active non-unique traits), with emblem, unlock, Smeech, Collab, playstyle, Trait Ladder and shop-odds options.

- Change history: [HISTORY.md](HISTORY.md)
- Full readable conversation of the build session: [history/sessions/](history/sessions/)
- The user is a Thai student who plays TFT. They write short, informal requests; screenshots often carry the real meaning. They test in game (e.g. confirmed the team code works).

## Run and preview

- No build step. Open `index.html` directly (file:// works) or use the preview server: `.claude/launch.json` in the parent folder (`D:\prang\claude misc`) has config **`tft-comp-builder`** (python http.server on port 8019, `--directory tft-set19-comp-builder`).
- The browser caches JS/CSS hard. After edits: `fetch(url,{cache:'reload'})` each changed file, then `location.reload()`. Tell the user to press **Ctrl+F5**.
- Check syntax after edits: `node --check js/<file>.js`.
- Planned/possible hosting: GitHub Pages (all paths are relative; file name case already matches the code).

## Files

Classic `<script>` tags, **not ES modules** (so file:// works). Load order matters and all top-level names are globals shared across files:

| File | Role |
|---|---|
| `index.html` | Layout: top filter rail (`section.rail`) with grouped controls, then results, collapsible champion pool, footer with sources. |
| `css/styles.css` | Dark theme. Filter grid uses explicit `--cols` per width (2 @640, 3 @900, 4 @1200, 5 @1480, 6 @1780). Icon tiles `.rq` `.eb` `.ul` have CSS `::after` tooltips from `data-tip`. |
| `js/data.js` | All game data: `RAW` unit list (name, cost, traits, unlockable flag), `ORIGINS`/`CLASSES` breakpoints, `UNIQUES`, `JAZZ_VALUES`, `UNLOCK_HOW`, `COLLAB_GROUPS`, `BUILDS_RAW` (items per unit + role), `ROLE_DEFAULTS`, `PLANNER_ID` (team code ids), `COMPONENT_ICON`, `EMBLEM_RECIPES`, `SLOT_ITEM`, `EMBLEM_TRAITS` (22), `EMBLEM_ICON_EXT`, `SHOP_ODDS`, `UNIQUE_BY_COST`, `LADDER`. Builds derived objects `TRAITS`, `UNITS`, `BUILDS`, `CONFLICT` (Akali forms). |
| `js/art.js` | Image helpers: `artSlug` (& becomes "-and-"), `iconHTML`, `itemIcon`, `emblemIcon`, `monogram` fallback. |
| `js/engine.js` | State `S` + `DEFAULTS` + `save()` (localStorage key `tft19-builder`, wrapped in try/catch), eligibility, scoring, search, item plan, odds, ladder. |
| `js/ui.js` | Rendering and event handlers for every control and the result cards; copy (team code + text); reset with 6 s undo. |
| `art/` | Local images: `champions/` (94 webp, Set 19 skins from tft.ninja), `items/` (Data Dragon), `components/` (10, CamelCase names), `traits/` (47 svg), `emblems/` (21; Hyperpop is webp, Prodigy falls back to its trait svg). |

## How the engine works

- **Search** (`search()`): simulated annealing, 70 restarts x 2600 iterations, then hill-climb polish; returns 6 diverse comps. Runs ~0.3–1.3 s. Speed comes from `fastScore(ids)` using typed arrays (`CNT`, `EMB`, `EUSED`, `UT`); keep new scoring terms cheap and inside `fastScore`.
- **Score** = `scoreParts` (goal: wide / balanced / deep) + Jazz payoff + `FOCUS_W[S.focus] * playEval().score` + `ladderScore` (if `S.ladder`) − `oddsPenalty` (if `S.odds`) − 5000 x misses. Misses = required traits not met, Smeech's 9-trait condition, Jazz / Collab targets.
- **Team size** = `S.level + S.extra` (extra slots 0–3).
- **Emblems**: user emblems (`S.emblems`, max 3 each) plus spare Spatula / Frying Pan (`S.spat`, `S.pan`) crafted greedily by `craftSpares()` into origin / class emblems when +1 reaches a new breakpoint; result in `CRAFTED`. `assignEmblems` picks holders; `leftoverAdvice` suggests what to do with unused spares.
- **Playability** (`playEval`, `PLAY_PTS`): carry and tank cost vs playstyle (Reroll / Fast 8 / Fast 9; auto from level), 5-step priority `S.focus`.
- **Shop odds**: `shopsFor(cost, level)` = min over levels 3..L of 1/(1−(1−p)^5), p = odds% / unique champs at that cost. 7-costs (unlock based) count as 1. Main carry and main tank need 3 copies (heavy penalty); others light. `hitInfo` grades Easy ≤ 20 shops, OK ≤ 60, else Hard, and suggests an easier level.
- **Trait Ladder** (`ladderOf`, `ladderScore`, `nearTraits`): steps from `LADDER`; extra weight at 9, 13, 14 and for being one short of a big step.
- **Smeech**: controlled only by `S.smeech` (auto / include / exclude), independent of the unlock list; needs level ≥ 9, maxcost ≥ 7, Jazz not off.
- **Unlockables**: `S.unlockMode` all / mine / none; `S.unlocked` remembers the "mine" list. Clicking a tile while on All/None converts to a Mine list.

## Team code (Copy button)

`"02"` + ten 3-hex-digit `PLANNER_ID`s (`"000"` = empty) + `"TFTSet19"`. Units sorted by cost descending, capped at 10. Confirmed working in game. Fallback for clipboard: execCommand, then a selectable textarea.

## Design rules

- The user's global rule: for any UI design work, invoke the **impeccable** skill first and follow it.
- Product UI, dark theme; brass = Jazz accent; cost colours c1–c5; no emoji icons.
- User preferences learned in this project: icon-only tiles with instant hover tooltips (no `cursor:help` "?" cursor); compact comp cards, wide filters; everything on one page with filters on top; changing Spatula / Pan counts must **not** auto-build; Origins and Classes shown separately.

## Gotchas

- When writing JS through a Python heredoc, `"\\n"` turned into real newlines inside JS strings twice. Use `String.fromCharCode(10)` or edit with the Edit tool, then `node --check`.
- localStorage can throw (blocked storage): keep it in try/catch.
- `S.emblems` is filtered to `EMBLEM_TRAITS` on load; old saved `crown` maps to `extra: 1`. Add a migration whenever a state key changes meaning.
- Data is for patch 19.1 (Dec 8 update). Nasus, Renata Glasc, Galio, Syndra are normal shop units now (32 unlockables remain). Item builds come from tactics.tools Item Trios (Dec 8–10). Re-check sources when a new patch lands.
- Sources used: tftflow / TFT Academy / MetaTFT (shop odds), tftraits (Trait Ladder rewards, approximate), Blitz (planner ids), tactics.tools (items), wiki + tft-boost (unlocks).

## Keeping history up to date

After a meaningful change, add a line to [HISTORY.md](HISTORY.md). To refresh the readable session log, run (raw transcripts live in `C:\Users\Advice\.claude\projects\D--prang-claude-misc\`):

```
python -I history/export_session.py <transcript.jsonl> history/sessions/<name>.md <email-to-redact>
```

`history/sessions/raw/` holds the raw `.jsonl` transcripts. They contain private details, so they are git-ignored; never publish them.
