// carta.js – the "کارت ماشین" screen of the current app. Content: js/carta-data.js.

// what the screen shows: side f/b, zoomed quadrant (0 = whole card), chosen field, tour step (-1 = no tour)
state.carta = { side: "f", q: 0, sel: null, tour: -1 };

/* ---------- the drawn card (Italian text, like the real one) ---------- */
I.card = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M12 4v16M3 12h18M6 7.5h3M15 7.5h3M6 15.5h3"/></svg>';
const cfHTML = (id) => { const f = CF[id];
  return `<div class="cf${f.w ? " w" : ""}" data-cf="${id}"><i>${f.c ? `(${f.c})` : f.lab}</i> <b>${f.v || ""}</b></div>`; };
const cfList = (s, q) => Object.keys(CF).filter((id) => CF[id].s === s && CF[id].q === q && !CF[id].nocard);
const qn = (n) => `<span class="qn">${n}</span>`;
const LEGENDA = "(A) Numero di immatricolazione (B) Data di prima immatricolazione (C) Dati personali (C.1) Intestatario (C.2) Proprietario (C.3) Persona che può disporre del veicolo (D) Veicolo (D.1) Marca (D.2) Tipo (D.3) Denominazione commerciale (E) Numero di identificazione del veicolo (F) Massa (G) Massa in servizio (H) Durata della validità (I) Data di immatricolazione (J) Categoria (K) Omologazione (L) Numero di assi (M) Interasse (N) Masse per asse (O) Massa rimorchiabile (P) Motore (Q) Rapporto potenza/massa (R) Colore (S) Posti (T) Velocità massima (U) Livello sonoro (V) Emissioni (W) Capacità serbatoio";

function cartaFront(){
  return `<div class="cq" data-cq="1">${qn(1)}
      <div class="ch"><span class="eu">I</span><div><b>REPUBBLICA ITALIANA</b><small>MINISTERO DELLE INFRASTRUTTURE E DEI TRASPORTI</small><em>CARTA DI CIRCOLAZIONE</em></div></div>
      ${cfList("f", 1).map(cfHTML).join("")}</div>
    <div class="cq" data-cq="2">${qn(2)}<div class="cg">${cfList("f", 2).map(cfHTML).join("")}</div></div>
    <div class="cq" data-cq="3">${qn(3)}<div class="ct">DATI TECNICI</div>${cfList("f", 3).map(cfHTML).join("")}</div>
    <div class="cq" data-cq="4">${qn(4)}${cfHTML("NOTE")}
      <div class="cf dubox" data-cf="DU"><i>PRA (DU)</i><span>N. REPERTORIO <b>CE0000000</b></span><span>ATTO <b>COMPRAVENDITA 10/05/2023</b></span><span>GRAVAMI <b>NO</b></span><span>N. FOGLI <b>1</b></span></div></div>`;
}
function cartaBack(){
  return `<div class="cq" data-cq="1">${qn(1)}<div class="cf w" data-cf="LEG"><i>LEGENDA</i><p class="leg">${LEGENDA}</p></div></div>
    <div class="cq" data-cq="2">${qn(2)}<div class="cf w" data-cf="REV"><i>REVISIONI</i>
      <div class="rgrid"><span class="stamp">REVISIONE<br><b>03/2023</b><br>ESITO: <b>REGOLARE</b></span><span></span><span></span><span></span></div></div></div>
    <div class="cq" data-cq="3">${qn(3)}<div class="cf w" data-cf="TAG"><i>TAGLIANDI DI AGGIORNAMENTO</i>
      <div class="sticker">AA 000 AA<br><b>TRASFERIMENTO DI PROPRIETÀ</b><br>10/05/2023</div></div></div>
    <div class="cq" data-cq="4">${qn(4)}<div class="cf w" data-cf="TAG"><i>TAGLIANDI DI AGGIORNAMENTO</i><div class="sticker empty"></div></div></div>`;
}

