/* =============================================================================
   config.js — Single source of structured metadata.
   Textual narrative lives in story_en.md / story_es.md (parsed at runtime).
   This file augments each chapter with its photographs, visualization type,
   timeline year and CV-derived data. Chapters are matched to Markdown ## blocks
   strictly by order, so the Markdown remains the source of truth for prose.
   ========================================================================== */

export const PHOTO_DIR = "assets/photos/";

/* ── UI strings (chrome that is not part of the narrative Markdown) ───────── */
export const UI = {
  scrollHint: { en: "Scroll to begin", es: "Desplázate para empezar" },
  heroTagline: {
    en: "Computer Vision & Biomedical AI Researcher · AI Engineer · Teacher · Guitarist. A story told in mathematics, music and code — from Abancay to the world.",
    es: "Investigador en Visión Computacional e IA Biomédica · AI Engineer · Docente · Guitarrista. Una historia contada en matemáticas, música y código — de Abancay al mundo.",
  },
  projectsTitle: { en: "Things I have built", es: "Cosas que he construido" },
  projectsSub: {
    en: "Selected projects, hackathons and the research lines I am driving today.",
    es: "Proyectos, hackathons y las líneas de investigación que impulso hoy.",
  },
  connectTitle: { en: "Let's connect", es: "Conectemos" },
  connectSub: {
    en: "The same story, with citations. Profiles, papers and a way to reach me.",
    es: "La misma historia, con citas. Perfiles, papers y una forma de contactarme.",
  },
  closingSign: { en: "Ricardo Amiel Acuña Villogas · Lima, Perú", es: "Ricardo Amiel Acuña Villogas · Lima, Perú" },
  footer: {
    en: "Built with vanilla JavaScript, SVG and D3.js v7. No frameworks.",
    es: "Hecho con JavaScript puro, SVG y D3.js v7. Sin frameworks.",
  },
};

/* ── Hero stat bar (from cv.tex) ─────────────────────────────────────────── */
export const HERO = {
  name: ["Ricardo", "Acuña"],
  photo: "perfil.jpeg",
  stats: [
    { num: "18.21", accent: "/20", lab: { en: "Last-semester GPA", es: "Promedio del último semestre" } },
    { num: "2", accent: "nd", lab: { en: "of 125 · two years running", es: "de 125 · dos años seguidos" } },
    { num: "3", accent: "", lab: { en: "Publications · VISAPP · CCIS · VIS", es: "Publicaciones · VISAPP · CCIS · VIS" } },
    { num: "4", accent: "", lab: { en: "Countries in the journey", es: "Países en el viaje" } },
  ],
};

/* ── Global timeline (left rail) ─────────────────────────────────────────── */
export const TIMELINE = [
  { year: 2005, label: { en: "Abancay", es: "Abancay" } },
  { year: 2010, label: { en: "Move to Lima", es: "Mudanza a Lima" } },
  { year: 2018, label: { en: "School & UNAC (14)", es: "Colegio y UNAC (14)" } },
  { year: 2021, label: { en: "Pre-university", es: "Preuniversitario" } },
  { year: 2022, label: { en: "UTEC", es: "UTEC" } },
  { year: 2023, label: { en: "Teaching", es: "Docencia" } },
  { year: 2024, label: { en: "First startup", es: "Primera startup" } },
  { year: 2025, label: { en: "Research & fear-less", es: "Investigación" } },
  { year: 2026, label: { en: "Publications", es: "Publicaciones" } },
];

/* ── Chapter metadata, in Markdown order ─────────────────────────────────────
   viz       : key for the visualization dispatcher (charts.js)
   year      : timeline year this chapter anchors to
   layout    : "standard" | "immersive" | "viz-first"
   photos    : [{ file, en, es }]  — captions bilingual; omitted ⇒ no gallery
   data      : optional payload passed to the visualization
   ────────────────────────────────────────────────────────────────────────── */
