# Palquest front-end prototypes

Static HTML, CSS and JavaScript prototypes for the Interactive Encyclopedia of the Palestine Question. They show the intended design and interaction for the home page and the chronology pages.

These are prototypes, not the production site. They are meant to be implemented in the Drupal theme on the development site, not copied across as they are.

- Development site: https://questdev.palestine-studies.org/en
- Target theme: `bbCustomIPS` (Drupal 10, subtheme of Bootstrap Barrio)
- The prototypes are shown in English. Arabic (right-to-left) is not covered here.

## Running the prototypes

There is no build step. Open any `.html` file in a browser. To avoid path issues, serve the repo root with a static server, for example:

```
python3 -m http.server 8000
```

Then open http://localhost:8000/home.html.

## Pages

| File | Page | Notes |
| --- | --- | --- |
| `home.html` | Home (desktop and mobile) | Single file with inline CSS and JavaScript, including its own header code. |
| `chronologies.html` | Chronologies hub | Two cards: overall and thematic chronology. |
| `chronologies-overall.html` | Overall chronology | Timeline from 1500 to 2020, periods, events, search and filters. |
| `chronologies-thematic.html` | Thematic chronologies | Four categories, grid and timeline views of 39 themes. |
| `thematic-example-long.html` | Example theme (long) | Example page with 36 events. |
| `thematic-example-short.html` | Example theme (short) | Example page with 56 events. |

## Repository layout

```
*.html                 Page prototypes (see table above)
assets/
  web/                 Web-ready files used by the prototypes: resized images,
                       logos, shared CSS and JS, event data, period images
  thematic/            Project photos used by the thematic example pages
  fonts/               Lyon Text and Suisse Intl (licensed, git-ignored)
  (other files)        Original files supplied by the designer. Do not edit.
_work/                 Working files and notes (git-ignored)
docs/                  Local output folder (git-ignored)
```

New pages follow the same pattern: the page at the root, its assets in `assets/web/`.

## Shared code

- `assets/web/site-header.css` and `assets/web/site-header.js`: the header, language dropdown and side menu. Used by the chronology pages and the example pages. `home.html` does not use them and has its own header code, so merging the two is a sensible first step.
- `assets/web/overall-events.js`: the event data for the overall chronology, also loaded by the thematic pages. Each event has `id`, `date`, `y` (decimal year), `title`, `cls` (for example `xl` for key events), `meta`, `period`, and `img`. The file header records that it was generated from the Palquest export of June 2023.

## Design conventions

Keep these consistent when adding or changing pages.

- **Layout:** one container, max-width 1320px, with a 12px text inset. The header, banner and content share the same left and right edges.
- **Colours:** ink `#0f2a20`, accent green `#2f8664`, light green `#e6f2ec`, rules `#dfe5e1`, dark banner and menu green `#06281e`. Light theme only; there is no dark mode.
- **Fonts:** Lyon Text for serif titles, Suisse Intl for text and UI. One weight each, with `font-synthesis: none`.
- **Breakpoint:** 960px. Below this, the three columns become tabs.
- **Hover:** rows get a light green background; titles turn green with a thin underline; sections and events show a small arrow. Images zoom slightly (scale 1.05). No click or ripple effects.
- **Clickable areas:** the whole row or card is the link, not only its text.
- **Panels:** event panels and the side menu slide in from the right and close on Close, a click outside, or Escape. Event panels end with a dark "Open event in chronologies" button.
- **Archival photos:** 75% `#06281E` overlay, then multiply with `#C7D7CD`.
- **Image crops:** featured images use a 3:2 crop. Hub images must keep their width-to-height ratio so the cards stay aligned.
- **Accessibility:** keyboard focus and operation, alt text on images, and `prefers-reduced-motion` respected (the banner stops changing).

## Fonts

The prototypes load Lyon Text and Suisse Intl. The live theme also references fonts that have no font file, so those rules fall back to system fonts:

- PP Neue Montreal (home card labels)
- Fedra Serif Arabic Medium (side menu headings)
- Fedra Sans Arabic Bold and Book (platform header and side menu links)

Decide for each rule whether to add the licensed font file or switch to Suisse Intl or Lyon Text. The font files are licensed for the site's domain only. Do not publish them elsewhere.

## Images

- Use the `assets/web/` copies in pages, not the originals in `assets/`. Web copies are resized to a maximum of 1200px. Banner photos have `-1200` versions for phones.
- Some placeholder images in the chronology scripts load from `external-content.duckduckgo.com`. Replace them with project images before production.

## Known gaps in the prototypes

- Event descriptions and the example theme texts are placeholders. Highlight titles on the examples are taken from review screenshots.
- Links do not navigate, except within the prototypes.
- Page text is copied from the development site as of 17 November 2026.
- The prototype loads all event data at once. In production, load each period's events when it is opened.

## Working on the repo

- Edit the HTML, CSS and JavaScript files directly. There is no build step.
- Do not edit the originals in `assets/`.
- `_work/`, `docs/` and `assets/fonts/` are git-ignored. Keep them out of commits.
- `REVIEW-NOTES.md` is the design review log, with page-by-page points from the review.

Maintainer: Giorgio Uboldi (GitHub: giorgiouboldi).
