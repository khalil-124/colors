/* =====================================================================
   أكاديمية علم ألوان الشعر — صفحة «الخدمات»
   قائمة الخدمات، ثم صفحة لكل خدمة: تجهيز، خلطة بالغرام، خطوات مصوّرة، مؤقت، وأخطاء وحلولها.
   النصوص في services-data.js، والصور في services-art.js. الحالة محفوظة في state.svc
   يُحمَّل بعد services-art.js وقبل app.js
   ===================================================================== */
(function () {
  "use strict";
  const D = window.SERVICES, ART = window.SERVICE_ART, VIS = window.VISUALS, SRC = window.CURRICULUM_DATA.sources;
  const LEVELS = { 1: ["سهلة", "ابدئي من هنا", "إضافة لون فقط، بلا تفتيح."], 2: ["متوسطة", "بعد أن تتقني السهلة", "تحتاج عيناً سريعة، أو خلطتين."], 3: ["متقدمة", "فيها تفتيح", "تدرّبي على رأس تدريب أولاً. وأول خمس مرات على شخص حقيقي تكون بإشراف مختصة."] };
  const LEN = [["short", "قصير", 0.6], ["mid", "حتى الكتف", 1], ["long", "حتى نصف الظهر", 1.65], ["xlong", "أطول", 2.2]];
  const DEN = [["thin", "خفيف", 0.8], ["mid", "متوسط", 1], ["thick", "كثيف", 1.5]];
  const DEFAULT = { id: null, len: "mid", den: "mid", done: {}, ready: {}, timer: null };
  let state, save, root, tick = null, audio = null, rung = false;

  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  const plain = (s) => String(s).replace(/<[^>]+>/g, "");
  const nf = (n) => String(Math.round(n * 10) / 10);
  const byId = (id) => D.list.find((s) => s.id === id);
  const MAIN = D.list.filter((s) => !s.case), CASE = () => window.CASE_UI; // خطط الحالة الحقيقية تظهر في صفحتها فقط
  const stepsDone = (id) => (state.svc.done[id] || []).length;

  /* ---------- الكميات ---------- */
  function amounts(s) {
    const len = LEN.find((x) => x[0] === state.svc.len)[2], den = DEN.find((x) => x[0] === state.svc.den)[2], v = {};
    s.mix.forEach((m, i) => {
      const unit = m.items.length > 1 ? 10 : 5, c = Math.max(10, Math.round((m.base * den * (m.fixed ? 1 : len)) / unit) * unit), d = c * m.ratio;
      Object.assign(v, { ["c" + i]: nf(c), ["d" + i]: nf(d), ["t" + i]: nf(c + d), ["ch" + i]: nf(c / 2), ["th" + i]: nf((c + d) / 2) });
    });
    return v;
  }
  const fill = (txt, v) => String(txt).replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));

  /* ---------- الصور ---------- */
  const inner = (spec) => (/^(look|head|lock):/.test(spec) ? `<img data-gen="${spec}" alt="" decoding="async">` : ART.scene(spec.replace(/^art:/, "")));
  function pic(spec, title, cls = "") {
    const isImg = /^(look|head|lock):/.test(spec);
    return `<div class="fig-art svc-pic ${isImg ? "is-photo" : ""} ${cls}" data-zoom tabindex="0" role="button" data-title="${esc(title)}" aria-label="تكبير: ${esc(title)}">${inner(spec)}</div>`;
  }
  const figure = (spec, title, sub) => `<figure class="svc-fig">${pic(spec, title)}<figcaption>${sub ? `<strong>${title}</strong><span>${sub}</span>` : title}</figcaption></figure>`;

  /* ==================== القائمة ==================== */
  const splitPic = (s) => `<div class="svc-split" aria-hidden="true"><div>${inner(s.before[0])}<b>قبل</b></div><div>${inner(s.after[0])}<b>بعد</b></div></div>`;
  function card(s) {
    const n = stepsDone(s.id);
    return `<button type="button" class="svc-card" data-svc-open="${s.id}">
      ${splitPic(s)}
      <span class="svc-card-body"><strong>${s.title}</strong><span>${s.ends}</span>
      <span class="svc-meta"><i>⏱ ${s.time}</i><i>${s.steps.length} ${s.steps.length > 10 ? "خطوة مصوّرة" : "خطوات مصوّرة"}</i>${n ? `<i class="on">${n === s.steps.length ? "✓ اكتملت" : `وصلتِ إلى ${n} من ${s.steps.length}`}</i>` : ""}</span></span>
    </button>`;
  }
  function renderList() {
    root.innerHTML = `
      <div class="svc-how">
        <h3>لم تدرسي شيئاً بعد؟ هذه الصفحة تكفي لتفهمي كل خدمة</h3>
        <ol>
          <li><b>1</b><span>اختاري خدمة. الكلمات الصعبة مشروحة داخلها.</span></li>
          <li><b>2</b><span>جهّزي الشعر والأدوات قبل يومين.</span></li>
          <li><b>3</b><span>اختاري طول الشعر، فتظهر لك الغرامات.</span></li>
          <li><b>4</b><span>اتبعي الصور خطوة خطوة، والمؤقت معك.</span></li>
        </ol>
        <p>الفهم شيء، واليد شيء آخر: جرّبي كل خدمة على رأس تدريب بشعر طبيعي قبل أي شخص.</p>
      </div>
      ${CASE().banner()}
      ${[1, 2, 3].map((l) => `
        <section class="svc-level">
          <h3>${LEVELS[l][1]} <span class="tag ${l === 3 ? "tag-mastery" : l === 2 ? "tag-plum" : "tag-gold"}">${LEVELS[l][0]}</span></h3>
          <p>${LEVELS[l][2]}</p>
          <div class="svc-grid">${MAIN.filter((s) => s.level === l).map(card).join("")}</div>
        </section>`).join("")}`;
  }

  /* ==================== صفحة الخدمة ==================== */
  const READY = [
    "عملت اختبار الحساسية قبل 48 ساعة، ولم تظهر حكة ولا احمرار.",
    "العمر 16 سنة أو أكثر، ولا حساسية سابقة من صبغة أو من وشم حناء أسود.",
    "جلد الرأس سليم: لا جرح ولا التهاب ولا ألم.",
    "أعرف ماذا وُضع على الشعر خلال 3 سنوات. لا حناء مجهولة، ولا فرد كيميائي.",
    "جرّبت الخلطة على خصلة مخفية، وأعجبني لونها بعد التجفيف.",
    "قرأت نشرة المنتج، وكتبت منها النسبة والوقت.",
    "أعرف أين أقرب ماء جارٍ إذا دخلت الخلطة في العين."
  ];
  const READY_B = ["النافذة مفتوحة، ولا أطفال قريبون.", "الشعرة المبلولة تتمدد قليلاً ثم ترجع."];

  function ruler(s) {
    const cells = Array.from({ length: 10 }, (_, i) => i + 1).map((n) => {
      const a = n === s.from, b = n === s.to;
      return `<div class="${a || b ? "on" : ""}">${`<img data-gen="lock:lv${n}" alt="">`}<b>${n}</b>${a && b ? "<em>هنا</em>" : a ? "<em>الآن</em>" : b ? "<em>الهدف</em>" : ""}</div>`;
    }).join("");
    const say = s.from === s.to ? "الدرجة لا تتغير. الذي يتغير هو لمسة اللون." : s.from < s.to ? "نذهب نحو الأفتح، إذن نحتاج تفتيحاً." : "نذهب نحو الأغمق، إذن نضيف لوناً فقط.";
    return `<div class="svc-ruler" role="img" aria-label="درجات الشعر من 1 الأسود إلى 10 الأشقر الفاتح. الآن ${s.from} والهدف ${s.to}">${cells}</div><p class="tool-note">1 أسود، و10 أشقر فاتح جداً. ${say}</p>`;
  }

  const STAGES = [["lock:lv6", "بني", "البداية"], ["lock:ut6", "برتقالي", "طبيعي. أكملي"], ["lock:ut7", "برتقالي مصفر", "اقتربتِ"], ["lock:ut8", "أصفر", "وصلتِ: اشطفي"], ["lock:toneYellowFix", "بيج", "بعد الرنساج"]];

  const KEY = { dye: ["#8d5a74", "الصبغة"], demi: ["#c08a9c", "اللون"], bleach: ["#cfdff0", "خلطة التفتيح"], toner: ["#b7a3d4", "الرنساج"], fill: ["#d08a52", "التعبئة"], brown: ["#7b5440", "البني"] };

  function mixHtml(s) {
    const v = amounts(s), anyLen = s.mix.some((m) => !m.fixed);
    const pick = (key, label, opts) => `<div class="svc-pick" role="group" aria-label="${label}"><span>${label}</span>${opts.map(([k, t]) => `<button type="button" class="filter-pill ${state.svc[key] === k ? "active" : ""}" aria-pressed="${state.svc[key] === k}" data-svc-set="${key}:${k}">${t}</button>`).join("")}</div>`;
    return `
      <div class="svc-picks">${anyLen ? pick("len", "طول الشعر", LEN) : ""}${pick("den", "كثافة الشعر", DEN)}</div>
      ${anyLen ? "" : `<p class="tool-note">نعمل على جزء صغير، فطول الشعر لا يغيّر الكمية.</p>`}
      <div class="svc-mixes">${s.mix.map((m, i) => `
        <div class="service-mix">
          <h4>${m.name}</h4>
          <ul>${m.items.map(([n, share]) => `<li><span>${n}</span><b>${nf(v["c" + i] * share)} غ</b></li>`).join("")}<li><span>${m.dev}</span><b>${v["d" + i]} غ</b></li></ul>
          <p><strong>النسبة <bdi dir="ltr">1:${m.ratio}</bdi>.</strong> ${{ 1: "وزن الأوكسجين مثل وزن", 1.5: "وزن الأوكسجين مرة ونصف وزن", 2: "وزن الأوكسجين ضعف وزن", 3: "وزن الأوكسجين ثلاثة أضعاف وزن" }[m.ratio]} ${m.kind === "bleach" ? "البودرة" : "الصبغة"}. المجموع ${v["t" + i]} غ.${v["t" + i] > 150 ? ` اخلطيها على ${v["t" + i] > 300 ? Math.ceil(v["t" + i] / 150) + " دفعات" : "دفعتين"}.` : ""}</p>
          <p><strong>لماذا؟</strong> ${m.why}</p>
          <p>${m.note}</p>
        </div>`).join("")}</div>
      <div class="callout info"><div>الأرقام بداية للتعلّم. ${D.LEAF} لا تستعملي أوكسجيناً أقوى من المكتوب هنا.</div></div>`;
  }

  function stepHtml(s, x, i, v) {
    const done = (state.svc.done[s.id] || []).includes(i), pics = x.p.map((p) => fill(p, v));
    return `
      <li class="svc-step ${done ? "done" : ""}" id="svc-step-${i}">
        <div class="svc-step-head"><b>${i + 1}</b><h4>${x.t}</h4><span>${x.s ? `الجلسة ${x.s}، ` : ""}الدقيقة <bdi>${x.m}</bdi></span></div>
        <div class="svc-step-body n${pics.length}">
          <div class="svc-pics">${pics.map((p) => { const [spec, cap] = p.split("|"); return figure(spec, cap || ART.caption(spec) || x.t); }).join("")}</div>
          <div class="svc-text">
            <ol class="svc-do">${x.d.map((t) => `<li>${fill(t, v)}</li>`).join("")}</ol>
            <p class="svc-why"><b>لماذا؟</b> ${x.w}</p>
            ${x.sci ? `<p class="svc-sci"><b>ماذا يحدث داخل الشعرة؟</b> ${x.sci}</p>` : ""}
            <p class="svc-ok"><b>الصح:</b> ${x.ok}</p>
            <p class="svc-no"><b>خطأ شائع:</b> ${x.no}</p>
            ${x.iff ? `<dl class="svc-iff">${x.iff.map(([q, a]) => `<div><dt>${q}</dt><dd>${a}</dd></div>`).join("")}</dl>` : ""}
            <div class="svc-act">
              ${x.timer ? `<button type="button" class="btn btn-secondary btn-sm" data-svc-timer="${x.timer}" data-label="${esc(x.t)}">⏱ شغّلي ${x.timer} ${x.timer > 10 ? "دقيقة" : "دقائق"}</button>` : ""}
              <button type="button" class="btn ${done ? "btn-primary" : "btn-secondary"} btn-sm" data-svc-done="${i}" aria-pressed="${done}">${done ? "✓ تمت" : "أنهيت هذه الخطوة"}</button>
            </div>
          </div>
        </div>
      </li>`;
  }
  const stepsHtml = (s) => { const v = amounts(s); return s.steps.map((x, i) => stepHtml(s, x, i, v)).join(""); };
  function progressHtml(s) {
    const n = stepsDone(s.id), t = s.steps.length;
    return `<div class="svc-progress"><div><i style="width:${Math.round((n / t) * 100)}%"></i></div><span>${n === t ? "أنهيتِ كل الخطوات" : `${n} من ${t} ${t > 10 ? "خطوة" : "خطوات"}`}</span>${n ? `<button type="button" class="text-link-btn" data-svc-reset>ابدئي من جديد</button>` : ""}</div>`;
  }
  function readyHtml(s) {
    const items = s.bleach ? [...READY, ...READY_B] : READY, on = state.svc.ready[s.id] || [];
    const left = items.length - items.filter((_, i) => on.includes(i)).length;
    return `<ul class="svc-ready">${items.map((t, i) => `<li><label><input type="checkbox" data-svc-ready="${i}" ${on.includes(i) ? "checked" : ""}><span>${t}</span></label></li>`).join("")}</ul>
      <p class="svc-verdict ${left ? "" : "ok"}" aria-live="polite">${left ? `بقي ${left === 1 ? "سطر واحد" : left === 2 ? "سطران" : left + (left > 10 ? " سطراً" : " أسطر")}. إذا كان جواب واحد منها «لا»، فلا نبدأ اليوم.` : "كل الشروط صحيحة. يمكنك البدء."}</p>`;
  }

  // محتوى الخدمة كله بلا الإطار: تستعمله صفحة الخدمة وصفحة الحالة
  function serviceHtml(s) {
    const v = amounts(s);
    const part = (id, n, title, body) => `<section class="svc-part" id="svc-${id}"><h3><b>${n}</b>${title}</h3>${body}</section>`;
    const parts = [["ready", "قبل أن تبدئي"], ["tools", "الأدوات"], ["mix", "الخلطة"], ["steps", "الخطوات"], ["stop", "توقفي إذا"], ["fix", "أخطاء وحلول"], ["after", "بعد الخدمة"]];
    return `
        <header class="svc-head">
          <div>
            <div class="lesson-badges"><span class="tag ${s.level === 3 ? "tag-mastery" : s.level === 2 ? "tag-plum" : "tag-gold"}">${s.case ? "خطة" : "خدمة"} ${LEVELS[s.level][0]}</span><span class="tag tag-neutral">⏱ ${s.time}</span><span class="tag tag-neutral">${s.tag}</span></div>
            <h2 ${s.case ? "" : `tabindex="-1" id="svc-title"`}>${s.title}</h2>
            <p class="svc-what">${s.what}</p>
            <div class="svc-fit">
              <div class="yes"><h4>تناسبك إذا</h4><ul>${s.yes.map((t) => `<li>${t}</li>`).join("")}</ul></div>
              <div class="no"><h4>لا تناسبك إذا</h4><ul>${s.no.map((t) => `<li>${t}</li>`).join("")}</ul></div>
            </div>
          </div>
          <div class="svc-ba">${figure(s.before[0], "قبل", s.before[1])}${figure(s.after[0], "الهدف", s.after[1])}</div>
        </header>
        ${s.bleach ? `<div class="callout danger"><span class="callout-title">في هذه الخدمة تفتيح</span><div>بودرة التفتيح قد تحرق الجلد أو تقطع الشعر إذا أُسيء استعمالها. تدرّبي على رأس تدريب، ثم اعملي أول خمس مرات على شخص حقيقي وبجانبك مختصة.</div></div>` : ""}
        <h3 class="svc-sub">أين نحن، وإلى أين نذهب؟</h3>
        ${ruler(s)}
        <h3 class="svc-sub">كلمات ستقابلينها</h3>
        <dl class="svc-words">${s.words.map((k) => `<div><dt>${D.words[k][0]}</dt><dd>${D.words[k][1]}</dd></div>`).join("")}</dl>
        <nav class="svc-nav" aria-label="أجزاء الخدمة">${parts.map(([k, t]) => `<button type="button" class="filter-pill" data-svc-jump="svc-${k}">${t}</button>`).join("")}</nav>

        ${part("ready", 1, "قبل أن تبدئي", `
          <p>هذه الفحوص تأخذ دقائق، وتحمي من مشكلة قد تبقى أشهراً.</p>
          <div class="svc-row">
            ${figure("patch", "قبل يومين: الحساسية", "نقطة صغيرة من المنتج خلف الأذن، كما تقول النشرة. انتظري 48 ساعة. حكة أو احمرار أو تورم؟ لا تستعمليه.")}
            ${figure(`strand:${s.before[0].startsWith("look") ? s.before[0].slice(5).split(".")[1] : "#946441"}:${s.bleach ? "#ecbb3f" : s.after[0].slice(5).split(".")[1]}`, "قبل يومين: خصلة", "الخلطة نفسها على خصلة رفيعة مخفية. اكتبي كم دقيقة احتاجت، وجففيها، وانظري إلى لونها.")}
            ${figure("fig:scalpCheck:0", "اليوم: الجلد", "افتحي الشعر وانظري. لون واحد وبلا جروح؟ نكمل. أحمر أو مجروح؟ نؤجل.")}
          </div>
          <h4>علّمي على كل سطر صحيح</h4>
          <div id="svc-ready-box">${readyHtml(s)}</div>`)}

        ${part("tools", 2, "جهّزي الطاولة", `
          <p>ضعي كل شيء أمامك قبل الخلط. بعد الخلط يبدأ الوقت.</p>
          <div class="svc-tools">${s.tools.map((k) => { const [i, t, d] = D.tools[k]; return `<div><div class="svc-tool-art">${VIS.meta.tools.panels[i][0]}</div><strong>${t}</strong>${d ? `<span>${d}</span>` : ""}</div>`; }).join("")}</div>
          ${s.extraTools ? `<p><b>وأيضاً:</b> ${s.extraTools}، ومناديل بيضاء للفحص.</p>` : "<p><b>وأيضاً:</b> مناديل بيضاء للفحص.</p>"}`)}

        ${part("mix", 3, "الخلطة بالغرام", `<div id="svc-mix-box">${mixHtml(s)}</div>`)}

        ${part("steps", 4, "الخطوات بالصور", `
          <p>«الدقيقة» تُحسب من بداية العمل، لمن تعمل بهدوء، ومن دون وقت تجفيف الشعر. المهم مدة الخلطة، لا سرعة يدك. اضغطي على أي صورة لتكبيرها. الصور من الخلف: يمين الصورة هو يمين صاحبة الشعر.</p>
          ${s.bleach ? `<h4>هكذا يتغيّر لون الخصلة أثناء العمل</h4><div class="svc-stages">${STAGES.map(([g, t, c]) => figure(g, t, c)).join("")}</div>` : ""}
          <div class="svc-key">${[...new Set(s.mix.map((m) => m.kind))].map((k) => `<span style="--c:${KEY[k][0]}">${KEY[k][1]}</span>`).join("")}<em>ألوان الخلطة في الرسم للتوضيح فقط</em></div>
          <div id="svc-progress-box">${progressHtml(s)}</div>
          <ol class="svc-steps" id="svc-steps-box">${stepsHtml(s)}</ol>
          ${s.extra ? `<div class="callout info"><div>${s.extra}</div></div>` : ""}`)}

        ${part("stop", 5, "توقفي فوراً إذا", `
          <ul class="svc-stoplist">${s.stops.map((t) => `<li>${t}</li>`).join("")}</ul>
          <div class="svc-row">
            ${figure("fig:emergency:1", "حرقان في الجلد", "أزيلي الخلطة. ماء جارٍ فاتر 20 دقيقة. لا خل ولا ثلج ولا كريم. فقاعات أو ألم مستمر؟ طبيب في اليوم نفسه.")}
            ${figure("fig:eyeWash:0", "خلطة في العين", "ماء جارٍ 20 دقيقة، والعين مفتوحة. انزعي العدسات. ثم الطوارئ، حتى لو خفّ الألم.")}
            <div class="svc-sos"><strong>إسعاف حالاً</strong><p>تورم الوجه أو الشفتين أو اللسان، أو صعوبة في التنفس، أو دوخة شديدة. لا تنتظري أن تهدأ.</p></div>
          </div>`)}

        ${part("fix", 6, "أخطاء وحلول", `
          <p>حتى المحترفات يحصل معهن ذلك. انظري إلى الصورة الأقرب لشعرك.</p>
          <div class="svc-fixes">${s.fixes.map(([img, see, why, now, nxt]) => `<div class="svc-fix">${pic(img, see)}<div><h4>${see}</h4><p><b>السبب:</b> ${why}</p><p><b>الحل:</b> ${now}</p><p><b>المرة القادمة:</b> ${nxt}</p></div></div>`).join("")}</div>
          <p class="tool-note">لا تضيفي أي كيماويات اليوم إذا كان الجلد يؤلم، أو الشعرة تتمدد ولا ترجع.</p>`)}

        ${part("after", 7, "بعد الخدمة", `
          <div class="table-wrap"><table class="sci-table"><thead><tr><th>ماذا؟</th><th>كيف؟</th></tr></thead><tbody>${[...D.care, ...(s.bleach || s.id === "toner" || s.id === "shadow" ? [D.careBleach] : []), ["الموعد القادم", D.next[s.id]]].map(([a, b]) => `<tr><td><strong>${a}</strong></td><td>${b}</td></tr>`).join("")}</tbody></table></div>
          <div class="service-card"><strong>اكتبي هذه البطاقة واحتفظي بها</strong><p id="svc-card-text">${fill(s.card, v)}</p></div>
          <h4>هل فهمتِ؟ أجيبي، ثم افتحي</h4>
          ${s.quiz.map(([q, a]) => `<details class="try-it"><summary><b>سؤال</b>${q}</summary><p>${a}</p></details>`).join("")}`)}

        <details class="sources-box"><summary>مصادر هذه الخدمة (${s.src.length})</summary><ul>${s.src.map((k) => `<li><a href="${SRC[k].url}" target="_blank" rel="noopener noreferrer" dir="auto">${esc(SRC[k].label)}</a><span>${esc(SRC[k].note)}</span></li>`).join("")}</ul><p class="tool-note">النسب والأوقات من نشرات الشركات المذكورة، والأوزان أمثلة للتعلّم. ألوان النتائج صورة شعر حقيقية لوّناها للشرح، وليست تجربة على شعر حقيقي.</p></details>
`;
  }
  function renderPage(s) {
    const nx = MAIN[MAIN.indexOf(s) + 1];
    root.innerHTML = `
      <article class="svc-page">
        <div class="svc-bar"><button type="button" class="btn btn-secondary btn-sm" data-svc-open="">→ كل الخدمات</button><button type="button" class="btn btn-secondary btn-sm" data-svc-print>طباعة الخدمة</button></div>
        ${serviceHtml(s)}
        <div class="lesson-nav-footer"><button type="button" class="btn btn-secondary" data-svc-open="">→ كل الخدمات</button>${nx ? `<button type="button" class="btn btn-primary" data-svc-open="${nx.id}">الخدمة التالية: ${nx.title} ←</button>` : ""}</div>
      </article>`;
  }

  /* ==================== المؤقت ==================== */
  function beep() {
    try {
      if (!audio) return;
      [0, 0.4, 0.8].forEach((t) => { const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(0.25, audio.currentTime + t); g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + t + 0.3); o.connect(g).connect(audio.destination); o.start(audio.currentTime + t); o.stop(audio.currentTime + t + 0.32); });
      if (navigator.vibrate) navigator.vibrate([300, 150, 300]);
    } catch (e) { /* الصوت اختياري */ }
  }
  function drawTimer() {
    let bar = document.getElementById("svc-timer");
    const t = state.svc.timer;
    if (!t) { if (bar) bar.remove(); clearInterval(tick); tick = null; return; }
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "svc-timer"; bar.className = "svc-timer"; bar.setAttribute("role", "timer");
      bar.innerHTML = `<div><strong></strong><span></span></div><button type="button" class="btn btn-secondary btn-sm" data-svc-plus>+5 دقائق</button><button type="button" class="btn btn-primary btn-sm" data-svc-stop>إيقاف</button><p class="sr-only" aria-live="assertive"></p>`;
      document.body.appendChild(bar);
    }
    const left = Math.ceil((t.end - Date.now()) / 1000), over = left <= 0;
    bar.classList.toggle("over", over);
    bar.querySelector("strong").textContent = over ? "00:00" : `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`;
    bar.querySelector("span").textContent = over ? "انتهى الوقت: افحصي الشعر الآن" : t.label;
    if (over && !rung) { rung = true; beep(); bar.querySelector("p").textContent = "انتهى الوقت. افحصي الشعر الآن."; }
    if (!tick) tick = setInterval(drawTimer, 500);
  }
  function startTimer(min, label) {
    try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch (e) { audio = null; }
    rung = false;
    state.svc.timer = { end: Date.now() + min * 60000, label };
    save(); drawTimer();
  }

  /* ==================== الربط ==================== */
  const isCase = () => state.svc.id === "case";
  const current = () => (isCase() ? CASE().route(state) : byId(state.svc.id));
  const put = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };
  function refreshAmounts(s) { put("svc-mix-box", mixHtml(s)); put("svc-steps-box", stepsHtml(s)); put("svc-card-text", fill(s.card, amounts(s))); if (isCase()) CASE().refresh(state); }

  function render() {
    root = document.getElementById("services-container");
    if (!root) return;
    const s = current();
    document.getElementById("services-intro").hidden = !!s;
    if (isCase()) CASE().render(root, state); else if (s) renderPage(s); else renderList();
  }
  function open(id) {
    if (id === "case" && !state.svc.caseSeen) Object.assign(state.svc, { caseSeen: true, len: "long", den: "thick" }); // طول الحالة وكثافتها، مرة واحدة
    state.svc.id = id === "case" || byId(id) ? id : null;
    save(); render();
    window.scrollTo({ top: 0, behavior: "instant" });
    const h = document.getElementById("svc-title");
    if (h) h.focus({ preventScroll: true });
  }

  /* يعيد true إذا كانت الضغطة تخص هذه الصفحة */
  function click(t, goView) {
    const g = (sel) => t.closest(sel);
    let el;
    if ((el = g("[data-svc-open]"))) { if (state.activeView !== "services") goView("services"); open(el.dataset.svcOpen); return true; }
    if (g("[data-svc-stop]")) { state.svc.timer = null; save(); drawTimer(); return true; }
    if (g("[data-svc-plus]")) { const left = Math.max(0, state.svc.timer.end - Date.now()) / 60000; startTimer(left + 5, state.svc.timer.label); return true; }
    const s = current();
    if (!s || !g(".svc-page")) return false;
    if (isCase() && CASE().click(t, state, save)) return true;
    if ((el = g("[data-svc-jump]"))) { document.getElementById(el.dataset.svcJump).scrollIntoView({ block: "start", behavior: "smooth" }); return true; }
    if ((el = g("[data-svc-set]"))) {
      const [k, val] = el.dataset.svcSet.split(":"), sel = `[data-svc-set="${el.dataset.svcSet}"]`;
      state.svc[k] = val; save(); refreshAmounts(s);
      root.querySelector(sel).focus({ preventScroll: true });
      return true;
    }
    if ((el = g("[data-svc-timer]"))) { startTimer(Number(el.dataset.svcTimer), el.dataset.label); return true; }
    if ((el = g("[data-svc-done]"))) {
      const i = Number(el.dataset.svcDone), set = new Set(state.svc.done[s.id] || []);
      if (set.has(i)) set.delete(i); else set.add(i);
      state.svc.done[s.id] = [...set]; save();
      const on = set.has(i);
      document.getElementById("svc-step-" + i).classList.toggle("done", on);
      el.className = `btn ${on ? "btn-primary" : "btn-secondary"} btn-sm`; el.setAttribute("aria-pressed", on); el.textContent = on ? "✓ تمت" : "أنهيت هذه الخطوة";
      put("svc-progress-box", progressHtml(s));
      return true;
    }
    if (g("[data-svc-reset]")) { state.svc.done[s.id] = []; state.svc.ready[s.id] = []; save(); put("svc-ready-box", readyHtml(s)); put("svc-progress-box", progressHtml(s)); put("svc-steps-box", stepsHtml(s)); return true; }
    if ((el = g("[data-svc-print]"))) { root.classList.toggle("plan-only", el.dataset.svcPrint === "plan"); VIS.paintAll(root).then(() => window.print()); return true; }
    return false;
  }
  function change(t) {
    if (!t.matches || !t.matches("[data-svc-ready]")) return false;
    const s = current(), i = Number(t.dataset.svcReady), set = new Set(state.svc.ready[s.id] || []);
    if (t.checked) set.add(i); else set.delete(i);
    state.svc.ready[s.id] = [...set]; save();
    put("svc-ready-box", readyHtml(s));
    document.querySelector(`[data-svc-ready="${i}"]`).focus({ preventScroll: true });
    return true;
  }
  function init(st, saveFn) {
    save = saveFn; state = st;
    const x = st.svc || {}, has = (list, k, d) => (list.some((o) => o[0] === k) ? k : d), obj = (o) => (o && typeof o === "object" && !Array.isArray(o) ? o : {});
    st.svc = { ...DEFAULT, caseSeen: !!x.caseSeen, id: x.id === "case" || (byId(x.id) && !byId(x.id).case) ? x.id : null, len: has(LEN, x.len, "mid"), den: has(DEN, x.den, "mid"), done: { ...obj(x.done) }, ready: { ...obj(x.ready) }, timer: x.timer && Date.now() - x.timer.end < 3600000 ? x.timer : null };
    CASE().setup(st.svc, x);
    D.list.forEach((s) => { if (st.svc.done[s.id]) st.svc.done[s.id] = st.svc.done[s.id].filter((i) => i < s.steps.length); });
    document.body.insertAdjacentHTML("beforeend", ART.defs);
    drawTimer();
    // للطباعة: ارسمي كل الصور، وافتحي أسطر «ماذا لو؟» ثم أعيديها كما كانت
    let opened = [];
    window.addEventListener("beforeprint", () => {
      if (state.activeView !== "services" || !root) return;
      VIS.paintAll(root);
      opened = [...root.querySelectorAll(".case-iff details:not([open])")];
      opened.forEach((d) => { d.open = true; });
    });
    window.addEventListener("afterprint", () => { opened.forEach((d) => { d.open = false; }); opened = []; if (root) root.classList.remove("plan-only"); });
  }
  // بطاقات صغيرة للدرس وللصفحات الأخرى
  const cards = () => `<div class="svc-grid">${MAIN.map(card).join("")}</div>`;
  window.SERVICES_UI = { init, render, click, change, cards, amounts, fill, count: MAIN.length, plain, serviceHtml, figure, pic };
})();
