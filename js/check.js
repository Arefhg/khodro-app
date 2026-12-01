// check.js – "خرید دست‌دوم": step-by-step checklist before buying a used car or motorbike.
// Content: js/check-data.js. Photos: data/check-photos.js. Ticks are saved on the phone (localStorage "ki_check").
const ckIcon = (n) => I[n] || I.garage;
const ckLoad = () => { try { const x = JSON.parse(localStorage.getItem("ki_check") || "{}"); return { type: x.type || "P", done: x.done || {} }; } catch { return { type: "P", done: {} }; } };
const CK = ckLoad();
state.ck = { open: { online: true }, item: null };
const ckSave = () => { try { localStorage.setItem("ki_check", JSON.stringify(CK)); } catch {} };
const ckItems = (type = CK.type) => CK_ITEMS.filter((i) => i.for.includes(type));
const ckDone = (id) => (CK.done[CK.type] || []).includes(id);
const ckFill = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => v[k]);
const ckPhoto = (p) => (window.CK_PHOTOS || {})[p];

// thumbnail: the real photo, the drawn card for the DU item, or a coloured tile with the section icon
function ckThumb(it, big){
  const ph = ckPhoto(it.p), sec = CK_SECS.find((s) => s.id === it.sec);
  if (ph) return `<img class="ckimg${big ? " big" : ""}" src="${ph.src}" alt="${esc(it.t)}" loading="lazy">`;
  if (it.p === "card") return `<span class="ckimg ckcard${big ? " big" : ""}" aria-hidden="true"><i>I</i><b>CARTA DI<br>CIRCOLAZIONE</b><em>(A) (B) (C.2.1)<br>(D.1) (E) (P.2)</em></span>`;
  return `<span class="ckimg ph${big ? " big" : ""}" style="--c:${sec.color}" aria-hidden="true">${ckIcon(sec.icon)}</span>`;
}
function ckProgress(){
  const all = ckItems(), n = all.filter((i) => ckDone(i.id)).length, pct = all.length ? n / all.length : 0, C = 2 * Math.PI * 22;
  return `<svg viewBox="0 0 52 52" class="ckring"><circle cx="26" cy="26" r="22"/><circle cx="26" cy="26" r="22" class="on" style="stroke-dasharray:${C};stroke-dashoffset:${C * (1 - pct)}"/></svg>
    <div class="t"><b>${ckFill(CKT.progress, { n: FA(n), m: FA(all.length) })}</b><small>${CK_TYPES.find((t) => t.id === CK.type).n}</small></div>
    <button class="ckreset" data-ckreset="1">${CKT.reset}</button>`;
}
const ckRow = (it) => `<div class="ckrow${ckDone(it.id) ? " on" : ""}" data-ckrow="${it.id}">
    <button class="ckbox" data-ckdone="${it.id}" aria-label="${CKT.done}: ${esc(it.t)}" aria-pressed="${ckDone(it.id)}">${I.check}</button>
    <button class="ckmain" data-ckitem="${it.id}">${ckThumb(it)}<span class="t"><b>${it.t}</b><small>${it.h}</small></span>${I.chev}</button></div>`;
function ckSecHTML(s){
  const its = ckItems().filter((i) => i.sec === s.id); if (!its.length) return "";
  const n = its.filter((i) => ckDone(i.id)).length, open = !!state.ck.open[s.id];
  return `<div class="card cksec${open ? " open" : ""}${n === its.length ? " full" : ""}" data-cksecbox="${s.id}">
    <button class="cksh" data-cksec="${s.id}" aria-expanded="${open}"><span class="ckic" style="background:${s.color}">${ckIcon(s.icon)}</span>
      <span class="t"><b>${s.t}</b><small>${s.s}</small></span><span class="ckcnt" data-ckcnt="${s.id}">${FA(n)}/${FA(its.length)}</span>${I.chev}</button>
    <div class="ckbody">${its.map(ckRow).join("")}</div></div>`;
}
function vCheck(){
  const flags = ckItems().filter((i) => i.f), credits = Object.values(window.CK_PHOTOS || {});
  return `<div class="navbar solid" data-title="${CKT.title}"><button class="navbtn" data-back="tools">${I.back}<span>${tr("ابزارها")}</span></button><span class="ttl">${CKT.title}</span><span class="navbtn end"></span></div>
  <div class="large" style="padding-top:8px">${CKT.title}</div>
  <div class="subhead">${CKT.sub}</div>
  <div class="section"><div class="sec-h"><h3>${CKT.pick}</h3></div>
    <div class="cktypes">${CK_TYPES.map((t) => `<button class="cktype${t.id === CK.type ? " on" : ""}" data-cktype="${t.id}" aria-pressed="${t.id === CK.type}">${KIND_SVG[t.icon]}<span>${t.n}</span></button>`).join("")}</div></div>
  <div class="section"><div class="card ckprog" id="ckprog">${ckProgress()}</div></div>
  <div class="section cksecs">${CK_SECS.map(ckSecHTML).join("")}</div>
  <div class="section"><div class="sec-h"><h3>${I.info}${CKT.flags}</h3></div>
    <div class="card ckflags">${flags.map((i) => `<button data-ckitem="${i.id}"><span>✕</span>${i.f}</button>`).join("")}</div>
    <div class="foot">${CKT.foot}</div>
    ${credits.length ? `<details class="ckcred"><summary>${CKT.credits}</summary>${credits.map((c) => `<p><a href="${c.url}" target="_blank" rel="noopener">${esc(c.title || c.src.split("/").pop())}</a> · ${esc(c.author)} · ${esc(c.license)}</p>`).join("")}</details>` : ""}</div>
  ${tabbar("tools")}`;
}

