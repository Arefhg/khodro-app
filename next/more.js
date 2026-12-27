// next/more.js – the rest of the new app: Insurance, Insurance quote, Emergency numbers, Car card,
// Used-car checklist and the Welcome screens. Loaded after next/app.js, before next/start.js.
// Engine and content reused from the current app: js/insurance.js (IPER, insEstimate, quoteCalc, QF…),
// js/sos-data.js (SOS), js/carta-data.js (CF, CQ, CT, CTOUR), js/check-data.js (CK_*, CKT), data/check-photos.js.

const R5 = (n) => FA(Math.round(n / 5) * 5);                                   // round to 5 euro
const D2 = (x) => x.toLocaleString(I18N.locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const head = (title, sub) => `<div class="top"><button class="round back tap" data-back aria-label="${tr("ابزارها")}">${sx(I.back)}</button>
  <h1 class="ttl">${title}</h1><span style="width:44px"></span></div>${sub ? `<p class="lead">${sub}</p>` : ""}`;
const chipsRow = (list, on, attr) => `<div class="chips">${list.map((x, i) => `<button class="tap ${on === i ? "on" : ""}" data-${attr}="${i}">${x}</button>`).join("")}</div>`;
const segRow = (list, attr) => `<div class="seg"><i></i>${list.map(([v, t, on]) => `<button class="${on ? "on" : ""}" data-${attr}="${v}">${t}</button>`).join("")}</div>`;
const stepper = (val, attr, id) => `<div class="stepper"><button class="tap" data-${attr}="-1" aria-label="−1">−</button><b class="num" ${id ? `id="${id}"` : ""}>${FA(val)}</b><button class="tap" data-${attr}="1" aria-label="+1">+</button></div>`;
const pick = (t, attr, sel) => { t.parentNode.querySelectorAll(`[data-${attr}]`).forEach((b) => b.classList.toggle("on", b === t)); if (t.closest(".seg")) placeThumb(t.closest(".seg")); };
I.card = I.card || '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M12 4v16M3 12h18M6 7.5h3M15 7.5h3M6 15.5h3"/></svg>';

/* =========================================================
   Insurance (بیمه رو بفهم)
   ========================================================= */
function insPath(){ const out = [state.ins.start]; let c = state.ins.start;
  for (const acc of state.ins.years) { c = acc ? Math.min(18, c + 2) : Math.max(1, c - 1); out.push(c); } return out; }
function insRangeHTML(){
  const q = state.insq, r0 = insEstimate(q.kind, q.prov, q.age, q.cu, q.lic), nat = IPER.nat[q.kind];
  const pm = q.monthly ? 1.2 : 1, r = { ...r0 }; for (const k of ["est", "typ", "low", "high", "lo80", "hi80"]) r[k] = r0[k] * pm;
  const min = r.lo80 * 0.9, max = r.hi80 * 1.05, pos = (v) => Math.min(100, Math.max(0, ((v - min) / (max - min)) * 100));
  return `<div class="k">${tr("۸ نفر از هر ۱۰ نفری که مثل تو هستن، در سال می‌دن:")}</div>
    <div class="v"><b class="num">${R5(r.lo80)} ${tr("تا")} ${R5(r.hi80)}</b><span>${tr("یورو")}</span></div>
    <div class="sm">${tr("معمولاً حدود")} <b>${R5(r.typ)} €</b> ${tr("· نصف آدم‌ها بین")} <b>${R5(r.low)}</b> ${tr("و")} <b>${R5(r.high)} €</b></div>
    <div class="rbar"><span class="r80" style="inset-inline-start:${pos(r.lo80)}%;width:${pos(r.hi80) - pos(r.lo80)}%"></span>
      <span class="r50" style="inset-inline-start:${pos(r.low)}%;width:${pos(r.high) - pos(r.low)}%"></span>
      <i style="inset-inline-start:${pos(r.typ)}%"></i><em style="inset-inline-start:${pos(nat)}%">${tr("میانگین ایتالیا")}</em></div>
    <div class="foot">${tr("چرا این‌قدر بازه پهنه؟ چون شرکت‌ها برای یه آدم قیمت‌های خیلی فرق‌دار می‌دن. اگه قیمتی که بهت دادن نزدیک بالای بازه‌ست، حتماً چند جای دیگه هم بپرس.")}</div>
    <div class="lines">
      <div><span>${tr("میانگین سن و کلاس تو (کل ایتالیا)")}</span><b>${FA(Math.round(r.base))} €</b></div>
      <div><span>${tr("استان")} ${q.prov} ${tr("(میانگین")} ${FA(r.provMean)} €)</span><b>× ${D2(r.pIdx)}</b></div>
      ${r.g ? `<div><span>${tr("کلاس")} ${FA(q.cu)} ${tr("داخل گروهش")}</span><b>× ${D2(r.adj)}</b></div>` : ""}
      ${r.lf !== 1 ? `<div><span>${tr("پاتنته‌ی تازه (")}${LIC_LABELS[q.lic]})</span><b>× ${D2(r.lf)}</b></div>` : ""}
      ${q.monthly ? `<div><span>${tr("قسطی ماهانه (+۲۰٪)")}</span><b>× ${D2(1.2)}</b></div>` : ""}
      <div><span>${tr("میانگین آدم‌هایی مثل تو")}</span><b>${R5(r.est)} €</b></div>
      <div><span>${tr("ازش مالیات و SSN (حدود ۲۱٪)")}</span><b>${R5((r.est * 0.265) / 1.265)} €</b></div>
      ${q.monthly ? `<div><span>${tr("هر ماه حدوداً")}</span><b>${R5(r.est / 12)} €</b></div>` : ""}</div>
    <div class="foot">${tr("فقط بیمه‌ی شخص ثالث (RC)، با مالیات. قدرت موتور، جعبه سیاه و شرکت بیمه هنوز حساب نشدن، واسه همین یه بازه نشون می‌دیم.")}<br>${tr("منبع: IVASS، قیمت‌هایی که واقعاً پرداخت شده —")} ${IPER.date}.
      ${q.lic < 3 && q.age > 0 ? `<br><b>${tr("ضریب پاتنته‌ی تازه از")} ${q.kind === "moto" ? tr("قراردادهای واقعی") : tr("قیمت‌های منتشرشده")} ${tr("اومده و هنوز داده‌ی کمی پشتشه؛ هرچی قیمت بیشتری ثبت بشه، دقیق‌تر می‌شه.")}</b>` : ""}
      ${q.monthly ? `<br><b>${tr("اگه یه‌جا بدی، حدود")} ${R5(r0.est * 0.2)} ${tr("€ کمتر می‌دی.")}</b> ${tr("(۲۰٪ از یه قرارداد واقعی؛ هر شرکت فرق داره)")}` : ""}</div>
    <a class="btn light tap" href="https://www.preventivass.it/" target="_blank" rel="noopener">${tr("قیمت دقیق از همه‌ی شرکت‌ها ←")}</a>
    <div class="foot" style="text-align:center">${tr("سایت رسمی و رایگان دولت (Preventivass)")}</div>`;
}
function realHTML(){
  const all = [...REAL_SEED, ...state.real]; let inside = 0;
  const rows = all.map((p) => { const E = insEstimate(p.kind, p.prov, p.age, p.cu, p.lic), ok = p.paid >= E.lo80 && p.paid <= E.hi80; if (ok) inside++;
    return `<div class="rp"><div class="grow"><b class="num">${FA(p.paid)} €</b> <span class="badge ${p.seed ? "gold" : ""}">${p.seed === "pub" ? tr("منتشرشده") : p.seed ? tr("قرارداد واقعی") : tr("ثبت تو")}</span>
      <small>${p.kind === "moto" ? tr("موتور") : tr("ماشین")} · ${p.prov === "—" ? tr("کل ایتالیا") : p.prov} ${tr("· کلاس")} ${FA(p.cu)} · ${IPER.ages[p.kind][p.age]} ${tr("سال · پاتنته")} ${LIC_LABELS[p.lic]}${p.note ? ` · ${esc(p.note)}` : ""}</small></div>
      <div class="rd ${ok ? "st-ok" : "st-bad"}">${ok ? tr("✓ تو بازه") : tr("✗ بیرون بازه")}<br><span class="num">${FA(Math.round(E.lo80 / 5) * 5)}–${FA(Math.round(E.hi80 / 5) * 5)} €</span></div></div>`; }).join("");
  const f = state.rf;
  const form = f ? `<div class="card in"><div class="field"><label for="rpaid">${tr("چقدر دادی؟")}</label><input id="rpaid" inputmode="numeric" placeholder="${tr("مثلاً ۸۵۰")}" value="${esc(f.paid || "")}"></div>
      <div class="field"><label for="rnote">${tr("توضیح")}</label><input id="rnote" placeholder="${tr("مثلاً اسکوتر ۱۲۵، فقط RC")}" value="${esc(f.note || "")}"></div></div>
      <p class="note">${tr("بقیه‌ی مشخصات (موتور یا ماشین، استان، کلاس، سن، پاتنته) رو از فرم بالا برمی‌داریم.")}</p>
      <div class="row2"><button class="btn soft tap" data-rcancel>${tr("انصراف")}</button><button class="btn brand tap" data-rsave>${tr("ثبت")}</button></div>`
    : `<button class="btn soft tap" data-radd>${tr("+ قیمتی که پارسال دادی رو ثبت کن")}</button>`;
  return `<div class="h2"><h2>${tr("قیمت‌های واقعی")}</h2></div><div class="card pad">
    <p class="p">${tr("بازه‌ی «۸ از ۱۰» رو با این قیمت‌ها تست می‌کنیم:")} <b>${FA(inside)} ${tr("از")} ${FA(all.length)}</b> ${tr("تو بازه بودن. وقتی قیمت‌های واقعی زیاد بشن، می‌بینیم واقعاً ۸ از ۱۰ تو بازه می‌افتن یا نه، و بازه رو درست می‌کنیم.")}</p>
    ${rows}<div class="stack" style="margin-top:12px">${form}</div>
    <p class="note">${tr("قیمت‌هایی که ثبت می‌کنی فقط روی همین گوشی ذخیره می‌شن.")}</p></div>`;
}
function insAdviceHTML(){
  const s = state.ins, kasko = s.cov.kaskoFull || s.cov.kaskoPart;
  if (kasko && s.value < 8000) return `<div class="advice warn">${tr("⚠ ماشین")} ${EUR0(s.value)} ${tr("یورویی؟ کاسکو معمولاً نمی‌صرفه؛ چند سال پولشو بدی، از خود ماشین بیشتر می‌شه.")}</div>`;
  if (!kasko && s.value >= 15000) return `<div class="advice info">${tr("ماشینت گرونه؛ کاسکو (کامل یا جزئی) می‌تونه منطقی باشه.")}</div>`;
  if (s.value < 8000) return `<div class="advice ok">${tr("✓ خوبه: واسه ماشین ارزون، بیمه‌ی ساده با فرانشیز بالاتر معمولاً به‌صرفه‌تره.")}</div>`;
  return `<div class="advice ok">${tr("✓ پوشش‌هات با قیمت ماشینت جوره.")}</div>`;
}
function vInsurance(){
  const s = state.ins, q = state.insq, path = insPath(), last = path[path.length - 1];
  const F = [[tr("شهری که توش زندگی می‌کنی"), tr("جاهایی که تصادف یا دزدی بیشتره، گرون‌ترن."), 1], [tr("سن و سابقه‌ی پاتنته"), tr("جوون‌ترها و تازه‌پاتنته‌گرفته‌ها بیشتر می‌دن."), 1],
    [tr("قدرت ماشین"), tr("ماشین قوی‌تر، بیمه‌ی گرون‌تر."), 1], [tr("نوع سوخت"), tr("بنزینی، دیزلی، هیبرید یا برقی — خرج تعمیرشون فرق داره."), 0],
    [tr("جعبه سیاه"), tr("یه ردیاب تو ماشین؛ بعضی شرکت‌ها باهاش تخفیف می‌دن."), 0], [tr("سقف پوشش"), tr("سقف رو بیشتر از حداقل بگیری، گرون‌تر می‌شه."), 0],
    [tr("فرانشیز"), tr("اون تیکه از خسارت که خودت می‌دی؛ هرچی بیشتر، بیمه ارزون‌تر."), 0], [tr("برای چی ازش استفاده می‌کنی"), tr("شخصی یا کاری، و سالی چند کیلومتر می‌ری."), 0]];
  const C = [["rc", tr("بیمه‌ی شخص ثالث (RC)"), tr("اجباریه — فقط خسارت بقیه رو می‌ده"), 1], ["kaskoFull", tr("کاسکوی کامل"), tr("تقریباً هر خسارتی به ماشین خودت"), 0], ["kaskoPart", tr("کاسکوی جزئی"), tr("فقط اگه با یه ماشین دیگه تصادف کنی"), 0],
    ["theft", tr("دزدی و آتیش"), tr("اگه ماشینو بدزدن یا بسوزه"), 0], ["glass", tr("شیشه"), tr("شیشه جلو، بغل‌ها و آینه‌ها"), 0], ["road", tr("امداد جاده‌ای"), tr("یدک‌کش و تعمیر سر جا"), 0],
    ["nature", tr("حوادث طبیعی"), tr("تگرگ، سیل، طوفان"), 0], ["driver", tr("حادثه‌ی راننده"), tr("اگه خودت آسیب ببینی"), 0], ["legal", tr("وکیل و دادگاه"), tr("خرج وکیل اگه کار به دادگاه بکشه"), 0]];
  const TIPS = [tr("اگه کسی تو خانواده کلاس بهتری داره، با RC فامیلیاره ازش استفاده کن."), tr("واسه ماشین ارزون، پول کاسکو نده."), tr("قبل از اینکه خودکار تمدید بشه، چندتا قیمت بگیر و مقایسه کن."),
    tr("ماشینت ارزونه؟ فرانشیز رو بالاتر بگیر."), tr("سالانه بدی معمولاً ارزون‌تر از قسطیه."), tr("خسارت خیلی کوچیک رو گاهی بهتره خودت بدی تا کلاست بالا نره.")];
  return `${head(tr("بیمه رو بفهم"), tr("قیمت بیمه تو ایتالیا از کجا میاد؟ قدم‌به‌قدم."))}
    <button class="cta tap" data-tool="quote"><span class="ic">${sx(I.shield)}</span><span class="grow"><b>${tr("قیمت بیمه‌ات رو کامل حساب کن")}</b><small>${tr("۵ مرحله، مثل سایت‌های بیمه")}</small></span>${I.chev}</button>

    <div class="h2"><h2>${tr("بیمه‌ات حدوداً چنده؟")}</h2></div>
    <div class="card pad stack">
      ${segRow([["car", tr("ماشین"), q.kind === "car"], ["moto", tr("موتور"), q.kind === "moto"]], "qkind")}
      <div class="card in">
        <div class="field"><label for="qprov">${tr("استان")}</label><select id="qprov">${Object.keys(IPER.prov[q.kind]).sort().map((p) => `<option ${p === q.prov ? "selected" : ""}>${p}</option>`).join("")}</select></div>
        <div class="field row"><label>${tr("کلاس بیمه")}</label>${stepper(q.cu, "qcu", "qcu")}</div></div>
      <div><div class="t">${tr("سنت")}</div>${chipsRow(IPER.ages[q.kind], q.age, "qage")}</div>
      <div><div class="t">${tr("سابقه‌ی پاتنته")}</div>${chipsRow(LIC_LABELS, q.lic, "qlic")}</div>
      <div><div class="t">${tr("پرداخت")}</div>${segRow([["0", tr("یه‌جا، سالانه"), !q.monthly], ["1", tr("قسطی، ماهانه"), q.monthly]], "qpay")}</div>
    </div>
    <div class="result blue" id="qres">${insRangeHTML()}</div>

    <div id="realsec">${realHTML()}</div>

    <div class="h2"><h2>${tr("کلاس بیمه‌ات")}</h2></div>
    <div class="card pad">
      <p class="p">${tr("مهم‌ترین چیزیه که قیمت بیمه رو تعیین می‌کنه (تقریباً نصفش). از ۱ (ارزون‌ترین) تا ۱۸ (گرون‌ترین). هر سال بی‌تصادف")} <b class="st-ok">${tr("یه کلاس می‌ری پایین")}</b>${tr("، هر تصادفی که مقصر باشی")} <b class="st-bad">${tr("دو کلاس می‌ری بالا")}</b>.</p>
      <div class="scale"><i style="inset-inline-start:${((last - 1) / 17) * 100}%"><b class="num">${FA(last)}</b></i></div>
      <div class="scl"><span>${tr("۱ · ارزون‌ترین")}</span><span>${tr("۱۸ · گرون‌ترین")}</span></div>
      <div class="field row" style="padding:12px 0"><label>${tr("از کلاس")} ${s.start === 14 ? `<small class="muted">· ${tr("پاتنته‌ی تازه")}</small>` : ""}</label>${stepper(s.start, "cls")}</div>
      <div class="years">${s.years.map((acc, i) => `<div class="yr"><span class="yn">${tr("سال")} ${FA(i + 1)}</span><span class="yc num">${FA(path[i])}</span>
        <div class="seg mini"><i></i><button class="${!acc ? "on" : ""}" data-yr="${i}" data-acc="0">${tr("بی‌تصادف")}</button><button class="${acc ? "on" : ""}" data-yr="${i}" data-acc="1">${tr("تصادف، مقصر")}</button></div>
        <span class="ya ${acc ? "st-bad" : "st-ok"}">${acc ? FA("+2") : FA("−1")}</span></div>`).join("")}
        <div class="yr end"><span class="yn">${tr("سال")} ${FA(s.years.length + 1)}</span><span class="yc big num">${FA(last)}</span><span class="grow muted">${tr("کلاست بعد از {n} سال", { n: FA(s.years.length) })}</span></div></div>
      <p class="note">${tr("کلاس مال خودته، نه ماشین؛ شرکت بیمه رو هم عوض کنی باهات میاد. با «RC فامیلیاره» می‌تونی کلاس خوب یکی از خانواده رو واسه ماشین یا موتور خودت هم بگیری.")}</p></div>

    <div class="h2"><h2>${tr("دیگه چی قیمت رو بالا پایین می‌کنه؟")}</h2></div>
    <div class="card list stagger">${F.map(([t, d, top], i) => `<div class="li" style="--i:${i}"><span class="ic sm" style="background:${top ? "#E8890C" : "#8A84A6"}">${FA(i + 1)}</span>
      <span class="grow"><b>${t}</b>${top ? ` <span class="badge gold">${tr("خیلی مهم")}</span>` : ""}<small>${d}</small></span></div>`).join("")}</div>

    <div class="h2"><h2>${tr("چه پوشش‌هایی می‌خوای؟")}</h2></div>
    <div class="card list">${C.map(([k, t, d, lock]) => `<button class="li" data-cov="${k}"><span class="grow"><b>${t}</b>${lock ? ` <span class="badge">${tr("اجباری")}</span>` : ""}<small>${d}</small></span>
      <span class="switch ${s.cov[k] ? "on" : ""} ${lock ? "lock" : ""}"></span></button>`).join("")}</div>
    <div class="card pad" style="margin-top:12px">
      <div class="kvhead"><span>${tr("ماشینت چقدر می‌ارزه؟")}</span><b class="num" id="valv">${EUR0(s.value)} €</b></div>
      <input type="range" id="valr" min="1000" max="40000" step="500" value="${s.value}" style="--p:${((s.value - 1000) / 39000) * 100}%" aria-label="${tr("ماشینت چقدر می‌ارزه؟")}">
      <div id="advice">${insAdviceHTML()}</div></div>

    <div class="h2"><h2>${tr("قیمت بیمه چطور ساخته می‌شه")}</h2></div>
    <div class="card pad formula"><div class="eq"><span>${tr("قیمت پایه")}</span><i>×</i><span>${tr("کلاس بیمه")}</span><i>×</i><span>${tr("شهر و راننده")}</span><i>+</i><span>${tr("پوشش‌های اضافه")}</span><i>−</i><span>${tr("تخفیف‌ها")}</span></div>
      <p class="p">${tr("هر شرکت حساب‌کتاب خودشو داره؛ واسه همین از چندتا شرکت یا سایت مقایسه «پروِنتیوو» بگیر.")}</p></div>

    <div class="h2"><h2>${tr("چطور ارزون‌تر بگیری")}</h2></div>
    <div class="card list stagger">${TIPS.map((t, i) => `<div class="li" style="--i:${i}"><span class="ic sm" style="background:var(--green)">${sx(I.ok)}</span><span class="grow">${t}</span></div>`).join("")}</div>
    <p class="note">${tr("این‌ها فقط واسه فهمیدنه، قیمت نیست. قیمت واقعی رو فقط شرکت بیمه بهت می‌ده.")}</p>`;
}
function updIns(){ $("#qres").innerHTML = insRangeHTML(); $("#qcu").textContent = FA(state.insq.cu); }

