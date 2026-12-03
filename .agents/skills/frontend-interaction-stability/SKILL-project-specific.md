# Project-specific interaction stability rules

> **This file is the project-specific half**: everything bound to this repository. The portable
> rules are in the generic `SKILL.md` of the `frontend-interaction-stability` skill.

## Journeys

`tests/journeys.json`: one file for the whole site (a single page with three profile tabs and five
languages).

## Running

Serve the repository root over HTTP (the self-hosted fonts do not load from `file://`):

```bash
python -m http.server 8765 --bind 127.0.0.1
```

Then, from the repository root, in a second shell:

```bash
npm run test:stability
```

The script writes its screenshots, videos and `report.json` to `tests/report/`, which git ignores.

## Viewports

Smallest: 375 × 740 (phone). Largest: 1920 × 1080. Also 1366 × 768, the smallest common laptop.

## Accepted exceptions

- `"scroll": "any"` on a tab clicked from a scrolled page, the current tab included: the page
  scrolls back to the start of the profile, just under the docked navigation bar, which keeps its
  place on screen.
- `"anchors": "any"` on the steps where the user scrolls (`scrollTo`) and on a browser Back that
  restores the top of the page: the sticky navigation bar travels with the page until it docks,
  which is scrolling, not a layout change.

## Extra Definition of Done steps

- No console error or warning on load in any of the five languages: `app.js` warns about every
  missing translation and every review language that `ui.sourceLanguages` does not name.
- Print preview (A4) of each profile in each language: every profile fits on two pages, without a
  blank last page.
