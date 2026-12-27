// next/app.js – the new app (preview). Screens, navigation and animations.
// Engine reused from the main app (loaded before this file): tr/I18N, FA, EUR, dates (core.js),
// calcBollo (bollo.js), state + icons + car drawings + deadline helpers (state.js), syncReminders (reminders.js).
// Saved data uses the same key as the main app ("ki_state"), so the same cars show up here.

/* =========================================================
   1. Saving and loading (same format as the main app)
   ========================================================= */
function persist(){ syncReminders(); try { localStorage.setItem("ki_state", JSON.stringify({ seen:true, region:state.region, vehicle:state.vehicle, notify:state.notify,
  cars:state.cars.map(c => ({ ...c, dl:Object.fromEntries(Object.entries(c.dl).map(([k,d]) => [k, d.toISOString()])) })) })); } catch {} }
function restore(){ try { const x = JSON.parse(localStorage.getItem("ki_state") || "null"); if (!x) return false;
  if (x.region === "ترنتینو-آلتوآدیجه") x.region = "ترنتو";
  Object.assign(state, { region:x.region || state.region, vehicle:x.vehicle || state.vehicle, notify:x.notify ?? state.notify });
  if (Array.isArray(x.cars)) state.cars = x.cars.filter(c => c.id > 1000).map(c => ({ ...c, dl:Object.fromEntries(Object.entries(c.dl).map(([k,d]) => [k, new Date(d)])) }));
  return !!x.seen; } catch { return false; } }
restore();
state.bollo.region = state.region;

