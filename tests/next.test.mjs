// The new app (next/): every screen opens in Persian, Italian and English with no errors and no
// untranslated text; adding a car, "I paid it" and the bollo calculator work.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { startServer } from "./helpers.mjs";

const day = (n) => new Date(Date.now() + n * 864e5).toISOString();
const CARS = [
  { id: 1764000000001, kind: "car", name: "Fiat Panda", year: 2019, plate: "GH 482 KT", kw: 51, euro: 6, color: "#E5383B",
    dl: { bollo: day(12), insurance: day(41), revisione: day(118) } },
  { id: 1764000000002, kind: "moto", name: "Honda SH 125", year: 2021, plate: "FX 19284", kw: 11, euro: 5, color: "#1F2937",
    dl: { insurance: day(6), bollo: day(70) } },
];
let server, browser;
before(async () => {
  server = await startServer();
  browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
});
after(async () => { await browser?.close(); server?.close(); });

async function openNext(lang, cars = CARS) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.addInitScript(([l, s]) => { if (!sessionStorage.t) { sessionStorage.t = 1; localStorage.setItem("ki_lang", l); localStorage.setItem("ki_state", s); } },
    [lang, JSON.stringify({ seen: true, region: "کامپانیا", notify: true, cars })]);
  await page.goto(server.url + "next/");
  await page.waitForSelector(".page");
  return { page, errors };
}

for (const lang of ["fa", "it", "en"]) {
  test(`new app: every screen opens without errors or missing text (${lang})`, async () => {
    const { page, errors } = await openNext(lang);
    for (const t of ["garage", "tools", "me", "home"]) await page.click(`[data-tab="${t}"]`);
    await page.click("[data-car]");                       // car page from the timeline
    await page.click("[data-bollo]");                     // its bollo
    await page.click("[data-add] >> nth=0").catch(() => {});
    await page.evaluate(() => { tab("home"); openSheet(); });
    assert.deepEqual(errors, []);
    assert.deepEqual(await page.evaluate(() => I18N.missing()), []);
    if (lang !== "fa") {
      const text = await page.evaluate(() => document.body.innerText.replace(/فارسی/g, ""));
      assert.doesNotMatch(text, /[\u0600-\u06FF]/, "Persian letters on an Italian/English screen");
    }
    await page.close();
  });
}

test("new app: empty garage shows the add button", async () => {
  const { page, errors } = await openNext("fa", []);
  assert.equal(await page.locator(".empty [data-add]").count(), 1);
  assert.deepEqual(errors, []);
  await page.close();
});

test("new app: add a car, then it shows in the garage and is saved", async () => {
  const { page, errors } = await openNext("en", []);
  await page.click(".empty [data-add]");
  await page.click(".sheet .btn.brand");                                  // empty form → error, nothing saved
  assert.notEqual(await page.textContent("#err"), "");
  await page.fill("#f-name", "Lancia Ypsilon");
  await page.fill("#f-kw", "51");
  await page.fill("#f-b", new Date(Date.now() + 20 * 864e5).toISOString().slice(0, 10));
  await page.click(".sheet .btn.brand");
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("ki_state")).cars);
  assert.equal(saved.length, 1);
  assert.equal(saved[0].name, "Lancia Ypsilon");
  assert.equal(saved[0].kw, 51);
  await page.click('[data-tab="garage"]');
  assert.equal(await page.locator(".vcard").count(), 1);
  assert.deepEqual(errors, []);
  await page.close();
});

test("new app: 'I paid it' moves the bollo date one year ahead", async () => {
  const { page } = await openNext("en");
  await page.click('[data-car="1764000000001"] >> nth=0');
  const before = await page.evaluate(() => state.cars[0].dl.bollo.getFullYear());
  await page.click('[data-done="1764000000001:bollo"]');
  const after = await page.evaluate(() => JSON.parse(localStorage.getItem("ki_state")).cars[0].dl.bollo);
  assert.equal(new Date(after).getFullYear(), before + 1);
  await page.close();
});

test("new app: bollo calculator shows the official amount (Campania, Euro 6, 70 kW = 218.40)", async () => {
  const { page } = await openNext("en");
  await page.click('[data-tab="tools"]');
  await page.click('[data-tool="bollo"]');
  await page.click('[data-kwset="70"]');
  await page.waitForTimeout(600);                                           // the number rolls to its value
  assert.equal(await page.textContent("#btot"), "218.40");
  await page.close();
});
