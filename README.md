# TFT Set 19 Comp Builder (Prismatic Tour)

**Live site: https://stickmantkd.github.io/tft-set19-comp-builder/**

A fast team-comp finder for **Teamfight Tactics Set 19 "Prismatic Tour"**, built around **Jazz**, the trait that gets stronger for every other trait you have active.

Pick your level, emblems and options, press **Build comps**, and get 6 different boards that activate as many traits as possible while still being playable. Copy any board straight into the in-game Team Planner.

Data: patch 19.1 (Dec 8 update).

## How to use

Open the [live site](https://stickmantkd.github.io/tft-set19-comp-builder/) and press **How to use** at the top for a guide to every option.

To use it offline, download this repository and open `index.html` in any browser. There's nothing to install.

## Host it on GitHub Pages

1. Upload the contents of this folder to a public repository, with `index.html` at the top level.
2. Go to **Settings → Pages**, set Source to **Deploy from a branch**, then pick `main` and `/ (root)`.
3. After about a minute, the site is live at `https://<username>.github.io/<repo>/`.

`history/sessions/raw/` is git-ignored on purpose: it holds private session transcripts.

## Project layout

```
index.html        page layout
css/styles.css    styles
js/data.js        units, traits, items, emblems, shop odds, ladder rewards
js/art.js         image helpers
js/engine.js      settings, scoring and comp search
js/ui.js          controls and result cards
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