/* =========================================================
   Insurance quote (5 steps)
   ========================================================= */
function vQuote(){
  const q = state.quote, S = [tr("وسیله"), tr("راننده"), tr("استفاده"), tr("سابقه"), tr("قرارداد"), tr("قیمت")];
  const chips = (key, list) => `<div class="chips">${list.map((x, i) => `<button class="tap ${q[key] === i ? "on" : ""}" data-qset="${key}|${i}">${x[0]}</button>`).join("")}</div>`;
  const lab = (t) => `<div class="t">${t}</div>`;
  const field = (key, label, ph, ltr) => `<div class="field"><label for="qf-${key}">${label}</label><input id="qf-${key}" data-qf="${key}" value="${esc(q[key] ?? "")}" placeholder="${ph}" ${ltr ? 'class="ltr"' : ""} inputmode="${ltr ? "text" : "numeric"}"></div>`;
  let body = "";
  if (q.step === 0) body = `${segRow([["car", tr("ماشین"), q.kind === "car"], ["moto", tr("موتور"), q.kind === "moto"]], "qkind2")}
    <div class="card in">${field("brand", tr("برند"), q.kind === "moto" ? tr("مثلاً سیم (SYM)") : tr("مثلاً فیات"), true)}${field("model", tr("مدل"), q.kind === "moto" ? tr("مثلاً Symphony 125") : tr("مثلاً Panda"), true)}${field("year", tr("سال اولین پلاک"), FA(2022))}</div>
    <div>${lab(q.kind === "moto" ? tr("حجم موتور") : tr("قدرت موتور (لیبرتو، خونه‌ی P.2)"))}${chips("power", QF.power[q.kind])}</div>
    <div>${lab(tr("سوخت"))}${chips("fuel", [[tr("بنزینی")], [tr("دیزلی")], [tr("هیبرید")], [tr("برقی")]])}</div>`;
  if (q.step === 1) body = `<div class="card in"><div class="field"><label for="qprov2">${tr("استان")}</label><select id="qprov2">${Object.keys(IPER.prov[q.kind]).sort().map((p) => `<option ${p === q.prov ? "selected" : ""}>${p}</option>`).join("")}</select></div>
    ${field("age", tr("سنت"), FA(30))}${field("licYears", tr("چند ساله پاتنته داری؟"), tr("۰ یعنی امسال گرفتم"))}${field("job", tr("شغل"), tr("مثلاً دانشجو"), true)}</div>
    <p class="note">${tr("جنسیت رو نمی‌پرسیم: تو اروپا قیمت بیمه نباید به جنسیت ربط داشته باشه.")}</p>`;
  if (q.step === 2) body = `<div>${lab(tr("سالی چند کیلومتر می‌ری؟"))}${chips("km", QF.km)}</div><div>${lab(tr("شب کجا پارکش می‌کنی؟"))}${chips("park", QF.park)}</div>
    <div>${lab(tr("واسه چی استفاده می‌کنی؟"))}${chips("use", QF.use)}</div><div>${lab(tr("کی می‌رونه؟"))}${chips("guide", QF.guide)}</div>`;
  if (q.step === 3) body = `<div class="card in"><div class="field row"><label>${tr("کلاس بیمه (CU)")}</label>${stepper(q.cu, "qcu2")}</div></div>
    <p class="note">${tr("بیمه‌ی اولته؟ کلاس ۱۴. روی «گواهی سابقه‌ی بیمه» (attestato di rischio) نوشته.")}</p>
    <div>${lab(QF.claims.label)}${chips("claims", QF.claims.opts)}</div>`;
  if (q.step === 4) body = `<div>${lab(tr("جعبه سیاه"))}${chips("box", QF.box)}</div><div>${lab(tr("سقف پوشش"))}${chips("limit", QF.limit)}</div><div>${lab(tr("پرداخت"))}${chips("pay", QF.pay)}</div>`;
  if (q.step === 5) {
    const r = quoteCalc(q), E2 = (n) => EUR(n) + " €", min = r.lo80 * 0.9, max = r.hi80 * 1.05, pos = (v) => Math.min(100, Math.max(0, ((v - min) / (max - min)) * 100));
    body = `<div class="result blue" style="margin:0"><div class="k">${tr("قیمت تخمینی بیمه‌ی")} ${q.kind === "moto" ? tr("موتور") : tr("ماشین")}${tr("ت (فقط RC)")}</div>
      <div class="v"><b class="num" data-to="${Math.round(r.total / 5) * 5}">${R5(r.total)}</b><span>${tr("یورو در سال")}</span></div>
      ${q.pay ? `<div class="sm">${tr("ماهی حدود")} <b>${R5(r.monthly)} €</b> ${tr("· یه‌جا بدی حدود")} <b>${R5(r.total / 1.2)} €</b> ${tr("می‌شه")}</div>` : ""}
      <div class="sm">${tr("۸ نفر از ۱۰ نفری که مثل تو هستن:")} <b>${R5(r.lo80)} ${tr("تا")} ${R5(r.hi80)} €</b></div>
      <div class="rbar"><span class="r80" style="inset-inline-start:${pos(r.lo80)}%;width:${pos(r.hi80) - pos(r.lo80)}%"></span><i style="inset-inline-start:${pos(r.total)}%"></i></div>
      <h4>${tr("از کجا اومد؟")}</h4>
      <div class="lines">${r.f.map(([t, v, tag, base]) => `<div><span>${t} <span class="badge ${tag === "o" ? "ok" : ""}">${tag === "o" ? tr("رسمی") : tr("تخمینی")}</span></span><b>${base ? R5(v) + " €" : "× " + D2(v)}</b></div>`).join("")}</div>
      <h4>${tr("این پول کجا می‌ره؟")}</h4>
      <div class="lines"><div><span>${tr("خسارت‌هایی که شرکت پیش‌بینی می‌کنه")}</span><b>${E2(r.claims)}</b></div><div><span>${tr("کمیسیون فروش")}</span><b>${E2(r.commission)}</b></div>
        <div><span>${tr("بقیه‌ی هزینه‌ها و سود شرکت")}</span><b>${E2(r.net - r.claims - r.commission)}</b></div><div><span>${tr("سهم سلامت (SSN) ۱۰٫۵٪")}</span><b>${E2(r.ssn)}</b></div>
        <div><span>${tr("مالیات استانی ۱۶٪")}</span><b>${E2(r.ipt)}</b></div></div>
      <div class="foot">${tr("«رسمی» = از آمار IVASS/ANIA یا قرارداد واقعی. «تخمینی» = حدس ما، که با قیمت‌های واقعی‌ای که ثبت می‌شه درست می‌شه.")}</div>
      <a class="btn light tap" href="https://www.preventivass.it/" target="_blank" rel="noopener">${tr("قیمت دقیق از همه‌ی شرکت‌ها ←")}</a></div>`;
  }
  return `${head(tr("قیمت بیمه"))}
    <div class="qsteps">${S.map((t, i) => `<span class="${i < q.step ? "done" : i === q.step ? "on" : ""}">${t}</span>`).join("")}</div>
    <div class="qprog"><i data-w="${(q.step / 5) * 100}%"></i></div>
    <h2 class="qt">${[tr("چی داری؟"), tr("خودت"), tr("چطور ازش استفاده می‌کنی؟"), tr("سابقه‌ی بیمه"), tr("قرارداد"), tr("قیمتت")][q.step]}</h2>
    <div class="card pad stack qbody" key="${q.step}">${body}</div>
    <div class="row2" style="margin-top:16px">${q.step > 0 ? `<button class="btn soft tap" data-qnav="-1">${tr("قبلی")}</button>` : ""}
      ${q.step < 5 ? `<button class="btn brand tap" data-qnav="1">${q.step === 4 ? tr("ببین چنده") : tr("بعدی")}</button>` : `<button class="btn soft tap" data-qnav="-5">${tr("از اول")}</button>`}</div>`;
}

