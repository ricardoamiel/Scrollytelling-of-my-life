/* =============================================================================
   photos.js — dynamic photography:
   • 3D tilt + cursor parallax + light-sweep on gallery photos (hover)
   • subtle parallax pan on full-bleed immersive photos
   • a navigable, animated click-to-zoom lightbox (keyboard + arrows)
   All motion is disabled under prefers-reduced-motion.
   ========================================================================== */

import { $, $$ } from "./utils.js";

const REDUCED = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/* ── Hover: 3D tilt, image parallax and a cursor-following sheen ──────────── */
export function initPhotoTilt() {
  if (REDUCED) return;
  $$(".photo").forEach((card) => {
    let raf = 0, lastE = null;
    const apply = () => {
      raf = 0;
      const r = card.getBoundingClientRect();
      const x = (lastE.clientX - r.left) / r.width;   // 0..1
      const y = (lastE.clientY - r.top) / r.height;
      const rx = (0.5 - y) * 9;    // tilt around X (up/down)
      const ry = (x - 0.5) * 12;   // tilt around Y (left/right)
      card.style.transform = `perspective(1100px) rotateX(${rx}deg) rotateY(${ry}deg)`;
      card.style.setProperty("--px", `${(0.5 - x) * 16}px`);
      card.style.setProperty("--py", `${(0.5 - y) * 16}px`);
      card.style.setProperty("--gx", `${x * 100}%`);
      card.style.setProperty("--gy", `${y * 100}%`);
    };
    card.addEventListener("pointerenter", () => card.classList.add("is-tilting"));
    card.addEventListener("pointermove", (e) => { lastE = e; if (!raf) raf = requestAnimationFrame(apply); });
    card.addEventListener("pointerleave", () => {
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      card.classList.remove("is-tilting");
      card.style.transform = "";
      card.style.removeProperty("--px"); card.style.removeProperty("--py");
    });
  });
}

/* ── Immersive full-bleed photos: gentle parallax pan with the cursor ────── */
export function initImmersiveParallax() {
  if (REDUCED) return;
  $$(".immersive").forEach((sec) => {
    const bg = sec.querySelector(".immersive__bg");
    if (!bg) return;
    let raf = 0, lastE = null;
    const apply = () => {
      raf = 0;
      const r = sec.getBoundingClientRect();
      const x = (lastE.clientX - r.left) / r.width - 0.5;
      const y = (lastE.clientY - r.top) / r.height - 0.5;
      bg.style.setProperty("--ix", `${-x * 28}px`);
      bg.style.setProperty("--iy", `${-y * 28}px`);
    };
    sec.addEventListener("pointermove", (e) => { lastE = e; if (!raf) raf = requestAnimationFrame(apply); });
    sec.addEventListener("pointerleave", () => { bg.style.setProperty("--ix", "0px"); bg.style.setProperty("--iy", "0px"); });
  });
}

/* ── Lightbox with gallery navigation ────────────────────────────────────── */
export function initLightbox(i18n) {
  const lb = $("#lightbox"), img = $("#lightbox-img"), cap = $("#lightbox-cap"), count = $("#lightbox-count");
  let group = [], idx = 0;
  const capOf = (el) => (i18n.lang === "es" ? el.dataset.capEs : el.dataset.capEn) || el.alt || "";

  function render() {
    const el = group[idx];
    img.src = el.currentSrc || el.src;
    img.alt = capOf(el);
    img.classList.remove("zoomin"); void img.offsetWidth; img.classList.add("zoomin");
    cap.textContent = capOf(el);
    count.textContent = `${idx + 1} / ${group.length}`;
    lb.dataset.single = String(group.length <= 1);
  }
  function open(el) {
    const gallery = el.closest(".gallery");
    group = gallery ? Array.from(gallery.querySelectorAll("img")) : [el];
    idx = Math.max(0, group.indexOf(el));
    render();
    lb.classList.add("is-open"); lb.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }
  function close() {
    lb.classList.remove("is-open"); lb.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }
  function nav(d) { if (group.length < 2) return; idx = (idx + d + group.length) % group.length; render(); }

  document.addEventListener("click", (e) => {
    const t = e.target.closest(".photo img, .immersive__bg img, .card__media img");
    if (t) { e.preventDefault(); open(t); }
  });
  // Background / caption click closes; clicks on the image or controls do not.
  lb.addEventListener("click", (e) => {
    if (e.target.closest(".lightbox__nav, .lightbox__close") || e.target === img) return;
    close();
  });
  $("#lightbox-close").addEventListener("click", (e) => { e.stopPropagation(); close(); });
  $("#lightbox-prev").addEventListener("click", (e) => { e.stopPropagation(); nav(-1); });
  $("#lightbox-next").addEventListener("click", (e) => { e.stopPropagation(); nav(1); });
  document.addEventListener("keydown", (e) => {
    if (!lb.classList.contains("is-open")) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") nav(-1);
    else if (e.key === "ArrowRight") nav(1);
  });
}