/* ---------- detail sheet (the app's bottom sheet, so the back button closes it) ---------- */
function ckSheet(id){
  const it = CK_ITEMS.find((i) => i.id === id), sec = CK_SECS.find((s) => s.id === it.sec), ph = ckPhoto(it.p), done = ckDone(id);
  const list = ckItems(), next = list[list.findIndex((i) => i.id === id) + 1];
  return `<div class="grab"></div>
  <div class="sh"><button class="navbtn" data-sheet="0">${tr("بستن")}</button><b>${sec.t}</b><span class="navbtn end"></span></div>
  <div class="body ckd">
    ${ckThumb(it, true)}
    ${ph ? `<div class="ckcredit">${CKT.photo} ${esc(ph.author)} · ${esc(ph.license)}</div>` : ""}
    <h2>${it.t}</h2><p class="ckh">${it.h}</p>
    <div class="sec-h" style="padding:14px 0 6px"><h3 style="font-size:17px">${CKT.howto}</h3></div>
    <ol class="cksteps">${it.d.map((x) => `<li>${x}</li>`).join("")}</ol>
    ${it.f ? `<div class="ckflag"><span>✕</span>${it.f}</div>` : ""}
    ${it.id === "du" ? `<button class="btn tinted" data-tool="carta" style="margin-top:12px">${I.card}${CKT.du}</button>` : ""}
    <div class="cksrc">${tr("منبع")}: ${esc(it.src)}</div>
    <div class="ckbtns"><button class="btn ${done ? "tinted" : "fill"}" data-ckdone="${id}" data-insheet="1">${done ? CKT.undo : `${I.check}${CKT.done}`}</button>
      ${next ? `<button class="btn tinted" data-ckitem="${next.id}">${tr("بعدی")}</button>` : ""}</div>
  </div>`;
}
function ckOpen(id){
  const sh = phone.querySelector(".sheet"), dim = phone.querySelector(".dim");
  sh.innerHTML = ckSheet(id); sh.querySelector(".body").scrollTop = 0;
  sh.classList.add("on"); dim.classList.add("on");
}
// update the page after a tick, without re-drawing it (keeps the scroll and the open sheet)
function ckUpdate(id){
  const row = phone.querySelector(`[data-ckrow="${id}"]`), it = CK_ITEMS.find((i) => i.id === id);
  if (row) { row.classList.toggle("on", ckDone(id)); row.querySelector(".ckbox").setAttribute("aria-pressed", ckDone(id)); }
  const its = ckItems().filter((i) => i.sec === it.sec), n = its.filter((i) => ckDone(i.id)).length;
  const cnt = phone.querySelector(`[data-ckcnt="${it.sec}"]`); if (cnt) cnt.textContent = `${FA(n)}/${FA(its.length)}`;
  const box = phone.querySelector(`[data-cksecbox="${it.sec}"]`); if (box) box.classList.toggle("full", n === its.length);
  phone.querySelector("#ckprog").innerHTML = ckProgress();
}
document.addEventListener("click", (e) => {
  if (current !== "check") return;
  const b = (a) => e.target.closest(`[${a}]`); let x;
  if ((x = b("data-cktype"))) { CK.type = x.dataset.cktype; ckSave(); return rerender(); }
  if ((x = b("data-cksec"))) { const id = x.dataset.cksec; state.ck.open[id] = !state.ck.open[id];
    const box = x.closest(".cksec"); box.classList.toggle("open", state.ck.open[id]); x.setAttribute("aria-expanded", state.ck.open[id]); return; }
  if ((x = b("data-ckdone"))) { const id = x.dataset.ckdone, l = CK.done[CK.type] = CK.done[CK.type] || [];
    const i = l.indexOf(id); if (i < 0) l.push(id); else l.splice(i, 1); ckSave(); ckUpdate(id);
    if (x.dataset.insheet) { const list = ckItems(), next = list[list.findIndex((it) => it.id === id) + 1];
      if (ckDone(id) && next) ckOpen(next.id); else ckOpen(id); }
    return; }
  if ((x = b("data-ckitem"))) return ckOpen(x.dataset.ckitem);
  if (b("data-ckreset") && confirm(CKT.resetq)) { CK.done[CK.type] = []; ckSave(); return rerender(); }
});
VIEWS.check = vCheck;
