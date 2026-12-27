# Decisions

Each decision: the date, what we chose, and why.

## 22 Nov 2026 – Every step goes straight to the repo
- Chose: small commits pushed to `main` after each step.
- Why: Aref wants to watch each change live on his phone (GitHub Pages serves `main`).

## 22 Nov 2026 – Insurance price model is on hold
- Chose: keep the code, spend no time on it now.

## 22 Nov 2026 – Home has three sections
- Chose (Aref): 1) reminder for bollo or insurance, 2) latest news, short, with the Telegram channel link, 3) emergency numbers.
- Style (Aref): keep the old colorful look (colors, emoji, countdown ring) with the new order.

## 22 Nov 2026 – No yearly cost tool
- Chose (Aref): remove "خرج سالانه" from the app and the roadmap.

## 23 Nov 2026 – Store apps with Capacitor, iOS first
- Chose: Capacitor, which puts the same web app inside real iOS and Android apps.
- Why: Aref wants the store apps to look exactly like the web app, and one code for both phones.
  SwiftUI or React Native would mean redrawing every screen.
- Cost of this choice: Apple may reject "a repackaged website" (Guideline 4.2), so the app
  needs real phone features (reminders) before review.
- App ID: `com.arefhg.khodroitaly`. Can still change before the first upload; never after.
- The web files stay in the repo root (GitHub Pages keeps working); `npm run sync` copies them into the apps.

## 23 Nov 2026 – Bollo data in its own file
- Chose: `data/bollo-2026.js` holds all rates + source per region; code only calculates.
- Why: next year we update one data file, not the code. Every number has a source and a status.
- Where an official sheet couldn't be read, we show "تأیید نشده" in the app instead of hiding it.

## 25 Nov 2026 – Store page language
- Persian isn't an App Store language. Plan: primary language Italian, Persian text inside, short Italian
  paragraph at the end. Aref to confirm. Not confirmed that App Review accepts this.

## 25 Nov 2026 – Three languages, Persian text as the key
- Chose (Aref): the app in Persian, Italian and English.
- How: gettext style — `tr("Persian text")`, translations in `i18n/it.js` and `i18n/en.js`.
  Why: turning 500 sentences into named keys by hand was slow and risky; this way a missing
  translation shows the Persian text instead of breaking.
- Default language = the phone's language if it's fa/it/en, otherwise Persian.
- Store pages: Italian (primary) and English, because Persian isn't an App Store language.

## Open questions (waiting for Aref)
1. Mac: does Aref have one, or do we use a cloud Mac for iOS builds?
2. Desktop demo: move it to a separate `demo.html`?
3. Code structure: plain files with no build step, or a small build tool (Vite)?

## 25 Nov 2026 – Split index.html into css/ and js/ (plain scripts, no build tool)
- Why: one 1,500-line file was hard to read and risky to change.
- How: cut at the existing section titles; plain `<script>` files in a fixed order.
- Not chosen: ES modules / a bundler (Vite). It would need import/export in every file and a
  build step before every test; not worth it at this size. Can be done later if the app grows.

## 1 Dec 2026 – Car card is a drawing, not a photo of a real card
- Why: a real card shows a real name, address and plate. A drawing with made-up data and a FAC-SIMILE mark
  shows the same layout safely, works in all 3 languages, can zoom/flip/highlight, and needs no image files.
- The real paper colours are not confirmed, so the drawing is "similar", not an exact copy.

## 1 Dec 2026 – Checklist photos: Wikimedia Commons, loaded from Wikimedia (not copied into the repo)
- Why Commons: real photos, free licences, no watermarks; credits shown in the app.
- Why loaded from Wikimedia: the build workspace can't reach Wikimedia, and downloading through another
  route was not allowed. The phone loads the 960 px thumbnails directly; sw.js keeps a copy for offline.
- Cost: the first view needs internet, and Wikimedia sees the phone's IP (written in privacy.html).
- Later (before the store build, optional): copy the files into assets/check/ if the workspace can reach
  Wikimedia, and change only the src lines in data/check-photos.js.

## 18 Dec 2026 – Website lives in site/ of this repo
- Why: no new repo to create; GitHub Pages already serves this repo, so it is live at
  arefhg.github.io/khodro-app/site/ on the next push. The app stays at the main address.
- One file (`site/index.html`), inline CSS and a little JavaScript, no build step – same rules as the app.
- Uses `../fonts/Vazirmatn-Variable.woff2`: no Google Fonts, so no outside requests (privacy).
- Not chosen: a separate repo (cleaner address, but more to set up). An own domain can point here later.
- Footer shows "© 2026 Khodro Italy" only (Aref's choice). copy-web.mjs does not copy site/ into the store apps.

## 27 Dec 2026 – New app: new screens, same engine, built next to the old app
- What changes: the design, the screens, navigation and animations (`next/app.css`, `next/app.js`).
- What stays: the tested parts – bollo rates and math, insurance data, dates, translations, reminders, saved data
  (`ki_state`). `next/index.html` loads them from `../js` and `../data`. Writing those again would risk new bugs
  in numbers people pay with.
- Built in `next/` (a preview address) so the app on Aref's iPhone keeps working until the new one is finished.
- Tools not redone yet open the current app with a link (`../?open=carta`); the old app got 3 lines for that.
- Not chosen: a separate branch (GitHub Pages only shows main, so Aref couldn't try it on his phone).
- Animations stop when the phone's "reduce motion" is on.

## 27 Dec 2026 – Shared content files for both apps
- carta.js and the SOS list mixed content with screen code. Content moved to js/carta-data.js and js/sos-data.js,
  so the current app and the new app use the same checked text. The current app only loads two more files.
- The drawn car card keeps its old CSS (copied into next/parts.css); its colour names are mapped to the new ones.
- Page style names have a prefix (pg-tools, pg-sos…), because plain names clashed with existing styles.
- When the new app replaces the old one: remove index.html's demo frame, css/app.css, js/screens.js, js/app.js,
  js/carta.js, js/check.js, and move next/ to the main address.

## 27 Dec 2026 – New app design: night car dashboard
- The first new design kept the old layout (greeting, red card, list), so it did not feel new. Aref chose the
  dashboard direction from 3 mock-ups (dashboard, road, car-first).
- Always dark: a dashboard at night is the idea, and one theme is simpler to keep right. Light mode removed.
- next/dash.css is loaded last and holds the dashboard parts (gauge, lamps, odometer, hazard, ignition) plus the
  dark version of panels from app.css/parts.css. Later clean-up: fold the overrides into app.css/parts.css.
- Gauges are SVG drawn by one function, gauge() in next/app.js; days use a 0–60 scale (red ≤14, amber ≤45).
