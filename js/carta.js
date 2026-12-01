// carta.js – "کارت ماشین": the vehicle registration card (libretto / Documento Unico) explained part by part.
// Field codes: EU Directive 1999/37/EC, Annex I (used in Italy). DU ownership box: ACI-MIT circular 31112/2020, SCHEDA 4.
// The card on screen is a drawn sample (fac-simile) with made-up data, not a photo of a real document.
// Each field: s = side (f front, b back), q = quadrant 1-4, c = code, lab = label (when no code), v = sample value,
// it = official Italian name, n = short name, x = explanation, w = full width, bollo = show the bollo button.
const CF = {
  NR: { s:"f", q:1, lab:"N.", v:"AA0000000", it:"Numero del documento", n:tr("شماره‌ی سند"), x:tr("شماره‌ی خود این برگه، نه پلاک. اگه سند جدید بگیری، این شماره عوض می‌شه.") },
  A: { s:"f", q:1, c:"A", v:"AA 000 AA", it:"Numero di immatricolazione", n:tr("پلاک"), x:tr("پلاک ماشین. روی صفحه‌های دیگه‌ی سند هم تکرار شده.") },
  B: { s:"f", q:1, c:"B", v:"15/03/2019", it:"Data di prima immatricolazione", n:tr("تاریخ اولین ثبت"), x:tr("روزی که ماشین برای اولین بار ثبت شده. سن ماشین از اینجا معلومه. اولین رویزیونه ۴ سال بعد از همین ماهه، بعدش هر ۲ سال.") },
  I: { s:"f", q:1, c:"I", v:"15/03/2019", it:"Data di immatricolazione cui si riferisce la carta", n:tr("تاریخ ثبت با این سند"), x:tr("معمولاً با B یکیه. اگه ماشین از کشور دیگه اومده یا دوباره پلاک گرفته، این تاریخ بعد از B‌ه.") },
  C21: { s:"f", q:1, c:"C.2.1", v:"ROSSI", it:"Cognome o ragione sociale del proprietario", n:tr("فامیلی صاحب"), x:tr("فامیلی صاحب ماشین، یا اسم شرکت. وقتی صاحب ماشین و کسی که سند به اسمشه یه نفرن، کد C.2 میاد.") },
  C22: { s:"f", q:1, c:"C.2.2", v:"MARIO", it:"Nome del proprietario", n:tr("اسم صاحب"), x:tr("اسم کوچیک صاحب ماشین.") },
  C23: { s:"f", q:1, c:"C.2.3", v:"VIA ROMA 1 · 81100 CASERTA (CE)", it:"Indirizzo del proprietario", w:1, n:tr("آدرس صاحب"), x:tr("آدرس صاحب ماشین. اگه آدرست عوض بشه، اینجا هم باید به‌روز بشه.") },
  C1: { s:"f", q:1, c:"C.1 · C.4", it:"Intestatario della carta di circolazione", nocard:1, n:tr("وقتی صاحب ماشین نیستی"), x:tr("اگه سند به اسم کسیه که صاحب ماشین نیست (مثلاً اجاره‌ی بلندمدت)، اسم اون با کد C.1 میاد و C.4 می‌گه صاحب ماشین هست یا نه.") },
  D1: { s:"f", q:2, c:"D.1", v:"FIAT", it:"Marca", n:tr("سازنده"), x:tr("شرکتی که ماشین رو ساخته.") },
  D2: { s:"f", q:2, c:"D.2", v:"312 · AXA1A · 03", it:"Tipo, variante, versione", n:tr("تیپ، واریانت، ورژن"), x:tr("کد دقیق مدل از طرف کارخانه. برای خرید قطعه‌ی درست به درد می‌خوره.") },
  D3: { s:"f", q:2, c:"D.3", v:"PANDA", it:"Denominazione commerciale", n:tr("اسم تجاری"), x:tr("اسم مدل، همونی که همه می‌شناسن.") },
  E: { s:"f", q:2, c:"E", v:"ZFA31200000000001", it:"Numero di identificazione del veicolo", w:1, n:tr("شماره‌ی شاسی (VIN)"), x:tr("کد ۱۷ حرفی که فقط مال همین ماشینه. موقع خرید دست‌دوم، چک کن با شماره‌ی روی خود ماشین یکی باشه.") },
  F1: { s:"f", q:2, c:"F.1", v:"1440", it:"Massa massima a carico tecnicamente ammissibile", n:tr("حداکثر وزن فنی"), x:tr("بیشترین وزن ماشین با بار و مسافر که سازنده اجازه داده (کیلوگرم).") },
  F2: { s:"f", q:2, c:"F.2", v:"1440", it:"Massa massima a carico ammissibile in servizio", n:tr("حداکثر وزن مجاز"), x:tr("بیشترین وزن با بار که تو ایتالیا اجازه داری باهاش رانندگی کنی (کیلوگرم).") },
  F3: { s:"f", q:2, c:"F.3", v:"2240", it:"Massa massima ammissibile dell'insieme", n:tr("وزن با تریلی"), x:tr("بیشترین وزن ماشین و تریلی با هم (کیلوگرم).") },
  J: { s:"f", q:2, c:"J", v:"M1", it:"Categoria del veicolo", n:tr("دسته‌ی ماشین"), x:tr("M1 یعنی ماشین سواری با حداکثر ۸ صندلی به‌جز راننده. موتورها L هستن (مثلاً L3e).") },
  K: { s:"f", q:2, c:"K", v:"e3*2007/46*0000*00", it:"Numero di omologazione del tipo", n:tr("شماره‌ی تأییدیه"), x:tr("شماره‌ی تأییدیه‌ی اروپایی این مدل.") },
  J1: { s:"f", q:2, c:"J.1", v:"AUTOVETTURA PER TRASPORTO DI PERSONE · USO PROPRIO", it:"Destinazione e uso", w:1, n:tr("کاربری"), x:tr("ماشین برای چی ثبت شده. «USO PROPRIO» یعنی استفاده‌ی شخصی، نه تاکسی یا کرایه.") },
  J2: { s:"f", q:2, c:"J.2", v:"AB", it:"Carrozzeria", n:tr("نوع بدنه"), x:tr("شکل بدنه با یه کد. مثلاً AA سدان، AB هاچ‌بک، AC استیشن.") },
  L: { s:"f", q:2, c:"L", v:"2", it:"Numero di assi", n:tr("تعداد محور"), x:tr("چند تا محور چرخ داره. ماشین معمولی ۲ تا.") },
  O1: { s:"f", q:2, c:"O.1", v:"800", it:"Massa rimorchiabile frenata", n:tr("تریلی ترمزدار"), x:tr("بیشترین وزن تریلی ترمزدار که می‌تونی بکشی (کیلوگرم).") },
  O2: { s:"f", q:2, c:"O.2", v:"400", it:"Massa rimorchiabile non frenata", n:tr("تریلی بی‌ترمز"), x:tr("بیشترین وزن تریلی بدون ترمز (کیلوگرم).") },
  P1: { s:"f", q:2, c:"P.1", v:"1242", it:"Cilindrata", n:tr("حجم موتور"), x:tr("حجم موتور به سی‌سی. برای موتورسیکلت، گواهینامه‌ای که لازم داری هم به این بستگی داره.") },
  P2: { s:"f", q:2, c:"P.2", v:"51", it:"Potenza netta massima", bollo:1, n:tr("قدرت (kW)"), x:tr("قدرت موتور به کیلووات. بولو با همین عدد حساب می‌شه. اسب بخار = kW × ۱٫۳۶") },
  P3: { s:"f", q:2, c:"P.3", v:"BENZINA", it:"Tipo di combustibile o di alimentazione", n:tr("سوخت"), x:tr("نوع سوخت: بنزین، گازوئیل، گاز (GPL یا متان)، برقی یا هیبرید.") },
  P5: { s:"f", q:2, c:"P.5", v:"169A4000", it:"Numero di identificazione del motore", n:tr("کد موتور"), x:tr("کد نوع موتور. برای قطعه و تعمیرگاه به درد می‌خوره.") },
  S1: { s:"f", q:2, c:"S.1", v:"5", it:"Posti a sedere, compreso il conducente", n:tr("صندلی‌ها"), x:tr("تعداد صندلی‌ها با راننده. بیشتر از این نمی‌تونی آدم سوار کنی.") },
  U1: { s:"f", q:2, c:"U.1", v:"79   (U.2) 4125", it:"Livello sonoro a veicolo fermo", n:tr("صدای ماشین"), x:tr("صدای ماشین وقتی ایستاده، به دسی‌بل. U.2 دور موتور موقع همین تسته.") },
  V7: { s:"f", q:2, c:"V.7", v:"119", it:"Emissioni di CO2", n:tr("CO₂"), x:tr("دی‌اکسید کربن به گرم در کیلومتر. برای مالیات و تخفیف خرید ماشین نو (اکوتاسا و اکوبونوس) مهمه.") },
  V9: { s:"f", q:2, c:"V.9", v:"715/2007*692/2008 EURO 6", it:"Classe ambientale", w:1, bollo:1, n:tr("کلاس آلودگی (یورو)"), x:tr("کلاس یورو ماشین، معمولاً آخر همین خط. برای بولو و محدودیت‌های تردد شهرها مهمه.") },
  DIM: { s:"f", q:3, lab:"DIMENSIONI", v:"LUNGH. m 3,65 · LARGH. m 1,64", it:"Dimensioni", w:1, n:tr("اندازه‌ها"), x:tr("طول و عرض ماشین به متر.") },
  PNEU: { s:"f", q:3, lab:"PNEUMATICI", v:"175/65 R14 82T · 185/55 R15 82H", it:"Pneumatici", w:1, n:tr("لاستیک‌های مجاز"), x:tr("سایز لاستیک‌هایی که اجازه داری بندازی. لاستیک ماشینت باید با یکی از این‌ها بخونه، وگرنه موقع رویزیونه یا کنترل پلیس مشکل پیدا می‌کنی.") },
  NOTE: { s:"f", q:4, lab:"ANNOTAZIONI", v:"VEICOLO IDONEO AL TRAINO", it:"Annotazioni", w:1, n:tr("یادداشت‌ها"), x:tr("چیزای اضافه درباره‌ی ماشین، مثلاً قلاب یدک، گازسوز کردن یا تغییرات بعدی.") },
  DU: { s:"f", q:4, lab:"PRA", it:"Dati PRA (solo Documento Unico)", n:tr("کادر مالکیت (فقط DU)"), x:tr("این کادر فقط تو «سند واحد» (DU) هست: شماره‌ی ثبت تو PRA، تاریخ و نوع سند مالکیت (مثلاً خرید)، اینکه ماشین گرو یا مشکل حقوقی ثبت‌شده داره یا نه، و تعداد برگه‌ها. اگه این کادر رو داری، سندت DU‌ه.") },
  LEG: { s:"b", q:1, lab:"LEGENDA", it:"Legenda", n:tr("راهنمای کدها"), x:tr("معنی همه‌ی کدهای جلوی کارت، به ایتالیایی؛ همون چیزی که اینجا به زبون خودت می‌خونی.") },
  REV: { s:"b", q:2, lab:"REVISIONI", v:"03/2023 · ESITO: REGOLARE", it:"Revisioni", n:tr("رویزیونه‌ها"), x:tr("نتیجه‌ی معاینه‌ی فنی (رویزیونه) اینجا ثبت می‌شه: تاریخ، و «REGOLARE» یعنی قبول شد. اولی ۴ سال بعد از ثبت، بعدش هر ۲ سال، تو همون ماه.") },
  TAG: { s:"b", q:3, lab:"TAGLIANDI", it:"Tagliandi di aggiornamento", n:tr("برچسب‌های تغییر"), x:tr("تو کارت‌های قدیمی، تغییرها (مثل خرید و فروش یا عوض شدن آدرس) با برچسب اینجا چسبونده می‌شد. از ۱ اکتبر ۲۰۲۱ دیگه برچسب نمی‌دن و سند DU صادر می‌شه.") },
};
const CQ = {
  f1: [tr("صاحب و پلاک"), tr("پلاک، تاریخ‌ها، اسم و آدرس صاحب")],
  f2: [tr("مشخصات فنی"), tr("سازنده، مدل، شاسی، وزن، موتور، آلودگی")],
  f3: [tr("اندازه و لاستیک"), tr("اندازه‌ها و لاستیک‌های مجاز")],
  f4: [tr("یادداشت‌ها و کادر DU"), tr("چیزای اضافه، و کادر مالکیت تو DU")],
  b1: [tr("راهنمای کدها"), tr("معنی کدها")],
  b2: [tr("رویزیونه"), tr("نتیجه‌ی معاینه‌ی فنی")],
  b3: [tr("برچسب‌ها"), tr("تغییرها روی کارت‌های قدیمی")],
  b4: [tr("برچسب‌ها"), tr("تغییرها روی کارت‌های قدیمی")],
};
const CT = {
  title: tr("کارت ماشین"),
  toolsub: tr("هر قسمت کارت تردد چی می‌گه"),
  sub: tr("کارت تردد ماشین (لیبرتو) رو قسمت به قسمت یاد بگیر. روی هر قسمت کارت بزن."),
  front: tr("جلو"),
  back: tr("پشت"),
  whole: tr("کل کارت"),
  tour: tr("قدم به قدم نشونم بده"),
  step: tr("قدم {n} از {m}"),
  done: tr("تموم"),
  part: tr("قسمت {n}"),
  oncard: tr("روی کارت:"),
  itterm: tr("اسم رسمی:"),
  pickq: tr("یه قسمت از کارت رو انتخاب کن"),
  tapcode: tr("روی یه کد بزن تا معنیش رو ببینی."),
  sample: tr("این یه نمونه‌ست، سند واقعی نیست. اسم و پلاک ساختگی‌ان."),
  du_h: tr("کارت قدیمی یا سند واحد (DU)؟"),
  du1: tr("از ۱ ژانویه‌ی ۲۰۲۰ «سند واحد تردد و مالکیت» (DU) جای کارت تردد و سند مالکیت رو گرفت. از ۱ اکتبر ۲۰۲۱ فقط DU صادر می‌شه."),
  du2: tr("کارت‌های قدیمی هنوز معتبرن، تا وقتی که یه کار جدید روی ماشین انجام بشه (مثلاً خرید و فروش)."),
  du3: tr("ظاهرشون یکیه. فرقشون: تو DU، پایین سمت راست قسمت ۴ یه کادر مالکیت هست، و ممکنه برگه‌ی اضافه هم داشته باشه با اطلاعات حقوقی (گرو، توقیف، شریک‌ها)."),
  moto: tr("موتورسیکلت هم همین کارت رو داره. فقط کد Q (قدرت نسبت به وزن، kW/kg) مخصوص موتوره."),
  foot: tr("به‌روز شده: ۱ دسامبر ۲۰۲۶. از روی دستورالعمل اروپا 1999/37/CE و سایت‌های رسمی ACI و MIT."),
};
const CTOUR = ["A", "B", "C21", "D3", "E", "P2", "V9", "PNEU", "DU", "REV"];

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
