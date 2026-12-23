# Current status

The living part of the project notes: update it after every meaningful change (see "Keeping docs up to date" in [CLAUDE.md](CLAUDE.md)). Stable, core information stays in CLAUDE.md.

**Last updated:** 2026-12-24

## Where it lives

- Repository: https://github.com/stickmantkd/tft-set19-comp-builder (public, branch `main`, remote `origin`). GitHub account `stickmantkd`; `gh` is logged in.
- Live site: https://stickmantkd.github.io/tft-set19-comp-builder/ and the Trait Ladder page at `…/ladder.html` (GitHub Pages from `main` / root; redeploys about 1–2 minutes after a push).
- README picture: `.github/workflows/screenshot.yml` retakes it after a push to `main` that changes the site (script `.github/screenshot.mjs`, fixed random seed; shows the filters with an example set, then the first three boards) and saves it as `builder.jpg` on the separate `screenshot` branch. https://stickmantkd.github.io shows the README's first image, so keep it first.
- Git history: rebuilt from the build session, one commit per request with its original date and the request quoted.

## Game data

- Patch 19.2 with the Dec 18 mid-patch update (Annie shield and Jax damage nerfs, bug fixes incl. Smeech counting R&B again; nothing the builder models). 19.2 (Dec 16, official notes checked): only Jazz 4 changed for this tool; costs, traits, breakpoints, unlocks and shop odds are the same. Jazz team values 1/1, 1.5/1.5, 2/1.75 confirmed on 19.2 trackers (seemeta); op.gg still shows older ones.
- Unlocks: Nasus, Renata Glasc, Galio, Syndra are normal shop units; 32 unlockables remain. Sources: TFT wiki, tft-boost, the user's in-game check.
- Item builds: tactics.tools Item Trios, patch 19.2 games Dec 15–17 (81 trios, 11 top single items, Ahri and Seraphine kept from 19.1: no tactics.tools data). Roles: True Damage Akali now AP; hero augment units (Elise, Kennen, Lillia, Olaf, Sett, Renekton) use their most-played tank trio, since their top trios are the augment's carry builds; Annie unchanged (already tank).
- Shop odds: tftflow, TFT Academy, MetaTFT. Trait Ladder rewards: tftraits (approximate).
- Team Planner ids: Blitz. Champion art: tft.ninja. Item and emblem icons: Riot Data Dragon.

## Features

- Filters: level 6–10 and 0–3 extra team slots; spare Spatula / Frying Pan (crafted into emblems); Jazz Exclude / Best / 2 / 3 / 4; Smeech Auto / Include / Exclude; Collab group and 3 / 5 target; playstyle and 5-step Priority; Goal Wide / Balanced / Deep; highest unit cost; Realistic shop odds (on by default); must-include traits (Origins and Classes); emblems held; unlockable units All / Mine / None.
- Comp list: compact rows with units, active traits, total cost, board tier (S–D), playstyle, Copy team code and Copy text. Clicking a row opens the full card in a popup (arrows / ← → move between comps).
- Full card: units, item builds, emblem holders and crafting, Jazz bonus, playstyle, Easy / OK / Hard to hit, active traits; Copy (Team Planner code), Copy text, Lock these units.
- Header: page switch (Comp Builder | Trait Ladder), How to use (help dialog), Reset filters (with undo), Build comps. Collapsible champion pool with lock / ban.
- Trait Ladder page (`ladder.html`): same filters minus Jazz and Goal, plus Ladder target (Highest / 9 / 13 / 14); reward track for steps 2–14 lit up for the best comp; rows show the step reached and how far to the next; the popup card shows the ladder plan and a Level by level climb (board for each level from 4 up: add / sell, traits, rewards reached). Settings are shared with the Comp Builder.

## User preferences

- Icon-only tiles with instant hover tooltips; no `cursor:help` "?" cursor.
- Compact comp cards, wide filters, everything on one page with filters on top.
- Changing Spatula / Pan counts must not auto-build.
- Origins and Classes shown separately.
- How-to-use guidance lives on the site (help dialog), not in the README.
- Docs split: core notes in CLAUDE.md, living state here.
- Results list stays minimal (units, traits, cost, board tier, type, copy buttons); everything else goes in the popup card.

## Recent changes

Newest first; full list in [HISTORY.md](HISTORY.md).

- Automatic README screenshot (GitHub Action). No site changes.
- Hero augment units back to tank builds: Elise, Kennen, Lillia, Olaf, Sett, Renekton (their top builds were the augment's carry builds; Kennen, Olaf, Sett also change role to tank). Asset version `20261218b`.
- Item builds refreshed from 19.2 games (33 changed; Elise, True Damage Akali → AP). Asset version `20261218a`.
- Dec 18 mid-patch checked: no data changes, labels updated.
- Level by level: no fixed limits per cost (removed at the user's request); shop odds decide (`climbOdds`, follows `S.odds`, stronger before level 8, lighter at 8). One exception the user asked for: at most two 5-costs at level 8 (`CLIMB_MAX5`). Asset version `20261217d`.
- Champion pool: faded units show the reason (`whyNot`), e.g. "Needs Lv 10" on Sona.
- Patch 19.2: Jazz 4 gives Jazz champions 50% more; removed the wrong ×2.5 (it was the Dig on This augment).
- Board tier (S–D) shown in comp rows.
- Trait Ladder page: Level by level climb (board per level with add / sell).
- Trait Ladder moved to its own page, `ladder.html`.
- Fixed sideways scrolling on wide screens (edge tooltips open inward).
- Comp list is now compact rows; full details open in a popup card.
- README now has player-facing Patch notes by date.
- Fixed stale cache on the live site: CSS/JS links carry `?v=`.
- Split project notes into core (CLAUDE.md) and living status (this file).
- How to use moved from the README into the site as a help dialog; README links to the live site.
- Pushed to GitHub and turned on GitHub Pages.
- Trait Ladder mode and realistic shop odds.

## Open ideas

- None queued.
