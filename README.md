# Ricardo Acuña — An Interactive Story

A production-quality, scrollytelling **interactive CV** built with **vanilla
JavaScript, SVG and D3.js v7** — no frameworks. It reads like a New York Times
interactive: the visitor *experiences* a life story chronologically while the
academic, professional and research career emerges through data visualization,
photography and smooth, narrative-driven animation.

![Hero](assets/photos/perfil.jpeg)

## Run it locally

The site loads the narrative from Markdown at runtime, so it must be served over
HTTP (opening `index.html` from `file://` will be blocked by the browser).

```bash
# from the project root
python3 -m http.server 8000
# then open http://localhost:8000
```

Any static server works (`npx serve`, `php -S`, VS Code Live Server, …).

## Features

- **Markdown is the source of truth.** All prose comes from `story_en.md` /
  `story_es.md`; chapters are generated from their `##` sections. Edit the
  Markdown and the story updates — no code changes needed.
- **Bilingual (EN / ES)** with instant switching, no reload. Persisted in
  LocalStorage. Titles, paragraphs, captions, buttons, tooltips and timeline
  labels all re-render in place.
- **Dark / Light themes** via CSS custom properties, smooth cross-fade,
  persisted in LocalStorage.
- **Pinned vertical timeline** (left), **narrative** (center) and an
  **interactive D3 visualization** (right) per chapter. Collapses to a single
  column on small screens.
- **Photography as storytelling**: per-chapter galleries with **3D tilt +
  cursor parallax + a light-sweep sheen on hover**, full-bleed immersive
  chapters that **pan with the mouse**, and a **navigable click-to-zoom
  lightbox** (prev/next, counter, keyboard arrows, blurred backdrop). Galleries
  are omitted gracefully when a chapter has no photograph.
- **~20 bespoke D3 visualizations** — animated maps, force-directed networks,
  a publication tree, bubble packs, growth curves, an ETL flow, a skill
  constellation, A/B bars, milestone counters and more. Each one is chosen to
  strengthen its chapter's narrative.
- **Accessible & performant**: lazy-loaded photos, SVG over Canvas, throttled
  scroll work, and full `prefers-reduced-motion` support (continuous animations
  become static final frames).

## URL parameters

| Param | Example | Effect |
|-------|---------|--------|
| `lang` | `?lang=es` | Open directly in Spanish (or `en`). |
| `theme` | `?theme=dark` | Force dark / light on load. |
| `goto` | `?goto=8` | Deep-link: scroll to a chapter by index. |
| `qa` | `?qa=1` | Dev/QA mode: collapse the full-viewport layout and render every visualization at once (for full-page screenshots). |

## Project structure

```
index.html              # markup shell + control bar + lightbox
css/style.css           # design system, theming, scrollytelling layout
story_en.md / story_es.md   # narrative — the source of truth
assets/photos/          # real photographs
js/
  main.js               # entry point: wires everything + scroll lifecycle
  data/config.js        # chapter↔photo↔viz↔year mapping, CV-derived data
  modules/
    i18n.js             # Markdown loading + parsing + language switching
    theme.js            # dark/light + LocalStorage
    dom.js              # builds the story DOM from Markdown + config
    timeline.js         # pinned vertical timeline (D3)
    charts.js           # the D3 v7 visualization library (dispatcher)
    utils.js            # shared helpers
```

## Extending it

- **Add / reorder a chapter**: add a `##` section to *both* Markdown files and a
  matching entry (same order) to `CHAPTERS` in `js/data/config.js` — set its
  `viz`, `year`, optional `layout` (`standard` | `viz-first` | `immersive`) and
  `photos`.
- **Add a visualization**: write a factory `(stage, ctx) => ({ play, stop? })`
  in `charts.js`, register it in `REGISTRY`, and reference its key from a
  chapter. Use `style("fill","var(--token)")` so it themes automatically.

---

Built by Ricardo Amiel Acuña Villogas · Lima, Perú.
Tech: HTML · CSS · Vanilla JS · D3.js v7 · SVG.