/* =========================================================
   Emergency numbers
   ========================================================= */
function vSos(){
  const row = ([n, d, lang, flag], i) => `<div class="sos" style="--i:${i}"><div class="grow"><b class="num">${n}</b><p>${d}</p><small>${tr("زبان:")} ${lang}</small></div>
    ${flag === "nocall" ? "" : `<a class="call tap" href="tel:${n.replace(/[^+\d]/g, "")}" aria-label="${tr("تماس با")} ${n}">${sx(I.phone)}</a>`}</div>`;
  return `${head(tr("شماره‌های ضروری"), tr("همه‌ی شماره‌هایی که تو جاده لازم داری. روی دکمه‌ی سبز بزن تا زنگ بزنی."))}
    <a class="hazard tap" href="tel:112" aria-label="${tr("تماس")} 112"><span class="hz"><svg viewBox="0 0 100 90" aria-hidden="true"><path d="M50 6 L94 84 H6 Z"/><path d="M50 30 L72 70 H28 Z"/></svg></span>
      <span class="grow"><b class="num">112</b><span>${tr("تصادف، آتش، زخمی یا خطر؟")} ${tr("اول این شماره.")}</span></span><span class="go">${tr("تماس")}</span></a>
    ${SOS.map(([h, sub, items]) => `<div class="h2"><h2 class="ih">${h.replace("<svg", '<svg aria-hidden="true" width="20" height="20"')}</h2>${sub ? `<small class="muted">${sub}</small>` : ""}</div>
      <div class="card list stagger">${items.map(row).join("")}</div>`).join("")}
    <div class="card tip">${sx(I.bulb).replace("<svg", '<svg width="22" height="22" style="flex:none;color:var(--orange)"')}<span><b>${tr("قانون ساده:")}</b> ${tr("تصادف، آتش، زخمی یا خطر: ۱۱۲ · خرابی ماشین: ۸۰۳.۱۱۶ · اطلاعات ترافیک: ۱۵۱۸")}</span></div>
    <p class="note">${tr("به‌روز شده: ۲۲ نوامبر ۲۰۲۶. شماره‌ها از سایت‌های رسمی چک شده‌اند.")}</p>`;
}

