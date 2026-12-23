# TFT Set 19 Comp Builder (Prismatic Tour)

**Live site: https://stickmantkd.github.io/tft-set19-comp-builder/** · Trait Ladder page: https://stickmantkd.github.io/tft-set19-comp-builder/ladder.html

A fast team-comp finder for **Teamfight Tactics Set 19 "Prismatic Tour"**, built around **Jazz**, the trait that gets stronger for every other trait you have active.

Pick your level, emblems and options, press **Build comps**, and get 6 different boards that activate as many traits as possible while still being playable. Copy any board straight into the in-game Team Planner.

![The filters with two emblems and a Spatula set, and the boards they produce](https://raw.githubusercontent.com/stickmantkd/tft-set19-comp-builder/screenshot/builder.jpg)

Data: patch 19.2 with the Dec 18 update, item builds from 19.2 games.

## How to use

Open the [live site](https://stickmantkd.github.io/tft-set19-comp-builder/) and press **How to use** at the top for a guide to every option.

To use it offline, download this repository and open `index.html` in any browser. There's nothing to install.

## Patch notes

Newest first. The full developer change log is in [HISTORY.md](HISTORY.md).

### Dec 18, 2026
- **Item builds refreshed** from patch 19.2 games: 33 units have a new build. True Damage Akali is now treated as an AP carry, because that's what players build on her. Units with a hero augment (Elise, Kennen, Lillia, Olaf, Sett, Renekton) get tank builds, because their most-played builds are the augment's carry builds.
- Checked the **Dec 18 mid-patch update** (Annie and Jax nerfs, bug fixes). It changes nothing the builder uses, so comps stay the same.

### Dec 17, 2026
- Level by level plans now follow **Realistic shop odds** instead of fixed limits per unit cost: hard-to-find units only when they're worth it, and strictest at low levels. Level 8 boards use at most two 5-costs.
- Cheap units you already bought can stay in the plan at higher levels.

### Dec 16, 2026
- Faded units in the Champion pool now say why you can't use them, like "Needs Lv 10" on Sona.
- Updated for **patch 19.2**: at Jazz 4, Jazz champions now get 50% more Health and Damage Amp, and the builder counts it.
- Fixed the "on Jazz units" bonus, which was shown too high (that number belongs to the Dig on This augment).
- Each comp in the list now shows its board tier (S to D) next to the playstyle, on both pages.

### Dec 14, 2026
- Level by level plans are more realistic: at most one 3-cost at level 4, two at levels 5–6, and no 4-costs before level 8.
- **Trait Ladder: level by level**: each comp's card now shows a board for every level from 4 up, with what to add and sell and which ladder rewards you reach at each level. Also in Copy text.
- **Trait Ladder page**: Trait Ladder mode moved to its own page. Pick a target step (Highest, 9, 13 or 14), see the reward track light up for your best comp, and get a plan to reach the next reward. Switch pages at the top.
- The Jazz trait now stands out in brass and comes first in each comp's trait list.
- Fixed the page scrolling sideways on wide screens; hover names near the right edge now open to the left.
- **Compact comp list**: each comp is one row with its units, active traits, cost, playstyle and copy buttons. Click a row for the full card with items, emblems, Jazz bonus and more.
- **How to use** button: a guide to every option, right on the site.
- **Trait Ladder mode**: plans boards around the Trait Ladder augment's reward steps and shows how close each comp is to the next one.
- **Realistic shop odds** (on by default): avoids units that are hard to find at your level. Each comp shows whether it's Easy, OK or Hard to hit.
- **Extra team slots** now go from 0 to 3 instead of a single +1.
- **Reset filters** button, with 6 seconds to undo.
- **Smeech** now has its own Auto / Include / Exclude setting, separate from the unlockable units list.

### Dec 10, 2026
- Updated for the **Dec 8 patch**: Nasus, Renata Glasc, Galio and Syndra are normal shop units now.
- Item builds updated from games played after the patch.

### Dec 6, 2026
- **Must include traits**: tick traits every comp must turn on, split into Origins and Classes.
- Emblems now show their real item icons.

### Dec 5, 2026
- **Spare Spatula and Frying Pan**: the builder crafts them into the emblem that makes the best board and shows the recipe.
- **Playability**: comps now weigh carry and tank cost, with Reroll / Fast 8 / Fast 9 playstyles and a 5-step Priority.
- **Copy** gives an in-game Team Planner code.
- **Smeech** option, and Set 19 skin art for every champion.
- Unlockable units: All / Mine only / None, with search.
- New one-page layout with filters on top and a collapsible champion pool.

### Dec 4, 2026
- **Collab** group picker and Collab 3 / 5 target.
- Option for unlockable units.

### Dec 2, 2026
- First release: comp builder with Jazz and emblem options, champion icons and item recommendations.

## Host it on GitHub Pages

1. Upload the contents of this folder to a public repository, with `index.html` at the top level.
2. Go to **Settings → Pages**, set Source to **Deploy from a branch**, then pick `main` and `/ (root)`.
3. After about a minute, the site is live at `https://<username>.github.io/<repo>/`.

`history/sessions/raw/` is git-ignored on purpose: it holds private session transcripts.

## Project layout

```
index.html        Comp Builder page
ladder.html       Trait Ladder page
css/styles.css    styles
js/data.js        units, traits, items, emblems, shop odds, ladder rewards
js/art.js         image helpers
js/engine.js      settings, scoring and comp search
js/ui.js          controls and result cards (both pages)
js/ladder.js      Trait Ladder reward track
art/              champion, item, component, trait and emblem images
CLAUDE.md         core technical notes (for Claude Code)
STATUS.md         current status: links, data, features, recent changes
HISTORY.md        change history
history/          build session log and export script
```

## Data sources

- **Item builds:** tactics.tools Item Trios
- **Shop odds:** tftflow, TFT Academy and MetaTFT
- **Trait Ladder rewards:** tftraits (approximate)
- **Team Planner ids:** Blitz
- **Unlock conditions:** TFT wiki and tft-boost
- **Images:** champion art from tft.ninja, item icons from Riot Data Dragon

Shop-odds estimates don't account for units other players are holding.

## Disclaimer

This is a fan project. It isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games and all associated properties are trademarks or registered trademarks of Riot Games, Inc.
