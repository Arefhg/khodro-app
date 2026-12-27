# Journal

Newest first. What we did, and what we learned.

## 27 Dec 2026 – the dashboard design
- Feedback: "it's the same design as before" – true for Home: same structure, new colours. Lesson: a new design
  needs a new idea, not new paint. Showed 3 really different Home screens first, then built the chosen one.
- Built: speedometer and mini gauges with needles that swing in, warning lights with a "bulb check", a rev
  counter for kW, an odometer whose digits roll, a blinking hazard button, an engine start button.
- Fixed after screenshots: the big number sat on the needle's centre; dark cars vanished on the dark floor
  (they now get a light glow).

## 27 Dec 2026 – the new app, steps 2 and 3
- Moved every remaining screen into the new design: Insurance, the 5-step quote, Emergency numbers, Car card,
  Used-car checklist, and new animated Welcome screens (language, features, car or motorbike + region, reminders).
- Animations: sections that open smoothly, ticks that pop, confetti when a whole checklist section is done,
  a ringing bell, a pulsing 112, a sliding quote progress bar, range bars that grow.
- Bugs found by looking at screenshots: the welcome screen's style name was also put on the page body, so the
  whole app had zero width; page names like "tools" and "sos" clashed with other styles (now pg-tools…);
  the percent sign was Persian in Italian/English.
- 41 tests, with the welcome flow and checklist ticks.

## 27 Dec 2026 – the new app, step 1
- Backup first: branch `backup/app-v0.4` (the tag push was cut off twice by the network; the branch is enough).
- Built the new app in `next/`: floating glass tab bar with a sliding highlight, pages that slide in and out,
  Home with a big countdown ring and a timeline of every coming date, Garage as wallet cards (tap the top strip
  of a card), car page where the car drives in and "I paid it" fires confetti, add-car sheet with a live
  preview of the car colour, Bollo with a rolling euro number, Tools, Settings (language, light/dark, region).
- Learned: a <button> centres its content vertically, so the names on stacked wallet cards were hidden;
  making the card a flex column fixed it. And the back arrow must point right in Persian, left in Italian/English.
- 19 new texts translated; scripts/i18n-keys.mjs now also reads next/. 7 new tests.

## 18 Dec 2026 – the website
- Looked at 3 templates (A clean, B Italian bold, C dark) and 10 car-part ideas (speedometer, headlights,
  wheel, garage, plate, gear shift, road signs, engine blueprint, warning lights, motorway sign).
- Aref picked A with more colours and animation ("A+"). Built it as `site/index.html` in fa/it/en.
- Animations: moving colour clouds, floating phone, filling bollo ring, sliding text, scrolling feature strip,
  cards rising in a wave, hover lifts. All off with "reduce motion".
- Checked on phone and desktop sizes, light and dark: moved the floating labels that covered the phone
  screen, and kept the coloured last words of the headline on one line.
- Learned: in Italian/English the page turns left-to-right, so things placed "on the right" move. Using
  start/end (inset-inline-start) instead of left/right makes one layout work for both directions.

## 1 Dec 2026 – new section: خرید دست‌دوم (used vehicle checklist)
- Tools → خرید دست‌دوم. Choose the type (petrol/LPG, diesel, hybrid/electric, motorbike, scooter, 50 cc moped)
  and get only the checks for it: 9 sections from "online at home" to "paying and signing", 62 items
  (petrol car 52, scooter 43). Tick items (saved on the phone), tap for details: how to check, red flag, sources.
- Content comes from my 13 research files in D:\Khodro Board (BUY CHECK LIST, BUY A USED MOTO, CHANGE OWNER).
- Photos: not added yet. The Commons photo plan was blocked (this workspace can't reach Wikimedia; using
  GitHub Actions to download them would go around that rule). Waiting for Aref: allow the 2 domains, use Chrome,
  or his own photos. Each item already has a photo key; photos + credits go in data/check-photos.js.