/* theme: auto (follow the phone), light or dark */
const THEME_KEY = "ki_theme";
const themeChoice = () => { try { return localStorage.getItem(THEME_KEY) || "auto"; } catch { return "auto"; } };
function applyTheme(){
  const c = themeChoice(), dark = c === "dark" || (c === "auto" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
}
applyTheme();
matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", applyTheme);

/* =========================================================
   2. Small helpers
   ========================================================= */
const $ = (s, r = document) => r.querySelector(s);
const view = $("#view"), tabbarEl = $("#tabbar"), sheetEl = $("#sheet"), scrim = $("#scrim");
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
const sx = (s) => s.replace('<svg', '<svg aria-hidden="true"');
const allDeadlines = () => {
  const out = [];
  for (const c of state.cars) for (const [k, d] of Object.entries(c.dl)) if (d) out.push({ c, k, d, n: daysLeft(d) });
  return out.sort((a, b) => a.d - b.d);
};
const stClass = (n) => "st-" + status(n);
const leftTxt = (n) => n < 0 ? tr("گذشته") : n === 0 ? tr("امروز") : FA(n);
// card colours from the car colour (light cars get a grey card so white text stays readable)
function cardColors(hex){
  const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  if ((0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.62) return ["#8E8AA8", "#4B4566"];
  const dk = (v) => Math.round(v * 0.55);
  return [hex, `rgb(${dk(r)},${dk(g)},${dk(b)})`];
}
const cycleLeft = (k, n) => Math.max(0.04, Math.min(1, n / (RENEW[k][0] * 30.44)));   // part of the year (or 2 years) still left

/* animated numbers: <b data-to="218.4" data-fmt="eur"> rolls up from 0 (or from data-from) */
function countUp(el, to, fmt, from = 0, ms = 900){
  const f = fmt === "eur" ? EUR : (v) => FA(Math.round(v));
  if (REDUCED) { el.textContent = f(to); return; }
  const t0 = performance.now();
  const step = (t) => { const p = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - p, 3);
    el.textContent = f(fmt === "eur" ? Math.round((from + (to - from) * e) * 100) / 100 : from + (to - from) * e);
    if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
function animateIn(root){
  root.querySelectorAll("[data-to]").forEach((el) => countUp(el, +el.dataset.to, el.dataset.fmt));
  requestAnimationFrame(() => requestAnimationFrame(() => {
    root.querySelectorAll("[data-w]").forEach((el) => { el.style.width = el.dataset.w; });
    root.querySelectorAll("[data-off]").forEach((el) => { el.style.strokeDashoffset = el.dataset.off; });
  }));
  root.querySelectorAll(".seg").forEach(placeThumb);
}
function placeThumb(seg){
  const i = seg.querySelector("i"), bs = [...seg.querySelectorAll("button")], on = bs.findIndex((b) => b.classList.contains("on"));
  if (!i || on < 0) return;
  i.style.width = `calc((100% - 8px) / ${bs.length})`;
  i.style.transform = `translateX(${(I18N.rtl ? -100 : 100) * on}%)`;
}
function toast(msg){
  const t = $("#toast"); t.textContent = msg; t.classList.add("on");
  clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove("on"), 2600);
}

/* confetti (a small burst when you mark something as paid/done) */
function confetti(){
  if (REDUCED) return;
  const cv = $("#fx"), ctx = cv.getContext("2d"), W = cv.width = cv.offsetWidth * devicePixelRatio, H = cv.height = cv.offsetHeight * devicePixelRatio;
  const cols = ["#FF3B5C", "#FF7A1A", "#FFC233", "#12B886", "#4C6EF5", "#7C3AED"];
  const ps = Array.from({ length: 140 }, () => ({ x: W / 2, y: H * 0.42, vx: (Math.random() - 0.5) * 22 * devicePixelRatio, vy: (-Math.random() * 20 - 6) * devicePixelRatio,
    r: (4 + Math.random() * 5) * devicePixelRatio, c: cols[Math.floor(Math.random() * cols.length)], a: Math.random() * 6, s: Math.random() * 0.3 - 0.15 }));
  const t0 = performance.now();
  const frame = (t) => {
    ctx.clearRect(0, 0, W, H);
    for (const p of ps) { p.vy += 0.7 * devicePixelRatio; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.a += p.s;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c; ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); ctx.restore(); }
    if (t - t0 < 2200) requestAnimationFrame(frame); else ctx.clearRect(0, 0, W, H);
  };
  requestAnimationFrame(frame);
}

/* =========================================================
   3. Screens (each returns HTML)
   ========================================================= */
const SOS = [["112", tr("اورژانس، با مترجم"), "#E0243F"], ["113", tr("پلیس"), "#4C6EF5"], ["118", tr("آمبولانس"), "#12B886"], ["803.116", tr("امداد خودرو ACI"), "#FF9F1C"]];
const NEWS_COL = { news: "linear-gradient(135deg,#FF9F1C,#FF3B5C)", pdf: "linear-gradient(135deg,#7C3AED,#C084FC)", guide: "linear-gradient(135deg,#4C6EF5,#3BC9DB)" };
let NEWS = null;

function vHome(){
  const list = allDeadlines(), first = list[0];
  let hero;
  if (!first) {
    hero = `<div class="card empty">
      <div class="art">${CAR("#FF3B5C")}</div>
      <h3>${tr("گاراژت خالیه")}</h3>
      <p>${tr("ماشین یا موتورت رو اضافه کن تا بولو، بیمه و رویزیونه رو برات بشمریم.")}</p>
      <button class="btn brand tap" data-add>${sx(I.plus)}${tr("+ اضافه کردن ماشین یا موتور")}</button></div>`;
  } else {
    const n = first.n, C = 2 * Math.PI * 56, pct = cycleLeft(first.k, n);
    hero = `<div class="hero ${status(n)}">
      <span class="bub" style="width:160px;height:160px;inset-inline-start:-50px;bottom:-60px"></span>
      <span class="bub" style="width:90px;height:90px;inset-inline-start:40%;top:-30px;animation-delay:-3s"></span>
      <div class="big"><svg viewBox="0 0 132 132"><circle cx="66" cy="66" r="56" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="12"/>
        <circle class="arc" cx="66" cy="66" r="56" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C}" data-off="${C * (1 - pct)}"/></svg>
        <div class="n"><b class="num" ${n > 0 ? `data-to="${n}"` : ""}>${leftTxt(n)}</b><span>${n > 0 ? tr("روز مونده") : ""}</span></div></div>
      <div class="k">${tr("نزدیک‌ترین تاریخ")}</div>
      <h3>${DL[first.k][0]} ${esc(first.c.name)}</h3>
      <div class="date">${fmtDate(first.d)}</div>
      <div class="acts">${n <= SHOW_DONE_DAYS ? `<button class="w tap" data-done="${first.c.id}:${first.k}">${RENEW[first.k][1]}</button>` : ""}
        <button class="tap ${n <= SHOW_DONE_DAYS ? "" : "w"}" data-car="${first.c.id}">${tr("جزئیات")}</button></div></div>`;
  }
  const next = list.slice(1, 7);
  const timeline = next.length ? `<div class="h2"><h2>${tr("بعدی‌ها")}</h2><button data-tab="garage">${tr("گاراژ")}</button></div>
    <div class="timeline stagger">${next.map((x, i) => `<button class="trow tap" style="--i:${i}" data-car="${x.c.id}">
      <span class="ic" style="background:${DL[x.k][1]}">${sx(DL[x.k][2])}</span>
      <span class="tx"><b>${DL[x.k][0]} · ${esc(x.c.name)}</b><span>${fmtDate(x.d)}</span></span>
      <span class="left ${stClass(x.n)}"><b class="num">${leftTxt(x.n)}</b><span>${x.n > 0 ? tr("روز") : ""}</span></span></button>`).join("")}</div>` : "";
  return `<div class="top"><div><div class="d">${fmtDay(today)}</div><h1>${tr("سلام 👋")}</h1></div>
      <button class="round brand tap" data-add aria-label="${tr("ماشین جدید")}">${sx(I.plus)}</button></div>
    ${hero}${timeline}
    <div class="h2"><h2>${tr("شماره‌های ضروری")}</h2></div>
    <div class="quick stagger">${SOS.map(([n, t, c], i) => `<a class="tap" style="--i:${i}" href="tel:${n.replace(/[^+\d]/g, "")}"><span class="ic" style="background:${c}">${sx(I.phone)}</span><b class="num">${FA(n)}</b><span>${t}</span></a>`).join("")}</div>
    <div class="h2"><h2>${tr("آخرین خبرها")}</h2><a href="https://t.me/khodro_italy" target="_blank" rel="noopener">${tr("کانال تلگرام")}</a></div>
    <div class="news" id="news">${newsHTML()}</div>`;
}
function newsHTML(){
  if (!NEWS) return `<a style="background:var(--card2);color:var(--muted)"><b>…</b></a>`;
  const L = I18N.lang;
  return NEWS.items.slice(0, 6).map((n) => `<a class="tap" href="${n.url || NEWS.channel}" target="_blank" rel="noopener" style="background:${NEWS_COL[n.kind] || NEWS_COL.news}">
    <b>${esc((n.title && (n.title[L] || n.title.fa)) || "")}</b><span>${esc((n.tags && (n.tags[L] || n.tags.fa)) || "")}</span></a>`).join("");
}
async function loadNews(){
  try { const r = await fetch("../data/news.json", { cache: "no-cache" }); NEWS = await r.json(); } catch { NEWS = { items: [], channel: "https://t.me/khodro_italy" }; }
  const box = $("#news"); if (box) box.innerHTML = newsHTML();
}

function vCard(v, i){
  const [c1, c2] = cardColors(v.color || "#1F2937");
  const nx = Object.entries(v.dl).filter(([, d]) => d).sort((a, b) => a[1] - b[1])[0];
  const pill = nx ? `<span class="pill">${DL[nx[0]][0]}: ${daysTxt(daysLeft(nx[1]))}</span>` : `<span class="pill">${tr("هنوز تاریخی ثبت نشده.")}</span>`;
  return `<button class="vcard tap" style="--c1:${c1};--c2:${c2};--i:${i};z-index:${i + 1}" data-car="${v.id}">
    <span class="gl"></span>
    <h3>${esc(v.name)}</h3>
    <div class="sub">${[v.year ? FA(v.year) : "", `${FA(v.kw)} ${tr("کیلووات")}`, tr("یورو {n}", { n: FA(v.euro) })].filter(Boolean).join(" · ")}</div>
    <div class="art">${ART(v)}</div>
    <div class="next">${v.plate ? `<span>${plate(esc(v.plate))}</span>` : ""}${pill}</div></button>`;
}
function vGarage(){
  return `<div class="top"><div><div class="d">${FA(state.cars.length)} ${tr("وسیله ·")} ${tr(state.region)}</div><h1>${tr("گاراژ من")}</h1></div>
      <button class="round brand tap" data-add aria-label="${tr("ماشین جدید")}">${sx(I.plus)}</button></div>
    <div class="wallet stagger">${state.cars.map(vCard).join("")}</div>
    <button class="addcard tap" data-add>${sx(I.plus).replace("<svg", '<svg width="20" height="20"')}${tr("+ اضافه کردن ماشین یا موتور")}</button>`;
}

function vCar(id){
  const v = state.cars.find((c) => c.id === id);
  if (!v) return vGarage();
  const [c1, c2] = cardColors(v.color || "#1F2937");
  const rows = Object.entries(v.dl).filter(([, d]) => d).sort((a, b) => a[1] - b[1]).map(([k, d], i) => {
    const n = daysLeft(d), s = status(n), col = `var(--${s})`;
    return `${i ? '<div class="dlsep"></div>' : ""}<div class="row"><span class="ic" style="background:${DL[k][1]}">${sx(DL[k][2])}</span>
      <div class="tx"><b>${DL[k][0]}</b><span>${fmtDate(d)}</span></div>
      <div class="left ${stClass(n)}"><b class="num" ${n > 0 ? `data-to="${n}"` : ""}>${leftTxt(n)}</b><span>${n > 0 ? tr("روز مونده") : ""}</span></div></div>
      <div class="prog"><i style="background:${col}" data-w="${Math.round(cycleLeft(k, n) * 100)}%"></i></div>
      ${n <= SHOW_DONE_DAYS ? `<button class="done tap" data-done="${v.id}:${k}">${sx(I.check)}${RENEW[k][1]}</button>` : ""}`;
  }).join("");
  const b = calcBollo(v.kind, v.kw, v.euro, state.region);
  return `<div class="dhero" style="--c1:${c1};--c2:${c2}">
      <div class="bar"><button class="round back tap" data-back aria-label="${tr("گاراژ")}">${sx(I.back)}</button>
        <button class="round tap" data-edit="${v.id}" aria-label="${tr("ویرایش وسیله")}">${sx(I.wrench)}</button></div>
      <div class="art">${ART(v)}</div>
      <h1>${esc(v.name)}</h1>${v.plate ? `<div class="pl">${plate(esc(v.plate))}</div>` : ""}</div>
    <div class="specs stagger">
      <div class="card spec" style="--i:0"><b class="num" data-to="${v.kw}">${FA(v.kw)}</b><span>${tr("کیلووات")}</span></div>
      <div class="card spec" style="--i:1"><b>${tr("یورو {n}", { n: FA(v.euro) })}</b><span>${tr("آلایندگی")}</span></div>
      <div class="card spec" style="--i:2"><b>${v.year ? FA(v.year) : "—"}</b><span>${tr("سال ساخت")}</span></div></div>
    <div class="h2"><h2>${tr("موعدها")}</h2></div>
    <div class="card dl">${rows || `<span class="muted">${tr("هنوز تاریخی ثبت نشده.")}</span>`}</div>
    <div class="card links" style="margin-top:14px">
      <button class="tap" data-bollo="${v.id}"><span class="ic" style="background:#FF3B5C">${sx(I.euro)}</span>${tr("بولوی این وسیله")}<span class="v num">${EUR(b.total)} €</span>${I.chev}</button>
      <button class="tap" data-edit="${v.id}"><span class="ic" style="background:#7C3AED">${sx(I.wrench)}</span>${tr("ویرایش وسیله")}${I.chev}</button></div>`;
}

function bolloResultHTML(){
  const b = state.bollo, r = calcBollo(b.kind, b.kw, b.euro, b.region);
  let cmp = "";
  if (b.kind === "car") {
    const all = REGIONS.map((x) => calcBollo("car", b.kw, b.euro, x).total), lo = Math.min(...all), hi = Math.max(...all);
    const pos = Math.min(100, Math.max(0, ((r.total - lo) / Math.max(1, hi - lo)) * 100));
    cmp = `<div class="cmp"><div class="bar"><i id="cmpdot" style="inset-inline-start:${pos}%"></i></div>
      <div class="l"><span>${tr("ارزون‌ترین منطقه")} · <b class="num">${EUR(lo)} €</b></span><span>${tr("گران‌ترین منطقه")} · <b class="num">${EUR(hi)} €</b></span></div></div>`;
  }
  return { total: r.total, html: `${r.ok ? "" : `<span class="warnb">${tr("تأیید نشده — جدول رسمی این منطقه در دسترس نبود")}</span>`}
    <div class="lines">${r.lines.map(([t, v]) => `<div><span>${t}</span><b class="num">${EUR(v)} €</b></div>`).join("")}</div>${cmp}
    ${r.note ? `<div class="foot">${tr(r.note)}</div>` : ""}
    <div class="foot">${tr("نرخ‌های {y}، چک‌شده با جدول رسمی.", { y: FA(BOLLO.year) })} <a href="${r.src}" target="_blank" rel="noopener">${tr("منبع")}</a></div>` };
}
function vBollo(){
  const b = state.bollo, max = b.kind === "moto" ? 120 : 400, res = bolloResultHTML();
  return `<div class="top"><button class="round back tap" data-back aria-label="${tr("ابزارها")}">${sx(I.back)}</button><h1 style="font-size:26px">${tr("حساب بولو")}</h1><span style="width:44px"></span></div>
    <div class="seg" role="group"><i></i><button class="${b.kind === "car" ? "on" : ""}" data-bkind="car">${tr("ماشین")}</button><button class="${b.kind === "moto" ? "on" : ""}" data-bkind="moto">${tr("موتور")}</button></div>
    <div class="card kw"><div class="lab">${tr("ماشینت چند کیلوواته؟")}<small>${tr("تو لیبرتو، خونه‌ی P.2")}</small></div>
      <div class="kwv"><button class="step tap" data-kw="-1" aria-label="−1">−</button>
        <div class="n"><b class="num" id="kwv">${FA(b.kw)}</b><span>${tr("کیلووات")} · ≈ <span id="cvv">${FA(Math.round(b.kw / 0.736))}</span> ${tr("اسب")}</span></div>
        <button class="step tap" data-kw="1" aria-label="+1">+</button></div>
      <input type="range" id="kwr" min="1" max="${max}" value="${b.kw}" style="--p:${(b.kw / max) * 100}%" aria-label="${tr("کیلووات")}">
      <div class="chips">${(b.kind === "moto" ? [9, 11, 15, 35, 70] : [51, 70, 85, 110, 190]).map((k) => `<button class="tap ${k === b.kw ? "on" : ""}" data-kwset="${k}">${FA(k)}</button>`).join("")}</div></div>
    <div class="card box" style="margin-top:12px"><div class="t">${tr("کلاس یورو — تو لیبرتو، خونه‌ی V.9")}</div>
      <div class="chips">${[0, 1, 2, 3, 4, 5, 6].map((e) => `<button class="tap ${b.euro === e ? "on" : ""}" data-beuro="${e}">${FA(e)}</button>`).join("")}</div></div>
    <div class="card" style="margin-top:12px"><div class="field"><label for="breg">${tr("منطقه")}</label>
      <select id="breg">${REGIONS.map((r) => `<option value="${r}" ${r === b.region ? "selected" : ""}>${tr(r)}</option>`).join("")}</select></div></div>
    <div class="result"><span class="ring"></span><div class="k">${tr("بولوی سالانه‌ات")}</div>
      <div class="v"><b class="num" id="btot" data-to="${res.total}" data-fmt="eur">${EUR(res.total)}</b><span>${tr("یورو در سال")}</span></div>
      <div id="bres">${res.html}</div></div>
    <div class="card tip">${sx(I.bulb).replace("<svg", '<svg width="22" height="22" style="flex:none;color:var(--orange)"')}<span>${tr("عدد دقیق رو با پلاکت تو سایت ACI چک کن. تخفیف‌ها (برقی، گازی، هیبریدی، ماشین‌های قدیمی) اینجا حساب نشده.")}</span></div>`;
}
let lastTotal = 0;
function updBollo(){
  const b = state.bollo, max = b.kind === "moto" ? 120 : 400, res = bolloResultHTML();
  $("#kwv").textContent = FA(b.kw); $("#cvv").textContent = FA(Math.round(b.kw / 0.736));
  const r = $("#kwr"); r.max = max; r.value = b.kw; r.style.setProperty("--p", `${(b.kw / max) * 100}%`);
  document.querySelectorAll("[data-kwset]").forEach((x) => x.classList.toggle("on", +x.dataset.kwset === b.kw));
  $("#bres").innerHTML = res.html;
  countUp($("#btot"), res.total, "eur", lastTotal, 420); lastTotal = res.total;
}

const TOOLS = [
  ["bollo", tr("حساب بولو"), tr("ببین امسال چقدر بولو باید بدی."), "linear-gradient(135deg,#FF3B5C,#FF7A1A)", "euro", true],
  ["insurance", tr("بیمه"), tr("بیمه رو بفهم"), "linear-gradient(135deg,#4C6EF5,#3BC9DB)", "shield"],
  ["carta", tr("کارت ماشین"), tr("هر کد کارت ماشین، به زبون ساده"), "linear-gradient(135deg,#2B1B6B,#7C3AED)", "list"],
  ["check", tr("خرید دست‌دوم"), tr("چک‌لیست قبل از خرید"), "linear-gradient(135deg,#0CA678,#4DD4A8)", "ok"],
  ["sos", tr("شماره‌های ضروری"), tr("پلیس، امداد جاده، آمبولانس"), "linear-gradient(135deg,#D6336C,#F06595)", "phone"],
];
function vTools(){
  return `<div class="top"><div><h1>${tr("ابزارها")}</h1></div></div>
    <div class="tools stagger">${TOOLS.map(([id, t, d, g, ic, isNew], i) => {
      const inner = `<span class="deco"></span><span class="ti">${sx(I[ic])}</span><b>${t}</b><span>${d}</span>${isNew ? "" : `<span class="old">${tr("نسخه‌ی فعلی")}</span>`}`;
      return isNew ? `<button class="tool tap ${i === 0 ? "wide" : ""}" style="--i:${i};background:${g}" data-tool="${id}">${inner}</button>`
        : `<a class="tool tap" style="--i:${i};background:${g}" href="../?open=${id}">${inner}</a>`;
    }).join("")}</div>
    <p class="note">${tr("ابزارهایی که «نسخه‌ی فعلی» دارن، فعلاً تو اپ فعلی باز می‌شن؛ مرحله‌ی بعد اونا هم طراحی جدید می‌گیرن.")}</p>`;
}

function vMe(){
  const th = themeChoice();
  return `<div class="top"><div><h1>${tr("تنظیمات")}</h1></div></div>
    <div class="stack stagger">
      <div class="card box" style="--i:0"><div class="t">${tr("زبان")}</div>
        <div class="seg"><i></i>${I18N.LANGS.map((l) => `<button lang="${l}" class="${I18N.lang === l ? "on" : ""}" data-lang="${l}">${I18N.NAMES[l]}</button>`).join("")}</div></div>
      <div class="card box" style="--i:1"><div class="t">${tr("ظاهر")}</div>
        <div class="seg"><i></i>${[["auto", tr("خودکار")], ["light", tr("روشن")], ["dark", tr("تیره")]].map(([k, t]) => `<button class="${th === k ? "on" : ""}" data-theme="${k}">${t}</button>`).join("")}</div></div>
      <div class="card group" style="--i:2">
        <label class="srow"><span class="ic" style="background:#12B886">${sx(I.pin)}</span><span class="grow">${tr("منطقه")}</span>
          <select id="mreg">${REGIONS.map((r) => `<option value="${r}" ${r === state.region ? "selected" : ""}>${tr(r)}</option>`).join("")}</select></label>
        <button class="srow" data-notify><span class="ic" style="background:#FF9F1C">${sx(I.bell)}</span><span class="grow">${tr("یادآوری‌ها")}</span><span class="switch ${state.notify ? "on" : ""}"></span></button></div>
      <div class="card links" style="--i:3">
        <a class="tap" href="../privacy.html"><span class="ic" style="background:#4C6EF5">${sx(I.shield)}</span>${tr("حریم خصوصی")}${I.chev}</a>
        <a class="tap" href="../"><span class="ic" style="background:#8A84A6">${sx(I.home)}</span>${tr("برگشت به اپ فعلی")}${I.chev}</a></div>
      <p class="note" style="--i:4">${tr("نسخه‌ی جدید (پیش‌نمایش). اطلاعاتت فقط روی همین گوشی می‌مونه.")}</p></div>`;
}

/* add / edit sheet */
const COLORS = ["#1F2937", "#E5383B", "#F5F5F4", "#0A84FF", "#30A46C", "#F59E0B", "#7C3AED"];
function sheetHTML(){
  const n = state.newCar;
  return `<div class="grab"></div>
    <div class="shead"><button data-close>${tr("انصراف")}</button><b>${state.editId ? tr("ویرایش وسیله") : tr("ماشین جدید")}</b><button data-save>${tr("ذخیره")}</button></div>
    <div class="seg" style="margin-bottom:6px"><i></i><button class="${n.kind === "car" ? "on" : ""}" data-nkind="car">${tr("ماشین")}</button><button class="${n.kind === "moto" ? "on" : ""}" data-nkind="moto">${tr("موتور")}</button></div>
    <div class="preview" id="prev">${(n.kind === "moto" ? MOTO : CAR)(n.color)}</div>
    <div class="stack">
      <div class="card">
        <div class="field"><label for="f-name">${tr("مدل")}</label><input id="f-name" data-f="name" value="${esc(n.name)}" placeholder="${n.kind === "moto" ? tr("مثلاً یاماها تی‌مکس") : tr("مثلاً فیات ۵۰۰")}"></div>
        <div class="field"><label for="f-kw">${tr("توان موتور")}</label><input id="f-kw" data-f="kw" value="${esc(n.kw)}" inputmode="numeric" placeholder="${tr("کیلووات — تو لیبرتو، خونه‌ی P.2")}"></div>
        <div class="field"><label for="f-year">${tr("سال ساخت")}</label><input id="f-year" data-f="year" value="${esc(n.year)}" inputmode="numeric" placeholder="${FA(2020)}"></div>
        <div class="field"><label for="f-plate">${tr("پلاک")}</label><input id="f-plate" class="ltr" data-f="plate" value="${esc(n.plate)}" placeholder="AB 123 CD"></div></div>
      <div class="card">
        <div class="field"><label for="f-b">${tr("مهلت بولو")}</label><input id="f-b" type="date" data-f="bollo" value="${n.bollo}"></div>
        <div class="field"><label for="f-i">${tr("پایان بیمه")}</label><input id="f-i" type="date" data-f="insurance" value="${n.insurance}"></div>
        <div class="field"><label for="f-r">${tr("رویزیونه")}</label><input id="f-r" type="date" data-f="revisione" value="${n.revisione}"></div></div>
      <div class="card box"><div class="t">${tr("کلاس یورو")}</div><div class="chips">${[0, 1, 2, 3, 4, 5, 6].map((e) => `<button class="tap ${n.euro === e ? "on" : ""}" data-neuro="${e}">${FA(e)}</button>`).join("")}</div></div>
      <div class="card box"><div class="t">${tr("رنگ")}</div><div class="colors">${COLORS.map((c) => `<button aria-label="${c}" style="background:${c}" class="${n.color === c ? "on" : ""}" data-color="${c}"></button>`).join("")}</div></div>
      <div class="err" id="err"></div>
      <button class="btn brand tap" data-save>${state.editId ? tr("ذخیره‌ی تغییرات") : tr("اضافه کن به گاراژ")}</button>
      ${state.editId ? `<button class="btn danger tap" data-del="${state.editId}">${tr("حذف این وسیله")}</button>` : ""}</div>`;
}
function openSheet(editId){
  state.editId = editId || null;
  const v = editId && state.cars.find((c) => c.id === editId);
  state.newCar = v ? { kind: v.kind, name: v.name, year: v.year || "", plate: v.plate || "", kw: v.kw, euro: v.euro, color: v.color,
      bollo: isoDay(v.dl.bollo), insurance: isoDay(v.dl.insurance), revisione: isoDay(v.dl.revisione) }
    : { kind: "car", name: "", year: "", plate: "", kw: "", euro: 6, color: "#E5383B", bollo: "", insurance: "", revisione: "" };
  sheetEl.innerHTML = sheetHTML(); animateIn(sheetEl); sheetEl.scrollTop = 0;
  sheetEl.classList.add("on"); scrim.classList.add("on"); tabbarEl.classList.add("hide");
}
function closeSheet(){ sheetEl.classList.remove("on"); scrim.classList.remove("on"); tabbarEl.classList.remove("hide"); }
function redrawPreview(){ const p = $("#prev"); p.innerHTML = (state.newCar.kind === "moto" ? MOTO : CAR)(state.newCar.color); p.classList.remove("pop"); void p.offsetWidth; p.classList.add("pop"); }
function saveCar(){
  const n = state.newCar, kw = parseFloat(String(n.kw).replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
  const err = $("#err");
  if (!n.name.trim() || !(kw > 0)) { err.textContent = tr("مدل و کیلووات لازمه؛ کیلووات رو واسه حساب کردن بولو می‌خوایم."); sheetEl.classList.remove("shake"); void sheetEl.offsetWidth; sheetEl.classList.add("shake"); return; }
  const dl = {}; for (const k of ["bollo", "insurance", "revisione"]) { const d = toDate(n[k]); if (d) dl[k] = d; }
  const year = parseInt(String(n.year).replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))) || "";
  const data = { kind: n.kind, name: n.name.trim(), year, plate: n.plate.trim().toUpperCase(), kw, euro: n.euro, color: n.color, dl };
  if (state.editId) Object.assign(state.cars.find((c) => c.id === state.editId), data);
  else state.cars.push({ id: Date.now(), ...data });
  persist(); closeSheet();
  toast(state.editId ? tr("ذخیره شد") : tr("به گاراژ اضافه شد 🎉"));
  if (!state.editId) confetti();
  render("none");
}