/* =========================================================
   Car card (کارت ماشین) – the drawn card is the same as in the current app
   ========================================================= */
state.carta = { side: "f", q: 0, sel: null, tour: -1 };
const cfHTML = (id) => { const f = CF[id]; return `<div class="cf${f.w ? " w" : ""}" data-cf="${id}"><i>${f.c ? `(${f.c})` : f.lab}</i> <b>${f.v || ""}</b></div>`; };
const cfList = (s, q) => Object.keys(CF).filter((id) => CF[id].s === s && CF[id].q === q && !CF[id].nocard);
const qn = (n) => `<span class="qn">${n}</span>`;
const LEGENDA = "(A) Numero di immatricolazione (B) Data di prima immatricolazione (C) Dati personali (C.1) Intestatario (C.2) Proprietario (C.3) Persona che può disporre del veicolo (D) Veicolo (D.1) Marca (D.2) Tipo (D.3) Denominazione commerciale (E) Numero di identificazione del veicolo (F) Massa (G) Massa in servizio (H) Durata della validità (I) Data di immatricolazione (J) Categoria (K) Omologazione (L) Numero di assi (M) Interasse (N) Masse per asse (O) Massa rimorchiabile (P) Motore (Q) Rapporto potenza/massa (R) Colore (S) Posti (T) Velocità massima (U) Livello sonoro (V) Emissioni (W) Capacità serbatoio";
const cardFront = () => `<div class="cq" data-cq="1">${qn(1)}<div class="ch"><span class="eu">I</span><div><b>REPUBBLICA ITALIANA</b><small>MINISTERO DELLE INFRASTRUTTURE E DEI TRASPORTI</small><em>CARTA DI CIRCOLAZIONE</em></div></div>${cfList("f", 1).map(cfHTML).join("")}</div>
  <div class="cq" data-cq="2">${qn(2)}<div class="cg">${cfList("f", 2).map(cfHTML).join("")}</div></div>
  <div class="cq" data-cq="3">${qn(3)}<div class="ct">DATI TECNICI</div>${cfList("f", 3).map(cfHTML).join("")}</div>
  <div class="cq" data-cq="4">${qn(4)}${cfHTML("NOTE")}<div class="cf dubox" data-cf="DU"><i>PRA (DU)</i><span>N. REPERTORIO <b>CE0000000</b></span><span>ATTO <b>COMPRAVENDITA 10/05/2023</b></span><span>GRAVAMI <b>NO</b></span><span>N. FOGLI <b>1</b></span></div></div>`;