/* ---------- the panel under the card ---------- */
// CT texts are already translated, so fill their {n} places here (calling tr() again would look for them)
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => v[k]);
const cRow = (id) => `<button class="row crow" data-cpick="${id}"><span class="ccode">${CF[id].c || CF[id].lab}</span><span class="t">${CF[id].n}</span>${I.chev}</button>`;
// the explanation of the chosen code: a panel pinned above the tab bar, so the card stays visible above it
function cartaDock(){
  const C = state.carta; if (!C.sel) return "";
  const f = CF[C.sel], ti = C.tour >= 0, last = C.tour === CTOUR.length - 1;
  return `<div class="cfx">
    <div class="cfx-h"><span class="ccode big">${f.c || f.lab}</span><b>${f.n}</b>
      <button class="cx" ${ti ? 'data-ctour="end"' : 'data-cpick=""'} aria-label="${tr("بستن")}">×</button></div>
    <div class="cfx-b"><p>${f.x}</p>
      ${f.v ? `<div class="cmeta"><span>${CT.oncard}</span> <bdi dir="ltr">${f.c ? `(${f.c}) ` : ""}${f.v}</bdi></div>` : ""}
      <div class="cmeta"><span>${CT.itterm}</span> <bdi dir="ltr" lang="it">${f.it}</bdi></div>
      ${f.bollo && !ti ? `<button class="btn tinted" data-tool="bollo">${I.euro}${tr("حساب بولو")}</button>` : ""}</div>
    ${ti ? `<div class="cdots" aria-label="${fill(CT.step, { n: FA(C.tour + 1), m: FA(CTOUR.length) })}">${CTOUR.map((_, i) => `<i class="${i === C.tour ? "on" : ""}"></i>`).join("")}</div>
      <div class="cnav"><button class="btn tinted" data-ctour="prev" ${C.tour === 0 ? "disabled" : ""}>${tr("قبلی")}</button>
      <span class="cstep">${fill(CT.step, { n: FA(C.tour + 1), m: FA(CTOUR.length) })}</span>
      <button class="btn fill" data-ctour="${last ? "end" : "next"}">${last ? CT.done : tr("بعدی")}</button></div>` : ""}
  </div>`;
}
// the list under the card: the 4 parts, or the codes of the zoomed part
function cartaInfo(){
  const C = state.carta, side = C.side;
  if (C.q) {
    const ids = cfList(side, C.q).filter((id, i, a) => a.indexOf(id) === i).concat(side === "f" && C.q === 1 ? ["C1"] : []);
    return `<div class="sec-h"><h3>${fill(CT.part, { n: FA(C.q) })} · ${CQ[side + C.q][0]}</h3></div>
      <div class="foot" style="padding:0 6px 8px">${CT.tapcode}</div><div class="group">${ids.map(cRow).join("")}</div>`;
  }
  return `<div class="sec-h"><h3>${CT.pickq}</h3></div><div class="group">${[1, 2, 3, 4].filter((n) => !(side === "b" && n === 4)).map((n) =>
    `<button class="row crow" data-cqpick="${n}"><span class="qbadge">${FA(n)}</span><span class="t">${CQ[side + n][0]}<small>${CQ[side + n][1]}</small></span>${I.chev}</button>`).join("")}</div>`;
}

function vCarta(){
  const C = state.carta;
  return `<div class="navbar solid" data-title="${CT.title}"><button class="navbtn" data-back="tools">${I.back}<span>${tr("ابزارها")}</span></button><span class="ttl">${CT.title}</span><span class="navbtn end"></span></div>
  <div class="large" style="padding-top:8px">${CT.title}</div>
  <div class="subhead">${CT.sub}</div>
  <div class="section">
    <div class="cbar"><div class="seg" id="cside"><button data-cside="f" class="${C.side === "f" ? "on" : ""}">${CT.front}</button><button data-cside="b" class="${C.side === "b" ? "on" : ""}">${CT.back}</button></div>
      <button class="cout" data-cout="1">${CT.whole}</button></div>
    <div class="cstage" dir="ltr" lang="it">
      <div class="cflip"><div class="cface"><div class="csheet" data-side="f">${cartaFront()}</div></div>
        <div class="cface back"><div class="csheet" data-side="b">${cartaBack()}</div></div></div>
    </div>
    <div class="foot" style="padding:8px 6px 0">${CT.sample}</div>
    <button class="btn fill ctourbtn" data-ctour="start">${I.bulb}${CT.tour}</button>
  </div>
  <div class="section" id="cinfo">${cartaInfo()}</div>
  <div class="cdock" id="cdock">${cartaDock()}</div>
  <div class="section"><div class="sec-h"><h3>${I.info}${CT.du_h}</h3></div>
    <div class="card tip"><div class="ti">${I.card}</div><p>${CT.du1}<br><br>${CT.du2}<br><br>${CT.du3}</p></div>
    <div class="card tip" style="margin-top:12px"><div class="ti" style="background:var(--blue,#0A84FF)">${I.info}</div><p>${CT.moto}</p></div>
    <div class="foot">${CT.foot}</div></div>
  ${tabbar("tools")}`;
}

