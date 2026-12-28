/* =====================================================================
   أكاديمية علم ألوان الشعر — تدريب العين
   خمس مهارات. كل سؤال يُولَّد من جديد: صورة، وأربعة خيارات أو أقل، وشرح.
   منطق بلا واجهة؛ الواجهة في app.js. الألوان نفسها المستعملة في صور الدروس.
   ===================================================================== */
(function () {
  "use strict";
  const { LV, UT } = window.VISUALS.colors;
  const LAB = window.LAB_DATA;
  const hex = (c) => "#" + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
  const look = (c, grey = 0) => { const h = hex(c); return `look:${h}.${h}.${h}.#e9e6e1.${grey}.0`; };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const NAMES = [null, "أسود", "بني غامق جداً", "بني غامق", "بني متوسط", "بني فاتح", "أشقر غامق", "أشقر متوسط", "أشقر فاتح", "أشقر فاتح جداً", "أشقر شبه أبيض"];
  const RAW = [null, "", "", "أحمر غامق", "أحمر", "أحمر برتقالي", "برتقالي", "برتقالي أصفر", "أصفر قوي", "أصفر فاتح", "أصفر شاحب"];
  const RULER = { level: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => [String(n), look(LV[n])]), raw: [4, 5, 6, 7, 8, 9, 10].map((n) => [String(n), look(UT[n])]) };

  /* 1. قراءة الدرجة: الخيارات متباعدة أولاً، ثم متجاورة */
  function level(hard) {
    const gap = hard ? 1 : 2, n = 1 + Math.floor(Math.random() * 10), near = [];
    const pool = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((x) => Math.abs(x - n) >= gap)).sort((a, b) => (hard ? Math.abs(a - n) - Math.abs(b - n) : 0));
    for (const x of pool) if (near.length < 3 && near.every((y) => Math.abs(x - y) >= gap)) near.push(x);
    const opts = [n, ...near].sort((a, b) => a - b);
    return {
      key: "l" + n, img: look(LV[n]), alt: "شعر طبيعي للتخمين", ask: "كم درجة هذا الشعر؟", ruler: "level",
      options: opts.map((x) => ({ text: `${x}: ${NAMES[x]}`, ok: x === n, img: look(LV[x]), cap: `درجة ${x}` })),
      why: `هذه الدرجة ${n}، ${NAMES[n]}.${n > 1 && n < 10 ? ` قارنيها بجارتيها ${n - 1} و${n + 1} على المسطرة.` : ""}`
    };
  }

  /* 2. أشطف أم أنتظر؟ السلامة أولاً، ثم الوقت، ثم اللون */
  function stop(hard) {
    const target = pick([8, 9]), kind = pick(hard ? ["go", "done", "time", "weak", "go", "done"] : ["go", "done", "go", "done", "time"]);
    let n, min, back = true;
    if (kind === "go") { n = target - pick(hard ? [1, 2] : [2, 3]); min = pick([15, 20, 25]); }
    else if (kind === "done") { n = target; min = pick([20, 25, 30, 35]); }
    else if (kind === "time") { n = target - pick([1, 2]); min = 50; }
    else { n = target - pick([1, 2]); min = pick([20, 30]); back = false; }
    const right = kind === "go" ? 1 : kind === "done" ? 0 : 2;
    const why = {
      go: `اللون ${RAW[n]}، أي نحو ${n}، والهدف ${target}. الوقت يسمح والشعرة سليمة، فننتظر 5 دقائق ونفحص من جديد.`,
      done: `اللون ${RAW[n]}، أي نحو ${n}، وهذا هو الهدف. كل دقيقة زائدة تلف بلا فائدة.`,
      time: `اللون لم يصل، لكن الوقت وصل إلى حد النشرة. نشطف ونكمل في جلسة أخرى.`,
      weak: `الشعرة لم ترجع بعد الشد. نشطف حالاً مهما كان اللون.`
    }[kind];
    return {
      key: `s${kind}${n}${target}${min}`, img: look(UT[n]), alt: "شعر أثناء السحب", ask: "أشطف أم أنتظر؟", ruler: "raw",
      facts: [["الهدف", `درجة ${target}: ${RAW[target]}`], ["مرّ من الوقت", `${min} دقيقة، والحد في النشرة 50`], ["شد شعرة مبلولة", back ? "تتمدد وترجع" : "تتمدد ولا ترجع"]],
      options: ["أشطف: وصلت إلى الهدف", "أنتظر 5 دقائق، ثم أفحص", "أشطف: لم أصل، لكن يجب أن أتوقف"].map((text, i) => ({ text, ok: i === right })), why
    };
  }

  /* 3. أي رنساج؟ أولاً لون الرنساج، ثم رمزه */
  function toner(hard) {
    const n = pick(hard ? [6, 8, 9] : [3, 4, 6, 8, 9]);
    const fam = n <= 4 ? ["أخضر", "أحمر"] : n === 6 ? ["أزرق", "برتقالي"] : ["بنفسجي", "أصفر"];
    let options;
    if (hard) {
      const right = n === 6 ? "6.1" : n + ".2", wrong = n === 6 ? ["9.1", "6.2", "6.4"] : [n + ".1", "6.2", n + ".3"];
      options = shuffle([right, ...wrong]).map((text) => ({ text, ok: text === right, ltr: true }));
    } else options = shuffle(["أخضر", "أزرق", "بنفسجي", "نحاسي"]).map((text) => ({ text, ok: text === fam[0] }));
    const after = { "أخضر": "lock:toneRedFix", "أزرق": "lock:toneOrangeFix", "بنفسجي": "lock:toneYellowFix" }[fam[0]];
    return {
      key: "t" + n + (hard ? "h" : ""), img: look(UT[n]), alt: "شعر بعد السحب", ruler: "raw",
      ask: hard ? "أي رمز رنساج يهدّئ هذا اللون؟ (نظام النقطة)" : "أي لون يهدّئ هذا الشعر؟", options, result: [after, "بعد الرنساج"],
      why: `نرى ${fam[1]}، نحو الدرجة ${n}. ${fam[0]} يقابل ${fam[1]} على دائرة الألوان.${hard ? ` والرنساج بالدرجة نفسها: ${n}.` : n >= 8 ? " الأزرق هنا يعطي أخضر." : ""}`
    };
  }

  /* 4. ما الخطأ؟ أولاً الاسم، ثم السبب */
  const FAULTS = [
    ["head:hotroots", "جذور متوهجة", "وُضعت الخلطة على الجذور أولاً", "الجذور أفتح وأدفأ من باقي الشعر."],
    ["head:banding", "أحزمة وبقع", "مقاطع سميكة، أو خلطة فوق لون قديم", "خطوط أفقية بلون مختلف وسط الشعر."],
    ["head:demarcation", "خط فاصل حاد", "بداية أفقية واحدة بلا دمج", "الغامق ينتهي فجأة ويبدأ الفاتح."],
    ["lock:greenTrap", "لون مخضر", "رنساج أزرق فوق شعر أصفر", "أزرق مع أصفر يساوي أخضر."],
    ["lock:greyWrong", "شيب لم يتغطَّ", "لون بلا طبيعي .0", "خيوط شفافة لامعة بين شعر ملوّن."],
    ["lock:overtone", "أطراف رمادية", "رنساج طويل على أطراف مسامية", "الأطراف شربت اللون البارد أكثر من الباقي."],
    ["look:#e3c88f.#e3c88f.#e3c88f.#e9e6e1.0.1", "أطراف متقصفة", "سحب فوق شعر مسحوب من قبل", "أطوال غير متساوية وشعيرات مكسورة."]
  ];
  function fault(hard) {
    const f = pick(FAULTS), k = hard ? 2 : 1, rest = shuffle(FAULTS.filter((x) => x !== f)).slice(0, 3);
    return {
      key: "f" + f[1] + k, img: f[0], alt: "نتيجة فيها خطأ", ask: hard ? "ما السبب الأقرب لهذه النتيجة؟" : "ما الخطأ الذي ترينه؟",
      options: shuffle([f, ...rest]).map((x) => ({ text: x[k], ok: x === f, img: x[0], cap: x[1] })),
      why: `${f[1]}: ${f[3]} السبب الأقرب: ${f[2]}.`
    };
  }

  /* 5. تقدير الشيب */
  const GREY = [[10, "نحو 10%", "اللون المطلوب يكفي غالباً"], [30, "نحو 30%", "ثلث طبيعي وثلثان لون"], [50, "نحو 50%", "نصف طبيعي ونصف لون"], [85, "نحو 85%", "ثلثان طبيعي وثلث لون"]];
  function grey() {
    const g = pick(GREY), base = pick([3, 4, 5, 6]), mk = (p) => look(LV[base], p);
    return {
      key: "g" + g[0] + base, img: mk(g[0]), alt: "شعر فيه شيب", ask: "كم نسبة الشيب تقريباً؟",
      options: GREY.map((x) => ({ text: x[1], ok: x === g, img: mk(x[0]), cap: x[1] })),
      why: `${g[1]}. بداية الخلطة: ${g[2]}، ثم نشرة المنتج.`
    };
  }

  LAB.eye = {
    skills: [
      { id: "level", name: "قراءة الدرجة", make: level },
      { id: "stop", name: "أشطف أم أنتظر؟", make: stop },
      { id: "toner", name: "اختيار الرنساج", make: toner },
      { id: "fault", name: "اكتشاف الخطأ", make: fault },
      { id: "grey", name: "تقدير الشيب", make: grey }
    ],
    ruler: RULER,
    window: 10, // نحكم على آخر 10 إجابات
    pass: 8
  };
})();
