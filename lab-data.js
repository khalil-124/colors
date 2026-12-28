/* =====================================================================
   أكاديمية علم ألوان الشعر — بيانات المختبر التفاعلي ومحرك الحسابات العلمية
   1) مقياس الدرجات والميلانين (1-10)
   2) عجلة الألوان والمصححات (6 قطاعات + فخ المزج الخاطئ)
   3) بيانات أرقام الصبغات (.0 - .7)
   4) محاكي سحب اللون والصبغ (Deterministic Formulation Engine)
   ===================================================================== */

window.LAB_DATA = {
  /* ==================== 1) LEVELS 1-10 ==================== */
  levels: [
    {
      level: 1,
      nameAr: "أسود حالك",
      nameEn: "Jet Black",
      hairGradient: "linear-gradient(180deg, #1b1716, #0b0908)",
      pigmentName: "أحمر داكن جداً",
      pigmentGradient: "linear-gradient(135deg, #4b0c10, #2c0406)",
      neutralizerCode: "أخضر عميق",
      neutralizerName: "أخضر مركز (Matte Green)",
      neutralizerHex: "#1c6b43",
      eumelaninPct: 98,
      pheomelaninPct: 2,
      notes: "أعلى كثافة من الإيوميلانين الداكن. للوصول إلى درجات شقراء (8–10) يحتاج غالباً أكثر من جلسة سحب متدرجة وآمنة للحفاظ على الروابط."
    },
    {
      level: 2,
      nameAr: "أسود طبيعي ناعم",
      nameEn: "Off Black",
      hairGradient: "linear-gradient(180deg, #27201c, #130f0d)",
      pigmentName: "أحمر داكن جداً",
      pigmentGradient: "linear-gradient(135deg, #5d1115, #3a070a)",
      neutralizerCode: "أخضر عميق",
      neutralizerName: "أخضر غامق",
      neutralizerHex: "#217a4d",
      eumelaninPct: 92,
      pheomelaninPct: 8,
      notes: "في المراحل الأولى للتفتيح تظهر حُمرة قاتمة جداً تشبه لون الكرز الداكن أو العنّابي."
    },
    {
      level: 3,
      nameAr: "بني داكن جداً",
      nameEn: "Darkest Brown",
      hairGradient: "linear-gradient(180deg, #3c2b22, #221712)",
      pigmentName: "أحمر داكن",
      pigmentGradient: "linear-gradient(135deg, #75161b, #4c0a0d)",
      neutralizerCode: "أخضر (.7 في بعض الماركات)",
      neutralizerName: "أخضر / مات",
      neutralizerHex: "#288b57",
      eumelaninPct: 84,
      pheomelaninPct: 16,
      notes: "شائع جداً في الشعر العربي. عند سحبه يمر بوضوح بالأحمر ثم الأحمر البرتقالي قبل الوصول للبرتقالي."
    },
    {
      level: 4,
      nameAr: "بني متوسط",
      nameEn: "Medium Brown",
      hairGradient: "linear-gradient(180deg, #573d2e, #37241a)",
      pigmentName: "أحمر",
      pigmentGradient: "linear-gradient(135deg, #9d1e22, #6f1014)",
      neutralizerCode: "أخضر",
      neutralizerName: "أخضر معدِّل للأحمر",
      neutralizerHex: "#319b60",
      eumelaninPct: 74,
      pheomelaninPct: 26,
      notes: "إذا ظهر احمرار غير مرغوب بعد صبغة بنية، فالمقابل الصحيح على عجلة الألوان هو المصحّح الأخضر."
    },
    {
      level: 5,
      nameAr: "بني فاتح",
      nameEn: "Light Brown",
      hairGradient: "linear-gradient(180deg, #76533b, #4e3322)",
      pigmentName: "أحمر برتقالي",
      pigmentGradient: "linear-gradient(135deg, #c6411f, #8f2412)",
      neutralizerCode: "أزرق مخضر",
      neutralizerName: "أزرق + لمسة خضراء",
      neutralizerHex: "#2a7e8a",
      eumelaninPct: 62,
      pheomelaninPct: 38,
      notes: "درجة متوازنة رائعة للبنيات الشوكولاتة والباردة. تتطلب مزيجاً أزرق مخضراً لإلغاء الأحمر البرتقالي."
    },
    {
      level: 6,
      nameAr: "أشقر داكن",
      nameEn: "Dark Blonde",
      hairGradient: "linear-gradient(180deg, #976e47, #6c4b2c)",
      pigmentName: "برتقالي (نحاسي صريح)",
      pigmentGradient: "linear-gradient(135deg, #df6d1d, #b14a0c)",
      neutralizerCode: ".1 (أزرق)",
      neutralizerName: "أزرق رمادي صريح",
      neutralizerHex: "#2d6ea8",
      eumelaninPct: 48,
      pheomelaninPct: 52,
      notes: "أكثر درجة توقف عندها المبتدئات وتشتكي من النحاسي! الأزرق (.1) هو سلاحكِ الأول هنا."
    },
    {
      level: 7,
      nameAr: "أشقر متوسط",
      nameEn: "Medium Blonde",
      hairGradient: "linear-gradient(180deg, #b88c58, #8c6537)",
      pigmentName: "برتقالي أصفر",
      pigmentGradient: "linear-gradient(135deg, #eb9828, #cb7314)",
      neutralizerCode: ".12 (أزرق + بنفسجي)",
      neutralizerName: "أزرق رمادي مع بنفسجي",
      neutralizerHex: "#5568b5",
      eumelaninPct: 34,
      pheomelaninPct: 66,
      notes: "مرحلة ذهبية ممتازة للعسلي والكراميل والبيج الفاخر. لإطفاء الدفء نجمع بين الأزرق والبنفسجي."
    },
    {
      level: 8,
      nameAr: "أشقر فاتح",
      nameEn: "Light Blonde",
      hairGradient: "linear-gradient(180deg, #d5af72, #ac864b)",
      pigmentName: "أصفر ذهبي",
      pigmentGradient: "linear-gradient(135deg, #f2c738, #d4a119)",
      neutralizerCode: ".2 (بنفسجي)",
      neutralizerName: "بنفسجي / لؤلؤي",
      neutralizerHex: "#7b58a8",
      eumelaninPct: 20,
      pheomelaninPct: 80,
      notes: "هنا يغلب الأصفر الذهبي؛ تجنبي الأزرق وحده حتى لا ينقلب أخضر، واعتمدي البنفسجي (.2)."
    },
    {
      level: 9,
      nameAr: "أشقر فاتح جداً",
      nameEn: "Very Light Blonde",
      hairGradient: "linear-gradient(180deg, #e7d19b, #c5ab6e)",
      pigmentName: "أصفر فاتح (قريب من داخل الموز)",
      pigmentGradient: "linear-gradient(135deg, #f5e271, #dec141)",
      neutralizerCode: ".21 (بنفسجي + رمادي خفيف)",
      neutralizerName: "بنفسجي لؤلؤي ناعم",
      neutralizerHex: "#8d74b8",
      eumelaninPct: 10,
      pheomelaninPct: 90,
      notes: "الدرجة المثالية والآمنة للأشقر الرمادي الصافي والثلجي والبلاتيني البارد بعد رنساج دقيق!"
    },
    {
      level: 10,
      nameAr: "أشقر بلاتيني فاتح جداً",
      nameEn: "Lightest Platinum Blonde",
      hairGradient: "linear-gradient(180deg, #f5eed9, #d9cdb1)",
      pigmentName: "أصفر شاحب جداً (داخل الموز)",
      pigmentGradient: "linear-gradient(135deg, #fbf4be, #e9dd95)",
      neutralizerCode: ".2 أو .21 مخفف",
      neutralizerName: "بنفسجي خفيف جداً (لؤلؤي)",
      neutralizerHex: "#a792cb",
      eumelaninPct: 3,
      pheomelaninPct: 97,
      notes: "أقصى درجة سحب آمنة في عالم الصالونات. راقبي الرنساج بالعين كل دقيقتين لأنه عالي المسامية وسريع الالتقاط."
    }
  ],

  /* ==================== 2) COLOR WHEEL (6 SEGMENTS) ==================== */
  colorWheelSegments: [
    {
      id: "red",
      name: "أحمر",
      nameEn: "Red",
      hex: "#C7373B",
      oppositeId: "green",
      startAngle: -120,
      endAngle: -60,
      scenario: "انعكاس أحمر/عنّابي غير مرغوب بعد سحب شعر داكن (درجات 3–5) أو صبغة بنية دافئة.",
      neutralizerTip: "استخدمي مصحّحاً أو صبغة ذات قاعدة خضراء (Matte / Green) بنفس درجة الشعر لتعديل الاحمرار وتحويله إلى بني طبيعي مطفي.",
      wrongMixWarning: "إضافة الأحمر مع الأصفر تعطي برتقالياً (نحاسياً أكثر)؛ وإضافته للأزرق تعطي بنفسجياً عميقاً."
    },
    {
      id: "orange",
      name: "برتقالي (نحاسي)",
      nameEn: "Orange / Copper",
      hex: "#E07625",
      oppositeId: "blue",
      startAngle: -60,
      endAngle: 0,
      scenario: "أشهر مشكلة بعد السحب! يظهر بوضوح في الدرجتين 6 و7 (برتقالي أو نحاسي صريح).",
      neutralizerTip: "الأزرق (.1 الرمادي الأزرق) هو المقابل المباشر لإلغاء البرتقالي. للدرجة 6 استخدمي 6.1 أو مصحّحاً أزرق مدروساً.",
      wrongMixWarning: "الأزرق + الأصفر = أخضر! لا تستخدمي الأزرق وحده إذا كان الشعر مسحوباً لدرجة أصفر (8–10)."
    },
    {
      id: "yellow",
      name: "أصفر",
      nameEn: "Yellow",
      hex: "#EBCB3E",
      oppositeId: "violet",
      startAngle: 0,
      endAngle: 60,
      scenario: "يظهر بعد السحب الناجح للدرجات الفاتحة (8–10) على شكل صفار ذهبي أو «أصفر دجاجي».",
      neutralizerTip: "البنفسجي (.2 اللؤلؤي / Iridescent) هو المعدّل الوحيد النظيف للصفار لتحويله لبيج أو بلاتيني ثلجي.",
      wrongMixWarning: "تحذير مهم: وضع أزرق صريح (.1 وحده) على الأصفر يحوّل الشعر إلى أخضر زيتوني فوراً!"
    },
    {
      id: "green",
      name: "أخضر (زيتوني)",
      nameEn: "Green / Matte",
      hex: "#3E8B5B",
      oppositeId: "red",
      startAngle: 60,
      endAngle: 120,
      scenario: "يظهر غالباً بعد خطأ (أزرق + أصفر) أو تغميق شعر أشقر بلون بارد دون تعبئة دافئة، أو من مياه المسابح.",
      neutralizerTip: "الأحمر هو عدو الأخضر! لمسة خفيفة من رنساج دافئ (وردي/خوخي/نحاسي خفيف) تطفئ اللون الأخضر فوراً.",
      wrongMixWarning: "وضع شامبو أزرق أو صبغة رمادية فوق الأخضر سيزيد اللون اخضراراً وظلاماً."
    },
    {
      id: "blue",
      name: "أزرق (رمادي)",
      nameEn: "Blue / Ash",
      hex: "#3268A6",
      oppositeId: "orange",
      startAngle: 120,
      endAngle: 180,
      scenario: "يُستخدم كمصحّح لإطفاء النحاسي والبرتقالي في الدرجات المتوسطة (6–7) — وقد يعطي رمادياً مزرقاً إن زاد عن الحد.",
      neutralizerTip: "يُعادل بالبرتقالي الخفيف إذا طغى اللون الأزرق البارد أكثر من اللازم على خصل مسامية جداً.",
      wrongMixWarning: "تجنبي وضعه مركّزاً على أصفر صريح (درجة 9–10) حتى لا ينتج لون أخضر."
    },
    {
      id: "violet",
      name: "بنفسجي (لؤلؤي)",
      nameEn: "Violet / Iridescent",
      hex: "#7D52A6",
      oppositeId: "yellow",
      startAngle: 180,
      endAngle: 240,
      scenario: "السلاح الذهبي للرنساج البارد في الدرجات 8–10! قد يترك مسحة لافندر مؤقتة إذا تُرك طويلاً على أطراف مسامية.",
      neutralizerTip: "يُعادل الصفار بدقة. وإن زاد وأصبح بنفسجياً خفيفاً، غسلتان بشامبو منقّي تعيدان التوازن فوراً.",
      wrongMixWarning: "البنفسجي لا يستطيع إلغاء البرتقالي القوي (درجة 6) وحده؛ يحتاج إلى الأزرق معه."
    }
  ],

  /* ==================== 3) DYE NUMBER REFLECTS (.0 - .7) ==================== */
  dyeReflects: [
    { code: "0", nameAr: "طبيعي", nameEn: "Natural", temp: "محايد", hex: "#9c8770", role: "أساس متوازن لتغطية الشيب وإطفاء الحدة، يُدمج مع الألوان الانعكاسية." },
    { code: "1", nameAr: "رمادي", nameEn: "Ash", temp: "بارد", hex: "#5a7c99", role: "أساسه أزرق؛ يعدّل الانعكاسات البرتقالية والنحاسية ويمنح برودة راقية." },
    { code: "2", nameAr: "بنفسجي / لؤلؤي", nameEn: "Violet / Iridescent", temp: "بارد", hex: "#8b66ad", role: "أساسه بنفسجي؛ يعدّل الأصفر ويمنح بلاتينياً وبيجاً لؤلؤياً نظيفاً." },
    { code: "3", nameAr: "ذهبي", nameEn: "Gold", temp: "دافئ", hex: "#d6a738", role: "أساسه أصفر دافئ؛ يمنح لمعاناً عسلياً ومهماً جداً في التعبئة قبل التغميق." },
    { code: "4", nameAr: "نحاسي", nameEn: "Copper", temp: "دافئ", hex: "#d46a29", role: "أساسه برتقالي؛ يمنح لوناً نحاسياً أو خوخياً مشرقاً وجريئاً." },
    { code: "5", nameAr: "ماهوجني", nameEn: "Mahogany", temp: "دافئ عميق", hex: "#8f3749", role: "مزيج أحمر وبنفسجي؛ يضفي فخامة عميقة على البنيات الداكنة والمتوسطة." },
    { code: "6", nameAr: "أحمر", nameEn: "Red", temp: "دافئ قوي", hex: "#c02b32", role: "صبغة حمراء صريحة وجريئة، ويمكن استخدام لمستها لإلغاء اللون الأخضر." },
    { code: "7", nameAr: "بني / شوكولاتة أو أخضر*", nameEn: "Brunette / Matte*", temp: "محايد/مات", hex: "#6e513e", role: "يعطي غنى شوكولاتة أو لمسة خضراء مطفية لإلغاء الأحمر (يختلف قليلاً حسب الشركة!)." }
  ],

  /* ==================== 4) TARGET TONES FOR SIMULATOR ==================== */
  targetTones: [
    { id: "natural", label: "طبيعي متوازن (.0)", reflect: ".0", tintOverlay: "rgba(140, 118, 92, 0.20)" },
    { id: "ash", label: "بارد رمادي (.1)", reflect: ".1", tintOverlay: "rgba(86, 114, 140, 0.28)" },
    { id: "pearl", label: "لؤلؤي بارد / بلاتيني (.21)", reflect: ".21", tintOverlay: "rgba(142, 126, 175, 0.24)" },
    { id: "beige", label: "بيج رملي راقٍ (.23)", reflect: ".23", tintOverlay: "rgba(210, 185, 145, 0.24)" },
    { id: "gold", label: "عسلي ذهبي دافئ (.3)", reflect: ".3", tintOverlay: "rgba(222, 176, 62, 0.28)" },
    { id: "copper", label: "نحاسي مشرق (.4)", reflect: ".4", tintOverlay: "rgba(216, 102, 36, 0.34)" }
  ],

  /* ==================== FORMULATION ENGINE ==================== */
  calculateFormulation({ hairState, currentLevel, targetLevel, targetTone, elasticity }) {
    const levels = this.levels;
    const cur = levels.find((l) => l.level === Number(currentLevel)) || levels[3];
    const tgt = levels.find((l) => l.level === Number(targetLevel)) || levels[7];
    const toneObj = this.targetTones.find((t) => t.id === targetTone) || this.targetTones[0];
    const delta = tgt.level - cur.level;

    // Helper: pick smart recommended example dye code based on underlying pigment at target level
    let recommendedReflect = toneObj.reflect;
    if ((targetTone === "ash" || targetTone === "pearl") && tgt.level >= 8) {
      recommendedReflect = targetTone === "ash" ? ".21" : ".21";
    } else if (targetTone === "ash" && tgt.level <= 5) {
      recommendedReflect = ".1 / أخضر خفيف";
    }
    // الرمادي الصريح (.1) فوق درجة صفراء يخضرّ، لذلك نقترح .21 من الدرجة 8 فما فوق
    const exampleCode = `${tgt.level}${targetTone === "ash" && tgt.level >= 8 ? ".21" : toneObj.reflect}`;

    // 1. SAFETY STOP: Damaged elasticity + lift request
    if (elasticity === "damaged" && delta > 0) {
      return {
        status: "stop",
        statusBadge: "تحذير أمان صارم — توقّفي فوراً",
        headline: "الشعر متضرر المطاطية: يُمنع التفتيح أو سحب اللون حالياً!",
        summary: "بما أن اختبار البلل أظهر مطاطية ضعيفة (انهيار في روابط ثنائي الكبريتيد)، فإن أي بودرة سحب أو أوكسجين تفتيح عالٍ قد يؤدي إلى تقطع أو ذوبان الشعر فوراً.",
        beforeSwatch: cur.hairGradient,
        beforeLabel: `الدرجة ${cur.level} — ${cur.nameAr}`,
        midSwatch: "linear-gradient(135deg, #8b3b3b, #5a2222)",
        midLabel: "منطقة خطر: روابط مكسّرة",
        afterSwatch: cur.hairGradient,
        afterLabel: "مسموح فقط: ترميم + لمعان إيداع لطيف",
        developer: "5 Vol أو بدون أوكسجين",
        stages: "علاج ترميم فقط",
        exampleCode: "علاج روابط + Gloss",
        steps: [
          "أوقفي تماماً أي خطة سحب لون أو صبغة دائمة بتركيز 20–40 Vol.",
          "ابدئي بكورس ترميم روابط (Bond Builder) مع توازن مدروس بين البروتين والترطيب العميق لمدة 4–8 أسابيع.",
          "إذا رغبتِ بتحسين المظهر مؤقتاً، مسموح فقط بـ <strong>ماسك لوني مرطّب بدون أمونيا ولا أوكسجين</strong> أو رنساج خفيف جداً بأوكسجين 5 Vol بعد استقرار الخصلة.",
          "أعيدي اختبار الخصلة المبللة قبل التفكير بأي إجراء تفتيح مستقبلي."
        ],
        tips: [
          "لا تستخدمي حرارة عالية (المكواة/الاستشوار) وتجنّبي تمشيط الشعر وهو مبلل.",
          "تذكري القاعدة: يمكننا تأجيل اللون لأشهر، لكن الشعر المقطوع يحتاج سنوات لينمو!"
        ]
      };
    }

    // 2. SAME LEVEL OR MILD DARKENING (-2 to 0)
    if (delta <= 0 && delta >= -2) {
      const dev = hairState === "virgin" && delta === 0 ? "10 Vol (نصف دائم) أو 20 Vol" : "5–10 Vol (إيداع فقط)";
      return {
        status: "safe",
        statusBadge: delta === 0 ? "تعديل لون / تجديد لمعان" : "تغميق لطيف وآمن",
        headline: delta === 0
          ? `توحيد وتعديل درجة ${cur.level} (${cur.nameAr}) إلى ${toneObj.label}`
          : `تغميق لطيف من درجة ${cur.level} إلى درجة ${tgt.level} (${tgt.nameAr})`,
        summary: "لا نحتاج إلى سحب لون أو تفتيح هنا! الهدف هو إيداع الانعكاس الجديد بأعلى لمعان وأقل ضرر عبر صبغة نصف دائمة أو دائمة مع أوكسجين ضعيف.",
        beforeSwatch: cur.hairGradient,
        beforeLabel: `الحالي: ${cur.level} (${cur.nameAr})`,
        midSwatch: cur.pigmentGradient,
        midLabel: `الأندرتون المتوقع: ${cur.pigmentName}`,
        afterSwatch: tgt.hairGradient,
        afterLabel: `المستهدف: ${exampleCode}`,
        developer: dev,
        stages: "مرحلة واحدة",
        exampleCode,
        steps: [
          `طبّقي صبغة نصف دائمة (Demi-Permanent) أو دائمة بالرقم <strong>${exampleCode}</strong> مع أوكسجين <strong>${dev}</strong>.`,
          targetTone === "ash" && tgt.level >= 8
            ? "تنبيه ذكي: بما أن الدرجة فاتحة (8+) فاستخدمي <strong>.21</strong> (البنفسجي هو الأساس) بدلاً من .1 الأزرق الصريح لمنع الأخضر!"
            : `الانعكاس المقابل للأندرتون (${cur.pigmentName}) عند الدرجة ${tgt.level} هو: <strong>${tgt.neutralizerName}</strong>.`,
          "راقبي اللون بالعين خاصةً في الأطراف عالية المسامية (10–20 دقيقة للرنساج، حتى 30 دقيقة للتغطية).",
          "اختمي بماسك حمضي (pH 4.5–5.5) لإغلاق الحراشف وحبس اللون."
        ],
        tips: [
          "للشيب الكثيف (فوق 40–50%): اخلطي الرقم الطبيعي .0 بنفس الدرجة + أوكسجين 20 Vol حصراً.",
          "لا تستخدمي أوكسجين 30 أو 40 عند التغميق أو الرنساج."
        ]
      };
    }

    // 3. MAJOR DARKENING (delta <= -3) -> REPIGMENTATION REQUIRED!
    if (delta <= -3) {
      const fillerTone = tgt.level <= 4 ? "أحمر نحاسي دافئ (.4 / .6)" : tgt.level <= 6 ? "نحاسي ذهبي دافئ (.43)" : "ذهبي خفيف (.3)";
      return {
        status: "warning",
        statusBadge: "تتطلب تعبئة / إرجاع الصبغة (Repigmentation)",
        headline: `تغميق كبير من درجة ${cur.level} إلى درجة ${tgt.level} — لا تضعي اللون البارد مباشرة!`,
        summary: `الانتقال بأكثر من 3 درجات للأسفل (${Math.abs(delta)} درجات) فوق شعر فاتح/مسحوب يعني أن الشعرة تفتقر إلى الأندرتون الدافئ (${tgt.pigmentName}). بدون إرجاعه أولاً سيخرج اللون أخضر رمادياً باهتاً ويبهت بعد غسلتين!`,
        beforeSwatch: cur.hairGradient,
        beforeLabel: `الحالي: ${cur.level} (${cur.nameAr})`,
        midSwatch: tgt.pigmentGradient,
        midLabel: `خطوة التعبئة الدافئة: ${fillerTone}`,
        afterSwatch: tgt.hairGradient,
        afterLabel: `المستهدف: ${tgt.level}${toneObj.reflect}`,
        developer: "5–10 Vol (إيداع)",
        stages: "مرحلتان (تعبئة ← لون)",
        exampleCode,
        steps: [
          `<strong>المرحلة 1 — التعبئة (Filling / Repigmentation):</strong> طبّقي لوناً شبه دائم أو نصف دائم دافئاً بدرجة أفتح بنحو درجة إلى درجتين من الهدف (<strong>${fillerTone}</strong>) لتعويض الفيوميلانين المفقود.`,
          "اشطفي برفق (أو امسحي الفائض حسب نوع التعبئة) ونشّفي بالمنشفة.",
          `<strong>المرحلة 2 — اللون النهائي:</strong> طبّقي صبغة <strong>${exampleCode}</strong> مع أوكسجين <strong>5–10 Vol</strong> على كامل الشعر.`,
          "أغلقي الحراشف بماسك حمضي بعد الغسل بماء بارد إلى فاتر."
        ],
        tips: [
          "هذه الخطوة هي سرّ الحصول على بني شوكولاتة غني وثابت يدوم أسابيع دون ميلان للأخضر.",
          "لا تستخدمي أوكسجين 20–30 مع هذا التغميق فالشعرة مفتوحة ومسامية أصلاً."
        ]
      };
    }

    // 4. VIRGIN HAIR LIFT 1-3 LEVELS (NO BLEACH NEEDED)
    if (hairState === "virgin" && delta >= 1 && delta <= 3 && tgt.level <= 9) {
      const dev = delta <= 2 ? "20 Vol (6%)" : "30 Vol (9%)";
      return {
        status: "safe",
        statusBadge: "تفتيح مباشر بالصبغة (شعر بكر)",
        headline: `تفتيح طبيعي ${delta} ${delta === 1 ? "درجة" : "درجات"} من ${cur.level} إلى ${tgt.level} بدون سحب لون!`,
        summary: "لأن الشعر بكر (خالٍ من صبغات اصطناعية سابقة) والمطلوب تفتيح حتى 3 درجات فقط، تستطيع الصبغة الدائمة مع الأوكسجين المناسب إنجاز المهمة في خطوة واحدة أنعم على الشعر.",
        beforeSwatch: cur.hairGradient,
        beforeLabel: `بكر: ${cur.level} (${cur.nameAr})`,
        midSwatch: tgt.pigmentGradient,
        midLabel: `الأندرتون المتوقع: ${tgt.pigmentName}`,
        afterSwatch: tgt.hairGradient,
        afterLabel: `المستهدف: ${tgt.level}${recommendedReflect}`,
        developer: dev,
        stages: "مرحلة واحدة",
        exampleCode: `${tgt.level}${recommendedReflect}`,
        steps: [
          `استخدمي صبغة دائمة <strong>${tgt.level}${recommendedReflect}</strong> مع أوكسجين <strong>${dev}</strong> (غالباً بنسبة خلط 1:1 أو 1:1.5 حسب الشركة).`,
          delta >= 2
            ? "<strong>انتبهي لمنطقة حرارة الفروة:</strong> طبّقي الخليط على المنتصف والأطراف أولاً (اتركي 1–2 سم عن الفروة)، وبعد 15–20 دقيقة طبّقي على الجذور لمنع Hot Roots!"
            : "قسّمي الشعر 4 أرباع وطبّقي بالتساوي مع تشبيع كامل لخصل رقيقة (0.5–1 سم).",
          `المعدّل العلمي للأندرتون المتوقع (${tgt.pigmentName}) هو: <strong>${tgt.neutralizerName}</strong>.`,
          "بعد اكتمال الوقت (35–45 دقيقة)، اشطفي بماء فاتر وأغلقي الحراشف بماسك حمضي."
        ],
        tips: [
          hairState === "virgin" && delta === 3
            ? "التفتيح 3 درجات بأوكسجين 30 قد يترك دفئاً بسيطاً؛ إذا كنتِ تطمحين لبرودة ثلجية شديدة فخطوة رنساج لاحقة بأوكسجين 5–10 تجعلها مثالية."
            : "أوكسجين 20 هو الأنعم على الفروة ويعطي لوناً متوازناً جداً للشعر الطبيعي.",
          elasticity === "medium"
            ? "المطاطية متوسطة: أضيفي علاج حماية للروابط (Bond Builder) إن توفر."
            : "لا تنسي اختبار الحساسية قبل 48 ساعة."
        ]
      };
    }

    // 5. DYED HAIR LIFT OR BIG LIFT (delta >= 4 OR tgt 10 OR dyed + lift)
    const isDyedTrap = hairState === "dyed" && delta > 0;
    const isHighLevel = tgt.level >= 9;
    const bleachDev = elasticity === "medium" ? "15–20 Vol (لطيف جداً)" : "20 Vol (Low & Slow)";
    const tonerCode = (targetTone === "ash" || targetTone === "pearl") && tgt.level >= 8
      ? `${tgt.level}.21`
      : exampleCode;
    const stage1Note = delta <= 2 && isDyedTrap
      ? "بما أن التفتيح المطلوب محدود (1–2 درجة فقط) على شعر مصبوغ، يمكنكِ البدء بـ <strong>حمّام تفتيح لطيف (Bleach Wash)</strong> أو مزيل لون (Color Remover) قبل السحب الكامل."
      : "اخلطي بودرة سحب اللون مع أوكسجين <strong>" + bleachDev + "</strong> بنسبة دقيقة (غالباً 1:1.5 إلى 1:2) لقوام كريمي رطب ومشبع.";

    return {
      status: isDyedTrap ? "warning" : "bleach",
      statusBadge: isDyedTrap
        ? "قاعدة: الصبغة لا تفتّح صبغة — سحب + رنساج"
        : "خطة علمية من مرحلتين (سحب لون + رنساج)",
      headline: isDyedTrap
        ? `تفتيح شعر مصبوغ من درجة ${cur.level} إلى ${tgt.level}: يجب سحب اللون الاصطناعي أولاً`
        : `تفتيح كبير (${delta} درجات) من ${cur.level} إلى ${tgt.level}: سحب آمن ثم رنساج دقيق`,
      summary: isDyedTrap
        ? "تذكّري القانون الذهبي: الصبغة العادية لا تستطيع تفتيح صبغة قديمة! إذا وضعتِ صبغة فاتحة مباشرة فستضيء الجذور فقط (Hot Roots) وتبقى الأطراف داكنة."
        : `بما أن الفرق (${delta} درجات) أو الهدف (${tgt.level}) يتجاوز قدرة الصبغة الدائمة وحدها، فالحل الاحترافي الآمن هو مرحلتان: 1) سحب لون هادئ حتى ${tgt.pigmentName}، ثم 2) رنساج بأوكسجين 5–10 Vol لتعديل الأندرتون.`,
      beforeSwatch: cur.hairGradient,
      beforeLabel: `${hairState === "dyed" ? "مصبوغ" : "بكر"}: ${cur.level} (${cur.nameAr})`,
      midSwatch: tgt.pigmentGradient,
      midLabel: `هدف السحب: درجة ${tgt.level} (${tgt.pigmentName})`,
      afterSwatch: tgt.hairGradient,
      afterLabel: `بعد الرنساج: ${tonerCode}`,
      developer: `${bleachDev} + 5–10 Vol للرنساج`,
      stages: delta >= 8 ? "3 جلسات أو أكثر، وقد لا يكون الهدف آمناً" : delta >= 6 ? "جلستان على الأقل + رنساج" : isDyedTrap && delta >= 4 ? "غالباً جلستان + رنساج" : delta === 5 ? "جلسة أو جلستان + رنساج" : "جلسة سحب ← رنساج",
      exampleCode: tonerCode,
      steps: [
        `<strong>الاختبار الإلزامي:</strong> نفّذي اختبار خصلة خلف الأذن أولاً للتأكد من عدم وجود أملاح معدنية/حناء ولمعرفة سرعة التفتيح.`,
        `<strong>المرحلة 1 — السحب المتحكَّم:</strong> ${stage1Note}`,
        "<strong>منطقة حرارة الفروة:</strong> طبّقي الخليط على <strong>المنتصف والأطراف أولاً</strong> (خصل رقيقة 0.5 سم مشبعة بالكامل)، وعندما تقترب الدرجة اعملي <strong>الجذور أخيراً</strong>.",
        isHighLevel
          ? "<strong>إشارة التوقف:</strong> افحصي كل 5–10 دقائق. توقّفي عند <strong>أصفر فاتح جداً (داخل الموز)</strong>، أو عند انتهاء الوقت الأقصى في نشرة المنتج، أو عند أي ألم أو ضعف مطاطية: أيها يأتي أولاً."
          : `<strong>إشارة التوقف:</strong> توقّفي عند الوصول لخلفية الدرجة ${tgt.level} (${tgt.pigmentName}) ثم اشطفي جيداً بالماء الفاتر.`,
        `<strong>المرحلة 2 — الرنساج (Toning):</strong> على شعر منشّف بالمنشفة، طبّقي رنساج <strong>${tonerCode}</strong> مع أوكسجين <strong>5–10 Vol</strong> (معدّل الأندرتون الأساسي هنا: ${tgt.neutralizerName}) وراقبيه بالعين 7–20 دقيقة.`,
        "اختمي بماسك حمضي (pH 4.5–5.5) لإغلاق الحراشف وحبس اللون."
      ],
      tips: [
        "لا تستخدمي أوكسجين 40 مع بودرة السحب. أوكسجين 20 هو الحد الأقصى على الفروة، والبسي القفازات وهوّي المكان.",
        delta >= 6
          ? "التفتيح بست درجات أو أكثر يوزَّع على <strong>عدة جلسات بينها أسابيع</strong>. أوقفي الجلسة الأولى عند كراميل أو نحاسي نظيف وعدّليه، وقرّري التالية بعد فحص جديد."
          : "لا تتركي بودرة السحب تجفّ على الشعر، وأبعدي الخليط عن الشعر السابق السحب."
      ]
    };
  },

  /* ==================== 5) MULTI-ZONE COMPLEX CASE PRESETS ==================== */
  multiZonePresets: [
    {
      id: "grown_highlights",
      label: "جذور بني غامق + خصل أشقر قديمة ✦",
      rootState: "virgin",
      rootLevel: 3,
      midState: "highlights_mixed",
      midLevel: 8,
      endState: "old_highlights_porous",
      endLevel: 9,
      goal: "blend_highlights"
    },
    {
      id: "box_black_regrowth",
      label: "جذور طبيعية + منتصف وأطراف أسود صندوقي",
      rootState: "virgin",
      rootLevel: 4,
      midState: "box_black",
      midLevel: 2,
      endState: "box_black",
      endLevel: 1,
      goal: "caramel_dim"
    },
    {
      id: "three_band_disaster",
      label: "3 ألوان (جذور غامقة + باند برتقالي + أطراف بلاتيني)",
      rootState: "virgin",
      rootLevel: 4,
      midState: "dyed_band",
      midLevel: 6,
      endState: "fragile_bleached",
      endLevel: 10,
      goal: "blend_highlights"
    },
    {
      id: "highlights_to_brunette",
      label: "خصل أشقر قديمة ← عودة لبني شوكولاتة",
      rootState: "virgin",
      rootLevel: 4,
      midState: "highlights_mixed",
      midLevel: 8,
      endState: "old_highlights_porous",
      endLevel: 9,
      goal: "unify_dark"
    }
  ],

  /* ==================== MULTI-ZONE CORRECTION PLANNER ==================== */
  calculateMultiZonePlan({ root, mid, end, goal }) {
    const levels = this.levels;
    const findLvl = (n) => levels.find((l) => l.level === Number(n)) || levels[3];
    const rLvl = findLvl(root.level);
    const mLvl = findLvl(mid.level);
    const eLvl = findLvl(end.level);

    const hasHighlightsMid = mid.state === "highlights_mixed";
    const hasOldBlondeEnds = end.state === "old_highlights_porous" || end.state === "fragile_bleached";
    const isFragileEnds = end.state === "fragile_bleached";
    const hasBoxBlack = mid.state === "box_black" || end.state === "box_black";
    const hasOrangeBand = mid.state === "dyed_band";

    // Build BEFORE visual representation
    const beforeVisual = {
      rootBg: rLvl.hairGradient,
      midBg: hasHighlightsMid ? rLvl.hairGradient : mLvl.hairGradient,
      midStriped: hasHighlightsMid,
      endBg: end.state === "old_highlights_porous" ? rLvl.hairGradient : eLvl.hairGradient,
      endStriped: end.state === "old_highlights_porous",
      rootTag: `جذور ${rLvl.level}${root.state === "virgin" ? " بكر" : " مصبوغ"}`,
      midTag: hasHighlightsMid
        ? `خصل ${mLvl.level} + بني ${rLvl.level}`
        : hasBoxBlack
        ? `أسود صندوقي ${mLvl.level}`
        : hasOrangeBand
        ? `باند دافئ ${mLvl.level}`
        : `منتصف ${mLvl.level}`,
      endTag: isFragileEnds
        ? `أطراف هشّة ${eLvl.level}`
        : end.state === "old_highlights_porous"
        ? `خصل قديمة ${eLvl.level}`
        : `أطراف ${eLvl.level}`
    };

    // Goal-based blueprints
    if (goal === "unify_dark") {
      const targetDark = Math.min(5, Math.max(4, rLvl.level + 1));
      const darkObj = findLvl(targetDark);
      return {
        headline: `توحيد الحالة إلى بني شوكولاتة/كراميل غني (درجة ${darkObj.level}) بدون أي لون أخضر`,
        riskBadge: "مسار آمن ومُرمِّم بصرياً — يحتاج تعبئة دافئة أولاً!",
        riskType: "safe",
        sessions: "جلسة واحدة مريحة",
        estimatedTime: "90 – 115 دقيقة",
        diagnosis: hasOldBlondeEnds || hasHighlightsMid
          ? "لأن المنتصف والأطراف تحتوي على خصل مسحوبة خالية من الفيوميلانين الدافئ، لا يُمكن وضع بني بارد عليها مباشرة. نبدأ بـ <strong>إرجاع الصبغة الدافئة (Repigmentation)</strong> للخصل الفاتحة فقط، ثم نوحّد الدرجة بـ 5–10 Vol!"
          : "هدف التغميق والتوحيد لا يحتاج سحب لون! يُنفّذ بصيغة إيداع لطيفة بـ 5–10 Vol مع مراعاة فرق المسامية بين الجذور والأطراف.",
        beforeVisual,
        afterVisual: {
          rootBg: darkObj.hairGradient,
          midBg: darkObj.hairGradient,
          midStriped: false,
          endBg: darkObj.hairGradient,
          endStriped: false,
          rootTag: `بني موحّد ${darkObj.level}`,
          midTag: `بني غني ${darkObj.level}.3`,
          endTag: `لمعان زجاجي ${darkObj.level}`
        },
        bowls: [
          {
            type: "barrier",
            num: "وعاء 1",
            title: "تعبئة دافئة (Repigmentation)",
            formula: "7.34 / 6.43 نصف دائم + 5 Vol",
            detail: "يُطبّق على الخصل الشقراء والأطراف المسحوبة فقط لتعويض الأحمر/النحاسي/الذهبي المفقود ومنع ظهور الأخضر الباهت."
          },
          {
            type: "root",
            num: "وعاء 2",
            title: "لون الجذور الأساسي",
            formula: `${darkObj.level}.0 أو ${darkObj.level}.3 + 10 Vol`,
            detail: "لمطابقة وتنعيم الجذور النامية مع الدرجة الجديدة بأقل قلوية ممكنة ودون فتح زائد."
          },
          {
            type: "toner",
            num: "وعاء 3",
            title: "توحيد المنتصف والأطراف (Gloss)",
            formula: `${darkObj.level}.3 / ${darkObj.level}.07 + 5 Vol`,
            detail: "يُوضع فوق المناطق المعاد تعبئتها مع بخاخ توحيد المسامية للأطراف الهشّة لمدة 15–25 دقيقة تحت المراقبة."
          },
          {
            type: "barrier",
            num: "الختام",
            title: "سيلر حمضي لإغلاق الحراشف",
            formula: "ماسك حمضي pH 4.5–5.5",
            detail: "يحبس اللون البني داخل الشعرة المسامية ويضاعف اللمعان الزجاجي ويقلّل البهتان عند الغسل."
          }
        ],
        timeline: [
          { phase: "التجهيز", timeHint: "10 د", title: "التشخيص وتقسيم 4 أرباع", detail: "افصلي الخصل الفاتحة بوضوح وحدّدي المناطق التي فقدت الصبغة الدافئة." },
          { phase: "التعبئة", timeHint: "20 د", title: "تطبيق التعبئة الدافئة (وعاء 1)", detail: "ادهني الأجزاء الشقراء فقط بـ .34/.43، ثم امسحي الفائض بمنديل أو اشطفي بلطف حسب المنتج." },
          { phase: "التوحيد", timeHint: "25–30 د", title: "تطبيق الجذور ثم الأطراف", detail: "طبّقي وعاء 2 على الجذور ثم وعاء 3 على المنتصف والأطراف بعد رش معادل المسامية." },
          { phase: "التثبيت", timeHint: "15 د", title: "غسل بماء بارد/فاتر + سيلر حمضي", detail: "أنهي الجلسة بترطيب حمضي لإغلاق الحراشف دون شامبو قلوية عالية." }
        ],
        antiOverlapRules: [
          "لا تستخدمي أوكسجين 20–30 مع التغميق فوق خصل مسحوبة؛ 5–10 Vol هو الاختيار العلمي الآمن.",
          "لا تتركي الرنساج البني البارد (.1) وحده فوق خصل شقراء غير معبّأة وإلا سيخرج اللون أخضر زيتونياً.",
          "رشّي الأطراف الهشّة بمعادل مسامية حتى لا تشرب البني وتصبح أغمق بدرجتين من الجذور."
        ]
      };
    }

    if (goal === "full_blonde" && (isFragileEnds || hasBoxBlack)) {
      return {
        headline: isFragileEnds
          ? "تحذير احترافي: الأطراف هشّة — نوصي بخطة جلستين أو تحويل المسار لـ Babylights + Root Shadow!"
          : "تحذير احترافي: الأسود الصندوقي لا يُسحب لأشقر كامل في جلسة واحدة!",
        riskBadge: "خطر تلف عالٍ — خطة تصحيح مرحلية (2 جلسات)",
        riskType: "danger",
        sessions: "جلستان (فاصل 4–6 أسابيع)",
        estimatedTime: "الجلسة 1: 2.5 – 3.5 ساعة",
        diagnosis: isFragileEnds
          ? "الأطراف المسحوبة عند الدرجة " + eLvl.level + " عالية المسامية وضعيفة الروابط. أي سحب إضافي لتحويل الكل لأشقر صافٍ سيقطع الأطراف. نُنفّذ الجلسة الأولى على <strong>المنتصف والجذور فقط مع عزل الأطراف تماماً</strong>!"
          : "الصبغة السوداء الصندوقية تحتاج <strong>مزيل لون اختزالي (Reductive Color Remover)</strong> أولاً ثم جلسة سحب هادئة لدرجة 6–7 (كراميل) مع ترميم الروابط، قبل محاولة الأشقر الصافي في جلسة ثانية.",
        beforeVisual,
        afterVisual: {
          rootBg: "linear-gradient(180deg, #5e4430, #463122)",
          midBg: "linear-gradient(180deg, #c79a61, #9e733e)",
          midStriped: true,
          endBg: "linear-gradient(180deg, #d7b279, #b28c53)",
          endStriped: false,
          rootTag: "جذور مدمجة 5–6",
          midTag: "مرحلة انتقالية 7",
          endTag: "أطراف محمية"
        },
        bowls: [
          {
            type: "barrier",
            num: "وعاء 1",
            title: isFragileEnds ? "عزل إلزامي للأطراف الهشّة" : "مزيل لون اختزالي (الخطوة 1)",
            formula: isFragileEnds ? "Bond Builder + ماسك حاجز (0 Vol)" : "Reductive Color Remover (بدون بودرة سحب!)",
            detail: isFragileEnds
              ? "يُدهن بوفرة على كامل الأطراف القديمة والخصل الشقراء لعزلها 100% عن أي بودرة سحب."
              : "يفكك طبقات الأسود الصندوقي بأمان؛ اشطفي 15–20 دقيقة متواصلة لمنع عودة التأكسد."
          },
          {
            type: "mid",
            num: "وعاء 2",
            title: "سحب متدرج للمنتصف الداكن فقط",
            formula: "بودرة سحب + 15–20 Vol (نسبة 1:2)",
            detail: "يُوضع في الفويل على الأجزاء الداكنة فقط مع التوقف قبل خط الأطراف القديمة بـ 2–3 ملم!"
          },
          {
            type: "root",
            num: "وعاء 3",
            title: "جذور بتوقيت متأخر",
            formula: "بودرة سحب + 10–15 Vol",
            detail: "يُطبق أخيراً بمجرد اقتراب المنتصف من درجة 6–7 لمنع توهّج الجذور بفعل حرارة الفروة."
          },
          {
            type: "toner",
            num: "وعاء 4",
            title: "تعديل آمن للمرحلة الانتقالية",
            formula: "6.1 / 7.12 + 5 Vol (Root Melt 5.1)",
            detail: "يُطفئ النحاسي والبرتقالي في الجلسة الأولى ليخرج الشعر كراميل/بروندي راقٍ حتى يحين موعد الجلسة الثانية."
          }
        ],
        timeline: [
          { phase: "اختبار", timeHint: "15 د", title: "اختبار الخصلة والمطاطية", detail: "تأكدي من خلو الشعر من الأملاح المعدنية/الحناء ومراقبة سرعة التفاعل على خصلة خلفية." },
          { phase: "العزل/الإزالة", timeHint: "25–45 د", title: isFragileEnds ? "تغليف الأطراف بالبلسم الحاجز" : "مزيل اللون + غسيل 20 دقيقة", detail: isFragileEnds ? "افصلي الأطراف وضعَي عليها علاج الروابط." : "لا تختصري الغسيل أبداً وإلا عاد اللون الأسود عند ملامسة الأوكسجين." },
          { phase: "السحب", timeHint: "35–50 د", title: "سحب المنتصف أولاً ثم الجذور", detail: "راقبي الفويل كل 10 دقائق؛ الهدف في الجلسة 1 هو خلفية نظيفة وآمنة لا البلاتيني." },
          { phase: "التعديل", timeHint: "15 د", title: "رنساج مطفئ للنحاسي + سيلر حمضي", detail: "عدّلي الدفء بـ .1/.12 وأغلقي الحراشف بترطيب عميق وخطّطي للجلسة 2 بعد 4–6 أسابيع." }
        ],
        antiOverlapRules: [
          "ممنوع منعاً باتاً ملامسة بودرة السحب للأطراف الهشّة أو الخصل البلاتينية القديمة.",
          "لا ترفعي قوة الأوكسجين فوق 20 Vol أبداً لتسريع إزالة الأسود الصندوقي.",
          "كورس ترميم الروابط والترطيب بين الجلستين إلزامي قبل سحب الدرجة الثانية."
        ]
      };
    }

    if (goal === "full_blonde") {
      return {
        headline: `توحيد الشعر كله لأشقر صافي (المسار A — Global Blonde Correction)`,
        riskBadge: "متوسط إلى متقدّم — يتطلب فرز وعزل دقيق (Picking Out)",
        riskType: "warning",
        sessions: rLvl.level <= 3 ? "جلسة طويلة (أو جلستان لأسلم نتيجة)" : "جلسة تصحيح احترافية",
        estimatedTime: "3 – 4.5 ساعة",
        diagnosis: hasHighlightsMid
          ? "هذه الحالة تتطلب <strong>فرز الخصل القديمة عن البني الغامق</strong>: نعزل الأشقر القديم بكريم حاجز وفويل، نسحب البني في المنتصف أولاً بـ 20 Vol، ثم الجذور أخيراً بـ 10–15 Vol، ونكتفي بـ Bleach Wash سريع جداً أو صفر سحب على الأطراف!"
          : "نستخدم أوعية متدرجة: المنتصف الداكن أولاً بأعلى وقت تفاعل، الجذور أخيراً بأوكسجين أخف، ومعالجة لطيفة للأطراف في الدقائق الأخيرة إن لزم فقط.",
        beforeVisual,
        afterVisual: {
          rootBg: "linear-gradient(180deg, #b9996b, #9c7a4e)",
          midBg: "linear-gradient(180deg, #ead7a4, #d4bc80)",
          midStriped: false,
          endBg: "linear-gradient(180deg, #f3e6be, #dcd0a5)",
          endStriped: false,
          rootTag: "جذور مدمجة 7–8",
          midTag: "أشقر موحّد 9",
          endTag: "أشقر صافي 9.21"
        },
        bowls: [
          {
            type: "barrier",
            num: "وعاء 1",
            title: "عزل وحماية الخصل الشقراء القديمة",
            formula: "ماسك حاجز / Bond Builder (0 Vol)",
            detail: "افرزي الخصل الشقراء الموجودة بالمشط الدقيق، ادهنيها بوفرة وعزليها خارج الفويل أو بين طبقتين."
          },
          {
            type: "mid",
            num: "وعاء 2",
            title: "سحب البني الغامق في المنتصف",
            formula: "بودرة سحب + 20 Vol (نسبة 1:1.5 إلى 1:2)",
            detail: "يُوضع على البني فقط في المنتصف داخل فويل مشبع بالكامل مع هامش 2–3 ملم قبل الشقراء."
          },
          {
            type: "root",
            num: "وعاء 3",
            title: "سحب الجذور البكر أخيراً",
            formula: "بودرة سحب + 10–15 Vol",
            detail: "يُطبّق عندما يصل المنتصف لدرجة 7–8 ليلحق به تماماً دون توهّج الجذور."
          },
          {
            type: "toner",
            num: "وعاء 4",
            title: "رنساج ثنائي (Root Melt + Ends)",
            formula: "جذور: 8.12 + 5 Vol | أطراف: 9.21 + 5 Vol",
            detail: "بعد بخاخ توحيد المسامية للأطراف: نضع وعاء الجذور لدمج أنيق و9.21 لقتل الصفار على الأطراف."
          }
        ],
        timeline: [
          { phase: "الفرز والعزل", timeHint: "30 د", title: "Picking Out وعزل الخصل القديمة", detail: "خذِي شرائح رقيقة جداً، افصلي الأشقر القديم، وغلّفيه بالبلسم الحاجز." },
          { phase: "سحب المنتصف", timeHint: "30–40 د", title: "وعاء 2 على البني الغامق فقط", detail: "تأكدي من تشبيع كامل ورطوبة الخليط داخل الفويل." },
          { phase: "الجذور", timeHint: "20–25 د", title: "تطبيق وعاء 3 على الجذور", detail: "عند اقتراب المنتصف، ابدئي الجذور بأوكسجين أخف حتى يتوحد الجميع على أصفر فاتح (9)." },
          { phase: "تنظيف الأطراف", timeHint: "5 د فقط", title: "Bleach Wash اختياري للأطراف", detail: "فقط إن كانت الأطراف نحاسية أو باهتة ومطاطيتها سليمة؛ غير ذلك لا تلمسيها!" },
          { phase: "الرنساج", timeHint: "15 د", title: "توحيد المسامية + رنساج بوعاءين", detail: "Root Melt عند الجذور و9.21 للأطراف مع مراقبة العين كل 3 دقائق ثم سيلر حمضي." }
        ],
        antiOverlapRules: [
          "عدم التداخل مع الخصل الشقراء القديمة هو خط الدفاع الأول ضد تقطّع الشعر من المنتصف.",
          "لا تسحبي الأطراف إلى «لون أبيض» — توقفي عند الأصفر الشاحب (داخل الموز — درجة 9) ودعي الرنساج يصنع البلاتيني.",
          "استعملي بخاخ توحيد المسامية للأطراف القديمة قبل الرنساج لمنع تحوّلها لرمادي مزرق قاتم."
        ]
      };
    }

    if (goal === "caramel_dim") {
      return {
        headline: hasBoxBlack
          ? "تحويل آمن من أسود صندوقي إلى كراميل دافئ ثلاثي الأبعاد"
          : "تعديل ذكي لـ بروندي / كراميل فاخر قليل الصيانة (Low-Maintenance Caramel)",
        riskBadge: "مسار ذكي ومتوازن — يراعي سلامة الأطراف",
        riskType: "info",
        sessions: hasBoxBlack ? "جلسة إزالة + سحب خفيف (أو جلستان)" : "جلسة واحدة متكاملة",
        estimatedTime: "2 – 3 ساعات",
        diagnosis: hasBoxBlack
          ? "لأن الصبغة السوداء لا تستجيب للصبغة العادية، نبدأ بـ <strong>مزيل لون اختزالي</strong> وغسيل دقيق، ثم نرفع خصل كراميل لطيفة بـ 20 Vol (بدلاً من سحب كامل) ونعدّلها بدرجة 7 عسلي/كراميل مطفي!"
          : "نستغل الخصل الفاتحة القديمة ونجدّدها على المنتصف والجذور بخصل <strong>Balayage / Teasylights</strong> دافئة، ونحمي الأطراف بعزلها، ثم ندمج كل شيء برنساج كراميل بيج راقٍ (7.23 أو 7.31).",
        beforeVisual,
        afterVisual: {
          rootBg: rLvl.hairGradient,
          midBg: "linear-gradient(180deg, #5e412c, #442d1e)",
          midStriped: true,
          endBg: "linear-gradient(180deg, #b88c58, #91693a)",
          endStriped: false,
          rootTag: `جذور طبيعية ${rLvl.level} مدمجة`,
          midTag: "خصل كراميل 7",
          endTag: "عسلي/بيج 7–8"
        },
        bowls: [
          {
            type: "barrier",
            num: "وعاء 1",
            title: hasBoxBlack ? "مزيل لون اختزالي أولاً" : "عزل الأطراف الفاتحة القديمة",
            formula: hasBoxBlack ? "Reductive Color Remover + غسيل 20 د" : "ماسك/بلسم حاجز (0 Vol)",
            detail: hasBoxBlack ? "ينزع معظم كثافة الأسود الصندوقي بأقل ضرر ممكن." : "يحمي الأطراف المسحوبة سابقاً من التداخل أثناء تجديد الكراميل."
          },
          {
            type: "mid",
            num: "وعاء 2",
            title: "تفتيح خصل كراميل/عسلي",
            formula: "بودرة سحب + 15–20 Vol (Teasylights)",
            detail: "نستهدف الدرجة 7 (برتقالي-أصفر ناعم) فقط دون إنهاك الروابط للوصول للأصفر الشاحب."
          },
          {
            type: "root",
            num: "وعاء 3",
            title: "دمج الجذور الطبيعي (Root Shadow)",
            formula: `${Math.min(5, Math.max(4, rLvl.level + 1))}.0/.1 + 5–10 Vol`,
            detail: "يمتد بلطف 2–4 سم من الفروة لكسر أي حد فاصل وجعل النمو ناعماً تماماً."
          },
          {
            type: "toner",
            num: "وعاء 4",
            title: "رنساج كراميل بيج متوازن",
            formula: "7.23 أو 7.31 + 5 Vol",
            detail: "يعطي توهجاً عسلياً فاخراً ويمنح الأطراف القديمة حياة ولمعاناً موحّداً."
          }
        ],
        timeline: [
          { phase: "التحضير", timeHint: "20 د", title: hasBoxBlack ? "مزيل اللون والغسيل الكامل" : "تقسيم وعزل الأطراف القديمة", detail: hasBoxBlack ? "اشطفي طويلاً جداً قبل أي أوكسجين." : "غطّي الأطراف الهشّة بعلاج الروابط." },
          { phase: "الخصل", timeHint: "30–40 د", title: "Teasylights على النمو الجديد والمنتصف", detail: "تفتيح هادئ حتى درجة 7 فقط (عسلي دافئ نظيف)." },
          { phase: "الدمج", timeHint: "10 د", title: "Root Shadow على الجذور", detail: "طبّقي وعاء 3 وادمجي الخط بالفرشاة المائلة." },
          { phase: "الرنساج", timeHint: "15 د", title: "توحيد بالكراميل + سيلر حمضي", detail: "ضعي 7.23/7.31 بعد بخاخ المسامية للأطراف واختمي بترطيب حمضي." }
        ],
        antiOverlapRules: [
          "لا حاجة لسحب الشعر لدرجة 9–10 عندما يكون الهدف كراميل/عسلي درجة 7 — هذا يوفّر 60% من صحة الشعر!",
          "امتنعي عن تفتيح الأطراف القديمة الفاتحة؛ يكفي رنساج الكراميل لإنعاش لونها.",
          "في حالة الأسود الصندوقي، التوقّف عند الكراميل في الجلسة الأولى هو أذكى قرار علمي."
        ]
      };
    }

    // DEFAULT & SMARTEST PATH: blend_highlights (Babylights / Teasylights + Root Shadow)
    return {
      headline: "المسار الذهبي الأذكى: تجديد الخصل (Babylights / Teasylights) + إذابة الفاصل (Root Shadow)",
      riskBadge: "الخيار الاحترافي الأكثر أماناً — ينمو بنعومة 4–6 أشهر!",
      riskType: "safe",
      sessions: hasBoxBlack ? "جلستان (إزالة الأسود أولاً)" : "جلسة واحدة متقنة",
      estimatedTime: "2.5 – 3.5 ساعة",
      diagnosis: "بدلاً من إرهاق كل الشعر، نترك الخصل الشقراء القديمة <strong>معزولة ومحمية</strong>، ونُدخل حياكة خصل رقيقة جداً (Babylights / Teasylights) على <strong>الجذور البنية الغامقة النامية فقط</strong>، مع إمكانية إضافة Lowlights لكسر التباين، ثم ندمج الفاصل بتقنية <strong>Root Shadow / Melt</strong> الفاخرة!",
      beforeVisual,
      afterVisual: {
        rootBg: rLvl.hairGradient,
        midBg: "linear-gradient(180deg, #4b3527, #37261c)",
        midStriped: true,
        endBg: "linear-gradient(180deg, #ead8a7, #d0b87d)",
        endStriped: false,
        rootTag: `Root Shadow ${rLvl.level + 1}`,
        midTag: "Babylights مدمجة",
        endTag: "أشقر لامع 9.21"
      },
      bowls: [
        {
          type: "barrier",
          num: "وعاء 1",
          title: "حماية وعزل الأشقر القديم والأطراف",
          formula: "Bond Builder / بلسم حاجز (0 Vol)",
          detail: "يُوضع على الخصل الشقراء القديمة خارج الفويل والأطراف الهشّة لمنع أي تسرّب أو تداخل كيميائي."
        },
        {
          type: "mid",
          num: "وعاء 2",
          title: "سحب الخصل الجديدة في النمو فقط",
          formula: "بودرة سحب + 15–20 Vol (في فويل رقيق)",
          detail: "طبّقيه على الحياكة الرقيقة (Teasylights/Babylights) من الجذور النامية فقط وتوقفي 2–3 ملم قبل الأشقر القديم!"
        },
        {
          type: "root",
          num: "وعاء 3",
          title: "إذابة الفاصل (Root Shadow / Melt)",
          formula: `${Math.min(6, Math.max(4, rLvl.level + 1))}.0/.1 + 5–10 Vol`,
          detail: "يُطبّق على أول 2–3 سم من الفروة ويُمزج لأسفل بنعومة لإلغاء أي خط أفقي قاسٍ تماماً."
        },
        {
          type: "toner",
          num: "وعاء 4",
          title: "رنساج التناغم للأطراف والخصل",
          formula: "9.21 أو 9.23 + 5 Vol (بعد بخاخ المسامية)",
          detail: "يوحّد الخصل الجديدة مع القديمة بلمعان بارد/بيج راقٍ ويمنع تشبّع الأطراف الهشّة بالرمادي."
        }
      ],
      timeline: [
        { phase: "التخطيط", timeHint: "15 د", title: "التقسيم 4 أرباع وعزل الأطراف", detail: "ادهني الأطراف الشقراء القديمة بحاجز الروابط وحضّري الفويل." },
        { phase: "الحياكة", timeHint: "45–60 د", title: "Babylights / Teasylights للنمو الجديد فقط", detail: "امسكي الخصل القديمة خارج الفويل أو اعزليها، واسحبي البني الجديد فقط بـ 15–20 Vol." },
        { phase: "المراقبة", timeHint: "20–30 د", title: "فحص الدرجة والغسل اللطيف", detail: "بمجرد وصول الخصل الجديدة لأصفر فاتح (9)، اشطفي الفويل بماء فاتر وضعي علاج روابط سريع." },
        { phase: "الدمج", timeHint: "15 د", title: "Root Shadow ثم رنساج الأطراف", detail: "طبّقي وعاء 3 عند الجذور أولاً، ثم رشّي معادل مسامية للأطراف وطبّقي وعاء 4 تحت مراقبة العين." },
        { phase: "الختام", timeHint: "10 د", title: "إغلاق الحراشف بالحموضة", detail: "ماسك حمضي pH 4.5–5.5 وحماية من الحرارة." }
      ],
      antiOverlapRules: [
        "اتركي هامش 2–3 ملم قبل خط الأشقر القديم داخل الفويل؛ لا تضعي البودرة فوق القديم أبداً!",
        isFragileEnds
          ? "بما أن الأطراف هشّة جداً: يُمنع تمشيطها مبللة أو تمرير أي Bleach Wash عليها نهائياً."
          : "إن كانت الأطراف باهتة فقط، استخدمي رنساج 9.21 بأوكسجين 5 Vol بدلاً من سحبها مرة أخرى.",
        "الدمج بـ Root Shadow يجعل الشعر ينمو بدون خط حاد لـ 4–6 أشهر — وهذا يعني صبغات أقل وشعراً أصحّ بكثير!"
      ]
    };
  }
};