/* ---------- taps: zoom into a part, pick a code, flip, guided tour ---------- */
// zoom = show one quarter of the sheet at 2x (the sheet moves, nothing is re-drawn, so it animates)
const CZOOM = { 0: "none", 1: "scale(2)", 2: "scale(2) translate(-50%,0)", 3: "scale(2) translate(0,-50%)", 4: "scale(2) translate(-50%,-50%)" };
function cartaApply(){
  const C = state.carta, st = phone.querySelector(".cstage"); if (!st) return;
  st.classList.toggle("flipped", C.side === "b");
  st.querySelectorAll(".csheet").forEach((sh) => { const mine = sh.dataset.side === C.side;
    sh.style.transform = CZOOM[mine ? C.q : 0]; sh.classList.toggle("zoom", mine && !!C.q); sh.classList.toggle("focus", mine && !!C.sel); });
  st.querySelectorAll("[data-cf]").forEach((x) => x.classList.toggle("hl", x.dataset.cf === C.sel));
  phone.querySelectorAll("[data-cside]").forEach((b) => b.classList.toggle("on", b.dataset.cside === C.side));
  phone.querySelector(".cbar").classList.toggle("zoomed", !!C.q);
  phone.querySelector("#cinfo").innerHTML = cartaInfo();
  const dock = phone.querySelector("#cdock"), view = phone.querySelector(".view");
  dock.innerHTML = cartaDock(); dock.classList.toggle("on", !!C.sel);
  view.style.paddingBottom = C.sel ? `${dock.offsetHeight + 110}px` : "";
  // after the flip/zoom animation: scroll so the highlighted code sits in the free space above the panel
  clearTimeout(cartaApply.t);
  if (C.sel) cartaApply.t = setTimeout(() => {
    const hl = st.querySelector(`.csheet[data-side="${C.side}"] .hl`), target = hl || st;
    const r = target.getBoundingClientRect(), v = view.getBoundingClientRect();
    const top = v.top + 60, bottom = dock.getBoundingClientRect().top - 8;
    view.scrollBy({ top: r.top + r.height / 2 - (top + bottom) / 2, behavior: "smooth" });
  }, 780);
}
function cartaShow(id){ const f = CF[id]; Object.assign(state.carta, { side: f.s, q: f.q, sel: id }); }
document.addEventListener("click", (e) => {
  if (current !== "carta") return;
  const t = e.target, C = state.carta, b = (a) => t.closest(`[${a}]`);
  let x;
  if ((x = b("data-cside"))) { if (C.side !== x.dataset.cside) Object.assign(C, { side: x.dataset.cside, q: 0, sel: null, tour: -1 }); return cartaApply(); }
  if (b("data-cout")) { Object.assign(C, { q: 0, sel: null, tour: -1 }); return cartaApply(); }
  if ((x = b("data-cqpick"))) { Object.assign(C, { q: Number(x.dataset.cqpick), sel: null }); return cartaApply(); }
  if ((x = b("data-cpick"))) { const id = x.dataset.cpick; C.tour = -1;
    if (!id) C.sel = null; else if (CF[id].nocard) C.sel = id; else cartaShow(id);
    return cartaApply(); }
  if ((x = b("data-ctour"))) { const a = x.dataset.ctour;
    C.tour = a === "start" ? 0 : a === "next" ? C.tour + 1 : a === "prev" ? Math.max(0, C.tour - 1) : -1;
    if (C.tour >= 0) cartaShow(CTOUR[C.tour]); else Object.assign(C, { q: 0, sel: null });
    return cartaApply(); }
  const sheet = t.closest(".csheet"); if (!sheet) return;
  if (!C.q) { const q = t.closest("[data-cq]"); if (q) { C.q = Number(q.dataset.cq); C.sel = null; cartaApply(); } return; }
  const f = t.closest("[data-cf]"); if (f) { C.tour = -1; cartaShow(f.dataset.cf); cartaApply(); }
});
VIEWS.carta = () => { setTimeout(() => { const d = phone.querySelector(".view #cdock"); if (d) d.closest(".screen").appendChild(d); cartaApply(); }); return vCarta(); };