export const CHAPTERS = [
  { // 0 Prologue
    viz: "map-origin", year: 2005,
    data: { route: ["abancay", "lima"] },
  },
  { // 1 Childhood — math
    viz: "math-medal", year: 2005,
    data: { medal: { en: "AGASA · Departmental Gold", es: "AGASA · Oro departamental" } },
  },
  { // 2 Pokémon & first code
    viz: "hex-edit", year: 2010,
  },
  { // 3 High school — competition & failure
    viz: "growth-line", year: 2018,
  },
  { // 4 Teaching 2023–2024
    viz: "teaching-spread", year: 2023,
  },
  { // 5 Music
    viz: "waveform", year: 2018, layout: "immersive",
    photos: [{ file: "band.jpeg", en: "With the band — a childhood dream revived.", es: "Con la banda — un sueño de infancia revivido." }],
  },
  { // 6 Early university path — entered UNAC at 14
    viz: "accel-path", year: 2018,
  },
  { // 7 UTEC — turning point
    viz: "decision-fork", year: 2022,
  },
  { // 8 University life — discovery
    viz: "friends-network", year: 2022, layout: "viz-first",
    photos: [
      { file: "friends.jpeg", en: "Friends who shaped how I think.", es: "Amigos que marcaron mi forma de pensar." },
      { file: "friends2.jpeg", en: "University life at UTEC.", es: "La vida universitaria en UTEC." },
    ],
  },
  { // 9 Notary OS — first startup
    viz: "etl-pipeline", year: 2024,
  },
  { // 10 2025 — stopped being afraid
    viz: "courage-bloom", year: 2025,
  },
  { // 11 TA — ADA
    viz: "sorting-bars", year: 2025,
  },
  { // 12 GINIA — research begins
    viz: "research-network", year: 2025, layout: "viz-first",
    photos: [{ file: "ginia.jpeg", en: "GINIA — AI Research Group, UTEC.", es: "GINIA — Grupo de Investigación en IA, UTEC." }],
  },
  { // 13 Hackathons
    viz: "hackathon-bubbles", year: 2025,
    photos: [
      { file: "disrupton.jpeg", en: "Disrupton.", es: "Disrupton." },
      { file: "datafest.jpeg", en: "Datafest — 3rd place in 2026.", es: "Datafest — 3.er puesto en 2026." },
      { file: "energia-hackathon.jpeg", en: "EnergIA hackathon.", es: "Hackathon EnergIA." },
    ],
  },
  { // 14 World Models — Artificio
    viz: "driving-world", year: 2025, layout: "immersive",
    photos: [{ file: "artificio.jpeg", en: "Artificio — world models for autonomous driving.", es: "Artificio — world models para conducción autónoma." }],
  },
  { // 15 Automation Anywhere
    viz: "automation-bots", year: 2025,
    photos: [{ file: "automation.jpeg", en: "Automation Anywhere, Perú.", es: "Automation Anywhere, Perú." }],
  },
  { // 16 Interbank
    viz: "risk-ab", year: 2025, layout: "viz-first",
    photos: [
      { file: "interbank.jpeg", en: "Data Science Intern at Interbank.", es: "Practicante de Ciencia de Datos en Interbank." },
      { file: "christmas-interbank.jpeg", en: "Interbank — the AI-First Bank initiative.", es: "Interbank — la iniciativa AI-First Bank." },
    ],
  },
  { // 17 Brazil — FGV EMAP
    viz: "fgv-topics", year: 2026, layout: "viz-first",
    photos: [{ file: "fgv.jpeg", en: "FGV EMAP Summer Program, Rio de Janeiro.", es: "Programa de Verano FGV EMAP, Río de Janeiro." }],
    data: {
      topics: ["Optimal Transport", "Game Theory", "Markov Processes", "Survival Analysis"],
      route: ["lima", "rio"],
    },
  },
  { // 18 Scientific publications
    viz: "pub-tree", year: 2026, layout: "viz-first",
    photos: [
      { file: "conference-card.jpeg", en: "VISAPP 2026 — Marbella, Spain.", es: "VISAPP 2026 — Marbella, España." },
      { file: "pitch-paper.jpeg", en: "Presenting the paper in person.", es: "Presentando el paper en persona." },
      { file: "paper-portada.jpeg", en: "The published paper.", es: "El paper publicado." },
    ],
  },
  { // 19 ELAP — the door
    viz: "door-map", year: 2026,
    data: { route: ["lima", "vancouver"] },
  },
  { // 20 Misti AI — computer vision in production
    viz: "cv-detect", year: 2026,
  },
  { // 21 Current work — research assistant, TA, research lines
    viz: "research-lines", year: 2026,
  },
  { // 22 Recognition — Dean's List, graduation
    viz: "honor-milestone", year: 2026, layout: "viz-first",
    photos: [
      { file: "deanlist.jpeg", en: "Dean's List for Academic Excellence.", es: "Cuadro de Honor por Excelencia Académica." },
      { file: "deanlisttop3.jpeg", en: "2nd of 125, two years running.", es: "2.º de 125, dos años seguidos." },
      { file: "with-advisors-and-family.jpeg", en: "With advisors and family.", es: "Con asesores y familia." },
    ],
  },
  { // 23 Final reflection
    viz: "journey-line", year: 2026,
  },
];

