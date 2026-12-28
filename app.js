/* =====================================================================
   أكاديمية علم ألوان الشعر — منطق التطبيق التفاعلي الكامل
   Zero-build classic JS (works directly via file:// and http://)
   ===================================================================== */

(function () {
  "use strict";

  const STORAGE_KEY = "colorimetry_academy_v1";
  const CURRICULUM = window.CURRICULUM_DATA;
  const LAB = window.LAB_DATA;

  if (!CURRICULUM || !LAB) {
    console.error("Missing CURRICULUM_DATA or LAB_DATA.");
    return;
  }

  /* ==================== DEFAULT STATE ==================== */
  const defaultState = {
    theme: "light",
    activeView: "curriculum",
    activeModuleId: "mod-1",
    completedModules: [],
    checkpointAnswers: {}, // { [modId]: { [qIdx]: optionIdx } }
    activeLabTab: "multizone",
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
      level: 9,
      primary: "2",
      secondary: "1",
      rawInput: "9.21"
    },
    clinicCategory: "all",
    clinicQuery: "",
    openClinicIds: ["case-orange"],
    examAnswers: {},
    examSubmitted: false,
    certificateName: ""
  };

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredCloneSafe(defaultState);
      const parsed = JSON.parse(raw);
      const validLabTabs = ["multizone", "simulator", "levels", "wheel", "decoder"];
      const labTab = validLabTabs.includes(parsed.activeLabTab) ? parsed.activeLabTab : defaultState.activeLabTab;
      return {
        ...structuredCloneSafe(defaultState),
        ...parsed,
        activeLabTab: labTab,
        sim: { ...defaultState.sim, ...(parsed.sim || {}) },
        multizone: { ...defaultState.multizone, ...(parsed.multizone || {}) },
        decoder: { ...defaultState.decoder, ...(parsed.decoder || {}) },
        checkpointAnswers: parsed.checkpointAnswers || {},
        examAnswers: parsed.examAnswers || {},
        completedModules: Array.isArray(parsed.completedModules) ? parsed.completedModules : [],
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
      btn.classList.toggle("active", btn.dataset.view === viewName);
    });

    if (viewName === "lab") {
      setActiveLabTab(state.activeLabTab);
    } else if (viewName === "clinic") {
      renderClinic();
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

    if (headerText) headerText.textContent = `${completed} / ${total}`;
    if (pctEl) pctEl.textContent = `${pct}%`;
    if (descEl) {
      descEl.textContent = completed === total
        ? `مبارك! أنهيتِ جميع الوحدات العلمية الـ ${total} — انتقلي للاختبار والشهادة.`
        : `أنهيتِ ${completed} من أصل ${total} وحدات علمية.`;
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
      title: "الحراشف الخارجية (Cuticle)",
      role: "الدرع الواقي للشعرة — تشكّل نحو 10–15% من كتلتها.",
      detail: "تتكوّن من خلايا مسطحة متداخلة تشبه قشور السمك أو ألواح السقف. عندما تكون مسطّحة ومغلقة (pH حمضي 4.5–5.5) تعكس الضوء فتلمع الشعرة وتحبس الصبغة. المواد القلوية تفتحها للسماح بدخول الأوكسجين وسحب اللون."
    },
    cortex: {
      title: "القشرة الوسطى (Cortex)",
      role: "قلب علم الألوان — تشكّل نحو 80% من كتلة الشعرة.",
      detail: "هنا يعيش <strong>الميلانين الطبيعي</strong> (الإيوميلانين والفيوميلانين) وهنا تتواجد روابط <strong>ثنائي الكبريتيد</strong> القوية. كل عمليات تفتيح الميلانين وتثبيت الصبغة الدائمة تحدث داخل هذه الطبقة!"
    },
    medulla: {
      title: "النخاع الداخلي (Medulla)",
      role: "المركز الداخلي الدقيق — قد يغيب في الشعر الناعم جداً.",
      detail: "قناة مركزية إسفنجية لا تحتوي على صبغة مؤثرة على لون الصبغ وغالباً لا تشارك في التفاعل الكيميائي للصبغة، لكن وجودها أكثر وضوحاً في الشعر الخشن والسميك."
    },
    bonds: {
      title: "روابط ثنائي الكبريتيد (Disulfide Bonds)",
      role: "الأعمدة الهيكلية الأقوى داخل القشرة.",
      detail: "روابط كبريتية دائمة تمنح الشعرة مرونتها وقوتها. لا تتأثر بالماء العادي، لكن الإفراط في سحب اللون يكسّرها فتصبح الشعرة مطاطية كالعلكة وقابلة للتقطّع. منتجات Bond Builders صُمّمت لإعادة وصل هذه الروابط."
    }
  };

  function buildAnatomyWidgetHtml() {
    const active = state.anatomyLayer || "cortex";
    const info = ANATOMY_INFO[active] || ANATOMY_INFO.cortex;
    return `
      <div class="widget-card" id="widget-hair-anatomy">
        <div class="widget-header">
          <h4>تفاعل: تشريح الشعرة من الداخل</h4>
          <span class="widget-hint">اضغطي على أي طبقة في الرسم أو الأزرار لاستكشاف دورها العلمي</span>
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
            <p><strong>الدور العلمي:</strong> ${escapeHtml(info.role)}</p>
            <p>${info.detail}</p>
          </div>
        </div>
      </div>`;
  }

  const PH_INFO = {
    natural: {
      label: "pH 4.5–5.5",
      title: "الشعر الصحي والفروة",
      desc: "<strong>الوضع المثالي:</strong> وسط حمضي لطيف يبقي الحراشف منسدلة وملساء تماماً، مما يمنح الشعر لمعاناً طبيعياً ويحبس الرطوبة والصبغة. لهذا نختم دائماً بماسك حمضي بعد الصبغ!"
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
            <span>4.5–5.5 الشعر</span>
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
      title: "المنطقة 1: الجذور البكر وحرارة الفروة (0–2 سم)",
      chemistry: "شعر بكر طبيعي منخفض المسامية + حرارة الجسم (~36.5°م) التي تضاعف سرعة الأوكسدة.",
      developer: "10–15 Vol (أو 20 Vol بحذر)",
      timing: "الأخيرة دائماً (أقصر مدة)",
      overlapRisk: "منخفض على الشعرة — مرتفع لحساسية الفروة وHot Roots",
      tip: "اتركيها حتى يوشك المنتصف على الوصول للدرجة المطلوبة، ثم طبّقي وعاء الجذور المخفف لتحقيق تطابق مثالي بدون توهّج!"
    },
    zone2: {
      title: "المنطقة 2: خط الالتقاء الحرج (Line of Demarcation / Band)",
      chemistry: "الحد الفاصل بين الشعر البكر الجديد وبداية الخصل/الصبغة القديمة — أخطر نقطة لانكسار الشعرة!",
      developer: "هامش عزل 2–3 ملم قبل القديم",
      timing: "دقة عالية ومراقبة بالعين",
      overlapRisk: "مرتفع جداً — خطر «التداخل القاتل» (Overlapping)!",
      tip: "تتمدد بودرة السحب وتنتفخ أثناء التفاعل. اتركي هامشاً دقيقاً وادعكي الحد بدمج Root Melt لاحقاً بدلاً من تعريضه لمزيج مزدوج."
    },
    zone3: {
      title: "المنطقة 3: المنتصف المختلط (Mid-Lengths)",
      chemistry: "أبعد عن حرارة الفروة؛ وفي حالة الخصل القديمة تجتمع شعيرات بنية غامقة بجانب شقراء مسحوبة في نفس الخصلة!",
      developer: "20 Vol للبني فقط + عزل الشقراء",
      timing: "الأولى (أطول مدة تفاعل)",
      overlapRisk: "متوسط إلى مرتفع إن لم تُفرَز الخصل القديمة",
      tip: "افرزي الخصل الشقراء القديمة (Picking Out) وادهنيها بالبلسم الحاجز، ولفّي البني فقط في الفويل لتفتيح نظيف وآمن."
    },
    zone4: {
      title: "المنطقة 4: الأطراف القديمة الهشّة (Ends)",
      chemistry: "أعلى مسامية وأضعف مطاطية؛ تعرّضت لأقدم سحب وصبغات وحرارة وشمس.",
      developer: "0 Vol (عزل) أو 5 Vol للرنساج فقط",
      timing: "معزولة تماماً (آخر 5 د للرنساج)",
      overlapRisk: "حرج جداً — خطر المطاطية والتقطّع وشفط الرنساج!",
      tip: "رشّي بخاخ توحيد المسامية (Porosity Equalizer) قبل الرنساج، ولا تضعي بودرة سحب كاملة على أطراف شقراء مسحوبة مسبقاً أبداً."
    }
  };

  function buildZoneMapperWidgetHtml() {
    const active = state.activeZoneMap || "zone2";
    const info = ZONE_MAP_INFO[active] || ZONE_MAP_INFO.zone2;
    return `
      <div class="widget-card" id="widget-zone-mapper">
        <div class="widget-header">
          <h4>تفاعل: خريطة مناطق الشعرة الأربع (Hair Zone Mapping)</h4>
          <span class="widget-hint">اضغطي على أي جزء من الخصلة لرؤية الأوكسجين والتوقيت ومخاطر التداخل</span>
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
            <p><strong>السلوك الكيميائي:</strong> ${escapeHtml(info.chemistry)}</p>
            <div class="zone-meta-grid">
              <div class="zone-meta-pill"><span>قوة الأوكسجين</span><strong>${escapeHtml(info.developer)}</strong></div>
              <div class="zone-meta-pill"><span>ترتيب التوقيت</span><strong>${escapeHtml(info.timing)}</strong></div>
              <div class="zone-meta-pill" style="grid-column:1/-1;"><span>خطر التداخل / التلف</span><strong>${escapeHtml(info.overlapRisk)}</strong></div>
            </div>
            <p style="margin:0.8rem 0 0;font-size:0.87rem;"><strong>نصيحة الخبيرة:</strong> ${escapeHtml(info.tip)}</p>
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

    const renderSection = (sec) => {
      let html = `<section class="lesson-section"><h3>${escapeHtml(sec.heading)}</h3>`;
      if (Array.isArray(sec.paragraphs)) {
        html += sec.paragraphs.map((p) => `<p>${p}</p>`).join("");
      }
      if (Array.isArray(sec.bullets)) {
        html += `<ul class="lesson-bullets">${sec.bullets.map((b) => `<li>${b}</li>`).join("")}</ul>`;
      }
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
      if (sec.callout) {
        html += `
          <div class="callout ${escapeHtml(sec.callout.type || "gold")}">
            <span class="callout-title">${escapeHtml(sec.callout.title)}</span>
            <div>${sec.callout.text}</div>
          </div>`;
      }
      html += `</section>`;
      return html;
    };

    const checkpointHtml = `
      <div class="checkpoint-box">
        <div class="checkpoint-header">
          <h3>اختبار فهم سريع للوحدة (${mod.checkpoint.length} أسئلة)</h3>
          <span class="tag ${isDone ? "tag-success" : "tag-gold"}">
            ${isDone ? "✓ الوحدة مكتملة" : "أجيبي بشكل صحيح لإكمال الوحدة"}
          </span>
        </div>
        ${mod.checkpoint.map((q, qi) => {
          const picked = modAnswers[qi];
          const answered = typeof picked === "number";
          const isCorrect = picked === q.correctIndex;
          return `
            <div class="quiz-question-card">
              <div class="quiz-question-text">${qi + 1}. ${q.question}</div>
              <div class="quiz-options">
                ${q.options.map((opt, oi) => {
                  let cls = "";
                  if (answered) {
                    if (oi === q.correctIndex) cls = "correct";
                    else if (oi === picked) cls = "wrong";
                  }
                  return `<button type="button" class="quiz-option ${cls}" data-cp-mod="${mod.id}" data-cp-q="${qi}" data-cp-opt="${oi}">${opt}</button>`;
                }).join("")}
              </div>
              ${answered ? `
                <div class="quiz-explanation ${isCorrect ? "ok" : "err"}">
                  <strong>${isCorrect ? "إجابة علمية ممتازة!" : "ليس تماماً — راجعي الفكرة:"}</strong>
                  ${q.explanation}
                </div>` : ""}
            </div>`;
        }).join("")}
      </div>`;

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

      ${mod.interactiveWidget === "hair-anatomy" ? buildAnatomyWidgetHtml() : ""}
      ${mod.interactiveWidget === "zone-mapper" ? buildZoneMapperWidgetHtml() : ""}

      ${mod.sections.map(renderSection).join("")}

      ${mod.secondaryWidget === "ph-scale" ? buildPhWidgetHtml() : ""}

      ${mod.quickLabLink ? `
        <div class="quick-lab-cta">
          <div>
            <strong>${escapeHtml(mod.quickLabLink.title)}</strong>
            <div style="font-size:0.86rem;color:var(--text-secondary);margin-top:0.2rem;">${escapeHtml(mod.quickLabLink.desc)}</div>
          </div>
          <button type="button" class="btn btn-primary btn-sm" data-goto-lab="${mod.quickLabLink.tab}">افتحي الأداة التفاعلية ←</button>
        </div>` : ""}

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

      ${checkpointHtml}

      <div class="lesson-nav-footer">
        <div>
          ${prevMod ? `<button type="button" class="btn btn-secondary" data-module-id="${prevMod.id}">→ السابقة: ${escapeHtml(prevMod.title)}</button>` : ""}
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:0.6rem;">
          <button type="button" class="btn ${isDone ? "btn-success" : "btn-secondary"}" id="toggle-complete-btn" data-mod-id="${mod.id}">
            ${isDone ? "✓ مكتملة (انقري للإلغاء)" : "تحديد الوحدة كمكتملة"}
          </button>
          ${nextMod
            ? `<button type="button" class="btn btn-primary" data-module-id="${nextMod.id}">التالية: ${escapeHtml(nextMod.title)} ←</button>`
            : `<button type="button" class="btn btn-primary" data-goto-view="exam">انتقلي للاختبار والشهادة ←</button>`}
        </div>
      </div>
    `;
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
              <div class="hair-swatch" style="background:${result.beforeSwatch};"></div>
              <span class="stage-label">قبل</span>
              <span class="stage-name">${escapeHtml(result.beforeLabel)}</span>
            </div>
            <div class="stage-arrow" aria-hidden="true">←</div>
            <div class="stage-card">
              <div class="hair-swatch" style="background:${result.midSwatch};"></div>
              <span class="stage-label">المرحلة الوسيطة / الأندرتون</span>
              <span class="stage-name">${escapeHtml(result.midLabel)}</span>
            </div>
            <div class="stage-arrow" aria-hidden="true">←</div>
            <div class="stage-card">
              <div class="hair-swatch" style="background:${result.afterSwatch};"></div>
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
    const cleaned = String(raw || "").trim().replace(/[\/,]/g, ".");
    const m = cleaned.match(/^(10|[1-9])(?:\.(\d)(\d)?)?$/);
    if (!m) return null;
    const level = Number(m[1]);
    const primary = m[2] !== undefined ? m[2] : "0";
    const secondary = m[3] !== undefined ? m[3] : "";
    if (!LAB.dyeReflects.some((r) => r.code === primary)) return null;
    if (secondary && !LAB.dyeReflects.some((r) => r.code === secondary)) return null;
    return { level, primary, secondary, formatted: secondary ? `${level}.${primary}${secondary}` : `${level}.${primary}` };
  }

  function renderDecoder() {
    const panel = document.getElementById("lab-panel-decoder");
    if (!panel) return;

    const d = state.decoder;
    const lv = LAB.levels.find((l) => l.level === Number(d.level)) || LAB.levels[8];
    const pri = LAB.dyeReflects.find((r) => r.code === String(d.primary)) || LAB.dyeReflects[0];
    const sec = d.secondary ? LAB.dyeReflects.find((r) => r.code === String(d.secondary)) : null;
    const codeStr = sec ? `${lv.level}.${pri.code}${sec.code}` : `${lv.level}.${pri.code}`;
    const isDouble = sec && sec.code === pri.code;
    const presets = ["7.1", "9.21", "8.34", "6.0", "10.12", "5.3", "7.11"];

    panel.innerHTML = `
      <div class="decoder-top">
        <div style="background:var(--bg-surface-soft);border:1px solid var(--border-subtle);border-radius:var(--radius-md);padding:1.2rem;">
          <h3 style="font-family:var(--font-display);font-size:1.25rem;margin-bottom:0.55rem;">اكتبي أي رقم صبغة أو اختاري مثالاً</h3>
          <div style="display:flex;gap:0.5rem;">
            <input type="text" id="decoder-text-input" class="styled-input" style="direction:ltr;text-align:center;font-weight:800;font-size:1.05rem;"
              value="${escapeHtml(d.rawInput || codeStr)}" placeholder="مثال: 9.21 أو 7/1" />
            <button type="button" class="btn btn-primary btn-sm" id="decoder-parse-btn">فكّكي</button>
          </div>
          <div id="decoder-error" style="color:var(--danger);font-size:0.8rem;margin-top:0.35rem;"></div>
          <div class="preset-chips">
            ${presets.map((p) => `<button type="button" class="chip-btn ${codeStr === p ? "active" : ""}" data-decoder-preset="${p}">${p}</button>`).join("")}
          </div>
        </div>

        <div style="background:var(--bg-surface-soft);border:1px solid var(--border-subtle);border-radius:var(--radius-md);padding:1.2rem;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0.7rem;">
          <div class="control-group">
            <label for="dec-level">الدرجة (1–10)</label>
            <select id="dec-level" class="styled-select">
              ${LAB.levels.map((l) => `<option value="${l.level}" ${l.level === lv.level ? "selected" : ""}>${l.level} — ${escapeHtml(l.nameAr)}</option>`).join("")}
            </select>
          </div>
          <div class="control-group">
            <label for="dec-primary">أساسي (70%)</label>
            <select id="dec-primary" class="styled-select">
              ${LAB.dyeReflects.map((r) => `<option value="${r.code}" ${r.code === pri.code ? "selected" : ""}>.${r.code} ${escapeHtml(r.nameAr)}</option>`).join("")}
            </select>
          </div>
          <div class="control-group">
            <label for="dec-secondary">ثانوي (30%)</label>
            <select id="dec-secondary" class="styled-select">
              <option value="" ${!sec ? "selected" : ""}>لا يوجد</option>
              ${LAB.dyeReflects.map((r) => `<option value="${r.code}" ${sec && r.code === sec.code ? "selected" : ""}>.${r.code} ${escapeHtml(r.nameAr)}</option>`).join("")}
            </select>
          </div>
        </div>
      </div>

      <div class="decoder-display">
        <div style="text-align:center;">
          <div class="hair-swatch" style="height:132px;background:${lv.hairGradient};position:relative;">
            <div style="position:absolute;inset:0;background:${pri.hex};opacity:0.28;mix-blend-mode:soft-light;"></div>
            ${sec ? `<div style="position:absolute;inset:0;background:${sec.hex};opacity:0.18;mix-blend-mode:soft-light;"></div>` : ""}
          </div>
          <span style="display:block;font-size:0.78rem;color:var(--text-muted);margin-top:0.45rem;">محاكاة تقريبية للطابع اللوني</span>
        </div>

        <div>
          <div class="code-anatomy">
            <span class="code-part lvl">${lv.level}</span>
            <span>.</span>
            <span class="code-part pri">${pri.code}</span>
            ${sec ? `<span class="code-part sec">${sec.code}</span>` : ""}
          </div>
          <p style="text-align:center;color:var(--text-secondary);font-size:0.95rem;margin-bottom:0.8rem;">
            <strong>${escapeHtml(lv.nameAr)}</strong> بلمسة أساسية <strong>${escapeHtml(pri.nameAr)}</strong>
            ${isDouble ? " <strong>(مضاعفة التركيز — Double!)</strong>" : sec ? ` ولمسة ثانوية <strong>${escapeHtml(sec.nameAr)}</strong>` : ""}
          </p>

          <div class="ratio-grid">
            <div class="metric-box">
              <span>الدرجة الأساسية (Level)</span>
              <strong>${lv.level} — ${escapeHtml(lv.nameAr)}</strong>
            </div>
            <div class="metric-box">
              <span>الانعكاس الأساسي (${sec ? "70%" : "100%"})</span>
              <strong style="color:var(--gold-deep);">.${pri.code} ${escapeHtml(pri.nameAr)} (${escapeHtml(pri.temp)})</strong>
            </div>
            <div class="metric-box">
              <span>الانعكاس الثانوي (${sec ? "30%" : "0%"})</span>
              <strong style="color:var(--plum);">${sec ? `.${sec.code} ${escapeHtml(sec.nameAr)}` : "— غير موجود"}</strong>
            </div>
          </div>

          <div class="callout gold" style="margin-top:1rem;">
            <span class="callout-title">ماذا يفعل هذا التركيب عملياً؟</span>
            <div>${escapeHtml(pri.role)} ${sec && !isDouble ? `<br><strong>اللمسة الثانوية:</strong> ${escapeHtml(sec.role)}` : ""}</div>
          </div>
        </div>
      </div>

      <p style="font-size:0.8rem;color:var(--text-muted);margin:0.9rem 0 0;">
        * ملاحظة علمية: هذا المفكك يعتمد النظام الأوروبي العالمي القياسي (مثل L'Oréal وAlfaparf). بعض الماركات مثل Wella Koleston قد تستخدم أرقاماً مختلفة قليلاً (مثلاً /8 للؤلؤي الأزرق و/6 للبنفسجي).
      </p>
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
            <div class="clinic-block avoid">
              <h4>⚠ ما يجب تجنّبه تماماً</h4>
              <p style="margin:0;color:var(--danger);font-weight:500;">${escapeHtml(c.avoid)}</p>
            </div>
          </div>
        </article>`;
    }).join("");
  }

  /* ==================== EXAM & CERTIFICATE ==================== */
  function renderExam() {
    const container = document.getElementById("exam-container");
    if (!container) return;

    const questions = CURRICULUM.finalExam;
    const total = questions.length;
    const answeredCount = Object.keys(state.examAnswers).length;
    const progressPct = Math.round((answeredCount / total) * 100);

    let score = 0;
    if (state.examSubmitted) {
      questions.forEach((q, idx) => {
        if (state.examAnswers[idx] === q.correctIndex) score++;
      });
    }
    const scorePct = state.examSubmitted ? Math.round((score / total) * 100) : 0;
    const passed = state.examSubmitted && scorePct >= 80;

    const todayStr = new Date().toLocaleDateString("ar-EG", { year: "numeric", month: "long", day: "numeric" });
    const displayName = (state.certificateName || "").trim() || "اسمكِ هنا";

    container.innerHTML = `
      <div class="exam-wrap">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.55rem;">
          <strong>التقدّم في الاختبار: ${answeredCount} / ${total} سؤال</strong>
          <span style="font-size:0.85rem;color:var(--text-muted);">درجة الاجتياز للشهادة: 80% (${Math.ceil(total * 0.8)} إجابات صحيحة على الأقل)</span>
        </div>
        <div class="exam-progress-bar">
          <div class="exam-progress-fill" style="width:${progressPct}%;"></div>
        </div>

        ${state.examSubmitted ? `
          <div class="exam-result-card">
            <div class="score-circle">
              <strong>${scorePct}%</strong>
              <span>${score} من ${total}</span>
            </div>
            <h3 style="font-family:var(--font-display);font-size:1.7rem;margin-bottom:0.4rem;">
              ${passed ? "ألف مبارك! اجتزتِ اختبار علم ألوان الشعر بامتياز ✦" : "اقتربتِ جداً! راجعي الشروحات وحاولي مرة أخرى"}
            </h3>
            <p style="color:var(--text-secondary);max-width:56ch;margin:0 auto 1.1rem;">
              ${passed
                ? "لقد أثبتِّ إتقانكِ للأساسيات العلمية، قراءة الدرجات والأندرتون، التعديل، كيمياء الأوكسجين وسحب اللون الآمن."
                : "راجعي الأسئلة المعلّمة باللون الأحمر أدناه ثم أعيدي المحاولة لتحصلي على الشهادة."}
            </p>
            <div style="display:flex;justify-content:center;gap:0.7rem;flex-wrap:wrap;">
              <button type="button" class="btn btn-secondary" id="exam-retry-btn">إعادة الاختبار</button>
              ${passed ? `<a href="#printable-certificate" class="btn btn-primary">عرض الشهادة وطباعتها ↓</a>` : ""}
            </div>
          </div>

          ${passed ? `
            <div style="margin:2rem 0;">
              <div class="certificate-controls">
                <input type="text" id="cert-name-input" class="styled-input" placeholder="اكتبي اسمكِ الكامل ليظهر على الشهادة..." value="${escapeHtml(state.certificateName)}" />
                <button type="button" class="btn btn-primary" id="cert-print-btn">طباعة الشهادة / حفظ PDF</button>
              </div>
              <div class="certificate-frame" id="printable-certificate">
                <div class="cert-crest">✦ ◈ ✦</div>
                <div class="cert-kicker">L'ATELIER COLORIMÉTRIE • شهادة إتمام علمية</div>
                <h3 class="cert-title">أكاديمية علم ألوان الشعر</h3>
                <p class="cert-body">تشهد هذه الوثيقة التقديرية بأنّ المتعلّمة المتألّقة</p>
                <div class="cert-name" id="cert-name-preview">${escapeHtml(displayName)}</div>
                <p class="cert-body">
                  قد أتمّت بنجاح المنهج العلمي المتكامل المكوّن من <strong>10 وحدات في 3 مراحل</strong>: <strong>الأساسيات العلمية، التطبيق العملي لسحب اللون والصبغ، واحتراف تصحيح الحالات المعقّدة ومتعددة المناطق (Hair Zone Mapping &amp; Color Correction)</strong>، وحقّقت في الاختبار النهائي نتيجة <strong>${scorePct}%</strong>.
                </p>
                <div class="cert-meta">
                  <div><span>تاريخ الإصدار</span><strong>${escapeHtml(todayStr)}</strong></div>
                  <div><span>التقدير</span><strong>${scorePct >= 95 ? "امتياز مع مرتبة الشرف" : "امتياز علمي"}</strong></div>
                  <div><span>اعتماد الأكاديمية</span><strong>منهج علم الألوان التفاعلي</strong></div>
                </div>
              </div>
            </div>` : ""}
        ` : ""}

        <div>
          ${questions.map((q, qi) => {
            const picked = state.examAnswers[qi];
            const showFeedback = state.examSubmitted;
            const isCorrect = picked === q.correctIndex;
            return `
              <div class="quiz-question-card">
                <div class="quiz-question-text">${qi + 1}. ${q.question}</div>
                <div class="quiz-options">
                  ${q.options.map((opt, oi) => {
                    let cls = "";
                    if (showFeedback) {
                      if (oi === q.correctIndex) cls = "correct";
                      else if (oi === picked) cls = "wrong";
                    } else if (oi === picked) {
                      cls = "selected";
                    }
                    return `<button type="button" class="quiz-option ${cls}" data-exam-q="${qi}" data-exam-opt="${oi}" ${showFeedback ? "disabled" : ""}>${opt}</button>`;
                  }).join("")}
                </div>
                ${showFeedback ? `
                  <div class="quiz-explanation ${isCorrect ? "ok" : "err"}">
                    <strong>${isCorrect ? "صحيح!" : "تحتاج مراجعة (الوحدة " + q.moduleRef + "):"}</strong>
                    ${q.explanation}
                  </div>` : ""}
              </div>`;
          }).join("")}
        </div>

        ${!state.examSubmitted ? `
          <div style="text-align:center;margin-top:1.5rem;">
            <button type="button" class="btn btn-primary" id="exam-submit-btn" ${answeredCount < total ? "disabled" : ""}>
              ${answeredCount < total ? `أجيبي عن جميع الأسئلة أولاً (${answeredCount}/${total})` : "تصحيح الاختبار وعرض النتيجة"}
            </button>
          </div>` : ""}
      </div>
    `;
  }

  /* ==================== GLOBAL EVENT DELEGATION ==================== */
  document.addEventListener("click", (e) => {
    const t = e.target;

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
      state.activeModuleId = "mod-1";
      saveState();
      renderSidebar();
      renderLesson();
      const reader = document.getElementById("lesson-container");
      if (reader) reader.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (t.closest("#hero-lab-btn")) {
      setActiveView("lab");
      return;
    }

    // Reset progress
    if (t.closest("#reset-progress-btn")) {
      state.completedModules = [];
      state.checkpointAnswers = {};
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

    // Toggle complete button
    const completeBtn = t.closest("#toggle-complete-btn");
    if (completeBtn) {
      const id = completeBtn.dataset.modId;
      if (state.completedModules.includes(id)) {
        state.completedModules = state.completedModules.filter((x) => x !== id);
      } else {
        state.completedModules.push(id);
      }
      saveState();
      renderSidebar();
      renderLesson();
      return;
    }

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

    // Module checkpoint quiz option
    const cpOpt = t.closest("[data-cp-mod]");
    if (cpOpt) {
      const modId = cpOpt.dataset.cpMod;
      const qi = Number(cpOpt.dataset.cpQ);
      const oi = Number(cpOpt.dataset.cpOpt);
      if (!state.checkpointAnswers[modId]) state.checkpointAnswers[modId] = {};
      state.checkpointAnswers[modId][qi] = oi;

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
        state.decoder = { level: parsed.level, primary: parsed.primary, secondary: parsed.secondary, rawInput: parsed.formatted };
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
        if (errEl) errEl.textContent = "صيغة غير معروفة — أدخلي رقماً مثل 7.1 أو 9.21 أو 6.0 (الدرجة 1–10 والانعكاسات 0–7).";
        return;
      }
      state.decoder = { level: parsed.level, primary: parsed.primary, secondary: parsed.secondary, rawInput: parsed.formatted };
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
      const qi = Number(examOpt.dataset.examQ);
      const oi = Number(examOpt.dataset.examOpt);
      state.examAnswers[qi] = oi;
      saveState();
      renderExam();
      return;
    }
    if (t.closest("#exam-submit-btn")) {
      state.examSubmitted = true;
      saveState();
      renderExam();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (t.closest("#exam-retry-btn")) {
      state.examAnswers = {};
      state.examSubmitted = false;
      saveState();
      renderExam();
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
    if (t.id === "sim-current") {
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
    if (t.id === "sim-hair-state") {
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
      state.decoder = {
        level: lvl,
        primary: pri,
        secondary: sec,
        rawInput: sec ? `${lvl}.${pri}${sec}` : `${lvl}.${pri}`
      };
      saveState();
      renderDecoder();
    }
  });

  /* ==================== BOOTSTRAP ==================== */
  applyTheme();
  setActiveView(state.activeView, false);
})();