- Test added (28 tests).
- Photos (same day): picked in Aref's Chrome on Wikimedia Commons – 384 candidates looked at, 48 chosen,
  each checked large for watermarks, wrong subject and recognisable people (swapped: a mechanic's face,
  people in the smoke photo, a disc *lock* instead of a brake, leaves instead of hail, a snowmobile manual).
  Licences: CC0 / public domain / CC BY / CC BY-SA, credits in the app. vinframe and servicebook reuse
  the vin / contract photos. The app loads them from upload.wikimedia.org; sw.js keeps a copy (offline).
  Privacy page updated (phone connects to Wikimedia for the photos).

## 1 Dec 2026 – new section: کارت ماشین (car card)
- Tools → کارت ماشین. A drawn copy of the registration card (libretto / DU), same layout as the real one,
  with made-up data and a FAC-SIMILE mark.
- Tap a part → it zooms in. Tap a code → it lights up, the explanation opens in a panel above the tab bar.
  Front/Back flips the card. "Show me step by step": 10-step tour (plate, date, owner, model, VIN, kW,
  Euro class, tyres, DU box, revisione).
- 37 fields explained in fa/it/en (108 new texts). Sources: docs/CARTA_SOURCES.md.
- Test added (27 tests now).
- Learned: the explanation under a tall card was out of sight; pinning it above the tab bar and scrolling
  the card so the code sits above it fixed that.

## 25 Nov 2026 (night) – split the big file
- index.html (1,510 lines) → index.html (64) + css/app.css + 8 files in js/. No code inside changed.
- Checked: 26 tests pass, and 20 screens are pixel-identical before/after.
- Learned: inside one file JS lets you call a function before it's written (hoisting);
  across files it doesn't. state.js called loadReal() from screens.js → moved it up.

## 25 Nov 2026 (night) – review and fixes
- A: back navigation (history: Android back, swipe-back, form closes first), news from data/news.json
  (in-app copy + fresh copy from GitHub), user text escaped, zoom allowed, fake profile removed.
- B: "I paid it" moves bollo/insurance +1 year, revisione +2 years (MIT rule).
- C: red only for urgent/main action; Home card red/orange/green by urgency; ring and bars = time left;
  WCAG 4.5:1 text colors; icons instead of emoji; small text raised.
- D: tests in the repo (26: bollo math, translations, all screens × 3 languages, add/edit/paid/delete,
  back button) + GitHub Actions on every push.
- Learned: a script that removes "unused" translations missed labels kept in a list → screen tests
  now catch any untranslated text.

## 25 Nov 2026 (evening)
- Three languages: `i18n/i18n.js` (tr(), direction, numbers, dates), `it.js`, `en.js`.
  Persian text in the code is the key ("gettext" style). A parser script wrapped 470 texts in tr();
  the function is `tr` because `t` was already a local name in 15 places.
- Fixed for LTR: right/left → start/end, arrows, switch, slider, hero title, button rows.
- Placeholders for sentences with a number in the middle: tr("کلاست بعد از {n} سال", {n}).
- «یورو» means both euro money and Euro class → separate text "یورو {n}" for the class.
- Vehicles: edit + delete. Tools: removed "coming soon" cards (Apple 2.1); news card opens Telegram.
- Android app name per language; iOS needs an InfoPlist.strings step in Xcode (in BUILD.md).
- Store: Italian + English listings, screenshots in fa/it/en, privacy page in 3 languages.
- Tested all 13 screens in 3 languages: no errors, no missing texts.

## 25 Nov 2026
- Store prep: 5 screenshots at 1320 × 2868 (`scripts/store-screenshots.py`), `store/LISTING.md`,
  `privacy.html` (Persian + Italian), privacy link in Settings.
- Settings: Telegram and Instagram rows are now real links; removed the old "this is only a design
  sample, data is fake" note; version 0.3.