/* ── Projects & hackathons (cards) — from cv.tex + photos ─────────────────── */
export const PROJECTS = [
  {
    media: "ceoexplorer.jpg", title: "CEOExplorer",
    sub: "Frank Arnott Award · PDAC finalist", tags: ["Graph Neural Networks", "Geoscience", "Maps"],
    desc: { en: "A graph neural network that maps where Carlin-type gold is most likely in northern Nevada.", es: "Una red neuronal de grafos que ubica dónde es más probable hallar oro tipo Carlin en el norte de Nevada." },
  },
  {
    media: "conectarte.jpeg", title: "ConectArte",
    sub: "UTEC · Product design", tags: ["Strategy", "UX", "Community"],
    desc: { en: "A platform to preserve and connect young audiences with art — events, vinyls, conventions.", es: "Una plataforma para preservar y conectar a jóvenes con el arte — eventos, vinilos, convenciones." },
  },
  {
    media: "disrupton.jpeg", title: "Disrupton",
    sub: "Hackathon", tags: ["Innovation", "48h", "Team"],
    desc: { en: "Intensive innovation hackathon — collaboration under pressure and rapid learning.", es: "Hackathon de innovación intensiva — colaboración bajo presión y aprendizaje acelerado." },
  },
  {
    media: "datafest2.jpeg", title: "Datafest",
    sub: "Data hackathon · 3rd place 2026", tags: ["Data", "ML", "Analytics"],
    desc: { en: "Turning raw datasets into insight against the clock — and a podium finish in 2026.", es: "Convertir datasets en información contra el reloj — y un podio en 2026." },
  },
  {
    media: "energia2.jpeg", title: "EnergIA",
    sub: "Energy + AI hackathon", tags: ["Energy", "AI", "Sustainability"],
    desc: { en: "Applying machine learning to energy challenges with a multidisciplinary team.", es: "Aplicar machine learning a retos energéticos con un equipo multidisciplinario." },
  },
];