const cardBack = () => `<div class="cq" data-cq="1">${qn(1)}<div class="cf w" data-cf="LEG"><i>LEGENDA</i><p class="leg">${LEGENDA}</p></div></div>
  <div class="cq" data-cq="2">${qn(2)}<div class="cf w" data-cf="REV"><i>REVISIONI</i><div class="rgrid"><span class="stamp">REVISIONE<br><b>03/2023</b><br>ESITO: <b>REGOLARE</b></span><span></span><span></span><span></span></div></div></div>
  <div class="cq" data-cq="3">${qn(3)}<div class="cf w" data-cf="TAG"><i>TAGLIANDI DI AGGIORNAMENTO</i><div class="sticker">AA 000 AA<br><b>TRASFERIMENTO DI PROPRIETÀ</b><br>10/05/2023</div></div></div>
  <div class="cq" data-cq="4">${qn(4)}<div class="cf w" data-cf="TAG"><i>TAGLIANDI DI AGGIORNAMENTO</i><div class="sticker empty"></div></div></div>`;
const fillV = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => v[k]);     // CT texts are already translated
const cRow = (id, i) => `<button class="li tap" style="--i:${i}" data-cpick="${id}"><span class="ccode">${CF[id].c || CF[id].lab}</span><span class="grow"><b>${CF[id].n}</b></span>${I.chev}</button>`;
function cartaDock(){
  const C = state.carta; if (!C.sel) return "";
  const f = CF[C.sel], ti = C.tour >= 0, last = C.tour === CTOUR.length - 1, step = fillV(CT.step, { n: FA(C.tour + 1), m: FA(CTOUR.length) });
  return `<div class="cfx"><div class="cfx-h"><span class="ccode big">${f.c || f.lab}</span><b>${f.n}</b>
      <button class="cx tap" ${ti ? 'data-ctour="end"' : 'data-cpick=""'} aria-label="${tr("بستن")}">×</button></div>
    <div class="cfx-b"><p>${f.x}</p>
      ${f.v ? `<div class="cmeta"><span>${CT.oncard}</span> <bdi dir="ltr">${f.c ? `(${f.c}) ` : ""}${f.v}</bdi></div>` : ""}
      <div class="cmeta"><span>${CT.itterm}</span> <bdi dir="ltr" lang="it">${f.it}</bdi></div>
      ${f.bollo && !ti ? `<button class="btn soft tap" data-tool="bollo">${sx(I.euro)}${tr("حساب بولو")}</button>` : ""}</div>
    ${ti ? `<div class="cdots">${CTOUR.map((_, i) => `<i class="${i === C.tour ? "on" : ""}"></i>`).join("")}</div>
      <div class="row2"><button class="btn soft tap" data-ctour="prev" ${C.tour === 0 ? "disabled" : ""}>${tr("قبلی")}</button><span class="cstep">${step}</span>
      <button class="btn brand tap" data-ctour="${last ? "end" : "next"}">${last ? CT.done : tr("بعدی")}</button></div>` : ""}</div>`;
}
function cartaInfo(){
  const C = state.carta, side = C.side;
  if (C.q) {
    const ids = cfList(side, C.q).filter((id, i, a) => a.indexOf(id) === i).concat(side === "f" && C.q === 1 ? ["C1"] : []);
    return `<div class="h2"><h2>${fillV(CT.part, { n: FA(C.q) })} · ${CQ[side + C.q][0]}</h2></div><p class="note" style="margin-top:-6px">${CT.tapcode}</p>
      <div class="card list stagger">${ids.map(cRow).join("")}</div>`;
  }
  return `<div class="h2"><h2>${CT.pickq}</h2></div><div class="card list stagger">${[1, 2, 3, 4].filter((n) => !(side === "b" && n === 4)).map((n, i) =>
    `<button class="li tap" style="--i:${i}" data-cqpick="${n}"><span class="qbadge">${FA(n)}</span><span class="grow"><b>${CQ[side + n][0]}</b><small>${CQ[side + n][1]}</small></span>${I.chev}</button>`).join("")}</div>`;
}
function vCarta(){
  const C = state.carta;
  return `${head(CT.title, CT.sub)}
    <div class="cbar">${segRow([["f", CT.front, C.side === "f"], ["b", CT.back, C.side === "b"]], "cside")}<button class="cout tap" data-cout>${CT.whole}</button></div>
    <div class="cstage" dir="ltr" lang="it"><div class="cflip"><div class="cface"><div class="csheet" data-side="f">${cardFront()}</div></div>
      <div class="cface back"><div class="csheet" data-side="b">${cardBack()}</div></div></div></div>
    <p class="note">${CT.sample}</p>
    <button class="btn brand tap" data-ctour="start" style="margin-top:12px">${sx(I.bulb)}${CT.tour}</button>
    <div id="cinfo">${cartaInfo()}</div>
    <div class="h2"><h2 class="ih">${sx(I.info).replace("<svg", '<svg width="20" height="20"')}${CT.du_h}</h2></div>
    <div class="card tip">${sx(I.card).replace("<svg", '<svg width="22" height="22" style="flex:none;color:var(--purple)"')}<span>${CT.du1}<br><br>${CT.du2}<br><br>${CT.du3}</span></div>
    <div class="card tip">${sx(I.info).replace("<svg", '<svg width="22" height="22" style="flex:none;color:var(--blue)"')}<span>${CT.moto}</span></div>
    <p class="note">${CT.foot}</p>
    <div class="cdock" id="cdock"></div>`;
}
const CZOOM = { 0: "none", 1: "scale(2)", 2: "scale(2) translate(-50%,0)", 3: "scale(2) translate(0,-50%)", 4: "scale(2) translate(-50%,-50%)" };
function cartaApply(){
  const C = state.carta, pg = $(".page.pg-carta:last-of-type") || $(".page.pg-carta"); if (!pg) return;
  const st = pg.querySelector(".cstage");
  st.classList.toggle("flipped", C.side === "b");
  st.querySelectorAll(".csheet").forEach((sh) => { const mine = sh.dataset.side === C.side;
    sh.style.transform = CZOOM[mine ? C.q : 0]; sh.classList.toggle("zoom", mine && !!C.q); sh.classList.toggle("focus", mine && !!C.sel); });
  st.querySelectorAll("[data-cf]").forEach((x) => x.classList.toggle("hl", x.dataset.cf === C.sel));
  pg.querySelectorAll("[data-cside]").forEach((b) => b.classList.toggle("on", b.dataset.cside === C.side)); placeThumb(pg.querySelector(".cbar .seg"));
  pg.querySelector(".cbar").classList.toggle("zoomed", !!C.q);
  pg.querySelector("#cinfo").innerHTML = cartaInfo();
  const dock = pg.querySelector("#cdock"); dock.innerHTML = cartaDock(); dock.classList.toggle("on", !!C.sel);
  tabbarEl.classList.toggle("hide", !!C.sel);
  clearTimeout(cartaApply.t);
  if (C.sel) cartaApply.t = setTimeout(() => {          // after the flip/zoom: put the highlighted code in the free space above the panel
    const hl = st.querySelector(`.csheet[data-side="${C.side}"] .hl`) || st, r = hl.getBoundingClientRect(), v = pg.getBoundingClientRect();
    const free = dock.getBoundingClientRect().top - v.top;
    pg.scrollBy({ top: r.top + r.height / 2 - v.top - free / 2, behavior: REDUCED ? "auto" : "smooth" });
  }, REDUCED ? 0 : 760);
}
function cartaShow(id){ const f = CF[id]; Object.assign(state.carta, { side: f.s, q: f.q, sel: id }); }

