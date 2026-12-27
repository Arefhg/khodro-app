# Code map – where everything lives

```
next/                 the NEW app (preview at /khodro-app/next/): new design, same engine
  index.html          loads ../i18n, ../data, the engine in ../js (core, insurance, bollo, state, reminders, *-data), then app.js, more.js, start.js
  app.css             the new design (colours at the top, light + dark)
  parts.css           insurance, quote, emergency, car card, checklist, welcome, desktop frame
  dash.css            the night-dashboard look (loaded last): gauges, warning lights, odometer, hazard, ignition
  app.js              core: saving, helpers, animations, navigation; screens vHome, vGarage, vCar, vBollo, vTools, vMe
  more.js             screens vInsurance, vQuote, vSos, vCarta, vCheck, welcome screens (+ their taps)
  start.js            starts the app (welcome screens on the first start)
site/index.html       the website (one file, fa/it/en) → /khodro-app/site/
index.html            the app page: meta tags, the phone frame, and the list of scripts (≈60 lines)
css/app.css           every style. Colors and sizes are variables at the top (--tint, --label…)

i18n/                 languages
  i18n.js             picks the language, tr("Persian text") → Italian/English
  it.js, en.js        the translations (Persian text is the key)
data/                 facts, no code logic
  bollo-2026.js       bollo rates for every region (official sources: docs/BOLLO_SOURCES.md)
  news.json           the news box on Home

js/                   the app, loaded in this order ↓
  core.js             small helpers: Persian digits, dates, money
  insurance.js        insurance estimate (IVASS data) + quote engine
  bollo.js            calcBollo(): the bollo math
  state.js            app data (cars, settings), icons, car drawings, deadline helpers
  news.js             reads data/news.json, draws the news box
  reminders.js        phone reminders (store apps only)
  screens.js          one function per screen: vHome(), vGarage(), vBollo()…
  check-data.js       content of the used-vehicle checklist (generated from the Khodro Board research files)
  check.js            the "خرید دست‌دوم" screen: type picker, sections, ticks, detail sheet (photos: data/check-photos.js)
  sos-data.js         emergency numbers (both apps)
  carta-data.js       car card content: codes and explanations (both apps)
  carta.js            the "کارت ماشین" screen: drawn card, zoom, flip, guided tour (sources: docs/CARTA_SOURCES.md)
  app.js              navigation + back button, taps/typing, saving, start   ← always last

tests/                npm test – GitHub runs it on every push (next.test.mjs = the new app)
```

## How a tap becomes a screen
```
tap ──► app.js (click listener) ──► go("bollo") ──► screens.js vBollo() ──► HTML on the phone
                                                       │
                                                       └─ uses bollo.js, state.js, core.js
```

## Rules to remember
- The js files share one scope (no import/export), so the **order in index.html matters**.
  A file can only *run* code from files above it while loading. Functions called later
  (after a tap) can live anywhere.
- Add a new file? Add it in 3 places: `index.html`, `sw.js` (FILES, and bump CACHE), and `scripts/copy-web.mjs` copies the whole `js/` and `css/` folders by itself.
- New text on screen? Wrap it in `tr("…")`, then add the Italian and English with `scripts/i18n-sync.py`.
