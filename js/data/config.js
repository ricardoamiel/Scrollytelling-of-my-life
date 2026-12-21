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
  linkCode: { en: "Code", es: "Código" },
  linkLive: { en: "Live demo", es: "Ver demo" },
  linkVideo: { en: "Video demo", es: "Video demo" },
  connectTitle: { en: "Let's connect", es: "Conectemos" },
  connectSub: {
    en: "The same story, with citations. Profiles, papers and a way to reach me.",
    es: "La misma historia, con citas. Perfiles, papers y una forma de contactarme.",
  },
  closingSign: { en: "Ricardo Amiel Acuña Villogas · Lima, Perú", es: "Ricardo Amiel Acuña Villogas · Lima, Perú" },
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
      { file: "calhacks-sign.jpg", en: "Cal Hacks 13.0 — bringing the Peruvian flag.", es: "Cal Hacks 13.0 — con la bandera del Perú." },
      { file: "datafest-award.jpg", en: "Datafest — 3rd place in 2026.", es: "Datafest — 3.er puesto en 2026." },
      { file: "calhacks-table.jpg", en: "Deep in the build at Cal Hacks.", es: "En plena construcción en Cal Hacks." },
      { file: "calhacks-chaski.jpg", en: "Chaski, our Quechua interpreter, running on a phone.", es: "Chaski, nuestro intérprete de quechua, en un celular." },
      { file: "disrupton.jpeg", en: "Disrupton.", es: "Disrupton." },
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
    code: "https://github.com/ricardoamiel/Frank-Arnott-Prototype-Nevada", live: "https://ricardoamiel.github.io/Frank-Arnott-Prototype-Nevada/",
  },
  {
    media: "assets/projects/rala.jpg", title: "RALA-ChangeFormer",
    sub: "Research · VISAPP 2026", tags: ["PyTorch", "Remote Sensing", "Attention"],
    desc: { en: "Detects how buildings change between satellite images, with a lightweight attention mechanism.", es: "Detecta cómo cambian los edificios entre imágenes satelitales, con un mecanismo de atención ligero." },
    code: "https://github.com/ricardoamiel/RALA-ChangeFormer",
  },
  {
    media: "assets/projects/fino.jpg", title: "FINO",
    sub: "Research · IEEE VIS 2026", tags: ["Visual Analytics", "VAST Challenge"],
    desc: { en: "A visual analytics system built for the IEEE VAST Challenge.", es: "Un sistema de analítica visual creado para el IEEE VAST Challenge." },
    code: "https://github.com/Josroyal/VAST_2026_RJJJ", video: "https://www.youtube.com/watch?v=arlZhDuwq6I",
  },
  {
    media: "assets/projects/perception.jpg", title: "Perception",
    sub: "Research · Ongoing", tags: ["Computer Vision", "Urban Data"],
    desc: { en: "Can a neural network find crime hotspots in Lima from street images alone?", es: "¿Puede una red neuronal hallar zonas de crimen en Lima solo con imágenes de la calle?" },
    code: "https://github.com/ricardoamiel/Perception",
  },
  {
    media: "assets/projects/afib.jpg", title: "Atrial Fibrillation Detection",
    sub: "Research · Biomedical AI", tags: ["ECG", "Wavelets", "XAI"],
    desc: { en: "Explainable detection of atrial fibrillation in ICU electrocardiograms.", es: "Detección explicable de fibrilación auricular en electrocardiogramas de UCI." },
    code: "https://github.com/ricardoamiel/Atrial-Fibrillation-Detection-in-Electrocardiograms",
  },
  {
    media: "assets/projects/eeg.jpg", title: "EEG & Schizophrenia",
    sub: "Research · Biomedical AI", tags: ["EEG", "CNN", "Transformers"],
    desc: { en: "Classifies schizophrenia from EEG signals, from classical models to Transformers.", es: "Clasifica esquizofrenia a partir de señales EEG, desde modelos clásicos hasta Transformers." },
    code: "https://github.com/ricardoamiel/EEG-signal-prediction-for-schizophrenia-detection",
  },
  {
    media: "assets/projects/procurement.jpg", title: "Public Procurement in Peru",
    sub: "Data mining", tags: ["Spark", "Graphs", "Anomalies"],
    desc: { en: "Large-scale data mining on Peru's open government contracts.", es: "Minería de datos a gran escala sobre las contrataciones abiertas del Estado peruano." },
    code: "https://github.com/ricardoamiel/Open-recruitment-in-Peru---DataMining", live: "https://ricardoamiel.github.io/Open-recruitment-in-Peru---DataMining/",
  },
  {
    media: "assets/projects/auditor.jpg", title: "Auditor ReAct",
    sub: "LLM agents", tags: ["Multi-agent", "RAG", "FAISS"],
    desc: { en: "A team of LLM agents that audits facts, maths and code.", es: "Un equipo de agentes LLM que audita hechos, matemática y código." },
    code: "https://github.com/ricardoamiel/auditor-react", live: "https://ricardoamiel.github.io/auditor-react/",
  },
  {
    media: "assets/projects/distilbert.jpg", title: "DistilBERTtinho",
    sub: "NLP", tags: ["BERT", "Distillation"],
    desc: { en: "How much of BERT survives when it is distilled into a smaller model?", es: "¿Cuánto de BERT sobrevive al destilarlo en un modelo más pequeño?" },
    code: "https://github.com/ricardoamiel/DistillBERTtinho", live: "https://ricardoamiel.github.io/DistillBERTtinho/",
  },
  {
    media: "assets/projects/cafetrace.jpg", title: "CafeTrace",
    sub: "Disrupton 2026", tags: ["Traceability", "Dashboard"],
    desc: { en: "A digital traceability passport for organic export coffee.", es: "Un pasaporte digital de trazabilidad para café orgánico de exportación." },
    code: "https://github.com/ricardoamiel/CafeTrace-UI", live: "https://ricardoamiel.github.io/CafeTrace-UI/",
  },
  {
    media: "calhacks-sign.jpg", title: "Chaski",
    sub: "Cal Hacks 13.0 · UC Berkeley", tags: ["Speech", "Quechua", "Health"],
    desc: { en: "A Quechua–Spanish medical interpreter for rural health workers.", es: "Un intérprete médico quechua–español para personal de salud rural." },
    code: "https://github.com/Freddyx14/chaski", video: "https://www.youtube.com/watch?v=snPZEKGgJEc", devpost: "https://devpost.com/software/chaski-re3b8c",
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
    media: "datafest-award.jpg", title: "Datafest",
    sub: "Data hackathon · 3rd place 2026", tags: ["Data", "ML", "Analytics"],
    desc: { en: "Turning raw datasets into insight against the clock — and a podium finish in 2026.", es: "Convertir datasets en información contra el reloj — y un podio en 2026." },
  },
  {
    media: "energia2.jpeg", title: "EnergIA",
    sub: "Energy + AI hackathon", tags: ["Energy", "AI", "Sustainability"],
    desc: { en: "Applying machine learning to energy challenges with a multidisciplinary team.", es: "Aplicar machine learning a retos energéticos con un equipo multidisciplinario." },
    code: "https://github.com/ricardoamiel/Energia-CaliSmart",
  },
  {
    media: "assets/projects/mlscratch.jpg", title: "ML From Scratch",
    sub: "Teaching", tags: ["NumPy", "scikit-learn", "R"],
    desc: { en: "An interactive guide to machine learning for first-year students.", es: "Una guía interactiva de machine learning para estudiantes de primer año." },
    code: "https://github.com/ricardoamiel/ML-from-scratch", live: "https://ricardoamiel.github.io/ML-from-scratch/",
  },
  {
    media: "assets/projects/agm.jpg", title: "AGM & BigCLAM",
    sub: "Visual analytics", tags: ["D3.js", "Graphs"],
    desc: { en: "Overlapping community detection, explained step by step.", es: "Detección de comunidades superpuestas, explicada paso a paso." },
    code: "https://github.com/ricardoamiel/AGM_BigClam", live: "https://ricardoamiel.github.io/AGM_BigClam/",
  },
  {
    media: "assets/projects/knn.jpg", title: "KNN Graph Communities",
    sub: "Visual analytics", tags: ["Louvain", "ResNet-50"],
    desc: { en: "Finds style communities among 2,000 H&M fashion images.", es: "Encuentra comunidades de estilo entre 2000 imágenes de moda de H&M." },
    code: "https://github.com/ricardoamiel/Grafo-KNN", live: "https://ricardoamiel.github.io/Grafo-KNN/",
  },
  {
    media: "assets/projects/dimred.jpg", title: "Dimensionality Reduction",
    sub: "Teaching", tags: ["PCA", "t-SNE", "UMAP"],
    desc: { en: "PCA, SVD, t-SNE and UMAP from scratch, one step at a time.", es: "PCA, SVD, t-SNE y UMAP desde cero, paso a paso." },
    code: "https://github.com/ricardoamiel/Dimensionality-Reduction", live: "https://ricardoamiel.github.io/Dimensionality-Reduction/",
  },
  {
    media: "assets/projects/soundscope.jpg", title: "SoundScope",
    sub: "Visual analytics", tags: ["RadViz", "Spotify"],
    desc: { en: "Explores Spotify music across many dimensions at once.", es: "Explora música de Spotify en muchas dimensiones a la vez." },
    code: "https://github.com/ricardoamiel/Multidimensional-Visualization",
  },
  {
    media: "assets/projects/utecvis.jpg", title: "UTECVis",
    sub: "Visual analytics", tags: ["D3.js", "Networks"],
    desc: { en: "The network of research collaborations between UTEC professors.", es: "La red de colaboraciones de investigación entre profesores de UTEC." },
    code: "https://github.com/ricardoamiel/Utec-Network-Visualization", live: "https://ricardoamiel.github.io/Utec-Network-Visualization/",
  },
];