/* =========================================================
   Used-car checklist (خرید دست‌دوم)
   ========================================================= */
const ckLoad = () => { try { const x = JSON.parse(localStorage.getItem("ki_check") || "{}"); return { type: x.type || "P", done: x.done || {} }; } catch { return { type: "P", done: {} }; } };
const CK = ckLoad();
state.ck = { open: { online: true } };
const ckSave = () => { try { localStorage.setItem("ki_check", JSON.stringify(CK)); } catch {} };
const ckItems = (type = CK.type) => CK_ITEMS.filter((i) => i.for.includes(type));
const ckDone = (id) => (CK.done[CK.type] || []).includes(id);
const ckPhoto = (p) => (window.CK_PHOTOS || {})[p];
const ckIcon = (n) => I[n] || I.garage;
function ckThumb(it, big){
  const ph = ckPhoto(it.p), sec = CK_SECS.find((s) => s.id === it.sec);
  if (ph) return `<img class="ckimg${big ? " big" : ""}" src="${ph.src}" alt="${esc(it.t)}" loading="lazy">`;
  if (it.p === "card") return `<span class="ckimg ckcard${big ? " big" : ""}" aria-hidden="true"><i>I</i><b>CARTA DI<br>CIRCOLAZIONE</b><em>(A) (B) (C.2.1)<br>(D.1) (E) (P.2)</em></span>`;
  return `<span class="ckimg ph${big ? " big" : ""}" style="--c:${sec.color}" aria-hidden="true">${ckIcon(sec.icon)}</span>`;
}
function ckProgress(){
  const all = ckItems(), n = all.filter((i) => ckDone(i.id)).length, pct = all.length ? n / all.length : 0, C = 2 * Math.PI * 30;
  return `<svg viewBox="0 0 72 72" class="ckring"><circle cx="36" cy="36" r="30"/><circle cx="36" cy="36" r="30" class="on" style="stroke-dasharray:${C};stroke-dashoffset:${C * (1 - pct)}"/></svg>
    <span class="pc num">${FA(Math.round(pct * 100))}${I18N.rtl ? "٪" : "%"}</span>
    <div class="grow"><b>${fillV(CKT.progress, { n: FA(n), m: FA(all.length) })}</b><small>${CK_TYPES.find((t) => t.id === CK.type).n}</small></div>
    <button class="ckreset tap" data-ckreset>${CKT.reset}</button>`;
}
const ckRow = (it) => `<div class="ckrow${ckDone(it.id) ? " on" : ""}" data-ckrow="${it.id}">
  <button class="ckbox tap" data-ckdone="${it.id}" aria-label="${CKT.done}: ${esc(it.t)}" aria-pressed="${ckDone(it.id)}">${I.check}</button>
  <button class="ckmain" data-ckitem="${it.id}">${ckThumb(it)}<span class="grow"><b>${it.t}</b><small>${it.h}</small></span>${I.chev}</button></div>`;
function ckSecHTML(s, i){
  const its = ckItems().filter((x) => x.sec === s.id); if (!its.length) return "";
  const n = its.filter((x) => ckDone(x.id)).length, open = !!state.ck.open[s.id];
  return `<div class="card cksec${open ? " open" : ""}${n === its.length ? " full" : ""}" style="--i:${i}" data-cksecbox="${s.id}">
    <button class="cksh" data-cksec="${s.id}" aria-expanded="${open}"><span class="ic" style="background:${s.color}">${sx(ckIcon(s.icon))}</span>
      <span class="grow"><b>${s.t}</b><small>${s.s}</small></span><span class="ckcnt num" data-ckcnt="${s.id}">${FA(n)}/${FA(its.length)}</span>${I.chev}</button>
    <div class="ckbody"><div>${its.map(ckRow).join("")}</div></div></div>`;
}
function vCheck(){
  const flags = ckItems().filter((i) => i.f), credits = Object.values(window.CK_PHOTOS || {});
  return `${head(CKT.title, CKT.sub)}
    <div class="h2"><h2>${CKT.pick}</h2></div>
    <div class="cktypes">${CK_TYPES.map((t) => `<button class="cktype tap${t.id === CK.type ? " on" : ""}" data-cktype="${t.id}" aria-pressed="${t.id === CK.type}">${KIND_SVG[t.icon]}<span>${t.n}</span></button>`).join("")}</div>
    <div class="card ckprog" id="ckprog">${ckProgress()}</div>
    <div class="cksecs stagger">${CK_SECS.map(ckSecHTML).join("")}</div>
    <div class="h2"><h2 class="ih">${sx(I.info).replace("<svg", '<svg width="20" height="20"')}${CKT.flags}</h2></div>
    <div class="card ckflags">${flags.map((i) => `<button data-ckitem="${i.id}"><span>✕</span>${i.f}</button>`).join("")}</div>
    <p class="note">${CKT.foot}</p>
    ${credits.length ? `<details class="ckcred"><summary>${CKT.credits}</summary>${credits.map((c) => `<p><a href="${c.url}" target="_blank" rel="noopener">${esc(c.title || c.src.split("/").pop())}</a> · ${esc(c.author)} · ${esc(c.license)}</p>`).join("")}</details>` : ""}`;
}
function ckSheet(id){
  const it = CK_ITEMS.find((i) => i.id === id), sec = CK_SECS.find((s) => s.id === it.sec), ph = ckPhoto(it.p), done = ckDone(id);
  const list = ckItems(), next = list[list.findIndex((i) => i.id === id) + 1];
  return `<div class="grab"></div><div class="shead"><button data-close>${tr("بستن")}</button><b>${sec.t}</b><span style="width:48px"></span></div>
    <div class="ckd">${ckThumb(it, true)}${ph ? `<div class="ckcredit">${CKT.photo} ${esc(ph.author)} · ${esc(ph.license)}</div>` : ""}
      <h2>${it.t}</h2><p class="ckh">${it.h}</p>
      <h3>${CKT.howto}</h3><ol class="cksteps">${it.d.map((x) => `<li>${x}</li>`).join("")}</ol>
      ${it.f ? `<div class="ckflag"><span>✕</span>${it.f}</div>` : ""}
      ${it.id === "du" ? `<button class="btn soft tap" data-tool="carta" style="margin-top:12px">${sx(I.card)}${CKT.du}</button>` : ""}
      <div class="cksrc">${tr("منبع")}: ${esc(it.src)}</div>
      <div class="row2"><button class="btn ${done ? "soft" : "brand"} tap" data-ckdone="${id}" data-insheet="1">${done ? CKT.undo : `${sx(I.check)}${CKT.done}`}</button>
        ${next ? `<button class="btn soft tap" data-ckitem="${next.id}">${tr("بعدی")}</button>` : ""}</div></div>`;
}
function ckUpdate(id){
  const pg = $(".page.pg-check"); if (!pg) return;
  const row = pg.querySelector(`[data-ckrow="${id}"]`), it = CK_ITEMS.find((i) => i.id === id);
  if (row) { row.classList.toggle("on", ckDone(id)); row.querySelector(".ckbox").setAttribute("aria-pressed", ckDone(id)); }
  const its = ckItems().filter((i) => i.sec === it.sec), n = its.filter((i) => ckDone(i.id)).length;
  const cnt = pg.querySelector(`[data-ckcnt="${it.sec}"]`); if (cnt) cnt.textContent = `${FA(n)}/${FA(its.length)}`;
  const box = pg.querySelector(`[data-cksecbox="${it.sec}"]`); if (box) box.classList.toggle("full", n === its.length);
  pg.querySelector("#ckprog").innerHTML = ckProgress();
  if (n === its.length && ckDone(id)) confetti();                   // a whole section done
}