/* =========================================================
   4. Navigation: tabs, pages that slide in, back button
   ========================================================= */
const TABS = [["home", tr("خانه"), "home"], ["garage", tr("گاراژ"), "garage"], ["tools", tr("ابزارها"), "tools"], ["me", tr("تنظیمات"), "me"]];
const VIEWS = { home: vHome, garage: vGarage, tools: vTools, me: vMe, car: vCar, bollo: vBollo };
let cur = { id: "home", arg: null, tab: "home" };
const stack = [];

function drawTabbar(){
  tabbarEl.innerHTML = `<span class="hl"></span>` + TABS.map(([id, t, ic]) => `<button data-tab="${id}" aria-label="${t}">${sx(I[ic])}<span>${t}</span></button>`).join("");
}
function markTab(){
  const i = TABS.findIndex((t) => t[0] === cur.tab);
  tabbarEl.querySelectorAll("button").forEach((b, j) => { b.classList.toggle("on", j === i); b.toggleAttribute("aria-current", j === i); });
  $(".hl", tabbarEl).style.transform = `translateX(${(I18N.rtl ? -100 : 100) * i}%)`;
}
function render(mode){
  const old = view.querySelector(".page:last-child");
  const pg = document.createElement("div");
  pg.className = "page" + (cur.id in { car: 1, bollo: 1 } ? " sub" : "");
  pg.innerHTML = VIEWS[cur.id](cur.arg);
  if (mode === "none" && old) pg.scrollTop = 0;
  view.appendChild(pg);
  if (mode === "none" && old) { const y = old.scrollTop; old.remove(); pg.scrollTop = y; }
  else if (old) {
    const inC = { push: "in-push", pop: "in-pop", tab: "in-tab" }[mode], outC = { push: "out-push", pop: "out-pop" }[mode];
    if (inC && !REDUCED) pg.classList.add(inC);
    if (outC && !REDUCED) { old.classList.add(outC); if (mode === "pop") view.appendChild(old); setTimeout(() => old.remove(), 430); }
    else old.remove();
  } else pg.classList.add("in-tab");
  markTab(); animateIn(pg);
  if (cur.id === "bollo") lastTotal = calcBollo(state.bollo.kind, state.bollo.kw, state.bollo.euro, state.bollo.region).total;
}
function go(id, arg = null, mode = "push"){
  if (mode === "push") { stack.push({ ...cur }); history.pushState({ d: stack.length }, ""); }
  cur = { id, arg, tab: TABS.some((t) => t[0] === id) ? id : cur.tab };
  render(mode);
}
function tab(id){ if (id === cur.id && !stack.length) { view.querySelector(".page")?.scrollTo({ top: 0, behavior: "smooth" }); return; }
  stack.length = 0; cur = { id, arg: null, tab: id }; render("tab"); }
