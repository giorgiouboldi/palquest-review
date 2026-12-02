# Palquest front-end review

Design and interaction proposals for the Interactive Encyclopedia of the Palestine Question. Each page is a static prototype: open the HTML file in a browser. Images and fonts are in `assets/`.

## Header and nav

Applies to all pages.

**Banner and logo (home)**
- As requested the IPS logo is in the bottom-left of the banner, labelled "A project by".
- The logo and text in the banner and navigation bar now share the same side margins as the columns below, so everything lines up.
- The banner is a series of archival photos that fade slowly into each other every 5 seconds, instead of a single image. This gives the site a stronger visual identity and shows more of the archive.

**Navigation bar (home)**
- Once the columns reach the top, the navigation bar appears and each column scrolls on its own.

**Language switch**
- The language switch is now a dropdown (English, Arabic). The current language has a checkmark, and Arabic is written in Arabic script so Arabic speakers can find it.

**Mobile**
- The navigation bar uses the compact logo that was developed in the identity design phase: English on the English site, Arabic on the Arabic site. The logo files can be provided again if needed.
- The compact logo is used in the header of the chronologies hub and the overall chronology.

## Home (desktop and mobile)

Prototype: [home.html](home.html)

**Scrolling**
- The page scrolls more naturally. The intro banner stays in place and the three columns slide up over it.
- Column titles stay pinned while scrolling, with the labels "Editors' selection" and "17 November".
- A white gradient at the bottom of each column shows there is more to scroll.

**Sections**
- Search is now listed with the sections, after Documents, and opens a search box in place. Search is one of the main ways into the encyclopedia, so it should be on the home page.

**Featured**
- All featured images use the same 3:2 crop, so the column looks even instead of mixing tall and wide images.
- The "Highlight" and "Biography" labels use the site's font (Suisse). On the live site they show in Times because a font file is missing.

**Event panel**
- The panel closes when you click anywhere outside it, as well as with Close or the Escape key.
- An "Open event in chronologies" button replaces the small icon next to the title. A labelled button makes it clearer what the link does.

**Hover and click**
- The whole row or card is clickable, not only the text. This also makes items easier to tap on mobile.
- Hovering a section or event highlights the row in light green and shows an arrow.
- Hovering a featured item shows "Read highlight →" or "Read biography →".
- Images in Featured and It happened today zoom in slightly on hover.

**Mobile**
- The three columns become tabs (Sections, Featured, Today), so each list is one tap away instead of a long scroll.
- The tab bar stays pinned under the navigation bar, and switching tabs jumps back to the top of the column.

**Performance**
- Try to reduce the size of images if possible to reduce the loading time. 

**Accessibility notes (general)**
- Everything works with the keyboard: Escape closes the panel and menus, and focus returns to where you were.
- Every image has a text description, and the banner logo is the page's main heading.
- Animations are reduced, and the banner photos stop changing, for visitors who turn motion down in their system settings.

## Chronologies hub (desktop and mobile)

Prototype: [chronologies.html](chronologies.html)

**Content**
- The "The requested page could not be found" line under the intro is removed. The page title on /chronologies also reads "Page not found", so the route needs checking.
- The intro matches the live site: title on the left, the paragraph on the right, with a thin rule underneath.
- Each section shows its count between the title and the description: 13 periods (Overall Chronology) and 39 themes (Thematic Chronologies). The count is styled like the years on the live thematic page.

**Layout**
- The two sections sit side by side, each with an image above its title.
- A thin vertical line divides the two blocks, with space on both sides.
- "Explore section →" sits under the description.
- Each card has one picture, chosen to stand for its section: the overall chronology card uses `assets/web/overall-chronology.jpg`, and the thematic chronology card uses `assets/web/thematic-chronology.jpg`.
- Both pictures were made from photographs already used in the periods and thematic chronologies, so the hub introduces the archive with images the reader will see again inside each section.
- The two images are shown below as they appear on the hub. Replacing either one only means swapping the file, as long as it keeps the same width-to-height proportion so the cards stay aligned.