/* ── External profile cards (from cv.tex) ────────────────────────────────── */
export const LINKS = [
  { icon: "in", title: "LinkedIn", sub: "ricardo-amiel", desc: { en: "Professional profile & updates.", es: "Perfil profesional y novedades." }, url: "https://www.linkedin.com/in/ricardo-amiel-acu%C3%B1a-villogas-215960318/" },
  { icon: "{ }", title: "GitHub", sub: "github.com/ricardoamiel", desc: { en: "Code, experiments & open source.", es: "Código, experimentos y open source." }, url: "https://github.com/ricardoamiel" },
  { icon: "iD", title: "ORCID", sub: "0009-0005-7543-2232", desc: { en: "Verified research identity.", es: "Identidad de investigación verificada." }, url: "https://orcid.org/0009-0005-7543-2232" },
  { icon: "GS", title: "Publications", sub: "Google Scholar", desc: { en: "VISAPP 2026, Springer CCIS and IEEE VIS 2026.", es: "VISAPP 2026, Springer CCIS e IEEE VIS 2026." }, url: "https://scholar.google.com/citations?user=ozkn9qYAAAAJ&hl=en" },
  { icon: "@", title: "Email", sub: "ricardo.acuna@utec.edu.pe", desc: { en: "The fastest way to reach me.", es: "La forma más rápida de contactarme." }, url: "mailto:ricardo.acuna@utec.edu.pe" },
  { icon: "PDF", title: "Full CV", sub: "Research CV · PDF", desc: { en: "The traditional résumé, for the record.", es: "El currículum tradicional, para el registro." }, url: { en: "https://drive.google.com/file/d/1XAal4pBgZhJWGWxpmhohK2CYN-BVd7qm/view?usp=sharing", es: "https://drive.google.com/file/d/1LapVdAue4IuBZ82uDQuJlJgpGXRPdIgA/view?usp=sharing" } },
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