function back(){ if (stack.length) history.back(); }
addEventListener("popstate", () => { const p = stack.pop(); if (p) { cur = p; render("pop"); } });

/* =========================================================
   5. Taps and typing
   ========================================================= */
document.addEventListener("click", (e) => {
  const t = e.target.closest("button,a,[data-close]"); if (!t) { if (e.target === scrim) closeSheet(); return; }
  const d = t.dataset;
  if (d.tab) return tab(d.tab);
  if (d.add !== undefined) return openSheet();
  if (d.car) return go("car", +d.car);
  if (d.back !== undefined) return back();
  if (d.edit) return openSheet(+d.edit);
  if (d.close !== undefined) return closeSheet();
  if (d.save !== undefined) return saveCar();
  if (d.del) {
    if (t.dataset.sure) { state.cars = state.cars.filter((c) => c.id !== +d.del); persist(); closeSheet(); stack.length = 0; history.go(-history.state?.d || 0); cur = { id: "garage", arg: null, tab: "garage" }; render("tab"); toast(tr("حذف شد")); }
    else { t.dataset.sure = 1; t.textContent = tr("دوباره بزن تا حذف بشه"); }
    return;
  }
  if (d.done) {
    const [id, k] = d.done.split(":"), v = state.cars.find((c) => c.id === +id); if (!v) return;
    v.dl[k] = addMonths(v.dl[k], RENEW[k][0]); persist(); confetti();
    toast(tr("ثبت شد! تاریخ بعدی: {d}", { d: fmtDate(v.dl[k]) })); render("none"); return;
  }
  if (d.tool) { if (d.tool === "bollo") state.bollo.region = state.region; return go(d.tool); }
  if (d.bollo) { const v = state.cars.find((c) => c.id === +d.bollo); Object.assign(state.bollo, { kind: v.kind, kw: Math.floor(v.kw), euro: v.euro, region: state.region }); return go("bollo"); }
  if (d.bkind) { state.bollo.kind = d.bkind; state.bollo.kw = d.bkind === "moto" ? Math.min(state.bollo.kw, 35) : Math.max(state.bollo.kw, 51);
    t.parentNode.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b === t)); placeThumb(t.parentNode);
    t.closest(".page").querySelector(".chips").innerHTML = (d.bkind === "moto" ? [9, 11, 15, 35, 70] : [51, 70, 85, 110, 190]).map((k) => `<button class="tap" data-kwset="${k}">${FA(k)}</button>`).join("");
    return updBollo(); }
  if (d.kw) { state.bollo.kw = Math.max(1, Math.min(+$("#kwr").max, state.bollo.kw + +d.kw)); return updBollo(); }
  if (d.kwset) { state.bollo.kw = +d.kwset; return updBollo(); }
  if (d.beuro) { state.bollo.euro = +d.beuro; t.parentNode.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b === t)); return updBollo(); }
  if (d.nkind) { state.newCar.kind = d.nkind; t.parentNode.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b === t)); placeThumb(t.parentNode); return redrawPreview(); }
  if (d.neuro) { state.newCar.euro = +d.neuro; t.parentNode.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b === t)); return; }
  if (d.color) { state.newCar.color = d.color; t.parentNode.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b === t)); return redrawPreview(); }
  if (d.lang) return I18N.setLang(d.lang);
  if (d.theme) { try { localStorage.setItem(THEME_KEY, d.theme); } catch {} applyTheme(); t.parentNode.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b === t)); return placeThumb(t.parentNode); }
  if (d.notify !== undefined) { state.notify = !state.notify; t.querySelector(".switch").classList.toggle("on", state.notify); persist(); return; }
});
document.addEventListener("input", (e) => {
  const t = e.target;
  if (t.id === "kwr") { state.bollo.kw = +t.value; updBollo(); }
  if (t.dataset.f) state.newCar[t.dataset.f] = t.value;
});
document.addEventListener("change", (e) => {
  const t = e.target;
  if (t.id === "breg") { state.bollo.region = t.value; updBollo(); }
  if (t.id === "mreg") { state.region = t.value; persist(); }
  if (t.dataset.f) state.newCar[t.dataset.f] = t.value;
});
addEventListener("keydown", (e) => { if (e.key === "Escape") closeSheet(); });

/* =========================================================
   6. Start
   ========================================================= */
document.title = tr("خودرو ایتالیا");
drawTabbar();
render("tab");
loadNews();
syncReminders();