/* ── External profile cards (from cv.tex) ────────────────────────────────── */
export const LINKS = [
  { icon: "in", title: "LinkedIn", sub: "ricardo-amiel", desc: { en: "Professional profile & updates.", es: "Perfil profesional y novedades." }, url: "https://www.linkedin.com/in/ricardo-amiel-acu%C3%B1a-villogas-215960318/" },
  { icon: "{ }", title: "GitHub", sub: "github.com/ricardoamiel", desc: { en: "Code, experiments & open source.", es: "Código, experimentos y open source." }, url: "https://github.com/ricardoamiel" },
  { icon: "iD", title: "ORCID", sub: "0009-0005-7543-2232", desc: { en: "Verified research identity.", es: "Identidad de investigación verificada." }, url: "https://orcid.org/0009-0005-7543-2232" },
  { icon: "GS", title: "Publications", sub: "Google Scholar", desc: { en: "VISAPP 2026, Springer CCIS and IEEE VIS 2026.", es: "VISAPP 2026, Springer CCIS e IEEE VIS 2026." }, url: "https://scholar.google.com/citations?user=ozkn9qYAAAAJ&hl=en" },
  { icon: "@", title: "Email", sub: "ricardo.acuna@utec.edu.pe", desc: { en: "The fastest way to reach me.", es: "La forma más rápida de contactarme." }, url: "mailto:ricardo.acuna@utec.edu.pe" },
  { icon: "PDF", title: "Full CV", sub: "Research CV · PDF", desc: { en: "The traditional résumé, for the record.", es: "El currículum tradicional, para el registro." }, url: { en: "https://drive.google.com/file/d/1R-VlmMNboIXIEAW0dBOu_uUjfCIXgLTm/view?usp=sharing", es: "https://drive.google.com/file/d/1BAaLb_xk5BKbtDfTmnbVlRHMDe7L8tE5/view?usp=sharing" } },
];

/* Publication tree (P1–P4 from cv.tex) for the pub-tree visualization */
export const PUBLICATIONS = [
  { id: "P1", status: "published", title: { en: "Multi-Temporal Building Change Detection", es: "Detección de cambios edilicios multitemporal" }, venue: "VISAPP 2026" },
  { id: "P2", status: "published", title: { en: "Scaling Multi-Temporal Building Change Detection (extended benchmark)", es: "Escalando la detección de cambios edilicios multitemporal (benchmark extendido)" }, venue: "Springer CCIS" },
  { id: "P3", status: "published", title: { en: "FINO — a visual analytics system (VAST Challenge)", es: "FINO — un sistema de analítica visual (VAST Challenge)" }, venue: "IEEE VIS 2026" },
  { id: "P4", status: "progress", title: { en: "Ongoing work in computer vision & biomedical AI", es: "Trabajo en curso en visión computacional e IA biomédica" }, venue: "In progress" },
];

/* Skill constellation (hero background) — from cv.tex Skills */
export const SKILLS = [
  { name: "Python", group: 0, w: 3 }, { name: "PyTorch", group: 0, w: 2.4 },
  { name: "Computer Vision", group: 1, w: 3 }, { name: "Deep Learning", group: 1, w: 2.6 },
  { name: "XAI", group: 1, w: 2 }, { name: "Transformers", group: 1, w: 2 },
  { name: "Remote Sensing", group: 1, w: 1.8 }, { name: "World Models", group: 1, w: 1.8 },
  { name: "SQL", group: 0, w: 1.8 }, { name: "C++", group: 0, w: 1.6 }, { name: "R", group: 0, w: 1.4 },
  { name: "A/B Testing", group: 2, w: 1.8 }, { name: "ETL", group: 2, w: 1.6 },
  { name: "Docker", group: 2, w: 1.5 }, { name: "AWS", group: 2, w: 1.4 }, { name: "GCP", group: 2, w: 1.4 },
  { name: "Optimization", group: 1, w: 1.8 }, { name: "Guitar", group: 3, w: 1.6 },
  { name: "Biomedical AI", group: 1, w: 2.2 }, { name: "Visual Analytics", group: 1, w: 2 },
  { name: "D3.js", group: 0, w: 1.5 }, { name: "Hiking", group: 3, w: 1.4 },
  { name: "Teaching", group: 3, w: 2 }, { name: "Mathematics", group: 3, w: 2.4 },
];
