/* =====================================================================
   أكاديمية علم ألوان الشعر — مكتبة الصور والرسومات
   1) محرك صور الشعر: يلوّن صورة شعر حقيقية (photo-base.js) حسب الدرجة والتقنية، ويرسم ما لا صورة له
   2) رسومات SVG توضيحية مقسّمة إلى لوحات صغيرة تُقرأ بوضوح على الجوال
   الصور الحقيقية في مجلد images ومصادرها في photos.js، وكل شيء يعمل بدون إنترنت.
   ===================================================================== */
(function () {
  "use strict";

  /* ==================== أدوات عامة ==================== */
  let uidN = 0;
  const uid = (p) => `${p}${++uidN}`;

  function rng(seed) {
    let a = 0;
    const s = String(seed);
    for (let i = 0; i < s.length; i++) a = (Math.imul(a, 31) + s.charCodeAt(i)) | 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const css = (c, k = 1, a = 1) => `rgba(${clamp(c[0] * k, 0, 255) | 0},${clamp(c[1] * k, 0, 255) | 0},${clamp(c[2] * k, 0, 255) | 0},${a})`;

  // لون الشعر الطبيعي التقريبي لكل درجة 1–10
  const LV = [null, "#1a1513", "#251c18", "#38271f", "#523829", "#70492f", "#946441", "#b78a56", "#d0a869", "#e3c88f", "#f0e2bd"].map((h) => h && hex(h));
  // الأندرتون الظاهر بعد السحب لكل درجة 1–10
  const UT = [null, "#3d0b0c", "#571012", "#74181a", "#95251d", "#b43f1c", "#d0641d", "#e18f2b", "#ecbb3f", "#f3da70", "#f8efb4"].map((h) => h && hex(h));

  function sampleStops(stops, t) {
    if (t <= stops[0][0]) return stops[0][1];
    for (let i = 1; i < stops.length; i++) {
      if (t <= stops[i][0]) {
        const a = stops[i - 1], b = stops[i];
        return mix(a[1], b[1], (t - a[0]) / Math.max(1e-6, b[0] - a[0]));
      }
    }
    return stops[stops.length - 1][1];
  }

  /* ==================== 1) محرك صور الشعر ==================== */
  function strand(ctx, pts, colorAt, k, width, alpha) {
    const g = ctx.createLinearGradient(0, pts[0][1], 0, pts[pts.length - 1][1]);
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      const sheen = 1 + 0.2 * Math.exp(-Math.pow((t - 0.2) / 0.09, 2)) + 0.1 * Math.exp(-Math.pow((t - 0.62) / 0.12, 2));
      g.addColorStop(t, css(colorAt(t), k * sheen, alpha));
    }
    ctx.strokeStyle = g;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) {
      ctx.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
    }
    ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
    ctx.stroke();
  }

  function paper(ctx, w, h) {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.38, 10, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
    g.addColorStop(0, "#fbf6ee");
    g.addColorStop(1, "#e6dacb");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  /* خصلة معلّقة. colorAt(t, u, r) يعطي اللون من الجذر t=0 إلى الطرف t=1 */
  function drawLock(ctx, w, h, o) {
    const R = rng(o.seed || "lock");
    paper(ctx, w, h);
    const cx = w / 2, top = h * 0.1, bot = h * 0.94, half = w * (o.half || 0.27);
    ctx.save();
    ctx.shadowColor = "rgba(60,40,25,.28)";
    ctx.shadowBlur = w * 0.05;
    ctx.shadowOffsetY = h * 0.015;
    ctx.fillStyle = css(o.colorAt(0.5, 0, 0.5), 0.6);
    ctx.beginPath();
    ctx.moveTo(cx - half * 0.7, top);
    ctx.bezierCurveTo(cx - half * 1.2, h * 0.4, cx - half * 0.9, h * 0.75, cx - half * 0.2, bot * 0.97);
    ctx.lineTo(cx + half * 0.2, bot * 0.97);
    ctx.bezierCurveTo(cx + half * 0.9, h * 0.75, cx + half * 1.2, h * 0.4, cx + half * 0.7, top);
    ctx.fill();
    ctx.restore();
    ctx.lineCap = "round";
    const n = Math.round(w * 3.2), wave = o.wave == null ? 0.028 : o.wave, frizz = o.frizz || 0;
    for (let i = 0; i < n; i++) {
      const u = R() * 2 - 1, r = R(), ph = R() * 0.9, len = 0.86 + R() * 0.14;
      const depth = i / n, pts = [];
      const stray = R() < frizz ? (R() - 0.5) * w * 0.34 : 0;
      for (let j = 0; j <= 12; j++) {
        const t = j / 12;
        const prof = 0.8 + 0.16 * smooth(0, 0.3, t) - 0.26 * smooth(0.6, 1, t);
        const x = cx + u * half * prof + Math.sin(t * 9.5 + ph + u * 0.35) * w * wave * smooth(0, 0.4, t) + stray * t * t + (R() - 0.5) * frizz * w * 0.035;
        pts.push([x, top + (bot - top) * t * len]);
      }
      const k = (0.62 + 0.42 * depth) * (1.08 - 0.34 * u * u) * (0.86 + R() * 0.28);
      strand(ctx, pts, (t) => o.colorAt(t * len, u, r), k, w / 380 + R() * w / 300, 0.55 + 0.4 * depth);
    }
    // رباط ذهبي أعلى الخصلة
    const g = ctx.createLinearGradient(cx - half, 0, cx + half, 0);
    g.addColorStop(0, "#8c6434"); g.addColorStop(0.45, "#ecd2a6"); g.addColorStop(1, "#8c6434");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(cx - half * 0.86, top - h * 0.025, half * 1.72, h * 0.06, h * 0.02);
    ctx.fill();
  }

  /* نسيج شعر يملأ مستطيلاً — يُستخدم خلفيةً لعينات اللون في كل الموقع */
  function drawFill(ctx, w, h, stops, seed) {
    const R = rng(seed);
    ctx.fillStyle = css(sampleStops(stops, 0.5), 0.75);
    ctx.fillRect(0, 0, w, h);
    const n = Math.round(w * 2.6);
    for (let i = 0; i < n; i++) {
      const x = R() * w * 1.1 - w * 0.05, ph = R() * 1.2, amp = w * 0.035, pts = [];
      for (let j = 0; j <= 7; j++) {
        const t = j / 7;
        pts.push([x + Math.sin(t * 4 + ph + x / w * 3) * amp, -4 + (h + 8) * t]);
      }
      const jit = (R() - 0.5) * 0.09, k = (0.68 + 0.36 * (i / n)) * (0.88 + R() * 0.26);
      strand(ctx, pts, (t) => sampleStops(stops, clamp(t + jit, 0, 1)), k, w / 230 + R() * w / 170, 0.62);
    }
  }

  /* رأس مانيكان بشعر طويل — من الخلف أو من الأمام */
  function drawHead(ctx, w, h, o) {
    const R = rng(o.seed || "head"), front = o.view === "front";
    paper(ctx, w, h);
    const cx = w / 2, top = h * 0.07, bot = h * 0.95;
    // كتفان ورقبة
    const sk = ctx.createLinearGradient(0, h * 0.4, 0, h);
    sk.addColorStop(0, "#d9b496"); sk.addColorStop(1, "#c79f80");
    ctx.fillStyle = sk;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.09, h * 0.4);
    ctx.lineTo(cx - w * 0.1, h * 0.6);
    ctx.bezierCurveTo(cx - w * 0.14, h * 0.7, cx - w * 0.42, h * 0.69, cx - w * 0.46, h);
    ctx.lineTo(cx + w * 0.46, h);
    ctx.bezierCurveTo(cx + w * 0.42, h * 0.69, cx + w * 0.14, h * 0.7, cx + w * 0.1, h * 0.6);
    ctx.lineTo(cx + w * 0.09, h * 0.4);
    ctx.fill();
    ctx.fillStyle = "#5b4a44";
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.47, h);
    ctx.bezierCurveTo(cx - w * 0.44, h * 0.82, cx - w * 0.36, h * 0.77, cx - w * 0.27, h * 0.75);
    ctx.bezierCurveTo(cx - w * 0.12, h * 0.86, cx + w * 0.12, h * 0.86, cx + w * 0.27, h * 0.75);
    ctx.bezierCurveTo(cx + w * 0.36, h * 0.77, cx + w * 0.44, h * 0.82, cx + w * 0.47, h);
    ctx.fill();

    const headHalf = w * 0.27;
    const path = (s, len, ph, amp) => {
      const pts = [];
      for (let j = 0; j <= 14; j++) {
        const t = j / 14;
        const dome = Math.sin(Math.min(1, t / 0.3) * Math.PI / 2);
        const fall = 1 + 0.12 * smooth(0.3, 0.6, t) - 0.18 * smooth(0.72, 1, t);
        const y = top + (bot - top) * (t < 0.3 ? 0.3 * (1 - Math.cos((t / 0.3) * Math.PI / 2)) * (0.35 + 0.65 * Math.abs(s)) + 0.3 * (t / 0.3) * (1 - (0.35 + 0.65 * Math.abs(s))) : t) * len;
        const x = cx + s * headHalf * dome * fall + Math.sin(t * 9 + ph) * amp * smooth(0.3, 0.7, t) + s * w * 0.012;
        pts.push([x, y]);
      }
      return pts;
    };
    // كتلة أساسية خلف الخصل
    ctx.fillStyle = css(o.colorAt(0.25, 0, 0.5), 0.5);
    ctx.beginPath();
    ctx.ellipse(cx, top + (bot - top) * 0.26, headHalf * 0.99, (bot - top) * 0.255, 0, 0, 7);
    ctx.fill();

    ctx.lineCap = "round";
    const pass = (n, sOf, dark) => {
      for (let i = 0; i < n; i++) {
        const s = sOf(), r = R(), d = i / n;
        const ph = Math.round((s + 1) * 7) * 0.8 + R() * 0.5;
        const len = (0.93 + R() * 0.07 - 0.1 * Math.abs(s) * Math.abs(s)) * (o.broken && R() < 0.62 ? 0.6 + 0.34 * R() : 1);
        const k = dark * (0.68 + 0.36 * d) * (1.08 - 0.36 * s * s) * (0.87 + R() * 0.26);
        strand(ctx, path(s, len, ph, w * (o.broken ? 0.016 + 0.03 * R() : 0.016)), (t) => o.colorAt(t * len, s, r), k, w / 420 + R() * w / 330, 0.6 + 0.35 * d);
      }
    };
    if (!front) {
      pass(Math.round(w * 4.4), () => R() * 2 - 1, 1);
      // خط الفرق
      ctx.strokeStyle = "rgba(222,184,152,.75)";
      ctx.lineWidth = w / 190;
      ctx.beginPath(); ctx.moveTo(cx, top + 1); ctx.lineTo(cx, top + h * 0.045); ctx.stroke();
    } else {
      pass(Math.round(w * 2.2), () => R() * 2 - 1, 0.62);
      // رقبة ووجه بلا ملامح (مانيكان تدريب)
      ctx.fillStyle = "#cfa687";
      ctx.beginPath(); ctx.roundRect(cx - w * 0.075, h * 0.42, w * 0.15, h * 0.24, w * 0.04); ctx.fill();
      const fg = ctx.createRadialGradient(cx - w * 0.04, h * 0.3, 4, cx, h * 0.34, w * 0.24);
      fg.addColorStop(0, "#f3d9c2"); fg.addColorStop(1, "#d8b093");
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(cx, h * 0.12);
      ctx.bezierCurveTo(cx + w * 0.2, h * 0.12, cx + w * 0.2, h * 0.36, cx + w * 0.13, h * 0.45);
      ctx.bezierCurveTo(cx + w * 0.07, h * 0.52, cx - w * 0.07, h * 0.52, cx - w * 0.13, h * 0.45);
      ctx.bezierCurveTo(cx - w * 0.2, h * 0.36, cx - w * 0.2, h * 0.12, cx, h * 0.12);
      ctx.fill();
      ctx.strokeStyle = "rgba(150,105,80,.35)"; ctx.lineWidth = w / 260;
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.085, h * 0.31); ctx.quadraticCurveTo(cx - w * 0.055, h * 0.325, cx - w * 0.025, h * 0.31);
      ctx.moveTo(cx + w * 0.025, h * 0.31); ctx.quadraticCurveTo(cx + w * 0.055, h * 0.325, cx + w * 0.085, h * 0.31);
      ctx.moveTo(cx - w * 0.03, h * 0.435); ctx.quadraticCurveTo(cx, h * 0.447, cx + w * 0.03, h * 0.435);
      ctx.stroke();
      // ستارتان أماميتان تؤطران الوجه
      pass(Math.round(w * 2.6), () => { const a = 0.6 + R() * 0.42; return R() < 0.5 ? -a : a; }, 1);
      // مقدمة الشعر فوق الجبين
      for (let i = 0; i < w * 1.1; i++) {
        const side = R() < 0.5 ? -1 : 1, e = R(), r = R(), s = side * (0.6 + 0.25 * e), pts = [];
        for (let j = 0; j <= 8; j++) {
          const t = j / 8;
          pts.push([cx + side * (w * 0.004 + Math.sin(t * Math.PI / 2) * w * (0.165 + 0.07 * e)), top + h * (0.012 + 0.03 * (1 - e)) + Math.pow(t, 1.9) * h * (0.24 + 0.05 * (1 - e))]);
        }
        strand(ctx, pts, (t) => o.colorAt(t * 0.3, s, r), (0.75 + 0.3 * (i / (w * 1.1))) * (0.88 + R() * 0.24), w / 400 + R() * w / 330, 0.85);
      }
    }
  }

  /* وصف ألوان التقنيات: t من الجذر للطرف، s الموضع العرضي، r رقم عشوائي للخصلة */
  const TECH = {
    global: (t, s, r) => mix(LV[9], LV[10], 0.35 + 0.5 * r),
    highlights: (t, s, r) => (Math.sin(s * 26) > 0.25 ? mix(LV[8], LV[9], r) : LV[5]),
    babylights: (t, s, r) => (r < 0.42 ? mix(LV[8], LV[9], r * 2) : mix(LV[5], LV[6], r)),
    balayage: (t, s, r) => mix(mix(LV[3], LV[4], r), mix(LV[7], LV[9], r), r > 0.2 ? smooth(0.32 + r * 0.28, 0.72 + r * 0.2, t) : 0.12 * t),
    rootshadow: (t, s, r) => mix(mix(LV[4], LV[5], r), mix(LV[8], LV[10], r), smooth(0.05, 0.19 + 0.05 * r, t)),
    rootmelt: (t, s, r) => mix(mix(LV[3], LV[4], r), mix(LV[8], LV[10], r), smooth(0.08, 0.62 + 0.1 * r, t)),
    lowlights: (t, s, r) => (r < 0.32 ? LV[6] : mix(LV[9], LV[10], r)),
    reverse: (t, s, r) => mix(mix(LV[4], LV[5], r), mix(LV[8], LV[10], r), r < 0.3 ? 0.15 * t : smooth(0.3 + 0.2 * r, 0.75, t)),
    moneypiece: (t, s, r) => { const a = Math.abs(s); return a > 0.56 && a < 0.76 ? mix(LV[4], mix(LV[9], LV[10], r), smooth(0.02, 0.12, t)) : mix(LV[3], LV[5], r); },
    ombre: (t, s, r) => mix(LV[3], mix(LV[8], LV[9], r), smooth(0.45, 0.68, t)),
    hotroots: (t, s, r) => mix(mix(UT[7], UT[8], r), mix(LV[4], LV[5], r), smooth(0.1, 0.2, t)),
    banding: (t, s, r) => mix(mix(LV[8], LV[9], r), UT[5], Math.exp(-Math.pow((t - 0.42) / 0.07, 2)) + 0.8 * Math.exp(-Math.pow((t - 0.72) / 0.05, 2))),
    demarcation: (t, s, r) => mix(LV[3], mix(LV[8], LV[9], r), smooth(0.29, 0.32, t)),
    hero: (t, s, r) => mix(mix(LV[2], LV[4], r), mix(mix(LV[7], LV[10], r), hex("#d79a6a"), 0.25), smooth(0.1 + 0.25 * r, 0.7, t))
  };

  const lvLock = (n) => (t, u, r) => mix(LV[n], LV[Math.min(10, n + 1)], 0.35 * r + 0.12 * t);
  const utLock = (n) => (t, u, r) => mix(UT[n], UT[Math.min(10, n + 1)], 0.25 * r);
  const flat = (a, b) => { const A = hex(a), B = hex(b); return (t, u, r) => mix(A, B, r); };
  const greyMix = (p) => (t, u, r) => (r < p ? mix(hex("#d9d7d3"), hex("#f4f3f0"), r / p) : LV[4]);

  const LOCKS = {
    toneOrange: { colorAt: flat("#cf641f", "#e58a3a") },
    toneOrangeFix: { colorAt: flat("#8b6647", "#a88460") },
    toneYellow: { colorAt: flat("#ecc944", "#f7e07a") },
    toneYellowFix: { colorAt: flat("#ddd0b4", "#f1e8d5") },
    toneRed: { colorAt: flat("#8a2019", "#b23a26") },
    toneRedFix: { colorAt: flat("#4a3429", "#664936") },
    greenTrap: { colorAt: flat("#8d9a55", "#b5bd7c") },
    grey20: { colorAt: greyMix(0.2) },
    grey50: { colorAt: greyMix(0.5) },
    grey90: { colorAt: greyMix(0.9) },
    greyWrong: { colorAt: (t, u, r) => (r < 0.5 ? mix(hex("#e6cfa6"), hex("#f0dfc0"), r * 2) : LV[5]) },
    greyDone: { colorAt: (t, u, r) => mix(LV[5], LV[6], 0.35 * r) },
    fill1: { colorAt: (t, u, r) => mix(LV[9], LV[10], r), frizz: 0.12 },
    fill2: { colorAt: flat("#b86a30", "#cf8a48") },
    fill3: { colorAt: (t, u, r) => mix(LV[4], LV[5], r) },
    ash6_5: { colorAt: flat("#914426", "#ae5532") }, ash6_6: { colorAt: flat("#876955", "#a38069") }, ash6_7: { colorAt: flat("#7f6d59", "#99846d") }, ash6_8: { colorAt: flat("#747459", "#8d8d6d") }, ash6_9: { colorAt: flat("#7a6846", "#947f57") },
    ash7_5: { colorAt: flat("#a8411f", "#c9512a") }, ash7_6: { colorAt: flat("#b16430", "#d37a3e") }, ash7_7: { colorAt: flat("#a3936b", "#c3b182") }, ash7_8: { colorAt: flat("#959d69", "#b3bc80") }, ash7_9: { colorAt: flat("#97987e", "#b5b698") },
    ash8_5: { colorAt: flat("#af401d", "#d15028") }, ash8_6: { colorAt: flat("#c56423", "#eb7a2f") }, ash8_7: { colorAt: flat("#cb8c42", "#f1a853") }, ash8_8: { colorAt: flat("#acbf72", "#cee48a") }, ash8_9: { colorAt: flat("#adb68c", "#cfd9a8") },
    fillBad: { colorAt: flat("#6a6a4c", "#83815f"), frizz: 0.1 },
    healthy: { colorAt: lvLock(5), wave: 0.026 },
    porous: { colorAt: (t, u, r) => mix(LV[7], LV[9], r), frizz: 0.4, wave: 0.03 },
    gummy: { colorAt: flat("#d8c8a6", "#efe4ca"), frizz: 0.9, wave: 0.02, half: 0.2 },
    overtone: { colorAt: (t, u, r) => mix(mix(LV[9], LV[10], r), hex("#6d6c80"), smooth(0.5, 0.85, t)) }
  };
  for (let i = 1; i <= 10; i++) { LOCKS["lv" + i] = { colorAt: lvLock(i) }; LOCKS["ut" + i] = { colorAt: utLock(i) }; }

  /* محاكاة المجهر الإلكتروني: أسطوانة بحراشف متراكبة */
  function drawSem(ctx, w, h, kind) {
    const cfg = { healthy: { P: 34, A: 9, lift: 0.5, ero: 9, bump: 0.02 }, porous: { P: 30, A: 17, lift: 1.15, ero: 0.74, bump: 0.07 }, severe: { P: 27, A: 24, lift: 1.3, ero: 0.47, bump: 0.12 } }[kind];
    const R = rng("sem" + kind), G = [];
    for (let i = 0; i < 65536; i++) G.push(R());
    const vn = (x, y) => {
      const xi = Math.floor(x), yi = Math.floor(y), a = x - xi, b = y - yi, q = (i, j) => G[((i & 255) << 8) | (j & 255)];
      const fa = a * a * (3 - 2 * a), fb = b * b * (3 - 2 * b);
      return (q(xi, yi) * (1 - fa) + q(xi + 1, yi) * fa) * (1 - fb) + (q(xi, yi + 1) * (1 - fa) + q(xi + 1, yi + 1) * fa) * fb;
    };
    const sc = w / 420, img = ctx.createImageData(w, h), rad = h * 0.37 / sc, H = h / sc, W = w / sc;
    const ca = Math.cos(-0.12), sa = Math.sin(-0.12);
    for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
      const X = px / sc - W / 2, Y = py / sc - H / 2;
      const u = X * ca - Y * sa + 600, d = (X * sa + Y * ca) / rad;
      let L;
      if (Math.abs(d) >= 1) L = 0.09 + 0.05 * vn(px / 40, py / 40) + 0.09 * Math.exp(-(Math.abs(d) - 1) * 14);
      else {
        const v = Math.asin(d) * 2.6, nz = Math.sqrt(1 - d * d), k0 = Math.floor(u / cfg.P);
        let e0 = -1e9, e1 = 1e9;
        for (let k = k0 - 2; k <= k0 + 2; k++) {
          const e = k * cfg.P + cfg.A * (2 * vn(v * 1.5 + k * 9.7, k * 3.1) - 1) + cfg.A * 0.4 * (2 * vn(v * 5 + k * 5.3, k * 1.7 + 40) - 1);
          if (e <= u && e > e0) e0 = e;
          if (e > u && e < e1) e1 = e;
        }
        const a = u - e0, b = e1 - u;
        L = 0.3 + 0.42 * nz + 0.1 * (1 - nz) * (1 - nz);
        L += cfg.lift * 0.26 * Math.exp(-b / 2.2) - cfg.lift * 0.34 * Math.exp(-a / 3.4) + 0.05 * (a / (a + b));
        L += cfg.bump * (vn(u / 5, v * 9) - 0.5) * 2;
        const er = smooth(cfg.ero, cfg.ero + 0.1, vn(u / 62 + 11, v * 0.95 + 5) * 0.75 + vn(u / 19, v * 2.6 + 9) * 0.25);
        if (er > 0) {
          const fib = 0.2 + 0.3 * nz + 0.36 * (vn(u / 55, v * 17) - 0.5) + 0.12 * (vn(u / 14, v * 34) - 0.5);
          L = L * (1 - er) + fib * er + 0.18 * Math.exp(-Math.pow((er - 0.5) / 0.22, 2));
        }
      }
      L += (G[(py * 131 + px * 7) & 65535] - 0.5) * 0.045;
      const c = clamp(L, 0, 1) * 255, i = (py * w + px) * 4;
      img.data[i] = c * 0.985; img.data[i + 1] = c * 0.975; img.data[i + 2] = c * 0.955; img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  /* ---------- تلوين صورة حقيقية ---------- */
  const PHOTOS = window.PHOTOS || { credits: {}, map: {}, src: () => "" };
  const BASE = {}; // head: {bg, mask, det, left, right, top, bot}، strand: {det}
  const HW = 520, HH = 640, SW = 360, SH = 504;
  function readBase(name, w, h, parts) {
    return new Promise((done) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas"); c.width = w; c.height = h * parts.length;
        const x = c.getContext("2d", { willReadFrequently: true });
        x.drawImage(img, 0, 0, c.width, c.height);
        const d = x.getImageData(0, 0, c.width, c.height).data, o = {};
        parts.forEach((p, k) => { const a = new Uint8Array(w * h); for (let i = 0; i < a.length; i++) a[i] = d[(k * w * h + i) * 4]; o[p] = a; });
        BASE[name] = o; done();
      };
      img.onerror = done;
      img.src = window.PHOTO_BASE[name];
    });
  }
  const ready = !window.PHOTO_BASE ? Promise.resolve() : Promise.all([readBase("head", HW, HH, ["bg", "mask", "det"]), readBase("strand", SW, SH, ["det"])]).then(() => {
    const H = BASE.head;
    if (!H) return;
    // حدود الشعر في كل صف، منعّمة حتى لا تقفز الخصل عند الأطراف
    const L = [], Rt = [];
    H.top = -1;
    for (let y = 0; y < HH; y++) {
      let a = -1, b = -1;
      for (let x = 0; x < HW; x++) if (H.mask[y * HW + x] > 127) { if (a < 0) a = x; b = x; }
      if (a >= 0) { if (H.top < 0) H.top = y; H.bot = y; }
      L.push(a); Rt.push(b);
    }
    const soft = (A) => A.map((_, y) => { let s = 0, n = 0; for (let k = -24; k <= 24; k++) { const v = A[clamp(y + k, H.top + 14, H.bot - 14)]; if (v >= 0) { s += v; n++; } } return s / n; });
    H.left = soft(L); H.right = soft(Rt);
    let sum = 0, n = 0;
    for (let i = 0; i < H.bg.length; i++) if (H.mask[i] > 250) { sum += H.bg[i]; n++; }
    H.mean = sum / n;
    H.field = strandField(HW, HH, 118, 44, (x, y) => (x - H.left[y]) / Math.max(1, H.right[y] - H.left[y]), (i) => H.mask[i] > 20, H.det);
    if (BASE.strand) BASE.strand.field = strandField(SW, SH, 230, 90, (x, y) => x / SW + 0.02 * Math.sin((y / SH) * 2.4 + (x / SW) * 5), () => true, BASE.strand.det);
  });
  /* رقم من 0 إلى 1 لكل بكسل، ثابت تقريباً على طول الشعرة: يحدد أي شعرة تأخذ أي لون.
     موزّع بالتساوي، فنسبة 20% شيب تعني فعلاً نحو 20% من المساحة. */
  function strandField(w, h, fine, wide, uAt, inside, det) {
    const R = rng("strands"), G = new Float32Array(256 * 64), F = new Float32Array(w * h), hist = new Uint32Array(2048);
    for (let i = 0; i < G.length; i++) G[i] = R();
    const vn = (x, y) => {
      const xi = Math.floor(x), yi = Math.floor(y), a = x - xi, b = y - yi, fb = b * b * (3 - 2 * b), q = (i, j) => G[((j & 63) << 8) | (i & 255)];
      return (q(xi, yi) * (1 - a) + q(xi + 1, yi) * a) * (1 - fb) + (q(xi, yi + 1) * (1 - a) + q(xi + 1, yi + 1) * a) * fb;
    };
    let total = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (!inside(i)) continue;
      const u = clamp(uAt(x, y), 0, 1), t = y / h;
      // شعيرات الصورة نفسها: لمعان البكسل مقارنة بجيرانه يميناً ويساراً
      let near = 0;
      for (let k = -4; k <= 4; k++) near += det[y * w + clamp(x + k, 0, w - 1)];
      const own = clamp(0.5 + (det[i] / (near / 9) - 1) * 2.2, 0, 1);
      F[i] = clamp(0.42 * own + 0.36 * vn(u * fine, t * 5) + 0.22 * vn(u * wide + 40, t * 4 + 9), 0, 0.9999);
      hist[(F[i] * 2048) | 0]++; total++;
    }
    const cdf = new Float32Array(2048);
    for (let i = 0, c = 0; i < 2048; i++) { c += hist[i]; cdf[i] = c / total; }
    for (let i = 0; i < F.length; i++) F[i] = cdf[(F[i] * 2048) | 0];
    return F;
  }
  // لون نهائي = اللون المطلوب × ضوء الخصلة في الصورة الأصلية (k = 1 متوسط الإضاءة)
  const lit = (c, k) => {
    const l = (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255, m = Math.pow(k, 0.92 - 0.5 * l);
    // الظل في الشعر الفاتح أدفأ، واللمعة ترفع اللون نفسه قبل أن تميل للأبيض
    if (m <= 1) { const w = (1 - m) * l; return [c[0] * m, c[1] * m * (1 - 0.24 * w), c[2] * m * (1 - 0.32 * w)]; }
    const g = 1 + (m - 1) * 0.62, p = [Math.min(255, c[0] * g), Math.min(255, c[1] * g), Math.min(255, c[2] * g)];
    return mix(p, [255, 246, 232], Math.min(0.42, (m - 1) * (0.1 + 0.42 * l)));
  };
  // متوسط قراءات متجاورة: الشعيرات تختلط بنعومة بلا خطوط حادة.
  const SPREAD = [-0.27, -0.18, -0.09, 0, 0.09, 0.18, 0.27];
  const softColor = (colorAt, t, s, r) => {
    const o = [0, 0, 0];
    for (const d of SPREAD) { const q = r + d, c = colorAt(t, s, q < 0 ? -q : q > 1 ? 2 - q : q); o[0] += c[0] / 7; o[1] += c[1] / 7; o[2] += c[2] / 7; }
    return o;
  };
  const cells = (seed, n) => { const R = rng(seed), a = new Float32Array(n + 2); for (let i = 0; i < a.length; i++) a[i] = R(); return a; };

  function photoHead(ctx, o) {
    const B = BASE.head, im = ctx.createImageData(HW, HH), d = im.data, N = 150, cut = cells(o.seed + "c", N);
    for (let y = 0; y < HH; y++) {
      const l = B.left[y], w = Math.max(1, B.right[y] - l), ty = (y - B.top) / (B.bot - B.top);
      for (let x = 0; x < HW; x++) {
        const i = y * HW + x, j = i * 4, g = B.bg[i];
        let a = B.mask[i] / 255, br = g * 0.985, bg = g * 0.955, bb = g * 0.915;
        if (a > 0.004) {
          const u = clamp((x - l) / w, 0, 1), s = u * 2 - 1, q = (u + 0.004 * Math.sin(y * 0.017 + u * 11)) * (N - 1), k0 = Math.max(0, Math.floor(q));
          const t = clamp(ty - 0.05 * s * s, 0, 1);
          if (o.broken) { const len = 0.66 + 0.36 * cut[k0]; if (ty > len) a *= 1 - smooth(len, len + 0.05, ty) * 0.92; }
          // ضوء الصورة نفسها، مع نصيب من خريطة التفاصيل حتى لا تضيع الشعيرات في الظل
          const k = Math.pow(Math.max(g, 26) / B.mean, 0.72) * Math.pow(B.det[i] / 107, 0.45) * 1.05;
          const c = lit(softColor(o.colorAt, clamp(t + (B.field[i] - 0.5) * 0.03, 0, 1), s, B.field[i]), a > 0.98 ? k : Math.min(k, 1.15));
          // خلف الشعر المتقصّف يظهر القميص الأبيض
          if (B.mask[i] > 200) { br = 226; bg = 221; bb = 214; }
          br += (c[0] - br) * a; bg += (c[1] - bg) * a; bb += (c[2] - bb) * a;
        }
        d[j] = br; d[j + 1] = bg; d[j + 2] = bb; d[j + 3] = 255;
      }
    }
    ctx.putImageData(im, 0, 0);
    if (o.broken) {
      const R = rng(o.seed + "f");
      ctx.lineCap = "round";
      for (let i = 0; i < 150; i++) {
        const t0 = 0.35 + 0.5 * R(), y0 = B.top + (B.bot - B.top) * t0, s = R() * 2 - 1, yi = clamp(Math.round(y0), 0, HH - 1), x0 = (B.left[yi] + B.right[yi]) / 2 + s * (B.right[yi] - B.left[yi]) * 0.5, out = (R() - 0.5 + s * 0.6) * 46, len = 26 + R() * 60;
        ctx.strokeStyle = css(o.colorAt(clamp(t0 + 0.1, 0, 1), s, R()), 0.9 + 0.25 * R(), 0.75);
        ctx.lineWidth = 0.7 + R() * 0.7;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x0 + out * 0.2, y0 + len * 0.6, x0 + out, y0 + len); ctx.stroke();
      }
    }
  }

  function photoStrand(ctx, w, h, colorAt, seed) {
    const B = BASE.strand, im = ctx.createImageData(w, h), d = im.data;
    for (let y = 0; y < h; y++) {
      const t = y / (h - 1), sy = Math.min(SH - 1, Math.round(t * (SH - 1))), sheen = 1 + 0.34 * Math.exp(-Math.pow((t - 0.3) / 0.13, 2)) + 0.14 * Math.exp(-Math.pow((t - 0.7) / 0.12, 2));
      for (let x = 0; x < w; x++) {
        const u = x / (w - 1), s = u * 2 - 1, j = (y * w + x) * 4;
        const p = sy * SW + Math.round(u * (SW - 1)), r = B.field[p];
        const c = lit(softColor(colorAt, clamp(t + (r - 0.5) * 0.03, 0, 1), s, r), Math.pow(B.det[p] / 107, 1.25) * sheen * (1.04 - 0.26 * s * s));
        d[j] = c[0]; d[j + 1] = c[1]; d[j + 2] = c[2]; d[j + 3] = 255;
      }
    }
    ctx.putImageData(im, 0, 0);
  }

  const cache = {};
  function generate(spec) {
    if (cache[spec]) return cache[spec];
    const [type, name] = spec.split(":");
    const size = { head: [520, 640], look: [420, 517], lock: [300, 420], sem: [560, 370], fill: [240, 300] }[type];
    const c = document.createElement("canvas");
    const P = BASE.head && BASE.strand; // الصورة الحقيقية جاهزة؟ وإلا نرسم
    if (P && (type === "look" || type === "head")) { size[0] = HW; size[1] = HH; }
    if (P && type === "lock") { size[0] = SW; size[1] = SH; }
    c.width = size[0]; c.height = size[1];
    const ctx = c.getContext("2d");
    if (type === "head" && P && name !== "moneypiece") photoHead(ctx, { colorAt: TECH[name], seed: "h-" + name });
    else if (type === "head") drawHead(ctx, c.width, c.height, { colorAt: TECH[name], view: name === "moneypiece" ? "front" : "back", seed: "h-" + name });
    else if (type === "look") {
      // look:جذر.منتصف.طرف.لون الشيب.نسبة الشيب.تلف.حزام.الشيب عند الجذور فقط(1)
      const q = name.split("."), A = hex(q[0]), B = hex(q[1]), C = hex(q[2]), G = hex(q[3]), gp = Number(q[4]) / 100, band = q[6] ? hex(q[6]) : null;
      const light = (c, r) => mix(mix(c, [0, 0, 0], 0.07), mix(c, [255, 255, 255], 0.1), r);
      (P ? (x, w, h, o) => photoHead(x, o) : drawHead)(ctx, c.width, c.height, {
        seed: "look", broken: q[5] === "1",
        colorAt: (t, s, r) => (r < gp && (q[7] !== "1" || t + 0.04 * r < 0.17) ? light(G, r / gp) : light(mix(mix(A, band ? mix(band, B, smooth(0.27, 0.33, t + 0.04 * r)) : B, smooth(0.13, 0.2, t + 0.04 * r)), C, smooth(0.6, 0.88, t)), r))
      });
      // لا نحتفظ بأكثر من 40 نتيجة من المختبر في الذاكرة
      const old = Object.keys(cache).filter((k) => k.startsWith("look:"));
      if (old.length > 40) delete cache[old[0]];
    }
    else if (type === "lock" && P && name !== "gummy") photoStrand(ctx, c.width, c.height, LOCKS[name].colorAt, "l-" + name);
    else if (type === "lock") drawLock(ctx, c.width, c.height, Object.assign({ seed: "l-" + name }, LOCKS[name]));
    else if (type === "sem") drawSem(ctx, c.width, c.height, name);
    else if (type === "fill") {
      const stops = [];
      const re = /#([0-9a-f]{6})\s*(\d+(?:\.\d+)?%)?/gi;
      let m;
      while ((m = re.exec(name))) stops.push([m[2] ? parseFloat(m[2]) / 100 : null, hex("#" + m[1])]);
      stops.forEach((s, i) => { if (s[0] === null) s[0] = stops.length === 1 ? 0 : i / (stops.length - 1); });
      if (P) photoStrand(ctx, c.width, c.height, (t, s, r) => sampleStops(stops, clamp(t + (r - 0.5) * 0.09, 0, 1)), name);
      else drawFill(ctx, c.width, c.height, stops, name);
    }
    return (cache[spec] = c.toDataURL("image/jpeg", 0.88));
  }

  /* تحويل عينات اللون المسطّحة إلى نسيج شعر، وتوليد الصور عند ظهورها على الشاشة */
  let io = null, isReady = false;
  function paint(el) {
    const real = el.dataset.gen && PHOTOS.src(el.dataset.gen);
    if (real) { el.src = real; el.classList.add("ready"); return; }
    if (!isReady) { ready.then(() => { isReady = true; paint(el); }); return; }
    if (el.dataset.gen) { el.src = generate(el.dataset.gen); el.classList.add("ready"); }
    else {
      const bg = el.dataset.swatch;
      el.style.background = `center / 100% 100% url("${generate("fill:" + bg)}")`;
    }
  }
  function hydrate(root) {
    const list = [];
    (root || document).querySelectorAll("img[data-gen]:not([src])").forEach((e) => list.push(e));
    (root || document).querySelectorAll(".hair-swatch:not([data-swatch])").forEach((e) => {
      const bg = e.getAttribute("style") || "";
      const m = bg.match(/linear-gradient\([^)]*\)/i);
      if (m && /#[0-9a-f]{6}/i.test(m[0])) {
        e.dataset.swatch = (m[0].match(/#[0-9a-f]{6}(?:\s+\d+(?:\.\d+)?%)?/gi) || []).join(",");
        list.push(e);
      }
    });
    if (!("IntersectionObserver" in window)) { list.forEach(paint); return; }
    if (!io) io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { io.unobserve(en.target); paint(en.target); } }), { rootMargin: "300px" });
    list.forEach((e) => {
      if (e.dataset.swatch && cache["fill:" + e.dataset.swatch]) paint(e);
      else if (e.dataset.gen && cache[e.dataset.gen]) paint(e);
      else io.observe(e);
    });
  }

  // للطباعة: كل الصور الآن، حتى التي لم تظهر على الشاشة
  function paintAll(root) {
    hydrate(root);
    const list = [...root.querySelectorAll("img[data-gen]:not([src])")];
    return ready.then(() => { isReady = true; list.forEach(paint); return Promise.all(list.map((e) => e.decode().catch(() => {}))); });
  }

  /* ==================== 2) رسومات SVG ==================== */
  const INK = "#3a2c25", GOLD = "#b88a55", SKIN = "#ecd0b8", SKIN2 = "#d9b193", PLUM = "#7a4e5d", FOIL = "#cfd4da", RED = "#b23b3b", GRN = "#2e6f54", BLU = "#3a6ea5", BL = "#a9c3e6";
  const S = (body, w = 240, h = 180) => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false"><rect width="${w}" height="${h}" fill="#f8f2e8"/>${body}</svg>`;
  const num = (x, y, n, c = PLUM) => `<circle cx="${x}" cy="${y}" r="11" fill="${c}" stroke="#fff" stroke-width="2"/><text x="${x}" y="${y + 4.5}" text-anchor="middle" font-size="12.5" font-weight="800" fill="#fff">${n}</text>`;
  const ok = (x, y) => `<circle cx="${x}" cy="${y}" r="12" fill="${GRN}"/><path d="M${x - 5} ${y} l4 4 l7 -8" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
  const no = (x, y) => `<circle cx="${x}" cy="${y}" r="12" fill="${RED}"/><path d="M${x - 4.5} ${y - 4.5} l9 9 M${x + 4.5} ${y - 4.5} l-9 9" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>`;
  const arrow = (x1, y1, x2, y2, c = INK, wd = 2.4) => {
    const a = Math.atan2(y2 - y1, x2 - x1), q = 7;
    return `<path d="M${x1} ${y1} L${x2} ${y2} M${x2} ${y2} L${(x2 - q * Math.cos(a - 0.5)).toFixed(1)} ${(y2 - q * Math.sin(a - 0.5)).toFixed(1)} M${x2} ${y2} L${(x2 - q * Math.cos(a + 0.5)).toFixed(1)} ${(y2 - q * Math.sin(a + 0.5)).toFixed(1)}" stroke="${c}" stroke-width="${wd}" fill="none" stroke-linecap="round"/>`;
  };
  // حزمة شعرات متوازية
  const strands = (x, y, w, h, c1, c2, n = 16, wob = 3) => {
    let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c1}"/>`;
    for (let i = 0; i < n; i++) {
      const px = x + ((i + 0.5) * w) / n, d = Math.sin(i * 2.3) * wob;
      s += `<path d="M${px.toFixed(1)} ${y} q${d.toFixed(1)} ${h / 2} 0 ${h}" stroke="${i % 3 ? c2 : INK}" stroke-opacity="${i % 3 ? 0.55 : 0.22}" stroke-width="1.3" fill="none"/>`;
    }
    return s;
  };

  /* مقطع طولي لشعرة: قشرة في الوسط وحراشف على الجانبين */
  function shaft({ open = 0, cortex = ["#a5745a", "#7d4f3b"], inner = "", outer = "", missing = [] }) {
    const g = uid("sh");
    let s = `<defs><linearGradient id="${g}"><stop offset="0" stop-color="${cortex[1]}"/><stop offset=".45" stop-color="${cortex[0]}"/><stop offset="1" stop-color="${cortex[1]}"/></linearGradient></defs><rect x="76" y="0" width="88" height="180" fill="url(#${g})"/>`;
    s += `<path d="M96 0 V180 M112 0 V180 M128 0 V180 M144 0 V180" stroke="#fff" stroke-opacity=".12" stroke-width="2"/>`;
    s += inner;
    for (let i = 0; i < 9; i++) {
      const y = 176 - i * 22, o = 3 + open * 13;
      if (!missing.includes(i)) s += `<path d="M77 ${y} L77 ${y - 20} Q${70 - o * 0.3} ${y - 30} ${70 - o} ${y - 31} Q${66 - o * 0.4} ${y - 14} 68 ${y} Z" fill="#dcb98c" stroke="#94683c" stroke-width="1.4"/>`;
      if (!missing.includes(i + 10)) s += `<path d="M163 ${y} L163 ${y - 20} Q${170 + o * 0.3} ${y - 30} ${170 + o} ${y - 31} Q${174 + o * 0.4} ${y - 14} 172 ${y} Z" fill="#dcb98c" stroke="#94683c" stroke-width="1.4"/>`;
    }
    return S(s + outer);
  }
  const dots = (list, r, c, extra = "") => list.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${extra}/>`).join("");
  const granules = (n, c, seed, rx = 4.6) => {
    const R = rng(seed);
    let s = "";
    for (let i = 0; i < n; i++) {
      const x = 84 + R() * 72, y = 8 + R() * 164;
      s += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rx}" ry="${rx * 0.55}" transform="rotate(${(R() * 60 + 60).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${c}"/>`;
    }
    return s;
  };

  /* مقطع عرضي دائري لأنواع الصبغات */
  function cross(where, c = "#a8324a") {
    const R = rng("cross" + where);
    let s = `<circle cx="120" cy="90" r="70" fill="#d8b482" stroke="#94683c" stroke-width="2"/><circle cx="120" cy="90" r="62" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.6" stroke-dasharray="14 6"/><circle cx="120" cy="90" r="53" fill="#ab7a60"/><circle cx="120" cy="90" r="15" fill="#6b4636"/>`;
    const ring = (n, r0, r1, rad) => {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.283 + R() * 0.2, q = r0 + R() * (r1 - r0);
        s += `<circle cx="${(120 + q * Math.cos(a)).toFixed(1)}" cy="${(90 + q * Math.sin(a)).toFixed(1)}" r="${rad}" fill="${c}" stroke="#fff" stroke-opacity=".6"/>`;
      }
    };
    if (where === "temp") ring(26, 73, 77, 5);
    if (where === "semi") ring(30, 55, 69, 3.8);
    if (where === "demi") { ring(16, 56, 68, 4); ring(22, 40, 51, 4.6); }
    if (where === "perm") { ring(10, 56, 68, 3.6); ring(17, 38, 50, 5.6); ring(10, 21, 34, 5.6); }
    return S(s);
  }

  /* رأس مانيكان من الخلف مع تقسيمات */
  const HB = "M120 14 C164 14 181 50 179 86 C177 118 158 140 120 142 C82 140 63 118 61 86 C59 50 76 14 120 14 Z";
  function headBack(inner, extra = "") {
    const c = uid("hb");
    let hair = "";
    for (let i = -8; i <= 8; i++) hair += `<path d="M120 14 Q${120 + i * 11} 40 ${120 + i * 6.6} 142" stroke="#2a1c15" stroke-opacity=".28" stroke-width="1.4" fill="none"/>`;
    return S(`<path d="M98 126 V160 Q96 168 66 174 L60 180 H180 L174 174 Q144 168 142 160 V126 Z" fill="${SKIN2}"/><ellipse cx="59" cy="88" rx="8" ry="14" fill="${SKIN}" stroke="${SKIN2}"/><ellipse cx="181" cy="88" rx="8" ry="14" fill="${SKIN}" stroke="${SKIN2}"/><clipPath id="${c}"><path d="${HB}"/></clipPath><path d="${HB}" fill="#5d4030"/><g clip-path="url(#${c})">${inner}${hair}</g><path d="${HB}" fill="none" stroke="${INK}" stroke-width="2"/>${extra}`);
  }
  /* رأس مانيكان جانبي متجه لليسار */
  const FACE = "M104 178 L104 156 C92 160 80 160 77 151 C75 146 79 143 77 139 C73 138 73 134 76 131 C73 129 73 126 76 122 C73 119 63 119 62 114 C62 109 72 101 73 93 C70 78 74 62 84 50 L150 60 L166 178 Z";
  const HAIRSIDE = "M80 58 C84 30 114 14 144 18 C182 23 202 54 198 90 C195 118 184 132 168 140 C160 132 156 120 150 112 C146 98 138 92 132 92 C124 84 118 74 112 62 C102 58 90 58 80 58 Z";
  function headSide(inner, extra = "") {
    const c = uid("hs");
    return S(`<path d="${FACE}" fill="${SKIN}" stroke="${SKIN2}" stroke-width="1.5"/><path d="M88 98 q7 -4 13 0" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".55"/><clipPath id="${c}"><path d="${HAIRSIDE}"/></clipPath><path d="${HAIRSIDE}" fill="#5d4030"/><g clip-path="url(#${c})">${inner}</g><path d="${HAIRSIDE}" fill="none" stroke="${INK}" stroke-width="2"/><path d="M131 96 q12 -6 14 7 q0 12 -10 16 q-7 -2 -4 -23Z" fill="${SKIN}" stroke="${SKIN2}" stroke-width="1.5"/>${extra}`);
  }

  /* وعاء وخليط */
  function bowl(cx, y, w, fill, label = "") {
    return `<path d="M${cx - w} ${y} H${cx + w} C${cx + w} ${y + w * 0.9} ${cx + w * 0.55} ${y + w * 1.12} ${cx} ${y + w * 1.12} C${cx - w * 0.55} ${y + w * 1.12} ${cx - w} ${y + w * 0.9} ${cx - w} ${y} Z" fill="#4b3a33"/><ellipse cx="${cx}" cy="${y}" rx="${w}" ry="${w * 0.24}" fill="#6a554b"/><ellipse cx="${cx}" cy="${y + 2}" rx="${w * 0.88}" ry="${w * 0.17}" fill="${fill}"/>${label}`;
  }
  const brush = (x, y, rot, tip = "#5b4a44") => `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M-8 0 L-9 20 Q0 26 9 20 L8 0 Z" fill="${tip}"/><rect x="-10" y="-10" width="20" height="12" rx="2" fill="${GOLD}"/><path d="M-6 -10 L-3 -72 Q0 -78 3 -72 L6 -10 Z" fill="#2b2220"/></g>`;
  const combTeeth = (x, y, n, len) => { let s = ""; for (let i = 0; i < n; i++) s += `<rect x="${x + i * 6}" y="${y}" width="3" height="${len}" fill="#2b2220"/>`; return s; };

  /* بطاقة أداة */
  const tool = (body) => S(body, 120, 100);

  /* ---- تعريف الأشكال ---- */
  const img = (g, alt) => `<img data-gen="${g}" alt="${alt}" decoding="async">`;
  const lock = (g, alt) => img("lock:" + g, alt);

  const SHAFT_BIG = (() => {
    const a = uid("c"), b = uid("c"), m = uid("c");
    let sc = "";
    for (let r = 7; r >= 0; r--) for (let c = -1; c < 7; c++) {
      const x = 22 + r * 26, y = 20 + c * 32 + (r % 2 ? 16 : 0), j = ((r * 7 + c * 5) % 5) - 2;
      sc += `<path d="M${x} ${y} H${x + 28} q${11 + j} 6 ${9 + j} 16 q${j} 10 ${-9 - j} 16 H${x} Z" fill="url(#${a})" stroke="#8c6434" stroke-width="1.2" stroke-linejoin="round"/>`;
    }
    let mac = "";
    for (let i = 0; i < 9; i++) mac += `<rect x="236" y="${58 + i * 15.6}" width="138" height="13.5" rx="6.7" fill="${i % 2 ? "#a4694f" : "#b97d60"}" stroke="#74432f"/>`;
    const R = rng("mel");
    for (let i = 0; i < 34; i++) mac += `<ellipse cx="${(244 + R() * 122).toFixed(0)}" cy="${(62 + R() * 128).toFixed(0)}" rx="4.4" ry="2.4" fill="#2a1712"/>`;
    return `<svg viewBox="0 0 560 250" aria-hidden="true" focusable="false"><rect width="560" height="250" fill="#f8f2e8"/><defs><linearGradient id="${a}" x1="0" x2="1"><stop offset="0" stop-color="#b98b56"/><stop offset="1" stop-color="#ecd3a9"/></linearGradient><linearGradient id="${b}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#3a2012" stop-opacity=".5"/></linearGradient><clipPath id="${m}"><path d="M50 32 H222 Q246 125 222 218 H50 Q30 125 50 32Z"/></clipPath></defs>
    <rect x="370" y="104" width="140" height="42" rx="21" fill="#4a2d23"/><g fill="#8b5c49">${[388, 412, 436, 460, 484].map((x, i) => `<ellipse cx="${x}" cy="${120 + (i % 2) * 10}" rx="8" ry="5"/>`).join("")}</g>
    ${mac}<rect x="236" y="58" width="138" height="139" rx="6" fill="url(#${b})"/>
    <g clip-path="url(#${m})"><rect x="30" y="26" width="220" height="198" fill="#b98b56"/>${sc}<rect x="30" y="26" width="220" height="198" fill="url(#${b})"/></g>
    ${num(132, 30, 1)}${num(306, 46, 2)}${num(440, 90, 3)}<path d="M345 165 L392 206" stroke="${INK}" stroke-width="1.6"/>${num(400, 213, 4)}</svg>`;
  })();

  const FOLLICLE = `<svg viewBox="0 0 560 300" aria-hidden="true" focusable="false"><rect width="560" height="300" fill="#f8f2e8"/><rect y="70" width="560" height="28" fill="#eac3a4"/><rect y="98" width="560" height="120" fill="#f0cfb8"/><rect y="218" width="560" height="82" fill="#f7dfa6"/><g fill="#f2cf7c" stroke="#e2b85c">${[30, 90, 150, 390, 450, 510].map((x, i) => `<circle cx="${x}" cy="${252 + (i % 2) * 18}" r="24"/>`).join("")}</g>
    <path d="M0 70 H252 Q262 74 262 90 V210 Q262 262 292 264 Q322 262 322 210 V90 Q322 74 332 70 H560" fill="none" stroke="#c48f6d" stroke-width="3"/>
    <path d="M262 92 V212 Q258 262 292 264 Q326 262 322 212 V92 Z" fill="#dba886"/><path d="M272 96 V210 Q266 250 292 252 Q318 250 312 210 V96 Z" fill="#f4dcc7"/>
    <path d="M281 0 V214 Q276 240 292 242 Q308 240 303 214 V0 Z" fill="#5d3d2c"/><path d="M289 0 V215 H295 V0Z" fill="#8a6049"/>
    <path d="M280 246 Q292 214 304 246 Q292 256 280 246Z" fill="#c4574f"/><path d="M292 250 V292 M292 270 Q270 276 262 296 M292 270 Q314 276 322 296" stroke="#b23b3b" stroke-width="3" fill="none"/>
    <path d="M322 122 Q356 112 366 134 Q372 160 344 156 Q326 152 322 138Z" fill="#f6e3a4" stroke="#d9b95d" stroke-width="2"/><path d="M262 178 L196 104" stroke="#c0675b" stroke-width="7" stroke-linecap="round" opacity=".75"/>
    ${num(320, 30, 1)}${num(384, 128, 2)}${num(196, 128, 3)}${num(344, 240, 4)}${num(250, 286, 5)}</svg>`;

  const folPanel = (bulb, hairTop, hairBot, note) => S(`<rect y="44" width="240" height="136" fill="#f0cfb8"/><rect y="44" width="240" height="14" fill="#e6b897"/><path d="M103 44 V${bulb} Q103 ${bulb + 26} 120 ${bulb + 26} Q137 ${bulb + 26} 137 ${bulb} V44Z" fill="#dba886" stroke="#c48f6d"/><path d="M115 ${hairTop} V${hairBot - 6} Q115 ${hairBot + 6} 120 ${hairBot + 6} Q125 ${hairBot + 6} 125 ${hairBot - 6} V${hairTop}Z" fill="#5d3d2c"/><ellipse cx="120" cy="${Math.min(168, bulb + 30)}" rx="9" ry="6" fill="#c4574f"/>${note}`);

  const bondPanel = (mid) => S(`<path d="M50 14 q18 14 0 28 q-18 14 0 28 q18 14 0 28 q-18 14 0 28 q18 14 0 40" fill="none" stroke="#a5745a" stroke-width="13" stroke-linecap="round"/><path d="M190 14 q18 14 0 28 q-18 14 0 28 q18 14 0 28 q-18 14 0 28 q18 14 0 40" fill="none" stroke="#a5745a" stroke-width="13" stroke-linecap="round"/>${mid}`);

  const dropPanel = (drop, open, badge) => {
    let s = "";
    for (let i = 0; i < 9; i++) {
      const x = 8 + i * 27;
      s += `<path d="M${x} 116 h34 q4 ${-3 - open * 13} ${-6 + open * 4} ${-5 - open * 15} L${x} 108 Z" fill="#dcb98c" stroke="#94683c" stroke-width="1.4"/>`;
    }
    return S(`<rect y="114" width="240" height="66" fill="#9d6c54"/><path d="M0 132 H240 M0 148 H240 M0 164 H240" stroke="#fff" stroke-opacity=".14" stroke-width="3"/>${s}${drop}${badge}`);
  };

  const stretchPanel = (body, badge) => S(`<rect x="16" y="20" width="26" height="34" rx="6" fill="#2b2220"/><rect x="24" y="52" width="10" height="16" fill="${GOLD}"/><g transform="translate(0 0)">${body}</g><path d="M20 150 H220" stroke="${INK}" stroke-width="2"/>${Array.from({ length: 11 }, (_, i) => `<path d="M${20 + i * 20} 150 v${i % 5 ? -7 : -13}" stroke="${INK}" stroke-width="1.6"/>`).join("")}${badge}`);

  const part = (body) => S(`<rect y="0" width="240" height="180" fill="#5d4030"/>${Array.from({ length: 30 }, (_, i) => `<path d="M${i * 8 + 4} 0 V74" stroke="#2a1c15" stroke-opacity=".45" stroke-width="1.6"/>`).join("")}<rect y="74" width="240" height="13" fill="${SKIN2}"/>${body}`);

  const foilStep = (body, n) => S(`<rect width="240" height="34" fill="#5d4030"/><rect y="34" width="240" height="8" fill="${SKIN2}"/>${body}${num(218, 160, n)}`);
  const foilSheet = (y, h) => `<path d="M62 ${y} H178 V${y + h} H62 Z" fill="${FOIL}" stroke="#98a1ab" stroke-width="1.6"/><path d="M62 ${y + 9} H178" stroke="#98a1ab" stroke-dasharray="3 3"/><path d="M70 ${y + 12} L96 ${y + h - 6} M120 ${y + 12} L134 ${y + h - 6}" stroke="#fff" stroke-width="3" opacity=".7"/>`;

  const zoneHair = (z) => {
    const c = (on) => (on ? BL : "#5d4030");
    return S(`<rect width="240" height="20" fill="${SKIN}"/><path d="M0 20 H240" stroke="${SKIN2}" stroke-width="3"/>${strands(78, 20, 84, 28, c(z >= 3), z >= 3 ? "#fff" : "#8a6049")}${strands(78, 48, 84, 66, c(z >= 1), z >= 1 ? "#fff" : "#8a6049")}${strands(78, 114, 84, 52, c(z >= 2), z >= 2 ? "#fff" : "#8a6049")}<path d="M70 22 V46" stroke="${RED}" stroke-width="3"/><path d="M70 50 V112" stroke="${INK}" stroke-width="3"/><path d="M70 116 V164" stroke="${GOLD}" stroke-width="3"/>${z === 1 ? num(38, 80, 1) : z === 2 ? num(38, 140, 2) : num(38, 38, 3, RED)}${brush(174, z === 1 ? 80 : z === 2 ? 138 : 40, z === 3 ? 112 : 62, BL)}`);
  };

  const glass = (liq, extra) => S(`<path d="M78 24 L88 160 H152 L162 24" fill="#fff" fill-opacity=".6"/><path d="M82 72 L88 158 H152 L158 72 Z" fill="${liq}" fill-opacity=".55"/>${extra}<path d="M78 24 L88 160 H152 L162 24" fill="none" stroke="#7d8b96" stroke-width="3" stroke-linejoin="round"/>`);
  const tuft = (c) => `<g stroke="${c}" stroke-width="2.6" fill="none" stroke-linecap="round">${[-12, -8, -4, 0, 4, 8, 12].map((d) => `<path d="M${120 + d * 0.4} 86 Q${120 + d} 112 ${120 + d * 1.2} 142"/>`).join("")}</g><rect x="112" y="80" width="16" height="9" rx="2" fill="${GOLD}"/>`;

  const ratio = (parts, lab) => {
    const tot = 1 + parts, W = 176, a = W / tot;
    return S(`${bowl(120, 42, 46, "#cfe0f3")}<rect x="32" y="122" width="${a}" height="30" fill="#7ea6d8"/><rect x="${32 + a}" y="122" width="${W - a}" height="30" fill="#efe2c8"/><rect x="32" y="122" width="${W}" height="30" fill="none" stroke="${INK}" stroke-width="2" rx="3"/>${Array.from({ length: Math.ceil(tot * 2) - 1 }, (_, i) => `<path d="M${32 + ((i + 1) * a) / 2} 152 v5" stroke="${INK}" stroke-width="1.5"/>`).join("")}<text x="120" y="174" text-anchor="middle" font-size="15" font-weight="800" fill="${INK}" direction="ltr">${lab}</text>`);
  };

  /* الضوء الراجع من الشعر: الإطار المنقّط قبل الرنساج، والعمود الملوّن بعده */
  const lightBars = (hair, dye, out, before, after) => S(`<rect x="14" y="12" width="54" height="34" rx="8" fill="${hair}"/><text x="82" y="35" text-anchor="middle" font-size="18" font-weight="800" fill="${INK}">+</text><circle cx="110" cy="29" r="16" fill="${dye}" stroke="#fff" stroke-width="2"/><text x="142" y="35" text-anchor="middle" font-size="18" font-weight="800" fill="${INK}">=</text><rect x="160" y="12" width="66" height="34" rx="8" fill="${out}"/><path d="M20 152 H220" stroke="${INK}" stroke-opacity=".4" stroke-width="1.5"/>${[["أحمر", "#c8413b"], ["أخضر", "#3f9a5c"], ["أزرق", "#3f6fb5"]].map(([t, c], i) => `<rect x="${34 + i * 64}" y="${152 - after[i]}" width="42" height="${after[i]}" rx="3" fill="${c}"/><rect x="${34 + i * 64}" y="${152 - before[i]}" width="42" height="${before[i]}" rx="3" fill="none" stroke="${INK}" stroke-width="1.6" stroke-dasharray="4 3"/><text x="${55 + i * 64}" y="170" text-anchor="middle" font-size="13" font-weight="700" fill="${INK}">${t}</text>`).join("")}`);

  const bowl2 = (x, c) => `<path d="M${x - 44} 122 H${x + 44} Q${x + 38} 168 ${x} 168 Q${x - 38} 168 ${x - 44} 122Z" fill="${INK}"/><ellipse cx="${x}" cy="122" rx="44" ry="10" fill="${c}" stroke="${INK}" stroke-width="2"/>`;
  const headTop = (x) => S(`<path d="M112 20 L120 6 L128 20Z" fill="${SKIN}" stroke="${SKIN2}" stroke-width="2"/><ellipse cx="120" cy="96" rx="68" ry="78" fill="#6b4731"/><path d="M58 62 Q120 -4 182 62 Q120 26 58 62Z" fill="${SKIN}"/>${x}`);
  const mixPic = (c1, t1, c2, t2, c3, t3, ink = "#fff") => {
    const box = (x, y, w, c, t) => `<rect x="${x}" y="${y}" width="${w}" height="50" rx="10" fill="${c}" stroke="${INK}" stroke-opacity=".35" stroke-width="1.5"/><text x="${x + w / 2}" y="${y + 33}" text-anchor="middle" font-size="21" font-weight="800" fill="${ink}" stroke="${ink === "#fff" ? INK : "none"}" stroke-width="3" paint-order="stroke" direction="ltr">${t}</text>`;
    return S(`${box(24, 20, 78, c1, t1)}<text x="120" y="54" text-anchor="middle" font-size="26" font-weight="800" fill="${INK}">+</text>${box(138, 20, 78, c2, t2)}${arrow(120, 80, 120, 104, INK, 3)}${box(60, 114, 120, c3, t3)}`);
  };

  const CURL = (x) => `M${x} 12 ${Array.from({ length: 5 }, (_, i) => `q${i % 2 ? -56 : 56} 20 0 30`).join(" ")}`;
  const FIGS = {
    /* ===== الأساسيات ===== */
    startZones: {
      cat: "start", title: "الشعرة لها ثلاث مناطق",
      cls: "fig-side", wide: `<div class="zone-photo">${img("look:#433026.#7a5238.#c79c68.#e9e6e1.0.0", "شعر من الخلف: جذور غامقة ومنتصف بني وأطراف فاتحة")}<b style="top:14%">1</b><b style="top:46%">2</b><b style="top:82%">3</b></div>`,
      legend: [["1", "الجذور", "أول 2 سم قرب الفروة. جديدة وسليمة، وحرارة الرأس تسرّع أي خلطة عليها."], ["2", "المنتصف", "الجزء الأطول. نبدأ به غالباً."], ["3", "الأطراف", "أقدم جزء. عمرها سنوات، فهي أجفّ وأضعف وتشرب اللون بسرعة."]]
    },
    startTwo: {
      cat: "start", title: "كل عمل في اللون واحد من اثنين", cls: "fig-heads",
      panels: [
        [img("look:#523829.#523829.#523829.#e9e6e1.0.0", "رأس بشعر بني"), "الشعر الآن", "بني متوسط."],
        [img("look:#7e2624.#7e2624.#7e2624.#e9e6e1.0.0", "رأس بشعر أحمر غامق"), "أضفنا لوناً = صبغ", "بقي غامقاً، وصار أحمر."],
        [img("look:#ecbb3f.#ecbb3f.#ecbb3f.#e9e6e1.0.0", "رأس بشعر أصفر بعد السحب"), "نزعنا لوناً = سحب", "صار فاتحاً، وظهر الأصفر."]
      ]
    },
    journey: {
      cat: "start", title: "القصة كاملة: من بني إلى أشقر", cls: "fig-heads",
      panels: [
        [img("look:#523829.#523829.#523829.#e9e6e1.0.0", "رأس بشعر بني درجة 4"), "1. البداية", "بني، درجة 4."],
        [img("look:#d0641d.#d0641d.#d0641d.#e9e6e1.0.0", "رأس بشعر برتقالي"), "2. منتصف السحب", "برتقالي. طبيعي، لا تخافي."],
        [img("look:#ecbb3f.#ecbb3f.#ecbb3f.#e9e6e1.0.0", "رأس بشعر أصفر"), "3. نهاية السحب", "أصفر، درجة 8. نشطف."],
        [img("look:#c6a889.#c6a889.#c6a889.#e9e6e1.0.0", "رأس بشعر بيج أشقر"), "4. بعد الرنساج", "بيج هادئ. هذا الهدف."],
        [img("look:#523829.#d2ab6c.#d2ab6c.#e9e6e1.0.0", "رأس بجذور غامقة وطول أشقر"), "5. بعد شهرين", "ظهرت الجذور، وخفّ الرنساج."]
      ],
      note: "الوقت وعدد الجلسات يختلفان من شعر لآخر."
    },
    boxCode: {
      cat: "start", title: "اقرئي رقم العلبة: 9.21",
      wide: S(`<rect x="60" y="24" width="360" height="172" rx="14" fill="#fff" stroke="${INK}" stroke-width="3"/><rect x="60" y="24" width="360" height="30" rx="14" fill="${PLUM}"/><text x="150" y="146" text-anchor="middle" font-size="86" font-weight="800" fill="${INK}">9</text><text x="206" y="146" text-anchor="middle" font-size="86" font-weight="800" fill="${INK}">.</text><text x="262" y="146" text-anchor="middle" font-size="86" font-weight="800" fill="#7a52a4">2</text><text x="336" y="146" text-anchor="middle" font-size="86" font-weight="800" fill="#4b7391">1</text>${num(150, 174, 1)}${num(262, 174, 2)}${num(336, 174, 3)}`, 480, 220),
      legend: [["1", "الدرجة: 9", "كم هو فاتح. من 1 أسود إلى 10 أفتح أشقر."], ["2", "الانعكاس الأول: 2", "اللون الأقوى. هنا بنفسجي لؤلؤي."], ["3", "الانعكاس الثاني: 1", "لمسة أخف. هنا رمادي."]]
    },
    codes: {
      cat: "basics", title: "الفكرة نفسها، بأربع كتابات: درجة 7 رمادي", cls: "fig-tools",
      panels: [["7.1", "نقطة", "L'Oréal، Alfaparf"], ["7/1", "شرطة مائلة", "Wella"], ["7-2", "شرطة", "Schwarzkopf Igora: الرمادي هنا 2"], ["7A", "حروف", "Goldwell، Matrix"]].map(([c, t, d]) => [S(`<rect x="42" y="26" width="156" height="128" rx="10" fill="#fff" stroke="${INK}" stroke-width="3"/><rect x="42" y="118" width="156" height="36" fill="#867a68"/><text x="120" y="92" text-anchor="middle" font-size="48" font-weight="800" fill="${INK}" direction="ltr">${c}</text>`), t, d]),
      note: "المعنى متقارب، لكن اللون لا يتطابق تماماً بين ماركتين. قارني بكتالوج الألوان واختبري خصلة."
    },
    layers: {
      cat: "basics", title: "طبقات الشعرة من الخارج إلى الداخل", wide: SHAFT_BIG,
      legend: [["1", "الحراشف (Cuticle)", "صفائح شفافة متراكبة كالقرميد، وهي بوابة دخول أي منتج."], ["2", "القشرة (Cortex)", "معظم كتلة الشعرة: ألياف كيراتين تعطي القوة، وفيها يحدث الصبغ والسحب."], ["3", "النخاع (Medulla)", "لبّ إسفنجي يظهر في الشعر الخشن وقد يغيب في الناعم."], ["4", "حبيبات الميلانين", "النقاط الداكنة بين الألياف، وهي التي يفككها سحب اللون."]]
    },
    follicle: {
      cat: "basics", title: "البصيلة: من أين تنمو الشعرة؟", wide: FOLLICLE,
      legend: [["1", "ساق الشعرة", "نسيج غير حي؛ لا يلتئم بنفسه إذا تلف."], ["2", "الغدة الدهنية", "تفرز الزهم الذي يحمي الفروة ويليّن الجذور."], ["3", "عضلة الشعرة", "هي التي «توقف» الشعر عند البرد."], ["4", "البصلة", "هنا تنقسم الخلايا ويُصنع الميلانين."], ["5", "الأوعية الدموية", "تغذّي البصلة. الحرق العميق قد يدمّرها ويوقف النمو نهائياً."]]
    },
    cycle: {
      cat: "basics", title: "دورة حياة الشعرة",
      panels: [
        [folPanel(132, 0, 140, arrow(150, 40, 150, 10, GRN, 3)), "1. النمو (Anagen)", "تستمر سنوات (2–7 تقريباً). الشعر ينمو نحو 1 سم في الشهر، لذلك تظهر الجذور بعد 3–4 أسابيع."],
        [folPanel(100, 0, 104, ""), "2. التراجع (Catagen)", "نحو أسبوعين: تنكمش البصيلة وينفصل الشعر عن مصدر غذائه."],
        [folPanel(80, 10, 82, arrow(150, 60, 172, 20, RED, 3)), "3. الراحة والتساقط (Telogen)", "حتى نحو 4 أشهر، ثم تسقط الشعرة وتبدأ شعرة جديدة."]
      ]
    },
    micro: {
      cat: "basics", title: "سطح الشعرة تحت المجهر", note: "الصور الثلاث الأولى حقيقية من مجهر إلكتروني. الأخيرتان رسم يوضّح التلف.", cls: "fig-sem",
      panels: [
        [img("photo:sem-hair-wool", "صورة مجهر إلكتروني لشعرة إنسان وليفة صوف"), "شعرة إنسان وليفة صوف", "الكبيرة شعرة إنسان، والرفيعة فوقها صوف. الخطوط هي حواف الحراشف."],
        [img("photo:sem-surface", "صورة مجهر إلكتروني لسطح شعرة"), "سطح شعرة عن قرب", "سطح أملس تقريباً: يعكس الضوء ويمتص اللون بانتظام."],
        [img("photo:sem-cut", "صورة مجهر إلكتروني لطرف شعرة مقصوص"), "طرف مقصوص", "مكان القص مكشوف بلا حراشف، لذلك الأطراف أضعف."],
        [img("sem:porous", "رسم لشعرة مسامية بحراشف مرفوعة"), "رسم: مسامية", "حواف مرفوعة وفراغات: يدخل اللون بسرعة ويخرج بسرعة."],
        [img("sem:severe", "رسم لشعرة شديدة التلف"), "رسم: تلف شديد", "حراشف مفقودة وألياف القشرة مكشوفة: لا سحب بعد هذه المرحلة."]
      ]
    },
    bonds: {
      cat: "basics", title: "الروابط الثلاث التي تمسك الشعرة",
      panels: [
        [bondPanel([32, 62, 92, 122].map((y) => `<path d="M64 ${y} H176" stroke="${BLU}" stroke-width="3" stroke-dasharray="3 8" stroke-linecap="round"/>`).join("") + `<path d="M120 142 q-9 12 0 18 q9 -6 0 -18Z" fill="${BLU}"/>`), "هيدروجينية", "كثيرة وضعيفة. يفكها الماء والحرارة وتعود عند الجفاف: لهذا يعمل الاستشوار."],
        [bondPanel([42, 82, 122].map((y) => `<path d="M64 ${y} H98 M142 ${y} H176" stroke="${GRN}" stroke-width="3"/><circle cx="108" cy="${y}" r="10" fill="${RED}"/><path d="M103 ${y} h10 M108 ${y - 5} v10" stroke="#fff" stroke-width="2.4"/><circle cx="132" cy="${y}" r="10" fill="${BLU}"/><path d="M127 ${y} h10" stroke="#fff" stroke-width="2.4"/>`).join("")), "ملحية (أيونية)", "تجاذب شحنات يتأثر بتغيّر الحموضة، ويعود عند استعادة التوازن."],
        [bondPanel([52, 108].map((y) => `<path d="M62 ${y} H178" stroke="${GOLD}" stroke-width="7"/><circle cx="106" cy="${y}" r="13" fill="#e8c33f" stroke="#a4801a" stroke-width="2"/><circle cx="134" cy="${y}" r="13" fill="#e8c33f" stroke="#a4801a" stroke-width="2"/><text x="106" y="${y + 5}" text-anchor="middle" font-size="14" font-weight="800" fill="${INK}">S</text><text x="134" y="${y + 5}" text-anchor="middle" font-size="14" font-weight="800" fill="${INK}">S</text>`).join("")), "ثنائي الكبريتيد", "الأقوى. الأكسدة الزائدة تحوّلها إلى حمض السيستيك، وهذا تلف لا يرجع كما كان."]
      ]
    },
    melanin: {
      cat: "basics", title: "الميلانين داخل القشرة",
      panels: [
        [shaft({ inner: granules(70, "#1d110d", "eu"), cortex: ["#6d4735", "#4b2e22"] }), "شعر داكن", "حبيبات كثيرة من الإيوميلانين الأسود والبني."],
        [shaft({ inner: granules(46, "#b5421c", "ph", 3.8), cortex: ["#d58a55", "#ab6233"] }), "شعر أحمر", "نسبة أعلى من الفيوميلانين الدافئ."],
        [shaft({ inner: granules(12, "#d8b25c", "bl", 3), cortex: ["#f4e6bc", "#d9c48c"], open: 0.6 }), "شعر مسحوب", "تفكك معظم الحبيبات، وارتفعت الحراشف، وبقي أصفر الكيراتين الطبيعي."]
      ]
    },
    undertones: {
      cat: "basics", title: "رحلة اللون أثناء السحب", note: "لا يمكن القفز فوق أي مرحلة. الألوان تقريبية وتختلف حسب الشاشة والشعر.", cls: "fig-strip",
      panels: [["ut2", "2", "أحمر داكن"], ["ut4", "4", "أحمر"], ["ut5", "5", "أحمر برتقالي"], ["ut6", "6", "برتقالي"], ["ut7", "7", "برتقالي أصفر"], ["ut8", "8", "أصفر"], ["ut9", "9", "أصفر فاتح"], ["ut10", "10", "أصفر شاحب"]].map(([g, n, t]) => [lock(g, `خصلة بلون ${t}`), `درجة ${n}`, t])
    },
    levels: {
      cat: "basics", title: "درجات الشعر الطبيعية من 1 إلى 10", cls: "fig-strip",
      panels: ["أسود", "أسود ناعم", "بني داكن جداً", "بني متوسط", "بني فاتح", "أشقر داكن", "أشقر متوسط", "أشقر فاتح", "أشقر فاتح جداً", "بلاتيني"].map((t, i) => [lock("lv" + (i + 1), `خصلة ${t}`), `درجة ${i + 1}`, t])
    },
    neutral: {
      cat: "basics", title: "التعديل قبل وبعد", cls: "fig-pairs",
      panels: [
        [`<div class="pair">${lock("toneRed", "خصلة حمراء قبل")}<i style="background:#2f7d52"></i>${lock("toneRedFix", "خصلة بنية بعد")}</div>`, "أحمر + أخضر ← بني محايد", "درجات 3–5"],
        [`<div class="pair">${lock("toneOrange", "خصلة برتقالية قبل")}<i style="background:#2f64a3"></i>${lock("toneOrangeFix", "خصلة بيج بعد")}</div>`, "برتقالي + أزرق ← بني بارد", "درجات 6–7"],
        [`<div class="pair">${lock("toneYellow", "خصلة صفراء قبل")}<i style="background:#7a52a4"></i>${lock("toneYellowFix", "خصلة بلاتينية بعد")}</div>`, "أصفر + بنفسجي ← بيج أو بلاتيني", "درجات 8–10"],
        [`<div class="pair bad">${lock("toneYellow", "خصلة صفراء قبل")}<i style="background:#2f64a3"></i>${lock("greenTrap", "خصلة مخضرّة")}</div>`, "أصفر + أزرق ← أخضر!", "الفخ الأشهر: أزرق صريح فوق أصفر"]
      ]
    },
    dyeSteps: {
      cat: "basics", title: "كيف تدخل الصبغة الدائمة؟ أربع خطوات",
      panels: [
        [shaft({ open: 0, inner: granules(40, "#2a1712", "d1"), outer: dots([[30, 40], [44, 84], [26, 128], [208, 50], [198, 96], [214, 140]], 6, "#8fc7a4") + num(20, 18, 1) }), "الفتح", "المادة القلوية (أمونيا أو MEA) تنفخ الشعرة وترفع الحراشف."],
        [shaft({ open: 1, inner: granules(40, "#2a1712", "d1"), outer: dots([[30, 40], [58, 70], [92, 76], [26, 128], [70, 132], [104, 138], [208, 50], [180, 84], [150, 92], [214, 140]], 4, "#d9738a") + arrow(30, 98, 84, 98, PLUM) + arrow(210, 116, 158, 116, PLUM) + num(20, 18, 2) }), "الدخول", "جزيئات لون صغيرة عديمة اللون تقريباً تعبر مع الأوكسجين إلى القشرة."],
        [shaft({ open: 1, inner: granules(16, "#8a5c3f", "d3", 3.6) + dots([[96, 40], [110, 44], [130, 80], [144, 76], [100, 118], [114, 114], [138, 142], [150, 148]], 6, "#c24a66") + `<path d="M96 40 L110 44 M130 80 L144 76 M100 118 L114 114 M138 142 L150 148" stroke="#fff" stroke-width="2.5"/>`, outer: num(20, 18, 3) }), "التفاعل", "الأوكسجين يفتّح جزءاً من الميلانين، ويربط الجزيئات الصغيرة ببعضها."],
        [shaft({ open: 0.1, inner: dots([[102, 34], [136, 60], [104, 92], [140, 116], [110, 148]], 14, "#a8324a", 'stroke="#fff" stroke-width="2"'), outer: num(20, 18, 4) }), "الحبس", "صارت جزيئات اللون كبيرة لا تخرج بسهولة، والبلسم الحمضي يساعد الحراشف على الانبساط."]
      ]
    },
    dyeTypes: {
      cat: "basics", title: "أين يستقر كل نوع من الصبغات؟",
      panels: [
        [cross("temp"), "مؤقتة", "على السطح فقط، وتزول مع الغسل."],
        [cross("semi"), "شبه دائمة", "بين الحراشف، بلا أوكسجين ولا تفتيح."],
        [cross("demi"), "نصف دائمة", "الحراشف وأطراف القشرة، بأوكسجين ضعيف. تبهت بعد نحو 10–15 غسلة أو أكثر حسب الشعر."],
        [cross("perm"), "دائمة", "في عمق القشرة. تفتّح الطبيعي وتغطي الشيب."]
      ]
    },

    /* ===== الفحص ===== */
    porosity: {
      cat: "exam", title: "اختبار قطرة الماء (المسامية)", note: "مؤشر تقريبي على شعر نظيف وجاف بلا منتجات. راقبيه مع سرعة الجفاف وملمس الحراشف.",
      panels: [
        [dropPanel(`<path d="M92 104 Q92 62 120 60 Q148 62 148 104 Z" fill="#6fa8dc" opacity=".9"/><path d="M106 84 q4 -14 14 -16" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`, 0, ""), "منخفضة", "القطرة تبقى كرة على السطح. اللون يحتاج وقتاً كاملاً وتشبيعاً جيداً."],
        [dropPanel(`<path d="M74 103 Q90 82 120 82 Q150 82 166 103 Z" fill="#6fa8dc" opacity=".85"/><path d="M110 118 q10 16 20 0" fill="#6fa8dc" opacity=".5"/>`, 0.35, ""), "متوسطة", "تنبسط القطرة ثم تدخل بالتدريج. امتصاص متوقَّع."],
        [dropPanel(`<path d="M66 114 Q120 176 174 114 Z" fill="#6fa8dc" opacity=".6"/><path d="M104 100 L112 90 L120 100 L128 90 L136 100" stroke="#6fa8dc" stroke-width="3" fill="none"/>`, 1, ""), "عالية", "تختفي فوراً. اللون يطلع أغمق ويبهت أسرع: راقبي كل دقيقتين."]
      ]
    },
    elasticity: {
      cat: "exam", title: "اختبار المطاطية على شعرة مبللة",
      panels: [
        [stretchPanel(`<path d="M34 62 Q100 66 164 62" stroke="#5d3d2c" stroke-width="4" fill="none"/><path d="M34 84 Q90 88 142 84" stroke="#5d3d2c" stroke-width="4" fill="none" opacity=".45"/>${arrow(168, 84, 148, 84, GRN)}<circle cx="168" cy="62" r="9" fill="${SKIN2}"/>`, ok(214, 26)), "سليمة", "تتمدد بلطف (الشعر البكر المبلل يتحمّل نحو 30%) ثم ترجع لطولها."],
        [stretchPanel(`<path d="M34 72 Q64 76 90 70" stroke="#5d3d2c" stroke-width="4" fill="none"/><path d="M112 78 Q138 74 160 78" stroke="#5d3d2c" stroke-width="4" fill="none"/><path d="M96 60 l5 9 M104 56 l0 10 M112 62 l-5 8" stroke="${RED}" stroke-width="2.4"/><circle cx="166" cy="78" r="9" fill="${SKIN2}"/>`, `<circle cx="214" cy="26" r="12" fill="#c98a2b"/><text x="214" y="32" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">!</text>`), "تنقطع فوراً", "هشّة وجافة: رطّبي وأعيدي التقييم. لا سحب الآن."],
        [stretchPanel(`<path d="M34 64 Q80 110 120 78 Q160 54 206 98" stroke="#d8c49a" stroke-width="2.6" fill="none"/><circle cx="208" cy="100" r="9" fill="${SKIN2}"/>`, no(214, 26)), "تتمدد كالعلكة", "لا ترجع لطولها: البنية الداخلية منهارة. ممنوع أي سحب."]
      ]
    },
    curl: {
      cat: "exam", title: "التجعيدة تخفي ثلاثة أشياء",
      panels: [
        [S(`<path d="${CURL(70)}" stroke="#5d3d2c" stroke-width="7" fill="none" stroke-linecap="round"/>${[[98, 28], [42, 58], [98, 88], [42, 118], [98, 148]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="none" stroke="${RED}" stroke-width="3"/>`).join("")}<path d="M178 14 V162" stroke="#5d3d2c" stroke-width="7" stroke-linecap="round"/>`), "نقاط ضعيفة", "كل انحناءة مكان قد تنكسر فيه الشعرة. الشعر الأملس بلا انحناءات."],
        [S(`<path d="${CURL(60)}" stroke="#5d3d2c" stroke-width="6" fill="none" stroke-linecap="round" transform="translate(0 4) scale(1 .62)"/>${arrow(104, 60, 142, 60, PLUM, 3)}<path d="M176 10 V146" stroke="#5d3d2c" stroke-width="6" stroke-linecap="round"/><path d="M176 146 V168" stroke="#d8b98a" stroke-width="6" stroke-linecap="round"/>`), "الطول الحقيقي", "شدّي الخصلة لتري طولها وأطرافها الفاتحة المتعبة."],
        [S(`<path d="${CURL(62)}" stroke="#a9743f" stroke-width="6" fill="none" stroke-linecap="round"/>${ok(104, 22)}<path d="M178 14 q14 26 0 50 q-13 26 0 50 q10 24 2 48" stroke="#d9b46c" stroke-width="5" fill="none" stroke-linecap="round"/>${no(212, 22)}`), "بعد اختبار الخصلة", "رجعت التجعيدة: نكمل بحذر. ارتخت: نخفف أو نتوقف."]
      ]
    },
    thickness: {
      cat: "exam", title: "سُمك الشعرة مقارنةً بخيط خياطة",
      panels: [["ناعمة", 2.2, "بالكاد تحسّين بها بين أصابعك. تتفتح بسرعة وتتلف بسرعة."], ["متوسطة", 4.5, "تحسّين بها كخيط رفيع. استجابة متوازنة."], ["خشنة", 8, "واضحة كالخيط. تحتاج تشبيعاً أكثر وصبراً أطول."]].map(([t, wd, c]) => [S(`<path d="M20 58 H220" stroke="#b9a89a" stroke-width="7"/><path d="M20 58 H220" stroke="#e9ded2" stroke-width="7" stroke-dasharray="5 5"/><path d="M20 118 Q120 ${108} 220 118" stroke="#4e3325" stroke-width="${wd}" fill="none"/><circle cx="120" cy="113" r="30" fill="none" stroke="${GOLD}" stroke-width="4"/><path d="M142 135 L162 156" stroke="${GOLD}" stroke-width="7" stroke-linecap="round"/>`), t, c])
    },
    density: {
      cat: "exam", title: "الكثافة: كم يظهر من الفروة عند الفرق؟",
      panels: [["خفيفة", 34, "الفروة واضحة. كمية خلطة أقل، وتشبيع سهل."], ["متوسطة", 18, "خط فرق عادي."], ["كثيفة", 7, "الفروة شبه مخفية. مقاطع أرفع وكمية أكبر حتى لا تظهر بقع."]].map(([t, g, c]) => [S(`${strands(0, 0, 120 - g / 2, 180, "#5d4030", "#8a6049", 20)}${strands(120 + g / 2, 0, 120 - g / 2, 180, "#5d4030", "#8a6049", 20)}<rect x="${120 - g / 2}" width="${g}" height="180" fill="${SKIN}"/>`), t, c])
    },
    patch: {
      cat: "exam", title: "اختبار الحساسية خطوة بخطوة",
      panels: [
        [headSide("", `<circle cx="154" cy="124" r="8" fill="#5b2f3a" stroke="#fff" stroke-width="2.5"/>${arrow(196, 150, 166, 130, PLUM, 3)}`), "1. نقطة صغيرة", "خلف الأذن أو باطن الكوع، وفق نشرة المنتج نفسه وبنفس الدرجة التي ستُستخدم."],
        [S(`<circle cx="120" cy="86" r="58" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M120 86 V46 M120 86 L148 102" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M120 28 A58 58 0 1 1 119 28" fill="none" stroke="${GOLD}" stroke-width="7"/><text x="120" y="170" text-anchor="middle" font-size="20" font-weight="800" fill="${PLUM}">48</text>`), "2. انتظري 48 ساعة", "لا تختصريها. الأعراض قد تتأخر حتى 72 ساعة."],
        [S(`<path d="M20 60 Q120 34 220 60 V150 Q120 124 20 150Z" fill="${SKIN}"/><circle cx="120" cy="96" r="30" fill="#d9706b" opacity=".55"/>${dots([[108, 88], [126, 84], [134, 100], [116, 106]], 5, "#c0403d")}${no(204, 32)}`), "3. اقرئي النتيجة", "حكة أو احمرار أو تورم أو فقاعات = لا تستخدمي المنتج. وإذا كان الجلد هادئاً فالخطر أقل، لكنه ليس صفراً."]
      ]
    },
    metal: {
      cat: "exam", title: "اختبار الأملاح المعدنية (للحناء والصبغات المجهولة)", note: "على خصلة مقصوصة فقط وليس على الرأس، بقفازات ونظارة وفي مكان مهوّى، بعيداً عن الوجه.",
      panels: [
        [S(`<g transform="rotate(-20 120 90)">${strands(98, 24, 44, 116, "#4a2f22", "#8a6049", 12)}<rect x="94" y="22" width="52" height="12" rx="3" fill="${GOLD}"/></g><path d="M158 122 l34 -26 M158 96 l34 26" stroke="#8b949c" stroke-width="5" stroke-linecap="round"/><circle cx="198" cy="92" r="9" fill="none" stroke="${INK}" stroke-width="4"/><circle cx="198" cy="126" r="9" fill="none" stroke="${INK}" stroke-width="4"/>${num(20, 20, 1)}`), "قصّي خصلة", "من منطقة مخفية ومن الجزء الذي عليه الحناء أو الصبغة القديمة."],
        [glass("#cfe6f5", tuft("#4a2f22") + num(20, 20, 2)), "اغمريها", "في الخليط الذي ستستخدمينه فعلاً: بودرة وأوكسجين في وعاء غير معدني. الاختبار التقليدي: 30 مل أوكسجين 20 مع 20 نقطة أمونيا."],
        [glass("#e6eef2", tuft("#a87b4c") + num(20, 20, 3) + ok(204, 34)), "نتيجة مطمئنة", "تفتيح تدريجي بلا حرارة خلال 30 دقيقة."],
        [glass("#b7c79a", tuft("#5a6b3a") + dots([[100, 82], [112, 74], [130, 78], [142, 86], [106, 62], [134, 60], [120, 50]], 6, "#fff", 'fill-opacity=".9" stroke="#7d8b96"') + `<path d="M100 18 q8 -8 0 -16 M120 16 q8 -8 0 -16 M140 18 q8 -8 0 -16" stroke="#8b949c" stroke-width="3" fill="none"/>` + num(20, 20, 4, RED) + no(204, 34)), "توقّفي!", "حرارة أو فوران أو دخان أو لون غريب أو ذوبان: ممنوع السحب والصبغة المؤكسدة على هذا الشعر."]
      ]
    },

    greyReal: {
      cat: "exam", title: "الشيب في الحقيقة", cls: "fig-heads",
      panels: [
        [img("photo:grey-close", "شعر غامق فيه شيب موزّع"), "شيب موزّع", "الأبيض مختلط بالغامق. قدّري النسبة عند الجذور."],
        [img("photo:grey-wiry", "شعيرات شيب خشنة"), "شيب خشن", "بعض الشيب أقسى ويأخذ اللون ببطء."],
        [img("photo:grey-full", "شعر شائب بالكامل تقريباً من الخلف"), "شيب غالب", "يحتاج أساساً طبيعياً في الخلطة لتغطية كاملة."]
      ]
    },
    toneReal: {
      cat: "basics", title: "الانعكاس في شعر حقيقي", cls: "fig-heads", note: "الضوء يغيّر ما ترينه. قارني دائماً قرب شباك.",
      panels: [
        [img("photo:copper", "شعر نحاسي تحت الشمس"), "نحاسي", "دافئ جداً. الشمس تزيده لمعاناً."],
        [img("photo:warm-brown", "شعر بني دافئ مموّج"), "بني دافئ", "لمعة نحاسية فوق أساس بني."],
        [img("photo:balayage-long", "شعر بني بأطراف ذهبية"), "ذهبي", "دفء ناعم في الأطراف."],
        [img("photo:rootshadow", "شعر بني رمادي بارد"), "رمادي بارد", "لا يظهر فيه أصفر أو برتقالي."],
        [img("photo:vivid", "شعر بنفسجي وأزرق"), "ألوان جريئة", "غالباً صبغة مباشرة فوق شعر مسحوب."]
      ]
    },
    /* ===== الأدوات والتطبيق ===== */
    toolsReal: {
      cat: "hands", title: "الأدوات على الطاولة", cls: "fig-photos",
      panels: [
        [img("photo:bowls", "أوعية فيها خلطات ملونة وفرشاة"), "وعاء لكل خلطة", "ألوان منفصلة وفرشاة لكل وعاء."],
        [img("photo:ring", "حلقة عينات شعر بدرجات مختلفة"), "حلقة العينات", "ضعي العينة قرب الجذور لتعرفي الدرجة."]
      ]
    },
    workReal: {
      cat: "hands", title: "من داخل الصالون", cls: "fig-photos",
      panels: [
        [img("photo:apply", "وضع خلطة بالفرشاة مع قفازات"), "الفرشاة والقفازات", "مشابك تعزل، وفرشاة تشبّع المقطع."],
        [img("photo:foil-3", "شخصان يضعان الخلطة بقفازات زرقاء"), "شخصان لرأس كثيف", "أسرع، فيتقارب وقت البداية والنهاية."],
        [img("photo:rinse", "شطف الشعر في مغسلة"), "الشطف", "ماء فاتر حتى يصير صافياً."]
      ]
    },
    foilReal: {
      cat: "hands", title: "الفويل في الصالون", cls: "fig-photos",
      panels: [
        [img("photo:foil-section", "وضع ورق الفويل تحت خصلة"), "1. الفويل تحت الخصلة", "ملاصق لبداية الخصلة، بلا شد."],
        [img("photo:foil-4", "أخذ الخلطة بالفرشاة"), "2. خلطة على الفرشاة", "كمية كافية، بلا تقطير."],
        [img("photo:foil-brush", "فرشاة ولوح وفويل"), "3. اللوح يسند الخصلة", "يساعد على تشبيع الطول."],
        [img("photo:foil-full", "رأس مليء بأوراق الفويل من الخلف"), "4. رأس كامل", "صفوف مرتبة وأوراق متقاربة."]
      ]
    },
    tools: {
      cat: "hands", title: "عدّة العمل الأساسية", cls: "fig-tools",
      panels: [
        [tool(`<path d="M40 88 V44 Q34 26 41 24 Q48 24 49 42 V18 Q50 10 56 12 Q61 14 60 22 V14 Q62 7 68 10 Q72 13 71 24 V18 Q74 12 79 16 Q83 20 81 32 V60 Q84 74 78 88Z" fill="${PLUM}"/><rect x="38" y="82" width="42" height="9" rx="3" fill="#5c3946"/>`), "قفازات غير لاتكس", "لكل خلط وتطبيق وشطف"],
        [tool(`<rect x="14" y="60" width="92" height="28" rx="6" fill="#3b3431"/><rect x="38" y="68" width="44" height="13" rx="2" fill="#b9d8b2"/><text x="60" y="79" text-anchor="middle" font-size="11" font-weight="800" fill="${INK}" direction="ltr">60 g</text><path d="M34 34 H86 L78 58 H42Z" fill="#6a554b"/><ellipse cx="60" cy="34" rx="26" ry="6" fill="#cfe0f3"/>`), "ميزان رقمي", "الوزن بالجرام، لا بالعين"],
        [tool(bowl(60, 34, 34, "#efe2c8")), "وعاء غير معدني", "واحد لكل خلطة"],
        [tool(`<g transform="scale(.95) translate(2 12)">${brush(62, 66, 35)}</g>`), "فرشاة صبغ", "عريضة للتغطية، ورفيعة للجذور"],
        [tool(`<rect x="8" y="34" width="70" height="12" rx="3" fill="#2b2220"/>${combTeeth(12, 44, 11, 18)}<path d="M76 38 L116 40 L76 43Z" fill="#8b949c"/>`), "مشط بذيل", "للتقسيم والحياكة"],
        [tool(`<path d="M22 60 Q60 20 100 44 L104 50 Q64 38 30 66Z" fill="${GOLD}"/><path d="M22 60 Q62 62 104 50 L102 57 Q60 74 26 68Z" fill="#8c6434"/><circle cx="34" cy="62" r="5" fill="#fff"/>`), "مشابك بلاستيك", "4 على الأقل"],
        [tool(`<rect x="20" y="24" width="72" height="54" fill="${FOIL}" stroke="#98a1ab" stroke-width="2"/><path d="M26 30 L44 72 M50 30 L64 72 M74 30 L84 60" stroke="#fff" stroke-width="4" opacity=".8"/><path d="M20 34 H92" stroke="#98a1ab" stroke-dasharray="3 3"/>`), "ورق فويل", "يعزل ويحفظ الرطوبة"],
        [tool(`<circle cx="60" cy="54" r="30" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M60 54 V34 M60 54 L74 60" stroke="${RED}" stroke-width="4" stroke-linecap="round"/><rect x="54" y="12" width="12" height="10" fill="${INK}"/>`), "مؤقت", "شغّليه عند أول لمسة خلطة"],
        [tool(`<path d="M44 12 Q60 26 76 12 L84 34 Q92 38 92 48 L96 90 H24 L28 48 Q28 38 36 34Z" fill="#3b3431"/><path d="M36 60 H84 V78 H36Z" fill="none" stroke="${GOLD}" stroke-width="2.5"/>`), "مريول ومناشف", "داكنة لا تتأثر بالبقع"],
        [tool(`<rect x="38" y="36" width="44" height="54" rx="6" fill="#f4efe7" stroke="${GOLD}" stroke-width="2.5"/><rect x="46" y="20" width="28" height="16" rx="3" fill="${GOLD}"/><path d="M48 58 H72 M48 68 H66" stroke="${GOLD}" stroke-width="3"/>`), "كريم حاجز", "على خط الشعر والأذنين"]
      ]
    },
    ratios: {
      cat: "hands", title: "نسب الخلط بالوزن", note: "الأزرق = صبغة أو بودرة، والبيج = أوكسجين. نشرة المنتج هي المرجع دائماً.",
      panels: [
        [ratio(1, "1 : 1"), "1 إلى 1", "قوام سميك. شائع في كثير من الصبغات الدائمة وتغطية الشيب. مثال: 60 غ + 60 غ."],
        [ratio(1.5, "1 : 1.5"), "1 إلى 1.5", "بودرة سحب كثيفة للفويل، وبعض الصبغات. مثال: 40 غ + 60 غ."],
        [ratio(2, "1 : 2"), "1 إلى 2", "أكثر سيولة: سحب أهدأ على الرأس، وكثير من الرنساجات. مثال: 30 غ + 60 غ."]
      ]
    },
    sections: {
      cat: "hands", title: "تقسيم الرأس إلى 4 أرباع",
      panels: [
        [headBack("", `<path d="M120 14 V142" stroke="#fff" stroke-width="4" stroke-dasharray="7 5"/>${num(120, 30, 1)}`), "1. خط طولي", "من منتصف الجبهة إلى أسفل الرقبة، بذيل المشط."],
        [headSide(`<path d="M138 16 V120" stroke="#fff" stroke-width="4" stroke-dasharray="7 5"/>`, num(164, 60, 2)), "2. من الأذن للأذن", "خط يمر بأعلى نقطة في الرأس، فيصير لدينا 4 أرباع."],
        [headBack(`<rect x="50" y="10" width="70" height="64" fill="#b88a55" opacity=".7"/><rect x="120" y="10" width="70" height="64" fill="#7a4e5d" opacity=".75"/><rect x="50" y="74" width="70" height="74" fill="#3a6ea5" opacity=".6"/><rect x="120" y="74" width="70" height="74" fill="#2e6f54" opacity=".65"/><path d="M120 10 V146 M50 74 H190" stroke="#fff" stroke-width="3.5"/>`, `${num(92, 48, 3)}${num(148, 48, 4)}${num(94, 106, 1)}${num(146, 106, 2)}`), "3. ثبّتي وابدئي", "لفّي كل ربع بمشبك. الأغلب يبدأ من الخلف حيث الشعر أكثف، وينتهي بخط الوجه لأنه أرقّ."],
        [headBack([52, 68, 84, 100, 116, 130].map((y) => `<path d="M50 ${y} Q120 ${y + 12} 190 ${y}" stroke="#f0d9b0" stroke-width="2.4" fill="none"/>`).join(""), arrow(208, 48, 208, 128, PLUM, 3)), "4. مقاطع رقيقة", "داخل كل ربع: مقاطع 0.5–1 سم. إذا لم تري الخلطة من الوجهين فالمقطع سميك."]
      ]
    },
    order: {
      cat: "hands", title: "ترتيب وضع الخلطة على شعر بكر",
      panels: [
        [zoneHair(1), "1. المنتصف أولاً", "ابتعدي 1–2 سم عن الفروة."],
        [zoneHair(2), "2. ثم الأطراف", "إن كانت سليمة. الأطراف المسامية تتأخر أكثر أو تُعزل."],
        [zoneHair(3), "3. الجذور أخيراً", "حرارة الفروة تسرّع التفاعل، فتلحق بالباقي بسرعة."]
      ]
    },
    brushwork: {
      cat: "hands", title: "الفرشاة: التشبيع هو كل شيء",
      panels: [
        [S(`${strands(60, 10, 120, 160, "#5d4030", "#8a6049", 22)}<rect x="60" y="40" width="120" height="44" fill="${BL}" opacity=".35"/><path d="M70 50 h20 M110 62 h26 M84 74 h14" stroke="${BL}" stroke-width="5" stroke-linecap="round"/>${no(214, 24)}`), "طبقة ناقصة", "شعرات جافة ظاهرة = بقع وتفتيح غير متساوٍ."],
        [S(`${strands(60, 10, 120, 160, "#5d4030", "#8a6049", 22)}<path d="M56 38 Q120 26 184 38 V122 Q120 134 56 122Z" fill="${BL}"/><path d="M66 54 Q120 44 174 54 M66 76 Q120 66 174 76 M66 98 Q120 88 174 98" stroke="#fff" stroke-width="3" fill="none" opacity=".8"/>${ok(214, 24)}`), "تشبيع كامل", "طبقة كريمية على الوجهين حتى يختفي لون الشعر تحتها."],
        [S(`${strands(40, 26, 60, 150, "#5d4030", "#8a6049", 12)}<path d="M40 86 L100 70 V150 H40Z" fill="${BL}"/>${brush(116, 92, 45, BL)}<path d="M100 30 A62 62 0 0 1 143 50" stroke="${GOLD}" stroke-width="2.5" fill="none" stroke-dasharray="4 4"/><text x="196" y="44" font-size="15" font-weight="800" fill="${INK}" direction="ltr">45°</text>`), "زاوية الفرشاة", "45 درجة وضغط خفيف. الفرشاة المسطّحة توزّع، والحافة تدقّق عند الجذر."],
        [S(`${strands(70, 10, 100, 160, "#5d4030", "#8a6049", 18)}${Array.from({ length: 9 }, (_, i) => `<path d="M${76 + i * 11} ${58 + (i % 3) * 14} V170" stroke="${BL}" stroke-width="9" stroke-linecap="round"/>`).join("")}${arrow(196, 100, 196, 52, PLUM, 3)}`), "التلاشي لأعلى (Feathering)", "لمسات خفيفة متفاوتة الارتفاع تمنع ظهور خط أفقي."]
      ]
    },
    weaves: {
      cat: "hands", title: "أربع طرق لأخذ الخصلة", note: "المنظر من فوق خط الفرق: الأزرق هو الشعر الذي يدخل الفويل.",
      panels: [
        [part(`<rect x="24" y="96" width="192" height="14" fill="${BL}"/>${Array.from({ length: 24 }, (_, i) => `<path d="M${28 + i * 8} 110 V166" stroke="${BL}" stroke-width="5"/>`).join("")}`), "شريحة (Slice)", "كل الشعر في خط رقيق. نتيجة قوية وواضحة."],
        [part(`${Array.from({ length: 8 }, (_, i) => `<path d="M${32 + i * 25} 96 V166" stroke="${i % 2 ? "#8a6049" : BL}" stroke-width="19"/>`).join("")}<path d="M16 100 ${Array.from({ length: 8 }, (_, i) => `q12.5 ${i % 2 ? 14 : -14} 25 0`).join(" ")}" stroke="#e8d5b0" stroke-width="3" fill="none"/>`), "حياكة (Weave)", "ذيل المشط يدخل ويخرج: خصلة تُؤخذ وخصلة تُترك."],
        [part(`${Array.from({ length: 26 }, (_, i) => `<path d="M${22 + i * 8} 96 V166" stroke="${i % 2 ? "#8a6049" : BL}" stroke-width="${i % 2 ? 5 : 3}"/>`).join("")}`), "بيبي لايتس (Babylights)", "حياكة ناعمة جداً كتفتيح الشمس. وقتها أطول ونتيجتها أنعم."],
        [part(`${Array.from({ length: 12 }, (_, i) => `<path d="M${30 + i * 16} 120 V166" stroke="${BL}" stroke-width="6"/>`).join("")}<path d="M24 98 ${Array.from({ length: 24 }, () => "q4 -12 4 2 q0 12 4 -2").join(" ")}" stroke="#8a6049" stroke-width="3" fill="none"/>${arrow(222, 158, 222, 112, RED, 3)}`), "تيزي لايتس (Teasylights)", "تمشيط عكسي قرب الجذر قبل الخلطة، فيختفي خط البداية."]
      ]
    },
    foil: {
      cat: "hands", title: "الفويل خطوة بخطوة",
      panels: [
        [foilStep(`${strands(66, 42, 108, 110, "#5d4030", "#8a6049", 20)}<path d="M30 52 H210" stroke="#8b949c" stroke-width="5" stroke-linecap="round"/><rect x="194" y="46" width="40" height="12" rx="3" fill="#2b2220"/>`, 1), "خذي المقطع", "مقطع 0.5 سم مستقيم ثم حياكة أو شريحة."],
        [foilStep(`${foilSheet(44, 118)}${strands(76, 42, 88, 96, "#5d4030", "#8a6049", 18)}<path d="M50 48 H190" stroke="#8b949c" stroke-width="5" stroke-linecap="round"/>`, 2), "أدخلي الفويل", "حافته المطوية على ذيل المشط، ملاصقة لبداية الخصلة دون شد مؤلم."],
        [foilStep(`${foilSheet(44, 118)}${strands(76, 42, 88, 96, "#5d4030", "#8a6049", 18)}<path d="M72 64 Q120 58 168 64 V136 H72Z" fill="${BL}"/>${brush(178, 92, 62, BL)}`, 3), "ضعي الخلطة", "ابدئي تحت الحافة بقليل (نحو 0.5 سم)، ثبّتي الشعر، ثم شبّعي للأسفل."],
        [foilStep(`<path d="M62 44 H178 V104 H62Z" fill="${FOIL}" stroke="#98a1ab" stroke-width="1.6"/><path d="M62 104 L178 104" stroke="#7d8790" stroke-width="3"/><path d="M72 50 L92 98 M120 50 L134 98" stroke="#fff" stroke-width="3" opacity=".7"/>${arrow(120, 160, 120, 112, PLUM, 3)}`, 4), "اطوي نصفين", "من الأسفل للأعلى حتى الحافة، دون ضغط الخلطة نحو الجذر."],
        [foilStep(`<path d="M82 44 H158 V104 H82Z" fill="${FOIL}" stroke="#98a1ab" stroke-width="1.6"/><path d="M82 44 V104 M158 44 V104" stroke="#7d8790" stroke-width="4"/>${arrow(46, 76, 76, 76, PLUM, 3)}${arrow(194, 76, 164, 76, PLUM, 3)}`, 5), "اطوي الجوانب", "طيّة صغيرة على كل جانب تمنع الانزلاق والتسرّب."],
        [foilStep(`<path d="M82 44 H158 V104 H82Z" fill="${FOIL}" stroke="#98a1ab"/><path d="M82 104 L104 84 H150 L158 104Z" fill="#eef1f4" stroke="#98a1ab"/><path d="M100 104 H152 V132 H100Z" fill="#f2dc84"/><circle cx="196" cy="86" r="20" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M196 86 V74 M196 86 L204 90" stroke="${RED}" stroke-width="3" stroke-linecap="round"/>`, 6), "افتحي وافحصي", "كل 5–10 دقائق: امسحي نقطة وانظري للون الحقيقي. لا تضيفي حرارة ما لم تسمح النشرة."]
      ]
    },
    balayage: {
      cat: "hands", title: "أشكال رسم البلاياج",
      panels: [["V", "شكل V", "نمو طبيعي كلاسيكي.", "M80 60 L120 126 L160 60 V170 H80Z"], ["W", "شكل W", "الأكثر طبيعية: يخفي بداية التفتيح.", "M80 52 L100 116 L120 70 L140 116 L160 52 V170 H80Z"], ["D", "خط مائل", "لتأطير الوجه.", "M80 60 L160 124 V170 H80Z"]].map(([k, t, c, d]) => [S(`${strands(80, 8, 80, 162, "#5d4030", "#8a6049", 16)}<path d="${d}" fill="${BL}"/>`), t, c])
    },
    techniques: {
      cat: "hands", title: "معرض تقنيات التلوين", note: "اخترنا صوراً يشبه شكلها كل تقنية. لا نعرف الخلطة التي استُخدمت فيها.", cls: "fig-heads",
      panels: [
        ["highlights", "هايلايتس كلاسيك", "خصل واضحة من الجذر بالفويل."],
        ["babylights", "بيبي لايتس", "خصل دقيقة كثيرة ومتقاربة."],
        ["balayage", "بلاياج", "رسم حر: جذور داكنة وتفتيح متدرج."],
        ["ombre", "أومبري", "انتقال من غامق لفاتح في كل الشعر."],
        ["rootshadow", "روت شادو", "ظل خفيف على أول 1–3 سم."],
        ["rootmelt", "روت ملت", "ذوبان أطول بين الجذور والأطراف."],
        ["lowlights", "لولايتس", "خصل أغمق تعيد العمق للأشقر."],
        ["reverse", "ريفرس بلاياج", "إضافة ظلال داكنة لأشقر كامل."],
        ["moneypiece", "موني بيس", "تفتيح إطار الوجه. هنا ناعم ومعه أطراف فاتحة."],
        ["global", "أشقر كامل", "لون واحد موحّد، وأعلى صيانة."]
      ].map(([g, t, c]) => [img("head:" + g, `شعر بشكل ${t}`), t, c])
    },
    mistakes: {
      cat: "hands", title: "أخطاء تعرفينها من النظرة الأولى", cls: "fig-heads",
      panels: [["hotroots", "جذور متوهجة", "وُضعت الجذور مبكراً، أو صبغة فاتحة فوق أطراف مصبوغة."], ["banding", "أحزمة وبقع", "تداخل على لون قديم أو تشبيع ناقص."], ["demarcation", "خط فاصل حاد", "بداية أفقية واحدة بلا دمج."]].map(([g, t, c]) => [img("head:" + g, t), t, c])
    },
    time: {
      cat: "safety", title: "مؤقت بودرة السحب",
      html: `<div class="time-gauge" role="img" aria-label="المدة: فحص كل 5 إلى 10 دقائق، مدة شائعة 20 إلى 45 دقيقة، ولا تتجاوز 50 دقيقة"><div class="tg-bar"><span class="tg-a" style="flex:20">0–20 د</span><span class="tg-b" style="flex:25">20–45 د</span><span class="tg-c" style="flex:5"></span><span class="tg-d" style="flex:12">توقّفي</span></div><ul><li><b>كل 5–10 دقائق:</b> امسحي نقطة وافحصي اللون والمطاطية.</li><li><b>20–45 دقيقة:</b> المدى الذي تذكره شركة Schwarzkopf لبودرة BlondMe.</li><li><b>50 دقيقة:</b> الحد الأقصى الذي تذكره Wella لبودرة Blondor.</li><li>إذا لم تصلي للدرجة عند نهاية الوقت: <b>اشطفي</b>، ولا تمدّدي الوقت ولا ترفعي الأوكسجين.</li></ul></div>`
    },
    grey: {
      cat: "hands", title: "قدّري نسبة الشيب قبل الخلط",
      panels: [
        [lock("grey20", "خصلة 20% شيب"), "نحو 20%", "اللون المطلوب غالباً يكفي، مع قليل من الطبيعي."],
        [lock("grey50", "خصلة 50% شيب"), "نحو 50%", "نصف الخلطة من الأساس الطبيعي (.0)."],
        [lock("grey90", "خصلة 90% شيب"), "80% فأكثر", "ثلثان طبيعي وثلث لون، والوقت كاملاً."],
        [lock("greyWrong", "خصلة شيب بتغطية شفافة"), "تغطية فاشلة", "لون انعكاسي وحده: الشيب يلمع كخيوط فاتحة."]
      ]
    },
    ashDose: {
      cat: "basics", title: "الرقم الأول كمية اللون، و‎.11 كمية الأزرق",
      panels: [
        [shaft({ cortex: ["#d58a45", "#b06a2c"], inner: dots([[98, 30], [138, 62], [104, 96], [140, 128], [100, 156]], 7, "#7a5337") + dots([[136, 26], [100, 64], [136, 96], [106, 130]], 7, "#3a6ea5", 'stroke="#fff" stroke-width="1.5"') }), "7.1", "بني، ومعه أزرق عادي."],
        [shaft({ cortex: ["#d58a45", "#b06a2c"], inner: dots([[98, 30], [138, 62], [104, 96], [140, 128], [100, 156]], 7, "#7a5337") + dots([[136, 26], [100, 64], [136, 96], [106, 130], [120, 46], [120, 80], [120, 113], [122, 148]], 7, "#3a6ea5", 'stroke="#fff" stroke-width="1.5"') }), "7.11", "البني نفسه، وأزرق أكثر."],
        [shaft({ cortex: ["#d58a45", "#b06a2c"], inner: dots([[98, 24], [140, 40], [98, 78], [142, 78], [100, 112], [142, 112], [98, 150], [140, 156], [120, 62]], 8, "#6a452d") + dots([[118, 20], [100, 50], [122, 84], [120, 104], [104, 132], [138, 134], [120, 158], [140, 60]], 8, "#3a6ea5", 'stroke="#fff" stroke-width="1.5"') }), "6.11", "بني وأزرق أكثر، فالنتيجة أغمق."],
        [shaft({ cortex: ["#d58a45", "#b06a2c"], inner: dots([[100, 44], [138, 104]], 5.5, "#9a7350") + dots([[136, 34], [102, 84], [134, 74], [108, 138]], 5.5, "#3a6ea5", 'stroke="#fff" stroke-width="1.5"') }), "8.11", "لون قليل. لا يكفي لبرتقالي قوي."]
      ],
      note: "عدد النقاط للشرح فقط. الشركات لا تنشر الكميات الحقيقية."
    },
    ashLight: {
      cat: "basics", title: "ماذا يفعل الأزرق بالضوء؟",
      panels: [
        [lightBars("#d0641d", "#3a6ea5", "#876955", [92, 46, 18], [36, 30, 16]), "برتقالي + أزرق = بني", "الأزرق أخذ معظم الضوء الأحمر. تقاربت الأعمدة، فصار اللون هادئاً."],
        [lightBars("#ecbb3f", "#3a6ea5", "#acbf72", [96, 80, 24], [42, 62, 20]), "أصفر + أزرق = أخضر", "أخذ الأحمر أيضاً، لكن الأصفر فيه أخضر كثير. صار الأخضر هو الأعلى."],
        [lightBars("#ecbb3f", "#7a52a4", "#d3bf9d", [96, 80, 24], [58, 50, 23]), "أصفر + بنفسجي = بيج", "البنفسجي يأخذ من الأحمر والأخضر معاً، فيهدأ الأصفر ولا يسبق الأخضر."]
      ],
      note: "الإطار المنقّط: الضوء قبل الرنساج. العمود الملوّن: بعده. الأطوال للشرح، وليست قياساً."
    },
    ash611: {
      cat: "basics", title: "6.11 فوق كل مرحلة سحب", cls: "fig-pairs",
      panels: [
        [`<div class="pair">${lock("ut5", "خصلة بلون أحمر برتقالي")}<i style="background:#41607f"></i>${lock("ash6_5", "الخصلة نفسها بعد 6.11")}</div>`, "درجة 5: أحمر برتقالي", "يغمق قليلاً، ويبقى دافئاً."],
        [`<div class="pair">${lock("ut6", "خصلة بلون برتقالي")}<i style="background:#41607f"></i>${lock("ash6_6", "الخصلة نفسها بعد 6.11")}</div>`, "درجة 6: برتقالي ✓", "الأنسب: بني بارد."],
        [`<div class="pair">${lock("ut7", "خصلة بلون برتقالي أصفر")}<i style="background:#41607f"></i>${lock("ash6_7", "الخصلة نفسها بعد 6.11")}</div>`, "درجة 7: برتقالي أصفر", "بارد وأغمق، مع خضرة خفيفة."],
        [`<div class="pair bad">${lock("ut8", "خصلة بلون أصفر")}<i style="background:#41607f"></i>${lock("ash6_8", "الخصلة نفسها بعد 6.11")}</div>`, "درجة 8: أصفر", "غامق ومطفأ، ويميل إلى الأخضر."],
        [`<div class="pair bad">${lock("ut9", "خصلة بلون أصفر فاتح")}<i style="background:#41607f"></i>${lock("ash6_9", "الخصلة نفسها بعد 6.11")}</div>`, "درجة 9: أصفر فاتح", "باهت، ويبهت بسرعة. يحتاج تعبئة."]
      ],
      note: "الألوان محسوبة من قواعد المختبر، وليست صور شعر مصبوغ. أساس الرمادي هنا أزرق."
    },
    ash711: {
      cat: "basics", title: "7.11 فوق كل مرحلة سحب", cls: "fig-pairs",
      panels: [
        [`<div class="pair">${lock("ut5", "خصلة بلون أحمر برتقالي")}<i style="background:#41607f"></i>${lock("ash7_5", "الخصلة نفسها بعد 7.11")}</div>`, "درجة 5: أحمر برتقالي", "أثر ضعيف."],
        [`<div class="pair">${lock("ut6", "خصلة بلون برتقالي")}<i style="background:#41607f"></i>${lock("ash7_6", "الخصلة نفسها بعد 7.11")}</div>`, "درجة 6: برتقالي", "يخف البرتقالي، ولا يختفي."],
        [`<div class="pair">${lock("ut7", "خصلة بلون برتقالي أصفر")}<i style="background:#41607f"></i>${lock("ash7_7", "الخصلة نفسها بعد 7.11")}</div>`, "درجة 7: برتقالي أصفر ✓", "الأنسب: بارد، مع خضرة خفيفة محتملة."],
        [`<div class="pair bad">${lock("ut8", "خصلة بلون أصفر")}<i style="background:#41607f"></i>${lock("ash7_8", "الخصلة نفسها بعد 7.11")}</div>`, "درجة 8: أصفر", "أغمق، ويميل إلى الأخضر."],
        [`<div class="pair bad">${lock("ut9", "خصلة بلون أصفر فاتح")}<i style="background:#41607f"></i>${lock("ash7_9", "الخصلة نفسها بعد 7.11")}</div>`, "درجة 9: أصفر فاتح", "رمادي مخضر."]
      ],
      note: "الألوان محسوبة من قواعد المختبر، وليست صور شعر مصبوغ. أساس الرمادي هنا أزرق."
    },
    ash811: {
      cat: "basics", title: "8.11 فوق كل مرحلة سحب", cls: "fig-pairs",
      panels: [
        [`<div class="pair">${lock("ut5", "خصلة بلون أحمر برتقالي")}<i style="background:#41607f"></i>${lock("ash8_5", "الخصلة نفسها بعد 8.11")}</div>`, "درجة 5: أحمر برتقالي", "شبه لا شيء. الرنساج لا يفتّح."],
        [`<div class="pair">${lock("ut6", "خصلة بلون برتقالي")}<i style="background:#41607f"></i>${lock("ash8_6", "الخصلة نفسها بعد 8.11")}</div>`, "درجة 6: برتقالي", "أثر ضعيف، ويبقى برتقالياً."],
        [`<div class="pair">${lock("ut7", "خصلة بلون برتقالي أصفر")}<i style="background:#41607f"></i>${lock("ash8_7", "الخصلة نفسها بعد 8.11")}</div>`, "درجة 7: برتقالي أصفر", "يخف الدفء قليلاً."],
        [`<div class="pair bad">${lock("ut8", "خصلة بلون أصفر")}<i style="background:#41607f"></i>${lock("ash8_8", "الخصلة نفسها بعد 8.11")}</div>`, "درجة 8: أصفر", "أخضر! هذا هو الفخ."],
        [`<div class="pair bad">${lock("ut9", "خصلة بلون أصفر فاتح")}<i style="background:#41607f"></i>${lock("ash8_9", "الخصلة نفسها بعد 8.11")}</div>`, "درجة 9: أصفر فاتح", "رمادي مخضر."]
      ],
      note: "الألوان محسوبة من قواعد المختبر، وليست صور شعر مصبوغ. أساس الرمادي هنا أزرق."
    },
    hennaTypes: {
      cat: "safety", title: "ثلاث علب مكتوب عليها «حناء»",
      panels: [
        [shaft({ open: 0.15, inner: granules(26, "#2a1712", "h1"), outer: dots([[80, 20], [84, 52], [80, 84], [84, 118], [80, 150], [158, 34], [160, 68], [156, 102], [160, 136], [157, 166]], 6, "#d8662a", 'stroke="#fff" stroke-width="1.4"') + ok(24, 22) }), "طبيعية: ورق النبات فقط", "البرتقالي يلتصق بالشعرة. عنيد، لكنه بلا معادن."],
        [shaft({ open: 0.3, inner: granules(26, "#2a1712", "h1"), outer: [[78, 24], [82, 66], [78, 110], [82, 150], [152, 40], [156, 84], [152, 128]].map(([x, y]) => `<rect x="${x}" y="${y}" width="13" height="13" rx="2" fill="#6f7f8c" stroke="#fff" stroke-width="1.4"/>`).join("") + '<path d="M196 60 q8 -10 0 -20 q-8 -10 0 -20 M212 66 q8 -10 0 -20 q-8 -10 0 -20" stroke="#b23b3b" stroke-width="3.4" fill="none" stroke-linecap="round"/>' + no(24, 22) }), "مركّبة: فيها معادن", "مع الأوكسجين: حرارة شديدة، ولون غريب، وتقطّع."],
        [S(`<rect y="92" width="240" height="88" fill="${SKIN}"/><path d="M0 92 H240" stroke="${SKIN2}" stroke-width="4"/><ellipse cx="120" cy="120" rx="62" ry="20" fill="#c8504a" opacity=".55"/>${dots([[86, 116], [104, 126], [122, 114], [140, 127], [156, 117]], 6, "#b23b3b", 'stroke="#fff" stroke-width="1.4"')}<path d="M84 74 q18 -34 36 0 t36 0" stroke="#17110f" stroke-width="7" fill="none" stroke-linecap="round"/>${no(24, 22)}`), "سوداء: فيها PPD غالباً", "حساسية: احمرار وتورم وفقاعات. وقد تمنعك من الصبغة لاحقاً."]
      ],
      note: "رسم للشرح. المربعات الرمادية هي الأملاح المعدنية."
    },
    keratinSteps: {
      cat: "safety", title: "الكيراتين: طبقة، وحرارة، وبخار",
      panels: [
        [shaft({ open: 0.2, outer: '<path d="M54 0 Q46 90 54 180 M186 0 Q194 90 186 180" stroke="#8fc3c9" stroke-width="12" fill="none" opacity=".9"/>' + num(20, 18, 1) }), "طبقة من الخارج", "المنتج يغطي الشعرة، فتدخل الصبغة بشكل مختلف."],
        [S(`<rect x="100" y="0" width="40" height="180" fill="#7d4f3b"/><path d="M110 0 V180 M120 0 V180 M130 0 V180" stroke="#fff" stroke-opacity=".18" stroke-width="2"/><rect x="42" y="92" width="58" height="30" rx="6" fill="#4b4f57"/><rect x="140" y="92" width="58" height="30" rx="6" fill="#4b4f57"/><rect x="92" y="96" width="8" height="22" fill="${GOLD}"/><rect x="140" y="96" width="8" height="22" fill="${GOLD}"/><path d="M66 80 q9 -12 0 -24 q-9 -12 0 -24 M86 80 q9 -12 0 -24 q-9 -12 0 -24 M158 80 q9 -12 0 -24 q-9 -12 0 -24 M178 80 q9 -12 0 -24 q-9 -12 0 -24" stroke="#b23b3b" stroke-width="3.4" fill="none" stroke-linecap="round"/>${num(20, 18, 2)}`), "المكواة تطلق بخاراً", "قد يكون فيه فورمالديهايد. نافذة مفتوحة وشفاط."],
        [S(`<rect x="44" y="50" width="46" height="92" rx="8" fill="#a8324a"/><rect x="56" y="32" width="22" height="20" rx="3" fill="${INK}"/><rect x="150" y="50" width="46" height="92" rx="8" fill="#8fc3c9"/><rect x="162" y="32" width="22" height="20" rx="3" fill="${INK}"/><text x="67" y="106" text-anchor="middle" font-size="26" font-weight="800" fill="#fff">1</text><text x="173" y="106" text-anchor="middle" font-size="26" font-weight="800" fill="#24444a">2</text>${arrow(100, 96, 140, 96, INK, 3.4)}${ok(120, 158)}`), "الترتيب الأسهل", "1 اللون، ثم 2 الكيراتين. العكس يحتاج انتظاراً."]
      ]
    },
    eyeWash: {
      cat: "safety", title: "خلطة في العين: ماء، ثم طبيب",
      panels: [
        [S(`<path d="M30 26 H112 Q128 26 128 44" fill="none" stroke="#8b949c" stroke-width="13" stroke-linecap="round"/><path d="M118 54 V96 M128 54 V100 M138 54 V96" stroke="#5b9bd5" stroke-width="5" stroke-linecap="round"/><path d="M58 128 Q120 78 182 128 Q120 170 58 128Z" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="120" cy="126" r="19" fill="#7a5337"/><circle cx="120" cy="126" r="8" fill="${INK}"/><path d="M150 146 q22 10 40 26 M92 148 q-14 12 -26 24" stroke="#5b9bd5" stroke-width="4" fill="none" stroke-linecap="round"/><text x="196" y="58" text-anchor="middle" font-size="24" font-weight="800" fill="${INK}">20</text><text x="196" y="78" text-anchor="middle" font-size="13" font-weight="700" fill="${INK}">دقيقة</text>${num(24, 60, 1, RED)}`), "ماء جارٍ فوراً", "فاتر، 20 دقيقة. افتحي الجفنين بإصبعين نظيفين."],
        [S(`<path d="M44 104 Q120 44 196 104 Q120 156 44 104Z" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="120" cy="101" r="23" fill="#7a5337"/><circle cx="120" cy="101" r="10" fill="${INK}"/><path d="M150 60 a26 26 0 0 1 44 -20 q-10 26 -44 20Z" fill="#cfe6f7" stroke="#5b9bd5" stroke-width="3"/>${arrow(136, 84, 156, 64, "#5b9bd5", 3)}${num(24, 22, 2, RED)}`), "انزعي العدسات", "في أسرع وقت. العدسة تحبس المادة فوق العين. ولا تفركي."],
        [S(`<rect x="34" y="42" width="98" height="98" rx="18" fill="${GRN}"/><path d="M83 60 V122 M52 91 H114" stroke="#fff" stroke-width="19"/><rect x="156" y="66" width="46" height="74" rx="6" fill="#e8e1c8" stroke="${INK}" stroke-width="2"/><rect x="168" y="50" width="22" height="18" fill="${INK}"/><path d="M164 92 H194 M164 104 H194 M164 116 H184" stroke="${INK}" stroke-width="2.4"/>${num(24, 22, 3, RED)}`), "إلى الطوارئ", "حتى لو خفّ الألم. وخذي العلبة أو صورتها معك."]
      ]
    },
    decide: {
      cat: "start", title: "من لون إلى لون: أي طريق؟", cls: "fig-pairs",
      panels: [
        [`<div class="pair">${lock("lv7", "خصلة درجة 7")}<i style="background:#7a4e5d"></i>${lock("lv5", "خصلة درجة 5")}</div>`, "7 إلى 5: أغمق", "صبغة فقط."],
        [`<div class="pair">${lock("lv5", "خصلة بكر درجة 5")}<i style="background:#b88a55"></i>${lock("lv6", "خصلة درجة 6")}</div>`, "بكر 5 إلى 6: أفتح قليلاً", "صبغة دائمة مع 20 Vol."],
        [`<div class="pair">${lock("lv4", "خصلة بكر درجة 4")}<i style="background:#ecbb3f"></i>${lock("lv9", "خصلة درجة 9")}</div>`, "بكر 4 إلى 9: أفتح كثيراً", "سحب، ثم رنساج."],
        [`<div class="pair bad">${lock("lv4", "خصلة مصبوغة درجة 4")}<i style="background:#b23b3b"></i>${lock("lv7", "خصلة درجة 7")}</div>`, "مصبوغ 4 إلى 7", "الصبغة لا تكفي! نخرج اللون القديم أولاً."]
      ]
    },
    mixMath: {
      cat: "hands", title: "نصف ونصف: أين يصل الناتج؟",
      panels: [
        [mixPic("#946441", "6.0", "#d0a869", "8.0", "#b78a56", "7.0"), "درجتان", "15 غ + 15 غ. الناتج في الوسط تقريباً."],
        [mixPic("#b78a56", "7.0", "#c98a35", "7.3", "#c08a46", "7.03"), "انعكاسان", "الدرجة نفسها، والذهبي أخف من 7.3 وحدها."],
        [mixPic("#cfe0f3", "20", "#e8f0f8", "10", "#dbe8f5", "15 Vol", INK), "أوكسجينان", "من الشركة نفسها. القوة في الوسط."]
      ]
    },
    phScale: {
      cat: "basics", title: "الحموضة: ما يفتح الباب وما يغلقه",
      panels: [
        [S(`<defs><linearGradient id="phg"><stop offset="0" stop-color="#d9483b"/><stop offset=".35" stop-color="#f0b63c"/><stop offset=".5" stop-color="#7fb069"/><stop offset=".75" stop-color="#4a7fb0"/><stop offset="1" stop-color="#5b3f86"/></linearGradient></defs><rect x="16" y="78" width="208" height="26" rx="13" fill="url(#phg)"/>${[[16, "0"], [97, "5.5"], [120, "7"], [165, "10"], [224, "14"]].map(([x, t]) => `<text x="${Math.min(212, Math.max(24, x))}" y="126" text-anchor="middle" font-size="14" font-weight="800" fill="${INK}">${t}</text>`).join("")}<path d="M97 74 V56 M165 74 V56" stroke="${INK}" stroke-width="2.4"/><text x="88" y="46" text-anchor="middle" font-size="14" font-weight="700" fill="${INK}">الفروة</text><text x="172" y="46" text-anchor="middle" font-size="14" font-weight="700" fill="${INK}">خلطة السحب</text><text x="36" y="156" text-anchor="middle" font-size="14" font-weight="700" fill="#a8322a">حمضي</text><text x="204" y="156" text-anchor="middle" font-size="14" font-weight="700" fill="#5b3f86">قلوي</text>`), "المقياس من 0 إلى 14", "الوسط 7 مثل الماء. الفروة قريبة من 5.5، وخلطة السحب نحو 10."],
        [shaft({ open: 0.95, inner: granules(22, "#2a1712", "ph1") }) , "مع منتج قلوي", "الحراشف مرفوعة. الباب مفتوح، والشعر خشن."],
        [shaft({ open: 0.05, inner: granules(22, "#2a1712", "ph1") }), "بعد بلسم حمضي", "الحراشف هابطة. الباب مغلق، والشعر أملس ولامع."]
      ],
      note: "رسم للشرح. رقم خلطة السحب يختلف من منتج لآخر."
    },
    greying: {
      cat: "basics", title: "لماذا تخرج الشعرة بيضاء؟",
      panels: [[9, "#4a2f22", "مصنع اللون يعمل", "خلايا كثيرة تملأ الشعرة بالحبيبات، فتخرج ملونة."], [3, "#a08d7e", "المصنع يضعف", "خلايا أقل مع العمر، فاللون أفتح."], [0, "#f3f0ea", "المصنع توقف", "لا حبيبات: الشعرة بيضاء، وبلا لون مخفي."]].map(([n, c, t, cap]) => [
        S(`<rect y="70" width="240" height="110" fill="${SKIN}"/><path d="M0 70 H240" stroke="${SKIN2}" stroke-width="4"/><path d="M96 70 Q92 128 84 146 Q88 172 120 172 Q152 172 156 146 Q148 128 144 70Z" fill="${SKIN2}"/><path d="M106 0 H134 V120 Q146 134 142 150 Q138 164 120 164 Q102 164 98 150 Q94 134 106 120Z" fill="${c}" stroke="${INK}" stroke-opacity=".45" stroke-width="1.6"/>${dots([[106, 150], [114, 156], [122, 158], [130, 154], [136, 147], [110, 141], [119, 147], [128, 143], [120, 135]].slice(0, n), 4.6, "#1d100b", 'stroke="#e9b872" stroke-width="1.5"')}${dots([[112, 112], [126, 96], [114, 80], [127, 62], [113, 46], [126, 30], [114, 14], [120, 104], [121, 38]].slice(0, n), 2.8, "#1d100b")}`), t, cap]),
      note: "النقاط داخل الجذر هي الخلايا التي تصنع اللون."
    },
    scalpCheck: {
      cat: "safety", title: "الفروة: أبدأ أم أؤجل؟",
      panels: [
        ["", ok(120, 34), "سليمة: نكمل", "لون واحد، بلا ألم ولا جروح."],
        ['<ellipse cx="120" cy="122" rx="78" ry="26" fill="#c8504a" opacity=".5"/>' + dots([[84, 116], [120, 128], [156, 118], [138, 108]], 5, "#a8322a", 'stroke="#fff" stroke-width="1.2"'), no(120, 34), "احمرار أو بثور: نؤجل", "انتظري حتى تهدأ تماماً، أو اسألي طبيباً."],
        ['<path d="M76 116 l16 8 l-5 9 l18 5 M144 110 l14 9 l-8 7 l18 7" stroke="#a8322a" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M106 146 l12 -5 l8 6 l-10 6Z M170 146 l11 -5 l7 6 l-9 5Z M56 140 l10 -4 l7 5 l-9 5Z" fill="#fff" stroke="#c9a58d" stroke-width="1.4"/>', no(120, 34), "جروح أو قشور: لا نبدأ", "الخلطة تحرق الجلد المفتوح. طبيب أولاً."]
      ].map(([mark, sign, t, c]) => [S(`<rect y="78" width="240" height="102" fill="${SKIN}"/><path d="M0 78 H240" stroke="${SKIN2}" stroke-width="4"/>${mark}${[14, 40, 66, 174, 200, 226].map((x) => `<path d="M${x} 92 Q${x + (x < 120 ? -10 : 10)} 46 ${x + (x < 120 ? -22 : 22)} 0" stroke="#4a2f22" stroke-width="6" fill="none" stroke-linecap="round"/>`).join("")}${sign}`), t, c]),
      note: "نفتح الشعر خطاً رفيعاً، وننظر إلى الجلد بين الجهتين."
    },
    tonerWatch: {
      cat: "hands", title: "الرنساج: متى أشطف؟",
      panels: [
        [lock("toneYellow", "خصلة صفراء"), "ما زال أصفر", "انتظري، وافحصي بعد 3 دقائق."],
        [lock("toneYellowFix", "خصلة بيج هادئة"), "بيج هادئ: الآن!", "اشطفي فوراً، حتى لو بقي وقت."],
        [lock("overtone", "خصلة أطرافها رمادية بنفسجية"), "الأطراف رمادية", "تأخرنا على الأطراف المسامية. ضعيها آخراً."]
      ]
    },
    zones: {
      cat: "hands", title: "رأس واحد، وثلاث خطط",
      cls: "fig-side", wide: `<div class="zone-photo">${img("look:#3c2a22.#6b4731.#dcc08a.#e9e6e1.0.0", "شعر من الخلف: جذور غامقة ومنتصف بني وأطراف شقراء")}<b style="top:14%">1</b><b style="top:46%">2</b><b style="top:80%">3</b></div>`,
      legend: [["1", "الجذور: جديدة وقوية", "درجة 4، وبكر. بودرة هادئة، وفي الدور الأخير، لأن الرأس دافئ."], ["2", "الوسط: مصبوغ وغامق", "عليه لون قديم. بودرة هنا أولاً، لأنه الأبطأ."], ["3", "الأطراف: مسحوبة وضعيفة", "درجة 9. لا بودرة. بلسم وورقة تحميها، ثم رنساج فقط."]]
    },
    meetLine: {
      cat: "hands", title: "خط الالتقاء: أين أتوقف؟",
      panels: [
        [104, 0, "صحيح: نترك 2–3 ملم", "الخلطة تنتفخ وحدها نحو القديم.", 1],
        [146, 1, "خطأ: لمست القديم", "سحب فوق سحب. الشعرة تنقطع هنا.", 0],
        [66, 0, "خطأ: بعيد جداً", "يبقى خط غامق واضح بين اللونين.", 0]
      ].map(([h, brk, t, c, good]) => [S(`<g>${[84, 104, 124, 144].map((x) => `<rect x="${x}" y="0" width="14" height="116" fill="#4a2f22"/><rect x="${x}" y="116" width="14" height="${brk ? 22 : 64}" fill="#e6cd96"/>${brk ? `<path d="M${x} 138 l5 7 l4 -5 l5 6" stroke="#a8322a" stroke-width="2.4" fill="none"/><rect x="${x + 3}" y="154" width="14" height="26" fill="#e6cd96" transform="rotate(8 ${x + 8} 160)"/>` : ""}`).join("")}</g><rect x="74" y="8" width="96" height="${h - 8}" rx="12" fill="#dfe9f7" fill-opacity=".9" stroke="#8fa9cc" stroke-width="2"/><path d="M60 116 H184" stroke="${RED}" stroke-width="2.4" stroke-dasharray="6 5"/><text x="206" y="66" text-anchor="middle" font-size="14" font-weight="700" fill="${INK}">جديد</text><text x="206" y="156" text-anchor="middle" font-size="14" font-weight="700" fill="${INK}">قديم</text>${good ? ok(24, 22) : no(24, 22)}`), t, c]),
      note: "الأزرق الفاتح هو خلطة السحب. الخط الأحمر المتقطع هو خط الالتقاء."
    },
    nineCase: {
      cat: "hands", title: "الحالة نفسها، وثلاث نهايات", cls: "fig-heads",
      panels: [
        [img("look:#3c2a22.#a98452.#e2c98f.#e9e6e1.0.0", "جذور بني غامق وأطوال شقراء قديمة"), "الآن", "جذور غامقة، وشقار قديم مائل للأصفر."],
        [img("head:rootmelt", "أشقر بجذور ناعمة"), "الطريق 1: تجديد الخصل", "الخط اختفى، والجذور ناعمة."],
        [img("look:#dcc79c.#e2d0aa.#e8dabb.#e9e6e1.0.0", "أشقر كامل"), "الطريق 2: أشقر كامل", "الأصعب. جلستان أو أكثر."],
        [img("look:#4b3124.#5a3b2a.#664430.#e9e6e1.0.0", "بني دافئ"), "الطريق 3: عودة إلى البني", "بلا سحب. تعبئة، ثم بني."]
      ]
    },
    blackOut: {
      cat: "hands", title: "الخروج من الأسود: على مراحل",
      panels: [
        [lock("lv1", "خصلة سوداء"), "1. أسود متراكم", "طبقات صبغة فوق بعضها."],
        [lock("ut5", "خصلة حمراء برتقالية"), "2. بعد مزيل اللون", "دافئ ومائل للأحمر. هذا طبيعي."],
        [lock("ut7", "خصلة برتقالية صفراء"), "3. بعد سحب هادئ", "نتوقف عند 6 أو 7 اليوم."],
        [lock("toneOrangeFix", "خصلة بني فاتح هادئ"), "4. بعد الرنساج", "لون جميل تخرج به من أول جلسة."]
      ]
    },
    wipeCheck: {
      cat: "hands", title: "امسحي نقطة وانظري: أكمل أم أشطف؟",
      panels: [["ut5", "أحمر برتقالي", "أكملي، إذا كانت الشعرة ترجع والوقت لم ينتهِ.", 0], ["ut7", "برتقالي أصفر", "الهدف 7؟ اشطفي. الهدف 9؟ أكملي.", 0], ["ut9", "أصفر فاتح", "الهدف 9؟ اشطفي الآن، ثم الرنساج.", 0], ["ut10", "أصفر شاحب جداً", "توقفي دائماً. بعده تتلف الشعرة، ولا تصير بيضاء.", 0]].map(([l, t, c]) => [lock(l, "خصلة لونها " + t), t, c])
    },
    dyeOnDyed: {
      cat: "start", title: "صبغة 9 فوق شعر مصبوغ بني", cls: "fig-heads",
      panels: [
        [img("look:#70492f.#523829.#523829.#e9e6e1.0.0", "جذور طبيعية وأطوال مصبوغة بني"), "قبل", "الجذور طبيعية 5. والأطوال مصبوغة 4."],
        [img("look:#c48a4a.#543a2b.#523829.#e9e6e1.0.0", "جذور فاتحة وأطوال بنية"), "بعد صبغة 9", "الجذور فتحت وحدها. والأطوال بقيت بنية!"]
      ]
    },
    twoBowls: {
      cat: "hands", title: "وعاءان على خصلة واحدة",
      panels: [
        [S(`${bowl2(120, "#8a6a48")}<rect x="96" y="6" width="48" height="46" rx="6" fill="#8a6a48"/><rect x="96" y="52" width="48" height="46" fill="#efe0b4"/>${num(172, 30, 1)}`), "1. وعاء الجذور", "أغمق بدرجة أو درجتين، على أول 3–5 سم."],
        [S(`${bowl2(120, "#e3d2ac")}<rect x="96" y="6" width="48" height="40" rx="6" fill="#8a6a48"/><rect x="96" y="46" width="48" height="52" fill="#e3d2ac"/>${num(172, 72, 2)}`), "2. وعاء الأطوال", "بدرجة الشعر نفسها. والأطراف آخراً."],
        [S(`<defs><linearGradient id="tb" x1="0" y1="0" x2="0" y2="1"><stop offset=".22" stop-color="#8a6a48"/><stop offset=".62" stop-color="#e3d2ac"/></linearGradient></defs><rect x="82" y="8" width="64" height="164" rx="8" fill="url(#tb)"/><g fill="${INK}"><rect x="66" y="62" width="100" height="11" rx="4"/>${Array.from({ length: 11 }, (_, i) => `<rect x="${69 + i * 9}" y="70" width="4" height="26" rx="2"/>`).join("")}</g>${arrow(190, 62, 190, 116, PLUM, 3.4)}${ok(24, 22)}`), "3. مشّطي الحد", "المشط يذيب اللونين، فلا يظهر خط."]
      ]
    },
    foilMap: {
      cat: "hands", title: "أين أضع الأوراق؟ الرأس من فوق",
      panels: [
        [headTop('<path d="M78 74 L162 74 L120 150Z" fill="#e6cd96" fill-opacity=".85" stroke="#fff" stroke-width="3"/>'), "1. المثلث", "من الصدغين إلى قمة الرأس. الباقي مثبّت بعيداً."],
        [headTop([[138, 22, 1], [120, 44, 2], [102, 66, 3], [84, 84, 4]].map(([y, w, n]) => `<rect x="${120 - w / 2}" y="${y - 7}" width="${w}" height="13" rx="3" fill="#dfe5ea" stroke="#8b949c" stroke-width="1.5"/>${num(120, y, n)}`).join("") + arrow(196, 138, 196, 78, PLUM, 3.2)), "2. من القمة إلى الأمام", "ورقة، ثم شعر متروك، ثم ورقة."],
        [headTop('<rect x="62" y="44" width="26" height="13" rx="3" fill="#dfe5ea" stroke="#8b949c" stroke-width="1.5" transform="rotate(-38 75 50)"/><rect x="152" y="44" width="26" height="13" rx="3" fill="#dfe5ea" stroke="#8b949c" stroke-width="1.5" transform="rotate(38 165 50)"/><rect x="106" y="30" width="28" height="13" rx="3" fill="#dfe5ea" stroke="#8b949c" stroke-width="1.5"/>'), "3. خط الوجه آخراً", "شعره رفيع، ويفتح أسرع."]
      ],
      note: "الوجه إلى الأعلى في الرسم، والرقبة إلى الأسفل."
    },
    filling: {
      cat: "hands", title: "لماذا نعبّئ قبل التغميق؟",
      panels: [
        [lock("fill1", "خصلة بلاتينية فارغة"), "1. شعر فارغ", "بلاتيني فقد أصباغه الدافئة."],
        [lock("fill2", "خصلة بتعبئة نحاسية"), "2. تعبئة دافئة", "ذهبي أو نحاسي حسب الهدف."],
        [lock("fill3", "خصلة بنية غنية"), "3. البني المطلوب", "لون غني يثبت أكثر."],
        [lock("fillBad", "خصلة بنية مخضرّة باهتة"), "بدون تعبئة", "أخضر باهت يبهت بسرعة."]
      ]
    },
    health: {
      cat: "exam", title: "شكل الشعر يخبرك قبل الاختبار",
      panels: [
        [lock("healthy", "خصلة سليمة لامعة"), "سليم", "لمعان متصل وحركة واحدة."],
        [lock("porous", "شعر جاف متشابك"), "جاف وغالباً مسامي", "انتفاش وضوء متكسر، والأطراف أفتح."],
        [img("photo:flyaway", "شعيرات متطايرة عن قرب"), "شعيرات متطايرة", "علامة جفاف أو كهرباء. افحصي المسامية قبل الخلط."],
        [lock("gummy", "خصلة شديدة التلف"), "رسم: منهك", "خيوط متفرقة رخوة: للعلاج فقط."]
      ]
    },
    emergency: {
      cat: "safety", title: "حرقان قوي أثناء السحب؟ أول 20 دقيقة تفرق",
      panels: [
        [S(`<circle cx="120" cy="86" r="58" fill="${RED}"/><rect x="82" y="72" width="76" height="28" rx="4" fill="#fff"/>${num(24, 22, 1, RED)}`), "أوقفي فوراً", "اللسعة القوية أو الألم ليس «طبيعياً». أزيلي الفويل والخلطة، ولا تنتظري الدرجة."],
        [S(`<path d="M30 30 H112 Q128 30 128 48" fill="none" stroke="#8b949c" stroke-width="13" stroke-linecap="round"/><path d="M118 58 V96 M128 58 V104 M138 58 V96" stroke="#5b9bd5" stroke-width="5" stroke-linecap="round"/><path d="M60 160 Q64 112 128 112 Q192 112 196 160Z" fill="#5d4030"/><path d="M50 160 H206" stroke="${SKIN2}" stroke-width="12" stroke-linecap="round"/><text x="196" y="58" text-anchor="middle" font-size="26" font-weight="800" fill="${BLU}">20</text>${num(24, 160, 2, RED)}`), "ماء فاتر يميل للبرودة 20 دقيقة", "جارٍ ومستمر، مع فتح الشعر بالأصابع ليصل الماء للفروة."],
        [S(`<rect x="60" y="54" width="42" height="84" rx="7" fill="#e8e1c8" stroke="${INK}" stroke-width="2"/><rect x="70" y="36" width="22" height="20" fill="${INK}"/><path d="M134 138 L142 76 H184 L192 138Z" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M36 156 L204 34" stroke="${RED}" stroke-width="9" stroke-linecap="round"/>${num(24, 22, 3, RED)}`), "لا خل ولا بيكربونات", "لا «تعادلي» المادة على الجلد، ولا ثلج ولا زيوت ولا كريمات قبل الشطف."],
        [S(`<rect x="62" y="28" width="116" height="116" rx="20" fill="${GRN}"/><path d="M120 50 V122 M84 86 H156" stroke="#fff" stroke-width="22"/>${num(24, 22, 4, RED)}`), "طبيب", "فقاعات أو جرح أو ألم مستمر أو بقعة بيضاء أو داكنة: طبيب في اليوم نفسه. الحرق قد يتعمّق لاحقاً."]
      ]
    }
  };
  const TITLES_CAT = { start: "ابدئي من هنا", basics: "علم الشعر واللون", exam: "الفحص والتشخيص", hands: "الأدوات والتطبيق", safety: "السلامة والطوارئ" };

  /* سطر المصدر: يُحسب من صور اللوحة نفسها */
  function sourceLine(html) {
    const specs = [...new Set((html.match(/data-gen="[^"]+"/g) || []).map((m) => m.slice(10, -1)))];
    if (!specs.length) return "";
    const real = [...new Set(specs.map((x) => PHOTOS.map[x]).filter(Boolean))];
    const tinted = specs.some((x) => !PHOTOS.map[x] && !x.startsWith("sem:") && x !== "lock:gummy");
    const groups = {};
    real.map((k) => PHOTOS.credits[k]).forEach((c) => { const g = (groups[c.license] = groups[c.license] || {}); g[c.by] = g[c.by] || c.url; });
    const by = Object.entries(groups).map(([lic, who]) => Object.entries(who).map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener" dir="ltr">${n}</a>`).join("، ") + ` — <bdi>${lic}</bdi>`);
    return `<p class="fig-source">${tinted ? (real.length ? "بعض الصور لوّناها للشرح. " : "صورة شعر حقيقية، واللون معدّل للشرح. ") : ""}${by.length ? "تصوير: " + by.join(" · ") : ""}</p>`;
  }

  /* عدد الأعمدة حسب عدد الصور: واسع / متوسط / موبايل. الصف الناقص يتوسّط. */
  const COLS = { 2: [2, 2, 1], 3: [3, 3, 1], 4: [4, 2, 1], 5: [5, 3, 1], 6: [3, 3, 1], 8: [8, 4, 4], 10: [5, 5, 2] };
  function gridVars(n, cls) {
    let [a, b, c] = COLS[n] || [4, 3, 2];
    if (cls === "fig-heads" || cls === "fig-tools") c = 2;
    if (cls === "fig-strip" && n === 10) { a = 10; b = 5; c = 5; }
    return `--c:${a};--cm:${b};--cs:${c}`;
  }

  function figure(id) {
    const f = FIGS[id];
    if (!f) { console.warn("figure not found:", id); return ""; }
    let body;
    if (f.html) body = f.html;
    else if (f.wide) body = `<div class="fig-wide" data-zoom tabindex="0" role="button" aria-label="تكبير: ${f.title}">${f.wide}</div><ol class="fig-legend">${f.legend.map(([n, t, d]) => `<li><b>${n}</b><div><strong>${t}</strong><span>${d}</span></div></li>`).join("")}</ol>`;
    else body = `<div class="fig-grid ${f.cls || ""}" style="${gridVars(f.panels.length, f.cls)}">${f.panels.map(([art, t, c]) => `<div class="fig-panel"><div class="fig-art" data-zoom tabindex="0" role="button" aria-label="تكبير: ${t}">${art}</div><strong>${t}</strong>${c ? `<span>${c}</span>` : ""}</div>`).join("")}</div>`;
    return `<figure class="fig${f.wide && f.cls ? " " + f.cls : ""}" id="fig-${id}"><figcaption>${f.title}</figcaption>${body}${f.note ? `<p class="fig-note">${f.note}</p>` : ""}${sourceLine(body)}</figure>`;
  }

  window.VISUALS = { draw: { headSide }, photos: PHOTOS, colors: { LV, UT }, figure, hydrate, paintAll, generate, ids: Object.keys(FIGS), meta: FIGS, categories: TITLES_CAT };
})();
