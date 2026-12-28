/* =====================================================================
   أكاديمية علم ألوان الشعر — منطق التطبيق التفاعلي الكامل
   Zero-build classic JS (works directly via file:// and http://)
   ===================================================================== */

(function () {
  "use strict";

  const STORAGE_KEY = "colorimetry_academy_v1";
  const CURRICULUM = window.CURRICULUM_DATA;
  const LAB = window.LAB_DATA;
  const VIS = window.VISUALS || { figure: () => "", hydrate: () => {}, ids: [], meta: {}, categories: {} };

  if (!CURRICULUM || !LAB) {
    console.error("Missing CURRICULUM_DATA or LAB_DATA.");
    return;
  }

  const TERMS = CURRICULUM.terms || [];
  const EYE = LAB.eye;
  const TEST_VERSION = window.CURRICULUM_TESTS.version;
  const EXAM_SIZE = 30, EXAM_PASS = 80;

  /* ==================== DEFAULT STATE ==================== */
  const defaultState = {
    theme: "light",
    activeView: "curriculum",
    activeModuleId: CURRICULUM.modules[0].id,
    completedModules: [],
    checkpointAnswers: {}, // { [modId]: { [qIdx]: optionIdx } }
    activeLabTab: "whatif",
    whatif: LAB.whatIfDefault,
    anatomyLayer: "cortex",
    phMarker: "natural",
    activeZoneMap: "zone2",
    multizone: {
      presetId: "grown_highlights",
      rootState: "virgin",
      rootLevel: 3,
      midState: "highlights_mixed",
      midLevel: 8,
      endState: "old_highlights_porous",
      endLevel: 9,
      goal: "blend_highlights"
    },
    sim: {
      hairState: "virgin",
      currentLevel: 4,
      targetLevel: 9,
      targetTone: "pearl",
      elasticity: "healthy"
    },
    selectedLevel: 6,
    selectedWheelId: "orange",
    decoder: {
      system: "dot",
      level: 9,
      primary: "2",
      secondary: "1",
      rawInput: "9.21"
    },
    dx: LAB.dxDefault,
    mix: LAB.mixDefault,
    price: { fixed: 400, income: 800, hours: 100, service: 1.5, materials: 5, profit: 10 },
    practiceDone: [], // تمارين نجحت مرتين متتاليتين
    practiceWins: {}, // نجاحات متتالية لم تكتمل بعد
    review: {}, // { "mod-1:0": { b: المرحلة 0–5، due: رقم اليوم } }
    checkpointSeed: {}, // محاولة جديدة = ترتيب خيارات جديد
    eyeSkill: "level",
    eye: {}, // { [skill]: { log: [1, 0, ...] آخر 10 إجابات، ok: أُتقنت } }
    galleryCategory: "all",
    clinicCategory: "all",
    clinicQuery: "",
    openClinicIds: ["case-orange"],
    examAnswers: {},
    examSubmitted: false,
    testVersion: TEST_VERSION,
    examSeed: 1,
    examIds: [], // أسئلة هذه المحاولة
    examSeen: [],
    examPass: null, // { pct, date } أفضل محاولة ناجحة
    certificateName: ""
  };

  let state = loadState();
  // من أجابت قبل إضافة المراجعة: أسئلتها تدخل المراجعة اليوم
  Object.entries(state.checkpointAnswers).forEach(([id, ans]) => Object.entries(ans).forEach(([i, pick]) => {
    const mod = CURRICULUM.modules.find((m) => m.id === id), q = mod && mod.checkpoint[i];
    if (q && !state.review[id + ":" + i]) state.review[id + ":" + i] = { b: pick === q.correctIndex ? 1 : 0, due: 0 };
  }));

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredCloneSafe(defaultState);
      const parsed = JSON.parse(raw);
      const validLabTabs = ["whatif", "eye", "diagnosis", "quantity", "multizone", "simulator", "levels", "wheel", "decoder"];
      const validViews = ["curriculum", "gallery", "lab", "clinic", "review", "exam"];
      const sameTests = parsed.testVersion === TEST_VERSION; // تغيّرت الأسئلة: الإجابات القديمة لا تنطبق
      const moduleIds = CURRICULUM.modules.map((m) => m.id);
      const labTab = validLabTabs.includes(parsed.activeLabTab) ? parsed.activeLabTab : defaultState.activeLabTab;
      return {
        ...structuredCloneSafe(defaultState),
        ...parsed,
        activeLabTab: labTab,
        activeView: validViews.includes(parsed.activeView) ? parsed.activeView : defaultState.activeView,
        dx: { ...defaultState.dx, ...(parsed.dx || {}) },
        mix: { ...defaultState.mix, ...(parsed.mix || {}) },
        price: { ...defaultState.price, ...(parsed.price || {}) },
        whatif: { ...defaultState.whatif, ...(parsed.whatif || {}) },
        practiceDone: Array.isArray(parsed.practiceDone) ? parsed.practiceDone : [],
        practiceWins: parsed.practiceWins || {},
        review: sameTests ? parsed.review || {} : {},
        checkpointSeed: parsed.checkpointSeed || {},
        eye: parsed.eye || {},
        eyeSkill: EYE.skills.some((k) => k.id === parsed.eyeSkill) ? parsed.eyeSkill : defaultState.eyeSkill,
        testVersion: TEST_VERSION,
        examSubmitted: sameTests ? !!parsed.examSubmitted : false,
        examIds: sameTests && Array.isArray(parsed.examIds) ? parsed.examIds : [],
        examSeen: sameTests && Array.isArray(parsed.examSeen) ? parsed.examSeen : [],
        examPass: parsed.examPass || null,
        sim: { ...defaultState.sim, ...(parsed.sim || {}) },
        multizone: { ...defaultState.multizone, ...(parsed.multizone || {}) },
        decoder: { ...defaultState.decoder, ...(parsed.decoder || {}) },
        checkpointAnswers: sameTests ? parsed.checkpointAnswers || {} : {},
        examAnswers: sameTests ? parsed.examAnswers || {} : {},
        completedModules: Array.isArray(parsed.completedModules) ? parsed.completedModules.filter((id) => moduleIds.includes(id)) : [],
        openClinicIds: Array.isArray(parsed.openClinicIds) ? parsed.openClinicIds : ["case-orange"]
      };
    } catch (e) {
      return structuredCloneSafe(defaultState);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      /* ignore storage errors */
    }
  }

  function structuredCloneSafe(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* ترتيب ثابت لكنه مخلوط للخيارات، حتى لا يُحفظ مكان الإجابة. يعيد الفهارس الأصلية. */
  function shuffledOrder(n, key) {
    let h = 2166136261;
    for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
    const order = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i--) {
      h = Math.imul(h ^ (h >>> 15), 2246822507) ^ i;
      const j = (h >>> 0) % (i + 1);
      [order[i], order[j]] = [order[j], order[i]];
    }
    return order;
  }

  const moduleNumber = (id) => (CURRICULUM.modules.find((m) => m.id === id) || {}).number || "";

  /* ==================== THEME & NAVIGATION ==================== */
  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme === "dark" ? "dark" : "light");
  }

  function setActiveView(viewName, scrollTop = true) {
    state.activeView = viewName;
    saveState();

    document.querySelectorAll(".view").forEach((v) => {
      v.classList.toggle("active", v.id === `view-${viewName}`);
    });
    document.querySelectorAll(".nav-pill").forEach((btn) => {
      const on = btn.dataset.view === viewName;
      btn.classList.toggle("active", on);
      if (on) btn.setAttribute("aria-current", "page"); else btn.removeAttribute("aria-current");
    });

    if (viewName === "lab") {
      setActiveLabTab(state.activeLabTab);
    } else if (viewName === "clinic") {
      renderClinic();
    } else if (viewName === "gallery") {
      renderGallery();
    } else if (viewName === "review") {
      rvPicked = null; rvKey = null; rvCount = 0;
      renderReview();
    } else if (viewName === "exam") {
      renderExam();
    } else {
      renderSidebar();
      renderLesson();
    }

    if (scrollTop) window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function setActiveLabTab(tabName) {
    state.activeLabTab = tabName;
    saveState();

    document.querySelectorAll(".subtab-btn").forEach((btn) => {
      const isActive = btn.dataset.labTab === tabName;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-selected", isActive ? "true" : "false");
    });
    document.querySelectorAll(".lab-panel").forEach((panel) => {
      panel.classList.toggle("active", panel.id === `lab-panel-${tabName}`);
    });

    if (tabName === "whatif") renderWhatIf();
    if (tabName === "eye") renderEye();
    if (tabName === "diagnosis") renderDiagnosis();
    if (tabName === "quantity") renderQuantity();
    if (tabName === "multizone") renderMultiZonePlanner();
    if (tabName === "simulator") renderSimulator();
    if (tabName === "levels") renderLevelsExplorer();
    if (tabName === "wheel") renderColorWheel();
    if (tabName === "decoder") renderDecoder();
  }

  /* ==================== SIDEBAR & PROGRESS ==================== */
  function renderSidebar() {
    const basicsList = document.getElementById("module-list-basics");
    const appList = document.getElementById("module-list-app");
    const masteryList = document.getElementById("module-list-mastery");
    if (!basicsList || !appList) return;

    const total = CURRICULUM.modules.length;
    const completed = state.completedModules.length;
    const pct = Math.round((completed / total) * 100);

    const headerText = document.getElementById("header-progress-text");
    const pctEl = document.getElementById("sidebar-progress-pct");
    const descEl = document.getElementById("sidebar-progress-desc");
    const ringEl = document.getElementById("sidebar-ring-fill");

    updateReviewBadge();
    const startBtn = document.getElementById("hero-start-btn"), next = nextModule();
    if (startBtn) startBtn.textContent = !hasProgress() ? "ابدئي من الصفر ←" : completed === total ? "افتحي آخر درس ←" : `أكملي: الوحدة ${next.number} ←`;

    if (headerText) headerText.textContent = `${completed} / ${total}`;
    if (pctEl) pctEl.textContent = `${pct}%`;
    if (descEl) {
      descEl.textContent = completed === total
        ? `مبارك! أنهيتِ كل الوحدات (${total}). انتقلي للاختبار والشهادة.`
        : `أنهيتِ ${completed} من أصل ${total} وحدة.`;
    }
    if (ringEl) {
      const circumference = 2 * Math.PI * 36; // 226.19
      ringEl.style.strokeDasharray = String(circumference);
      ringEl.style.strokeDashoffset = String(circumference - (pct / 100) * circumference);
    }

    const renderItem = (m) => {
      const isActive = m.id === state.activeModuleId;
      const isDone = state.completedModules.includes(m.id);
      return `
        <li>
          <button type="button" class="module-item-btn ${isActive ? "active" : ""} ${isDone ? "completed" : ""}" data-module-id="${m.id}">
            <span class="module-num" aria-hidden="true">${isDone ? "✓" : m.number}</span>
            <span class="module-meta">
              <span class="module-meta-title">${escapeHtml(m.title)}</span>
              <span class="module-meta-sub">${escapeHtml(m.duration)} • ${isDone ? "مكتملة" : "قيد التعلّم"}</span>
            </span>
          </button>
        </li>`;
    };

    basicsList.innerHTML = CURRICULUM.modules.filter((m) => m.phase === "basics").map(renderItem).join("");
    appList.innerHTML = CURRICULUM.modules.filter((m) => m.phase === "application").map(renderItem).join("");
    if (masteryList) {
      masteryList.innerHTML = CURRICULUM.modules.filter((m) => m.phase === "mastery").map(renderItem).join("");
    }
  }

  /* ==================== MODULE 1 INTERACTIVE WIDGETS ==================== */
  const ANATOMY_INFO = {
    cuticle: {
      title: "الحراشف (Cuticle)",
      role: "الغلاف الخارجي الذي يحمي الشعرة.",
      detail: "صفائح رقيقة فوق بعضها، مثل قرميد السقف. عندما تنطبق يلمع الشعر ويبقى اللون في الداخل. المنتج القلوي يرفعها ليدخل اللون."
    },
    cortex: {
      title: "القشرة (Cortex)",
      role: "معظم الشعرة، وفيها لونها وقوتها.",
      detail: "هنا حبيبات اللون الطبيعي، وهنا يعمل السحب والصبغة الدائمة. لا علاقة لها بقشرة الرأس."
    },
    medulla: {
      title: "النخاع (Medulla)",
      role: "قناة رفيعة في الوسط، وقد لا توجد في الشعر الرفيع.",
      detail: "لا تؤثر كثيراً في الصبغ، فلا تشغلي بالك بها."
    },
    bonds: {
      title: "الروابط القوية (Disulfide Bonds)",
      role: "ما يمسك الشعرة من الداخل.",
      detail: "الماء لا يكسرها، لكن السحب الزائد يكسرها، فتتمدد الشعرة المبلولة كالعلكة وتنقطع. منتجات الروابط تحسّن الملمس، ولا تعيدها كما كانت."
    }
  };

  function buildAnatomyWidgetHtml() {
    const active = state.anatomyLayer || "cortex";
    const info = ANATOMY_INFO[active] || ANATOMY_INFO.cortex;
    return `
      <div class="widget-card" id="widget-hair-anatomy">
        <div class="widget-header">
          <h4>تفاعل: تشريح الشعرة من الداخل</h4>
          <span class="widget-hint">اضغطي على أي طبقة لتعرفي عملها</span>
        </div>
        <div class="anatomy-grid">
          <div class="anatomy-svg-box">
            <svg viewBox="0 0 260 220" role="img" aria-label="مقطع عرضي تفاعلي لطبقات الشعرة">
              <!-- Outer Cuticle -->
              <circle cx="130" cy="110" r="96"
                fill="url(#cuticleGrad)" stroke="#b88a55" stroke-width="${active === "cuticle" ? 5 : 2}"
                class="anatomy-layer ${active === "cuticle" ? "selected" : ""}" data-anatomy="cuticle" />
              <!-- Scales pattern hint -->
              <circle cx="130" cy="110" r="87" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="2" stroke-dasharray="9 6" pointer-events="none" />
              <!-- Cortex -->
              <circle cx="130" cy="110" r="74"
                fill="url(#cortexGrad)" stroke="#8c6434" stroke-width="${active === "cortex" ? 5 : 1.5}"
                class="anatomy-layer ${active === "cortex" ? "selected" : ""}" data-anatomy="cortex" />
              <!-- Disulfide Bonds zigzag -->
              <g class="anatomy-layer ${active === "bonds" ? "selected" : ""}" data-anatomy="bonds" style="cursor:pointer;">
                <circle cx="130" cy="110" r="56" fill="none" stroke="${active === "bonds" ? "#f5d79b" : "rgba(255,255,255,0.55)"}" stroke-width="${active === "bonds" ? 4.5 : 2.5}" stroke-dasharray="4 10" />
                <path d="M84 85 L94 92 L84 99 M166 85 L176 92 L166 99 M94 134 L106 142 L98 152 M156 134 L166 142 L156 152" fill="none" stroke="#fff3d1" stroke-width="3" stroke-linecap="round" />
              </g>
              <!-- Medulla -->
              <circle cx="130" cy="110" r="26"
                fill="url(#medullaGrad)" stroke="#6d4f43" stroke-width="${active === "medulla" ? 5 : 1.5}"
                class="anatomy-layer ${active === "medulla" ? "selected" : ""}" data-anatomy="medulla" />
              <!-- Labels -->
              <text x="130" y="31" text-anchor="middle" fill="#fffdf9" font-size="11.5" font-weight="700" pointer-events="none">الحراشف</text>
              <text x="130" y="62" text-anchor="middle" fill="#fffdf9" font-size="11.5" font-weight="700" pointer-events="none">القشرة</text>
              <text x="130" y="114" text-anchor="middle" fill="#fffdf9" font-size="11" font-weight="700" pointer-events="none">النخاع</text>
              <defs>
                <radialGradient id="cuticleGrad" cx="40%" cy="35%">
                  <stop offset="0%" stop-color="#d8b482" />
                  <stop offset="100%" stop-color="#9e7240" />
                </radialGradient>
                <radialGradient id="cortexGrad" cx="45%" cy="40%">
                  <stop offset="0%" stop-color="#9d6352" />
                  <stop offset="100%" stop-color="#5d362d" />
                </radialGradient>
                <radialGradient id="medullaGrad" cx="45%" cy="40%">
                  <stop offset="0%" stop-color="#3f2c27" />
                  <stop offset="100%" stop-color="#1e1513" />
                </radialGradient>
              </defs>
            </svg>
            <div class="anatomy-pills">
              <button type="button" class="anatomy-pill ${active === "cuticle" ? "active" : ""}" data-anatomy="cuticle">الحراشف</button>
              <button type="button" class="anatomy-pill ${active === "cortex" ? "active" : ""}" data-anatomy="cortex">القشرة (الميلانين)</button>
              <button type="button" class="anatomy-pill ${active === "bonds" ? "active" : ""}" data-anatomy="bonds">روابط الكبريت</button>
              <button type="button" class="anatomy-pill ${active === "medulla" ? "active" : ""}" data-anatomy="medulla">النخاع</button>
            </div>
          </div>
          <div class="anatomy-info">
            <h5>${escapeHtml(info.title)}</h5>
            <p><strong>عملها:</strong> ${escapeHtml(info.role)}</p>
            <p>${info.detail}</p>
          </div>
        </div>
      </div>`;
  }

  const PH_INFO = {
    natural: {
      label: "pH 3.7–5.5",
      title: "ألياف الشعر والفروة",
      desc: "<strong>الوضع الطبيعي:</strong> ألياف الشعر نحو 3.7 وسطح الفروة نحو 5.5. الوسط الحمضي يقلل الاحتكاك ويبقي الحراشف أملس، لذلك نختم ببلسم أو ماسك حمضي بعد الصبغ."
    },
    water: {
      label: "pH 7.0",
      title: "الماء النقي (متعادل)",
      desc: "الماء المتعادل أشد قلوية بقليل من الشعر الطبيعي؛ يرفع الحراشف بنسبة بسيطة فقط (لذا يبدو الشعر أكثر عرضة للتشابك والتمدد وهو مبلل!)."
    },
    dye: {
      label: "pH 9.0–10.0",
      title: "الصبغة الدائمة (قلوي)",
      desc: "ترفع الأمونيا (أو بديلها MEA) درجة الحموضة لتنفخ الشعرة وتفتح الحراشف بفاعلية، مما يسمح للأوكسجين وجزيئات الصبغة باختراق القشرة والارتباط بها."
    },
    bleach: {
      label: "pH 10.5–12.0",
      title: "بودرة سحب اللون (قلوي قوي جداً)",
      desc: "بيئة قلوية مرتفعة جداً تفتح الحراشف إلى أقصى مدى وتُسرّع تفكيك الميلانين. استخدامها الخاطئ أو تركها طويلاً أو تكرارها يسبّب تلف الحراشف وتكسّر الروابط."
    }
  };

  function buildPhWidgetHtml() {
    const active = state.phMarker || "natural";
    const info = PH_INFO[active] || PH_INFO.natural;
    return `
      <div class="widget-card" id="widget-ph-scale">
        <div class="widget-header">
          <h4>تفاعل: مقياس الحموضة (pH Scale) وتأثيره على الحراشف</h4>
          <span class="widget-hint">اختاري مادة لمشاهدة ما تفعله بطبقة الحراشف</span>
        </div>
        <div class="ph-bar-wrap">
          <div class="ph-gradient"></div>
          <div class="ph-scale-labels">
            <span>0 حمضي جداً</span>
            <span>3.7–5.5 الشعر والفروة</span>
            <span>7 متعادل</span>
            <span>10 صبغة دائمة</span>
            <span>14 قلوي جداً</span>
          </div>
        </div>
        <div class="ph-markers">
          ${Object.entries(PH_INFO).map(([k, v]) => `
            <button type="button" class="ph-marker-btn ${active === k ? "active" : ""}" data-ph="${k}">
              <strong>${escapeHtml(v.label)}</strong>
              <span>${escapeHtml(v.title)}</span>
            </button>
          `).join("")}
        </div>
        <div class="ph-detail-box">${info.desc}</div>
      </div>`;
  }

  /* ==================== MODULE 8 INTERACTIVE ZONE MAPPER ==================== */
  const ZONE_MAP_INFO = {
    zone1: {
      title: "المنطقة 1: الجذور",
      chemistry: "شعر بكر وقوي، لكن دفء الرأس يسرّع الخلطة عليه.",
      developer: "10 إلى 20 Vol",
      timing: "بعد الوسط، وأقصر مدة",
      overlapRisk: "الشعرة قوية. الخطر على الفروة، ومن الجذور المتوهجة.",
      tip: "انتظري حتى يقترب الوسط من الدرجة، ثم ضعي خلطة الجذور."
    },
    zone2: {
      title: "المنطقة 2: خط الالتقاء",
      chemistry: "هنا ينتهي الشعر الجديد ويبدأ القديم. أكثر مكان تنقطع عنده الشعرة.",
      developer: "بلا خلطة: اتركي 2–3 ملم",
      timing: "راقبيه طوال الوقت",
      overlapRisk: "الأعلى. إذا لمست الخلطة القديم، تداخلت معه.",
      tip: "الفرق الصغير الباقي نخفيه بالرنساج، لا بخلطة فوقه."
    },
    zone3: {
      title: "المنطقة 3: الوسط",
      chemistry: "بعيد عن دفء الرأس، فيحتاج وقتاً أطول. وقد نجد فيه خصلاً شقراء بجانب شعر بني.",
      developer: "20 Vol على البني فقط",
      timing: "أولاً، وأطول مدة",
      overlapRisk: "متوسط، ويصير عالياً إذا لم نفصل الخصل الشقراء.",
      tip: "أخرجي الخصل الشقراء بذيل المشط، وادهنيها ببلسم، وغلّفي البني وحده."
    },
    zone4: {
      title: "المنطقة 4: الأطراف القديمة",
      chemistry: "أقدم شعر، وأكثره مسامية وضعفاً.",
      developer: "لا سحب. 5 إلى 10 Vol للرنساج فقط",
      timing: "معزولة، والرنساج عليها آخراً",
      overlapRisk: "عالٍ جداً. قد تنقطع، وقد تصير رمادية من الرنساج.",
      tip: "رشّي موحّد المسامية قبل الرنساج، وافحصي كل دقيقتين."
    }
  };

  function buildZoneMapperWidgetHtml() {
    const active = state.activeZoneMap || "zone2";
    const info = ZONE_MAP_INFO[active] || ZONE_MAP_INFO.zone2;
    return `
      <div class="widget-card" id="widget-zone-mapper">
        <div class="widget-header">
          <h4>اضغطي: أربع مناطق في خصلة واحدة</h4>
          <span class="widget-hint">كل جزء له خلطة ووقت وخطر</span>
        </div>
        <div class="zone-mapper-grid">
          <div class="zone-svg-box">
            <svg viewBox="0 0 220 310" role="img" aria-label="خريطة تفاعلية لمناطق الشعرة الأربع">
              <defs>
                <linearGradient id="z1g" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stop-color="#2a1b14"/><stop offset="45%" stop-color="#4e3528"/><stop offset="100%" stop-color="#231610"/>
                </linearGradient>
                <linearGradient id="z2g" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stop-color="#4a3123"/><stop offset="50%" stop-color="#b8763f"/><stop offset="100%" stop-color="#3c261a"/>
                </linearGradient>
                <linearGradient id="z3g" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stop-color="#5d4230"/><stop offset="30%" stop-color="#e3c683"/><stop offset="55%" stop-color="#4a3324"/><stop offset="78%" stop-color="#e7ce8e"/><stop offset="100%" stop-color="#473022"/>
                </linearGradient>
                <linearGradient id="z4g" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stop-color="#d8bf84"/><stop offset="45%" stop-color="#f5ebc8"/><stop offset="100%" stop-color="#cfba86"/>
                </linearGradient>
              </defs>
              <!-- Hair silhouette clipped rounded top and tapered bottom -->
              <rect x="64" y="14" width="92" height="58" rx="18" fill="url(#z1g)" stroke="${active === "zone1" ? "#d4af7a" : "rgba(255,255,255,0.28)"}" stroke-width="${active === "zone1" ? 4.5 : 1.5}" class="zone-segment ${active === "zone1" ? "selected" : ""}" data-zone-map="zone1" />
              <rect x="64" y="76" width="92" height="44" rx="10" fill="url(#z2g)" stroke="${active === "zone2" ? "#d4af7a" : "rgba(255,255,255,0.28)"}" stroke-width="${active === "zone2" ? 4.5 : 1.5}" class="zone-segment ${active === "zone2" ? "selected" : ""}" data-zone-map="zone2" />
              <rect x="64" y="124" width="92" height="92" rx="10" fill="url(#z3g)" stroke="${active === "zone3" ? "#d4af7a" : "rgba(255,255,255,0.28)"}" stroke-width="${active === "zone3" ? 4.5 : 1.5}" class="zone-segment ${active === "zone3" ? "selected" : ""}" data-zone-map="zone3" />
              <path d="M64 220 H156 V266 C156 286 138 298 110 298 C82 298 64 286 64 266 Z" fill="url(#z4g)" stroke="${active === "zone4" ? "#d4af7a" : "rgba(255,255,255,0.3)"}" stroke-width="${active === "zone4" ? 4.5 : 1.5}" class="zone-segment ${active === "zone4" ? "selected" : ""}" data-zone-map="zone4" />
              <!-- Zone Labels -->
              <text x="110" y="47" text-anchor="middle" fill="#fffdf9" font-size="11.5" font-weight="700" pointer-events="none">1 • الجذور البكر</text>
              <text x="110" y="102" text-anchor="middle" fill="#fffdf9" font-size="11" font-weight="700" pointer-events="none">2 • خط الالتقاء</text>
              <text x="110" y="174" text-anchor="middle" fill="#1f1916" font-size="11.5" font-weight="800" pointer-events="none">3 • المنتصف</text>
              <text x="110" y="260" text-anchor="middle" fill="#3a2f20" font-size="11.5" font-weight="800" pointer-events="none">4 • الأطراف</text>
            </svg>
            <div class="anatomy-pills">
              <button type="button" class="anatomy-pill ${active === "zone1" ? "active" : ""}" data-zone-map="zone1">الجذور</button>
              <button type="button" class="anatomy-pill ${active === "zone2" ? "active" : ""}" data-zone-map="zone2">خط الالتقاء</button>
              <button type="button" class="anatomy-pill ${active === "zone3" ? "active" : ""}" data-zone-map="zone3">المنتصف</button>
              <button type="button" class="anatomy-pill ${active === "zone4" ? "active" : ""}" data-zone-map="zone4">الأطراف</button>
            </div>
          </div>
          <div class="anatomy-info">
            <h5>${escapeHtml(info.title)}</h5>
            <p><strong>ماذا نعرف عنها؟</strong> ${escapeHtml(info.chemistry)}</p>
            <div class="zone-meta-grid">
              <div class="zone-meta-pill"><span>قوة الأوكسجين</span><strong>${escapeHtml(info.developer)}</strong></div>
              <div class="zone-meta-pill"><span>متى؟</span><strong>${escapeHtml(info.timing)}</strong></div>
              <div class="zone-meta-pill" style="grid-column:1/-1;"><span>الخطر</span><strong>${escapeHtml(info.overlapRisk)}</strong></div>
            </div>
            <p style="margin:0.8rem 0 0;font-size:0.87rem;"><strong>ماذا أفعل؟</strong> ${escapeHtml(info.tip)}</p>
          </div>
        </div>
      </div>`;
  }

  /* ==================== LESSON RENDERER ==================== */
  function renderLesson() {
    const container = document.getElementById("lesson-container");
    if (!container) return;

    const idx = CURRICULUM.modules.findIndex((m) => m.id === state.activeModuleId);
    const mod = CURRICULUM.modules[idx >= 0 ? idx : 0];
    const prevMod = idx > 0 ? CURRICULUM.modules[idx - 1] : null;
    const nextMod = idx < CURRICULUM.modules.length - 1 ? CURRICULUM.modules[idx + 1] : null;
    const isDone = state.completedModules.includes(mod.id);
    const modAnswers = state.checkpointAnswers[mod.id] || {};
    const cpLeft = mod.checkpoint.filter((q, i) => typeof modAnswers[i] !== "number").length;
    const cpWrong = mod.checkpoint.filter((q, i) => typeof modAnswers[i] === "number" && modAnswers[i] !== q.correctIndex).length;

    const tryHtml = (x, label) => `<details class="try-it"><summary><b>${label}</b>${x.q}</summary><p>${x.a}</p></details>`;
    const renderSection = (sec) => {
      let html = `<section class="lesson-section"><h3>${escapeHtml(sec.heading)}</h3>${buildNewTermsHtml(sec.newTerms)}`;
      if (Array.isArray(sec.paragraphs)) {
        html += sec.paragraphs.map((p) => `<p>${p}</p>`).join("");
      }
      if (Array.isArray(sec.bullets)) {
        html += `<ul class="lesson-bullets">${sec.bullets.map((b) => `<li>${b}</li>`).join("")}</ul>`;
      }
      if (Array.isArray(sec.figures)) html += sec.figures.map((id) => VIS.figure(id)).join("");
      if (sec.service) html += buildServiceHtml(sec.service);
      if (sec.table) {
        html += `
          <div class="table-wrap">
            <table class="sci-table">
              <thead><tr>${sec.table.headers.map((h) => `<th>${h}</th>`).join("")}</tr></thead>
              <tbody>
                ${sec.table.rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`).join("")}
              </tbody>
            </table>
          </div>`;
      }
      if (sec.cases) html += sec.cases.map((x) => tryHtml(x, "حلّي بنفسك")).join("");
      if (sec.callout) {
        html += `
          <div class="callout ${escapeHtml(sec.callout.type || "gold")}">
            <span class="callout-title">${escapeHtml(sec.callout.title)}</span>
            <div>${sec.callout.text}</div>
          </div>`;
      }
      if (sec.tryIt) html += tryHtml(sec.tryIt, "فكّري أولاً");
      html += `</section>`;
      return html;
    };

    const checkpointHtml = `
      <div class="checkpoint-box">
        <div class="checkpoint-header">
          <h3>اختبار فهم سريع للوحدة (${mod.checkpoint.length} أسئلة)</h3>
          <span class="tag ${isDone ? "tag-success" : "tag-gold"}">
            ${isDone ? "✓ الوحدة مكتملة" : "كلها صحيحة = وحدة مكتملة"}
          </span>
        </div>
        ${mod.checkpoint.map((q, qi) => {
          const picked = modAnswers[qi];
          const answered = typeof picked === "number";
          const isCorrect = picked === q.correctIndex;
          return `
            <div class="quiz-question-card">
              <div class="quiz-question-text">${qi + 1}. ${q.question}</div>
              ${quizImage(q)}
              <div class="quiz-options">
                ${shuffledOrder(q.options.length, mod.id + qi + "-" + (state.checkpointSeed[mod.id] || 0)).map((oi) => {
                  const opt = q.options[oi];
                  let cls = "";
                  if (answered) {
                    if (oi === q.correctIndex) cls = "correct";
                    else if (oi === picked) cls = "wrong";
                  }
                  return `<button type="button" class="quiz-option ${cls}" data-cp-mod="${mod.id}" data-cp-q="${qi}" data-cp-opt="${oi}" ${answered ? "disabled" : ""}>${opt}</button>`;
                }).join("")}
              </div>
              ${answered ? `
                <div class="quiz-explanation ${isCorrect ? "ok" : "err"}">
                  <strong>${isCorrect ? "صحيح." : "ليس تماماً:"}</strong>
                  ${q.explanation}
                </div>` : ""}
            </div>`;
        }).join("")}
        ${cpLeft === 0 && cpWrong ? `
          <div class="cp-retry">
            <p>${isDone ? "" : `بقي ${cpWrong === 1 ? "سؤال واحد" : cpWrong + " أسئلة"} لم تصيبيه. راجعي الشرح، ثم أعيدي.`}</p>
            <button type="button" class="btn btn-primary" data-cp-retry="${mod.id}">أعيدي الأسئلة</button>
          </div>` : ""}
        ${cpLeft === 0 && !cpWrong ? `<p class="tool-note">ستعود هذه الأسئلة في صفحة «المراجعة» بعد أيام، حتى لا تنسيها.</p>` : ""}
      </div>`;

    const widgets = (mod.interactiveWidget === "hair-anatomy" ? buildAnatomyWidgetHtml() : "") + (mod.interactiveWidget === "zone-mapper" ? buildZoneMapperWidgetHtml() : "") + (mod.interactiveWidget === "price" ? buildPriceHtml() : "");

    container.innerHTML = `
      <header class="lesson-header">
        <div class="lesson-badges">
          <span class="tag ${mod.phase === "basics" ? "tag-gold" : mod.phase === "mastery" ? "tag-mastery" : "tag-plum"}">
            ${mod.phase === "basics" ? "المرحلة 1 • الأساسيات العلمية" : mod.phase === "mastery" ? "المرحلة 3 • الاحتراف والحالات المعقّدة" : "المرحلة 2 • التطبيق العملي"}
          </span>
          <span class="tag tag-neutral">الوحدة ${mod.number} من ${CURRICULUM.modules.length}</span>
          <span class="tag tag-neutral">⏱ ${escapeHtml(mod.duration)}</span>
          ${isDone ? `<span class="tag tag-success">✓ تم إتمامها</span>` : ""}
        </div>
        <h2 class="lesson-title">${escapeHtml(mod.title)}</h2>
        <p class="lesson-subtitle">${escapeHtml(mod.subtitle)}</p>
      </header>

      <div class="objectives-box">
        <h3>أهداف هذه الوحدة</h3>
        <ul>${mod.objectives.map((o) => `<li>${escapeHtml(o)}</li>`).join("")}</ul>
      </div>

      ${buildRecallHtml(mod)}

      ${mod.sections.map((sec, i) => renderSection(sec) + (i === (mod.widgetAfter || 0) ? widgets : "")).join("")}

      ${mod.practice ? buildPracticeHtml(mod) : ""}

      ${mod.secondaryWidget === "ph-scale" ? buildPhWidgetHtml() : ""}

      ${[].concat(mod.quickLabLink || []).map((l) => `
        <div class="quick-lab-cta">
          <div>
            <strong>${escapeHtml(l.title)}</strong>
            <div style="font-size:0.86rem;color:var(--text-secondary);margin-top:0.2rem;">${escapeHtml(l.desc)}</div>
          </div>
          <button type="button" class="btn btn-primary btn-sm" data-goto-lab="${l.tab}">افتحي الأداة التفاعلية ←</button>
        </div>`).join("")}

      <div class="two-col-cards">
        <div class="summary-card golden">
          <h4>✦ القواعد الذهبية لهذه الوحدة</h4>
          <ul>${mod.goldenRules.map((r) => `<li>${escapeHtml(r)}</li>`).join("")}</ul>
        </div>
        <div class="summary-card mistakes">
          <h4>⚠ أخطاء شائعة تجنّبيها</h4>
          <ul>${mod.commonMistakes.map((m) => `<li>${escapeHtml(m)}</li>`).join("")}</ul>
        </div>
      </div>

      ${buildLearnedHtml(mod)}

      ${checkpointHtml}

      ${buildSourcesHtml(mod)}

      <div class="lesson-nav-footer">
        <div>
          ${prevMod ? `<button type="button" class="btn btn-secondary" data-module-id="${prevMod.id}">→ السابقة: ${escapeHtml(prevMod.title)}</button>` : ""}
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:0.6rem;">
          ${nextMod
            ? `<button type="button" class="btn btn-primary" data-module-id="${nextMod.id}">التالية: ${escapeHtml(nextMod.title)} ←</button>`
            : `<button type="button" class="btn btn-primary" data-goto-view="exam">انتقلي للاختبار والشهادة ←</button>`}
        </div>
      </div>
    `;
    markTerms(container.querySelectorAll(".lesson-section, .objectives-box, .summary-card"));
  }

  /* حاسبة السعر: كلفة الساعة × المدة + المواد، ثم الربح */
  const PRICE_FIELDS = [["fixed", "مصاريف الشهر (إيجار، كهرباء، أدوات)", 10], ["income", "الدخل الذي تريدينه في الشهر", 10], ["hours", "ساعات العمل المحجوزة في الشهر", 1], ["service", "مدة الخدمة بالساعات، مع التنظيف", 0.25], ["materials", "كلفة المواد لهذه الخدمة", 0.5], ["profit", "الربح %", 1]];
  function priceResultHtml() {
    const p = state.price, n = (v) => (Math.round(v * 10) / 10).toString();
    if (!(p.hours > 0) || !(p.service > 0) || !(p.profit >= 0 && p.profit < 90) || p.fixed < 0 || p.income < 0 || p.materials < 0) return "<p>اكتبي أرقاماً موجبة: الساعات أكبر من صفر، والربح أقل من 90%.</p>";
    const hour = (p.fixed + p.income) / p.hours, cost = hour * p.service + p.materials;
    return `<p class="price-main">أقل سعر: <strong>${Math.ceil(cost / (1 - p.profit / 100))}</strong></p><p>كلفة الساعة ${n(hour)}، وكلفة الخدمة عليك ${n(cost)}. أقل من ذلك خسارة.</p>`;
  }
  function buildPriceHtml() {
    return `
      <div class="widget-card" id="widget-price">
        <div class="widget-header"><h4>احسبي سعر خدمتك</h4><span class="widget-hint">غيّري الأرقام، بعملة بلدك. تُحفظ على جهازك فقط.</span></div>
        <div class="price-grid">${PRICE_FIELDS.map(([k, label, step]) => `<div class="control-group"><label for="price-${k}">${label}</label><input id="price-${k}" class="styled-input" type="number" inputmode="decimal" min="0" step="${step}" data-price="${k}" value="${state.price[k]}"></div>`).join("")}</div>
        <div class="price-out" id="price-out" aria-live="polite">${priceResultHtml()}</div>
        <p class="tool-note">قارني النتيجة بأسعار منطقتك. أعلى منها بكثير؟ راجعي المصاريف أو المدة قبل أن تخفضي السعر.</p>
      </div>`;
  }

  const quizImage = (q) => (q.img ? `<div class="quiz-img fig-art" data-zoom tabindex="0" role="button" aria-label="تكبير صورة السؤال"><img data-gen="${q.img}" alt="صورة شعر للسؤال"></div>` : "");
  const lookCard = (spec, title, sub) => `<figure class="look-card"><div class="fig-art" data-zoom tabindex="0" role="button" aria-label="تكبير: ${escapeHtml(title)}"><img data-gen="${spec}" alt="${escapeHtml(title + ": " + sub)}"></div><figcaption><strong>${escapeHtml(title)}</strong><span>${escapeHtml(sub)}</span></figcaption></figure>`;

  /* خدمة كاملة: القصة، والخلطة، والخطوات بالدقائق، وعلامات التوقف */
  function buildServiceHtml(v) {
    return `
      <div class="service">
        <div class="service-top">
          <div class="look-row is-two">${lookCard(v.before[0], "قبل", v.before[1])}${lookCard(v.after[0], "الهدف", v.after[1])}</div>
          <div>
            <p>${v.story}</p>
            <dl class="service-facts"><div><dt>المستوى</dt><dd>${v.level}</dd></div><div><dt>الوقت</dt><dd>${v.time}</dd></div><div><dt>تدرّبي قبلها على</dt><dd>${v.need} <button type="button" class="text-link-btn" data-module-id="mod-practice">دفتر التدريب</button></dd></div></dl>
            <div class="service-mix">
              <h4>الخلطة</h4>
              <ul>${v.mix.map(([n, w]) => `<li><span>${n}</span><b>${w}</b></li>`).join("")}</ul>
              <p><strong>النسبة ${v.ratio}.</strong> ${v.mixNote}</p>
            </div>
          </div>
        </div>
        <h4>الخطوات</h4>
        <ol class="service-steps">
          ${v.steps.map(([min, act, ok]) => `<li><b class="service-min">${/^\d/.test(min) ? "د " : ""}<span>${min}</span></b><div><p>${act}</p><p class="service-ok">${ok}</p></div></li>`).join("")}
        </ol>
        <p class="tool-note">«د» هي الدقيقة من بداية الجلسة، لمن تعمل بهدوء. تحت كل خطوة علامة العمل الصحيح.</p>
        ${v.extra ? `<div class="callout info"><div>${v.extra}</div></div>` : ""}
        <div class="callout danger"><span class="callout-title">توقفي إذا</span><ul class="service-stops">${v.stops.map((x) => `<li>${x}</li>`).join("")}</ul></div>
        <div class="service-card"><strong>مثال لما تكتبينه في البطاقة</strong><p>${v.card}</p></div>
      </div>`;
  }

  /* ==================== TERMS: تُشرح عند أول ظهور ثم يُذكَّر بها ==================== */
  const termThumb = (t) => (t.img ? `<img data-gen="${t.img}" alt="">` : `<span class="term-letter" aria-hidden="true">${escapeHtml(t.ar.replace(/^ال/, "").charAt(0))}</span>`);

  function buildNewTermsHtml(list) {
    if (!list || !list.length) return "";
    return `
      <div class="new-terms">
        <span class="new-terms-title">${list.length === 1 ? "كلمة جديدة" : "كلمات جديدة"}</span>
        <div class="new-terms-grid">
          ${list.map((t) => `
            <div class="term-card">
              ${termThumb(t)}
              <div><strong>${escapeHtml(t.ar)}</strong> <small dir="ltr">${escapeHtml(t.en)}</small>
                <p>${escapeHtml(t.say)}</p><p class="term-ex">${escapeHtml(t.ex)}</p></div>
            </div>`).join("")}
        </div>
      </div>`;
  }

  function buildRecallHtml(mod) {
    if (!mod.recall || !mod.recall.length) return "";
    return `
      <div class="recall-box">
        <h3>قبل أن نبدأ: هل تتذكرين؟</h3>
        <p>سنحتاج هذه الكلمات الآن. قولي معناها لنفسك، ثم افتحي للتأكد.</p>
        <div class="recall-grid">
          ${mod.recall.map((t) => `<details><summary>${escapeHtml(t.ar)}</summary><p>${escapeHtml(t.say)}</p><p class="term-ex">${escapeHtml(t.ex)}</p></details>`).join("")}
        </div>
      </div>`;
  }

  function buildLearnedHtml(mod) {
    if (!mod.newTerms || !mod.newTerms.length) return "";
    return `
      <div class="learned-box">
        <h3>كلمات صارت معك من هذا الدرس</h3>
        <div class="learned-chips">${mod.newTerms.map((t) => `<button type="button" class="chip-btn" data-term="${t.id}">${escapeHtml(t.ar)}</button>`).join("")}</div>
      </div>`;
  }

  /* يضع خطاً منقّطاً تحت أول ظهور لكل مصطلح في كل قطعة نص، والضغط عليه يذكّر بمعناه */
  function markTerms(roots) {
    if (!CURRICULUM.findTerm) return;
    roots.forEach((root) => {
      const used = new Set();
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode: (n) => (n.parentElement.closest("button, h3, h4, a, code, figure, svg, select, label, summary, th, .new-terms, .term") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT)
      });
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach((node) => {
        for (;;) {
          let hit = null;
          TERMS.forEach((t) => {
            if (used.has(t.id)) return;
            const f = CURRICULUM.findTerm(t, node.data);
            if (f && (!hit || f.i < hit.i || (f.i === hit.i && f.len > hit.len))) hit = { ...f, t };
          });
          if (!hit) break;
          used.add(hit.t.id);
          const word = node.splitText(hit.i);
          const rest = word.splitText(hit.len);
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "term";
          btn.dataset.term = hit.t.id;
          btn.textContent = word.data;
          word.replaceWith(btn);
          node = rest;
        }
      });
    });
  }

  let termOpener = null;
  function openTerm(btn) {
    const t = TERMS.find((x) => x.id === btn.dataset.term), pop = document.getElementById("term-pop");
    if (!t || !pop) return;
    const home = CURRICULUM.modules.find((m) => m.id === t.home);
    pop.innerHTML = `
      <button type="button" class="term-close" data-term-close aria-label="إغلاق">✕</button>
      <div class="term-card">${termThumb(t)}<div><strong>${escapeHtml(t.ar)}</strong> <small dir="ltr">${escapeHtml(t.en)}</small>
        <p>${escapeHtml(t.say)}</p><p class="term-ex">${escapeHtml(t.ex)}</p></div></div>
      ${state.activeView === "curriculum" && state.activeModuleId === t.home ? "" : `<button type="button" class="text-link-btn" data-term-home="${t.id}">شرحناها في الوحدة ${home.number}: افتحيها</button>`}`;
    pop.hidden = false;
    VIS.hydrate(pop);
    termOpener = btn;
    // قرب الكلمة على الشاشات الواسعة، وأسفل الشاشة على الجوال (من ملف التنسيق)
    pop.style.top = pop.style.left = "";
    if (window.innerWidth >= 780) {
      const r = btn.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
      pop.style.left = Math.max(12, Math.min(document.documentElement.clientWidth - w - 12, r.left + r.width / 2 - w / 2)) + "px";
      pop.style.top = (r.bottom + h + 14 < window.innerHeight ? r.bottom + 8 : Math.max(12, r.top - h - 8)) + "px";
    }
    pop.focus({ preventScroll: true });
  }
  function closeTerm(refocus) {
    const pop = document.getElementById("term-pop");
    if (!pop || pop.hidden) return;
    pop.hidden = true;
    if (refocus && termOpener && termOpener.isConnected) termOpener.focus({ preventScroll: true });
  }

  /* مراجعة سريعة بترتيب الدروس، وليست مكان التعلّم */
  function buildWordsHtml() {
    return CURRICULUM.modules.filter((m) => m.newTerms && m.newTerms.length).map((m) => `
      <section class="words-group">
        <h3 class="gallery-heading">الوحدة ${m.number}: ${escapeHtml(m.title)}</h3>
        <div class="new-terms-grid">${m.newTerms.map((t) => `
          <div class="term-card">${termThumb(t)}<div><strong>${escapeHtml(t.ar)}</strong> <small dir="ltr">${escapeHtml(t.en)}</small><p>${escapeHtml(t.say)}</p><p class="term-ex">${escapeHtml(t.ex)}</p></div></div>`).join("")}</div>
        <button type="button" class="text-link-btn" data-module-id="${m.id}">افتحي الدرس</button>
      </section>`).join("");
  }

  /* ==================== LAB: WHAT HAPPENS IF ==================== */
  function renderWhatIf() {
    const panel = document.getElementById("lab-panel-whatif");
    if (!panel) return;
    const r = LAB.whatIf(state.whatif), a = r.input;
    state.whatif = a;
    const F = LAB.whatIfFields, bleach = a.product === "bleach", devs = LAB.whatIfDevs[a.product];
    const sel = (key, label, opts) => `
      <div class="control-group">
        <label for="wi-${key}">${label}</label>
        <select id="wi-${key}" class="styled-select" data-wi="${key}">${opts.map(([v, t]) => `<option value="${v}" ${String(a[key]) === String(v) ? "selected" : ""}>${escapeHtml(t)}</option>`).join("")}</select>
      </div>`;
    const levels = LAB.levels.map((l) => [l.level, `${l.level}: ${l.nameAr}`]);
    const rawLevels = LAB.levels.map((l) => [l.level, `${l.level}: ${l.pigmentName}`]);
    const tones = Object.entries(LAB.tones).sort((x, y) => x[0].localeCompare(y[0])).map(([k, t]) => [k, `${t.label} \u200E.${k}`]);
    const mod = CURRICULUM.modules.find((m) => m.id === r.lesson);
    const icon = { good: "✓", warn: "!", bad: "✕", stop: "✕" }[r.status];
    const shot = (spec, step, name) => `<figure class="look-card"><div class="fig-art" data-zoom tabindex="0" role="button" aria-label="تكبير: ${step}"><img data-gen="${spec}" alt="${escapeHtml(step + ": " + name)}"></div><figcaption><strong>${step}</strong><span>${escapeHtml(name)}</span></figcaption></figure>`;
    const list = (items) => `<ul>${items.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul>`;
    panel.innerHTML = `
      <div class="tool-head">
        <h3>شو بصير لو؟</h3>
        <p>اختاري الشعر والمنتج، وخمّني النتيجة قبل أن تنظري. هنا الخطأ مجاني.</p>
      </div>
      <div class="wi-presets" role="group" aria-label="تجارب جاهزة">
        ${LAB.whatIfPresets.map(([t], i) => `<button type="button" class="chip-btn" data-wi-preset="${i}">${t}</button>`).join("")}
      </div>
      <div class="sim-grid">
        <div class="sim-controls">
          <h4 class="wi-step">1. الشعر</h4>
          ${sel("hair", F.hair[0], F.hair[1])}
          ${sel("level", a.hair === "bleached" ? "اللون الظاهر بعد السحب" : "درجة الشعر الآن", a.hair === "bleached" ? rawLevels : levels)}
          ${a.hair === "dyed" || a.hair === "bleached" || a.hair === "henna" ? sel("natural", "درجة الجذور الطبيعية", a.hair === "bleached" ? levels.filter(([l]) => l <= a.level) : levels) : ""}
          <div class="wi-two">${sel("porosity", F.porosity[0], F.porosity[1])}${sel("condition", F.condition[0], F.condition[1])}</div>
          <h4 class="wi-step">2. المنتج</h4>
          ${sel("product", F.product[0], F.product[1])}
          ${bleach ? "" : `<div class="wi-two">${sel("dyeLevel", "درجة الصبغة", levels)}${sel("tone", "الانعكاس", tones)}</div>`}
          <h4 class="wi-step">3. التنفيذ</h4>
          <div class="wi-two">${devs[0] === 0 ? `<div class="control-group"><span class="wi-label">الأوكسجين</span><p class="wi-none">بلا أوكسجين</p></div>` : sel("dev", "الأوكسجين", devs.map((v) => [v, v + " Vol"]))}${sel("time", F.time[0], F.time[1])}</div>
        </div>
        <div aria-live="polite" class="wi-result">
          <div class="dx-verdict wi-${r.status}">
            <span class="dx-light" aria-hidden="true">${icon}</span>
            <div><strong>${escapeHtml(r.title)}</strong><span>${escapeHtml(r.result)}</span></div>
          </div>
          <div class="look-row ${r.later ? "" : "is-two"}">
            ${shot(r.before, "قبل", r.beforeName)}
            ${shot(r.after, r.status === "stop" ? "الخطر" : "النتيجة", r.status === "stop" ? "تقصف محتمل" : r.result)}
            ${r.later ? shot(r.later, "بعد نحو شهرين", r.laterText) : ""}
          </div>
          ${r.warn.map((w) => `<div class="callout danger"><div>${escapeHtml(w)}</div></div>`).join("")}
          <div class="wi-explain">
            <div class="dx-list is-care"><h4>لماذا؟</h4>${list(r.why)}</div>
            <div class="dx-list wi-fix"><h4>${r.status === "good" ? "حافظي عليها" : "ماذا أفعل؟"}</h4>${list(r.fix)}</div>
          </div>
          <div class="wi-actions">
            ${r.next ? `<button type="button" class="btn btn-primary" data-wi-next>${escapeHtml(r.next.label)}</button>` : ""}
            ${mod ? `<button type="button" class="btn btn-secondary" data-module-id="${mod.id}">الدرس: ${escapeHtml(mod.title)}</button>` : ""}
          </div>
          <p class="tool-note">الصورة لشعر حقيقي، ونحن نعدّل لونها حسب نموذج تعليمي مبسّط. شعرك قد يعطي نتيجة مختلفة، واختبار الخصلة هو الحكم.</p>
        </div>
      </div>`;
    markTerms(panel.querySelectorAll(".wi-explain"));
  }

  /* ==================== PRACTICE PLAN & SOURCES ==================== */
  function buildPracticeHtml(mod) {
    const isOn = (p) => state.practiceDone.includes(p.id);
    const done = mod.practice.filter(isOn).length;
    return `
      <div class="widget-card" id="widget-practice">
        <div class="widget-header">
          <h4>دفتر التدريب: ${done} من ${mod.practice.length} تمريناً</h4>
          <span class="widget-hint">بعد كل محاولة قارني عملك بمعيار النجاح، وكوني صريحة. التمرين يكتمل بنجاحين متتاليين، والفشل يعيد العدّ. يُحفظ على هذا الجهاز.</span>
        </div>
        <div class="practice-bar"><span style="width:${Math.round((done / mod.practice.length) * 100)}%"></span></div>
        <ol class="practice-list">
          ${mod.practice.map((p) => {
            const on = isOn(p), wins = on ? 2 : state.practiceWins[p.id] || 0;
            return `
              <li class="${on ? "done" : ""}">
                <div class="practice-item">
                  <div class="practice-body">
                    <small>${escapeHtml(p.week)}</small>
                    <strong>${escapeHtml(p.title)}</strong>
                    <span>${escapeHtml(p.how)}</span>
                    <em>معيار النجاح: ${escapeHtml(p.pass)}</em>
                  </div>
                  <div class="practice-act">
                    <span class="practice-wins">${on ? "✓ أتقنتِه" : wins ? "نجاح واحد، بقي واحد" : "لم يبدأ العدّ"}</span>
                    ${on
                      ? `<button type="button" class="btn btn-secondary btn-sm" data-practice="${p.id}" data-try="0" aria-label="إعادة العدّ: ${escapeHtml(p.title)}">أعيدي العدّ</button>`
                      : `<button type="button" class="btn btn-primary btn-sm" data-practice="${p.id}" data-try="1" aria-label="نجحت: ${escapeHtml(p.title)}">نجحت</button>
                         ${wins ? `<button type="button" class="btn btn-secondary btn-sm" data-practice="${p.id}" data-try="0" aria-label="لم أنجح: ${escapeHtml(p.title)}">لم أنجح</button>` : ""}`}
                  </div>
                </div>
              </li>`;
          }).join("")}
        </ol>
      </div>`;
  }

  /* ==================== LAB: EYE TRAINER ==================== */
  let eyeQ = null, eyePicked = null, eyeRuler = false;
  const eyeRec = (id) => state.eye[id] || { log: [], ok: false };
  const eyeDone = () => EYE.skills.filter((k) => eyeRec(k.id).ok).length;
  function newEyeQuestion() {
    const skill = EYE.skills.find((k) => k.id === state.eyeSkill), log = eyeRec(skill.id).log, last = eyeQ && eyeQ.key;
    // أصعب بعد 4 إجابات صحيحة من آخر 5
    const hard = log.length >= 5 && log.slice(-5).filter(Boolean).length >= 4;
    for (let i = 0; i < 20; i++) { eyeQ = { ...skill.make(hard), skill: skill.id, hard }; if (eyeQ.key !== last) break; }
    eyePicked = null;
  }
  function renderEye() {
    const panel = document.getElementById("lab-panel-eye");
    if (!panel) return;
    if (!eyeQ || eyeQ.skill !== state.eyeSkill) newEyeQuestion();
    const q = eyeQ, answered = eyePicked !== null, rec = eyeRec(q.skill), good = rec.log.filter(Boolean).length;
    const right = q.options.find((o) => o.ok), mine = answered ? q.options[eyePicked] : null;
    const cmp = answered && !mine.ok && mine.img ? [[right.img, "الصحيح", right.cap], [mine.img, "اختيارك", mine.cap]] : answered && q.result ? [[q.img, "قبل", "بعد السحب"], [q.result[0], "بعد", q.result[1]]] : [];
    panel.innerHTML = `
      <div class="tool-head">
        <h3>درّبي عينك</h3>
        <p>انظري، وقرّري، ثم اقرئي السبب. تتقنين المهارة عندما تصيبين ${EYE.pass} من آخر ${EYE.window}.</p>
      </div>
      <div class="eye-skills" role="group" aria-label="المهارات">
        ${EYE.skills.map((k) => { const r = eyeRec(k.id); return `<button type="button" class="chip-btn ${k.id === q.skill ? "active" : ""}" data-eye-skill="${k.id}" aria-pressed="${k.id === q.skill}">${r.ok ? "✓ " : ""}${k.name}</button>`; }).join("")}
      </div>
      <div class="eye-grid">
        <div class="eye-photo fig-art" data-zoom tabindex="0" role="button" aria-label="تكبير الصورة"><img data-gen="${q.img}" alt="${q.alt}"></div>
        <div>
          <p class="eye-score"><span>آخر ${EYE.window}: <b>${good}</b> صحيحة من ${rec.log.length}${rec.ok ? " • أتقنتِها" : ""}</span>${q.hard ? `<span class="tag tag-plum">مستوى أصعب</span>` : ""}</p>
          <h4 class="eye-ask" id="eye-ask" tabindex="-1">${q.ask}</h4>
          ${q.facts ? `<dl class="eye-facts">${q.facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>` : ""}
          <div class="quiz-options">
            ${q.options.map((o, i) => `<button type="button" class="quiz-option ${answered ? (o.ok ? "correct" : i === eyePicked ? "wrong" : "") : ""}" data-eye-opt="${i}" ${answered ? "disabled" : ""}>${o.ltr ? `<bdi dir="ltr">${o.text}</bdi>` : o.text}</button>`).join("")}
          </div>
          <div aria-live="polite">
          ${answered ? `
            <div class="quiz-explanation ${mine.ok ? "ok" : "err"}"><strong>${mine.ok ? "صحيح." : "ليس هذا."}</strong> ${q.why}</div>
            ${cmp.length ? `<div class="look-row is-two">${cmp.map(([a, b, c]) => lookCard(a, b, c)).join("")}</div>` : ""}
            <button type="button" class="btn btn-primary" data-eye-next>الصورة التالية</button>` : ""}
          </div>
          ${q.ruler ? `<button type="button" class="text-link-btn" data-eye-ruler aria-expanded="${eyeRuler}">${eyeRuler ? "أخفي المسطرة" : "افتحي مسطرة الدرجات"}</button>
            ${eyeRuler ? `<div class="eye-ruler" role="img" aria-label="مسطرة الدرجات">${EYE.ruler[q.ruler].map(([n, spec]) => `<span><img data-gen="${spec}" alt=""><b>${n}</b></span>`).join("")}</div>` : ""}` : ""}
        </div>
      </div>
      <p class="tool-note">المحترفات يستعملن مسطرة ألوان أيضاً، فاستعمليها متى احتجتِ. ألوان الشاشات تختلف، لذلك أكملي التدريب على شعر حقيقي وكتالوج حقيقي.</p>`;
  }

  function buildSourcesHtml(mod) {
    const list = (mod.sources || []).map((k) => CURRICULUM.sources && CURRICULUM.sources[k]).filter(Boolean);
    if (!list.length) return "";
    return `
      <details class="sources-box">
        <summary>مصادر هذه الوحدة (${list.length})</summary>
        <ul>${list.map((s) => `<li><a href="${s.url}" target="_blank" rel="noopener noreferrer" dir="auto">${escapeHtml(s.label)}</a><span>${escapeHtml(s.note)}</span></li>`).join("")}</ul>
      </details>`;
  }

  /* ==================== GALLERY VIEW ==================== */
  function renderGallery() {
    const wrap = document.getElementById("gallery-container");
    if (!wrap) return;
    const cats = Object.entries(VIS.categories);
    const cat = state.galleryCategory;
    wrap.innerHTML = `
      <div class="filter-pills gallery-filters" role="group" aria-label="أقسام الدليل المصوّر">
        ${[["all", "الكل"], ...cats, ["words", "مراجعة الكلمات"]].map(([k, t]) => `<button type="button" class="filter-pill ${k === cat ? "active" : ""}" data-gallery-cat="${k}">${t}</button>`).join("")}
      </div>
      ${cat === "words" ? buildWordsHtml() : ""}
      ${cats.filter(([k]) => cat === "all" || cat === k).map(([k, t]) => `
        <h3 class="gallery-heading">${t}</h3>
        <div class="gallery-stack">${VIS.ids.filter((id) => VIS.meta[id].cat === k).map((id) => VIS.figure(id)).join("")}</div>`).join("")}
      ${buildPhotoCredits()}`;
  }

  /* كل المصوّرين والرخص، ومنها الصورتان اللتان نغيّر لونهما في المختبر */
  function buildPhotoCredits() {
    const all = Object.values((VIS.photos || {}).credits || {});
    if (!all.length) return "";
    return `
      <details class="photo-credits">
        <summary>مصادر الصور ورخصها (${all.length})</summary>
        <p>قصصنا الصور وصغّرناها، وفتّحنا إضاءة صورة الشعر السليم. الصورتان الأوليان نغيّر لون الشعر فيهما للشرح.</p>
        <ul>${all.map((c) => `<li dir="ltr"><a href="${c.url}" target="_blank" rel="noopener">${escapeHtml(c.by)}</a> · ${escapeHtml(c.license)}</li>`).join("")}</ul>
      </details>`;
  }

  /* ==================== LAB: DIAGNOSIS ASSISTANT ==================== */
  function renderDiagnosis() {
    const panel = document.getElementById("lab-panel-diagnosis");
    if (!panel) return;
    const r = LAB.assessHair(state.dx);
    const icon = { stop: "✕", wait: "⏸", care: "!", go: "✓" }[r.level];
    const list = (title, items, cls) => items.length ? `<div class="dx-list ${cls}"><h4>${title}</h4><ul>${items.map((x) => `<li>${x}</li>`).join("")}</ul></div>` : "";
    panel.innerHTML = `
      <div class="tool-head">
        <h3>مساعد التشخيص: هل أبدأ؟</h3>
        <p>أدخلي ما وجدتِه في الفحص. القرار يتبع أخطر نتيجة، لا المعدّل.</p>
      </div>
      <div class="sim-grid">
        <div class="sim-controls">
          ${LAB.dxFields.map((f) => `
            <div class="control-group">
              <label for="dx-${f.id}">${f.label}</label>
              <select id="dx-${f.id}" class="styled-select" data-dx="${f.id}">
                ${f.options.map(([v, t]) => `<option value="${v}" ${state.dx[f.id] === v ? "selected" : ""}>${t}</option>`).join("")}
              </select>
            </div>`).join("")}
        </div>
        <div aria-live="polite">
          <div class="dx-verdict dx-${r.level}">
            <span class="dx-light" aria-hidden="true">${icon}</span>
            <div><strong>${r.title}</strong><span>${r.subtitle}</span></div>
          </div>
          ${list("أسباب التوقف", r.stop, "is-stop")}
          ${list("أكملي هذا أولاً", r.wait, "is-wait")}
          ${list("تعديلات مهمة على الخطة", r.care, "is-care")}
          ${r.plan ? `
            <div class="metrics-row dx-plan">
              <div class="metric-box"><span>الطريقة</span><strong>${r.plan.method}</strong></div>
              <div class="metric-box"><span>الأوكسجين</span><strong>${r.plan.developer}</strong></div>
              <div class="metric-box"><span>الفحص</span><strong>${r.plan.check}</strong></div>
              <div class="metric-box"><span>عدد الجلسات</span><strong>${r.plan.sessions}</strong></div>
            </div>` : ""}
          ${r.figures.map((id) => VIS.figure(id)).join("")}
          <p class="tool-note">أداة تعليمية لا تغني عن الفحص المباشر ونشرة المنتج ورأي الطبيب عند وجود حساسية أو مرض في الفروة.</p>
        </div>
      </div>`;
  }

  /* ==================== LAB: QUANTITY & MIXING ==================== */
  function renderQuantity() {
    const panel = document.getElementById("lab-panel-quantity");
    if (!panel) return;
    const m = state.mix, r = LAB.calculateMix(m);
    const d = LAB.diluteDeveloper(m.devHigh, m.devLow, m.devTarget, r.dev);
    const sel = (key, label, opts, off) => `
      <div class="control-group">
        <label for="mix-${key}">${label}</label>
        <select id="mix-${key}" class="styled-select" data-mix="${key}" ${off ? "disabled" : ""}>
          ${opts.map(([v, t]) => `<option value="${v}" ${String(m[key]) === String(v) ? "selected" : ""}>${t}</option>`).join("")}
        </select>
      </div>`;
    const vols = (a) => a.map((v) => [v, v + " Vol (" + (v * 0.3).toFixed(1).replace(".0", "") + "%)"]);
    const what = m.service === "bleach" ? "بودرة السحب" : m.service === "toner" ? "خلطة الرنساج" : "الصبغة";
    panel.innerHTML = `
      <div class="tool-head">
        <h3>حاسبة الكميات والخلط</h3>
        <p>أوزان بداية تقديرية. نشرة المنتج تحدد النسبة، وكثافة الشعر تحدد الزيادة.</p>
      </div>
      <div class="sim-grid">
        <div class="sim-controls">
          ${sel("service", "نوع العمل", LAB.mixOptions.service)}
          ${sel("length", "طول الشعر", LAB.mixOptions.length, m.service === "roots")}
          ${sel("density", "الكثافة", LAB.mixOptions.density)}
          ${sel("ratio", "نسبة الخلط من النشرة", LAB.mixOptions.ratio)}
        </div>
        <div aria-live="polite">
          <div class="mix-visual" role="img" aria-label="${what} ${r.color} غراماً مع ${r.dev} غراماً من الأوكسجين">
            <div class="mix-bar">
              <span class="mix-a" style="flex:${r.color}"><b>${r.color} غ</b>${what}</span>
              <span class="mix-b" style="flex:${r.dev}"><b>${r.dev} غ</b>أوكسجين</span>
            </div>
            <p>المجموع <strong>${r.total} غ</strong>. المدى المعتاد (${what} وحدها): ${r.low}–${r.high} غ.</p>
          </div>
          ${r.batches > 1 ? `<div class="callout info"><span class="callout-title">اخلطي على ${r.batches} دفعات</span><div>كل دفعة نحو <strong>${r.perColor} غ</strong> + <strong>${r.perDev} غ</strong> أوكسجين، حتى تبقى الخلطة طازجة حتى آخر خصلة.</div></div>` : ""}
          ${m.service === "bleach" ? `<div class="callout danger"><span class="callout-title">قبل الخلط</span><div>قفازات، تهوية، ومؤقت. 20 Vol كحد أقصى على الفروة، والوقت الأقصى من نشرة المنتج.</div></div>` : ""}
          <div class="dilute-box">
            <h4>عندي أوكسجين بقوتين وأريد قوة بينهما</h4>
            <div class="dilute-row">
              ${sel("devHigh", "القوي", vols([20, 30, 40]))}
              ${sel("devLow", "الخفيف", vols([5, 10]))}
              ${sel("devTarget", "المطلوب", vols([10, 15, 20, 25]))}
            </div>
            <p>${d ? `لتحضير ${r.dev} غ: زِني <strong>${d.high} غ</strong> من القوي و<strong>${d.low} غ</strong> من الخفيف.` : "القوة المطلوبة يجب أن تكون بين القوتين المختارتين."}</p>
            <small>من الماركة والنوع نفسيهما فقط، وللاستخدام فوراً.</small>
          </div>
        </div>
      </div>`;
  }

  /* ==================== LIGHTBOX ==================== */
  let zoomOpener = null;
  function openZoom(el) {
    const dlg = document.getElementById("zoom-dialog");
    const art = el.querySelector("svg, img, .pair");
    if (!dlg || !dlg.showModal || !art) return;
    const panel = el.closest(".fig-panel");
    const fig = el.closest(".fig");
    const cap = panel ? panel.querySelector("strong") : fig && fig.querySelector("figcaption");
    const sub = panel && panel.querySelector("span");
    dlg.querySelector(".zoom-art").replaceChildren(art.cloneNode(true));
    dlg.querySelector(".zoom-title").textContent = cap ? cap.textContent : "";
    dlg.querySelector(".zoom-sub").textContent = sub ? sub.textContent : "";
    zoomOpener = el;
    dlg.showModal();
  }

  /* ==================== LAB 0: MULTI-ZONE COMPLEX CASE PLANNER ==================== */
  function renderMultiZonePlanner() {
    const panel = document.getElementById("lab-panel-multizone");
    if (!panel) return;

    const mz = state.multizone;
    const plan = LAB.calculateMultiZonePlan({
      root: { state: mz.rootState, level: mz.rootLevel },
      mid: { state: mz.midState, level: mz.midLevel },
      end: { state: mz.endState, level: mz.endLevel },
      goal: mz.goal
    });
    const bv = plan.beforeVisual;
    const av = plan.afterVisual;

    panel.innerHTML = `
      <div style="margin-bottom:0.85rem;">
        <h3 style="font-family:var(--font-display);font-size:1.5rem;margin-bottom:0.25rem;">مخطّط الحالات المعقّدة ومتعددة المناطق (Multi-Zone Planner)</h3>
        <p style="color:var(--text-secondary);font-size:0.93rem;margin:0;">اختاري حالة واقعية جاهزة (مثل <strong>جذور بني غامق + خصل أشقر قديمة</strong>) أو عدّلي كل منطقة يدوياً لتحصلي على خطة الأوعية الأربعة والجدول الزمني وقواعد منع التداخل.</p>
      </div>

      <div class="mz-presets-row">
        ${LAB.multiZonePresets.map((p) => `
          <button type="button" class="mz-preset-btn ${mz.presetId === p.id ? "active" : ""}" data-mz-preset="${p.id}">
            ${escapeHtml(p.label)}
          </button>`).join("")}
      </div>

      <div class="mz-layout">
        <!-- Controls Column -->
        <div class="mz-controls-col">
          <div class="mz-zone-card">
            <h4><span>1) الجذور النامية (0–5+ سم)</span><span class="control-value">درجة ${mz.rootLevel}</span></h4>
            <select id="mz-root-state" class="styled-select">
              <option value="virgin" ${mz.rootState === "virgin" ? "selected" : ""}>شعر طبيعي (بكر غير مصبوغ)</option>
              <option value="dyed" ${mz.rootState === "dyed" ? "selected" : ""}>شعر مصبوغ سابقاً</option>
            </select>
            <input type="range" id="mz-root-level" min="1" max="10" step="1" value="${mz.rootLevel}" aria-label="درجة الجذور" />
            <small style="color:var(--text-muted);">${escapeHtml(LAB.levels[mz.rootLevel - 1].nameAr)}</small>
          </div>

          <div class="mz-zone-card zone-mid">
            <h4><span>2) المنتصف (Mid-Lengths)</span><span class="control-value">درجة ${mz.midLevel}</span></h4>
            <select id="mz-mid-state" class="styled-select">
              <option value="highlights_mixed" ${mz.midState === "highlights_mixed" ? "selected" : ""}>خصل أشقر قديمة + بني غامق متداخل</option>
              <option value="dyed_band" ${mz.midState === "dyed_band" ? "selected" : ""}>باند دافئ / صبغة نحاسية قديمة</option>
              <option value="box_black" ${mz.midState === "box_black" ? "selected" : ""}>صبغة سوداء صندوقية (Box Black)</option>
              <option value="virgin" ${mz.midState === "virgin" ? "selected" : ""}>طبيعي موحّد</option>
            </select>
            <input type="range" id="mz-mid-level" min="1" max="10" step="1" value="${mz.midLevel}" aria-label="درجة المنتصف" />
            <small style="color:var(--text-muted);">${escapeHtml(LAB.levels[mz.midLevel - 1].nameAr)}</small>
          </div>

          <div class="mz-zone-card zone-end">
            <h4><span>3) الأطراف (Ends)</span><span class="control-value">درجة ${mz.endLevel}</span></h4>
            <select id="mz-end-state" class="styled-select">
              <option value="old_highlights_porous" ${mz.endState === "old_highlights_porous" ? "selected" : ""}>خصل أشقر قديمة (مسامية عالية)</option>
              <option value="fragile_bleached" ${mz.endState === "fragile_bleached" ? "selected" : ""}>مسحوبة قديمة هشّة / ضعيفة المطاطية</option>
              <option value="box_black" ${mz.endState === "box_black" ? "selected" : ""}>صبغة سوداء صندوقية متراكمة</option>
              <option value="virgin" ${mz.endState === "virgin" ? "selected" : ""}>سليمة / طبيعية</option>
            </select>
            <input type="range" id="mz-end-level" min="1" max="10" step="1" value="${mz.endLevel}" aria-label="درجة الأطراف" />
            <small style="color:var(--text-muted);">${escapeHtml(LAB.levels[mz.endLevel - 1].nameAr)}</small>
          </div>

          <div class="mz-zone-card zone-goal">
            <h4><span>4) الهدف النهائي المطلوب</span></h4>
            <select id="mz-goal" class="styled-select">
              <option value="blend_highlights" ${mz.goal === "blend_highlights" ? "selected" : ""}>تجديد خصل + إذابة الفاصل (Babylights + Root Shadow — الأذكى)</option>
              <option value="full_blonde" ${mz.goal === "full_blonde" ? "selected" : ""}>توحيد الشعر كله أشقر صافي (Global Blonde)</option>
              <option value="caramel_dim" ${mz.goal === "caramel_dim" ? "selected" : ""}>كراميل / عسلي دافئ قليل الصيانة</option>
              <option value="unify_dark" ${mz.goal === "unify_dark" ? "selected" : ""}>العودة لبني شوكولاتة غني وموحّد (مع تعبئة)</option>
            </select>
          </div>
        </div>

        <!-- Blueprint Output Column -->
        <div>
          <div class="callout ${escapeHtml(plan.riskType)}" style="margin-top:0;">
            <span class="callout-title">${escapeHtml(plan.riskBadge)}</span>
            <h3 style="font-family:var(--font-display);font-size:1.35rem;margin:0.2rem 0 0.45rem;">${escapeHtml(plan.headline)}</h3>
            <p style="margin:0;color:var(--text-secondary);">${plan.diagnosis}</p>
          </div>

          <div class="mz-strand-compare">
            <div class="mz-strand-col">
              <span class="mz-strand-col-title">قبل: خريطة الخصلة الحالية</span>
              <div class="mz-strand-visual">
                <div class="mz-strand-part part-root" style="background:${bv.rootBg};"><span>${escapeHtml(bv.rootTag)}</span></div>
                <div class="mz-strand-part part-mid ${bv.midStriped ? "highlighted-overlay" : ""}" style="background:${bv.midBg};"><span>${escapeHtml(bv.midTag)}</span></div>
                <div class="mz-strand-part part-end ${bv.endStriped ? "highlighted-overlay" : ""}" style="background:${bv.endBg};"><span>${escapeHtml(bv.endTag)}</span></div>
              </div>
              <span class="mz-strand-legend">3 مناطق كيميائية مختلفة = أوعية مستقلة</span>
            </div>

            <div class="stage-arrow" aria-hidden="true">←</div>

            <div class="mz-strand-col">
              <span class="mz-strand-col-title">بعد: الخطة المستهدفة</span>
              <div class="mz-strand-visual">
                <div class="mz-strand-part part-root" style="background:${av.rootBg};"><span>${escapeHtml(av.rootTag)}</span></div>
                <div class="mz-strand-part part-mid ${av.midStriped ? "highlighted-overlay" : ""}" style="background:${av.midBg};"><span>${escapeHtml(av.midTag)}</span></div>
                <div class="mz-strand-part part-end ${av.endStriped ? "highlighted-overlay" : ""}" style="background:${av.endBg};"><span>${escapeHtml(av.endTag)}</span></div>
              </div>
              <span class="mz-strand-legend">${escapeHtml(plan.sessions)} • ${escapeHtml(plan.estimatedTime)}</span>
            </div>
          </div>

          <h4 style="font-family:var(--font-display);font-size:1.2rem;margin-bottom:0.2rem;">الأوعية المستقلة للجلسة (Multi-Bowl Blueprint)</h4>
          <div class="bowls-grid">
            ${plan.bowls.map((b) => `
              <div class="bowl-card bowl-${escapeHtml(b.type)}">
                <div class="bowl-card-head">
                  <span class="bowl-num">${escapeHtml(b.num)}</span>
                </div>
                <h5>${escapeHtml(b.title)}</h5>
                <span class="bowl-formula">${escapeHtml(b.formula)}</span>
                <p>${escapeHtml(b.detail)}</p>
              </div>`).join("")}
          </div>

          <h4 style="font-family:var(--font-display);font-size:1.2rem;margin-bottom:0.2rem;">التسلسل الزمني للتطبيق خطوة بخطوة</h4>
          <ol class="timeline-list">
            ${plan.timeline.map((step) => `
              <li class="timeline-item">
                <div class="timeline-time">${escapeHtml(step.timeHint)}<span>${escapeHtml(step.phase)}</span></div>
                <div>
                  <h5>${escapeHtml(step.title)}</h5>
                  <p>${escapeHtml(step.detail)}</p>
                </div>
              </li>`).join("")}
          </ol>

          <div class="callout danger">
            <span class="callout-title">⚠ قواعد منع التداخل والحماية (Anti-Overlap Safety)</span>
            <ul style="margin:0;padding-right:1.15rem;display:grid;gap:0.35rem;">
              ${plan.antiOverlapRules.map((r) => `<li>${escapeHtml(r)}</li>`).join("")}
            </ul>
          </div>
        </div>
      </div>
    `;
  }

  /* ==================== LAB 1: FORMULATION SIMULATOR ==================== */
  function renderSimulator() {
    const panel = document.getElementById("lab-panel-simulator");
    if (!panel) return;

    const s = state.sim;
    const result = LAB.calculateFormulation(s);
    // صورة النتيجة تتبع الانعكاس المختار، لا الدرجة وحدها
    const firstHex = (g) => (g.match(/#[0-9a-f]{6}/i) || ["#523829"])[0];
    const natural = LAB.shade(s.currentLevel, "0");
    const beforeLook = LAB.solidLook(natural);
    const midLook = LAB.solidLook(firstHex(result.midSwatch));
    const afterLook = LAB.solidLook(result.status === "stop" ? natural : LAB.shade(s.targetLevel, LAB.toneOf(result.exampleCode)));
    const statusClass = result.status === "stop" ? "danger" : result.status === "warning" ? "gold" : result.status === "bleach" ? "info" : "success";

    panel.innerHTML = `
      <div class="sim-grid">
        <div class="sim-controls">
          <h3 style="font-family:var(--font-display);font-size:1.25rem;margin-bottom:0.2rem;">أدخلي مواصفات شعركِ</h3>

          <div class="control-group">
            <label for="sim-hair-state">حالة الشعر الحالية</label>
            <select id="sim-hair-state" class="styled-select">
              <option value="virgin" ${s.hairState === "virgin" ? "selected" : ""}>شعر طبيعي (بكر — غير مصبوغ)</option>
              <option value="dyed" ${s.hairState === "dyed" ? "selected" : ""}>شعر مصبوغ مسبقاً (لون اصطناعي)</option>
            </select>
          </div>

          <div class="control-group">
            <label for="sim-elasticity">نتيجة اختبار المطاطية بالبلل</label>
            <select id="sim-elasticity" class="styled-select">
              <option value="healthy" ${s.elasticity === "healthy" ? "selected" : ""}>سليمة (تتمدد وترتد لوضعها)</option>
              <option value="medium" ${s.elasticity === "medium" ? "selected" : ""}>متوسطة / مجهدة قليلاً</option>
              <option value="damaged" ${s.elasticity === "damaged" ? "selected" : ""}>ضعيفة / مطاطية كالعلكة (خطر)</option>
            </select>
          </div>

          <div class="control-group">
            <label for="sim-current">الدرجة الحالية <span class="control-value">${s.currentLevel}</span></label>
            <input type="range" id="sim-current" min="1" max="10" step="1" value="${s.currentLevel}" />
            <small style="color:var(--text-muted);">${escapeHtml(LAB.levels[s.currentLevel - 1].nameAr)}</small>
          </div>

          <div class="control-group">
            <label for="sim-target">الدرجة المستهدفة <span class="control-value">${s.targetLevel}</span></label>
            <input type="range" id="sim-target" min="1" max="10" step="1" value="${s.targetLevel}" />
            <small style="color:var(--text-muted);">${escapeHtml(LAB.levels[s.targetLevel - 1].nameAr)}</small>
          </div>

          <div class="control-group">
            <label for="sim-tone">الطابع اللوني المطلوب (الانعكاس)</label>
            <select id="sim-tone" class="styled-select">
              ${LAB.targetTones.map((t) => `<option value="${t.id}" ${s.targetTone === t.id ? "selected" : ""}>${escapeHtml(t.label)}</option>`).join("")}
            </select>
          </div>
        </div>

        <div>
          <div class="callout ${statusClass}" style="margin-top:0;">
            <span class="callout-title">${escapeHtml(result.statusBadge)}</span>
            <h3 style="font-family:var(--font-display);font-size:1.35rem;margin:0.2rem 0 0.45rem;">${escapeHtml(result.headline)}</h3>
            <p style="margin:0;color:var(--text-secondary);">${escapeHtml(result.summary)}</p>
          </div>

          <div class="swatch-stage-row">
            <div class="stage-card">
              <img class="stage-look" data-gen="${beforeLook}" alt="">
              <span class="stage-label">قبل</span>
              <span class="stage-name">${escapeHtml(result.beforeLabel)}</span>
            </div>
            <div class="stage-arrow" aria-hidden="true">←</div>
            <div class="stage-card">
              <img class="stage-look" data-gen="${midLook}" alt="">
              <span class="stage-label">في الوسط</span>
              <span class="stage-name">${escapeHtml(result.midLabel)}</span>
            </div>
            <div class="stage-arrow" aria-hidden="true">←</div>
            <div class="stage-card">
              <img class="stage-look" data-gen="${afterLook}" alt="">
              <span class="stage-label">النتيجة المستهدفة</span>
              <span class="stage-name">${escapeHtml(result.afterLabel)}</span>
            </div>
          </div>

          <div class="metrics-row">
            <div class="metric-box">
              <span>تركيز الأوكسجين</span>
              <strong>${escapeHtml(result.developer)}</strong>
            </div>
            <div class="metric-box">
              <span>عدد المراحل</span>
              <strong>${escapeHtml(result.stages)}</strong>
            </div>
            <div class="metric-box">
              <span>مثال رقم الصبغة/الرنساج</span>
              <strong style="direction:ltr;">${escapeHtml(result.exampleCode)}</strong>
            </div>
          </div>

          <h4 style="font-size:1rem;margin-bottom:0.4rem;">البروتوكول العلمي خطوة بخطوة</h4>
          <ol class="protocol-steps">
            ${result.steps.map((st, i) => `
              <li class="protocol-step">
                <span class="step-num">${i + 1}</span>
                <span>${st}</span>
              </li>`).join("")}
          </ol>

          <div class="callout gold" style="margin-top:1.1rem;">
            <span class="callout-title">ملاحظات الخبيرة</span>
            <ul style="margin:0;padding-right:1.15rem;display:grid;gap:0.3rem;">
              ${result.tips.map((t) => `<li>${t}</li>`).join("")}
            </ul>
          </div>
        </div>
      </div>
    `;
  }

  /* ==================== LAB 2: LEVELS 1-10 EXPLORER ==================== */
  function renderLevelsExplorer() {
    const panel = document.getElementById("lab-panel-levels");
    if (!panel) return;

    const lv = LAB.levels.find((l) => l.level === Number(state.selectedLevel)) || LAB.levels[5];

    panel.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.8rem;">
        <div>
          <h3 style="font-family:var(--font-display);font-size:1.4rem;">مستكشف الدرجات الـ 10 والميلانين والأندرتون</h3>
          <p style="color:var(--text-muted);font-size:0.9rem;margin:0;">اضغطي على أي درجة أو حرّكي المؤشر لاستكشاف ما يكمن داخل طبقة القشرة (Cortex).</p>
        </div>
        <div style="min-width:220px;">
          <input type="range" id="levels-slider" min="1" max="10" step="1" value="${lv.level}" aria-label="اختيار درجة الشعر من 1 إلى 10" />
        </div>
      </div>

      <div class="levels-strip">
        ${LAB.levels.map((item) => `
          <button type="button" class="level-tile ${item.level === lv.level ? "active" : ""}" data-select-level="${item.level}">
            <div class="hair-swatch" style="background:${item.hairGradient};"></div>
            <strong>${item.level}</strong>
            <span>${escapeHtml(item.nameAr)}</span>
          </button>`).join("")}
      </div>

      <div class="level-detail-grid">
        <div class="stage-card" style="padding:1.3rem;">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.8rem;margin-bottom:0.9rem;">
            <div>
              <div class="hair-swatch" style="height:120px;background:${lv.hairGradient};margin-bottom:0.45rem;"></div>
              <span class="stage-label">لون الشعر الطبيعي</span>
              <span class="stage-name">${lv.level} — ${escapeHtml(lv.nameAr)}</span>
            </div>
            <div>
              <div class="hair-swatch" style="height:120px;background:${lv.pigmentGradient};margin-bottom:0.45rem;"></div>
              <span class="stage-label">الأندرتون المخفي</span>
              <span class="stage-name">${escapeHtml(lv.pigmentName)}</span>
            </div>
          </div>
          <div class="color-orb-card" style="justify-content:center;">
            <span class="color-orb" style="background:${lv.neutralizerHex};"></span>
            <div style="text-align:right;">
              <span class="stage-label">اللون المعدِّل الصحيح</span>
              <strong>${escapeHtml(lv.neutralizerName)} (${escapeHtml(lv.neutralizerCode)})</strong>
            </div>
          </div>
        </div>

        <div style="background:var(--bg-surface-soft);border:1px solid var(--border-subtle);border-radius:var(--radius-md);padding:1.35rem;">
          <span class="tag tag-gold" style="margin-bottom:0.6rem;">${escapeHtml(lv.nameEn)} • Level ${lv.level}</span>
          <h4 style="font-family:var(--font-display);font-size:1.35rem;margin-bottom:0.5rem;">تحليل الميلانين عند الدرجة ${lv.level}</h4>
          <p style="color:var(--text-secondary);font-size:0.93rem;">${escapeHtml(lv.notes)}</p>

          <div class="melanin-bars">
            <div>
              <div class="bar-row-label">
                <span>الإيوميلانين (الداكن — أسود/بني)</span>
                <strong>${lv.eumelaninPct}%</strong>
              </div>
              <div class="bar-track">
                <div class="bar-fill" style="width:${lv.eumelaninPct}%;background:linear-gradient(90deg,#2c211b,#5c4031);"></div>
              </div>
            </div>
            <div>
              <div class="bar-row-label">
                <span>الفيوميلانين (الدافئ — أحمر/برتقالي/أصفر)</span>
                <strong>${lv.pheomelaninPct}%</strong>
              </div>
              <div class="bar-track">
                <div class="bar-fill" style="width:${lv.pheomelaninPct}%;background:linear-gradient(90deg,#c9421f,#f0c93a);"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /* ==================== LAB 3: SVG COLOR WHEEL ==================== */
  function polarToCartesian(cx, cy, r, angleDeg) {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(rad),
      y: cy + r * Math.sin(rad)
    };
  }

  function describeWedge(cx, cy, innerR, outerR, startAngle, endAngle) {
    const o1 = polarToCartesian(cx, cy, outerR, endAngle);
    const o2 = polarToCartesian(cx, cy, outerR, startAngle);
    const i1 = polarToCartesian(cx, cy, innerR, endAngle);
    const i2 = polarToCartesian(cx, cy, innerR, startAngle);
    return [
      `M ${o2.x.toFixed(2)} ${o2.y.toFixed(2)}`,
      `A ${outerR} ${outerR} 0 0 1 ${o1.x.toFixed(2)} ${o1.y.toFixed(2)}`,
      `L ${i1.x.toFixed(2)} ${i1.y.toFixed(2)}`,
      `A ${innerR} ${innerR} 0 0 0 ${i2.x.toFixed(2)} ${i2.y.toFixed(2)}`,
      "Z"
    ].join(" ");
  }

  function renderColorWheel() {
    const panel = document.getElementById("lab-panel-wheel");
    if (!panel) return;

    const segs = LAB.colorWheelSegments;
    const selected = segs.find((s) => s.id === state.selectedWheelId) || segs[1];
    const opposite = segs.find((s) => s.id === selected.oppositeId) || segs[4];

    const cx = 160, cy = 160, innerR = 54, outerR = 136;
    const selMid = (selected.startAngle + selected.endAngle) / 2;
    const oppMid = (opposite.startAngle + opposite.endAngle) / 2;
    const p1 = polarToCartesian(cx, cy, 86, selMid);
    const p2 = polarToCartesian(cx, cy, 86, oppMid);

    panel.innerHTML = `
      <div class="wheel-grid">
        <div class="wheel-svg-wrap">
          <svg viewBox="0 0 320 320" role="img" aria-label="عجلة الألوان التفاعلية لتعديل الصبغات">
            ${segs.map((seg) => {
              const isSel = seg.id === selected.id;
              const isOpp = seg.id === opposite.id;
              const mid = (seg.startAngle + seg.endAngle) / 2;
              const lblPos = polarToCartesian(cx, cy, 98, mid);
              const textColor = seg.id === "yellow" ? "#2d2310" : "#ffffff";
              return `
                <g class="wheel-wedge ${isSel ? "selected" : ""} ${isOpp ? "opposite" : ""} ${!isSel && !isOpp ? "dimmed" : ""}" data-wheel-id="${seg.id}">
                  <path d="${describeWedge(cx, cy, innerR, outerR, seg.startAngle, seg.endAngle)}" fill="${seg.hex}" />
                  <text x="${lblPos.x.toFixed(1)}" y="${(lblPos.y + 4).toFixed(1)}" text-anchor="middle" fill="${textColor}" font-size="13" font-weight="800" pointer-events="none">
                    ${escapeHtml(seg.name.split(" ")[0])}
                  </text>
                </g>`;
            }).join("")}
            <!-- Neutralization cross line -->
            <line x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}"
              stroke="var(--gold-deep)" stroke-width="2.5" stroke-dasharray="5 4" pointer-events="none" />
            <circle cx="${cx}" cy="${cy}" r="${innerR - 4}" fill="var(--bg-surface)" stroke="var(--gold)" stroke-width="2" />
            <text x="${cx}" y="${cy - 4}" text-anchor="middle" fill="var(--gold-deep)" font-size="12" font-weight="800">محايدة</text>
            <text x="${cx}" y="${cy + 14}" text-anchor="middle" fill="var(--text-muted)" font-size="10">ألوان متقابلة</text>
          </svg>
          <span style="font-size:0.82rem;color:var(--text-muted);">اضغطي على أي لون مزعج ظهر في شعركِ لرؤية المعدّل العلمي المقابل</span>
        </div>

        <div>
          <span class="tag tag-gold" style="margin-bottom:0.5rem;">قانون الألوان المتقابلة (Complementary)</span>
          <h3 style="font-family:var(--font-display);font-size:1.55rem;margin-bottom:0.6rem;">
            كيف نُلغي اللون <span style="color:${selected.hex};">${escapeHtml(selected.name)}</span>؟
          </h3>

          <div class="pair-swatches">
            <div class="color-orb-card">
              <span class="color-orb" style="background:${selected.hex};"></span>
              <div>
                <span class="stage-label">اللون غير المرغوب</span>
                <strong>${escapeHtml(selected.name)}</strong>
              </div>
            </div>
            <span style="font-size:1.4rem;color:var(--gold);font-weight:800;">↔</span>
            <div class="color-orb-card">
              <span class="color-orb" style="background:${opposite.hex};"></span>
              <div>
                <span class="stage-label">المعدّل العلمي المقابل</span>
                <strong>${escapeHtml(opposite.name)}</strong>
              </div>
            </div>
          </div>

          <div class="callout info">
            <span class="callout-title">متى يظهر هذا اللون؟</span>
            <div>${escapeHtml(selected.scenario)}</div>
          </div>

          <div class="callout success">
            <span class="callout-title">الحل العلمي المقترح</span>
            <div>${escapeHtml(selected.neutralizerTip)}</div>
          </div>

          <div class="callout danger">
            <span class="callout-title">⚠ خطأ شائع في المزج</span>
            <div>${escapeHtml(selected.wrongMixWarning)}</div>
          </div>
        </div>
      </div>
    `;
  }

  /* ==================== LAB 4: DYE NUMBER DECODER ==================== */
  function parseDyeCode(raw) {
    return LAB.readCode(raw);
  }

  function renderDecoder() {
    const panel = document.getElementById("lab-panel-decoder");
    if (!panel) return;

    let d = state.decoder;
    if (!LAB.codeSystems[d.system]) d = state.decoder = { ...d, system: "dot" };
    const sys = LAB.codeSystems[d.system], tones = sys.tones;
    const lv = LAB.levels.find((l) => l.level === Number(d.level)) || LAB.levels[8];
    const priKey = tones[d.primary] ? String(d.primary) : Object.keys(tones)[0];
    const secKey = d.secondary && tones[d.secondary] ? String(d.secondary) : "";
    const pri = tones[priKey], sec = secKey ? tones[secKey] : null;
    const codeStr = `${lv.level}${sys.sign}${priKey}${secKey}`;
    const isDouble = secKey && secKey === priKey;
    const shade = LAB.codeShade({ system: d.system, level: lv.level, primary: priKey, secondary: secKey });
    const presets = ["7.1", "9.21", "8.34", "6.0", "7/1", "9/6", "7-2", "7A", "5NN", "9V"];
    const keys = Object.keys(tones);

    panel.innerHTML = `
      <div class="tool-head">
        <h3>قارئ رموز الصبغات: أرقام وحروف</h3>
        <p>اكتبي الرمز كما هو على العلبة. الأداة تعرف النظام من النقطة أو الشرطة أو الحرف.</p>
      </div>
      <div class="decoder-top">
        <div class="decoder-box">
          <label for="decoder-text-input"><strong>الرمز على العلبة</strong></label>
          <div class="decoder-entry">
            <input type="text" id="decoder-text-input" class="styled-input" dir="ltr" autocomplete="off"
              value="${escapeHtml(d.rawInput || codeStr)}" placeholder="9.21  7/1  7-2  7A" />
            <button type="button" class="btn btn-primary btn-sm" id="decoder-parse-btn">اقرئي</button>
          </div>
          <div id="decoder-error" class="decoder-error" role="alert"></div>
          <div class="preset-chips" dir="ltr">
            ${presets.map((p) => `<button type="button" class="chip-btn ${codeStr === p ? "active" : ""}" data-decoder-preset="${p}">${p}</button>`).join("")}
          </div>
        </div>

        <div class="decoder-box">
          <div class="control-group">
            <label for="dec-system">نظام الكتابة</label>
            <select id="dec-system" class="styled-select">
              ${Object.entries(LAB.codeSystems).map(([k, v]) => `<option value="${k}" ${k === d.system ? "selected" : ""}>${escapeHtml(v.label)}</option>`).join("")}
            </select>
          </div>
          <div class="decoder-selects">
            <div class="control-group">
              <label for="dec-level">الدرجة</label>
              <select id="dec-level" class="styled-select">
                ${LAB.levels.map((l) => `<option value="${l.level}" ${l.level === lv.level ? "selected" : ""}>${l.level}: ${escapeHtml(l.nameAr)}</option>`).join("")}
              </select>
            </div>
            <div class="control-group">
              <label for="dec-primary">الانعكاس الأول</label>
              <select id="dec-primary" class="styled-select">
                ${keys.map((k) => `<option value="${k}" ${k === priKey ? "selected" : ""}>${k}: ${escapeHtml(tones[k].name)}</option>`).join("")}
              </select>
            </div>
            <div class="control-group">
              <label for="dec-secondary">الانعكاس الثاني</label>
              <select id="dec-secondary" class="styled-select">
                <option value="" ${!sec ? "selected" : ""}>لا يوجد</option>
                ${keys.map((k) => `<option value="${k}" ${k === secKey ? "selected" : ""}>${k}: ${escapeHtml(tones[k].name)}</option>`).join("")}
              </select>
            </div>
          </div>
        </div>
      </div>

      <div class="decoder-display">
        <figure class="look-card">
          <img data-gen="${LAB.solidLook(shade)}" alt="لون تقريبي للرمز ${codeStr}">
          <figcaption>لون تقريبي. كتالوج الماركة هو المرجع.</figcaption>
        </figure>
        <div aria-live="polite">
          <div class="code-anatomy">
            <span class="code-part lvl">${lv.level}</span>
            ${sys.sign ? `<span>${sys.sign}</span>` : ""}
            <span class="code-part pri">${priKey}</span>
            ${sec ? `<span class="code-part sec">${secKey}</span>` : ""}
          </div>
          <p class="decoder-read"><strong>${escapeHtml(lv.nameAr)}</strong>، ${isDouble ? `<strong>${escapeHtml(pri.name)}</strong> مكثّف` : `لونه الأقوى <strong>${escapeHtml(pri.name)}</strong>${sec ? ` مع لمسة <strong>${escapeHtml(sec.name)}</strong>` : ""}`}.</p>
          <div class="ratio-grid">
            <div class="metric-box"><span>الدرجة</span><strong>${lv.level}: ${escapeHtml(lv.nameAr)}</strong></div>
            <div class="metric-box"><span>الانعكاس الأول (${escapeHtml(pri.temp)})</span><strong>${escapeHtml(pri.name)}</strong></div>
            <div class="metric-box"><span>الانعكاس الثاني</span><strong>${sec ? escapeHtml(sec.name) : "لا يوجد"}</strong></div>
          </div>
          <div class="callout gold">
            <span class="callout-title">ماذا يفعل؟</span>
            <div>${escapeHtml(pri.role)}${sec && !isDouble ? `<br><strong>واللمسة الثانية:</strong> ${escapeHtml(sec.role)}` : ""}</div>
          </div>
        </div>
      </div>

      <h4 class="brand-compare-title">انتبهي: الرقم ${/\d/.test(priKey) ? `«${priKey}»` : "نفسه"} يتغير معناه بين الماركات</h4>
      <div class="table-wrap">
        <table class="sci-table">
          <thead><tr><th>الرقم</th><th>نقطة</th><th>Wella</th><th>Schwarzkopf Igora</th></tr></thead>
          <tbody>${"0123456789".split("").map((k) => `<tr class="${k === priKey ? "is-current" : ""}"><td><strong>${k}</strong></td>${["dot", "slash", "dash"].map((y) => `<td>${LAB.codeSystems[y].tones[k] ? escapeHtml(LAB.codeSystems[y].tones[k].name) : "حسب الماركة"}</td>`).join("")}</tr>`).join("")}</tbody>
        </table>
      </div>
    `;
  }

  /* ==================== CLINIC VIEW ==================== */
  function renderClinic() {
    const grid = document.getElementById("clinic-grid");
    if (!grid) return;

    const q = (state.clinicQuery || "").trim().toLowerCase();
    const cat = state.clinicCategory || "all";

    const filtered = CURRICULUM.clinicCases.filter((c) => {
      const catOk = cat === "all" || c.category === cat;
      const text = `${c.title} ${c.symptoms} ${c.scientificCause} ${c.categoryLabel}`.toLowerCase();
      const qOk = !q || text.includes(q);
      return catOk && qOk;
    });

    document.querySelectorAll("#clinic-filters .filter-pill").forEach((pill) => {
      pill.classList.toggle("active", pill.dataset.cat === cat);
    });

    if (!filtered.length) {
      grid.innerHTML = `<div class="callout info" style="grid-column:1/-1;">لم نجد حالة مطابقة لعبارة البحث. جرّبي كلمات أبسط مثل «برتقالي» أو «أخضر» أو «شيب».</div>`;
      return;
    }

    grid.innerHTML = filtered.map((c) => {
      const isOpen = state.openClinicIds.includes(c.id);
      return `
        <article class="clinic-card ${isOpen ? "open" : ""}" data-case-id="${c.id}">
          <button type="button" class="clinic-card-head" data-toggle-clinic="${c.id}" aria-expanded="${isOpen ? "true" : "false"}">
            <div class="hair-swatch clinic-swatch" style="background:${c.swatchGradient};"></div>
            <div class="clinic-head-text">
              <span class="tag ${c.category === "emergency" ? "tag-plum" : "tag-gold"}">${escapeHtml(c.categoryLabel)}</span>
              <h3>${escapeHtml(c.title)}</h3>
              <p>${escapeHtml(c.symptoms)}</p>
            </div>
            <span class="clinic-chevron" aria-hidden="true">⌄</span>
          </button>
          <div class="clinic-card-body">
            <div class="clinic-block">
              <h4>السبب العلمي</h4>
              <p style="margin:0;color:var(--text-secondary);">${c.scientificCause}</p>
            </div>
            <div class="clinic-block">
              <h4>خطوات الإنقاذ الصحيحة</h4>
              <ol>${c.solutionSteps.map((st) => `<li>${st}</li>`).join("")}</ol>
            </div>
            ${isOpen && c.figure ? VIS.figure(c.figure) : ""}
            <div class="clinic-block avoid">
              <h4>⚠ ما يجب تجنّبه تماماً</h4>
              <p style="margin:0;color:var(--danger);font-weight:500;">${escapeHtml(c.avoid)}</p>
            </div>
          </div>
        </article>`;
    }).join("");
    markTerms(grid.querySelectorAll(".clinic-card.open .clinic-card-body"));
  }

  /* ==================== REVIEW: تكرار متباعد لأسئلة الدروس ==================== */
  const RV_GAP = [0, 1, 3, 7, 14, 30], RV_SET = 10; // أيام الانتظار بعد كل مرحلة، وعدد أسئلة الجولة
  const today = () => { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5); };
  let rvKey = null, rvPicked = null, rvCount = 0, rvAsked = [];
  const hasProgress = () => state.completedModules.length > 0 || Object.keys(state.checkpointAnswers).length > 0;
  const nextModule = () => CURRICULUM.modules.find((m) => !state.completedModules.includes(m.id)) || CURRICULUM.modules[CURRICULUM.modules.length - 1];
  const rvQuestion = (key) => { const [id, i] = key.split(":"), mod = CURRICULUM.modules.find((m) => m.id === id); return mod && mod.checkpoint[i] ? { mod, q: mod.checkpoint[i] } : null; };

  /* أول إجابة في الدرس: الصحيح يعود غداً، والخطأ يعود اليوم. لا تُمحى علامة خطأ سابق. */
  function noteAnswer(modId, qi, oi) {
    const key = modId + ":" + qi, right = rvQuestion(key).q.correctIndex === oi, old = state.review[key];
    if (!right) state.review[key] = { b: 0, due: today() };
    else if (!old) state.review[key] = { b: 1, due: today() + 1 };
  }
  const dueKeys = () => Object.keys(state.review).filter((k) => state.review[k].due <= today() && rvQuestion(k));
  function updateReviewBadge() {
    const el = document.getElementById("review-badge"), n = dueKeys().length;
    if (!el) return;
    el.hidden = !n;
    el.textContent = n > 99 ? "+99" : n;
  }
  function pickReview() {
    const keys = dueKeys(), last = (k) => rvAsked.lastIndexOf(k);
    keys.sort((a, b) => last(a) - last(b) || state.review[a].b - state.review[b].b || state.review[a].due - state.review[b].due);
    rvKey = keys[0] || null;
    rvPicked = null;
  }

  function renderReview() {
    const box = document.getElementById("review-container"), sheet = document.getElementById("sheet-container");
    if (!box) return;
    updateReviewBadge();
    if (!sheet.innerHTML) sheet.innerHTML = buildSheetHtml();
    if (rvPicked === null && !rvKey) pickReview();
    const left = dueKeys().length, total = Object.keys(state.review).length;
    if (!total) {
      box.innerHTML = `<div class="widget-card review-done"><h3>لا توجد أسئلة بعد</h3><p>أجيبي عن أسئلة أول درس، وستعود إليك هنا في الوقت المناسب.</p><div class="review-actions"><button type="button" class="btn btn-primary" data-module-id="${nextModule().id}">إلى الدرس ←</button></div></div>`;
      return;
    }
    if (rvPicked === null && (!rvKey || (rvCount && rvCount % RV_SET === 0))) {
      const soon = Math.min(...Object.keys(state.review).filter(rvQuestion).map((k) => state.review[k].due)) - today();
      box.innerHTML = `<div class="widget-card review-done"><h3>${left ? "انتهت جولة اليوم" : "لا شيء للمراجعة الآن"}</h3><p>${left ? `بقي ${left} للمراجعة. عشرة أسئلة في اليوم تكفي.` : soon <= 1 ? "الموعد القادم غداً." : `الموعد القادم بعد ${soon} ${soon === 2 ? "يومين" : soon <= 10 ? "أيام" : "يوماً"}.`.replace("بعد 2 يومين", "بعد يومين")}</p><div class="review-actions">${left ? '<button type="button" class="btn btn-secondary" data-rv-more>جولة أخرى</button>' : ""}<button type="button" class="btn btn-primary" data-module-id="${nextModule().id}">إلى الدرس ←</button></div></div>`;
      return;
    }
    const { mod, q } = rvQuestion(rvKey), done = rvPicked !== null, right = rvPicked === q.correctIndex;
    box.innerHTML = `
      <div class="widget-card">
        <div class="review-top"><strong>سؤال ${(rvCount - (done ? 1 : 0)) % RV_SET + 1} في هذه الجولة</strong><span class="tool-note">من الوحدة ${mod.number}: ${escapeHtml(mod.title)}</span></div>
        <div class="quiz-question-card">
          <div class="quiz-question-text" id="rv-ask" tabindex="-1">${q.question}</div>
          ${quizImage(q)}
          <div class="quiz-options">
            ${shuffledOrder(q.options.length, "rv" + rvKey + rvAsked.filter((k) => k === rvKey).length + today()).map((oi) => `<button type="button" class="quiz-option ${done ? (oi === q.correctIndex ? "correct" : oi === rvPicked ? "wrong" : "") : ""}" data-rv-opt="${oi}" ${done ? "disabled" : ""}>${q.options[oi]}</button>`).join("")}
          </div>
          ${done ? `<div class="quiz-explanation ${right ? "ok" : "err"}" role="status"><strong>${right ? "صحيح." : "ليس تماماً:"}</strong> ${q.explanation}</div>
            <div class="review-actions"><button type="button" class="btn btn-primary" data-rv-next>التالي ←</button>${right ? "" : `<button type="button" class="btn btn-secondary" data-module-id="${mod.id}">افتحي الدرس</button>`}</div>` : ""}
        </div>
      </div>`;
  }

  /* ورقة العمل: تُبنى من جدول واحد هنا وتُطبع وحدها */
  function buildSheetHtml() {
    const L = [[4, "#95251d", "أحمر", "أخضر", "أكملي السحب إن سمحت الشعرة"], [5, "#b43f1c", "أحمر برتقالي", "أزرق مع أخضر", "بني بارد بدرجة 5"], [6, "#d0641d", "برتقالي", "أزرق", "6.1، والعنيد 6.11"], [7, "#e18f2b", "برتقالي أصفر", "أزرق مع بنفسجي", "7.12 أو 7.1"], [8, "#ecbb3f", "أصفر قوي", "بنفسجي", "8.2 أو 8.21"], [9, "#f3da70", "أصفر فاتح", "بنفسجي خفيف", "9.2 أو 9.21"], [10, "#f8efb4", "أصفر شاحب", "بنفسجي خفيف جداً", "10.2 مخفف"]];
    const list = (items) => `<ul>${items.map((x) => `<li>${x}</li>`).join("")}</ul>`;
    return `
      <div class="sheet-bar"><h3>ورقة العمل</h3><button type="button" class="btn btn-primary" id="sheet-print-btn">طباعة الورقة / حفظ PDF</button></div>
      <article class="work-sheet" id="work-sheet">
        <h3 class="sheet-title">ورقة العمل: كل شيء في صفحة</h3>
        <div class="sheet-grid">
          <section class="sheet-wide"><h4>ماذا أرى بعد السحب؟ وماذا أختار؟</h4>
            <table><thead><tr><th>الدرجة</th><th>اللون الظاهر</th><th>يعدّله</th><th>مثال (نظام النقطة)</th></tr></thead>
            <tbody>${L.map(([n, c, see, fix, ex]) => `<tr><td><strong>${n}</strong></td><td><span class="sheet-dot" style="background:${c}"></span>${see}</td><td>${fix}</td><td>${ex}</td></tr>`).join("")}</tbody></table></section>
          <section><h4>أي أوكسجين؟</h4>
            <table><tbody><tr><td><strong><bdi dir="ltr">5–10 Vol</bdi></strong></td><td>رنساج وتغميق</td></tr><tr><td><strong><bdi dir="ltr">20 Vol</bdi></strong></td><td>صبغة دائمة، وشيب، وبودرة</td></tr><tr><td><strong><bdi dir="ltr">30 Vol</bdi></strong></td><td>تفتيح شعر بكر بالصبغة، للخبيرة</td></tr><tr><td><strong><bdi dir="ltr">40 Vol</bdi></strong></td><td>لا يُخلط مع البودرة أبداً</td></tr></tbody></table></section>
          <section><h4>كم وزناً؟ (لكل 30 غ صبغة أو بودرة)</h4>
            <table><tbody><tr><td><strong><bdi dir="ltr">1:1</bdi></strong></td><td>30 غ أوكسجين</td></tr><tr><td><strong><bdi dir="ltr">1:1.5</bdi></strong></td><td>45 غ أوكسجين</td></tr><tr><td><strong><bdi dir="ltr">1:2</bdi></strong></td><td>60 غ أوكسجين</td></tr><tr><td><strong>الشيب</strong></td><td>نصف طبيعي <bdi dir="ltr">.0</bdi> + نصف اللون</td></tr></tbody></table></section>
          <section><h4>أي طريق؟</h4>${list(["أغمق: صبغة. وبعد السحب بثلاث درجات أو أكثر: تعبئة أولاً.", "بكر، وأفتح بدرجة أو درجتين: صبغة مع <bdi dir='ltr'>20 Vol</bdi>.", "أفتح بثلاث أو أكثر: سحب، ثم رنساج.", "مصبوغ، وأريد أفتح: نخرج القديم أولاً."])}</section>
          <section><h4>الأوقات (النشرة تقرر)</h4>${list(["البودرة: فحص كل 5 دقائق. والحد في نشرات كثيرة 50 دقيقة.", "الرنساج: 5–20 دقيقة. فحص كل 3 دقائق.", "الصبغة الدائمة: 30–45 دقيقة.", "شعر بكر وسحب: الجذور آخراً."])}</section>
          <section><h4>قبل أن أخلط</h4>${list(["اختبار الحساسية: 48 ساعة، وسليم.", "الفروة سليمة، والعمر 16 أو أكثر.", "عرفت التاريخ: حناء، وفرد، وكيراتين.", "اختبار الخصلة نجح، والشعرة ترجع.", "قفازات، وشباك مفتوح، ومؤقت."])}</section>
          <section class="sheet-stop"><h4>توقفي حالاً</h4>${list(["حرقان يزيد: أزيلي الخلطة، وماء جارٍ 20 دقيقة.", "خلطة في العين: ماء 20 دقيقة، ثم الطوارئ.", "شعرة تتمدد ولا ترجع: اشطفي كل شيء.", "فويل ساخن أو منتفخ: افتحيه واشطفيه.", "تورم في الشفتين أو ضيق نفس: الإسعاف."])}</section>
        </div>
      </article>`;
  }

  /* ==================== EXAM & CERTIFICATE ==================== */
  /* يسحب أسئلة المحاولة: سؤال من كل وحدة، ثم 6 أسئلة سلامة و5 صور على الأقل، والجديد قبل المكرر */
  function drawExam() {
    const bank = CURRICULUM.examBank;
    if (bank.filter((q) => !state.examSeen.includes(q.id)).length < 15) state.examSeen = state.examIds.slice(); // دورة جديدة، دون تكرار المحاولة الأخيرة
    const pool = shuffledOrder(bank.length, "bank" + state.examSeed).map((i) => bank[i]);
    pool.sort((a, b) => state.examSeen.includes(a.id) - state.examSeen.includes(b.id));
    const out = [], add = (q) => { if (q && !out.includes(q)) out.push(q); };
    CURRICULUM.modules.forEach((m) => add(pool.find((q) => q.moduleRef === m.id)));
    const fill = (test, n) => pool.forEach((q) => { if (test(q) && out.filter(test).length < n) add(q); });
    fill((q) => q.safety, 6);
    fill((q) => q.img, 5);
    fill(() => true, EXAM_SIZE);
    state.examIds = shuffledOrder(out.length, "order" + state.examSeed).map((i) => out[i].id);
    state.examSeen = [...new Set([...state.examSeen, ...state.examIds])];
    state.examAnswers = {};
    state.examSubmitted = false;
    saveState();
  }
  const examQuestions = () => state.examIds.map((id) => CURRICULUM.examBank.find((q) => q.id === id)).filter(Boolean);
  function examResult() {
    const qs = examQuestions(), wrong = qs.filter((q) => state.examAnswers[q.id] !== q.correctIndex);
    const pct = Math.floor(((qs.length - wrong.length) / qs.length) * 100), safety = wrong.filter((q) => q.safety).length;
    return { total: qs.length, score: qs.length - wrong.length, pct, wrong, safety, passed: pct >= EXAM_PASS && !safety };
  }

  function buildCertificateHtml(practice, totalPractice) {
    const full = practice === totalPractice, pass = state.examPass;
    const name = (state.certificateName || "").trim() || "اسمكِ هنا";
    return `
      <div style="margin:2rem 0;">
        <div class="certificate-controls">
          <input type="text" id="cert-name-input" class="styled-input" placeholder="اكتبي اسمكِ الكامل ليظهر على الشهادة..." aria-label="الاسم على الشهادة" value="${escapeHtml(state.certificateName)}" />
          <button type="button" class="btn btn-primary" id="cert-print-btn">طباعة الشهادة / حفظ PDF</button>
        </div>
        <div class="certificate-frame" id="printable-certificate">
          <div class="cert-crest">✦ ◈ ✦</div>
          <div class="cert-kicker">${full ? "شهادة إتمام البرنامج: نظري وتدريب ذاتي" : "شهادة إتمام الأساس النظري"}</div>
          <h3 class="cert-title">أكاديمية علم ألوان الشعر</h3>
          <p class="cert-body">تشهد هذه الوثيقة بأن المتعلّمة</p>
          <div class="cert-name" id="cert-name-preview">${escapeHtml(name)}</div>
          <p class="cert-body">أكملت <strong>${CURRICULUM.modules.length} وحدة</strong>، وأتقنت <strong>${EYE.skills.length} مهارات</strong> في تدريب العين، واجتازت الاختبار النهائي مع كل أسئلة السلامة.</p>
          <div class="cert-meta">
            <div><span>تاريخ الاجتياز</span><strong>${escapeHtml(new Date(pass.date).toLocaleDateString("ar-EG", { year: "numeric", month: "long", day: "numeric" }))}</strong></div>
            <div><span>نتيجة الاختبار</span><strong>${pass.pct}%</strong></div>
            <div><span>التمارين العملية (تقييم ذاتي)</span><strong>${full ? `مكتملة، ${totalPractice} تمريناً` : `${practice} من ${totalPractice}`}</strong></div>
          </div>
          <p class="cert-note">تعلّم ذاتي. ليست رخصة لمزاولة المهنة، ولا تغني عن تدريب عملي بإشراف مختصة.</p>
        </div>
      </div>`;
  }

  function renderExam() {
    const container = document.getElementById("exam-container");
    if (!container) return;
    if (!examQuestions().length) drawExam();

    const questions = examQuestions(), total = questions.length;
    const answeredCount = questions.filter((q) => typeof state.examAnswers[q.id] === "number").length;
    const r = state.examSubmitted ? examResult() : null;
    const practiceMod = CURRICULUM.modules.find((m) => m.practice), totalPractice = practiceMod.practice.length;
    const practice = practiceMod.practice.filter((p) => state.practiceDone.includes(p.id)).length;
    const mods = state.completedModules.length, totalMods = CURRICULUM.modules.length, eyes = eyeDone(), nextMod = CURRICULUM.modules.find((m) => !state.completedModules.includes(m.id));
    const needs = [
      [mods === totalMods, "الوحدات", `${mods} من ${totalMods}`, nextMod ? `<button type="button" class="text-link-btn" data-module-id="${nextMod.id}">أكملي الوحدة ${nextMod.number}</button>` : ""],
      [eyes === EYE.skills.length, "تدريب العين", `${eyes} من ${EYE.skills.length} مهارات`, eyes < EYE.skills.length ? `<button type="button" class="text-link-btn" data-goto-lab="eye">افتحي التدريب</button>` : ""],
      [!!state.examPass, "الاختبار", state.examPass ? `اجتزتِه: ${state.examPass.pct}%` : `${EXAM_PASS}% وكل أسئلة السلامة`, ""],
      [practice === totalPractice, "التمارين العملية", `${practice} من ${totalPractice}`, practice < totalPractice ? `<button type="button" class="text-link-btn" data-module-id="${practiceMod.id}">دفتر التدريب</button>` : ""]
    ];
    const earned = needs.slice(0, 3).every((n) => n[0]);
    const review = r ? CURRICULUM.modules.map((m) => [m, r.wrong.filter((q) => q.moduleRef === m.id).length]).filter((x) => x[1]).sort((a, b) => b[1] - a[1]) : [];

    container.innerHTML = `
      <div class="exam-wrap">
        <h3 class="gate-title">${earned ? (practice === totalPractice ? "شهادتك الكاملة جاهزة" : "شهادة الأساس النظري جاهزة") : "طريقك إلى الشهادة"}</h3>
        <ul class="cert-gate">
          ${needs.map(([ok, t, d, link]) => `<li class="${ok ? "ok" : ""}"><b aria-hidden="true">${ok ? "✓" : "○"}</b><div><strong>${t}</strong><span>${d}</span>${link}</div></li>`).join("")}
        </ul>
        <p class="tool-note">الثلاثة الأولى تعطيك شهادة الأساس النظري. ومع التمارين تصير شهادة إتمام البرنامج.</p>
        ${earned ? buildCertificateHtml(practice, totalPractice) : ""}

        <h3 class="gate-title">الاختبار النهائي</h3>
        ${r ? `
          <div class="exam-result-card">
            <div class="score-circle"><strong>${r.pct}%</strong><span>${r.score} من ${r.total}</span></div>
            <h3 style="font-family:var(--font-display);font-size:1.7rem;margin-bottom:0.4rem;">${r.passed ? "اجتزتِ الاختبار" : "ليس بعد"}</h3>
            <p style="color:var(--text-secondary);max-width:56ch;margin:0 auto 1.1rem;">
              ${r.passed ? "أساسك النظري قوي." + (earned ? "" : " أكملي ما بقي في القائمة أعلاه لتظهر الشهادة.") : (r.safety ? `أخطأتِ في ${r.safety === 1 ? "سؤال سلامة" : r.safety === 2 ? "سؤالي سلامة" : r.safety + " أسئلة سلامة"}. أسئلة السلامة يجب أن تكون كلها صحيحة. ` : "") + "راجعي هذه الوحدات، ثم خذي أسئلة جديدة:"}
            </p>
            ${review.length ? `<div class="exam-review">${review.map(([m, n]) => `<button type="button" class="chip-btn" data-module-id="${m.id}">الوحدة ${m.number}: ${n === 1 ? "خطأ" : n === 2 ? "خطآن" : n + " أخطاء"}</button>`).join("")}</div>` : ""}
            <button type="button" class="btn btn-secondary" id="exam-retry-btn">اختبار جديد</button>
          </div>` : `
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.55rem;">
            <strong>أجبتِ عن ${answeredCount} من ${total}</strong>
            <span style="font-size:0.85rem;color:var(--text-muted);">للنجاح: ${Math.ceil(total * EXAM_PASS / 100)} إجابة صحيحة على الأقل، وكل أسئلة السلامة</span>
          </div>
          <div class="exam-progress-bar"><div class="exam-progress-fill" style="width:${Math.round((answeredCount / total) * 100)}%;"></div></div>`}

        <div>
          ${questions.map((q, qi) => {
            const picked = state.examAnswers[q.id], isCorrect = picked === q.correctIndex;
            return `
              <div class="quiz-question-card">
                <div class="quiz-question-text">${qi + 1}. ${q.question}</div>
                ${quizImage(q)}
                <div class="quiz-options">
                  ${shuffledOrder(q.options.length, "exam" + state.examSeed + q.id).map((oi) => {
                    const cls = r ? (oi === q.correctIndex ? "correct" : oi === picked ? "wrong" : "") : oi === picked ? "selected" : "";
                    return `<button type="button" class="quiz-option ${cls}" data-exam-q="${q.id}" data-exam-opt="${oi}" ${r ? "disabled" : `aria-pressed="${oi === picked}"`}>${q.options[oi]}</button>`;
                  }).join("")}
                </div>
                ${r ? `
                  <div class="quiz-explanation ${isCorrect ? "ok" : "err"}">
                    <strong>${isCorrect ? "صحيح." : (q.safety ? "سؤال سلامة. " : "") + "راجعي الوحدة " + moduleNumber(q.moduleRef) + "."}</strong>
                    ${q.explanation}
                  </div>` : ""}
              </div>`;
          }).join("")}
        </div>

        ${r ? "" : `
          <div style="text-align:center;margin-top:1.5rem;">
            <button type="button" class="btn btn-primary" id="exam-submit-btn" ${answeredCount < total ? "disabled" : ""}>
              ${answeredCount < total ? `أجيبي عن جميع الأسئلة أولاً (${answeredCount}/${total})` : "تصحيح الاختبار وعرض النتيجة"}
            </button>
          </div>`}
      </div>
    `;
  }

  /* ==================== GLOBAL EVENT DELEGATION ==================== */
  document.addEventListener("click", (e) => {
    const t = e.target;

    // Terms
    const termBtn = t.closest("[data-term]");
    if (termBtn) { openTerm(termBtn); return; }
    const termHome = t.closest("[data-term-home]");
    if (termHome) {
      const term = TERMS.find((x) => x.id === termHome.dataset.termHome);
      closeTerm(false);
      state.activeModuleId = term.home;
      setActiveView("curriculum", false);
      const secs = document.querySelectorAll("#lesson-container .lesson-section");
      if (secs[term.sec]) secs[term.sec].scrollIntoView({ block: "start", behavior: "instant" });
      return;
    }
    if (t.closest("[data-term-close]")) { closeTerm(true); return; }
    if (!t.closest("#term-pop")) closeTerm(false);

    // What-if lab
    const wiPreset = t.closest("[data-wi-preset]");
    if (wiPreset || t.closest("[data-wi-next]")) {
      const set = wiPreset ? { ...LAB.whatIfDefault, ...LAB.whatIfPresets[wiPreset.dataset.wiPreset][1] } : { ...state.whatif, ...LAB.whatIf(state.whatif).next.set };
      state.whatif = set;
      saveState();
      renderWhatIf();
      document.querySelector("#lab-panel-whatif .wi-result").scrollIntoView({ block: "nearest", behavior: "smooth" });
      return;
    }

    // Lightbox
    const zoomEl = t.closest("[data-zoom]");
    if (zoomEl) { openZoom(zoomEl); return; }
    if (t.id === "zoom-dialog" || t.closest("#zoom-close")) {
      document.getElementById("zoom-dialog").close();
      return;
    }

    // Gallery categories
    const galBtn = t.closest("[data-gallery-cat]");
    if (galBtn) {
      state.galleryCategory = galBtn.dataset.galleryCat;
      saveState();
      renderGallery();
      return;
    }

    // Header navigation
    const navBtn = t.closest(".nav-pill[data-view]");
    if (navBtn) {
      setActiveView(navBtn.dataset.view);
      return;
    }

    if (t.closest("#brand-home-btn")) {
      setActiveView("curriculum");
      return;
    }

    // Theme toggle
    if (t.closest("#theme-toggle-btn")) {
      state.theme = state.theme === "dark" ? "light" : "dark";
      applyTheme();
      saveState();
      return;
    }

    // Hero buttons
    if (t.closest("#hero-start-btn")) {
      state.activeModuleId = nextModule().id;
      saveState();
      renderSidebar();
      renderLesson();
      const reader = document.getElementById("lesson-container");
      if (reader) reader.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (t.closest("#hero-gallery-btn")) {
      setActiveView("gallery");
      return;
    }
    if (t.closest("#hero-lab-btn")) {
      setActiveView("lab");
      return;
    }

    // Reset progress
    if (t.closest("#reset-progress-btn")) {
      if (!window.confirm("سيُمسح تقدّمك في الدروس والمراجعة. هل أنتِ متأكدة؟")) return;
      state.completedModules = [];
      state.checkpointAnswers = {};
      state.review = {};
      saveState();
      renderSidebar();
      renderLesson();
      return;
    }

    // Module switching (sidebar or prev/next)
    const modBtn = t.closest("[data-module-id]");
    if (modBtn) {
      state.activeModuleId = modBtn.dataset.moduleId;
      saveState();
      setActiveView("curriculum", false);
      const reader = document.getElementById("lesson-container");
      if (reader) reader.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    // Practice log
    const tryBtn = t.closest("button[data-practice]");
    if (tryBtn) {
      const id = tryBtn.dataset.practice, wins = tryBtn.dataset.try === "1" ? (state.practiceWins[id] || 0) + 1 : 0;
      state.practiceDone = state.practiceDone.filter((x) => x !== id);
      state.practiceWins[id] = wins;
      if (wins >= 2) { state.practiceDone.push(id); delete state.practiceWins[id]; }
      saveState();
      renderLesson();
      const again = document.querySelector(`button[data-practice="${id}"]`);
      if (again) again.focus({ preventScroll: true });
      return;
    }

    // Eye trainer
    const eyeSkill = t.closest("[data-eye-skill]");
    if (eyeSkill) { state.eyeSkill = eyeSkill.dataset.eyeSkill; saveState(); renderEye(); return; }
    const eyeOpt = t.closest("[data-eye-opt]");
    if (eyeOpt && eyePicked === null) {
      eyePicked = Number(eyeOpt.dataset.eyeOpt);
      const rec = eyeRec(eyeQ.skill), log = [...rec.log, eyeQ.options[eyePicked].ok ? 1 : 0].slice(-EYE.window);
      state.eye[eyeQ.skill] = { log, ok: rec.ok || (log.length === EYE.window && log.filter(Boolean).length >= EYE.pass) };
      saveState();
      renderEye();
      const next = document.querySelector("[data-eye-next]");
      next.focus({ preventScroll: true });
      next.scrollIntoView({ block: "nearest", behavior: "smooth" });
      return;
    }
    if (t.closest("[data-eye-next]")) {
      newEyeQuestion();
      renderEye();
      document.getElementById("eye-ask").focus({ preventScroll: true });
      document.querySelector(".eye-photo").scrollIntoView({ block: "nearest", behavior: "smooth" });
      return;
    }
    if (t.closest("[data-eye-ruler]")) { eyeRuler = !eyeRuler; renderEye(); document.querySelector("[data-eye-ruler]").focus({ preventScroll: true }); return; }

    // Review
    const rvOpt = t.closest("[data-rv-opt]");
    if (rvOpt && rvPicked === null) {
      rvPicked = Number(rvOpt.dataset.rvOpt);
      const rec = state.review[rvKey], right = rvQuestion(rvKey).q.correctIndex === rvPicked;
      rec.b = right ? Math.min(rec.b + 1, RV_GAP.length - 1) : 0;
      rec.due = today() + RV_GAP[rec.b];
      rvCount++;
      rvAsked.push(rvKey);
      saveState();
      renderReview();
      document.querySelector("[data-rv-next]").focus({ preventScroll: true });
      return;
    }
    if (t.closest("[data-rv-next]") || t.closest("[data-rv-more]")) {
      if (t.closest("[data-rv-more]")) rvCount = 0;
      pickReview();
      renderReview();
      const ask = document.getElementById("rv-ask");
      if (ask) ask.focus({ preventScroll: true });
      return;
    }
    if (t.closest("#sheet-print-btn")) { window.print(); return; }

    // Quick go-to view / lab
    const gotoViewBtn = t.closest("[data-goto-view]");
    if (gotoViewBtn) {
      setActiveView(gotoViewBtn.dataset.gotoView);
      return;
    }
    const gotoLabBtn = t.closest("[data-goto-lab]");
    if (gotoLabBtn) {
      state.activeLabTab = gotoLabBtn.dataset.gotoLab;
      setActiveView("lab");
      return;
    }

    // Lab sub-tabs
    const subtab = t.closest(".subtab-btn[data-lab-tab]");
    if (subtab) {
      setActiveLabTab(subtab.dataset.labTab);
      return;
    }

    // Module 1 Anatomy widget
    const anatomyBtn = t.closest("[data-anatomy]");
    if (anatomyBtn) {
      state.anatomyLayer = anatomyBtn.dataset.anatomy;
      saveState();
      renderLesson();
      return;
    }

    // Module 1 pH scale widget
    const phBtn = t.closest("[data-ph]");
    if (phBtn) {
      state.phMarker = phBtn.dataset.ph;
      saveState();
      renderLesson();
      return;
    }

    // Module 8 Zone Mapper widget
    const zoneBtn = t.closest("[data-zone-map]");
    if (zoneBtn) {
      state.activeZoneMap = zoneBtn.dataset.zoneMap;
      saveState();
      renderLesson();
      return;
    }

    // Multi-Zone Planner presets
    const mzPreset = t.closest("[data-mz-preset]");
    if (mzPreset) {
      const p = LAB.multiZonePresets.find((item) => item.id === mzPreset.dataset.mzPreset);
      if (p) {
        state.multizone = {
          presetId: p.id,
          rootState: p.rootState,
          rootLevel: p.rootLevel,
          midState: p.midState,
          midLevel: p.midLevel,
          endState: p.endState,
          endLevel: p.endLevel,
          goal: p.goal
        };
        saveState();
        renderMultiZonePlanner();
      }
      return;
    }

    // Module checkpoint
    const cpRetry = t.closest("[data-cp-retry]");
    if (cpRetry) {
      const id = cpRetry.dataset.cpRetry;
      state.checkpointAnswers[id] = {};
      state.checkpointSeed[id] = (state.checkpointSeed[id] || 0) + 1;
      saveState();
      renderLesson();
      document.querySelector(".checkpoint-box").scrollIntoView({ block: "start", behavior: "smooth" });
      return;
    }
    const cpOpt = t.closest("[data-cp-mod]");
    if (cpOpt) {
      const modId = cpOpt.dataset.cpMod;
      const qi = Number(cpOpt.dataset.cpQ);
      const oi = Number(cpOpt.dataset.cpOpt);
      if (!state.checkpointAnswers[modId]) state.checkpointAnswers[modId] = {};
      if (typeof state.checkpointAnswers[modId][qi] === "number") return; // أول إجابة هي المحسوبة
      state.checkpointAnswers[modId][qi] = oi;
      noteAnswer(modId, qi, oi);

      const mod = CURRICULUM.modules.find((m) => m.id === modId);
      if (mod) {
        const allCorrect = mod.checkpoint.every((q, idx) => state.checkpointAnswers[modId][idx] === q.correctIndex);
        if (allCorrect && !state.completedModules.includes(modId)) {
          state.completedModules.push(modId);
        }
      }
      saveState();
      renderSidebar();
      renderLesson();
      return;
    }

    // Levels Explorer tile
    const levelTile = t.closest("[data-select-level]");
    if (levelTile) {
      state.selectedLevel = Number(levelTile.dataset.selectLevel);
      saveState();
      renderLevelsExplorer();
      return;
    }

    // Color Wheel wedge
    const wedge = t.closest("[data-wheel-id]");
    if (wedge) {
      state.selectedWheelId = wedge.dataset.wheelId;
      saveState();
      renderColorWheel();
      return;
    }

    // Decoder presets & parse button
    const presetChip = t.closest("[data-decoder-preset]");
    if (presetChip) {
      const parsed = parseDyeCode(presetChip.dataset.decoderPreset);
      if (parsed) {
        state.decoder = { ...parsed, rawInput: parsed.formatted };
        saveState();
        renderDecoder();
      }
      return;
    }
    if (t.closest("#decoder-parse-btn")) {
      const input = document.getElementById("decoder-text-input");
      const errEl = document.getElementById("decoder-error");
      const parsed = parseDyeCode(input ? input.value : "");
      if (!parsed) {
        if (errEl) errEl.textContent = "لم أعرف هذا الرمز. اكتبيه مثل 9.21 أو 7/1 أو 7-2 أو 7A، والدرجة من 1 إلى 10.";
        return;
      }
      state.decoder = { ...parsed, rawInput: parsed.formatted };
      saveState();
      renderDecoder();
      return;
    }

    // Clinic filter & accordion
    const filterPill = t.closest("#clinic-filters .filter-pill");
    if (filterPill) {
      state.clinicCategory = filterPill.dataset.cat;
      saveState();
      renderClinic();
      return;
    }
    const toggleClinic = t.closest("[data-toggle-clinic]");
    if (toggleClinic) {
      const cid = toggleClinic.dataset.toggleClinic;
      if (state.openClinicIds.includes(cid)) {
        state.openClinicIds = state.openClinicIds.filter((x) => x !== cid);
      } else {
        state.openClinicIds.push(cid);
      }
      saveState();
      renderClinic();
      return;
    }

    // Exam interactions
    const examOpt = t.closest("[data-exam-q]");
    if (examOpt && !state.examSubmitted) {
      const qid = examOpt.dataset.examQ, oi = examOpt.dataset.examOpt;
      state.examAnswers[qid] = Number(oi);
      saveState();
      renderExam();
      document.querySelector(`[data-exam-q="${qid}"][data-exam-opt="${oi}"]`).focus({ preventScroll: true });
      return;
    }
    if (t.closest("#exam-submit-btn")) {
      state.examSubmitted = true;
      const r = examResult();
      if (r.passed && (!state.examPass || r.pct > state.examPass.pct)) state.examPass = { pct: r.pct, date: new Date().toISOString() };
      saveState();
      renderExam();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (t.closest("#exam-retry-btn")) {
      state.examSeed = (state.examSeed || 1) + 1;
      drawExam();
      renderExam();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (t.closest("#cert-print-btn")) {
      window.print();
      return;
    }
  });

  // Input & Change delegation
  document.addEventListener("input", (e) => {
    const t = e.target;
    if (t.dataset.price) {
      state.price[t.dataset.price] = Number(t.value);
      saveState();
      document.getElementById("price-out").innerHTML = priceResultHtml();
    } else if (t.id === "sim-current") {
      state.sim.currentLevel = Number(t.value);
      saveState();
      renderSimulator();
    } else if (t.id === "sim-target") {
      state.sim.targetLevel = Number(t.value);
      saveState();
      renderSimulator();
    } else if (t.id === "mz-root-level") {
      state.multizone.rootLevel = Number(t.value);
      state.multizone.presetId = "custom";
      saveState();
      renderMultiZonePlanner();
    } else if (t.id === "mz-mid-level") {
      state.multizone.midLevel = Number(t.value);
      state.multizone.presetId = "custom";
      saveState();
      renderMultiZonePlanner();
    } else if (t.id === "mz-end-level") {
      state.multizone.endLevel = Number(t.value);
      state.multizone.presetId = "custom";
      saveState();
      renderMultiZonePlanner();
    } else if (t.id === "levels-slider") {
      state.selectedLevel = Number(t.value);
      saveState();
      renderLevelsExplorer();
    } else if (t.id === "clinic-search") {
      state.clinicQuery = t.value;
      saveState();
      renderClinic();
    } else if (t.id === "cert-name-input") {
      state.certificateName = t.value;
      saveState();
      const preview = document.getElementById("cert-name-preview");
      if (preview) preview.textContent = t.value.trim() || "اسمكِ هنا";
    }
  });

  document.addEventListener("change", (e) => {
    const t = e.target;
    if (t.dataset.dx) {
      state.dx[t.dataset.dx] = t.value;
      saveState();
      renderDiagnosis();
      document.getElementById(t.id).focus({ preventScroll: true });
    } else if (t.dataset.wi) {
      const k = t.dataset.wi;
      state.whatif[k] = ["level", "natural", "dyeLevel", "dev"].includes(k) ? Number(t.value) : t.value;
      renderWhatIf();
      saveState();
      document.getElementById(t.id).focus({ preventScroll: true });
    } else if (t.id === "dec-system") {
      state.decoder = { system: t.value, level: state.decoder.level, primary: Object.keys(LAB.codeSystems[t.value].tones)[1], secondary: "", rawInput: "" };
      saveState();
      renderDecoder();
      document.getElementById("dec-system").focus({ preventScroll: true });
    } else if (t.dataset.mix) {
      state.mix[t.dataset.mix] = t.dataset.mix.startsWith("dev") ? Number(t.value) : t.value;
      saveState();
      renderQuantity();
      document.getElementById(t.id).focus({ preventScroll: true });
    } else if (t.id === "sim-hair-state") {
      state.sim.hairState = t.value;
      saveState();
      renderSimulator();
    } else if (t.id === "sim-elasticity") {
      state.sim.elasticity = t.value;
      saveState();
      renderSimulator();
    } else if (t.id === "sim-tone") {
      state.sim.targetTone = t.value;
      saveState();
      renderSimulator();
    } else if (t.id === "mz-root-state") {
      state.multizone.rootState = t.value;
      state.multizone.presetId = "custom";
      saveState();
      renderMultiZonePlanner();
    } else if (t.id === "mz-mid-state") {
      state.multizone.midState = t.value;
      state.multizone.presetId = "custom";
      saveState();
      renderMultiZonePlanner();
    } else if (t.id === "mz-end-state") {
      state.multizone.endState = t.value;
      state.multizone.presetId = "custom";
      saveState();
      renderMultiZonePlanner();
    } else if (t.id === "mz-goal") {
      state.multizone.goal = t.value;
      saveState();
      renderMultiZonePlanner();
    } else if (t.id === "dec-level" || t.id === "dec-primary" || t.id === "dec-secondary") {
      const lvl = Number(document.getElementById("dec-level").value);
      const pri = document.getElementById("dec-primary").value;
      const sec = document.getElementById("dec-secondary").value;
      state.decoder = { system: state.decoder.system, level: lvl, primary: pri, secondary: sec, rawInput: "" };
      saveState();
      renderDecoder();
      document.getElementById(t.id).focus({ preventScroll: true });
    }
  });

  // الأشكال القابلة للتكبير تعمل بلوحة المفاتيح أيضاً
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeTerm(true);
    if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches("[data-zoom]")) {
      e.preventDefault();
      openZoom(e.target);
    }
  });
  const zoomDialog = document.getElementById("zoom-dialog");
  if (zoomDialog) zoomDialog.addEventListener("close", () => { if (zoomOpener) zoomOpener.focus({ preventScroll: true }); });

  /* ==================== BOOTSTRAP ==================== */
  document.querySelectorAll("[data-count]").forEach((el) => {
    const n = { modules: CURRICULUM.modules.length, figures: VIS.ids.length, tools: document.querySelectorAll(".subtab-btn").length, cases: CURRICULUM.clinicCases.length, questions: EXAM_SIZE }[el.dataset.count];
    if (n) el.textContent = n;
  });
  // رموز الانعكاس مثل .1 و .21 تنقلب داخل النص العربي إلى "1."؛ علامة اتجاه غير مرئية (LRM) تثبّتها
  const mainEl = document.querySelector("main");
  function fixToneCodes() {
    const walker = document.createTreeWalker(mainEl, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const n = walker.currentNode;
      const fixed = n.data.replace(/(^|[^\d\w.\u200E])(\.\d{1,2})(?!\d)/g, "$1\u200E$2");
      if (fixed !== n.data) n.data = fixed;
    }
  }
  // كل محتوى جديد يظهر في الصفحة تُولّد صوره تلقائياً
  new MutationObserver(() => { VIS.hydrate(document); fixToneCodes(); }).observe(document.querySelector("main"), { childList: true, subtree: true });
  applyTheme();
  renderSidebar(); // عدّاد التقدم في الترويسة يظهر صحيحاً مهما كانت الصفحة المفتوحة
  setActiveView(state.activeView, false);
  VIS.hydrate(document);
  fixToneCodes();
})();