![Overall chronology picture on the hub](assets/web/overall-chronology.jpg)

![Thematic chronology picture on the hub](assets/web/thematic-chronology.jpg)

**Hover and click**
- The whole card is clickable, with a hover effect similar to the home page: a light green background, the title turns green with an underline, and the image zooms in slightly.

**Mobile**
- The two blocks stack, with the image above the text, and the divider is hidden.

## Overall chronology (desktop and mobile)

Prototype: [chronologies-overall.html](chronologies-overall.html)

**Timeline scale**
- The years axis is compressed from 1500 to 1900 and linear from 1900 to 2020, so the recent decades get more room.
- Axis labels are 12px and sit above a thin tick line, matching the Figma design.
- Between 1500 and 1900 there are three unlabelled century tick marks, at 1600, 1700 and 1800.

**Periods**
- Periods are compact rows: the title is left-aligned, the dates appear on hover, and a thin timeline strip runs under each title.
- Opening a period shows its description, a picture with caption, and its events. The open period header stays under the sticky bar until the period ends.

**Event rows and panel**
- Each event row has a date column, a title and a small thumbnail. Key events are shown larger than main events.
- The event panel uses dark 16px headings with a rule underneath, and closes with its Close button, a click outside, or Escape.

**Toolbar and filters**
- The toolbar has a search box ("Search events...") and a "Show" dropdown with All, Main events and Key events.
- The Filters panel is full height, with four columns and dropdowns. Groups with sub-items can be expanded, and the Apply and Reset buttons stay pinned to the bottom.
- "Jump to year" scrolls to the first event from that year in All events, and in Periods it opens the period that contains that year.

**Mobile**
- The layout is stacked as on the other pages. The search and view options open as rows under the toolbar buttons.

## Thematic chronology (desktop and mobile)

Prototypes: [chronologies-thematic.html](chronologies-thematic.html) (list of themes), [thematic-example-long.html](thematic-example-long.html) ("Regulating Palestinian Land") and [thematic-example-short.html](thematic-example-short.html) ("Military Operations and Zionist Ethnic Cleansing").

**Theme list (chronologies-thematic.html)**
- Category filter: in Grid view the four categories are vertical tabs on the left, each with its number of themes. The active tab is shown with dark text, and the tabs sit on the same left and right edges as the header and toolbar.
- In Timeline view the category dropdown ("Show") stays in the toolbar, because the tabs are hidden there. Both controls filter the same list.
- Hovering a tab turns its text green. On mobile the tabs become rounded chips in a horizontal row above the list, and the selected chip is filled dark.
- Grid cards: two columns with a larger image, title and years. Hovering a card underlines its title and zooms its image slightly.
- Timeline rows: years are always visible, and the title underlines on hover.
- The timeline axis has the same three unlabelled century ticks (1600, 1700, 1800) between 1500 and 1900 as the overall chronology.

**Example pages (long and short)**
- Header: a large title, the number of events (36 on the long page, 56 on the short page), and an introduction beside a photo with a caption. On mobile the text and photo stack full width, and the photo keeps a 4:3 ratio.
- Related Highlights: on the short page these are a single horizontal row with the arrows aligned to the right of the heading. The row has a light white fade on its right edge to show there is more to scroll. The scrollbar is hidden, and the fade and arrows disappear when every highlight fits, for example when there is only one.
- Highlight cards: a 105px image with the title and subtitle beside it. Hovering a card lifts it slightly, zooms the image and underlines the title in green.
- Timeline: a "Related Events" heading sits above a year axis. Years are shown above the axis, ticks hang below it, and a thin grey baseline runs the full width. Each event row has a date, title and optional thumbnail. Key events are shown larger, and the short page shows the first-phase range as a band.
- Breadcrumb: "← Chronologies / Thematic Chronologies" above the title.

**Placeholders and copyright**
- Event descriptions and the example texts are placeholders. Highlight titles on the examples were taken from the screenshots supplied for the review; the final text comes from the thematic chronology data.
- Images are the project photos in `assets/thematic/`.
