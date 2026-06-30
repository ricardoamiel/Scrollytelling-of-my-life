/* =============================================================================
   i18n.js — Markdown is the source of truth.
   Loads story_en.md / story_es.md, parses ## chapters into a structured model,
   and drives runtime language switching without a page reload.
   ========================================================================== */

import { fetchText } from "./utils.js";

const SOURCES = { en: "story_en.md", es: "story_es.md" };
const STORAGE_KEY = "ricardo-cv-lang";

/* Parse a Markdown story into { docTitle, chapters:[{title, blocks:[...]}] }.
   Block kinds: { type:"p", text } | { type:"ul", items:[...] } | { type:"quote", text } */
function parseStory(md) {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const out = { docTitle: "", chapters: [] };
  let chapter = null;
  let para = [];
  let list = null;

  const flushPara = () => {
    if (para.length) { chapter.blocks.push({ type: paraType(para), text: para.join(" ").trim() }); para = []; }
  };
  const flushList = () => {
    if (list) { chapter.blocks.push({ type: "ul", items: list }); list = null; }
  };
  const paraType = (buf) => (buf[0] && /^>\s?/.test(buf[0]) ? "quote" : "p");

  for (let raw of lines) {
    const line = raw.replace(/\s+$/, "");
    if (/^#\s+/.test(line)) { out.docTitle = line.replace(/^#\s+/, "").trim(); continue; }
    if (/^##\s+/.test(line)) {
      flushPara(); flushList();
      chapter = { title: line.replace(/^##\s+/, "").trim(), blocks: [] };
      out.chapters.push(chapter);
      continue;
    }
    if (!chapter) continue;
    if (/^---\s*$/.test(line)) { flushPara(); flushList(); continue; }
    if (/^[-*]\s+/.test(line)) { flushPara(); (list ||= []).push(line.replace(/^[-*]\s+/, "").trim()); continue; }
    if (/^>\s?/.test(line)) { flushList(); para.push(line); continue; }
    if (line.trim() === "") { flushPara(); flushList(); continue; }
    flushList(); para.push(line.trim());
  }
  flushPara(); flushList();

  // Strip blockquote markers from quote text
  out.chapters.forEach((c) => c.blocks.forEach((b) => { if (b.type === "quote") b.text = b.text.replace(/>\s?/g, "").trim(); }));
  return out;
}

export class I18n {
  constructor() {
    this.lang = localStorage.getItem(STORAGE_KEY) || (navigator.language?.startsWith("es") ? "es" : "en");
    this.stories = {}; // { en: parsed, es: parsed }
    this.listeners = [];
  }

  async load() {
    const [enRaw, esRaw] = await Promise.all([fetchText(SOURCES.en), fetchText(SOURCES.es)]);
    this.stories.en = parseStory(enRaw || FALLBACK.en);
    this.stories.es = parseStory(esRaw || FALLBACK.es);
    document.documentElement.lang = this.lang;
    return this;
  }

  get story() { return this.stories[this.lang]; }
  chapter(i) { return this.story.chapters[i] || { title: "", blocks: [] }; }

  /** Pick the right side of a {en,es} object, or pass strings through. */
  t(value) {
    if (value == null) return "";
    if (typeof value === "string") return value;
    return value[this.lang] ?? value.en ?? "";
  }

  onChange(fn) { this.listeners.push(fn); }

  setLang(lang) {
    if (lang === this.lang || !this.stories[lang]) return;
    this.lang = lang;
    localStorage.setItem(STORAGE_KEY, lang);
    document.documentElement.lang = lang;
    this.listeners.forEach((fn) => fn(lang));
  }

  toggle() { this.setLang(this.lang === "en" ? "es" : "en"); }
}

/* Tiny fallback so the page still tells a story if fetch is blocked (file://). */
const FALLBACK = {
  en: `# My Story\n## Prologue\nI am a 21-year-old student from Abancay, Apurímac, Peru. Please run this site from a local server to load the full narrative.`,
  es: `# Mi historia\n## Prólogo\nSoy un joven de 21 años de Abancay, Apurímac. Ejecuta este sitio desde un servidor local para cargar la narrativa completa.`,
};
