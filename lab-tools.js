/* =====================================================================
   أكاديمية علم ألوان الشعر — محركا «مساعد التشخيص» و«حاسبة الكميات»
   منطق حسابي صِرف بلا واجهة، يضاف إلى window.LAB_DATA
   ===================================================================== */
(function () {
  "use strict";
  const LAB = window.LAB_DATA;
  if (!LAB) return;

  /* أسئلة مساعد التشخيص: أول خيار هو القيمة الافتراضية */
  LAB.dxFields = [
    { id: "goal", label: "ماذا تريدين أن تعملي؟", options: [["deposit", "رنساج أو لون بنفس الدرجة أو أغمق"], ["lift3", "تفتيح 1–3 درجات"], ["lift6", "تفتيح 4–5 درجات"], ["liftmax", "تفتيح 6 درجات أو أكثر"]] },
    { id: "history", label: "أصعب شيء مرّ على الشعر خلال 3 سنوات", options: [["virgin", "لا شيء (بكر)"], ["dyed", "صبغة دائمة"], ["bleached", "سحب لون سابق"], ["henna", "حناء أو صبغة عشبية/مجهولة"], ["relaxed", "فرد كيميائي"]] },
    { id: "metal", label: "اختبار الأملاح المعدنية", options: [["none", "لم أعمله"], ["pass", "تفتيح هادئ بلا حرارة"], ["fail", "حرارة أو فوران أو لون غريب"]] },
    { id: "allergy", label: "اختبار الحساسية (48 ساعة)", options: [["none", "لم أعمله"], ["pass", "مضت 48 ساعة والجلد هادئ"], ["fail", "حكة أو احمرار أو تورم"]] },
    { id: "scalp", label: "حالة الفروة", options: [["ok", "سليمة"], ["sensitive", "حساسة بلا جروح"], ["broken", "جروح أو التهاب أو تقشّر نشط"]] },
    { id: "elasticity", label: "المطاطية (شعرة مبللة)", options: [["ok", "تتمدد وترجع"], ["mid", "ترجع ببطء"], ["brittle", "تنقطع فوراً"], ["gummy", "تتمدد كالعلكة"]] },
    { id: "porosity", label: "المسامية", options: [["mid", "متوسطة"], ["low", "منخفضة"], ["high", "عالية"]] },
    { id: "strand", label: "اختبار الخصلة بالخلطة نفسها", options: [["none", "لم أعمله"], ["pass", "وصلت للدرجة والشعرة سليمة"], ["fail", "ضعفت الشعرة أو لم تتحمل"]] }
  ];
  LAB.dxDefault = {};
  LAB.dxFields.forEach((f) => { LAB.dxDefault[f.id] = f.options[0][0]; });

  /**
   * يعيد القرار: stop (توقّفي) / wait (أكملي الناقص أو أجّلي) / care (ابدئي بحذر) / go (ابدئي)
   */
  LAB.assessHair = function (a) {
    const stop = [], wait = [], care = [], figs = [];
    const lifting = a.goal !== "deposit";
    const add = (list, text, fig) => { list.push(text); if (fig && !figs.includes(fig)) figs.push(fig); };

    if (a.allergy === "fail") add(stop, "ظهر تفاعل في اختبار الحساسية. لا تستخدمي هذا المنتج إطلاقاً، واستشيري طبيب جلدية.", "patch");
    if (a.scalp === "broken") add(stop, "الفروة مجروحة أو ملتهبة. أجّلي أي كيماويات حتى تشفى تماماً.");
    if (a.metal === "fail") add(stop, "تفاعل أملاح معدنية. لا سحب ولا صبغة مؤكسدة على هذا الشعر، والحل قص الجزء المعالج.", "metal");
    if (a.elasticity === "gummy") {
      if (lifting) add(stop, "الشعر يتمدد كالعلكة. لا سحب بأي قوة، ولا يحل ذلك منتج روابط.", "elasticity");
      else add(care, "الشعر منهك جداً: لون مباشر بلا أوكسجين فقط، وفكّري في قص الجزء المطاطي.", "elasticity");
    }
    if (a.strand === "fail") {
      if (lifting) add(stop, "الخصلة لم تتحمل الاختبار، وباقي الرأس لن يتحمل. غيّري الهدف.");
      else add(wait, "الخصلة لم تتحمل. جرّبي خصلة جديدة بلون بلا أوكسجين.");
    }

    if (a.allergy === "none") add(wait, "اعملي اختبار الحساسية وانتظري 48 ساعة.", "patch");
    if (a.history === "henna" && a.metal === "none") add(wait, "في التاريخ حناء أو صبغة مجهولة: اختبار الأملاح المعدنية إلزامي قبل أي أوكسجين.", "metal");
    if (lifting && a.elasticity === "brittle") add(wait, "الشعر هش: أجّلي السحب أسابيع، رطّبي وقصّي الأطراف ثم أعيدي الفحص.", "elasticity");
    if (a.strand === "none") add(wait, lifting ? "اعملي اختبار خصلة بالخلطة نفسها قبل الرأس كاملاً." : "اعملي اختبار خصلة صغيراً لتعرفي اللون والوقت.");

    if (a.history === "relaxed" && lifting) add(care, "الشعر المفرود كيميائياً يتلف بسرعة مع السحب. لا تبدئي إلا بإشراف مختصة، أو اختاري لوناً بلا تفتيح.");
    if (a.history === "bleached" && lifting) add(care, "اعزلي الشعر المسحوب سابقاً، وفتّحي النمو الجديد فقط.", "order");
    if (a.history === "dyed" && lifting) add(care, "الصبغة لا تفتّح صبغة: تحتاجين مزيل لون أو سحباً متدرجاً.");
    if (a.elasticity === "mid" && lifting) add(care, "المطاطية متوسطة: قللي الهدف درجة أو درجتين وافحصي كل 5 دقائق.", "elasticity");
    if (a.porosity === "high") add(care, "مسامية عالية: اللون يُمسك بسرعة ويطلع أغمق. افحصي كل دقيقتين في الرنساج.", "porosity");
    if (a.porosity === "low") add(care, "مسامية منخفضة: شبّعي جيداً وأعطي الوقت الكامل، ولا ترفعي الأوكسجين.", "porosity");
    if (a.scalp === "sensitive") add(care, "فروة حساسة: ابعدي الخلطة عنها بتقنية فويل أو بلاياج، ولا تضعي بودرة عليها.");
    if (a.goal === "liftmax") add(care, "ست درجات أو أكثر تحتاج عادة جلستين أو أكثر، بينها أسابيع.", "undertones");

    const fragile = a.elasticity !== "ok" || a.porosity === "high" || a.history === "relaxed" || a.history === "bleached" || a.scalp === "sensitive";
    const level = stop.length ? "stop" : wait.length ? "wait" : care.length ? "care" : "go";
    const head = {
      stop: ["توقّفي", "لا تبدئي بهذه الخطة"],
      wait: ["ليس بعد", "أكملي الناقص أولاً ثم أعيدي التقييم"],
      care: ["ابدئي بحذر", "الخطة ممكنة مع التعديلات التالية"],
      go: ["ابدئي", "الفحوصات مطمئنة، ابدئي بأقل قوة تكفي"]
    }[level];
    let plan = null;
    if (level === "care" || level === "go") {
      const noDev = a.elasticity === "gummy";
      const color = a.goal === "lift3" && a.history === "virgin";
      plan = {
        developer: noDev ? "بلا أوكسجين" : !lifting ? "5–10 Vol (أو 20 لتغطية الشيب)" : fragile ? "10 Vol، و20 كحد أقصى" : "20 Vol كحد أقصى على الفروة",
        check: noDev || !lifting ? (a.porosity === "high" ? "كل دقيقتين" : "كل 3–5 دقائق") : fragile ? "كل 5 دقائق" : "كل 5–10 دقائق",
        method: noDev ? "ماسك لوني أو لون مباشر" : !lifting ? "صبغة نصف دائمة أو رنساج" : color ? "صبغة دائمة، أو سحب لطيف" : a.scalp === "sensitive" ? "فويل بعيد عن الفروة" : "سحب متدرج ثم رنساج",
        sessions: a.goal === "liftmax" ? "2–3 جلسات أو أكثر" : a.goal === "lift6" && (fragile || a.history === "dyed") ? "غالباً جلستان" : "جلسة واحدة غالباً"
      };
    }
    return { level, title: head[0], subtitle: head[1], stop, wait, care, plan, figures: figs.slice(0, 2) };
  };

  /* ==================== حاسبة الكميات ==================== */
  LAB.mixOptions = {
    service: [["roots", "جذور نامية فقط"], ["full", "كامل الشعر: صبغة"], ["bleach", "كامل الشعر: بودرة سحب"], ["toner", "رنساج"]],
    length: [["short", "قصير (حتى الأذن)"], ["mid", "متوسط (حتى الكتف)"], ["long", "طويل (حتى منتصف الظهر)"], ["xlong", "طويل جداً"]],
    density: [["thin", "خفيف"], ["mid", "متوسط"], ["thick", "كثيف"]],
    ratio: [["1", "1 : 1"], ["1.5", "1 : 1.5"], ["2", "1 : 2"]]
  };
  LAB.mixDefault = { service: "full", length: "mid", density: "mid", ratio: "1.5", devHigh: 20, devLow: 5, devTarget: 10 };
  const round5 = (n) => Math.round(n / 5) * 5;
  LAB.calculateMix = function (m) {
    const byLen = { short: 35, mid: 60, long: 100, xlong: 130 };
    const base = m.service === "roots" ? 30 : byLen[m.length] * (m.service === "toner" ? 0.75 : 1);
    const color = Math.max(10, round5(base * { thin: 0.8, mid: 1, thick: 1.5 }[m.density]));
    const dev = Math.round(color * Number(m.ratio));
    const total = color + dev;
    const batches = total > 150 ? Math.ceil(total / 150) : 1;
    return { color, dev, total, batches, perColor: Math.round(color / batches), perDev: Math.round(dev / batches), low: round5(color * 0.8), high: round5(color * 1.3) };
  };
  /* تخفيف أوكسجين قوي بأوكسجين أضعف للوصول إلى قوة وسطى (بالوزن) */
  LAB.diluteDeveloper = function (high, low, target, grams) {
    if (!(high > low && target >= low && target <= high)) return null;
    const h = Math.round((grams * (target - low)) / (high - low));
    return { high: h, low: grams - h };
  };
})();
