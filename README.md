# TFT Set 19 Comp Builder (Prismatic Tour)

A fast team-comp finder for **Teamfight Tactics Set 19 "Prismatic Tour"**, built around **Jazz**, the trait that gets stronger for every other trait you have active.

Pick your level, emblems and options, press **Build comps**, and get 6 different boards that activate as many traits as possible while still being playable. Copy any board straight into the in-game Team Planner.

Data: patch 19.1 (Dec 8 update).

## How to use

1. Open `index.html` in any browser. There's nothing to install, and it works offline.
2. Set your filters at the top:
   - **Level** and **extra team slots** (0–3)
   - **Spare Spatula / Frying Pan**: the builder crafts them into emblems that fit the board
   - **Jazz**: Exclude, Best, or exactly 2, 3 or 4 Jazz
   - **Smeech**: Auto, Include or Exclude (needs level 9)
   - **Collab** group and Collab 3 or 5 target
   - **Playstyle** (Reroll / Fast 8 / Fast 9) and **Priority**, from more traits to a stronger board
   - **Goal**: Wide, Balanced or Deep, plus **Trait Ladder augment** mode
   - **Highest unit cost**, plus **Realistic shop odds**: avoids units that are hard to find at your level
   - **Must include traits**, **Emblems** you hold, and **Unlockable units** (All, Mine only, or None)
3. Press **Build comps**.

Each comp card shows:
- the units, sorted by cost
- recommended items for the carries and tank
- where to put emblems, and what to craft from your spare Spatulas and Pans
- the Jazz bonus
- how easy the board is to hit (Easy / OK / Hard) and its playstyle
- the Trait Ladder step reached, when that mode is on
- the active traits

Card buttons:
- **Copy**: copies the in-game Team Planner code.
- **Copy text**: copies a plain summary.
- **Lock these units**: keeps the whole board as a starting point for your next build.

The **Champion pool** at the bottom (click to open) lets you lock or ban single units. **Reset filters** clears everything; you can undo it for 6 seconds afterwards.

Your settings are saved in your browser.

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
CLAUDE.md         technical notes (for Claude Code)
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
