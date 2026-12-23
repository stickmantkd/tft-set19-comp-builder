# Change history

What was built, in order, with the user's request behind each change. The whole conversation is in [history/sessions/2026-12-session-dfde40d3.md](history/sessions/2026-12-session-dfde40d3.md) (Claude Code session `dfde40d3-282b-4566-b8a2-85574ca4399d`, 2026-12-02 → 2026-12-14).

## 2026-12-02: first version
- **Comp builder** ("quickly create a comp, option for emblem and include Jazz or not"). Single HTML file with all 94 Set 19 units, trait data, and a search that maximises active traits. Jazz: Exclude / Best / exactly 2, 3, 4. Emblems up to 3 per trait with holder suggestions. Level 6–10, max unit cost, Goal Wide / Balanced / Deep. Champion pool with lock / ban.
- Fixed: localStorage blocked in preview (try/catch). Search was 8.5 s; rewrote scoring with typed arrays (`fastScore`), now ~1 s.
- **Champion icons** on unit tiles.
- **Item recommendations** for each carry (and tank).

## 2026-12-04
- **Collab** group picker (40 preset groups) and Collab 3 / 5 target.
- **Unlockable units** option, then a **search bar** for the "Mine" list.

## 2026-12-05
- **Smeech** option (needs level 9).
- **Set 19 skin art** for every champion.
- **Copy**: first a text summary; user meant the in-game **Team Planner code**. Built it from Blitz planner ids; user confirmed "it works in game". Copy text kept as a second button.
- **Split into files** (index.html, css/, js/, art/ saved locally) for faster loading and cheaper edits.
- Layout: more filter space, smaller comp cards; items shown as icons only.
- **Playability scoring**: carry / tank cost matters (4-cost carry + 4-cost tank beats 4 + 3); Reroll / Fast 8 / Fast 9 playstyle; Priority made a 5-step scale.
- Collab search fixed (punctuation / spaces, changing group after auto-pick).
- Filters wider, comps smaller; Emblems moved before Unlockables.
- **Collapsible champion pool**; **one-page layout** with filters on top; moved controls closer per screenshot.
- **Spare Spatula / Frying Pan**: crafted into emblems inside the search, so the board is planned around them.
- Fixed: +/− overlap on spare steppers; "?" cursor on items (now instant CSS tooltips); R&B icon 404.
- Unlockables icon-only with hover name + unlock condition.
- Changing Spatula / Pan no longer auto-builds ("dont do that").
- Unlockables: All / Mine only / None presets (Mine list remembered) + Clear button.

## 2026-12-06
- **Must include traits** checkboxes, then icon-only with hover name, then split into **Origins** and **Classes**.
- **Emblem section** icon-only with hover name, using the real emblem item icons.

## 2026-12-10: patch update
- Patch 19.1 (Dec 8 update): Nasus, Renata Glasc, Galio, Syndra no longer need unlocking (32 unlockables remain).
- **Item builds** refreshed from tactics.tools Item Trios (Dec 8–10 games); six role changes (Rakan tank, Kennen AP, Sett AD, Annie tank, Locke AP, Katarina AP).

## 2026-12-14
- **Smeech** no longer depends on the unlock list: Auto / Include / Exclude on its own.
- **Extra team slots** 0–3 (was a single +1 Crown toggle; old saves migrate).
- **Reset filters** button with 6 s undo.
- **Trait Ladder mode** (augment): checkbox under Goal, sets Goal to Wide, scores ladder steps (big weight at 9, 13, 14), card shows step reached, next reward and how to close a 1–2 trait gap. Tested: step 9 at L8–9, 13 at L10 with an emblem + 2 Spatulas, 14 with +1 slot.
- **Realistic shop odds** (on by default): penalises hard-to-hit units for your level (main carry / tank need 3 copies); card shows Easy / OK / Hard to hit with the hardest unit and an easier level. Cut 5-costs at L7–9 with trait counts nearly unchanged.
- Discussed hosting on **GitHub Pages** (works as is; not set up yet).
- Added this file, [CLAUDE.md](CLAUDE.md), and the session log under `history/`.
- Project named **TFT Set 19 Comp Builder (Prismatic Tour)** (page title, header, README, CLAUDE.md).
- Git history rebuilt from the session (one commit per change, original dates) and pushed to GitHub.
- **How to use** button in the header opens a help window (moved from the README); README links to the live site.
- Project notes split: core in CLAUDE.md, living state in STATUS.md (imported by CLAUDE.md); GitHub and Pages info added.
- CSS/JS links get a `?v=` version so browsers fetch fresh files after each deploy (fixes How to use not working on the live site).
- README gets a player-facing **Patch notes** section, newest first.
- Results became compact rows (units, traits, cost, type, copy buttons); the full card opens in a popup with previous/next.
- Fixed sideways page scroll caused by hidden edge tooltips: html overflow-x clip, tooltips near the edge open inward.
- Comp rows spaced out: more room between unit icons, trait chips and the two lines.
- Jazz trait highlighted in brass and listed first in comp rows and the detail card.
- Trait Ladder moved to its own page (ladder.html): ladder target, reward track, step stats in rows; main page drops the ladder checkbox and links to it. Settings shared; Jazz ignored on the ladder page.
- Trait Ladder page: "Level by level" climb in the comp popup and Copy text (climbPath in engine.js): a board per level from 4 up, add/sell moves, traits and new reward steps.
- Ladder climb: per-level cost caps from shop odds (climbCaps): a cost needs ≥15% odds; under 30% only 1 (15–19%) or 2 (20–29%) units of it. Fixes unrealistic boards like two 3-costs at level 4.