/* =========================================================
   Welcome screens (first start only)
   ========================================================= */
const OB = ["welcome", "features", "setup", "notify"];
const dots = (i) => `<div class="dots">${OB.map((_, j) => `<i class="${j === i ? "on" : ""}"></i>`).join("")}</div>`;
function vWelcome(){
  return `<div class="ob"><span class="obg"></span>
    <div class="seg langs"><i></i>${I18N.LANGS.map((l) => `<button lang="${l}" class="${l === I18N.lang ? "on" : ""}" data-lang="${l}">${I18N.NAMES[l]}</button>`).join("")}</div>
    <div class="grow center"><h1>${tr("خودرو ایتالیا")}</h1><p>${tr("هر چی درباره‌ی ماشین و موتور تو ایتالیا")}<br>${tr("لازم داری، ساده و فارسی.")}</p>
      <div class="ignition">${gauge({ v: 0, max: 8, id: "obg", labels: 4 })}
        <button class="start tap" data-start><span>${tr("شروع کنیم")}</span></button></div></div>
    ${dots(0)}<button class="btn plain tap" data-obdone>${tr("فعلاً رد شو")}</button></div>`;
}
function vFeatures(){
  const F = [["#FF3B5C", I.euro, tr("بولوت رو بدون دردسر حساب کن"), tr("بگو ماشینت چند کیلوواته و کجا زندگی می‌کنی، بقیه‌ش با ما.")],
    ["#4C6EF5", I.shield, tr("بیمه رو بفهم، گول نخور"), tr("کلاس بیمه، کاسکو، فرانشیز… همه رو ساده توضیح دادیم.")],
    ["#E0243F", I.phone, tr("شماره‌های ضروری، همیشه دم دست"), tr("۱۱۲، پلیس، امداد خودرو… با توضیح و یه دست زدن.")],
    ["#FF9F1C", I.bell, tr("دیگه هیچ تاریخی یادت نمی‌ره"), tr("بیمه، بولو و رویزیونه رو قبل از اینکه دیر بشه بهت می‌گیم.")]];
  return `<div class="ob"><div class="grow"><h1 class="obh">${tr("هر چی لازم داری،")}<br>${tr("تو یه اپ")}</h1>
    <div class="stack stagger">${F.map(([c, ic, t, d], i) => `<div class="card feat" style="--i:${i}"><span class="ic" style="background:${c}">${sx(ic)}</span><span class="grow"><b>${t}</b><small>${d}</small></span></div>`).join("")}</div></div>
    ${dots(1)}<button class="btn brand tap" data-ob="setup">${tr("ادامه")}</button></div>`;
}
function vSetup(){
  return `<div class="ob"><div class="grow"><h1 class="obh">${tr("ماشین داری یا موتور؟")}</h1><p class="lead">${tr("بعداً هم می‌تونی عوضش کنی.")}</p>
    <div class="choice">${["car", "moto"].map((k) => `<button class="card tap ${state.vehicle === k ? "on" : ""}" data-veh="${k}">${KIND_SVG[k]}<b>${tr(k === "car" ? "ماشین" : "موتور")}</b></button>`).join("")}</div>
    <h3 class="obh3">${tr("کدوم منطقه زندگی می‌کنی؟")}</h3>
    <div class="card regions">${REGIONS.map((r) => `<button class="${state.region === r ? "on" : ""}" data-oreg="${r}"><span class="grow">${tr(r)}</span>${I.check}</button>`).join("")}</div>
    <p class="note">${tr("بولو تو هر منطقه یه کم فرق داره، واسه همین می‌پرسیم.")}</p></div>
    ${dots(2)}<button class="btn brand tap" data-ob="notify">${tr("ادامه")}</button></div>`;
}
function vNotify(){
  return `<div class="ob"><span class="obg"></span><div class="grow center">
    <div class="bellbox">${sx(I.bell).replace("<svg", '<svg width="46" height="46"')}</div>
    <h1>${tr("یادت می‌ندازیم")}</h1><p>${tr("۱۴ روز و ۳ روز قبل از اینکه بیمه، بولو یا رویزیونه‌ات تموم بشه، و همون روز، یه پیام کوتاه برات می‌فرستیم.")}</p>
    <div class="banners"><div class="nb"><span class="ni">${CAR("#FF3B5C")}</span><span class="grow"><b>${tr("بیمه‌ی موتورت ۶ روز دیگه تموم می‌شه")}</b><small>${tr("هوندا اس‌اچ ۱۲۵ · بزن تا تمدیدش کنی")}</small></span><em>${tr("الان")}</em></div>
      <div class="nb"><span class="ni">${CAR("#FF3B5C")}</span><span class="grow"><b>${tr("بولوی فیات پاندا")}</b><small>${tr("۱۲ روز دیگه باید بدی")}</small></span><em>${tr("۲ ساعت")}</em></div></div></div>
    ${dots(3)}<button class="btn brand tap" data-obdone data-notify-ok="1">${tr("باشه، خبرم کن")}</button><button class="btn plain tap" data-obdone data-notify-ok="0">${tr("بعداً")}</button></div>`;
}
function obGo(id){ cur = { id, arg: null, tab: "home" }; render(OB.indexOf(id) ? "push" : "tab"); }
function obDone(){ persist(); document.body.classList.remove("ob"); tabbarEl.classList.remove("hide"); cur = { id: "home", arg: null, tab: "home" }; render("tab"); }

Object.assign(VIEWS, { insurance: vInsurance, quote: vQuote, sos: vSos, carta: vCarta, check: vCheck, welcome: vWelcome, features: vFeatures, setup: vSetup, notify: vNotify });
AFTER.carta = () => setTimeout(cartaApply);

/* =========================================================
   Taps and typing for these screens
   ========================================================= */