- Left the insurance price estimate out of the screenshots (model on hold, not checked).
- Learned: Persian is not one of the 50 App Store languages; keywords are 100 **bytes** (Persian = 2 bytes
  per letter); a privacy policy URL is required for every app and must also be linked inside the app.

## 23 Nov 2026
- Font inside the app: `fonts/Vazirmatn-Variable.woff2` (v33.0.3, one 111 KB file for all weights,
  OFL license in `fonts/OFL.txt`). Removed Google Fonts. Tested with internet blocked: font loads,
  and the app makes no outside requests.
- Bollo: checked all 21 regions/provinces on official sheets (ACI + regions). New data file
  `data/bollo-2026.js` (first step of splitting index.html), sources in `docs/BOLLO_SOURCES.md`.
  Calculator rewritten: real Euro 0–6 and motorbike rates per region, Piemonte power bands,
  Trento and Bolzano separate, kW without decimals, motorbikes over 11 kW = base + rate × all kW,
  superbollo, honest "not confirmed" badge, source link, 2027 exemption note. 19 test cases pass.
- Learned: the guide had several wrong regions (Trento/Bolzano, Marche, Molise, Piemonte) and
  motorbike rates are regional. Big news: bollo 2027 exemption (DL 162/2026, L. 209/2026).
- Real reminders (store apps only): @capacitor/local-notifications. 14 and 3 days before and on the day,
  at 9:00, for bollo, insurance and revisione. Rescheduled on every change; the Settings switch turns them off.
  Removed Android's exact-alarm permission (day-level reminders don't need it).
  Tested with a fake plugin in the browser; not yet tested on a real phone.
- Learned: a web app on the iPhone home screen can't schedule notifications without a server.
- No more fake data: the real app starts with an empty Garage (demo vehicles only in the desktop demo);
  old demo vehicles saved on phones are removed; add-vehicle sheet has real dates (bollo, insurance,
  revisione, all optional); model and kW are required; no invented plate, fuel or kW.
- Learned: "·" next to a Persian number looks like ۰ (Persian zero is a dot), so use ":".
- Added Capacitor 8: `package.json`, `capacitor.config.json`, `scripts/copy-web.mjs`.
- Added `ios/` and `android/` projects. iOS uses Swift Package Manager (no CocoaPods needed).
- `scripts/make-icons.py` makes all icons and splash screens from one picture.
- `index.html`: inside the store apps, always full-screen and no service worker.
  Tested by faking Capacitor on an iPad-size screen.
- Wrote `docs/BUILD.md` (iOS first, step by step).
- Learned: iOS apps can only be built on macOS; Apple requires Xcode 26 for uploads;
  Apple Guideline 4.2 rejects apps that feel like a website in a frame.

## 22 Nov 2026
- Removed the "خرج سالانه" (yearly cost) card from Tools (Aref's request).
- Learned: GitHub Pages lets phones keep each file for up to 10 minutes, so new pushes
  didn't show. Fix: `sw.js` now fetches with `cache: "no-cache"` (always checks for a newer file).
- v0.3: Home keeps the new order but gets the old colorful look back: hello + avatar,
  red countdown card, colored icon rows, news cards with colored thumbnails and tags,
  colored emergency tiles, emoji in section titles.
- v0.2: put the new Home into the real app (`vHome` in `index.html`).
  Removed the countdown ring, tool cards, fake news, tip and the fake "remind me" button.
  Reminder shows bollo and insurance only, closest first. Checked on a phone-size screen, light and dark.
- New Home draft (top of `design/directions.html`): reminder, latest news from the
  real channel posts (17, 14, 11), emergency numbers with tap to call.
- Read the whole repo and listed what's weak (see `STATUS.md`).
- Added the four project docs: STATUS, ROADMAP, DECISIONS, JOURNAL.
- Added `design/directions.html`: three redesign directions (Home, Garage, Bollo),
  so Aref can compare them on his phone.
- Learned: `sw.js` ignores files from other websites, which is why the Google font
  is never cached for offline use.