## 2026-12-16
- Board tier badge (S–D, from playEval) shown next to the playstyle in comp rows on both pages; hover shows the strength score and notes.
- `overflow-x:clip` on `body` too, so focus or scripted scrolling can't shift the page sideways.
- Patch 19.2: `JAZZ_UNIT_MULT` is now per tier ([1, 1, 1.5]); the old flat 2.5 came from the Dig on This augment text, not the trait. The Jazz 4 extra is in the score, weighted by the share of Jazz units. No other 19.2 change touches the data. Item builds still 19.1.
- Champion pool: faded units show a short reason (`whyNot(u)` in engine.js, mirrors `eligible`), after Sona looked broken at level 9.
- Ladder climb: caps now use the best odds up to each level (they wrongly limited 1- and 2-costs from level 7); collapsible "Unit limits per level" table in the popup, generated from `climbCaps`.

## 2026-12-17
- Ladder climb limits loosened ("loosen the restriction"): the odds formula is replaced by the `CLIMB_LIMITS` table. Lv5 three 3-costs, Lv6 one 4-cost, Lv7 two, Lv8 two 5-costs (user's number), Lv9 three; Lv4 unchanged.
- Ladder climb also uses shop odds (`climbOdds`) under the `CLIMB_LIMITS` maximums, when Realistic shop odds is on.
- Ladder climb: `CLIMB_LIMITS` and the limits table removed again at the user's request; shop odds alone decide, with `CLIMB_ODDS_W` raised before level 8 so level 4 boards don't get two 3-costs.
- Ladder climb: at most two 5-costs at level 8 (`CLIMB_MAX5`, user's number) and lighter odds there (weight 8) so plans can actually hold 5-costs they keep.

## 2026-12-18
- Dec 18 mid-patch (Riot's 19.2 page): Annie shield 325/375/525 → 300/350/475 AP, Jax empowered attack 200/300/480 → 190/285/450 AP; bug fix: Smeech counts R&B toward his unlock again (the builder already counts R&B as a non-unique trait). No data changes; patch labels updated.
- Item builds refreshed from tactics.tools (patch 19.2, games Dec 15–17): 81 most-played trios, 11 units under 30 trio games use top single items from tactics.tools stats, Ahri and Seraphine keep 19.1 builds (no unit page data). Role conflicts: Nunu and Rakan use their most-played tank trio; Elise and True Damage Akali changed to AP (all top trios AP). Baron Nashor stays on general picks. 33 builds changed.
- Hero augment units set to their most-played 19.2 tank trio: the user pointed out Elise's AP trios come from her hero augment, then asked to check the rest. Hero augments (Blitz list): Elise, Kennen, Lillia, Olaf, Sett, Annie, Renekton. Elise and Sett → Crownguard, Spirit Visage, Gargoyle Stoneplate; Kennen, Lillia, Olaf → Gargoyle Stoneplate, Sunfire Cape, Thief's Gloves; Renekton → Spirit Visage, Gargoyle Stoneplate, Warmog's Armor. Kennen (AP), Olaf and Sett (AD) now tank. Annie unchanged (her builds are tank).

## 2026-12-24
- **Automatic README screenshot** ("Automatic screenshot"): a GitHub Action sets a few example filters and presses Build comps after each site change and saves the picture on the `screenshot` branch, so `main` gets no automatic commits.
