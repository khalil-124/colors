/* =====================================================================
   أكاديمية علم ألوان الشعر — محرك اللون ومختبر «شو بصير لو؟» وقارئ الرموز
   1) محرك لون: درجة + دفء مكشوف + انعكاس = لون تقريبي للعرض
   2) whatIf(): نوع الشعر + المنتج + طريقة التنفيذ = النتيجة وسببها وإصلاحها
   3) readCode(): يقرأ رموز الأرقام والحروف حسب نظام الماركة
   نموذج تعليمي مبسّط بقواعد ثابتة، وليس توقعاً دقيقاً لشعر حقيقي.
   يُحمَّل بعد lab-data.js و visuals.js
   ===================================================================== */
(function () {
  "use strict";
  const LAB = window.LAB_DATA, VIS = window.VISUALS;
  if (!LAB || !VIS) return;

  /* ==================== 1) محرك اللون ==================== */
  const LV = VIS.colors.LV, UT = VIS.colors.UT;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
  const luma = (c) => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
  const toHex = (c) => "#" + c.map((x) => clamp(Math.round(x), 0, 255).toString(16).padStart(2, "0")).join("");

  // R أحمر، O برتقالي، Y أصفر، G أخضر، B أزرق، V بنفسجي
  const PIG = { R: [170, 38, 42], O: [208, 96, 34], Y: [228, 178, 60], G: [122, 146, 78], B: [104, 122, 142], V: [134, 134, 172] };
  const FORCE = { R: 0.85, O: 0.85, Y: 0.72, G: 0.8, B: 0.55, V: 0.5 };
  const WARM = [null, { R: 1 }, { R: 1 }, { R: 1 }, { R: 1 }, { R: 0.5, O: 0.5 }, { O: 1 }, { O: 0.65, Y: 0.35 }, { Y: 0.9 }, { Y: 0.65 }, { Y: 0.4 }];

  LAB.tones = {
    "0": { label: "طبيعي", pig: {} },
    "1": { label: "رمادي (أساسه أزرق)", pig: { B: 1 }, cool: true },
    "11": { label: "رمادي مضاعف (أزرق أقوى)", pig: { B: 1.5 }, cool: true },
    "2": { label: "لؤلؤي (أساسه بنفسجي)", pig: { V: 1 }, cool: true },
    "21": { label: "لؤلؤي رمادي", pig: { V: 0.8, B: 0.25 }, cool: true },
    "12": { label: "رمادي لؤلؤي", pig: { B: 0.65, V: 0.4 }, cool: true },
    "23": { label: "بيج", pig: { V: 0.45, Y: 0.3 } },
    "3": { label: "ذهبي", pig: { Y: 1 }, warm: true },
    "4": { label: "نحاسي", pig: { O: 1 }, warm: true },
    "5": { label: "ماهوجني", pig: { R: 0.65, V: 0.4 }, warm: true },
    "6": { label: "أحمر", pig: { R: 1 }, warm: true },
    "7": { label: "مات (أساسه أخضر)", pig: { G: 1 }, cool: true }
  };

  function relight(p, target) {
    const k = clamp(target / luma(p), 0.35, 1.45);
    return p.map((x) => Math.min(255, x * k));
  }

  /* يحسب اللون بعد أن يلغي الانعكاس الدفءَ المقابل له، ويعيد ما بقي من كل لون.
     level: عمق النتيجة. warmLevel: درجة الشعر التي يأتي منها الدفء، لأن الدفء من الشعر لا من الصبغة. */
  function blend(level, exposure, tone, power, warmLevel = level) {
    const L = clamp(level, 1, 10), W = clamp(warmLevel, 1, 10), w = { R: 0, O: 0, Y: 0 }, t = { R: 0, O: 0, Y: 0, G: 0, B: 0, V: 0 };
    Object.entries(WARM[W]).forEach(([k, v]) => { w[k] = v * exposure; });
    Object.entries((LAB.tones[tone] || LAB.tones["0"]).pig).forEach(([k, v]) => { t[k] = v * power; });
    const total = w.R + w.O + w.Y;
    const cancel = (cool, warm, rate) => { const c = Math.min(t[cool] * rate, w[warm]); w[warm] -= c; t[cool] -= c / rate; };
    cancel("G", "R", 1); cancel("B", "O", 1); cancel("V", "Y", 1); cancel("B", "R", 0.35); cancel("V", "O", 0.3);
    // أزرق زائد فوق أصفر باقٍ = أخضر
    const g = Math.min(t.B, w.Y);
    t.B -= g; w.Y -= g; t.G += g * 1.25;
    const hidden = Math.min(g * 1.25, 0.2); // أساس الصبغة البني يخفي الخضرة القليلة عن العين
    const left = w.R + w.O + w.Y;
    let c = mix(LV[L], W === L ? UT[L] : relight(UT[W], luma(UT[L])), total ? (left / total) * exposure : 0);
    ["Y", "O", "R", "V", "B", "G"].forEach((k) => { const v = k === "G" ? t.G - hidden : t[k]; if (v > 0.02) c = mix(c, relight(PIG[k], luma(LV[L]) * 1.03), Math.min(1, v) * FORCE[k]); });
    return { rgb: c, warm: left, green: t.G, cool: t.B + t.V, violet: t.V };
  }

  /* رنساج فوق شعر مسحوب. الأغمق من الشعر يغطي جزءاً من الدفء، والأفتح منه فيه لون قليل فلا يكفي. */
  const cover = (hair, dye) => Math.max(0.1, 1 - 0.2 * Math.max(0, hair - dye));
  const reach = (hair, dye) => [1, 0.35, 0.12][Math.max(0, dye - hair)] || 0.05;

  /* لون الهدف «كما على كتالوج الألوان»: درجة + انعكاس بعد تعديل صحيح */
  LAB.shade = (level, tone) => toHex(blend(level, (LAB.tones[tone] || {}).cool ? 0 : 0.22, tone, 0.8).rgb);
  LAB.toneOf = (code) => {
    const m = String(code).match(/\.(\d{1,2})/);
    if (!m) return "0";
    return LAB.tones[m[1]] ? m[1] : m[1][0];
  };

  // look:جذر.منتصف.طرف.لون الشيب.نسبة الشيب.تلف.حزام تحت الجذر
  const look = (root, mid, end, o) => "look:" + [root, mid, end, (o && o.grey) || "#e9e6e1", (o && o.greyPct) || 0, o && o.broken ? 1 : 0, (o && o.band) || ""].join(".");
  LAB.solidLook = (hex) => look(hex, hex, hex);

  /* ==================== 2) شو بصير لو؟ ==================== */
  LAB.whatIfFields = {
    hair: ["نوع الشعر", [["virgin", "بكر (لم يُصبغ أبداً)"], ["dyed", "مصبوغ بصبغة دائمة"], ["bleached", "مسحوب اللون ولم يُعدّل بعد"], ["grey", "فيه شيب كثير (نصف الشعر)"], ["henna", "عليه حناء لا أعرف تركيبها"]]],
    porosity: ["المسامية", [["mid", "متوسطة"], ["high", "عالية: يشرب الماء فوراً"]]],
    condition: ["قوة الشعرة", [["ok", "تتمدد وترجع"], ["gummy", "تتمدد كالعلكة"]]],
    product: ["نوع المنتج", [["temp", "صبغة مؤقتة (سبراي، ماسك)"], ["semi", "شبه دائمة (لون مباشر)"], ["demi", "نصف دائمة (رنساج)"], ["permanent", "صبغة دائمة"], ["bleach", "بودرة سحب اللون"]]],
    time: ["الوقت", [["short", "أقصر من النشرة"], ["right", "حسب النشرة"], ["long", "أطول من النشرة"]]]
  };
  LAB.whatIfDevs = { temp: [0], semi: [0], demi: [5, 10, 20], permanent: [10, 20, 30, 40], bleach: [10, 20, 30, 40] };
  LAB.whatIfDefault = { hair: "bleached", level: 9, natural: 4, porosity: "mid", condition: "ok", product: "demi", dyeLevel: 9, tone: "1", dev: 10, time: "right" };
  LAB.whatIfPresets = [
    ["أزرق فوق أصفر", { hair: "bleached", level: 9, product: "demi", dyeLevel: 9, tone: "1", dev: 10 }],
    ["‎.11 فوق برتقالي", { hair: "bleached", level: 6, product: "demi", dyeLevel: 6, tone: "11", dev: 10 }],
    ["‎.11 فوق أصفر", { hair: "bleached", level: 8, product: "demi", dyeLevel: 8, tone: "11", dev: 10 }],
    ["بنفسجي فوق أصفر", { hair: "bleached", level: 9, product: "demi", dyeLevel: 9, tone: "2", dev: 10 }],
    ["صبغة فاتحة فوق صبغة غامقة", { hair: "dyed", level: 3, product: "permanent", dyeLevel: 8, tone: "0", dev: 30 }],
    ["بني بارد فوق بلاتيني", { hair: "bleached", level: 10, product: "demi", dyeLevel: 5, tone: "1", dev: 10 }],
    ["نحاسي وحده فوق الشيب", { hair: "grey", level: 5, product: "permanent", dyeLevel: 6, tone: "4", dev: 20 }],
    ["بودرة سحب على شعر بكر", { hair: "virgin", level: 4, product: "bleach", dev: 20 }],
    ["سحب مرة ثانية فوق المسحوب", { hair: "bleached", level: 8, product: "bleach", dev: 30 }],
    ["سحب فوق حناء مجهولة", { hair: "henna", level: 4, product: "bleach", dev: 20 }]
  ];

  const LOOKNAME = (level) => LAB.levels[clamp(Math.round(level), 1, 10) - 1].nameAr;
  const RAW = ["", "أحمر داكن جداً", "أحمر داكن جداً", "أحمر داكن", "أحمر", "أحمر برتقالي", "برتقالي", "برتقالي مصفرّ", "أصفر ذهبي", "أصفر فاتح", "أصفر شاحب"];
  const FIXTONE = ["", "7", "7", "7", "7", "1", "1", "12", "2", "2", "2"];

  function startLook(a) {
    const L = a.level, nat = LV[a.natural];
    if (a.hair === "bleached") { const c = toHex(blend(L, 1, "0", 0).rgb); return { rgb: blend(L, 1, "0", 0).rgb, spec: look(c, c, c, { broken: a.condition === "gummy" }), name: `مسحوب: ${RAW[L]}` }; }
    if (a.hair === "henna") { const c = blend(L, 0.3, "4", 0.8).rgb; return { rgb: c, spec: look(toHex(nat), toHex(c), toHex(c), { broken: a.condition === "gummy" }), name: "حناء" }; }
    const c = LV[L], h = toHex(c);
    return {
      rgb: c, name: `${{ virgin: "بكر", dyed: "مصبوغ", grey: "مع شيب" }[a.hair]}: درجة ${L}`,
      spec: look(a.hair === "dyed" ? toHex(nat) : h, h, h, { greyPct: a.hair === "grey" ? 50 : 0, broken: a.condition === "gummy" })
    };
  }

  LAB.whatIf = function (input) {
    const a = { ...LAB.whatIfDefault, ...input };
    const devs = LAB.whatIfDevs[a.product];
    if (!devs.includes(a.dev)) a.dev = devs[Math.min(1, devs.length - 1)];
    if (a.hair === "virgin" || a.hair === "grey") a.natural = a.level;
    if (a.hair === "bleached") a.natural = Math.min(a.natural, a.level);
    const L = a.level, D = a.dyeLevel, T = LAB.tones[a.tone], before = startLook(a);
    const prefix = `${D}.${a.tone}`;
    const why = [], fix = [], warn = [];
    let status = "good", title = "", lesson = "mod-4", next = null, broken = a.condition === "gummy";
    let root = before.rgb, mid = before.rgb, end = before.rgb, grey = null, greyPct = a.hair === "grey" ? 50 : 0, result = "", hold = 1;
    if (a.hair === "dyed" || a.hair === "henna") root = LV[a.natural];
    const all = (c) => { root = mid = end = c; };
    const timeP = { short: 0.55, right: 1, long: 1.3 }[a.time] * (a.porosity === "high" ? 1.25 : 1);

    const stop = (t, w, f, les) => {
      status = "stop"; title = t; why.push(...w); fix.push(...f); lesson = les; broken = true; result = "لا تنفّذي"; hold = 1;
    };

    if (a.hair === "henna" && a.dev > 0) {
      stop("توقّفي: قد يسخن الشعر ويتقصف",
        ["بعض أنواع الحناء والصبغات العشبية فيها أملاح معدنية.", "هذه الأملاح قد تتفاعل بعنف مع الأوكسجين، فترتفع الحرارة ويتلف الشعر.", "الحناء النقية تختلف، لكنكِ لا تعرفين التركيب، فنفترض الأسوأ."],
        ["اعملي اختبار الأملاح المعدنية على خصلة مقصوصة.", "إذا سخنت أو فارت: لا أوكسجين على هذا الشعر، والحل قص الجزء المعالج."], "mod-diagnosis");
    } else if (a.condition === "gummy" && (a.product === "bleach" || a.product === "permanent")) {
      stop("توقّفي: الشعر سيتقطع",
        ["الشعرة التي تتمدد كالعلكة فقدت بنيتها الداخلية.", "أي أوكسجين جديد يضعفها أكثر، وقد تنقطع في يدكِ عند الشطف."],
        ["أوقفي التفتيح والصبغ الدائم.", "قصّي الجزء المطاطي، ورطّبي، وأعيدي الفحص بعد أسابيع.", "إن أردتِ لوناً الآن: لون مباشر بلا أوكسجين فقط."], "mod-diagnosis");
    } else if (a.product === "bleach") bleach();
    else if (a.product === "temp" || a.product === "semi") direct();
    else deposit();

    /* ---------- بودرة السحب ---------- */
    function bleach() {
      lesson = "mod-5";
      const base = { 10: 2.5, 20: 4, 30: 5, 40: 5.5 }[a.dev] * { short: 0.5, right: 1, long: 1.2 }[a.time];
      const lift = Math.max(1, Math.round(base - (a.hair === "dyed" ? 1.5 : 0) + (a.porosity === "high" ? 0.5 : 0)));
      const X = clamp(L + lift, 1, 10), raw = (n) => blend(clamp(n, 1, 10), 1, "0", 0).rgb;
      root = mid = end = raw(X);
      result = `درجة ${X}: ${RAW[X]}`;
      hold = 1;
      why.push(`البودرة تنزع اللون ولا تضيف لوناً. رفعت الشعر من ${L} إلى نحو ${X}، فظهر الدفء المخفي: ${RAW[X]}.`);
      if (a.hair === "dyed") {
        end = raw(X - 1); mid = raw(X); root = raw(Math.min(10, a.natural + lift + 1));
        why.push("الصبغة القديمة لا تخرج بالتساوي، والجذر الطبيعي أسرع، فتظهر مناطق مختلفة.");
      }
      if (a.hair === "grey") { greyPct = 50; grey = toHex(raw(10)); why.push("الشيب بلا صبغة أصلاً، فيصبح أصفر شاحباً جداً بين باقي الشعر."); }
      status = "warn"; title = `هذه منتصف الطريق: ${RAW[X]}، وليست النهاية`;
      fix.push(`الخطوة التالية رنساج بانعكاس يعدّل ${X >= 8 ? "الأصفر: بنفسجي" : X >= 6 ? "البرتقالي: أزرق" : "الأحمر: أخضر"}.`);
      if (X < 8) fix.push("تريدين أفتح؟ جلسة ثانية بعد أسابيع، وبعد فحص المطاطية.");
      next = { label: "جرّبي الرنساج على هذه النتيجة ←", set: { hair: "bleached", level: X, natural: a.natural, product: "demi", dyeLevel: X, tone: FIXTONE[X], dev: 10, time: "right" } };
      if (a.hair === "bleached") {
        status = "bad"; broken = true; title = "أفتح قليلاً، لكن الشعر يتقصف";
        why.unshift("هذا الشعر سُحب من قبل. كل سحب جديد فوقه يأخذ من قوته، والأطراف أول ما ينقطع.");
        fix.unshift("اسحبي النمو الجديد فقط، واعزلي الشعر المسحوب بالبلسم والفويل.");
        next = null;
      }
      if (a.time === "long") {
        status = "bad"; broken = true; title = "تجاوز الوقت: تلف، واحتمال حرق في الفروة";
        why.push("بعد الوقت الأقصى يستمر تلف الشعرة، ولا يعوّضه لون أفتح.");
        fix.unshift("لا تتجاوزي الوقت المكتوب في النشرة أبداً. لم تصلي للدرجة؟ اشطفي وأجّلي.");
        next = null;
      }
      if (a.dev >= 30) {
        warn.push(a.dev === 40 ? "أوكسجين 40 مع البودرة ممنوع هنا: خطر حرق وتقصف." : "أوكسجين 30 مع البودرة لا يلامس الفروة أبداً.");
        if (a.dev === 40) { status = "bad"; broken = true; title = "سحب سريع، لكن بخطر حرق وتقصف"; fix.unshift("استخدمي 20 Vol كحد أقصى على الفروة. البطيء أكثر أماناً."); next = null; }
      }
    }

    /* ---------- مؤقتة وشبه دائمة: بلا أوكسجين ---------- */
    function direct() {
      const temp = a.product === "temp", light = L >= 7;
      const p = (light ? 0.75 : 0.18) * (temp ? 0.7 : 1) * Math.min(1.15, timeP);
      const raw = a.hair === "bleached";
      hold = temp ? 0.02 : 0.35;
      let c;
      if (D < L) c = mix(before.rgb, blend(D, raw ? cover(L, D) : 0.1, a.tone, 1, L).rgb, p);
      else c = blend(L, raw ? 1 : 0.1, a.tone, p).rgb;
      if (a.hair === "henna") c = mix(before.rgb, c, 0.3);
      mid = end = c;
      root = a.hair === "dyed" || a.hair === "henna" ? mix(LV[a.natural], blend(a.natural, 0.1, a.tone, 1).rgb, 0.15) : c;
      if (a.hair === "grey") { grey = toHex(mix([233, 230, 225], blend(Math.max(D, 7), 0.1, a.tone, 1).rgb, temp ? 0.4 : 0.6)); }
      const life = temp ? "غسلة أو غسلتين" : "غسلات قليلة إلى أسابيع";
      why.push(temp ? "الصبغة المؤقتة تجلس على سطح الشعرة فقط." : "اللون المباشر يدخل بين الحراشف، بلا أوكسجين ولا تفتيح.");
      if (D > L) {
        status = "bad"; title = "لن يفتح الشعر"; result = `يبقى درجة ${L}`;
        why.push(`طلبتِ درجة ${D} والشعر ${L}. لا يوجد أوكسجين، فلا يوجد تفتيح.`);
        fix.push("للتفتيح تحتاجين صبغة دائمة على شعر بكر، أو سحب لون.");
      } else if (!light) {
        status = "warn"; title = "بالكاد سترين فرقاً"; result = `درجة ${L} مع لمعة خفيفة`;
        why.push("الأصباغ الشفافة لا تظهر على شعر غامق، مثل قلم تلوين فوق ورقة بنية.");
        fix.push("استخدميها للّمعان فقط، أو اختاري نوعاً آخر.");
      } else {
        title = "لون واضح يزول مع الغسيل"; result = `${LOOKNAME(Math.min(D, L))} ${T.label.split(" (")[0]}`;
        why.push(`على شعر فاتح يظهر اللون، ويبهت خلال ${life}.`);
        fix.push("تجربة جيدة قبل الالتزام بلون دائم.");
        toneCheck(raw ? cover(L, D) : 0.1, raw ? Math.min(D, L) : L, p, L);
      }
      if (a.porosity === "high" && light) { warn.push("الشعر المسامي قد يحتفظ بأثر من اللون أطول من المتوقع."); hold = Math.max(hold, 0.3); }
      if (a.hair === "grey") why.push("الشيب يتلوّن تلويناً خفيفاً، ولا يتغطى.");
    }

    /* يراجع ما بقي بعد التعديل: أخضر أو دفء أو برودة زائدة */
    function toneCheck(exposure, X, p, W = X) {
      const r = blend(X, exposure, a.tone, p, W), blueTone = (T.pig.B || 0) >= 0.6;
      if (blueTone && X < W && W >= 8 && r.green >= 0.38) {
        status = "warn"; title = "أغمق ومطفأ، ويميل إلى الأخضر"; lesson = "mod-ash"; result = `درجة ${X} باردة مخضرّة`;
        why.push(`الشعر عند درجة ${W} أصفر، والانعكاس ‎.${a.tone} أساسه أزرق. أزرق + أصفر = أخضر.`, `الدرجة ${X} أغمق من الشعر، فتغطي جزءاً من الأخضر ولا تلغيه.`);
        fix.push("للأصفر استخدمي البنفسجي (.2) بدرجة الشعر نفسها.", "تريدين لوناً أغمق؟ اختاري انعكاساً فيه دفء قليل، وجرّبي على خصلة.");
        next = { label: "جرّبي البنفسجي بدلاً منه ←", set: { tone: "2", dyeLevel: W } };
      } else if (r.green > 0.6 && a.tone !== "7") {
        status = "bad"; title = "طلع أخضر!"; lesson = "mod-3"; result = `درجة ${X} مخضرّة`;
        why.push(`الشعر عند درجة ${W} أصفر، والانعكاس ‎.${a.tone} أساسه أزرق. أزرق + أصفر = أخضر.`);
        fix.push("أضيفي لمسة حمراء خفيفة (وردي أو خوخي) لأن الأحمر يلغي الأخضر.", "المرة القادمة: للأصفر استخدمي البنفسجي (.2).");
        next = { label: "جرّبي البنفسجي بدلاً منه ←", set: { tone: "2" } };
      } else if (a.tone === "7" && r.green > 0.35 && X >= 6) {
        status = "bad"; title = "لون زيتوني مخضرّ"; lesson = "mod-3"; result = `درجة ${X} زيتونية`;
        why.push("الأخضر يعدّل الأحمر فقط. هنا لا يوجد أحمر يلغيه، فبقي أخضر.");
        fix.push("استخدمي الأخضر في الدرجات 1–5 عندما يظهر احمرار.");
      } else if (exposure > 0.6 && !T.warm && r.warm > 0.45) {
        status = "warn"; title = `بقي ${RAW[W]}`; lesson = "mod-3"; result = `درجة ${X} مع دفء واضح`;
        const need = FIXTONE[W];
        why.push(a.tone === "0" ? "الطبيعي لا يلغي الدفء، بل يخففه قليلاً." : a.time === "short" ? "الوقت القصير لم يكفِ ليكمل المعدّل عمله." : a.tone === need ? "كمية المعدّل أقل من الدفء الموجود." : "هذا الانعكاس ليس مقابل اللون الظاهر على عجلة الألوان.");
        fix.push(`المقابل الصحيح هنا: ‎.${need} ${LAB.tones[need].label}.`);
        if (a.tone !== need) next = { label: "جرّبي المعدّل الصحيح ←", set: { tone: need, time: "right" } };
      } else if (r.cool > 0.75 && X >= 8) {
        status = "warn"; title = r.violet > 0.4 ? "مسحة بنفسجية زائدة" : "رمادي مطفأ زيادة"; lesson = "mod-6"; result = `درجة ${X} باردة جداً`;
        why.push("كمية اللون البارد أكبر من الأصفر الموجود، فظهر البارد نفسه.");
        fix.push("غسلة أو غسلتان بشامبو منقّي تخففانه.", "راقبي كل دقيقتين، واشطفي قبل أن يغمق.");
      } else if (blueTone && r.green > 0.3) {
        warn.push("في الشعر قليل من الأصفر، والأزرق فوقه قد يعطي خضرة خفيفة. جرّبي على خصلة.");
      }
      return r;
    }

    /* ---------- نصف دائمة ودائمة ---------- */
    function deposit() {
      const demi = a.product === "demi", raw = a.hair === "bleached";
      const maxLift = demi ? 0 : Math.max(0, { 10: 0, 20: 2, 30: 3, 40: 4 }[a.dev] - (a.time === "short" ? 1 : 0));
      const wanted = D - L;
      hold = demi ? 0.6 : 0.82;
      const p = (demi ? 1 : 1.05) * timeP;

      if (wanted > 0 && (a.hair === "dyed" || a.hair === "henna")) {
        const lift = clamp(D - a.natural, 0, maxLift), X = a.natural + lift;
        root = blend(X, lift ? 0.4 + 0.12 * lift : 0.12, a.tone, p * 0.6).rgb;
        mid = end = mix(before.rgb, blend(L, 0.15, a.tone, 1).rgb, 0.25);
        status = "bad"; title = lift ? "الجذور فتحت، والباقي بقي غامقاً" : "لا شيء يُذكر تغيّر";
        result = lift ? `جذور ${X}، وأطراف ${L}` : `يبقى درجة ${L}`; lesson = "mod-4";
        why.push("الصبغة لا تفتّح صبغة: الأوكسجين هنا يفتّح الصباغ الطبيعي في الجذور الجديدة فقط.", "اللون الصناعي القديم يبقى مكانه مهما كان رقم الصبغة الجديدة فاتحاً.");
        fix.push("للأطراف: مزيل لون أو سحب متدرج، ثم رنساج.", "للجذور الآن: ارجعي إلى لون قريب من الأطراف حتى يختفي الفرق.");
        next = { label: "جرّبي سحب اللون بدلاً منها ←", set: { product: "bleach", dev: 20, time: "right" } };
        return;
      }
      if (wanted > 0 && (demi || raw)) {
        const r = blend(L, raw ? 1 : 0.12, a.tone, p * reach(L, D)); all(r.rgb);
        const stillWarm = raw && !T.warm && r.warm > 0.45;
        status = "warn"; title = stillWarm ? `لم يفتح، وبقي ${RAW[L]}` : "تغيّر اللون، ولم يفتح"; result = `يبقى درجة ${L}`; lesson = raw && T.cool ? "mod-ash" : "mod-6";
        if (stillWarm) why.push(`صبغة درجة ${D} أفتح من الشعر، ولونها قليل، فلا يكفي لتهدئة دفء الدرجة ${L}.`);
        why.push(demi ? "النصف دائمة تضيف لوناً ولا ترفع الدرجة." : "الشعر المسحوب لم يبقَ فيه صباغ طبيعي كثير لتفتّحه الصبغة.", `الرقم ${D} على العلبة هدف، وليس وعداً.`);
        fix.push(`اختاري رقماً بدرجة الشعر الحالية (${L}) أو أغمق قليلاً.`, "تريدين أفتح؟ يلزم سحب لون إن كان الشعر سليماً.");
        next = { label: `جرّبي درجة ${L} ←`, set: { dyeLevel: L } };
        if (a.hair === "grey") grey = toHex(mix([233, 230, 225], blend(D, 0.1, a.tone, 1).rgb, 0.6));
        return;
      }
      if (wanted > 0) {
        const lift = Math.min(wanted, maxLift), X = L + lift, exposure = lift ? 0.3 + 0.13 * lift : 0.1;
        const r = blend(X, exposure, a.tone, p * 0.75); all(r.rgb);
        result = `درجة ${X}: ${LOOKNAME(X)}`;
        if (lift < wanted) {
          status = "warn"; title = `وقف عند ${X} ولم يصل إلى ${D}`;
          why.push(maxLift ? `أوكسجين ${a.dev} يرفع نحو ${maxLift} ${maxLift === 2 ? "درجتين" : "درجات"} على الأكثر في هذه الظروف، وأنتِ طلبتِ ${wanted}.` : `أوكسجين ${a.dev} يثبّت اللون ولا يفتّح تقريباً.`, "وكل تفتيح ناقص يترك دفئاً: أحمر أو برتقالي أو أصفر.");
          fix.push(wanted > 3 ? "أكثر من 3 درجات يحتاج سحب لون ثم رنساج." : "اختاري الأوكسجين المناسب لعدد الدرجات، حسب النشرة.");
          if (wanted > 3) next = { label: "جرّبي سحب اللون ←", set: { product: "bleach", dev: 20, time: "right" } };
        } else {
          title = "تفتيح ناجح بخطوة واحدة";
          why.push("الشعر البكر يستجيب: الأوكسجين يفتّح الصباغ الطبيعي، واللون الجديد يدخل مكانه.", exposure > 0.5 && !T.cool ? "يبقى دفء خفيف، وهذا طبيعي." : "الانعكاس يهدّئ الدفء الذي ظهر أثناء التفتيح.");
          fix.push("ضعي الجذور في الآخر، لأن حرارة الفروة تسرّعها.");
        }
        if (a.dev === 40) { status = status === "good" ? "warn" : status; warn.push("أوكسجين 40 قوي على الفروة. اتركيه للمختصات وللمنتجات التي تطلبه."); }
      } else {
        // تلوين بنفس الدرجة أو أغمق
        const hollow = raw && wanted <= -3 && !T.warm;
        const bare = (demi ? 1 : 0.85) * cover(L, D); // الدفء الباقي ظاهراً بعد التلوين
        const r = blend(D, raw && wanted > -3 ? bare : 0.1, a.tone, p, L); all(r.rgb);
        result = `درجة ${D}: ${LOOKNAME(D)}`;
        title = wanted === 0 ? "لون موحّد ولامع" : "تغميق ناجح";
        why.push(wanted === 0 ? "الدرجة نفسها: نضيف الانعكاس فقط، وهذا ألطف عمل على الشعر." : "التغميق إضافة لون فقط، ولا يحتاج أوكسجين قوياً.");
        fix.push("اختمي ببلسم أو ماسك حمضي، واغسلي بشامبو لطيف.");
        if (hollow) {
          const mud = mix(LV[D], [104, 106, 74], 0.6); all(mud); hold = 0.3;
          status = "bad"; title = "بني باهت مخضرّ، ويبهت بسرعة"; lesson = "mod-6"; result = `درجة ${D} باهتة`;
          why.splice(0, why.length, "السحب أخذ الأصباغ الدافئة من الشعر، فصار فارغاً.", "اللون البارد وحده لا يجد دفئاً يسنده، فيظهر أخضر أو رمادياً ويهرب مع الغسيل.");
          fix.splice(0, fix.length, "عبّئي الشعر أولاً بلون دافئ (ذهبي أو نحاسي)، ثم ضعي البني.", "وإذا حصل الآن: لمسة نحاسية خفيفة تعيد التوازن.");
          next = { label: "جرّبي التعبئة بالنحاسي أولاً ←", set: { tone: "4", dyeLevel: Math.min(8, D + 1) } };
        } else if (raw) {
          if (wanted <= -3) { title = "تعبئة دافئة: أساس صحيح للبني"; why.splice(0, why.length, "أعدتِ الدفء الذي أخذه السحب، والبني سيثبت فوقه."); fix.unshift("الخطوة التالية: البني المطلوب فوق هذه التعبئة."); lesson = "mod-6"; }
          else {
            toneCheck(bare, D, p, L);
            if (status !== "good") { why.shift(); fix.shift(); } // لا نمدح نتيجة خاطئة
            if (status === "good") { title = T.warm ? "لون دافئ مشرق" : "رنساج ناجح: اختفى الصفار"; if (!T.warm && D <= 7) title = r.warm > 0.2 ? "تحسّن واضح: خفّ الدفء كثيراً" : "رنساج ناجح: اختفى الدفء المزعج"; if (T.cool && (T.pig.B || 0) >= 0.6 && r.green > 0.3) title = `هدأ ${L >= 8 ? "الأصفر" : "البرتقالي"}، وقد تظهر خضرة خفيفة`; why.unshift(T.warm ? "أضفتِ دفئاً فوق دفء، فزاد إشراقه." : "الانعكاس هو المقابل الصحيح للّون الظاهر، فألغاه."); lesson = a.tone === "11" ? "mod-ash" : "mod-3"; }
          }
          if (a.dev >= 20) { warn.push(`أوكسجين ${a.dev} أقوى من اللازم فوق شعر مسحوب: 5–10 تكفي.`); if (a.dev >= 30) { broken = true; if (status === "good") status = "warn"; } }
        }
      }

      if (a.hair === "grey") {
        lesson = "mod-6";
        if (demi) {
          grey = toHex(mix([233, 230, 225], blend(D, 0.1, a.tone, 1).rgb, 0.6));
          if (status === "good") { status = "warn"; title = "الشيب اندمج، ولم يختفِ"; }
          why.push("النصف دائمة تلوّن الشيب بشفافية، فيبدو كخصل أفتح."); fix.push("لتغطية كاملة: صبغة دائمة فيها أساس طبيعي مع 20 Vol.");
        } else if (a.tone !== "0") {
          grey = toHex(mix([238, 232, 222], blend(Math.min(10, D + 2), 0.3, a.tone, 1).rgb, 0.7));
          status = "warn"; title = "الشيب طلع لامعاً ومختلفاً";
          why.push("الشيب بلا صباغ طبيعي. الانعكاس وحده يظهر عليه أفتح وأقوى من باقي الشعر.");
          fix.unshift("اخلطي الأساس الطبيعي (.0) مع لونكِ: النصف عند 50% شيب.");
          next = { label: "جرّبي الطبيعي ‎.0 ←", set: { tone: "0", dev: 20, time: "right" } };
        } else if (a.dev < 20 || a.time === "short") {
          grey = toHex(mix([233, 230, 225], root, 0.65)); status = "warn"; title = "تغطية ناقصة للشيب";
          why.push("الشيب عنيد: يحتاج 20 Vol والوقت كاملاً ليدخل اللون."); fix.unshift("استخدمي 20 Vol وأكملي الوقت المكتوب.");
          next = { label: "جرّبي 20 Vol والوقت الكامل ←", set: { dev: 20, time: "right" } };
        } else { grey = toHex(mix(root, [150, 130, 110], 0.08)); if (status === "good") title = "تغطية كاملة للشيب"; why.push("الأساس الطبيعي مع 20 Vol والوقت الكامل يعطي الشيب لوناً كثيفاً."); }
      }
      if (a.time === "short" && status === "good") { status = "warn"; title = "لون خفيف وغير ثابت"; hold *= 0.6; why.push("الوقت القصير لا يكفي ليكتمل اللون داخل الشعرة."); fix.unshift("أكملي الوقت المكتوب في النشرة."); }
      if (a.time === "long" && !demi) warn.push("الوقت الزائد لا يعطي لوناً أفضل، بل جفافاً أكثر.");
      if (a.porosity === "high") {
        end = mix(end, blend(Math.max(1, D - 1), 0.1, a.tone, 1.2).rgb, 0.55);
        warn.push("الأطراف المسامية شربت اللون فصارت أغمق. ابدئي بها متأخرة وراقبيها كل دقيقتين."); hold *= 0.7;
      }
    }

    const opt = { grey, greyPct, broken };
    const after = look(toHex(root), toHex(mid), toHex(end), opt);
    // بعد نحو شهرين: نمو 2 سم بالجذر الأصلي وبهتان اللون نحو ما تحته
    const under = a.product === "bleach" ? null : a.hair === "bleached" ? before.rgb : a.hair === "dyed" || a.hair === "henna" ? before.rgb : mix(LV[clamp(Math.max(L, D), 1, 10)], UT[clamp(Math.max(L, D), 1, 10)], 0.3);
    const fade = (c) => (under ? mix(under, c, hold) : c);
    const later = status === "stop" ? null : look(toHex(LV[a.natural]), toHex(fade(mid)), toHex(fade(end)), {
      band: a.hair === "dyed" || a.hair === "henna" ? toHex(root) : "", // الجذر الذي صُبغ ينزل مع النمو فيصبح حزاماً
      greyPct, broken, grey: grey && (a.product === "temp" || a.product === "semi") ? "#e9e6e1" : grey
    });
    const laterText = a.product === "temp" ? "رجع الشعر كما كان تقريباً." : a.product === "semi" ? "بهت معظم اللون، والجذور طبيعية." : a.product === "bleach" ? "الجذور نمت غامقة، والمسحوب لا يرجع وحده." : a.hair === "dyed" && title.startsWith("الجذور فتحت") ? "نمت جذور جديدة، فصار الجزء الفاتح حزاماً." : hold < 0.5 ? "بهت كثيراً، والجذور ظهرت." : a.product === "demi" ? "بهت تدريجياً، والجذور ظهرت بلطف." : "اللون ثابت مع بهتان بسيط، وظهرت الجذور.";
    return { input: a, status, title, result, why, fix, warn, lesson, next, before: before.spec, beforeName: before.name, after, later, laterText, code: a.product === "bleach" ? "" : prefix };
  };

  /* ==================== 3) قارئ الرموز: أرقام وحروف ==================== */
  const tone = (name, temp, key, role) => ({ name, temp, key, role });
  LAB.codeSystems = {
    dot: {
      label: "نقطة: 7.1 (L'Oréal، Alfaparf)", sign: ".",
      tones: {
        0: tone("طبيعي", "محايد", "0", "أساس متوازن، ومهم لتغطية الشيب."), 1: tone("رمادي (أزرق)", "بارد", "1", "يعدّل البرتقالي."), 2: tone("لؤلؤي (بنفسجي)", "بارد", "2", "يعدّل الأصفر."),
        3: tone("ذهبي", "دافئ", "3", "يضيف دفئاً ولمعاناً."), 4: tone("نحاسي", "دافئ", "4", "برتقالي مشرق."), 5: tone("ماهوجني (أحمر بنفسجي)", "دافئ", "5", "عمق عنّابي."), 6: tone("أحمر", "دافئ", "6", "أحمر صريح."),
        7: tone("مات (أخضر)", "بارد", "7", "يعدّل الأحمر. راجعي الكتالوج، فمعناه يختلف بين الماركات."), 8: tone("موكا أو لؤلؤي", "حسب الماركة", "23", "موكا عند L'Oréal، ولؤلؤي عند Alfaparf.")
      }
    },
    slash: {
      label: "شرطة مائلة: 7/1 (Wella)", sign: "/",
      tones: {
        0: tone("طبيعي", "محايد", "0", "أساس متوازن."), 1: tone("رمادي", "بارد", "1", "يعدّل البرتقالي."), 2: tone("مات (أخضر)", "بارد", "7", "يعدّل الأحمر. انتبهي: ليس بنفسجياً كما في نظام النقطة."), 3: tone("ذهبي", "دافئ", "3", "يضيف دفئاً."), 4: tone("أحمر", "دافئ", "6", "أحمر، وليس نحاسياً كما في نظام النقطة."),
        5: tone("ماهوجني", "دافئ", "5", "عمق عنّابي."), 6: tone("بنفسجي", "بارد", "2", "يعدّل الأصفر."), 7: tone("بني", "دافئ", "23", "عمق بني طبيعي."), 8: tone("لؤلؤي (أزرق)", "بارد", "1", "برودة مزرقّة."), 9: tone("سندريه (بنفسجي ناعم)", "بارد", "21", "برودة ناعمة للأشقر.")
      }
    },
    dash: {
      label: "شرطة: 7-1 (Schwarzkopf Igora)", sign: "-",
      tones: {
        0: tone("طبيعي", "محايد", "0", "أساس متوازن."), 1: tone("سندريه", "بارد", "21", "برودة ناعمة."), 2: tone("رمادي", "بارد", "1", "يعدّل البرتقالي. الرمادي هنا رقمه 2 وليس 1."), 3: tone("مات (أخضر)", "بارد", "7", "يعدّل الأحمر. ليس ذهبياً كما في نظام النقطة."), 4: tone("بيج", "دافئ ناعم", "23", "بيج هادئ، وليس نحاسياً."),
        5: tone("ذهبي", "دافئ", "3", "يضيف دفئاً."), 6: tone("شوكولاتة", "دافئ", "23", "بني غني."), 7: tone("نحاسي", "دافئ", "4", "برتقالي مشرق."), 8: tone("أحمر", "دافئ", "6", "أحمر صريح."), 9: tone("بنفسجي", "بارد", "2", "يعدّل الأصفر.")
      }
    },
    letters: {
      label: "حروف: 7A (Goldwell، Matrix، Joico، Redken)", sign: "",
      tones: {
        N: tone("طبيعي (Natural)", "محايد", "0", "أساس متوازن. NN أقوى، للشيب العنيد."), A: tone("رمادي (Ash)", "بارد", "1", "يعدّل البرتقالي."), T: tone("تيتانيوم (Redken)", "بارد", "1", "رمادي بارد جداً عند Redken."), V: tone("بنفسجي (Violet)", "بارد", "2", "يعدّل الأصفر."), P: tone("لؤلؤي (Pearl)", "بارد", "21", "برودة ناعمة للأشقر."),
        G: tone("ذهبي (Gold)", "دافئ", "3", "يضيف دفئاً."), W: tone("دافئ (Warm)", "دافئ", "3", "دفء عام."), C: tone("نحاسي (Copper)", "دافئ", "4", "برتقالي مشرق."), K: tone("نحاسي (Goldwell)", "دافئ", "4", "نحاسي عند Goldwell."), R: tone("أحمر (Red)", "دافئ", "6", "أحمر صريح."),
        B: tone("بني أو بيج", "حسب الماركة", "23", "قد يعني بني أو بيج أو أزرق. لا تخمّني، افتحي الكتالوج."), M: tone("موكا (Mocha)", "حسب الماركة", "23", "بني هادئ عند Matrix."), J: tone("أخضر (Jade)", "بارد", "7", "يعدّل الأحمر عند Matrix.")
      }
    }
  };

  /* يقرأ 7.1 أو 7/1 أو 7-1 أو 7NA أو 09V، ويعيد null إن لم يعرفها */
  LAB.readCode = function (raw) {
    const s = String(raw || "").trim().toUpperCase().replace(/\s+/g, "").replace(/^0(\d)/, "$1").replace(/^9[.,]5-/, "9-").replace(",", ".");
    const m = s.match(/^(10|[1-9])(?:([./-])(\d)(\d)?|([A-Z])([A-Z])?)?$/);
    if (!m) return null;
    const system = m[5] ? "letters" : m[2] === "/" ? "slash" : m[2] === "-" ? "dash" : "dot";
    const primary = m[5] || m[3] || "0", secondary = m[6] || m[4] || "";
    const t = LAB.codeSystems[system].tones;
    if (!t[primary] || (secondary && !t[secondary])) return null;
    return { system, level: Number(m[1]), primary, secondary, formatted: m[1] + LAB.codeSystems[system].sign + primary + secondary };
  };
  LAB.codeShade = function (c) {
    const t = LAB.codeSystems[c.system].tones, twice = (k) => (c.secondary === c.primary && LAB.tones[k + k] ? k + k : k); // 7.11 أقوى من 7.1
    const rgb = (k) => { const h = LAB.shade(c.level, twice(t[k].key)); return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); };
    return toHex(c.secondary && c.secondary !== c.primary ? mix(rgb(c.primary), rgb(c.secondary), 0.3) : rgb(c.primary));
  };
})();
