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
- Each section shows its count between the title and the description: 13 periods (Overall Chronology) and 39 themes (Thematic Chronologies). The count is styled like the years on the live thematic page.

**Layout**
- The two sections sit side by side, each with an image above its title.
- Both pictures were made from photographs already used in the periods and thematic chronologies, so the hub introduces the archive with images the reader will see again inside each section.

<p align="center">
  <img src="assets/web/overall-chronology.jpg" alt="Overall chronology picture on the hub" width="48%">
  <img src="assets/web/thematic-chronology.jpg" alt="Thematic chronology picture on the hub" width="48%">
</p>

**Mobile**
- The two blocks stack, with the image above the text, and the divider is hidden.

## Overall chronology (desktop and mobile)

> **NOTE:** The visualization and the data are not real. They are placeholders, and there are sometimes mistakes in the visualization, content and images.

Prototype: [chronologies-overall.html](chronologies-overall.html)

**Breadcrumb**
- Breadcrumb: "← Chronologies / Overall Chronology" above the title.

**Timeline scale**
- The years axis is compressed from 1500 to 1900 and linear from 1900 to 2020, so the recent decades get more room.
- Axis labels are 12px and sit above a thin tick line, matching the Figma design.
- Between 1500 and 1900 there are three unlabelled century tick marks, at 1600, 1700 and 1800.

**Periods**
- Periods are compact rows: the title is left-aligned, the dates appear on hover, and a thin timeline strip runs under each title.
- Opening a period shows its description, a picture with caption, and its events. The open period header stays under the sticky bar until the period ends.
- Periods and events have been redesigned in size to display more content to the user.

**Toolbar and filters**
- The toolbar has a search box ("Search events...") and a "Show" dropdown with All, Main events and Key events.
- The switch between Periods and All events is now a switch, not a dropdown. There is space for it, and the options should not be hidden from the user.
- The Filters panel is full height, with four columns and dropdowns. Groups with sub-items can be expanded, and the Apply and Reset buttons stay pinned to the bottom.
- "Jump to year" scrolls to the first event from that year in All events, and in Periods it opens the period that contains that year.

**Mobile**
- The layout is stacked as on the other pages. The search and view options open as rows under the toolbar buttons.

## Thematic chronologies (desktop and mobile)

Prototype: [chronologies-thematic.html](chronologies-thematic.html) (list of themes)

**Theme list (chronologies-thematic.html)**
- Breadcrumb: "← Chronologies / Thematic Chronologies" above the title.
- Category filter: in Grid view they have been improved with the number of chronologies.
- On mobile the categories appear as rounded chips in a horizontal row above the list, and the selected chip is filled dark. The row starts at the content margin, in line with the list, and still scrolls to the screen edge.
- On mobile the toolbar is the same as in the overall chronology: a row with Search and View options. Each opens as a row below (View options holds Display as).
- Grid cards: two columns with a larger image, title and years. Hovering a card underlines its title and zooms its image slightly.
- Timeline view (note: this view might still be improved; not fully convinced yet).
- The timeline axis has the same three unlabelled century ticks (1600, 1700, 1800) between 1500 and 1900 as the overall chronology.

**Mobile timeline**
- The year axis is shown. On small screens the minor labels (1910, 1930 and so on) are hidden so the main years fit.

## Thematic chronologies pages (desktop and mobile)

