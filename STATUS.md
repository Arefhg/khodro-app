# Status

Last update: 27 Dec 2026

## Where we are
- Version 0.3 is live on GitHub Pages and installed on Aref's iPhone.
- v0.3: new Home with three sections (reminder, latest news, emergency numbers), in the old colorful style.
- Phase 1 (redesign) has started. Three design directions are in `design/directions.html`.
  Waiting for Aref to choose one.

## New app – night dashboard design (27 Dec 2026)
- Aref said the new app looked too much like the old one; out of 3 new directions he chose "1 · dashboard".
- Now: always dark like a car at night. Home = speedometer (needle = days to the next deadline, red/amber/green
  zones) + warning lights for insurance, bollo, revisione (all light up for a moment at start, like a real car).
  Car page = one gauge per deadline. Bollo = rev counter for kW + rolling odometer for the euro total.
  Emergency = blinking hazard button. Welcome = engine start button (the needle sweeps). Tab bar lights up orange.
- The light/dark choice in Settings was removed (the dashboard is always dark).

## New app (27 Dec 2026) – preview, all screens done
- Steps 2 and 3 done the same day: Insurance (estimate, real prices, class simulator, coverages), Insurance quote
  (5 steps), Emergency numbers, Car card (drawn card, zoom, flip, tour), Used-car checklist, Welcome screens
  (first start), desktop view (phone frame on a colourful background). Nothing opens the old app any more.
- Content shared by both apps now lives in its own files: js/carta-data.js, js/sos-data.js (and js/check-data.js).
- 41 tests. Waiting for Aref to try it on his phone; then the new app replaces the old one.

### Step 1 notes
- Backup of the old app: branch `backup/app-v0.4` on GitHub (the tag could not be pushed).
- New design and screens in `next/` → https://arefhg.github.io/khodro-app/next/ . The old app is unchanged and still the main app.
- Step 1 done: tab bar, page animations, Home (countdown + timeline + emergency numbers + news), Garage (wallet cards),
  car page ("I paid it" with confetti), add/edit car, Bollo calculator, Tools, Settings (language, light/dark, region, reminders).
- Reuses the tested engine (bollo math and rates, dates, translations, reminders) and the same saved data, so your cars show up.
- Not yet in the new design (open in the current app): insurance, car card, used-car checklist, emergency list, welcome screens.
- 7 new tests (39 in total).

## Store apps (iOS and Android)
- Capacitor projects are in the repo: `ios/` and `android/`. They wrap the same web app.
- Not built or tested yet: iOS needs a Mac (or a cloud Mac); Android needs Android Studio.
- Icons are scaled up from 512 px: need a sharp 1024 px icon before publishing.
- Real reminders added (local notifications). Only in the store apps; not yet tested on a real phone.

## Website (18 Dec 2026)
- New: `site/index.html` → https://arefhg.github.io/khodro-app/site/ – design "A+" (clean, colourful, animated).
- Persian, Italian and English (switch at the top; also `?lang=it`), light/dark mode, works on phones.
- Animations stop for people who turn off motion. No outside files: uses the app's own Vazirmatn font.
- Footer: "© 2026 Khodro Italy". 4 tests check it (32 tests in total).

## Used vehicle checklist (1 Dec 2026)
- Tools → خرید دست‌دوم: 6 vehicle types, 62 checks, ticks saved, 48 real photos (Wikimedia Commons, credited).

## Car card (1 Dec 2026)
- Tools → کارت ماشین: interactive guide to the registration card (libretto / DU) in fa/it/en.

## Quality (25 Nov 2026)
- 32 automatic tests (`npm test`; 26 on 25 Nov), run by GitHub on every push.
- Back navigation, "I paid it", urgency colors, accessible contrast, news from `data/news.json`.

## Languages (25 Nov 2026)
- The app speaks Persian (RTL), Italian and English (LTR). 496 texts, all translated (`i18n/`).
- Language: first screen + Settings; default = phone language, else Persian.
- Check missing translations any time: `node scripts/i18n-keys.mjs`.

## Store page (prepared 25 Nov 2026)
- Screenshots (5), listing text, privacy policy page and in-app link are ready (`store/`, `privacy.html`).
- Store pages: Italian (primary) + English, each with a Persian paragraph (NOT CONFIRMED that Apple accepts it).
- Vehicles can be edited and deleted. No "coming soon" placeholders left (Apple rule 2.1).
- Code is ready for version 1.0. Last part: the 1024 icon (see `docs/BUILD.md` → Changing the icon).
- Then from Aref: full name for copyright, Apple Developer account, a Mac for the build.

## What works
- Onboarding, Home, Garage (with add-vehicle sheet and detail page), Tools, Settings.
- Bollo calculator (car and moto, 20 regions).
- Insurance guide and price estimate (model is ON HOLD).
- Emergency numbers (checked on official sources, 22 Nov 2026).
- Works offline (network first), light and dark mode.

## Known problems
- Code is split into `css/app.css` and 8 files in `js/` (map: `docs/CODE_MAP.md`).
- The desktop demo (phone frame, step list, gallery) is mixed into the app code.
- Every tap rebuilds the screen: scroll jumps, no swipe-back, browser back leaves the app.
- Home news is typed in by hand from the Telegram channel (posts 17, 14, 11). Later it must come from the news bot.
- Dark mode choice is not saved.
- Bollo rates checked on official 2026 sheets (23 Nov 2026), in `data/bollo-2026.js`.
  NOT CONFIRMED: Calabria and Molise (official sites unreachable), Liguria Euro 0/1, Trento Euro 6 over 100 kW.
  Piemonte uses its 2025 sheet. Discounts/exemptions are not calculated.
- `user-scalable=no` blocks zoom.

## Next step
- Aref picks a design direction and answers the open questions (see `DECISIONS.md`).
