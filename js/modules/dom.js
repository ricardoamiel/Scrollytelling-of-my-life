/* =============================================================================
   dom.js — Builds the story DOM from parsed Markdown + config metadata.
   Text is re-rendered in place on language change (viz instances are preserved).
   ========================================================================== */

import { el, inlineMd } from "./utils.js";
import { CHAPTERS, HERO, PHOTO_DIR, PROJECTS, LINKS, UI } from "../data/config.js";

/* Render parsed Markdown blocks into an HTML string. */
function blocksHTML(blocks) {
  return blocks.map((b) => {
    if (b.type === "ul") return `<ul>${b.items.map((i) => `<li>${inlineMd(i)}</li>`).join("")}</ul>`;
    if (b.type === "quote") return `<blockquote>${inlineMd(b.text)}</blockquote>`;
    return `<p>${inlineMd(b.text)}</p>`;
  }).join("");
}

/* Split a "Title — subtitle" markdown heading into a styled title. */
function titleHTML(raw) {
  const parts = raw.split(/\s+—\s+/);
  if (parts.length > 1) return `${parts[0]} <em>${parts.slice(1).join(" — ")}</em>`;
  return raw;
}

function galleryEl(photos, i18n) {
  const cls = photos.length === 1 ? "gallery--1" : photos.length === 2 ? "gallery--2" : "gallery--3";
  const g = el("div", { class: `gallery ${cls}` });
  photos.forEach((ph) => {
    const fig = el("figure", { class: "photo" });
    const img = el("img", { src: PHOTO_DIR + ph.file, alt: i18n.t(ph), loading: "lazy", decoding: "async" });
    const cap = el("figcaption", { class: "photo__cap", text: i18n.t(ph) });
    const zoom = el("span", { class: "photo__zoom", "aria-hidden": "true",
      html: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><line x1="16" y1="16" x2="21" y2="21"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>' });
    cap.dataset.capEn = ph.en; cap.dataset.capEs = ph.es;
    img.dataset.capEn = ph.en; img.dataset.capEs = ph.es;
    fig.append(img, zoom, cap);
    g.appendChild(fig);
  });
  return g;
}

export class StoryDOM {
  constructor(root, i18n) {
    this.root = root;
    this.i18n = i18n;
    this.chapters = []; // { el, index, vizKey, vizStage, data, year, controller }
  }

  build() {
    const i18n = this.i18n;
    this.root.innerHTML = "";

    /* ── HERO ── */
    const hero = el("section", { class: "chapter hero", "data-tl-year": "2005", id: "hero" });
    const constellation = el("div", { class: "hero__constellation", id: "hero-constellation" });
    const nameLines = HERO.name.map((n) => `<span class="ln"><span>${n}</span></span>`).join("");
    const statsHTML = HERO.stats.map((s) => `
      <div class="hero__stat">
        <span class="hero__stat-num">${s.num}<span class="accent">${s.accent}</span></span>
        <span class="hero__stat-lab" data-i18n-stat>${i18n.t(s.lab)}</span>
      </div>`).join("");
    const inner = el("div", { class: "hero__inner", html: `
      <img class="hero__photo" src="${PHOTO_DIR}${HERO.photo}" alt="Ricardo Acuña" />
      <h1 class="hero__name">${nameLines}</h1>
      <p class="hero__tagline" id="hero-tagline">${i18n.t(UI.heroTagline)}</p>
      <div class="hero__stats">${statsHTML}</div>` });
    hero.append(constellation, inner);
    this.root.appendChild(hero);

    /* ── CHAPTERS ── */
    CHAPTERS.forEach((meta, i) => {
      const ch = i18n.chapter(i);
      const layout = meta.layout || "standard";
      const section = el("section", {
        class: `chapter chapter--${layout}` + (layout === "viz-first" ? " chapter--viz-first" : ""),
        "data-tl-year": meta.year, "data-index": i,
      });

      if (layout === "immersive" && meta.photos?.length) {
        const ph = meta.photos[0];
        section.innerHTML = `
          <div class="immersive">
            <div class="immersive__bg"><img src="${PHOTO_DIR}${ph.file}" alt="${i18n.t(ph)}" loading="lazy"/></div>
            <div class="immersive__content">
              <div class="chapter__eyebrow reveal reveal--1">${String(i + 1).padStart(2, "0")}</div>
              <h2 class="chapter__title reveal reveal--2" data-title>${titleHTML(ch.title)}</h2>
              <div class="chapter__body reveal reveal--3" data-body>${blocksHTML(ch.blocks)}</div>
              <div class="viz-stage immersive__viz reveal reveal--4" data-viz="${meta.viz}" style="position:relative;min-height:140px;max-width:520px"></div>
            </div>
          </div>`;
        this.chapters.push({ el: section, index: i, vizKey: meta.viz, vizStage: section.querySelector("[data-viz]"), data: meta.data, year: meta.year });
        this.root.appendChild(section);
        return;
      }

      // Standard / viz-first
      const narrative = el("div", { class: "chapter__narrative" });
      narrative.innerHTML = `
        <div class="chapter__eyebrow reveal reveal--1">${String(i + 1).padStart(2, "0")} · ${meta.year}</div>
        <h2 class="chapter__title reveal reveal--2" data-title>${titleHTML(ch.title)}</h2>
        <div class="chapter__body reveal reveal--3" data-body>${blocksHTML(ch.blocks)}</div>`;
      if (meta.photos?.length) {
        const galWrap = el("div", { class: "reveal reveal--4", style: "margin-top:22px" }, [galleryEl(meta.photos, i18n)]);
        narrative.appendChild(galWrap);
      }

      const vizCol = el("div", { class: "chapter__viz reveal reveal--3" });
      const stage = el("div", { class: "viz-stage", "data-viz": meta.viz });
      vizCol.appendChild(stage);

      section.append(narrative, vizCol);
      this.chapters.push({ el: section, index: i, vizKey: meta.viz, vizStage: stage, data: meta.data, year: meta.year });
      this.root.appendChild(section);
    });

    /* ── PROJECTS ── */
    const proj = el("section", { class: "cards-section", id: "projects", "data-tl-year": "2026" });
    proj.innerHTML = `
      <div class="cards-section__head reveal">
        <h2 data-i18n="projectsTitle">${i18n.t(UI.projectsTitle)}</h2>
        <p data-i18n="projectsSub">${i18n.t(UI.projectsSub)}</p>
      </div>
      <div class="cards">${PROJECTS.map((p) => `
        <article class="card card--project reveal">
          <div class="card__media"><img src="${p.media.includes("/") ? p.media : PHOTO_DIR + p.media}" alt="${p.title}" loading="lazy"/></div>
          <div class="card__title">${p.title}</div>
          <div class="card__sub">${p.sub}</div>
          <div class="card__desc" data-proj-desc>${i18n.t(p.desc)}</div>
          <div class="card__tags">${p.tags.map((t) => `<span class="card__tag">${t}</span>`).join("")}</div>
          ${p.code ? `<div class="card__links">
            <a href="${p.code}" target="_blank" rel="noopener" aria-label="${p.title} · GitHub"><span data-i18n="linkCode">${i18n.t(UI.linkCode)}</span> ↗</a>
            ${p.live ? `<a href="${p.live}" target="_blank" rel="noopener" aria-label="${p.title} · demo"><span data-i18n="linkLive">${i18n.t(UI.linkLive)}</span> ↗</a>` : ""}
            ${p.video ? `<a href="${p.video}" target="_blank" rel="noopener" aria-label="${p.title} · video"><span data-i18n="linkVideo">${i18n.t(UI.linkVideo)}</span> ↗</a>` : ""}
            ${p.devpost ? `<a href="${p.devpost}" target="_blank" rel="noopener" aria-label="${p.title} · Devpost">Devpost ↗</a>` : ""}
          </div>` : ""}
        </article>`).join("")}</div>`;
    this.root.appendChild(proj);

    /* ── CONNECT ── */
    const connect = el("section", { class: "cards-section", id: "connect", "data-tl-year": "2026" });
    connect.innerHTML = `
      <div class="cards-section__head reveal">
        <h2 data-i18n="connectTitle">${i18n.t(UI.connectTitle)}</h2>
        <p data-i18n="connectSub">${i18n.t(UI.connectSub)}</p>
      </div>
      <div class="cards">${LINKS.map((l) => `
        <a class="card" href="${typeof l.url === "string" ? l.url : i18n.t(l.url)}" data-link-url target="_blank" rel="noopener">
          <div class="card__icon">${l.icon}</div>
          <div class="card__title">${l.title}</div>
          <div class="card__sub">${l.sub}</div>
          <div class="card__desc" data-link-desc>${i18n.t(l.desc)}</div>
          <div class="card__arrow">→</div>
        </a>`).join("")}</div>`;
    this.root.appendChild(connect);

    /* ── CLOSING ── */
    const closing = el("section", { class: "closing", "data-tl-year": "2026" });
    closing.innerHTML = `
      <p class="closing__quote reveal" id="closing-quote"></p>
      <div class="closing__sign reveal" data-i18n="closingSign">${i18n.t(UI.closingSign)}</div>`;
    this.root.appendChild(closing);

    this.refreshClosing();
    return this;
  }

  /* The closing quote is the last Markdown chapter's first paragraph. */
  refreshClosing() {
    const chs = this.i18n.story.chapters;
    const last = chs[chs.length - 1];
    const q = document.getElementById("closing-quote");
    if (q && last) q.innerHTML = inlineMd((last.blocks[0]?.text || "").replace(/\.$/, "")) + ".";
  }

  /* Re-render all text in place when language changes. */
  setLang() {
    const i18n = this.i18n;
    // chapters
    this.chapters.forEach((c) => {
      const ch = i18n.chapter(c.index);
      const t = c.el.querySelector("[data-title]"); if (t) t.innerHTML = titleHTML(ch.title);
      const b = c.el.querySelector("[data-body]"); if (b) b.innerHTML = blocksHTML(ch.blocks);
      c.el.querySelectorAll(".photo__cap, .photo img").forEach((n) => {
        const cap = i18n.lang === "es" ? n.dataset.capEs : n.dataset.capEn;
        if (cap == null) return;
        if (n.tagName === "IMG") n.alt = cap; else n.textContent = cap;
      });
    });
    // hero
    const tag = document.getElementById("hero-tagline"); if (tag) tag.textContent = i18n.t(UI.heroTagline);
    document.querySelectorAll("[data-i18n-stat]").forEach((n, idx) => { n.textContent = i18n.t(HERO.stats[idx].lab); });
    // generic i18n keyed nodes
    document.querySelectorAll("[data-i18n]").forEach((n) => { const k = n.dataset.i18n; if (UI[k]) n.textContent = i18n.t(UI[k]); });
    // projects + links descriptions
    document.querySelectorAll("[data-proj-desc]").forEach((n, idx) => { n.textContent = i18n.t(PROJECTS[idx].desc); });
    document.querySelectorAll("[data-link-desc]").forEach((n, idx) => { n.textContent = i18n.t(LINKS[idx].desc); });
    document.querySelectorAll("[data-link-url]").forEach((n, idx) => { const u = LINKS[idx].url; n.href = typeof u === "string" ? u : i18n.t(u); });
    this.refreshClosing();
  }
}