document.addEventListener("click", (e) => {
  const b = (a) => e.target.closest(`[${a}]`); let x;
  const ins = state.insq, q = state.quote, C = state.carta;
  /* insurance */
  if ((x = b("data-qkind"))) { ins.kind = x.dataset.qkind; ins.age = Math.min(ins.age, IPER.ages[ins.kind].length - 1); if (!IPER.prov[ins.kind][ins.prov]) ins.prov = "Caserta"; return render("none"); }
  if ((x = b("data-qage"))) { ins.age = +x.dataset.qage; pick(x, "qage"); return updIns(); }
  if ((x = b("data-qlic"))) { ins.lic = +x.dataset.qlic; pick(x, "qlic"); return updIns(); }
  if ((x = b("data-qpay"))) { ins.monthly = x.dataset.qpay === "1"; pick(x, "qpay"); return updIns(); }
  if ((x = b("data-qcu"))) { ins.cu = Math.min(18, Math.max(1, ins.cu + +x.dataset.qcu)); return updIns(); }
  if (b("data-radd")) { state.rf = { paid: "", note: "" }; return ($("#realsec").innerHTML = realHTML()); }
  if (b("data-rcancel")) { state.rf = null; return ($("#realsec").innerHTML = realHTML()); }
  if (b("data-rsave")) {
    const paid = Number(String($("#rpaid").value).replace(/[۰-۹]/g, (c) => "۰۱۲۳۴۵۶۷۸۹".indexOf(c)).replace(/[^\d.]/g, ""));
    if (!paid || paid < 30 || paid > 10000) { $("#rpaid").focus(); return toast(tr("یه عدد درست بنویس (یورو در سال)")); }
    state.real.push({ ...state.insq, paid, note: $("#rnote").value.trim().slice(0, 80) }); saveReal(); state.rf = null;
    $("#realsec").innerHTML = realHTML(); return toast(tr("ثبت شد، مرسی ✓"));
  }
  if ((x = b("data-cls"))) { state.ins.start = Math.min(18, Math.max(1, state.ins.start + +x.dataset.cls)); return render("none"); }
  if ((x = b("data-yr"))) { state.ins.years[+x.dataset.yr] = x.dataset.acc === "1"; return render("none"); }
  if ((x = b("data-cov"))) { const k = x.dataset.cov, cv = state.ins.cov;
    if (k === "rc") return toast(tr("بیمه‌ی شخص ثالث اجباریه، نمی‌شه خاموشش کرد"));
    cv[k] = !cv[k]; if (k === "kaskoFull" && cv.kaskoFull) cv.kaskoPart = false; if (k === "kaskoPart" && cv.kaskoPart) cv.kaskoFull = false;
    document.querySelectorAll("[data-cov]").forEach((r) => r.querySelector(".switch").classList.toggle("on", !!cv[r.dataset.cov]));
    return ($("#advice").innerHTML = insAdviceHTML()); }
  /* quote */
  if ((x = b("data-qset"))) { const [k, v] = x.dataset.qset.split("|"); q[k] = +v; pick(x, "qset"); return; }
  if ((x = b("data-qkind2"))) { q.kind = x.dataset.qkind2; q.power = 0; if (!IPER.prov[q.kind][q.prov]) q.prov = "Caserta"; return render("none"); }
  if ((x = b("data-qcu2"))) { q.cu = Math.min(18, Math.max(1, q.cu + +x.dataset.qcu2)); return render("none"); }
  if ((x = b("data-qnav"))) { q.step = Math.min(5, Math.max(0, q.step + +x.dataset.qnav));
    if (q.step >= 2 && (!q.age || q.age < 14 || q.age > 99)) { q.step = 1; render("none"); return toast(tr("سنت رو درست بنویس")); }
    render("none"); $(".page.pg-quote").scrollTop = 0; return; }
  /* car card */
  if ((x = b("data-cside"))) { if (C.side !== x.dataset.cside) Object.assign(C, { side: x.dataset.cside, q: 0, sel: null, tour: -1 }); return cartaApply(); }
  if (b("data-cout")) { Object.assign(C, { q: 0, sel: null, tour: -1 }); return cartaApply(); }
  if ((x = b("data-cqpick"))) { Object.assign(C, { q: +x.dataset.cqpick, sel: null }); return cartaApply(); }
  if ((x = b("data-cpick"))) { const id = x.dataset.cpick; C.tour = -1; if (!id) C.sel = null; else if (CF[id].nocard) C.sel = id; else cartaShow(id); return cartaApply(); }
  if ((x = b("data-ctour"))) { const a = x.dataset.ctour; C.tour = a === "start" ? 0 : a === "next" ? C.tour + 1 : a === "prev" ? Math.max(0, C.tour - 1) : -1;
    if (C.tour >= 0) cartaShow(CTOUR[C.tour]); else Object.assign(C, { q: 0, sel: null }); return cartaApply(); }
  const sheet = e.target.closest(".csheet");
  if (sheet) { if (!C.q) { const qq = e.target.closest("[data-cq]"); if (qq) { C.q = +qq.dataset.cq; C.sel = null; cartaApply(); } return; }
    const f = e.target.closest("[data-cf]"); if (f) { C.tour = -1; cartaShow(f.dataset.cf); cartaApply(); } return; }
  /* checklist */
  if ((x = b("data-cktype"))) { CK.type = x.dataset.cktype; ckSave(); return render("none"); }
  if ((x = b("data-cksec"))) { const id = x.dataset.cksec; state.ck.open[id] = !state.ck.open[id]; x.closest(".cksec").classList.toggle("open", state.ck.open[id]); x.setAttribute("aria-expanded", state.ck.open[id]); return; }
  if ((x = b("data-ckdone"))) { const id = x.dataset.ckdone, l = (CK.done[CK.type] = CK.done[CK.type] || []), i = l.indexOf(id);
    if (i < 0) l.push(id); else l.splice(i, 1); ckSave(); ckUpdate(id);
    if (x.dataset.insheet) { const list = ckItems(), nx = list[list.findIndex((it) => it.id === id) + 1]; showSheet(ckSheet(ckDone(id) && nx ? nx.id : id)); }
    return; }
  if ((x = b("data-ckitem"))) return showSheet(ckSheet(x.dataset.ckitem));
  if (b("data-ckreset")) { const r = b("data-ckreset"); if (r.dataset.sure) { CK.done[CK.type] = []; ckSave(); return render("none"); } r.dataset.sure = 1; r.textContent = tr("دوباره بزن تا حذف بشه"); return; }
  /* welcome */
  if ((x = b("data-ob"))) return obGo(x.dataset.ob);
  if ((x = b("data-start"))) {          // engine start: the needle sweeps up and back, then the app opens
    x.classList.add("on"); const nd = $("#obg .needle");
    if (REDUCED) return obGo("features");
    nd.classList.add("sweep"); nd.style.transform = `rotate(${GA}deg)`;
    setTimeout(() => { nd.style.transform = `rotate(${-GA}deg)`; }, 650);
    return setTimeout(() => obGo("features"), 1350); }
  if ((x = b("data-veh"))) { state.vehicle = x.dataset.veh; return pick(x, "veh"); }
  if ((x = b("data-oreg"))) { state.region = state.bollo.region = x.dataset.oreg; return pick(x, "oreg"); }
  if ((x = b("data-obdone"))) { if (x.dataset.notifyOk) { state.notify = x.dataset.notifyOk === "1"; if (state.notify && LN()) LN().requestPermissions().catch(() => {}); } return obDone(); }
});
document.addEventListener("input", (e) => {
  const t = e.target;
  if (t.id === "valr") { state.ins.value = +t.value; t.style.setProperty("--p", `${((t.value - 1000) / 39000) * 100}%`); $("#valv").textContent = EUR0(state.ins.value) + " €"; $("#advice").innerHTML = insAdviceHTML(); }
  if (t.dataset.qf) { const k = t.dataset.qf, n = Number(String(t.value).replace(/[۰-۹]/g, (c) => "۰۱۲۳۴۵۶۷۸۹".indexOf(c)));
    state.quote[k] = ["year", "age", "licYears"].includes(k) ? (isNaN(n) ? 0 : n) : t.value; }
  if (state.rf && t.id === "rpaid") state.rf.paid = t.value;
  if (state.rf && t.id === "rnote") state.rf.note = t.value;
});
document.addEventListener("change", (e) => {
  if (e.target.id === "qprov") { state.insq.prov = e.target.value; updIns(); }
  if (e.target.id === "qprov2") state.quote.prov = e.target.value;
});
