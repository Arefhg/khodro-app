// The website (site/index.html): opens in Persian, Italian and English with no errors,
// every text is translated, the direction flips, and all links point somewhere real.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { existsSync } from "node:fs";
import { startServer } from "./helpers.mjs";

let server, browser;
before(async () => {
  server = await startServer();
  browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
});
after(async () => { await browser?.close(); server?.close(); });

const DIR = { fa: "rtl", it: "ltr", en: "ltr" };
for (const lang of ["fa", "it", "en"]) {
  test(`website opens in ${lang} with no errors and full text`, async () => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.goto(server.url + "site/?lang=" + lang);
    assert.deepEqual(errors, []);
    assert.equal(await page.getAttribute("html", "dir"), DIR[lang]);
    // every key has a text in this language
    const missing = await page.evaluate((l) => [...document.querySelectorAll("[data-t]")]
      .map((e) => e.dataset.t).filter((k) => typeof T[l][k] !== "string"), lang);
    assert.deepEqual(missing, []);
    assert.equal(await page.locator("#grid .card").count(), 6);
    // Italian and English pages must not show Persian letters
    if (lang !== "fa") {
      const text = await page.evaluate(() => [...document.body.children].filter((e) => e.tagName !== "SCRIPT").map((e) => e.innerText).join(" ").replace(document.querySelector(".langs").innerText, ""));
      assert.doesNotMatch(text, /[\u0600-\u06FF]/);
    }
    // no sideways scrolling on a phone
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await page.close();
  });
}

test("website links go to real pages", async () => {
  const page = await browser.newPage();
  await page.goto(server.url + "site/");
  const hrefs = await page.evaluate(() => [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")));
  for (const h of hrefs) {
    if (h.startsWith("#") || h.startsWith("https://")) continue;
    const file = new URL(h, "http://x/site/").pathname.replace(/^\//, "").replace(/\/$/, "/index.html").replace(/^$/, "index.html");
    assert.ok(existsSync(file || "index.html"), h + " → " + file);
  }
  await page.close();
});
