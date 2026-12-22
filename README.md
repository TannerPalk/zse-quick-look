# ZSE Quick Look

Picture-first cheat sheets for controlling Seattle on VATSIM. Plain HTML, CSS and JavaScript with no build step, so it runs from any web host or by opening `index.html`.

For VATSIM only. Not for real-world navigation or air traffic control, and not the official vZSE site.

## Put it online with GitHub Pages

1. On github.com, make a new **public** repository, for example `zse-quick-look`, with **Add README** on.
2. GitHub takes 100 files per upload and this site has 111, so upload in two goes. Choose **Add file > Upload files**, drag in the `assets` folder, and commit.
3. Do it again with everything else: `index.html`, `README.md`, `css`, `data` and `js`. Commit. `index.html` has to sit at the top level, not inside another folder.
4. Open **Settings > Pages**. Under **Build and deployment**, pick **Deploy from a branch**, then `main` and `/ (root)`, and save.
5. After a few minutes it is live at `https://YOUR-NAME.github.io/zse-quick-look/`.

To update it later, upload the changed files to the same folders. They replace the old ones, and the site refreshes by itself.

Live data needs no key and no server. The visitor's browser asks for it every two minutes, both on a web host and when you open `index.html` from a folder:

- METARs, VATSIM ATIS and online controllers: VATSIM
- Real D-ATIS for SEA and PDX: atis.info
- Forecasts and Center Weather Advisories: National Weather Service (every 15 and 5 minutes)

If none of them answers, for example in a preview that blocks outside feeds, the site shows real reports from December 22, 2026 marked "Example". Stations, the rules that low weather switches on, and that example are in `data/wx.js`. The code is in `js/wx.js` and `js/weather.js`.

## When a ZSE document changes

Each file in `data` starts with a note on how it is written.

| File | What is in it |
| --- | --- |
| `data/docs.js` | Every document, its number on zseartcc.org and its date. The dates under each cheat sheet come from here |
| `data/handoffs.js` | Gates, altitudes and releases from each LOA |
| `data/ops.js` | Frequencies, airports, initial altitudes, scratchpads, commands, wake, runway flow cards |
| `data/fixes.js`, `data/runways.js` | Fix and runway positions |
| `data/airspace-center.js`, `data/airspace-tracon.js` | Sector and position shapes |
| `data/aerial.js` | Taxiway and building labels on the overhead photos |
| `data/taxi.js` | Taxiway lines, and the SEA ramp lines, spots and close-ups |
| `data/gates.js` | Every SEA and PDX gate: position, size, airlines, what was seen there, and the cargo stands |
| `data/credits.js` | Photo and data credits |

A few sentences in `js/places.js` and `js/seattle.js` repeat a frequency or an altitude, so search the folder for the old number after you change one.

## Credits and licences

The site shows these on its credits page. Keep that page if you share the site.

- Photos: each has its author and licence in `data/credits.js`. Overhead photos are USGS, public domain.
- Center and approach airspace shapes: VATGlasses data, CC BY-NC-SA 4.0. No commercial use, and changes stay under the same licence.
- S46 and P80 position shapes: vice by Matt Pharr, GPL-3.0.
- Typeface: B612, SIL Open Font License.
