/* =============================================================================
   main.js — application entry point. Wires data, theme, language, the story
   DOM, the timeline rail and the scrollytelling visualization lifecycle.
   ========================================================================== */

import { I18n } from "./modules/i18n.js";
import { Theme } from "./modules/theme.js";
import { StoryDOM } from "./modules/dom.js";
import { TimelineRail } from "./modules/timeline.js";
import { createViz, heroConstellation } from "./modules/charts.js";
import { TIMELINE, SKILLS, PUBLICATIONS } from "./data/config.js";
import { $, $$, rafThrottle, clamp } from "./modules/utils.js";

(async function bootstrap() {
  const url = new URLSearchParams(location.search);
  const theme = new Theme();
  if (url.get("theme")) theme.set(url.get("theme"));
  const i18n = await new I18n().load();
  if (url.get("lang")) i18n.lang = url.get("lang"); // applied before first build

  /* Build story from Markdown + config */
  const story = new StoryDOM($("#story"), i18n).build();

  /* Enable entrance choreography only once the DOM is ready, so the resting
     state stays visible even if scripts or animations are disabled. */
  requestAnimationFrame(() => document.body.classList.add("anim-in"));

  /* Hero constellation (skills as a star map) */
  heroConstellation($("#hero-constellation"), SKILLS);

  /* Timeline rail */
  const rail = new TimelineRail($("#timeline-svg"), TIMELINE, i18n);
  rail.render();
  window.addEventListener("resize", debounce(() => rail.render(), 200));

  /* ── Visualization lifecycle ──────────────────────────────────────────── */
  const controllers = new Map(); // index -> viz controller
  let activeChapter = null;

  function ensureViz(c) {
    if (controllers.has(c.index)) return controllers.get(c.index);
    const ctx = { i18n, data: c.data || {}, publications: PUBLICATIONS };
    const ctrl = createViz(c.vizKey, c.vizStage, ctx);
    controllers.set(c.index, ctrl);
    return ctrl;
  }

  function activate(c) {
    if (activeChapter === c) return;
    // stop previous looping viz to save CPU
    if (activeChapter) {
      activeChapter.el.classList.remove("is-active");
      const prev = controllers.get(activeChapter.index);
      prev?.stop?.();
    }
    activeChapter = c;
    c.el.classList.add("is-active");
    const ctrl = ensureViz(c);
    ctrl?.play?.();
    rail.update(c.year, scrollFraction());
  }

  /* Observe chapters; the most-visible one becomes active */
  const ratios = new Map();
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      const c = story.chapters.find((ch) => ch.el === e.target);
      if (c) ratios.set(c, e.isIntersecting ? e.intersectionRatio : 0);
      // reveal-only sections (no viz) just toggle the active class for animations
      if (!c) e.target.classList.toggle("is-active", e.isIntersecting && e.intersectionRatio > 0.2);
    });
    // pick the chapter with the highest visible ratio
    let best = null, bestR = 0.25;
    ratios.forEach((r, c) => { if (r > bestR) { bestR = r; best = c; } });
    if (best) activate(best);
  }, { threshold: [0, 0.25, 0.5, 0.75, 1] });

  story.chapters.forEach((c) => io.observe(c.el));
  // observe non-chapter reveal sections
  $$(".cards-section, .closing, .footer").forEach((s) => io.observe(s));

  /* Deep-link: ?goto=N scrolls a chapter into view on load (also used for QA). */
  const params = new URLSearchParams(location.search);
  const goto = params.get("goto");
  if (goto != null) {
    const target = document.querySelector(`[data-index="${goto}"]`);
    if (target) requestAnimationFrame(() => target.scrollIntoView({ block: "center", behavior: "instant" }));
  }
  /* QA mode: collapse the vh layout and play every visualization so the whole
     story can be screenshotted at once. Inert in normal use. */
  if (params.has("qa")) {
    document.body.classList.add("qa");
    requestAnimationFrame(() => story.chapters.forEach((c) => { c.el.classList.add("is-active"); ensureViz(c)?.play?.(); }));
  }

  /* ── Scroll-driven chrome ─────────────────────────────────────────────── */
  const progressBar = $("#scroll-progress");
  const topbar = $("#topbar");
  const railEl = $("#timeline-rail");
  const hint = $("#scroll-hint");

  function scrollFraction() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    return max > 0 ? clamp(window.scrollY / max) : 0;
  }

  const onScroll = rafThrottle(() => {
    const f = scrollFraction();
    progressBar.style.width = `${f * 100}%`;
    topbar.classList.toggle("is-scrolled", window.scrollY > 60);
    railEl.classList.toggle("is-visible", window.scrollY > window.innerHeight * 0.6);
    hint.classList.toggle("is-hidden", window.scrollY > 120);
    if (activeChapter) rail.update(activeChapter.year, f);
  });
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ── Controls: language ───────────────────────────────────────────────── */
  const langToggle = $("#lang-toggle");
  function paintLang() {
    $$(".ctrl__lang", langToggle).forEach((s) => s.classList.toggle("is-active", s.dataset.lang === i18n.lang));
  }
  paintLang();
  langToggle.addEventListener("click", () => i18n.toggle());
  i18n.onChange(() => {
    story.setLang();
    rail.retranslate();
    paintLang();
    // replay the active visualization so embedded labels update to the new language
    if (activeChapter) { const ctrl = controllers.get(activeChapter.index); ctrl?.stop?.(); ctrl?.play?.(); }
  });

  /* ── Controls: theme ──────────────────────────────────────────────────── */
  $("#theme-toggle").addEventListener("click", () => theme.toggle());
  // Colors cascade through CSS variables; SVG <animate> & loops keep running.

  /* ── Lightbox ─────────────────────────────────────────────────────────── */
  const lb = $("#lightbox"), lbImg = $("#lightbox-img"), lbCap = $("#lightbox-cap");
  document.addEventListener("click", (e) => {
    const img = e.target.closest(".photo img, .immersive__bg img, .card__media img");
    if (img) {
      lbImg.src = img.src;
      lbCap.textContent = (i18n.lang === "es" ? img.dataset.capEs : img.dataset.capEn) || img.alt || "";
      lb.classList.add("is-open"); lb.setAttribute("aria-hidden", "false");
    }
  });
  function closeLb() { lb.classList.remove("is-open"); lb.setAttribute("aria-hidden", "true"); }
  lb.addEventListener("click", closeLb);
  $("#lightbox-close").addEventListener("click", closeLb);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLb(); });

  /* Brand click → back to top */
  $("#brand").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
})();

/* tiny debounce */
function debounce(fn, ms) {
  let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
}
