/* =====================================================================
   أكاديمية علم ألوان الشعر — صفحة «حالة حقيقية» داخل الخدمات
   فحص، ثم قرار، ثم خطة كاملة من ثماني خطط، ثم دليل «ماذا لو؟». النصوص في case-data.js
   يُحمَّل بعد services.js وقبل app.js. الخطوات والخلطات والمؤقت من services.js
   ===================================================================== */
(function () {
  "use strict";
  const C = window.CASE, D = window.SERVICES, UI = window.SERVICES_UI;
  const ROUTES = D.list.filter((s) => s.case), byId = (id) => ROUTES.find((s) => s.id === id);
  const MARK = { ok: ["له حل", "ok"], warn: ["انتبهي", "warn"], stop: ["توقفي", "stop"] };
  const ASKS = [
    ["want", "ماذا تريد؟", [["c-dark", "كامل أغمق"], ["c-mid", "كامل وسط"], ["c-light", "كامل أفتح"], ["c-blonde", "كامل أشقر"], ["h-refresh", "تجديد الخصل"], ["h-foils", "خصل فويل"], ["h-bala", "بلاياج"], ["h-low", "خصل غامقة"]]],
    ["top", "الغامق من فوق", [["natural", "طبيعي"], ["dyed", "مصبوغ"], ["unknown", "لا أعرف"]]],
    ["hair", "شعرة الأطراف بعد الشد", [["strong", "ترجع"], ["weak", "ترجع ببطء"], ["gummy", "تتمدد أو تنقطع"]]],
    ["hist", "حناء أو فرد كيميائي؟", [["no", "لا"], ["yes", "نعم، أو لا أعرف"]]],
    ["grey", "الشيب", [["none", "لا يوجد"], ["some", "أقل من النصف"], ["lots", "أكثر من النصف"]]]
  ];
  const DEFAULT_Q = { want: "h-refresh", top: "unknown", hair: "strong", hist: "no", grey: "none" };
  const parts = (p) => p.map((x) => { const [spec, cap] = x.split("|"); return UI.figure(spec, cap || window.SERVICE_ART.caption(spec) || ""); }).join("");

  /* ---------- القرار: من الإجابات إلى خطة ---------- */
  function decide(q) {
    const s = byId(q.want), out = (kind, title, why, go, extra = []) => ({ kind, title, why, go, extra });
    if (q.hair === "gummy") return out("stop", "لا لون ولا بودرة اليوم", "الشعرة فقدت قوتها. أي مادة جديدة قد تقطعها. بلسم، وقص الأطراف المتعبة، وفحص جديد بعد أسابيع.", null);
    if (q.hist === "yes") return out("stop", "لا نبدأ قبل تجربة خصلة مقصوصة", "الحناء ومواد الفرد قد تتفاعل مع الأوكسجين. قصّي خصلة صغيرة مخفية، وجرّبي الخلطة عليها في وعاء. سخونة أو دخان أو تقطع؟ لا كيماويات أبداً. وبودرة التفتيح ممنوعة هنا في كل الأحوال.", null);
    const extra = [];
    if (q.grey === "lots" && !["c-mid", "c-light"].includes(s.id)) extra.push("الشيب الكثير لا يغطيه Dia Light. لوّني الجذور بـMajirel 4 مع 20 Vol، ‏1:1.5، و35 دقيقة.");
    if (q.grey === "lots" && s.id === "c-mid") extra.push("الشيب أكثر من النصف: خلطتنا نصفها طبيعي أصلاً (5 مع 5.1)، وهذه قاعدة لوريال. لا تنقصي عن 35 دقيقة.");
    if (q.grey === "lots" && s.id === "c-light") extra.push("الشيب أكثر من النصف: على الجذور 6 مع 6.1 بـ20 Vol للتغطية. لكنه يرفع درجتين فقط، فالجذور قد تبقى 5.");
    if (q.grey === "some" && ["c-dark", "h-refresh", "h-bala", "h-low", "h-foils"].includes(s.id)) extra.push("الشيب القليل لا يغطيه Dia Light. إذا كان يزعجها، فالجذور بـMajirel 4 مع 20 Vol.");
    if (q.hair === "weak") {
      if (s.bleach) return out("stop", "هذه الخطة قوية على هذا الشعر", "فيها بودرة، والشعرة ترجع ببطء. اختاري خطة بلا بودرة الآن، وأعيدي الفحص بعد شهر.", s.group === "one" ? "c-dark" : "h-refresh", extra);
      extra.push("الشعر متعب قليلاً: 6 Vol فقط على الأطوال، وراقبي كل دقيقتين.");
    }
    if (q.top === "dyed") {
      if (s.id === "c-mid" || s.id === "c-light") return out("stop", "الغامق مصبوغ، فلن يفتح بـMajirel", "الصبغة لا تفتّح صبغة. أقرب حل للون واحد اليوم هو «أغمق». وإذا أرادت ضوءاً، فخصل الفويل ممكنة بعد تجربة خصلة. أما لون كامل أفتح، فيحتاج إزالة اللون القديم مع مختصة.", "c-dark", extra);
      if (s.id === "c-blonde") return out("stop", "الغامق مصبوغ. الأشقر الكامل ليس الخطوة الأولى", "يحتاج إزالة اللون القديم مع مختصة أولاً، ثم جلسات تفتيح. إذا أرادت ضوءاً الآن، فخصل الفويل أقرب، بعد تجربة البودرة على خصلة مقصوصة.", "h-foils", extra);
      if (s.bleach) extra.push("اللون المصبوغ يفتح أبطأ، ويقف غالباً عند الأحمر أو البرتقالي. النتيجة قد تكون بنية محمرة أو نحاسية، ولا تعدي بلون فاتح في جلسة واحدة.");
    }
    if (q.top === "unknown" && (s.id === "c-mid" || s.id === "c-light")) return out("warn", "اعرفي أولاً: طبيعي أم مصبوغ؟", "اعملي الفحص الأول في الفصل الثاني. فتحت الخصلة؟ هذه الخطة مناسبة. لم تفتح؟ اختاري «أغمق».", s.id, extra);
    if (q.top === "unknown" && s.bleach) extra.push("لا تعرفين إن كان الغامق مصبوغاً. اعملي الفحصين الأول والثاني قبل الموعد.");
    else if (s.bleach) extra.push("اعملي تجربة البودرة على خصلة مقصوصة، واكتبي إلى أي لون وصلت، وبعد كم دقيقة. هي الفحص الثاني في الفصل الثاني.");
    if (s.id === "c-blonde") return out("warn", "ممكنة، على ثلاث جلسات أو أكثر، ومع مختصة", "من 3 إلى 8 خمس درجات. نفتح على مراحل حتى يبقى الشعر قوياً.", s.id, extra);
    return out(extra.length ? "warn" : "ok", extra.length ? "مناسبة، مع هذا الانتباه" : "مناسبة. يمكنك البدء بعد اختبار الحساسية", s.what, s.id, extra);
  }

  function decideHtml(state) {
    const q = state.svc.q, r = decide(q), s = r.go && byId(r.go), v = s && UI.amounts(s);
    return `
      <div class="case-asks">${ASKS.map(([k, label, opts]) => `<div class="svc-pick" role="group" aria-label="${label}"><span>${label}</span>${opts.map(([val, t]) => `<button type="button" class="filter-pill ${q[k] === val ? "active" : ""}" aria-pressed="${q[k] === val}" data-case-q="${k}:${val}">${t}</button>`).join("")}</div>`).join("")}</div>
      <div class="case-verdict ${r.kind}" aria-live="polite">
        <h3>${r.title}</h3>
        <p>${r.why}</p>
        ${r.extra.length ? `<ul>${r.extra.map((t) => `<li>${t}</li>`).join("")}</ul>` : ""}
        ${s ? `<p><strong>${s.id === q.want ? "الخطة" : "الخطة البديلة"}: ${s.title}.</strong> ${s.mix.map((m, i) => `${m.name.replace(/^الخلطة \d: /, "")}: ${m.items.map((x) => x[0]).join(" + ")}، ${v["c" + i]} غ مع ${v["d" + i]} غ ${m.dev}`).join(". ")}.</p>
        <button type="button" class="btn btn-primary" data-case-route="${s.id}">افتحي خطوات هذه الخطة ←</button>` : ""}
      </div>`;
  }

  /* ---------- الصفحة ---------- */
  const CHAPTERS = [["read", "اقرئي الشعر"], ["test", "افحصي"], ["why", "افهمي العلم"], ["loreal", "أرقام لوريال"], ["ask", "ماذا طلبت؟"], ["plan", "الخطة"], ["iff", "ماذا لو؟"], ["say", "ماذا تقولين؟"], ["quiz", "اختبري نفسك"]];
  const chapter = (id, body) => { const i = CHAPTERS.findIndex((c) => c[0] === id); return `<section class="case-ch" id="case-${id}"><h2><span>الفصل ${i + 1}</span>${CHAPTERS[i][1]}</h2>${body}</section>`; };
  const results = (res) => `<ul class="case-res">${res.map(([a, b, k]) => `<li class="${MARK[k][1]}"><b>${a}</b><span>${b}</span></li>`).join("")}</ul>`;

  function planHtml(state) {
    const s = byId(state.svc.route);
    const tabs = (g, t) => `<div class="svc-pick" role="group" aria-label="${t}"><span>${t}</span>${ROUTES.filter((x) => x.group === g).map((x) => `<button type="button" class="filter-pill ${x.id === s.id ? "active" : ""}" aria-pressed="${x.id === s.id}" data-case-route="${x.id}">${x.short}</button>`).join("")}</div>`;
    return `<div class="case-tabs">${tabs("one", "لون كامل")}${tabs("high", "خصل")}<div><button type="button" class="btn btn-secondary btn-sm" data-svc-print="plan">طباعة هذه الخطة فقط</button></div></div><div class="case-plan">${UI.serviceHtml(s)}</div>`;
  }

  function render(root, state) {
    root.innerHTML = `
      <article class="svc-page case-page">
        <div class="svc-bar"><button type="button" class="btn btn-secondary btn-sm" data-svc-open="">→ كل الخدمات</button><button type="button" class="btn btn-secondary btn-sm" data-svc-print>طباعة الصفحة كلها</button></div>
        <header class="svc-head">
          <div>
            <div class="lesson-badges"><span class="tag tag-plum">حالة حقيقية</span><span class="tag tag-neutral">8 خطط</span><span class="tag tag-neutral">أرقام لوريال</span></div>
            <h1 tabindex="-1" id="svc-title">جذور غامقة وأطوال فاتحة قديمة</h1>
            <p class="svc-what">من فوق شبه أسود، وفي الوسط بني، ومن تحت ذهبي كاكي. هنا كل ما قد تطلبه صاحبة هذا الشعر: لون كامل بأربع درجات، أو خصل بأربع طرق. ومع كل خطوة: ماذا نفعل، وماذا يحدث داخل الشعرة، وماذا لو حصل شيء آخر.</p>
            <p><strong>ابدئي بالترتيب.</strong> الفحص أولاً، لأن جواباً واحداً يغيّر الخطة: هل الغامق طبيعي أم مصبوغ؟</p>
          </div>
          <div class="svc-ba one">${UI.figure(C.before, "الشعر الآن", "صورة للشرح، بألوان قريبة من الحالة. ليست صورة صاحبة الشعر.")}</div>
        </header>
        <nav class="case-nav" aria-label="فصول الحالة">${CHAPTERS.map(([k, t], i) => `<button type="button" class="filter-pill" data-svc-jump="case-${k}">${i + 1}. ${t}</button>`).join("")}</nav>

        ${chapter("read", `<p>لا تقرئي الشعر كقطعة واحدة. فيه أربع مناطق، ولكل واحدة تاريخ.</p>
          <div class="case-zones"><div>${UI.figure("zones", "الخريطة")}</div><ol>${C.zones.map(([n, t, img, lv, d, w]) => `<li>${UI.pic(img, t)}<div><h3>${n}. ${t} <em>درجة <bdi>${lv}</bdi></em></h3><p>${d}</p><p><strong>${w}</strong></p></div></li>`).join("")}</ol></div>
          <div class="callout info"><div>الدرجات هنا قراءة من صور فقط، والضوء يخدع. تأكدي منها على الشعر نفسه عند النافذة.</div></div>
          <h3>أسئلة قبل لمس الشعر</h3>
          <div class="table-wrap"><table class="sci-table"><thead><tr><th>اسأليها</th><th>لماذا؟</th></tr></thead><tbody>${C.ask.map(([a, b]) => `<tr><td><strong>${a}</strong></td><td>${b}</td></tr>`).join("")}</tbody></table></div>`)}

        ${chapter("test", `<p>ستة فحوص. ابدئي بها قبل الموعد بيومين.</p>${C.tests.map((t, i) => `<div class="case-test"><div class="case-test-pic n${t.p.length}">${parts(t.p)}</div><div><h3>${i + 1}. ${t.t}</h3><p>${t.how}</p>${results(t.res)}</div></div>`).join("")}`)}

        ${chapter("why", `<p>ست أفكار. من يفهمها يعرف ماذا يفعل حتى في حالة لم نكتبها.</p><div class="case-sci">${C.science.map(([t, p, d]) => `<div><div class="case-sci-pics n${p.length}">${parts(p)}</div><h3>${t}</h3><p>${d}</p></div>`).join("")}</div>`)}

        ${chapter("loreal", `<p>أربعة منتجات تكفي لكل هذه الصفحة. كل منتج له أوكسجينه ونسبته، فلا تخلطي بين العائلات.</p>
          <div class="table-wrap"><table class="sci-table"><thead><tr><th>المنتج</th><th>ما هو؟</th><th>أين؟</th><th>النسبة</th><th>الأوكسجين</th><th>الوقت</th></tr></thead><tbody>${C.products.map((r) => `<tr>${r.map((x, i) => (i ? `<td>${x}</td>` : `<td><strong>${x}</strong></td>`)).join("")}</tr>`).join("")}</tbody></table></div>
          <h3>كيف تقرئين رقم لوريال؟</h3>
          <p>الرقم قبل النقطة درجة: 1 أسود، و10 أفتح أشقر. أول رقم بعد النقطة هو اللمسة الأقوى، والثاني لمسة أخف. مثال: <bdi>7.31</bdi> درجة 7، وذهبي كثير، ورمادي قليل.</p>
          <div class="table-wrap"><table class="sci-table case-codes"><tbody><tr>${[[".1", "رمادي أزرق"], [".2", "بنفسجي"], [".3", "ذهبي"], [".4", "نحاسي"], [".5", "ماهوغني"], [".6", "أحمر"], [".7", "أخضر"], [".8", "موكا"]].map(([a, b]) => `<td><strong>${a}</strong><br>${b}</td>`).join("")}</tr></tbody></table></div>
          <h3>الأرقام التي سنستعملها</h3>
          <div class="case-shades">${C.shades.map(([n, img, d, u]) => `<div>${UI.pic(img, n)}<strong>${n}</strong><span>${d}</span><em>${u}</em></div>`).join("")}</div>
          <p class="tool-note">اللون في الصورة تقريبي. العلبة ومسطرة الألوان الأصلية هما الحكم. وبعض الأرقام لا يتوفر في كل بلد: اسألي الموزع، وخذي أقرب رقم بالدرجة نفسها واللمسة نفسها.</p>`)}

        ${chapter("ask", `<p>جاوبي عن الزبونة، فتظهر الخطة وخلطتها وما تنتبهين له.</p><div id="case-decide">${decideHtml(state)}</div>`)}

        ${chapter("plan", `<p>اختاري الخطة. كل خطة كاملة وحدها: التجهيز، والغرامات، والخطوات، والأخطاء.</p>
          <div class="callout info"><div><strong>الدقائق في الخطوات لا تحسب التجفيف.</strong> شعر طويل وكثيف مثل هذا قد يأخذ 20 دقيقة أو أكثر في كل مرة. واحسبي وقت الخلطة من لحظة وضعها، لا من الجدول.</div></div><div id="case-plan-box">${planHtml(state)}</div>`)}

        ${chapter("iff", `<p>كل المواقف في مكان واحد. افتحي السطر الأقرب لما أمامك.</p>${C.scenarios.map(([g, rows]) => `<h3>${g}</h3><div class="case-iff">${rows.map(([a, b, k]) => `<details class="${MARK[k][1]}"><summary><b>${MARK[k][0]}</b><span>${a}</span></summary><p>${b}</p></details>`).join("")}</div>`).join("")}`)}

        ${chapter("say", `<p>الكلام الواضح قبل العمل يمنع نصف المشاكل.</p><div class="case-say">${C.say.map(([a, b]) => `<blockquote><strong>${a}</strong><p>«${b}»</p></blockquote>`).join("")}</div>`)}

        ${chapter("quiz", `<p>أجيبي بصوت عالٍ، ثم افتحي.</p>${C.final.map(([q, a]) => `<details class="try-it"><summary><b>سؤال</b>${q}</summary><p>${a}</p></details>`).join("")}`)}
        <div class="lesson-nav-footer"><button type="button" class="btn btn-secondary" data-svc-open="">→ كل الخدمات</button></div>
      </article>`;
  }

  const banner = () => `<button type="button" class="case-banner" data-svc-open="case">
      <span class="case-banner-pics" aria-hidden="true">${[C.before, byId("c-mid").after[0], byId("h-foils").after[0]].map((x) => `<img data-gen="${x}" alt="">`).join("")}</span>
      <span class="case-banner-text"><i>حالة حقيقية كاملة</i><strong>جذور غامقة وأطوال فاتحة قديمة</strong><span>لون كامل أم خصل؟ 8 خطط بأرقام لوريال، مع العلم و«ماذا لو؟» في كل خطوة.</span></span>
    </button>`;

  /* ---------- الربط ---------- */
  function setup(svc, old) {
    const q = old.q && typeof old.q === "object" ? old.q : {};
    svc.q = {};
    ASKS.forEach(([k, , opts]) => { svc.q[k] = opts.some((o) => o[0] === q[k]) ? q[k] : DEFAULT_Q[k]; });
    svc.route = byId(old.route) ? old.route : "h-refresh";
  }
  function openRoute(state, id, save) {
    state.svc.route = id; save();
    document.getElementById("case-plan-box").innerHTML = planHtml(state);
    document.getElementById("case-plan").scrollIntoView({ block: "start", behavior: "instant" });
    document.querySelector(`.case-tabs [data-case-route="${id}"]`).focus({ preventScroll: true });
  }
  function click(t, state, save) {
    let el;
    if ((el = t.closest("[data-case-route]"))) { openRoute(state, el.dataset.caseRoute, save); return true; }
    if ((el = t.closest("[data-case-q]"))) {
      const [k, v] = el.dataset.caseQ.split(":");
      state.svc.q[k] = v; save();
      document.getElementById("case-decide").innerHTML = decideHtml(state);
      document.querySelector(`[data-case-q="${el.dataset.caseQ}"]`).focus({ preventScroll: true });
      return true;
    }
    return false;
  }
  window.CASE_UI = { render, banner, click, setup, decide, ASKS, route: (state) => byId(state.svc.route), refresh: (state) => { const el = document.getElementById("case-decide"); if (el) el.innerHTML = decideHtml(state); } };
})();