- [thematic-example-long.html](https://giorgiouboldi.github.io/palquest-review/thematic-example-long.html) ("Regulating Palestinian Land")
- [thematic-example-short.html](https://giorgiouboldi.github.io/palquest-review/thematic-example-short.html) ("Military Operations and Zionist Ethnic Cleansing")
- Header as previously developed. The highlights, since there were many, have been moved.
- Related Highlights: on the short page these are a single horizontal row with the arrows aligned to the right of the heading. The row has a light white fade on its right edge to show there is more to scroll. The scrollbar is hidden, and the fade and arrows disappear when every highlight fits, for example when there is only one.
- The year axis is designed like in the other timelines. It could be interesting to understand if it can be rescaled to be from the oldest to the newest date of the timeline, in order to better visualize the events.
- Breadcrumb: "← Chronologies / Thematic Chronologies" above the title.

## Biographies (desktop and mobile)

Prototype: [biographies.html](biographies.html)

**Views**
- Timeline and Grid switch, as in the thematic chronologies.
- Timeline (note: this view might still be improved; not fully convinced yet): same style as the thematic chronologies. Each row has a thumbnail, the years and the name with its category, and a bar for the person's lifespan runs behind the row. The year axis is linear from 1800 to 2030, since there is space for it. Living people run to 2026.
- Grid: four columns on desktop, two on tablet, one on small phones. Portraits are shown in portrait format, cropped to keep the faces always visible.

**Filtering and sorting**
- Category filter (by type): available in both views. In the timeline it is a dropdown; beside the grid it is vertical tabs, each with its count.
- "All" is the default category in the grid view, as in the thematic chronologies, so the search covers every biography.
- Sort alphabetically (A to Z), or from oldest or newest by birth year, in both views. Search by name works in both views.

**Content**
- Names, dates and categories come from the dev site: 147 biographies.
- Yusuf Diya-uddin al-Khalidi is marked "Newly added" in the live site's badge colour (#b3205e).
- Portraits are random placeholders drawn from the images in `assets/biographies/`, except Edward W. Said, Naji al-Ali and Najati Sidqi, which use the photos in `assets/`. Real portraits still need supplying.

**Mobile**
- The toolbar is the same as in the overall chronology: a row with Search and View options. Each opens as a row below (View options holds Display as and Sort by).
- The categories appear as a row of chips above the list, starting at the content margin, in line with the list; the row still scrolls to the screen edge. Sorting is in View options.
- Timeline rows stack, with the years above each name.
- The year axis is shown in timeline view.

## Biography page (desktop and mobile)

Prototype: [biography-page-2.html](biography-page-2.html), with Edward W. Said as the example person. This is the version chosen by the client (timeline on the side).

**Desktop**
- The person's timeline is a list in the right sidebar, under "Edward W. Said's Timeline", above Related Highlights and Related Biographies.
- The list shows the first five events, and a button under it reveals the rest.
- Dates use short month names ("1935, Nov 1", "1967, Jun 5") and stay on one line, so every title starts at the same position.
- Overall chronology events in the list are buttons that open the event panel. The person's own events are plain items.
- The sidebar can be folded away with the button beside it, and the text then centres.

**Mobile**
- The sidebar becomes two bars pinned to the bottom of the screen, one above the other: "Edward W. Said's Timeline" (with the number of events) and "Related content" (with the number of items).
- Tapping a bar opens its content right under it, like an accordion, in the same style as on desktop. Only one is open at a time.
- The timeline shows all events. Tapping outside, tapping the open bar again or pressing Escape closes it.

## Places (desktop and mobile)

> **NOTE:** The villages map loads its data live from IPS's map service (village areas and the 1949 Armistice Lines), so it takes a few seconds to appear; the wait is on IPS's server. The camps are the four on the live camps map (Aida, Baqa’a, Shatila and Zarqa). The picture in the village panel is a placeholder.

> **NOTE:** IPS's service marks 370 villages as *All That Remains* villages, while the live list shows 418 rows. The difference needs checking with the team.

> **NOTE:** Some occupation dates in IPS's village data look like placeholders, for example Lifta's 1 January 1948. They need checking before they are shown anywhere.

Prototypes: [places.html](places.html) (hub), [places-villages.html](places-villages.html), [places-camps.html](places-camps.html)

**Hub**
- Same layout as the chronologies hub: title and introduction, then the two maps side by side with a divider, each with a picture, title, description and "Explore map →".
- The introduction text is a draft; the live page still has placeholder text.
- Pictures: the villages picture is from the cover of the book *All That Remains*, and the camp picture is from Palquest. The team can choose other pictures, at a higher resolution.

**Hub, mobile**
- The two blocks stack, with the picture above the text, and the divider is hidden, as on the chronologies hub.

**Map pages**
- Breadcrumb: "← Places / Villages destroyed during the Nakba" (or "Refugee camps") above the title, with the introduction beside it, as on the chronology pages.
- The toolbar is the same as in the chronologies: search, a Map and List switch, a filter dropdown, the base map dropdown and an "About this map" button with an info icon.
- Filter: "District / Subdistrict" for the villages (all districts, each district, and its subdistricts indented under it), "Countries" for the camps.
- The map sits in the page's column and fills the screen under the toolbar, with the page margins around it. Zoom and "Show all" buttons are top right; the legend is bottom left.
- Panning stops at the area of interest (historic Palestine for the villages; Palestine, Jordan and Lebanon for the camps), and you can't zoom out past the level where that whole area fits.
- Base maps, as on the live site: OpenStreetMap (default), Palestine 1940 (1:20,000) and Land Transfer Regulations 1940 (1:250,000).
- While the villages load, a spinner and "Loading villages…" sit in the middle of the map.

**Villages map**
- The villages are areas, not points, as on the live map: villages destroyed in 1948 are dark pink (the site's #b3205e), and the 1949 Armistice Lines are drawn in green. The legend shows both.
- The other villages are drawn as light outlines. Hovering them shows their name in English and Arabic, as on the live map, but clicking does nothing.
- Hovering a destroyed village shows its name in English and Arabic; clicking it opens the panel.
- Panel: "Village", the name in English and Arabic, a small placeholder picture, District, Subdistrict and the population in 1944/45, then "Open village page →".

**Camps map**
- Camps are dark green dots when active and outlined when dismantled. The legend shows both, with how many of each are shown.
- Panel: the status dot with "Active refugee camp" (or "Dismantled"), the name in English and Arabic, Country, Year established, Area in dunums and Status, then "Open camp page →".

**Both maps**
- The panel opens from the right, like the event panel, and closes with Close, Escape, a click outside or a click on the map.
- List view: a table, as on the live list pages, that you can sort by any column. Villages: Name, District, Subdistrict and Population in 1944/45. Camps: Name, Country, Year established, Area (dunums) and Status. A row opens the same panel.
- Search filters the map and the list as you type; Enter on a single result opens it.
- "Open village page", "Open camp page" and "About this map" don't link anywhere yet.

**Mobile**
- The toolbar is the same as in the chronologies: a row with Search, View options and About. Search and View options (Display as, Base map, and District / Subdistrict or Countries) open as rows below it. The toolbar scrolls with the page, so the map gets the screen. The map is full width, the table scrolls sideways, and the panel takes the whole screen.

## Village and camp pages (desktop and mobile)

Prototypes: [places-village-page.html](places-village-page.html) (Salama) and [places-camp-page.html](places-camp-page.html) (Zarqa Refugee Camp). The content, the intro and the titles follow the live pages ([Salama](https://questdev.palestine-studies.org/en/place/17133/salama), [Zarqa](https://questdev.palestine-studies.org/en/node/40179)); the text column, sidebar, navigation and mobile behaviour follow the biography page.

> **NOTE:** All pictures are placeholders. The live Salama text has source markers (bookmark icons) inside the paragraphs; they are left out until we know what they open.

**Desktop**
- The intro follows the live pages' layout and sizes: on the left (710px) the back link ("← Villages destroyed during the Nakba" or "← Refugee camps"), the name, the Arabic name aligned right, then (for the camp) "Also known as:" with the label in grey, and the facts table at the bottom: two pairs per row, 200px labels, a rule above each row. On the right, a 408 × 400 map, top-aligned with the back link. A rule closes the intro.
- Map: the village map loads Salama's lands live from IPS's map service, on the Palestine 1940 map by default (OpenStreetMap can be chosen). The camp map shows the camp on OpenStreetMap.
- The text column and type sizes are the biography page's. Titles are styled as on the live pages: section labels ("Village before 1948", "Selected Bibliography") in grey Suisse, set off by a rule, on both pages. The camp page keeps its in-text pictures with captions, the author, the "Destroyed Villages of Origin" map and the bibliography.
- "Destroyed Villages of Origin" is an interactive map, as on the live page: the villages ('Amqa and Ijzim for Zarqa) are drawn as pink areas loaded live from IPS's map service, with a tooltip (name, Arabic name, subdistrict and district) as on the villages map. **Next step:** clicking a village should open its village page; this is not wired yet.
- Sidebar: the data tables first (village: population, land ownership and land use in 1944/45; camp: population and registered refugees), then related military operations, events, places, highlights and photographs. It folds away with the button beside it, as on the biography page.
- Data tables as on the live pages: every column left-aligned, 12px grey headings, 14px values in plain figures, a comma for thousands (6,730) and "-" for empty values.
- On the camp page, the related camps that the live page lists under Related Highlights are under Related Places.

**Mobile**
- The intro stacks: back link, name, Arabic name, facts in one column, then the map.
- As on the biography page, the sidebar becomes two bars pinned to the bottom: "Village data" or "Camp data", and "Related content", without counts. Each opens like an accordion; only one is open at a time.

**Next steps**
- Link the map panels' "Open village page" and "Open camp page" buttons, and the villages in "Destroyed Villages of Origin", to these pages.
- Supply the pictures, and decide what the Salama source markers should open.
